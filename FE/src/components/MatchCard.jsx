import { useState } from 'react'
import { Link } from 'react-router-dom'
import { faHandshake, faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'
import MatchSummary from './MatchSummary'
import RequestModal from './RequestModal'
import { useActivePartners } from '../hooks/useActivePartners'

export default function MatchCard({ item }) {
  const { student, score, type } = item
  const [open, setOpen] = useState(false)
  const inSwap = useActivePartners().has(student.id)
  return (
    <div className="card match-card">
      <div className={`score-ring score-${type}`} style={{ '--pct': score }}>
        <span><b>{score}%</b><small>{type === 'mutual' ? 'Mutual' : 'One-way'}</small></span>
      </div>
      <div className="match-body">
        <h3><Link to={`/students/${student.id}`}>{student.name}</Link></h3>
        <p className="muted">{[student.department, student.university].filter(Boolean).join(' · ') || 'Student'}</p>
        <MatchSummary match={item} />
      </div>
      <div className="match-actions">
        {inSwap
          ? <Link className="btn btn-sm btn-outline" to="/dashboard"><Icon icon={faHandshake} />Swap in progress</Link>
          : <button className="btn btn-sm" onClick={() => setOpen(true)}><Icon icon={faPaperPlane} />Request swap</button>}
        <Link className="btn btn-sm btn-outline" to={`/students/${student.id}`}>View profile</Link>
      </div>
      {open && <RequestModal student={student} match={item} onClose={() => setOpen(false)} />}
    </div>
  )
}
