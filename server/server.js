import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Pool } = pg
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const app = express()
const PORT = process.env.PORT || 3000
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const formats = [
  { id: 'petite', libelle: 'Petite pizza', format: 'Petite', prix: 8 },
  { id: 'moyenne', libelle: 'Moyenne pizza', format: 'Moyenne', prix: 12 },
  { id: 'grande', libelle: 'Grande pizza', format: 'Grande', prix: 15 },
  { id: 'viande', libelle: 'Garniture viande', prix: 3 },
  { id: 'legumes', libelle: 'Garniture légumes', prix: 1 },
]

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS garnitures (
      id SERIAL PRIMARY KEY,
      categorie TEXT NOT NULL CHECK (categorie IN ('viande', 'legumes')),
      nom TEXT NOT NULL,
      UNIQUE (categorie, nom)
    );
    CREATE TABLE IF NOT EXISTS commandes (
      id UUID PRIMARY KEY,
      date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      format TEXT NOT NULL,
      viande TEXT NOT NULL,
      legumes TEXT[] NOT NULL DEFAULT '{}'
    );
  `)
  for (const [categorie, noms] of Object.entries({
    viande: ['Pepperoni', 'Poulet', 'Viande', 'Crevette'],
    legumes: ['Oignon', 'Poivron', 'Olives', 'Champignon'],
  })) {
    for (const nom of noms) {
      await pool.query(
        'INSERT INTO garnitures (categorie, nom) VALUES ($1, $2) ON CONFLICT (categorie, nom) DO NOTHING',
        [categorie, nom],
      )
    }
  }
}

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch {
    res.status(503).json({ status: 'error', message: 'PostgreSQL indisponible' })
  }
})

app.get('/api/garnitures/:categorie(viande|legumes)', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nom FROM garnitures WHERE categorie = $1 ORDER BY id',
      [req.params.categorie],
    )
    res.json(rows)
  } catch (error) { next(error) }
})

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

app.get('/api/formats', (req, res) => res.json(formats))

app.get('/api/commandes', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, date, format, viande, legumes FROM commandes ORDER BY date DESC')
    res.json(rows.map((row) => ({ ...row, size: row.format, meat: row.viande, vegetables: row.legumes })))
  } catch (error) { next(error) }
})

app.post('/api/commandes', async (req, res, next) => {
  const { format, size, viande, meat, legumes, vegetables } = req.body
  const selectedFormat = format || size
  const selectedMeat = viande || meat
  const selectedVegetables = legumes || vegetables || []
  if (!['Petite', 'Moyenne', 'Grande'].includes(selectedFormat) || !selectedMeat || !Array.isArray(selectedVegetables)) {
    return res.status(400).json({ erreur: 'Format, viande et tableau de légumes valides requis.' })
  }
  try {
    const { rows: toppings } = await pool.query(
      "SELECT categorie, nom FROM garnitures WHERE (categorie = 'viande' AND nom = $1) OR (categorie = 'legumes' AND nom = ANY($2::text[]))",
      [selectedMeat, selectedVegetables],
    )
    const validMeat = toppings.some((item) => item.categorie === 'viande' && item.nom === selectedMeat)
    const validVegetables = selectedVegetables.every((nom) => toppings.some((item) => item.categorie === 'legumes' && item.nom === nom))
    if (!validMeat || !validVegetables) return res.status(400).json({ erreur: 'Une garniture sélectionnée est inconnue.' })

    const { rows } = await pool.query(
      'INSERT INTO commandes (id, format, viande, legumes) VALUES ($1, $2, $3, $4) RETURNING id, date, format, viande, legumes',
      [randomUUID(), selectedFormat, selectedMeat, selectedVegetables],
    )
    const order = rows[0]
    res.status(201).json({ ...order, size: order.format, meat: order.viande, vegetables: order.legumes })
  } catch (error) { next(error) }
})

app.delete('/api/commandes/:id', async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM commandes WHERE id = $1 RETURNING id', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ erreur: 'Commande introuvable.' })
    res.status(204).end()
  } catch (error) { next(error) }
})

app.use((error, req, res, _next) => {
  console.error(error)
  res.status(500).json({ erreur: 'Erreur interne du serveur.' })
})

const clientDistPath = path.resolve(__dirname, '../dist')
const indexHtmlPath = path.join(clientDistPath, 'index.html')
if (fs.existsSync(clientDistPath)) app.use(express.static(clientDistPath))
app.get(/^\/(?!api).*/, (req, res) => {
  if (fs.existsSync(indexHtmlPath)) return res.sendFile(indexHtmlPath)
  return res.status(200).send('Frontend dist not built yet. Run "npm run build" in the frontend folder first.')
})

initializeDatabase()
  .then(() => app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('Impossible de se connecter à PostgreSQL. Vérifie DATABASE_URL et que PostgreSQL est démarré.', error.message)
    process.exit(1)
  })
