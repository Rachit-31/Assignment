const PRIORITY_STYLES = {
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
  medium: { label: 'Medium', className: 'bg-indigo-100 text-indigo-700 ring-indigo-200' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-700 ring-orange-200' },
  urgent: { label: 'Urgent', className: 'bg-red-100 text-red-700 ring-red-200' },
}

export default function PriorityBadge({ priority }) {
  const p = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${p.className}`}>
      {p.label}
    </span>
  )
}
