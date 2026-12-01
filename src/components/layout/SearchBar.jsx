import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'

// The field mirrors the `q` parameter the Shop page reads, so browser back and
// forward restore the query that belongs to each history entry.
function queryFromUrl(pathname, search) {
  if (pathname !== '/shop') return ''
  return new URLSearchParams(search).get('q') ?? ''
}

export default function SearchBar({ id = 'header-search', label = 'Search products' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const field = useRef(null)
  const urlQuery = queryFromUrl(location.pathname, location.search)
  const [term, setTerm] = useState(urlQuery)

  useEffect(() => {
    setTerm(urlQuery)
  }, [urlQuery])

  function go(value) {
    const params = new URLSearchParams(location.pathname === '/shop' ? location.search : '')
    const trimmed = value.trim()
    if (trimmed) params.set('q', trimmed)
    else params.delete('q')
    params.delete('page')
    const query = params.toString()
    navigate(query ? `/shop?${query}` : '/shop')
  }

  function submit(event) {
    event.preventDefault()
    // Blank text is ignored unless it clears an applied search.
    if (!term.trim() && !urlQuery) return
    go(term)
  }

  function clear() {
    setTerm('')
    field.current?.focus()
    if (urlQuery !== '') go('')
  }

  return (
    <form className="header-search" role="search" onSubmit={submit}>
      <Search className="header-search-icon" size={17} aria-hidden="true" />
      <input
        ref={field}
        id={id}
        type="search"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Search products..."
        aria-label={label}
        autoComplete="off"
        enterKeyHint="search"
      />
      {term !== '' && (
        <button type="button" className="icon header-search-clear" aria-label="Clear search" onClick={clear}>
          <X size={15} aria-hidden="true" />
        </button>
      )}
      <button type="submit" className="icon header-search-submit" aria-label="Search products">
        <Search size={17} aria-hidden="true" />
      </button>
    </form>
  )
}
