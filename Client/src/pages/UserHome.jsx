import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { clearSession } from '../api/authApi.js'
import StatCard from '../components/StatCard.jsx'
import CreateTicketForm from '../components/CreateTicketForm.jsx'
import TicketList from '../components/TicketList.jsx'
import TicketDetail from '../components/TicketDetail.jsx'

const CURRENT_USER = { name: 'Jane Doe', role: 'user' }

// Sample data — replace with data from your API.
const INITIAL_TICKETS = [
  {
    id: 'T-1003',
    title: 'Cannot reset my password',
    description: 'The reset link in the email takes me to a blank page. Tried twice on Chrome.',
    category: 'Account',
    priority: 'high',
    status: 'in_progress',
    createdBy: CURRENT_USER.name,
    createdAt: '2026-11-24T10:15:00Z',
    comments: [
      { id: 'c1', author: 'Support Admin', role: 'admin', text: 'Thanks for reporting — we’re investigating the reset link.', createdAt: '2026-11-24T12:00:00Z' },
    ],
  },
  {
    id: 'T-1002',
    title: 'Invoice shows wrong amount',
    description: 'My November invoice lists $120 but I was charged $99. See attached screenshot.',
    category: 'Billing',
    priority: 'medium',
    status: 'open',
    createdBy: CURRENT_USER.name,
    createdAt: '2026-11-22T09:30:00Z',
    comments: [],
  },
  {
    id: 'T-1001',
    title: 'App crashes on file upload',
    description: 'Uploading files larger than 5MB crashes the app on mobile Safari.',
    category: 'Bug',
    priority: 'urgent',
    status: 'resolved',
    createdBy: CURRENT_USER.name,
    createdAt: '2026-11-18T14:45:00Z',
    comments: [
      { id: 'c2', author: CURRENT_USER.name, role: 'user', text: 'Still happening on iOS 18.', createdAt: '2026-11-19T08:00:00Z' },
      { id: 'c3', author: 'Support Admin', role: 'admin', text: 'Fixed in v2.4.1 — please update and retry.', createdAt: '2026-11-20T16:20:00Z' },
    ],
  },
]

function nextTicketId(tickets) {
  const max = tickets.reduce((m, t) => {
    const n = parseInt(String(t.id).replace(/\D/g, ''), 10)
    return Number.isNaN(n) ? m : Math.max(m, n)
  }, 1000)
  return `T-${max + 1}`
}

export default function UserHome() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS)
  const [selectedId, setSelectedId] = useState(INITIAL_TICKETS[0]?.id ?? null)

  const sortedTickets = useMemo(
    () => [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [tickets],
  )

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null

  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'open').length
    const inProgress = tickets.filter((t) => t.status === 'in_progress').length
    const resolved = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length
    return { total: tickets.length, open, inProgress, resolved }
  }, [tickets])

  // ---- Actions -------------------------------------------------------
  function handleCreate(data) {
    const ticket = {
      id: nextTicketId(tickets),
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: 'open',
      createdBy: CURRENT_USER.name,
      createdAt: new Date().toISOString(),
      comments: [],
    }
    setTickets((prev) => [ticket, ...prev])
    setSelectedId(ticket.id)
  }

  function handleUpdate(id, patch) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  function handleDelete(id) {
    setTickets((prev) => {
      const next = prev.filter((t) => t.id !== id)
      setSelectedId((cur) => (cur === id ? next[0]?.id ?? null : cur))
      return next
    })
  }

  function handleAddComment(id, text) {
    const comment = {
      id: `c-${Date.now()}`,
      author: CURRENT_USER.name,
      role: CURRENT_USER.role,
      text,
      createdAt: new Date().toISOString(),
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, comments: [...(t.comments ?? []), comment] } : t)),
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100">
      {/* Top nav */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <span className="text-base font-bold text-slate-900">Support Desk</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">Hi, {CURRENT_USER.name}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {CURRENT_USER.name.charAt(0)}
            </span>
            <Link
              to="/login"
              onClick={clearSession}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My support tickets</h1>
          <p className="mt-1 text-sm text-slate-500">Create tickets, track their status, and chat with support.</p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="My tickets" value={stats.total} />
          <StatCard label="Open" value={stats.open} accent="text-sky-600" />
          <StatCard label="In progress" value={stats.inProgress} accent="text-amber-600" />
          <StatCard label="Resolved" value={stats.resolved} accent="text-emerald-600" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-6">
            {/* Create support ticket */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Create support ticket</h2>
              <CreateTicketForm onCreate={handleCreate} />
            </section>

            {/* View submitted tickets */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">My submitted tickets</h2>
                <span className="text-xs text-slate-400">{stats.total} total</span>
              </div>
              <TicketList tickets={sortedTickets} selectedId={selectedId} onSelect={setSelectedId} />
            </section>
          </div>

          {/* Right column: ticket detail + comments */}
          <div>
            {selectedTicket ? (
              <TicketDetail
                ticket={selectedTicket}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onAddComment={handleAddComment}
                currentUserName={CURRENT_USER.name}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
                <p className="text-sm font-medium text-slate-600">Select a ticket</p>
                <p className="mt-1 text-xs text-slate-400">
                  Choose a ticket to see its status, edit it, or add comments.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
