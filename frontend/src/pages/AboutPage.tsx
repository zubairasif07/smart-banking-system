import MainLayout from '../layouts/MainLayout'

const AboutPage = () => {
  return (
    <MainLayout>
      <div className="grid gap-6">
        <section className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">About bank</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Smart Banking Management System</h1>
          <p className="mt-4 text-slate-400">A modern, secure platform designed to deliver premium banking services, automated analytics, and enterprise-grade account controls for digital-first customers.</p>
        </section>
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            { title: 'Mission', content: 'Deliver intuitive banking with advanced analytics and secure account management.' },
            { title: 'Vision', content: 'Create a new standard for digital financial experiences globally.' },
            { title: 'Values', content: 'Trust, innovation, security, and customer-first service at scale.' },
          ].map(item => (
            <div key={item.title} className="rounded-3xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-glass">
              <h2 className="text-lg font-semibold text-white">{item.title}</h2>
              <p className="mt-3 text-slate-400">{item.content}</p>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}

export default AboutPage
