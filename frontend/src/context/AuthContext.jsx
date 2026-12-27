import { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    if (!api.getToken()) {
      setLoading(false)
      return
    }
    api.me()
      .then((u) => alive && setUser(u))
      .catch(() => api.setToken(null))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const value = {
    user,
    loading,
    demo: api.DEMO_MODE,
    async login(email, password) {
      const res = await api.login({ email, password })
      api.setToken(res.access_token)
      setUser(res.user)
      return res.user
    },
    async signup(payload) {
      const res = await api.signup(payload)
      api.setToken(res.access_token)
      setUser(res.user)
      return res.user
    },
    logout() {
      api.setToken(null)
      setUser(null)
    },
    refresh() {
      return api.me().then((u) => { setUser(u); return u })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
