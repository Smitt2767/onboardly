import { db } from '@/db/index'
import { dailyCheckIns } from '@/db/schema/progress'
import { internProfiles } from '@/db/schema/forms'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'

function getInternLocalDateStr(timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

export const skipDailyCheckInFn = createServerFn({ method: 'POST' })
  .middleware([rateLimitMiddleware('skipDailyCheckIn'), requireRoleMiddleware('intern')])
  .handler(async ({ context }): Promise<ApiSuccess<{ consecutiveSkips: number }>> => {
    const { user } = context

    const internProfile = await db.query.internProfiles.findFirst({
      where: eq(internProfiles.userId, user.id),
      columns: { timezone: true },
    })
    const timezone = internProfile?.timezone ?? 'UTC'
    const dateStr = getInternLocalDateStr(timezone)

    const latest = await db.query.dailyCheckIns.findFirst({
      where: eq(dailyCheckIns.internId, user.id),
      orderBy: [desc(dailyCheckIns.createdAt)],
      columns: { consecutiveSkips: true },
    })

    const newSkipCount = (latest?.consecutiveSkips ?? 0) + 1

    await db
      .insert(dailyCheckIns)
      .values({
        internId: user.id,
        date: dateStr,
        mood: null,
        blocker: null,
        consecutiveSkips: newSkipCount,
      })
      .onConflictDoNothing()

    return ok({ consecutiveSkips: newSkipCount })
  })
