export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso))

export const statusClass = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'text-emerald-400 bg-emerald-500/10'
    case 'Pending':
      return 'text-amber-300 bg-amber-500/10'
    case 'Failed':
      return 'text-rose-400 bg-rose-500/10'
    default:
      return 'text-slate-300 bg-slate-500/10'
  }
}
