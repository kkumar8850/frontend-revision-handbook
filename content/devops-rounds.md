@@ dv-cases | Production scenarios
#why
Senior interviews are mostly stories: "it's Friday evening, and…" There's no single right answer. They listen for order, for questions and for what you protect first.
#model
Think **aloud in four steps**: limit the damage, find facts, repair, prevent. If you get stuck, say which step you're in.
#body
Answer each case aloud in two minutes, and only then open it.

**1. After a deployment at 18:00, 5% of the requests fail. The team wants to look for the bug.**

?> Roll back first, if the database allows it, and then search calmly with the saved logs. Check whether the error rate really falls after the rollback. If not, the deployment wasn't the cause. Afterwards: why did no canary or alarm stop it?

**2. A certificate expired, and the website shows a warning.**

?> Issue a new one at once and load it. Check all places: CDN, load balancer, internal services. After that: automatic renewal, plus an alarm 14 days before the end that's **independent** of the renewal.

**3. The database disk is 95% full and growing by 1% every ten minutes.**

?> You have about 50 minutes. Enlarge the disk first, because that's usually possible while running. In parallel, find out what's growing: transaction logs because a replica hangs, a runaway query with temporary files, or a log table. Don't delete transaction logs by hand. Afterwards: an alarm on the **forecast** and not only on 90%.

**4. One customer sends 50 times more requests than normal, and everyone is slow.**

?> Limit this customer with a rate limit at the gateway, and tell them. Is it an attack, a bug in their client with retries, or success? Afterwards: limits for each customer as a standard, and separate queues or resources for large ones.

**5. The cloud region has an outage.**

?> Confirm it on the provider's status page and with your own data. Decide with the plan you have: wait, or switch to the second region? A switch that was never practiced is often worse than waiting. Inform customers early. Afterwards: compare the cost of a second region with the cost of the outage.

**6. All pods restart every few minutes since this morning, but nobody deployed.**

?> "Nobody deployed" means only: nobody deployed **the app**. What else changed? Node upgrade, a config or secret, a certificate, traffic, a dependency, a feature flag. Exit code and events tell whether it's memory, the probe or a crash.

**7. A colleague ran `DELETE` without `WHERE` on production.**

?> Stop writing to this table, so nothing else is lost. Restore to a point in time just before it, in a **second** database, and copy the missing rows back. Don't blame anyone. Afterwards: no direct write access, changes through reviewed scripts, and a tested restore.

**8. Costs doubled in one month.**

?> Break them down by service, then by tag and day. When did the curve bend, and what changed on that day? Typical: logs at debug level, a NAT gateway, forgotten test clusters, an endless loop of functions. Stop it, then set budgets with alarms.
#pit
Naming the cause in the first sentence :: You can't know it yet. Say which facts you'd collect.
Forgetting the users :: Say early how you limit the damage and who you inform.
Only technical answers :: "I'd call the database team and name one person to lead" is a good answer.
Ending with the repair :: Always add how you prevent it next time.
#iq
A release caused errors. Roll back or fix forward? :: Roll back, if it's possible and quick. I fix forward only when the rollback is riskier, for example because data has already changed.
How do you start with an unknown problem? :: Who is affected, since when, what changed, and is it getting worse? Then I go through the system in halves until I find the broken part.
What do you do if you can't find the cause? :: Say so, get help early, keep the damage small, and write down what's already been ruled out.
How do you decide between two risky options? :: I compare what can go wrong, whether it can be undone, and how long it takes. If possible I choose the one that can be undone.
When do you wake other people up? :: When users are affected and I'm not making progress within about 15 minutes, or when somebody else has the needed knowledge or rights.
#take
- Damage, facts, repair, prevention.
- "What changed?" includes more than code.
- Prefer steps you can undo.
- Ask for help early.
#check
The disk of the database will be full in 50 minutes. What comes first? || Find the cause || *Enlarge the disk || Delete the transaction logs || Restart the database :: It gives you time, and deleting logs by hand can destroy the database.
#cards
First question in every incident :: What changed?
Data deleted by mistake: where to restore? :: Into a second database, then copy the rows back
Four steps of a good answer :: Limit the damage, find facts, repair, prevent

