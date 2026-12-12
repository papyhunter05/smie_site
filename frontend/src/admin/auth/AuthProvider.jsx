import { useCallback, useEffect, useMemo, useState } from 'react'
import { getToken, setToken } from '../api/client.js'
import { AuthContext } from './auth-context.js'

export default function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken())

  const login = useCallback((t) => { setToken(t); setTokenState(t) }, [])
  const logout = useCallback(() => { setToken(null); setTokenState(null) }, [])

  useEffect(() => {
    window.addEventListener('admin:unauthorized', logout)
    return () => window.removeEventListener('admin:unauthorized', logout)
  }, [logout])

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(token), login, logout }),
    [token, login, logout]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}