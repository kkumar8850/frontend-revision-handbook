@@ to-git | How Git works: commits, branches, merge and rebase | viz=gitgraph
#why
Everyone uses Git and few people can explain it. "Merge or rebase?" and "how do you recover a lost commit?" come up in most senior interviews, and both are easy once you know what a branch really is.
#model
Commits are **save points linked by string to the one before**. A branch is only a **sticky note** on one save point. Moving, deleting or creating a branch moves a sticky note. It never touches the save points themselves.
#body
### Snapshots and pointers

A commit stores a full snapshot of the project, its parent commits, the author and a message. Its id is a hash of all that, so changing anything produces a **new** commit with a new id. `HEAD` points at the branch you're on.

### Three places a change can be

| Place | Moves there with | Look at it with |
|---|---|---|
| Working directory | Editing files | `git diff` |
| Staging area (index) | `git add` (`-p` to pick parts) | `git diff --staged` |
| Repository | `git commit` | `git log --oneline --graph` |

### Merge and rebase

```
# on branch feature, created from an older main

git merge main      # adds a merge commit with two parents; history shows what really happened
git rebase main     # copies your commits on top of main; straight history, new commit ids
```

| | Merge | Rebase |
|---|---|---|
| History | Keeps the branches visible | A straight line |
| Existing commits | Unchanged | Rewritten with new ids |
| Conflicts | Solved once | Possibly once per commit |
| Safe on shared branches | Yes | No |

**The golden rule:** don't rebase commits that other people have based work on. On your own feature branch it's fine, followed by `git push --force-with-lease`, which refuses to overwrite commits you haven't seen.

A **fast-forward** merge happens when main hasn't moved: Git just slides the sticky note forward.

### Squash merging

Squashing turns a pull request into one commit on main. That gives a clean history that's easy to revert, at the cost of the individual steps. Many teams make it the default.

### fetch and pull

`git fetch` downloads new commits and leaves your files alone. `git pull` is fetch followed by a merge, or a rebase with `--rebase`.
#pit
Rebasing a shared branch :: Everyone else's copy now has different commits, which leads to duplicates and confusion.
git push --force :: It can delete a teammate's commits. Use `--force-with-lease`.
Believing a branch is a copy :: It's a pointer. Creating one is instant and costs nothing.
Committing secrets :: Deleting the file in a later commit doesn't remove it from history. Rotate the secret first, then clean the history.
#iq
Merge vs rebase: when do you use each? :: Rebase my own feature branch to bring it up to date and keep history straight. Merge for shared branches, because it doesn't rewrite commits. Never rebase commits that others have built on.
What is a branch in Git? :: A movable pointer to one commit. Committing moves it forward. That's why branches are cheap to create and delete.
What does --force-with-lease do? :: It force-pushes only if the remote branch is still where you last saw it. If someone has pushed since then, it refuses, so you don't overwrite their work.
fetch vs pull? :: `fetch` updates the remote-tracking branches only. `pull` also merges or rebases them into your current branch.
#take
- Commits are snapshots. Branches are pointers.
- Merge keeps history and rebase rewrites it.
- Never rebase shared commits.
- Use `--force-with-lease`, not `--force`.
- Rotate a leaked secret before cleaning history.
#check
After rebasing, your commits have… || The same ids || *New ids || No parents || Two parents each :: A commit's id depends on its parent, so copying it onto another base creates a new commit.
main hasn't changed since you branched. Merging your branch is a… || Conflict || Three-way merge || *Fast-forward || Rebase :: Git only moves the main pointer forward.
#cards
A Git branch is… :: A movable pointer to a commit
Safe force push :: `git push --force-with-lease`
Stage only parts of a file :: `git add -p`
Golden rule of rebasing :: Don't rebase commits other people have built on

@@ to-gitteam | Git in a team: undoing, conflicts and reviews
#why
"You pushed a bug to main, what now?" tests whether you stay calm and choose a safe command. Leads are also asked about branching strategy and how they run code review.
#model
Undoing in Git is like **correcting an accountant's ledger**. If nobody has seen the page, rewrite it (`reset`). Once it's been shared, add a correcting entry (`revert`) so that everyone's books still match.
#body
### Undo table

| Situation | Command |
|---|---|
| Throw away changes in a file | `git restore file` |
| Unstage a file | `git restore --staged file` |
| Fix the last commit (not pushed) | `git commit --amend` |
| Undo the last commit, keep the changes | `git reset --soft HEAD~1` |
| Undo a commit that's on main | `git revert <sha>` |
| Put work aside for a moment | `git stash push -m "wip"` |
| Find a "lost" commit | `git reflog`, then `git branch rescue <sha>` |

