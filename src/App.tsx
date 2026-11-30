import { useEffect, useState, type MouseEvent } from 'react'
import './App.css'
import type { FeedResponse, NewsSnapshot, Story, Topic } from './types'

const basePath = import.meta.env.BASE_URL
const liveFeedApiUrl = (import.meta.env.VITE_FEED_API_URL ?? '').replace(/\/+$/, '')
const navigation: { id: Topic; label: string; icon: string; href: string }[] = [
  { id: 'home', label: 'Home', icon: 'home', href: basePath },
  { id: 'us', label: 'U.S.', icon: 'flag', href: `${basePath}#/us` },
  { id: 'world', label: 'World', icon: 'globe', href: `${basePath}#/world` },
  {
    id: 'california',
    label: 'California',
    icon: 'sun',
    href: `${basePath}#/california`,
  },
]

const topicCopy: Record<Topic, { title: string; description: string }> = {
  home: {
    title: 'The morning brief',
    description: 'A little context for the day, without the noise.',
  },
  us: {
    title: 'U.S. news',
    description: 'The latest reporting from across the country.',
  },
  world: {
    title: 'World news',
    description: 'Important stories and perspectives from around the world.',
  },
  california: {
    title: 'California',
    description: 'News and reporting from across the Golden State.',
  },
}

