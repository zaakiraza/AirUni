import { Link } from 'react-router-dom'

const LABELS = { pending: 'Pending', accepted: 'Accepted', rejected: 'Rejected', cancelled: 'Cancelled', completed: 'Completed' }

export default function ExchangeCard({ exchange, meId, busy, onAction }) {
  const iAmRequester = exchange.requester.id === meId
  const other = iAmRequester ? exchange.recipient : exchange.requester
  const iTeach = iAmRequester ? exchange.offerSkill : exchange.wantSkill
  const iLearn = iAmRequester ? exchange.wantSkill : exchange.offerSkill
  const { status } = exchange

  return (
    <div className="card exchange-card">
      <div className="exchange-top">
        <div>
          <small className="muted">{iAmRequester ? 'Sent to' : 'Received from'}</small>
          <h3><Link to={`/students/${other.id}`}>{other.name}</Link></h3>
        </div>
        <span className={`status status-${status}`}>{LABELS[status]}</span>
      </div>
      <p className="swap">
        <span className="tag tag-offer">You teach: {iTeach.name}</span>
        <span className="arrow">⇄</span>
        <span className="tag tag-want">You learn: {iLearn.name}</span>
      </p>
      {exchange.message && <p className="quote">“{exchange.message}”</p>}
      <small className="muted">{new Date(exchange.updatedAt).toLocaleString()}</small>
      <div className="actions">
        {status === 'pending' && !iAmRequester && (
          <>
            <button className="btn btn-sm" disabled={busy} onClick={() => onAction(exchange.id, 'accept')}>Accept</button>
            <button className="btn btn-sm btn-danger" disabled={busy} onClick={() => onAction(exchange.id, 'reject')}>Reject</button>
          </>
        )}
        {status === 'pending' && iAmRequester && (
          <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => onAction(exchange.id, 'cancel')}>Cancel request</button>
        )}
        {status === 'accepted' && (
          <button className="btn btn-sm" disabled={busy} onClick={() => onAction(exchange.id, 'complete')}>Mark as completed</button>
        )}
      </div>
    </div>
  )
}
