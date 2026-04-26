import { db } from '@/db/index'
import { accounts } from '@/db/schema/accounts'
import { requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { AppError } from '@/lib/utils/error'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { hashPassword, verifyPassword } from 'better-auth/crypto'
import { z } from 'zod'

export const changeInternPasswordFn = createServerFn({ method: 'POST' })
  .middleware([rateLimitMiddleware('changeInternPassword'), requireRoleMiddleware('intern')])
  .inputValidator(
    z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8),
    }),
  )
  .handler(async ({ data, context }): Promise<ApiSuccess<null>> => {
    const account = await db.query.accounts.findFirst({
      where: and(eq(accounts.userId, context.user.id), eq(accounts.providerId, 'credential')),
      columns: { id: true, password: true },
    })

    if (!account?.password) {
      throw AppError.badRequest('No credential account found.')
    }

    const valid = await verifyPassword({ hash: account.password, password: data.currentPassword })

    if (!valid) {
      throw AppError.badRequest('Current password is incorrect')
    }

    const hashed = await hashPassword(data.newPassword)

    await db
      .update(accounts)
      .set({ password: hashed })
      .where(eq(accounts.id, account.id))

    return ok(null)
  })
