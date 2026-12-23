import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus } from 'lucide-react'
import { getUser, saveAddress } from '../services/userService'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import ProfileForm from '../components/account/ProfileForm'
import AccountSidebar from '../components/account/AccountSidebar'
import AddressForm from '../components/checkout/AddressForm'
import EmptyState from '../components/shared/EmptyState'

export default function Account() {
  const phone = useAuthStore((s) => s.phone)
  // undefined = not fetched yet.
  const [user, setUser] = useState(undefined)
  // null = closed, {} = adding a new address, an address object = editing it.
  const [editing, setEditing] = useState(null)
  const [settingDefaultId, setSettingDefaultId] = useState(null)

  useEffect(() => {
    let current = true
    getUser(phone)
      .then((result) => {
        if (current) setUser(result)
      })
      .catch(() => {
        if (current) setUser({ phone, name: '', email: '', addresses: [] })
      })
    return () => {
      current = false
    }
  }, [phone])

  if (user === undefined) return null

  function handleSaveAddress(address) {
    return saveAddress(phone, address).then((updated) => {
      setUser(updated)
      setEditing(null)
    })
  }

  function handleSetDefault(address) {
    setSettingDefaultId(address.id)
    saveAddress(phone, { ...address, isDefault: true })
      .then(setUser)
      .catch((error) => useToastStore.getState().showToast(error?.message || 'Could not set this as default. Please try again.'))
      .finally(() => setSettingDefaultId(null))
  }

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / My Account
      </p>
      <h1 className="account-heading">Your account</h1>
      <p className="account-subtitle">Manage your profile, addresses and orders.</p>

      <div className="account-dashboard">
        <AccountSidebar />

        <div className="account-main">
          <section className="order-panel account-card">
            <div className="account-card-head">
              <h2>Personal Information</h2>
              <p className="muted">Manage your personal details and contact information.</p>
            </div>
            <ProfileForm user={user} />
          </section>

          <section className="order-panel account-card" id="addresses">
            <div className="account-card-head">
              <h2>
                Saved Addresses
                {user.addresses.length > 0 && <span className="shop-filter-count-badge">{user.addresses.length}</span>}
              </h2>
              <p className="muted">Manage your saved delivery addresses.</p>
            </div>

            {user.addresses.length === 0 && !editing && (
              <EmptyState
                icon={<MapPin size={24} aria-hidden="true" />}
                title="No saved addresses"
                text="Add a delivery address so checkout is faster next time."
                action={
                  <button className="button" type="button" onClick={() => setEditing({})}>
                    Add address
                  </button>
                }
              />
            )}

            {user.addresses.length > 0 && (
              <div className="account-addresses">
                {user.addresses.map((address) => (
                  <div className="account-address-card" key={address.id}>
                    <div>
                      {address.name && <strong>{address.name}</strong>}
                      <p>{address.line1}</p>
                      <p>
                        {address.city}, {address.state} − {address.pincode}
                      </p>
                    </div>
                    <div className="account-address-actions">
                      {address.isDefault ? (
                        <span className="status-tag active">Default</span>
                      ) : (
                        <button
                          type="button"
                          className="text-link"
                          disabled={settingDefaultId === address.id}
                          onClick={() => handleSetDefault(address)}
                        >
                          {settingDefaultId === address.id ? 'Setting…' : 'Set as default'}
                        </button>
                      )}
                      <button type="button" className="text-link" onClick={() => setEditing(address)}>
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editing ? (
              <AddressForm
                key={editing.id ?? 'new'}
                address={editing.id ? editing : null}
                onSave={handleSaveAddress}
                onCancel={() => setEditing(null)}
              />
            ) : (
              user.addresses.length > 0 && (
                <div className="address-actions">
                  <button type="button" className="text-link account-add-address" onClick={() => setEditing({})}>
                    <Plus size={14} aria-hidden="true" /> Add a new address
                  </button>
                </div>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
