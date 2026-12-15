import Icon from './Icon'

export default function EmptyState({ icon, title, children, action }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon icon={icon} /></span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}
