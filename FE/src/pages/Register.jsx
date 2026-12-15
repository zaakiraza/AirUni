import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import FormField from '../components/FormField'
import { fieldErrors } from '../utils/errors'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', university: '', department: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      await register(form)
      toast.success('Account created!')
      navigate('/', { replace: true })
    } catch (err) {
      setErrors(fieldErrors(err))
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="center-card">
      <h1>Create account</h1>
      <form onSubmit={onSubmit} noValidate>
        <FormField label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password} onChange={onChange} error={errors.password} autoComplete="new-password" />
        <FormField label="University" name="university" value={form.university} onChange={onChange} error={errors.university} />
        <FormField label="Department" name="department" value={form.department} onChange={onChange} error={errors.department} />
        <button className="btn" disabled={submitting}>{submitting ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  )
}
