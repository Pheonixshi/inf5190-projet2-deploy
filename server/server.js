import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireAuthForWrites } from './middleware/requireAuth.js'
import authRoutes from './routes/auth.js'
import gestionRoutes from './routes/gestion.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000
const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET doit être défini en production.')
}

if (isProduction) app.set('trust proxy', 1)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(
  session({
    name: 'pizzeria.sid',
    secret: process.env.SESSION_SECRET || 'dev-secret-a-changer',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: 2 * 60 * 60 * 1000, // 2 heures
    },
  }),
)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Pizzeria backend running' })
})
app.use('/api', authRoutes) // GET/POST /api/login, POST /api/logout
app.use('/api/gestion', gestionRoutes)

app.use('/api/garnitures', requireAuthForWrites)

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

app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Erreur interne du serveur.' })
})

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
  })
}

export default app
