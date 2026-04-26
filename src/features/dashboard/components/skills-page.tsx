import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  StickyNote,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { useRetrySkillEmbed } from '@/features/skills/hooks/use-retry-skill-embed'
import { useSkillTreeStatus } from '@/features/skills/hooks/use-skill-tree-status'
import type { SkillEmbedStatus } from '@/features/skills/functions/get-skill-tree-status'
import { cn } from '@/lib/utils'
import { useDashboardSaveSkillTree } from '../hooks/use-save-skill-tree'
import { useDashboardSkillTree } from '../hooks/use-skill-tree'

// ─── Types ────────────────────────────────────────────────────────────────────

type CompletionType = 'quiz' | 'code' | 'written' | 'self_mark'

type LocalSkill = {
  _id: string
  name: string
  description: string
  estimatedHours: number | ''
  completionType: CompletionType
  tlNote: string
}

type LocalCategory = {
  _id: string
  name: string
  colour: string
  skills: LocalSkill[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_COLOURS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6']

const COMPLETION_TYPE_OPTIONS: { value: CompletionType; label: string; description: string }[] = [
  { value: 'quiz', label: 'Quiz', description: 'AI-generated quiz personalized to each intern' },
  { value: 'code', label: 'Code Submission', description: 'GitHub or GitLab link + explanation. You review.' },
  { value: 'written', label: 'Written Explanation', description: 'Written response only. You review.' },
  { value: 'self_mark', label: 'Self-mark', description: 'Intern marks done themselves. No review.' },
]

function makeSkill(overrides?: Partial<LocalSkill>): LocalSkill {
  return {
    _id: crypto.randomUUID(),
    name: '',
    description: '',
    estimatedHours: '',
    completionType: 'quiz',
    tlNote: '',
    ...overrides,
  }
}

function makeCategory(overrides?: Partial<LocalCategory>): LocalCategory {
  return {
    _id: crypto.randomUUID(),
    name: '',
    colour: CATEGORY_COLOURS[0],
    skills: [],
    ...overrides,
  }
}

// ─── Colour Picker ────────────────────────────────────────────────────────────

function ColourPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-1.5">
      {CATEGORY_COLOURS.map((colour) => (
        <button
          key={colour}
          type="button"
          onClick={() => onChange(colour)}
          className={cn(
            'size-5 rounded-full transition-all',
            value === colour ? 'ring-2 ring-white/60 ring-offset-1 ring-offset-black' : 'opacity-70 hover:opacity-100',
          )}
          style={{ backgroundColor: colour }}
          aria-label={colour}
        />
      ))}
    </div>
  )
}

// ─── Skill Form ───────────────────────────────────────────────────────────────