@@ dv-design | Designing a platform
#why
"Design the CI/CD and infrastructure for a startup with 30 developers" is the DevOps version of system design. You have 45 minutes, and the structure counts more than the tools.
#model
You're an **architect meeting a family**. First ask how they live, then draw. Nobody needs a castle for three people.
#body
### A plan for 45 minutes

| Minutes | Step |
|---|---|
| 0–8 | Questions: team, users, load, budget, rules, what exists already |
| 8–12 | Goals with numbers: availability, release frequency, recovery time |
| 12–30 | Draw the way from commit to user |
| 30–40 | Failures, security, costs |
| 40–45 | What you left out, and what comes next |

### Example: 30 developers, 10 services, one region

1. **Code**: one Git provider, short branches, required reviews.
2. **CI**: reusable pipeline templates. A new service has its pipeline in five minutes.
3. **Runtime**: a managed container platform. Kubernetes only if somebody can look after it.
4. **Environments**: staging and production in separate accounts, previews for pull requests.
5. **Infrastructure**: Terraform modules, with plans in pull requests.
6. **Delivery**: GitOps or a simple deployment job, with a canary for the two most important services.
7. **Data**: managed database with Multi-AZ and a tested restore.
8. **Observability**: one tool for metrics, logs and traces, and an SLO for each important service.
9. **Security**: single sign-on, OIDC, a secret store, scans in the template.
10. **On-call**: runbooks, and a fair plan for nights.

### Justify every choice

"Managed PostgreSQL instead of our own, because nobody here is a database administrator. It costs about twice as much per server and saves us the night shifts."

This form always works: **choice, reason, price**.

### Scaling up

| At | Add |
|---|---|
| 100 developers | A platform team, an internal portal, golden paths |
| Several countries | Data location, a CDN, perhaps a second region |
| Strict rules | Policy as code, audit logs, separated duties |

**Platform engineering** means: an internal product makes the right way the easiest one. The measure of success is that teams **choose** it, not that they must.

### Questions at the end

"What if a zone fails?" "How do you move from the old system?" "What would you leave out with half the budget?" Prepare an answer to each.
#pit
Starting with Kubernetes, Istio and Kafka :: For ten services it's often too much. Begin simple and say at which point you'd change.
No numbers :: "Highly available" means nothing. "99.9%, so 43 minutes a month" does.
Forgetting the move :: Most companies already have something. Show how old and new run side by side.
Forgetting the people :: Who runs it at night? Who learns the tool?
#iq
How do you choose between Kubernetes and something simpler? :: By the number of services, the team's knowledge and special needs. With few services and no platform team, I take a managed container service.
What is a golden path? :: A prepared, supported way for common tasks, such as a template for a new service with pipeline, monitoring and security. Teams may leave it, but then take care of it themselves.
What is platform engineering? :: A team builds an internal platform as a product, so that developers can create and run services themselves without knowing every detail.
How do you move a monolith to a new platform? :: Put it into a container as it is, build the new way next to it, move one part at a time with traffic in small steps, and keep the way back open.
How do you plan capacity? :: Measure today's load and growth, add reserve for a failed zone and peaks, test it with a load test, and let autoscaling do the rest.
Build or buy? :: Buy what isn't our business, as long as the price and the lock-in are acceptable. Build only what makes us different.
#take
- Ask first, with numbers.
- Choice, reason, price.
- The simplest thing that meets the goals.
- Say what you leave out.
#check
A startup with 4 services and no operations team asks for a platform. What do you suggest first? || Kubernetes with a service mesh || *A managed container service || Servers in an office || Three clouds :: You can still change later.
#cards
Three parts of a good reason :: Choice, reason, price
Prepared way for a common task :: Golden path
First eight minutes of a design round :: Questions

@@ dv-code | The scripting round
#why
Many DevOps interviews have 30 to 45 minutes of coding, usually in Python or Bash. It's rarely about algorithms. It's about files, logs, APIs and errors.
#model
Write it like a tool for a **tired colleague at night**: clear messages, no surprises, and it can be run twice.
#body
### What they look at

- Does it handle empty files, missing fields and broken lines?
- Does it read a large file **line by line**?
- Are there timeouts and retries for network calls?
- Does it end with the right exit code?

### Task 1: slow and failing endpoints

"Read an access log and print the error rate and p95 for each path." Try it below in the editor.

