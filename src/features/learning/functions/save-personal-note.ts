import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { savePersonalNote } from '../dal/notes'
import { savePersonalNoteSchema } from '../schema/save-personal-note'

export const savePersonalNoteFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('savePersonalNote'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(savePersonalNoteSchema)
  .handler(async ({ data, context }) => {
    await savePersonalNote(context.user.id, data.skillId, {
      content: data.content,
      isShared: data.isShared,
    })
    return ok({ ok: true })
  })
