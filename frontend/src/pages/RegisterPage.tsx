import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiCreditCard, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi'
import AuthLayout from '../layouts/AuthLayout'
import PasswordStrengthMeter from '../components/PasswordStrengthMeter'
import { useAuth } from '../context/AuthContext'

const accountTypes = ['Standard', 'Premium', 'Business']

const RegisterPage = () => {
  const navigate = useNavigate()
  const { register, loading } = useAuth()
  const [fullName, setFullName] = useState('')
  const [cnic, setCnic] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accountType, setAccountType] = useState(accountTypes[0])
  const [error, setError] = useState('')

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (!fullName || !cnic || !email || !phone || !password) {
      setError('Please fill all required fields.')
      return
    }
    try {
      await register({ fullName, cnic, email, phone, accountType, password })
      navigate('/login', { state: { registrationSuccess: true } })
    } catch (error) {
      setError((error as Error).message || 'Unable to create your account. Please try again later.')
    }
  }

  return (
    <AuthLayout>
      <div className="rounded-3xl bg-slate-950/90 p-8 shadow-glass">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Register</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Create your smart banking profile</h2>
          <p className="mt-3 text-slate-400">Ready for instant approvals, payments, transfers, and personalized finance analytics.</p>
        </div>
        <form className="space-y-5" onSubmit={handleRegister}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Full name</span>
              <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                <FiUser className="h-5 w-5 text-slate-400" />
                <input
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">CNIC / National ID</span>
              <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                <FiCreditCard className="h-5 w-5 text-slate-400" />
                <input
                  value={cnic}
                  onChange={e => setCnic(e.target.value)}
                  placeholder="12345-1234567-1"
                  className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Email</span>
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
              <span className="text-sm text-slate-300">Phone number</span>
              <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                <FiPhone className="h-5 w-5 text-slate-400" />
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <label className="block">
              <span className="text-sm text-slate-300">Confirm password</span>
              <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
                <FiLock className="h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Account type</span>
              <select
                value={accountType}
                onChange={e => setAccountType(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none"
              >
                {accountTypes.map(type => (
                  <option key={type} value={type} className="bg-slate-950 text-slate-100">
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <div className="rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <span className="text-sm text-slate-300">Password strength</span>
              <div className="mt-3">
                <PasswordStrengthMeter password={password} />
              </div>
            </div>
          </div>

          {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}
            <FiArrowRight className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-8 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-5 text-sm text-slate-400">
          <p>
            Already have an account? <Link to="/login" className="text-sky-300 transition hover:text-sky-200">Sign in</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default RegisterPage
