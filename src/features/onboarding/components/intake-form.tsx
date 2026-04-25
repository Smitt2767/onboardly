'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useIntakeFormSchema } from '@/features/setup/hooks/use-intake-form-schema'
import { useSubmitIntakeForm } from '@/features/setup/hooks/use-submit-intake-form'
import type { IntakeField } from '@/features/setup/schema/save-intake-form-schema'
import { env } from '@/lib/env/client'
import { cn } from '@/lib/utils'

import demoPrefillBeginner from '../../../../demo/intake-prefill-beginner.json'
import demoPrefillIntermediate from '../../../../demo/intake-prefill-intermediate.json'

function FieldSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-10 w-full" />
    </div>
  )
}

function IntakeField({
  field,
  value,
  onChange,
}: {
  field: IntakeField
  value: string | string[]
  onChange: (val: string | string[]) => void
}) {
  if (field.type === 'short_text') {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <Input
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          className="border-white/10 bg-white/5 text-white placeholder:text-white/30"
        />
      </div>
    )
  }

  if (field.type === 'long_text') {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
          {!field.required && (
            <span className="text-muted-foreground ml-2 text-xs font-normal">(optional)</span>
          )}
        </Label>
        <Textarea
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className="border-white/10 bg-white/5 text-white placeholder:text-white/30 resize-none"
        />
      </div>
    )
  }

  if (field.type === 'radio') {
    return (
      <div className="space-y-3">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <RadioGroup
          value={value as string}
          onValueChange={(val) => onChange(val)}
          className="space-y-2"
        >
          {field.options.map((option) => (
            <label
              key={option}
              htmlFor={`${field.id}-${option}`}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors',
                value === option
                  ? 'border-primary/40 bg-primary/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8',
              )}
            >
              <RadioGroupItem value={option} id={`${field.id}-${option}`} />
              <span className="flex-1 text-sm text-white/90">{option}</span>
            </label>
          ))}
        </RadioGroup>
      </div>
    )
  }

  if (field.type === 'checkbox') {
    const selected = (value as string[]) ?? []
    const toggle = (option: string) => {
      onChange(
        selected.includes(option) ? selected.filter((v) => v !== option) : [...selected, option],
      )
    }

    return (
      <div className="space-y-3">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {!field.required && (
            <span className="text-muted-foreground ml-2 text-xs font-normal">(optional)</span>
          )}
        </Label>
        <div className="space-y-2">
          {field.options.map((option) => {
            const checked = selected.includes(option)
            return (
              <div
                key={option}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors',
                  checked
                    ? 'border-primary/40 bg-primary/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8',
                )}
                onClick={() => toggle(option)}
              >
                <div
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                    checked ? 'border-primary bg-primary' : 'border-white/30 bg-transparent',
                  )}
                >
                  {checked && (
                    <svg className="size-3 text-white" fill="none" viewBox="0 0 12 12">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                <span className="flex-1 text-sm text-white/90">{option}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return null
}

function isAnswered(field: IntakeField, value: string | string[] | undefined): boolean {
  if (!field.required) return true
  if (value === undefined) return false
  if (field.type === 'checkbox') return (value as string[]).length > 0
  return (value as string).trim().length > 0
}

export function IntakeForm() {
  const { data, isLoading } = useIntakeFormSchema()
  const { mutate: submit, isPending } = useSubmitIntakeForm()
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})

  const schema = data?.data
  const fields = schema?.fields
  const department = schema?.department

  const setAnswer = (fieldId: string, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }))
  }

  const allRequiredAnswered = fields
    ? fields.every((f) => isAnswered(f, answers[f.id]))
    : false

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    submit({ answers, timezone })
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        {[0, 1, 2, 3].map((i) => (
          <FieldSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!fields) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-white/10 bg-white/5 p-8 text-center">
        <div className="mb-3 text-2xl">🔧</div>
        <h3 className="mb-2 font-semibold text-white">Setup not complete</h3>
        <p className="text-muted-foreground text-sm">
          Your Team Lead is still finishing the onboarding setup. Check back soon or let them know
          you've joined.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-8">
      {/* Department banner */}
      {department && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest">
            Joining
          </p>
          <p className="mt-0.5 text-base font-semibold text-white">{department.name}</p>
          {department.description && (
            <p className="text-muted-foreground mt-1 text-sm">{department.description}</p>
          )}
        </div>
      )}

      {/* Fields */}
      <div className="space-y-7">
        {fields.map((field) => (
          <IntakeField
            key={field.id}
            field={field}
            value={answers[field.id] ?? (field.type === 'checkbox' ? [] : '')}
            onChange={(val) => setAnswer(field.id, val)}
          />
        ))}
      </div>

      <div className="flex items-center gap-3">
        {env.VITE_APP_TEST_MODE && (
          <>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 text-sm"
              onClick={() =>
                setAnswers(demoPrefillBeginner.answers as Record<string, string | string[]>)
              }
            >
              {demoPrefillBeginner.label}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 text-sm"
              onClick={() =>
                setAnswers(demoPrefillIntermediate.answers as Record<string, string | string[]>)
              }
            >
              {demoPrefillIntermediate.label}
            </Button>
          </>
        )}
        <Button
          type="submit"
          disabled={!allRequiredAnswered || isPending}
          className="ml-auto"
          size="lg"
        >
          {isPending ? 'Submitting…' : 'Submit →'}
        </Button>
      </div>
    </form>
  )
}
