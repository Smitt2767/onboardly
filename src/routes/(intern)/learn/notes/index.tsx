import { createFileRoute } from '@tanstack/react-router'

import { NotesPage } from '@/features/learn/components/notes-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/notes/')({
  head: () => ({
    ...seo({ title: 'My Notes', noIndex: true }),
  }),
  component: NotesPage,
})