`reset --hard` throws away uncommitted work, and the reflog can't bring back changes that were never committed.

### Finding the commit that broke it

```
git bisect start
git bisect bad                 # the current commit is broken
git bisect good v2.3.0         # this one worked
git bisect run npm test        # Git searches by halves; 1,000 commits take about 10 steps
git bisect reset
```

### Conflicts

A conflict means both sides changed the same lines. Read **both** intentions before choosing, run the tests afterwards, and remember that a clean merge can still be logically wrong. Small, short-lived branches are the best prevention. Never resolve a lockfile by hand: take one side and run the install again.

### Branching strategies

| Strategy | How | Fits |
|---|---|---|
| Trunk-based | Short branches merged daily, unfinished work behind flags | Teams with good CI that deploy often |
| GitHub Flow | A branch and pull request per feature, main always deployable | Most web teams |
| Git Flow | develop, release and hotfix branches | Versioned releases, such as installed software |

### Commit messages

Say **why**, because the diff already shows what. Conventional Commits (`feat:`, `fix:`, `chore:`) let tools create changelogs and version numbers.

### Code review that works

As an author: keep it small (a few hundred lines), explain the reason, add screenshots for UI changes, and review your own diff first.

As a reviewer: look at correctness, then design, security and accessibility, then naming. Leave formatting to tools. Mark small suggestions as "nit", ask questions rather than giving orders, and reply within a working day.
#pit
reset on a shared branch :: It rewrites history others already have. Use `revert`.
Enormous pull requests :: 2,000 lines get a "looks good". Split by behaviour, or stack smaller ones.
Long-lived branches :: After three weeks, the merge is a project of its own. Merge small pieces behind a flag.
Reverting a merge commit :: You need `-m 1`, and merging the same branch again later won't bring the changes back unless you revert the revert.
#iq
A bad commit reached main and is deployed. What do you do? :: First restore service: roll back the deployment or turn the flag off. Then `git revert` the commit, so history stays intact for everyone. Investigate afterwards, add a test that would have caught it, and fix it properly.
reset vs revert? :: `reset` moves the branch pointer back and rewrites history, so it's for local commits. `revert` creates a new commit that undoes an earlier one, so it's safe on shared branches.
How do you find which commit introduced a bug? :: `git bisect`, a binary search between a good and a bad commit. With a script that fails when the bug is present, `git bisect run` does it automatically.
What do you look for in a code review? :: Does it solve the right problem, does it handle errors and edge cases, is it secure and accessible, is it tested, and will someone understand it in six months? Style goes to the linter.
#take
- `revert` for shared history, `reset` for local.
- The reflog rescues commits, not uncommitted work.
- `bisect` finds a bad commit quickly.
- Small branches and small pull requests prevent most pain.
- Restore service first and investigate second.
#check
A pushed commit on main must be undone. Use… || git reset --hard || git commit --amend || *git revert || git stash :: Revert adds a new commit and doesn't rewrite shared history.
You deleted a local branch with unmerged commits. How do you recover? || It's impossible || *git reflog, then create a branch at the commit || git pull || git revert :: The commits still exist until Git cleans them up.
#cards
Undo the last local commit but keep the changes :: `git reset --soft HEAD~1`
Binary search for a bad commit :: `git bisect`
Record of where HEAD has been :: `git reflog`
Trunk-based development needs… :: Strong CI and feature flags

@@ to-npm | npm, versions and lockfiles
#why
"It works on my machine" is often a dependency problem. Interviewers ask about `^` and `~`, why the lockfile is committed, and what peer dependencies are for. Supply-chain attacks have made this a security topic too.
#model
`package.json` is a **shopping list**: "some milk, any brand from this range". The lockfile is the **receipt**: exactly which carton, from which shop, with a seal number. `npm ci` shops from the receipt.
#body
### Semantic versioning

A version is `major.minor.patch`: breaking change, new feature, bug fix.

| Range | Allows | Example |
|---|---|---|
| `^1.4.2` | Minor and patch updates | `>=1.4.2 <2.0.0` |
| `~1.4.2` | Patch updates only | `>=1.4.2 <1.5.0` |
| `1.4.2` | Exactly this version | |
| `^0.4.2` | Patch only, because 0.x is unstable | `>=0.4.2 <0.5.0` |

### install and ci

