import { InviteInternsForm } from '@/features/setup/components/invite-interns-form'
import { seo } from '@/lib/utils/seo'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/setup/invite/')({
  head: () => ({
    ...seo({ title: 'Invite Interns', noIndex: true }),
  }),
  component: InviteInternsForm,
})
