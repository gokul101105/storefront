import { useState } from 'react'

export default function ProfileCompleteStep({ phone, suggestedName = '', suggestedEmail = '', onSubmit }) {
  const [name, setName] = useState(suggestedName)
  const [email, setEmail] = useState(suggestedEmail)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (saving) return
    if (!name.trim()) {
      setError('Enter your name.')
      return
    }
    setError(null)
    setSaving(true)
    onSubmit({ name: name.trim(), email: email.trim() })
      .catch((err) => setError(err.message))
      .finally(() => setSaving(false))
  }

  return (
    <div className="auth-step">
      <div className="auth-heading">
        <h1>Complete your profile</h1>
        <p>Just a few details and you're ready to shop.</p>
      </div>
      <form className="profile-form" onSubmit={handleSubmit}>
        <label>
          Full Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <label>
          Mobile Number
          <input type="tel" className="profile-readonly" value={phone} disabled />
        </label>
        <label>
          Email Address <small>(optional)</small>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {error && (
          <span className="field-error" role="alert">
            {error}
          </span>
        )}
        <button className="button dark" type="submit" disabled={saving}>
          {saving ? (
            <>
              <span className="auth-spinner" aria-hidden="true" /> Creating…
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>
    </div>
  )
}
