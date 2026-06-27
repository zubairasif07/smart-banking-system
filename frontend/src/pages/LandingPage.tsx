import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'

const LandingPage = () => {
  return (
    <AuthLayout>
      <div className="rounded-3xl bg-slate-950/90 p-8 shadow-glass">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Welcome to Smart Banking</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Create your account or sign in</h2>
          <p className="mt-3 text-slate-400">Register a new customer profile and then log in to access your secure dashboard.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            to="/register"
            className="rounded-3xl border border-slate-800/70 bg-slate-900/90 p-6 text-left transition hover:-translate-y-1 hover:border-sky-400/50 hover:bg-slate-800"
          >
            <p className="text-sm text-slate-400">New customer</p>
            <h3 className="mt-4 text-2xl font-semibold text-white">Create an account</h3>
            <p className="mt-3 text-slate-400">Sign up with your personal details and start managing your finances instantly.</p>
          </Link>

          <Link
            to="/login"
            className="rounded-3xl border border-slate-800/70 bg-slate-900/90 p-6 text-left transition hover:-translate-y-1 hover:border-sky-400/50 hover:bg-slate-800"
          >
            <p className="text-sm text-slate-400">Returning customer</p>
            <h3 className="mt-4 text-2xl font-semibold text-white">Login to your account</h3>
            <p className="mt-3 text-slate-400">Access your dashboard, transfers, loan tools, and account insights.</p>
          </Link>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-5 text-sm text-slate-400">
          <p className="font-semibold text-slate-100">Fast onboarding</p>
          <p className="mt-2">Customers can register, receive verification, then login to be redirected to their personalized dashboard.</p>
        </div>
      </div>
    </AuthLayout>
  )
}

export default LandingPage
