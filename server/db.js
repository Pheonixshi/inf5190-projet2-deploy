// Connexion à PostgreSQL, partagée par tout le backend.
// Utilisation : import { query } from './db.js'
//               const { rows } = await query('SELECT ...', [valeurs])
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import pg from 'pg'

// Charge server/.env, peu importe le dossier d'où la commande est lancée.
dotenv.config({
  path: fileURLToPath(new URL('.env', import.meta.url)),
  quiet: true,
})

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL est absente. Ajoutez-la dans server/.env.')
}

// Par défaut, pg retourne les NUMERIC sous forme de texte ("8.00").
// On les convertit en nombres pour que prix.toFixed(2) fonctionne côté frontend.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number)

// DATABASE_SSL : vide ou "false" = sans SSL (local), "true" = SSL avec certificat
// vérifié, "no-verify" = SSL sans vérification (certificat auto-signé).
const optionsSsl = {
  true: true,
  'no-verify': { rejectUnauthorized: false },
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: optionsSsl[process.env.DATABASE_SSL] ?? false,
})

// Évite que le serveur s'arrête si la base coupe une connexion inactive.
pool.on('error', (err) => {
  console.error('Connexion PostgreSQL perdue :', err.message)
})

export function query(text, params) {
  return pool.query(text, params)
}
