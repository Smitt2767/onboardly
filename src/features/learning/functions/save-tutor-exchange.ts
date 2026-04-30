import { db } from '@/db/index'
import { tutorMessages } from '@/db/schema/notes'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const saveTutorExchangeSchema = z.object({
  userMessage: z.string().min(1).max(2000),
  aiResponse: z.string().min(1),
  skillId: z.string().uuid().optional(),
  chunksUsed: z.array(z.string()),
  tokensUsed: z.number().optional(),
})

export const saveTutorExchangeFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveTutorExchange'),
    requireRoleMiddleware('intern'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(saveTutorExchangeSchema)
  .handler(async ({ data, context }): Promise<ApiSuccess<null>> => {
    const { departmentId, user } = context

    const userTs = new Date()
    const modelTs = new Date(userTs.getTime() + 1)

    await db.insert(tutorMessages).values([
      {
        internId: user.id,
        departmentId,
        skillId: data.skillId ?? null,
        role: 'user',
        content: data.userMessage,
        chunksUsed: data.chunksUsed,
        tokensUsed: data.tokensUsed ?? null,
        createdAt: userTs,
      },
      {
        internId: user.id,
        departmentId,
        skillId: data.skillId ?? null,
        role: 'model',
        content: data.aiResponse,
        chunksUsed: data.chunksUsed,
        tokensUsed: data.tokensUsed ?? null,
        createdAt: modelTs,
      },
    ])

    return ok(null)
  })
