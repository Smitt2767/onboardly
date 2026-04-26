import { Check, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth/auth-client'
import { cn } from '@/lib/utils'

import { useChangeInternPassword } from '../hooks/use-change-intern-password'
import { useUpdateInternProfile } from '../hooks/use-update-intern-profile'

// ─── Profile Section ─────────────────────────────────────────────────────────

function ProfileSection() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  const [name, setName] = useState(user?.name ?? '')
  const [saved, setSaved] = useState(false)
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (user?.name) setName(user.name)
  }, [user?.name])

  const update = useUpdateInternProfile()
  const isDirty = name.trim() !== (user?.name ?? '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isDirty || update.isPending) return
    update.mutate(name.trim(), {
      onSuccess: () => {
        setSaved(true)
        if (savedTimer.current) clearTimeout(savedTimer.current)
        savedTimer.current = setTimeout(() => setSaved(false), 2000)
      },
    })
  }

  return (
    <section className="rounded-xl border border-border/60 bg-card p-6">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Profile</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="display-name" className="text-xs text-muted-foreground">
            Display Name
          </Label>
          <Input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
            autoComplete="name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs text-muted-foreground">
            Email
          </Label>
          <Input
            id="email"
            value={user?.email ?? ''}
            disabled
            className="text-muted-foreground"
            autoComplete="email"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            size="sm"
            disabled={!isDirty || update.isPending}
            className="min-w-[110px]"
          >
            {update.isPending ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                Saving…
              </>
            ) : saved ? (
              <>
                <Check className="mr-1.5 size-3.5 text-green-500" />
                <span className="text-green-600 dark:text-green-400">Saved</span>
              </>
            ) : (
              'Save Changes'
            )}
          </Button>

          {update.isError && (
            <p className="text-xs text-destructive">Something went wrong. Please try again.</p>
          )}
        </div>
      </form>
    </section>
  )
}

// ─── Password Section ─────────────────────────────────────────────────────────

type PasswordField = 'current' | 'new' | 'confirm'

function PasswordSection() {
  const [fields, setFields] = useState({ current: '', new: '', confirm: '' })
  const [show, setShow] = useState<Record<PasswordField, boolean>>({
    current: false,
    new: false,
    confirm: false,
  })
  const [confirmError, setConfirmError] = useState('')
  const [currentError, setCurrentError] = useState('')
  const [succeeded, setSucceeded] = useState(false)
  const succeededTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const change = useChangeInternPassword()

  function toggleShow(field: PasswordField) {
    setShow((prev) => ({ ...prev, [field]: !prev[field] }))
  }

  function setField(field: PasswordField, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }))
    if (field === 'confirm' || field === 'new') setConfirmError('')
    if (field === 'current') setCurrentError('')
  }

  const allFilled = fields.current && fields.new && fields.confirm
  const disabled = !allFilled || change.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setConfirmError('')
    setCurrentError('')

    if (fields.new !== fields.confirm) {
      setConfirmError('Passwords do not match')
      return
    }

    change.mutate(
      { currentPassword: fields.current, newPassword: fields.new },
      {
        onSuccess: () => {
          setFields({ current: '', new: '', confirm: '' })
          setSucceeded(true)
          if (succeededTimer.current) clearTimeout(succeededTimer.current)
          succeededTimer.current = setTimeout(() => setSucceeded(false), 3000)
        },
        onError: (err) => {
          const msg = (err as any)?.message ?? ''
          if (msg.includes('Current password is incorrect')) {
            setCurrentError('Current password is incorrect')
          }
        },
      },
    )
  }

  return (
    <section className="rounded-xl border border-border/60 bg-card p-6">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Change Password</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput
          id="current-password"
          label="Current Password"
          value={fields.current}
          show={show.current}
          onToggle={() => toggleShow('current')}
          onChange={(v) => setField('current', v)}
          autoComplete="current-password"
          error={currentError}
        />

        <PasswordInput
          id="new-password"
          label="New Password"
          value={fields.new}
          show={show.new}
          onToggle={() => toggleShow('new')}
          onChange={(v) => setField('new', v)}
          autoComplete="new-password"
          minLength={8}
        />

        <PasswordInput
          id="confirm-password"
          label="Confirm New Password"
          value={fields.confirm}
          show={show.confirm}
          onToggle={() => toggleShow('confirm')}
          onChange={(v) => setField('confirm', v)}
          autoComplete="new-password"
          error={confirmError}
        />

        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" disabled={disabled} className="min-w-[130px]">
            {change.isPending ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                Updating…
              </>
            ) : (
              'Update Password'
            )}
          </Button>

          {succeeded && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400">
              <Check className="size-3.5" />
              Password updated
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

// ─── PasswordInput helper ─────────────────────────────────────────────────────

function PasswordInput({
  id,
  label,
  value,
  show,
  onToggle,
  onChange,
  autoComplete,
  minLength,
  error,
}: {
  id: string
  label: string
  value: string
  show: boolean
  onToggle: () => void
  onChange: (v: string) => void
  autoComplete?: string
  minLength?: number
  error?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          className={cn('pr-9', error && 'border-destructive focus-visible:ring-destructive')}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 transition-colors hover:text-muted-foreground"
          tabIndex={-1}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function InternSettingsPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-8">
      <h2 className="mb-6 text-lg font-semibold text-foreground">Settings</h2>
      <div className="space-y-6">
        <ProfileSection />
        <PasswordSection />
      </div>
    </div>
  )
}
