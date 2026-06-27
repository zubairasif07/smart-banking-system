import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { User } from '../types'
import api, { setAuthToken } from '../services/api'

interface AuthContextState {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string, remember?: boolean) => Promise<User>
  register: (payload: Partial<User> & { password: string }) => Promise<void>
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>
  toggleTwoFactor: () => void
  refreshUser: () => void
  clearCustomers: () => void
}

type StoredUser = User & { password: string }

const AuthContext = createContext<AuthContextState | undefined>(undefined)

const ACCOUNTS_KEY = 'smartbank-accounts'
const SESSION_KEY = 'smartbank-session'

const ADMIN_SEED: StoredUser = {
  id: 'admin-001',
  fullName: 'System Administrator',
  email: 'admin@smartbank.com',
  phone: '+92 300 0000001',
  role: 'admin',
  accountType: 'Admin',
  balance: 0,
  status: 'active',
  cnic: '00000-0000000-0',
  joinedDate: '2024-01-01',
  twoFactorEnabled: false,
  password: 'Admin@1234',
}

const DEMO_USER_SEED: StoredUser = {
  id: 'demo-user',
  fullName: 'Demo User',
  email: 'user@smartbank.com',
  phone: '+92 300 1234567',
  role: 'user',
  accountType: 'Premium',
  balance: 24580,
  status: 'active',
  cnic: '42101-1234567-8',
  joinedDate: '2025-01-15',
  twoFactorEnabled: false,
  password: 'User@1234',
}

function loadUsers(): StoredUser[] {
  const stored = localStorage.getItem(ACCOUNTS_KEY)
  const users: StoredUser[] = stored ? JSON.parse(stored) : []
  const hasAdmin = users.some(u => u.id === 'admin-001')
  const shouldSeedDemo = users.length === 0
  let changed = false
  if (!hasAdmin) { users.push(ADMIN_SEED); changed = true }
  if (shouldSeedDemo) { users.push(DEMO_USER_SEED); changed = true }
  if (changed) localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(users))
  return users
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(users))
}

function clearCustomersData() {
  const users = loadUsers()
  const adminUsers = users.filter(u => u.role === 'admin')
  if (adminUsers.length === 0) {
    saveUsers([ADMIN_SEED])
  } else {
    saveUsers(adminUsers)
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)

  // Restore session on mount — prefer API token session
  useEffect(() => {
    const token = localStorage.getItem('sb_token')
    if (token) {
      setAuthToken(token)
      (async () => {
        try {
          const res = await api.get('/api/user')
          setUser(res.data.user)
        } catch (e) {
          // fallback to localStorage seeding
          loadUsers()
        }
      })()
    } else {
      loadUsers()
    }
  }, [])

  const refreshUser = useCallback(() => {
    if (!user) return
    ;(async () => {
      try {
        const res = await api.get('/api/user')
        setUser(res.data.user)
      } catch (e) {
        // fallback to local users
        const users = loadUsers()
        const found = users.find(u => u.id === user.id)
        if (found) {
          const { password: _pw, ...userWithoutPw } = found
          setUser(userWithoutPw)
        }
      }
    })()
  }, [user])

  const clearCustomers = useCallback(() => {
    clearCustomersData()
  }, [])

  const login = useCallback(async (email: string, password: string, remember = false) => {
    setLoading(true)
    try {
      // Use API login; fallback to localStorage if API unavailable
      try {
        const res = await api.post('/api/auth/login', { email, password })
        const token = res.data.token
        const usr = res.data.user
        setAuthToken(token)
        setUser(usr)
        if (remember) localStorage.setItem(SESSION_KEY, email)
        return usr
      } catch (e) {
        // local fallback
        await new Promise(resolve => setTimeout(resolve, 500))
        const users = loadUsers()
        const existing = users.find(u => u.email === email && u.password === password)
        if (!existing) throw new Error('Invalid email or password.')
        if (existing.status === 'frozen') throw new Error('Your account has been frozen. Contact support.')
        const { password: _pw, ...userWithoutPw } = existing
        setUser(userWithoutPw)
        if (remember) localStorage.setItem(SESSION_KEY, email)
        return userWithoutPw
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (payload: Partial<User> & { password: string }) => {
    setLoading(true)
    try {
      try {
        const res = await api.post('/api/auth/register', payload)
        // auto-login after register
        await login(payload.email, payload.password, true)
        return res.data.user
      } catch (e) {
        // local fallback registration
        await new Promise(resolve => setTimeout(resolve, 500))
        const users = loadUsers()
        if (!payload.email || !payload.fullName || !payload.phone || !payload.password) {
          throw new Error('All fields are required.')
        }
        if (users.some(u => u.email === payload.email)) {
          throw new Error('An account with this email already exists.')
        }
        const newUser: StoredUser = {
          id: `user-${Date.now()}`,
          fullName: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          role: 'user',
          accountType: payload.accountType ?? 'Standard',
          balance: 1000,
          status: 'active',
          cnic: payload.cnic ?? 'Not provided',
          joinedDate: new Date().toISOString().split('T')[0],
          twoFactorEnabled: false,
          password: payload.password,
        }
        users.push(newUser)
        saveUsers(users)
      }
    } finally {
      setLoading(false)
    }
  }, [login])

  const logout = useCallback(async () => {
    setLoading(true)
    try {
      try {
        await api.post('/api/auth/logout')
        setAuthToken(null)
      } catch (e) {
        // ignore
      }
      localStorage.removeItem(SESSION_KEY)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    if (!user) return
    try {
      const payload: any = {}
      if (updates.fullName) payload.fullName = updates.fullName
      if (updates.phone) payload.phone = updates.phone
      if (updates.cnic) payload.cnic = updates.cnic
      if (updates.address) payload.address = updates.address
      if (typeof updates.twoFactorEnabled !== 'undefined') payload.twoFactorEnabled = updates.twoFactorEnabled

      try {
        const res = await api.patch('/api/user', payload)
        setUser(res.data.user)
        return res.data.user
      } catch (e) {
        // fallback to local
        const users = loadUsers()
        const updatedUsers = users.map(u => (u.id === user.id ? { ...u, ...updates } : u))
        saveUsers(updatedUsers)
        const found = updatedUsers.find(u => u.id === user.id)
        if (found) {
          const { password: _pw, ...userWithoutPw } = found
          setUser(userWithoutPw)
        }
      }
    } catch (err) {
      // noop
    }
  }, [user])

  const changePassword = useCallback(async (oldPassword: string, newPassword: string) => {
    if (!user) throw new Error('Not authenticated')
    try {
      try {
        await api.post('/api/user/password', { oldPassword, newPassword })
        return
      } catch (e) {
        // fallback to local
        const users = loadUsers()
        const existingIndex = users.findIndex(u => u.id === user.id && u.password === oldPassword)
        if (existingIndex === -1) throw new Error('Incorrect current password.')
        users[existingIndex].password = newPassword
        saveUsers(users)
      }
    } catch (err) {
      throw err
    }
  }, [user])

  const toggleTwoFactor = useCallback(() => {
    if (!user) return
    const newVal = !user.twoFactorEnabled
    updateProfile({ twoFactorEnabled: newVal })
  }, [user, updateProfile])

  const value = useMemo(() => ({
    user, isAuthenticated: Boolean(user), loading,
    login, register, logout, updateProfile, changePassword, toggleTwoFactor, refreshUser, clearCustomers,
  }), [user, loading, login, register, logout, updateProfile, changePassword, toggleTwoFactor, refreshUser, clearCustomers])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
