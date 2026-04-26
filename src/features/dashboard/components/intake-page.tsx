import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Clock, Eye, Info, Plus, Trash2 } from 'lucide-react'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import type { IntakeField } from '@/features/setup/schema/save-intake-form-schema'
import { cn } from '@/lib/utils'
import { useDashboardIntakeFormSchema } from '../hooks/use-dashboard-intake-form-schema'
import { useDashboardSaveIntakeFormSchema } from '../hooks/use-dashboard-save-intake-form-schema'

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

function toLocalField(f: IntakeField): LocalField {
  return {
    _id: crypto.randomUUID(),
    id: f.id,
    type: f.type as FieldType,
    label: f.label,
    required: f.required,
    aiHint: f.aiHint ?? '',
    options: 'options' in f ? (f.options as string[]) : [],
    schedulingRole:
      'schedulingRole' in f ? (f.schedulingRole as 'hours_per_day' | undefined) : undefined,
  }
}

function toPayloadField(f: LocalField): IntakeField {
  if (f.type === 'radio') {
    return {
      id: f.id,
      type: 'radio',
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
      type: 'checkbox',
      label: f.label,
      required: f.required,
      ...(f.aiHint ? { aiHint: f.aiHint } : {}),
      options: f.options,
    }
  }
  if (f.type === 'long_text') {
    return {
      id: f.id,
      type: 'long_text',
      label: f.label,
      required: f.required,
      ...(f.aiHint ? { aiHint: f.aiHint } : {}),
    }
  }
  return {
    id: f.id,
    type: 'short_text',
    label: f.label,
    required: f.required,
    ...(f.aiHint ? { aiHint: f.aiHint } : {}),
  }
}

// ─── Field Editor ─────────────────────────────────────────────────────────────

function FieldEditor({
  initial,
  onSave,
  onCancel,
  submitLabel,
}: {
  initial: LocalField
  onSave: (field: LocalField) => void
  onCancel: () => void
  submitLabel: string
}) {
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
            <Label htmlFor={`req-yes-${field._id}`} className="cursor-pointer text-sm text-white/70">
              Yes
            </Label>
          </div>
          <div className="flex items-center gap-1.5">
            <RadioGroupItem value="no" id={`req-no-${field._id}`} />
            <Label htmlFor={`req-no-${field._id}`} className="cursor-pointer text-sm text-white/70">
              No
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">
          AI Hint <span className="text-white/30">(optional)</span>
        </Label>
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addOption()
                    }
                  }}
                />
                {field.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    className="shrink-0 text-white/30 transition-colors hover:text-red-400/70"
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
            className="flex items-center gap-1 text-[11px] text-white/40 transition-colors hover:text-white/60"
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
            onValueChange={(v) =>
              set('schedulingRole', v === 'hours_per_day' ? 'hours_per_day' : undefined)
            }
            className="space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="none" id={`sched-no-${field._id}`} />
              <Label
                htmlFor={`sched-no-${field._id}`}
                className="cursor-pointer text-sm text-white/70"
              >
                No
              </Label>
            </div>
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="hours_per_day" id={`sched-yes-${field._id}`} />
              <Label
                htmlFor={`sched-yes-${field._id}`}
                className="cursor-pointer text-sm text-white/70"
              >
                Yes — Hours per day
              </Label>
            </div>
          </RadioGroup>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={() => { if (validate()) onSave(field) }}>
          {submitLabel}
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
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
          <span className="truncate text-sm text-white/80">
            {field.label || <span className="italic text-white/30">Untitled</span>}
          </span>
          {field.required && <span className="text-xs text-red-400/60">*</span>}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <Badge size="sm" variant="outline" radius="full" className="text-[10px]">
            {FIELD_TYPE_META.find((m) => m.type === field.type)?.label ?? field.type}
          </Badge>
          {field.schedulingRole === 'hours_per_day' && (
            <Badge size="sm" variant="primary-light" radius="full" className="text-[10px]">
              <Clock className="mr-0.5 size-2.5" /> Hours/day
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

// ─── Delete Field Dialog ──────────────────────────────────────────────────────

function DeleteFieldDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Remove this question?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-white/60">
          Interns who have already submitted this form are not affected. This only changes the form
          for new interns.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            Remove
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Preview Dialog ───────────────────────────────────────────────────────────

function PreviewField({ field }: { field: LocalField }) {
  const [value, setValue] = useState<string | string[]>(
    field.type === 'checkbox' ? [] : '',
  )

  if (field.type === 'short_text') {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="ml-1 text-destructive">*</span>}
        </Label>
        <Input
          value={value as string}
          onChange={(e) => setValue(e.target.value)}
          className="border-white/10 bg-white/5 text-white placeholder:text-white/30"
          placeholder="Type your answer…"
        />
      </div>
    )
  }

  if (field.type === 'long_text') {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="ml-1 text-destructive">*</span>}
          {!field.required && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">(optional)</span>
          )}
        </Label>
        <Textarea
          value={value as string}
          onChange={(e) => setValue(e.target.value)}
          rows={3}
          className="resize-none border-white/10 bg-white/5 text-white placeholder:text-white/30"
          placeholder="Type your answer…"
        />
      </div>
    )
  }

  if (field.type === 'radio') {
    return (
      <div className="space-y-3">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {field.required && <span className="ml-1 text-destructive">*</span>}
        </Label>
        <RadioGroup
          value={value as string}
          onValueChange={(v) => setValue(v)}
          className="space-y-2"
        >
          {field.options.map((option) => (
            <label
              key={option}
              htmlFor={`preview-${field.id}-${option}`}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors',
                value === option
                  ? 'border-primary/40 bg-primary/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8',
              )}
            >
              <RadioGroupItem value={option} id={`preview-${field.id}-${option}`} />
              <span className="flex-1 text-sm text-white/90">{option}</span>
            </label>
          ))}
        </RadioGroup>
      </div>
    )
  }

  if (field.type === 'checkbox') {
    const selected = value as string[]
    const toggle = (option: string) => {
      setValue(
        selected.includes(option) ? selected.filter((v) => v !== option) : [...selected, option],
      )
    }
    return (
      <div className="space-y-3">
        <Label className="text-sm font-medium text-white">
          {field.label}
          {!field.required && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">(optional)</span>
          )}
        </Label>
        <div className="space-y-2">
          {field.options.map((option) => (
            <label
              key={option}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors',
                selected.includes(option)
                  ? 'border-primary/40 bg-primary/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8',
              )}
              onClick={() => toggle(option)}
            >
              <div
                className={cn(
                  'size-4 shrink-0 rounded border transition-colors',
                  selected.includes(option)
                    ? 'border-primary bg-primary'
                    : 'border-white/30 bg-transparent',
                )}
              />
              <span className="flex-1 text-sm text-white/90">{option}</span>
            </label>
          ))}
        </div>
      </div>
    )
  }

  return null
}

