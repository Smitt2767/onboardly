import '@tanstack/react-start/server'
import { db } from '@/db/index'
import { env as clientEnv } from '@/lib/env/client'
import { env } from '@/lib/env/server'
import { redis } from '@/lib/redis/client'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: clientEnv.VITE_APP_URL,
  secondaryStorage: {
    get: (key) => redis.get(key),
    set: async (key, value, ttl) => {
      if (ttl) {
        await redis.set(key, value, { ex: ttl })
      } else {
        await redis.set(key, value)
      }
    },
    delete: async (key) => {
      await redis.del(key)
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  user: {
    fields: {
      image: 'avatarUrl',
    },
    additionalFields: {
      role: {
        type: ['intern', 'team_lead', 'admin'] as const,
        defaultValue: 'intern',
        input: false,
      },
    },
  },
  advanced: {
    database: {
      generateId: false,
    },
  },
  session: {
    additionalFields: {
      activeDepartmentId: {
        type: 'string',
        required: false,
        defaultValue: null,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const department = await db.query.departments.findFirst({
            columns: { id: true },
            where(fields, operators) {
              return operators.eq(fields.tlId, session.userId)
            },
          })

          return {
            data: {
              ...session,
              activeDepartmentId: department?.id ?? null,
            },
          }
        },
      },
    },
  },
  plugins: [tanstackStartCookies()],
})
