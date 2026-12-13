export function formatCurrency(value, currency = 'L.E.') {
  const rates = { 'L.E.': 1, USD: 0.021, EUR: 0.019 }
  const symbols = { 'L.E.': 'L.E.', USD: '$', EUR: '€' }
  const converted = Number(value || 0) * (rates[currency] ?? 1)
  return `${symbols[currency] ?? ''} ${converted.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours ? `${hours}h${mins ? ` ${mins}m` : ''}` : `${mins}m`
}

export function calculateRollups(state, dayId = null) {
  const cards = state.activities.filter((activity) =>
    dayId ? activity.dayId === dayId : activity.dayId !== null,
  )
  return cards.reduce(
    (totals, activity) => ({
      duration: totals.duration + Number(activity.duration || 0),
      cost: totals.cost + Number(activity.cost || 0),
      count: totals.count + 1,
    }),
    { duration: 0, cost: 0, count: 0 },
  )
}

export function filterActivities(activities, query, selectedTags) {
  const normalized = query.trim().toLowerCase()
  return activities.filter((activity) => {
    const matchesQuery =
      !normalized ||
      activity.title.toLowerCase().includes(normalized) ||
      activity.notes.toLowerCase().includes(normalized)
    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.every((tag) => activity.tags.includes(tag))
    return matchesQuery && matchesTags
  })
}
