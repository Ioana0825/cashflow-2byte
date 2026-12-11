// /api/auth calls
import { request } from './client'

// The token lives in the httpOnly cookie, so only `user` is kept
export async function registerUser(email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: { email, password },
  })
  return data.user
}

export async function loginUser(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
  return data.user
}

// JS can't delete an httpOnly cookie, the server does
export function logoutUser() {
  return request('/auth/logout', { method: 'POST' })
}

// Throws ApiError(401) when logged out
export function fetchCurrentUser() {
  return request('/auth/me')
}
