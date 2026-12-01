export default function EmptyState({ title, text, action }) {
  return (
    <div className="bg-surface text-center py-20 px-6">
      <h3 className="font-display uppercase text-3xl font-extrabold mb-2">{title}</h3>
      {text && <p className="text-muted mb-6">{text}</p>}
      {action}
    </div>
  )
}
