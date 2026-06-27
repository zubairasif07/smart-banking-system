import { FiChevronRight } from 'react-icons/fi'
import { notifications } from '../utils/mockData'

const NotificationPanel = () => {
  return (
    <section className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-5 shadow-glass">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.26em] text-slate-500">Live Alerts</p>
          <h2 className="text-xl font-semibold text-white">System notifications</h2>
        </div>
        <button className="rounded-3xl bg-slate-950/90 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-900">
          View all
        </button>
      </div>
      <div className="space-y-4">
        {notifications.map(item => (
          <div key={item.id} className="rounded-3xl border border-slate-800/60 bg-slate-950/90 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{item.description}</p>
              </div>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                {item.time}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1">
                <FiChevronRight className="h-4 w-4" />
                {item.type.toUpperCase()} UPDATE
              </span>
              <button className="text-sky-300 transition hover:text-white">Mark as read</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default NotificationPanel
