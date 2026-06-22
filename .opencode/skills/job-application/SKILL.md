---
name: job-application
description: Use when the user asks to search for jobs, apply to jobs, tailor resumes, send applications, or any job-seeking task. Loads resume-styling skill for PDF formatting.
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

**Hard rule: EVERY application gets a unique tailored resume PDF. Never reuse the same PDF for different jobs.**

### Process

For each job, create a tailored resume markdown file following these rules:

1. **Load the `resume-styling` skill** for the CSS template, markdown structure rules, and ATS guidelines — it is the single source of truth for resume formatting
2. Read the resume details from `user.json`
3. **Analyze the job description** for keywords, required skills, and preferences
4. **Research the company** — what they do, their industry, tech stack, and values
5. **Reorder and emphasize** matching skills and experiences
6. **Rewrite bullets** to use JD keywords naturally while staying truthful
7. **Adjust the professional summary** to mirror the job's focus areas and company domain
8. **Prioritize relevant projects** — move the one closest to the company's domain to the top
9. **Drop or minimize** experience that doesn't apply
10. **Write a temporary tailored `.md` file** (e.g., `/tmp/opencode/tailored-[company].md`) with all modifications applied
11. **Generate the PDF** from the temporary `.md` file using the CSS from the `resume-styling` skill
12. **Delete the temporary `.md` file** after the PDF is successfully generated

### Tailoring Rules

- **Analyze JD first** — extract required skills, keywords, and tone from the job description before writing
- **Company research** — visit the company website to understand their product/industry, then align project examples
- **Skills section**: Reorder matching skills first; keep the same categories but sort items within each category so matching skills lead
- **Experience bullets**: Rewrite bullets to include JD keywords. Example: if JD mentions "microservices", highlight any distributed system work
- **Projects**: If a project matches the company's domain (e.g., booking platform for a travel company, ad platform for an ad-tech company), list it first
- **Summary**: Rewrite the first sentence to mention exactly what the company needs — reference the role title and core domain
- **NEVER fabricate** skills, experience, or qualifications
- **Keep it one A4 page**

### PDF Generation

Use `markdown2pdf_create_pdf` with the CSS from the `resume-styling` skill:

- `format`: `"A4"`
- `css`: the full CSS block from the `resume-styling` skill
- `markdown`: the tailored resume content (following the markdown structure rules in `resume-styling`)
- `outputPath`: `resumes/tailored/[company-name]-resume.pdf`
- `showPageNumbers`: `false`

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
