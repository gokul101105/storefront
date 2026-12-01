import { Link } from 'react-router-dom'
import { getUser } from '../services/userService'
import ProfileForm from '../components/account/ProfileForm'

export default function Account() {
  const user = getUser()

  return (
    <div className="wrap inner">
      <h1>Your account</h1>
      <nav className="account-nav" aria-label="Account">
        <Link to="/account">Profile</Link>
        <Link to="/account/orders">Orders</Link>
        <Link to="/contact">Help</Link>
      </nav>

      <div className="account-grid">
        <section>
          <h2>Profile</h2>
          <ProfileForm user={user} />
        </section>

        <section>
          <h2>Addresses</h2>
          <div className="saved-addresses">
            {user.addresses.map((a) => (
              <div className="saved-address" key={a.id}>
                <strong>{a.line1}</strong>
                <p>
                  {a.city}, {a.state} − {a.pincode}
                </p>
                {a.isDefault && <span className="status-tag active">Default</span>}
              </div>
            ))}
          </div>
          <div className="address-actions">
            <Link className="text-link" to="/checkout">
              Add an address at checkout
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
