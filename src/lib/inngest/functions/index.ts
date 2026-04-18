import { curriculumGenerate, curriculumGenerateFailure } from './curriculum-generate'
import { documentProcess, documentProcessFailure } from './document-process'
import { skillEmbed, skillEmbedFailure } from './skill-embed'

export const functions = [
  documentProcess,
  documentProcessFailure,
  skillEmbed,
  skillEmbedFailure,
  curriculumGenerate,
  curriculumGenerateFailure,
]
