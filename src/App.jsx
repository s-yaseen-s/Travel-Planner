import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import { useTrip } from './context/TripProvider'
import { filterActivities } from './utils/helpers'

const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))
const ConflictModal = lazy(() => import('./components/ConflictModal'))

export default function App() {
  const { state, dispatch, toast, setToast, showToast, conflict, setConflict } = useTrip()
  const [theme, setTheme] = useState(() => localStorage.getItem('smart-trip-theme') || 'light')
  const [currency, setCurrency] = useState(() => localStorage.getItem('smart-trip-currency') || 'L.E.')
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') || '')
  const [selectedTags, setSelectedTags] = useState(() => new URLSearchParams(window.location.search).getAll('tag'))
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('smart-trip-theme', theme)
  }, [theme])
  useEffect(() => { localStorage.setItem('smart-trip-currency', currency) }, [currency])
  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    selectedTags.forEach((tag) => params.append('tag', tag))
    const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`
    window.history.replaceState({}, '', next)
  }, [search, selectedTags])
  useEffect(() => {
    const handler = (event) => {
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable) return
      const modifier = event.ctrlKey || event.metaKey
      if (modifier && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        dispatch({ type: 'UNDO' })
      } else if (modifier && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        dispatch({ type: 'REDO' })
      } else if (modifier && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setModal({ type: 'add', dayId: state.days.find((day) => !day.archived)?.id || '' })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [dispatch, state.days])

  const visibleActivities = useMemo(
    () => filterActivities(state.activities, search, selectedTags),
    [state.activities, search, selectedTags],
  )
  const tags = useMemo(
    () => [...new Set(state.activities.flatMap((activity) => activity.tags))].sort(),
    [state.activities],
  )
  const openAdd = useCallback((dayId = '') => setModal({ type: 'add', dayId }), [])
  const openEdit = useCallback((activity) => setModal({ type: 'edit', activity }), [])
  const openDetail = useCallback((activity) => setModal({ type: 'view', activity }), [])
  const deleteActivity = useCallback((activity) => setConfirm({ type: 'activity', activity }), [])
  const moveActivity = useCallback((activity) => setModal({ type: 'move', activity }), [])

  const saveActivity = (values) => {
    if (modal?.type === 'move') {
      dispatch({ type: 'MOVE_ACTIVITY', id: modal.activity.id, dayId: values.dayId || null })
      showToast('Activity moved')
    } else if (modal?.type === 'edit') {
      dispatch({ type: 'UPDATE_ACTIVITY', id: modal.activity.id, values: { ...values, dayId: values.dayId || null } })
      showToast('Activity updated')
    } else {
      dispatch({ type: 'ADD_ACTIVITY', dayId: values.dayId || null, values })
      showToast('Activity added')
    }
    setModal(null)
  }

  const addDay = () => {
    const title = window.prompt('Day column title', `Day ${state.days.length + 1}`)
    if (title?.trim()) dispatch({ type: 'ADD_DAY', title: title.trim() })
  }
  const archiveDay = (day) => setConfirm({ type: 'day', day })
  const renameDay = useCallback((id, title) => dispatch({ type: 'RENAME_DAY', id, title }), [dispatch])

  const seedData = () => {
    const categories = ['Transit', 'Food', 'Sightseeing', 'Hotel']
    const destination = state.days.find((day) => !day.archived)
    const activities = Array.from({ length: 520 }, (_, index) => ({
      id: crypto.randomUUID(),
      dayId: destination?.id || null,
      title: `Itinerary activity ${index + 1}`,
      notes: `Seeded activity ${index + 1} for trip planning`,
      duration: 30 + (index % 6) * 15,
      cost: 75 + (index % 20) * 25,
      tags: [categories[index % categories.length]],
      version: 1,
      lastModifiedAt: new Date().toISOString(),
    }))
    dispatch({ type: 'SEED_ACTIVITIES', activities })
    showToast('Seeded 520 activities')
  }

  if (!state.hydrationComplete) {
    return (
      <div className="grid min-h-screen place-items-center p-6" role="status" aria-label="Loading saved trip">
        <div className="panel w-full max-w-lg p-8">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-xl bg-slate-100" />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen p-3 md:p-5">
        <div className="mx-auto max-w-[1600px] space-y-3">
          <Header currency={currency} setCurrency={setCurrency} theme={theme} setTheme={setTheme} />
          <Toolbar
            search={search}
            setSearch={setSearch}
            tags={tags}
            selectedTags={selectedTags}
            setSelectedTags={setSelectedTags}
            count={visibleActivities.length}
            onUndo={() => dispatch({ type: 'UNDO' })}
            onRedo={() => dispatch({ type: 'REDO' })}
            onAdd={() => openAdd()}
            onSeed={seedData}
          />
          <ItineraryBoard
            visibleActivities={visibleActivities}
            currency={currency}
            onAdd={openAdd}
            onEdit={openEdit}
            onMove={moveActivity}
            onDelete={deleteActivity}
            onOpen={openDetail}
            onRenameDay={renameDay}
            onArchiveDay={archiveDay}
            onAddDay={addDay}
          />
        </div>
        <Suspense fallback={<div role="status" className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30">Loading dialog…</div>}>
          {modal && (
            <ActivityDetailModal
              open
              activity={modal.type === 'edit' || modal.type === 'view' ? modal.activity : null}
              dayId={modal.dayId}
              days={state.days}
              currency={currency}
              onSave={modal.type === 'view' ? () => setModal(null) : saveActivity}
              onCancel={() => setModal(null)}
            />
          )}
          <ConflictModal
            conflict={conflict}
            onCancel={() => setConflict(null)}
            onKeepLocal={() => { setConflict(null); showToast('Kept local version') }}
            onUseServer={() => {
              if (conflict?.server) dispatch({ type: 'UPDATE_ACTIVITY', id: conflict.local?.id, values: conflict.server })
              setConflict(null)
              showToast('Applied server version')
            }}
          />
        </Suspense>
        <ConfirmDialog
          open={Boolean(confirm)}
          title={confirm?.type === 'day' ? 'Archive day?' : 'Delete activity?'}
          message={confirm?.type === 'day' ? `Archive "${confirm.day.title}"?` : `Delete "${confirm?.activity?.title}"?`}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (confirm.type === 'day') dispatch({ type: 'ARCHIVE_DAY', id: confirm.day.id })
            else dispatch({ type: 'DELETE_ACTIVITY', id: confirm.activity.id })
            setConfirm(null)
            showToast(confirm.type === 'day' ? 'Day archived' : 'Activity deleted')
          }}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </ErrorBoundary>
  )
}
