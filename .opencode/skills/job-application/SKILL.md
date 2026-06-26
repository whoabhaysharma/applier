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

## Phase 2 — Finding Contact Emails & Application Methods

### Email Discovery

Load the `find-hr-email` skill — it contains the full email discovery workflow, search queries, and prioritization rules. Use its instructions to find HR/careers/recruiter emails for each target company.

### Email Validation (REQUIRED before sending)

**Hard rule: NEVER send to an email without validating it first.**

Before sending any email application:

1. **Verify email format** — Must be valid format (name@domain.com)
2. **Check email domain** — The domain must match the company's official domain
3. **Avoid generic emails** — Never use `support@`, `info@`, `admin@` unless they're the only option
4. **Preferred emails** (in order):
   - Named recruiter: `firstname.lastname@company.com`
   - HR department: `hr@company.com`, `careers@company.com`, `jobs@company.com`
   - Hiring manager: `hiring-manager@company.com`
5. **Email verification test** — If possible, send a test email or verify the email exists using email verification tools

### If Email Bounces or Is Invalid

If an email bounces or is confirmed invalid:
1. **Do NOT retry the same email**
2. **Search for alternative contacts** — Check company website, LinkedIn, job posting
3. **Try career portal** — If no valid email found, use company's career page
4. **Log the issue** — Track in `applications.db` with status `no_valid_email`

### Application Method Priority (Updated)

Use the **first available method** in this order:

1. **Direct HR/careers email** — Best option, but ONLY after email validation
2. **Company career portal / ATS** — Apply through company's career page or ATS (Workday, Zoho Recruit, Taleo, etc.)
   - Use Playwright browser to fill forms
   - Upload tailored resume PDF
   - Capture application confirmation/screenshot
3. **LinkedIn Easy Apply** — If neither email nor career portal is available
4. **Job board apply (Naukri/Indeed)** — Last resort, use platform's built-in apply

**Do NOT skip a company just because an email isn't available — attempt portal-based applications first.**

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

## Phase 3.5 — Verification (BEFORE sending) — STRICT

**Hard rule: NEVER skip this phase. Every application MUST be verified before composing the email or sending. Do not write a single word of the email until verification passes.**

Load the `reviewer` skill now — it contains the complete structured checklist (Check 0 through Check 3) with the JSON output format. Use that exact checklist; do not use simplified versions.

### Mandatory Verification Flow

For each application, run the reviewer skill's full checklist **before** composing the email:

1. **Check 0 — Triple Alignment**: Cross-reference every resume claim against `user.json`. Flag any JD skills not in user.json as gaps. Ensure company domain is reflected.
2. **Check 1 — Resume-to-JD Alignment**: Summary first sentence must have exact role + company domain. Skills ordered by JD match. Experience bullets use JD language.
3. **Check 2 — One-Page Fit (Programmatic)**: Run `node scripts/pdf-pages.js resumes/tailored/[company]-resume.pdf`. Must return exactly `1`. If 2+, tighten. If 1 but sparse, expand. Iterate until it's 1 with good density.
4. **Check 3 — Email Alignment**: Only after checks 0-2 all pass, compose the email. Then verify subject has exact title, body cites specific project, recipient is valid.

### Iteration Rule

If any check fails:
1. **Edit the temp markdown file** directly (`/tmp/opencode/tailored-[company].md`)
2. **Regenerate the PDF** from the updated markdown
3. **Re-run ALL checks from Check 0** — do not skip to the failing check only
4. Repeat until `all_pass` is `true` and `verdict` is `"SEND"`

### Cleanup After Verification

Only after the reviewer's structured JSON output shows `"all_pass": true`:
1. Delete the temp markdown file: `rm /tmp/opencode/tailored-[company].md`
2. Only the PDF remains in `resumes/tailored/`

### Final Confirmation

After verification passes, present the user with:
- Company name and role
- Recipient email
- Email subject and body
- The tailored PDF path
- The reviewer JSON summary showing `"all_pass": true`
- A clear summary of how the resume and email are aligned

Then ask for explicit approval before sending.

---

## Phase 4 — Sending Application

### GATE: Verification Required

**Hard rule: Do NOT enter this phase unless Phase 3.5 Verification has been completed AND the reviewer's `all_pass` is `true` with `verdict: "SEND"`.**

Before composing a single word of the email:
1. Load the `reviewer` skill
2. Run ALL checks (0 through 3) using the reviewer's structured checklist
3. Confirm the output JSON has `"all_pass": true` and `"verdict": "SEND"`
4. Only then proceed to compose the email below

If verification has not been run or `all_pass` is `false`, go back to Phase 3.5 immediately. Do not skip.

### Email Sending (with Validation)

Before sending:
1. **Validate recipient email** — Check format, domain, and avoid bounce
2. **Confirm with user** — Show recipient, subject, body, and attachment
3. **Send test** — If uncertain, send a test email first
4. **Log result** — Track success/failure in `applications.db`

### Career Portal Application (Alternative)

If no valid email found or email bounces:

1. **Navigate to company careers page** using Playwright browser
2. **Find the job listing** and click "Apply"
3. **Fill application form** with user details from `user.json`
4. **Upload tailored resume PDF**
5. **Capture confirmation** — Screenshot or confirmation number
6. **Track application** with method `career_portal`

### Error Handling

If email fails to send:
1. **Do NOT retry same email** — It's likely invalid
2. **Search for alternatives** — Check company website, LinkedIn
3. **Try career portal** — Apply through company's ATS
4. **Log the failure** — Track in `applications.db` with appropriate status
5. **Notify user** — Explain what happened and what was tried

### Email Composition

