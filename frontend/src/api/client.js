// Single fetch wrapper for the API. Auth rides on the httpOnly cookie, never localStorage.

// Same origin; Vite proxies to :8000 in dev
const API_BASE = '/api'

// Carries the HTTP status and the invalid field from { error, field }
export class ApiError extends Error {
  constructor(message, status, field = null) {
    super(message)
    this.status = status
    this.field = field
  }
}

// Used when the server sends no message
const FALLBACK_MESSAGES = {
  401: 'Unauthorized access. Please log in again.',
  404: 'Not found.',
  429: 'Too many attempts. Please wait a bit and try again.',
  500: 'Server error. Please try again later.',
}

// Set by AuthContext: called on 401
let onUnauthorized = null
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// Returns parsed JSON (null for 204); throws ApiError on failure
export async function request(path, { method = 'GET', body } = {}) {
  const options = {
    method,
    credentials: 'same-origin',
    headers: {},
  }
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(API_BASE + path, options)
  } catch {
    // Network error only
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }

  if (response.status === 204) return null

  // Body may be empty or not JSON (proxy error page)
  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    // Session expired; on /auth/login a 401 only means wrong password
    if (response.status === 401 && onUnauthorized && path !== '/auth/login') {
      onUnauthorized()
    }
    const message =
      data?.error ||
      FALLBACK_MESSAGES[response.status] ||
      `Request failed (${response.status}).`
    throw new ApiError(message, response.status, data?.field ?? null)
  }

  return data
}
