import StatusBadge from './StatusBadge.jsx'
import PriorityBadge from './PriorityBadge.jsx'
import Comments from './Comments.jsx'
import { PRIORITIES, STATUSES } from '../constants/ticketOptions.js'

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

const selectBase =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 capitalize'

/**
 * Admin view of a ticket. Admins can update status + priority and respond
 * to any ticket regardless of who submitted it.
 */
export default function AdminTicketDetail({ ticket, onUpdateStatus, onUpdatePriority, onAddComment, currentUserName }) {
  if (!ticket) return null

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{ticket.id} · opened {formatDate(ticket.createdAt)}</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{ticket.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-600">{ticket.category}</span>
            <span>Submitted by <span className="font-medium text-slate-700">{ticket.createdBy}</span></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      {/* Admin controls: update status + priority */}
      <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="admin-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ticket status
          </label>
          <select
            id="admin-status"
            value={ticket.status}
            onChange={(e) => onUpdateStatus?.(ticket.id, e.target.value)}
            className={`${selectBase} w-full`}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="admin-priority" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Priority
          </label>
          <select
            id="admin-priority"
            value={ticket.priority}
            onChange={(e) => onUpdatePriority?.(ticket.id, e.target.value)}
            className={`${selectBase} w-full`}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="capitalize">{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{ticket.description}</p>

      {/* Comments + admin response */}
      <Comments
        comments={ticket.comments ?? []}
        onAddComment={(text) => onAddComment?.(ticket.id, text)}
        currentUserName={`${currentUserName} (Admin)`}
      />
    </article>
  )
}
