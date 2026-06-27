import type { ReactNode } from 'react'

interface StatsCardProps {
  title: string
  value: string
  subtitle: string
  accent?: string
  icon: ReactNode
}

const StatsCard = ({ title, value, subtitle, accent = 'bg-sky-500/10 text-sky-300', icon }: StatsCardProps) => {
  return (
    <article className="group rounded-3xl border border-slate-800/70 bg-slate-900/80 p-5 shadow-glass transition hover:-translate-y-1 hover:border-sky-400/30 hover:shadow-sky-500/10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h3 className="mt-3 text-3xl font-semibold text-white">{value}</h3>
        </div>
        <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${accent}`}>
          {icon}
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-400">{subtitle}</p>
    </article>
  )
}

export default StatsCard
