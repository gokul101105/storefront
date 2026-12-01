const STEPS = ['PLACED', 'SHIPPED', 'DELIVERED']

export default function OrderTimeline({ status }) {
  if (status === 'CANCELLED' || status === 'FAILED') {
    return <p className="text-sm font-bold uppercase text-red-600">Order {status.toLowerCase()}</p>
  }

  const activeIndex = status === 'RETURN_REQUESTED' ? STEPS.length - 1 : STEPS.indexOf(status)

  return (
    <div className="flex items-center gap-2">
      {STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-2 flex-1">
          <div className={`w-3 h-3 rounded-full ${i <= activeIndex ? 'bg-ink' : 'bg-border'}`} />
          <span className="text-xs font-bold uppercase">{step}</span>
          {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < activeIndex ? 'bg-ink' : 'bg-border'}`} />}
        </div>
      ))}
    </div>
  )
}
