import { useState } from 'react'
import { Link } from 'react-router-dom'
import { faArrowRightArrowLeft, faCheck, faEnvelope, faQuoteLeft, faStar } from '@fortawesome/free-solid-svg-icons'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import Avatar from './Avatar'
import Icon from './Icon'
import ReviewModal from './ReviewModal'

const LABELS = { pending: 'Pending', accepted: 'Accepted', rejected: 'Rejected', cancelled: 'Cancelled', completed: 'Completed' }

export default function ExchangeCard({ exchange, meId, busy, onAction, onReviewed }) {
  const [reviewing, setReviewing] = useState(false)
  const iAmRequester = exchange.requester.id === meId
  const other = iAmRequester ? exchange.recipient : exchange.requester
  const iTeach = iAmRequester ? exchange.offerSkill : exchange.wantSkill
  const iLearn = iAmRequester ? exchange.wantSkill : exchange.offerSkill
  const { status } = exchange
  const showContact = (status === 'accepted' || status === 'completed') && (other.email || other.phone)

  return (
    <div className="card exchange-card">
      <div className="exchange-top">
        <div className="exchange-who">
          <Avatar name={other.name} size={42} />
          <div>
            <small>{iAmRequester ? 'You sent a request to' : 'Request from'}</small>
            <h3><Link to={`/students/${other.id}`}>{other.name}</Link></h3>
          </div>
        </div>
        <span className={`status status-${status}`}>{LABELS[status]}</span>
      </div>

      <div className="swap-row">
        <div className="swap-chip swap-give"><small>You teach</small><b>{iTeach.name}</b></div>
        <Icon icon={faArrowRightArrowLeft} className="swap-arrow" />
        <div className="swap-chip swap-get"><small>You learn</small><b>{iLearn.name}</b></div>
      </div>

      {exchange.message && <p className="quote"><Icon icon={faQuoteLeft} /><span>{exchange.message}</span></p>}

      {showContact && (
        <div className="contact">
          <b>Contact {other.name.split(' ')[0]} to plan your sessions</b>
          {other.email && <span><Icon icon={faEnvelope} /><a href={`mailto:${other.email}`}>{other.email}</a></span>}
          {other.phone && <span><Icon icon={faWhatsapp} /><a href={`https://wa.me/${other.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{other.phone}</a></span>}
        </div>
      )}

      <div className="exchange-foot">
        <small>Updated {new Date(exchange.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small>
        <div className="actions">
          {status === 'pending' && !iAmRequester && (
            <>
              <button className="btn btn-sm" disabled={busy} onClick={() => onAction(exchange.id, 'accept')}>Accept</button>
              <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => onAction(exchange.id, 'reject')}>Decline</button>
            </>
          )}
          {status === 'pending' && iAmRequester && (
            <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => onAction(exchange.id, 'cancel')}>Cancel request</button>
          )}
          {status === 'accepted' && (
            <button className="btn btn-sm" disabled={busy} onClick={() => onAction(exchange.id, 'complete')}><Icon icon={faCheck} />Mark as completed</button>
          )}
          {status === 'completed' && (exchange.reviewedByMe
            ? <span className="muted"><Icon icon={faCheck} /> You reviewed this swap</span>
            : <button className="btn btn-sm" onClick={() => setReviewing(true)}><Icon icon={faStar} />Leave a review</button>)}
        </div>
      </div>
      {reviewing && <ReviewModal exchange={exchange} otherName={other.name} onClose={() => setReviewing(false)} onDone={onReviewed} />}
    </div>
  )
}
