import { formatCurrency } from '../utils/format'
import type { NotificationItem, Transaction, DataCard } from '../types'

export const transactionCards: DataCard[] = [
  {
    title: 'Current Balance',
    value: formatCurrency(24580),
    change: '+4.6%',
    icon: 'FiShield',
    caption: 'Available balance',
  },
  {
    title: 'Total Deposits',
    value: formatCurrency(78240),
    change: '+8.2%',
    icon: 'FiArrowUpRight',
    caption: 'Year-to-date deposits',
  },
  {
    title: 'Total Withdrawals',
    value: formatCurrency(32140),
    change: '-2.4%',
    icon: 'FiArrowDownLeft',
    caption: 'Last 30 days',
  },
  {
    title: 'Monthly Transactions',
    value: '162',
    change: '+6.8%',
    icon: 'FiRepeat',
    caption: 'Transactions this month',
  },
]

export const transactions: Transaction[] = [
  {
    id: 'TRX-1012',
    date: '2026-05-28',
    description: 'Salary deposit',
    type: 'Deposit',
    amount: 5200,
    status: 'Completed',
    account: 'Main Wallet',
  },
  {
    id: 'TRX-1013',
    date: '2026-05-26',
    description: 'Utility bill payment',
    type: 'Payment',
    amount: -180,
    status: 'Completed',
    account: 'Checking Account',
  },
  {
    id: 'TRX-1014',
    date: '2026-05-24',
    description: 'Interbank transfer',
    type: 'Transfer',
    amount: -650,
    status: 'Pending',
    account: 'Savings Account',
  },
  {
    id: 'TRX-1015',
    date: '2026-05-22',
    description: 'Cash withdrawal',
    type: 'Withdrawal',
    amount: -300,
    status: 'Completed',
    account: 'Main Wallet',
  },
]

export const notifications: NotificationItem[] = [
  {
    id: 'N-01',
    title: 'Fraud alert detected',
    description: 'A suspicious payment was blocked from your account.',
    time: '2h ago',
    type: 'warning',
  },
  {
    id: 'N-02',
    title: 'New loan offer',
    description: 'Exclusive low-interest loan available for approved customers.',
    time: '1d ago',
    type: 'info',
  },
  {
    id: 'N-03',
    title: 'Payment completed',
    description: 'Your electricity bill payment was successfully processed.',
    time: '3d ago',
    type: 'success',
  },
]
