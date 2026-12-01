export default function EmptyState({ title, text, action }) {
  return (
    <div className="catalogue-state">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