function IntakeFormPreviewDialog({
  open,
  onOpenChange,
  fields,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  fields: LocalField[]
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Form Preview</DialogTitle>
          <p className="text-[12px] text-white/40">
            This is how the form appears to new interns. Answers here are not saved.
          </p>
        </DialogHeader>
        {fields.length === 0 ? (
          <p className="py-6 text-center text-sm text-white/40">No questions to preview yet.</p>
        ) : (
          <div className="space-y-6 pt-2">
            {fields.map((f) => (
              <PreviewField key={f._id} field={f} />
            ))}
            <Button className="w-full" disabled>
              Submit — (preview only)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function IntakePageSkeleton() {
  return (
    <div className="max-w-xl space-y-4">
      <Skeleton className="h-12 w-full rounded-xl bg-white/6" />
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

export function IntakePage() {
  const { data, isLoading } = useDashboardIntakeFormSchema()
  const save = useDashboardSaveIntakeFormSchema()

  const [fields, setFields] = useState<LocalField[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [addingType, setAddingType] = useState<FieldType | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    if (!data?.data?.fields?.length) return
    setFields(data.data.fields.map(toLocalField))
  }, [data])

  const hasSchedulingField = fields.some((f) => f.schedulingRole === 'hours_per_day')
  const missingSchedulingField = fields.length > 0 && !hasSchedulingField
  const hasExistingForm = !!data?.data?.fields?.length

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

  function handleSave() {
    if (fields.length < 1) return
    if (!hasSchedulingField) return
    save.mutate({ fields: fields.map(toPayloadField) })
  }

  if (isLoading) return (
    <div className="p-6">
      <IntakePageSkeleton />
    </div>
  )

  // Empty state — no form created yet
  if (!hasExistingForm && fields.length === 0 && addingType === null) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No intake form yet</EmptyTitle>
            <EmptyDescription>
              Interns cannot join until you create an intake form. Build it here and the AI will use
              their answers to personalise each learning plan.
            </EmptyDescription>
          </EmptyHeader>
          <Button onClick={() => setAddingType('short_text')}>Create Your Intake Form →</Button>
        </Empty>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">Intern Intake Form</h1>
          <p className="text-sm text-white/50">
            Questions new interns fill out before onboarding.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewOpen(true)}
            className="gap-1.5"
          >
            <Eye className="size-3.5" />
            Preview Form
          </Button>
        </div>
      </div>

      {/* Info banner */}
      {hasExistingForm && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-yellow-500/20 bg-yellow-500/8 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-yellow-400/80" />
          <p className="text-[12px] text-yellow-200/70">
            Interns who have already submitted this form are not affected. Changes apply to new
            interns joining after you save.
          </p>
        </div>
      )}

      <div className="max-w-xl space-y-5">
        {/* Empty field list state */}
        {fields.length === 0 && addingType === null && (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
            <p className="text-sm text-white/40">No questions yet</p>
            <p className="mt-1 text-[11px] text-white/25">
              Pick a question type below to get started
            </p>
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
                  onEdit={() => {
                    setEditingId(field._id)
                    setAddingType(null)
                  }}
                  onDelete={() => setDeletingId(field._id)}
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

        {/* Scheduling field warning */}
        {missingSchedulingField && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-0.5">
            <p className="text-[12px] font-medium text-amber-300">
              Missing required scheduling question
            </p>
            <p className="text-[11px] text-amber-200/60">
              The AI needs to know how many hours per day each intern can dedicate. Add a Radio
              field and mark it as the "Hours per day" scheduling role.
            </p>
          </div>
        )}

        {/* Save footer */}
        <div className="flex items-center gap-4 pt-1">
          <Button
            size="lg"
            className="h-10 text-sm font-semibold sm:min-w-40"
            disabled={save.isPending || fields.length < 1 || missingSchedulingField}
            onClick={handleSave}
          >
            {save.isPending ? <Spinner className="mr-2 size-4" /> : null}
            {save.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
          {fields.length > 0 && (
            <span className="text-xs text-white/40">
              {fields.length} {fields.length === 1 ? 'question' : 'questions'}
            </span>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <DeleteFieldDialog
        open={deletingId !== null}
        onOpenChange={(open) => { if (!open) setDeletingId(null) }}
        onConfirm={() => { if (deletingId) deleteField(deletingId) }}
      />

      <IntakeFormPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        fields={fields}
      />
    </div>
  )
}