| | `npm install` | `npm ci` |
|---|---|---|
| Reads | package.json and the lockfile | The lockfile only |
| May change the lockfile | Yes | No, it fails if they disagree |
| node_modules | Updated | Deleted and created again |
| Use it | Locally | In CI and deployment |

Commit the lockfile. It also stores an integrity hash for each package, so a changed tarball is rejected.

### Kinds of dependency

- **dependencies:** needed to run the app.
- **devDependencies:** needed to build and test it. For a bundled frontend the difference is mostly documentation, because the bundler decides what ships.
- **peerDependencies:** "my host must provide this". A component library lists React here, so the app has only one copy. Two copies of React cause the "Invalid hook call" error.

### npm, pnpm or Yarn

pnpm keeps one copy of each package version on disk and links to it, so installs are faster and smaller. It also stops you importing packages you never declared (**phantom dependencies**), which npm's flat `node_modules` allows.

### Reading a package

```
{
  "type": "module",
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./button": "./dist/button.js"
  },
  "sideEffects": ["*.css"],
  "engines": { "node": ">=22" }
}
```

`exports` lists the only paths others may import. `sideEffects` tells the bundler what it can safely drop.

### Handy commands

```
npm ls react            # which versions are installed, and who wants them
npm explain lodash      # why is this here?
npm outdated
npm audit --omit=dev
```

### Safer installs

- Look at a package before adding it: size, maintenance, number of dependencies, spelling of the name.
- Wait a few days before taking a new release. Malicious versions are usually found quickly. Current package managers can enforce a minimum release age.
- Be careful with install scripts, which run code on your machine.
- Let Renovate or Dependabot open small update pull requests, and let CI decide.
#pit
Not committing the lockfile :: Two installs a day apart can give different code.
Deleting the lockfile to fix an error :: It upgrades every transitive dependency at once. Find the conflict with `npm explain`.
React in a library's dependencies :: The app may end up with two copies. Use `peerDependencies`.
npm audit fix --force :: It can install breaking major versions. Read what it's going to change.
#iq
What's the difference between ^ and ~? :: `^1.4.2` allows minor and patch updates below 2.0.0. `~1.4.2` allows patch updates below 1.5.0. For 0.x versions, the caret allows only patch updates.
Why commit the lockfile? :: It records the exact version and hash of every direct and transitive package, so every machine and CI run installs the same code. Without it, a new release of a deep dependency can break the build with no change from you.
What are peer dependencies for? :: For packages that plug into a host, such as a React component library. They state which host versions work, without installing a second copy.
How do you reduce supply-chain risk? :: Fewer dependencies, `npm ci` with a committed lockfile, delayed and reviewed updates, limited install scripts, short-lived publishing credentials with provenance, and scanning in CI. And never put secrets where an install script can read them.
#take
- `^` allows minor updates and `~` allows patches.
- Commit the lockfile and use `npm ci` in CI.
- Libraries put React in `peerDependencies`.
- `npm explain` shows why a package is installed.
- Fewer, slower and reviewed updates are safer.
#check
^0.4.2 allows… || 0.5.0 || 1.0.0 || *0.4.9 || Any version :: For 0.x, a caret only allows patch updates.
"Invalid hook call" after adding a component library. The likely cause? || A missing key || *Two copies of React || Wrong Node version || A missing lockfile :: The library probably lists React as a dependency instead of a peer dependency.
#cards
Install exactly what's in the lockfile :: `npm ci`
Why is this package installed? :: `npm explain <name>`
Phantom dependency :: One you import without declaring it
Peer dependency :: The host app must provide it
#play Write a caret range check
const parse = v => v.split('.').map(Number);

function satisfiesCaret(version, range) {
  const [a, b, c] = parse(version), [x, y, z] = parse(range.slice(1));
  const atLeast = a > x || (a === x && (b > y || (b === y && c >= z)));
  if (!atLeast) return false;
  if (x > 0) return a === x;              // ^1.4.2 -> below 2.0.0
  if (y > 0) return a === 0 && b === y;   // ^0.4.2 -> below 0.5.0
  return a === 0 && b === 0 && c === z;   // ^0.0.3 -> exactly 0.0.3
}

for (const [v, r] of [['1.9.0', '^1.4.2'], ['2.0.0', '^1.4.2'], ['0.5.0', '^0.4.2'], ['0.4.9', '^0.4.2']])
  console.log(v, r, satisfiesCaret(v, r));

