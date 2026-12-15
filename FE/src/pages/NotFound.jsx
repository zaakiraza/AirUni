import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="center-card">
      <h1>404</h1>
      <p className="muted">Page not found.</p>
      <Link to="/">Go home</Link>
    </div>
  )
}
