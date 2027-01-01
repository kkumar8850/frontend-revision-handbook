# Interview Revision

A free, visual course for revising frontend, backend, DevOps, software testing and AI engineering, from HTML to React, Next.js, Angular, Vue, frontend system design and interview rounds, plus Node.js and Python with Express, NestJS, Django, FastAPI and Flask, Java with Spring Boot, Go and Rust, and Linux, Git, Docker, Kubernetes, CI/CD, AWS, Azure, Terraform, Ansible, monitoring, DevSecOps, AIOps and MLOps, and manual testing, SQL, API testing, Selenium, Playwright, performance and mobile testing, and DSA (arrays, searching and sorting, linked lists, stacks and queues, trees, graphs and dynamic programming), and AI engineering with LLMs, RAG and agents, and network engineering (subnetting, VLANs, Spanning Tree, OSPF, BGP, firewalls, VPNs, Wi-Fi and network design): 92 modules, 690 lessons, animated D3 visuals, live code playgrounds (JavaScript and Python), interview questions, flashcards and quizzes.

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

Code blocks of the Java, Go and Rust lessons say what has to happen with them: `java run` after the fence, with an `out` block below it, `ok` (compiles), `fail E0382` (must not compile), `test`, or `parse` for code that needs a framework. Check them with a JDK 21 or later, Go and Cargo:

    node tools/check_examples.js content/java.md
    RUST_PROJECT=/path/to/a/cargo/project node tools/check_examples.js content/rust-web.md   # the project needs axum, sqlx, tokio and so on

## Topic pages

`guides.js` holds the interview guide shown under the lesson list of a topic: what the round tests, what's expected at each level, where to start and a common mistake. A topic without an entry has no guide.

## What search engines see

Quiz and flashcard pages, and the Feedback page, carry `noindex` and are left out of the sitemap (`noindex` in `gh_build.js`). Everything else can be indexed.



## Coding problems

`problems.js` holds the problems, `coding_pages.js` their pages and `coding.js` the editor and the test runner.

- The account pages (dashboard, interviews, profile, English sessions) and the policy pages are in `account_pages.js`, `account.js` and `account.css`. The server side is in `api/`. Test with `node --test tests/account.test.js` and `python3 tests/account_ui.py`.
- DSA problems are written with `prDsa({...})`, in JavaScript and Python. `cases` are `[name, example?, arguments, expected]` and become tests in both languages. `more` adds tests written by hand for each language.
- Java runs in the browser too (`java_run.js`, `javac/README.md`). Each DSA problem with a solution in `content/solutions-java.md` can be solved in Java. Its signature gives the starter code, the same `cases` test it, and the tests in `more` are replayed from the JavaScript solution. In the Java lessons, ```` ```java run ```` examples get an "Edit and run" button.
- `PR_ALT` gives an older problem its second language. The address of a problem never changes when a language is added.
- Every problem has an animation with the same id in `pscenes.js`. `pfWalk` is the short form for walkers on an array.
- The visuals in the DSA lessons are in `viz8.js`. The Network Engineering visuals are in `viz9.js`: topologies use `nodesViz`, and `tagsViz` draws rows of labelled boxes of any width (headers, routing tables). The Databases visuals are in `viz10.js` and reuse both. The Python visuals are in `viz11.js`: they use `flowViz` (boxes and arrows) and `lanesViz` (work on a time axis) from `viz7.js`.
- Tree and linked-list problems take `io` (for example `io:{a:['tree'],r:'tree'}`): the tests build `TreeNode` or `ListNode` objects from level-order arrays before the call and turn a tree or list result back into an array. See the comment above `prCases` in `problems.js`.
- `pfGraph` in `pscenes.js` draws trees, graphs, lists and grids for the animations, and `nodesViz` in `viz8.js` does the same for the lesson visuals.
- `PR_PATTERNS` in `coding_pages.js` orders the DSA problems by pattern for the page `/dsa-problem-list/`.
- Big-O and the coding patterns (`ir-complexity`, `ir-patterns`) are written in `content/rounds.md`, and `modules_new.js` moves them to the DSA Foundations topic.

## Build locally

```bash
bash build.sh && node gh_build.js && npx serve _site
```

## Sitemap dates

`lastmod.json` stores a content hash and date for every page. After changing content, run `bash build.sh && node gh_build.js` and commit the updated file with your change.

## IndexNow

After each deployment, `indexnow.js` tells Bing and other IndexNow search engines which pages changed, based on `lastmod.json`. The key is the 32-character `.txt` file in `icons/`. Keep it there. To send every page again, run the deploy workflow by hand.

## Study plans and progress

- `roles.js` holds the plans by role: the themes, their must-know lessons, the lessons for people with more time, and the framework choices. `preparation.js` spreads them over the days until the interview, puts the mock interview a day before the last study day, and lists what doesn't fit.
- A lesson counts as reviewed only when the reader says so, on the lesson page or in the plan. Both use one list (`ir-reviewed-v1` in local storage). Opening a lesson only marks it as opened.

## Question levels and the mock interview

- `levels.js` holds the level (junior, mid-level, senior, lead, architect) of every interview question, one letter per question in lesson order. Update it whenever you add, remove or reorder questions. The build stops if the counts don't match.
  - Junior questions ask candidates to recall a core concept or demonstrate a routine operation.
  - Mid-level questions ask them to explain a mechanism, apply a technique or diagnose a specific problem.
  - Senior questions require a design decision, reasoning about complex internals or balancing constraints across a system.
  - Lead questions (l) test ownership, coaching and delivery across teams. Architect questions (a) test system boundaries, migration and long-term trade-offs. The build appends scenarios from `content/lead.md` and then `content/architect.md` after the extra questions for each lesson.
  - Lead and Architect mocks target 60% selected role and 40% Senior. Narrow topics may require Mid-level questions too. The dashboard aggregates automatic scores by actual question level, excluding skipped answers and manual adjustments.
  - Read the expected answer before choosing the level. Keep identical questions consistent across topics. If one version expects deeper reasoning, make that requirement explicit in the prompt. Run `node --test --test-name-pattern="explicit level" tests/questions.test.js` after building.
- `interview.js` is the mock interview: setup, questions, timer, results. Everything runs in the browser, with no server and no key. Speech becomes text with the browser's Web Speech API.
- `interview-bank.js` holds the wording of the questions. A lesson's question like "What are the rules that determine this?" makes no sense on its own, so `IV_FIX` gives it a full wording, the code it needs, another topic or lesson link, or its own marking points. The key is `lesson|start of the lesson's question`. `IV_IMPL` holds the questions that are answered with code: the requirements, how each one is recognised, and a model solution. It also picks the questions, so that no idea comes up twice in one interview.
- `ai_config.js` holds the address of the optional AI check of the answers. The server is in `api/`, with its setup steps. While the address is empty, the site doesn't show the check.
- `interview-score.js` scores an answer. It looks for the ideas of each point of the model answer, knows many synonyms and phrases (`IV_SYN`, `IV_PHR`), and notices swapped sides in a comparison. It also measures the voice.

