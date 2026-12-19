@@ ci-pipeline | What a good pipeline looks like
#why
"Describe your CI/CD pipeline" is the question where you talk about your own work. A clear structure makes even a simple pipeline sound good.
#model
A pipeline is a **series of sieves**, from coarse to fine. The fast, cheap checks come first, so a typing mistake doesn't wait twenty minutes for its answer.
#body
### Three terms

| Term | Meaning |
|---|---|
| **Continuous integration** | Everyone merges small changes often, and each is tested automatically |
| **Continuous delivery** | Every version **could** go live, with one click |
| **Continuous deployment** | Every version that passes **goes** live by itself |

### The stages

1. **Check**: format, lint, types, secrets scan. Under two minutes.
2. **Test**: unit and integration tests, in parallel.
3. **Build**: one image, named after the commit.
4. **Scan**: known holes in packages and in the image.
5. **Staging**: deploy and run a few smoke tests.
6. **Production**: step by step, with automatic rollback.

### Rules that interviewers like to hear

- **Build once.** The same image goes through all environments. Only the configuration differs.
- **Everything in Git**: pipeline, infrastructure and configuration.
- **Short branches.** Merge at least daily, and hide unfinished work behind a **feature flag**.
- A red main branch is fixed or reverted **first**.
- The pipeline is the **only way** to production.

### Measuring it: DORA

| Measure | Question |
|---|---|
| Deployment frequency | How often do we release? |
| Lead time for changes | How long from commit to production? |
| Change failure rate | How many releases cause a problem? |
| Recovery time | How fast are we back after a failed release? |

Good teams are fast **and** stable. Small changes help with both.
#pit
A new build for every environment :: You test one thing and release another.
Flaky tests that everyone just restarts :: People stop believing the pipeline. Fix them or take them out.
A pipeline of 45 minutes :: Developers collect changes into large, risky packages. Aim for about ten.
Database changes in the same step as the app :: During the rollout old and new code run together. Change the database in compatible steps.
#iq
CI vs continuous delivery vs continuous deployment? :: CI merges and tests all the time. With delivery, each version is ready to release. With deployment, it's released automatically.
Describe a typical pipeline. :: Fast checks, tests, one image per commit, scans, staging with smoke tests, then a gradual release to production with monitoring and rollback.
Why "build once, deploy many"? :: So that production gets exactly what was tested. Differences between environments are only configuration.
What are the DORA metrics? :: Deployment frequency, lead time, change failure rate and recovery time. They measure speed and stability together.
How do you handle database migrations in CI/CD? :: Expand and contract: first add what's new, then switch the code, and remove the old part in a later release. Old and new code must work at every moment.
Trunk-based development vs Gitflow? :: Trunk-based has short branches and one main branch, and fits frequent releases. Gitflow has long-lived branches and fits products with several supported versions.
#take
- Fast checks first.
- Build once, change only the configuration.
- Small changes, often.
- Fix red before anything else.
#check
Staging works, but production fails, although the code is the same. The pipeline builds per environment. What's the suspect? || DNS || *The two builds contain different things || The users || The tests :: Build one image and move it on.
Which describes continuous deployment? || Every version can be released by hand || *Every version that passes is released automatically || Tests run on every commit || Code is merged daily :: With a manual click it's continuous delivery.
#cards
Four DORA measures :: Frequency, lead time, failure rate, recovery time
Hide unfinished work on main :: Feature flag
Safe database changes :: Expand and contract

@@ ci-actions | GitHub Actions
#why
GitHub Actions is the most common CI in new projects. Expect to read or write a workflow, and to explain caching, matrix and secrets.
#model
A workflow is a **recipe**, a job is a **cook** with an own kitchen, and steps are what this cook does one after the other. Cooks work at the same time and don't share a table, unless you pass something over.
#body
```
name: ci
on:
  pull_request:
  push: { branches: [main] }

permissions:
  contents: read

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    strategy:
      matrix: { node: [24, 26] }
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: "${{ matrix.node }}", cache: npm }
      - run: npm ci
      - run: npm test

  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    permissions: { contents: read, id-token: write }
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/ci-orders
          aws-region: ap-south-1
      - name: Build and push
        env:
          IMAGE: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/orders:${{ github.sha }}
        run: |
          aws ecr get-login-password | docker login --username AWS --password-stdin "${IMAGE%%/*}"
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
```

### What to point out

