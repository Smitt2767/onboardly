import {
  insertCurriculum,
  insertInternSkillProgressBatch,
} from '@/features/curriculum/dal/curriculum'
import {
  getCurriculumJobStatus,
  updateCurriculumJobProgress,
} from '@/features/setup/dal/curriculum-jobs'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getIntakeFormSchemaById, getInternProfileByCohort } from '@/features/setup/dal/intake-form'
import { getProviderKey } from '@/features/setup/dal/provider-keys'
import type { IntakeField } from '@/features/setup/schema/save-intake-form-schema'
import { getSkillTree } from '@/features/skills/dal/skills'
import { createAIProvider } from '@/lib/ai/factory'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { insertNotification } from '@/lib/dal/notifications'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { z } from 'zod'
import { inngest } from '../client'

// ─── Zod schema for AI output ────────────────────────────────────────────────

const CurriculumOutlineSchema = z.object({
  totalAvailableHours: z.number(),
  totalSkillHours: z.number(),
  pacingNote: z.string(),
  weeks: z.array(
    z.object({
      weekNumber: z.number(),
      theme: z.string(),
      weeklyGoal: z.string(),
      totalHoursThisWeek: z.number(),
      encouragement: z.string(),
      skills: z.array(
        z.object({
          skillId: z.string(),
          skillName: z.string(),
          priority: z.enum(['core', 'supplementary']),
          adjustedHours: z.number(),
          completionType: z.string(),
          personalizedNote: z.string(),
          dailyBreakdown: z.array(
            z.object({
              day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
              task: z.string(),
              durationMinutes: z.number().max(360),
            }),
          ),
        }),
      ),
    }),
  ),
  deferredSkills: z.array(
    z.object({
      skillName: z.string(),
      reason: z.string(),
    }),
  ),
})

type CurriculumOutline = z.infer<typeof CurriculumOutlineSchema>

// ─── Prompt builders ─────────────────────────────────────────────────────────

function buildProfilePromptBlock(
  answers: Record<string, string | string[]>,
  fields: IntakeField[],
): string {
  return fields
    .map((field) => {
      const answer = answers[field.id]
      if (!answer) return null
      const formatted = Array.isArray(answer) ? answer.join(', ') : answer
      return `${field.label}\nAnswer: ${formatted}\nContext for AI: ${field.aiHint}`
    })
    .filter(Boolean)
    .join('\n\n')
}

function extractSchedulingValues(
  answers: Record<string, string | string[]>,
  fields: IntakeField[],
): { hoursPerDay: number; onboardingWeeks: number } {
  let hoursPerDay = 3

  for (const field of fields) {
    if (field.type === 'radio' && field.schedulingRole === 'hours_per_day') {
      const raw = answers[field.id]
      if (raw && !Array.isArray(raw)) {
        const parsed = parseInt(raw, 10)
        if (!isNaN(parsed)) hoursPerDay = parsed
      }
    }
  }

  return { hoursPerDay, onboardingWeeks: 4 }
}

type SkillTreeRow = {
  id: string
  name: string
  colour: string
  position: number
  skills: Array<{
    id: string
    name: string
    description: string | null
    estimatedHours: string
    completionType: string
    tlNote: string | null
    position: number
  }>
}

function buildSkillTreePromptBlock(skillTree: SkillTreeRow[]): string {
  return skillTree
    .map((cat) => {
      const skillLines = cat.skills
        .map(
          (s) =>
            `  - [ID: ${s.id}] ${s.name} (${s.estimatedHours}h, ${s.completionType})` +
            (s.description ? `\n    Description: ${s.description}` : '') +
            (s.tlNote ? `\n    TL Note: ${s.tlNote}` : ''),
        )
        .join('\n')
      return `Category: ${cat.name}\n${skillLines}`
    })
    .join('\n\n')
}

function buildSystemPrompt(): string {
  return `You are a personalised curriculum planner for an intern onboarding platform.

Your job is to create a week-by-week learning curriculum for a new intern based on their profile, skills tree, and available time.

Rules you MUST follow:
- Never schedule more than hoursPerDay × 5 hours per week (Monday–Friday only, no weekends)
- Compress skills the intern already knows (mentioned in their profile). Expand and simplify unfamiliar ones.
- Defer skills that genuinely don't fit in the available time — provide a clear reason for each deferred skill.
- Never invent skills. Only use skill IDs and names from the provided skill tree.
- Reference the intern's specific worry (if any) in at least one encouragement message.`
}

function buildUserPrompt(params: {
  profileBlock: string
  skillTreeBlock: string
  totalAvailableHours: number
  totalSkillHours: number
  hoursPerDay: number
  onboardingWeeks: number
}): string {
  return `## Intern Profile

${params.profileBlock}

## Skill Tree

${params.skillTreeBlock}

## Schedule Parameters

- Hours per day: ${params.hoursPerDay}
- Onboarding weeks: ${params.onboardingWeeks}
- Total available hours: ${params.totalAvailableHours}
- Total skill hours in tree: ${params.totalSkillHours}`
}

// ─── Failure handler ──────────────────────────────────────────────────────────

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

