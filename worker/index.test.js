import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './index.js'

const env = { PAGES_ORIGIN: 'https://jeremiah-kellison.github.io' }
const context = { waitUntil: () => {} }

test('Worker allows the Pages origin and answers CORS preflight requests', async () => {
  const response = await worker.fetch(
    new Request('https://newsdaily-feed.example.workers.dev/api/stories', {
      method: 'OPTIONS',
      headers: { Origin: env.PAGES_ORIGIN },
    }),
    env,
    context,
  )

  assert.equal(response.status, 204)
  assert.equal(
    response.headers.get('Access-Control-Allow-Origin'),
    env.PAGES_ORIGIN,
  )
})

test('Worker rejects browser requests from unapproved origins', async () => {
  const response = await worker.fetch(
    new Request('https://newsdaily-feed.example.workers.dev/api/stories', {
      headers: { Origin: 'https://example.com' },
    }),
    env,
    context,
  )

  assert.equal(response.status, 403)
})

test('Worker rejects unsupported topic names without fetching feeds', async () => {
  const response = await worker.fetch(
    new Request(
      'https://newsdaily-feed.example.workers.dev/api/stories?topic=invalid',
      { headers: { Origin: env.PAGES_ORIGIN } },
    ),
    env,
    context,
  )

  assert.equal(response.status, 400)
  assert.equal(
    response.headers.get('Access-Control-Allow-Origin'),
    env.PAGES_ORIGIN,
  )
})
