import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanText, mergeStories, safeArticleLink, storyFromItem } from './feed-utils.js'

test('cleanText removes markup, decodes entities, and bounds feed descriptions', () => {
  assert.equal(
    cleanText('<p>News&nbsp;&amp; context</p><script>unsafe()</script>'),
    'News & context',
  )
  assert.equal(cleanText('abcdef', 5), 'ab...')
  assert.equal(
    cleanText('First sentence. A second sentence that keeps going.', 35),
    'First sentence.',
  )
})

test('storyFromItem rejects unsafe article URLs and normalizes valid entries', () => {
  const feed = { publisher: 'NPR', section: 'World', topic: 'world' }

  assert.equal(safeArticleLink('javascript:alert(1)'), null)
  assert.equal(storyFromItem(feed, { title: 'A story', link: 'javascript:alert(1)' }), null)

  assert.deepEqual(
    storyFromItem(feed, {
      title: '<b>A story</b>',
      link: 'https://example.com/story',
      pubDate: 'Mon, 30 Nov 2026 10:00:00 GMT',
      contentSnippet: '<p>Useful context &amp; details.</p>',
    }),
    {
      id: 'https://example.com/story',
      title: 'A story',
      link: 'https://example.com/story',
      publisher: 'NPR',
      section: 'World',
      topic: 'world',
      publishedAt: '2026-11-30T10:00:00.000Z',
      summary: 'Useful context & details.',
      relatedCoverage: [],
    },
  )
})

test('mergeStories groups identical headlines and retains alternate source links', () => {
  const stories = [
    {
      title: 'Storm reaches California',
      link: 'https://npr.org/story',
      publisher: 'NPR',
      section: 'Top Stories',
      relatedCoverage: [],
    },
    {
      title: 'Storm reaches California!',
      link: 'https://latimes.com/story',
      publisher: 'Los Angeles Times',
      section: 'California',
      relatedCoverage: [],
    },
  ]

  assert.deepEqual(mergeStories(stories), [
    {
      ...stories[0],
      relatedCoverage: [
        {
          publisher: 'Los Angeles Times',
          section: 'California',
          link: 'https://latimes.com/story',
        },
      ],
    },
  ])
})
