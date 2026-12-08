export default function AddressCard({ address, selected, onSelect, name = 'address' }) {
  return (
    <label className="radio saved-address">
      <input
        type="radio"
        name={name}
        checked={selected}
        onChange={() => onSelect(address.id)}
      />
      <span>
        <strong>{address.name}</strong>
        <br />
        {address.line1}
        <br />
        {address.city}, {address.state} − {address.pincode}
        {address.isDefault && <small> · Default</small>}
      </span>
    </label>
  )
}
