import { createFileRoute } from '@tanstack/react-router'

import { UploadKnowledgeForm } from '@/features/setup/components/upload-knowledge-form'
import { protectRoute } from '@/lib/auth/auth-helpers'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/knowledge/')({
  beforeLoad: async () => {
    await protectRoute()
  },
  head: () => ({
    ...seo({ title: 'Upload Knowledge', noIndex: true }),
  }),
  component: UploadKnowledgeForm,
})
