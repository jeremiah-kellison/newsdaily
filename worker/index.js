import { PAGES_FEEDS, TOPICS } from '../server/feeds.js'
import { fetchTopic } from '../server/news-data.js'

function corsHeaders(origin, allowedOrigin) {
  return new Headers({
    'Access-Control-Allow-Origin': origin || allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  })
}

function withCors(response, origin, allowedOrigin) {
  const headers = new Headers(response.headers)
  const cors = corsHeaders(origin, allowedOrigin)

  for (const [name, value] of cors) {
    headers.set(name, value)
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function jsonResponse(data, status, headers = new Headers()) {
  headers.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(data), { status, headers })
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin')
    const allowedOrigin =
      env.PAGES_ORIGIN || 'https://jeremiah-kellison.github.io'

    if (origin && origin !== allowedOrigin) {
      return new Response('Origin not allowed', { status: 403 })
    }

    const cors = corsHeaders(origin, allowedOrigin)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors })
    }

    if (request.method !== 'GET') {
      return withCors(
        jsonResponse({ message: 'Only GET requests are supported.' }, 405),
        origin,
        allowedOrigin,
      )
    }

    if (url.pathname !== '/api/stories') {
      return withCors(
        jsonResponse({ message: 'That API route was not found.' }, 404),
        origin,
        allowedOrigin,
      )
    }

    const topic = String(url.searchParams.get('topic') || 'home').toLowerCase()
    if (!TOPICS.includes(topic)) {
      return withCors(
        jsonResponse({ message: 'Choose a supported news section.' }, 400),
        origin,
        allowedOrigin,
      )
    }

    const cache = globalThis.caches?.default
    const cacheKey = new Request(
      `${url.origin}/api/stories?topic=${encodeURIComponent(topic)}`,
      { method: 'GET' },
    )
    const forceRefresh = url.searchParams.get('refresh') === '1'

    if (cache && !forceRefresh) {
      const cached = await cache.match(cacheKey)
      if (cached) {
        return withCors(cached, origin, allowedOrigin)
      }
    }

    try {
      const feed = await fetchTopic(topic, PAGES_FEEDS)
      const allFailed =
        feed.sources.length > 0 &&
        feed.sources.every((source) => source.status === 'error')
      const headers = new Headers({ 'Cache-Control': 'public, max-age=60' })
      const response = jsonResponse(feed, allFailed ? 503 : 200, headers)

      if (cache) {
        context.waitUntil(cache.put(cacheKey, response.clone()))
      }

      return withCors(response, origin, allowedOrigin)
    } catch (error) {
      console.error('Live feed request failed:', error)
      return withCors(
        jsonResponse(
          { message: 'The live news feeds could not be loaded. Please try again.' },
          502,
        ),
        origin,
        allowedOrigin,
      )
    }
  },
}
