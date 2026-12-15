import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { exchangeApi } from '../api/exchange.api'
import { ROLES } from '../constants'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [pending, setPending] = useState(0)
  const userId = user?.id

  // refresh the badge on navigation and whenever an exchange changes
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    const load = () => exchangeApi.summary().then(({ data }) => active && setPending(data.incomingPending)).catch(() => {})
    load()
    window.addEventListener('exchanges:changed', load)
    return () => { active = false; window.removeEventListener('exchanges:changed', load) }
  }, [userId, location.pathname])
  return (
    <header className="navbar">
      <Link to="/" className="brand">SkillSwap</Link>
      {user && <nav className="nav-links"><Link to="/">Marketplace</Link><Link to="/matches">Matches</Link><Link to="/dashboard">Dashboard{pending > 0 && <span className="count">{pending}</span>}</Link></nav>}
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
