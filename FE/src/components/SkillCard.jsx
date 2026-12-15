export default function SkillCard({ skill, onClick }) {
  return (
    <button className="card card-click skill-card" onClick={() => onClick(skill)}>
      <span className="badge">{skill.category}</span>
      <h3>{skill.name}</h3>
      <p className="muted">
        {skill.offeredCount} offering · {skill.wantedCount} want to learn
      </p>
      <p className="people">{skill.people.map((p) => p.name).join(', ')}</p>
    </button>
  )
}
