import { getActiveLesson } from '@/features/learning/dal/lessons'
import { updateQuizStatus } from '@/features/learning/dal/progress'
import {
  mergeAndRerankChunks,
  searchDocumentChunks,
  searchSkillChunks,
} from '@/features/learning/dal/rag'
import type { QuizQuestion } from '@/features/learning/dal/quizzes'
import { insertQuiz } from '@/features/learning/dal/quizzes'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getProviderKey } from '@/features/setup/dal/provider-keys'
import { getSkillById } from '@/features/skills/dal/skills'
import { createAIProvider } from '@/lib/ai/factory'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { insertNotification } from '@/lib/dal/notifications'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { z } from 'zod'
import { inngest } from '../client'

// ─── Output schema ────────────────────────────────────────────────────────────

const quizOutputSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.number(),
        question: z.string(),
        options: z.array(z.string()).length(4),
        correctIndex: z.number().min(0).max(3),
        explanation: z.string(),
        topic: z.string(),
      }),
    )
    .length(10),
})

// ─── Prompt builders ──────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `You are an expert quiz writer creating multiple-choice assessments for tech interns.

Generate exactly 10 multiple-choice questions that test deep understanding of the skill, not just surface recall.

Each question must:
- Have exactly 4 answer options (options array)
- Have one unambiguously correct answer (correctIndex: 0–3)
- Include a brief explanation of why the correct answer is right
- Be tagged with a topic area (topic field)
- Be sequentially numbered starting from 1 (id field)

Quality rules:
- Test understanding and application, not just memorization
- Distractors (wrong answers) must be plausible, not obviously wrong
- Spread questions across different sub-topics — no clustering
- If weak areas are provided, include at least 3 questions targeting those areas
- Return ONLY the JSON object matching the schema — no prose, no markdown wrapping`
}

function buildUserPrompt(params: {
  skillName: string
  skillDescription: string | null
  tlNote: string | null
  ragContext: string
  lessonContent: string | null
  weakAreas: string[]
}): string {
  const weakAreaSection =
    params.weakAreas.length > 0
      ? `\n## Areas to Focus On (intern struggled with these)\n${params.weakAreas.join(', ')}\nInclude at least 3 questions targeting these weak areas.\n`
      : ''

  const lessonSection = params.lessonContent
    ? `\n## Lesson Content (primary source for questions)\n\n${params.lessonContent.slice(0, 3000)}\n`
    : ''

  return `## Skill Being Assessed

**Name:** ${params.skillName}
${params.skillDescription ? `**Description:** ${params.skillDescription}` : ''}
${params.tlNote ? `**Team Lead Note:** ${params.tlNote}` : ''}
${weakAreaSection}
## Knowledge Base Context

${params.ragContext}
${lessonSection}
Generate 10 questions that comprehensively assess mastery of this skill.`
}

// ─── Failure handler ──────────────────────────────────────────────────────────

export const quizGenerateFailure = inngest.createFunction(
  {
    id: 'quiz-generate-failure',
    triggers: [{ event: 'inngest/function.failed' }],
  },
  async ({ event, step }) => {
    const fnId = event.data.function_id as string
    if (!fnId?.includes('quiz-generate')) return

    const originalEvent = event.data.event as {
      data: { internId: string; skillId: string }
    }
    const { internId, skillId } = originalEvent.data
    if (!internId || !skillId) return

    await step.run('mark-failed', async () => {
      await updateQuizStatus(internId, skillId, { quizStatus: 'failed' })
    })
  },
)

// ─── Main function ────────────────────────────────────────────────────────────

