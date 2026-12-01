import assert from 'node:assert/strict'
import test from 'node:test'
import { PAGES_FEEDS } from './feeds.js'
import { createSnapshot } from './news-data.js'

test('public Pages feed selection excludes NPR feeds marked personal-use-only', () => {
  assert.equal(PAGES_FEEDS.some((feed) => feed.publisher === 'NPR'), false)
})

test('topic snapshots include at most nine stories', () => {
  const stories = Array.from({ length: 10 }, (_, index) => {
    const link = `https://example.com/story-${index + 1}`
    return {
      id: link,
      title: `Story ${index + 1}`,
      link,
      publisher: 'The New York Times',
      section: 'U.S. News',
      topic: 'us',
      publishedAt: new Date(Date.UTC(2026, 10, 30, 15, 10 - index)).toISOString(),
      summary: 'A short preview.',
      relatedCoverage: [],
    }
  })
  const feedResults = [
    {
      sourceId: 'nyt-us',
      publisher: 'The New York Times',
      homepage: 'https://www.nytimes.com/',
      section: 'U.S. News',
      topic: 'us',
      status: 'ok',
      storyCount: stories.length,
      stories,
    },
  ]

  const snapshot = createSnapshot(feedResults)

  assert.equal(snapshot.sections.us.stories.length, 9)
  assert.equal(snapshot.sections.us.stories.some((story) => story.title === 'Story 10'), false)
})

test('static snapshots provide the same latest stories by topic as the local API', () => {
  const updatedAt = '2026-11-30T15:00:00.000Z'
  const feedResults = [
    {
      sourceId: 'nyt-us',
      publisher: 'The New York Times',
      homepage: 'https://www.nytimes.com/',
      section: 'U.S. News',
      topic: 'us',
      status: 'ok',
      storyCount: 1,
      stories: [
        {
          id: 'https://example.com/us',
          title: 'A U.S. story',
          link: 'https://example.com/us',
          publisher: 'The New York Times',
          section: 'U.S. News',
          topic: 'us',
          publishedAt: updatedAt,
          summary: 'A short preview.',
          relatedCoverage: [],
        },
      ],
    },
    {
      sourceId: 'latimes-california',
      publisher: 'Los Angeles Times',
      homepage: 'https://www.latimes.com/',
      section: 'California',
      topic: 'california',
      status: 'ok',
      storyCount: 1,
      stories: [
        {
          id: 'https://example.com/ca',
          title: 'A California story',
          link: 'https://example.com/ca',
          publisher: 'Los Angeles Times',
          section: 'California',
          topic: 'california',
          publishedAt: updatedAt,
          summary: 'Another short preview.',
          relatedCoverage: [],
        },
      ],
    },
  ]

  const snapshot = createSnapshot(feedResults, updatedAt)

  assert.equal(snapshot.sections.home.stories.length, 2)
  assert.equal(snapshot.sections.us.stories[0].title, 'A U.S. story')
  assert.equal(snapshot.sections.california.stories[0].title, 'A California story')
  assert.equal(snapshot.sections.world.stories.length, 0)
  assert.equal(snapshot.updatedAt, updatedAt)
})
