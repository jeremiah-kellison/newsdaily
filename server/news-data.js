import Parser from 'rss-parser'
import { FEEDS, PAGES_FEEDS, TOPICS } from './feeds.js'
import { mergeStories, storyFromItem } from './feed-utils.js'

const parser = new Parser()
const storyLimit = 10
const feedTimeout = 12_000

async function fetchFeed(feed) {
  try {
    const response = await fetch(feed.url, {
      headers: {
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
        'User-Agent': 'Newsdaily/0.1 (personal morning news reader)',
      },
      signal: AbortSignal.timeout(feedTimeout),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const xml = await response.text()
    if (xml.length > 2_000_000) {
      throw new Error('Feed exceeded the 2 MB response limit')
    }

    const parsedFeed = await parser.parseString(xml)
    const stories = parsedFeed.items
      .map((item) => storyFromItem(feed, item))
      .filter(Boolean)

    return {
      sourceId: feed.id,
      publisher: feed.publisher,
      homepage: feed.homepage,
      section: feed.section,
      topic: feed.topic,
      status: 'ok',
      storyCount: stories.length,
      stories,
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    console.warn(`Could not load ${feed.publisher} (${feed.section}): ${detail}`)

    return {
      sourceId: feed.id,
      publisher: feed.publisher,
      homepage: feed.homepage,
      section: feed.section,
      topic: feed.topic,
      status: 'error',
      storyCount: 0,
      message: 'This source could not be loaded. Please try again later.',
      stories: [],
    }
  }
}

function responseForTopic(topic, feedResults, updatedAt) {
  const selectedResults =
    topic === 'home'
      ? feedResults
      : feedResults.filter((result) => result.topic === topic)
  const stories = mergeStories(selectedResults.flatMap((result) => result.stories))
    .sort((left, right) => {
      if (!left.publishedAt) return 1
      if (!right.publishedAt) return -1
      return Date.parse(right.publishedAt) - Date.parse(left.publishedAt)
    })
    .slice(0, storyLimit)
  const sources = selectedResults.map(({ stories: _stories, ...source }) => source)
  const allFailed =
    sources.length > 0 && sources.every((source) => source.status === 'error')

  return {
    topic,
    updatedAt,
    stories,
    sources,
    ...(allFailed
      ? { message: 'We could not load any news feeds. Please try again.' }
      : {}),
  }
}

export async function fetchTopic(topic, feeds = FEEDS) {
  const selectedFeeds =
    topic === 'home' ? feeds : feeds.filter((feed) => feed.topic === topic)
  const results = await Promise.all(selectedFeeds.map(fetchFeed))

  return responseForTopic(topic, results, new Date().toISOString())
}

export function createSnapshot(feedResults, updatedAt = new Date().toISOString()) {
  return {
    updatedAt,
    sections: Object.fromEntries(
      TOPICS.map((topic) => [topic, responseForTopic(topic, feedResults, updatedAt)]),
    ),
  }
}

export async function buildPagesSnapshot() {
  const feedResults = await Promise.all(PAGES_FEEDS.map(fetchFeed))
  const snapshot = createSnapshot(feedResults)

  if (snapshot.sections.home.sources.every((source) => source.status === 'error')) {
    throw new Error('All feeds selected for GitHub Pages failed to load.')
  }

  return snapshot
}
