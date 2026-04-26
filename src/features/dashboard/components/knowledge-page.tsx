import { useEffect, useRef, useState } from 'react'
import { FileText, RotateCcw, Trash2, Upload } from 'lucide-react'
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
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Progress } from '@/components/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import type { KnowledgeDocument } from '@/features/documents/functions/get-knowledge-documents'
import { getDocumentVersionsFn } from '@/features/documents/functions/get-document-versions'
import type { DocumentVersion } from '@/features/documents/functions/get-document-versions'
import { useDashboardRetryDocument } from '../hooks/use-dashboard-retry-document'
import { useDashboardUploadDocument } from '../hooks/use-dashboard-upload-document'
import { useDeleteDocument } from '../hooks/use-delete-document'
import { useKnowledgeDocuments } from '../hooks/use-knowledge-documents'
import { cn } from '@/lib/utils'

const MAX_FILES = 20
const ACCEPTED_EXTENSIONS = ['.md', '.txt']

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

function relativeTime(date: Date): string {
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / 86_400_000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`
  return `${Math.floor(months / 12)}y ago`
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(date))
}

// ─── Delete Confirmation Dialog ────────────────────────────────────────────

function DeleteDocumentDialog({
  open,
  onOpenChange,
  documentName,
  onConfirm,
  isPending,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  documentName: string
  onConfirm: () => void
  isPending: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Remove document?</DialogTitle>
          <DialogDescription>
            <span className="font-medium text-white/80">{documentName}</span> will be permanently
            removed from the knowledge base. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? <Spinner className="size-3.5" /> : 'Remove'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Version History Sheet ──────────────────────────────────────────────────

function VersionHistorySheet({
  open,
  onOpenChange,
  documentName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  documentName: string | null
}) {
  const [versions, setVersions] = useState<DocumentVersion[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!open || !documentName) return
    setIsLoading(true)
    getDocumentVersionsFn({ data: { name: documentName } })
      .then((res) => setVersions(res.data))
      .catch(() => toast.error('Failed to load version history'))
      .finally(() => setIsLoading(false))
  }, [open, documentName])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-sm p-0">
        <SheetHeader className="border-b border-white/8 px-5 py-4">
          <SheetTitle className="text-sm font-medium text-white">Version History</SheetTitle>
          {documentName && (
            <p className="truncate text-xs text-white/50">{documentName}</p>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {isLoading ? (
            <div className="space-y-3 pt-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <Skeleton className="h-4 w-8 bg-white/8" />
                  <Skeleton className="h-3.5 w-28 bg-white/6" />
                  <Skeleton className="h-3.5 w-16 bg-white/6 ml-auto" />
                </div>
              ))}
            </div>
          ) : versions.length === 0 ? (
            <p className="py-6 text-center text-sm text-white/40">No versions found.</p>
          ) : (
            <div className="divide-y divide-white/6">
              {versions.map((v) => (
                <div key={v.id} className="flex items-center gap-3 py-3">
                  <Badge size="sm" variant="outline" radius="full" className="shrink-0 font-mono">
                    v{v.version}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/70">{formatDate(v.uploadedAt)}</p>
                  </div>
                  {v.chunkCount != null && (
                    <span className="shrink-0 text-[11px] text-white/40">{v.chunkCount} chunks</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ─── Document Row ───────────────────────────────────────────────────────────

function DocumentRow({
  doc,
  isUploading,
  onRetry,
  isRetrying,
  onDelete,
}: {
  doc: KnowledgeDocument
  isUploading: boolean
  onRetry: () => void
  isRetrying: boolean
  onDelete: () => void
}) {
  const [historyOpen, setHistoryOpen] = useState(false)
  const { variant, label } = getStatusBadge(doc.status)
  const showProgress = doc.status === 'pending' || doc.status === 'processing'
  const showRetry = doc.status === 'failed' && !isUploading
  const isUpdated = doc.version > 1

  return (
    <>
      <div className="flex items-start gap-3 border-b border-white/6 px-1 py-3 transition-colors last:border-0 hover:bg-white/2">
        <FileText className="mt-0.5 size-4 shrink-0 text-white/40" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-white">{doc.name}</span>
            <Badge size="sm" variant={variant} radius="full">
              {label}
            </Badge>
            {doc.chunkCount != null && doc.status === 'ready' && (
              <Badge size="sm" variant="outline" radius="full" className="text-white/50">
                {doc.chunkCount} chunks
              </Badge>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <Badge size="sm" variant="outline" radius="full" className="font-mono text-white/50">
              v{doc.version}
            </Badge>
            {isUpdated && (
              <span className="text-[11px] text-white/40">
                Updated {relativeTime(doc.updatedAt)}
              </span>
            )}
            {doc.version > 0 && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="text-[11px] text-white/40 underline-offset-2 hover:text-white/60 hover:underline"
              >
                View history
              </button>
            )}
          </div>

          {showProgress && (
            <div className="mt-2 space-y-1">
              <Progress value={doc.processProgress ?? 0} />
              {doc.processStep && (
                <p className="text-[10px] text-white/40">{doc.processStep}</p>
              )}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 pt-0.5">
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
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onDelete}
            disabled={isUploading}
            aria-label="Delete document"
            className="text-white/30 hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <VersionHistorySheet
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        documentName={historyOpen ? doc.name : null}
      />
    </>
  )
}

// ─── Upload Zone ────────────────────────────────────────────────────────────

function UploadZone({
  documents,
  submittedNames,
  onFiles,
}: {
  documents: KnowledgeDocument[]
  submittedNames: string[]
  onFiles: (files: FileList | File[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)

  const totalCount = documents.length + submittedNames.length
  const atLimit = totalCount >= MAX_FILES

  const onDragEnter = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragActive(true) }
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation() }
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragActive(false) }
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragActive(false)
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files)
  }
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) { onFiles(e.target.files); e.target.value = '' }
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !atLimit && inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && !atLimit && inputRef.current?.click()}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          'cursor-pointer rounded-xl border border-dashed transition-colors',
          atLimit
            ? 'cursor-not-allowed border-white/6 opacity-50'
            : isDragActive
              ? 'border-primary/60 bg-white/4'
              : 'border-white/10 hover:border-white/20 hover:bg-white/2',
        )}
      >
        <Empty className="py-7">
          <EmptyMedia variant="icon">
            <Upload className="size-5 text-white/50" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="text-sm text-white/70">
              {isDragActive ? 'Drop files here' : atLimit ? `${MAX_FILES}-file limit reached` : 'Drop files or click to browse'}
            </EmptyTitle>
            <EmptyDescription className="text-xs text-white/40">
              .md · .txt · up to {MAX_FILES} files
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
    </>
  )
}

// ─── Knowledge Page ─────────────────────────────────────────────────────────

export function KnowledgePage() {
  const { documents, isLoading } = useKnowledgeDocuments()
  const upload = useDashboardUploadDocument()
  const retry = useDashboardRetryDocument()
  const deleteDoc = useDeleteDocument()

  const [submittedNames, setSubmittedNames] = useState<string[]>([])
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    if (documents.length === 0) return
    setSubmittedNames((prev) => prev.filter((name) => !documents.some((d) => d.name === name)))
  }, [documents])

  function processFiles(files: FileList | File[]) {
    const fileArr = Array.from(files)
    const currentCount = documents.length + submittedNames.length

    for (const file of fileArr) {
      const isAccepted = ACCEPTED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext))
      if (!isAccepted) {
        toast.error(`"${file.name}" is not supported. Only .md and .txt files are accepted.`)
        continue
      }
      if (currentCount >= MAX_FILES) {
        toast.error(`You've reached the ${MAX_FILES}-file limit.`)
        break
      }
      const isDuplicate =
        documents.some((d) => d.name === file.name) || submittedNames.includes(file.name)
      if (isDuplicate) {
        toast.error(`"${file.name}" is already uploaded.`)
        continue
      }
      setSubmittedNames((prev) => [...prev, file.name])
      upload.mutate(file)
    }
  }

  const pendingRows: KnowledgeDocument[] = submittedNames
    .filter((name) => !documents.some((d) => d.name === name))
    .map((name) => ({
      id: name,
      name,
      status: 'pending',
      processStep: null,
      processProgress: null,
      chunkCount: null,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }))

  const allDocs = [...documents, ...pendingRows]

  function confirmDelete() {
    if (!pendingDelete) return
    deleteDoc.mutate(pendingDelete.id, {
      onSuccess: () => {
        toast.success(`"${pendingDelete.name}" removed.`)
        setPendingDelete(null)
      },
    })
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
        <div>
          <h1 className="text-base font-semibold text-white">Knowledge Base</h1>
          <p className="mt-0.5 text-xs text-white/50">
            Upload .md or .txt files your AI tutor will use to answer intern questions.
          </p>
        </div>
        <span className="text-xs text-white/30">{allDocs.length} / {MAX_FILES} files</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Upload zone */}
          <UploadZone
            documents={documents}
            submittedNames={submittedNames}
            onFiles={processFiles}
          />

          {/* Document list */}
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
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3.5 w-10 rounded-full bg-white/6" />
                      <Skeleton className="h-3 w-20 bg-white/5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : allDocs.length > 0 ? (
            <div className="rounded-xl border border-white/8 bg-white/4 px-3">
              {allDocs.map((doc) => (
                <DocumentRow
                  key={doc.id}
                  doc={doc}
                  isUploading={upload.uploadingFiles.includes(doc.name)}
                  onRetry={() => retry.mutate(doc.id)}
                  isRetrying={retry.isPending && retry.variables === doc.id}
                  onDelete={() => setPendingDelete({ id: doc.id, name: doc.name })}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-white/6 bg-white/2 py-8 text-center">
              <p className="text-sm text-white/40">No documents uploaded yet.</p>
              <p className="mt-1 text-xs text-white/30">
                Drop files into the zone above to get started.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      <DeleteDocumentDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        documentName={pendingDelete?.name ?? ''}
        onConfirm={confirmDelete}
        isPending={deleteDoc.isPending}
      />
    </div>
  )
}
