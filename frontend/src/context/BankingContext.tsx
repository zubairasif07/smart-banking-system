import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { CreditCard, LoanApplication, NotificationItem, SupportTicket, Transaction, User } from '../types'
import { formatCurrency } from '../utils/format'

interface BankingContextState {
  transactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, 'id' | 'date'> & { userId: string }) => void
  getUserTransactions: (userId: string) => Transaction[]
  getAllTransactions: () => Transaction[]

  loans: LoanApplication[]
  applyLoan: (loan: Omit<LoanApplication, 'id' | 'appliedDate' | 'status'>) => void
  approveLoan: (loanId: string) => void
  rejectLoan: (loanId: string) => void
  approveTransaction: (transactionId: string, reason: string) => void
  rejectTransaction: (transactionId: string, reason: string) => void
  getUserLoans: (userId: string) => LoanApplication[]

  cards: CreditCard[]
  getUserCards: (userId: string) => CreditCard[]
  blockCard: (cardId: string) => void
  unblockCard: (cardId: string) => void
  requestNewCard: (userId: string, type: CreditCard['type']) => void

  notifications: NotificationItem[]
  addNotification: (n: Omit<NotificationItem, 'id' | 'read'>) => void
  markNotificationRead: (id: string) => void
  dismissNotification: (id: string) => void
  getUserNotifications: (userId: string) => NotificationItem[]

  tickets: SupportTicket[]
  submitTicket: (ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => void
  resolveTicket: (ticketId: string) => void
  getAllTickets: () => SupportTicket[]

  allUsers: User[]
  freezeUser: (userId: string) => void
  unfreezeUser: (userId: string) => void
  approveUser: (userId: string) => void
  updateUserBalance: (userId: string, amount: number) => void
  exportTransactionsCSV: (userId?: string) => void
  resetAppData: () => void
}

const BankingContext = createContext<BankingContextState | undefined>(undefined)

const TX_KEY = 'smartbank-transactions'
const LOANS_KEY = 'smartbank-loans'
const CARDS_KEY = 'smartbank-cards'
const NOTIFS_KEY = 'smartbank-notifications'
const TICKETS_KEY = 'smartbank-tickets'
const ACCOUNTS_KEY = 'smartbank-accounts'

const SEED_TXS: Transaction[] = [
  { id: 'tx-1', date: new Date(Date.now() - 3600000 * 2).toISOString(), description: 'Account opening bonus', type: 'Deposit', amount: 500, status: 'Completed', account: 'Main Wallet', userId: 'demo-user' },
  { id: 'tx-2', date: new Date(Date.now() - 3600000 * 24).toISOString(), description: 'Netflix subscription', type: 'Payment', amount: -15, status: 'Completed', account: 'Checking Account', userId: 'demo-user' },
  { id: 'tx-3', date: new Date(Date.now() - 3600000 * 48).toISOString(), description: 'Transfer from Mom', type: 'Deposit', amount: 250, status: 'Completed', account: 'Main Wallet', userId: 'demo-user' },
  { id: 'tx-4', date: new Date(Date.now() - 3600000 * 120).toISOString(), description: 'ATM cash withdrawal', type: 'Withdrawal', amount: -100, status: 'Completed', account: 'Main Wallet', userId: 'demo-user' },
]

const SEED_CARDS: CreditCard[] = [
  { id: 'card-1', name: 'Demo User', number: '•••• •••• •••• 4280', rawNumber: '4242424242424280', type: 'Platinum', limit: 20000, balance: 1450, due: '2026-06-25', status: 'Active', userId: 'demo-user' },
  { id: 'card-2', name: 'Demo User', number: '•••• •••• •••• 8812', rawNumber: '4111111111118812', type: 'Standard', limit: 10000, balance: 0, due: '2026-06-28', status: 'Blocked', userId: 'demo-user' },
]

const SEED_LOANS: LoanApplication[] = [
  { id: 'loan-1', loanType: 'Personal Loan', amount: 5000, term: '24 months', purpose: 'Gadgets purchase', rate: '7.5%', status: 'Approved', appliedDate: '2026-05-10', userId: 'demo-user', userName: 'Demo User', userEmail: 'user@smartbank.com' },
]

