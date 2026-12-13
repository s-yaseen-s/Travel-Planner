import { useMemo, useState } from 'react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { calculateRollups, formatCurrency, formatDuration } from '../utils/helpers'

export default function DayColumn({ day, state, currency, visibleActivities, onRename, onArchive, onAdd, onEdit, onMove, onDelete, onOpen, onDropCard, onReorder, dragOver, setDragOver }) {
  const [editing, setEditing] = useState(false)
  const [windowStart, setWindowStart] = useState(0)
  const rollups = useMemo(() => calculateRollups(state, day.id), [state, day.id])
  const cards = visibleActivities.filter((activity) =>
    activity.dayId === day.id || (day.title.startsWith('Unscheduled') && !activity.dayId),
  )
  const handleDrop = (event) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/activity-id')
    if (id) onDropCard(id, day.id)
    setDragOver(null)
  }
  return (
    <section
      className={`panel min-h-72 w-[300px] flex-none p-3 transition ${dragOver === day.id ? 'ring-4 ring-blue-300' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setDragOver(day.id) }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(null) }}
      onDrop={handleDrop}
      aria-label={day.title}
    >
      <header className="mb-3">
        {editing ? (
          <InlineEditor value={day.title} label="Day title" onSave={(title) => { onRename(day.id, title); setEditing(false) }} onCancel={() => setEditing(false)} />
        ) : (
          <h2 className="m-0 text-base font-bold">
            <button type="button" onClick={() => setEditing(true)} className="w-full text-left" aria-label={`Rename ${day.title}`}>{day.title}</button>
          </h2>
        )}
        <div className="muted mt-1 flex justify-between text-xs">
          <span>{formatDuration(rollups.duration)}</span>
          <span>{formatCurrency(rollups.cost, currency)}</span>
        </div>
        {rollups.duration > 720 && (
          <div role="status" aria-live="polite" className="mt-2 rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-900">⚠ Overpacked Day</div>
        )}
        <div className="mt-2 flex gap-3">
          <button type="button" onClick={() => onAdd(day.id)} className="text-xs font-bold text-blue-700">+ Add activity</button>
          <button type="button" onClick={() => onArchive(day)} className="text-xs font-bold text-slate-600">Archive</button>
        </div>
      </header>
      <div>
        {cards.length === 0 ? (
          <button type="button" onClick={() => onAdd(day.id)} className="muted w-full rounded-xl border-2 border-dashed p-5 text-sm">Drop or add an activity</button>
        ) : cards.slice(windowStart, windowStart + 30).map((activity, index) => (
          <div
            key={activity.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              event.stopPropagation()
              const id = event.dataTransfer.getData('text/activity-id')
              if (id) onReorder(id, day.id, index)
              setDragOver(null)
            }}
          >
            <ActivityCard activity={activity} currency={currency} onEdit={onEdit} onMove={onMove} onDelete={onDelete} onOpen={onOpen} />
          </div>
        ))}
        {cards.length > 30 && (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-100 px-2 py-2 text-xs dark:bg-slate-800">
            <button type="button" disabled={windowStart === 0} onClick={() => setWindowStart((start) => Math.max(0, start - 30))} className="font-bold disabled:opacity-40">Previous</button>
            <span aria-live="polite">{windowStart + 1}-{Math.min(windowStart + 30, cards.length)} of {cards.length}</span>
            <button type="button" disabled={windowStart + 30 >= cards.length} onClick={() => setWindowStart((start) => Math.min(cards.length - 30, start + 30))} className="font-bold disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </section>
  )
}
