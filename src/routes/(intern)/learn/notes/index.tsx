import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/notes/')({
  head: () => ({
    ...seo({ title: 'My Notes', noIndex: true }),
  }),
  component: NotesPage,
})

function NotesPage() {
  return null
}
