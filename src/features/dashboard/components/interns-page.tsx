import { useMemo, useState } from 'react'
import { ChevronRight, Users } from 'lucide-react'
import { Link } from '@tanstack/react-router'

import { Badge } from '@/components/reui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { InternListItem } from '../functions/get-interns-list'
import { useInternsList } from '../hooks/use-interns-list'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string | null): string {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

type FilterStatus = 'all' | 'stuck' | 'awaiting' | 'active'
type SortBy = 'progress' | 'lastActive' | 'name'

// column template shared by header + rows
const COLS = 'grid-cols-[minmax(180px,2fr)_60px_160px_70px_110px_44px_72px_24px]'

// ─── Skeleton Row ─────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <div className={cn('grid items-center gap-x-4 border-b border-white/6 px-5 py-3.5 last:border-0', COLS)}>
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 shrink-0 rounded-full bg-white/8" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-28 bg-white/8" />
          <Skeleton className="h-2.5 w-40 bg-white/5" />
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-3 w-3/4 bg-white/6" />
      ))}
      <div />
    </div>
  )
}

// ─── Intern Row ───────────────────────────────────────────────────────────────

function InternRow({ intern }: { intern: InternListItem }) {
  const initials = intern.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  const hasReviews = intern.submissionsAwaitingReview > 0

  return (
    <Link
      to="/dashboard/interns/$id"
      params={{ id: intern.id }}
      className={cn(
        'group grid items-center gap-x-4 border-b border-white/6 px-5 py-3.5 transition-colors last:border-0 hover:bg-white/3',
        COLS,
      )}
    >
      {/* Name */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-medium text-white/70">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-medium text-white">{intern.name}</p>
            {intern.isStuck && (
              <Badge size="sm" variant="warning-light" radius="full" className="shrink-0">
                Stuck
              </Badge>
            )}
          </div>
          <p className="truncate text-[11px] text-white/35">{intern.email}</p>
        </div>
      </div>

      {/* Week */}
      <span className="text-xs text-white/50">{intern.currentWeek}</span>

      {/* Progress */}
      <div className="flex items-center gap-2.5">
        <Progress value={intern.overallProgress} className="h-1 flex-1" />
        <span className="w-8 shrink-0 text-right text-xs tabular-nums text-white/50">
          {intern.overallProgress}%
        </span>
      </div>

      {/* Points */}
      <span className="text-xs tabular-nums text-white/50">{intern.totalPoints.toLocaleString()}</span>

      {/* Last Active */}
      <span className="text-xs text-white/40">{relativeTime(intern.lastActiveAt)}</span>

      {/* Mood */}
      <span className="text-center text-sm leading-none">
        {intern.todayMood ?? <span className="text-xs text-white/20">—</span>}
      </span>

      {/* Reviews */}
      <div className="flex items-center justify-center">
        {hasReviews ? (
          <Badge size="sm" variant="outline" radius="full" className="border-orange-500/40 bg-orange-500/10 text-orange-300">
            {intern.submissionsAwaitingReview}
          </Badge>
        ) : (
          <span className="text-xs text-white/20">—</span>
        )}
      </div>

      {/* Chevron */}
      <ChevronRight className="size-3.5 text-white/20 transition-colors group-hover:text-white/50" />
    </Link>
  )
}

// ─── Table Header ─────────────────────────────────────────────────────────────

const HEADERS = ['Name', 'Week', 'Progress', 'Points', 'Last Active', 'Mood', 'Reviews', ''] as const

function TableHeader() {
  return (
    <div className={cn('grid items-center gap-x-4 border-b border-white/8 px-5 py-2.5', COLS)}>
      {HEADERS.map((label) => (
        <span
          key={label}
          className="text-[10px] font-semibold uppercase tracking-wider text-white/25"
        >
          {label}
        </span>
      ))}
    </div>
  )
}

// ─── Interns Page ─────────────────────────────────────────────────────────────

export function InternsPage() {
  const { cohort, interns, isLoading } = useInternsList()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [sortBy, setSortBy] = useState<SortBy>('progress')

  const filtered = useMemo(() => {
    let list = [...interns]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.email.toLowerCase().includes(q),
      )
    }

    if (filterStatus === 'stuck') list = list.filter((i) => i.isStuck)
    else if (filterStatus === 'awaiting') list = list.filter((i) => i.submissionsAwaitingReview > 0)
    else if (filterStatus === 'active')
      list = list.filter((i) => !i.isStuck && i.submissionsAwaitingReview === 0)

    if (sortBy === 'progress') list.sort((a, b) => b.overallProgress - a.overallProgress)
    else if (sortBy === 'lastActive')
      list.sort((a, b) => {
        if (!a.lastActiveAt) return 1
        if (!b.lastActiveAt) return -1
        return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
      })
    else if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name))

    return list
  }, [interns, search, filterStatus, sortBy])

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
        <div>
          <h1 className="text-base font-semibold text-white">Interns</h1>
          {cohort && (
            <p className="mt-0.5 text-xs text-white/40">
              {cohort.name} · {cohort.internCount} intern{cohort.internCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2.5 border-b border-white/6 px-6 py-3">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 max-w-64 text-xs"
        />
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterStatus)}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All interns</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="stuck">Stuck</SelectItem>
            <SelectItem value="awaiting">Awaiting Review</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
          <SelectTrigger className="h-8 w-40 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="progress">Sort: Progress</SelectItem>
            <SelectItem value="lastActive">Sort: Last Active</SelectItem>
            <SelectItem value="name">Sort: Name A–Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <>
            <TableHeader />
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </>
        ) : interns.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-white/6">
              <Users className="size-5 text-white/40" />
            </div>
            <p className="text-sm text-white/50">No interns have joined yet.</p>
            <p className="text-xs text-white/30">Share your invite link to onboard your team.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-white/40">No interns match your filters.</p>
          </div>
        ) : (
          <>
            <TableHeader />
            {filtered.map((intern) => (
              <InternRow key={intern.id} intern={intern} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
