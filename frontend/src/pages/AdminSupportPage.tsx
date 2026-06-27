import { useState } from 'react'
import { FiCheck, FiSearch, FiMessageCircle } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useBanking } from '../context/BankingContext'

const statusColor = {
  Open: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  Pending: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
}

const AdminSupportPage = () => {
  const { getAllTickets, resolveTicket } = useBanking()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [actionMsg, setActionMsg] = useState('')

  const allTickets = getAllTickets()

  const filtered = allTickets.filter(t => {
    const matchQ = t.subject.toLowerCase().includes(query.toLowerCase()) ||
      t.userName.toLowerCase().includes(query.toLowerCase()) ||
      t.id.toLowerCase().includes(query.toLowerCase())
    const matchS = statusFilter === 'All' || t.status === statusFilter
    return matchQ && matchS
  })

  const handleResolve = (ticketId: string, subject: string) => {
    resolveTicket(ticketId)
    setActionMsg(`Resolved ticket: "${subject}"`)
    setTimeout(() => setActionMsg(''), 3000)
  }

  const openCount = allTickets.filter(t => t.status === 'Open').length
  const resolvedCount = allTickets.filter(t => t.status === 'Resolved').length

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <div className="flex items-center gap-3">
            <FiMessageCircle className="h-6 w-6 text-sky-300" />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administration</p>
              <h1 className="mt-1 text-3xl font-semibold text-white">Support tickets</h1>
            </div>
          </div>
          <p className="mt-3 text-slate-400">Review and resolve all customer support requests submitted through the portal.</p>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-amber-500/10 p-4">
              <p className="text-xs text-amber-400">Open</p>
              <p className="mt-1 text-2xl font-semibold text-white">{openCount}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Resolved</p>
              <p className="mt-1 text-2xl font-semibold text-white">{resolvedCount}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Total</p>
              <p className="mt-1 text-2xl font-semibold text-white">{allTickets.length}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiSearch className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search tickets by subject, user or ID…"
                className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              <option>All</option>
              <option>Open</option>
              <option>Resolved</option>
              <option>Pending</option>
            </select>
          </div>
        </div>

        {/* Action message */}
        {actionMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-3 text-sm text-emerald-300">
            <FiCheck className="h-4 w-4" /> {actionMsg}
          </div>
        )}

        {/* Tickets */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-12 text-center">
            <FiMessageCircle className="mx-auto mb-3 h-10 w-10 text-slate-600" />
            <p className="text-slate-500">No support tickets found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(ticket => (
              <div key={ticket.id} className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-white">{ticket.subject}</h3>
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusColor[ticket.status]}`}>
                        {ticket.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span>👤 {ticket.userName}</span>
                      <span>🎫 {ticket.id}</span>
                      <span>📅 {ticket.createdAt}</span>
                    </div>
                    <p className="mt-3 rounded-2xl bg-slate-950/80 p-4 text-sm text-slate-300">{ticket.message}</p>
                  </div>
                  {ticket.status !== 'Resolved' && (
                    <button
                      onClick={() => handleResolve(ticket.id, ticket.subject)}
                      className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 whitespace-nowrap"
                    >
                      <FiCheck className="h-4 w-4" /> Mark resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default AdminSupportPage
