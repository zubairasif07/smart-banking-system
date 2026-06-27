import { FiCheckCircle, FiX } from 'react-icons/fi'

interface ConfirmModalProps {
  open: boolean
  title: string
  message: string
  details: string
  amount: string
  onConfirm: () => void
  onCancel: () => void
}

const ConfirmModal = ({ open, title, message, details, amount, onConfirm, onCancel }: ConfirmModalProps) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8">
      <div className="w-full max-w-xl rounded-[2rem] border border-slate-800/80 bg-slate-900 p-8 shadow-glass">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{title}</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Confirm transaction</h2>
          </div>
          <button onClick={onCancel} className="rounded-3xl bg-slate-950/90 p-3 text-slate-300 transition hover:bg-slate-900">
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-6 rounded-3xl bg-slate-950/90 p-6">
          <p className="text-slate-400">{message}</p>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 px-4 py-3">
              <span>Details</span>
              <span>{details}</span>
            </div>
            <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 px-4 py-3">
              <span>Amount</span>
              <span>{amount}</span>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-end">
          <button onClick={onCancel} className="rounded-3xl border border-slate-800/70 bg-slate-950/90 px-6 py-3 text-sm text-slate-200 transition hover:bg-slate-900">
            Cancel
          </button>
          <button onClick={onConfirm} className="inline-flex items-center justify-center gap-2 rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
            <FiCheckCircle className="h-4 w-4" /> Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