function SkillForm({
  initial,
  onSave,
  onCancel,
  submitLabel,
}: {
  initial?: LocalSkill
  onSave: (skill: LocalSkill) => void
  onCancel: () => void
  submitLabel: string
}) {
  const [skill, setSkill] = useState<LocalSkill>(initial ?? makeSkill())
  const [errors, setErrors] = useState<Partial<Record<keyof LocalSkill, string>>>({})
  const [showTlNote, setShowTlNote] = useState(!!initial?.tlNote)

  function set<K extends keyof LocalSkill>(key: K, value: LocalSkill[K]) {
    setSkill((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof LocalSkill, string>> = {}
    if (!skill.name.trim()) errs.name = 'Skill name is required'
    const hrs = Number(skill.estimatedHours)
    if (!skill.estimatedHours || isNaN(hrs) || hrs <= 0) errs.estimatedHours = 'Enter a valid number of hours'
    else if (hrs > 100) errs.estimatedHours = 'Maximum 100 hours per skill'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSave() {
    if (validate()) onSave(skill)
  }

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-white/4 p-4">
      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">Skill name</Label>
        <Input
          value={skill.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Opening Your First Pull Request"
          className={cn(errors.name && 'border-red-500/60')}
        />
        {errors.name && <p className="text-[11px] text-red-400">{errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">
          Description <span className="text-white/30">(optional)</span>
        </Label>
        <Textarea
          value={skill.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="What will the intern learn or demonstrate?"
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-white/60">Estimated hours</Label>
        <Input
          type="number"
          min={0.5}
          max={100}
          step={0.5}
          value={skill.estimatedHours}
          onChange={(e) => set('estimatedHours', e.target.value === '' ? '' : Number(e.target.value))}
          placeholder="e.g. 3"
          className={cn('w-32', errors.estimatedHours && 'border-red-500/60')}
        />
        {errors.estimatedHours && <p className="text-[11px] text-red-400">{errors.estimatedHours}</p>}
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-white/60">Completion type</Label>
        <RadioGroup
          value={skill.completionType}
          onValueChange={(v) => set('completionType', v as CompletionType)}
          className="space-y-2"
        >
          {COMPLETION_TYPE_OPTIONS.map((opt) => (
            <div key={opt.value} className="flex items-start gap-2.5">
              <RadioGroupItem value={opt.value} id={`ct-${opt.value}-${skill._id}`} className="mt-0.5" />
              <Label htmlFor={`ct-${opt.value}-${skill._id}`} className="cursor-pointer space-y-0.5">
                <span className="text-sm text-white/80">{opt.label}</span>
                <p className="text-[11px] text-white/40">{opt.description}</p>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {!showTlNote ? (
        <button
          type="button"
          onClick={() => setShowTlNote(true)}
          className="text-[11px] text-white/40 hover:text-white/60 transition-colors"
        >
          + Add TL note (optional)
        </button>
      ) : (
        <div className="space-y-1.5">
          <Label className="text-xs text-white/60">
            TL note <span className="text-white/30">(private — only you see this)</span>
          </Label>
          <Textarea
            value={skill.tlNote}
            onChange={(e) => set('tlNote', e.target.value)}
            placeholder="Notes for yourself about this skill…"
            rows={2}
          />
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={handleSave}>{submitLabel}</Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

// ─── Skill Row ────────────────────────────────────────────────────────────────

function SkillRow({
  skill,
  isFirst,
  isLast,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  skill: LocalSkill
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}) {
  const ctOpt = COMPLETION_TYPE_OPTIONS.find((o) => o.value === skill.completionType)

  return (
    <div className="flex items-center gap-2 border-b border-white/6 py-2.5 last:border-0">
      <div className="flex shrink-0 flex-col">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={isFirst}
          className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
          aria-label="Move skill up"
        >
          <ChevronUp className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={isLast}
          className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
          aria-label="Move skill down"
        >
          <ChevronDown className="size-3.5" />
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-sm text-white/80">{skill.name}</span>
          {skill.tlNote && <StickyNote className="size-3 shrink-0 text-white/30" aria-label="Has TL note" />}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="text-[11px] text-white/40">{skill.estimatedHours}h</span>
          {ctOpt && (
            <Badge size="sm" variant="outline" radius="full" className="text-[10px]">
              {ctOpt.label}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <Button size="icon-sm" variant="ghost" onClick={onEdit} aria-label="Edit skill">
          <span className="text-[11px]">Edit</span>
        </Button>
        <Button size="icon-sm" variant="ghost" onClick={onDelete} aria-label="Delete skill">
          <Trash2 className="size-3 text-red-400/70" />
        </Button>
      </div>
    </div>
  )
}

// ─── Delete Skill Warning Dialog ──────────────────────────────────────────────

function DeleteSkillDialog({
  skillName,
  open,
  onConfirm,
  onCancel,
}: {
  skillName: string
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-400" />
            Remove skill?
          </DialogTitle>
          <DialogDescription className="pt-1">
            <span className="font-medium text-white/80">"{skillName}"</span> will be removed from the skill tree.
            Interns who have already completed this skill will retain their progress, but it will be hidden
            from the skill tree for new interns.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="destructive" size="sm" onClick={onConfirm}>Remove skill</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Quiz Regeneration Notice Dialog ─────────────────────────────────────────

function QuizRegenerationDialog({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quiz skills updated</DialogTitle>
          <DialogDescription className="pt-1">
            Updating this skill tree will not affect quizzes already generated for interns. New interns
            will receive updated quizzes based on these changes.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
          <Button size="sm" onClick={onConfirm}>Save anyway</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Category Card ────────────────────────────────────────────────────────────

function CategoryCard({
  category,
  isFirst,
  isLast,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  category: LocalCategory
  isFirst: boolean
  isLast: boolean
  onChange: (updated: LocalCategory) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}) {
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null)
  const [showAddSkill, setShowAddSkill] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(category.name)
  const [pendingDelete, setPendingDelete] = useState<LocalSkill | null>(null)

  function commitName() {
    setEditingName(false)
    if (nameInput.trim()) onChange({ ...category, name: nameInput.trim() })
    else setNameInput(category.name)
  }

  function addSkill(skill: LocalSkill) {
    onChange({ ...category, skills: [...category.skills, skill] })
    setShowAddSkill(false)
  }

  function updateSkill(updated: LocalSkill) {
    onChange({ ...category, skills: category.skills.map((s) => (s._id === updated._id ? updated : s)) })
    setEditingSkillId(null)
  }

  function confirmDeleteSkill(id: string) {
    onChange({ ...category, skills: category.skills.filter((s) => s._id !== id) })
    setPendingDelete(null)
  }

  function moveSkill(index: number, dir: 'up' | 'down') {
    const sk = [...category.skills]
    const target = dir === 'up' ? index - 1 : index + 1
    ;[sk[index], sk[target]] = [sk[target], sk[index]]
    onChange({ ...category, skills: sk })
  }

  return (
    <>
      <DeleteSkillDialog
        skillName={pendingDelete?.name ?? ''}
        open={!!pendingDelete}
        onConfirm={() => pendingDelete && confirmDeleteSkill(pendingDelete._id)}
        onCancel={() => setPendingDelete(null)}
      />

      <div className="rounded-xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: category.colour }} />

        <div className="p-4 space-y-3">
          <div className="flex items-start gap-2">
            <div className="flex shrink-0 flex-col">
              <button
                type="button"
                onClick={onMoveUp}
                disabled={isFirst}
                className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
                aria-label="Move category up"
              >
                <ChevronUp className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={isLast}
                className="p-0.5 text-white/30 hover:text-white/60 disabled:opacity-20"
                aria-label="Move category down"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              {editingName ? (
                <Input
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitName()
                    if (e.key === 'Escape') { setEditingName(false); setNameInput(category.name) }
                  }}
                  className="h-7 text-sm font-semibold"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  className="text-left text-sm font-semibold text-white/90 hover:text-white transition-colors"
                >
                  {category.name || <span className="text-white/30 italic">Untitled category</span>}
                </button>
              )}
              <div className="mt-2">
                <ColourPicker value={category.colour} onChange={(c) => onChange({ ...category, colour: c })} />
              </div>
            </div>

            <Button size="icon-sm" variant="ghost" onClick={onDelete} aria-label="Delete category">
              <Trash2 className="size-3.5 text-red-400/70" />
            </Button>
          </div>

          {category.skills.length > 0 && (
            <div className="rounded-lg border border-white/6 bg-black/20 px-3">
              {category.skills.map((skill, si) =>
                editingSkillId === skill._id ? (
                  <div key={skill._id} className="py-2">
                    <SkillForm
                      initial={skill}
                      onSave={updateSkill}
                      onCancel={() => setEditingSkillId(null)}
                      submitLabel="Save changes"
                    />
                  </div>
                ) : (
                  <SkillRow
                    key={skill._id}
                    skill={skill}
                    isFirst={si === 0}
                    isLast={si === category.skills.length - 1}
                    onEdit={() => { setEditingSkillId(skill._id); setShowAddSkill(false) }}
                    onDelete={() => setPendingDelete(skill)}
                    onMoveUp={() => moveSkill(si, 'up')}
                    onMoveDown={() => moveSkill(si, 'down')}
                  />
                ),
              )}
            </div>
          )}

          {showAddSkill && (
            <SkillForm
              onSave={addSkill}
              onCancel={() => setShowAddSkill(false)}
              submitLabel="Add skill"
            />
          )}

          {!showAddSkill && editingSkillId === null && (
            <button
              type="button"
              onClick={() => setShowAddSkill(true)}
              className="flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/70 transition-colors"
            >
              <Plus className="size-3.5" />
              Add skill
            </button>
          )}
        </div>
      </div>
    </>
  )
}

// ─── Embed Status Panel ───────────────────────────────────────────────────────

type EmbedStatusBadgeVariant = 'success-light' | 'warning-light' | 'info-light' | 'destructive-light' | 'outline'

function getEmbedStatusBadge(status: string): { variant: EmbedStatusBadgeVariant; label: string } {
  switch (status) {
    case 'ready':      return { variant: 'success-light',     label: 'Ready' }
    case 'pending':    return { variant: 'warning-light',     label: 'Queued' }
    case 'processing': return { variant: 'info-light',        label: 'Indexing' }
    case 'failed':     return { variant: 'destructive-light', label: 'Failed' }
    default:           return { variant: 'outline',           label: status }
  }
}

function EmbedSkillRow({
  skill,
  onRetry,
  isRetrying,
}: {
  skill: SkillEmbedStatus
  onRetry: () => void
  isRetrying: boolean
}) {
  const { variant, label } = getEmbedStatusBadge(skill.embedStatus)
  const isActive = skill.embedStatus === 'pending' || skill.embedStatus === 'processing'
  const isFailed = skill.embedStatus === 'failed'

  return (
    <div className="flex items-center gap-3 border-b border-white/6 px-1 py-2.5 last:border-0">
      {skill.embedStatus === 'ready' ? (
        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400/70" />
      ) : isActive ? (
        <Spinner className="size-3.5 shrink-0 text-white/40" />
      ) : (
        <div className="size-3.5 shrink-0 rounded-full border border-white/20" />
      )}

      <div className="min-w-0 flex-1">
        <span className="truncate text-sm text-white/75">{skill.name}</span>
        {skill.embedStep && isActive && (
          <p className="text-[10px] text-white/35">{skill.embedStep}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge size="sm" variant={variant} radius="full">{label}</Badge>
        {isFailed && (
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onRetry}
            disabled={isRetrying}
            aria-label="Retry embedding"
          >
            {isRetrying ? <Spinner className="size-3" /> : <RotateCcw className="size-3 text-white/50" />}
          </Button>
        )}
      </div>
    </div>
  )
}

function EmbedStatusPanel({ onEdit }: { onEdit: () => void }) {
  const { skills, isLoading, summary } = useSkillTreeStatus(true)
  const retry = useRetrySkillEmbed()

  const readyPct = summary.total > 0 ? Math.round((summary.ready / summary.total) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/8 bg-white/4 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[10px] font-semibold tracking-wider text-white/55 uppercase">
            Skill Indexing
          </p>
          <span className="text-[11px] text-white/40">
            {summary.ready} / {summary.total} ready
          </span>
        </div>

        <Progress value={readyPct} className="mb-3 h-1.5" />

        <div className="flex flex-wrap gap-3 text-[11px] text-white/50">
          {summary.ready > 0 && <span className="text-emerald-400/80">{summary.ready} ready</span>}
          {summary.pending > 0 && <span className="text-amber-400/80">{summary.pending} indexing</span>}
          {summary.failed > 0 && <span className="text-red-400/80">{summary.failed} failed</span>}
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-white/8 bg-white/4 px-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 border-b border-white/6 py-2.5 last:border-0">
              <Skeleton className="size-3.5 shrink-0 rounded-full bg-white/8" />
              <Skeleton className="h-3.5 w-40 bg-white/8" />
              <Skeleton className="ml-auto h-4 w-14 rounded-full bg-white/6" />
            </div>
          ))}
        </div>
      ) : skills.length > 0 ? (
        <div className="rounded-xl border border-white/8 bg-white/4 px-4">
          {skills.map((skill) => (
            <EmbedSkillRow
              key={skill.id}
              skill={skill}
              onRetry={() => retry.mutate(skill.id)}
              isRetrying={retry.isPending && retry.variables === skill.id}
            />
          ))}
        </div>
      ) : null}

      <button
        type="button"
        onClick={onEdit}
        className="text-[12px] text-white/35 hover:text-white/55 transition-colors"
      >
        ← Edit skill tree
      </button>
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkillsPageSkeleton() {
  return (
    <div className="max-w-xl space-y-4">
      {[0, 1].map((ci) => (
        <div key={ci} className="rounded-xl border border-white/8 bg-white/3 overflow-hidden">
          <Skeleton className="h-1 w-full bg-white/10" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-48 bg-white/8" />
            <div className="rounded-lg border border-white/6 bg-black/20 px-3">
              {[0, 1, 2].map((si) => (
                <div key={si} className="flex items-center gap-3 border-b border-white/6 py-2.5 last:border-0">
                  <Skeleton className="h-3.5 w-36 bg-white/8" />
                  <Skeleton className="h-4 w-16 rounded-full bg-white/6" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Skills Page ──────────────────────────────────────────────────────────────

export function SkillsPage() {
  const { data: existingTree, isLoading } = useDashboardSkillTree()
  const save = useDashboardSaveSkillTree()

  const [saved, setSaved] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const showEmbedPanel = !editMode && (saved || (!!existingTree && existingTree.length > 0))

  const [categories, setCategories] = useState<LocalCategory[]>([])
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [addCategoryName, setAddCategoryName] = useState('')
  const [addCategoryColour, setAddCategoryColour] = useState(CATEGORY_COLOURS[0])
  const [submitErrors, setSubmitErrors] = useState<string[]>([])
  const [showQuizDialog, setShowQuizDialog] = useState(false)
  const [pendingPayload, setPendingPayload] = useState<Parameters<typeof save.mutate>[0] | null>(null)

  useEffect(() => {
    if (!existingTree?.length) return
    setCategories(
      existingTree.map((cat) => ({
        _id: crypto.randomUUID(),
        name: cat.name,
        colour: cat.colour,
        skills: cat.skills.map((s) => ({
          _id: crypto.randomUUID(),
          name: s.name,
          description: s.description ?? '',
          estimatedHours: Number(s.estimatedHours) as number | '',
          completionType: s.completionType as CompletionType,
          tlNote: s.tlNote ?? '',
        })),
      })),
    )
  }, [existingTree])

  function addCategory() {
    if (!addCategoryName.trim()) {
      toast.error('Category name is required')
      return
    }
    setCategories((prev) => [
      ...prev,
      makeCategory({ name: addCategoryName.trim(), colour: addCategoryColour }),
    ])
    setAddCategoryName('')
    setAddCategoryColour(CATEGORY_COLOURS[0])
    setShowAddCategory(false)
  }

  function moveCategory(index: number, dir: 'up' | 'down') {
    const next = [...categories]
    const target = dir === 'up' ? index - 1 : index + 1
    ;[next[index], next[target]] = [next[target], next[index]]
    setCategories(next)
  }

  function buildPayload() {
    return {
      categories: categories.map((cat, ci) => ({
        name: cat.name,
        colour: cat.colour,
        position: ci,
        skills: cat.skills.map((skill, si) => ({
          name: skill.name,
          description: skill.description || undefined,
          estimatedHours: Number(skill.estimatedHours),
          completionType: skill.completionType,
          tlNote: skill.tlNote || undefined,
          position: si,
        })),
      })),
    }
  }

  function validateAndSubmit() {
    const errs: string[] = []
    if (categories.length === 0) errs.push('Add at least one category to save')
    for (const cat of categories) {
      if (cat.skills.length === 0) errs.push(`"${cat.name || 'Untitled category'}" must have at least one skill`)
    }
    setSubmitErrors(errs)
    if (errs.length > 0) return

    const payload = buildPayload()
    const hasQuizSkills = categories.some((cat) => cat.skills.some((s) => s.completionType === 'quiz'))

    if (hasQuizSkills) {
      setPendingPayload(payload)
      setShowQuizDialog(true)
      return
    }

    doSave(payload)
  }

  function doSave(payload: ReturnType<typeof buildPayload>) {
    save.mutate(payload, {
      onSuccess: () => {
        toast.success('Skill tree saved')
        setSaved(true)
        setEditMode(false)
      },
    })
  }

  const skillCount = categories.reduce((acc, c) => acc + c.skills.length, 0)
  const canSubmit = categories.length > 0 && categories.every((c) => c.skills.length > 0)

  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-white/90">Skill Tree</h1>
          <p className="text-sm text-white/45 mt-0.5">Define and manage the skills your interns need to master.</p>
        </div>
        <SkillsPageSkeleton />
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8">
      <QuizRegenerationDialog
        open={showQuizDialog}
        onConfirm={() => {
          setShowQuizDialog(false)
          if (pendingPayload) doSave(pendingPayload)
          setPendingPayload(null)
        }}
        onCancel={() => {
          setShowQuizDialog(false)
          setPendingPayload(null)
        }}
      />

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-white/90">Skill Tree</h1>
          <p className="text-sm text-white/45 mt-0.5">Define and manage the skills your interns need to master.</p>
        </div>
        {!showEmbedPanel && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowAddCategory(true)}
            className="shrink-0"
          >
            <Plus className="size-3.5 mr-1.5" />
            Add Category
          </Button>
        )}
      </div>

      <div className="max-w-xl space-y-5">
        {showEmbedPanel ? (
          <EmbedStatusPanel onEdit={() => setEditMode(true)} />
        ) : (
          <>
            {/* Empty state */}
            {categories.length === 0 && !showAddCategory && (
              <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                <p className="text-sm text-white/40">No categories yet</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  onClick={() => setShowAddCategory(true)}
                >
                  <Plus className="size-3.5 mr-1.5" />
                  Add your first category
                </Button>
              </div>
            )}

            {/* Category list */}
            <div className="space-y-3">
              {categories.map((cat, ci) => (
                <CategoryCard
                  key={cat._id}
                  category={cat}
                  isFirst={ci === 0}
                  isLast={ci === categories.length - 1}
                  onChange={(updated) =>
                    setCategories((prev) => prev.map((c) => (c._id === updated._id ? updated : c)))
                  }
                  onDelete={() => setCategories((prev) => prev.filter((c) => c._id !== cat._id))}
                  onMoveUp={() => moveCategory(ci, 'up')}
                  onMoveDown={() => moveCategory(ci, 'down')}
                />
              ))}
            </div>

            {/* Add category form */}
            {showAddCategory && (
              <div className="rounded-xl border border-white/10 bg-white/4 p-4 space-y-3">
                <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">New category</p>
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/60">Category name</Label>
                  <Input
                    autoFocus
                    value={addCategoryName}
                    onChange={(e) => setAddCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addCategory()
                      if (e.key === 'Escape') setShowAddCategory(false)
                    }}
                    placeholder="e.g. Week 1 — Foundations"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/60">Colour</Label>
                  <ColourPicker value={addCategoryColour} onChange={setAddCategoryColour} />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addCategory}>Add category</Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowAddCategory(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {/* Add category button when list exists */}
            {!showAddCategory && categories.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAddCategory(true)}
                className="flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/70 transition-colors"
              >
                <Plus className="size-3.5" />
                Add category
              </button>
            )}

            {/* Validation errors */}
            {submitErrors.length > 0 && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 space-y-1">
                {submitErrors.map((err) => (
                  <p key={err} className="text-[12px] text-red-400">{err}</p>
                ))}
              </div>
            )}

            {/* Save footer */}
            <div className="flex items-center gap-4">
              <Button
                size="lg"
                className="h-10 text-sm font-semibold sm:min-w-40"
                disabled={!canSubmit || save.isPending}
                onClick={validateAndSubmit}
              >
                {save.isPending ? <Spinner className="size-4 mr-2" /> : null}
                {save.isPending ? 'Saving…' : 'Save changes'}
              </Button>
              {categories.length > 0 && (
                <span className="text-xs text-white/40">
                  {categories.length} {categories.length === 1 ? 'category' : 'categories'},{' '}
                  {skillCount} {skillCount === 1 ? 'skill' : 'skills'}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
