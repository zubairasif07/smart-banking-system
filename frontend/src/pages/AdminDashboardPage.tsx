import { useState } from 'react'
import { FiActivity, FiCheckCircle, FiUsers, FiShield, FiAlertTriangle, FiDownload, FiTrendingUp, FiTrash2 } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import type { ChartData } from 'chart.js'
import AnalyticsChart from '../components/AnalyticsChart'
import { formatCurrency } from '../utils/format'

const AdminDashboardPage = () => {
  const { allUsers, loans, getAllTransactions, tickets, exportTransactionsCSV, resetAppData } = useBanking()
  const { clearCustomers } = useAuth()

  const txs = getAllTransactions()
  const pendingLoans = loans.filter(l => l.status === 'Pending')
  const totalBalance = allUsers.reduce((s, u) => s + (u.balance ?? 0), 0)
  const openTickets = tickets.filter(t => t.status === 'Open').length

  const [exportMsg, setExportMsg] = useState('')
  const [resetMsg, setResetMsg] = useState('')

  const handleExport = () => {
    exportTransactionsCSV()
    setExportMsg('Exported!')
    setTimeout(() => setExportMsg(''), 3000)
  }

  const handleClearCustomers = () => {
    clearCustomers()
    resetAppData()
    setResetMsg('All customers removed and app data refreshed.')
    setTimeout(() => setResetMsg(''), 4000)
  }

  const statsCards = [
    { title: 'Total users', value: allUsers.length, subtitle: `${allUsers.filter(u => u.status !== 'frozen').length} active`, accent: 'bg-emerald-500/10 text-emerald-300', icon: <FiUsers className="h-5 w-5" /> },
    { title: 'Pending loans', value: pendingLoans.length, subtitle: 'Awaiting approval', accent: 'bg-amber-500/10 text-amber-300', icon: <FiCheckCircle className="h-5 w-5" /> },
    { title: 'Total deposits held', value: formatCurrency(totalBalance), subtitle: 'Across all accounts', accent: 'bg-sky-500/10 text-sky-300', icon: <FiTrendingUp className="h-5 w-5" /> },
    { title: 'Open tickets', value: openTickets, subtitle: 'Requires attention', accent: 'bg-violet-500/10 text-violet-300', icon: <FiActivity className="h-5 w-5" /> },
  ]

  // Chart: txs per month
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  const txChartData: ChartData<'bar'> = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Transactions',
        data: monthLabels.map((_, i) => txs.filter(t => new Date(t.date).getMonth() === i).length),
        backgroundColor: 'rgba(56,189,248,0.7)',
        borderRadius: 8,
      },
    ],
  }

  const loanStatusData = {
    labels: ['Approved', 'Pending', 'Rejected'],
    datasets: [{
      data: [
        loans.filter(l => l.status === 'Approved').length || 1,
        loans.filter(l => l.status === 'Pending').length || 1,
        loans.filter(l => l.status === 'Rejected').length || 1,
      ],
      backgroundColor: ['#34d399', '#fbbf24', '#f87171'],
      hoverOffset: 10,
    }],
  }

  const recentTxs = txs.slice(0, 5)
  const frozenUsers = allUsers.filter(u => u.status === 'frozen')

  return (
    <MainLayout>
      <section className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Administrator dashboard</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Banking operations</h1>
              <p className="mt-3 max-w-2xl text-slate-400">
                Manage users, review accounts, approve loans, monitor fraud alerts, and export banking reports.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                  <FiDownload className="h-4 w-4" />
                  {exportMsg || 'Export all transactions'}
                </button>
                <button
                  onClick={handleClearCustomers}
                  className="inline-flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
                >
                  <FiTrash2 className="h-4 w-4" />
                  Remove all customers
                </button>
              </div>
              {resetMsg && <p className="text-sm text-emerald-300">{resetMsg}</p>}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statsCards.map(card => (
            <div key={card.title} className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-400">{card.title}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{card.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.accent}`}>
                  {card.icon}
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.subtitle}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <AnalyticsChart type="bar" data={txChartData} title="Monthly transaction volume" />
          <AnalyticsChart type="doughnut" data={loanStatusData} title="Loan status distribution" />
        </div>

        {/* Bottom panels */}
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          {/* Pending loan approvals */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Pending loan approvals</h2>
              <a href="/admin/loans" className="text-sm text-sky-300 transition hover:text-sky-200">
                Manage all →
              </a>
            </div>
            {pendingLoans.length === 0 ? (
              <p className="text-sm text-slate-500">No pending loan applications.</p>
            ) : (
              <div className="space-y-3">
                {pendingLoans.slice(0, 4).map(loan => (
                  <div key={loan.id} className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-white">{loan.userName}</p>
                      <p className="text-xs text-slate-500">{loan.loanType} • {loan.term}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{formatCurrency(loan.amount)}</p>
                      <p className="text-xs text-amber-300">Pending</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fraud alerts / quick admin actions */}
          <div className="space-y-6">
            {/* Alerts */}
            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
              <div className="mb-4 flex items-center gap-2">
                <FiAlertTriangle className="h-5 w-5 text-amber-300" />
                <h2 className="text-lg font-semibold text-white">System alerts</h2>
              </div>
              <div className="space-y-3">
                {frozenUsers.length > 0 ? (
                  frozenUsers.slice(0, 3).map(u => (
                    <div key={u.id} className="rounded-2xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-300">
                      Frozen account: {u.fullName}
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-slate-500">No active alerts.</div>
                )}
                {pendingLoans.length > 0 && (
                  <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-300">
                    {pendingLoans.length} loan{pendingLoans.length !== 1 ? 's' : ''} pending review
                  </div>
                )}
                {openTickets > 0 && (
                  <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 px-4 py-3 text-sm text-violet-300">
                    {openTickets} support ticket{openTickets !== 1 ? 's' : ''} open
                  </div>
                )}
              </div>
            </div>

            {/* Quick actions */}
            <div className="glass-panel rounded-3xl p-6">
              <div className="mb-4 flex items-center gap-2">
                <FiShield className="h-5 w-5 text-sky-300" />
                <h2 className="text-lg font-semibold text-white">Admin actions</h2>
              </div>
              <div className="grid gap-2">
                {[
                  { label: '👥 Manage users', href: '/admin/users' },
                  { label: '💳 Manage cards', href: '/admin/cards' },
                  { label: '✅ Approve loans', href: '/admin/loans' },
                  { label: '📊 All transactions', href: '/admin/transactions' },
                  { label: '🎫 Support tickets', href: '/admin/support' },
                ].map(action => (
                  <a
                    key={action.href}
                    href={action.href}
                    className="rounded-2xl border border-slate-800/60 bg-slate-950/80 px-4 py-3 text-left text-sm text-slate-300 transition hover:border-sky-500/30 hover:bg-slate-900 hover:text-white"
                  >
                    {action.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent transactions table */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiTrendingUp className="h-5 w-5 text-sky-300" />
              <h2 className="text-xl font-semibold text-white">Recent transactions</h2>
            </div>
            <a href="/admin/transactions" className="text-sm text-sky-300 hover:text-sky-200">View all →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800/70 text-left text-xs uppercase tracking-widest text-slate-500">
                  <th className="pb-3 pr-6">ID</th>
                  <th className="pb-3 pr-6">Description</th>
                  <th className="pb-3 pr-6">Type</th>
                  <th className="pb-3 pr-6">Amount</th>
                  <th className="pb-3 pr-6">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {recentTxs.map(tx => (
                  <tr key={tx.id} className="text-slate-300">
                    <td className="py-3 pr-6 font-mono text-xs text-slate-500">{tx.id}</td>
                    <td className="py-3 pr-6">{tx.description}</td>
                    <td className="py-3 pr-6">
                      <span className="rounded-full bg-slate-800/80 px-2.5 py-1 text-xs">{tx.type}</span>
                    </td>
                    <td className={`py-3 pr-6 font-semibold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.amount >= 0 ? '+' : ''}{formatCurrency(Math.abs(tx.amount))}
                    </td>
                    <td className="py-3 pr-6">
                      <span className={`rounded-full px-2.5 py-1 text-xs ${
                        tx.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-300' :
                        tx.status === 'Pending' ? 'bg-amber-500/10 text-amber-300' :
                        'bg-rose-500/10 text-rose-300'
                      }`}>{tx.status}</span>
                    </td>
                    <td className="py-3 text-slate-500">{tx.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </MainLayout>
  )
}

export default AdminDashboardPage
