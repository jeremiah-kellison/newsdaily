import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { TOPICS } from './feeds.js'
import { fetchTopic } from './news-data.js'

const app = express()
const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT || 3001)

app.get('/api/stories', async (request, response) => {
  const topic = String(request.query.topic || 'home').toLowerCase()

  if (!TOPICS.includes(topic)) {
    response.status(400).json({ message: 'Choose a supported news section.' })
    return
  }

  const feed = await fetchTopic(topic)
  const allFailed = feed.sources.length > 0 &&
    feed.sources.every((source) => source.status === 'error')

  response.set('Cache-Control', 'no-store')
  response.status(allFailed ? 503 : 200).json({
    ...feed,
    ...(allFailed
      ? { message: 'We could not load any news feeds. Please try again.' }
      : {}),
  })
})

app.use('/api', (_request, response) => {
  response.status(404).json({ message: 'That API route was not found.' })
})

app.use(express.static(path.join(rootDirectory, 'dist')))
app.get(/.*/, (_request, response) => {
  response.sendFile(path.join(rootDirectory, 'dist', 'index.html'))
})

app.listen(port, '127.0.0.1', () => {
  console.log(`Newsdaily is ready at http://127.0.0.1:${port}`)
})
