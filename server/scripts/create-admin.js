
// Pour utiliser : npm run create-admin -- <nom_utilisateur> <mot_de_passe>
import bcrypt from 'bcryptjs'
import { pool } from '../db.js'

const SALT_ROUNDS = 12

const [username, password] = process.argv.slice(2)

if (!username || !password) {
  console.error('Utilisation : npm run create-admin -- <nom_utilisateur> <mot_de_passe>')
  process.exit(1)
}

try {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  await pool.query(
    `INSERT INTO admins (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, passwordHash],
  )
  console.log(`Administrateur « ${username} » enregistré.`)
} catch (err) {
  console.error("Échec de la création de l'administrateur :", err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
