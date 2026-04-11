export function generateCacheKey(...parts: string[]): string {
  return parts.join(':')
}

export function generateCacheTag(...parts: string[]): string {
  return `tag:${parts.join(':')}`
}
