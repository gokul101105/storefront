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
  const formRef = useRef(null)
  const urlQuery = queryFromUrl(location.pathname, location.search)
  const [term, setTerm] = useState(urlQuery)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setTerm(urlQuery)
  }, [urlQuery])

  // Touching the icon reveals a short pill that grows to its left; clicking
  // outside or Escape collapses it back to just the icon.
  useEffect(() => {
    if (!open) return
    field.current?.focus()
    function onPointerDown(event) {
      if (!formRef.current?.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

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
    if (!open) {
      setOpen(true)
      return
    }
    // Blank text is ignored unless it clears an applied search.
    if (!term.trim() && !urlQuery) return
    go(term)
    setOpen(false)
  }

  function clear() {
    setTerm('')
    field.current?.focus()
    if (urlQuery !== '') go('')
  }

  return (
    <form ref={formRef} className={'header-search' + (open ? ' is-open' : '')} role="search" onSubmit={submit}>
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
        tabIndex={open ? 0 : -1}
      />
      {open && term !== '' && (
        <button type="button" className="icon header-search-clear" aria-label="Clear search" onClick={clear}>
          <X size={15} aria-hidden="true" />
        </button>
      )}
      <span className="header-search-divider" aria-hidden="true" />
      <button
        type="submit"
        className="icon header-search-toggle"
        aria-label={open ? 'Search products' : 'Search'}
        aria-expanded={open}
      >
        <Search aria-hidden="true" />
      </button>
    </form>
  )
}
