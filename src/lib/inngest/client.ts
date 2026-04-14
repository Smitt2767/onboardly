import "@tanstack/react-start/server"
import { env } from '@/lib/env/server'
import { Inngest } from 'inngest'

export const inngest = new Inngest({
  id: 'onboardly',
  isDev: env.NODE_ENV === 'development',
})
