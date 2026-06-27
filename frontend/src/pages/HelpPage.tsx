import { useState } from 'react'
import { FiCheck, FiMessageCircle, FiHelpCircle, FiAlertTriangle, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'

const FAQS = [
  { q: 'How do I make a transfer?', a: 'Go to the Dashboard, select "Transfer money", enter the recipient and amount, then confirm. Funds are usually available immediately.' },
  { q: 'How do I apply for a loan?', a: 'Navigate to the Loan page, click "Apply now", fill in the loan type, amount, term and purpose, then submit. You\'ll be notified once reviewed.' },
  { q: 'How do I block my credit card?', a: 'Go to the Credit Cards page, find your card and click "Block card". You can unblock it anytime from the same page.' },
  { q: 'How do I enable two-factor authentication?', a: 'Visit the Security page and toggle the "Two-factor authentication" switch. You will be required to verify a code on each login.' },
  { q: 'How do I download my statement?', a: 'On the Dashboard or Transaction History page, click "Download statement" or "Export CSV" to download your full records.' },
  { q: 'How do I reset my password?', a: 'Go to the Security page and use the "Change password" form. Enter your current password followed by your new one.' },
]

const TOPICS = [
  { emoji: '⚡', title: 'Report a dispute', desc: 'Unauthorized charges or suspicious activity on your account.' },
  { emoji: '🔧', title: 'Account management', desc: 'Update personal info, limits, and account preferences.' },
  { emoji: '🔐', title: 'Security questions', desc: 'Two-factor auth, password resets, and fraud protection.' },
  { emoji: '💰', title: 'Loan & credit support', desc: 'Help with applications, approvals, and repayment plans.' },
]

const HelpPage = () => {
  const { user } = useAuth()
  const { submitTicket } = useBanking()

  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [chatMsg, setChatMsg] = useState('')
  const [chatSent, setChatSent] = useState(false)
  const [ticketSuccess, setTicketSuccess] = useState(false)
  const [ticketError, setTicketError] = useState('')

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault()
    setTicketError('')
    if (!subject.trim()) return setTicketError('Please enter a subject.')
    if (!message.trim() || message.trim().length < 10) return setTicketError('Message must be at least 10 characters.')
    submitTicket({
      userId: user?.id ?? 'guest',
      userName: user?.fullName ?? 'Guest',
      subject: subject.trim(),
      message: message.trim(),
    })
    setTicketSuccess(true)
    setSubject('')
    setMessage('')
    setTimeout(() => setTicketSuccess(false), 5000)
  }

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMsg.trim()) return
    setChatSent(true)
    setChatMsg('')
    setTimeout(() => setChatSent(false), 4000)
  }

  return (
    <MainLayout>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* Main section */}
        <section className="space-y-6">
          {/* Header */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-8 shadow-glass">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Support center</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">How can we help?</h1>
            <p className="mt-3 text-slate-400">Find instant answers, submit a ticket, or chat with a support agent.</p>

            {/* Topic cards */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {TOPICS.map(t => (
                <div key={t.title} className="rounded-2xl border border-slate-800/60 bg-slate-950/80 p-4 transition hover:border-sky-500/30 hover:bg-slate-900">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{t.emoji}</span>
                    <div>
                      <h3 className="font-semibold text-white">{t.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">{t.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-4 flex items-center gap-3">
              <FiHelpCircle className="h-5 w-5 text-sky-300" />
              <h2 className="text-lg font-semibold text-white">Frequently asked questions</h2>
            </div>
            <div className="space-y-2">
              {FAQS.map((faq, i) => (
                <div key={i} className="rounded-2xl border border-slate-800/60 bg-slate-950/80 overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left text-sm font-medium text-white transition hover:bg-slate-900"
                  >
                    <span>{faq.q}</span>
                    {openFaq === i ? <FiChevronUp className="h-4 w-4 shrink-0 text-sky-300" /> : <FiChevronDown className="h-4 w-4 shrink-0 text-slate-500" />}
                  </button>
                  {openFaq === i && (
                    <div className="border-t border-slate-800/60 px-4 py-4 text-sm text-slate-400">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submit ticket form */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <div className="mb-5 flex items-center gap-3">
              <FiMessageCircle className="h-5 w-5 text-violet-300" />
              <h2 className="text-lg font-semibold text-white">Submit a support ticket</h2>
            </div>
            {ticketSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
                <FiCheck className="h-4 w-4 shrink-0" />
                Ticket submitted! Our team will respond within 24 hours.
              </div>
            )}
            {ticketError && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                <FiAlertTriangle className="h-4 w-4 shrink-0" />
                {ticketError}
              </div>
            )}
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <label className="block text-sm text-slate-300">
                Subject
                <input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="Briefly describe your issue"
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Message
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={4}
                  placeholder="Describe your issue in detail…"
                  className="mt-2 w-full rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none focus:border-sky-500/50 resize-none"
                />
              </label>
              <button type="submit" className="w-full rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                Submit ticket
              </button>
            </form>
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="space-y-6">
          {/* Chat widget */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Live chat</h2>
            <p className="mt-2 text-sm text-slate-400">Chat with our support team in real time. Average response time: 2 minutes.</p>
            <div className="mt-4 rounded-2xl border border-slate-800/60 bg-slate-950/80 p-4 min-h-[120px]">
              {chatSent ? (
                <div className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-slate-950">SB</div>
                  <div className="rounded-2xl rounded-tl-sm bg-slate-800 px-3 py-2 text-sm text-slate-200">
                    Thanks for your message! A support agent will respond shortly.
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-600">No active conversation. Start by typing a message below.</p>
              )}
            </div>
            <form onSubmit={handleChat} className="mt-3 flex gap-2">
              <input
                value={chatMsg}
                onChange={e => setChatMsg(e.target.value)}
                placeholder="Type a message…"
                className="flex-1 rounded-2xl border border-slate-800/70 bg-slate-950/90 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-sky-500/50"
              />
              <button type="submit" className="rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                Send
              </button>
            </form>
          </div>

          {/* Resources */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Resources</h2>
            <ul className="mt-4 space-y-2">
              {[
                '📘 Account security best practices',
                '💸 Guide to instant transfers',
                '📋 Understanding loan terms',
                '🔐 Setting up two-factor auth',
                '📊 How to read your statement',
              ].map(r => (
                <li key={r} className="rounded-2xl bg-slate-950/80 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-900 hover:text-white cursor-pointer">
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact info */}
          <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-6 shadow-glass">
            <h2 className="text-lg font-semibold text-white">Contact us</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-400">
              <p>📞 +1 (800) 724-2265</p>
              <p>📧 support@smartbank.com</p>
              <p>🕒 Mon–Fri, 9 AM – 6 PM</p>
            </div>
          </div>
        </aside>
      </div>
    </MainLayout>
  )
}

export default HelpPage
