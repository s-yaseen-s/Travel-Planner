export async function syncMutation(mutation) {
  const response = await fetch('/api/trip/mutations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mutation),
  })
  if (response.status === 500) throw new Error('Server 500')
  if (response.status === 409) return { status: 409, server: await response.json() }
  if (!response.ok) throw new Error(`Sync failed: ${response.status}`)
  return { status: response.status }
}
