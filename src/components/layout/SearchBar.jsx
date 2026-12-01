import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

export default function SearchBar({ className = '' }) {
  const [value, setValue] = useState('')
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const q = value.trim()
    if (!q) return
    navigate(`/shop?q=${encodeURIComponent(q)}`)
  }

  return (
    <form onSubmit={handleSubmit} className={`flex items-center border border-border ${className}`}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        className="flex-1 px-3 py-2 text-sm outline-none"
      />
      <button type="submit" aria-label="Search" className="px-3 py-2">
        <Search size={18} strokeWidth={1.5} />
      </button>
    </form>
  )
}
