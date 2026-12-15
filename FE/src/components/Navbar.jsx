import { Link } from 'react-router-dom'
import { ROLES } from '../constants'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <header className="navbar">
      <Link to="/" className="brand">SkillSwap</Link>
      {user && <nav className="nav-links"><Link to="/">Marketplace</Link><Link to="/matches">Matches</Link></nav>}
      {user && (
        <div className="nav-right">
          {user.role === ROLES.ADMIN && <Link to="/admin">Admin</Link>}
          <Link to="/profile">My profile</Link>
          <button className="btn btn-outline" onClick={logout}>Logout</button>
        </div>
      )}
    </header>
  )
}
