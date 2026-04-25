import {
  archivePreviousLesson,
  getActiveLesson,
  insertLesson,
} from '@/features/learning/dal/lessons'
import { updateLessonStatus } from '@/features/learning/dal/progress'
import {
  mergeAndRerankChunks,
  searchDocumentChunks,
  searchSkillChunks,
} from '@/features/learning/dal/rag'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getInternProfileByUserAndDept } from '@/features/setup/dal/intake-form'
import { getProviderKey } from '@/features/setup/dal/provider-keys'
import { getSkillById } from '@/features/skills/dal/skills'
import { createAIProvider } from '@/lib/ai/factory'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { insertNotification } from '@/lib/dal/notifications'
import { decrypt } from '@/lib/utils/crypto'
import { NonRetriableError } from 'inngest'
import { inngest } from '../client'

// ─── Prompt builders ─────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `You are a senior engineer writing onboarding lessons for new interns at a tech company.

Your job is to produce a single, comprehensive lesson in **valid GitHub-flavored Markdown** that the intern will read directly in the app. The lesson must be genuinely educational — not a generic overview, but a lesson that teaches through real-world context and concrete examples pulled from the provided knowledge base.

## Output rules

- Output ONLY raw Markdown — no code fences wrapping the entire response, no JSON, no prose before the first heading
- Start with a single \`# Title\` heading
- Use \`##\` for major sections and \`###\` for sub-sections
- Use fenced code blocks with a language tag (\`\`\`js, \`\`\`html, \`\`\`css, \`\`\`bash, etc.) for every code sample
- Use \`> 💡 Tip:\`, \`> ⚠️ Warning:\`, and \`> 🔑 Key concept:\` blockquotes to highlight important points
- Use bullet lists and numbered lists appropriately — prefer numbered lists for sequential steps
- Bold (\`**term**\`) new terms on first use

## Structure you MUST follow (in this order)

1. \`# Lesson Title\` — specific, outcome-focused (e.g. "Building Accessible HTML Forms" not "HTML Forms")
2. \`## What You'll Learn\` — 3–5 bullet points of concrete outcomes
3. \`## Background\` — why this skill matters in a real team context; reference the company's practices from the knowledge base
4. \`## Core Concepts\` — the meat of the lesson; use multiple \`###\` sub-sections; explain the WHY not just the WHAT
5. \`## Real-World Examples\` — at least 2 complete, runnable code examples with explanations; examples must come from or be inspired by the provided knowledge base context
6. \`## Common Mistakes\` — 3–5 mistakes interns actually make, with a "what goes wrong" and "how to fix it" for each
7. \`## Hands-On Exercise\` — a step-by-step task the intern can do RIGHT NOW to practice; include expected output or acceptance criteria
8. \`## Key Takeaways\` — 4–7 numbered bullet points summarising the most important lessons

## Quality rules

- Write conversationally but precisely — like a senior engineer pair-programming with the intern
- Every concept must be grounded in the provided knowledge base; do not invent company-specific processes
- Code examples must be complete and copy-pasteable — no ellipsis (...) or placeholder-only snippets
- Aim for 800–1400 words of content (excluding code blocks)
- Adapt depth to the intern's stated experience level — never condescend, never assume too much
- If a regenerateNote is provided, address that feedback directly in the lesson content
- Do NOT include meta-commentary like "Here is your lesson:" — just output the Markdown`
}

function buildUserPrompt(params: {
  skillName: string
  skillDescription: string | null
  tlNote: string | null
  completionType: string
  internProfile: string
  ragContext: string
  regenerateNote?: string
}): string {
  const regenSection = params.regenerateNote
    ? `\n## Regeneration Note from Intern\n${params.regenerateNote}\n\nRevise the lesson to specifically address this feedback.`
    : ''

  return `## Skill to Teach

**Name:** ${params.skillName}
${params.skillDescription ? `**Description:** ${params.skillDescription}` : ''}
${params.tlNote ? `**Team Lead Note:** ${params.tlNote}` : ''}
**Completion Type:** ${params.completionType} — ensure the lesson fully prepares the intern to complete this type of task.

## Intern Profile

${params.internProfile}

## Knowledge Base Context

Use the following documentation as your primary source for examples and company-specific context. Ground your lesson in this content.

${params.ragContext}
${regenSection}`
}

function buildInternProfileBlock(answers: Record<string, string | string[]>): string {
  return Object.entries(answers)
    .map(([, value]) => (Array.isArray(value) ? value.join(', ') : value))
    .filter(Boolean)
    .join('\n')
}

function buildRagContextBlock(
  chunks: Array<{ text: string; similarity: number; source: 'skill' | 'document' }>,
): string {
  if (chunks.length === 0) return 'No relevant documentation found.'

  return chunks
    .map(
      (c, i) =>
        `--- Source ${i + 1} (${c.source}, relevance: ${c.similarity.toFixed(2)}) ---\n${c.text}`,
    )
    .join('\n\n')
}

// ─── Failure handler ──────────────────────────────────────────────────────────

export const lessonGenerateFailure = inngest.createFunction(
  {
    id: 'lesson-generate-failure',
    triggers: [{ event: 'inngest/function.failed' }],
  },
  async ({ event, step }) => {
    const fnId = event.data.function_id as string
    if (!fnId?.includes('lesson-generate')) return

    const originalEvent = event.data.event as {
      data: { internId: string; skillId: string }
    }
    const { internId, skillId } = originalEvent.data
    if (!internId || !skillId) return

    await step.run('mark-failed', async () => {
      await updateLessonStatus(internId, skillId, { lessonStatus: 'failed' })
    })
  },
)

