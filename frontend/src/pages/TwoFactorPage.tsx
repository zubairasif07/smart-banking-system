import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FiShield, FiUnlock } from 'react-icons/fi'
import AuthLayout from '../layouts/AuthLayout'

const TwoFactorPage = () => {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (code.length < 6) {
      setError('Enter the 6-digit authentication code.')
      return
    }
    const state = location.state as { role?: string } | null
    if (state?.role === 'admin') {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <AuthLayout>
      <div className="rounded-3xl bg-slate-950/90 p-8 shadow-glass">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Two-factor authentication</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Protect your digital banking session</h2>
          <p className="mt-3 text-slate-400">Confirm your login by entering the code from your authentication app.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm text-slate-300">Authentication code</span>
            <div className="mt-2 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <input
                value={code}
                maxLength={6}
                onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="000000"
                className="w-full bg-transparent text-3xl tracking-[0.4em] text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
          </label>
          {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
            Confirm identity <FiUnlock className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-6 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-4 text-slate-400">
          <FiShield className="h-5 w-5 text-slate-300" />
          <p>Two-factor authentication keeps your account safe from unauthorized access.</p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default TwoFactorPage
