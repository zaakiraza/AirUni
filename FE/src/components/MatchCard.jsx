import { Link } from 'react-router-dom'
import MatchSummary from './MatchSummary'

export default function MatchCard({ item }) {
  const { student, score, type } = item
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
      <Link className="btn btn-outline" to={`/students/${student.id}`}>View profile</Link>
    </div>
  )
}
