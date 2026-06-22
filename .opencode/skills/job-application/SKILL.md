---
name: job-application
description: Use when the user asks to search for jobs, apply to jobs, tailor resumes, send applications, or any job-seeking task. Contains resume source of truth, PDF styling, and the full workflow.
---

# Job Application Workflow

Full workflow for finding React/Node.js developer jobs, tailoring resumes, and sending applications via email.

## Phase 1 — Job Search & Discovery

### Search Strategy

Use multiple search queries on Google to find relevant jobs. Run these via browser navigation or web fetch:

```
"react node.js developer job" + "careers"
"full stack developer react node.js" + "apply"
"react developer" + "remote" + "hiring 2025"
"frontend developer react" + "job opening"
"node.js backend developer" + "urgent hiring"
site:linkedin.com "react node.js" developer
site:wellfound.com react node.js developer
site:glassdoor.com react node.js developer
```

### Target Sources

- **LinkedIn Jobs** — linkedin.com/jobs
- **WellFound (AngelList)** — wellfound.com/jobs
- **Glassdoor** — glassdoor.com/Job
- **Indeed** — indeed.com
- **Company career pages** — direct website `/careers` or `/jobs` paths
- **Naukri.com** — for India-based roles
- **Hacker News "Who is Hiring"** — news.ycombinator.com

### Extracting Job Details

For each promising listing, capture:
- **Company name** and website
- **Job title** and role
- **Job description** (full text)
- **Required skills** and qualifications
- **Location** and remote policy
- **Contact info** (HR email, career email, or application URL)

---

## Phase 2 — Finding Contact Emails

Load the `find-hr-email` skill — it contains the full email discovery workflow, search queries, and prioritization rules. Use its instructions to find HR/careers/recruiter emails for each target company.

---

## Phase 3 — Resume Tailoring

### Process

For each job, create a tailored resume markdown file following these rules:

1. Use the resume details from `user.json` and the CSS template below in this skill file
2. **Analyze the job description** for keywords, required skills, and preferences
3. **Reorder and emphasize** matching skills and experiences
4. **Rewrite bullets** to use JD keywords naturally while staying truthful
5. **Adjust the professional summary** to mirror the job's focus areas
6. **Prioritize relevant projects** — move the most relevant one to the top
7. **Drop or minimize** experience that doesn't apply
8. **Write a temporary tailored `.md` file** (e.g., `/tmp/opencode/tailored-[company].md`) with all modifications applied
9. **Generate the PDF** from the temporary `.md` file
10. **Delete the temporary `.md` file** after the PDF is successfully generated

### Tailoring Rules

- **Skills section**: Reorder matching skills first; the table keeps the same categories but sort items within each category so matching skills lead
- **Experience bullets**: Rewrite bullets to include JD keywords. Example: if JD mentions "microservices", highlight any distributed system work
- **Projects**: If a project matches the company's domain (e.g., booking platform for a travel company), list it first
- **Summary**: Rewrite the first sentence to mention exactly what the company needs
- **NEVER fabricate** skills, experience, or qualifications
- **Keep it one A4 page**

### PDF Generation

Use `markdown2pdf_create_pdf` with:
- `format`: `"A4"`
- `css`: the full CSS block below
- `markdown`: the tailored resume content (following markdown structure rules below)
- `outputPath`: `resumes/tailored/[company-name]-resume.pdf`

### Temp File Lifecycle

1. Write the tailored markdown to `/tmp/opencode/tailored-[company].md`
2. Generate the PDF from that temp file
3. Once the PDF is generated, delete the temp `.md` file
4. Only the PDF persists in `resumes/tailored/`

---

## Phase 4 — Email Sending

### Email Composition

**Subject**: `Application for [Job Title] — [Full Name from user.json]`

**Body**:
```
Dear [Hiring Manager / HR Team],

[1-2 sentences: who you are, years of experience, core stack]

I came across the [Job Title] opening at [Company Name] and believe my
experience in [specific tech/task] aligns well with the role.

[1-2 sentences: specific match — mention a project or experience that directly relates]

My resume is attached. I'd welcome the opportunity to discuss how I can
contribute to [Company Name].

Best regards,
[Full Name from user.json]
[Phone from user.json]
[Email from user.json]
```

### Email Rules

- **From**: use the `email` field from `user.json`
- **Attachments**: Attach the tailored resume PDF for that specific job
- **CC/BCC**: Leave empty unless there's a specific reason
- **Reply-To**: use the `email` field from `user.json`
- **Tone**: Professional, concise, enthusiastic but not desperate
- Never send without confirming the email address is correct
- Never send job applications to support@ or generic support email addresses — only use HR/careers/jobs-specific emails

### Application Method Priority

Use the **first available method** in this order:

1. **Direct HR/careers email** — best option, send tailored PDF via email
2. **Company career portal / ATS** — if no email found, apply through the company's career page or ATS (Workday, Zoho Recruit, Taleo, etc.) by filling the form and uploading the tailored resume
3. **LinkedIn Easy Apply** — if neither email nor career portal is available
4. **Job board apply (Naukri/Indeed)** — last resort, use platform's built-in apply

Do NOT skip a company just because an email isn't available — attempt portal-based applications first.

### Attachment

When using `email_send-email-with-attachment`:
- `filename`: `"[Name_From_user.json]_Resume.pdf"` (replace spaces with underscores)
- `content`: absolute path to the generated PDF file (e.g., `resumes/tailored/company-name-resume.pdf`)
- `contentType`: `"application/pdf"`
- `encoding`: `"base64"`

---

## Phase 5 — Tracking

### Maintain a Tracker

Log each application in `applications.db` (SQLite) using the tracking CLI script. The database is initialized by `node scripts/init-db.js` and lives at the project root.

