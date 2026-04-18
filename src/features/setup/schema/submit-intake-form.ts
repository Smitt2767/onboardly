import { z } from 'zod'

export const submitIntakeFormSchema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  timezone: z.string().optional(),
})

export type SubmitIntakeFormInput = z.infer<typeof submitIntakeFormSchema>
