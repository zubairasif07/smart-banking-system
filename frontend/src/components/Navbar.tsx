import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiBell, FiLogOut, FiMenu, FiMoon, FiSearch, FiSun, FiUser, FiX } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import { formatCurrency } from '../utils/format'

const Navbar = () => {
  const { darkMode, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const { getUserNotifications } = useBanking()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const unread = user ? getUserNotifications(user.id).filter(n => !n.read).length : 0

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-slate-800/70 bg-slate-900/80 p-4 shadow-glass sm:p-5">
      <div className="flex items-center justify-between gap-4">
        {/* Left: welcome + search */}
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-950/80 text-slate-300 transition hover:bg-slate-900 lg:hidden"
          >
            {mobileMenuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
              {user?.role === 'admin' ? 'Administrator' : 'Welcome back'}
            </p>
            <h1 className="truncate text-xl font-semibold text-white sm:text-2xl">
              {user?.fullName ?? 'Valued Customer'}
            </h1>
          </div>
        </div>

        {/* Search bar – hidden on mobile */}
        <label className="hidden items-center gap-3 rounded-3xl bg-slate-950/70 px-4 py-2.5 text-slate-400 shadow-inner md:flex">
          <FiSearch className="h-4 w-4 shrink-0" />
          <input
            type="search"
            placeholder="Search transactions…"
            className="w-40 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500 xl:w-56"
          />
        </label>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950/80 text-slate-300 transition hover:bg-slate-900"
            aria-label="Toggle theme"
          >
            {darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
          </button>

          <Link
            to={user?.role === 'admin' ? '/admin' : '/notifications'}
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950/80 text-slate-300 transition hover:bg-slate-900"
          >
            <FiBell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>

          {/* User dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 rounded-2xl bg-slate-950/80 px-3 py-2 text-slate-100 transition hover:bg-slate-900"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300 text-xs font-bold">
                {user?.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs text-slate-400 leading-none">
                  {user?.role === 'admin' ? 'Administrator' : user?.accountType}
                </p>
                {user?.role !== 'admin' && (
                  <p className="text-sm font-semibold text-sky-300">{formatCurrency(user?.balance ?? 0)}</p>
                )}
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-2xl border border-slate-800 bg-slate-950 p-2 shadow-xl">
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/profile'}
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <FiUser className="h-4 w-4" /> Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <FiLogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileMenuOpen && (
        <nav className="grid grid-cols-3 gap-2 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-4 shadow-glass lg:hidden">
          {(user?.role === 'admin'
            ? [
                { label: 'Dashboard', path: '/admin' },
                { label: 'Users', path: '/admin/users' },
                { label: 'Loans', path: '/admin/loans' },
                { label: 'Transactions', path: '/admin/transactions' },
                { label: 'Tickets', path: '/admin/support' },
                { label: 'Settings', path: '/admin/settings' },
              ]
            : [
                { label: 'Dashboard', path: '/dashboard' },
                { label: 'Transactions', path: '/transactions' },
                { label: 'Loans', path: '/loan' },
                { label: 'Cards', path: '/cards' },
                { label: 'Notifications', path: '/notifications' },
                { label: 'Security', path: '/security' },
              ]
          ).map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-2xl bg-slate-950/80 px-3 py-2.5 text-center text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

export default Navbar
