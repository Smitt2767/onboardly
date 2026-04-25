import { createFileRoute } from '@tanstack/react-router'

import { UploadKnowledgeForm } from '@/features/setup/components/upload-knowledge-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/knowledge/')({
  head: () => ({
    ...seo({ title: 'Upload Knowledge', noIndex: true }),
  }),
  component: UploadKnowledgeForm,
})
