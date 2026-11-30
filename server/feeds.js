export const TOPICS = ['home', 'us', 'world', 'california']

export const FEEDS = [
  {
    id: 'npr-us',
    publisher: 'NPR',
    section: 'Top Stories',
    topic: 'us',
    personalUseOnly: true,
    url: 'https://feeds.npr.org/1001/rss.xml',
    homepage: 'https://www.npr.org/sections/news/',
  },
  {
    id: 'nyt-us',
    publisher: 'The New York Times',
    section: 'U.S. News',
    topic: 'us',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml',
    homepage: 'https://www.nytimes.com/section/us',
  },
  {
    id: 'guardian-us',
    publisher: 'The Guardian',
    section: 'U.S. News',
    topic: 'us',
    url: 'https://www.theguardian.com/us-news/rss',
    homepage: 'https://www.theguardian.com/us-news',
  },
  {
    id: 'npr-world',
    publisher: 'NPR',
    section: 'World',
    topic: 'world',
    personalUseOnly: true,
    url: 'https://feeds.npr.org/1004/rss.xml',
    homepage: 'https://www.npr.org/sections/world/',
  },
  {
    id: 'nyt-world',
    publisher: 'The New York Times',
    section: 'World News',
    topic: 'world',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
    homepage: 'https://www.nytimes.com/section/world',
  },
  {
    id: 'guardian-world',
    publisher: 'The Guardian',
    section: 'World News',
    topic: 'world',
    url: 'https://www.theguardian.com/world/rss',
    homepage: 'https://www.theguardian.com/world',
  },
  {
    id: 'latimes-california',
    publisher: 'Los Angeles Times',
    section: 'California',
    topic: 'california',
    url: 'https://www.latimes.com/california/rss2.0.xml',
    homepage: 'https://www.latimes.com/california',
  },
]

export const PAGES_FEEDS = FEEDS.filter((feed) => !feed.personalUseOnly)
