import { useState } from 'react'
import { CATEGORIES, PRIORITIES } from '../constants/ticketOptions.js'

const inputBase =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'

export default function CreateTicketForm({ onCreate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    priority: 'medium',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  }

  function validate() {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Title is required.'
    else if (form.title.trim().length < 3) errs.title = 'Title must be at least 3 characters.'
    if (!form.description.trim()) errs.description = 'Description is required.'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    onCreate?.({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
    })

    setForm({ title: '', description: '', category: CATEGORIES[0], priority: 'medium' })
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 2500)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Title */}
      <div>
        <label htmlFor="ticket-title" className="mb-1.5 block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="ticket-title"
          type="text"
          placeholder="Brief summary of the issue"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          aria-invalid={!!errors.title}
          className={`${inputBase} ${errors.title ? 'border-red-400' : 'border-slate-300'}`}
        />
        {errors.title && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="ticket-description" className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="ticket-description"
          rows={4}
          placeholder="Describe the issue in detail…"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          aria-invalid={!!errors.description}
          className={`${inputBase} resize-y ${errors.description ? 'border-red-400' : 'border-slate-300'}`}
        />
        {errors.description && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{errors.description}</p>}
      </div>

      {/* Category + Priority */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ticket-category" className="mb-1.5 block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="ticket-category"
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
            className={`${inputBase} border-slate-300`}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ticket-priority" className="mb-1.5 block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="ticket-priority"
            value={form.priority}
            onChange={(e) => update('priority', e.target.value)}
            className={`${inputBase} border-slate-300 capitalize`}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="capitalize">{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        {submitted ? (
          <span className="text-sm font-medium text-emerald-600">Ticket created!</span>
        ) : (
          <span className="text-xs text-slate-400">New tickets start as “Open”.</span>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          Create ticket
        </button>
      </div>
    </form>
  )
}
