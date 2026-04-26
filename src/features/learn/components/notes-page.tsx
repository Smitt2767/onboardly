import { NotebookPenIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Input } from '@/components/ui/input'
import { useAllNotes } from '../hooks/use-all-notes'
import { NoteCard } from './note-card'

export function NotesPage() {
  const { data: notes, isLoading } = useAllNotes()
  const [search, setSearch] = useState('')

  const filtered = (notes ?? []).filter((n) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      n.content.toLowerCase().includes(q) ||
      (n.skillName?.toLowerCase().includes(q) ?? false)
    )
  })

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="h-6 w-24 animate-pulse rounded-md bg-muted/40" />
          <div className="size-6 animate-pulse rounded-full bg-muted/40" />
        </div>
        <div className="mb-3 h-10 animate-pulse rounded-xl bg-muted/40" />
        <div className="flex flex-col gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted/40" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-6">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-lg font-semibold text-foreground">My Notes</h2>
        {notes && notes.length > 0 && (
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
            {notes.length}
          </span>
        )}
      </div>

      {!notes || notes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted/50">
            <NotebookPenIcon className="size-6 text-muted-foreground/50" strokeWidth={1.5} />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No notes yet.</p>
          <p className="text-xs text-muted-foreground/60">
            Take notes inside any skill — they'll all appear here.
          </p>
          <Link
            to="/learn/path"
            className="mt-1 text-xs font-medium text-primary hover:underline"
          >
            Go to Learning Path →
          </Link>
        </div>
      ) : (
        <>
          <Input
            placeholder="Search your notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearch('')}
            className="mb-3"
          />

          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No notes match &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {filtered.map((note) => (
                <NoteCard key={note.noteId} note={note} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
