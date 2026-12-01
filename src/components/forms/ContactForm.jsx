import { useState } from 'react'
import { readStorage, writeStorage } from '../../lib/storage'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    const submissions = readStorage('dripp_contact_submissions', [])
    writeStorage('dripp_contact_submissions', [...submissions, form])
    setSent(true)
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
      <button className="button" type="submit">
        Send message
      </button>
    </form>
  )
}
