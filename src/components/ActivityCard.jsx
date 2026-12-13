import React from 'react'
import { formatCurrency, formatDuration } from '../utils/helpers'

function ActivityCard({ activity, currency, onEdit, onMove, onDelete, onOpen }) {
  return (
    <article
      draggable
      onDragStart={(event) => event.dataTransfer.setData('text/activity-id', activity.id)}
      className="card focus-ring mb-3 p-3 shadow-sm"
      aria-label={`${activity.title}, ${formatDuration(activity.duration)}, ${formatCurrency(activity.cost, currency)}. Press Enter to edit or move.`}
    >
      <button type="button" onClick={() => onOpen(activity)} className="w-full text-left">
        <h3 className="m-0 text-sm font-bold">{activity.title}</h3>
        <p className="muted mt-1 line-clamp-2 text-xs">{activity.notes || 'No notes added'}</p>
      </button>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {activity.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">{tag}</span>
          ))}
        </div>
        <div className="text-right text-xs">
          <div>{formatDuration(activity.duration)}</div>
          <div className="font-bold">{formatCurrency(activity.cost, currency)}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => onEdit(activity)} className="text-xs font-bold text-blue-700">Edit</button>
        <button type="button" onClick={() => onMove(activity)} className="text-xs font-bold text-indigo-700">Move</button>
        <button type="button" onClick={() => onDelete(activity)} className="ml-auto text-xs font-bold text-red-700">Delete</button>
      </div>
    </article>
  )
}

export default React.memo(ActivityCard)
