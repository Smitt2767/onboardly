import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    DATABASE_URL: z.url(),
    UPSTASH_REDIS_REST_URL: z.url(),
    UPSTASH_REDIS_REST_TOKEN: z.string(),
    BETTER_AUTH_SECRET: z.string(),
    ENCRYPTION_SECRET: z
      .string()
      .regex(/^[0-9a-f]{64}$/, 'Must be a 64-char hex string (32 bytes)'),
    INNGEST_EVENT_KEY: z.string().optional(),
    INNGEST_SIGNING_KEY: z.string().optional(),
    NETLIFY_SITE_ID: z.string().optional(),
    NETLIFY_TOKEN: z.string().optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
})
