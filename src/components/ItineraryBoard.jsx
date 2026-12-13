import { useCallback, useState } from 'react'
import DayColumn from './DayColumn'
import { useTrip } from '../context/TripProvider'

export default function ItineraryBoard({ visibleActivities, currency, onAdd, onEdit, onMove, onDelete, onOpen, onRenameDay, onArchiveDay, onAddDay }) {
  const { state, dispatch } = useTrip()
  const [dragOver, setDragOver] = useState(null)

  const handleDropCard = useCallback((id, dayId) => {
    dispatch({ type: 'MOVE_ACTIVITY', id, dayId })
  }, [dispatch])
  const handleReorder = useCallback((id, dayId, toIndex) => {
    dispatch({ type: 'REORDER_ACTIVITY', id, dayId, toIndex })
  }, [dispatch])

  const activeDays = state.days.filter((day) => !day.archived)
  return (
    <main className="mt-3">
      <div className="flex gap-3 overflow-x-auto pb-4" role="region" aria-label="Itinerary day columns">
        {activeDays.map((day) => (
          <DayColumn
            key={day.id}
            day={day}
            state={state}
            currency={currency}
            visibleActivities={visibleActivities}
            onRename={onRenameDay}
            onArchive={onArchiveDay}
            onAdd={onAdd}
            onEdit={onEdit}
            onMove={onMove}
            onDelete={onDelete}
            onOpen={onOpen}
            onDropCard={handleDropCard}
            onReorder={handleReorder}
            dragOver={dragOver}
            setDragOver={setDragOver}
          />
        ))}
        <button type="button" onClick={onAddDay} className="panel muted min-h-72 w-[220px] flex-none border-2 border-dashed p-5 text-sm font-bold">+ Add day column</button>
      </div>
      {activeDays.length === 0 && (
        <section className="panel p-10 text-center">
          <h2 className="text-xl font-bold">No day columns</h2>
          <p className="muted my-2">Add a day to start planning.</p>
          <button type="button" onClick={onAddDay} className="btn btn-primary">Add day</button>
        </section>
      )}
    </main>
  )
}
