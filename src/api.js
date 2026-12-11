
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export function getToken() {
  return localStorage.getItem('gatepass_token')
}

export async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) }

  // FormData sets its own Content-Type boundary.
  // JSON requests use application/json.
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  if (getToken()) {
    headers.Authorization = `Bearer ${getToken()}`
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

export { API }
