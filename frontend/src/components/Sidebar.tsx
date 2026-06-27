import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  FiBell, FiChevronRight, FiCreditCard, FiGrid, FiHelpCircle,
  FiHome, FiLock, FiLogOut, FiPieChart, FiSettings, FiUsers,
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'

const userMenu = [
  { label: 'Dashboard', path: '/dashboard', icon: FiHome },
  { label: 'Transactions', path: '/transactions', icon: FiPieChart },
  { label: 'Loans', path: '/loan', icon: FiGrid },
  { label: 'Credit Cards', path: '/cards', icon: FiCreditCard },
  { label: 'Notifications', path: '/notifications', icon: FiBell },
  { label: 'Security', path: '/security', icon: FiLock },
  { label: 'Profile', path: '/profile', icon: FiSettings },
  { label: 'Help & Support', path: '/help', icon: FiHelpCircle },
]

const adminMenu = [
  { label: 'Admin Dashboard', path: '/admin', icon: FiHome },
  { label: 'User Management', path: '/admin/users', icon: FiUsers },
  { label: 'Loan Approvals', path: '/admin/loans', icon: FiGrid },
  { label: 'Card Management', path: '/admin/cards', icon: FiCreditCard },
  { label: 'All Transactions', path: '/admin/transactions', icon: FiPieChart },
  { label: 'Support Tickets', path: '/admin/support', icon: FiHelpCircle },
  { label: 'Security Alerts', path: '/admin/security', icon: FiLock },
  { label: 'Settings', path: '/admin/settings', icon: FiSettings },
]

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { getUserNotifications } = useBanking()

  const menu = user?.role === 'admin' ? adminMenu : userMenu
  const unread = user ? getUserNotifications(user.id).filter(n => !n.read).length : 0

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-5 rounded-3xl border border-slate-800/70 bg-slate-900/80 p-5 shadow-glass lg:flex">
      <div className="space-y-2">
        {/* Brand */}
        <div className="flex items-center gap-3 rounded-3xl border border-slate-700/70 bg-slate-950/95 p-4 shadow-inner shadow-slate-900/20">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300 ring-1 ring-sky-400/20 font-bold text-sm">
            SB
          </div>
          <div>
            <p className="text-sm text-slate-400">Smart Banking</p>
            <h2 className="font-semibold text-white">{user?.role === 'admin' ? 'Admin Portal' : 'Management System'}</h2>
          </div>
        </div>

        {/* Nav Links */}
        <div className="space-y-1 pt-1">
          <p className="px-1 text-xs uppercase tracking-[0.22em] text-slate-500">
            {user?.role === 'admin' ? 'Administration' : 'Navigation'}
          </p>
          {menu.map(item => {
            const Icon = item.icon
            const active = location.pathname === item.path
            const showBadge = item.path === '/notifications' && unread > 0
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center gap-3 rounded-3xl px-4 py-3 text-sm transition-all duration-300 ${
                  active
                    ? 'bg-slate-800 text-sky-300 shadow-lg shadow-sky-500/10'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {showBadge && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
                {active && <FiChevronRight className="h-4 w-4 text-sky-400" />}
              </Link>
            )
          })}
        </div>
      </div>

      {/* User card + logout */}
      <div className="mt-auto space-y-3">
        <Link
          to={user?.role === 'admin' ? '/admin' : '/profile'}
          className="flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/95 p-4 transition hover:border-sky-500/30 hover:bg-slate-900"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300 text-sm font-bold">
            {user?.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-3xl border border-rose-900/30 bg-rose-500/5 px-4 py-3 text-sm text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <FiLogOut className="h-5 w-5" />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
