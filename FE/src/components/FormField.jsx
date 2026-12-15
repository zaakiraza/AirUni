import { useState } from 'react'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'

export default function FormField({ label, name, error, icon, type = 'text', hint, ...props }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className={`input-wrap ${error ? 'invalid' : ''}`}>
        {icon && <Icon icon={icon} className="input-icon" />}
        <input name={name} type={isPassword && show ? 'text' : type} {...props} />
        {isPassword && (
          <button type="button" className="icon-btn input-toggle" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((s) => !s)}>
            <Icon icon={show ? faEyeSlash : faEye} />
          </button>
        )}
      </span>
      {hint && !error && <small className="muted">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}
