const STATUS_STYLES = {
  open: { label: 'Open', className: 'bg-sky-100 text-sky-700 ring-sky-200' },
  in_progress: { label: 'In Progress', className: 'bg-amber-100 text-amber-700 ring-amber-200' },
  resolved: { label: 'Resolved', className: 'bg-emerald-100 text-emerald-700 ring-emerald-200' },
  closed: { label: 'Closed', className: 'bg-slate-200 text-slate-600 ring-slate-300' },
}

export default function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.open
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {s.label}
    </span>
  )
}
