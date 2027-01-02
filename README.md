# EducationHub

A curriculum-first learning platform for Grade 11 and Grade 12 Civil Engineering students in Nepal, based on the CDC curriculum. Supplementary MCQ practice and separate Loksewa resources are also provided.

**Website:** https://kaushalsubedi.com.np

## Where to upload

| What | Folder |
|---|---|
| Study notes | [pdfs/notes](https://github.com/kaushalsbd3/loksewa-notes-with-mcq-questions-and-answer-/tree/main/pdfs/notes) |
| 7th level Civil books | [pdfs/civil](https://github.com/kaushalsbd3/loksewa-notes-with-mcq-questions-and-answer-/tree/main/pdfs/civil) |
| Grade 11 and 12 | [pdfs/school](https://github.com/kaushalsbd3/loksewa-notes-with-mcq-questions-and-answer-/tree/main/pdfs/school) |

Each folder lists the file names to use.

## How to upload

1. Rename your PDF to the exact name in the table (small letters, with hyphens).
2. Tap a folder link above, then **Add file → Upload files**.
3. Choose your PDF and tap **Commit changes**.

Wait a minute or two, then refresh the website. Each file must be 25 MB or smaller.
Everything uploaded here is public on the website.
To replace a file, upload a new one with the same name.

## More than one file for a subject?

Number the extra ones, up to 10 in total, without skipping a number:

- `surveying.pdf` (first, required)
- `surveying-2.pdf`
- `surveying-3.pdf`

The website adds a button for each.

## Class work

Sign in at `/admin`, then open **Manage class work** to publish assignments, homework and notices, and to give students their PINs.

## How the site is organised

| Folder or file | What it holds |
|---|---|
| `index.html` | Home, About, Study Notes, 7th Level Loksewa, Grade 11–12, Practice MCQs and the account page |
| `assignments.html` | Assignments and homework |
| `admin.html`, `manage-assignments.html` | Teacher pages |
| `assets/css` | `tokens.css` (colours and fonts), `base.css`, `components.css`, then styles per page |
| `assets/js` | `views` (home page), `pages` (other pages), `components` and `lib` (shared code) |
| `assets/js/data/library.js` | The list of subjects and PDF files. Add a subject here |
| `src` | The Cloudflare Worker: `api` (one file per feature) and `lib` (shared code) |
| `db` | SQL for the database tables |
| `data` | Question bank, answer keys, lessons and practice cards. Answer keys are never published |

The header and footer are repeated in `index.html` and `assignments.html`. Change both together.

## The seven tabs

| Tab | Address | Inside it |
|---|---|---|
| Home | `/` | Search across every lesson, where to start, and notices |
| About | `/#about` | The creator and the approach |
| Study Notes | `/#notes` | General notes with links to matching lessons |
| 7th Level Loksewa | `/#loksewa` | Lessons, Syllabus, Question Papers, Books, Provincial |
| Grade 11–12 | `/#grade-11-12` | Subjects (with online lessons), Question papers, Curriculum |
| Assignments | `/assignments` | My assignments, Homework |
| Practice MCQs | `/#practice` | Take a test, Solutions, Quick practice |

Older addresses redirect here: see `MOVED` in `assets/js/app.js` and `src/pages.js`. The `redesign` folder holds earlier drafts that are kept but not published.

## Changing the Grade 11–12 and Provincial lessons

Edit `data/content.json`, then run `node scripts/build-study-topics.cjs`. It writes `data/study-topics.json`, the file the website reads. `content.json` itself holds answer keys, so it is never published. Quick practice cards and quizzes are in `data/flashcards.json` and `data/quizzes.json`.

## Setting up the database

Apply each file in `db` once. Every file is safe to run again.

```
npx wrangler d1 execute DB --remote --file db/homework.sql
npx wrangler d1 execute DB --remote --file db/mcq-corrections.sql
```

`homework.sql` is needed before homework can be published. `mcq-corrections.sql` fixes grammar in the live questions without changing any answer.

## Correcting a question

Add the old and new wording to `data/mcq-corrections.json`, run `node scripts/mcq-corrections.cjs`, then apply `db/mcq-corrections.sql` as above.

## Running it on your computer

```
npx wrangler dev
```

## External resources and content policy

EducationHub may link to official Nepal government sources and openly licensed learning resources. Before adding material to the website, confirm the:

- current copyright or license status,
- source and publication date,
- applicability to the Nepalese curriculum or Loksewa syllabus,
- permission for public redistribution when the file is hosted in this repository.

Do not upload a copied textbook, question bank or paid PDF unless it is public-domain, explicitly reusable under a compatible license, or permission has been granted. Keep official notices and standards linked to their original source instead of mirroring them when an updated edition may change.
