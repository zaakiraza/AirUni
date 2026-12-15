import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faEnvelope, faLock } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import { fieldErrors } from '../utils/errors'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      await login(form)
      toast.success('Welcome back!')
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        toast('Please verify your email first', { icon: null })
        navigate('/verify-email', { state: { email: form.email.trim().toLowerCase() } })
        return
      }
      setErrors(fieldErrors(err))
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to find your next skill swap."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate>
        <FormField label="Email" name="email" type="email" icon={faEnvelope} placeholder="you@university.edu" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" icon={faLock} placeholder="Your password" value={form.password} onChange={onChange} error={errors.password} autoComplete="current-password" />
        <button className="btn btn-block" disabled={submitting}>{submitting ? 'Logging in...' : 'Log in'}</button>
      </form>
    </AuthLayout>
  )
}
