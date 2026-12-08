import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setSubmitting(true)
    setError(null)
    fetch(`${API_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(body?.message || 'Something went wrong. Please try again.')
        }
        setSent(true)
      })
      .catch((err) => setError(err.message))
      .finally(() => setSubmitting(false))
  }

  if (sent) {
    return (
      <div className="notice">
        <strong>Thanks, your message is with us.</strong>
        <p>We usually reply within two working days.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
      </label>
      <label>
        Message
        <textarea rows={5} value={form.message} onChange={(e) => set('message', e.target.value)} required />
      </label>
      {error && <span className="field-error">{error}</span>}
      <button className="button" type="submit" disabled={submitting}>
        {submitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
