import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { faGauge, faPeopleArrows, faRightFromBracket, faRightLeft, faShieldHalved, faStore } from '@fortawesome/free-solid-svg-icons'
import { exchangeApi } from '../api/exchange.api'
import { ROLES } from '../constants'
import { useAuth } from '../hooks/useAuth'
import Avatar from './Avatar'
import Icon from './Icon'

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

  if (!user) return null

  const link = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand"><span className="brand-mark"><Icon icon={faRightLeft} /></span>TaleemLink</Link>
        <nav className="nav-links">
          <NavLink to="/" end className={link}><Icon icon={faStore} /><span>Marketplace</span></NavLink>
          <NavLink to="/matches" className={link}><Icon icon={faPeopleArrows} /><span>Matches</span></NavLink>
          <NavLink to="/dashboard" className={link}>
            <Icon icon={faGauge} /><span>Dashboard</span>
            {pending > 0 && <span className="count">{pending}</span>}
          </NavLink>
          {user.role === ROLES.ADMIN && <NavLink to="/admin" className={link}><Icon icon={faShieldHalved} /><span>Admin</span></NavLink>}
        </nav>
        <div className="nav-right">
          <Link to="/profile" className="nav-user" title="My profile">
            <Avatar name={user.name} size={34} />
            <span>{user.name.split(' ')[0]}</span>
          </Link>
          <button className="icon-btn" onClick={logout} title="Log out" aria-label="Log out"><Icon icon={faRightFromBracket} /></button>
        </div>
      </div>
    </header>
  )
}
