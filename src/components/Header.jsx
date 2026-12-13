import { useTrip } from '../context/TripProvider'
import { calculateRollups, formatCurrency } from '../utils/helpers'

export default function Header({ currency, setCurrency, theme, setTheme }) {
  const { state, dispatch } = useTrip()
  const totals = calculateRollups(state)
  return (
    <header className="panel flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="mr-auto">
        <p className="muted text-xs font-bold uppercase tracking-wider">Smart Trip</p>
        <h1 className="m-0 text-xl font-bold">{state.trip.title}</h1>
      </div>
      <div aria-live="polite" className="budget-summary rounded-xl bg-blue-50 px-3 py-2 text-sm dark:bg-slate-800">
        <span className="muted">Trip spend</span>{' '}
        <strong>{formatCurrency(totals.cost, currency)}</strong>
        <span className="muted"> / {formatCurrency(state.trip.budget, currency)}</span>
        {totals.cost > state.trip.budget && <span className="ml-2 rounded bg-red-100 px-1 font-bold text-red-800">Over budget</span>}
      </div>
      <label className="text-xs font-bold">Budget
        <input type="number" min="0" value={state.trip.budget} onChange={(event) => dispatch({ type: 'SET_BUDGET', budget: event.target.value })} className="ml-2 w-24 rounded-lg border px-2 py-1" />
      </label>
      <label className="text-xs font-bold">Currency
        <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="ml-2 rounded-lg border px-2 py-1">
          <option>L.E.</option><option>USD</option><option>EUR</option>
        </select>
      </label>
      <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="btn btn-secondary" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
        {theme === 'dark' ? '☀ Light' : '☾ Dark'}
      </button>
    </header>
  )
}
