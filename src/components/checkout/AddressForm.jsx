import { useState } from 'react'

const EMPTY = { name: '', line1: '', city: '', state: '', pincode: '', isDefault: false }
const GUEST_EMPTY = { ...EMPTY, phone: '' }

// Pass `address` to edit an existing one in place (same id preserved on
// save) — omit it (as Checkout.jsx does) to add a brand-new address.
// `requirePhone` adds a mobile number field and includes it in the saved
// object — used for guest checkout, where there's no logged-in session to
// supply a phone number from. Existing (logged-in) callers that omit it get
// byte-for-byte the same form as before.
export default function AddressForm({ address, onSave, onCancel, requirePhone = false }) {
  const [form, setForm] = useState(address ?? (requirePhone ? GUEST_EMPTY : EMPTY))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = {}
    if (requirePhone && !/^\d{10}$/.test(form.phone)) nextErrors.phone = 'Enter a valid 10-digit mobile number'
    if (!form.name.trim()) nextErrors.name = 'Name is required'
    if (!form.line1.trim()) nextErrors.line1 = 'Address is required'
    if (!form.city.trim()) nextErrors.city = 'City is required'
    if (!form.state.trim()) nextErrors.state = 'State is required'
    // Any six-digit pincode is serviceable in this demo.
    if (!/^\d{6}$/.test(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setSaveError('')
    setSaving(true)
    // onSave is expected to return a promise (both callers hit the same
    // backend save endpoint) — wrapped in Promise.resolve so a save failure
    // (expired session, network blip) shows up here instead of disappearing
    // silently, which was the actual bug: nothing was ever wrong with the
    // validation or persistence logic, just that failures went unhandled.
    Promise.resolve(onSave({ ...form, id: address?.id ?? `a${Date.now()}` }))
      .catch((error) => setSaveError(error?.message || 'Could not save this address. Please try again.'))
      .finally(() => setSaving(false))
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="address-fields" disabled={saving}>
        <legend>{address ? 'Edit address' : 'New delivery address'}</legend>
        {saveError && <p className="field-error" role="alert">{saveError}</p>}
        <div className="form-grid">
          <label className="full">
            Full name
            <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
          {requirePhone && (
            <label className="full">
              Mobile number
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </label>
          )}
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
        <button className="button" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save address'}
        </button>
        {onCancel && (
          <button type="button" className="text-link" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
