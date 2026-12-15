import { faArrowRight, faChalkboardUser, faGraduationCap } from '@fortawesome/free-solid-svg-icons'
import { categoryMeta } from '../utils/categories'
import Avatar from './Avatar'
import Icon from './Icon'

export default function SkillCard({ skill, onClick }) {
  const meta = categoryMeta(skill.category)
  return (
    <button className="card card-click skill-card" onClick={() => onClick(skill)}>
      <span className="skill-icon" style={{ background: meta.bg, color: meta.color }}><Icon icon={meta.icon} /></span>
      <h3>{skill.name}</h3>
      <span className="skill-cat">{skill.category}</span>
      <div className="skill-counts">
        <span><Icon icon={faChalkboardUser} /><b>{skill.offeredCount}</b> teaching</span>
        <span><Icon icon={faGraduationCap} /><b>{skill.wantedCount}</b> want to learn</span>
      </div>
      <div className="skill-foot">
        <span className="avatar-stack">{skill.people.map((p) => <Avatar key={p.id} name={p.name} size={26} />)}</span>
        <span className="card-foot" style={{ margin: 0 }}>See students <Icon icon={faArrowRight} /></span>
      </div>
    </button>
  )
}
