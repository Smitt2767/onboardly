import { getStore } from '@netlify/blobs'

export function getBlobStore(name: string) {
  return getStore(name)
}
