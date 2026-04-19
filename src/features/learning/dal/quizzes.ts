import { db } from '@/db/index'
import { quizAttempts, quizzes } from '@/db/schema/learning'
import { and, desc, eq } from 'drizzle-orm'

export type QuizQuestion = {
  id: number
  question: string
  options: string[] // exactly 4
  correctIndex: number // 0-3
  explanation: string
  topic: string
}

export type ClientQuizQuestion = Pick<QuizQuestion, 'id' | 'question' | 'options' | 'topic'>

export async function getActiveQuiz(internId: string, skillId: string) {
  return db.query.quizzes.findFirst({
    where: and(eq(quizzes.internId, internId), eq(quizzes.skillId, skillId)),
    orderBy: [desc(quizzes.generatedAt)],
  })
}

export async function countQuizAttempts(internId: string, skillId: string): Promise<number> {
  const rows = await db.query.quizAttempts.findMany({
    where: and(eq(quizAttempts.internId, internId), eq(quizAttempts.skillId, skillId)),
    columns: { id: true },
  })
  return rows.length
}

export async function getLastQuizAttempt(internId: string, skillId: string) {
  return db.query.quizAttempts.findFirst({
    where: and(eq(quizAttempts.internId, internId), eq(quizAttempts.skillId, skillId)),
    orderBy: [desc(quizAttempts.completedAt)],
  })
}

export async function insertQuiz(data: {
  skillId: string
  internId: string
  departmentId: string
  questions: QuizQuestion[]
  isRetry: boolean
  previousQuizId?: string
  weakAreas?: string[]
}) {
  const [quiz] = await db
    .insert(quizzes)
    .values({
      skillId: data.skillId,
      internId: data.internId,
      departmentId: data.departmentId,
      questions: data.questions as unknown as object,
      isRetry: data.isRetry,
      previousQuizId: data.previousQuizId ?? null,
      weakAreas: data.weakAreas ?? null,
    })
    .returning()
  return quiz
}

export async function insertQuizAttempt(data: {
  internId: string
  skillId: string
  quizId: string
  answers: number[]
  score: number
  percentage: number
  passed: boolean
  attemptNumber: number
  weakAreas?: string[]
}) {
  const [attempt] = await db
    .insert(quizAttempts)
    .values({
      ...data,
      weakAreas: data.weakAreas ?? null,
    })
    .returning()
  return attempt
}
