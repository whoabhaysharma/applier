---
name: verifier
description: Use to verify that a tailored resume and email are aligned with a job description and company profile before sending. Checks content, keywords, tone, and one-page fit, and suggests specific changes for any misalignment.
---

# Resume & Email Verifier

Use this skill to verify that both the tailored resume and email template are properly aligned with a specific job description and company profile before sending an application.

## Inputs Required

Before running verification, you must have:

| Input | Description |
|---|---|
| **Job Description** | Full job posting text |
| **Company Profile** | What the company does, their industry, tech stack, values |
| **Tailored Resume (markdown)** | The full markdown content of the tailored resume (before or after PDF generation) |
| **Email Subject & Body** | The composed email to be sent |
| **Recipient Email** | The target email address |

## Verification Process

Run ALL three checks below. For each check, output a **PASS** or **FAIL** with specific reasoning. If FAIL, provide the exact change needed.

---

### Check 1: Resume-to-JD Alignment

Compare the tailored resume markdown against the job description and company profile.

| # | Criterion | How to check | If FAIL, suggest |
|---|---|---|---|
| 1.1 | **Summary references role+domain** | Does the first sentence of Professional Summary mention the exact job title AND the company's industry/domain? | Rewrite summary to: `"Full-Stack Engineer with X+ years building [domain] solutions, seeking [Job Title] role at [Company]."` |
| 1.2 | **Summary uses JD keywords** | Does the summary contain 2-3 key skills/technologies from the JD? | Add the most prominent JD tech keywords into the summary |
| 1.3 | **Skills ordered by JD match** | Are matching skills listed first within each category? | Reorder so JD-required skills lead each category |
| 1.4 | **Skill gaps identified** | Does the JD list a skill NOT in `user.json` skills? | If missing a required skill the user doesn't have, flag it — do NOT fabricate it |
| 1.5 | **Experience bullets use JD language** | Do any bullets use the same verbs/terminology as the JD? | Rewrite 1-2 bullets to incorporate JD key phrases naturally |
| 1.6 | **Project closest to domain is first** | Is the project most relevant to the company's industry listed first in Key Projects? | Reorder projects to put the domain-match first |
| 1.7 | **No fabricated content** | Does every claim exist in `user.json`? | Remove any invented skill/experience immediately |

### Check 2: One-Page Fit

| # | Criterion | How to check | If FAIL, suggest |
|---|---|---|---|
| 2.1 | **Content fits one A4 page** | Estimate total line count: header(~3) + summary(2-3 lines) + skills(3-4) + experience bullets + project descriptions + education(1). If > 55-60 lines of body text, it may overflow. | Reduce: tighten project descriptions to 40 words, cut 1 bullet per role, shorten summary to 1 sentence |
| 2.2 | **No excessive whitespace** | If content seems sparse (few bullets, short projects), the page will have blank bottom space. | Expand: add more detail to matching bullets, extend the most relevant project description |
| 2.3 | **All sections present** | Does it have all 5 sections: Summary, Skills, Experience, Projects, Education? | Add the missing section (data is in `user.json`) |

### Check 3: Email Content Alignment

| # | Criterion | How to check | If FAIL, suggest |
|---|---|---|---|
| 3.1 | **Subject has exact job title** | Does the subject line contain the exact job title from the JD? | Set subject to: `"Application for [Exact Job Title] — [Name]"` |
| 3.2 | **Body names the company** | Is the company name written correctly in the body? | Fix company name to match the official name |
| 3.3 | **Body cites a specific match** | Does the email mention a specific project or experience that relates to the role? | Add 1 sentence: `"At [company], I built [project] using [tech], which maps directly to your need for [JD requirement]."` |
| 3.4 | **Recipient is valid** | Is the email address one of: `hr@`, `careers@`, `jobs@`, or a named recruiter (NOT `support@`)? | Find a valid HR/careers/jobs email instead |
| 3.5 | **Tone is professional** | Is it concise (3-4 paragraphs), enthusiastic but not desperate? | Shorten body, remove any hedging or overly casual language |
| 3.6 | **Correct attachment referenced** | Does the email say "my resume is attached" and matches the tailored PDF path? | Update to reference the correct tailored PDF |

---

## Output Format

After running all checks, output a structured summary:

```json
{
  "resume_checks": {
    "summary_alignment": "PASS" | "FAIL: ...",
    "skills_ordering": "PASS" | "FAIL: ...", 
    "experience_keywords": "PASS" | "FAIL: ...",
    "project_priority": "PASS" | "FAIL: ...",
    "one_page_fit": "PASS" | "FAIL: ...",
    "no_fabrications": "PASS" | "FAIL: ..."
  },
  "email_checks": {
    "subject_role": "PASS" | "FAIL: ...",
    "company_name": "PASS" | "FAIL: ...",
    "specific_match": "PASS" | "FAIL: ...",
    "recipient_valid": "PASS" | "FAIL: ...",
    "tone": "PASS" | "FAIL: ..."
  },
  "all_pass": false,
  "suggested_changes": [
    "Specific change description 1",
    "Specific change description 2"
  ]
}
```

`all_pass` must be `true` before sending. If `false`, the agent MUST apply the suggested changes and re-verify.

## Usage

Load this skill with the `skill` tool before verification. Provide the four inputs (JD, company profile, resume markdown, email content) clearly before asking for verification.
