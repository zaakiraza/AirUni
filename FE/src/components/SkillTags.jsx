export default function SkillTags({ skills = [], variant = 'offer', empty = 'None added yet' }) {
  if (!skills.length) return <p className="muted">{empty}</p>
  return (
    <div className="tags">
      {skills.map((s) => <span key={s.id} className={`tag tag-${variant}`}>{s.name}</span>)}
    </div>
  )
}
