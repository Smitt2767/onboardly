import '@tanstack/react-start/server'
import { db } from '@/db/index'
import { intakeFormSchemas } from '@/db/schema/forms'
import { eq } from 'drizzle-orm'
import type { IntakeField } from '../schema/save-intake-form-schema'

export async function upsertIntakeFormSchema(departmentId: string, fields: IntakeField[]) {
  const [row] = await db
    .insert(intakeFormSchemas)
    .values({ departmentId, fields })
    .onConflictDoUpdate({
      target: intakeFormSchemas.departmentId,
      set: { fields, updatedAt: new Date() },
    })
    .returning({ id: intakeFormSchemas.id })

  return row
}

export async function getIntakeFormSchemaByDepartment(departmentId: string) {
  return db.query.intakeFormSchemas.findFirst({
    where: eq(intakeFormSchemas.departmentId, departmentId),
  })
}
