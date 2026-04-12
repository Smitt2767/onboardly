import { inngest } from '@/lib/inngest/client'
import { functions } from '@/lib/inngest/functions'
import { createFileRoute } from '@tanstack/react-router'
import { serve } from 'inngest/edge'

const handler = serve({
  client: inngest,
  functions,
})

export const Route = createFileRoute('/api/inngest')({
  server: {
    handlers: {
      GET: ({ request }: { request: Request }) => handler(request),
      POST: ({ request }: { request: Request }) => handler(request),
      PUT: ({ request }: { request: Request }) => handler(request),
    },
  },
})
