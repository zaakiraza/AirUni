import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  faBuildingColumns, faEye, faGraduationCap, faLightbulb, faPhone, faPlus, faUser,
} from '@fortawesome/free-solid-svg-icons'
import { aiApi } from '../api/ai.api'
import { skillApi } from '../api/skill.api'
import { userApi } from '../api/user.api'
import { useAuth } from '../hooks/useAuth'
import AiBadge from '../components/AiBadge'
import FormField from '../components/FormField'
import Icon from '../components/Icon'
import SkillInput from '../components/SkillInput'
import { fieldErrors } from '../utils/errors'

const pick = (u) => ({
  name: u.name ?? '',
  phone: u.phone ?? '',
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
  const [ai, setAi] = useState(null) // { suggestions, source }
  const [aiLoading, setAiLoading] = useState(false)

  useEffect(() => {
    skillApi.categories().then(({ data }) => setSuggestions(data.suggestions)).catch(() => {})
  }, [])

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))
  const onChange = (e) => set(e.target.name, e.target.value)

  const askAi = async () => {
    setAiLoading(true)
    try {
      const { data } = await aiApi.suggestSkills({ goal: form.bio.slice(0, 300) || undefined })
      setAi(data)
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  const addDesired = (name) => {
    if (!form.desiredSkills.some((s) => s.toLowerCase() === name.toLowerCase())) set('desiredSkills', [...form.desiredSkills, name])
    setAi((a) => ({ ...a, suggestions: a.suggestions.filter((x) => x.name !== name) }))
  }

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
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1>My profile</h1>
          <p>{user.email}</p>
        </div>
        <Link to={`/students/${user.id}`} className="btn btn-sm btn-outline"><Icon icon={faEye} />Preview public profile</Link>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <section className="card section-card">
          <h2><Icon icon={faUser} />About you</h2>
          <p className="section-sub">This is what other students see on your profile.</p>
          <FormField label="Full name" name="name" icon={faUser} value={form.name} onChange={onChange} error={errors.name} />
          <div className="row">
            <FormField label="University" name="university" icon={faBuildingColumns} value={form.university} onChange={onChange} error={errors.university} />
            <FormField label="Department" name="department" icon={faGraduationCap} value={form.department} onChange={onChange} error={errors.department} />
          </div>
          <label className="field">
            <span className="field-label">Bio</span>
            <textarea name="bio" rows={4} value={form.bio} onChange={onChange} className={errors.bio ? 'invalid' : ''} placeholder="Tell others about yourself and what you hope to learn" />
            {errors.bio && <small className="field-error">{errors.bio}</small>}
          </label>
          <FormField label="WhatsApp / phone (optional)" name="phone" icon={faPhone} placeholder="+92 300 1234567" value={form.phone} onChange={onChange} error={errors.phone} hint="Only shared with students whose swap request you accept." />
        </section>

        <section className="card section-card">
          <h2><Icon icon={faGraduationCap} />Your skills</h2>
          <p className="section-sub">Type a skill and press Enter. These drive your matches.</p>
          <SkillInput label="Skills I can teach" variant="offer" value={form.offeredSkills} onChange={(v) => set('offeredSkills', v)} placeholder="e.g. Graphic Design" error={errors.offeredSkills} suggestions={suggestions} />
          <SkillInput label="Skills I want to learn" variant="want" value={form.desiredSkills} onChange={(v) => set('desiredSkills', v)} placeholder="e.g. Python Programming" error={errors.desiredSkills} suggestions={suggestions} />

          <div className="ai-box">
            <div className="ai-box-head">
              <p>Not sure what to learn next?</p>
              <button type="button" className="btn btn-sm btn-outline" onClick={askAi} disabled={aiLoading}>
                <Icon icon={faLightbulb} />{aiLoading ? 'Thinking...' : 'Suggest skills for me'}
              </button>
            </div>
            {ai && (
              <div className="ai-results">
                <div><AiBadge source={ai.source} /></div>
                {ai.suggestions.length === 0 && <p className="muted" style={{ margin: 0 }}>No more suggestions right now.</p>}
                {ai.suggestions.map((s) => (
                  <div key={s.name} className="ai-item">
                    <div><b>{s.name}</b><small>{s.reason}</small></div>
                    <button type="button" className="btn btn-sm" onClick={() => addDesired(s.name)}><Icon icon={faPlus} />Learn</button>
                  </div>
                ))}
                <small className="muted">Add the ones you like, then save your profile.</small>
              </div>
            )}
          </div>
        </section>

        <button className="btn btn-block" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
      </form>
    </div>
  )
}
