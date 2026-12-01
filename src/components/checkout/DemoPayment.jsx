import Button from '../shared/Button'

export default function DemoPayment({ onSuccess, onFailure }) {
  return (
    <div className="flex flex-col gap-3 mt-6">
      <p className="text-xs text-muted">Demo checkout. No real payment is taken.</p>
      <Button onClick={onSuccess}>Simulate Success</Button>
      <button onClick={onFailure} className="min-h-[46px] px-6 text-sm font-bold uppercase border border-ink hover:bg-ink hover:text-white transition-colors duration-150">
        Simulate Failure
      </button>
    </div>
  )
}
