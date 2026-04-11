type MetaTag =
  | { title: string }
  | { charSet: string }
  | { name: string; content: string }
  | { property: string; content: string }

type LinkTag = {
  rel: string
  href: string
  [key: string]: string
}

type ScriptTag = {
  type: string
  children: string
}

interface SeoOptions {
  title?: string
  description?: string
  url?: string
  type?: 'website' | 'article'
  noIndex?: boolean
}

interface SeoResult {
  meta: MetaTag[]
  links?: LinkTag[]
  scripts?: ScriptTag[]
}

import { env } from '@/lib/env/client'

const SITE_NAME = env.VITE_APP_TITLE
const DEFAULT_DESCRIPTION = 'AI-powered intern onboarding platform. Set up once. Onboard forever.'
const BASE_URL = env.VITE_APP_URL

export function seo(options: SeoOptions = {}): SeoResult {
  const {
    title,
    description = DEFAULT_DESCRIPTION,
    url,
    type = 'website',
    noIndex = false,
  } = options

  const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME
  const canonicalUrl = url ? `${BASE_URL}${url}` : BASE_URL

  const meta: MetaTag[] = [
    { title: fullTitle },
    { name: 'description', content: description },
    // Open Graph
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:type', content: type },
    { property: 'og:url', content: canonicalUrl },
    // Twitter
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
  ]

  if (noIndex) {
    meta.push({ name: 'robots', content: 'noindex, nofollow' })
  }

  const links: LinkTag[] = [{ rel: 'canonical', href: canonicalUrl }]

  return { meta, links }
}
