export default function Eyebrow({ text, dark = false }) {
  if (!text) return null
  return (
    <div className={dark ? 'eyebrow dark' : 'eyebrow'}>
      <span /> {text}
    </div>
  )
}
