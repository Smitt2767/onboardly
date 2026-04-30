import { db } from '@/db/index'
import { internProfiles } from '@/db/schema/forms'
import {
  mergeAndRerankChunks,
  searchDocumentChunks,
  searchSkillChunks,
} from '@/features/learning/dal/rag'
import { getDepartmentById } from '@/features/setup/dal/departments'
import { getProviderKey } from '@/features/setup/dal/provider-keys'
import { createAIProvider } from '@/lib/ai/factory'
import { auth } from '@/lib/auth/auth'
import { MODEL_PROVIDER_MAP } from '@/lib/constants/enums'
import { redis } from '@/lib/redis/client'
import { decrypt } from '@/lib/utils/crypto'
import { GoogleGenAI } from '@google/genai'
import { createFileRoute } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'

const DAILY_TUTOR_LIMIT = 50

function sseEvent(data: object): string {
  return `data: ${JSON.stringify(data)}\n\n`
}

async function handleTutorSend(request: Request): Promise<Response> {
  // Auth
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return new Response(sseEvent({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  const user = session.user
  if (user.role !== 'intern') {
    return new Response(sseEvent({ error: 'forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  const departmentId = session.session.activeDepartmentId
  if (!departmentId) {
    return new Response(sseEvent({ error: 'no_department' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  // Parse body
  let body: {
    message: string
    skillId?: string
    skillName?: string
    history: Array<{ role: 'user' | 'model'; content: string }>
  }
  try {
    body = await request.json()
  } catch {
    return new Response(sseEvent({ error: 'invalid_request' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  if (!body.message || typeof body.message !== 'string' || body.message.trim().length === 0) {
    return new Response(sseEvent({ error: 'invalid_request' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  // Per-intern daily rate limit
  const profile = await db.query.internProfiles.findFirst({
    where: eq(internProfiles.userId, user.id),
    columns: { timezone: true },
  })
  const timezone = profile?.timezone ?? 'UTC'
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  const rateLimitKey = `tutor:rate:${user.id}:${dateStr}`
  const currentCount = (await redis.get<number>(rateLimitKey)) ?? 0

  if (currentCount >= DAILY_TUTOR_LIMIT) {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(
            sseEvent({
              error: 'rate_limited',
              messagesUsed: currentCount,
              limit: DAILY_TUTOR_LIMIT,
            }),
          ),
        )
        controller.close()
      },
    })
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  }

  // Load department config
  const deptResult = await getDepartmentById(departmentId)
  const department = deptResult?.data
  if (!department) {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(sseEvent({ error: 'ai_unavailable' })))
        controller.close()
      },
    })
    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    })
  }

  const { generationModel, embeddingModel, name: deptName } = department
  const [generationProvider] = MODEL_PROVIDER_MAP[generationModel]
  const [embeddingProvider] = MODEL_PROVIDER_MAP[embeddingModel]

  const [generationKey, embeddingKey] = await Promise.all([
    getProviderKey(departmentId, generationProvider),
    getProviderKey(departmentId, embeddingProvider),
  ])

  if (!generationKey || !embeddingKey) {
    console.error('[Tutor] Missing provider keys', {
      departmentId,
      generationProvider,
      embeddingProvider,
      hasGen: !!generationKey,
      hasEmb: !!embeddingKey,
    })
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(sseEvent({ error: 'ai_unavailable' })))
        controller.close()
      },
    })
    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    })
  }

  const embeddingApiKey = decrypt(embeddingKey.encryptedApiKey)
  const generationApiKey = decrypt(generationKey.encryptedApiKey)

  // RAG retrieval — no similarity floor for tutor; take the closest chunks regardless of score
  let ragContext = ''
  let chunksUsed: string[] = []
  try {
    const embeddingAI = createAIProvider(embeddingProvider, embeddingApiKey)
    if (embeddingAI.embed) {
      const embedding = await embeddingAI.embed(body.message, embeddingModel)

      const [skillResults, docResults] = await Promise.all([
        body.skillId ? searchSkillChunks(embedding, body.skillId, 5) : Promise.resolve([]),
        searchDocumentChunks(embedding, departmentId, 5, body.skillId && body.skillName ? 0.7 : -1),
      ])

      console.log(
        `[Tutor RAG] skill=${skillResults.length} doc=${docResults.length}`,
        docResults.map((c) => c.similarity.toFixed(3)),
      )

      const merged = mergeAndRerankChunks(skillResults, docResults, 5)
      if (merged.length > 0) {
        chunksUsed = merged.map((_, i) => `chunk_${i + 1}`)
        ragContext = merged
          .map(
            (c, i) => `--- Source ${i + 1} (relevance: ${c.similarity.toFixed(2)}) ---\n${c.text}`,
          )
          .join('\n\n')
      }
    }
  } catch (err) {
    console.error('[Tutor RAG Error]', err)
  }

  // Build prompts
  const systemPrompt = [
    `You are the AI tutor for ${deptName}. Your primary source of truth is the provided documentation context below.`,
    'Use the documentation context to answer questions. If the context covers the topic, answer from it.',
    'Only if the documentation context is completely empty or the topic is entirely absent from it, say: "I don\'t have that in the provided documentation — ask your Team Lead directly."',
    'Do not invent specific company processes, tool names, or internal conventions that are not in the documentation.',
    'Be concise, practical, and encouraging.',
    ragContext
      ? `\n## Documentation Context\n${ragContext}`
      : '\n## Documentation Context\nNo relevant documentation found for this query.',
    body.skillId && body.skillName
      ? `\nThe intern is currently inside the "${body.skillName}" skill. You MUST ONLY answer questions about "${body.skillName}" and its directly related concepts. If a question is clearly outside this topic, respond: "That's outside the scope of ${body.skillName} — ask your Team Lead for broader questions."`
      : '',
  ]
    .filter(Boolean)
    .join('\n')

  const historyContents = (body.history ?? []).slice(-6).map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  // Stream from Gemini
  const genai = new GoogleGenAI({ apiKey: generationApiKey })
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await genai.models.generateContentStream({
          model: generationModel,
          contents: [...historyContents, { role: 'user', parts: [{ text: body.message }] }],
          config: { systemInstruction: systemPrompt },
        })

        for await (const chunk of response) {
          const token = chunk.text ?? ''
          if (token) {
            controller.enqueue(encoder.encode(sseEvent({ token })))
          }
        }

        controller.enqueue(encoder.encode(sseEvent({ done: true, chunksUsed })))

        // Increment daily rate limit counter
        await redis.incr(rateLimitKey)
        await redis.expire(rateLimitKey, 25 * 60 * 60, 'NX')
      } catch (err) {
        console.error('[Tutor Stream Error]', err)
        controller.enqueue(encoder.encode(sseEvent({ error: 'ai_unavailable' })))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}

export const Route = createFileRoute('/api/tutor/send')({
  server: {
    handlers: {
      POST: ({ request }) => handleTutorSend(request),
    },
  },
})
