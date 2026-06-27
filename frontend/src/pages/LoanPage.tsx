import { useState } from 'react'
import { FiCheck, FiX, FiPlus, FiAlertTriangle, FiClock } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'

const LOAN_TYPES = ['Personal Loan', 'Home Loan', 'Auto Loan', 'Business Loan', 'Education Loan']
const LOAN_TERMS = ['12 months', '24 months', '36 months', '48 months', '60 months', '120 months', '240 months']

const LOAN_PLANS = [
  { type: 'Personal Loan', maxAmount: 50000, rate: '7.5%', term: '12–60 months', icon: '👤', color: 'sky' },
  { type: 'Home Loan', maxAmount: 500000, rate: '5.1%', term: '60–240 months', icon: '🏠', color: 'emerald' },
  { type: 'Auto Loan', maxAmount: 75000, rate: '6.3%', term: '24–60 months', icon: '🚗', color: 'violet' },
  { type: 'Business Loan', maxAmount: 250000, rate: '8.9%', term: '12–120 months', icon: '💼', color: 'amber' },
  { type: 'Education Loan', maxAmount: 40000, rate: '4.5%', term: '12–60 months', icon: '🎓', color: 'rose' },
]

const statusColor = {
  Pending: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Approved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  Rejected: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
}
const statusIcon = {
  Pending: <FiClock className="h-3.5 w-3.5" />,
  Approved: <FiCheck className="h-3.5 w-3.5" />,
  Rejected: <FiX className="h-3.5 w-3.5" />,
}

