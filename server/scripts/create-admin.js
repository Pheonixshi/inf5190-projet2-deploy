// Crée un administrateur, ou change son mot de passe s'il existe déjà.
// Les identifiants viennent des arguments ou des variables d'environnement :
//   npm run create-admin -- <nom_utilisateur> <mot_de_passe>
//   ADMIN_USERNAME et ADMIN_PASSWORD (par exemple dans server/.env)
import bcrypt from 'bcryptjs'
import { pool } from '../db.js'

const COUT_BCRYPT = 12
const LONGUEUR_MIN = 8
const OCTETS_MAX = 72 // bcrypt ignore tout ce qui dépasse 72 octets

function lireIdentifiants() {
  const [argUsername, argPassword] = process.argv.slice(2)
  const username = (argUsername ?? process.env.ADMIN_USERNAME ?? '').trim()
  const password = argPassword ?? process.env.ADMIN_PASSWORD ?? ''

  if (!username || !password) {
    throw new Error(
      "nom d'utilisateur ou mot de passe manquant.\n" +
        'Utilisation : npm run create-admin -- <nom_utilisateur> <mot_de_passe>'
    )
  }
  if (password.length < LONGUEUR_MIN) {
    throw new Error(`le mot de passe doit avoir au moins ${LONGUEUR_MIN} caractères.`)
  }
  if (Buffer.byteLength(password) > OCTETS_MAX) {
    throw new Error(`le mot de passe ne doit pas dépasser ${OCTETS_MAX} octets.`)
  }
  return { username, password }
}

try {
  const { username, password } = lireIdentifiants()
  const passwordHash = await bcrypt.hash(password, COUT_BCRYPT)

  await pool.query(
    `INSERT INTO admins (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, passwordHash]
  )
  console.log(`Administrateur « ${username} » enregistré.`)
} catch (err) {
  console.error('Échec :', err.message || err.code)
  process.exitCode = 1
} finally {
  await pool.end()
}
