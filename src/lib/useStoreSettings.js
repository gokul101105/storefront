import { useEffect, useState } from 'react'
import { DEFAULT_STORE_SETTINGS, getStoreSettings } from '../services/storeSettingsService'

export function useStoreSettings() {
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS)
  useEffect(() => { getStoreSettings().then(setSettings).catch(() => {}) }, [])
  return settings
}