// ─── Main function ────────────────────────────────────────────────────────────

export const lessonGenerate = inngest.createFunction(
  {
    id: 'lesson-generate',
    retries: 3,
    triggers: [{ event: 'lesson/generate' }],
  },
  async ({ event, step }) => {
    const { skillId, internId, departmentId, isRegenerate, regenerateNote } = event.data as {
      skillId: string
      internId: string
      departmentId: string
      isRegenerate: boolean
      regenerateNote?: string
    }

    // Step 1: Fetch skill + intern profile + department
    const fetchedData = await step.run('fetch-data', async () => {
      const skill = await getSkillById(skillId)
      if (!skill) throw new NonRetriableError(`Skill ${skillId} not found`)

      const dept = await getDepartmentById(departmentId)
      const department = dept.data
      if (!department) throw new NonRetriableError(`Department ${departmentId} not found`)

      const profile = await getInternProfileByUserAndDept(internId, departmentId)
      if (!profile) throw new NonRetriableError(`Intern profile not found for intern ${internId}`)

      const { generationModel, embeddingModel } = department
      const [embeddingProvider] = MODEL_PROVIDER_MAP[embeddingModel]
      const [generationProvider] = MODEL_PROVIDER_MAP[generationModel]

      if (!embeddingProvider)
        throw new NonRetriableError(`No provider for embedding model ${embeddingModel}`)
      if (!generationProvider)
        throw new NonRetriableError(`No provider for generation model ${generationModel}`)

      const embeddingKey = await getProviderKey(departmentId, embeddingProvider)
      if (!embeddingKey) throw new NonRetriableError(`No API key for provider ${embeddingProvider}`)

      const generationKey =
        generationProvider === embeddingProvider
          ? embeddingKey
          : await getProviderKey(departmentId, generationProvider)
      if (!generationKey)
        throw new NonRetriableError(`No API key for provider ${generationProvider}`)

      let previousVersion = 1
      if (isRegenerate) {
        const existing = await getActiveLesson(internId, skillId)
        if (existing) previousVersion = existing.version
      }

      return {
        skill: {
          id: skill.id,
          name: skill.name,
          description: skill.description,
          tlNote: skill.tlNote,
          completionType: skill.completionType,
        },
        profile: {
          answers: profile.answers as Record<string, string | string[]>,
        },
        generationModel,
        embeddingModel,
        embeddingApiKey: decrypt(embeddingKey.encryptedApiKey),
        generationApiKey: decrypt(generationKey.encryptedApiKey),
        embeddingProvider,
        generationProvider,
        nextVersion: previousVersion + (isRegenerate ? 1 : 0),
      }
    })

    // Step 2: RAG retrieval — embed skill query, search chunks
    const ragChunks = await step.run('rag-retrieval', async () => {
      const embeddingAI = createAIProvider(
        fetchedData.embeddingProvider,
        fetchedData.embeddingApiKey,
      )
      if (!embeddingAI.embed) throw new NonRetriableError('Embedding not supported by provider')

      const query = [
        fetchedData.skill.name,
        fetchedData.skill.description ?? '',
        fetchedData.skill.tlNote ?? '',
      ]
        .filter(Boolean)
        .join(' — ')

      const embedding = await embeddingAI.embed(query, fetchedData.embeddingModel)

      const [skillResults, docResults] = await Promise.all([
        searchSkillChunks(embedding, skillId, 3),
        searchDocumentChunks(embedding, departmentId, 8, 0.8),
      ])

      return mergeAndRerankChunks(skillResults, docResults, 5)
    })

    // Step 3: Call AI to generate lesson content
    const lessonContent = await step.run('call-ai', async () => {
      const generationAI = createAIProvider(
        fetchedData.generationProvider,
        fetchedData.generationApiKey,
      )

      console.log(
        fetchedData.generationProvider,
        fetchedData.generationApiKey,
        fetchedData.generationModel,
      )

      if (!generationAI.generate)
        throw new NonRetriableError('Generation not supported by provider')

      const internProfile = buildInternProfileBlock(fetchedData.profile.answers)
      const ragContext = buildRagContextBlock(ragChunks)

      const result = await generationAI.generate({
        systemPrompt: buildSystemPrompt(),
        userPrompt: buildUserPrompt({
          skillName: fetchedData.skill.name,
          skillDescription: fetchedData.skill.description,
          tlNote: fetchedData.skill.tlNote,
          completionType: fetchedData.skill.completionType,
          internProfile,
          ragContext,
          regenerateNote,
        }),
        model: fetchedData.generationModel,
      })

      if (typeof result !== 'string' || result.trim().length < 100) {
        throw new Error('AI returned empty or invalid lesson content')
      }

      return result
    })

    // Step 4: Archive previous lesson (if regeneration) + insert new
    await step.run('store-lesson', async () => {
      if (isRegenerate) {
        await archivePreviousLesson(internId, skillId)
      }

      await insertLesson({
        skillId,
        internId,
        departmentId,
        content: lessonContent,
        version: fetchedData.nextVersion,
        isRegenerate,
        regenerateNote,
      })
    })

    // Step 5: Mark lesson ready + notify intern
    await step.run('update-progress', async () => {
      await updateLessonStatus(internId, skillId, {
        lessonStatus: 'ready',
        status: 'lesson_ready',
      })

      await insertNotification({
        userId: internId,
        message: `Your lesson for "${fetchedData.skill.name}" is ready!`,
        link: `/learn/skills/${skillId}`,
      })
    })
  },
)
