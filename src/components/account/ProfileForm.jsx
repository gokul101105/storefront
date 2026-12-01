import { useState } from 'react'
import { saveUser } from '../../services/userService'
import { useToastStore } from '../../store/toastStore'
import Button from '../shared/Button'

export default function ProfileForm({ user }) {
  const [form, setForm] = useState({ name: user.name, email: user.email })
  const showToast = useToastStore((s) => s.showToast)

  function handleSubmit(e) {
    e.preventDefault()
    saveUser({ ...user, ...form })
    showToast('Profile updated')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
      <input
        type="text"
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        placeholder="Name"
        aria-label="Name"
        className="border border-border px-3 py-2 text-sm"
      />
      <input
        type="email"
        value={form.email}
        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        placeholder="Email"
        aria-label="Email"
        className="border border-border px-3 py-2 text-sm"
      />
      <input type="tel" value={user.phone} disabled aria-label="Phone" className="border border-border px-3 py-2 text-sm bg-surface" />
      <Button type="submit">Save Profile</Button>
    </form>
  )
}
