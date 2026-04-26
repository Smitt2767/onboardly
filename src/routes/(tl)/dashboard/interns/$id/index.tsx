import { createFileRoute } from '@tanstack/react-router'

import { InternProfilePage } from '@/features/dashboard/components/intern-profile-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/interns/$id/')({
  head: () => ({
    ...seo({ title: 'Intern Profile', noIndex: true }),
  }),
  component: InternProfilePageRoute,
})

function InternProfilePageRoute() {
  const { id } = Route.useParams()
  return <InternProfilePage internId={id} />
}
