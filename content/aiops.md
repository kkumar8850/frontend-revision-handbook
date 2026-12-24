@@ ao-basics | What AIOps is and the problem it solves
#why
AIOps questions start with "what is it, really?". Many people answer with buzzwords. A good answer names the problem, too many alerts and too much data for people to read, and the loop that fixes it.
#model
An on-call engineer at 3 a.m. gets **500 alerts** for one broken database. AIOps is the **experienced colleague** who looks at the wall of alarms and says: "These are all one problem, it started with the deploy at 2:52, and last time we fixed it by rolling back."
#body
### The problem

Modern systems produce huge amounts of metrics, logs, traces and events across hundreds of services. One failure causes alerts everywhere downstream. People can't read it all, so they miss the real signal or burn out from noise.

**AIOps** (AI for IT operations, a term from Gartner) uses statistics, machine learning and now LLMs on operations data to find problems sooner, group the noise, point to a cause and automate the fix.

### The AIOps loop

| Step | Question | Lesson |
|---|---|---|
| **Collect** | Metrics, logs, traces, events, changes, topology in one place | This one |
| **Detect** | Is something unusual happening? | Anomaly detection |
| **Correlate** | Which alerts belong to the same problem? | Alert correlation |
| **Diagnose** | What caused it? | Root cause analysis |
| **Act** | Fix it or help a person fix it, then learn | Incident automation |

### Data it needs

- **Metrics**: latency, errors, saturation.
- **Logs**: what happened, in text.
- **Traces**: how a request moved through services.
- **Events and alerts** from monitoring tools.
- **Changes**: deployments, config changes, feature flags. Most incidents follow a change.
- **Topology**: which service calls which, and what runs where. It's what makes correlation and root cause possible.

Without clean, connected data, AIOps gives confident nonsense. Common labels (service name, environment, version) on every signal matter more than the algorithm.

### Domain-agnostic and domain-centric

Some tools take data from any source and correlate it (event management platforms such as BigPanda or Moogsoft). Others are built into an observability platform and use its own data (Dynatrace, Datadog, New Relic, Splunk ITSI, Elastic). PagerDuty and ServiceNow add AIOps to incident and ticket handling.

### How to measure success

| Metric | Meaning |
|---|---|
| **Noise reduction** | Alerts in, incidents out. 1,000 alerts to 30 incidents is 97% reduction |
| **MTTD** | Mean time to detect |
| **MTTA** | Mean time to acknowledge |
| **MTTR** | Mean time to resolve (or restore) |
| **Precision of alerts** | Share of alerts that needed action |
| **Toil** | Hours of manual, repetitive work saved |

### Where LLMs fit

LLMs summarise incidents, explain log errors in plain words, search past incidents and runbooks, draft status updates and postmortems, and answer questions over telemetry in natural language. They don't replace detection and correlation. They sit on top and need the same clean data.
#pit
Buying a tool before fixing the data :: Without consistent labels, topology and change events, correlation can't work.
Promising "self-healing" on day one :: Start with noise reduction and context, then automate small, safe fixes.
Measuring the number of alerts handled :: Measure noise reduction, MTTR and alert precision instead.
Treating AIOps as only machine learning :: Simple rules, deduplication and topology do much of the work.
#iq
What is AIOps? :: The use of statistics, machine learning and LLMs on operations data such as metrics, logs, traces and events to detect issues, reduce alert noise, find root causes and automate responses.
What problem does AIOps solve? :: Systems produce more alerts and data than people can handle. One failure triggers many alerts, so teams miss the cause, take longer to fix it and burn out from noise.
What data does an AIOps platform need? :: Metrics, logs, traces, alerts and events, change and deployment records, and topology showing how services depend on each other, all with consistent labels.
How do you measure whether AIOps is working? :: Noise reduction from alerts to incidents, lower mean time to detect and resolve, higher alert precision and less manual toil.
What is MTTR? :: Mean time to resolve or restore: the average time from the start of an incident until service is back to normal.
How can LLMs help IT operations? :: They summarise incidents, explain errors, search past incidents and runbooks, draft updates and postmortems, and let engineers query telemetry in plain language.
#take
- Too many signals for people: detect, correlate, diagnose, act.
- Clean, connected data before algorithms.
- Changes and topology are the key context.
- Measure noise reduction and MTTR.
#check
What usually matters most for good alert correlation? || The newest ML algorithm || *Consistent labels, topology and change data || More dashboards || A bigger on-call team :: The algorithm can only connect what the data connects.
1,000 alerts become 50 incidents. What's the noise reduction? || 50% || 5% || *95% || 20% :: 950 of the 1,000 alerts were grouped away.
#cards
Mean time to detect :: MTTD
The map of which service depends on which :: Topology
Alerts in compared with incidents out :: Noise reduction

