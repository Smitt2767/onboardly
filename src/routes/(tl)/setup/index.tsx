import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/setup/')({
  beforeLoad: () => {
    throw redirect({ to: '/setup/department' })
  },
  component: () => null,
})
