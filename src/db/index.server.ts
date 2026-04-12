import { env } from '@/lib/env/server'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema/index.server'

const sql = neon(env.DATABASE_URL)

export const db = drizzle(sql, { schema, casing: 'snake_case' })

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export type DbOrTx = typeof db | Tx
