import { rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { buildPagesSnapshot } from '../server/news-data.js'

const outputPath = path.resolve('dist', 'news.json')
const temporaryPath = `${outputPath}.tmp`
const snapshot = await buildPagesSnapshot()

await writeFile(temporaryPath, JSON.stringify(snapshot), 'utf8')
await rename(temporaryPath, outputPath)

console.log(
  `Wrote the Pages snapshot with ${snapshot.sections.home.stories.length} home stories from ${snapshot.sections.home.sources.length} sources.`,
)
