import { Link } from 'react-router-dom'
import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import Avatar from './Avatar'
import Icon from './Icon'
import SkillTags from './SkillTags'

export default function StudentCard({ student }) {
  return (
    <Link to={`/students/${student.id}`} className="card card-click student-card">
      <div className="student-head">
        <Avatar name={student.name} size={46} />
        <div>
          <h3>{student.name}</h3>
          <p className="muted">{student.department || student.university || 'Student'}</p>
        </div>
      </div>
      <span className="label-sm">Can teach</span>
      <SkillTags skills={student.offeredSkills} variant="offer" empty="Nothing yet" />
      <span className="label-sm">Wants to learn</span>
      <SkillTags skills={student.desiredSkills} variant="want" empty="Nothing yet" />
      <span className="card-foot">View profile <Icon icon={faArrowRight} /></span>
    </Link>
  )
}
