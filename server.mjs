import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { serve } from 'srvx/node'
import handler from './dist/server/server.js'

const MIME = {
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
}

const CLIENT_DIR = join(process.cwd(), 'dist/client')

serve({
  async fetch(request) {
    const url = new URL(request.url)
    const { pathname } = url

    // Serve static assets from dist/client/
    if (pathname.startsWith('/assets/') || pathname === '/favicon.ico') {
      try {
        const filePath = join(CLIENT_DIR, pathname)
        const content = await readFile(filePath)
        const mime = MIME[extname(pathname)] ?? 'application/octet-stream'
        return new Response(content, {
          headers: {
            'Content-Type': mime,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      } catch {
        return new Response('Not found', { status: 404 })
      }
    }

    // Everything else goes to the SSR handler
    return handler.fetch(request)
  },
})
