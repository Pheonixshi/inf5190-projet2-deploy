import { Router } from 'express'
import { query } from '../db.js'
import { requireAuthPage } from '../middleware/requireAuth.js'
import { gestionPage } from '../views.js'

const router = Router()

router.use(requireAuthPage)

async function listLegumes() {
  const { rows } = await query(
    "SELECT id, nom FROM garnitures WHERE categorie = 'legumes' ORDER BY nom",
  )
  return rows
}

async function render(req, res, { status = 200, ...options } = {}) {
  const legumes = await listLegumes()
  res.status(status).send(gestionPage({ username: req.session.username, legumes, ...options }))
}

router.get('/', async (req, res, next) => {
  try {
    const success = req.session.flash
    delete req.session.flash
    await render(req, res, { success })
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  const nom = typeof req.body.nom === 'string' ? req.body.nom.trim() : ''

  try {
    if (!nom || nom.length > 50) {
      return await render(req, res, {
        status: 400,
        error: 'Le nom doit contenir entre 1 et 50 caractères.',
        nom,
      })
    }

    const { rowCount } = await query(
      `INSERT INTO garnitures (nom, categorie) VALUES ($1, 'legumes')
       ON CONFLICT (categorie, nom) DO NOTHING`,
      [nom],
    )

    if (rowCount === 0) {
      return await render(req, res, {
        status: 409,
        error: `La garniture « ${nom} » existe déjà.`,
        nom,
      })
    }
    
    req.session.flash = `Garniture « ${nom} » ajoutée.`
    res.redirect('/api/gestion')
  } catch (err) {
    next(err)
  }
})

export default router
