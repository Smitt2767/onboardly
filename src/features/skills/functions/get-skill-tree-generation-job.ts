import { CacheKeys } from '@/cache/keys'
import { getSkillTreeGenerationJobById } from '@/features/setup/dal/skill-tree-jobs'
import type { GeneratedSkillTree } from '@/lib/inngest/functions/skill-tree-generate'
import { redis } from '@/lib/redis/client'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const getSkillTreeGenerationJobFn = createServerFn({ method: 'GET' })
  .middleware([requireRoleMiddleware('admin', 'team_lead'), requireDepartmentMiddleware()])
  .inputValidator(z.object({ jobId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { departmentId } = context

    const job = await getSkillTreeGenerationJobById(data.jobId)
    if (!job || job.departmentId !== departmentId) {
      return ok({ job: null, result: null })
    }

    if (job.status === 'complete') {
      const result = await redis.get<GeneratedSkillTree>(
        CacheKeys.skillTreeGeneration.byDepartmentId(departmentId),
      )
      return ok({ job, result: result ?? null })
    }

    return ok({ job, result: null })
  })
