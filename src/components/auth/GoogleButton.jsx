import { useEffect, useRef, useState } from 'react'

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'
const MAX_WIDTH = 400
let scriptPromise = null

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = resolve
    script.onerror = () => reject(new Error('Could not load Google sign-in. Check your connection.'))
    document.head.appendChild(script)
  })
  return scriptPromise
}

// Google Identity Services ID-token-credential button. Requires
// VITE_GOOGLE_CLIENT_ID — the caller (LoginFlow) only renders this at all
// once it has confirmed a client id is configured, so there is no
// customer-facing "not configured" state to design for here; the dev-only
// diagnostic below is gated behind import.meta.env.DEV so it never reaches
// a real customer.
export default function GoogleButton({ onCredential }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const slotRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!clientId || !slotRef.current) return
    let cancelled = false
    const width = Math.min(MAX_WIDTH, slotRef.current.parentElement?.offsetWidth || MAX_WIDTH)
    loadGoogleScript()
      .then(() => {
        if (cancelled || !slotRef.current) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => onCredential(response.credential),
        })
        window.google.accounts.id.renderButton(slotRef.current, {
          type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular',
          text: 'continue_with', logo_alignment: 'center', width,
        })
      })
      .catch((err) => setError(err.message))
    return () => {
      cancelled = true
    }
  }, [clientId, onCredential])

  if (!clientId) {
    return import.meta.env.DEV ? (
      <p className="auth-legal">[dev only] VITE_GOOGLE_CLIENT_ID is not set — Google sign-in is hidden for customers.</p>
    ) : null
  }

  return (
    <div className="google-button-slot">
      <div ref={slotRef} />
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
