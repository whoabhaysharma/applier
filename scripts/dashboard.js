import { open } from './db.js'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { readFileSync, existsSync, statSync } from 'fs'
import { createServer } from 'http'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const dashboardDist = join(root, 'dashboard', 'dist')
const resumesDir = join(root, 'resumes')

const port = process.env.PORT || 3456

let db
try {
  db = await open()
} catch {
  console.error('Could not open applications.db. Run `node scripts/init-db.js` first.')
  process.exit(1)
}

function sendJSON(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}

function serveStatic(res, filePath) {
  try {
    const content = readFileSync(filePath)
    const ext = filePath.split('.').pop()
    const mime = {
      html: 'text/html',
      js: 'application/javascript',
      css: 'text/css',
      json: 'application/json',
      pdf: 'application/pdf',
      png: 'image/png',
      svg: 'image/svg+xml',
      ico: 'image/x-icon',
    }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' })
    res.end(content)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`)
  const path = url.pathname

  res.setHeader('Access-Control-Allow-Origin', '*')

  if (path === '/api/applications' && req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM applications ORDER BY date DESC').all()
    return sendJSON(res, rows)
  }

  const detailMatch = path.match(/^\/api\/applications\/(\d+)$/)
  if (detailMatch && req.method === 'GET') {
    const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(detailMatch[1])
    if (!row) return sendJSON(res, { error: 'Not found' }, 404)
    return sendJSON(res, row)
  }

  if (path.startsWith('/resumes/')) {
    const filePath = join(root, path)
    if (filePath.startsWith(resumesDir) && existsSync(filePath)) {
      return serveStatic(res, filePath)
    }
  }

  const filePath = join(dashboardDist, path === '/' ? 'index.html' : path === '' ? 'index.html' : path)
  if (existsSync(filePath) && statSync(filePath).isFile()) {
    return serveStatic(res, filePath)
  }

  const indexPath = join(dashboardDist, 'index.html')
  if (existsSync(indexPath)) {
    return serveStatic(res, indexPath)
  }

  res.writeHead(404)
  res.end('Not found')
})

server.listen(port, () => {
  console.log(`Dashboard running at http://localhost:${port}`)
})

process.on('SIGINT', () => { db?.close(); process.exit() })
process.on('SIGTERM', () => { db?.close(); process.exit() })
