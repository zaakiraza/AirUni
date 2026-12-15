import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { authApi } from '../api/auth.api'
import { AUTH_LOGOUT_EVENT } from '../api/client'
import { storage } from '../utils/storage'


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => !!storage.getToken())

  // Restore session on load
  useEffect(() => {
    if (!storage.getToken()) return
    authApi
      .me()
      .then(({ data }) => setUser(data.user))
      .catch(() => storage.clearToken())
      .finally(() => setLoading(false))
  }, [])

  // Interceptor signals an expired session
  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout)
  }, [])

  const handleAuth = useCallback(async (request) => {
    const { data } = await request
    storage.setToken(data.token)
    setUser(data.user)
  }, [])

  const login = useCallback((payload) => handleAuth(authApi.login(payload)), [handleAuth])
  // registering only creates an unverified account; the session starts after verifyEmail()
  const register = useCallback(async (payload) => (await authApi.register(payload)).data, [])
  const verifyEmail = useCallback((payload) => handleAuth(authApi.verifyEmail(payload)), [handleAuth])
  const logout = useCallback(() => {
    storage.clearToken()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, register, verifyEmail, logout, setUser }),
    [user, loading, login, register, verifyEmail, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
