import { curriculumGenerate, curriculumGenerateFailure } from './curriculum-generate'
import { documentProcess, documentProcessFailure } from './document-process'
import { lessonGenerate, lessonGenerateFailure } from './lesson-generate'
import { quizGenerate, quizGenerateFailure } from './quiz-generate'
import { skillEmbed, skillEmbedFailure } from './skill-embed'
import { skillTreeGenerate, skillTreeGenerateFailure } from './skill-tree-generate'

export const functions = [
  documentProcess,
  documentProcessFailure,
  skillEmbed,
  skillEmbedFailure,
  curriculumGenerate,
  curriculumGenerateFailure,
  lessonGenerate,
  lessonGenerateFailure,
  quizGenerate,
  quizGenerateFailure,
  skillTreeGenerate,
  skillTreeGenerateFailure,
]
