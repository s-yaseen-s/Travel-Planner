import { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react'
import { tripReducer, createInitialState } from './tripReducer'
import { loadTrip, saveTrip } from '../services/storage'
import { syncMutation } from '../services/api'

const TripContext = createContext(null)

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, createInitialState())
  const [toast, setToast] = useState(null)
  const [conflict, setConflict] = useState(null)
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    let active = true
    loadTrip().then((saved) => {
      if (!active) return
      if (saved) dispatch({ type: 'HYDRATE', state: saved })
      else dispatch({ type: 'SET_HYDRATED' })
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (state.hydrationComplete) saveTrip(state)
  }, [state])

  useEffect(() => {
    const flush = async () => {
      const pending = stateRef.current.pending
      if (!pending.length) return
      for (const mutation of pending) {
        try {
          const result = await syncMutation(mutation)
          if (result.status === 409) {
            setConflict({ local: mutation.entity ?? stateRef.current.activities.find((item) => item.id === mutation.id), server: result.server })
          } else {
            dispatch({ type: 'FLUSH_MUTATION', id: mutation.id })
          }
        } catch {
          dispatch({ type: 'ROLLBACK', id: mutation.id, before: mutation.before })
          setToast({ type: 'error', message: 'Sync failed. The optimistic change was reverted.' })
        }
      }
    }
    const online = () => flush()
    window.addEventListener('online', online)
    const timer = window.setInterval(flush, 45000)
    if (navigator.onLine) flush()
    return () => {
      window.removeEventListener('online', online)
      window.clearInterval(timer)
    }
  }, [])

  const showToast = (message, type = 'success') => setToast({ message, type })

  return (
    <TripContext.Provider value={{ state, dispatch, toast, showToast, setToast, conflict, setConflict }}>
      {children}
    </TripContext.Provider>
  )
}

export function useTrip() {
  const context = useContext(TripContext)
  if (!context) throw new Error('useTrip must be used inside TripProvider')
  return context
}
