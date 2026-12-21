# Interview Revision

A free, visual course for revising frontend, backend, DevOps and software testing, from HTML to React, Next.js, Angular, Vue, frontend system design and interview rounds, plus Node.js and Python with Express, NestJS, Django, FastAPI and Flask, and Linux, Git, Docker, Kubernetes, CI/CD, AWS, Azure, Terraform, Ansible, monitoring and DevSecOps, and manual testing, SQL, API testing, Selenium, Playwright, performance and mobile testing, and DSA: 48 modules, 452 lessons, animated D3 visuals, live code playgrounds (JavaScript and Python), interview questions, flashcards and quizzes.

## How it's built

Search titles for every page live in `seo.js`, and hand-written meta descriptions in `descriptions.js`. The source lives in this folder as plain files (lesson data in `part*.js` and `ext_*.js`, the app in `engine*.js`, visuals in `viz*.js`, styles in `part1.html`, `part4.css`, `part7.css`, with the current design in `home.css` and `pages.css`). Each topic has one colour (`MCOL` in `engine.js`), and together they form the spectrum on the homepage and subject pages.

On every push to `main`, GitHub Actions (`.github/workflows/pages.yml`):

1. runs `build.sh` to assemble the single-file app (`index.html`),
2. runs `node gh_build.js` to split it into `app.js` / `app.css` and pre-render one page per lesson, module, quiz and flashcard set into `_site/` (good for SEO),
3. fills in canonical URLs, writes `robots.txt` and `sitemap.xml`, and deploys `_site/` to GitHub Pages.

Analytics: every page includes the Google tag `GTM-WQ4LP96G` (Google Analytics 4). To use a different tag, set the repository variable `GA_ID` (Settings → Secrets and variables → Actions → Variables) to a `GTM-…` or `G-…` ID.

Logo and favicons: the files in `icons/` are copied to the site root. The header logo is the inline SVG in `part1.html`; keep it in step with `icons/favicon.svg`. `icons/og-image.png` (1200×630) is the preview shown when a link is shared.

## Adding a lesson

The TypeScript, Angular, Vue, Testing, Tooling and Coding/Behavioural modules, and the newer React and Next.js lessons (`react-extra.md`, `next-extra.md`), are written in Markdown in `content/`. `content_build.js` turns them into `ext_new.js` during the build, and `modules_new.js` sets the module order.

- A lesson starts with `@@ id | Title` (optionally `| viz=name`, and `| react=1` or `| vue=1` to load React or Vue in the playground) and has the sections `#why`, `#model`, `#body`, `#pit`, `#iq`, `#take`, `#check` and `#cards`. `#play`, `#playhtml` and `#playcss` add a live playground.
- In `#pit`, `#iq` and `#cards`, separate the two halves with ` :: `.
- In `#body`, a line starting with `?> ` is an answer hidden behind a button.
- In `#check` and `content/quizzes.md`, write `question || option || *correct option :: explanation`.
- More interview questions for any lesson go in `content/questions/*.md`: a line `@@ lesson-id`, then one `Question :: Answer` per line.
- Add the id to `GROUPS` in `engine.js` to place it in the menu.

## Coding problems

`problems.js` holds the problems, `coding_pages.js` their pages and `coding.js` the editor and the test runner.

- DSA problems are written with `prDsa({...})`, in JavaScript and Python. `cases` are `[name, example?, arguments, expected]` and become tests in both languages. `more` adds tests written by hand for each language.
- `PR_ALT` gives an older problem its second language. The address of a problem never changes when a language is added.
- Every problem has an animation with the same id in `pscenes.js`. `pfWalk` is the short form for walkers on an array.
- The visuals in the DSA lessons are in `viz8.js`.
- Big-O and the coding patterns (`ir-complexity`, `ir-patterns`) are written in `content/rounds.md`, and `modules_new.js` moves them to the DSA Foundations topic.

## Build locally

```bash
bash build.sh && node gh_build.js && npx serve _site
```

## Sitemap dates

`lastmod.json` stores a content hash and date for every page. After changing content, run `bash build.sh && node gh_build.js` and commit the updated file with your change.

## IndexNow

After each deployment, `indexnow.js` tells Bing and other IndexNow search engines which pages changed, based on `lastmod.json`. The key is the 32-character `.txt` file in `icons/`. Keep it there. To send every page again, run the deploy workflow by hand.

## Question levels and the mock interview

- `levels.js` holds the level (junior, mid-level, senior) of every interview question, one letter per question in lesson order. Update it whenever you add, remove or reorder questions. The build stops if the counts don't match.
- `interview.js` is the mock interview. `interview-score.js` compares an answer with the model answer and measures the voice. Speech uses the browser's own Web Speech API, so there is no server and no key.

### Mock interview pages

`mocks.js` lists the mock interview pages (one for each subject and for the most searched topics), with their text, FAQ and layout. Add an entry there to create a page. `samples_build.js` picks the sample questions from the lessons into `mock_samples.js` during the build.