- **`needs`** sets the order. Without it, jobs run at the same time.
- Each job gets a **fresh machine**. Pass files with artifacts and values with `outputs`.
- **`matrix`** runs the job once for each value.
- **`concurrency`** cancels old runs of the same pull request.
- **`id-token: write`** allows OIDC: GitHub proves who it is, and AWS gives short-lived credentials. **No key** is stored.
- **`environment`** can require an approval.

### Reuse

A **reusable workflow** (`workflow_call`) shares whole jobs between repositories. A **composite action** bundles a few steps.

### Cache or artifact?

The **cache** makes the next run faster and may be missing. An **artifact** is a result that you keep or pass on.
#pit
`${{ github.event.pull_request.title }}` inside `run` :: The title becomes part of the script, and anyone can write commands into it. Pass it as an `env` variable and use `"$TITLE"`.
No `permissions` in the workflow :: The token may have more rights than needed. Start with `contents: read`.
No `timeout-minutes` :: A hanging job runs for up to six hours and costs money.
Secrets in pull requests from forks :: They're empty there, on purpose. Don't work around it with `pull_request_target`.
#iq
What's the structure of a workflow? :: Events start a workflow. It has jobs, jobs have steps, and steps run commands or actions. Jobs run in parallel unless `needs` orders them.
How do jobs share data? :: Small values with job `outputs`, files with artifacts. Each job has its own machine.
How do you deploy to AWS without stored keys? :: With OIDC. The role in AWS trusts GitHub for a certain repository and branch, and the job gets credentials that expire soon.
How do you speed up a workflow? :: Cache packages, run jobs in parallel, use a matrix to split tests, run only what's affected, and cancel outdated runs.
Reusable workflow vs composite action? :: A reusable workflow contains whole jobs with their own runners. A composite action is a group of steps inside a job.
GitHub-hosted or self-hosted runners? :: Hosted ones are clean and need no care. Self-hosted ones help with private networks, special hardware or high usage, but you must keep them clean and safe. Never use them for public repositories.
#take
- Jobs run in parallel and on separate machines.
- Least rights, with `permissions`.
- OIDC instead of keys.
- Never put foreign text directly into `run`.
#check
Job b needs a file that job a created. What do you use? || The cache || A shared folder || *An artifact || An environment variable :: The machines are separate, and a cache may be missing.
What does id-token: write allow? || Writing secrets || *Getting an OIDC token to sign in to a cloud || Pushing to main || Publishing packages :: The cloud exchanges it for short-lived credentials.
#cards
Order of two jobs :: `needs`
Run a job for several versions :: `strategy.matrix`
Cancel outdated runs :: `concurrency`

@@ ci-jenkins | Jenkins
#why
Many companies, especially large ones, still run Jenkins. Job descriptions name it often, and the questions are nearly always the same.
#model
Jenkins is a **workshop you run yourself**. You can build anything there. You also sweep the floor, repair the machines and change the locks.
#body
### The parts

- The **controller** plans the work and shows the pages. It shouldn't build anything itself.
- **Agents** do the work: virtual machines, containers or pods.
- A **Jenkinsfile** in the repository describes the pipeline.

```
pipeline {
  agent { docker { image 'node:26-slim' } }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds(abortPrevious: true)
  }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Check') {
      parallel {
        stage('Lint') { steps { sh 'npm run lint' } }
        stage('Test') { steps { sh 'npm test' } }
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh './deploy.sh "$TOKEN"'
        }
      }
    }
  }
  post {
    always { junit 'reports/*.xml' }
    failure { echo 'Tell the team' }
  }
}
```

### Declarative or scripted?

**Declarative** (`pipeline { … }`) has a fixed structure and is checked before it runs. **Scripted** (`node { … }`) is free Groovy code. Use declarative, and a `script { }` block where you need logic.

### Larger setups

- A **multibranch pipeline** finds every branch with a Jenkinsfile and creates a job for it.
- **Shared libraries** hold common steps for all teams.
- **Configuration as Code** (JCasC) describes the controller in YAML, so you can rebuild it.
- Agents as **pods in Kubernetes** exist only as long as the build runs.

### Jenkins or GitHub Actions?