@@ to-bundlers | How bundlers work | viz=bundler
#why
You use a bundler every day, and "how does Vite differ from webpack?" is a very common question. Knowing the stages helps you explain slow builds, huge chunks and strange import errors.
#model
A bundler is a **removal company**. It starts with one room (the entry file), writes down everything connected to it (the module graph), throws away what nobody uses (tree shaking), packs the rest into labelled boxes (chunks), and shrink-wraps them (minification).
#body
### The stages

1. **Resolve:** turn `import x from 'lib'` into a real file.
2. **Load and transform:** convert TypeScript, JSX, CSS and images into JavaScript modules.
3. **Build the graph:** follow every import from the entry.
4. **Tree-shake:** drop exports that nobody uses.
5. **Split into chunks:** by entry point, dynamic `import()` and shared code.
6. **Minify and hash:** short names, no whitespace, and file names such as `app.3f9c1.js` for long-term caching.

### Why Vite's dev server starts quickly

webpack traditionally bundles the app before serving it. Vite serves your source files as native ES modules, so the browser asks for only what the current page needs, and each file is transformed on request. Dependencies from `node_modules` are bundled in advance, because some have hundreds of small files.

### The tools in 2026

| Tool | What to know |
|---|---|
| Vite 8 | Uses Rolldown (written in Rust) for bundling and Oxc for transforms. Before version 8 it used esbuild in development and Rollup for production. |
| webpack | The most plugins and configuration. Common in older and Module Federation setups. |
| Rspack | Rust-based, and largely compatible with webpack's configuration. |
| Turbopack | Built into Next.js. |
| esbuild | A very fast bundler written in Go, often used inside other tools. |
| Rollup | Popular for libraries. Rolldown supports its plugin API. |

The general direction is native tools in Rust and Go, with one engine for development and production so that they behave alike.

### Hot module replacement

When you save a file, the dev server sends only that module over a WebSocket, and the page swaps it without reloading. React Fast Refresh keeps component state if the file exports only components.

### Loaders and plugins

A webpack **loader** transforms one kind of file. A **plugin** hooks into the whole build. Vite and Rollup use plugins for both jobs.

### Analysing a large bundle

Open a treemap (`rollup-plugin-visualizer`, `webpack-bundle-analyzer`). Look for duplicate packages, whole libraries imported for one function, and code for other routes. Then split or replace it, and set a size limit in CI.
#pit
Barrel files :: An `index.ts` that re-exports everything can pull in far more than you use, and slows the dev server.
Code with side effects at import :: The bundler can't remove it safely. Mark packages with `sideEffects` correctly.
Too many tiny chunks :: Each needs a request. Split by route and by heavy component, not by file.
CommonJS packages :: `require` is dynamic, so they're harder to tree-shake. Prefer ES module builds.
#iq
How is Vite different from webpack? :: In development, Vite serves source files as native ES modules and transforms on demand, so start-up hardly depends on app size. webpack traditionally bundles first. For production both create optimised bundles. Vite 8 uses Rolldown. webpack has more configuration and plugins.
What is tree shaking and what breaks it? :: Removing exports that aren't used. It depends on static ES module imports. CommonJS, side effects at import and wrong `sideEffects` settings get in the way.
How does code splitting work? :: A dynamic `import()` marks a split point. The bundler creates a separate chunk that loads when the import runs. Frameworks do it per route, and `React.lazy` does it per component.
Loader vs plugin in webpack? :: A loader transforms individual files as they're imported. A plugin can act at any stage of the build, for example to create HTML, define variables or analyse output.
#take
- Resolve, transform, graph, shake, split, minify.
- Vite's dev server uses native ES modules.
- Vite 8 uses Rolldown and Oxc.
- Tree shaking needs ES modules without side effects.
- Check bundles with a treemap and a size limit.
#check
Why does Vite's dev server start fast in big apps? || It skips TypeScript || *It transforms files only when the browser asks for them || It caches node_modules in the cloud || It doesn't support HMR :: Nothing is bundled up front except dependencies.
What creates a new chunk? || import x from 'y' || export default || *import('y') || require.cache :: A dynamic import is a split point.
#cards
Stages of a bundler :: Resolve, transform, build graph, tree-shake, split, minify
Vite 8's bundler :: Rolldown, written in Rust
File name with a hash :: Enables long-term caching
webpack loader vs plugin :: Transforms one file type, or hooks into the whole build
#play A 25-line bundler
// "Files" in our tiny project
const files = {
  'main.js': "const { add } = require('math.js'); console.log('2 + 3 =', add(2, 3));",
  'math.js': "exports.add = (a, b) => a + b;",
  'unused.js': "console.log('nobody imports me');",
};

