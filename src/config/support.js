// Centralized, static contact/business configuration for the support and
// policy pages. Every value below is intentionally blank — none of this is
// verified, real business information, and the brief for these pages is
// explicit that contact details must never be invented. Fill each field in
// with the owner's confirmed details before launch; until then, the pages
// that depend on a given field simply omit that contact method.
export const supportConfig = {
  // WhatsApp number in international format with no "+", spaces or dashes,
  // e.g. "9198XXXXXXXX".
  whatsappNumber: '',
  supportEmail: '',
  supportPhone: '',
  instagramHandle: '',
  instagramUrl: '',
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
