'use client'

import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurriculumJobStatus } from '@/features/curriculum/hooks/use-curriculum-job-status'
import { cn } from '@/lib/utils'

const PIPELINE_STEPS = [
  { key: 'fetch-data', label: 'Loading your profile' },
  { key: 'calculate-schedule', label: 'Calculating your schedule' },
  { key: 'call-gemini', label: 'AI building your curriculum' },
  { key: 'store-outline', label: 'Saving your learning path' },
  { key: 'notify', label: 'Done' },
] as const

type StepState = 'done' | 'active' | 'pending'

function getStepState(stepKey: string, currentStep: string | null, status: string): StepState {
  const stepIndex = PIPELINE_STEPS.findIndex((s) => s.key === stepKey)
  const currentIndex = PIPELINE_STEPS.findIndex((s) => s.key === currentStep)

  if (status === 'complete') return 'done'
  if (currentIndex === -1) return stepIndex === 0 ? 'active' : 'pending'
  if (stepIndex < currentIndex) return 'done'
  if (stepIndex === currentIndex) return 'active'
  return 'pending'
}

function StepRow({ label, state }: { label: string; state: StepState }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-5 shrink-0 items-center justify-center">
        {state === 'done' && (
          <div className="flex size-5 items-center justify-center rounded-full bg-emerald-500/20">
            <svg className="size-3 text-emerald-400" fill="none" viewBox="0 0 12 12">
              <path
                d="M2 6l3 3 5-5"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
        {state === 'active' && <div className="bg-primary size-2 animate-pulse rounded-full" />}
        {state === 'pending' && <div className="size-1.5 rounded-full bg-white/20" />}
      </div>
      <span
        className={cn(
          'text-sm',
          state === 'done' && 'text-emerald-400',
          state === 'active' && 'text-white',
          state === 'pending' && 'text-white/40',
        )}
      >
        {label}
      </span>
    </div>
  )
}

export function CurriculumPending() {
  const { data, isLoading } = useCurriculumJobStatus()

  const result = data?.data
  const job = result?.job
  const submitted = result?.submitted

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-2 w-full rounded-full" />
        <div className="space-y-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-5 w-48" />
          ))}
        </div>
      </div>
    )
  }

  const progress = job?.progress ?? 0
  const currentStep = job?.step ?? null
  const status = job?.status ?? 'pending'

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-8">
        <h2 className="mb-1 text-xl font-semibold text-white">
          {status === 'complete'
            ? 'Your learning path is ready!'
            : 'We’re building your personalized learning path ✨'}
        </h2>
        <p className="text-muted-foreground text-sm">
          {status === 'complete'
            ? 'Head to your dashboard whenever you’re ready to begin.'
            : 'This usually takes under a minute. You can safely close this tab — your plan will be ready when you return.'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-muted-foreground text-xs">
            {status === 'complete' ? 'Complete' : 'In progress'}
          </span>
          <span className="text-primary text-xs font-semibold">{progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="bg-primary h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step list */}
      <div className="space-y-3">
        {PIPELINE_STEPS.map((step) => (
          <StepRow
            key={step.key}
            label={step.label}
            state={getStepState(step.key, currentStep, status)}
          />
        ))}
      </div>

      {/* Failed state */}
      {status === 'failed' && (
        <div className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <p className="mb-1 text-sm font-semibold text-red-400">Something went wrong</p>
          <p className="text-muted-foreground text-xs">
            {job?.errorMessage ?? 'We had trouble generating your curriculum. Please try again.'}
          </p>
        </div>
      )}

      {/* Not submitted yet edge case */}
      {!submitted && !isLoading && (
        <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4 text-center">
          <p className="text-muted-foreground text-sm">
            It looks like you haven't submitted the intake form yet.
          </p>
        </div>
      )}

      {/* Go to Dashboard CTA */}
      {status === 'complete' && (
        <div className="mt-10 flex items-center gap-4">
          <Button size="lg" className="h-10 text-sm font-semibold sm:min-w-44" asChild>
            <Link to="/learn">Go to Dashboard →</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
