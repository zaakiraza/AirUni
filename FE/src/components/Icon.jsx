import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

// Thin wrapper so every icon is sized/spaced the same way
export default function Icon({ icon, className = '', ...props }) {
  return <FontAwesomeIcon icon={icon} className={`icon ${className}`} {...props} />
}
