import { CacheKeys } from '@/cache/keys'
import { CACHE_TIMES } from '@/cache/constants'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getProviderKey } from '@/features/setup/dal/provider-keys'
import {
  getSkillTreeGenerationJobById,
  updateSkillTreeGenerationJob,
} from '@/features/setup/dal/skill-tree-jobs'
import { createAIProvider } from '@/lib/ai/factory'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { redis } from '@/lib/redis/client'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { z } from 'zod'
import { inngest } from '../client'

// ─── AI output schema ─────────────────────────────────────────────────────────

export const SkillTreeOutputSchema = z.object({
  categories: z.array(
    z.object({
      name: z.string(),
      colour: z.string(),
      skills: z.array(
        z.object({
          name: z.string(),
          description: z.string(),
          estimatedHours: z.number(),
          completionType: z.enum(['quiz', 'code', 'written', 'self_mark']),
        }),
      ),
    }),
  ),
})

export type GeneratedSkillTree = z.infer<typeof SkillTreeOutputSchema>

// ─── Prompts ──────────────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `You are an expert internship curriculum designer.
Generate a structured skill tree based on the team lead's description.

Rules:
- Group skills into logical categories (by technology, theme, or phase)
- Each category must have 3–8 skills
- Skills should progress from beginner to advanced within each category
- estimatedHours per skill: between 1 and 8
- completionType: use 'quiz' for conceptual knowledge, 'code' for practical builds, 'written' for reflective or design tasks, 'self_mark' for setup or configuration steps
- Colours: assign one distinct colour per category, chosen from ONLY these values:
  #6366f1  #8b5cf6  #10b981  #f59e0b  #ef4444  #3b82f6
- Do not repeat colours across categories`
}

// ─── Failure handler ──────────────────────────────────────────────────────────

export const skillTreeGenerateFailure = inngest.createFunction(
  {
    id: 'skill-tree-generate-failure',
    triggers: [{ event: 'inngest/function.failed' }],
  },
  async ({ event, step }) => {
    const fnId = event.data.function_id as string
    if (!fnId?.includes('skill-tree-generate')) return

    const originalEvent = event.data.event as {
      data: { jobId: string }
    }
    const { jobId } = originalEvent.data
    if (!jobId) return

    await step.run('mark-failed', async () => {
      await updateSkillTreeGenerationJob(jobId, {
        status: 'failed',
        errorMessage: (event.data.error as { message?: string })?.message ?? 'Unknown error',
      })
    })
  },
)

// ─── Main function ────────────────────────────────────────────────────────────

export const skillTreeGenerate = inngest.createFunction(
  {
    id: 'skill-tree-generate',
    retries: 3,
    triggers: [{ event: 'skill-tree/generate' }],
  },
  async ({ event, step }) => {
    const { jobId, departmentId } = event.data as {
      jobId: string
      departmentId: string
    }

    // Step 1: Load department config + provider key
    const fetchedData = await step.run('fetch-department', async () => {
      const job = await getSkillTreeGenerationJobById(jobId)
      if (!job) throw new NonRetriableError(`Skill tree job not found: ${jobId}`)

      await updateSkillTreeGenerationJob(jobId, {
        status: 'processing',
        step: 'Loading config',
        progress: 10,
      })

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new NonRetriableError(`Department not found: ${departmentId}`)

      const { generationModel } = department
      const [provider] = MODEL_PROVIDER_MAP[generationModel]
      if (!provider) throw new NonRetriableError(`No provider for model ${generationModel}`)

      const providerKey = await getProviderKey(departmentId, provider)
      if (!providerKey) throw new NonRetriableError(`No API key for provider ${provider}`)

      const apiKey = decrypt(providerKey.encryptedApiKey)

      return { prompt: job.prompt, generationModel, provider, apiKey }
    })

    // Step 2: Call AI
    const result = await step.run('call-ai', async () => {
      await updateSkillTreeGenerationJob(jobId, {
        step: 'AI is generating your skill tree…',
        progress: 60,
      })

      const aiProvider = createAIProvider(fetchedData.provider, fetchedData.apiKey)
      if (!aiProvider.generate)
        throw new NonRetriableError(`Provider ${fetchedData.provider} does not support generation`)

      const parsed = (await aiProvider.generate({
        systemPrompt: buildSystemPrompt(),
        userPrompt: fetchedData.prompt,
        model: fetchedData.generationModel,
        outputSchema: SkillTreeOutputSchema,
      })) as GeneratedSkillTree

      return parsed
    })

    // Step 3: Store in Redis + mark complete
    await step.run('store-result', async () => {
      await redis.set(
        CacheKeys.skillTreeGeneration.byDepartmentId(departmentId),
        JSON.stringify(result),
        { ex: CACHE_TIMES.oneHour },
      )

      await updateSkillTreeGenerationJob(jobId, {
        status: 'complete',
        step: 'Done',
        progress: 100,
      })
    })
  },
)
