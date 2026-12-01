export default function Eyebrow({ text, className = '' }) {
  if (!text) return null
  return (
    <p className={`text-[11px] font-bold uppercase tracking-[2px] ${className}`}>{text}</p>
  )
}
