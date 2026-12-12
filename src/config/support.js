// Shared contact details for the storefront footer and support pages.
// VITE_WHATSAPP_NUMBER holds the business's 10-digit Indian mobile number
// (no +91) — normalized here to the full international format wa.me needs.
const configuredWhatsapp = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')

export const supportConfig = {
  // WhatsApp number in international format with no "+", spaces or dashes,
  // e.g. "9198XXXXXXXX".
  whatsappNumber: configuredWhatsapp ? '91' + configuredWhatsapp.slice(-10) : '',
  supportEmail: '',
  supportPhone: '',
  instagramHandle: '',
  instagramUrl: import.meta.env.VITE_INSTAGRAM_URL?.trim() ?? '',
  // Free-text, e.g. "Monday-Saturday, 10 AM - 7 PM IST".
  businessHours: '',
  legalBusinessName: '',
  businessAddress: '',
  grievanceOfficerName: '',
  grievanceEmail: '',
  grievancePhone: '',
  // ISO date the policies below take effect, e.g. "2026-01-15".
  policyEffectiveDate: '',
}

export function whatsappLink(message) {
  if (!supportConfig.whatsappNumber) return null
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${supportConfig.whatsappNumber}${text}`
}

export function mailtoLink(address = supportConfig.supportEmail, subject) {
  if (!address) return null
  return subject ? `mailto:${address}?subject=${encodeURIComponent(subject)}` : `mailto:${address}`
}

export function telLink(number) {
  if (!number) return null
  return `tel:${number.replace(/[^+\d]/g, '')}`
}

export const relatedSupportLinks = [
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Return and Refund Policy', to: '/return-and-refund-policy' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms and Conditions', to: '/terms-and-conditions' },
]
