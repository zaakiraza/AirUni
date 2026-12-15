import { useState } from 'react'

// Tag editor: type a skill, press Enter or comma to add; click × to remove
export default function SkillInput({ label, value, onChange, placeholder, error, suggestions = [] }) {
  const [text, setText] = useState('')

  const add = () => {
    const skill = text.trim()
    if (skill && !value.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      onChange([...value, skill])
    }
    setText('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add()
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="field">
      <span>{label}</span>
      <div className={`tag-input ${error ? 'invalid' : ''}`}>
        {value.map((s) => (
          <span key={s} className="tag">
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(value.filter((x) => x !== s))}>×</button>
          </span>
        ))}
        <input list={`sugg-${label}`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} onBlur={add} placeholder={placeholder} />
      </div>
      <datalist id={`sugg-${label}`}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      {error && <small className="field-error">{error}</small>}
    </div>
  )
}
