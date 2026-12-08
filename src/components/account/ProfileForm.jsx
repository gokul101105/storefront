import { useState } from 'react'
import { saveProfile } from '../../services/userService'
import { useToastStore } from '../../store/toastStore'

export default function ProfileForm({ user }) {
  const [form, setForm] = useState({ name: user.name, email: user.email })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const showToast = useToastStore((s) => s.showToast)
  const dirty = form.name !== user.name || form.email !== user.email

  function handleSubmit(e) {
    e.preventDefault()
    if (!dirty || saving) return
    setSaving(true)
    setError(null)
    saveProfile(user.phone, form)
      .then(() => showToast('Profile updated'))
      .catch((err) => setError(err.message))
      .finally(() => setSaving(false))
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <label>
        Full Name
        <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </label>
      <label>
        Email Address
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
      </label>
      <label>
        Mobile Number
        <input type="tel" className="profile-readonly" value={user.phone} disabled />
        <small className="profile-helper">Your mobile number is used to sign in and can't be changed here.</small>
      </label>
      {error && <span className="field-error">{error}</span>}
      <button className="button dark profile-save" type="submit" disabled={!dirty || saving}>
        {saving ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  )
}