@@ ao-anomaly | Anomaly detection on metrics and logs
#why
Static thresholds are where most alerting starts and where most noise comes from. Expect questions on baselines, seasonality, which algorithm you'd use and how to stop false alarms.
#model
A static threshold is a **smoke alarm set to one temperature**: it rings every time you cook. A dynamic baseline learns that the kitchen is hot at 7 p.m. and only rings when it's hotter than usual **for that time**.
#body
### Static thresholds and their limits

"Alert if CPU above 80%" is easy to understand, but traffic changes by hour, weekday and season. A value that's normal on Monday morning is alarming on Sunday night. Fixed thresholds either fire too often or miss real problems.

### Dynamic baselines

Learn what's normal from history and alert when the value leaves the expected band.

| Method | Idea | Good for |
|---|---|---|
| **Moving average and standard deviation** | Alert when the value is more than k deviations from recent average | Simple, stable metrics |
| **z-score** | (value − mean) ÷ standard deviation | Normal-looking data |
| **Median and MAD** | Like z-score, robust to outliers | Spiky data |
| **Seasonal decomposition** (STL) | Split into trend, season and remainder, check the remainder | Daily and weekly patterns |
| **Forecasting** (Holt-Winters, Prophet, ARIMA) | Predict the next value and a range | Capacity and traffic |
| **Isolation forest** | Points that are easy to isolate are unusual | Many metrics together |
| **Autoencoders** | Points the model can't rebuild well are unusual | Complex, many-dimensional data |

Start simple. Seasonal baselines solve most metric noise. Complex models are harder to explain to an engineer at 3 a.m.

### Kinds of anomalies

