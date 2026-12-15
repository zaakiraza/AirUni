import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authApi } from '../api/auth.api'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import OtpInput from '../components/OtpInput'

const RESEND_SECONDS = 60

export default function VerifyEmail() {
  const { verifyEmail } = useAuth()
  const navigate = useNavigate()
  const email = useLocation().state?.email
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(RESEND_SECONDS) // a code was just emailed

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  if (!email) return <Navigate to="/register" replace />

  const submit = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) return setError('Enter the 6-digit code')
    setSubmitting(true)
    setError('')
    try {
      await verifyEmail({ email, otp })
      toast.success('Email verified. Welcome to TaleemLink!')
      navigate('/profile', { replace: true })
    } catch (err) {
      if (err.status === 409) navigate('/login', { replace: true })
      setError(err.message)
      if (err.code === 'OTP_EXPIRED' || err.code === 'OTP_LOCKED') setOtp('')
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    setResending(true)
    try {
      await authApi.resendOtp({ email })
      toast.success('New code sent')
      setCooldown(RESEND_SECONDS)
      setOtp('')
      setError('')
    } catch (err) {
      if (err.code === 'OTP_COOLDOWN') {
        const secs = Number(err.message.match(/\d+/)?.[0])
        if (secs) setCooldown(secs)
      }
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      title="Check your email"
      subtitle={<>We sent a 6-digit code to <b>{email}</b>. It expires in 10 minutes.</>}
      footer={<>Wrong email? <Link to="/register">Start again</Link></>}
    >
      <form onSubmit={submit} noValidate>
        <OtpInput value={otp} onChange={(v) => { setOtp(v); setError('') }} disabled={submitting} invalid={!!error} />
        {error && <p className="field-error" style={{ margin: '10px 0 0' }}>{error}</p>}
        <button className="btn btn-block" style={{ marginTop: 20 }} disabled={submitting || otp.length !== 6}>{submitting ? 'Verifying...' : 'Verify and continue'}</button>
      </form>
      <p className="resend">
        Didn&apos;t get it?{' '}
        {cooldown > 0
          ? <span className="muted">Resend in {cooldown}s</span>
          : <button type="button" className="link" onClick={resend} disabled={resending}>{resending ? 'Sending...' : 'Send a new code'}</button>}
      </p>
    </AuthLayout>
  )
}
