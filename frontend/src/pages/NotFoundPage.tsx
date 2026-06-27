import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'

const NotFoundPage = () => {
  return (
    <MainLayout>
      <div className="grid min-h-[60vh] place-items-center rounded-3xl border border-slate-800/70 bg-slate-900/80 p-10 shadow-glass">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Page not found</p>
          <h1 className="mt-4 text-5xl font-semibold text-white">404</h1>
          <p className="mt-4 max-w-xl text-slate-400">The page you are looking for does not exist. Return to your secure banking dashboard or explore other sections.</p>
          <Link to="/dashboard" className="mt-8 inline-flex rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
            Go to dashboard
          </Link>
        </div>
      </div>
    </MainLayout>
  )
}

export default NotFoundPage