| | Jenkins | GitHub Actions |
|---|---|---|
| Running it | You: updates, plugins, backups | GitHub |
| Flexible | Extremely | Enough for most |
| Good for | Own data centre, special needs | Projects on GitHub |
#pit
Builds on the controller :: A build can read all secrets there and bring everything down. Set its executors to 0.
Double quotes around a secret: `sh "deploy $TOKEN"` :: Groovy puts the value into the command, and it can appear in logs. Use single quotes, so the shell reads the variable.
A hundred plugins :: Each one is a source of holes and broken updates. Keep few.
Jobs clicked together in the browser :: Nobody sees the changes, and they're gone after a failure. Use a Jenkinsfile.
#iq
What is a Jenkinsfile? :: The pipeline as code in the repository. It's reviewed and versioned like the rest.
Declarative vs scripted pipeline? :: Declarative has a fixed structure, is easier to read and is checked first. Scripted is free Groovy.
Controller vs agent? :: The controller plans and shows. Agents run the builds. That keeps the controller fast and safe.
How do you handle secrets in Jenkins? :: In the credentials store or an external vault, and with `withCredentials` only for the step that needs them.
What is a shared library? :: A repository with common pipeline steps that many Jenkinsfiles use.
How do you start a build automatically? :: With a webhook from the Git server. Polling is only the fallback.
#take
- Jenkinsfile in the repository.
- No builds on the controller.
- Declarative as the standard.
- Single quotes around secrets.
#check
Which block runs whether the build passes or fails? || stages || when || *post with always || options :: For example to publish test reports.
Why use agents instead of the controller for builds? || They're cheaper || *Builds could read the controller's secrets and slow it down || Agents need no Java || It's required for Docker :: Separate planning from work.
#cards
Pipeline for every branch automatically :: Multibranch pipeline
Common steps for many teams :: Shared library
Describe the controller as YAML :: Configuration as Code (JCasC)

@@ ci-gitlab | GitLab CI
#why
Many companies run GitLab themselves. If you know GitHub Actions, you need half an hour: the ideas are the same, but stages, rules and artifacts behave a little differently.
#model
GitLab thinks in **floors** (stages). All jobs on one floor run at the same time, and only when the floor is finished do you go up. `needs` is the lift.
#body
```
stages: [check, build, deploy]

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

default:
  image: node:26-slim
  interruptible: true

.node:
  cache:
    key: { files: [package-lock.json] }
    paths: [.npm/]
  before_script:
    - npm ci --cache .npm --prefer-offline

test:
  extends: .node
  stage: check
  script: [npm test]
  artifacts:
    when: always
    reports: { junit: reports/junit.xml }

lint:
  extends: .node
  stage: check
  script: [npm run lint]

build:
  extends: .node
  stage: build
  needs: [test]
  script: [npm run build]
  artifacts:
    paths: [dist/]
    expire_in: 1 week

deploy_production:
  stage: deploy
  script: [./deploy.sh dist/]
  environment: { name: production, url: https://shop.example.com }
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
```

### What's special

| Term | Meaning |
|---|---|
| `stages` | Order. Jobs of one stage run in parallel |
| `needs` | Start earlier, without waiting for the whole stage |
| `rules` | When does the job run, and how? |
| `artifacts` | Results. Later stages get them **automatically** |
| `cache` | Only for speed, such as packages |
| `extends`, `.name` | Reuse. A job with a dot doesn't run itself |
| `include` | Configuration from other files or projects |
| `environment` | History of deployments, stop and rollback |

### Runner and executor

The **runner** takes jobs. The **executor** says how: `docker` (a container for each job, normal), `kubernetes` (a pod for each job), or `shell` (directly on the machine, not clean).

### Building images

Docker in Docker needs `privileged`, which is dangerous on shared runners. Alternatives are BuildKit without root rights, or Buildah.

### Variables and access

- **Protected** variables only exist on protected branches, and **masked** ones are hidden in logs.
- `id_tokens` give the job an OIDC token for AWS, Azure or Vault. Then no key is stored.

### Larger setups