const LoanPage = () => {
  const { user } = useAuth()
  const { applyLoan, getUserLoans } = useBanking()

  const myLoans = user ? getUserLoans(user.id) : []

  const [showForm, setShowForm] = useState(false)
  const [selectedType, setSelectedType] = useState(LOAN_TYPES[0])
  const [amount, setAmount] = useState('')
  const [term, setTerm] = useState(LOAN_TERMS[2])
  const [purpose, setPurpose] = useState('')
  const [income, setIncome] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const val = Number(amount)
    const plan = LOAN_PLANS.find(p => p.type === selectedType)
    if (!val || val <= 0) return setError('Enter a valid loan amount.')
    if (plan && val > plan.maxAmount) return setError(`Max amount for ${selectedType} is ${formatCurrency(plan.maxAmount)}`)
    if (!purpose.trim()) return setError('Enter the purpose of the loan.')
    if (!income.trim()) return setError('Enter your monthly income.')

    applyLoan({
      userId: user!.id,
      userName: user!.fullName,
      userEmail: user!.email,
      loanType: selectedType,
      amount: val,
      term,
      purpose,
      rate: plan?.rate ?? '7.5%',
    })

    setSuccess(true)
    setShowForm(false)
    setAmount('')
    setPurpose('')
    setIncome('')
    setTimeout(() => setSuccess(false), 5000)
  }

  const pendingCount = myLoans.filter(l => l.status === 'Pending').length
  const approvedTotal = myLoans.filter(l => l.status === 'Approved').reduce((s, l) => s + l.amount, 0)

  return (
    <MainLayout>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        {/* Main content */}
        <section className="space-y-6">
          {/* Header */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Loan management</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">Smart loan toolkit</h1>
                <p className="mt-3 text-slate-400">Browse plans, apply for financing, and track all your loan applications in real time.</p>
              </div>
              <button
                onClick={() => { setShowForm(!showForm); setError('') }}
                className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                <FiPlus className="h-4 w-4" />
                Apply now
              </button>
            </div>

            {/* Quick stats */}
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-slate-950/80 p-4">
                <p className="text-xs text-slate-500">Total applications</p>
                <p className="mt-1 text-2xl font-semibold text-white">{myLoans.length}</p>
              </div>
              <div className="rounded-2xl bg-amber-500/10 p-4">
                <p className="text-xs text-amber-400">Pending review</p>
                <p className="mt-1 text-2xl font-semibold text-white">{pendingCount}</p>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 p-4">
                <p className="text-xs text-emerald-400">Approved total</p>
                <p className="mt-1 text-xl font-semibold text-white">{formatCurrency(approvedTotal)}</p>
              </div>
            </div>
          </div>

          {/* Success message */}
          {success && (
            <div className="flex items-center gap-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-4 text-emerald-300">
              <FiCheck className="h-5 w-5 shrink-0" />
              Your loan application has been submitted and is under review.
            </div>
          )}

          {/* Application form */}
          {showForm && (
            <div className="rounded-3xl border border-sky-500/20 bg-slate-900/80 p-6 shadow-glass">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">New loan application</h2>
                <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white">
                  <FiX className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleApply} className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">
                  Loan type
                  <select
                    value={selectedType}
                    onChange={e => setSelectedType(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none"
                  >
                    {LOAN_TYPES.map(t => <option key={t} className="bg-slate-950">{t}</option>)}
                  </select>
                </label>
                <label className="block text-sm text-slate-300">
                  Loan term
                  <select
                    value={term}
                    onChange={e => setTerm(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none"
                  >
                    {LOAN_TERMS.map(t => <option key={t} className="bg-slate-950">{t}</option>)}
                  </select>
                </label>
                <label className="block text-sm text-slate-300">
                  Loan amount (PKR)
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder={`Max: ${formatCurrency(LOAN_PLANS.find(p => p.type === selectedType)?.maxAmount ?? 50000)}`}
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Monthly income (PKR)
                  <input
                    type="number"
                    value={income}
                    onChange={e => setIncome(e.target.value)}
                    placeholder="e.g. 5000"
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                <label className="col-span-full block text-sm text-slate-300">
                  Purpose / reason
                  <input
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                    placeholder="e.g. Home renovation, vehicle purchase…"
                    className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                  />
                </label>
                {error && (
                  <div className="col-span-full flex items-center gap-2 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    <FiAlertTriangle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}
                <div className="col-span-full flex gap-3">
                  <button type="submit" className="flex-1 rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                    Submit application
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-900">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* My applications */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-xl font-semibold text-white">My applications</h2>
            {myLoans.length === 0 ? (
              <p className="mt-4 text-slate-500">No loan applications yet. Click "Apply now" to get started.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {myLoans.map(loan => (
                  <div key={loan.id} className="rounded-2xl border border-slate-800/60 bg-slate-950/90 p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-white">{loan.loanType}</h3>
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusColor[loan.status]}`}>
                            {statusIcon[loan.status]}
                            {loan.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-400">{loan.purpose} • {loan.term} • {loan.rate} APR</p>
                        <p className="mt-1 text-xs text-slate-500">Applied: {loan.appliedDate} • ID: {loan.id}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-semibold text-white">{formatCurrency(loan.amount)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right sidebar – available plans */}
        <aside className="space-y-4">
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Available plans</h2>
            <div className="mt-4 space-y-3">
              {LOAN_PLANS.map(plan => (
                <button
                  key={plan.type}
                  onClick={() => { setSelectedType(plan.type); setShowForm(true) }}
                  className="w-full rounded-2xl border border-slate-800/60 bg-slate-950/80 p-4 text-left transition hover:border-sky-500/30 hover:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{plan.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{plan.type}</p>
                      <p className="text-xs text-slate-400">{plan.rate} APR • Up to {formatCurrency(plan.maxAmount)}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Need assistance?</h2>
            <p className="mt-3 text-sm text-slate-400">Chat with our finance support team for fast approval guidance and loan eligibility checks.</p>
            <a href="/help" className="mt-5 block w-full rounded-2xl bg-slate-950/90 px-5 py-3 text-center text-sm text-slate-200 transition hover:bg-slate-900">
              Contact support
            </a>
          </div>
        </aside>
      </div>
    </MainLayout>
  )
}

export default LoanPage
