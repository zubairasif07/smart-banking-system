import { useState } from 'react'
import { FiCheck, FiAlertTriangle, FiLock, FiShield, FiSmartphone, FiClock, FiEye, FiEyeOff } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'

const SecurityPage = () => {
  const { user, toggleTwoFactor, changePassword, logout } = useAuth()

  // Password change
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [pwLoading, setPwLoading] = useState(false)

  // Session
  const [sessions] = useState([
    { id: 's1', device: 'Chrome on Windows', location: 'Karachi, PK', lastActive: 'Active now', current: true },
    { id: 's2', device: 'Safari on iPhone', location: 'Lahore, PK', lastActive: '2h ago', current: false },
    { id: 's3', device: 'Firefox on Mac', location: 'Dubai, UAE', lastActive: '5d ago', current: false },
  ])
  const [terminatedSessions, setTerminatedSessions] = useState<string[]>([])
  const [sessionMsg, setSessionMsg] = useState('')

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg(null)
    if (!oldPw || !newPw || !confirmPw) return setPwMsg({ type: 'error', text: 'All fields are required.' })
    if (newPw !== confirmPw) return setPwMsg({ type: 'error', text: 'New passwords do not match.' })
    if (newPw.length < 8) return setPwMsg({ type: 'error', text: 'Password must be at least 8 characters.' })
    if (newPw === oldPw) return setPwMsg({ type: 'error', text: 'New password must differ from old password.' })
    setPwLoading(true)
    try {
      await changePassword(oldPw, newPw)
      setPwMsg({ type: 'success', text: 'Password changed successfully. Please log in again.' })
      setOldPw(''); setNewPw(''); setConfirmPw('')
      setTimeout(() => logout(), 2500)
    } catch (err) {
      setPwMsg({ type: 'error', text: (err as Error).message })
    } finally {
      setPwLoading(false)
    }
  }

  const terminateSession = (id: string) => {
    setTerminatedSessions(prev => [...prev, id])
    setSessionMsg('Session terminated successfully.')
    setTimeout(() => setSessionMsg(''), 3000)
  }

  const activeSessions = sessions.filter(s => !terminatedSessions.includes(s.id))

  // Password strength
  const getStrength = (pw: string) => {
    let score = 0
    if (pw.length >= 8) score++
    if (/[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    return score
  }
  const strength = getStrength(newPw)
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthColor = ['', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500'][strength]

  return (
    <MainLayout>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* 2FA */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300">
                <FiSmartphone className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-white">Two-factor authentication</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Add an extra layer of security. A verification code will be required on login.
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <button
                    onClick={toggleTwoFactor}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      user?.twoFactorEnabled ? 'bg-sky-500' : 'bg-slate-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform ${
                      user?.twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                  <span className={`text-sm font-medium ${user?.twoFactorEnabled ? 'text-sky-300' : 'text-slate-500'}`}>
                    {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                  {user?.twoFactorEnabled && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
                      <FiCheck className="h-3 w-3" /> Protected
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Change password */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                <FiLock className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-white">Change password</h2>
            </div>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <label className="block text-sm text-slate-300">
                Current password
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                  <FiLock className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    type={showOld ? 'text' : 'password'}
                    value={oldPw}
                    onChange={e => setOldPw(e.target.value)}
                    placeholder="Enter current password"
                    className="flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                  />
                  <button type="button" onClick={() => setShowOld(v => !v)} className="text-slate-500 hover:text-white">
                    {showOld ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                  </button>
                </div>
              </label>
              <label className="block text-sm text-slate-300">
                New password
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                  <FiLock className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPw}
                    onChange={e => setNewPw(e.target.value)}
                    placeholder="Min 8 characters"
                    className="flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                  />
                  <button type="button" onClick={() => setShowNew(v => !v)} className="text-slate-500 hover:text-white">
                    {showNew ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                  </button>
                </div>
                {newPw && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : 'bg-slate-800'}`} />
                      ))}
                    </div>
                    <p className={`mt-1 text-xs ${strengthColor.replace('bg-', 'text-')}`}>{strengthLabel}</p>
                  </div>
                )}
              </label>
              <label className="block text-sm text-slate-300">
                Confirm new password
                <input
                  type="password"
                  value={confirmPw}
                  onChange={e => setConfirmPw(e.target.value)}
                  placeholder="Repeat new password"
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 outline-none"
                />
              </label>
              {pwMsg && (
                <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${
                  pwMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
                }`}>
                  {pwMsg.type === 'success' ? <FiCheck className="h-4 w-4 shrink-0" /> : <FiAlertTriangle className="h-4 w-4 shrink-0" />}
                  {pwMsg.text}
                </div>
              )}
              <button
                type="submit"
                disabled={pwLoading}
                className="w-full rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
              >
                {pwLoading ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Security overview */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                <FiShield className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-white">Security overview</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Two-factor auth', status: user?.twoFactorEnabled ? 'Enabled' : 'Disabled', ok: user?.twoFactorEnabled },
                { label: 'Email verified', status: 'Verified', ok: true },
                { label: 'Strong password', status: 'Set', ok: true },
                { label: 'Session timeout', status: '15 min idle', ok: true },
                { label: 'Account status', status: user?.status === 'frozen' ? 'Frozen' : 'Active', ok: user?.status !== 'frozen' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                  <p className="text-sm text-slate-300">{item.label}</p>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                    item.ok ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'
                  }`}>
                    {item.ok ? <FiCheck className="h-3 w-3" /> : <FiAlertTriangle className="h-3 w-3" />}
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active sessions */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
                <FiClock className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-white">Active sessions</h2>
            </div>
            {sessionMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <FiCheck className="h-4 w-4" /> {sessionMsg}
              </div>
            )}
            <div className="space-y-3">
              {activeSessions.map(session => (
                <div key={session.id} className="rounded-2xl border border-slate-800/60 bg-slate-950/90 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white">{session.device}</p>
                        {session.current && (
                          <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-xs text-sky-300">Current</span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{session.location} • {session.lastActive}</p>
                    </div>
                    {!session.current && (
                      <button
                        onClick={() => terminateSession(session.id)}
                        className="rounded-xl bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 transition hover:bg-rose-500/20"
                      >
                        Terminate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

export default SecurityPage
