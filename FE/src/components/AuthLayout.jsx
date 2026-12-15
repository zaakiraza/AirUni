import { Link } from 'react-router-dom'
import { faGraduationCap, faHandshake, faRightLeft, faUsers } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'

const POINTS = [
  [faGraduationCap, 'Learn for free', 'Pick up design, code, editing and more from fellow students.'],
  [faHandshake, 'Fair swaps', 'You teach something you know, and learn something you want.'],
  [faUsers, 'Matched for you', 'We suggest students whose skills fit yours both ways.'],
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <Link to="/" className="brand brand-light"><span className="brand-mark"><Icon icon={faRightLeft} /></span>TaleemLink</Link>
        <div>
          <h2>Learn something new.<br />Teach something you love.</h2>
          <ul>
            {POINTS.map(([icon, head, text]) => (
              <li key={head}>
                <span className="point-icon"><Icon icon={icon} /></span>
                <span><b>{head}</b><br />{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <small>No money involved. Ever.</small>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </main>
    </div>
  )
}
