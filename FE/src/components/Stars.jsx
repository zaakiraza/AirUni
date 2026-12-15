import { faStar } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'

export default function Stars({ value, onChange, size = '1rem' }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          disabled={!onChange}
          className={n <= Math.round(value) ? 'on' : ''}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange?.(n)}
        >
          <Icon icon={faStar} />
        </button>
      ))}
    </span>
  )
}
