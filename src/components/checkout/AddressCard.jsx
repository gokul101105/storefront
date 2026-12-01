export default function AddressCard({ address, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(address.id)}
      className={`block w-full text-left border px-4 py-3 ${selected ? 'border-ink' : 'border-border'}`}
    >
      <p className="text-sm font-bold">{address.line1}</p>
      <p className="text-sm text-muted">
        {address.city}, {address.state} - {address.pincode}
      </p>
      {address.isDefault && <p className="text-xs font-bold uppercase mt-1">Default</p>}
    </button>
  )
}
