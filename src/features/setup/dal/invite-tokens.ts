import '@tanstack/react-start/server'
import { db } from '@/db/index'
import { inviteTokens } from '@/db/schema/cohorts'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'

export function generateInviteToken(): string {
  return randomBytes(32).toString('hex')
}

export async function insertInviteToken(data: {
  departmentId: string
  cohortId: string
  createdBy: string
  maxUses?: number
  expiresAt?: Date
}) {
  const token = generateInviteToken()

  const [row] = await db
    .insert(inviteTokens)
    .values({
      token,
      departmentId: data.departmentId,
      cohortId: data.cohortId,
      createdBy: data.createdBy,
      maxUses: data.maxUses ?? 10,
      expiresAt: data.expiresAt,
    })
    .returning({ id: inviteTokens.id, token: inviteTokens.token })

  return row
}

export async function getInviteTokenByDepartment(departmentId: string) {
  return db.query.inviteTokens.findFirst({
    where: eq(inviteTokens.departmentId, departmentId),
  })
}

export async function deleteInviteTokensByDepartment(departmentId: string) {
  await db.delete(inviteTokens).where(eq(inviteTokens.departmentId, departmentId))
}
