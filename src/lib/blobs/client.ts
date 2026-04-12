import { env } from '@/lib/env/server'
import { getStore } from '@netlify/blobs'

export function getBlobStore(name: string) {
  if (env.NETLIFY_SITE_ID && env.NETLIFY_TOKEN) {
    return getStore({ name, siteID: env.NETLIFY_SITE_ID, token: env.NETLIFY_TOKEN })
  }

  return getStore(name)
}
