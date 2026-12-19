//Pour  utiliser : node scripts/run-sql.js sql/schema.sql
import fs from 'node:fs'
import { pool } from '../db.js'

const file = process.argv[2]
if (!file) {
  console.error('Utilisation : node scripts/run-sql.js <fichier.sql>')
  process.exit(1)
}

try {
  await pool.query(fs.readFileSync(file, 'utf8'))
  console.log(`${file} exécuté.`)
} catch (err) {
  console.error(`Échec de ${file} :`, err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
