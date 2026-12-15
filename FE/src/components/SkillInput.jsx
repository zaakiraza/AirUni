import { useId, useState } from 'react'
import { faXmark } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'

// Tag editor: type a skill, press Enter or comma to add; click the x to remove
export default function SkillInput({ label, value, onChange, placeholder, error, suggestions = [], variant = 'offer' }) {
  const [text, setText] = useState('')
  const listId = useId()

  const add = () => {
    const skill = text.trim()
    if (skill && !value.some((s) => s.toLowerCase() === skill.toLowerCase())) onChange([...value, skill])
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
      <span className="field-label">{label}</span>
      <div className={`tag-input ${error ? 'invalid' : ''}`}>
        {value.map((s) => (
          <span key={s} className={`tag tag-${variant}`}>
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(value.filter((x) => x !== s))}><Icon icon={faXmark} /></button>
          </span>
        ))}
        <input list={listId} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} onBlur={add} placeholder={value.length ? '' : placeholder} />
      </div>
      <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      {error && <small className="field-error">{error}</small>}
    </div>
  )
}
