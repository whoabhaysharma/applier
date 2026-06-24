---
name: job-application
description: Use when the user asks to search for jobs, apply to jobs, tailor resumes, send applications, or any job-seeking task. Loads resume-styling skill for PDF formatting.
---

# Job Application Workflow

Full workflow for finding React/Node.js developer jobs, tailoring resumes, and sending applications via email.

## Hard Rule: Strict Profile Matching

**By default, ONLY apply to jobs that are a strong match for the user's resume profile.** Do NOT apply to jobs where the user's experience is a tangential or partial fit. Strict match = the job title and >60% of required tech/skills are covered by `user.json`. At minimum, the role must require **React.js AND Node.js** (the user's core stack).

Until the user explicitly says "apply anyway" or "skip matching", treat any job that doesn't pass this check as a **skip**.

### Profile Summary (for quick reference)

From `user.json`:
- **Role**: Senior Full-Stack Engineer (React + Node focus)
- **Core stack**: React.js, Next.js, TypeScript, Node.js, Express.js, Firebase
- **AI/LLM**: Prompt Engineering, Vector DBs, LLM-powered content generation
- **Industry**: Ad-tech / campaign platforms, SaaS, AI automation tools
- **Experience**: 4+ years, led full-cycle product development
- **Location**: Faridabad, India (open to remote)

A job is a **pass (strong match)** if:
1. The title is Full-Stack Engineer, Frontend Engineer (React), or similar — NOT purely backend (Node/Python/Go without React), NOT purely mobile, NOT DevOps/Platform
2. React.js or Next.js is listed as a required skill
3. Node.js or a Node-adjacent backend is listed
4. At least 3 of the user's other skills (TypeScript, Redux, Tailwind, Firebase, AWS, Docker, Express) appear in the JD
5. The user's ad-tech / SaaS / AI experience maps to the company's industry

If 3+ of these criteria miss, **skip unless the user explicitly overrides**.

## Phase 1 — Job Search & Discovery

### Search Strategy

Use targeted search queries to find React/Node Full-Stack roles. Exclude roles clearly outside scope:

```
"full stack engineer react node" + "hiring"
"react developer" + "typescript" + "node.js" + "job"
"frontend engineer react" + "typescript" + "opening"
"senior full stack" + "react" + "node" + "apply"
site:linkedin.com "full stack engineer" react node typescript
site:wellfound.com react node.js full stack
site:glassdoor.com "full stack" react node.js
```

**Exclude** from search results: roles titled "Backend Engineer", "DevOps Engineer", "Data Engineer", "Python Developer", "Mobile Developer", "Machine Learning Engineer" (unless user explicitly asks about these).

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
12. **Keep the temporary `.md` file** — it is needed for the verification phase below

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
3. **Do NOT delete the temp `.md` file yet** — it is used during the verification phase
4. After verification passes, delete the temp `.md` file
5. Only the PDF persists in `resumes/tailored/`

---

## Phase 3.5 — Verification (BEFORE sending)

**Hard rule: NEVER skip this phase. Every application MUST be verified before sending.**

Load the `verifier` skill now — it contains the complete structured checklist for resume alignment, one-page fit, and email alignment. All checks below reference that skill.

Before composing or sending the email, verify two things:
1. The tailored PDF resume is aligned with the job description and company profile
2. The email template is aligned with the job description and company profile

### A. Resume Verification Checklist

Review the temp markdown (`/tmp/opencode/tailored-[company].md`) against these criteria:

| Criterion | What to check |
|---|---|
| **Summary alignment** | Does the first sentence reference the specific role title and company domain? Does it use keywords from the JD? |
| **Skills ordering** | Are matching skills listed first within each category? Are JD-required skills present in the user's actual skills (not fabricated)? |
| **Experience bullets** | Do they use JD keywords naturally? (e.g., if JD says "microservices", highlight any relevant distributed work) |
| **Project prioritization** | Is the project closest to the company's domain listed first? |
| **Company research** | Does the summary/bullets reflect the company's industry and values? (e.g., fintech, healthcare, ad-tech) |
| **Truthfulness** | Are ALL claims truthful and present in `user.json`? Never fabricated. |

If any criterion is not met, **edit the temp markdown file** directly, regenerate the PDF from it, and re-verify.

### B. One-Page Verification

After generating the PDF, verify it fits exactly one page:

1. **Check page count programmatically** — Run:
   ```
   node scripts/pdf-pages.js resumes/tailored/[company-name]-resume.pdf
   ```
   This returns the number of pages. If it's `1`, the PDF is one page.
2. **If overflows (2+ pages)** — Tighten content in the temp `.md` file (fewer bullets, shorter descriptions, reduce line-height or margins), regenerate PDF, and re-check
3. **If too sparse and has excessive bottom whitespace** — Expand relevant content in the temp `.md` file (add detail to matching bullets, extend project descriptions slightly), regenerate PDF, and re-check
4. **Iterate** until `node scripts/pdf-pages.js` returns exactly `1`

### C. Email Verification Checklist

Before showing the email to the user, verify:

| Criterion | What to check |
|---|---|
| **Role specificity** | Does the subject and body mention the exact job title? |
| **Company name** | Is the company name correct in the body? |
| **Personal match** | Does the body cite a specific experience/project that maps to the JD? (Not generic) |
| **Recipient** | Is the email address appropriate (hr@, careers@, jobs@, or named recruiter — NOT support@)? |
| **Tone** | Professional, concise, enthusiastic but not desperate. 3–4 short paragraphs max. |
| **Attachment** | Will the correct tailored PDF be attached? |

If any criterion is not met, rewrite the email template before showing it to the user.

### D. Cleanup After Verification

If ALL checks pass:
1. Delete the temp markdown file: `rm /tmp/opencode/tailored-[company].md`
2. Only the PDF remains in `resumes/tailored/`

### E. Final Confirmation

After verification passes and temp file is cleaned up, present the user with:
- Company name and role
- Recipient email
- Email subject and body
- The tailored PDF path
- A clear summary of how the resume and email are aligned to the JD

Then ask for explicit approval before sending.

---

## Phase 4 — Email Sending

### Email Composition

Compose a **completely new email from scratch** for every application. No templates, no macros, no structural patterns to pick from. The email should read like a real human wrote it for this specific job.

**Inputs you must use:**

| Input | Source |
|---|---|
| Job description | Collected during Phase 1 |
| Company profile | Company research from Phase 3 |
| User's resume data | `user.json` |
| Tailored resume | The markdown from Phase 3 |

**Requirements for the email:**

- **Subject**: Write a natural subject line mentioning the job title and your name. Vary the wording each time — avoid reusing the same phrasing across applications.
- **Opening**: Greet the recipient naturally. Avoid formulaic openings.
- **Body**: Write 3-4 short paragraphs. Cover who you are, why this company/role interests you, and how your specific experience maps to what they need. Reference real projects and experiences from `user.json`. Mirror the JD's language and the company's domain naturally — do not copy-paste from either. Every sentence should feel like it was written for this exact application.
- **Closing**: Brief and natural. Mention the attached resume. Sign with your name, phone, and email from `user.json`.
- **Tone**: Professional, warm, confident. Not robotic or salesy. Not generic. Should sound like a real person wrote it for this specific role at this specific company.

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
3. **Filter Phase**: Run each job against the Strict Profile Matching rules above. **Auto-skip** jobs that fail. Show the user only those that pass — unless the user asked you to skip matching (then show everything).
4. **Confirm Phase**: Present the filtered (pre-qualified) findings to the user and ask which to apply to
5. **Tailor Phase**: For each confirmed job, create tailored resume markdown → generate PDF (keep temp `.md` for verification)
6. **Verify Phase**: Load `verifier` skill. Check resume alignment with JD, one-page fit (`node scripts/pdf-pages.js`), and email alignment. Edit temp `.md` and regenerate PDF if needed. Delete temp `.md` only after all checks pass.
7. **Send Phase**: Present verified content to user, get explicit approval, send email with PDF attached
8. **Track Phase**: Log each application in `applications.db`. Auto-skipped jobs get status `skipped` with reason "profile mismatch".

Always confirm with the user before sending emails — never send without explicit approval.
