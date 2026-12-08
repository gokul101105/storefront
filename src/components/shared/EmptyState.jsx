export default function EmptyState({ title, text, action, icon }) {
  return (
    <div className="catalogue-state">
      {icon && <span className="catalogue-state-icon" aria-hidden="true">{icon}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
