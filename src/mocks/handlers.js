import { http, HttpResponse, delay } from 'msw'

let serverVersion = 1

export const handlers = [
  http.post('/api/trip/mutations', async ({ request }) => {
    await delay(350)
    const mutation = await request.json()
    const force500 = localStorage.getItem('msw-force-500') === 'true'
    const force409 = localStorage.getItem('msw-force-409') === 'true'
    if (force500) return new HttpResponse(null, { status: 500 })
    if (force409) {
      serverVersion += 1
      return HttpResponse.json(
        { ...mutation.entity, title: mutation.entity?.title ? `${mutation.entity.title} (server)` : 'Server activity', version: serverVersion },
        { status: 409 },
      )
    }
    return HttpResponse.json({ ok: true, version: ++serverVersion }, { status: 200 })
  }),
]
