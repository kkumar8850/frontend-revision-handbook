@@ gt-core | How Git stores your work
#why
Git questions look easy until someone asks "what is a branch, really?" If you know the four objects and three places, you can work out every other answer.
#model
Git is a **photo album**. Each commit is a photo of the whole project, with a note saying which photo came before. A branch is only a **sticky note** on one photo.
#body
### Four kinds of object

| Object | Contains |
|---|---|
| **blob** | The content of one file |
| **tree** | A directory: names and what they point to |
| **commit** | One tree, the parent commits, author and message |
| **tag** | A named, possibly signed pointer to a commit |

Each object is named after the **hash of its content**. The same content is stored once. If you change anything, the name changes too. That's why history can't be changed unnoticed.

```
git cat-file -p HEAD            # a commit: tree, parent, author
git cat-file -p 'HEAD^{tree}'   # the directory it points to
cat .git/HEAD                   # ref: refs/heads/main
```

### Three places

**Working tree** (your files) → `git add` → **index** (what comes into the next commit) → `git commit` → **repository**.

| Command | Compares |
|---|---|
| `git diff` | Files with the index |
| `git diff --staged` | Index with the last commit |
| `git diff main...HEAD` | Your branch with the point where it left main |

### Branches and HEAD

A branch is a file with one commit hash. `HEAD` says where you are. With `git switch --detach v1.4` HEAD points directly to a commit. Commits you make there belong to no branch, so create one before you leave.

### fetch, pull, push

`fetch` only downloads. `pull` is `fetch` plus merge or rebase. `origin/main` is your **last known** state of the server, not a live view.
#pit
"Git stores differences" :: It stores whole snapshots. Only the packing later saves similar files as differences.
`git add .` without looking :: Secrets and build files get in. Use `git status` and `git diff --staged` before every commit.
`.gitignore` for a file that's already tracked :: It has no effect. Run `git rm --cached file` first.
Large files in Git :: They stay in the history forever. Use Git LFS or an artifact store.
#iq
What is a branch in Git? :: A movable pointer to a commit. Creating one costs almost nothing, because only a small file with a hash is written.
What is the index or staging area? :: The content of the next commit. It lets you commit only a part of your changes.
`git fetch` vs `git pull`? :: `fetch` downloads commits and changes nothing in your files. `pull` also merges or rebases them into your branch.
What is a detached HEAD? :: HEAD points to a commit and not to a branch. It's fine for looking around. If you commit there, create a branch to keep the work.
What's inside a commit? :: A reference to the complete tree, its parent or parents, the author, the date and the message.
Annotated vs lightweight tag? :: An annotated tag is its own object with author, date and message, and can be signed. Use it for releases. A lightweight tag is only a name.
#take
- Commits are snapshots, named by their hash.
- A branch is a pointer.
- Files, index, repository.
- `fetch` is always safe.
#check
What does git add do? || Saves to the server || *Puts the current content into the index || Creates a commit || Creates a branch :: The index is what the next commit will contain.
origin/main shows an old state. What do you do? || git push || *git fetch || git reset || git clean :: It's only updated when you talk to the server.
#cards
Show what will be committed :: `git diff --staged`
Stop tracking a file but keep it :: `git rm --cached file`
Merge with two parents is called :: A merge commit

@@ gt-undo | Undo and rescue
#why
"You committed to the wrong branch", "you lost a commit", "a secret is in the history". These are the practical Git questions, and they all have calm answers.
#model
Git throws almost nothing away. The **reflog** is the camera in the hallway: it recorded every place where HEAD has been.
#body
### Which undo?

| Situation | Command |
|---|---|
| Discard changes in a file | `git restore file` |
| Take it out of the index | `git restore --staged file` |
| Correct the last commit | `git commit --amend` |
| Undo a commit that's already **pushed** | `git revert HASH` |
| Remove local commits, keep the changes | `git reset --soft HEAD~2` |
| Remove local commits and changes | `git reset --hard HEAD~2` |

**reset or revert?** `reset` moves the branch back and changes history, so only for commits nobody else has. `revert` adds a new commit that does the opposite, and is safe on shared branches.

### Three kinds of reset

| | Branch | Index | Files |
|---|---|---|---|
| `--soft` | moves | stays | stay |
| `--mixed` (default) | moves | reset | stay |
| `--hard` | moves | reset | **overwritten** |

### Finding lost commits

```
git reflog                      # every position of HEAD
git branch rescue HEAD@{2}      # bring it back
```

Git keeps lost commits for at least about 30 days. Changes that were **never committed** are gone after `reset --hard`.

### Typical rescues

**Committed to main instead of a branch:**

```
git branch feature          # keep the commits
git reset --hard origin/main
git switch feature
```

**One commit from another branch:** `git cherry-pick HASH`.

**Reverting a merge:** `git revert -m 1 HASH`. `-m 1` says which parent is the main line.

