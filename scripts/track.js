import Database from 'better-sqlite3'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dbPath = join(__dirname, '..', 'applications.db')
const db = new Database(dbPath)
db.pragma('journal_mode = DELETE')

const [cmd, ...args] = process.argv.slice(2)

function usage() {
  console.log(`
Usage:
  node scripts/track.js add <company> <job_title> <location> <contact_email> <resume_file> <status> <method> <email_content>
  node scripts/track.js list
  node scripts/track.js get <id>

Examples:
  node scripts/track.js add "RoboMQ" "Full-Stack Engineer" "Jaipur, India" "hr@robomq.io" "resumes/tailored/robomq-resume.pdf" "applied" "email" "Subject: Application...\\n\\nBody..."
  node scripts/track.js list
  node scripts/track.js get 1
`)
  process.exit(1)
}

switch (cmd) {
  case 'add': {
    if (args.length < 8) {
      console.error('Error: add requires 8 arguments. See usage below.')
      usage()
    }
    const [company, job_title, location, contact_email, resume_file, status, method, email_content] = args
    const stmt = db.prepare(`
      INSERT INTO applications (date, company, job_title, location, contact_email, resume_file, status, method, email_content)
      VALUES (date('now'), ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const result = stmt.run(company, job_title, location || null, contact_email || null, resume_file || null, status, method || null, email_content || null)
    console.log(`Application logged (id: ${result.lastInsertRowid})`)
    break
  }

  case 'list': {
    const rows = db.prepare('SELECT id, date, company, job_title, location, method, status FROM applications ORDER BY date DESC').all()
    if (rows.length === 0) {
      console.log('No applications yet.')
    } else {
      console.table(rows)
    }
    break
  }

  case 'get': {
    if (args.length < 1) {
      console.error('Error: get requires an id. See usage below.')
      usage()
    }
    const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(args[0])
    if (!row) {
      console.log('Application not found.')
    } else {
      console.log(JSON.stringify(row, null, 2))
    }
    break
  }

  default:
    usage()
}

db.close()
