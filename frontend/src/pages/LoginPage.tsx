import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiLock, FiMail } from 'react-icons/fi'
import AuthLayout from '../layouts/AuthLayout'
import { useAuth } from '../context/AuthContext'

const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Please enter both email and password.')
      return
    }
    try {
      const loggedInUser = await login(email, password, remember)
      if (loggedInUser.twoFactorEnabled) {
        navigate('/2fa', { state: { role: loggedInUser.role } })
      } else if (loggedInUser.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError((err as Error).message || 'Invalid credentials. Please try again.')
    }
  }

  const registrationSuccess = location.state && (location.state as { registrationSuccess?: boolean }).registrationSuccess

  return (
    <AuthLayout>
      <div className="rounded-3xl bg-slate-950/90 p-8 shadow-glass">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Sign in</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Secure access to your account</h2>
          <p className="mt-3 text-slate-400">Enter your banking credentials to manage transfers, analytics, and account security.</p>
        </div>
        {registrationSuccess && (
          <div className="mb-4 rounded-3xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            Your account was created successfully. Please log in.
          </div>
        )}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm text-slate-300">Email address</span>
            <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiMail className="h-5 w-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@smartbank.com"
                className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Password</span>
            <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <FiLock className="h-5 w-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={remember} onChange={() => setRemember(!remember)} className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-sky-400 focus:ring-sky-300" />
              Remember me
            </label>
            <Link to="/help" className="text-sm text-sky-300 transition hover:text-sky-200">
              Forgot password?
            </Link>
          </div>
          {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
            <FiArrowRight className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-8 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-5 text-sm text-slate-400">
          <p>
            New to Smart Banking? <Link to="/register" className="text-sky-300 transition hover:text-sky-200">Create an account</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
