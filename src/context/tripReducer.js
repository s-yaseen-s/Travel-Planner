import { v4 as uuid } from 'uuid'

export const createInitialState = () => ({
  trip: { title: 'My Smart Trip', budget: 12000, currency: 'L.E.' },
  days: [
    { id: uuid(), title: 'Day 1: Arrival', archived: false, version: 1, lastModifiedAt: new Date().toISOString() },
    { id: uuid(), title: 'Day 2: Explore', archived: false, version: 1, lastModifiedAt: new Date().toISOString() },
    { id: uuid(), title: 'Unscheduled Ideas', archived: false, version: 1, lastModifiedAt: new Date().toISOString() },
  ],
  activities: [
    { id: uuid(), dayId: null, title: 'Museum research', notes: 'Add ticket options and opening hours', duration: 45, cost: 250, tags: ['Sightseeing'], version: 1, lastModifiedAt: new Date().toISOString() },
  ],
  past: [],
  future: [],
  pending: [],
  hydrationComplete: false,
})

function snapshot(state) {
  return { trip: state.trip, days: state.days, activities: state.activities }
}

function commit(state, next, mutation) {
  const now = new Date().toISOString()
  const pending = mutation ? [...state.pending, { ...mutation, before: snapshot(state), queuedAt: now }] : state.pending
  return { ...state, ...next, past: [...state.past.slice(-49), snapshot(state)], future: [], pending }
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'SEED_ACTIVITIES':
      return commit(state, { activities: [...state.activities, ...action.activities] }, { kind: 'seed', op: 'seed' })
    case 'HYDRATE':
      return { ...action.state, past: [], future: [], pending: action.state.pending ?? [], hydrationComplete: true }
    case 'SET_HYDRATED':
      return { ...state, hydrationComplete: true }
    case 'UNDO': {
      if (!state.past.length) return state
      const previous = state.past[state.past.length - 1]
      return { ...state, ...previous, past: state.past.slice(0, -1), future: [snapshot(state), ...state.future] }
    }
    case 'REDO': {
      if (!state.future.length) return state
      const next = state.future[0]
      return { ...state, ...next, past: [...state.past, snapshot(state)], future: state.future.slice(1) }
    }
    case 'ADD_DAY': {
      const day = { id: uuid(), title: action.title, archived: false, version: 1, lastModifiedAt: new Date().toISOString() }
      return commit(state, { days: [...state.days, day] }, { kind: 'day', op: 'upsert', id: day.id, entity: day })
    }
    case 'RENAME_DAY':
      return commit(state, { days: state.days.map((day) => day.id === action.id ? { ...day, title: action.title, version: day.version + 1, lastModifiedAt: new Date().toISOString() } : day) }, { kind: 'day', op: 'upsert', id: action.id })
    case 'ARCHIVE_DAY':
      return commit(state, { days: state.days.map((day) => day.id === action.id ? { ...day, archived: true, version: day.version + 1, lastModifiedAt: new Date().toISOString() } : day) }, { kind: 'day', op: 'upsert', id: action.id })
    case 'ADD_ACTIVITY': {
      const activity = { id: uuid(), dayId: action.dayId, title: action.values.title.trim(), notes: action.values.notes?.trim() || '', duration: Number(action.values.duration), cost: Number(action.values.cost), tags: action.values.tags || [], version: 1, lastModifiedAt: new Date().toISOString() }
      return commit(state, { activities: [...state.activities, activity] }, { kind: 'activity', op: 'upsert', id: activity.id, entity: activity })
    }
    case 'UPDATE_ACTIVITY':
      return commit(state, { activities: state.activities.map((activity) => activity.id === action.id ? { ...activity, ...action.values, duration: Number(action.values.duration), cost: Number(action.values.cost), version: activity.version + 1, lastModifiedAt: new Date().toISOString() } : activity) }, { kind: 'activity', op: 'upsert', id: action.id })
    case 'DELETE_ACTIVITY':
      return commit(state, { activities: state.activities.filter((activity) => activity.id !== action.id) }, { kind: 'activity', op: 'delete', id: action.id })
    case 'MOVE_ACTIVITY': {
      const activities = state.activities.map((activity) =>
        activity.id === action.id ? { ...activity, dayId: action.dayId, version: activity.version + 1, lastModifiedAt: new Date().toISOString() } : activity,
      )
      return commit(state, { activities }, { kind: 'activity', op: 'move', id: action.id })
    }
    case 'REORDER_ACTIVITY': {
      const { id, dayId, toIndex } = action
      const moved = state.activities.find((activity) => activity.id === id)
      if (!moved) return state
      const others = state.activities.filter((activity) => activity.id !== id)
      const dayActivities = others.filter((activity) => activity.dayId === dayId)
      const nextForDay = [...dayActivities]
      nextForDay.splice(Math.max(0, toIndex), 0, { ...moved, dayId, version: moved.version + 1, lastModifiedAt: new Date().toISOString() })
      const outside = others.filter((activity) => activity.dayId !== dayId)
      const activities = [...outside, ...nextForDay]
      return commit(state, { activities }, { kind: 'activity', op: 'move', id })
    }
    case 'SET_BUDGET':
      return commit(state, { trip: { ...state.trip, budget: Number(action.budget) } }, { kind: 'trip', op: 'upsert' })
    case 'SET_CURRENCY':
      return { ...state, trip: { ...state.trip, currency: action.currency } }
    case 'ROLLBACK': {
      const pending = state.pending.filter((mutation) => mutation.id !== action.id)
      if (action.before) {
        return { ...state, ...action.before, pending, future: [], past: state.past.slice(0, -1) }
      }
      return { ...state, pending }
    }
    case 'FLUSH_PENDING':
      return { ...state, pending: [] }
    case 'FLUSH_MUTATION':
      return { ...state, pending: state.pending.filter((mutation) => mutation.id !== action.id) }
    default:
      return state
  }
}
