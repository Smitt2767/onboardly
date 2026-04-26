import { db } from '@/db/index'
import { dailyCheckIns } from '@/db/schema/progress'
import { internProfiles } from '@/db/schema/forms'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

function getInternLocalDateStr(timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

export const submitDailyCheckInFn = createServerFn({ method: 'POST' })
  .middleware([rateLimitMiddleware('submitDailyCheckIn'), requireRoleMiddleware('intern')])
  .inputValidator(
    z.object({
      mood: z.enum(['lost', 'getting_there', 'confident', 'flying']),
      blocker: z.string().max(500).optional(),
    }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<{ success: true }>> => {
    const { user } = context

    const internProfile = await db.query.internProfiles.findFirst({
      where: eq(internProfiles.userId, user.id),
      columns: { timezone: true },
    })
    const timezone = internProfile?.timezone ?? 'UTC'
    const dateStr = getInternLocalDateStr(timezone)

    await db
      .insert(dailyCheckIns)
      .values({
        internId: user.id,
        date: dateStr,
        mood: data.mood,
        blocker: data.blocker ?? null,
        consecutiveSkips: 0,
      })
      .onConflictDoNothing()

    return ok({ success: true })
  })