Compose a **completely new email from scratch** for every application. No templates, no macros, no structural patterns to pick from. The email should read like a real human wrote it for this specific job.

**Hard rule: Keep emails SHORT. 3-4 sentences MAX for the body. No one reads long application emails. Get to the point fast.**

**Inputs you must use:**

| Input | Source |
|---|---|
| Job description | Collected during Phase 1 |
| Company profile | Company research from Phase 3 |
| User's resume data | `user.json` |
| Tailored resume | The markdown from Phase 3 |

**Requirements for the email:**

- **Subject**: Write a natural subject line mentioning the job title and your name. Vary the wording each time — avoid reusing the same phrasing across applications.
- **Opening**: Greet the recipient naturally. One line max.
- **Body**: Write 3-4 SHORT sentences total. Cover: (1) who you are + years of experience, (2) one specific project/experience that matches their need, (3) why this company interests you. That's it. No fluff, no filler, no long paragraphs.
- **Closing**: One line. Mention attached resume. Sign with name, phone, email.
- **Tone**: Professional, concise, confident. Not robotic or salesy. Every word must earn its place.

**Example of a GOOD email length:**

> Hi,
>
> I'm a full-stack engineer with 4+ years building SaaS platforms with React, Next.js, and Node.js. I led development of Performoo, a campaign management platform, and built dilogs.ai — an AI ad creation tool using LLMs — which aligns well with your AI focus.
>
> I'd love to discuss how my experience can contribute to [Company]'s projects. Resume attached.
>
> Best,
> Abhay Sharma
> +91 7210089184 | whoabhaysharma@gmail.com

**AVOID long emails like this:**

> Hi [Company] Team,
>
> I'm writing to express my interest in the [Role] position at [Company]. As a full-stack engineer with 4+ years of experience building scalable SaaS platforms using React, Next.js, TypeScript, and Node.js, I'm excited about the opportunity to contribute to your AI and mobile app development projects.
>
> In my current role at Techcrumb Solution, I've led end-to-end development of Performoo, a campaign management SaaS platform built on React.js, Next.js, and Redux with RESTful API integration. I also built dilogs.ai, an AI-powered ad creation tool that uses LLMs to generate advertisements from natural language — an experience that aligns well with [Company]'s AI development focus. I'm comfortable owning features from database schema to UI polish, which matches what you're looking for.
>
> I noticed you value Next.js App Router, Server Components, and TypeScript proficiency — these are core to my daily work. I've also worked with MongoDB, PostgreSQL, Docker, and AWS deployments, and I'm familiar with CI/CD pipelines and testing frameworks like Jest and React Testing Library.
>
> I'd love to discuss how my experience with SaaS products and AI integration can contribute to [Company]'s projects. My resume is attached for your reference.
>
> Best regards,
> Abhay Sharma
> +91 7210089184
> whoabhaysharma@gmail.com

**Why the second example is BAD:**
- Too many paragraphs (4 vs 2)
- Repeats skills already on the resume
- Lists technologies unnecessarily
- Wastes the reader's time with details they can see in the resume

### Email Rules

- **From**: use the `email` field from `user.json`
- **Attachments**: Attach the tailored resume PDF for that specific job
- **CC/BCC**: Leave empty unless there's a specific reason
- **Reply-To**: use the `email` field from `user.json`
- **Tone**: Professional, concise, enthusiastic but not desperate
- **Length**: Body MUST be 3-4 sentences MAX. If it's longer, cut it down. The resume has all the details — the email just needs to hook them.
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
- `no_valid_email` — email found but invalid/bounced
- `career_portal` — applied through company's career page
- `linkedin_easy_apply` — applied via LinkedIn Easy Apply
- `job_board` — applied via job board (Naukri, Indeed, etc.)
- `skipped` — not a good fit
- `failed` — application attempt failed (email error, portal error, etc.)

---

## Full End-to-End Sequence

1. **Search Phase**: Use Playwright browser to search Google + job boards for React/Node jobs
2. **Collect Phase**: For each result, extract company, JD, and find contact email + career portal URL
3. **Filter Phase**: Run each job against the Strict Profile Matching rules above. **Auto-skip** jobs that fail. Show the user only those that pass — unless the user asked you to skip matching (then show everything).
4. **Confirm Phase**: Present the filtered (pre-qualified) findings to the user and ask which to apply to
5. **Tailor Phase**: For each confirmed job, create tailored resume markdown → generate PDF (keep temp `.md` for verification)
6. **Verify Phase**: Load `reviewer` skill. Check resume alignment with JD, one-page fit, whitespace measurement, and email alignment. Edit temp `.md` and regenerate PDF if needed. Delete temp `.md` only after all checks pass.
7. **Email Validation Phase**: 
   - Validate email format and domain
   - If email invalid, search for alternatives or use career portal
   - Present validation results to user
8. **Send Phase**: 
   - Present verified content + validated email to user
   - Get explicit approval
   - Send email with PDF attached (or apply via career portal)
   - If email fails, log error and try career portal
9. **Track Phase**: Log each application in `applications.db` with appropriate status

### Human-in-the-Loop Checkpoints

**Hard rule: NEVER proceed without user approval at these points:**

1. **Job Selection** — User must confirm which jobs to apply to
2. **Resume Review** — User must approve tailored resume before verification
3. **Email Preview** — User must approve email content before sending
4. **Application Method** — User must confirm email vs career portal
5. **Final Send** — User must give explicit "yes" before any application is sent

**If user says "no" at any checkpoint:**
- Do NOT proceed with that application
- Log as `rejected` or `user_declined` in tracker
- Ask for feedback and adjust if needed
