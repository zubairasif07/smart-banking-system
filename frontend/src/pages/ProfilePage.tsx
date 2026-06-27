import { useState } from 'react'
import { FiCheck, FiAlertTriangle, FiEdit2, FiUser, FiMail, FiPhone, FiMapPin, FiCreditCard } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'

const ProfilePage = () => {
  const { user, updateProfile } = useAuth()
  const { getUserLoans, getUserTransactions, getUserCards } = useBanking()

  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [address, setAddress] = useState(user?.address ?? '')
  const [cnic, setCnic] = useState(user?.cnic ?? '')
  const [saveMsg, setSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const myLoans = user ? getUserLoans(user.id) : []
  const myTxs = user ? getUserTransactions(user.id) : []
  const myCards = user ? getUserCards(user.id) : []

  const initials = user?.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? ''

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) return setSaveMsg({ type: 'error', text: 'Full name is required.' })
    if (!phone.trim()) return setSaveMsg({ type: 'error', text: 'Phone number is required.' })
    updateProfile({ fullName: fullName.trim(), phone: phone.trim(), address: address.trim(), cnic: cnic.trim() })
    setSaveMsg({ type: 'success', text: 'Profile updated successfully.' })
    setEditing(false)
    setTimeout(() => setSaveMsg(null), 4000)
  }

  const stats = [
    { label: 'Account balance', value: formatCurrency(user?.balance ?? 0), icon: '💰', color: 'sky' },
    { label: 'Total transactions', value: String(myTxs.length), icon: '🔄', color: 'violet' },
    { label: 'Active loans', value: String(myLoans.filter(l => l.status === 'Approved').length), icon: '📋', color: 'emerald' },
    { label: 'Credit cards', value: String(myCards.length), icon: '💳', color: 'amber' },
  ]

  return (
    <MainLayout>
      <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        {/* Left: Profile info */}
        <section className="space-y-6">
          {/* Avatar + name card */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
            <div className="flex items-start gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500/20 to-violet-500/20 text-2xl font-bold text-white ring-1 ring-sky-400/20">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-semibold text-white">{user?.fullName}</h1>
                    <p className="mt-1 text-sm text-slate-400">
                      {user?.role === 'admin' ? 'System Administrator' : `${user?.accountType} Member`}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">Member since {user?.joinedDate ?? 'N/A'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    user?.status === 'frozen'
                      ? 'bg-rose-500/10 text-rose-300'
                      : 'bg-emerald-500/10 text-emerald-300'
                  }`}>
                    {user?.status === 'frozen' ? 'Frozen' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map(s => (
                <div key={s.label} className="rounded-2xl bg-slate-950/80 p-4 text-center">
                  <div className="text-2xl">{s.icon}</div>
                  <p className="mt-2 text-lg font-semibold text-white">{s.value}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Editable details */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Personal information</h2>
              <button
                onClick={() => { setEditing(!editing); setSaveMsg(null) }}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                <FiEdit2 className="h-4 w-4" />
                {editing ? 'Cancel' : 'Edit profile'}
              </button>
            </div>

            {saveMsg && (
              <div className={`mb-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${
                saveMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
              }`}>
                {saveMsg.type === 'success' ? <FiCheck className="h-4 w-4 shrink-0" /> : <FiAlertTriangle className="h-4 w-4 shrink-0" />}
                {saveMsg.text}
              </div>
            )}

            {editing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <label className="block text-sm text-slate-300">
                  <span className="flex items-center gap-2 mb-2"><FiUser className="h-4 w-4 text-slate-500" /> Full name</span>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="flex items-center gap-2 mb-2"><FiPhone className="h-4 w-4 text-slate-500" /> Phone number</span>
                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="flex items-center gap-2 mb-2"><FiCreditCard className="h-4 w-4 text-slate-500" /> CNIC / National ID</span>
                  <input
                    value={cnic}
                    onChange={e => setCnic(e.target.value)}
                    placeholder="12345-1234567-1"
                    className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="flex items-center gap-2 mb-2"><FiMapPin className="h-4 w-4 text-slate-500" /> Address</span>
                  <input
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="City, Country"
                    className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                    Save changes
                  </button>
                  <button type="button" onClick={() => setEditing(false)} className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-900">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {[
                  { Icon: FiUser, label: 'Full name', value: user?.fullName },
                  { Icon: FiMail, label: 'Email address', value: user?.email },
                  { Icon: FiPhone, label: 'Phone number', value: user?.phone },
                  { Icon: FiCreditCard, label: 'CNIC', value: user?.cnic || 'Not provided' },
                  { Icon: FiMapPin, label: 'Address', value: user?.address || 'Not provided' },
                ].map(({ Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-4 rounded-2xl bg-slate-950/80 px-4 py-3">
                    <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="truncate text-sm text-white">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right: Account details */}
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="mb-4 text-lg font-semibold text-white">Account information</h2>
            <div className="space-y-3">
              {[
                { label: 'Account ID', value: user?.id },
                { label: 'Account type', value: user?.accountType },
                { label: 'Role', value: user?.role === 'admin' ? 'Administrator' : 'Customer' },
                { label: '2FA status', value: user?.twoFactorEnabled ? 'Enabled' : 'Disabled' },
                { label: 'Available balance', value: formatCurrency(user?.balance ?? 0) },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="text-sm font-medium text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="mb-4 text-lg font-semibold text-white">Recent transactions</h2>
            {myTxs.length === 0 ? (
              <p className="text-sm text-slate-500">No transactions yet.</p>
            ) : (
              <div className="space-y-3">
                {myTxs.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                    <div>
                      <p className="text-sm text-white">{tx.description}</p>
                      <p className="text-xs text-slate-500">{tx.date}</p>
                    </div>
                    <p className={`text-sm font-semibold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.amount >= 0 ? '+' : ''}{formatCurrency(Math.abs(tx.amount))}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="mb-4 text-lg font-semibold text-white">Quick links</h2>
            <div className="grid gap-2">
              {[
                { label: '🔐 Security settings', href: '/security' },
                { label: '🔔 Notifications', href: '/notifications' },
                { label: '💳 My cards', href: '/cards' },
                { label: '📋 Loan applications', href: '/loan' },
              ].map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl border border-slate-800/60 bg-slate-950/80 px-4 py-3 text-sm text-slate-300 transition hover:border-sky-500/30 hover:bg-slate-900 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  )
}

export default ProfilePage
