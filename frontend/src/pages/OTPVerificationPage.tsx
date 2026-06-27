import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSend } from 'react-icons/fi'
import AuthLayout from '../layouts/AuthLayout'

const OTPVerificationPage = () => {
  const navigate = useNavigate()
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (otp.length < 6) {
      setError('Enter the 6-digit code sent to your device.')
      return
    }
    navigate('/dashboard')
  }

  return (
    <AuthLayout>
      <div className="rounded-3xl bg-slate-950/90 p-8 shadow-glass">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">OTP verification</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Secure login confirmation</h2>
          <p className="mt-3 text-slate-400">Enter the verification code we sent to your registered phone number.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm text-slate-300">Verification code</span>
            <div className="mt-2 rounded-3xl border border-slate-800/70 bg-slate-950/90 px-4 py-3">
              <input
                type="text"
                value={otp}
                maxLength={6}
                onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="123456"
                className="w-full bg-transparent text-3xl tracking-[0.4em] text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
          </label>
          {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
            Verify code <FiSend className="h-4 w-4" />
          </button>
        </form>
      </div>
    </AuthLayout>
  )
}

export default OTPVerificationPage
