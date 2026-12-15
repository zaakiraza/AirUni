import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faBuildingColumns, faEnvelope, faGraduationCap, faLock, faUser } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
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
      const { email } = await register(form)
      toast.success('We sent a 6-digit code to your email')
      navigate('/verify-email', { replace: true, state: { email } })
    } catch (err) {
      setErrors(fieldErrors(err))
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute, and it's free."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={onSubmit} noValidate>
        <FormField label="Full name" name="name" icon={faUser} placeholder="Ayesha Khan" value={form.name} onChange={onChange} error={errors.name} autoComplete="name" />
        <FormField label="Email" name="email" type="email" icon={faEnvelope} placeholder="you@university.edu" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" icon={faLock} placeholder="At least 6 characters" value={form.password} onChange={onChange} error={errors.password} autoComplete="new-password" />
        <div className="row">
          <FormField label="University" name="university" icon={faBuildingColumns} placeholder="Air University" value={form.university} onChange={onChange} error={errors.university} />
          <FormField label="Department" name="department" icon={faGraduationCap} placeholder="BS Software Eng." value={form.department} onChange={onChange} error={errors.department} />
        </div>
        <button className="btn btn-block" disabled={submitting}>{submitting ? 'Creating account...' : 'Create account'}</button>
      </form>
    </AuthLayout>
  )
}
