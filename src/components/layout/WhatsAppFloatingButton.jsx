import whatsappLogo from '../../assets/whatsapp-white.svg'

const number = import.meta.env.VITE_WHATSAPP_NUMBER?.trim() ?? ''
const chatUrl = /^[6-9]\d{9}$/.test(number) ? `https://wa.me/91${number}` : null
const label = 'Chat with us on WhatsApp'

export default function WhatsAppFloatingButton() {
  if (!chatUrl) return null

  return (
    <a className="floating-action floating-action-whatsapp" href={chatUrl} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <img className="floating-action-icon" src={whatsappLogo} width="28" height="28" alt="" />
      <span className="floating-action-tooltip" aria-hidden="true">{label}</span>
    </a>
  )
}
