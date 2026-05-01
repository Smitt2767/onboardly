import { AlertTriangle, Check, Copy, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import {
  DEPARTMENT_TYPES,
  EMBEDDING_MODELS,
  GENERATION_MODELS,
  MODEL_PROVIDER_MAP,
  type EmbeddingModel,
  type GenerationModel,
  type Provider,
} from '@/lib/constants/enums'
import { cn } from '@/lib/utils'

import { useArchiveCohort } from '../hooks/use-archive-cohort'
import { useDeleteDepartment } from '../hooks/use-delete-department'
import { useRegenerateInviteLink } from '../hooks/use-regenerate-invite-link'
import { useSaveAiModelSettings } from '../hooks/use-save-ai-model-settings'
import { useSaveDepartmentSettings } from '../hooks/use-save-department-settings'
import { useSaveInviteSettings } from '../hooks/use-save-invite-settings'
import { useSettingsData } from '../hooks/use-settings-data'
import { useUpdateProviderKey } from '../hooks/use-update-provider-key'

// ─── Types ────────────────────────────────────────────────────────────────────

type TabKey = 'department' | 'ai' | 'cohort' | 'danger'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(iso: string | null): string {
  if (!iso) return 'Unknown'
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

function relativeTime(iso: string | null): string {
  if (!iso) return 'Never'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(iso)
}

function statusDot(status: string) {
  const colors: Record<string, string> = {
    active: 'bg-green-500',
    quota_exceeded: 'bg-yellow-500',
    invalid: 'bg-red-500',
    pending: 'bg-zinc-500',
  }
  return (
    <span
      className={cn('inline-block size-2 shrink-0 rounded-full', colors[status] ?? 'bg-zinc-500')}
    />
  )
}

// ─── Tab navigation ──────────────────────────────────────────────────────────

const TABS: { key: TabKey; label: string }[] = [
  { key: 'department', label: 'Department' },
  { key: 'ai', label: 'AI Configuration' },
  { key: 'cohort', label: 'Cohort & Invites' },
  { key: 'danger', label: 'Danger Zone' },
]

function TabBar({
  active,
  dirty,
  onChange,
}: {
  active: TabKey
  dirty: boolean
  onChange: (t: TabKey) => void
}) {
  return (
    <div className="flex items-center gap-1 border-b border-white/8 px-6">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            'relative flex items-center gap-1.5 px-3 py-3 text-sm font-medium transition-colors',
            active === t.key
              ? 'text-white after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-white'
              : 'text-white/40 hover:text-white/70',
          )}
        >
          {t.label}
          {t.key === 'department' && dirty && (
            <span className="size-1.5 rounded-full bg-orange-400" />
          )}
          {t.key === 'danger' && <span className="size-1.5 rounded-full bg-red-500" />}
        </button>
      ))}
    </div>
  )
}

// ─── Department Tab ───────────────────────────────────────────────────────────

function DepartmentTab({
  name,
  type,
  description,
  onDirtyChange,
}: {
  name: string
  type: string
  description: string | null
  onDirtyChange: (dirty: boolean) => void
}) {
  const [form, setForm] = useState({ name, type, description: description ?? '' })
  const initial = useRef({ name, type, description: description ?? '' })
  const save = useSaveDepartmentSettings()
  const [saved, setSaved] = useState(false)

  const dirty =
    form.name !== initial.current.name ||
    form.type !== initial.current.type ||
    form.description !== initial.current.description

  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])

  function handleSave() {
    save.mutate(
      {
        name: form.name,
        type: form.type as (typeof DEPARTMENT_TYPES)[number],
        description: form.description,
      },
      {
        onSuccess: () => {
          initial.current = { ...form }
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
        },
        onError: () => toast.error('Failed to save department settings.'),
      },
    )
  }

  return (
    <div className="max-w-lg space-y-5 p-6">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-white">Department Settings</h2>
        <p className="text-xs text-white/40">
          Update your department's name, type, and description.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-white/50">Department name</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            maxLength={100}
            className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-white/50">Department type</Label>
          <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
            <SelectTrigger className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-white/50">Description</Label>
          <Textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            placeholder="What does this department do?"
            className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
          />
        </div>
      </div>

      <Button
        onClick={handleSave}
        disabled={!dirty || save.isPending}
        size="sm"
        className="min-w-[120px]"
      >
        {save.isPending ? (
          <Spinner className="size-3.5" />
        ) : saved ? (
          <span className="flex items-center gap-1.5 text-green-400">
            <Check className="size-3.5" /> Saved
          </span>
        ) : (
          'Save Changes'
        )}
      </Button>
    </div>
  )
}

// ─── Provider Key Card ────────────────────────────────────────────────────────

