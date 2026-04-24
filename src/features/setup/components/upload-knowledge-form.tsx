import { useEffect, useRef, useState } from 'react'
import { FileText, RotateCcw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import { env } from '@/lib/env/client'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import type { DocumentStatus } from '@/features/documents/functions/get-documents-status'
import { useDocuments } from '@/features/documents/hooks/use-documents'
import { useRetryDocument } from '@/features/documents/hooks/use-retry-document'
import { useUploadDocument } from '@/features/documents/hooks/use-upload-document'
import { cn } from '@/lib/utils'

const MAX_FILES = 20
const ACCEPTED_EXTENSIONS = ['.md', '.txt']

const demoFiles = import.meta.glob('../../../../demo/knowledgebase/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

type BadgeVariant = 'success-light' | 'warning-light' | 'info-light' | 'destructive-light' | 'outline'

function getStatusBadge(status: string): { variant: BadgeVariant; label: string } {
  switch (status) {
    case 'ready':
      return { variant: 'success-light', label: 'Ready' }
    case 'pending':
      return { variant: 'warning-light', label: 'Queued' }
    case 'processing':
      return { variant: 'info-light', label: 'Processing' }
    case 'failed':
      return { variant: 'destructive-light', label: 'Failed' }
    default:
      return { variant: 'outline', label: status }
  }
}

function FileRow({
  doc,
  isUploading,
  onRetry,
  isRetrying,
}: {
  doc: DocumentStatus
  isUploading: boolean
  onRetry: () => void
  isRetrying: boolean
}) {
  const { variant, label } = getStatusBadge(doc.status)
  const showProgress = doc.status === 'pending' || doc.status === 'processing'
  const showRetry = doc.status === 'failed' && !isUploading

  return (
    <div className="flex items-start gap-3 border-b border-white/6 px-1 py-3 transition-colors last:border-0 hover:bg-white/2">
      <FileText className="mt-0.5 size-4 shrink-0 text-white/40" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-white">{doc.name}</span>
          <Badge size="sm" variant={variant} radius="full">
            {label}
          </Badge>
        </div>

        {showProgress && (
          <div className="mt-1.5 space-y-1">
            <Progress value={doc.processProgress ?? 0} />
            {doc.processStep && (
              <p className="text-[10px] text-white/40">{doc.processStep}</p>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 pt-0.5">
        {isUploading && <Spinner className="size-4 text-white/40" />}
        {showRetry && (
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onRetry}
            disabled={isRetrying}
            aria-label="Retry processing"
          >
            {isRetrying ? <Spinner className="size-3" /> : <RotateCcw className="size-3" />}
          </Button>
        )}
      </div>
    </div>
  )
}

export function UploadKnowledgeForm() {
  const router = useRouter()
  const { documents, isLoading } = useDocuments()
  const upload = useUploadDocument()
  const retry = useRetryDocument()

  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [submittedNames, setSubmittedNames] = useState<string[]>([])

  // Drop names from the optimistic list only once the server confirms them
  useEffect(() => {
    if (documents.length === 0) return
    setSubmittedNames((prev) => prev.filter((name) => !documents.some((d) => d.name === name)))
  }, [documents])

  const hasActive = documents.some((d) => d.status === 'pending' || d.status === 'processing')
  const hasReady = documents.some((d) => d.status === 'ready')
  const canContinue = hasReady && !hasActive && !isLoading

  function processFiles(files: FileList | File[]) {
    const fileArr = Array.from(files)
    const currentCount = documents.length + submittedNames.length

    for (const file of fileArr) {
      const isAccepted = ACCEPTED_EXTENSIONS.some((ext) =>
        file.name.toLowerCase().endsWith(ext)
      )
      if (!isAccepted) {
        toast.error(`"${file.name}" is not supported. Only .md and .txt files are accepted.`)
        continue
      }

      if (currentCount >= MAX_FILES) {
        toast.error(`You've reached the ${MAX_FILES}-file limit.`)
        break
      }

      const isDuplicate =
        documents.some((d) => d.name === file.name) ||
        submittedNames.includes(file.name)
      if (isDuplicate) {
        toast.error(`"${file.name}" is already uploaded.`)
        continue
      }

      setSubmittedNames((prev) => [...prev, file.name])
      upload.mutate(file)
    }
  }

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files)
    }
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      processFiles(e.target.files)
      e.target.value = ''
    }
  }

  // Show all submitted names that haven't been confirmed by the server yet,
  // covering the gap between upload completing and the refetch returning.
  const pendingRows: DocumentStatus[] = submittedNames
    .filter((name) => !documents.some((d) => d.name === name))
    .map((name) => ({
      id: name,
      name,
      status: 'pending',
      processStep: null,
      processProgress: null,
      chunkCount: null,
      createdAt: new Date(),
    }))

  const allDocs = [...documents, ...pendingRows]
  const fileCountLabel = `${allDocs.length} of ${MAX_FILES} files used`

  return (
    <div className="max-w-xl space-y-5">
      {/* Info hint card */}
      <div className="rounded-xl border border-white/8 bg-white/4 p-4">
        <p className="mb-1 text-[10px] font-semibold tracking-wider text-white/55 uppercase">
          Knowledge Base
        </p>
        <p className="text-sm text-white/60">
          Upload{' '}
          <span className="text-white/80">.md</span> or{' '}
          <span className="text-white/80">.txt</span> files your AI tutor will use to answer
          questions. Up to 20 files per department.
        </p>
      </div>

      {/* Dropzone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          'cursor-pointer rounded-xl border border-dashed transition-colors',
          isDragActive
            ? 'border-primary/60 bg-white/4'
            : 'border-white/10 hover:border-white/20 hover:bg-white/2',
        )}
      >
        <Empty className="py-8">
          <EmptyMedia variant="icon">
            <Upload className="size-5 text-white/50" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="text-base text-white/70">
              {isDragActive ? 'Drop files here' : 'Drop files or click to browse'}
            </EmptyTitle>
            <EmptyDescription className="text-xs text-white/40">
              .md · .txt · up to 20 files
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".md,.txt"
        multiple
        className="hidden"
        onChange={onInputChange}
      />

      {/* File list */}
      {isLoading ? (
        <div className="rounded-xl border border-white/8 bg-white/4 px-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 border-b border-white/6 px-1 py-3 last:border-0">
              <Skeleton className="mt-0.5 size-4 shrink-0 bg-white/8" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3.5 w-36 bg-white/8" />
                  <Skeleton className="h-4 w-14 rounded-full bg-white/6" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : allDocs.length > 0 ? (
        <div className="rounded-xl border border-white/8 bg-white/4 px-3">
          {allDocs.map((doc) => (
            <FileRow
              key={doc.id}
              doc={doc}
              isUploading={upload.uploadingFiles.includes(doc.name)}
              onRetry={() => retry.mutate(doc.id)}
              isRetrying={retry.isPending && retry.variables === doc.id}
            />
          ))}
        </div>
      ) : null}

      {/* Footer actions */}
      <div className="flex items-center gap-4">
        {env.VITE_APP_TEST_MODE && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 text-sm"
            onClick={() => {
              const files = Object.entries(demoFiles).map(([path, content]) => {
                const name = path.split('/').pop()!
                return new File([content], name, { type: 'text/markdown' })
              })
              processFiles(files)
            }}
          >
            Fill test data
          </Button>
        )}
        <Button
          size="lg"
          className="h-10 text-sm font-semibold sm:min-w-40"
          disabled={!canContinue}
          onClick={() => router.navigate({ to: '/setup/skills' })}
        >
          {hasActive ? 'Processing…' : 'Continue →'}
        </Button>

        {allDocs.length > 0 && (
          <span className="text-xs text-white/40">{fileCountLabel}</span>
        )}
      </div>
    </div>
  )
}
