# AGENTS.md

## What this project is

An OpenCode-powered job-application toolkit. An agent searches for
React/Node developer roles, tailors a one-page resume PDF per job,
composes an email, and (only with explicit approval) sends it.

All MCP servers used by the workflow live in this repo; nothing is
inherited from global config.

## First-time setup

```bash
npm install                      # installs everything — all deps are pure JS, no system tools needed
node scripts/init-db.js          # initialize SQLite database
> setup                          # in OpenCode — AI walks through config
```

**Zero system dependencies** — no Python, no C++ compiler, no system libraries required. Everything is self-contained in `node_modules`.

This generates `user.json` (personal data + resume) and `.env` (SMTP
creds) — both gitignored. See `.env.example` for a documented reference
of all SMTP environment variables.

## Source of truth

| Data | Location |
|---|---|
| Personal details & resume | `user.json` — read at the start of every session |
| Application tracking | `applications.db` — SQLite database with all application records |
| Setup / update flow | `.opencode/agents/setup.md` |
| Job-apply workflow | `.opencode/skills/job-application/SKILL.md` — load via `skill` tool |
| Resume styling rules | `.opencode/skills/resume-styling/SKILL.md` — shared CSS + structure rules; load via `skill` tool |
| Email credentials | `.env` (loaded by email MCP server on boot) |
| Schema reference | `user.example.json` |

## Commands

| Command | What it does |
|---|---|
| `setup` | Full setup or partial update (if `user.json` exists it asks) |
| `update-profile` | Quick partial update without full setup |
| `node scripts/init-db.js` | Initialize or reset the SQLite applications database |
| `node scripts/track.js list` | View all applications in the terminal |
| `node scripts/track.js add ...` | Add an application from the command line |
| `npm run dashboard` | Start the application tracking dashboard at http://localhost:3456 |
| `npm run dashboard:build` | Rebuild the dashboard after changes |
| `resume-creator` | Generates a polished A4 PDF resume — load the `resume-styling` skill for CSS and structure rules. Run via `task` with subagent_type `resume-creator`. |
| Inline | Say "update my phone" etc. — job-apply agent edits `user.json` directly |

## Hard rules

- **Never send email without explicit user approval.** Show recipient,
  subject, and body first.
- **Never send to `support@` or generic addresses.** Only `hr@`,
  `careers@`, `jobs@`, or named recruiters.
- **Never fabricate skills, experience, or qualifications.** Source of
  truth is `user.json`.
- **Temp tailored markdown** goes to `/tmp/opencode/tailored-<company>.md`
  and must be deleted after PDF generation. Only the PDF persists in
  `resumes/tailored/`.
- **ATS fallback** — if no email found, attempt career portal form-fill
  (via Playwright) before skipping.

## MCP tools

| Server | Key tools | Purpose |
|---|---|---|
| `playwright` | browser_* | Search jobs, scrape listings, fill ATS forms |
| `markdown2pdf` | `create_pdf` | Render tailored resume to A4 PDF |
| `pdf-to-image` | `pdf_to_image`, `pdf_page_count` | Convert PDF pages to PNG for visual review |
| `email` | `send-email-with-attachment` | Send application with PDF attached |

The `email` server only boots when `SMTP_USER` and `SMTP_PASS` are
present in `.env`. If missing, run `setup` to configure them.

## Three agents defined in this project

- **`job-apply`** (subagent) — the main workflow: search → collect → confirm → tailor → send → track
- **`setup`** (subagent) — initial project configuration and profile updates
- **`resume-creator`** (subagent) — generates a polished A4 PDF resume from user data
