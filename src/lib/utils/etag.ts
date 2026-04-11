import { createHash } from 'node:crypto'

export function generateETag(data: unknown): string {
  return createHash('sha1').update(JSON.stringify(data)).digest('hex')
}
