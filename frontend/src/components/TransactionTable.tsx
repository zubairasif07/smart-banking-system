import { useMemo } from 'react'
import { FiArrowDownLeft, FiArrowUpRight } from 'react-icons/fi'
import type { Transaction } from '../types'
import { formatCurrency, formatDate, statusClass } from '../utils/format'

interface TransactionTableProps {
  transactions: Transaction[]
}

export const TransactionTable = ({ transactions }: TransactionTableProps) => {
  const rows = useMemo(
    () =>
      transactions.map(item => ({
        ...item,
        amountLabel: `${item.amount < 0 ? '-' : '+'}${formatCurrency(Math.abs(item.amount))}`,
      })),
    [transactions],
  )

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800/70 bg-slate-900/80 shadow-glass">
      <div className="border-b border-slate-800/70 bg-slate-950/80 px-6 py-4">
        <h2 className="text-lg font-semibold text-white">Recent transaction history</h2>
        <p className="mt-1 text-sm text-slate-400">Review, filter, and export your last records with secure banking details.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800/70 text-left text-sm">
          <thead className="bg-slate-950/80 text-slate-400">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4">Account</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 bg-slate-900/90">
            {rows.map(row => (
              <tr key={row.id} className="transition hover:bg-slate-950/80">
                <td className="px-6 py-4 text-slate-300">{formatDate(row.date)}</td>
                <td className="px-6 py-4 text-slate-100">{row.description}</td>
                <td className="px-6 py-4 text-slate-400">{row.account}</td>
                <td className="px-6 py-4 text-slate-100">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/70 px-3 py-1 text-sm">
                    {row.amount < 0 ? <FiArrowDownLeft className="h-4 w-4 text-rose-400" /> : <FiArrowUpRight className="h-4 w-4 text-emerald-400" />}
                    {row.amountLabel}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(row.status)}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}