### Task 2: call an API safely

```
import json
import random
import time
import urllib.error
import urllib.request

def get_json(url, tries=4, timeout=5):
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=timeout) as res:
                return json.load(res)
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429:
                raise                       # our mistake, a retry won't help
        except (urllib.error.URLError, TimeoutError):
            pass
        if attempt < tries - 1:
            time.sleep(min(30, 2 ** attempt) * random.random())
    raise RuntimeError(f"{url} failed {tries} times")
```

Waiting longer each time with a **random** part keeps a thousand clients from coming back in the same second.

### Task 3: which disks are nearly full?

```
#!/usr/bin/env bash
set -euo pipefail
limit=${1:-80}
status=0

while read -r use mount; do
  if (( ${use%\%} >= limit )); then
    echo "WARNING: $mount is $use full"
    status=1
  fi
done < <(df --output=pcent,target -x tmpfs | tail -n +2)

exit "$status"
```

The exit code 1 lets cron, CI or a monitoring tool notice it.

### Task 4: old images

"Delete all images older than 30 days, but keep the newest five and everything that's running." Say the dangers first: what if the list of running images is empty because the API failed? Then delete **nothing**. Offer `--dry-run` as the default.

### While you write

1. Repeat the task with an example.
2. Say your plan in three sentences.
3. Write the simple version first.
4. Test with an empty input and a broken line.
5. Say what you'd add with more time: tests, logging, options.
#pit
`read()` for a 20 GB file :: The memory fills up. Loop over the lines.
A bare `except: pass` :: Errors disappear. Catch what you expect, and report the rest.
No timeout :: The script hangs forever, and so does the pipeline.
`os.system("rm " + name)` :: A strange file name becomes a command. Use `subprocess.run([...])` with a list.
#iq
Bash or Python? :: Bash for short chains of commands. Python as soon as there's data, errors, an API or tests.
How do you process a file larger than memory? :: Line by line, and keep only counts. For percentiles of huge data I use buckets or samples.
How do you make a script safe to run twice? :: Check the state before each change, write to a temporary file and rename it, and use a lock against parallel runs.
Which errors do you retry? :: Timeouts, connection errors, 429 and 5xx, with growing pauses. Not 400, 401 or 404. And a POST only if it's safe to repeat.
What does a good command-line tool do? :: It has `--help`, clear messages, `--dry-run` for dangerous things, and returns 0 only after success.
#take
- Line by line.
- Timeout, retry with pauses, then give up.
- Exit codes matter.
- Dangerous things need a dry run.
#check
A request returns 404. Should the script try again? || Yes, four times || *No || Yes, forever || Only at night :: The answer won't change. Retry timeouts, 429 and 5xx.
A cleanup script gets an empty list of running images. What should it do? || Delete all old ones || *Stop and report an error || Delete half || Ignore it :: The empty list is probably an error.
#cards
Growing pauses with a random part :: Exponential backoff with jitter
Run commands safely in Python :: `subprocess.run([...], check=True)`
Show what would happen :: `--dry-run`
#py Analyse an access log
from collections import defaultdict

LOG = """\
10.0.0.1 GET /api/orders 200 120
10.0.0.2 GET /api/orders 200 95
10.0.0.3 POST /api/pay 502 3000
10.0.0.1 GET /api/orders 500 310
broken line
10.0.0.4 POST /api/pay 200 640
10.0.0.5 GET /health 200 2
10.0.0.5 GET /api/orders 200 1800
10.0.0.6 POST /api/pay 200 700
"""

def parse(lines):
    """Yield (path, status, ms) and skip lines that don't fit."""
    for number, line in enumerate(lines, 1):
        try:
            _ip, _method, path, status, ms = line.split()
            yield path, int(status), int(ms)
        except ValueError:
            print(f"skipped line {number}: {line!r}")

