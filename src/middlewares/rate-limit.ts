import { executeRateLimit } from '@/lib/redis/rate-limit.server'
import type { RateLimiterKey } from '@/lib/redis/rate-limit.server'
import { createMiddleware } from '@tanstack/react-start'

export function rateLimitMiddleware(limiter: RateLimiterKey) {
  return createMiddleware().server(async ({ next, request }) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1'
    await executeRateLimit({ data: { limiter, ip } })
    return next()
  })
}
