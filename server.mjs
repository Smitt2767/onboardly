import { createServer } from 'node:http'
import sirv from 'sirv'
import handler from './dist/server/server.js'

const assets = sirv('./dist/client', {
  dev: false,
  etag: true,
  gzip: true,
  brotli: true,
  setHeaders(res, pathname) {
    if (pathname.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public,max-age=31536000,immutable')
    }
  },
})

const port = process.env.PORT ?? 3000

createServer(async (req, res) => {
  // Try to serve static file first; if not found, fall through to SSR
  assets(req, res, async () => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      ...(req.method !== 'GET' && req.method !== 'HEAD'
        ? { body: req, duplex: 'half' }
        : {}),
    })

    const response = await handler.fetch(request)
    res.writeHead(response.status, response.statusText, Object.fromEntries(response.headers))

    if (response.body) {
      const reader = response.body.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        res.write(value)
      }
    }

    res.end()
  })
}).listen(port, () => {
  console.log(`Listening on http://localhost:${port}`)
})
