import { Button } from '@/components/ui/button'
import type { ClientQuizQuestion } from '@/features/learning/dal/quizzes'
import { CheckCircle2, HelpCircle, RefreshCw, XCircle, Zap } from 'lucide-react'
import { useState } from 'react'

import { useGenerateQuiz } from '../../hooks/use-generate-quiz'
import { useQuizStatus } from '../../hooks/use-quiz-status'
import { useSubmitQuiz } from '../../hooks/use-submit-quiz'

interface QuizTabProps {
  skillId: string
  quizAttemptCount: number
}

type QuizPhase = 'idle' | 'ready' | 'active' | 'submitting' | 'complete'

interface QuizResult {
  passed: boolean
  score: number
  percentage: number
  weakAreas: string[]
  feedback: {
    question: string
    yourAnswerText: string
    correctAnswerText: string
    explanation: string
    correct: boolean
  }[]
}

const MAX_ATTEMPTS = 3

export function QuizTab({ skillId, quizAttemptCount }: QuizTabProps) {
  const [phase, setPhase] = useState<QuizPhase>('idle')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([])
  const [pendingAnswer, setPendingAnswer] = useState<number | null>(null)
  const [result, setResult] = useState<QuizResult | null>(null)
  const [quizId, setQuizId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<ClientQuizQuestion[]>([])

  const { data: quizStatusData, isLoading: isLoadingStatus } = useQuizStatus(skillId)
  const generateMutation = useGenerateQuiz(skillId)
  const submitMutation = useSubmitQuiz(skillId)

  const quizStatus = quizStatusData?.quizStatus ?? 'not_generated'

  function startQuiz() {
    const quiz = quizStatusData?.quiz
    if (!quiz) return
    setQuizId(quiz.id)
    setQuestions(quiz.questions)
    setSelectedAnswers(new Array(quiz.questions.length).fill(null))
    setCurrentIndex(0)
    setPendingAnswer(null)
    setPhase('active')
  }

  function handleSelectOption(idx: number) {
    setPendingAnswer(idx)
  }

  function handleNext() {
    if (pendingAnswer === null) return
    const updated = [...selectedAnswers]
    updated[currentIndex] = pendingAnswer
    setSelectedAnswers(updated)
    setPendingAnswer(null)

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      setPhase('submitting')
      submitMutation.mutate(
        { quizId: quizId!, answers: updated as number[] },
        {
          onSuccess: (res) => {
            setResult(res.data)
            setPhase('complete')
          },
        },
      )
    }
  }

  // Generating state
  if (quizStatus === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="bg-primary/10 flex size-16 animate-pulse items-center justify-center rounded-2xl">
          <Zap className="text-primary size-8" />
        </div>
        <div className="space-y-2">
          <p className="text-foreground font-medium">Generating your personalized quiz…</p>
          <p className="text-muted-foreground text-sm">This usually takes 30–60 seconds.</p>
        </div>
      </div>
    )
  }

  // Loading
  if (isLoadingStatus) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-muted-foreground text-sm">Loading quiz…</p>
      </div>
    )
  }

  // Not generated yet
  if (quizStatus === 'not_generated' && phase === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="bg-primary/10 flex size-16 items-center justify-center rounded-2xl">
          <HelpCircle className="text-primary size-8" />
        </div>
        <div className="space-y-2">
          <p className="text-foreground font-medium">No quiz generated yet</p>
          <p className="text-muted-foreground max-w-xs text-sm">
            10 questions · Passing score: 70%
            <br />
            Your quiz is personalized to your experience level.
          </p>
          {quizAttemptCount > 0 && (
            <p className="text-muted-foreground text-sm">
              {quizAttemptCount} attempt{quizAttemptCount !== 1 ? 's' : ''} used of {MAX_ATTEMPTS}
            </p>
          )}
        </div>
        {quizAttemptCount >= MAX_ATTEMPTS ? (
          <p className="text-muted-foreground text-sm">
            You've used all quiz attempts. Contact your Team Lead for further guidance.
          </p>
        ) : (
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            className="gap-2"
          >
            <Zap className="size-4" />
            {generateMutation.isPending ? 'Generating…' : 'Generate My Quiz'}
          </Button>
        )}
      </div>
    )
  }

  // Quiz ready — before starting
  if (quizStatus === 'ready' && phase === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div className="bg-primary/10 flex size-16 items-center justify-center rounded-2xl">
          <HelpCircle className="text-primary size-8" />
        </div>
        <div className="space-y-2">
          <p className="text-foreground font-medium">Quiz Ready</p>
          <p className="text-muted-foreground text-sm">
            10 questions · Passing score: 70% · Ready
            {quizAttemptCount > 0 &&
              ` · ${quizAttemptCount} attempt${quizAttemptCount !== 1 ? 's' : ''} used`}
          </p>
        </div>
        <Button onClick={startQuiz} className="gap-2">
          Start Quiz
        </Button>
        {quizAttemptCount > 0 && quizAttemptCount < MAX_ATTEMPTS && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            <RefreshCw className="size-3.5" />
            {generateMutation.isPending ? 'Generating…' : 'Generate New Quiz'}
          </Button>
        )}
      </div>
    )
  }

  // Active quiz
  if (phase === 'active' && questions.length > 0) {
    const question = questions[currentIndex]
    const progress = Math.round(((currentIndex + 1) / questions.length) * 100)

    return (
      <div className="space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="text-muted-foreground flex items-center justify-between text-sm">
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>{progress}% complete</span>
          </div>
          <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="border-border/60 bg-muted/20 rounded-xl border p-5">
          <p className="text-base leading-relaxed font-medium">{question.question}</p>
          {question.topic && (
            <p className="text-muted-foreground mt-1.5 text-xs">Topic: {question.topic}</p>
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected = pendingAnswer === idx
            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                className={[
                  'w-full cursor-pointer rounded-xl border px-4 py-3.5 text-left text-sm transition-all',
                  isSelected
                    ? 'border-primary bg-primary/10 text-foreground ring-primary/30 font-medium ring-2'
                    : 'border-border/60 bg-background hover:border-primary/40 hover:bg-muted/40 text-foreground',
                ].join(' ')}
              >
                <span className="flex items-start gap-3">
                  <span
                    className={[
                      'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border text-muted-foreground',
                    ].join(' ')}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">{option}</span>
                </span>
              </button>
            )
          })}
        </div>

        {/* Next / Submit button */}
        {pendingAnswer !== null && (
          <div className="flex justify-end pt-2">
            <Button onClick={handleNext}>
              {currentIndex < questions.length - 1 ? 'Next →' : 'Submit Quiz'}
            </Button>
          </div>
        )}
      </div>
    )
  }

  // Submitting
  if (phase === 'submitting') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="bg-primary/10 flex size-16 animate-pulse items-center justify-center rounded-2xl">
          <Zap className="text-primary size-8" />
        </div>
        <p className="text-foreground font-medium">Grading your quiz…</p>
      </div>
    )
  }

  // Results
  if (phase === 'complete' && result) {
    const missedQuestions = result.feedback.filter((f) => !f.correct)

    return (
      <div className="space-y-6">
        {/* Score header */}
        <div
          className={[
            'rounded-xl border p-6 text-center',
            result.passed
              ? 'border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20'
              : 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20',
          ].join(' ')}
        >
          <div className="mb-3 flex justify-center">
            {result.passed ? (
              <CheckCircle2 className="size-12 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="size-12 text-red-500 dark:text-red-400" />
            )}
          </div>
          <p
            className={[
              'text-2xl font-bold',
              result.passed
                ? 'text-green-700 dark:text-green-400'
                : 'text-red-600 dark:text-red-400',
            ].join(' ')}
          >
            {result.percentage}%
          </p>
          <p
            className={[
              'mt-1 font-medium',
              result.passed
                ? 'text-green-700 dark:text-green-400'
                : 'text-red-600 dark:text-red-400',
            ].join(' ')}
          >
            {result.passed ? 'Passed!' : 'Not quite — keep going'}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            {result.score} of {result.feedback.length} correct
          </p>
        </div>

        {/* Weak areas */}
        {result.weakAreas.length > 0 && (
          <div className="border-border/60 bg-muted/20 rounded-xl border p-4">
            <p className="text-foreground mb-2 text-sm font-medium">Areas to review:</p>
            <div className="flex flex-wrap gap-2">
              {result.weakAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Missed questions breakdown */}
        {missedQuestions.length > 0 && (
          <div className="space-y-3">
            <p className="text-foreground text-sm font-medium">
              Missed questions ({missedQuestions.length}):
            </p>
            {missedQuestions.map((item, i) => (
              <div
                key={i}
                className="border-border/60 bg-background space-y-2.5 rounded-xl border p-4"
              >
                <p className="text-foreground text-sm font-medium">{item.question}</p>
                <div className="space-y-1.5 text-sm">
                  <p className="text-red-600 dark:text-red-400">
                    <span className="font-medium">Your answer:</span> {item.yourAnswerText}
                  </p>
                  <p className="text-green-700 dark:text-green-400">
                    <span className="font-medium">Correct answer:</span> {item.correctAnswerText}
                  </p>
                  {item.explanation && (
                    <p className="text-muted-foreground border-border/40 border-t pt-1">
                      {item.explanation}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-2">
          {result.passed ? (
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              ✓ This skill is now marked as complete.
            </p>
          ) : quizAttemptCount < MAX_ATTEMPTS ? (
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                generateMutation.mutate()
                setPhase('idle')
                setResult(null)
              }}
              disabled={generateMutation.isPending}
            >
              <RefreshCw className="size-3.5" />
              {generateMutation.isPending ? 'Generating…' : 'Retry Quiz'}
            </Button>
          ) : (
            <p className="text-muted-foreground text-sm">
              You've used all {MAX_ATTEMPTS} attempts. Consider asking your Team Lead before
              retrying.
            </p>
          )}
        </div>
      </div>
    )
  }

  return null
}
