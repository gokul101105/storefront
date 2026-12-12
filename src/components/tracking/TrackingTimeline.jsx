import { Check, Circle } from 'lucide-react'
import { formatDate } from '../../lib/format'

// Renders the server-computed stage list from the Track Order API as-is —
// it never infers or recomputes stages itself, so there's nothing about the
// underlying fulfilment method to leak client-side.
export default function TrackingTimeline({ tracking }) {
  if (tracking.cancelled) {
    return (
      <ol className="status-timeline status-timeline-horizontal">
        <li className="ended">
          <strong>Order Cancelled</strong>
          <span>{tracking.reason || 'This order was cancelled.'}</span>
          {tracking.at && <span>{formatDate(tracking.at)}</span>}
        </li>
      </ol>
    )
  }

  return (
    <ol className="status-timeline status-timeline-horizontal">
      {tracking.stages.map((stage) => {
        const state = stage.done ? 'done' : stage.current ? 'current' : 'upcoming'
        return (
          <li key={stage.key} className={state}>
            {state === 'done' ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
            <strong>{stage.label}</strong>
            <span>{state === 'upcoming' ? stage.description : stage.at ? formatDate(stage.at) : stage.description}</span>
          </li>
        )
      })}
    </ol>
  )
}
