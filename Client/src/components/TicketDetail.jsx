import { useState } from 'react'
import StatusBadge from './StatusBadge.jsx'
import PriorityBadge from './PriorityBadge.jsx'
import Comments from './Comments.jsx'
import { CATEGORIES, PRIORITIES } from '../constants/ticketOptions.js'

// Users can only edit/delete their own tickets while it's still actionable.
function canModifyTicket(ticket) {
  return !['resolved', 'closed'].includes(ticket.status)
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

const inputBase =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'

export default function TicketDetail({ ticket, onUpdate, onDelete, onAddComment, currentUserName }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  if (!ticket) return null

  const editable = canModifyTicket(ticket)

  function startEdit() {
    setDraft({
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
      priority: ticket.priority,
    })
    setEditing(true)
    setConfirmingDelete(false)
  }

  function saveEdit() {
    if (!draft.title.trim() || !draft.description.trim()) return
    onUpdate?.(ticket.id, {
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      priority: draft.priority,
    })
    setEditing(false)
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{ticket.id} · opened {formatDate(ticket.createdAt)}</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{ticket.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      {/* Meta */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-600">{ticket.category}</span>
        <span>Opened by {ticket.createdBy}</span>
      </div>

      {/* Status tracker */}
      <StatusTracker status={ticket.status} />

      {/* Body / edit form */}
      {!editing ? (
        <>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{ticket.description}</p>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            {editable ? (
              <>
                <button
                  type="button"
                  onClick={startEdit}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit
                </button>

                {!confirmingDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                      <path d="M3 6h18" />
                      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>
                    Delete
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-2 py-1 text-sm">
                    <span className="text-red-700">Delete this ticket?</span>
                    <button
                      type="button"
                      onClick={() => onDelete?.(ticket.id)}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-red-500"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-slate-400">
                This ticket is {ticket.status.replace('_', ' ')} — editing and deletion are no longer available.
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
            <label htmlFor="edit-title" className="mb-1.5 block text-sm font-medium text-slate-700">Title</label>
            <input
              id="edit-title"
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              className={inputBase}
            />
          </div>
          <div>
            <label htmlFor="edit-description" className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              id="edit-description"
              rows={4}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className={`${inputBase} resize-y`}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-category" className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
              <select
                id="edit-category"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className={inputBase}
              >
                {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-priority" className="mb-1.5 block text-sm font-medium text-slate-700">Priority</label>
              <select
                id="edit-priority"
                value={draft.priority}
                onChange={(e) => setDraft((d) => ({ ...d, priority: e.target.value }))}
                className={`${inputBase} capitalize`}
              >
                {PRIORITIES.map((p) => (<option key={p} value={p} className="capitalize">{p}</option>))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveEdit}
              className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Save changes
            </button>
          </div>
        </div>
      )}

      {/* Comments */}
      <Comments
        comments={ticket.comments ?? []}
        onAddComment={(text) => onAddComment?.(ticket.id, text)}
        currentUserName={currentUserName}
      />
    </article>
  )
}

const STEPS = [
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'closed', label: 'Closed' },
]

function StatusTracker({ status }) {
  const activeIndex = Math.max(0, STEPS.findIndex((s) => s.key === status))
  return (
    <div className="mt-4">
      <ol className="flex items-center">
        {STEPS.map((step, i) => {
          const done = i < activeIndex
          const active = i === activeIndex
          return (
            <li key={step.key} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    done ? 'bg-emerald-500 text-white'
                      : active ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span className={`hidden text-xs font-medium sm:inline ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <span className={`mx-2 h-0.5 flex-1 ${done ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
