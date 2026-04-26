import { db } from '@/db/index'
import { tlInternNotes } from '@/db/schema/notes'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export type TlNoteResponse = {
  content: string
}

export const getInternTlNoteFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternTlNote'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<TlNoteResponse>> => {
    const { internId } = data
    const tlId = context.user.id

    const note = await db.query.tlInternNotes.findFirst({
      where: and(eq(tlInternNotes.tlId, tlId), eq(tlInternNotes.internId, internId)),
      columns: { content: true },
    })

    return ok({ content: note?.content ?? '' })
  })
