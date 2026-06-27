import { useState } from 'react'
import { FiSearch, FiLock, FiUnlock, FiCheck, FiUser } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'
import type { User } from '../types'

const AdminUsersPage = () => {
  const { allUsers, freezeUser, unfreezeUser, approveUser } = useBanking()
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [actionMsg, setActionMsg] = useState('')

  const handleFreeze = (user: User) => {
    if (user.status === 'frozen') {
      unfreezeUser(user.id)
      setActionMsg(`Account unfrozen: ${user.fullName}`)
    } else {
      freezeUser(user.id)
      setActionMsg(`Account frozen: ${user.fullName}`)
    }
    setTimeout(() => setActionMsg(''), 1500)
  }

  const handleApprove = (user: User) => {
    approveUser(user.id)
    setActionMsg(`Account approved: ${user.fullName}`)
    setTimeout(() => setActionMsg(''), 1500)
  }

  const displayUsers = allUsers

  const filtered = displayUsers.filter(u => {
    const matchQ = u.fullName.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase()) ||
      u.id.toLowerCase().includes(query.toLowerCase())
    const matchRole = roleFilter === 'All' || u.role === roleFilter
    const matchStatus = statusFilter === 'All' || (u.status ?? 'active') === statusFilter
    return matchQ && matchRole && matchStatus
  })

  const totalBalance = displayUsers.reduce((s, u) => s + (u.balance ?? 0), 0)
  const frozenCount = displayUsers.filter(u => u.status === 'frozen').length
  const adminCount = displayUsers.filter(u => u.role === 'admin').length

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administration</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">User management</h1>
          <p className="mt-2 text-slate-400">View, freeze, unfreeze, and manage all registered bank accounts.</p>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Total users</p>
              <p className="mt-1 text-2xl font-semibold text-white">{displayUsers.length}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-4">
              <p className="text-xs text-rose-400">Frozen</p>
              <p className="mt-1 text-2xl font-semibold text-white">{frozenCount}</p>
            </div>
            <div className="rounded-2xl bg-sky-500/10 p-4">
              <p className="text-xs text-sky-400">Admins</p>
              <p className="mt-1 text-2xl font-semibold text-white">{adminCount}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Total deposits</p>
              <p className="mt-1 text-lg font-semibold text-white">{formatCurrency(totalBalance)}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiSearch className="h-4 w-4 text-slate-500 shrink-0" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name, email or ID…"
                className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              <option>All</option>
              <option value="user">Users</option>
              <option value="admin">Admins</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              <option>All</option>
              <option value="active">Active</option>
              <option value="frozen">Frozen</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Action message */}
        {actionMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-3 text-sm text-emerald-300">
            <FiCheck className="h-4 w-4" /> {actionMsg}
          </div>
        )}

        {/* Users table */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass overflow-x-auto">
          <p className="mb-4 text-sm text-slate-500">{filtered.length} user{filtered.length !== 1 ? 's' : ''} found</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/70 text-left text-xs uppercase tracking-widest text-slate-500">
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Account type</th>
                <th className="pb-3 pr-4">Balance</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filtered.map(u => {
                const status = u.status ?? 'active'
                return (
                  <tr key={u.id} className="text-slate-300">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-xs font-bold text-sky-300">
                          {u.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium text-white">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs">{u.accountType}</span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-white">{formatCurrency(u.balance ?? 0)}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs ${
                        u.role === 'admin' ? 'bg-violet-500/10 text-violet-300' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {u.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs ${
                        status === 'frozen' ? 'bg-rose-500/10 text-rose-300' :
                        status === 'pending' ? 'bg-amber-500/10 text-amber-300' :
                        'bg-emerald-500/10 text-emerald-300'
                      }`}>
                        {status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        {status === 'pending' && (
                          <button
                            onClick={() => handleApprove(u)}
                            className="flex items-center gap-1 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 transition hover:bg-emerald-500/20"
                          >
                            <FiUser className="h-3 w-3" /> Approve
                          </button>
                        )}
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleFreeze(u)}
                            className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs transition ${
                              status === 'frozen'
                                ? 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                            }`}
                          >
                            {status === 'frozen' ? <><FiUnlock className="h-3 w-3" /> Unfreeze</> : <><FiLock className="h-3 w-3" /> Freeze</>}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-slate-500">No users match your filters.</p>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default AdminUsersPage
