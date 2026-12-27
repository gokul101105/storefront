const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:4000'
const BASE = `${API_URL}/api/auth/customer`

async function parseOrThrow(response) {
  const body = await response.json().catch(() => null)
  if (response.ok) return body
  const error = new Error(body?.message || 'Something went wrong. Please try again.')
  error.code = body?.code
  error.fields = body?.fields
  error.status = response.status
  throw error
}

function request(path, options = {}) {
  return fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  }).then(parseOrThrow)
}

const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) })

export const sendOtp = (phone) => post('/otp/send', { phone, purpose: 'login' })
export const verifyOtp = (phone, code) => post('/otp/verify', { phone, code })
export const verifyMsg91Login = (accessToken) => post('/otp/msg91', { accessToken })
export const completeProfile = (verificationTicket, name, email) =>
  post('/profile/complete', { verificationTicket, name, email })

export const googleSignIn = (idToken) => post('/google', { idToken })

export const me = () => request('/me')
export const logout = () => request('/logout', { method: 'POST' })
export const logoutAll = () => request('/logout-all', { method: 'POST' })

export const changeMobileRequest = (newPhone) => post('/mobile/change/request', { newPhone })
export const changeMobileVerify = (newPhone, code) => post('/mobile/change/verify', { newPhone, code })
export const changeMobileMsg91 = (accessToken) => post('/mobile/change/msg91', { accessToken })

export const linkGoogle = (idToken) => post('/google/link', { idToken })
export const unlinkGoogle = () => request('/google/link', { method: 'DELETE' })
