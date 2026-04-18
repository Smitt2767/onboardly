import { Cache } from '@/cache/cache'
import { CacheKeys } from '@/cache/keys'
import { db } from '@/db/index'
import { departmentMembers } from '@/db/schema/cohorts'
import { users } from '@/db/schema/users'
import { getValidInviteToken } from '@/features/setup/dal/invite-tokens'
import { env as clientEnv } from '@/lib/env/client'
import { env } from '@/lib/env/server'
import { redis } from '@/lib/redis/client'
import '@tanstack/react-start/server'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { eq } from 'drizzle-orm'

type SignupDeptPayload = { departmentId: string; cohortId: string }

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
        defaultValue: 'team_lead',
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
        input: true,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-up/email') return

      const inviteToken = ctx.body?.inviteToken as string | undefined

      if (!inviteToken) return

      const record = await getValidInviteToken(inviteToken)

      if (!record) {
        throw new APIError('BAD_REQUEST', { message: 'Invalid invite token.' })
      }

      if (record.expiresAt && record.expiresAt < new Date()) {
        throw new APIError('BAD_REQUEST', { message: 'This invite link has expired.' })
      }

      const email = ctx.body?.email as string

      await Cache.set<SignupDeptPayload>(
        CacheKeys.signup.deptByEmail(email),
        { departmentId: record.departmentId, cohortId: record.cohortId },
        'thirtyMinutes',
      )
    }),
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const payload = await Cache.get<SignupDeptPayload>(
            CacheKeys.signup.deptByEmail(user.email),
          )
          if (!payload) return

          await Promise.all([
            db.insert(departmentMembers).values({
              userId: user.id,
              departmentId: payload.departmentId,
              cohortId: payload.cohortId,
            }),
            db.update(users).set({ role: 'intern' }).where(eq(users.id, user.id)),
          ])

          await Cache.invalidate(CacheKeys.signup.deptByEmail(user.email))
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const member = await db.query.departmentMembers.findFirst({
            columns: { departmentId: true },
            where(fields, operators) {
              return operators.eq(fields.userId, session.userId)
            },
          })

          return {
            data: {
              ...session,
              activeDepartmentId: member?.departmentId ?? null,
            },
          }
        },
      },
    },
  },
  plugins: [tanstackStartCookies()],
})
