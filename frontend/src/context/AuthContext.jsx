// Logged-in user shared with the whole app via useAuth()
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  // On load: is the cookie still valid?
  useEffect(() => {
    let cancelled = false
    fetchCurrentUser()
      .then((me) => !cancelled && setUser(me))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setChecking(false))
    return () => {
      cancelled = true
    }
  }, [])

  // Any later 401 (e.g. expired token) logs the user out
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null))
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const loggedIn = await loginUser(email, password)
    setUser(loggedIn)
    return loggedIn
  }, [])

  const register = useCallback(async (email, password) => {
    const created = await registerUser(email, password)
    setUser(created)
    return created
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      // Forget the user even if the server is down
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, checking, login, register, logout }),
    [user, checking, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