**Parent-child pipelines** split a monorepo: each part has its own file and starts only after changes there. **CI/CD components** are versioned building blocks from a catalog.
#pit
A merge request starts two pipelines :: Branch and merge request each start one. `workflow: rules` decides for one.
Cache used as an artifact :: The cache may be missing. For results that others need, use `artifacts`.
`only` and `except` in new files :: Use `rules`. You can't mix both in one job.
A `manual` job blocks or skips the rest :: It depends on `allow_failure`. With `rules` the pipeline waits for it, unless you set it to true.
#iq
Cache vs artifacts in GitLab? :: The cache speeds up and may be missing. Artifacts are results that are stored and passed to later stages.
Stages vs `needs`? :: Stages run one after the other. `needs` builds a graph, so that a job starts as soon as its own dependencies are finished.
What is an executor? :: The way a runner runs the job: in a Docker container, a Kubernetes pod or directly in the shell.
How do you reuse configuration? :: With `extends` in one file, `include` for other files and projects, and components with versions.
How do you deploy only from main, after approval? :: With `rules` for the default branch and `when: manual`, plus a protected environment that lists who may approve.
GitLab CI vs GitHub Actions? :: Similar ideas. GitLab has stages, passes artifacts on automatically and brings registry and security scans along. GitHub has a larger marketplace of actions.
#take
- Stages order, `needs` speeds up.
- Artifacts are results, the cache is speed.
- `rules` instead of `only`.
- OIDC with `id_tokens`.
#check
Job deploy needs the folder dist from job build in an earlier stage. What's needed? || cache in both jobs || *artifacts: paths in build || A shared runner || include :: Later stages download it automatically.
A job's name begins with a dot. What happens? || It runs first || It's an error || *It's only a template || It runs hidden :: Others use it with extends.
#cards
Start before the stage is finished :: `needs`
Pod for each job :: Kubernetes executor
One pipeline instead of two per merge request :: `workflow: rules`

@@ ci-deploy | Rolling, blue-green and canary | viz=deploys
#why
"How do you release without downtime?" expects three strategies, their price and what you do when something goes wrong.
#model
**Rolling**: you swap the tyres one by one. **Blue-green**: you have a second car and change over. **Canary**: first one person drives the new car around the block.
#body
| Strategy | How | Good | Price |
|---|---|---|---|
| **Recreate** | Stop the old one, start the new one | Simple | Downtime |
| **Rolling** | Replace step by step | No extra machines | Both versions run together, slow rollback |
| **Blue-green** | Two environments, switch the traffic | Back in seconds | Twice the machines |
| **Canary** | 1%, then 10%, then 100% | Few users notice a mistake | Needs good measurements |

### A canary that decides by itself

```
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: orders }
spec:
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: { duration: 10m }
        - analysis: { templates: [{ templateName: error-rate }] }
        - setWeight: 50
        - pause: { duration: 10m }
```

Compare the new version with the old one **at the same time**, not with yesterday: errors, p95 response time, and one business number such as orders per minute.

### Deployment isn't release

With a **feature flag** the code is already in production but switched off. You turn it on for a few users, and you can turn it off without a deployment.

### What all strategies need

- Old and new version work with the **same database**.
- Messages and APIs are compatible in both directions.
- Health checks that are honest.
- One command for the way back, and somebody has tried it.

### Rollback or forward?

