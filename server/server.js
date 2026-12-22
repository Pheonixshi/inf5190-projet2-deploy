import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import fs from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { pool } from './db.js'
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
app.use(session({
  name: 'pizzeria.sid',
  secret: process.env.SESSION_SECRET || 'dev-secret-a-changer',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: 2 * 60 * 60 * 1000,
  },
}))

async function initializeDatabase() {
  const schema = await readFile(new URL('./sql/init.sql', import.meta.url), 'utf8')
  await pool.query(schema)
}

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch {
    res.status(503).json({ status: 'error', message: 'PostgreSQL indisponible' })
  }
})
app.use('/api', authRoutes)
app.use('/api/gestion', gestionRoutes)

app.get('/api/garnitures/:categorie(viande|legumes)', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nom FROM garnitures WHERE categorie = $1 ORDER BY id',
      [req.params.categorie],
    )
    res.json(rows)
  } catch (error) { next(error) }
})
app.use('/api/garnitures', requireAuthForWrites)
app.post('/api/garnitures/:categorie(viande|legumes)', async (req, res, next) => {
  const nom = typeof req.body.nom === 'string' ? req.body.nom.trim() : ''
  if (!nom) return res.status(400).json({ erreur: 'Le champ nom est obligatoire.' })
  try {
    const { rows } = await pool.query(
      'INSERT INTO garnitures (categorie, nom) VALUES ($1, $2) RETURNING id, nom',
      [req.params.categorie, nom],
    )
    res.status(201).json(rows[0])
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ erreur: 'Cette garniture existe déjà.' })
    next(error)
  }
})
app.delete('/api/garnitures/:categorie(viande|legumes)/:id(\\d+)', async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM garnitures WHERE categorie = $1 AND id = $2 RETURNING id',
      [req.params.categorie, req.params.id],
    )
    if (!result.rowCount) return res.status(404).json({ erreur: 'Garniture introuvable.' })
    res.status(204).end()
  } catch (error) { next(error) }
})

app.get('/api/formats', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, libelle, format, prix FROM formats ORDER BY ordre')
    res.json(rows)
  } catch (error) { next(error) }
})
app.get('/api/commandes', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, date, format, viande, legumes FROM commandes ORDER BY date DESC')
    res.json(rows.map((row) => ({ ...row, size: row.format, meat: row.viande, vegetables: row.legumes })))
  } catch (error) { next(error) }
})
app.post('/api/commandes', async (req, res, next) => {
  const rawFormat = req.body?.format ?? req.body?.size
  const rawMeat = req.body?.viande ?? req.body?.meat
  const rawVegetables = req.body?.legumes ?? req.body?.vegetables ?? []

  const selectedFormat = typeof rawFormat === 'string' ? rawFormat.trim() : ''
  const selectedMeat = typeof rawMeat === 'string' ? rawMeat.trim() : ''

  if (
    !selectedFormat ||
    !selectedMeat ||
    !Array.isArray(rawVegetables) ||
    !rawVegetables.every((item) => typeof item === 'string')
  ) {
    return res.status(400).json({
      erreur: 'Format, viande et tableau de légumes valides requis.',
    })
  }

  const selectedVegetables = [
    ...new Set(rawVegetables.map((item) => item.trim()).filter(Boolean)),
  ]

  try {
    const { rows: formatRows } = await pool.query(
      'SELECT 1 FROM formats WHERE format = $1 LIMIT 1',
      [selectedFormat],
    )
    if (formatRows.length === 0) {
      return res.status(400).json({ erreur: 'Format de pizza invalide.' })
    }

    const { rows: toppings } = await pool.query(
      `SELECT categorie, nom FROM garnitures
       WHERE (categorie = 'viande' AND nom = $1)
          OR (categorie = 'legumes' AND nom = ANY($2::text[]))`,
      [selectedMeat, selectedVegetables],
    )

    const validMeat = toppings.some(
      (item) => item.categorie === 'viande' && item.nom === selectedMeat,
    )
    const availableVegSet = new Set(
      toppings.filter((item) => item.categorie === 'legumes').map((item) => item.nom),
    )
    const validVegetables = selectedVegetables.every((nom) => availableVegSet.has(nom))

    if (!validMeat || !validVegetables) {
      return res.status(400).json({ erreur: 'Une garniture sélectionnée est inconnue.' })
    }

    const { rows } = await pool.query(
      `INSERT INTO commandes (id, format, viande, legumes)
       VALUES ($1, $2, $3, $4)
       RETURNING id, date, format, viande, legumes`,
      [randomUUID(), selectedFormat, selectedMeat, selectedVegetables],
    )
    const order = rows[0]
    res.status(201).json({
      ...order,
      size: order.format,
      meat: order.viande,
      vegetables: order.legumes,
    })
  } catch (error) { next(error) }
})
app.delete('/api/commandes/:id', async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM commandes WHERE id = $1 RETURNING id', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ erreur: 'Commande introuvable.' })
    res.status(204).end()
  } catch (error) { next(error) }
})

const clientDistPath = path.resolve(__dirname, '../dist')
const indexHtmlPath = path.join(clientDistPath, 'index.html')
if (fs.existsSync(clientDistPath)) app.use(express.static(clientDistPath))
app.get(/^\/(?!api).*/, (req, res) => {
  if (fs.existsSync(indexHtmlPath)) return res.sendFile(indexHtmlPath)
  return res.status(200).send('Frontend dist not built yet. Run "npm run build" in the frontend folder first.')
})

app.use((error, req, res, _next) => {
  console.error(error)
  res.status(500).json({ erreur: 'Erreur interne du serveur.' })
})

if (process.env.NODE_ENV !== 'test') {
  initializeDatabase()
    .then(() => app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`)))
    .catch((error) => {
      console.error('Impossible d’initialiser PostgreSQL. Vérifie DATABASE_URL et que PostgreSQL est démarré.', error.message)
      process.exit(1)
    })
}

export default app