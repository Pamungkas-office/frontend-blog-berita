import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User } from '../types'
import { authService } from '../services/auth'

interface AuthContextType {
  user: User | null
  token: string | null
  cachedRole: string | null
  setAuth: (user: User, token: string) => void
  updateUser: (user: User) => void
  logout: () => void
  isAuthenticated: boolean
  authLoading: boolean
}

const USER_CACHE_KEY = 'auth_user_snapshot'

function readCachedUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

function decodeJwtRole(token: string | null): string | null {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const base64 = parts[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64)) as { role?: string }
    return typeof payload.role === 'string' ? payload.role : null
  } catch {
    return null
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialToken = localStorage.getItem('token')
  const initialUser = initialToken ? readCachedUser() : null

  const [user, setUser] = useState<User | null>(initialUser)
  const [token, setToken] = useState<string | null>(initialToken)
  // Only show blocking loading state if we have a token with NO cached user snapshot yet
  const [authLoading, setAuthLoading] = useState<boolean>(
    Boolean(initialToken && !initialUser),
  )

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (!storedToken) {
      localStorage.removeItem(USER_CACHE_KEY)
      setAuthLoading(false)
      return
    }

    // Background revalidation against /api/auth/profile
    authService
      .getProfile()
      .then((userData) => {
        setUser(userData)
        setToken(storedToken)
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData))
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem(USER_CACHE_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => setAuthLoading(false))
  }, [])

  const setAuth = (nextUser: User, nextToken: string) => {
    setUser(nextUser)
    setToken(nextToken)
    localStorage.setItem('token', nextToken)
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(nextUser))
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem(USER_CACHE_KEY)
  }

  const cachedRole = user?.role ?? decodeJwtRole(token)

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        cachedRole,
        setAuth,
        updateUser,
        logout,
        isAuthenticated: !!token,
        authLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
