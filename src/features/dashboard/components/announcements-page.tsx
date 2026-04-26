import { useState } from 'react'
import { Megaphone, Pencil, Pin, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { AnnouncementItem } from '../functions/get-announcements'
import { useAnnouncements } from '../hooks/use-announcements'
import { useCreateAnnouncement } from '../hooks/use-create-announcement'
import { useDeleteAnnouncement } from '../hooks/use-delete-announcement'
import { useUpdateAnnouncement } from '../hooks/use-update-announcement'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

// ─── Composer ─────────────────────────────────────────────────────────────────

function AnnouncementComposer({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [isPinned, setIsPinned] = useState(false)
  const create = useCreateAnnouncement()

  function handlePost() {
    if (!title.trim() || !message.trim()) return
    create.mutate(
      { title: title.trim(), message: message.trim(), isPinned },
      {
        onSuccess: () => {
          toast.success('Announcement posted.')
          onClose()
        },
        onError: () => {
          toast.error('Failed to post announcement.')
        },
      },
    )
  }

  return (
    <div className="border-b border-white/8 bg-white/[0.02] px-6 py-5">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-white/50">Title</Label>
          <Input
            placeholder="Announcement title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-white/50">Message</Label>
          <Textarea
            placeholder="Write your announcement…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={5000}
            className="resize-none border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="pin-new"
            checked={isPinned}
            onCheckedChange={setIsPinned}
          />
          <Label htmlFor="pin-new" className="cursor-pointer text-sm text-white/60">
            Pin this announcement
          </Label>
        </div>
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-white/40 transition-colors hover:text-white/70"
          >
            Cancel
          </button>
          <Button
            size="sm"
            onClick={handlePost}
            disabled={!title.trim() || !message.trim() || create.isPending}
          >
            {create.isPending ? <Spinner className="mr-2 size-3.5" /> : null}
            Post Announcement
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Edit form ────────────────────────────────────────────────────────────────

function EditAnnouncementForm({
  item,
  onClose,
}: {
  item: AnnouncementItem
  onClose: () => void
}) {
  const [title, setTitle] = useState(item.title)
  const [message, setMessage] = useState(item.message)
  const [isPinned, setIsPinned] = useState(item.isPinned)
  const update = useUpdateAnnouncement()

  function handleSave() {
    update.mutate(
      { id: item.id, title: title.trim(), message: message.trim(), isPinned },
      {
        onSuccess: () => {
          toast.success('Announcement updated.')
          onClose()
        },
        onError: () => {
          toast.error('Failed to update announcement.')
        },
      },
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-white/12 bg-white/[0.04] p-5">
      <div className="space-y-1.5">
        <Label className="text-xs text-white/50">Title</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          className="border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs text-white/50">Message</Label>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          maxLength={5000}
          className="resize-none border-white/10 bg-white/5 text-sm focus-visible:ring-white/20"
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id={`pin-edit-${item.id}`}
          checked={isPinned}
          onCheckedChange={setIsPinned}
        />
        <Label htmlFor={`pin-edit-${item.id}`} className="cursor-pointer text-sm text-white/60">
          Pin this announcement
        </Label>
      </div>
      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-white/40 transition-colors hover:text-white/70"
        >
          Cancel
        </button>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!title.trim() || !message.trim() || update.isPending}
        >
          {update.isPending ? <Spinner className="mr-2 size-3.5" /> : null}
          Save
        </Button>
      </div>
    </div>
  )
}

// ─── Delete dialog ────────────────────────────────────────────────────────────

function DeleteAnnouncementDialog({
  item,
  onClose,
}: {
  item: AnnouncementItem
  onClose: () => void
}) {
  const del = useDeleteAnnouncement()

  function handleDelete() {
    del.mutate(item.id, {
      onSuccess: () => {
        toast.success('Announcement deleted.')
        onClose()
      },
      onError: () => {
        toast.error('Failed to delete announcement.')
      },
    })
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete announcement?</DialogTitle>
          <DialogDescription>
            Interns who haven't read it yet will no longer see it. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={del.isPending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={del.isPending}>
            {del.isPending ? <Spinner className="mr-2 size-4" /> : null}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Announcement card ────────────────────────────────────────────────────────

function AnnouncementCard({ item }: { item: AnnouncementItem }) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (editing) {
    return <EditAnnouncementForm item={item} onClose={() => setEditing(false)} />
  }

  return (
    <>
      <div
        className={cn(
          'rounded-xl border bg-white/[0.03] p-5 transition-colors',
          item.isPinned ? 'border-l-2 border-white/8 border-l-white/30' : 'border-white/8',
        )}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            {item.isPinned && <Pin className="size-3.5 shrink-0 text-white/40" />}
            <p className="text-sm font-semibold text-white">{item.title}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-md p-1.5 text-white/30 transition-colors hover:bg-white/8 hover:text-white/70"
              aria-label="Edit announcement"
            >
              <Pencil className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(true)}
              className="rounded-md p-1.5 text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
              aria-label="Delete announcement"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>

        <p className="mb-3 text-sm leading-relaxed text-white/65 whitespace-pre-wrap">
          {item.message}
        </p>

        <div className="flex items-center gap-3 text-xs text-white/35">
          <span>{relativeTime(item.postedAt)}</span>
          <span>·</span>
          <span>
            Seen by {item.viewedByCount} of {item.totalInterns} intern
            {item.totalInterns !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {deleting && <DeleteAnnouncementDialog item={item} onClose={() => setDeleting(false)} />}
    </>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function AnnouncementSkeleton() {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.03] p-5">
      <div className="mb-2 flex items-start justify-between">
        <Skeleton className="h-3.5 w-48 bg-white/8" />
        <div className="flex gap-1">
          <Skeleton className="size-6 rounded-md bg-white/6" />
          <Skeleton className="size-6 rounded-md bg-white/6" />
        </div>
      </div>
      <Skeleton className="mb-1 h-3 w-full bg-white/5" />
      <Skeleton className="mb-3 h-3 w-3/4 bg-white/5" />
      <Skeleton className="h-2.5 w-40 bg-white/5" />
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onPost }: { onPost: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-white/8 bg-white/[0.03]">
        <Megaphone className="size-6 text-white/20" />
      </div>
      <p className="mb-1 text-sm font-medium text-white/50">No announcements yet</p>
      <p className="mb-5 text-xs text-white/30">Post an update to keep your interns informed.</p>
      <Button size="sm" onClick={onPost}>
        Post First Announcement
      </Button>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function AnnouncementsPage() {
  const [composerOpen, setComposerOpen] = useState(false)
  const { announcements, isLoading } = useAnnouncements()

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/8 px-6 py-5">
        <h1 className="text-lg font-semibold text-white">Announcements</h1>
        <Button
          size="sm"
          variant={composerOpen ? 'outline' : 'default'}
          onClick={() => setComposerOpen((v) => !v)}
        >
          {composerOpen ? 'Cancel' : 'New Announcement'}
        </Button>
      </div>

      {/* Composer */}
      {composerOpen && <AnnouncementComposer onClose={() => setComposerOpen(false)} />}

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <AnnouncementSkeleton key={i} />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <EmptyState onPost={() => setComposerOpen(true)} />
        ) : (
          <div className="space-y-3">
            {announcements.map((item) => (
              <AnnouncementCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
