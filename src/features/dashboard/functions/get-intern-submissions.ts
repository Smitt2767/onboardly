import { db } from '@/db/index'
import { taskSubmissions } from '@/db/schema/learning'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export type InternSubmission = {
  id: string
  skillId: string
  skillName: string
  submissionType: string
  submittedAt: string
  status: string
  attemptNumber: number
  externalLink: string | null
  repoLink: string | null
  tlFeedback: string | null
}

export const getInternSubmissionsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getInternSubmissions'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ internId: z.string() }))
  .handler(async ({ data }): Promise<ApiSuccess<InternSubmission[]>> => {
    const { internId } = data

    const subs = await db.query.taskSubmissions.findMany({
      where: eq(taskSubmissions.internId, internId),
      with: { skill: { columns: { name: true } } },
      orderBy: (t, { desc }) => desc(t.submittedAt),
    })

    const result: InternSubmission[] = subs.map((s) => ({
      id: s.id,
      skillId: s.skillId,
      skillName: s.skill.name,
      submissionType: s.submissionType,
      submittedAt: s.submittedAt.toISOString(),
      status: s.status,
      attemptNumber: s.attemptNumber,
      externalLink: s.externalLink ?? null,
      repoLink: s.repoLink ?? null,
      tlFeedback: s.tlFeedback ?? null,
    }))

    return ok(result)
  })
