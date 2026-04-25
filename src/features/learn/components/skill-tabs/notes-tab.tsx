import { getPersonalNoteFn } from '@/features/learning/functions/get-personal-note'
import { savePersonalNoteFn } from '@/features/learning/functions/save-personal-note'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

interface NotesTabProps {
  skillId: string
}

export function NotesTab({ skillId }: NotesTabProps) {
  const [content, setContent] = useState('')
  const [isShared, setIsShared] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initializedRef = useRef(false)

  const { data, isLoading } = useQuery({
    queryKey: ['personal-note', skillId],
    queryFn: () => getPersonalNoteFn({ data: { skillId } }),
    staleTime: 5 * 60 * 1000,
    select: (d) => d.data.note,
  })

  useEffect(() => {
    if (data !== undefined && !initializedRef.current) {
      initializedRef.current = true
      setContent(data?.content ?? '')
      setIsShared(data?.isShared ?? false)
    }
  }, [data])

  const saveMutation = useMutation({
    mutationFn: (vars: { content: string; isShared: boolean }) =>
      savePersonalNoteFn({ data: { skillId, ...vars } }),
    onSuccess: () => setSaveStatus('saved'),
  })

  function triggerSave(nextContent: string, nextShared: boolean) {
    setSaveStatus('saving')
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      saveMutation.mutate({ content: nextContent, isShared: nextShared })
    }, 500)
  }

  function handleContentChange(val: string) {
    setContent(val)
    triggerSave(val, isShared)
  }

  function handleSharedChange(val: boolean) {
    setIsShared(val)
    triggerSave(content, val)
  }

  if (isLoading) {
    return (
      <div className="space-y-3 py-4">
        <div className="h-48 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-foreground">My Notes</label>
          <span className="text-xs text-muted-foreground">
            {saveStatus === 'saving'
              ? 'Saving…'
              : saveStatus === 'saved'
                ? 'Saved'
                : ''}
          </span>
        </div>
        <textarea
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Write your notes here… Markdown is supported."
          rows={14}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring/50 font-mono"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">Share with Team Lead</p>
          <p className="text-xs text-muted-foreground">
            {isShared ? 'Your notes are visible to your Team Lead.' : 'These notes are private — only you can see them.'}
          </p>
        </div>
        <button
          onClick={() => handleSharedChange(!isShared)}
          className={[
            'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
            isShared ? 'bg-primary' : 'bg-muted-foreground/30',
          ].join(' ')}
          role="switch"
          aria-checked={isShared}
        >
          <span
            className={[
              'pointer-events-none inline-block size-4 rounded-full bg-white shadow transition-transform',
              isShared ? 'translate-x-4' : 'translate-x-0',
            ].join(' ')}
          />
        </button>
      </div>
    </div>
  )
}
