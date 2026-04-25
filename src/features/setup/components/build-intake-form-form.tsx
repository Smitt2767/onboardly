import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Clock, Plus, Trash2 } from 'lucide-react'
import { useRouter } from '@tanstack/react-router'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { env } from '@/lib/env/client'
import { cn } from '@/lib/utils'
import { useIntakeFormSchema } from '../hooks/use-intake-form-schema'
import { useSaveIntakeFormSchema } from '../hooks/use-save-intake-form-schema'

import demoData from '../../../../demo/intake-form.json'

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldType = 'radio' | 'checkbox' | 'long_text' | 'short_text'

type LocalField = {
  _id: string
  id: string
  type: FieldType
  label: string
  required: boolean
  aiHint: string
  options: string[]
  schedulingRole?: 'hours_per_day'
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeField(type: FieldType): LocalField {
  return {
    _id: crypto.randomUUID(),
    id: `field_${Date.now()}`,
    type,
    label: '',
    required: true,
    aiHint: '',
    options: type === 'radio' || type === 'checkbox' ? ['', ''] : [],
  }
}

const FIELD_TYPE_META: { type: FieldType; label: string; description: string }[] = [
  { type: 'radio', label: 'Radio', description: 'Pick one' },
  { type: 'checkbox', label: 'Checkbox', description: 'Pick multiple' },
  { type: 'long_text', label: 'Long Text', description: 'Multi-line' },
  { type: 'short_text', label: 'Short Text', description: 'Single-line' },
]

// ─── Field Editor ─────────────────────────────────────────────────────────────

type FieldEditorProps = {
  initial: LocalField
  onSave: (field: LocalField) => void
  onCancel: () => void
  submitLabel: string
}

function FieldEditor({ initial, onSave, onCancel, submitLabel }: FieldEditorProps) {
  const [field, setField] = useState<LocalField>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function set<K extends keyof LocalField>(key: K, value: LocalField[K]) {
    setField((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined as unknown as string }))
  }

  function setOption(index: number, value: string) {
    const next = [...field.options]
    next[index] = value
    setField((prev) => ({ ...prev, options: next }))
  }

  function addOption() {
    setField((prev) => ({ ...prev, options: [...prev.options, ''] }))
  }

  function removeOption(index: number) {
    setField((prev) => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }))
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!field.label.trim()) errs.label = 'Question label is required'
    if (field.type === 'radio' || field.type === 'checkbox') {
      const filled = field.options.filter((o) => o.trim())
      if (filled.length < 2) errs.options = 'Add at least 2 options'
      else if (field.options.some((o) => !o.trim())) errs.options = 'Options must not be empty'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSave() {
    if (validate()) onSave(field)
  }

  const hasOptions = field.type === 'radio' || field.type === 'checkbox'

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-white/4 p-4">
      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">Question label</Label>
        <Input
          value={field.label}
          onChange={(e) => set('label', e.target.value)}
          placeholder="e.g. How many hours per day can you dedicate?"
          className={cn(errors.label && 'border-red-500/60')}
        />
        {errors.label && <p className="text-[11px] text-red-400">{errors.label}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">Required?</Label>
        <RadioGroup
          value={field.required ? 'yes' : 'no'}
          onValueChange={(v) => set('required', v === 'yes')}
          className="flex gap-4"
        >
          <div className="flex items-center gap-1.5">
            <RadioGroupItem value="yes" id={`req-yes-${field._id}`} />
            <Label htmlFor={`req-yes-${field._id}`} className="cursor-pointer text-sm text-white/70">Yes</Label>
          </div>
          <div className="flex items-center gap-1.5">
            <RadioGroupItem value="no" id={`req-no-${field._id}`} />
            <Label htmlFor={`req-no-${field._id}`} className="cursor-pointer text-sm text-white/70">No</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">AI Hint <span className="text-white/30">(optional)</span></Label>
        <Textarea
          value={field.aiHint}
          onChange={(e) => set('aiHint', e.target.value)}
          placeholder="What should the AI understand from this answer?"
          rows={2}
        />
      </div>

      {hasOptions && (
        <div className="space-y-2">
          <Label className="text-xs text-white/60">Options</Label>
          <div className="space-y-1.5">
            {field.options.map((opt, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <Input
                  value={opt}
                  onChange={(e) => setOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  className="flex-1"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addOption() } }}
                />
                {field.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    className="shrink-0 text-white/30 hover:text-red-400/70 transition-colors"
                    aria-label="Remove option"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.options && <p className="text-[11px] text-red-400">{errors.options}</p>}
          <button
            type="button"
            onClick={addOption}
            className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/60 transition-colors"
          >
            <Plus className="size-3" /> Add option
          </button>
        </div>
      )}

      {field.type === 'radio' && (
        <div className="space-y-1.5">
          <Label className="text-xs text-white/60">Scheduling field?</Label>
          <RadioGroup
            value={field.schedulingRole ?? 'none'}
            onValueChange={(v) => set('schedulingRole', v === 'hours_per_day' ? 'hours_per_day' : undefined)}
            className="space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="none" id={`sched-no-${field._id}`} />
              <Label htmlFor={`sched-no-${field._id}`} className="cursor-pointer text-sm text-white/70">No</Label>
            </div>
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="hours_per_day" id={`sched-yes-${field._id}`} />
              <Label htmlFor={`sched-yes-${field._id}`} className="cursor-pointer text-sm text-white/70">
                Yes — Hours per day
              </Label>
            </div>
          </RadioGroup>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={handleSave}>{submitLabel}</Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

// ─── Field Row ────────────────────────────────────────────────────────────────

function FieldRow({
  field,
  index,
  isFirst,
  isLast,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  field: LocalField
  index: number
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}) {
  return (
    <div className="flex items-center gap-2 border-b border-white/6 py-2.5 last:border-0">
      <div className="flex shrink-0 flex-col">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={isFirst}
          className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
          aria-label="Move field up"
        >
          <ChevronUp className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={isLast}
          className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
          aria-label="Move field down"
        >
          <ChevronDown className="size-3.5" />
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-white/30">{index + 1}.</span>
          <span className="truncate text-sm text-white/80">{field.label || <span className="italic text-white/30">Untitled</span>}</span>
          {field.required && <span className="text-red-400/60 text-xs">*</span>}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <Badge size="sm" variant="outline" radius="full" className="text-[10px]">
            {FIELD_TYPE_META.find((m) => m.type === field.type)?.label ?? field.type}
          </Badge>
          {field.schedulingRole === 'hours_per_day' && (
            <Badge size="sm" variant="primary-light" radius="full" className="text-[10px]">
              <Clock className="size-2.5 mr-0.5" /> Hours/day
            </Badge>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <Button size="icon-sm" variant="ghost" onClick={onEdit} aria-label="Edit field">
          <span className="text-[11px]">Edit</span>
        </Button>
        <Button size="icon-sm" variant="ghost" onClick={onDelete} aria-label="Delete field">
          <Trash2 className="size-3 text-red-400/70" />
        </Button>
      </div>
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function BuildIntakeFormSkeleton() {
  return (
    <div className="max-w-xl space-y-4">
      <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-2">
        <Skeleton className="h-3 w-24 bg-white/8" />
        <Skeleton className="h-4 w-80 bg-white/6" />
      </div>
      <div className="rounded-xl border border-white/8 bg-white/4 px-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 border-b border-white/6 py-2.5 last:border-0">
            <Skeleton className="h-3.5 w-48 bg-white/8" />
            <Skeleton className="ml-auto h-4 w-16 rounded-full bg-white/6" />
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function BuildIntakeFormForm() {
  const router = useRouter()
  const { data, isLoading } = useIntakeFormSchema()
  const save = useSaveIntakeFormSchema()

  const [fields, setFields] = useState<LocalField[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [addingType, setAddingType] = useState<FieldType | null>(null)
  const [submitErrors, setSubmitErrors] = useState<string[]>([])

  // Pre-populate from existing saved schema
  useEffect(() => {
    if (!data?.data?.fields?.length) return
    setFields(
      data.data.fields.map((f) => ({
        _id: crypto.randomUUID(),
        id: f.id,
        type: f.type as FieldType,
        label: f.label,
        required: f.required,
        aiHint: f.aiHint ?? '',
        options: 'options' in f ? (f.options as string[]) : [],
        schedulingRole: 'schedulingRole' in f ? (f.schedulingRole as 'hours_per_day' | undefined) : undefined,
      })),
    )
  }, [data])

  function addField(field: LocalField) {
    setFields((prev) => [...prev, field])
    setAddingType(null)
  }

  function updateField(updated: LocalField) {
    setFields((prev) => prev.map((f) => (f._id === updated._id ? updated : f)))
    setEditingId(null)
  }

  function deleteField(id: string) {
    setFields((prev) => prev.filter((f) => f._id !== id))
  }

  function moveField(index: number, dir: 'up' | 'down') {
    const next = [...fields]
    const target = dir === 'up' ? index - 1 : index + 1
    ;[next[index], next[target]] = [next[target], next[index]]
    setFields(next)
  }

  function loadDemoData() {
    setFields(
      demoData.fields.map((f) => ({
        _id: crypto.randomUUID(),
        id: f.id,
        type: f.type as FieldType,
        label: f.label,
        required: f.required,
        aiHint: 'aiHint' in f ? (f.aiHint as string) : '',
        options: 'options' in f ? (f.options as string[]) : [],
        schedulingRole: 'schedulingRole' in f ? (f.schedulingRole as 'hours_per_day' | undefined) : undefined,
      })),
    )
    setSubmitErrors([])
  }

  function validateAndSubmit() {
    const errs: string[] = []
    if (fields.length < 2) errs.push('Add at least 2 questions to continue')
    if (!fields.some((f) => f.schedulingRole === 'hours_per_day'))
      errs.push('Add a "Hours per day" scheduling question so the AI can calculate each intern\'s schedule')
    setSubmitErrors(errs)
    if (errs.length > 0) return

    const payload = {
      fields: fields.map((f) => {
        if (f.type === 'radio') {
          return {
            id: f.id,
            type: 'radio' as const,
            label: f.label,
            required: f.required,
            ...(f.aiHint ? { aiHint: f.aiHint } : {}),
            options: f.options,
            ...(f.schedulingRole ? { schedulingRole: f.schedulingRole } : {}),
          }
        }
        if (f.type === 'checkbox') {
          return {
            id: f.id,
            type: 'checkbox' as const,
            label: f.label,
            required: f.required,
            ...(f.aiHint ? { aiHint: f.aiHint } : {}),
            options: f.options,
          }
        }
        if (f.type === 'long_text') {
          return {
            id: f.id,
            type: 'long_text' as const,
            label: f.label,
            required: f.required,
            ...(f.aiHint ? { aiHint: f.aiHint } : {}),
          }
        }
        return {
          id: f.id,
          type: 'short_text' as const,
          label: f.label,
          required: f.required,
          ...(f.aiHint ? { aiHint: f.aiHint } : {}),
        }
      }),
    }

    save.mutate(payload, {
      onSuccess: () => router.navigate({ to: '/setup/invite' }),
    })
  }

  if (isLoading) return <BuildIntakeFormSkeleton />

  return (
    <div className="max-w-xl space-y-5">
      {/* Info card */}
      <div className="rounded-xl border border-white/8 bg-white/4 p-4">
        <p className="mb-1 text-[10px] font-semibold tracking-wider text-white/55 uppercase">
          Intake Form
        </p>
        <p className="text-sm text-white/60">
          Build the form your interns will fill out before onboarding. The AI uses their answers to personalise their learning plan and schedule.
        </p>
      </div>

      {/* Empty state */}
      {fields.length === 0 && addingType === null && (
        <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
          <p className="text-sm text-white/40">No questions yet</p>
          <p className="mt-1 text-[11px] text-white/25">Pick a question type below to get started</p>
        </div>
      )}

      {/* Field list */}
      {fields.length > 0 && (
        <div className="rounded-xl border border-white/8 bg-white/4 px-4">
          {fields.map((field, fi) =>
            editingId === field._id ? (
              <div key={field._id} className="py-2">
                <FieldEditor
                  initial={field}
                  onSave={updateField}
                  onCancel={() => setEditingId(null)}
                  submitLabel="Save changes"
                />
              </div>
            ) : (
              <FieldRow
                key={field._id}
                field={field}
                index={fi}
                isFirst={fi === 0}
                isLast={fi === fields.length - 1}
                onEdit={() => { setEditingId(field._id); setAddingType(null) }}
                onDelete={() => deleteField(field._id)}
                onMoveUp={() => moveField(fi, 'up')}
                onMoveDown={() => moveField(fi, 'down')}
              />
            ),
          )}
        </div>
      )}

      {/* Add field section */}
      {editingId === null && (
        <div className="space-y-3">
          {/* Type picker */}
          {addingType === null ? (
            <div className="grid grid-cols-2 gap-2">
              {FIELD_TYPE_META.map((meta) => (
                <button
                  key={meta.type}
                  type="button"
                  onClick={() => setAddingType(meta.type)}
                  className="rounded-xl border border-white/8 bg-white/3 p-3 text-left transition-colors hover:border-white/15 hover:bg-white/5"
                >
                  <p className="text-sm font-medium text-white/80">{meta.label}</p>
                  <p className="text-[11px] text-white/40">{meta.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <FieldEditor
              initial={makeField(addingType)}
              onSave={addField}
              onCancel={() => setAddingType(null)}
              submitLabel="Add field"
            />
          )}
        </div>
      )}

      {/* Validation errors */}
      {submitErrors.length > 0 && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 space-y-1">
          {submitErrors.map((err) => (
            <p key={err} className="text-[12px] text-red-400">{err}</p>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4">
        {env.VITE_APP_TEST_MODE && (
          <Button type="button" variant="outline" size="lg" className="h-10 text-sm" onClick={loadDemoData}>
            Fill test data
          </Button>
        )}
        <Button
          size="lg"
          className="h-10 text-sm font-semibold sm:min-w-40"
          disabled={save.isPending}
          onClick={validateAndSubmit}
        >
          {save.isPending ? <Spinner className="size-4 mr-2" /> : null}
          {save.isPending ? 'Saving…' : 'Save and Continue →'}
        </Button>
        {fields.length > 0 && (
          <span className="text-xs text-white/40">
            {fields.length} {fields.length === 1 ? 'question' : 'questions'}
          </span>
        )}
      </div>
    </div>
  )
}
