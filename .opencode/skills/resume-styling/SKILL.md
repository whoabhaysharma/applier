---
name: resume-styling
description: Defines the shared CSS template, markdown structure rules, and ATS optimization guidelines for all resume PDFs. Used by both the job-application workflow and the resume-creator agent.
---

# Resume Styling — Shared Rules

This skill is the single source of truth for resume PDF appearance and structure.
Every component that generates a resume (job-apply workflow, resume-creator agent)
MUST load this skill and follow its rules.

## PDF Generation

Use `markdown2pdf_create_pdf` with:

- `format`: `"A4"`
- `css`: the full CSS block below
- `markdown`: the resume content following the Markdown Structure Rules below
- `outputPath`: varies by context (see calling skill)
- `showPageNumbers`: `false`

## Resume PDF Styling — CSS Template

```css
@page {
  size: A4;
  margin: 0.5in 0.6in 0.4in 0.6in;
}

body {
  font-family: "Latin Modern Roman", "TeXGyreTermes", "Georgia", "Times New Roman", serif;
  font-size: 10pt;
  line-height: 1.35;
  color: #1a1a1a;
}

h1 {
  font-size: 24pt;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  text-align: center;
  margin: 0 0 4pt 0;
  padding: 0;
  color: #111;
}

h1 + p {
  text-align: center;
  font-size: 9pt;
  margin: 0 0 2pt 0;
  color: #333;
}

h1 + p + p {
  text-align: center;
  font-size: 8.5pt;
  margin: 0 0 12pt 0;
}

p {
  margin: 2pt 0;
}

h2 {
  font-size: 10.5pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 10pt 0 4pt 0;
  padding: 0;
  color: #111;
}

h2:after {
  content: "";
  display: block;
  width: 100%;
  height: 0.8px;
  background: #555;
  margin-top: 2pt;
}

hr {
  display: none;
}

ul {
  margin: 2pt 0;
  padding-left: 16pt;
}

li {
  margin-bottom: 1.5pt;
  font-size: 9.5pt;
  line-height: 1.35;
}

strong {
  color: #111;
}

.skill-line {
  margin: 1pt 0;
  font-size: 9.5pt;
  line-height: 1.45;
}

.skill-cat {
  display: inline-block;
  width: 72px;
  font-weight: 600;
}

a {
  color: #333;
  text-decoration: none;
  font-size: 8.5pt;
}

em {
  font-style: italic;
  color: #444;
}

h2 + p {
  margin-top: 1pt;
}
```

## Markdown Structure Rules

### Header

```md
# FIRST LAST

**Title** &nbsp;|&nbsp; City, State &nbsp;|&nbsp; Phone &nbsp;|&nbsp; email@example.com

[LinkedIn](url) &nbsp;·&nbsp; [GitHub](url) &nbsp;·&nbsp; [Portfolio](url)
```

### Section headings

```md
## Professional Summary
## Technical Skills
## Professional Experience
## Key Projects
## Education
```

### Skills — use inline HTML with aligned labels

```html
<p class="skill-line"><span class="skill-cat">Frontend</span> React, TypeScript, ...</p>
<p class="skill-line"><span class="skill-cat">Backend</span> Node.js, Express, ...</p>
```

### Experience — company/role on one line, bullets below

```md
**Job Title** — **Company**, Location &nbsp;|&nbsp; Date Range

- Accomplishment bullet point
- Another bullet point
```

### Education — single line

```md
**Degree** — **Institution**, Location &nbsp;|&nbsp; Years &nbsp;|&nbsp; GPA: X.X
```

### Projects — name, tech stack, description

```md
**Project Name — Tagline** &nbsp;|&nbsp; Tech, Stack, Here

One-sentence description of what was built and key outcomes.
```

## ATS Optimization Rules

- **Fonts**: Use standard serif fonts only (Georgia, Times New Roman) — no exotic or custom fonts that may confuse ATS parsers
- **No page numbers**: Set `showPageNumbers: false`
- **Standard section headings**: Use exactly `Professional Summary`, `Technical Skills`, `Professional Experience`, `Key Projects`, `Education`
- **No columns or tables**: Skills use inline HTML with fixed-width spans, not markdown tables
- **No images, icons, or graphics**: ATS cannot parse them
- **No headers/footers**: All contact info in the body text only
- **Standard bullets**: Use `-` for bullet points (not `*` or custom characters)
- **Simple text**: Avoid special characters, emojis, or Unicode symbols beyond standard punctuation
- **One column layout**: ATS reads left-to-right, top-to-bottom

## Fit-to-Page Checklist

- Contact info: one line (inline with `&nbsp;|&nbsp;`)
- Professional Summary: 2–3 sentences max
- Skills: inline HTML with `skill-line` / `skill-cat` classes
- Experience: 2–4 bullet points per role, concise
- Projects: one sentence each with tech stack inline
- Education: single line
- Remove all `---` horizontal rules (CSS hides them anyway)
- Remove section numbering and filler words
- Fit must be exactly 1 A4 page

## Resume Content — Source of Truth

The user's resume data lives in **`user.json`** at the project root.
The JSON keys map directly to resume sections:

| JSON field | Resume section |
|---|---|
| `name`, `title`, `location`, `phone`, `email`, `social` | Header |
| `summary` | Professional Summary |
| `skills` | Technical Skills (→ inline HTML with `skill-line`/`skill-cat`) |
| `experience` | Professional Experience |
| `projects` | Key Projects |
| `education` | Education |

The agent MUST NOT fabricate skills, experience, or qualifications not present in `user.json`.
