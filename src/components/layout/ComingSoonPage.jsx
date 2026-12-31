import { useEffect, useState } from 'react'
import Wordmark from '../shared/Wordmark'
import TopBar from './TopBar'
import brandMark from '../../assets/drippstore_secondary_logo_transparent.png'
import { API_URL, getStoreSettings } from '../../services/storeSettingsService'

const assetUrl = value => value?.startsWith('/uploads/') ? API_URL + value : value

export default function ComingSoonPage() {
  const [settings, setSettings] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    getStoreSettings().then(value => active && setSettings(value)).catch(() => active && setFailed(true))
    return () => { active = false }
  }, [])

  const desktop = assetUrl(settings?.comingSoon?.desktopImageUrl)
  const mobile = assetUrl(settings?.comingSoon?.mobileImageUrl) || desktop

  return <div className="coming-soon-page">
    <TopBar />
    <header className="coming-soon-header" aria-label="The Dripp Store">
      <a href="/" aria-label="The Dripp Store home"><img className="header-logo" src={brandMark} alt="" /></a>
      <a href="/" aria-label="The Dripp Store home" className="header-brand"><Wordmark /></a>
      <span aria-hidden="true" />
    </header>
    <main className="coming-soon-main">
      {!failed && desktop && <picture>
        <source media="(max-width: 700px)" srcSet={mobile} />
        <img src={desktop} alt="" onError={() => setFailed(true)} />
      </picture>}
    </main>
  </div>
}
