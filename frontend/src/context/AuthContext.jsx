import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import { connectSocket, disconnectSocket } from '../services/socket'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('fr_token')
    if (token) {
      authAPI.getMe()
        .then(({ data }) => { setUser(data.user); connectSocket() })
        .catch(() => { localStorage.removeItem('fr_token'); localStorage.removeItem('fr_user') })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password })
    localStorage.setItem('fr_token', data.token)
    localStorage.setItem('fr_user', JSON.stringify(data.user))
    setUser(data.user)
    connectSocket()
    toast.success(`Welcome back, ${data.user.name}!`)
    return data.user
  }, [])

  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData)
    localStorage.setItem('fr_token', data.token)
    localStorage.setItem('fr_user', JSON.stringify(data.user))
    setUser(data.user)
    connectSocket()
    toast.success('Account created successfully!')
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('fr_token')
    localStorage.removeItem('fr_user')
    setUser(null)
    disconnectSocket()
    toast.success('Logged out successfully')
  }, [])

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser)
    localStorage.setItem('fr_user', JSON.stringify(updatedUser))
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
