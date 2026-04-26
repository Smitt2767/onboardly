import { db } from '@/db/index'
import { cohorts, departmentMembers, inviteTokens } from '@/db/schema/cohorts'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getProviderKeysStatus } from '@/features/setup/dal/provider-keys'
import { env } from '@/lib/env/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, count, eq } from 'drizzle-orm'

export type SettingsData = {
  department: {
    name: string
    type: string
    description: string | null
    generationModel: string
    embeddingModel: string
  }
  providerKeys: {
    requiredProviders: string[]
    statuses: Record<string, { maskedKey: string; keyStatus: string; keyLastVerifiedAt: string | null }>
  }
  cohort: { id: string; name: string; startDate: string | null; internCount: number } | null
  inviteLink: { token: string; url: string; expiresAt: string | null } | null
}

export const getSettingsDataFn = createServerFn({ method: 'GET' })
  .middleware([
    rateLimitMiddleware('getSettingsData'),
    requireRoleMiddleware('team_lead'),
    requireDepartmentMiddleware(),
  ])
  .handler(async ({ context }): Promise<ApiSuccess<SettingsData>> => {
    const { departmentId } = context

    const [deptResult, keysResult] = await Promise.all([
      getDepartmentById(departmentId),
      getProviderKeysStatus(departmentId),
    ])

    const dept = deptResult.data
    if (!dept) throw AppError.notFound()

    const keys = keysResult.data

    const activeCohort = await db.query.cohorts.findFirst({
      where: and(eq(cohorts.departmentId, departmentId), eq(cohorts.status, 'active')),
    })

    let cohortData: SettingsData['cohort'] = null
    let inviteLinkData: SettingsData['inviteLink'] = null

    if (activeCohort) {
      const [internCountResult, token] = await Promise.all([
        db
          .select({ count: count() })
          .from(departmentMembers)
          .where(eq(departmentMembers.cohortId, activeCohort.id)),
        db.query.inviteTokens.findFirst({
          where: eq(inviteTokens.departmentId, departmentId),
        }),
      ])

      cohortData = {
        id: activeCohort.id,
        name: activeCohort.name,
        startDate: activeCohort.startDate?.toISOString() ?? null,
        internCount: internCountResult[0]?.count ?? 0,
      }

      if (token) {
        inviteLinkData = {
          token: token.token,
          url: new URL(`/join/${token.token}`, env.VITE_APP_URL).href,
          expiresAt: token.expiresAt?.toISOString() ?? null,
        }
      }
    }

    const providerStatuses: SettingsData['providerKeys']['statuses'] = {}
    if (keys) {
      for (const [provider, info] of Object.entries(keys.providerStatuses)) {
        providerStatuses[provider] = {
          maskedKey: info.maskedKey,
          keyStatus: info.keyStatus,
          keyLastVerifiedAt: info.keyLastVerifiedAt?.toISOString() ?? null,
        }
      }
    }

    return ok({
      department: {
        name: dept.name,
        type: dept.type,
        description: dept.description ?? null,
        generationModel: dept.generationModel,
        embeddingModel: dept.embeddingModel,
      },
      providerKeys: {
        requiredProviders: keys?.requiredProviders ?? [],
        statuses: providerStatuses,
      },
      cohort: cohortData,
      inviteLink: inviteLinkData,
    })
  })
