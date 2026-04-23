import { db } from '@/db/index'
import { getDepartmentMemberByUserAndDept } from '@/features/cohort/dal/cohorts'
import { inngest } from '@/lib/inngest/client'
import { AppError } from '@/lib/utils/error'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { insertCurriculumJob } from '../dal/curriculum-jobs'
import {
  getInternProfileByUserAndDept,
  getIntakeFormSchemaByDepartment,
  insertInternProfile,
} from '../dal/intake-form'
import { submitIntakeFormSchema } from '../schema/submit-intake-form'

export const submitIntakeFormFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('submitIntakeForm'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(submitIntakeFormSchema)
  .handler(async ({ data, context }) => {
    const { departmentId, user } = context

    const existing = await getInternProfileByUserAndDept(user.id, departmentId)
    if (existing) {
      throw AppError.badRequest('You have already submitted the intake form.')
    }

    const { data: schema } = await getIntakeFormSchemaByDepartment(departmentId)
    if (!schema) {
      throw AppError.notFound('Intake form not found for this department.')
    }

    const member = await getDepartmentMemberByUserAndDept(user.id, departmentId)
    if (!member) {
      throw AppError.badRequest('You are not a member of this department.')
    }

    const { job } = await db.transaction(async (tx) => {
      await insertInternProfile(
        {
          userId: user.id,
          departmentId,
          cohortId: member.cohortId,
          schemaId: schema.id,
          answers: data.answers,
          timezone: data.timezone,
        },
        tx,
      )

      const job = await insertCurriculumJob({ internId: user.id, cohortId: member.cohortId }, tx)

      return { job }
    })

    await inngest.send({
      name: 'curriculum/generate-outline',
      data: { internId: user.id, cohortId: member.cohortId, departmentId },
    })

    return ok({ jobId: job.id })
  })
