# Smart Trip & Itinerary Planner

A React and Tailwind single-page application for planning trips offline. It includes day and activity CRUD, live rollups, URL-synced filters, HTML5 drag-and-drop, undo/redo, optimistic MSW mutations, local persistence, conflict resolution, and accessible dialogs.

## Setup

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
npm run seed
```

## Seed 500+ activities

Open the app and use **Seed 500+** in the toolbar. It adds 520 cards to localStorage-backed state. Refreshing or reopening the app preserves the data offline.

## Architecture & Engineering Trade-offs

The app uses a feature-oriented hierarchy. `App.jsx` coordinates transient UI, `TripProvider.jsx` owns Context and mutation side effects, and `tripReducer.js` is the only source of trip-state changes. Independent day columns render memoized activity cards, keeping card interactions isolated. Header and toolbar derive totals and filtered counts rather than maintaining duplicate state.

Search and tag filters are mirrored to `URLSearchParams` with `replaceState` and read on startup. This keeps shared filtered views separate from persisted trip data. Browser history updates do not reload or mutate the itinerary.

Optimistic mutations are committed immediately, so duration and cost rollups update before network completion. The mutation is queued and sent through a mock API intercepted by MSW. A forced 500 response reverts the state and shows a toast. A 409 response opens a lazy-loaded conflict dialog that compares fields and supports keeping local or using server values. Online events and a 45-second timer flush pending mutations.

The largest performance risk is rendering hundreds of cards in one column. The app seeds 520 cards and applies custom 30-card windowing with previous/next controls, preventing the full dataset from mounting at once. `ActivityCard` is memoized and callbacks are memoized in the board. `useMemo` isolates filtered results and rollups, and `React.lazy` reduces initial modal bundle weight.

One debugging challenge was keeping drag ordering, day assignment, and derived totals consistent. The board now separates cross-column assignment from index insertion. Cross-column drops dispatch a move; card-level drops stop propagation and dispatch a reorder with the destination index, avoiding stale drop events or duplicate updates.
