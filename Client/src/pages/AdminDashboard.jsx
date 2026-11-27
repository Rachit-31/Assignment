import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { clearSession } from '../api/authApi.js'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import AdminTicketDetail from '../components/AdminTicketDetail.jsx'
import { PRIORITIES, STATUSES } from '../constants/ticketOptions.js'

const ADMIN = { name: 'Support Admin', role: 'admin' }

// Sample data across MULTIPLE users — replace with data from your API.
const INITIAL_TICKETS = [
  {
    id: 'T-1004',
    title: 'Double charged on my subscription',
    description: 'I was billed twice for November. Please refund the duplicate charge.',
    category: 'Billing',
    priority: 'high',
    status: 'open',
    createdBy: 'John Smith',
    createdAt: '2026-11-25T08:20:00Z',
    comments: [],
  },
  {
    id: 'T-1003',
    title: 'Cannot reset my password',
    description: 'The reset link in the email takes me to a blank page. Tried twice on Chrome.',
    category: 'Account',
    priority: 'high',
    status: 'in_progress',
    createdBy: 'Jane Doe',
    createdAt: '2026-11-24T10:15:00Z',
    comments: [
      { id: 'c1', author: 'Jane Doe', role: 'user', text: 'Any update on this?', createdAt: '2026-11-24T11:00:00Z' },
      { id: 'c2', author: ADMIN.name, role: 'admin', text: 'We’re investigating the reset link.', createdAt: '2026-11-24T12:00:00Z' },
    ],
  },
  {
    id: 'T-1002',
    title: 'Invoice shows wrong amount',
    description: 'My November invoice lists $120 but I was charged $99.',
    category: 'Billing',
    priority: 'medium',
    status: 'open',
    createdBy: 'Jane Doe',
    createdAt: '2026-11-22T09:30:00Z',
    comments: [],
  },
  {
    id: 'T-1005',
    title: 'Feature request: dark mode',
    description: 'It would be great to have a dark theme in the dashboard.',
    category: 'Feature Request',
    priority: 'low',
    status: 'open',
    createdBy: 'Ali Khan',
    createdAt: '2026-11-23T15:05:00Z',
    comments: [],
  },
  {
    id: 'T-1001',
    title: 'App crashes on file upload',
    description: 'Uploading files larger than 5MB crashes the app on mobile Safari.',
    category: 'Bug',
    priority: 'urgent',
    status: 'resolved',
    createdBy: 'Jane Doe',
    createdAt: '2026-11-18T14:45:00Z',
    comments: [
      { id: 'c3', author: ADMIN.name, role: 'admin', text: 'Fixed in v2.4.1 — please update and retry.', createdAt: '2026-11-20T16:20:00Z' },
    ],
  },
  {
    id: 'T-1000',
    title: 'Login page not loading',
    description: 'The login page shows a white screen on Firefox.',
    category: 'Technical',
    priority: 'medium',
    status: 'closed',
    createdBy: 'John Smith',
    createdAt: '2026-11-15T09:00:00Z',
    comments: [
      { id: 'c4', author: ADMIN.name, role: 'admin', text: 'Resolved — browser cache issue.', createdAt: '2026-11-16T10:00:00Z' },
    ],
  },
]

const STATUS_LABELS = { open: 'Open', in_progress: 'In Progress', resolved: 'Resolved', closed: 'Closed' }

export default function AdminDashboard() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS)
  const [selectedId, setSelectedId] = useState(INITIAL_TICKETS[0]?.id ?? null)

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [query, setQuery] = useState('')

  // ---- Stats across ALL tickets ----
  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    inProgress: tickets.filter((t) => t.status === 'in_progress').length,
    resolved: tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length,
  }), [tickets])

  // ---- Filtered + sorted list ----
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...tickets]
      .filter((t) => statusFilter === 'all' || t.status === statusFilter)
      .filter((t) => priorityFilter === 'all' || t.priority === priorityFilter)
      .filter((t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.createdBy.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [tickets, statusFilter, priorityFilter, query])

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null

  // ---- Admin actions ----
  function updateTicket(id, patch) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  function handleUpdateStatus(id, status) {
    updateTicket(id, { status })
  }

  function handleUpdatePriority(id, priority) {
    updateTicket(id, { priority })
  }

  function handleAddComment(id, text) {
    const comment = {
      id: `c-${Date.now()}`,
      author: ADMIN.name,
      role: 'admin',
      text,
      createdAt: new Date().toISOString(),
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, comments: [...(t.comments ?? []), comment] } : t)),
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Top nav */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span className="text-base font-bold text-slate-900">Support Desk</span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold uppercase text-white">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">{ADMIN.name}</span>
            <Link
              to="/admin/login"
              onClick={clearSession}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            View all submitted tickets, filter them, update status &amp; priority, and respond to users.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="All tickets" value={stats.total} />
          <StatCard label="Open" value={stats.open} accent="text-sky-600" />
          <StatCard label="In progress" value={stats.inProgress} accent="text-amber-600" />
          <StatCard label="Resolved / closed" value={stats.resolved} accent="text-emerald-600" />
        </div>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="filter-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">All statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-priority" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Priority
              </label>
              <select
                id="filter-priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 capitalize"
              >
                <option value="all">All priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p} className="capitalize">{p}</option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="filter-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Search
              </label>
              <input
                id="filter-search"
                type="search"
                placeholder="Title, user, id, or category…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {filtered.length} of {tickets.length}</span>
            {(statusFilter !== 'all' || priorityFilter !== 'all' || query) && (
              <button
                type="button"
                onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); setQuery('') }}
                className="font-medium text-indigo-600 transition hover:text-indigo-500"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* All tickets (submitted by different users) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 px-2 text-base font-semibold text-slate-900">All submitted tickets</h2>

            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-600">No tickets match your filters</p>
                <p className="mt-1 text-xs text-slate-400">Try clearing filters.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                {filtered.map((t) => {
                  const active = t.id === selectedId
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        aria-current={active ? 'true' : undefined}
                        className={`flex w-full flex-col gap-2 px-4 py-3.5 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                          active ? 'bg-indigo-50' : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span>{t.id}</span>
                            <span>by <span className="font-medium text-slate-600">{t.createdBy}</span></span>
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">{t.category}</span>
                            <span>{(t.comments?.length ?? 0)} comment{(t.comments?.length ?? 0) === 1 ? '' : 's'}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <PriorityBadge priority={t.priority} />
                          <StatusBadge status={t.status} />
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Ticket details + comments + admin controls */}
          <div>
            {selectedTicket ? (
              <AdminTicketDetail
                ticket={selectedTicket}
                onUpdateStatus={handleUpdateStatus}
                onUpdatePriority={handleUpdatePriority}
                onAddComment={handleAddComment}
                currentUserName={ADMIN.name}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
                <p className="text-sm font-medium text-slate-600">Select a ticket</p>
                <p className="mt-1 text-xs text-slate-400">Choose a ticket to view details, comments, and update it.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
