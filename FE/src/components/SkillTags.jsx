export default function SkillTags({ skills = [], variant = 'offer', empty = 'Nothing added yet' }) {
  if (!skills.length) return <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>{empty}</p>
  return (
    <div className="tags">
      {skills.map((s) => <span key={s.id} className={`tag tag-${variant}`}>{s.name}</span>)}
    </div>
  )
}
