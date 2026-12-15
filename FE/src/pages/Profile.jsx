import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { userApi } from '../api/user.api'
import { skillApi } from '../api/skill.api'
import { useAuth } from '../hooks/useAuth'
import FormField from '../components/FormField'
import SkillInput from '../components/SkillInput'
import { fieldErrors } from '../utils/errors'

const pick = (u) => ({
  name: u.name ?? '',
  university: u.university ?? '',
  department: u.department ?? '',
  bio: u.bio ?? '',
  offeredSkills: (u.offeredSkills ?? []).map((s) => s.name),
  desiredSkills: (u.desiredSkills ?? []).map((s) => s.name),
})

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState(() => pick(user))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [suggestions, setSuggestions] = useState([])

  useEffect(() => {
    skillApi.categories().then(({ data }) => setSuggestions(data.suggestions)).catch(() => {})
  }, [])

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))
  const onChange = (e) => set(e.target.name, e.target.value)

  const onSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const { data } = await userApi.updateMe(form)
      setUser(data.user)
      setForm(pick(data.user))
      toast.success('Profile saved')
    } catch (err) {
      setErrors(fieldErrors(err))
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container narrow">
      <h1>My profile</h1>
      <p className="muted">{user.email}</p>
      <form className="card" onSubmit={onSubmit} noValidate>
        <FormField label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} />
        <div className="row">
          <FormField label="University" name="university" value={form.university} onChange={onChange} error={errors.university} />
          <FormField label="Department" name="department" value={form.department} onChange={onChange} error={errors.department} />
        </div>
        <label className="field">
          <span>Bio</span>
          <textarea name="bio" rows={4} value={form.bio} onChange={onChange} className={errors.bio ? 'invalid' : ''} placeholder="Tell others about yourself and what you want to learn" />
          {errors.bio && <small className="field-error">{errors.bio}</small>}
        </label>
        <SkillInput label="Skills I can teach" value={form.offeredSkills} onChange={(v) => set('offeredSkills', v)} placeholder="e.g. Graphic Design — press Enter" error={errors.offeredSkills} suggestions={suggestions} />
        <SkillInput label="Skills I want to learn" value={form.desiredSkills} onChange={(v) => set('desiredSkills', v)} placeholder="e.g. Python — press Enter" error={errors.desiredSkills} suggestions={suggestions} />
        <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div>
  )
}
