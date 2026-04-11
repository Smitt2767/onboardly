import { AppError } from '@/lib/utils/error'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerOnlyFn } from '@tanstack/react-start'
import { Ratelimit } from '@upstash/ratelimit'
import { redis } from './client'

export const rateLimiters = {
  signup: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(2, '1m'),
    prefix: 'rl:signup',
  }),
  login: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:login',
  }),
}

export type RateLimiterKey = keyof typeof rateLimiters

export const executeRateLimit = createServerOnlyFn(
  async ({
    data,
  }: {
    data: { limiter: RateLimiterKey; ip: string }
  }): Promise<ApiSuccess<null>> => {
    const { success } = await rateLimiters[data.limiter].limit(data.ip)

    if (!success) {
      throw AppError.rateLimited()
    }

    return ok(null)
  },
)
