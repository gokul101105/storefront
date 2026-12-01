import { Link } from 'react-router-dom'
import { getUser } from '../services/userService'
import ProfileForm from '../components/account/ProfileForm'
import AddressCard from '../components/checkout/AddressCard'

export default function Account() {
  const user = getUser()

  return (
    <div className="content-width px-4 py-10 grid md:grid-cols-2 gap-10">
      <div>
        <h1 className="font-display uppercase text-3xl font-extrabold mb-6">Profile</h1>
        <ProfileForm user={user} />
      </div>
      <div>
        <h2 className="font-display uppercase text-3xl font-extrabold mb-6">Addresses</h2>
        <div className="flex flex-col gap-3 mb-4">
          {user.addresses.map((a) => (
            <AddressCard key={a.id} address={a} selected={a.isDefault} onSelect={() => {}} />
          ))}
        </div>
        <Link to="/account/orders" className="text-sm font-bold underline">
          View Order History
        </Link>
      </div>
    </div>
  )
}
