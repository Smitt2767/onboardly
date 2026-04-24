import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { uploadDocumentFn } from '../functions/upload-document'

async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export function useUploadDocument() {
  const [uploadingFiles, setUploadingFiles] = useState<string[]>([])

  const mutation = useMutation({
    meta: {
      invalidates: [setupQueryKeys.documents()],
    },
    mutationFn: async (file: File) => {
      setUploadingFiles((prev) => [...prev, file.name])
      try {
        const fileBase64 = await fileToBase64(file)
        const mimeType = file.name.endsWith('.md') ? 'text/markdown' : 'text/plain'
        return await uploadDocumentFn({ data: { fileName: file.name, mimeType, fileBase64 } })
      } finally {
        setUploadingFiles((prev) => prev.filter((n) => n !== file.name))
      }
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })

  return { ...mutation, uploadingFiles }
}
