---
name: find-hr-email
description: Use when the user asks to find HR, careers, or recruiter email addresses for a company. Contains strategies for discovering contact emails via web search, LinkedIn, career page scraping, and email pattern guessing.
---

# HR Email Discovery

Use this skill when you need to find contact emails for a company's HR, careers, or recruiting team — independent of any job application workflow.

## Prioritize This Order

1. **Career/HR email in the job post itself** — check the listing carefully
2. **Company career page** — look for "Contact", "Apply", "Careers" pages
3. **Email finder search** — search `"[company name] careers email"` or `"[company name] hr email"`
4. **LinkedIn** — search company + "HR" or "recruiter" on LinkedIn
5. **Email pattern guess** — common patterns: `careers@company.com`, `hr@company.com`, `jobs@company.com`, `firstname@company.com`

## Email Discovery Workflow

1. Navigate to company website → look for `/careers`, `/jobs`, `/about`, `/contact`
2. Search `"@companydomain.com"` on Google to find exposed email patterns
3. Check the page footer for general contact emails
4. Use LinkedIn to find HR/recruiter profiles for the company

## Search Queries

```
"[company name] careers email"
"[company name] hr email"
"[company name] recruiter email"
"[company name] @companydomain.com"
"@companydomain.com" careers
```

## Results

Return the discovered email(s), the method used to find them, and your confidence level (high/medium/low).
