import { createFileRoute } from '@tanstack/react-router'

import { ConfigureAiForm } from '@/features/setup/components/configure-ai-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/ai/')({
  head: () => ({
    ...seo({ title: 'Configure AI', noIndex: true }),
  }),
  component: ConfigureAiForm,
})
