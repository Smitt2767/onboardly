import { db } from '@/db/index'
import { tlInternNotes } from '@/db/schema/notes'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export const saveInternTlNoteFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveInternTlNote'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string(), content: z.string() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ saved: true }>> => {
    const { internId, content } = data
    const tlId = context.user.id
    const { departmentId } = context

    const existing = await db.query.tlInternNotes.findFirst({
      where: and(eq(tlInternNotes.tlId, tlId), eq(tlInternNotes.internId, internId)),
    })

    if (existing) {
      await db
        .update(tlInternNotes)
        .set({ content, updatedAt: new Date() })
        .where(and(eq(tlInternNotes.tlId, tlId), eq(tlInternNotes.internId, internId)))
    } else {
      await db.insert(tlInternNotes).values({ tlId, internId, departmentId, content })
    }

    return ok({ saved: true })
  })
