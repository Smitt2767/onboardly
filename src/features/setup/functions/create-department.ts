import { Cache } from '@/cache/cache'
import { CacheTags } from '@/cache/tags'
import { db } from '@/db/index.server'
import { insertCohort, insertDepartmentMember } from '@/features/cohort/dal/cohorts.server'
import { auth } from '@/lib/auth/auth.server'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiResponse } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { insertDepartment } from '../dal/departments.server'
import { createDepartmentSchema } from '../schema/create-department'

export const createDepartmentFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('createDepartment'),
    requireRoleMiddleware('admin', 'team_lead'),
  ])
  .inputValidator(createDepartmentSchema)
  .handler(
    async ({
      data,
      context,
    }): Promise<ApiResponse<{ id: string; name: string; cohortId: string }>> => {
      const { department, cohort } = await db.transaction(async (tx) => {
        const department = await insertDepartment({ ...data, tlId: context.user.id }, tx)
        const cohort = await insertCohort({ departmentId: department.id, name: 'Cohort 1' }, tx)
        await insertDepartmentMember(
          { userId: context.user.id, departmentId: department.id, cohortId: cohort.id },
          tx,
        )
        return { department, cohort }
      })

      await Cache.invalidateByTag(CacheTags.department.all())

      await auth.api.updateSession({
        body: { activeDepartmentId: department.id },
        headers: getRequestHeaders(),
      })

      return ok({ id: department.id, name: department.name, cohortId: cohort.id })
    },
  )
