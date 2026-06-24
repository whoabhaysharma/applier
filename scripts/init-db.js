import { open } from './db.js';

const db = await open();

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    company TEXT NOT NULL,
    job_title TEXT NOT NULL,
    location TEXT,
    contact_email TEXT,
    resume_file TEXT,
    status TEXT NOT NULL DEFAULT 'applied',
    method TEXT,
    email_content TEXT,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log(`SQLite database initialized`);
console.log('Applications table is ready.');

db.save();
db.close();
