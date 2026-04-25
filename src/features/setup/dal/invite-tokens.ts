import '@tanstack/react-start/server'
import { db } from '@/db/index'
import { departments } from '@/db/schema/departments'
import { inviteTokens } from '@/db/schema/cohorts'
import { users } from '@/db/schema/users'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'

export function generateInviteToken(): string {
  return randomBytes(32).toString('hex')
}

export async function insertInviteToken(data: {
  departmentId: string
  cohortId: string
  createdBy: string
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

export async function getValidInviteToken(token: string) {
  return db
    .select({
      id: inviteTokens.id,
      token: inviteTokens.token,
      departmentId: inviteTokens.departmentId,
      cohortId: inviteTokens.cohortId,
      expiresAt: inviteTokens.expiresAt,
      departmentName: departments.name,
      departmentType: departments.type,
      tlName: users.name,
    })
    .from(inviteTokens)
    .innerJoin(departments, eq(inviteTokens.departmentId, departments.id))
    .innerJoin(users, eq(departments.tlId, users.id))
    .where(eq(inviteTokens.token, token))
    .limit(1)
    .then((rows) => rows[0] ?? null)
}