Rollback first, if it's possible: it's fast and you know the old version. It isn't possible if the new version has changed data in a way the old one can't read. Plan that **before** the release.
#pit
Blue-green with a database change :: Both colours use one database. If green deletes a column, blue is broken, and there's no way back.
A canary with three requests per minute :: That's too little to decide anything. Wait longer, or use another strategy.
Looking only at CPU during the release :: The app can be healthy and still sell nothing. Include a business number.
Sessions in the server's memory :: Users are signed out with every release. Store them outside.
#iq
Blue-green vs canary? :: Blue-green switches all users at once between two complete environments, and goes back just as fast. Canary sends a small part of the traffic to the new version and increases it.
How do you deploy without downtime? :: Several instances, readiness checks, a graceful shutdown, a rolling or canary release and compatible database changes.
How do you decide that a canary is bad? :: With automatic rules: the error rate or p95 is clearly worse than in the old version during the same time. Then the traffic goes back.
Rolling update: what's the risk? :: Two versions run at the same time, so APIs, messages and the database must be compatible. The rollback takes as long as the rollout.
What are feature flags good for? :: They separate the deployment from the release. You test with few users and switch off without a deployment. Remove old flags, or the code gets confusing.
What is a smoke test? :: A short check after a deployment of whether the most important functions work.
#take
- Rolling is cheap, blue-green is fast, canary is careful.
- The database must fit both versions.
- Measure against the old version.
- Prepare the way back.
#check
Which strategy gives the fastest rollback for all users? || Recreate || Rolling || *Blue-green || A new build :: The old environment still runs, so you only switch the traffic.
A release renamed a column, and the rollback fails. What was missing? || More servers || *A compatible change in two steps || A canary || A smoke test :: Add the new column first and remove the old one in a later release.
#cards
1% of the users first :: Canary
Two complete environments :: Blue-green
In production but not visible yet :: Feature flag
#play Let a canary decide
// Two versions get traffic at the same time. Is the new one worse?
function random(seed) {           // always the same "random" numbers
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const rnd = random(42);
const serve = (errorRate, n) => {
  let errors = 0;
  for (let i = 0; i < n; i++) if (rnd() < errorRate) errors++;
  return errors;
};

function release(name, newErrorRate) {
  console.log('## ' + name);
  for (const percent of [5, 25, 50, 100]) {
    const total = 20000, canary = total * percent / 100;
    const base = serve(0.01, total) / total;          // old version: 1% errors
    const now = serve(newErrorRate, canary) / canary;
    const bad = now > base * 1.5 && now - base > 0.005;
    console.log(`${String(percent).padStart(3)}%  old ${(base * 100).toFixed(2)}%  new ${(now * 100).toFixed(2)}%  ${bad ? 'ROLL BACK' : 'ok'}`);
    if (bad) return console.log(`     about ${Math.round(canary * now)} failed requests instead of ${Math.round(total * now)}\n`);
  }
  console.log('     released\n');
}

release('Version 2 is fine', 0.01);
release('Version 3 has a bug', 0.06);

@@ ci-secure | Securing the pipeline
#why
The pipeline has the keys to everything, so attackers love it. After several attacks on popular GitHub Actions, this topic has reached normal DevOps interviews.
#model
The pipeline is the **caretaker with all the keys**. You don't only lock the front door. You also check who gives the caretaker instructions.
#body
### Four ways in

| Way | Protection |
|---|---|
| A foreign action or package is changed | Fix the exact version |
| Code from a stranger runs with your secrets | Keep pull requests from forks without secrets |
| A stored key is stolen | OIDC with short-lived credentials |
| Someone replaces your image | Sign it and check the signature |

### Fix the version

A tag such as `@v7` can be moved to other code. A commit can't:

```
- uses: some-org/some-action@8f4b7f84864484a7bf31766abe9204da3cbe65b3 # v3.2.0
```

Since October 2026 GitHub also has a **lockfile for actions** (`.github/workflows/actions.lock`). It records the commits, including those of actions that are used by other actions. Dependabot or Renovate keeps it up to date, but somebody should really read these pull requests.

### The dangerous trigger

`pull_request_target` runs with the **secrets of your repository**, even for a pull request from a stranger. If the job then checks out and runs the stranger's code, the secrets are gone. Since version 7, `actions/checkout` refuses this by default. Use `pull_request` for tests.

### Prove where it comes from

- **SBOM**: what's inside?
- **Signature** (cosign): is it ours?
- **Provenance** (SLSA): which workflow built it from which commit?

In the cluster, a policy then allows only signed images.

### Secrets

1. Not in the repository, also not in old commits.
2. Scanned before every push (gitleaks, GitHub push protection).
3. Separate for each environment.
4. If one gets out: **replace it first**, then investigate. Deleting the commit doesn't help.
#pit
`npm install` in CI :: It can choose newer versions. `npm ci` takes exactly the lockfile.
Packages that run scripts during installation :: That's how many attacks work. Turn scripts off where possible, and wait a few days before taking brand-new versions.
One AWS key with admin rights for all pipelines :: One leak opens everything. One role for each repository, with few rights.
"The secret is masked in the log" :: Masking finds only the exact text. In base64 it's readable again.
#iq
How do you secure a CI/CD pipeline? :: Least rights, OIDC instead of keys, fixed versions of actions and packages, no secrets for foreign code, reviews for pipeline changes, and signed results.
Why pin actions to a commit? :: A tag can be moved to changed code later. A commit always means the same content.
What's dangerous about `pull_request_target`? :: It runs in the context of your repository with its secrets. If it executes code from the pull request, a stranger controls it.
A secret was pushed to GitHub. What do you do? :: Replace it immediately, then check the logs for misuse, then clean up, and add a scan so that it doesn't happen again.
SAST, DAST and SCA? :: SAST reads your code, DAST tests the running app from outside, and SCA looks for known holes in your dependencies.
What is a supply chain attack? :: The attacker changes something you use, such as a package, an action or a base image, instead of attacking you directly.
#take
- Commits instead of tags.
- OIDC instead of keys.
- No secrets for foreign code.
- Replace a leaked secret first.
#check
An API key was committed and the commit deleted a minute later. What's right? || Nothing to do || Change the branch name || *Replace the key || Make the repository private :: It may already have been copied.
Which of these can't be changed later? || A tag || A branch || *A full commit hash || A release name :: That's why you pin it.
#cards
Known holes in dependencies :: SCA
List of the contents of a build :: SBOM
Short-lived cloud access for CI :: OIDC

@@ ci-trouble | Pipeline problems: what would you do?
#why
"The pipeline is slow", "it's red only sometimes", "it works on my machine". Everyone knows these problems. Interviewers want to hear a method instead of "I restart it".
#model
A flaky pipeline is a **smoke detector that beeps without a fire**. After two weeks everyone takes out the battery, and that's when it burns.
#body
Think of your first two steps before you open each answer.

**1. The pipeline takes 40 minutes. The team wants 10.**

?> Measure first: which job is on the longest path? Usually it helps, in this order: cache for packages and Docker layers, run jobs in parallel, split the tests over several machines, test only what's affected, and move slow end-to-end tests after the merge. Faster machines come last, but are often cheaper than waiting developers.

**2. A test fails about every tenth time.**

?> Mark it as flaky and move it out of the required path, with an owner and a date. Then search: fixed waiting times, order of the tests, shared data, time zones, random ports. Repeat it 100 times in a loop to reproduce it. An automatic retry hides the problem, so count the retries.

**3. "It works on my machine", but not in CI.**

?> Compare versions (language, packages with `npm ci`), environment variables, operating system (upper and lower case in file names!), time zone, memory, and files that are in `.gitignore`. Run the CI image locally and start the same command.

**4. The deployment was successful, but users still see the old version.**

?> Is the new image really running? Compare the digest. `latest` without a new pull, a cached `index.html` in the CDN, a service worker, or traffic still going to the old environment. Show the commit at `/version`, so you can check it in a second.

**5. Two people merge at the same time, and the older version goes live last.**

?> Only one deployment at a time for each environment: `concurrency` in GitHub, `resource_group` in GitLab, `disableConcurrentBuilds` in Jenkins. And deploy the newest state, not the one that finishes last.

**6. The runner reports "no space left on device".**

?> Old images and volumes fill the disk. Clean up at once with `docker system prune`, then regularly. Better are runners that live for only one job.

**7. A pipeline must not be used because the CI provider is down, and there's a critical bug.**

?> There should be a documented emergency way: the same deploy script, run by two people with temporary rights, and logged. Practice it twice a year. Afterwards, bring Git and production back together.

**8. The security scan blocks an urgent release with a finding in a base image.**

?> Is it reachable and is there a fix? If so, update the base image, which often takes five minutes. If not, a documented exception with an owner and an end date. Never switch the scan off in general.
#pit
Restarting until it's green :: The bug is still there, and now it's hidden.
Optimising without measuring :: Saving two minutes in a job that isn't on the longest path brings nothing.
Skipping tests under pressure :: That's when most mistakes happen. Have a fast, reduced way that's always allowed.
#iq
How do you make a slow pipeline faster? :: Measure the longest path, use caches, run in parallel, split tests, build only what's affected, and move rare checks out of the required path.
How do you deal with flaky tests? :: Isolate them, name an owner, find the reason and fix or delete them. I measure how often it happens, so it doesn't become normal.
Why does something work locally and not in CI? :: Different versions, missing files, environment variables, the operating system or the time zone. A container with the same image removes most differences.
How do you prevent two deployments at the same time? :: With a lock for each environment, and by skipping older versions.
How do you know which version is running? :: The image is named after the commit, and the app shows it at an address, in logs and in metrics.
#take
- Measure before you speed up.
- Flaky tests get an owner and a date.
- One deployment at a time.
- Show the commit in the app.
#check
File imports work on a Mac but fail in Linux CI. What's a typical reason? || Less memory || *Upper and lower case in file names || A wrong time zone || Missing sudo :: macOS usually ignores the difference, Linux doesn't.
#cards
Only one deployment at a time in GitHub Actions :: `concurrency`
Where to look first in a slow pipeline :: The longest path
Test that fails only sometimes :: Flaky test