export const quizGenerate = inngest.createFunction(
  {
    id: 'quiz-generate',
    retries: 3,
    triggers: [{ event: 'quiz/generate' }],
  },
  async ({ event, step }) => {
    const { skillId, internId, departmentId, isRetry, previousQuizId, weakAreas } = event.data as {
      skillId: string
      internId: string
      departmentId: string
      isRetry: boolean
      previousQuizId?: string
      weakAreas: string[]
    }

    // Step 1: Fetch skill + department + lesson content
    const fetchedData = await step.run('fetch-data', async () => {
      const skill = await getSkillById(skillId)
      if (!skill) throw new NonRetriableError(`Skill ${skillId} not found`)

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new NonRetriableError(`Department ${departmentId} not found`)

      const { generationModel, embeddingModel } = department
      const [embeddingProvider] = MODEL_PROVIDER_MAP[embeddingModel]
      const [generationProvider] = MODEL_PROVIDER_MAP[generationModel]

      if (!embeddingProvider) throw new NonRetriableError('No provider for embedding model')
      if (!generationProvider) throw new NonRetriableError('No provider for generation model')

      const embeddingKey = await getProviderKey(departmentId, embeddingProvider)
      if (!embeddingKey) throw new NonRetriableError(`No API key for provider ${embeddingProvider}`)

      const generationKey =
        generationProvider === embeddingProvider
          ? embeddingKey
          : await getProviderKey(departmentId, generationProvider)
      if (!generationKey)
        throw new NonRetriableError(`No API key for provider ${generationProvider}`)

      const lesson = await getActiveLesson(internId, skillId)

      return {
        skill: {
          id: skill.id,
          name: skill.name,
          description: skill.description,
          tlNote: skill.tlNote,
        },
        lessonContent: lesson?.content ?? null,
        generationModel,
        embeddingModel,
        embeddingApiKey: decrypt(embeddingKey.encryptedApiKey),
        generationApiKey: decrypt(generationKey.encryptedApiKey),
        embeddingProvider,
        generationProvider,
      }
    })

    // Step 2: RAG retrieval
    const ragChunks = await step.run('rag-retrieval', async () => {
      const embeddingAI = createAIProvider(
        fetchedData.embeddingProvider,
        fetchedData.embeddingApiKey,
      )
      if (!embeddingAI.embed) throw new NonRetriableError('Embedding not supported by provider')

      const query = [fetchedData.skill.name, fetchedData.skill.description ?? '']
        .filter(Boolean)
        .join(' — ')
      const embedding = await embeddingAI.embed(query, fetchedData.embeddingModel)

      const [skillResults, docResults] = await Promise.all([
        searchSkillChunks(embedding, skillId, 3),
        searchDocumentChunks(embedding, departmentId, 5, 0.8),
      ])

      return mergeAndRerankChunks(skillResults, docResults, 5)
    })

    // Step 3: AI generates quiz questions
    const quizQuestions = await step.run('call-ai', async () => {
      const generationAI = createAIProvider(
        fetchedData.generationProvider,
        fetchedData.generationApiKey,
      )
      if (!generationAI.generate)
        throw new NonRetriableError('Generation not supported by provider')

      const ragContext = ragChunks
        .map(
          (c, i) =>
            `--- Source ${i + 1} (${c.source}, relevance: ${c.similarity.toFixed(2)}) ---\n${c.text}`,
        )
        .join('\n\n')

      const result = await generationAI.generate({
        systemPrompt: buildSystemPrompt(),
        userPrompt: buildUserPrompt({
          skillName: fetchedData.skill.name,
          skillDescription: fetchedData.skill.description,
          tlNote: fetchedData.skill.tlNote,
          ragContext,
          lessonContent: fetchedData.lessonContent,
          weakAreas,
        }),
        model: fetchedData.generationModel,
        outputSchema: quizOutputSchema,
      })

      if (typeof result === 'string') {
        throw new Error('AI returned string instead of structured quiz output')
      }

      return (result as z.infer<typeof quizOutputSchema>).questions as QuizQuestion[]
    })

    // Step 4: Store quiz
    await step.run('store-quiz', async () => {
      await insertQuiz({
        skillId,
        internId,
        departmentId,
        questions: quizQuestions,
        isRetry,
        previousQuizId,
        weakAreas,
      })
    })

    // Step 5: Update status + notify intern
    await step.run('update-progress', async () => {
      await updateQuizStatus(internId, skillId, { quizStatus: 'ready' })

      await insertNotification({
        userId: internId,
        message: `Your quiz for "${fetchedData.skill.name}" is ready!`,
        link: `/learn/skills/${skillId}`,
      })
    })
  },
)