- **Point**: a single spike.
- **Contextual**: normal in general, unusual now (high traffic at 4 a.m.).
- **Collective**: each point normal, the pattern odd (a flat line where there's usually movement, which often means data stopped arriving).

### Anomalies in logs

Logs are text, so first turn them into **templates**: "User 123 failed login from 10.0.0.1" and "User 456 failed login from 10.0.0.9" are the same template with different values. Algorithms such as **Drain** do this. Then watch:

- A **new template** appearing, often a new error after a deploy.
- A template's **rate** jumping.
- A rare template showing up during an incident.

### Reducing false alarms

- Require the anomaly to last, for example 5 of the last 10 minutes.
- Alert on user-facing signals (errors, latency) and use resource anomalies for diagnosis.
- Combine with **SLO burn rate**: an anomaly that doesn't touch the error budget may not need to wake anyone.
- Let engineers mark alerts as useful or noise and tune from that feedback.
- Account for known events: deploys, sales, maintenance windows, holidays.

### Not every anomaly is a problem

A sale doubles traffic: unusual and good. The goal isn't to find everything unusual, but what needs a person.
#py Spot a spike with z-scores and MAD
import statistics as st

latency = [120, 118, 125, 122, 119, 121, 124, 117, 900, 123, 120, 122]  # ms per minute

mean, sd = st.mean(latency), st.pstdev(latency)
med = st.median(latency)
mad = st.median([abs(x - med) for x in latency])

for minute, v in enumerate(latency):
    z = (v - mean) / sd
    robust = 0.6745 * (v - med) / mad      # robust z-score using the median
    flag = "ANOMALY" if abs(robust) > 3.5 else ""
    print(f"min {minute:2}: {v:4} ms  z={z:5.2f}  robust={robust:7.2f}  {flag}")

print("\nThe spike pulls the mean and sd up, so its plain z-score looks smaller.")
print("The median and MAD ignore it, so the robust score stands out clearly.")
#pit
One threshold for all hours :: It fires at quiet times or misses peaks. Use seasonal baselines.
Alerting on every anomaly :: Most aren't problems. Alert on user impact and use anomalies as context.
Starting with deep learning :: Hard to explain and tune. Seasonal baselines and robust statistics handle most cases.
Ignoring a flat line :: Missing data looks calm. Alert when a metric stops reporting.
#iq
Why do static alert thresholds cause problems? :: Normal values change with time of day, weekday and season, so a fixed limit either fires during normal peaks or misses problems during quiet times.
What is a dynamic baseline in monitoring? :: An expected range for a metric learned from its history, often per hour and weekday, so alerts fire only when the value is unusual for that moment.
Which methods can detect anomalies in time series metrics? :: Moving averages with standard deviations, z-scores, median and MAD, seasonal decomposition, forecasting models such as Holt-Winters, and isolation forests for many metrics together.
Why use median and MAD instead of mean and standard deviation? :: Outliers pull the mean and standard deviation, which hides the very spike you want to find. The median and MAD are robust to them.
How do you detect anomalies in logs? :: Group log lines into templates with an algorithm such as Drain, then alert on new templates, sudden rate changes and rare templates, especially after a deployment.
How do you reduce false positives in anomaly detection? :: Require anomalies to persist, focus on user-facing signals, tie alerts to SLO burn rate, account for deploys and known events, and tune from engineers' feedback.
#take
- Thresholds break on daily and weekly patterns.
- Seasonal baselines and robust statistics first.
- Logs become templates, then rates.
- Unusual isn't always a problem.
#check
Traffic is normally high at 9 a.m. and low at 3 a.m. Which approach fits? || One fixed threshold || *A seasonal baseline per hour of day || No alerts at night || Alert on every change :: Normal depends on the time.
A metric suddenly shows a perfectly flat line. What may it mean? || All is well || *Data has stopped arriving || The system is faster || Nothing, ignore it :: A collective anomaly: missing data looks calm.
#cards
Robust alternative to the standard deviation :: MAD (median absolute deviation)
Algorithm that groups log lines into templates :: Drain
Normal in general but unusual at this time :: A contextual anomaly

@@ ao-correlate | Alert correlation and noise reduction
#why
"We get thousands of alerts a day, what do you do?" is the most common AIOps scenario. Interviewers want a layered answer: fix the alerts, then deduplicate, then correlate by time, topology and text.
#model
Correlation is **sorting the post**. Fifty letters from the same sender about the same thing go into one envelope, and the envelope is labelled with what actually happened: "Database in Mumbai is down".
#body
### Fix the source first

The cheapest noise reduction is better alerts:

- Delete alerts nobody acts on. Each alert needs an owner and a runbook.
- Alert on **symptoms** users feel, not on every cause.
- Use SLO burn-rate alerts instead of many threshold alerts.
- Send low-urgency alerts to a ticket queue, not a pager.

### Layers of noise reduction

| Layer | What it does | Example |
|---|---|---|
| **Deduplication** | The same alert repeating becomes one, with a counter | "Disk full on db-3" 200 times becomes 1 |
| **Suppression** | Hide alerts during maintenance or when a parent is down | No "service down" alerts while its host is rebooting |
| **Time-based grouping** | Alerts in the same short window | 40 alerts within 2 minutes |
| **Topology-based grouping** | Alerts on services that depend on each other | API, checkout and cart errors all depend on one database |
| **Text similarity** | Alerts with similar messages | Clustering by words or embeddings |
| **Learned patterns** | Groups that happened together before | Same set of alerts in past incidents |

The result is an **incident**: one item with all related alerts, a likely cause and a timeline.

### Topology is the strongest signal

Time alone groups unrelated problems that happen at the same moment. Topology tells you that alerts on the checkout service and the payment database are related because checkout calls that database. Sources: service maps from traces, the CMDB, Kubernetes labels, cloud resource tags.

### Enrichment

Add context to every incident so the engineer doesn't search for it:

- Owner team and on-call person.
- Recent **changes**: deploys, config, flags in the last hour.
- Runbook link and similar past incidents.
- Affected customers or regions.

### Risks

- **Over-grouping**: two separate problems merged, so one gets ignored.
- **Under-grouping**: noise stays.
- A wrong topology map leads to confident wrong groups.

Measure both, and let responders split and merge incidents. Their corrections are training data.

### Alertmanager example

Even without an AIOps product you can do the basics. Prometheus Alertmanager groups by labels, waits briefly to collect related alerts, and inhibits child alerts:

```yaml
route:
  group_by: [cluster, service]
  group_wait: 30s
  group_interval: 5m
inhibit_rules:
  - source_matchers: [alertname="NodeDown"]
    target_matchers: [severity="warning"]
    equal: [node]
```
#pit
Correlating before cleaning up alerts :: You group noise into bigger noise. Delete and fix bad alerts first.
Grouping only by time :: Unrelated problems get merged. Use topology.
No change data in incidents :: Engineers spend the first 20 minutes asking "what changed?".
No way for responders to split groups :: Wrong groups stay wrong, and trust in the tool drops.
#iq
How would you reduce alert fatigue for an on-call team? :: Remove alerts nobody acts on, alert on user-facing symptoms and SLO burn rate, route low urgency to tickets, then deduplicate, suppress and correlate the rest into incidents with context.
What is alert correlation? :: Grouping alerts that come from the same underlying problem into one incident, using time, topology, text similarity and past patterns.
What is the difference between deduplication and correlation of alerts? :: Deduplication merges repeats of the same alert. Correlation groups different alerts that share a cause, such as errors in several services that depend on one database.
Why is topology important for alert correlation? :: It shows which services depend on each other, so alerts can be grouped by real cause instead of by coincidence in time.
What is alert enrichment? :: Adding context to an alert or incident, such as owner, recent changes, runbook links, similar past incidents and affected customers.
How does Prometheus Alertmanager reduce noise? :: It groups alerts by labels, waits to collect related alerts before sending, repeats at intervals instead of constantly, and uses inhibition and silences to hide child alerts and maintenance.
#take
- Fix bad alerts before correlating.
- Dedupe, suppress, then group by time and topology.
- Enrich with owner, changes and runbooks.
- Let responders correct the groups.
#check
The database fails and you get alerts from the API, cart, checkout and database. What groups them best? || Alert name || *Topology: they all depend on that database || Alphabetical order || The colour of the dashboard :: Dependencies show the shared cause.
What's the first step before buying an alert correlation tool? || Add more alerts || *Remove and fix alerts that nobody acts on || Page everyone for every alert || Turn off monitoring :: Correlating noise only makes bigger noise.
#cards
Merging repeats of the same alert :: Deduplication
Hiding child alerts when a parent alert fires :: Inhibition or suppression
Adding owner, changes and runbook to an incident :: Enrichment

@@ ao-rca | Root cause analysis and change correlation
#why
Finding the cause fast is what shortens incidents. Interviewers test whether you can reason from symptoms to cause, why "what changed?" is the first question, and where machine learning or LLMs genuinely help.
#model
Root cause analysis is **following water upstream**. Every downstream service is wet, but the leak is where the water starts. You follow the dependency graph up from the symptoms until you find the first thing that broke, and you check whether someone opened a tap just before.
#body
### Start with changes

Most incidents follow a change: a deploy, a config edit, a feature flag, a certificate expiry, an infrastructure change. So the first automated step is **change correlation**: list every change to the affected services and their dependencies just before the problem started, ranked by how close in time and topology it is.

That's why change events must be sent to the same place as alerts, with service names and timestamps.

### Topology-based RCA

1. Take the services with anomalies.
2. Walk the dependency graph upstream.
3. The likely root is the anomalous service whose own dependencies are healthy.
4. Rank candidates by how early their anomaly started and how many symptoms they explain.

Traces make this precise: they show which span in a request got slow or failed.

### Statistical help

| Technique | Use |
|---|---|
| **Earliest anomaly** | The first metric to go wrong is often near the cause |
| **Correlation of metrics** | Which metrics moved together with the symptom |
| **Dimension drill-down** | Errors only on version 2.3, or only in one region, or one customer |
| **Log diff** | Templates that appear after the problem started but not before |
| **Causal inference** | Tries to separate cause from coincidence, harder in practice |

**Dimension drill-down** is often the fastest win: break the error rate down by version, region, host, endpoint and customer. "Only pods on the new version fail" points straight at the deploy.

### Correlation isn't causation

CPU goes up when traffic goes up, and errors go up when the database is slow. Two metrics moving together doesn't say which caused which, or whether both follow a third. Present results as **ranked hypotheses with evidence**, not as a single answer.

### Where LLMs help

- Read the timeline, alerts, changes and logs, and write a short summary of what's happening.
- Explain an error message or stack trace.
- Find similar past incidents and their fixes.
- As an agent: run read-only queries (metrics, logs, recent deploys) and propose next steps.

Keep them honest: give them real data through tools, show the evidence for each claim, and let people decide. A fluent wrong cause wastes more time than none.

### The human method still matters

1. What do users see, and since when?
2. What changed?
3. Where does the problem start in the dependency chain?
4. Is it everywhere or one slice (region, version, customer)?
5. Restore service first, for example roll back, then find the full cause.

### After the incident

Root cause is often several causes. A **blameless postmortem** records the timeline, what helped, what didn't, and actions. Feed it back: new alerts, better runbooks, labelled data for the correlation and RCA models.
#pit
Investigating before restoring :: Users suffer while you dig. Roll back or fail over first, then investigate.
Ignoring recent changes :: They're the most common cause. Check them first.
Taking a correlated metric as the cause :: It may be a symptom. Follow the dependencies and look for evidence.
Trusting an AI summary without evidence :: Demand the data behind each claim before acting on it.
#iq
What is root cause analysis in operations? :: Working out the underlying reason for an incident, as opposed to its symptoms, using timelines, dependencies, changes, metrics, logs and traces.
Why is change correlation the first step in many investigations? :: Most incidents follow a deploy, configuration change or feature flag, so listing recent changes to the affected services and their dependencies often finds the cause fastest.
How can topology help find the root cause? :: By walking the dependency graph upstream from the failing services to the first unhealthy service whose own dependencies are healthy.
What is dimension drill-down in incident analysis? :: Splitting a failing metric by attributes such as version, region, host, endpoint or customer to find the slice where the problem is concentrated.
Why must you be careful with correlation in root cause analysis? :: Metrics that move together may both be symptoms of a third cause, or the direction may be reversed, so results should be treated as hypotheses with evidence.
How can LLMs help during an incident? :: By summarising the timeline, explaining errors, finding similar past incidents and running read-only queries through tools, while showing evidence and leaving decisions to people.
#take
- What changed? comes first.
- Follow the dependency graph upstream.
- Drill down by version, region and customer.
- Hypotheses with evidence, restore before investigating.
#check
Errors started at 14:05. A deploy to the payment service happened at 14:03. What's the first step? || Rewrite the service || *Check the deploy, and roll back if it matches || Add more alerts || Wait for the postmortem :: A change just before the problem is the strongest lead.
Errors appear only on pods running version 2.3. Which technique found this? || Deduplication || *Dimension drill-down || Load testing || Scaling :: Splitting by version shows where the problem is.
#cards
Listing changes just before an incident :: Change correlation
Splitting a metric by version, region or customer :: Dimension drill-down
Postmortem focused on systems, not people :: Blameless postmortem

@@ ao-auto | Incident automation and self-healing systems
#why
"Would you let a system fix itself?" is a judgement question. Strong answers show where automation is safe, how to add guardrails and how to grow trust step by step, with LLM agents included.
#model
Automation is like teaching a new team member to handle incidents: first they **watch** and take notes, then they **suggest**, then they handle **simple, safe tasks alone**, and only much later bigger ones, always with a way to stop them.
#body
### Levels of automation

| Level | What happens | Example |
|---|---|---|
| **Inform** | Collect context automatically | Attach graphs, logs and recent deploys to the incident |
| **Suggest** | Propose a runbook or action | "Last 3 times this was fixed by restarting the worker" |
| **Act with approval** | Runs after a person says yes | One-click rollback in Slack |
| **Act alone** | Fixes without asking, tells people after | Restart a crashed pod, add disk space, scale out |

Move an action up a level only after it has worked reliably at the level below.

### Good first candidates

Safe, reversible, frequent and well understood:

- Restarting a stuck process (Kubernetes already does this with liveness probes).
- Scaling out when load grows.
- Clearing a full cache or temporary disk.
- Rolling back a deploy when error rates jump after it (canary analysis does this).
- Rotating a certificate before it expires.
- Opening a ticket with all context for a person.

### Guardrails

- **Blast radius**: act on one host or a small share first.
- **Rate limits**: at most N automatic restarts per hour. Repeating fixes hide real problems.
- **Pre-checks and post-checks**: only act if conditions match, then verify it helped.
- **Kill switch**: one place to turn automation off.
- **Audit log**: every action, why and who approved it.
- **Escalate** to a person when the fix doesn't work.

### Runbooks as code

Write runbooks as scripts or workflows (Rundeck, Ansible, StackStorm, cloud automation, Kubernetes operators) instead of wiki pages. They can be tested, reviewed and run the same way every time. **ChatOps** lets people run them from Slack or Teams, which keeps a record in the channel.

### Event-driven automation

An alert or event triggers a workflow: detect, check conditions, act, verify, notify. Examples: Ansible Event-Driven Automation, StackStorm, PagerDuty automation actions, cloud event rules with serverless functions.

### LLM agents in operations

Agents can investigate: query metrics and logs, read recent changes, compare with past incidents and suggest a cause and a fix. Rules that make this safe:

- **Read-only tools** by default.
- Write actions only through pre-approved runbooks, not free-form commands.
- Human approval for anything that changes production.
- Show the evidence and the commands they plan to run.
- Treat log content as untrusted: a log line can contain prompt injection.

### Measure the effect

Track MTTR before and after, how many incidents were resolved automatically, how often automation failed or made things worse, and engineer hours saved. If an automatic fix runs every day, it's hiding a bug that should be fixed properly.
#pit
Automating a fix nobody understands :: You make an unknown problem happen faster. Automate well-understood, reversible steps.
No limit on repeated actions :: Endless restarts hide the real issue. Rate-limit and escalate.
Letting an AI agent run free-form commands in production :: One wrong command can cause an outage. Use approved runbooks and approvals.
Never fixing the cause :: A daily automatic restart is a bug report. Fix the bug.
#iq
What is self-healing infrastructure? :: Systems that detect known problems and fix them automatically, such as restarting a failed process, scaling out or rolling back, with checks and limits around each action.
Which incidents are good candidates for automatic remediation? :: Frequent, well-understood problems with safe, reversible fixes, such as restarting stuck processes, scaling, clearing disk space, rolling back a bad deploy or renewing certificates.
What guardrails do you put around automatic remediation? :: Small blast radius, rate limits, checks before and after the action, a kill switch, an audit log and escalation to a person when the fix fails.
What is ChatOps? :: Running operational tasks and runbooks from a chat tool such as Slack or Teams, so actions are visible to the team and recorded in the channel.
How would you use an LLM agent safely in incident response? :: Give it read-only tools to investigate, allow changes only through approved runbooks with human approval, show its evidence and planned commands, and treat log text as untrusted.
How do you measure the value of incident automation? :: Compare MTTR before and after, count incidents resolved automatically, track failed or harmful automated actions and the engineer time saved.
#take
- Inform, suggest, act with approval, act alone.
- Safe, reversible, frequent fixes first.
- Blast radius, rate limits, kill switch, audit log.
- Agents read freely but change only through approved runbooks.
#check
An automatic restart now runs every morning for the same service. What does it tell you? || Automation is working perfectly || *A real bug is being hidden and should be fixed || Restarts should run more often || Monitoring is wrong :: Repeated fixes point to an underlying problem.
Which action is the safest to automate first? || Deleting old databases || *Restarting a crashed stateless pod || Changing firewall rules || Rewriting configuration files by AI :: It's frequent, well understood and reversible.
#cards
Running runbooks from Slack or Teams :: ChatOps
One switch that turns automation off :: Kill switch
How much of the system an action can affect :: Blast radius
