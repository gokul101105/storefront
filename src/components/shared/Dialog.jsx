import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ title, close, children, drawer = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    el.showModal()
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = original
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={drawer ? 'drawer' : ''}
      aria-modal="true"
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="dialog-head">
        <h2 id="dialog-title">{title}</h2>
        <button className="icon" type="button" autoFocus aria-label="Close" onClick={close}>
          <X aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
