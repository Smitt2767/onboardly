import { z } from 'zod'

const baseFieldSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(500),
  required: z.boolean().default(true),
  aiHint: z.string().max(1000).optional(),
})

const radioFieldSchema = baseFieldSchema.extend({
  type: z.literal('radio'),
  options: z.array(z.string().min(1)).min(2).max(10),
  schedulingRole: z.enum(['hours_per_day']).optional(),
})

const checkboxFieldSchema = baseFieldSchema.extend({
  type: z.literal('checkbox'),
  options: z.array(z.string().min(1)).min(2).max(20),
})

const longTextFieldSchema = baseFieldSchema.extend({
  type: z.literal('long_text'),
})

const shortTextFieldSchema = baseFieldSchema.extend({
  type: z.literal('short_text'),
})

export const intakeFieldSchema = z.discriminatedUnion('type', [
  radioFieldSchema,
  checkboxFieldSchema,
  longTextFieldSchema,
  shortTextFieldSchema,
])

export const saveIntakeFormSchemaSchema = z.object({
  fields: z.array(intakeFieldSchema).min(1).max(20),
})

export type IntakeField = z.infer<typeof intakeFieldSchema>
export type SaveIntakeFormSchemaInput = z.infer<typeof saveIntakeFormSchemaSchema>
