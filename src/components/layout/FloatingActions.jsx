import { useLayoutEffect, useRef } from 'react'
import { PackageSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import WhatsAppFloatingButton from './WhatsAppFloatingButton'

const controls = '.buy-now-row, .cart-checkout, .checkout-grid button, .checkout-grid a.button, .toast'
const gap = 8

function getClearance(button, obstacles, viewportHeight) {
  let lift = 0
  for (const obstacle of obstacles) {
    if (!obstacle.width || !obstacle.height || obstacle.bottom <= 0 || obstacle.top >= viewportHeight) continue
    if (obstacle.right + gap <= button.left || obstacle.left - gap >= button.right) continue
    if (obstacle.top - gap >= button.bottom - lift || obstacle.bottom + gap <= button.top - lift) continue
    lift = Math.ceil(button.bottom - obstacle.top + gap)
  }
  return lift
}

export default function FloatingActions() {
  const positionRef = useRef(null)

  useLayoutEffect(() => {
    const position = positionRef.current
    if (!position) return
    const layout = position.parentElement
    let targets = []
    let frame = 0

    function updatePosition() {
      frame = 0
      const stack = position.getBoundingClientRect()
      const obstacles = targets.map((target) => target.getBoundingClientRect()).sort((a, b) => b.bottom - a.bottom)
      const lift = getClearance(stack, obstacles, window.innerHeight)
      position.style.setProperty('--floating-actions-lift', `${lift}px`)
      position.toggleAttribute('data-obstructed', stack.top - lift < gap)
    }

    function schedulePosition() {
      if (!frame) frame = requestAnimationFrame(updatePosition)
    }

    const resizeObserver = new ResizeObserver(schedulePosition)
    function observeControls() {
      targets = [...layout.querySelectorAll(controls)]
      resizeObserver.disconnect()
      resizeObserver.observe(layout)
      resizeObserver.observe(position)
      for (const target of targets) resizeObserver.observe(target)
      schedulePosition()
    }

    const mutationObserver = new MutationObserver(observeControls)
    mutationObserver.observe(layout, { childList: true, subtree: true })
    window.addEventListener('scroll', schedulePosition, { passive: true, capture: true })
    window.addEventListener('resize', schedulePosition)
    observeControls()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
      window.removeEventListener('scroll', schedulePosition, true)
      window.removeEventListener('resize', schedulePosition)
    }
  }, [])

  return (
    <div className="floating-actions" ref={positionRef}>
      <div className="floating-actions-stack">
        <WhatsAppFloatingButton />
        <Link className="floating-action" to="/track-order" aria-label="Track Order">
          <PackageSearch className="floating-action-icon" aria-hidden="true" />
          <span className="floating-action-tooltip" aria-hidden="true">Track Order</span>
        </Link>
      </div>
    </div>
  )
}
