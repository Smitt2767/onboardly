import { db } from '@/db/index'
import { cohorts, departmentMembers } from '@/db/schema/cohorts'
import { taskSubmissions } from '@/db/schema/learning'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

export type ReviewItem = {
  submissionId: string
  internId: string
  internName: string
  skillId: string
  skillName: string
  submissionType: 'written' | 'code'
  writtenContent: string
  externalLink: string | null
  repoLink: string | null
  linkType: string | null
  attemptNumber: number
  status: 'pending_review' | 'approved' | 'changes_requested'
  submittedAt: string
  tlFeedback: string | null
}

const statusSchema = z.enum(['all', 'pending', 'approved', 'changes_requested']).optional()

export const getReviewsFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getReviews'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(z.object({ status: statusSchema }))
  .handler(async ({ data, context }): Promise<ApiSuccess<ReviewItem[]>> => {
    const { departmentId } = context
    const statusFilter = data.status ?? 'all'

    const cohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    if (!cohort) return ok([])

    const members = await db.query.departmentMembers.findMany({
      where: and(
        eq(departmentMembers.departmentId, departmentId),
        eq(departmentMembers.cohortId, cohort.id),
      ),
      with: { user: { columns: { id: true, role: true } } },
    })

    const internIds = members.filter((m) => m.user.role === 'intern').map((m) => m.userId)

    if (internIds.length === 0) return ok([])

    const dbStatusFilter =
      statusFilter === 'pending'
        ? 'pending_review'
        : statusFilter === 'approved'
          ? 'approved'
          : statusFilter === 'changes_requested'
            ? 'changes_requested'
            : null

    const subs = await db.query.taskSubmissions.findMany({
      where: dbStatusFilter
        ? and(inArray(taskSubmissions.internId, internIds), eq(taskSubmissions.status, dbStatusFilter))
        : inArray(taskSubmissions.internId, internIds),
      with: {
        intern: { columns: { id: true, name: true } },
        skill: { columns: { id: true, name: true } },
      },
      orderBy: (t, { desc }) => desc(t.submittedAt),
    })

    const items: ReviewItem[] = subs.map((s) => ({
      submissionId: s.id,
      internId: s.internId,
      internName: s.intern.name,
      skillId: s.skillId,
      skillName: s.skill.name,
      submissionType: s.submissionType as 'written' | 'code',
      writtenContent: s.writtenContent,
      externalLink: s.externalLink ?? null,
      repoLink: s.repoLink ?? null,
      linkType: s.linkType ?? null,
      attemptNumber: s.attemptNumber,
      status: s.status as 'pending_review' | 'approved' | 'changes_requested',
      submittedAt: s.submittedAt.toISOString(),
      tlFeedback: s.tlFeedback ?? null,
    }))

    // Pending first, then by submittedAt desc
    items.sort((a, b) => {
      if (a.status === 'pending_review' && b.status !== 'pending_review') return -1
      if (a.status !== 'pending_review' && b.status === 'pending_review') return 1
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    })

    return ok(items)
  })