// 1. Build the graph by following require() calls from the entry
const graph = {};
(function visit(name) {
  if (graph[name]) return;
  graph[name] = files[name];
  for (const m of files[name].matchAll(/require\('(.+?)'\)/g)) visit(m[1]);
})('main.js');
console.log('modules in the bundle:', Object.keys(graph).join(', '));

// 2. Wrap each module in a function and add a small runtime
const bundle = `
  const mods = {${Object.entries(graph).map(([n, c]) => JSON.stringify(n) + ': (exports, require) => {' + c + '}').join(',')}};
  const cache = {};
  const require = n => { if (!cache[n]) { cache[n] = {}; mods[n](cache[n], require); } return cache[n]; };
  require('main.js');`;

// 3. Run it
new Function(bundle)();

@@ to-transpile | Transpiling, polyfills and source maps
#why
"The site is blank on an older phone" is a transpiling or polyfill problem. Interviewers check that you know the difference, since one changes syntax and the other adds missing features.
#model
Transpiling is **translation**: the same story in words the listener knows. A polyfill is **lending someone a tool they don't own**. If a browser doesn't understand `?.`, translate it. If it doesn't have `Array.prototype.at`, lend it one. Translation can't create a missing tool.
#body
| | Transpiling | Polyfilling |
|---|---|---|
| Changes | Syntax | Adds missing functions and objects |
| Examples | `?.`, `??`, classes, JSX, TypeScript | `Array.prototype.at`, `structuredClone` |
| Happens | At build time | In the browser |
| Tools | Babel, SWC, Oxc, esbuild | core-js, small single-purpose packages |

```
// source                            // transpiled for an older browser
const city = user?.address?.city;    var _a;
                                     const city = (_a = user == null ? void 0 : user.address) == null ? void 0 : _a.city;
```

### How a transpiler works

1. **Parse** the source into an abstract syntax tree (AST).
2. **Transform** the tree: plugins visit nodes and replace them.
3. **Generate** code and a source map from the new tree.

ESLint, Prettier, codemods and the React Compiler also work on syntax trees. That's why a codemod can rename a function safely when find-and-replace can't.

### Choosing browsers

Browserslist is one setting shared by many tools:

```
"browserslist": ["> 0.5%", "last 2 versions", "not dead"]
```

Use your own analytics to decide. Supporting very old browsers costs everyone extra bytes. **Baseline** tells you when a feature works in all major browser engines: "newly available", then "widely available" 30 months later.

CSS goes through the same steps: Autoprefixer and Lightning CSS add prefixes and lower new syntax.

### Source maps

A source map links minified code back to your source, so errors show real file names.

| Choice | Result |
|---|---|
| Public maps | Easy debugging, and anyone can read your source |
| Hidden maps uploaded to Sentry or Datadog | Readable errors, not published |
| No maps | `a.b is not a function` at line 1, column 48213 |

Hidden maps are the usual choice. Upload them in CI with the matching release version, and don't deploy them.

### Can everything be polyfilled?

No. `Proxy` can't be reproduced fully, and neither can features that need the engine itself. CSS features often can't either, so use `@supports` and a sensible fallback.
#pit
Expecting Babel to add missing methods :: Syntax transforms don't add `Array.prototype.at`. You need a polyfill too.
Polyfilling everything for everyone :: Modern browsers download code they don't need. Set realistic targets.
Not transpiling dependencies :: A package may ship syntax newer than your oldest browser. Include it in the transform.
Publishing source maps by accident :: Check that `.map` files aren't reachable in production, unless you mean them to be.
#iq
Transpiling vs polyfilling? :: Transpiling rewrites new syntax into older syntax at build time. Polyfilling adds missing built-in functions at runtime. Optional chaining is transpiled. `Array.prototype.at` is polyfilled.
What is an AST and where is it used? :: A tree that represents the structure of code. Transpilers, linters, formatters, minifiers and codemods all parse code into one, work on the nodes, and print it again.
How do you debug a production error in minified code? :: Upload source maps to the error tracker for each release, so stack traces are translated back to the original files, without serving the maps publicly.
How do you decide which browsers to support? :: From your own traffic and business needs, written as a browserslist target. Check features against Baseline, provide fallbacks where they matter, and review it every year.
#take
- Transpile syntax, polyfill features.
- Parse, transform, generate.
- One browserslist target drives most tools.
- Upload hidden source maps to your error tracker.
- Not everything can be polyfilled.
#check
Array.prototype.at is missing in an old browser. You need… || Transpiling || *A polyfill || A source map || Minification :: It's a missing method, not new syntax.
What does a codemod operate on? || Compiled output || Text with regular expressions || *A syntax tree || The DOM :: Working on the AST avoids changing strings or comments by mistake.
#cards
Optional chaining in an old browser :: Transpile it
Promise.any in an old browser :: Polyfill it
Three steps of a transpiler :: Parse, transform, generate
Baseline widely available :: 30 months after it works in all major engines
#play Write a polyfill
// Pretend the browser doesn't have Array.prototype.at
delete Array.prototype.at;
console.log('at exists?', typeof [].at);