### The interviewer's voice

The questions are recorded with [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0) and are in `voice/`, one file for each line. A file's name is a hash of its text, so a changed question never plays an old recording. A line without a recording is spoken by the browser's own voice. After changing questions:

    bash build.sh && node tools/voice_list.js      # what is missing or no longer used
    python3 tools/voice_build.py kokoro-v1.0.onnx voices-v1.0.bin

### Tests

    bash build.sh && node gh_build.js
    node --test tests/preparation.test.js           # also runs before publishing
    npm install --no-save --package-lock=false jsdom
    node tools/test-preparation.js                 # guest form, storage and dashboard
    node tools/test-interview-readiness.js          # original scores, retries and order labels
    node --test tests/scoring.test.js tests/questions.test.js
    node --test tests/api.test.js                  # the scoring API, with a fake Claude
    python3 tests/interview_ui.py                  # needs pip install playwright
    python3 tests/english_ui.py                  # needs pip install playwright

`tests/answers.js` has right, partly right and wrong answers to real questions. `tests/reversed.js` has answers that turn a fact around, and right answers with "not" in them. Add to it when a score is wrong, before changing the scoring.

### The online compiler

`/practice/` and the coding problems share one editor, `editor.js`: a textarea with coloured text and line numbers behind it. Change its text with `edInsert` or `edReplaceAll`, because `setRangeText` breaks Ctrl+Z. The examples are in `compiler_examples.js`, the runners and the page logic in `coding.js`, the text below the editor in `coding_pages.js` (`PR_IDE_ABOUT`). `/practice/?lang=python` opens a language.

    python3 tests/compiler_ui.py                   # runs every language in Chromium

### Solutions of the DSA problems

`content/solutions.md` holds more ways to solve each DSA problem, with time and space, in JavaScript and Python. The format is described at its top. `solutions_build.js` turns it into `solutions.js` during the build. Every DSA problem needs at least two solutions.

    node --test tests/solutions.test.js            # runs every solution against the problem's tests, needs python3

### Mock interview pages

`mocks.js` lists the mock interview pages (one for each subject and for the most searched topics), with their text, FAQ and layout. Add an entry there to create a page. `samples_build.js` picks the sample questions from the lessons into `mock_samples.js` during the build.

`content/solutions-java.md` holds one Java solution for each problem, for reading. `node tools/check_java.js` compiles them and runs the test cases.

