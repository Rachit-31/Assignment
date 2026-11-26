import StatusBadge from './StatusBadge.jsx'
import PriorityBadge from './PriorityBadge.jsx'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

export default function TicketList({ tickets, selectedId, onSelect }) {
  if (tickets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-600">No tickets yet</p>
        <p className="mt-1 text-xs text-slate-400">Create your first support ticket above.</p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
      {tickets.map((t) => {
        const active = t.id === selectedId
        return (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onSelect?.(t.id)}
              aria-current={active ? 'true' : undefined}
              className={`flex w-full flex-col gap-2 px-4 py-3.5 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                active ? 'bg-indigo-50' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>{t.id}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">{t.category}</span>
                  <span>{formatDate(t.createdAt)}</span>
                  <span>{t.comments?.length ?? 0} comment{(t.comments?.length ?? 0) === 1 ? '' : 's'}</span>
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
  )
}
