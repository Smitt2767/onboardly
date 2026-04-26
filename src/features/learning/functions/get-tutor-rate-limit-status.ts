import { internProfiles } from '@/db/schema/forms'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { redis } from '@/lib/redis/client'
import { db } from '@/db/index'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'

const DAILY_TUTOR_LIMIT = 50

export type TutorRateLimitStatus = {
  messagesUsed: number
  limit: number
  remaining: number
  resetsAt: string
}

export const getTutorRateLimitStatusFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getTutorRateLimit'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<TutorRateLimitStatus>> => {
    const { user } = context

    const profile = await db.query.internProfiles.findFirst({
      where: eq(internProfiles.userId, user.id),
      columns: { timezone: true },
    })
    const timezone = profile?.timezone ?? 'UTC'

    const dateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())

    const rateLimitKey = `tutor:rate:${user.id}:${dateStr}`
    const used = (await redis.get<number>(rateLimitKey)) ?? 0
    const messagesUsed = Math.min(used, DAILY_TUTOR_LIMIT)

    // Midnight in intern's timezone
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const midnightStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(tomorrow)
    const resetsAt = new Date(`${midnightStr}T00:00:00`).toISOString()

    return ok({
      messagesUsed,
      limit: DAILY_TUTOR_LIMIT,
      remaining: Math.max(0, DAILY_TUTOR_LIMIT - messagesUsed),
      resetsAt,
    })
  })
