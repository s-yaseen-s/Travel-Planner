const STORAGE_KEY = 'smart-trip-planner-v1'

export async function loadTrip() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export async function saveTrip(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
