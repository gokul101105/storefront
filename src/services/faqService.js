const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function getFaqs() {
  const response = await fetch(`${API_URL}/api/faq?active=true`)
  if (!response.ok) throw new Error('Could not load FAQs.')
  return response.json()
}
