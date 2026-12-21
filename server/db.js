import 'dotenv/config'
import pg from 'pg'

const useSsl = process.env.DATABASE_SSL === 'true'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
})

export function query(text, params) {
  return pool.query(text, params)
}
