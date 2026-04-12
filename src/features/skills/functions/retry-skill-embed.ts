import { Cache } from '@/cache/cache'
import { CacheTags } from '@/cache/tags'
import { db } from '@/db/index.server'
import {
  deleteSkillChunksBySkillId,
  getSkillById,
  updateSkillEmbedStatus,
} from '@/features/skills/dal/skills.server'
import { inngest } from '@/lib/inngest/client.server'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const retrySkillEmbedFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('retrySkillEmbed'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ skillId: z.uuid() }))
  .handler(async ({ data, context }): Promise<ApiSuccess<{ skillId: string }>> => {
    const { skillId } = data
    const { departmentId } = context

    const skill = await getSkillById(skillId)
    if (!skill) throw AppError.notFound('Skill not found')
    if (skill.departmentId !== departmentId) throw AppError.forbidden('Access denied')
    if (skill.embedStatus !== 'failed')
      throw AppError.badRequest('Only failed skills can be retried')

    await deleteSkillChunksBySkillId(db, skillId)

    await updateSkillEmbedStatus(skillId, {
      embedStatus: 'pending',
      embedStep: 'Queued for retry',
    })

    await Cache.invalidateByTag(CacheTags.skillTree.byDepartmentId(departmentId))

    await inngest.send({
      name: 'skill/embed',
      data: { skillId, departmentId },
    })

    return ok({ skillId })
  })
