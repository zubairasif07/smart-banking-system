import { useState } from 'react'
import type { FormEvent } from 'react'
import { FiDownload, FiPaperclip, FiTrendingDown, FiTrendingUp, FiArrowDownLeft, FiArrowUpRight, FiCreditCard, FiSend, FiPlus } from 'react-icons/fi'
import type { ChartData } from 'chart.js'
import MainLayout from '../layouts/MainLayout'
import AnalyticsChart from '../components/AnalyticsChart'
import ConfirmModal from '../components/ConfirmModal'
import { TransactionTable } from '../components/TransactionTable'
import { formatCurrency } from '../utils/format'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'

const monthlyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

const DashboardPage = () => {
  const { user, refreshUser } = useAuth()
  const {
    getUserTransactions,
    addTransaction,
    exportTransactionsCSV,
  } = useBanking()

  const userTxs = user ? getUserTransactions(user.id) : []
  const balance = user?.balance ?? 0

  const [activeAction, setActiveAction] = useState<'transfer' | 'deposit' | 'withdraw' | null>(null)
  const [amount, setAmount] = useState('')
  const [receiver, setReceiver] = useState('')
  const [description, setDescription] = useState('')
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [pendingTransaction, setPendingTransaction] = useState<{
    type: 'Deposit' | 'Withdrawal' | 'Transfer'
    details: string
    amount: number
  } | null>(null)

  // Build monthly chart from real transactions
  const monthlyData: ChartData<'line'> = {
    labels: monthlyLabels,
    datasets: [
      {
        label: 'Credits',
        data: monthlyLabels.map((_, i) => {
          const month = i + 1
          return userTxs
            .filter(t => {
              const d = new Date(t.date)
              return d.getMonth() + 1 === month && t.amount > 0
            })
            .reduce((s, t) => s + t.amount, 0)
        }),
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56,189,248,0.15)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        borderWidth: 2,
      },
      {
        label: 'Debits',
        data: monthlyLabels.map((_, i) => {
          const month = i + 1
          return Math.abs(
            userTxs
              .filter(t => {
                const d = new Date(t.date)
                return d.getMonth() + 1 === month && t.amount < 0
              })
              .reduce((s, t) => s + t.amount, 0)
          )
        }),
        borderColor: '#f87171',
        backgroundColor: 'rgba(248,113,113,0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        borderWidth: 2,
      },
    ],
  }

  const distributionData = {
    labels: ['Deposits', 'Payments', 'Transfers', 'Withdrawals'],
    datasets: [
      {
        data: [
          userTxs.filter(t => t.type === 'Deposit').length || 1,
          userTxs.filter(t => t.type === 'Payment').length || 1,
          userTxs.filter(t => t.type === 'Transfer').length || 1,
          userTxs.filter(t => t.type === 'Withdrawal').length || 1,
        ],
        backgroundColor: ['#38bdf8', '#818cf8', '#34d399', '#f97316'],
        hoverOffset: 10,
      },
    ],
  }

  const totalDeposits = userTxs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalWithdrawals = Math.abs(userTxs.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0))
  const monthlyTxCount = userTxs.filter(t => new Date(t.date).getMonth() === new Date().getMonth()).length

  const summaryCards = [
    { title: 'Current Balance', value: formatCurrency(balance), caption: 'Available now', icon: FiCreditCard, positive: true, color: 'sky' },
    { title: 'Total Deposits', value: formatCurrency(totalDeposits), caption: 'All time credits', icon: FiArrowDownLeft, positive: true, color: 'emerald' },
    { title: 'Total Withdrawals', value: formatCurrency(totalWithdrawals), caption: 'All time debits', icon: FiArrowUpRight, positive: false, color: 'rose' },
    { title: 'Monthly Transactions', value: String(monthlyTxCount), caption: 'This month', icon: FiTrendingUp, positive: true, color: 'violet' },
  ]

  const actionLabel = {
    transfer: 'Transfer money',
    deposit: 'Deposit funds',
    withdraw: 'Withdraw cash',
    null: 'Choose an action to continue',
  }[activeAction ?? 'null']

  const clearForm = () => { setAmount(''); setReceiver(''); setDescription('') }

  const handleSubmitAction = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const val = Number(amount)
    if (!activeAction) return setStatusMessage({ type: 'error', text: 'Select an action first.' })
    if (!val || val <= 0) return setStatusMessage({ type: 'error', text: 'Enter a valid amount.' })
    if (activeAction === 'withdraw' && val > balance)
      return setStatusMessage({ type: 'error', text: 'Insufficient balance.' })
    if (activeAction === 'transfer' && val > balance)
      return setStatusMessage({ type: 'error', text: 'Insufficient balance for transfer.' })
    if (activeAction === 'transfer') {
      const trimmedReceiver = receiver.trim();
      if (!trimmedReceiver) {
        return setStatusMessage({ type: 'error', text: 'Enter a recipient account number.' })
      }
      if (!/^\d{10,14}$/.test(trimmedReceiver)) {
        return setStatusMessage({ type: 'error', text: 'Account number must be between 10 and 14 digits.' })
      }
    }

    const details =
      activeAction === 'transfer' ? `Transfer to ${receiver}` :
      activeAction === 'deposit' ? (description || 'Account deposit') :
      'Cash withdrawal'

    setPendingTransaction({
      type: activeAction === 'deposit' ? 'Deposit' : activeAction === 'withdraw' ? 'Withdrawal' : 'Transfer',
      details,
      amount: val,
    })
    setShowConfirmModal(true)
  }

  const executePendingTransaction = async () => {
    if (!pendingTransaction || !user) return
    await addTransaction({
      description: pendingTransaction.details,
      type: pendingTransaction.type,
      amount: pendingTransaction.type === 'Withdrawal' || pendingTransaction.type === 'Transfer'
        ? -pendingTransaction.amount
        : pendingTransaction.amount,
      status: pendingTransaction.type === 'Deposit' ? 'Pending' : 'Completed',
      account: activeAction === 'transfer' ? 'Checking Account' : 'Main Wallet',
      userId: user.id,
    })

    await refreshUser()

    setStatusMessage({
      type: pendingTransaction.type === 'Deposit' ? 'success' : 'success',
      text: pendingTransaction.type === 'Deposit'
        ? `Deposit request of ${formatCurrency(pendingTransaction.amount)} submitted for admin approval.`
        : `${pendingTransaction.type} of ${formatCurrency(pendingTransaction.amount)} completed!`,
    })
    setShowConfirmModal(false)
    setPendingTransaction(null)
    clearForm()
  }

  const handleDownload = () => {
    if (!user) return
    exportTransactionsCSV(user.id)
    setStatusMessage({ type: 'success', text: 'Statement download started.' })
  }

  return (
    <MainLayout>
      <section className="grid gap-6 lg:grid-cols-[1.85fr_1fr]">
        <div className="grid gap-6">
          {/* Summary header */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
            <div className="flex flex-col gap-6 sm:items-end sm:justify-between sm:flex-row">
              <div className="flex-1">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Good day, {user?.fullName.split(' ')[0]}</p>
                <h2 className="mt-3 text-4xl font-bold text-white">Account overview</h2>
              </div>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-3xl bg-sky-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 active:scale-95"
              >
                <FiDownload className="h-4 w-4" />
                Download statement
              </button>
            </div>
            <div className="mt-8 grid gap-3 grid-cols-2 lg:grid-cols-4">
              {summaryCards.map(card => {
                const Icon = card.icon
                const colorClasses: Record<string, string> = {
                  sky: 'bg-sky-500/10 text-sky-300',
                  emerald: 'bg-emerald-500/10 text-emerald-300',
                  rose: 'bg-rose-500/10 text-rose-300',
                  violet: 'bg-violet-500/10 text-violet-300',
                }
                return (
                  <div key={card.title} className="group rounded-2xl border border-slate-800/70 bg-slate-950/90 p-4 shadow-glass transition hover:border-slate-700 hover:bg-slate-900/95">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-slate-500">{card.title}</p>
                        <p className="mt-2 text-[11px] font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis">{card.value}</p>
                        <p className="mt-1 flex items-center gap-1 text-[9px] text-slate-500">
                          {card.positive ? <FiTrendingUp className="h-3 w-3 text-emerald-400" /> : <FiTrendingDown className="h-3 w-3 text-rose-400" />}
                          {card.caption}
                        </p>
                      </div>
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[card.color]}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <AnalyticsChart type="line" data={monthlyData} title="Monthly activity (credits vs debits)" />
            <AnalyticsChart type="doughnut" data={distributionData} title="Transaction breakdown" />
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-6">
          {/* Balance + quick actions */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-7 shadow-glass">
            <div className="flex items-end justify-between gap-4">
              <div className="flex-1 min-w-0 break-words">
                <p className="text-xs uppercase tracking-widest text-slate-500">Available balance</p>
                <h3 className="mt-3 text-4xl font-bold text-white break-words">{formatCurrency(balance)}</h3>
              </div>
              <span className="rounded-2xl bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300">Active</span>
            </div>
            <div className="mt-6 grid gap-3">
              {[
                { label: 'Transfer money', type: 'transfer', icon: FiSend },
                { label: 'Deposit funds', type: 'deposit', icon: FiPlus },
                { label: 'Withdraw cash', type: 'withdraw', icon: FiArrowDownLeft },
              ].map(action => {
                const ActionIcon = action.icon
                return (
                  <button
                    key={action.type}
                    type="button"
                    onClick={() => { setActiveAction(action.type as typeof activeAction); setStatusMessage(null) }}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium transition ${
                      activeAction === action.type
                        ? 'border-sky-400/50 bg-sky-500/10 text-sky-300'
                        : 'border-slate-800/70 bg-slate-950/90 text-slate-300 hover:border-slate-700 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <ActionIcon className="h-4 w-4 shrink-0" />
                    {action.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quick action form */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-7 shadow-glass">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs uppercase tracking-widest text-slate-500">Quick transaction</p>
                <h3 className="mt-2 text-lg font-semibold text-white">{actionLabel}</h3>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-300">
                <FiPaperclip className="h-3 w-3 shrink-0" />
                Live
              </div>
            </div>
            <form className="space-y-4" onSubmit={handleSubmitAction}>
              <label className="block text-sm text-slate-300">
                Sender account
                <input
                  value={user?.accountType || 'Main Wallet'}
                  disabled
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-400 outline-none"
                />
              </label>
              {activeAction === 'transfer' && (
                <label className="block text-sm text-slate-300">
                  Recipient account number
                  <input
                    value={receiver}
                    onChange={e => setReceiver(e.target.value)}
                    placeholder="10-14 digit account number"
                    pattern="\d{10,14}"
                    title="Account number must be between 10 and 14 digits"
                    required
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
              )}
              <label className="block text-sm text-slate-300">
                Amount (PKR)
                <input
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Description (optional)
                <input
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Note for this transaction"
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                />
              </label>
              {statusMessage && (
                <div className={`rounded-2xl px-4 py-3 text-sm ${
                  statusMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
                }`}>
                  {statusMessage.text}
                </div>
              )}
              <button
                type="submit"
                disabled={!activeAction}
                className="w-full rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {activeAction ? `Confirm ${activeAction}` : 'Select an action above'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Transactions table */}
      <section className="mt-6">
        <TransactionTable transactions={userTxs.slice(0, 10)} />
      </section>

      <ConfirmModal
        open={showConfirmModal}
        title="Confirm transaction"
        message="Please verify the details before finalizing this transaction."
        details={pendingTransaction?.details ?? ''}
        amount={pendingTransaction ? formatCurrency(pendingTransaction.amount) : ''}
        onConfirm={executePendingTransaction}
        onCancel={() => setShowConfirmModal(false)}
      />
    </MainLayout>
  )
}

export default DashboardPage