**A secret was pushed:** replace it **first**. After that you can clean the history with `git filter-repo` and a forced push, and everyone must clone again.

### Which commit broke it?

```
git bisect start
git bisect bad
git bisect good v1.4.0
git bisect run npm test
```

Git halves the range each time. 1,000 commits need about ten steps.
#pit
`git push --force` on a shared branch :: You delete other people's commits. Use `--force-with-lease`, and only on your own branch.
`git reset --hard` with uncommitted work :: The reflog can't bring that back. Use `git stash` first.
`git clean -fd` without a preview :: It deletes new files forever. `git clean -nd` shows them first.
Reverting a merge and merging the branch again :: Git thinks the commits are already there. Revert the revert first.
#iq
`git reset` vs `git revert`? :: `reset` moves the branch and rewrites history. `revert` makes a new commit that undoes an old one. On shared branches I use `revert`.
How do you bring back a deleted branch? :: Find the last commit in `git reflog` and create a branch there with `git branch name HASH`.
What does `git stash` do? :: It puts uncommitted changes aside and cleans the working tree. `git stash pop` brings them back. `-u` includes new files.
How do you remove a secret from history? :: Replace the secret first. Then rewrite the history with `git filter-repo`, push with force, and have everyone clone again.
`--force` vs `--force-with-lease`? :: `--force-with-lease` refuses the push if somebody else has pushed in the meantime.
What does `git bisect` do? :: A binary search through the commits for the one that introduced a bug. With `run` it tests automatically.
#take
- Shared: `revert`. Local: `reset`.
- The reflog finds lost commits.
- Uncommitted work can't be rescued.
- Replace a leaked secret first.
#check
A bad commit is on main, and others have pulled it. What's right? || git reset --hard || *git revert || Delete the branch || git push --force :: The history of the others stays valid.
After git reset --hard HEAD~3 you need the commits again. What helps? || Nothing || git fetch || *git reflog || git stash pop :: The old position is recorded there.
#cards
Undo the last commit, keep changes staged :: `git reset --soft HEAD~1`
Find the commit that broke something :: `git bisect`
Safer forced push :: `--force-with-lease`

@@ gt-flow | Branching, releases and large repositories | viz=gitgraph
#why
"Which branching strategy do you use, and why?" has no single right answer. Interviewers listen for reasons: how often you release and how many versions you support.
#model
Long-lived branches are like **two people writing the same letter** at home. The longer they don't talk, the harder it is to make one letter out of it.
#body
### Strategies

| Strategy | How | Fits |
|---|---|---|
| **Trunk-based** | Branches live hours or a day, feature flags | Frequent releases, good tests |
| **GitHub flow** | A branch for each change, pull request, merge, deploy | Most web teams |
| **Gitflow** | `develop`, `release/*`, `hotfix/*`, `main` | Several supported versions, rare releases |

### Merge, squash or rebase?

| | History | Good when |
|---|---|---|
| Merge commit | Shows the branch as it was | The single commits matter |
| **Squash** | One commit for each pull request | Small pull requests, simple revert |
| Rebase | A straight line | Everyone keeps clean commits |

**Golden rule:** don't rebase commits that others work with. Rebase creates new commits with new hashes.

### Versions

**Semantic versioning**: `MAJOR.MINOR.PATCH`. Breaking change, new feature, bug fix. With **Conventional Commits** (`feat:`, `fix:`, `feat!:`) a tool can find the next version and write the changelog.

```
git tag -a v1.5.0 -m "Release 1.5.0"
git push origin v1.5.0
git describe --tags          # v1.5.0-3-g9f2c1ab
```

### Protecting the main branch

- Changes only through pull requests, with a review and green checks.
- `CODEOWNERS` asks the right team automatically.
- No forced push. Signed commits where it's required.
- A **merge queue** tests each change together with those before it. Two pull requests can be green alone and broken together.

### Large repositories

| Problem | Help |
|---|---|
| Clone takes too long in CI | `git clone --depth 1` |
| History is huge | `--filter=blob:none` loads files when needed |
| Only one folder is needed | `git sparse-checkout` |
| Large files | Git LFS |

**Monorepo or many repositories?** A monorepo makes changes across projects and shared tools easy, but needs smart builds. Many repositories give clear borders, but a change across five of them means five pull requests.

### Hooks

