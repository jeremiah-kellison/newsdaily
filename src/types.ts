export type Topic = 'home' | 'us' | 'world' | 'california'

export interface RelatedCoverage {
  publisher: string
  section: string
  link: string
}

export interface Story {
  id: string
  title: string
  link: string
  publisher: string
  section: string
  topic: Exclude<Topic, 'home'>
  publishedAt: string | null
  summary: string
  relatedCoverage: RelatedCoverage[]
}

export interface SourceStatus {
  sourceId: string
  publisher: string
  homepage: string
  section: string
  topic: Exclude<Topic, 'home'>
  status: 'ok' | 'error'
  storyCount: number
  message?: string
}

export interface FeedResponse {
  topic: Topic
  updatedAt: string
  stories: Story[]
  sources: SourceStatus[]
  message?: string
}

export interface NewsSnapshot {
  updatedAt: string
  sections: Record<Topic, FeedResponse>
}
