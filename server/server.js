import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Pizzeria backend running' })
})

// TODO [Membre 2 & 3]: Mount the authentication, management, and order routes here

const clientDistPath = path.resolve(__dirname, '../dist')
const indexHtmlPath = path.join(clientDistPath, 'index.html')

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath))
}

app.get(/^\/(?!api).*/, (req, res) => {
  if (fs.existsSync(indexHtmlPath)) {
    return res.sendFile(indexHtmlPath)
  }
  return res
    .status(200)
    .send(
      'Frontend dist not built yet. Run "npm run build" in the frontend folder first.'
    )
})

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})