// ─── Main function ────────────────────────────────────────────────────────────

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

    // Step 1: Fetch job + intern profile + skill tree
    const fetchedData = await step.run('fetch-data', async () => {
      const job = await getCurriculumJobStatus(internId, cohortId)
      if (!job) throw new NonRetriableError(`Curriculum job not found for intern ${internId}`)

      await updateCurriculumJobProgress(job.id, {
        status: 'processing',
        step: 'Loading your profile',
        progress: 10,
      })

      const profile = await getInternProfileByCohort(internId, cohortId)
      if (!profile) throw new NonRetriableError(`Intern profile not found for intern ${internId}`)

      const schema = await getIntakeFormSchemaById(profile.schemaId)
      if (!schema) throw new NonRetriableError(`Intake form schema not found`)

      const skillTreeResult = await getSkillTree(departmentId)
      const skillTree = skillTreeResult.data
      if (!skillTree || skillTree.length === 0) {
        throw new NonRetriableError(`No skill tree found for department ${departmentId}`)
      }

      return {
        jobId: job.id,
        profile: {
          answers: profile.answers as Record<string, string | string[]>,
          timezone: profile.timezone,
        },
        fields: schema.fields as IntakeField[],
        skillTree,
      }
    })

    // Step 2: Calculate schedule parameters
    const scheduleParams = await step.run('calculate-schedule', async () => {
      await updateCurriculumJobProgress(fetchedData.jobId, {
        step: 'Calculating your schedule',
        progress: 25,
      })

      const { hoursPerDay, onboardingWeeks } = extractSchedulingValues(
        fetchedData.profile.answers,
        fetchedData.fields,
      )

      const totalSkillHours = fetchedData.skillTree.reduce(
        (total, cat) =>
          total + cat.skills.reduce((sum, s) => sum + parseFloat(s.estimatedHours), 0),
        0,
      )

      const totalAvailableHours = hoursPerDay * 5 * onboardingWeeks

      return { hoursPerDay, onboardingWeeks, totalAvailableHours, totalSkillHours }
    })

    // Step 3: Call AI to generate curriculum outline
    const outline = await step.run('call-gemini', async () => {
      await updateCurriculumJobProgress(fetchedData.jobId, {
        step: 'AI is building your curriculum',
        progress: 60,
      })

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new NonRetriableError(`Department ${departmentId} not found`)

      const { generationModel } = department
      const [provider] = MODEL_PROVIDER_MAP[generationModel]
      if (!provider) throw new NonRetriableError(`No provider for model ${generationModel}`)

      const providerKey = await getProviderKey(departmentId, provider)
      if (!providerKey) throw new NonRetriableError(`No API key for provider ${provider}`)

      const apiKey = decrypt(providerKey.encryptedApiKey)
      const aiProvider = createAIProvider(provider, apiKey)
      if (!aiProvider.generate)
        throw new NonRetriableError(`Provider ${provider} does not support text generation`)

      const profileBlock = buildProfilePromptBlock(fetchedData.profile.answers, fetchedData.fields)
      const skillTreeBlock = buildSkillTreePromptBlock(fetchedData.skillTree)

      console.log({
        systemPrompt: buildSystemPrompt(),
        userPrompt: buildUserPrompt({
          profileBlock,
          skillTreeBlock,
          totalAvailableHours: scheduleParams.totalAvailableHours,
          totalSkillHours: scheduleParams.totalSkillHours,
          hoursPerDay: scheduleParams.hoursPerDay,
          onboardingWeeks: scheduleParams.onboardingWeeks,
        }),
      })

      const parsed = (await aiProvider.generate({
        systemPrompt: buildSystemPrompt(),
        userPrompt: buildUserPrompt({
          profileBlock,
          skillTreeBlock,
          totalAvailableHours: scheduleParams.totalAvailableHours,
          totalSkillHours: scheduleParams.totalSkillHours,
          hoursPerDay: scheduleParams.hoursPerDay,
          onboardingWeeks: scheduleParams.onboardingWeeks,
        }),
        model: generationModel,
        outputSchema: CurriculumOutlineSchema,
      })) as CurriculumOutline

      return parsed
    })

    // Step 4: Store curriculum + initialise skill progress rows
    await step.run('store-outline', async () => {
      await updateCurriculumJobProgress(fetchedData.jobId, {
        step: 'Saving your curriculum',
        progress: 90,
      })

      await insertCurriculum({
        internId,
        departmentId,
        cohortId,
        outline,
        skillTreeSnapshot: fetchedData.skillTree,
      })

      const progressRows = outline.weeks.flatMap((week) =>
        week.skills.map((skill) => ({
          internId,
          skillId: skill.skillId,
          weekNumber: week.weekNumber,
        })),
      )

      await insertInternSkillProgressBatch(progressRows)
    })

    // Step 5: Notify intern + mark job complete
    await step.run('notify', async () => {
      await insertNotification({
        userId: internId,
        message: 'Your personalised curriculum is ready! Time to start learning.',
        link: '/learn',
      })

      await updateCurriculumJobProgress(fetchedData.jobId, {
        status: 'complete',
        step: 'Complete',
        progress: 100,
      })
    })
  },
)
