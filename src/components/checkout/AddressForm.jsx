import { useState } from 'react'
import Button from '../shared/Button'

const EMPTY = { line1: '', city: '', state: '', pincode: '', isDefault: false }

export default function AddressForm({ onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = {}
    if (!form.line1.trim()) nextErrors.line1 = 'Address is required'
    if (!form.city.trim()) nextErrors.city = 'City is required'
    if (!form.state.trim()) nextErrors.state = 'State is required'
    if (!/^\d{6}$/.test(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({ ...form, id: `a${Date.now()}` })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
      <Field label="Address line" value={form.line1} onChange={(v) => set('line1', v)} error={errors.line1} />
      <Field label="City" value={form.city} onChange={(v) => set('city', v)} error={errors.city} />
      <Field label="State" value={form.state} onChange={(v) => set('state', v)} error={errors.state} />
      <Field label="Pincode" value={form.pincode} onChange={(v) => set('pincode', v)} error={errors.pincode} maxLength={6} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />
        Set as default
      </label>
      <div className="flex gap-3">
        <Button type="submit">Save Address</Button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm font-bold underline">
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function Field({ label, value, onChange, error, maxLength }) {
  return (
    <div>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        className="border border-border px-3 py-2 text-sm w-full"
      />
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}
