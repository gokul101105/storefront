export default function Loader({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="aspect-[4/5] bg-surface animate-pulse" />
      ))}
    </div>
  )
}