```bash
# Add an application record (8 args: company, job_title, location, contact_email, resume_file, status, method, email_content)
node scripts/track.js add "CompanyName" "Job Title" "Location" "email@company.com" "resumes/tailored/file.pdf" "applied" "email" "Subject: ...\n\nBody text..."

# View all applications
node scripts/track.js list

# View one application (full details including email content)
node scripts/track.js get 1
```

The `method` field indicates how the application was sent:
- `email` — sent via email
- `career_portal` — filled company career portal / ATS
- `linkedin_easy_apply` — LinkedIn Easy Apply
- `job_board` — applied via job board (Naukri, Indeed, etc.)

Store the full email subject + body in `email_content` when sending via email.

### View All Applications

```
node scripts/track.js list
node scripts/track.js get 1   # full details including email content
```

### Status Values

- `applied` — application submitted successfully
- `followup` — needs follow-up after 7 days
- `rejected` — got a no
- `interview` — moving forward in process
- `no_email` — couldn't find contact email
- `skipped` — not a good fit

---

## Full End-to-End Sequence

1. **Search Phase**: Use Playwright browser to search Google + job boards for React/Node jobs
2. **Collect Phase**: For each result, extract company, JD, and find contact email
3. **Confirm Phase**: Present findings to the user and ask which to apply to
4. **Tailor Phase**: For each confirmed job, create tailored resume markdown → generate PDF
5. **Send Phase**: Confirm with the user, then compose and send email with the tailored PDF attached
6. **Track Phase**: Log each application in `applications.db`

Always confirm with the user before sending emails — never send without explicit approval.

---

# Resume PDF Styling — CSS Template

Use this CSS with `markdown2pdf_create_pdf`:

```css
@page {
  size: A4;
  margin: 0.55in 0.6in 0.45in 0.6in;
}

body {
  font-family: "TeXGyreTermes", "Latin Modern Roman", "Georgia", "Times New Roman", "Libertinus Serif", serif;
  font-size: 10pt;
  line-height: 1.35;
  color: #1a1a1a;
}

h1 {
  font-size: 22pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-align: center;
  margin: 0 0 4pt 0;
  padding: 0;
  color: #111;
}

h1 + p {
  text-align: center;
  font-size: 9.5pt;
  margin: 0 0 6pt 0;
  color: #333;
}

p {
  margin: 2pt 0;
}

h2 {
  font-size: 10.5pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-bottom: 1.5pt solid #222;
  padding-bottom: 2pt;
  margin: 14pt 0 6pt 0;
  color: #111;
}

h3 {
  font-size: 10pt;
  font-weight: 700;
  margin: 0;
  padding: 0;
  color: #1a1a1a;
}

hr {
  display: none;
}

ul, ol {
  margin: 3pt 0;
  padding-left: 18pt;
}

li {
  margin-bottom: 1.5pt;
  font-size: 9.5pt;
}

strong {
  color: #1a1a1a;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 3pt 0;
  font-size: 9pt;
}

table th {
  text-align: left;
  font-weight: 700;
  padding: 2pt 6pt 2pt 0;
  white-space: nowrap;
  vertical-align: top;
  width: 18%;
  font-size: 9pt;
}

table td {
  padding: 2pt 0;
  vertical-align: top;
  font-size: 9pt;
}

a {
  color: #222;
  text-decoration: none;
  font-size: 9pt;
}

em {
  font-style: italic;
  color: #444;
}

h2 + p, h3 + p, h2 + ul, h3 + ul {
  margin-top: 2pt;
}

h2 + table {
  margin-top: 2pt;
}
```

---

# Markdown Structure Rules

### Header

```md
# FIRST LAST

**Title** &nbsp;|&nbsp; City, State &nbsp;|&nbsp; Phone &nbsp;|&nbsp; email@example.com

[LinkedIn](url) &nbsp;|&nbsp; [GitHub](url) &nbsp;|&nbsp; [Portfolio](url)
```

### Section headings

```md
## Professional Summary
## Technical Skills
## Professional Experience
## Key Projects
## Education
```

### Skills — use a markdown table

```md
| Category | Skills |
|---|---|
| **Frontend** | React, TypeScript, ... |
| **Backend** | Node.js, Express, ... |
```

### Experience — company/role on one line, bullets below

```md
**Job Title** — *Company, Location* &nbsp;|&nbsp; Date Range

- Accomplishment bullet point
- Another bullet point
```

### Education — single line

```md
**Degree** — *Institution, Location* &nbsp;|&nbsp; Years &nbsp;|&nbsp; GPA: X.X
```

### Projects — single sentence with tech stack inline

```md
**Project Name — Tagline** &nbsp;|&nbsp; Tech, Stack, Here

One-sentence description of what was built and key outcomes.
```

### Fit-to-Page Checklist

- Contact info: one line (inline with `&nbsp;|&nbsp;`)
- Professional Summary: 2–3 sentences max
- Skills: table format, not bullet lists
- Experience: 2–4 bullet points per role, concise
- Projects: one sentence each with tech stack inline
- Education: single line
- Remove all `---` horizontal rules (CSS hides them anyway)
- Remove section numbering and filler words

---

# Resume Content — Source of Truth

The user's resume data lives in **`user.json`** at the project root. The agent MUST read this file at the start of each session and use its data to populate every resume section.

The JSON keys map directly to resume sections:
- `name`, `title`, `location`, `phone`, `email`, `social` → header
- `summary` → Professional Summary
- `skills` → Technical Skills (convert object to markdown table)
- `experience` → Professional Experience (one section per entry)
- `projects` → Key Projects
- `education` → Education

Follow the **Markdown Structure Rules** above when constructing resumes from this data. See `user.example.json` for the expected shape.

The agent MUST NOT fabricate skills, experience, or qualifications not present in `user.json`.
