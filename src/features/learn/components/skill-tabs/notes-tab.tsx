import { StickyNote } from 'lucide-react'

interface NotesTabProps {
  skillId: string
}

export function NotesTab({ skillId }: NotesTabProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <StickyNote className="size-7 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-foreground">My Notes — Coming in Phase 3</p>
        <p className="text-sm text-muted-foreground">
          Auto-saves as you type. Private to you unless shared with your Team Lead.
        </p>
      </div>
    </div>
  )
}
