import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getPersonalNote } from '../dal/notes'

export const getPersonalNoteFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getPersonalNote'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ skillId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const note = await getPersonalNote(context.user.id, data.skillId)
    return ok({
      note: note ? { content: note.content, isShared: note.isShared } : null,
    })
  })
