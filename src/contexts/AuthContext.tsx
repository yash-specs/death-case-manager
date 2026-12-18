import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import type { UserProfile } from '../types/case'
import { storageService } from '../services/storageService'

export const DEMO_USERS: Array<UserProfile & { password: string }> = [
  {
    id: 'usr-admin',
    email: 'admin@demo.com',
    password: 'demo123',
    name: 'Sabine Becker',
    code: 'SBK',
    role: 'admin',
    branch: '01 - Head office',
    title: 'Senior Case Manager & Admin',
  },
  {
    id: 'usr-viewer',
    email: 'viewer@demo.com',
    password: 'demo123',
    name: 'Guest Auditor',
    code: 'AUD',
    role: 'viewer',
    branch: '01 - Head office',
    title: 'Read-Only Viewer',
  },
]

interface AuthContextValue {
  user: UserProfile | null
  sessionExpired: boolean
  signIn: (email: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>
  signInQuick: (role: 'admin' | 'viewer') => void
  signOut: () => void
  expireSession: () => void
  clearSessionExpired: () => void
  canEdit: boolean
  canDelete: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() =>
    storageService.loadAuthUser()
  )
  const [sessionExpired, setSessionExpired] = useState(false)

  const signIn = useCallback(
    async (email: string, password: string, remember: boolean) => {
      await new Promise((r) => setTimeout(r, 350))
      const normalized = email.trim().toLowerCase()
      const matched = DEMO_USERS.find(
        (u) =>
          (u.email.toLowerCase() === normalized ||
            u.code.toLowerCase() === normalized) &&
          u.password === password
      )
      if (!matched) {
        return { ok: false, error: 'INVALID_CREDENTIALS' }
      }
      const { password: _pw, ...profile } = matched
      setUser(profile)
      setSessionExpired(false)
      if (remember) {
        storageService.saveAuthUser(profile)
      } else {
        storageService.saveAuthUser(profile)
      }
      return { ok: true }
    },
    []
  )

  const signInQuick = useCallback((role: 'admin' | 'viewer') => {
    const matched = DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0]
    const { password: _pw, ...profile } = matched
    setUser(profile)
    setSessionExpired(false)
    storageService.saveAuthUser(profile)
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    storageService.saveAuthUser(null)
  }, [])

  const expireSession = useCallback(() => {
    setUser(null)
    setSessionExpired(true)
    storageService.saveAuthUser(null)
  }, [])

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false)
  }, [])

  const canEdit = user ? user.role === 'admin' || user.role === 'case_worker' : false
  const canDelete = user ? user.role === 'admin' : false
  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{
        user,
        sessionExpired,
        signIn,
        signInQuick,
        signOut,
        expireSession,
        clearSessionExpired,
        canEdit,
        canDelete,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
