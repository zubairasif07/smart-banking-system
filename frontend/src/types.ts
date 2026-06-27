export interface User {
  id: string
  fullName: string
  email: string
  phone: string
  role: 'user' | 'admin'
  accountType: string
  balance: number
  cnic?: string
  address?: string
  status?: 'active' | 'frozen' | 'pending'
  joinedDate?: string
  twoFactorEnabled?: boolean
}

export interface Transaction {
  id: string
  date: string
  description: string
  type: 'Deposit' | 'Withdrawal' | 'Transfer' | 'Payment'
  amount: number
  status: 'Completed' | 'Pending' | 'Failed'
  account: string
  userId?: string
  meta?: Record<string, any>
}

export interface DataCard {
  title: string
  value: string
  change: string
  icon: string
  caption: string
}

export interface NotificationItem {
  id: string
  title: string
  description: string
  time: string
  type: 'info' | 'success' | 'warning'
  read?: boolean
  userId?: string
}

export interface LoanApplication {
  id: string
  userId: string
  userName: string
  userEmail: string
  loanType: string
  amount: number
  term: string
  purpose: string
  status: 'Pending' | 'Approved' | 'Rejected'
  appliedDate: string
  rate: string
}

export interface CreditCard {
  id: string
  userId: string
  name?: string
  number: string
  rawNumber?: string
  limit: number
  balance: number
  due: string
  status: 'Active' | 'Blocked' | 'Expired'
  type: 'Platinum' | 'Business' | 'Standard'
}

export interface SupportTicket {
  id: string
  userId: string
  userName: string
  subject: string
  message: string
  status: 'Open' | 'Resolved' | 'Pending'
  createdAt: string
}
