import { insertSkillTreeGenerationJob } from '@/features/setup/dal/skill-tree-jobs'
import { inngest } from '@/lib/inngest/client'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const triggerSkillTreeGenerationFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('triggerSkillTreeGeneration'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ prompt: z.string().min(10).max(2000) }))
  .handler(async ({ data, context }) => {
    const { departmentId } = context

    const job = await insertSkillTreeGenerationJob({
      departmentId,
      prompt: data.prompt,
    })

    await inngest.send({
      name: 'skill-tree/generate',
      data: { jobId: job.id, departmentId },
    })

    return ok({ jobId: job.id })
  })
