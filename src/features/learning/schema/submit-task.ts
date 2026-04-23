import { z } from 'zod'

export const submitTaskSchema = z
  .object({
    skillId: z.string().uuid(),
    submissionType: z.enum(['written', 'code']),
    writtenContent: z.string().optional(),
    externalLink: z.string().url().optional(),
    repoLink: z.string().url().optional(),
    linkType: z.enum(['github', 'codepen', 'codesandbox', 'figma', 'other']).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.submissionType === 'written' && !val.writtenContent?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Written content is required for written submissions.',
        path: ['writtenContent'],
      })
    }
    if (val.submissionType === 'code' && !val.externalLink && !val.repoLink) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A link is required for code submissions.',
        path: ['externalLink'],
      })
    }
  })