function ProviderKeyCard({
  provider,
  status,
}: {
  provider: Provider
  status: { maskedKey: string; keyStatus: string; keyLastVerifiedAt: string | null } | undefined
}) {
  const [editing, setEditing] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const update = useUpdateProviderKey()

  const keyStatus = status?.keyStatus ?? 'not_configured'

  function handleSubmit() {
    if (!apiKey.trim()) return
    update.mutate(
      { provider, apiKey: apiKey.trim() },
      {
        onSuccess: () => {
          setEditing(false)
          setApiKey('')
        },
      },
    )
  }

  const statusLabel: Record<string, string> = {
    active: 'Connected and working',
    quota_exceeded: 'Quota exceeded',
    invalid: 'Invalid key',
    pending: 'Pending verification',
    not_configured: 'Not configured',
  }

  return (
    <div className="space-y-3 rounded-lg border border-white/8 bg-white/[0.02] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {statusDot(keyStatus)}
          <span className="text-sm font-medium text-white capitalize">{provider}</span>
        </div>
        {!editing && keyStatus !== 'not_configured' && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs text-white/50 hover:text-white"
            onClick={() => setEditing(true)}
          >
            Update Key
          </Button>
        )}
      </div>

      <div className="space-y-0.5 text-xs text-white/40">
        <div>{statusLabel[keyStatus] ?? keyStatus}</div>
        {status?.keyLastVerifiedAt && (
          <div>Last verified: {relativeTime(status.keyLastVerifiedAt)}</div>
        )}
        {status?.maskedKey && <div>Current key: {status.maskedKey}</div>}
      </div>

      {(editing || keyStatus === 'not_configured') && (
        <div className="flex items-center gap-2">
          <Input
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter API key"
            className="h-8 border-white/10 bg-white/5 text-xs focus-visible:ring-white/20"
          />
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!apiKey.trim() || update.isPending}
            className="h-8 shrink-0"
          >
            {update.isPending ? <Spinner className="size-3" /> : 'Verify & Save'}
          </Button>
          {editing && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditing(false)
                setApiKey('')
              }}
              className="h-8 shrink-0 text-white/40 hover:text-white"
            >
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── AI Tab ───────────────────────────────────────────────────────────────────

function AiTab({
  generationModel,
  embeddingModel,
  requiredProviders,
  providerStatuses,
}: {
  generationModel: string
  embeddingModel: string
  requiredProviders: string[]
  providerStatuses: Record<
    string,
    { maskedKey: string; keyStatus: string; keyLastVerifiedAt: string | null }
  >
}) {
  const [genModel, setGenModel] = useState(generationModel as GenerationModel)
  const [embedModel, setEmbedModel] = useState(embeddingModel as EmbeddingModel)
  const [saved, setSaved] = useState(false)
  const save = useSaveAiModelSettings()

  const newRequiredProviders = Array.from(
    new Set([...MODEL_PROVIDER_MAP[genModel], ...MODEL_PROVIDER_MAP[embedModel]]),
  )

  const embeddingChanged = embedModel !== embeddingModel

  function handleSave() {
    save.mutate(
      { generationModel: genModel, embeddingModel: embedModel },
      {
        onSuccess: (result) => {
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
          if (result.data.keysCleared) {
            toast.warning('Model changed — provider keys have been cleared. Please re-add them.')
          } else {
            toast.success('AI model settings saved.')
          }
        },
        onError: () => toast.error('Failed to save model settings.'),
      },
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Models section */}
      <div className="max-w-lg space-y-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-white">AI Models</h2>
          <p className="text-xs text-white/40">
            Choose the models used for content generation and embeddings.
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/50">Generation model</Label>
            <Select value={genModel} onValueChange={(v) => setGenModel(v as GenerationModel)}>
              <SelectTrigger className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GENERATION_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/50">Embedding model</Label>
            <Select value={embedModel} onValueChange={(v) => setEmbedModel(v as EmbeddingModel)}>
              <SelectTrigger className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMBEDDING_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/40">
          <span>Required providers:</span>
          <span className="text-white/70 capitalize">{newRequiredProviders.join(', ')}</span>
        </div>

        {embeddingChanged && (
          <div className="flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 px-3 py-2.5">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-yellow-500" />
            <p className="text-xs text-yellow-400/80">
              Changing the embedding model will not automatically re-index existing knowledge
              documents. You'll need to re-upload them.
            </p>
          </div>
        )}

        <Button onClick={handleSave} disabled={save.isPending} size="sm" className="min-w-[160px]">
          {save.isPending ? (
            <Spinner className="size-3.5" />
          ) : saved ? (
            <span className="flex items-center gap-1.5 text-green-400">
              <Check className="size-3.5" /> Saved
            </span>
          ) : (
            'Save Model Settings'
          )}
        </Button>
      </div>

      {/* Provider keys section */}
      <div className="max-w-lg space-y-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-white">Provider Keys</h2>
          <p className="text-xs text-white/40">API keys for each required AI provider.</p>
        </div>

        {newRequiredProviders.map((provider) => (
          <ProviderKeyCard
            key={provider}
            provider={provider as Provider}
            status={providerStatuses[provider]}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Archive Cohort Dialog ────────────────────────────────────────────────────

function ArchiveCohortDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const archive = useArchiveCohort()

  function handleArchive() {
    if (!name.trim()) return
    archive.mutate(
      { newCohortName: name.trim() },
      {
        onSuccess: () => {
          toast.success('Cohort archived. New cohort started.')
          onClose()
          setName('')
        },
        onError: () => toast.error('Failed to archive cohort.'),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Archive Current Cohort</DialogTitle>
          <DialogDescription>
            This will archive the current cohort and start a fresh one. Existing intern progress is
            preserved, but current interns will lose access until re-invited.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <ul className="space-y-1 text-xs text-white/50">
            <li>• Current cohort data is preserved in read-only state</li>
            <li>• A new empty cohort will be created</li>
            <li>• The existing invite link will be invalidated</li>
          </ul>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/50">New cohort name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Summer 2026"
              maxLength={100}
              className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} size="sm">
            Cancel
          </Button>
          <Button onClick={handleArchive} disabled={!name.trim() || archive.isPending} size="sm">
            {archive.isPending ? <Spinner className="size-3.5" /> : 'Archive & Start New Cohort'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Cohort Tab ───────────────────────────────────────────────────────────────

const EXPIRY_OPTIONS = [
  { label: '3 days', days: 3 },
  { label: '7 days', days: 7 },
  { label: '14 days', days: 14 },
  { label: '30 days', days: 30 },
  { label: 'Never', days: null },
]

function CohortTab({
  cohort,
  inviteLink,
}: {
  cohort: { id: string; name: string; startDate: string | null; internCount: number } | null
  inviteLink: { token: string; url: string; expiresAt: string | null } | null
}) {
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [expiryDays, setExpiryDays] = useState<number | null>(null)
  const [inviteSettingsSaved, setInviteSettingsSaved] = useState(false)
  const saveInvite = useSaveInviteSettings()
  const regenerate = useRegenerateInviteLink()

  const maskedUrl = inviteLink
    ? inviteLink.url.replace(/\/join\/[^/]+/, '/join/••••••••••••••')
    : null

  function handleCopy() {
    if (!inviteLink) return
    navigator.clipboard.writeText(inviteLink.url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleSaveInvite() {
    const expiresAt = expiryDays ? new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000) : null
    saveInvite.mutate(
      { expiresAt },
      {
        onSuccess: () => {
          setInviteSettingsSaved(true)
          setTimeout(() => setInviteSettingsSaved(false), 2500)
          toast.success('Invite settings saved.')
        },
        onError: () => toast.error('Failed to save invite settings.'),
      },
    )
  }

  function handleRegenerate() {
    regenerate.mutate(undefined, {
      onSuccess: () => toast.success('Invite link regenerated.'),
      onError: () => toast.error('Failed to regenerate invite link.'),
    })
  }

  return (
    <div className="space-y-6 p-6">
      <ArchiveCohortDialog open={archiveOpen} onClose={() => setArchiveOpen(false)} />

      {/* Cohort card */}
      <div className="max-w-lg space-y-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-white">Current Cohort</h2>
        </div>

        {cohort ? (
          <div className="rounded-lg border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-white">{cohort.name}</p>
                <p className="text-xs text-white/40">
                  Started {formatDate(cohort.startDate)} · {cohort.internCount} intern
                  {cohort.internCount !== 1 ? 's' : ''}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs text-white/50 hover:text-white"
                onClick={() => setArchiveOpen(true)}
              >
                Archive & Start New
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-white/40">No active cohort found.</p>
        )}
      </div>

      {/* Invite link */}
      <div className="max-w-lg space-y-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-white">Invite Link</h2>
          <p className="text-xs text-white/40">Share this link with interns to join your cohort.</p>
        </div>

        {inviteLink ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1 truncate rounded-md border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-white/60">
                {revealed ? inviteLink.url : maskedUrl}
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-white/40 hover:text-white"
                onClick={() => setRevealed((r) => !r)}
              >
                {revealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-white/40 hover:text-white"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="size-3.5 text-green-400" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
            </div>

            {inviteLink.expiresAt && (
              <p className="text-xs text-white/40">Expires {formatDate(inviteLink.expiresAt)}</p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs text-white/50">Expiry</Label>
              <Select
                value={expiryDays?.toString() ?? 'null'}
                onValueChange={(v) => setExpiryDays(v === 'null' ? null : Number(v))}
              >
                <SelectTrigger className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPIRY_OPTIONS.map((o) => (
                    <SelectItem key={o.label} value={o.days?.toString() ?? 'null'}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleSaveInvite}
                disabled={saveInvite.isPending}
                className="min-w-[140px]"
              >
                {saveInvite.isPending ? (
                  <Spinner className="size-3.5" />
                ) : inviteSettingsSaved ? (
                  <span className="flex items-center gap-1.5 text-green-400">
                    <Check className="size-3.5" /> Saved
                  </span>
                ) : (
                  'Save Invite Settings'
                )}
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={handleRegenerate}
                disabled={regenerate.isPending}
                className="text-white/40 hover:text-white"
                title="This invalidates the current link immediately"
              >
                {regenerate.isPending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <RefreshCw className="size-3.5" />
                )}
                Regenerate
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-white/40">No invite link configured.</p>
            <Button size="sm" onClick={handleRegenerate} disabled={regenerate.isPending || !cohort}>
              {regenerate.isPending ? <Spinner className="size-3.5" /> : 'Generate Invite Link'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Delete Department Dialog ─────────────────────────────────────────────────

function DeleteDepartmentDialog({
  open,
  departmentName,
  onClose,
}: {
  open: boolean
  departmentName: string
  onClose: () => void
}) {
  const [confirmName, setConfirmName] = useState('')
  const deleteDept = useDeleteDepartment()

  const matches = confirmName === departmentName

  function handleDelete() {
    if (!matches) return
    deleteDept.mutate(
      { confirmName },
      {
        onError: () => toast.error('Failed to delete department.'),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md border-red-500/20">
        <DialogHeader>
          <DialogTitle className="text-red-400">Delete Department</DialogTitle>
          <DialogDescription>
            This will permanently delete <strong>{departmentName}</strong> and all associated data
            including cohorts, interns, skill trees, and documents. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/50">
              Type <span className="font-mono text-white/80">{departmentName}</span> to confirm
            </Label>
            <Input
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              placeholder={departmentName}
              className="border-red-500/20 bg-white/5 text-sm focus-visible:ring-red-500/30"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={!matches || deleteDept.isPending}
            size="sm"
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {deleteDept.isPending ? (
              <Spinner className="size-3.5" />
            ) : (
              'Permanently Delete Department'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Danger Tab ───────────────────────────────────────────────────────────────

function DangerTab({ departmentName }: { departmentName: string }) {
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <div className="p-6">
      <DeleteDepartmentDialog
        open={deleteOpen}
        departmentName={departmentName}
        onClose={() => setDeleteOpen(false)}
      />

      <div className="max-w-lg space-y-4 rounded-lg border border-red-500/20 bg-red-500/5 p-5">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-red-400">Delete Department</h2>
          <p className="text-xs text-white/50">
            Permanently deletes <strong className="text-white/80">{departmentName}</strong> and all
            associated data: cohorts, interns, skill trees, knowledge documents, and provider keys.
            You will be signed out immediately.
          </p>
        </div>

        <Button
          size="sm"
          className="bg-red-600 text-white hover:bg-red-700"
          onClick={() => setDeleteOpen(true)}
        >
          Delete Department
        </Button>
      </div>
    </div>
  )
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function SettingsSkeleton() {
  return (
    <div className="space-y-5 p-6">
      <Skeleton className="h-4 w-40" />
      <div className="max-w-lg space-y-3">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function SettingsPage({
  initialTab = 'department',
  onTabChange,
}: {
  initialTab?: TabKey
  onTabChange?: (tab: TabKey) => void
}) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab)
  const [deptDirty, setDeptDirty] = useState(false)

  function handleTabChange(tab: TabKey) {
    setActiveTab(tab)
    onTabChange?.(tab)
  }
  const { settings, isLoading } = useSettingsData()

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-1 border-b border-white/8 px-6">
          {TABS.map((t) => (
            <Skeleton key={t.key} className="my-3 h-4 w-20" />
          ))}
        </div>
        <SettingsSkeleton />
      </div>
    )
  }

  if (!settings) return null

  return (
    <div className="flex flex-col">
      <TabBar active={activeTab} dirty={deptDirty} onChange={handleTabChange} />

      {activeTab === 'department' && (
        <DepartmentTab
          name={settings.department.name}
          type={settings.department.type}
          description={settings.department.description}
          onDirtyChange={setDeptDirty}
        />
      )}

      {activeTab === 'ai' && (
        <AiTab
          generationModel={settings.department.generationModel}
          embeddingModel={settings.department.embeddingModel}
          requiredProviders={settings.providerKeys.requiredProviders}
          providerStatuses={settings.providerKeys.statuses}
        />
      )}

      {activeTab === 'cohort' && (
        <CohortTab cohort={settings.cohort} inviteLink={settings.inviteLink} />
      )}

      {activeTab === 'danger' && <DangerTab departmentName={settings.department.name} />}
    </div>
  )
}
