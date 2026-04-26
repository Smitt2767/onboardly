import { db } from '@/db/index'
import { users } from '@/db/schema/users'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export type UpdatedInternProfile = {
  id: string
  name: string
  email: string
}

export const updateInternProfileFn = createServerFn({ method: 'POST' })
  .middleware([rateLimitMiddleware('updateInternProfile'), requireRoleMiddleware('intern')])
  .inputValidator(z.object({ name: z.string().min(1).max(100) }))
  .handler(async ({ data, context }): Promise<ApiSuccess<UpdatedInternProfile>> => {
    const [updated] = await db
      .update(users)
      .set({ name: data.name })
      .where(eq(users.id, context.user.id))
      .returning({ id: users.id, name: users.name, email: users.email })

    return ok(updated)
  })
