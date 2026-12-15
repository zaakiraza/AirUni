import { Link } from 'react-router-dom'
import { faCompass } from '@fortawesome/free-solid-svg-icons'
import EmptyState from '../components/EmptyState'

export default function NotFound() {
  return (
    <div className="container narrow" style={{ paddingTop: 60 }}>
      <EmptyState icon={faCompass} title="We couldn't find that page" action={<Link className="btn" to="/">Back to the marketplace</Link>}>
        The link may be broken or the page may have moved.
      </EmptyState>
    </div>
  )
}
