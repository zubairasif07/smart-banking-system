import type { ReactNode } from 'react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

const MainLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#0f172a_0%,_transparent_30%),radial-gradient(circle_at_bottom_right,_#1e293b_0%,_transparent_30%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-screen-2xl gap-6">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <Navbar />
          {children}
        </main>
      </div>
    </div>
  )
}

export default MainLayout
