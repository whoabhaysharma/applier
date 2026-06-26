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
  margin: 0.25in 0.4in 0.2in 0.4in;
}

body {
  font-family: "Latin Modern Roman", "TeXGyreTermes", "Georgia", "Times New Roman", serif;
  font-size: 9.5pt;
  line-height: 1.2;
  color: #1a1a1a;
}

h1 {
  font-size: 22pt;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  text-align: center;
  margin: 0 0 1pt 0;
  padding: 0;
  color: #111;
}

h1 + p {
  text-align: center;
  font-size: 8.5pt;
  margin: 0 0 0pt 0;
  color: #333;
}

h1 + p + p {
  text-align: center;
  font-size: 8pt;
  margin: 0 0 4pt 0;
}

p {
  margin: 0.5pt 0;
}

h2 {
  font-size: 10pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 5pt 0 1pt 0;
  padding: 0;
  color: #111;
}

h2:after {
  content: "";
  display: block;
  width: 100%;
  height: 0.6px;
  background: #555;
  margin-top: 0.5pt;
}

hr {
  display: none;
}

ul {
  margin: 0.5pt 0;
  padding-left: 14pt;
}

li {
  margin-bottom: 0.5pt;
  font-size: 9pt;
  line-height: 1.2;
}

strong {
  color: #111;
}

.skill-line {
  margin: 0.3pt 0;
  font-size: 9pt;
  line-height: 1.25;
}

.skill-cat {
  display: inline-block;
  width: 68px;
  font-weight: 600;
}

a {
  color: #333;
  text-decoration: none;
  font-size: 8pt;
}

em {
  font-style: italic;
  color: #444;
}

h2 + p {
  margin-top: 0.3pt;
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

## One-Page Fill Rules (NO blank space)

The resume MUST fill the entire A4 page with minimal whitespace.

### Content density rules

- **Tighten bullet text**: Keep bullets concise — no more than 1.5 lines each. Cut filler words. Prefer strong action verbs.
- **Max bullets**: No more than 4 bullets per role, 2–3 is better.
- **Project descriptions**: Keep to one sentence (40–60 words max) — this is critical for saving space.
- **Summary**: 2 sentences max, 1 is fine if it covers the role.
- **Skills lines**: Fit all skill categories into 3–4 lines total. Combine small categories.
- **Education**: Single line only — no extra description.

### Spacing adjustment strategy

If content is short and the page has visible bottom whitespace, tighten further in this order:
1. Reduce `h2` margin-top from `7pt` to `5pt`
2. Reduce `li` line-height from `1.25` to `1.2`
3. Reduce page margins from `0.35in 0.5in` to `0.3in 0.45in`
4. Increase font-size slightly (to `10pt`) if content spills — never go over one page

### One-page verification

After generating the PDF, verify it's exactly one page:
1. Check the PDF metadata or page count (e.g., using `node -e "require('fs').statSync('path')"` or inspect visually)
2. If it spills to 2 pages, tighten spacing and regenerate:
   - Reduce bullet count
   - Shorten project descriptions
   - Reduce line-height or margins per the strategy above
3. If it has excessive bottom whitespace (>1 inch), expand content:
   - Add more detail to relevant bullets
   - Lengthen project descriptions slightly
   - Add a brief "Additional Experience" section if applicable
4. Repeat until the resume fills exactly one page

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