def percentile(values, p):
    values = sorted(values)
    index = max(0, -(-len(values) * p // 100) - 1)   # round up
    return values[index]

stats = defaultdict(lambda: {"ms": [], "errors": 0})
for path, status, ms in parse(LOG.splitlines()):
    if path == "/health":
        continue
    stats[path]["ms"].append(ms)
    stats[path]["errors"] += status >= 500

print(f"{'path':<14}{'count':>6}{'errors':>8}{'p95 ms':>8}")
worst_first = sorted(stats.items(), key=lambda kv: -kv[1]["errors"] / len(kv[1]["ms"]))
for path, s in worst_first:
    n = len(s["ms"])
    print(f"{path:<14}{n:>6}{s['errors'] / n:>8.0%}{percentile(s['ms'], 95):>8}")

# Your turn: print the three IP addresses with the most requests.

@@ dv-talk | Your experience: culture and behaviour
#why
DevOps is work between teams. That's why almost every company asks about conflicts, mistakes and priorities, and often this round decides.
#model
Tell it like a **short film**: where are we, what's the problem, what do **you** do, how does it end? Two minutes, with one number at the end.
#body
### STAR

| Part | Share | Content |
|---|---|---|
| **Situation** | 15% | Company, system, problem |
| **Task** | 10% | Your responsibility |
| **Action** | 55% | What **you** did and why |
| **Result** | 20% | A number, and what you learned |

### Prepare six stories

1. An outage that you helped to solve
2. Something you automated, with the time it saved
3. A disagreement with a developer or manager
4. A mistake of your own
5. A migration or a large change
6. Something you learned quickly

With six stories you can answer almost every question. Write down only key words, so it doesn't sound learned by heart.

### An example

> "Our deployments took four hours and happened only on Thursdays *(situation)*. I was asked to make them safer *(task)*. I wrote down every step for two weeks and saw that 80% of the time was waiting for manual tests. I automated the ten most important tests, built the image only once, and first moved one small service to the new pipeline. Two colleagues were sceptical, so I let them do the first releases with me *(action)*. After three months we released daily, in 15 minutes, and the share of failed releases fell from 20 to 6% *(result)*."

### Questions about culture

**"Developers want to release fast, and operations want it stable. What do you do?"**

?> Both want satisfied users. I'd suggest an SLO with an error budget: while there's budget left, we release quickly, and when it's used up, we work on stability. Then numbers decide and not the louder voice.

**"The team doesn't want your new tool."**

?> First understand why. Perhaps they're right. Then a small trial with people who are interested, and measure the result. I force a tool on nobody who has to work with it at night.

**"How do you decide what to automate?"**

?> How often does it happen, how long does it take, and how dangerous is a mistake? Something risky that happens monthly can be more important than something harmless that happens daily. I write it down first, then write a script, and then a service.

**"How do you handle on-call?"**

?> Fair shifts, only alarms that need action, runbooks, time off after bad nights, and after each shift we remove the most annoying alarm. If someone is woken every night, that's a bug in the system.

### Questions you ask

- How does a change get to production here, and how long does it take?
- What happened after your last big outage?
- How often was the person on call woken last month?
- Who decides about tools?

The answers tell you a lot about the job.
#pit
"We did…" in every sentence :: They're hiring you. Say what your part was.
A mistake that's really a strength :: "I work too much" convinces nobody. Choose a real one, and say what you changed afterwards.
Speaking badly about former colleagues :: It falls back on you.
Invented numbers :: They'll ask. An honest estimate is fine: "about 30%, I didn't measure it exactly".
#iq
Tell me about a mistake you made. :: A real one with consequences, how I reported it immediately, how we solved it, and which safeguard exists since then.
What does DevOps mean to you? :: The team that builds something also looks after it. Short feedback loops, automation, measuring and learning without blame. It isn't a tool and not only a job title.
How do you convince others of a change? :: With a problem they have themselves, a small trial, numbers, and by letting them take part.
How do you set priorities when everything is urgent? :: First what hurts users or data, then what blocks many people, then the rest. I say openly what has to wait.
How do you keep up to date? :: One or two good sources, trying things in a small project, and postmortems of other companies. I don't have to know every tool, but I have to know which problem it solves.
Why do you want to leave your job? :: Forward-looking: what I want to learn or be responsible for, and how it fits this position.
#take
- Six stories, two minutes each.
- "I" for your own part.
- One number at the end.
- Ask about on-call and outages.
#check
Which part of a STAR answer should be the longest? || Situation || Task || *Action || Result :: They want to know what you did and why.
#cards
STAR :: Situation, task, action, result
Settles the argument between speed and stability :: An error budget
Three criteria for automation :: How often, how long, how dangerous