function topicFromHash(hash: string): Topic {
  const route = hash.replace(/^#\/?/, '').replace(/\/+$/, '')
  const topic = navigation.find((item) => item.href.endsWith(`#/${route}`))?.id
  return topic ?? 'home'
}

function Icon({ name }: { name: string }) {
  const common = {
    'aria-hidden': true as const,
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 1.8,
    viewBox: '0 0 24 24',
  }

  if (name === 'home') {
    return (
      <svg {...common}>
        <path d="m3.5 10 8.5-7 8.5 7" />
        <path d="M5.5 9v11h13V9M9.5 20v-6h5v6" />
      </svg>
    )
  }

  if (name === 'flag') {
    return (
      <svg {...common}>
        <path d="M5 21V4m0 1h13l-2.5 4L18 13H5" />
      </svg>
    )
  }

  if (name === 'globe') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.5 12h17M12 3a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18" />
      </svg>
    )
  }

  if (name === 'sun') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    )
  }

  if (name === 'moon') {
    return (
      <svg {...common}>
        <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.7 8.7 0 1 0 20.2 15.3Z" />
      </svg>
    )
  }

  if (name === 'refresh') {
    return (
      <svg {...common}>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.8 9A7 7 0 0 1 18 6.6L20 12M4 12l2 5.4A7 7 0 0 0 18.2 15" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

function formatPublishedAt(value: string | null) {
  if (!value) {
    return null
  }

  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function StoryMeta({ story }: { story: Story }) {
  const publishedAt = formatPublishedAt(story.publishedAt)

  return (
    <div className="story-meta">
      <span>{story.publisher}</span>
      {publishedAt && (
        <>
          <span className="meta-dot" aria-hidden="true">
            ·
          </span>
          <time dateTime={story.publishedAt ?? undefined}>{publishedAt}</time>
        </>
      )}
    </div>
  )
}

function RelatedCoverage({ story }: { story: Story }) {
  if (story.relatedCoverage.length === 0) {
    return null
  }

  return (
    <div className="related-coverage">
      <span>Also reported by</span>
      {story.relatedCoverage.map((coverage) => (
        <a
          href={coverage.link}
          key={coverage.link}
          rel="noreferrer"
          target="_blank"
        >
          {coverage.publisher}
          <span className="sr-only">, {coverage.section}</span>
        </a>
      ))}
    </div>
  )
}

function FeaturedStory({ story }: { story: Story }) {
  return (
    <article className="featured-story">
      <div className="featured-art" aria-hidden="true">
        <div className="sun-disc" />
        <div className="art-horizon" />
        <span className="art-caption">A clearer start</span>
      </div>
      <div className="featured-copy">
        <div className="story-kicker">
          <span>{story.section}</span>
          <span className="kicker-divider" />
          <span>Lead story</span>
        </div>
        <h2>
          <a href={story.link} rel="noreferrer" target="_blank">
            {story.title}
          </a>
        </h2>
        <p className="story-summary">
          {story.summary || 'Open the publisher’s article for the full story.'}
        </p>
        <StoryMeta story={story} />
        <RelatedCoverage story={story} />
        <a className="read-link" href={story.link} rel="noreferrer" target="_blank">
          Read the story <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  )
}

function StoryCard({ story, index }: { story: Story; index: number }) {
  return (
    <article className="story-card">
      <div className="card-topline">
        <span className="card-section">{story.section}</span>
        <span className="card-index">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <h2>
        <a href={story.link} rel="noreferrer" target="_blank">
          {story.title}
        </a>
      </h2>
      <p className="story-summary">
        {story.summary || 'Open the publisher’s article for the full story.'}
      </p>
      <StoryMeta story={story} />
      <RelatedCoverage story={story} />
      <a className="card-read-link" href={story.link} rel="noreferrer" target="_blank">
        Read at {story.publisher} <span aria-hidden="true">↗</span>
      </a>
    </article>
  )
}

function LoadingStories() {
  return (
    <div className="loading-grid" aria-label="Loading news" role="status">
      <div className="loading-feature">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="loading-card">
        <span />
        <span />
        <span />
      </div>
      <div className="loading-card">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

function App() {
  const [topic, setTopic] = useState<Topic>(() =>
    topicFromHash(window.location.hash),
  )
  const [feed, setFeed] = useState<FeedResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [darkMode, setDarkMode] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  useEffect(() => {
    const controller = new AbortController()
    const readStaticSnapshot = async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}news.json`, {
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new Error('The daily news snapshot could not be loaded.')
      }

      const snapshot: NewsSnapshot = await response.json()
      return snapshot.sections[topic]
    }

    const readLiveFeed = async (forceRefresh: boolean) => {
      const endpoint = import.meta.env.DEV
        ? `/api/stories?topic=${topic}`
        : `${liveFeedApiUrl}/api/stories?topic=${topic}${forceRefresh ? '&refresh=1' : ''}`
      const response = await fetch(endpoint, {
        cache: 'no-store',
        signal: controller.signal,
      })
      const data: FeedResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'The live news feeds could not be loaded.')
      }

      return data
    }

    const fetchStories = async () => {
      try {
        let data: FeedResponse
        let refreshWarning: string | null = null

        if (import.meta.env.DEV) {
          data = await readLiveFeed(false)
        } else if (liveFeedApiUrl) {
          try {
            data = await readLiveFeed(refreshVersion > 0)
          } catch {
            if (controller.signal.aborted) {
              return
            }

            data = await readStaticSnapshot()
            refreshWarning =
              'Live refresh is unavailable right now. Showing the latest daily snapshot.'
          }
        } else {
          data = await readStaticSnapshot()
        }

        if (controller.signal.aborted) {
          return
        }

        setFeed(data)
        setNow(new Date())
        setError(refreshWarning || data.message || null)
      } catch (reason) {
        if (controller.signal.aborted) {
          return
        }

        setFeed(null)
        setError(
          reason instanceof Error && reason.name !== 'AbortError'
            ? 'Newsdaily could not load its news data. Check your connection, then try again.'
            : 'The news feeds could not be loaded. Please try again.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    const handlePopState = () => {
      setLoading(true)
      setError(null)
      setFeed(null)
      setTopic(topicFromHash(window.location.hash))
    }

    window.addEventListener('popstate', handlePopState)
    void fetchStories()

    return () => {
      controller.abort()
      window.removeEventListener('popstate', handlePopState)
    }
  }, [topic, refreshVersion])

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])

  function navigate(
    event: MouseEvent<HTMLAnchorElement>,
    item: (typeof navigation)[number],
  ) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()
    if (topic !== item.id) {
      setLoading(true)
      setError(null)
      setFeed(null)
      if (window.location.href !== new URL(item.href, window.location.href).href) {
        window.history.pushState({}, '', item.href)
      }
      setTopic(item.id)
    }
  }

  function refreshStories() {
    if (!import.meta.env.DEV && !liveFeedApiUrl) {
      setError(
        'On-demand updates are not configured yet. Showing the latest daily snapshot.',
      )
      return
    }

    setLoading(true)
    setError(null)
    setRefreshVersion((version) => version + 1)
  }

  const activeSection = topicCopy[topic]
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now)
  const greeting =
    now.getHours() < 12
      ? 'Good morning.'
      : now.getHours() < 18
        ? 'Good afternoon.'
        : 'Good evening.'
  const stories = feed?.stories ?? []
  const failedSources = feed?.sources.filter((source) => source.status === 'error') ?? []
  const publishers = [
    ...new Map(
      (feed?.sources ?? []).map((source) => [source.publisher, source.homepage]),
    ),
  ]
  const updatedTime = feed?.updatedAt
    ? new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(feed.updatedAt))
    : null

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href={navigation[0].href}
          onClick={(event) => navigate(event, navigation[0])}
        >
          <span className="brand-mark" aria-hidden="true">
            <Icon name="sun" />
          </span>
          <span>newsdaily</span>
        </a>
        <p className="topbar-note">A little news. A little context.</p>
        <div className="topbar-actions">
          <button
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="icon-button theme-toggle"
            onClick={() => setDarkMode((current) => !current)}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            type="button"
          >
            <Icon name={darkMode ? 'sun' : 'moon'} />
          </button>
          <button
            className="refresh-button"
            disabled={loading}
            onClick={refreshStories}
            type="button"
          >
            <Icon name="refresh" />
            <span>{loading ? 'Updating' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="edition-label">
            <span className="live-dot" />
            YOUR DAILY EDITION
          </div>
          <nav aria-label="News sections" className="section-nav">
            {navigation.map((item) => (
              <a
                aria-current={topic === item.id ? 'page' : undefined}
                className={`nav-link${topic === item.id ? ' active' : ''}`}
                href={item.href}
                key={item.id}
                onClick={(event) => navigate(event, item)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {topic === item.id && <span className="nav-indicator" />}
              </a>
            ))}
          </nav>

          <div className="sidebar-note">
            <div className="note-icon">
              <Icon name="clock" />
            </div>
            <p className="note-title">Made for your morning</p>
            <p className="note-copy">
              The important stories, with room to explore at your own pace.
            </p>
          </div>

          <div className="source-list">
            <p className="source-list-title">IN THIS EDITION</p>
            {publishers.map(([name, homepage]) => (
              <a
                href={homepage}
                key={name}
                rel="noreferrer"
                target="_blank"
              >
                <span className="source-bullet" />
                {name}
              </a>
            ))}
          </div>
          <p className="sidebar-footer">Independent reporting, clearly attributed.</p>
        </aside>

        <main className="main-content">
          <section className="page-intro">
            <div>
              <p className="date-line">{dateLabel}</p>
              <h1>{topic === 'home' ? greeting : activeSection.title}</h1>
              <p className="intro-copy">{activeSection.description}</p>
            </div>
            <div className="edition-stamp" aria-label={`Edition for ${dateLabel}`}>
              <span className="stamp-day">{now.getDate()}</span>
              <span className="stamp-month">
                {new Intl.DateTimeFormat(undefined, { month: 'short' }).format(now)}
              </span>
            </div>
          </section>

          <div className="section-heading">
            <div>
              <span className="section-overline">TODAY, IN FOCUS</span>
              <h2>{activeSection.title}</h2>
            </div>
            <div className="edition-meta">
              {updatedTime && <span>Updated {updatedTime}</span>}
              <span className="story-count">
                {stories.length} {stories.length === 1 ? 'story' : 'stories'}
              </span>
            </div>
          </div>

          {failedSources.length > 0 && (
            <details className="feed-notice">
              <summary>
                {stories.length > 0
                  ? `${failedSources.length} source${failedSources.length === 1 ? '' : 's'} didn’t load. Showing available stories.`
                  : 'Some sources could not be reached.'}
              </summary>
              <ul>
                {failedSources.map((source) => (
                  <li key={source.sourceId}>
                    {source.publisher} — {source.section}: {source.message}
                  </li>
                ))}
              </ul>
            </details>
          )}

          {error && stories.length > 0 && (
            <p className="feed-notice" role="status">
              {error}
            </p>
          )}

          {loading && stories.length === 0 ? (
            <LoadingStories />
          ) : error && stories.length === 0 ? (
            <div className="state-card error-state" role="alert">
              <span className="state-icon">
                <Icon name="refresh" />
              </span>
              <h2>We couldn’t bring in the news.</h2>
              <p>{error}</p>
              <button
                className="refresh-button"
                onClick={refreshStories}
                type="button"
              >
                <Icon name="refresh" />
                Try again
              </button>
            </div>
          ) : stories.length > 0 ? (
            <div className="story-grid">
              <FeaturedStory story={stories[0]} />
              {stories.slice(1).map((story, index) => (
                <StoryCard index={index + 1} key={story.id} story={story} />
              ))}
            </div>
          ) : !loading ? (
            <div className="state-card">
              <span className="state-icon">
                <Icon name="globe" />
              </span>
              <h2>No stories in this section yet.</h2>
              <p>Try refreshing in a little while, or explore another section.</p>
            </div>
          ) : null}

          <footer className="content-footer">
            <p>
              Brief previews come from each publisher’s feed. Open a story to read the
              full reporting at its source.
            </p>
            <span>Thoughtful reading, every day.</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
