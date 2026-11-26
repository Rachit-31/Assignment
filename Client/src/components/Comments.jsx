import { useState } from 'react'

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function Comments({ comments = [], onAddComment, currentUserName = 'You' }) {
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onAddComment?.(trimmed)
    setText('')
  }

  return (
    <section className="mt-6">
      <h3 className="text-sm font-semibold text-slate-900">
        Comments <span className="font-normal text-slate-400">({comments.length})</span>
      </h3>

      {/* Thread */}
      <ul className="mt-3 space-y-3">
        {comments.length === 0 && (
          <li className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-400">
            No comments yet. Be the first to reply.
          </li>
        )}
        {comments.map((c) => (
          <li key={c.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {c.author?.charAt(0)?.toUpperCase() ?? '?'}
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {c.author}
                    {c.role === 'admin' && (
                      <span className="ml-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">Admin</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">{formatDateTime(c.createdAt)}</p>
                </div>
              </div>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{c.text}</p>
          </li>
        ))}
      </ul>

      {/* Add comment */}
      <form onSubmit={handleSubmit} className="mt-4">
        <label htmlFor="new-comment" className="mb-1.5 block text-xs font-medium text-slate-600">
          Add a comment
        </label>
        <textarea
          id="new-comment"
          rows={3}
          placeholder="Write a reply…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-slate-400">Posting as {currentUserName}</span>
          <button
            type="submit"
            disabled={!text.trim()}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post comment
          </button>
        </div>
      </form>
    </section>
  )
}
