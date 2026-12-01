import { useState } from 'react'
import Button from '../shared/Button'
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
    return <p className="text-sm font-bold">Thanks, we'll get back to you soon.</p>
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
      <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Name" required className="border border-border px-3 py-2 text-sm" />
      <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Email" required className="border border-border px-3 py-2 text-sm" />
      <textarea value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Message" required rows={4} className="border border-border px-3 py-2 text-sm" />
      <Button type="submit">Send Message</Button>
    </form>
  )
}