if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, 'at', {
    value(index) {
      const i = Math.trunc(index) || 0;
      return this[i < 0 ? this.length + i : i];
    },
    writable: true,
    configurable: true,   // not enumerable, so for...in stays clean
  });
}
console.log([10, 20, 30].at(-1), [10, 20, 30].at(0), [10, 20, 30].at(9));
for (const k in [1]) console.log('for...in sees:', k);

@@ to-lint | Linting, formatting and Git hooks
#why
Automated checks end style arguments and catch real bugs before review. Leads are asked how they'd introduce standards to a team without slowing everyone down.
#model
A formatter is the **dishwasher**: nobody discusses how, everything comes out the same. A linter is the **smoke detector**: it warns about things that could hurt you. Mixing up the two jobs gives you slow tools and arguments about commas.
#body
| | Formatter | Linter | Type checker |
|---|---|---|---|
| Question | Does it look consistent? | Is this pattern risky? | Do the shapes fit? |
| Tools | Prettier, Biome, Oxfmt | ESLint, Biome, Oxlint | `tsc` |
| Fixes itself | Always | Sometimes | No |

### ESLint flat config

```
// eslint.config.js
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { ignores: ['dist'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-restricted-imports': ['error', { patterns: ['@/features/*/internal/*'] }],
    },
  },
]);
```

`eslint.config.js` replaced the old `.eslintrc` files.

### Rules that catch real bugs

- `react-hooks/exhaustive-deps`: stale closures in effects.
- `@typescript-eslint/no-floating-promises`: a forgotten `await`. It needs type information, so it's slower.
- `eqeqeq`: accidental coercion.
- `jsx-a11y` rules: missing alt text and labels.
- `no-restricted-imports`: protects the boundaries between features.

### Where checks run

| Place | What | Why |
|---|---|---|
| Editor | Format on save, lint as you type | Fastest feedback |
| Pre-commit (Husky and lint-staged, or Lefthook) | Changed files only | Keeps commits clean |
| CI | Everything | The only place that can't be skipped |

```
"lint-staged": { "*.{ts,tsx}": ["eslint --fix", "prettier --write"] }
```

Keep hooks under a few seconds. Anyone can skip them with `--no-verify`, so CI must repeat the checks.

### Adding rules to an old codebase

1. Format everything in one commit and list it in `.git-blame-ignore-revs`, so blame stays useful.
2. Turn on a small set of rules as errors.
3. Suppress existing violations in bulk, so that only new code has to comply.
4. Reduce the old ones gradually.

### Newer, faster tools

Biome does formatting and linting in one Rust program. Oxlint is often run before ESLint for speed. ESLint still has the most plugins.
#pit
Formatting rules in ESLint :: They're slow and conflict with Prettier. Add `eslint-config-prettier` to turn them off.
Hundreds of warnings :: People stop reading them. Make a rule an error or remove it.
Slow hooks :: If a commit takes 30 seconds, everyone learns `--no-verify`.
Disabling exhaustive-deps :: It usually hides a real bug. Change the effect, not the rule.
#iq
ESLint vs Prettier? :: Prettier formats: layout only, no opinions about correctness. ESLint finds risky patterns. Use both with the formatting rules in ESLint turned off, or a combined tool such as Biome.
Why run checks in CI when you have pre-commit hooks? :: Hooks run on the developer's machine and can be skipped or not installed. CI is the enforcement, and hooks are a convenience for quicker feedback.
How would you introduce linting to a large legacy codebase? :: Format once in an isolated commit, start with a few valuable rules, suppress existing violations so only new code is checked, and lower the count over time. Agree on the rules with the team first.
Which lint rules do you consider essential? :: `rules-of-hooks` and `exhaustive-deps`, `no-floating-promises`, `eqeqeq`, the accessibility rules, and import boundaries between features.
#take
- Formatters handle style and linters handle risk.
- CI enforces, hooks only speed up feedback.
- Hooks should run on changed files and take seconds.
- Introduce rules gradually in old code.
- Make a rule an error or remove it.
#check
Which check can't be skipped by a developer? || Format on save || The pre-commit hook || *CI || The editor plugin :: Hooks can be bypassed with --no-verify.
no-floating-promises catches… || Unused variables || *A promise that isn't awaited or handled || Slow requests || Infinite loops :: Errors in it would otherwise be lost.
#cards
Turn off ESLint rules that clash with Prettier :: `eslint-config-prettier`
Run tools on staged files only :: `lint-staged`
ESLint's current config file :: `eslint.config.js` (flat config)
Keep git blame useful after reformatting :: `.git-blame-ignore-revs`

