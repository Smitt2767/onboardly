import { getCurriculumJobStatus, updateCurriculumJobProgress } from '@/features/setup/dal/curriculum-jobs'
import { NonRetriableError } from 'inngest'
import { inngest } from '../client'

export const curriculumGenerateFailure = inngest.createFunction(
  {
    id: 'curriculum-generate-failure',
    triggers: [{ event: 'inngest/function.failed' }],
  },
  async ({ event, step }) => {
    const fnId = event.data.function_id as string
    if (!fnId?.includes('curriculum-generate')) return

    const originalEvent = event.data.event as {
      data: { internId: string; cohortId: string }
    }
    const { internId, cohortId } = originalEvent.data
    if (!internId || !cohortId) return

    await step.run('mark-failed', async () => {
      const job = await getCurriculumJobStatus(internId, cohortId)
      if (!job) return

      await updateCurriculumJobProgress(job.id, {
        status: 'failed',
        step: `Failed: ${(event.data.error as { message?: string })?.message ?? 'Unknown error'}`,
      })
    })
  },
)

export const curriculumGenerate = inngest.createFunction(
  {
    id: 'curriculum-generate',
    retries: 3,
    triggers: [{ event: 'curriculum/generate-outline' }],
  },
  async ({ event, step }) => {
    const { internId, cohortId, departmentId } = event.data as {
      internId: string
      cohortId: string
      departmentId: string
    }

    const job = await step.run('fetch-job', async () => {
      const found = await getCurriculumJobStatus(internId, cohortId)
      if (!found) throw new NonRetriableError(`Curriculum job not found for intern ${internId}`)

      await updateCurriculumJobProgress(found.id, {
        status: 'processing',
        step: 'Loading your profile',
        progress: 10,
      })

      return found
    })

    await step.run('calculate-schedule', async () => {
      await updateCurriculumJobProgress(job.id, {
        step: 'Calculating your schedule',
        progress: 25,
      })
    })

    await step.run('generate-outline', async () => {
      await updateCurriculumJobProgress(job.id, {
        step: 'AI building your curriculum outline',
        progress: 60,
      })

      // TODO: implement AI curriculum generation
      throw new NonRetriableError(
        `Curriculum generation not yet implemented for department ${departmentId}`,
      )
    })
  },
)
