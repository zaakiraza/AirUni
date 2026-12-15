import { Link } from 'react-router-dom'
import SkillTags from './SkillTags'

export default function StudentCard({ student }) {
  return (
    <Link to={`/students/${student.id}`} className="card card-click student-card">
      <div className="profile-head">
        <div className="avatar">{student.name[0]?.toUpperCase()}</div>
        <div>
          <h3>{student.name}</h3>
          <p className="muted">{student.department || student.university || '—'}</p>
        </div>
      </div>
      <small className="muted">Can teach</small>
      <SkillTags skills={student.offeredSkills} variant="offer" empty="—" />
      <small className="muted">Wants to learn</small>
      <SkillTags skills={student.desiredSkills} variant="want" empty="—" />
    </Link>
  )
}
