import { env } from '@/lib/env/server'
import { Pool } from '@neondatabase/serverless'
import '@tanstack/react-start/server'
import { drizzle } from 'drizzle-orm/neon-serverless'
import * as schema from './schema/index'

const pool = new Pool({ connectionString: env.DATABASE_URL })

export const db = drizzle(pool, { schema, casing: 'snake_case' })

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export type DbOrTx = typeof db | Tx
