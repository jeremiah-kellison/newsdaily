const namedEntities = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
}

function decodeEntity(entity) {
  const name = entity.slice(1, -1).toLowerCase()

  if (name.startsWith('#x')) {
    const codePoint = Number.parseInt(name.slice(2), 16)
    return Number.isFinite(codePoint) && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : entity
  }

  if (name.startsWith('#')) {
    const codePoint = Number.parseInt(name.slice(1), 10)
    return Number.isFinite(codePoint) && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : entity
  }

  return namedEntities[name] ?? entity
}

export function cleanText(value, maxLength = 280) {
  const text = String(value ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]+);/gi, decodeEntity)
    .replace(/\s+/g, ' ')
    .trim()

  if (text.length <= maxLength) {
    return text
  }

  const excerpt = text.slice(0, maxLength - 3).trimEnd()
  const sentenceEnd = Math.max(
    excerpt.lastIndexOf('. '),
    excerpt.lastIndexOf('! '),
    excerpt.lastIndexOf('? '),
  )

  if (sentenceEnd >= Math.floor(maxLength * 0.4)) {
    return excerpt.slice(0, sentenceEnd + 1)
  }

  const wordEnd = excerpt.lastIndexOf(' ')
  return `${(wordEnd > 0 ? excerpt.slice(0, wordEnd) : excerpt).trimEnd()}...`
}

export function safeArticleLink(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : null
  } catch {
    return null
  }
}

export function storyFromItem(feed, item) {
  const title = cleanText(item.title, 220)
  const link = safeArticleLink(item.link)

  if (!title || !link) {
    return null
  }

  const dateValue = item.isoDate || item.pubDate
  const parsedDate = dateValue ? new Date(dateValue) : null

  return {
    id: link,
    title,
    link,
    publisher: feed.publisher,
    section: feed.section,
    topic: feed.topic,
    publishedAt:
      parsedDate && Number.isFinite(parsedDate.getTime())
        ? parsedDate.toISOString()
        : null,
    summary: cleanText(
      item.contentSnippet || item.summary || item.content || item.description,
    ),
    relatedCoverage: [],
  }
}

function titleKey(title) {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function mergeStories(stories) {
  const merged = []
  const byTitle = new Map()

  for (const story of stories) {
    const key = titleKey(story.title)
    const existing = byTitle.get(key)

    if (!existing) {
      const copy = { ...story, relatedCoverage: [] }
      byTitle.set(key, copy)
      merged.push(copy)
      continue
    }

    const alreadyLinked = existing.link === story.link
    const alreadyListed = existing.relatedCoverage.some(
      (coverage) => coverage.link === story.link,
    )

    if (!alreadyLinked && !alreadyListed) {
      existing.relatedCoverage.push({
        publisher: story.publisher,
        section: story.section,
        link: story.link,
      })
    }
  }

  return merged
}
