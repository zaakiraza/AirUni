import { useState } from 'react'
import { Link } from 'react-router-dom'
import RequestModal from './RequestModal'
import MatchSummary from './MatchSummary'

export default function MatchCard({ item }) {
  const { student, score, type } = item
  const [open, setOpen] = useState(false)
  return (
    <div className="card match-card">
      <div className={`score score-${type}`}>
        <b>{score}%</b>
        <small>{type === 'mutual' ? 'Mutual' : 'Partial'}</small>
      </div>
      <div className="match-body">
        <h3>{student.name}</h3>
        <p className="muted">{[student.department, student.university].filter(Boolean).join(' · ')}</p>
        <MatchSummary match={item} />
      </div>
      <div className="match-actions">
        <button className="btn btn-sm" onClick={() => setOpen(true)}>Request swap</button>
        <Link className="btn btn-outline btn-sm" to={`/students/${student.id}`}>Profile</Link>
      </div>
      {open && <RequestModal student={student} match={item} onClose={() => setOpen(false)} />}
    </div>
  )
}
