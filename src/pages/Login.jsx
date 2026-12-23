import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, X } from 'lucide-react'
import LoginFlow from '../components/auth/LoginFlow'
import Wordmark from '../components/shared/Wordmark'
import { useHomeBrandClick } from '../lib/useHomeBrandClick'

export default function Login() {
  const location = useLocation()
  const navigate = useNavigate()
  const from = location.state?.from
  const onBrandClick = useHomeBrandClick()

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button type="button" className="icon auth-close" aria-label="Close" onClick={() => navigate(from ?? '/')}>
          <X size={18} aria-hidden="true" />
        </button>
        <Link to="/" aria-label="The Dripp Store home" className="auth-brand" onClick={onBrandClick}>
          <Wordmark />
        </Link>
        <LoginFlow returnTo={from} />
      </div>

      <div className="auth-below">
        <button type="button" className="text-link" onClick={() => navigate('/')}>
          <ArrowLeft size={14} aria-hidden="true" /> Continue shopping
        </button>
        <p className="auth-support">
          Having trouble logging in? <Link to="/contact">Contact support</Link>.
        </p>
      </div>
    </div>
  )
}
