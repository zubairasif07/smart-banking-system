import { useState } from 'react'
import { FiSearch, FiDownload, FiCheckCircle } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useBanking } from '../context/BankingContext'
import { TransactionTable } from '../components/TransactionTable'
import { formatCurrency } from '../utils/format'

const TYPES = ['All', 'Deposit', 'Withdrawal', 'Transfer', 'Payment']
const STATUSES = ['All', 'Completed', 'Pending', 'Failed']

const AdminTransactionsPage = () => {
  const { getAllTransactions, exportTransactionsCSV, approveTransaction, rejectTransaction } = useBanking()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [exported, setExported] = useState(false)

  const allTxs = getAllTransactions()

  const filtered = allTxs.filter(t => {
    const matchQ = t.description.toLowerCase().includes(query.toLowerCase()) ||
      t.id.toLowerCase().includes(query.toLowerCase()) ||
      (t.userId ?? '').toLowerCase().includes(query.toLowerCase())
    const matchType = typeFilter === 'All' || t.type === typeFilter
    const matchStatus = statusFilter === 'All' || t.status === statusFilter
    return matchQ && matchType && matchStatus
  })

  const totalIn = filtered.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalOut = Math.abs(filtered.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0))
  const pendingTransactions = filtered.filter(t => t.status === 'Pending')

  const handleApproveTx = (txId: string) => {
    const reason = window.prompt('Enter approval reason for this deposit:')
    if (!reason?.trim()) return
    approveTransaction(txId, reason.trim())
  }

  const handleRejectTx = (txId: string) => {
    const reason = window.prompt('Enter rejection reason for this deposit:')
    if (!reason?.trim()) return
    rejectTransaction(txId, reason.trim())
  }

  const handleExport = () => {
    exportTransactionsCSV()
    setExported(true)
    setTimeout(() => setExported(false), 3000)
  }

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administration</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">All transactions</h1>
              <p className="mt-2 text-slate-400">{filtered.length} records across all user accounts</p>
            </div>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              {exported ? <FiCheckCircle className="h-4 w-4" /> : <FiDownload className="h-4 w-4" />}
              {exported ? 'Exported!' : 'Export CSV'}
            </button>
          </div>

          {/* Summary */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Total credits</p>
              <p className="mt-1 text-xl font-semibold text-white">{`+${formatCurrency(totalIn)}`}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-4">
              <p className="text-xs text-rose-400">Total debits</p>
              <p className="mt-1 text-xl font-semibold text-white">{`-${formatCurrency(totalOut)}`}</p>
            </div>
            <div className="rounded-2xl bg-amber-500/10 p-4">
              <p className="text-xs text-amber-400">Pending</p>
              <p className="mt-1 text-2xl font-semibold text-white">{filtered.filter(t => t.status === 'Pending').length}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Total records</p>
              <p className="mt-1 text-2xl font-semibold text-white">{filtered.length}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiSearch className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by description, ID or user…"
                className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
            <select title="Filter transaction type" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              {TYPES.map(t => <option key={t} className="bg-slate-950">{t}</option>)}
            </select>
            <select title="Filter transaction status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 outline-none">
              {STATUSES.map(s => <option key={s} className="bg-slate-950">{s}</option>)}
            </select>
          </div>
        </div>

        {pendingTransactions.length > 0 && (
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Pending deposits</h2>
            <p className="mt-1 text-sm text-slate-400">Review and approve or reject user deposit requests.</p>
            <div className="mt-4 space-y-3">
              {pendingTransactions.map(tx => (
                <div key={tx.id} className="flex flex-col gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-slate-300">{tx.description || 'Deposit request'}</p>
                    <p className="text-xs text-slate-500">User: {tx.userId || 'unknown'} • Amount: {tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleApproveTx(tx.id)}
                      className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectTx(tx.id)}
                      className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Table */}
        <TransactionTable transactions={filtered} />
      </div>
    </MainLayout>
  )
}

export default AdminTransactionsPage