@@ to-cicd | CI/CD pipelines for frontend | viz=pipeline
#why
"Walk me through what happens after you merge" is a favourite for senior roles. It shows whether you've looked after a product in production, or only written code for one.
#model
A pipeline is an **airport security line for code**. Quick checks come first, so problems are found before the long queue. Only what passes every gate boards the plane, and the plane that takes off is the same one that was inspected.
#body
**Continuous integration:** every change is merged often and checked automatically. **Continuous delivery:** main can always be released. **Continuous deployment:** it's released automatically.

```
name: ci
on:
  pull_request:
  push: { branches: [main] }

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true        # stop old runs when you push again

permissions:
  contents: read                  # least privilege

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm test -- --run
      - run: npm run build
      - run: npx size-limit
```

### Making it fast

- Cache the package manager's store and the build cache.
- Run lint, types and tests as parallel jobs.
- Cancel outdated runs.
- In a monorepo, run only what changed (Turborepo, Nx).
- Split end-to-end tests across machines.

Aim for about ten minutes on a pull request.

### Preview deployments

Each pull request gets its own URL. Designers and testers can try the change before it merges, and end-to-end tests have something real to run against.

### Build once, promote everywhere

Build one set of files and move those same files from staging to production. Rebuilding for each environment means you release something you never tested. The difficulty is configuration: variables such as `VITE_API_URL` are written into the bundle at build time. Load environment settings at runtime (a small `config.json`, or values injected by the server) if you want a single build.

### Deploying static files safely

1. Upload the new hashed assets **first**, next to the old ones.
2. Then update `index.html`, which must not be cached for long.
3. Keep the old assets for a while, because open tabs will still ask for old chunks.

Skipping step 3 causes the familiar "Failed to fetch dynamically imported module" error after a release.

### Secrets

Anything in the frontend bundle is public. Keep real secrets in the CI secret store, prefer short-lived OIDC credentials to stored cloud keys, never print them in logs, and pin third-party actions to a commit SHA.
#pit
Secrets in VITE_ or NEXT_PUBLIC_ variables :: They're copied into the JavaScript that everyone downloads.
Deleting old chunks on deploy :: Users with an open tab get loading errors when they navigate.
Caching index.html for a year :: Users stay on the old version. Cache hashed assets for long and the HTML briefly.
Optional checks :: If tests may fail and the merge button still works, they will. Use branch protection.
#iq
Describe your ideal frontend pipeline. :: On a pull request: install from the lockfile, then lint, types, unit and integration tests in parallel, build, bundle-size check, preview deployment and a short end-to-end smoke test. After merge: deploy the same build to staging, then production gradually, watching errors and web vitals, with one-step rollback.
CI vs continuous delivery vs continuous deployment? :: CI checks every change automatically. Continuous delivery keeps main releasable, with a person pressing the button. Continuous deployment releases each passing change with no manual step.
Users get chunk load errors after each release. Why? :: They have the old page open and it asks for old chunk files that the deployment deleted. Keep previous assets for a period, and handle the error by offering a reload.
Can you hide an API key in a frontend app? :: No. Anything sent to the browser can be read. Call the service through your own backend, or use a key that's meant to be public and is restricted by domain and quota.
#take
- Quick checks first, in parallel, with caching.
- Build once and promote the same files.
- Upload assets before HTML, and keep the old ones.
- Frontend environment variables are public.
- Protect main with required checks.
#check
In which order should files be deployed? || index.html, then assets || *Hashed assets, then index.html || Any order || Delete old assets, then upload :: New HTML must never point at files that aren't there yet.
VITE_STRIPE_SECRET in your .env is… || Safe, because .env isn't committed || Encrypted by Vite || *Visible to every visitor in the bundle || Only available in development :: The VITE_ prefix exposes it to client code.
#cards
Build once, promote everywhere :: Release exactly the files you tested
Chunk load errors after a release :: Old chunks were deleted while tabs were still open
Continuous delivery vs deployment :: Manual release button, or automatic release
Safest way for CI to log in to a cloud :: Short-lived OIDC credentials

