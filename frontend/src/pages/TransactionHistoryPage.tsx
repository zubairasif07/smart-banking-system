import { useState } from 'react'
import { FiCheckCircle, FiDownload, FiSearch, FiFilter, FiX } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { TransactionTable } from '../components/TransactionTable'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'

const TYPES = ['All', 'Deposit', 'Withdrawal', 'Transfer', 'Payment']
const STATUSES = ['All', 'Completed', 'Pending', 'Failed']

const TransactionHistoryPage = () => {
  const { user } = useAuth()
  const { getUserTransactions, exportTransactionsCSV } = useBanking()
  const [query, setQuery] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')
  const [exported, setExported] = useState(false)

  const allTxs = user ? getUserTransactions(user.id) : []

  const filtered = allTxs.filter(t => {
    const matchQuery = t.description.toLowerCase().includes(query.toLowerCase()) ||
      t.id.toLowerCase().includes(query.toLowerCase()) ||
      t.account.toLowerCase().includes(query.toLowerCase())
    const matchType = filterType === 'All' || t.type === filterType
    const matchStatus = filterStatus === 'All' || t.status === filterStatus
    return matchQuery && matchType && matchStatus
  })

  const totalIn = filtered.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalOut = Math.abs(filtered.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0))

  const handleExport = () => {
    if (!user) return
    exportTransactionsCSV(user.id)
    setExported(true)
    setTimeout(() => setExported(false), 3000)
  }

  const clearFilters = () => {
    setQuery('')
    setFilterType('All')
    setFilterStatus('All')
  }
  const hasFilters = query || filterType !== 'All' || filterStatus !== 'All'

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Transaction history</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Your payment records</h1>
              <p className="mt-1 text-sm text-slate-500">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''} found</p>
            </div>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              {exported ? <FiCheckCircle className="h-4 w-4" /> : <FiDownload className="h-4 w-4" />}
              {exported ? 'Downloaded!' : 'Export CSV'}
            </button>
          </div>

          {/* Summary stats */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-emerald-500/10 px-4 py-3">
              <p className="text-xs text-emerald-400">Total In</p>
              <p className="mt-1 text-lg font-semibold text-white">{`+${formatCurrency(totalIn)}`}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 px-4 py-3">
              <p className="text-xs text-rose-400">Total Out</p>
              <p className="mt-1 text-lg font-semibold text-white">{`-${formatCurrency(totalOut)}`}</p>
            </div>
            <div className="rounded-2xl bg-sky-500/10 px-4 py-3">
              <p className="text-xs text-sky-400">Net Flow</p>
              <p className={`mt-1 text-lg font-semibold ${totalIn - totalOut >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {totalIn - totalOut >= 0 ? '+' : ''}{formatCurrency(totalIn - totalOut)}
              </p>
            </div>
            <div className="rounded-2xl bg-violet-500/10 px-4 py-3">
              <p className="text-xs text-violet-400">Total Count</p>
              <p className="mt-1 text-lg font-semibold text-white">{filtered.length}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-300">
              <FiSearch className="h-4 w-4 shrink-0" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by description, ID, account…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-slate-500 hover:text-white">
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </label>
            <div className="flex gap-3">
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-3 py-3 text-sm text-slate-200 outline-none"
              >
                {TYPES.map(t => <option key={t} className="bg-slate-950">{t}</option>)}
              </select>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-3 py-3 text-sm text-slate-200 outline-none"
              >
                {STATUSES.map(s => <option key={s} className="bg-slate-950">{s}</option>)}
              </select>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-3 py-3 text-sm text-slate-400 transition hover:text-white"
                >
                  <FiFilter className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <TransactionTable transactions={filtered} />
      </div>
    </MainLayout>
  )
}

export default TransactionHistoryPage
