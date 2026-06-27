import type { ReactNode } from 'react'

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.15),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_25%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full gap-8 rounded-[2rem] border border-slate-800/70 bg-slate-900/90 p-8 shadow-glass sm:grid-cols-[1.3fr_1fr] sm:p-10">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-inner shadow-slate-900/20">
              <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Smart Banking</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Secure digital banking for modern customers</h1>
              <p className="mt-4 text-slate-400">Access your accounts with advanced authentication, clean transaction history, and intelligent finance tools.</p>
            </div>
            <div className="grid gap-4 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-6 leading-relaxed text-slate-300">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Trusted by</p>
                <p className="mt-2 text-lg font-semibold text-white">Bank teams, premium users, and corporate members</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {['Instant access', 'Secure transfers', '24/7 support', 'Smart analytics'].map(label => (
                  <div key={label} className="rounded-3xl border border-slate-800/60 bg-slate-900/80 px-4 py-4 text-sm">
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
