import { useState } from 'react'
import toast from 'react-hot-toast'
import { reviewApi } from '../api/review.api'
import Modal from './Modal'
import Stars from './Stars'

export default function ReviewModal({ exchange, otherName, onClose, onDone }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await reviewApi.create({ exchangeId: exchange.id, rating, comment })
      toast.success('Thanks for your review!')
      onDone()
      onClose()
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={`How was your swap with ${otherName.split(' ')[0]}?`} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field"><span className="field-label">Your rating</span><Stars value={rating} onChange={setRating} size="2rem" /></div>
        <label className="field">
          <span className="field-label">Comment (optional)</span>
          <textarea rows={3} maxLength={300} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What went well? Anything others should know?" />
        </label>
        <button className="btn btn-block" disabled={saving}>{saving ? 'Saving...' : 'Submit review'}</button>
      </form>
    </Modal>
  )
}
