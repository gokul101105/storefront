import { useState } from 'react'
import { saveUser } from '../../services/userService'
import { useToastStore } from '../../store/toastStore'

export default function ProfileForm({ user }) {
  const [form, setForm] = useState({ name: user.name, email: user.email })
  const showToast = useToastStore((s) => s.showToast)

  function handleSubmit(e) {
    e.preventDefault()
    saveUser({ ...user, ...form })
    showToast('Profile updated')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </label>
      <label>
        Email
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
      </label>
      <label>
        Mobile number
        <input type="tel" value={user.phone} disabled />
      </label>
      <button className="button" type="submit">
        Save profile
      </button>
    </form>
  )
}