`pre-commit` checks before a commit, for example for secrets. Hooks run on the **developer's computer** and can be skipped, so CI must check again.
#pit
Gitflow for an app that goes live ten times a day :: The many merges cost time and bring nothing.
Branches that are three weeks old :: Conflicts grow with time. Cut the work smaller, or use a feature flag.
`--depth 1` with tools that need history :: Version numbers and "changed files" then fail. Load more history for these jobs.
Trusting only local hooks :: `--no-verify` skips them.
#iq
Merge vs rebase? :: A merge keeps both lines and adds a merge commit. A rebase writes your commits again on top of the other branch, for a straight history. Never rebase shared commits.
Which branching strategy would you choose? :: For a web app with frequent releases, short branches and trunk-based work. For a product with several supported versions, release branches.
What is semantic versioning? :: Major for breaking changes, minor for new features, patch for fixes. Users can see whether an update is risky.
How do you protect main? :: Pull requests with reviews and checks, code owners, no forced push, and a merge queue in busy repositories.
What is a merge queue? :: It tests pull requests in the order in which they'll be merged, each with the changes before it. So main stays green.
What is a shallow clone? :: A clone with only the newest commits. It's fast for CI but lacks history.
#take
- Short branches, small changes.
- Squash for simple history.
- Never rebase shared work.
- Protect main on the server, not with hooks.
#check
Two pull requests are green, but main is red after both are merged. What prevents that? || Squash merging || *A merge queue || Git LFS || More reviewers :: It tests them together.
An API removes a field that clients use. Which version follows 2.4.1? || 2.4.2 || 2.5.0 || *3.0.0 || 2.4.1-1 :: It's a breaking change.
#cards
Commit prefix for a new feature :: `feat:`
Only the newest commit in CI :: `git clone --depth 1`
Reviewers chosen by path :: `CODEOWNERS`

@@ gt-cases | Git situations: what would you do?
#why
Interviewers describe a mess and watch how you get out of it. Decide for yourself before you open each answer.
#model
Ask two questions each time: **has anyone else seen these commits?** And **is the work committed?** The answers decide which command is safe.
#body
**1. You're told "your branch is behind main by 40 commits and has conflicts".**

?> `git fetch`, then `git rebase origin/main` if the branch is only yours, or `git merge origin/main` if others use it. Solve one conflict at a time, run the tests, and continue with `git rebase --continue`. `git rebase --abort` brings everything back to the start.

**2. `git push` is rejected: "non-fast-forward".**

?> Somebody pushed before you. `git pull --rebase`, test, push again. Don't use `--force`: it would delete their commits.

**3. You want to commit only half of your changes.**

?> `git add -p` asks about each block. Check with `git diff --staged`.

**4. Your last five commits are "wip", "fix", "fix 2"… and the review is tomorrow.**

?> Clean them up before you share: `git rebase -i HEAD~5` and mark them as `squash` or `fixup`. If they're already pushed to your own branch, push with `--force-with-lease`.

**5. Production is broken, but main already contains half a new feature.**

?> Create a branch from the tag of the live version: `git switch -c hotfix/login v1.5.0`. Fix, test, tag `v1.5.1`, deploy. Then bring the fix into main too, for example with `cherry-pick`. With feature flags, you could have fixed it directly on main.

**6. The same conflict appears again and again during a long rebase.**

?> `git config rerere.enabled true` lets Git remember solutions. Or squash your commits first, so you solve the conflict once.

**7. The repository has 4 GB, and every CI job clones it for five minutes.**

?> Find the cause: usually videos or builds in old commits. For CI, a shallow or partial clone helps at once. For good, move large files to LFS and clean the history with `git filter-repo`, after announcing it.

**8. Who changed this line, and why?**

?> `git blame -w file` ignores whitespace changes. `git log -S 'text'` finds the commit that added or removed a text, even if the line has moved. The pull request usually explains the reason.

**9. You need to look at another branch, but your work isn't finished.**

?> `git worktree add ../review origin/feature-x` opens it in a second folder. Your own files stay as they are. `git stash` works too, but is easier to forget.
#pit
Solving conflicts by taking "mine" for everything :: You silently remove a colleague's work. Read both sides.
Pasting a command from the internet that contains `--hard` or `--force` :: Make a safety branch first: `git branch backup`.
Fixing production and forgetting main :: The bug comes back with the next release.
#iq
How do you solve a merge conflict? :: I look at both changes and the base version, decide what the result should be, test it and then mark it as solved with `git add`. If the reason isn't clear, I ask the author.
How do you clean up commits before a review? :: With an interactive rebase: combine, reorder or rename them. Only on my own branch.
How do you find out why a line exists? :: `git blame` for the commit, `git log -S` if the line has moved, and then the pull request.
What is `git worktree` for? :: It opens a second branch of the same repository in another folder, without stashing or cloning.
How do you do a hotfix when main isn't ready? :: Branch from the released tag, fix and release it, and then bring the fix to main.
#take
- Shared commits are never rewritten.
- `--abort` is always allowed.
- Make a backup branch before risky steps.
- Hotfixes go to main too.
#check
You solve a conflict in a rebase. What comes next? || git commit --amend || git merge --continue || *git add and git rebase --continue || git push :: Git then goes on with the next commit.
#cards
Commit only parts of a file :: `git add -p`
Second branch in another folder :: `git worktree add`
Find the commit that added a text :: `git log -S 'text'`
