import Button from './Button'

export default function ErrorState({ retry }) {
  return (
    <div className="bg-surface text-center py-20 px-6">
      <h3 className="font-display uppercase text-3xl font-extrabold mb-2">Something went wrong</h3>
      <p className="text-muted mb-6">Please try again.</p>
      {retry && <Button onClick={retry}>Retry</Button>}
    </div>
  )
}
