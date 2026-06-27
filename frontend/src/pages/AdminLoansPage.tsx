import { useState } from 'react'
import { FiCheck, FiX, FiSearch, FiClock } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'

const statusColor = {
  Pending: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Approved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  Rejected: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
}

const AdminLoansPage = () => {
  const { loans, approveLoan, rejectLoan } = useBanking()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [actionMsg, setActionMsg] = useState('')

  const filtered = loans.filter(l => {
    const matchQ = l.userName.toLowerCase().includes(query.toLowerCase()) ||
      l.loanType.toLowerCase().includes(query.toLowerCase()) ||
      l.id.toLowerCase().includes(query.toLowerCase())
    const matchS = statusFilter === 'All' || l.status === statusFilter
    return matchQ && matchS
  })

  const handleApprove = (id: string, name: string) => {
    approveLoan(id)
    setActionMsg(`Loan approved for ${name}`)
    setTimeout(() => setActionMsg(''), 3000)
  }
  const handleReject = (id: string, name: string) => {
    rejectLoan(id)
    setActionMsg(`Loan rejected for ${name}`)
    setTimeout(() => setActionMsg(''), 3000)
  }

  const pending = loans.filter(l => l.status === 'Pending').length
  const approved = loans.filter(l => l.status === 'Approved').length
  const totalApprovedAmount = loans.filter(l => l.status === 'Approved').reduce((s, l) => s + l.amount, 0)

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administration</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Loan approvals</h1>
          <p className="mt-2 text-slate-400">Review, approve, or reject loan applications submitted by customers.</p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-amber-500/10 p-4">
              <div className="flex items-center gap-2"><FiClock className="h-4 w-4 text-amber-300" /><p className="text-xs text-amber-400">Pending</p></div>
              <p className="mt-1 text-2xl font-semibold text-white">{pending}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Approved</p>
              <p className="mt-1 text-2xl font-semibold text-white">{approved}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-4">
              <p className="text-xs text-rose-400">Rejected</p>
              <p className="mt-1 text-2xl font-semibold text-white">{loans.filter(l => l.status === 'Rejected').length}</p>
            </div>
            <div className="rounded-2xl bg-sky-500/10 p-4">
              <p className="text-xs text-sky-400">Total approved</p>
              <p className="mt-1 text-xl font-semibold text-white">{formatCurrency(totalApprovedAmount)}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiSearch className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name, loan type or ID…"
                className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              <option>All</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>
          </div>
        </div>

        {/* Action message */}
        {actionMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-3 text-sm text-emerald-300">
            <FiCheck className="h-4 w-4" /> {actionMsg}
          </div>
        )}

        {/* Loans list */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 text-center text-slate-500">
              No loan applications match your filters.
            </div>
          ) : filtered.map(loan => (
            <div key={loan.id} className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-white">{loan.loanType}</h3>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusColor[loan.status]}`}>
                      {loan.status}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-1 text-sm text-slate-400 sm:grid-cols-2">
                    <p>👤 {loan.userName} <span className="text-slate-600">({loan.userEmail})</span></p>
                    <p>📋 {loan.purpose}</p>
                    <p>⏱ Term: {loan.term}</p>
                    <p>📈 Rate: {loan.rate} APR</p>
                    <p>📅 Applied: {loan.appliedDate}</p>
                    <p className="font-mono text-xs text-slate-500">ID: {loan.id}</p>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-3xl font-semibold text-white">{formatCurrency(loan.amount)}</p>
                  {loan.status === 'Pending' && (
                    <div className="mt-4 flex gap-3 sm:justify-end">
                      <button
                        onClick={() => handleApprove(loan.id, loan.userName)}
                        className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        <FiCheck className="h-4 w-4" /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(loan.id, loan.userName)}
                        className="flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/20 px-4 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20"
                      >
                        <FiX className="h-4 w-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}

export default AdminLoansPage
