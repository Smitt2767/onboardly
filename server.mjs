import { createServer } from 'node:http'
import sirv from 'sirv'
import handler from './dist/server/server.js'

const assets = sirv('./dist/client', {
  maxAge: 31536000,
  immutable: true,
  gzip: true,
  brotli: true,
})

const staticPrefixes = ['/assets/', '/favicon/', '/icons/']
const staticExact = ['/favicon.ico', '/manifest.json']

const port = process.env.PORT ?? 3000

createServer(async (req, res) => {
  const path = (req.url ?? '/').split('?')[0]
  if (staticExact.includes(path) || staticPrefixes.some(p => path.startsWith(p))) {
    assets(req, res, () => res.writeHead(404).end('Not found'))
    return
  }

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
}).listen(port, () => {
  console.log(`Listening on http://localhost:${port}`)
})
