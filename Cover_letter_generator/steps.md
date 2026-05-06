# Steps Taken (Cover Letter Generator)

## 1) Repo understanding

- Inspected existing files in `Cover_letter_generator/`.
- Confirmed the app currently has an empty `src/App.jsx`.
- Confirmed Tailwind is already set up via `src/index.css` (`@import "tailwindcss";`).
- Reviewed `TODO.md` to see what was pending.

## 2) Proposed architecture (componentized)

- Designed a reusable UI with separate components:
  - Text input (JD)
  - File upload (Resume)
  - Buttons, spinner, result display
- Designed pure logic modules for reuse across future projects:
  - `src/lib/fileParsers.js` for parsing resume files
  - `src/lib/coverLetterGenerator.js` for generation from normalized inputs

## 3) Planned PDF parsing approach

- Added PDF parsing using `pdfjs-dist` (runs in browser) to extract resume text from uploaded PDF files.

## 4) Generation approach (initial implementation)

- Normalize extracted resume text + JD text.
- Extract candidate “top matches” (keywords/phrases) using simple matching heuristics.
- Render a cover letter template that maps matched points into:
  - Opening (role + fit)
  - Body (2–3 paragraphs mapping skills)
  - Closing (CTA)

## 5) Tailwind UI integration

- Implemented an attractive, responsive UI using Tailwind utility classes:
  - Two-column layout on desktop
  - Stacked layout on mobile
  - Clear loading, error, and result states

## 6) Next verification to run (after code changes)

- `cd Cover_letter_generator && npm install`
- `cd Cover_letter_generator && npm run dev`
- Validate:
  - JD paste works
  - PDF upload works and extracts text
  - Generate -> preview appears
  - Copy + Download .txt work
