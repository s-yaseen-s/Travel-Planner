export function validateActivity(values) {
  const errors = {}
  if (!values.title?.trim()) errors.title = 'Title is required'
  if (!Number.isFinite(Number(values.duration)) || Number(values.duration) < 0) {
    errors.duration = 'Duration must be zero or more minutes'
  }
  if (!Number.isFinite(Number(values.cost)) || Number(values.cost) < 0) {
    errors.cost = 'Cost must be zero or more'
  }
  return errors
}
