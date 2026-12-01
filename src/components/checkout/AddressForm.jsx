import { useState } from 'react'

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
    // Any six-digit pincode is serviceable in this demo.
    if (!/^\d{6}$/.test(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    onSave({ ...form, id: `a${Date.now()}` })
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="address-fields">
        <legend>New delivery address</legend>
        <div className="form-grid">
          <label className="full">
            Address line
            <input type="text" value={form.line1} onChange={(e) => set('line1', e.target.value)} />
            {errors.line1 && <span className="field-error">{errors.line1}</span>}
          </label>
          <label>
            City
            <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)} />
            {errors.city && <span className="field-error">{errors.city}</span>}
          </label>
          <label>
            State
            <input type="text" value={form.state} onChange={(e) => set('state', e.target.value)} />
            {errors.state && <span className="field-error">{errors.state}</span>}
          </label>
          <label>
            Pincode
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => set('pincode', e.target.value)}
            />
            {errors.pincode && <span className="field-error">{errors.pincode}</span>}
          </label>
          <label className="radio full">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => set('isDefault', e.target.checked)}
            />
            <span>Set as default address</span>
          </label>
        </div>
      </fieldset>
      <div className="address-actions">
        <button className="button" type="submit">
          Save address
        </button>
        {onCancel && (
          <button type="button" className="text-link" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