@@ to-release | Releases, feature flags and production monitoring
#why
Shipping is half the job. Senior interviews often include "how would you release a risky change?" and "users report a problem you can't reproduce". Good answers limit the damage first and look for causes second.
#model
Releasing is like **opening a new bridge**. You don't send all the traffic at once. A few cars go first (canary), engineers watch the sensors (monitoring), and the old bridge stays open in case (rollback).
#body
### Deploy is not release

**Deploying** puts code on the servers. **Releasing** shows it to users. Feature flags separate the two, so unfinished work can sit in production, switched off.

```
if (flags.newCheckout) return <NewCheckout />;
return <Checkout />;
```

| Strategy | How it works | Good for |
|---|---|---|
| Feature flag | Switch on for some users | Product changes, instant off switch |
| Canary | A small share of traffic gets the new version | Risky technical changes |
| Blue-green | Two environments, switch traffic | Fast rollback |
| A/B test | Split users and measure | Deciding which version works better |

Every flag needs an owner and a removal date. Old flags multiply the number of states you have to test. Evaluate flags on the server where you can, to avoid flicker. A flag isn't access control: the server must still check permissions.

### What to watch

| Signal | Tool examples | Tells you |
|---|---|---|
| Errors per release | Sentry, Datadog | Did this version break something? |
| Web vitals from real users | RUM, `web-vitals` | Did it get slower? |
| Business events | Analytics | Did checkouts drop? |
| Session replay | Sentry, LogRocket | What did the user actually do? |

```
window.addEventListener('error', e => report(e.error));
window.addEventListener('unhandledrejection', e => report(e.reason));

// send even while the page is closing
navigator.sendBeacon('/vitals', JSON.stringify(metric));
```

React error boundaries catch errors while rendering, but not in event handlers or async code. The global listeners above cover those.

### Good alerts

Alert on rates and user impact ("checkout errors above 2% for five minutes"), not on each error. Group by release, ignore noise from browser extensions, and link a short runbook.

### When something breaks

1. **Stop the damage:** roll back or turn the flag off.
2. **Tell people** what's affected.
3. **Find the cause:** what changed, who's affected, which browser and release.
4. **Fix it** with a test.
5. **Write a blameless review:** what happened, why we didn't notice sooner, and what we'll change.

### "I can't reproduce it"

Look at the replay and breadcrumbs, then filter by browser, device, locale, release and flag state. Try a slow network, an old tab left open, an ad blocker, a different time zone, and a long or non-Latin name.
#pit
Debugging while users suffer :: Roll back first. You can read the code afterwards.
Flags that never go away :: Ten old flags mean more than a thousand combinations. Remove them after rollout.
Collecting personal data in logs and replays :: Mask inputs by default, and check consent and privacy rules.
Watching averages :: An average hides the slow 25%. Use the 75th percentile.
#iq
How would you release a risky change? :: Put it behind a flag, deploy it switched off, turn it on for staff, then 1%, 10%, 50% and everyone, comparing error rate, web vitals and the business metric with the old version at each step. Decide the rollback condition in advance.
Deploy vs release? :: Deploying puts code in production. Releasing makes it visible to users. Flags let you do them at different times and switch a feature off without a new deployment.
A user reports a bug that you can't reproduce. What do you do? :: Find the session in the error tracker or replay tool, compare browser, device, locale, release and flags, reproduce those conditions, and add logging if it's still unclear. If many users are affected, roll back while investigating.
Which frontend metrics would you put on a dashboard? :: Error rate and affected users per release, LCP, INP and CLS at the 75th percentile, failed API calls, and one or two business events such as completed checkouts.
#take
- Deploying and releasing are separate steps.
- Roll out gradually, with a rollback condition decided in advance.
- Monitor errors, web vitals and business events per release.
- Stop the damage before you investigate.
- Remove flags once the rollout is done.
#check
Production is broken after a release. What comes first? || Find the root cause || *Roll back or turn off the flag || Write a review || Add logging :: Limit the damage first.
Do React error boundaries catch errors in click handlers? || Yes || *No || Only in development || Only async ones :: They catch errors during rendering, lifecycle methods and effects of the tree below.
#cards
Canary release :: A small share of traffic gets the new version first
Send data while the page closes :: `navigator.sendBeacon`
Percentile to use for web vitals :: The 75th
Every feature flag needs… :: An owner and a removal date
