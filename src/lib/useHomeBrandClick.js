import { useLocation } from 'react-router-dom'

// Logo/brand links always point at "/". When we're already on the home page
// that's a no-op navigation, so intercept it and smooth-scroll up instead;
// everywhere else just let the Link do its normal (instant) navigation.
export function useHomeBrandClick() {
  const location = useLocation()

  return (event) => {
    if (location.pathname !== '/') return
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
