import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Eye, EyeOff, Link2, RefreshCw } from 'lucide-react'
import { useRouter } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { useGenerateInviteLink, useInviteLink } from '../hooks/use-invite-link'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function maskUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const token = parsed.searchParams.get('token') ?? ''
    const masked = token.slice(0, 8) + '••••••••••••••••••••••••'
    parsed.searchParams.set('token', masked)
    return parsed.toString()
  } catch {
    return url
  }
}

function expiryLabel(expiresAt: string | Date | null): string {
  if (!expiresAt) return 'Never expires'
  const d = new Date(expiresAt)
  const diff = d.getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  return `Expires in ${days} day${days === 1 ? '' : 's'}`
}

function addDays(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function InviteInternsSkeleton() {
  return (
    <div className="max-w-xl space-y-4">
      <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-2">
        <Skeleton className="h-3 w-24 bg-white/8" />
        <Skeleton className="h-4 w-80 bg-white/6" />
      </div>
      <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-3">
        <Skeleton className="h-3 w-32 bg-white/8" />
        <Skeleton className="h-9 w-full bg-white/6" />
        <Skeleton className="h-3 w-24 bg-white/8" />
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function InviteInternsForm() {
  const router = useRouter()
  const { data, isLoading } = useInviteLink()
  const generate = useGenerateInviteLink()

  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [expiry, setExpiry] = useState<'3' | '7' | '14' | '30' | 'never'>('30')
  const [showRegenWarning, setShowRegenWarning] = useState(false)
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const inviteUrl = data?.data?.inviteUrl ?? null
  const expiresAt = data?.data?.expiresAt ?? null

  // Auto-hide reveal after 10 seconds
  useEffect(() => {
    if (revealed) {
      revealTimerRef.current = setTimeout(() => setRevealed(false), 10_000)
    }
    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current)
    }
  }, [revealed])

  function handleGenerate(isRegen = false) {
    if (isRegen) setShowRegenWarning(false)
    const expiresAtDate = expiry === 'never' ? undefined : addDays(Number(expiry))
    generate.mutate({ expiresAt: expiresAtDate })
  }

  function handleCopy() {
    if (!inviteUrl) return
    navigator.clipboard.writeText(inviteUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (isLoading) return <InviteInternsSkeleton />

  return (
    <div className="max-w-xl space-y-5">
      {/* Info card */}
      <div className="rounded-xl border border-white/8 bg-white/4 p-4">
        <p className="mb-1 text-[10px] font-semibold tracking-wider text-white/55 uppercase">
          Invite Link
        </p>
        <p className="text-sm text-white/60">
          Share this link with your interns. Anyone who opens it can create an account and join your department directly into the active cohort.
        </p>
      </div>

      {/* Link section */}
      {inviteUrl ? (
        <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-4">
          {/* URL row */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-white/60">Invite URL</Label>
              {expiresAt && (
                <span className="text-[10px] text-white/35">{expiryLabel(expiresAt)}</span>
              )}
              {!expiresAt && (
                <span className="text-[10px] text-white/35">Never expires</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <p className="truncate font-mono text-[11px] text-white/70 select-none">
                  {revealed ? inviteUrl : maskUrl(inviteUrl)}
                </p>
              </div>
              {/* Reveal toggle */}
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-white/50 transition-colors hover:border-white/20 hover:text-white/80"
                aria-label={revealed ? 'Hide link' : 'Reveal link (10 seconds)'}
                title={revealed ? 'Hide' : 'Reveal for 10 seconds'}
              >
                {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              {/* Copy */}
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-white/50 transition-colors hover:border-white/20 hover:text-white/80"
                aria-label="Copy invite link"
                title="Copy to clipboard"
              >
                {copied ? (
                  <Check className="size-4 text-green-400" />
                ) : (
                  <Copy className="size-4" />
                )}
              </button>
            </div>
            {copied && (
              <p className="text-[11px] text-green-400">Copied to clipboard ✓</p>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-white/6" />

          {/* Regenerate section */}
          <div className="space-y-2">
            <p className="text-[11px] text-white/40">
              Generate a new link to invalidate the current one.
            </p>

            <div className="flex items-center gap-2">
              <Select
                value={expiry}
                onValueChange={(v) => setExpiry(v as typeof expiry)}
              >
                <SelectTrigger className="h-8 w-36 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 days</SelectItem>
                  <SelectItem value="7">7 days</SelectItem>
                  <SelectItem value="14">14 days</SelectItem>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="never">Never expires</SelectItem>
                </SelectContent>
              </Select>

              {!showRegenWarning ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1.5"
                  onClick={() => setShowRegenWarning(true)}
                  disabled={generate.isPending}
                >
                  <RefreshCw className="size-3" />
                  New link
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-amber-400/80">This will invalidate the current link.</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
                    onClick={() => handleGenerate(true)}
                    disabled={generate.isPending}
                  >
                    {generate.isPending ? <Spinner className="size-3 mr-1" /> : null}
                    Confirm
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs"
                    onClick={() => setShowRegenWarning(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* No link yet — generation form */
        <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-4">
          <div className="flex items-center gap-3 pb-1">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <Link2 className="size-4 text-white/40" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/80">No invite link yet</p>
              <p className="text-[11px] text-white/40">Set an expiry and generate your link</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Link expiry</Label>
            <Select
              value={expiry}
              onValueChange={(v) => setExpiry(v as typeof expiry)}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3 days</SelectItem>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="never">Never expires</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            className="w-full gap-2"
            onClick={() => handleGenerate()}
            disabled={generate.isPending}
          >
            {generate.isPending ? <Spinner className="size-4" /> : <Link2 className="size-4" />}
            {generate.isPending ? 'Generating…' : 'Generate Invite Link'}
          </Button>
        </div>
      )}

      {/* Hint */}
      {inviteUrl && (
        <p className="text-[11px] text-white/30 leading-relaxed">
          Interns who open this link will be prompted to create an account and fill out your intake form before onboarding begins.
        </p>
      )}

      {/* Footer CTA */}
      <div className="flex items-center gap-4 pt-1">
        <Button
          size="lg"
          className="h-10 text-sm font-semibold sm:min-w-40"
          disabled={!inviteUrl}
          onClick={() => router.navigate({ to: '/dashboard' })}
        >
          Go to Dashboard →
        </Button>
        {!inviteUrl && (
          <p className="text-xs text-white/35">Generate a link first to continue</p>
        )}
      </div>
    </div>
  )
}
