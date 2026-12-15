import { avatarStyle, initials } from '../utils/avatar'

export default function Avatar({ name, size = 44, className = '' }) {
  return (
    <span
      className={`avatar ${className}`}
      style={{ ...avatarStyle(name), width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
