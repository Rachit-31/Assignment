// Frontend API client for the Support Ticket Management System backend.

// Base URL of the backend API. Override with VITE_API_URL in Client/.env.
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const TOKEN_KEY = 'authToken'
const USER_KEY = 'authUser'

async function request(path, { method = 'POST', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  // Attach JWT for protected routes.
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    // Network failure / server not reachable.
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    // Non-JSON or empty response.
  }

  if (!res.ok) {
    const message = data?.error?.message || data?.message || `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    err.details = data?.error?.details
    throw err
  }

  return data
}

// ---- API calls ----

/** Register a new regular user. POST /api/auth/signup */
export function signupUser({ name, email, password }) {
  return request('/auth/signup', { method: 'POST', body: { name, email, password } })
}

/**
 * Common login for BOTH roles. POST /api/auth/login
 * `role` is 'user' | 'admin' — which login is executed; backend verifies it.
 */
export function loginUser({ email, password, role }) {
  return request('/auth/login', { method: 'POST', body: { email, password, role } })
}

// ---- Session persistence ----

export function saveSession({ user, token }) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // localStorage unavailable (private mode) — session just won't persist.
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // ignore
  }
}
