import { useState } from 'react'
import { FiLock, FiUnlock, FiPlus, FiAlertTriangle, FiCheck, FiCreditCard } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import type { CreditCard } from '../types'
import { formatCurrency } from '../utils/format'

const CARD_TYPES: CreditCard['type'][] = ['Standard', 'Platinum', 'Business']

const cardGradients: Record<CreditCard['type'], string> = {
  Standard: 'from-slate-800 to-slate-700',
  Platinum: 'from-sky-900 to-indigo-900',
  Business: 'from-violet-900 to-purple-900',
}

const CreditCardPage = () => {
  const { user } = useAuth()
  const { getUserCards, blockCard, unblockCard, requestNewCard } = useBanking()

  const myCards = user ? getUserCards(user.id) : []

  const [showRequest, setShowRequest] = useState(false)
  const [requestType, setRequestType] = useState<CreditCard['type']>('Standard')
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})

  const toggleReveal = (id: string) => setRevealed(prev => ({ ...prev, [id]: !prev[id] }))

  const handleBlock = (id: string, currentStatus: string) => {
    if (currentStatus === 'Blocked') {
      unblockCard(id)
      setActionMsg({ type: 'success', text: 'Card successfully unblocked.' })
    } else {
      blockCard(id)
      setActionMsg({ type: 'success', text: 'Card successfully blocked.' })
    }
    setTimeout(() => setActionMsg(null), 3000)
  }

  const handleRequest = () => {
    if (!user) return
    requestNewCard(user.id, requestType)
    setRequestSuccess(true)
    setShowRequest(false)
    setTimeout(() => setRequestSuccess(false), 4000)
  }

  const totalLimit = myCards.reduce((s, c) => s + c.limit, 0)
  const totalBalance = myCards.reduce((s, c) => s + c.balance, 0)
  const activeCards = myCards.filter(c => c.status === 'Active').length

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Credit card management</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Your cards & limits</h1>
              <p className="mt-2 text-slate-400">Monitor balances, block or unblock cards, and request new cards instantly.</p>
            </div>
            <button
              onClick={() => { setShowRequest(!showRequest) }}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              <FiPlus className="h-4 w-4" />
              Request new card
            </button>
          </div>

          {/* Stats */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Active cards</p>
              <p className="mt-1 text-2xl font-semibold text-white">{activeCards}</p>
            </div>
            <div className="rounded-2xl bg-sky-500/10 p-4">
              <p className="text-xs text-sky-400">Total credit limit</p>
              <p className="mt-1 text-xl font-semibold text-white">{formatCurrency(totalLimit)}</p>
            </div>
            <div className="rounded-2xl bg-violet-500/10 p-4">
              <p className="text-xs text-violet-400">Total balance due</p>
              <p className="mt-1 text-xl font-semibold text-white">{formatCurrency(totalBalance)}</p>
            </div>
          </div>
        </div>

        {/* Status messages */}
        {actionMsg && (
          <div className={`flex items-center gap-3 rounded-2xl px-5 py-4 text-sm border ${
            actionMsg.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
          }`}>
            {actionMsg.type === 'success' ? <FiCheck className="h-4 w-4 shrink-0" /> : <FiAlertTriangle className="h-4 w-4 shrink-0" />}
            {actionMsg.text}
          </div>
        )}
        {requestSuccess && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300">
            <FiCheck className="h-4 w-4 shrink-0" />
            New {requestType} card requested! It will be delivered within 3–5 business days.
          </div>
        )}

        {/* Request card form */}
        {showRequest && (
          <div className="rounded-3xl border border-sky-500/20 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="mb-4 text-xl font-semibold text-white">Request a new card</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {CARD_TYPES.map(type => (
                <button
                  key={type}
                  onClick={() => setRequestType(type)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    requestType === type
                      ? 'border-sky-400/50 bg-sky-500/10 text-white'
                      : 'border-slate-800/70 bg-slate-950/90 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <FiCreditCard className="h-6 w-6 mb-2 text-sky-300" />
                  <p className="font-semibold">{type} Card</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {type === 'Business' ? `Up to ${formatCurrency(50000)} limit` : type === 'Platinum' ? `Up to ${formatCurrency(20000)} limit` : `Up to ${formatCurrency(10000)} limit`}
                  </p>
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button onClick={handleRequest} className="rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                Confirm request
              </button>
              <button onClick={() => setShowRequest(false)} className="rounded-2xl border border-slate-800/70 bg-slate-950/90 px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-900">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Cards grid */}
        <div className="grid gap-5 lg:grid-cols-2">
          {myCards.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 text-center text-slate-500">
              <FiCreditCard className="mx-auto mb-3 h-10 w-10 opacity-30" />
              <p>No cards found. Request your first card above.</p>
            </div>
          ) : (
            myCards.map(card => {
              const usagePercent = Math.round((card.balance / card.limit) * 100)
              return (
                <div key={card.id} className="rounded-[2rem] border border-slate-800/70 bg-slate-900/90 p-6 shadow-glass transition duration-300 hover:-translate-y-0.5 hover:shadow-sky-500/10">
                  {/* Card visual */}
                  <div className={`relative mb-5 overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${cardGradients[card.type]} p-6`}>
                    <div className="absolute right-4 top-4 text-4xl opacity-20">
                      <FiCreditCard />
                    </div>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">{card.type} Card</p>
                    <p onClick={() => toggleReveal(card.id)} className="mt-4 cursor-pointer font-mono text-lg text-white tracking-widest" >
                      {revealed[card.id] ? (
                        card.rawNumber
                          ? card.rawNumber.replace(/(.{4})/g, '$1 ').trim()
                          : card.number.includes('•')
                            ? `•••• •••• •••• ${card.number.slice(-4)}`
                            : card.number
                      ) : card.number}
                    </p>
                    <div className="mt-2 text-xs text-slate-300">Tap card number to reveal full digits.</div>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-xs text-white/50">Card holder</p>
                        <p className="text-sm font-semibold text-white">{user?.fullName}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        card.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' :
                        card.status === 'Blocked' ? 'bg-rose-500/20 text-rose-300' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {card.status}
                      </span>
                    </div>
                  </div>

                  {/* Card details */}
                  <div className="grid grid-cols-1 gap-3 text-center sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-950/80 p-3">
                      <p className="text-xs text-slate-500">Limit</p>
                      <p className="mt-1 text-sm font-semibold text-white">{formatCurrency(card.limit)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-3">
                      <p className="text-xs text-slate-500">Balance</p>
                      <p className="mt-1 text-sm font-semibold text-white">{formatCurrency(card.balance)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-3">
                      <p className="text-xs text-slate-500">Due date</p>
                      <p className="mt-1 text-sm font-semibold text-white">{card.due}</p>
                    </div>
                  </div>

                  {/* Usage bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                      <span>Usage: {usagePercent}%</span>
                      <span>{formatCurrency(card.limit - card.balance)} available</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          usagePercent > 80 ? 'bg-rose-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleBlock(card.id, card.status)}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium transition ${
                        card.status === 'Blocked'
                          ? 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                      }`}
                    >
                      {card.status === 'Blocked' ? (
                        <><FiUnlock className="h-4 w-4" /> Unblock</>
                      ) : (
                        <><FiLock className="h-4 w-4" /> Block card</>
                      )}
                    </button>
                    <button className="flex-1 rounded-2xl border border-slate-800/70 bg-slate-950/90 py-3 text-sm text-slate-300 transition hover:bg-slate-900">
                      View statement
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default CreditCardPage