const SEED_NOTIFS: NotificationItem[] = [
  { id: 'n-1', title: 'Welcome to Smart Banking', description: 'Thank you for registering. Explore your custom credit limits and dashboard analytics.', time: '2 days ago', type: 'info', read: false, userId: 'demo-user' },
  { id: 'n-2', title: 'Salary Credited', description: `Your monthly payment of ${formatCurrency(5000)} has been processed.`, time: '1 day ago', type: 'success', read: true, userId: 'demo-user' },
]

const SEED_TICKETS: SupportTicket[] = [
  { id: 'ticket-1', userId: 'demo-user', userName: 'Demo User', subject: 'Card delivery time', message: 'When will my new standard card arrive?', status: 'Open', createdAt: '2026-06-05' },
]

const normalizeCard = (card: CreditCard): CreditCard => {
  if (card.rawNumber) return card
  const digitsOnly = card.number.replace(/\s+/g, '')
  if (/^\d{16}$/.test(digitsOnly)) {
    return { ...card, rawNumber: digitsOnly }
  }
  return card
}

export const BankingProvider = ({ children }: { children: React.ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem(TX_KEY)
    return stored ? JSON.parse(stored) : SEED_TXS
  })
  const [loans, setLoans] = useState<LoanApplication[]>(() => {
    const stored = localStorage.getItem(LOANS_KEY)
    return stored ? JSON.parse(stored) : SEED_LOANS
  })
  const [cards, setCards] = useState<CreditCard[]>(() => {
    const stored = localStorage.getItem(CARDS_KEY)
    const loaded = stored ? JSON.parse(stored) as CreditCard[] : SEED_CARDS
    return loaded.map(normalizeCard)
  })
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const stored = localStorage.getItem(NOTIFS_KEY)
    return stored ? JSON.parse(stored) : SEED_NOTIFS
  })
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const stored = localStorage.getItem(TICKETS_KEY)
    return stored ? JSON.parse(stored) : SEED_TICKETS
  })
  const [allUsers, setAllUsers] = useState<User[]>([])

  // Load all users from localStorage to keep track of user-management and balances
  const loadLocalUsers = useCallback(() => {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (stored) {
      setAllUsers(JSON.parse(stored))
    }
  }, [])

  useEffect(() => {
    loadLocalUsers()
  }, [loadLocalUsers])

  // Sync helpers
  const syncTransactions = (data: Transaction[]) => {
    setTransactions(data)
    localStorage.setItem(TX_KEY, JSON.stringify(data))
  }
  const syncLoans = (data: LoanApplication[]) => {
    setLoans(data)
    localStorage.setItem(LOANS_KEY, JSON.stringify(data))
  }
  const syncCards = (data: CreditCard[]) => {
    setCards(data)
    localStorage.setItem(CARDS_KEY, JSON.stringify(data))
  }
  const syncNotifications = (data: NotificationItem[]) => {
    setNotifications(data)
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(data))
  }
  const syncTickets = (data: SupportTicket[]) => {
    setTickets(data)
    localStorage.setItem(TICKETS_KEY, JSON.stringify(data))
  }

  const resetAppData = useCallback(() => {
    setTransactions([])
    setLoans([])
    setCards([])
    setNotifications([])
    setTickets([])
    localStorage.setItem(TX_KEY, JSON.stringify([]))
    localStorage.setItem(LOANS_KEY, JSON.stringify([]))
    localStorage.setItem(CARDS_KEY, JSON.stringify([]))
    localStorage.setItem(NOTIFS_KEY, JSON.stringify([]))
    localStorage.setItem(TICKETS_KEY, JSON.stringify([]))
    loadLocalUsers()
  }, [loadLocalUsers])

  // Helper to adjust user balance in localStorage
  const adjustUserBalance = useCallback((userId: string, amount: number) => {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (!stored) return
    const users: (User & { password?: string })[] = JSON.parse(stored)
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, balance: (u.balance ?? 0) + amount }
      }
      return u
    })
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated))
    setAllUsers(updated)
  }, [])

  // Transactions
  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'date'> & { userId: string }) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      date: new Date().toISOString(),
    }
    const next = [newTx, ...transactions]
    syncTransactions(next)
    if (newTx.status === 'Completed') {
      adjustUserBalance(tx.userId, tx.amount)
    }
  }, [transactions, adjustUserBalance])

  const getUserTransactions = useCallback((userId: string) => {
    return transactions.filter(t => t.userId === userId || t.userId === 'all')
  }, [transactions])

  const getAllTransactions = useCallback(() => transactions, [transactions])

  // Loans
  const applyLoan = useCallback((loan: Omit<LoanApplication, 'id' | 'appliedDate' | 'status'>) => {
    const newLoan: LoanApplication = {
      ...loan,
      id: `loan-${Date.now()}`,
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
    }
    const next = [newLoan, ...loans]
    syncLoans(next)
  }, [loans])

  const approveLoan = useCallback((loanId: string) => {
    const updated = loans.map(l => {
      if (l.id === loanId) {
        adjustUserBalance(l.userId, l.amount) // Credit loan amount to user's wallet!
        return { ...l, status: 'Approved' as const }
      }
      return l
    })
    syncLoans(updated)
  }, [loans, adjustUserBalance])

  const rejectLoan = useCallback((loanId: string) => {
    const updated = loans.map(l => (l.id === loanId ? { ...l, status: 'Rejected' as const } : l))
    syncLoans(updated)
  }, [loans])

  const approveTransaction = useCallback((transactionId: string, reason: string) => {
    const updated = transactions.map(t => {
      if (t.id === transactionId && t.status === 'Pending') {
        if (t.userId) {
          adjustUserBalance(t.userId, t.amount)
        }
        return {
          ...t,
          status: 'Completed' as const,
          meta: {
            ...(t.meta ?? {}),
            approval_reason: reason,
            approved_at: new Date().toISOString(),
          },
        }
      }
      return t
    })
    syncTransactions(updated)
  }, [transactions, adjustUserBalance])

  const rejectTransaction = useCallback((transactionId: string, reason: string) => {
    const updated = transactions.map(t => {
      if (t.id === transactionId && t.status === 'Pending') {
        return {
          ...t,
          status: 'Failed' as const,
          meta: {
            ...(t.meta ?? {}),
            rejection_reason: reason,
            rejected_at: new Date().toISOString(),
          },
        }
      }
      return t
    })
    syncTransactions(updated)
  }, [transactions])

  const getUserLoans = useCallback((userId: string) => {
    return loans.filter(l => l.userId === userId)
  }, [loans])

  // Cards
  const getUserCards = useCallback((userId: string) => {
    return cards.filter(c => c.userId === userId)
  }, [cards])

  const blockCard = useCallback((cardId: string) => {
    const updated = cards.map(c => (c.id === cardId ? { ...c, status: 'Blocked' as const } : c))
    syncCards(updated)
  }, [cards])

  const unblockCard = useCallback((cardId: string) => {
    const updated = cards.map(c => (c.id === cardId ? { ...c, status: 'Active' as const } : c))
    syncCards(updated)
  }, [cards])

  const requestNewCard = useCallback((userId: string, type: CreditCard['type']) => {
    const segment = () => Math.floor(1000 + Math.random() * 9000).toString()
    const segs = [segment(), segment(), segment(), segment()]
    const fullNum = segs.join('')
    const newCard: CreditCard = {
      id: `card-${Date.now()}`,
      number: `•••• •••• •••• ${segs[3]}`,
      rawNumber: fullNum,
      type,
      limit: type === 'Business' ? 50000 : type === 'Platinum' ? 20000 : 10000,
      balance: 0,
      due: new Date(Date.now() + 3600000 * 24 * 30).toISOString().split('T')[0],
      status: 'Active',
      userId,
    }
    const next = [newCard, ...cards]
    syncCards(next)
  }, [cards])

  // Notifications
  const addNotification = useCallback((n: Omit<NotificationItem, 'id' | 'read'>) => {
    const newN: NotificationItem = {
      ...n,
      id: `n-${Date.now()}`,
      read: false,
    }
    const next = [newN, ...notifications]
    syncNotifications(next)
  }, [notifications])

  const markNotificationRead = useCallback((id: string) => {
    const updated = notifications.map(n => (n.id === id ? { ...n, read: true } : n))
    syncNotifications(updated)
  }, [notifications])

  const dismissNotification = useCallback((id: string) => {
    const updated = notifications.filter(n => n.id !== id)
    syncNotifications(updated)
  }, [notifications])

  const getUserNotifications = useCallback((userId: string) => {
    return notifications.filter(n => n.userId === userId || n.userId === 'all')
  }, [notifications])

  // Support Tickets
  const submitTicket = useCallback((ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => {
    const newTicket: SupportTicket = {
      ...ticket,
      id: `ticket-${Date.now()}`,
      status: 'Open',
      createdAt: new Date().toISOString().split('T')[0],
    }
    const next = [newTicket, ...tickets]
    syncTickets(next)
  }, [tickets])

  const resolveTicket = useCallback((ticketId: string) => {
    const updated = tickets.map(t => (t.id === ticketId ? { ...t, status: 'Resolved' as const } : t))
    syncTickets(updated)
  }, [tickets])

  const getAllTickets = useCallback(() => tickets, [tickets])

  // Admin user actions
  const freezeUser = useCallback((userId: string) => {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (!stored) return
    const users: (User & { password?: string })[] = JSON.parse(stored)
    const updated = users.map(u => (u.id === userId ? { ...u, status: 'frozen' as const } : u))
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated))
    setAllUsers(updated)
    addNotification({
      title: 'Account status change',
      description: 'Your account has been frozen by administration. Contact support.',
      time: 'Just now',
      type: 'warning',
      userId,
    })
  }, [addNotification])

  const unfreezeUser = useCallback((userId: string) => {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (!stored) return
    const users: (User & { password?: string })[] = JSON.parse(stored)
    const updated = users.map(u => (u.id === userId ? { ...u, status: 'active' as const } : u))
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated))
    setAllUsers(updated)
    addNotification({
      title: 'Account status change',
      description: 'Your account has been unfrozen by administration.',
      time: 'Just now',
      type: 'success',
      userId,
    })
  }, [addNotification])

  const approveUser = useCallback((userId: string) => {
    const stored = localStorage.getItem(ACCOUNTS_KEY)
    if (!stored) return
    const users: (User & { password?: string })[] = JSON.parse(stored)
    const updated = users.map(u => (u.id === userId ? { ...u, status: 'active' as const } : u))
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated))
    setAllUsers(updated)
  }, [])

  const updateUserBalance = useCallback((userId: string, amount: number) => {
    adjustUserBalance(userId, amount)
  }, [adjustUserBalance])

  const exportTransactionsCSV = useCallback((userId?: string) => {
    const data = userId ? transactions.filter(t => t.userId === userId) : transactions
    const header = 'ID,Date,Description,Type,Amount,Status,Account\n'
    const rows = data.map(t => `${t.id},${t.date},"${t.description}",${t.type},${t.amount},${t.status},${t.account}`).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = userId ? `transactions-${userId}.csv` : 'all-transactions.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [transactions])

  const value = useMemo(() => ({
    transactions, addTransaction, getUserTransactions, getAllTransactions,
    loans, applyLoan, approveLoan, rejectLoan, approveTransaction, rejectTransaction, getUserLoans,
    cards, getUserCards, blockCard, unblockCard, requestNewCard,
    notifications, addNotification, markNotificationRead, dismissNotification, getUserNotifications,
    tickets, submitTicket, resolveTicket, getAllTickets,
    allUsers, freezeUser, unfreezeUser, approveUser, updateUserBalance, exportTransactionsCSV, resetAppData,
  }), [
    transactions, addTransaction, getUserTransactions, getAllTransactions,
    loans, applyLoan, approveLoan, rejectLoan, approveTransaction, rejectTransaction, getUserLoans,
    cards, getUserCards, blockCard, unblockCard, requestNewCard,
    notifications, addNotification, markNotificationRead, dismissNotification, getUserNotifications,
    tickets, submitTicket, resolveTicket, getAllTickets,
    allUsers, freezeUser, unfreezeUser, approveUser, updateUserBalance, exportTransactionsCSV, resetAppData,
  ])

  return <BankingContext.Provider value={value}>{children}</BankingContext.Provider>
}

export const useBanking = () => {
  const ctx = useContext(BankingContext)
  if (!ctx) throw new Error('useBanking must be used within BankingProvider')
  return ctx
}
