import { useEffect, useState } from 'react'
import ComingSoonPage from './ComingSoonPage'
import { getStoreSettings } from '../../services/storeSettingsService'

export default function ComingSoonGate({ children }) {
  const [state, setState] = useState({ loading: true, enabled: false })

  useEffect(() => {
    let active = true
    getStoreSettings()
      .then(settings => active && setState({ loading: false, enabled: Boolean(settings.comingSoon?.enabled) }))
      .catch(() => active && setState({ loading: false, enabled: false }))
    return () => { active = false }
  }, [])

  if (state.loading) return <ComingSoonPage />
  return state.enabled ? <ComingSoonPage /> : children
}
