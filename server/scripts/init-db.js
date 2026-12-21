// Exécute server/sql/init.sql sur la base indiquée par DATABASE_URL.
// Utilisation : npm run db:init
import { readFile } from 'node:fs/promises'
import { pool } from '../db.js'

try {
  const sql = await readFile(new URL('../sql/init.sql', import.meta.url), 'utf8')
  await pool.query(sql)
  console.log('Base de données initialisée.')
} catch (err) {
  console.error("Échec de l'initialisation :", err.message || err.code)
  process.exitCode = 1
} finally {
  await pool.end()
}
