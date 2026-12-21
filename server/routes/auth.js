import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { query } from '../db.js'
import { isAuthenticated } from '../middleware/requireAuth.js'
import { loginPage } from '../views.js'

const router = Router()

const DUMMY_HASH = bcrypt.hashSync('mot-de-passe-factice', 12)

const ERREUR_IDENTIFIANTS = "Nom d'utilisateur ou mot de passe incorrect."

router.get('/login', (req, res) => {
  if (isAuthenticated(req)) return res.redirect('/api/gestion')
  res.send(loginPage())
})

router.post('/login', async (req, res, next) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : ''
  const password = typeof req.body.password === 'string' ? req.body.password : ''

  if (!username || !password) {
    return res.status(400).send(loginPage({ error: ERREUR_IDENTIFIANTS, username }))
  }

  try {
    const { rows } = await query(
      'SELECT id, username, password_hash FROM admins WHERE username = $1',
      [username],
    )
    const admin = rows[0]
    const passwordOk = await bcrypt.compare(password, admin?.password_hash ?? DUMMY_HASH)

    if (!admin || !passwordOk) {
      return res.status(401).send(loginPage({ error: ERREUR_IDENTIFIANTS, username }))
    }

    req.session.regenerate((err) => {
      if (err) return next(err)
      req.session.adminId = admin.id
      req.session.username = admin.username
      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr)
        res.redirect('/api/gestion')
      })
    })
  } catch (err) {
    next(err)
  }
})

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err)
    res.clearCookie('pizzeria.sid')
    res.redirect('/api/login')
  })
})

export default router
