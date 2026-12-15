import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faPaperPlane, faPen } from '@fortawesome/free-solid-svg-icons'
import { aiApi } from '../api/ai.api'
import { exchangeApi } from '../api/exchange.api'
import { useAuth } from '../hooks/useAuth'
import Icon from './Icon'
import Modal from './Modal'

// student: { id, name, offeredSkills: [{id,name}] }   match: optional, used to preselect skills
export default function RequestModal({ student, match, onClose, onSent }) {
  const { user } = useAuth()
  const mine = user.offeredSkills
  const theirs = student.offeredSkills
  const [offerSkillId, setOffer] = useState(match?.youTeach?.[0]?.id || mine[0]?.id || '')
  const [wantSkillId, setWant] = useState(match?.theyTeach?.[0]?.id || theirs[0]?.id || '')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [drafting, setDrafting] = useState(false)

  const cannotSend = !mine.length || !theirs.length

  const draft = async () => {
    setDrafting(true)
    try {
      const { data } = await aiApi.requestMessage({ recipientId: student.id, offerSkillId, wantSkillId })
      setMessage(data.message)
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setDrafting(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await exchangeApi.create({ recipientId: student.id, offerSkillId, wantSkillId, message })
      toast.success(`Request sent to ${student.name}`)
      onSent?.()
      onClose()
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal title={`Swap skills with ${student.name.split(' ')[0]}`} onClose={onClose}>
      {cannotSend ? (
        <p className="muted">
          {!mine.length
            ? <>Add at least one skill you can teach in <Link to="/profile">your profile</Link> first.</>
            : <>{student.name} hasn&apos;t listed any skills to teach yet.</>}
        </p>
      ) : (
        <form onSubmit={submit}>
          <label className="field">
            <span className="field-label">I will teach</span>
            <select value={offerSkillId} onChange={(e) => setOffer(e.target.value)}>
              {mine.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label">I want to learn</span>
            <select value={wantSkillId} onChange={(e) => setWant(e.target.value)}>
              {theirs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              Message (optional)
              <button type="button" className="link" onClick={draft} disabled={drafting}><Icon icon={faPen} /> {drafting ? 'Writing...' : 'Write it for me'}</button>
            </span>
            <textarea rows={4} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Say hi and suggest when you could meet" />
          </label>
          <button className="btn btn-block" disabled={sending}><Icon icon={faPaperPlane} />{sending ? 'Sending...' : 'Send request'}</button>
        </form>
      )}
    </Modal>
  )
}
