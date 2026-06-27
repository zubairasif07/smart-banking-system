import { useMemo, useState } from 'react'
import { FiSearch, FiLock, FiUnlock } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'
import type { CreditCard } from '../types'

const AdminCardsPage = () => {
  const { cards, allUsers, blockCard, unblockCard } = useBanking()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [actionMsg, setActionMsg] = useState('')

  const lookupUser = useMemo(() => {
    return new Map(allUsers.map(user => [user.id, user]))
  }, [allUsers])

  const filtered = cards.filter(card => {
    const user = lookupUser.get(card.userId)
    const cardLabel = `${card.number} ${card.type} ${card.status}`.toLowerCase()
    const userLabel = user ? `${user.fullName} ${user.email}`.toLowerCase() : ''
    const q = query.toLowerCase()
    const matchesQuery = cardLabel.includes(q) || userLabel.includes(q)
    const matchesStatus = statusFilter === 'All' || card.status === statusFilter
    const matchesType = typeFilter === 'All' || card.type === typeFilter
    return matchesQuery && matchesStatus && matchesType
  })

  const totalBalance = cards.reduce((sum, card) => sum + card.balance, 0)
  const activeCount = cards.filter(card => card.status === 'Active').length
  const blockedCount = cards.filter(card => card.status === 'Blocked').length

  const handleToggleBlock = (card: CreditCard) => {
    if (card.status === 'Blocked') {
      unblockCard(card.id)
      setActionMsg(`Card ${card.number} unblocked.`)
    } else {
      blockCard(card.id)
      setActionMsg(`Card ${card.number} blocked.`)
    }
    setTimeout(() => setActionMsg(''), 2000)
  }

  return (
    <MainLayout>
      <div className="grid gap-6">
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administration</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Card management</h1>
          <p className="mt-2 text-slate-400">Review user cards, update card status, and manage card access across accounts.</p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Total cards</p>
              <p className="mt-1 text-2xl font-semibold text-white">{cards.length}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Active cards</p>
              <p className="mt-1 text-2xl font-semibold text-white">{activeCount}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-4">
              <p className="text-xs text-rose-400">Blocked cards</p>
              <p className="mt-1 text-2xl font-semibold text-white">{blockedCount}</p>
            </div>
            <div className="rounded-2xl bg-sky-500/10 p-4">
              <p className="text-xs text-sky-400">Total outstanding balance</p>
              <p className="mt-1 text-lg font-semibold text-white">{formatCurrency(totalBalance)}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 lg:grid-cols-[1.7fr_auto_auto]">
            <label className="flex items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiSearch className="h-4 w-4 text-slate-500 shrink-0" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search cards or users..."
                className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none"
            >
              <option>All</option>
              <option>Active</option>
              <option>Blocked</option>
              <option>Expired</option>
            </select>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none"
            >
              <option>All</option>
              <option>Standard</option>
              <option>Platinum</option>
              <option>Business</option>
            </select>
          </div>
        </div>

        {actionMsg && (
          <div className="glass-panel rounded-3xl border border-emerald-500/20 px-5 py-4 text-sm text-emerald-300">
            {actionMsg}
          </div>
        )}

        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass overflow-x-auto">
          <p className="mb-4 text-sm text-slate-500">{filtered.length} card{filtered.length !== 1 ? 's' : ''} found</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/70 text-left text-xs uppercase tracking-widest text-slate-500">
                <th className="pb-3 pr-4">Card</th>
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Limit</th>
                <th className="pb-3 pr-4">Balance</th>
                <th className="pb-3 pr-4">Due</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-slate-300">
              {filtered.map(card => {
                const user = lookupUser.get(card.userId)
                return (
                  <tr key={card.id} className="transition hover:bg-slate-950/70">
                    <td className="py-3 pr-4">
                      <div className="font-mono text-sm text-slate-100">{card.number}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-sm font-medium text-white">{user?.fullName ?? 'Unknown User'}</div>
                      <div className="text-xs text-slate-500">{user?.email ?? card.userId}</div>
                    </td>
                    <td className="py-3 pr-4 text-slate-200">{card.type}</td>
                    <td className="py-3 pr-4 font-semibold text-white">{formatCurrency(card.limit)}</td>
                    <td className="py-3 pr-4 font-semibold text-white">{formatCurrency(card.balance)}</td>
                    <td className="py-3 pr-4 text-slate-400">{card.due}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        card.status === 'Active' ? 'bg-emerald-500/10 text-emerald-300' :
                        card.status === 'Blocked' ? 'bg-rose-500/10 text-rose-300' :
                        'bg-slate-500/10 text-slate-400'
                      }`}>
                        {card.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleBlock(card)}
                        className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium transition ${
                          card.status === 'Blocked'
                            ? 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                        }`}
                      >
                        {card.status === 'Blocked' ? <FiUnlock className="h-4 w-4" /> : <FiLock className="h-4 w-4" />}
                        {card.status === 'Blocked' ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-slate-500">No cards match your search or filters.</p>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default AdminCardsPage
