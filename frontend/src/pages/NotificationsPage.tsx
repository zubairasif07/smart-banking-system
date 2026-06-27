import { FiBell, FiCheck, FiInfo, FiTrash2, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'

const typeStyles = {
  info: { bg: 'bg-sky-500/10 border-sky-500/20', text: 'text-sky-300', badge: 'bg-sky-500/20 text-sky-300', Icon: FiInfo },
  success: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-300', badge: 'bg-emerald-500/20 text-emerald-300', Icon: FiCheckCircle },
  warning: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-300', badge: 'bg-amber-500/20 text-amber-300', Icon: FiAlertTriangle },
}

const NotificationsPage = () => {
  const { user } = useAuth()
  const { getUserNotifications, markNotificationRead, dismissNotification } = useBanking()

  const allNotifs = user ? getUserNotifications(user.id) : []
  const unread = allNotifs.filter(n => !n.read)
  const read = allNotifs.filter(n => n.read)

  const markAllRead = () => {
    allNotifs.filter(n => !n.read).forEach(n => markNotificationRead(n.id))
  }

  return (
    <MainLayout>
      <div className="grid gap-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Notifications</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Alerts & updates</h1>
              <p className="mt-2 text-slate-400">
                {unread.length > 0 ? `You have ${unread.length} unread notification${unread.length !== 1 ? 's' : ''}.` : 'All caught up!'}
              </p>
            </div>
            {unread.length > 0 && (
              <button
                onClick={markAllRead}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                <FiCheck className="h-4 w-4" />
                Mark all as read
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-rose-500/10 p-4">
              <p className="text-xs text-rose-400">Unread</p>
              <p className="mt-1 text-2xl font-semibold text-white">{unread.length}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/80 p-4">
              <p className="text-xs text-slate-500">Total</p>
              <p className="mt-1 text-2xl font-semibold text-white">{allNotifs.length}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-400">Read</p>
              <p className="mt-1 text-2xl font-semibold text-white">{read.length}</p>
            </div>
          </div>
        </div>

        {/* Unread */}
        {unread.length > 0 && (
          <section>
            <h2 className="mb-3 px-1 text-sm font-semibold uppercase tracking-widest text-slate-500">Unread ({unread.length})</h2>
            <div className="space-y-3">
              {unread.map(notif => {
                const style = typeStyles[notif.type]
                const Icon = style.Icon
                return (
                  <div key={notif.id} className={`flex gap-4 rounded-2xl border p-5 ${style.bg}`}>
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.badge}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold text-white">{notif.title}</h3>
                        <span className="shrink-0 text-xs text-slate-500">{notif.time}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-400">{notif.description}</p>
                      <span className={`mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badge}`}>
                        {notif.type.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      <button
                        onClick={() => markNotificationRead(notif.id)}
                        title="Mark as read"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900/50 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                      >
                        <FiCheck className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => dismissNotification(notif.id)}
                        title="Dismiss"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900/50 text-slate-500 transition hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Read */}
        {read.length > 0 && (
          <section>
            <h2 className="mb-3 px-1 text-sm font-semibold uppercase tracking-widest text-slate-600">Read ({read.length})</h2>
            <div className="space-y-3">
              {read.map(notif => {
                const style = typeStyles[notif.type]
                const Icon = style.Icon
                return (
                  <div key={notif.id} className="flex gap-4 rounded-2xl border border-slate-800/40 bg-slate-900/40 p-5 opacity-60">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800/50 text-slate-500">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-medium text-slate-400">{notif.title}</h3>
                        <span className="shrink-0 text-xs text-slate-600">{notif.time}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">{notif.description}</p>
                    </div>
                    <button
                      onClick={() => dismissNotification(notif.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {allNotifs.length === 0 && (
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-12 text-center">
            <FiBell className="mx-auto mb-4 h-10 w-10 text-slate-600" />
            <p className="text-slate-500">No notifications yet. We'll notify you of important account events here.</p>
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default NotificationsPage
