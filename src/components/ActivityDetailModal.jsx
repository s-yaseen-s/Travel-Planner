import { useEffect, useRef, useState } from 'react'
import { validateActivity } from '../utils/validators'
import { formatCurrency, formatDuration } from '../utils/helpers'

export default function ActivityDetailModal({ open, activity, dayId, days, currency, onSave, onCancel }) {
  const ref = useRef(null)
  const [values, setValues] = useState(() =>
    activity
      ? { ...activity, dayId: activity.dayId || '' }
      : { title: '', notes: '', duration: 60, cost: 0, tags: [], dayId: dayId || '' },
  )
  const [errors, setErrors] = useState({})
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    ref.current?.querySelector('input')?.focus()
    const handleKey = (event) => {
      if (event.key === 'Escape') onCancel()
      if (event.key !== 'Tab') return
      const nodes = ref.current?.querySelectorAll('button:not([disabled]), input, textarea, select')
      if (!nodes?.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKey)
    return () => { document.removeEventListener('keydown', handleKey); previous?.focus?.() }
  }, [open, onCancel])
  if (!open) return null
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }))
  const submit = (event) => {
    event.preventDefault()
    const nextErrors = validateActivity(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    onSave({ ...values, tags: typeof values.tags === 'string' ? values.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : values.tags })
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="activity-modal-title" className="panel max-h-[92vh] w-full max-w-lg overflow-auto p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="muted text-xs font-bold uppercase tracking-wider">{activity ? 'Activity details' : 'New activity'}</p>
            <h2 id="activity-modal-title" className="mt-1 text-xl font-bold">{activity ? activity.title : 'Plan an activity'}</h2>
          </div>
          <button type="button" onClick={onCancel} aria-label="Close activity editor" className="text-2xl leading-none">×</button>
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block text-sm font-bold">Title
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={values.title} onChange={(event) => update('title', event.target.value)} aria-invalid={Boolean(errors.title)} />
            {errors.title && <span className="mt-1 block text-xs text-red-700">{errors.title}</span>}
          </label>
          <label className="block text-sm font-bold">Notes
            <textarea className="mt-1 w-full rounded-lg border px-3 py-2" rows={3} value={values.notes} onChange={(event) => update('notes', event.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-bold">Duration (minutes)
              <input type="number" min="0" className="mt-1 w-full rounded-lg border px-3 py-2" value={values.duration} onChange={(event) => update('duration', event.target.value)} aria-invalid={Boolean(errors.duration)} />
              {errors.duration && <span className="mt-1 block text-xs text-red-700">{errors.duration}</span>}
            </label>
            <label className="text-sm font-bold">Cost ({currency})
              <input type="number" min="0" step="0.01" className="mt-1 w-full rounded-lg border px-3 py-2" value={values.cost} onChange={(event) => update('cost', event.target.value)} aria-invalid={Boolean(errors.cost)} />
              {errors.cost && <span className="mt-1 block text-xs text-red-700">{errors.cost}</span>}
            </label>
          </div>
          <label className="block text-sm font-bold">Tags, separated by commas
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={Array.isArray(values.tags) ? values.tags.join(', ') : values.tags} onChange={(event) => update('tags', event.target.value)} />
          </label>
          <label className="block text-sm font-bold">Day
            <select className="mt-1 w-full rounded-lg border px-3 py-2" value={values.dayId || ''} onChange={(event) => update('dayId', event.target.value)}>
              <option value="">Unscheduled</option>
              {days.filter((day) => !day.archived).map((day) => <option key={day.id} value={day.id}>{day.title}</option>)}
            </select>
          </label>
          {activity && <p className="muted text-xs">{formatDuration(activity.duration)} • {formatCurrency(activity.cost, currency)}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary">{activity ? 'Save changes' : 'Add activity'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
