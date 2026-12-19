@@ mo-basics | Metrics, logs and traces
#why
"How do you know that your service works?" opens the topic. A good answer starts with the user, not with the CPU.
#model
Metrics are the **dashboard** of a car: something is wrong. Traces are the **navigation history**: where was it? Logs are the **conversation in the car**: why did it happen?
#body
### Three signals

| Signal | Answers | Price |
|---|---|---|
| **Metrics** | How many, how fast, how full? | Cheap, can be stored for long |
| **Traces** | Where in the chain is the time lost? | Medium, usually only a sample |
| **Logs** | What exactly happened? | Expensive in large amounts |

You go from one to the next: an alarm from a metric, then a slow trace, then the logs of this request. This works only with a common **trace id**.

### What should you measure?

**Four golden signals** (Google), for each service:

1. **Latency**: how long? Separately for good and failed requests.
2. **Traffic**: how many requests?
3. **Errors**: how many fail?
4. **Saturation**: how full is the most limited resource?

Two short forms: **RED** for services (rate, errors, duration) and **USE** for machines (utilisation, saturation, errors).

### Why not the average?

99 requests take 100 ms, and one takes 10 seconds. The average is 199 ms and looks fine. **p99** means: 99% are faster than this value. That's where you see the pain.

A page that makes 50 calls almost always hits a slow one.

### OpenTelemetry

**OpenTelemetry** is the open standard for creating and sending all three signals. The app uses its SDK, the **collector** receives, filters and sends on. If you change the provider, you don't change the app.

### Monitoring and observability

Monitoring answers questions you knew **before**: is the disk full? Observability lets you ask **new** ones: why is it slow only for customers in Pune with the old app?
#pit
A dashboard with 60 graphs :: Nobody finds anything. At the top: traffic, errors, latency, saturation.
User ids as a label of a metric :: Each value creates a new time series, and the database breaks down. That belongs in logs and traces.
Averages of percentiles :: You can't average the p99 of ten servers. Combine histograms instead.
Passwords and personal data in logs :: Remove them before they leave the app.
#iq
What are the three pillars of observability? :: Metrics show that something is wrong, traces show where, logs show why. They're connected by a common id.
What are the four golden signals? :: Latency, traffic, errors and saturation.
Monitoring vs observability? :: Monitoring checks known problems. Observability means that you can explain unknown ones from the data of the system.
What does p95 mean? :: 95% of the requests are faster than this value. It shows what slow users experience, which the average hides.
What is distributed tracing? :: A request gets an id that travels through all services. Each step is a span with a start and a duration, so you see where the time goes.
What is OpenTelemetry? :: An open standard with SDKs and a collector for metrics, logs and traces, independent of the provider.
#take
- Metrics, then traces, then logs.
- Latency, traffic, errors, saturation.
- Percentiles instead of averages.
- No ids as metric labels.
#check
Users complain, but the average response time is fine. What do you look at? || CPU || *p95 and p99 || The number of servers || The disk :: The average hides a small group of very slow requests.
Which of these is a bad label for a metric? || method || status || *user_id || service :: It has too many different values.
#cards
Method for services: rate, errors, duration :: RED
Method for resources :: USE
One step in a trace :: A span

@@ mo-prom | Prometheus and PromQL
#why
Prometheus is the standard in the Kubernetes world. "What does `rate` do?" and "pull or push?" come up nearly every time.
#model
Prometheus is a **meter reader**. He walks by every 15 seconds, reads the number on the meter and writes it down. How much was used, he calculates from the differences.
#body
### How it works

1. The app shows its values at `/metrics`.
2. Prometheus **fetches** them regularly (pull).
3. Rules calculate and check. The **Alertmanager** groups alarms and sends them.
4. **Grafana** draws the graphs.

```
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 10234
http_requests_total{method="GET",status="500"} 17
```

| Type | Behaviour | Example |
|---|---|---|
| **Counter** | Only goes up, starts at 0 after a restart | Requests |
| **Gauge** | Goes up and down | Memory, queue length |
| **Histogram** | Counts in buckets | Duration |

### The four queries you need

```
# requests per second, for each service
sum by (service) (rate(http_requests_total[5m]))

# share of errors
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))

# p95 of the duration
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))

# will the disk be full in 4 hours?
predict_linear(node_filesystem_avail_bytes[1h], 4 * 3600) < 0
```

- `rate` gives the growth **per second** over a time range and handles restarts. A counter without `rate` is rarely useful.
- **First `rate`, then `sum`**. The other way round, a restart of one server looks like a jump.
- For `histogram_quantile` with classic buckets, the label `le` must be kept.

### An alarm

```
groups:
  - name: orders
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{service="orders",status=~"5.."}[5m]))
            / sum(rate(http_requests_total{service="orders"}[5m])) > 0.02
        for: 10m
        labels: { severity: page }
        annotations:
          summary: "More than 2% of the orders API requests fail"
          runbook: https://wiki.example.com/runbooks/orders-errors
```

`for: 10m` waits until the problem has lasted for ten minutes. A single peak doesn't wake anyone.

### Limits

One Prometheus stores on one machine, usually for a few weeks. For longer times and many clusters there's Thanos, Mimir or VictoriaMetrics. Short jobs that end before they're fetched use the Pushgateway.
#pit
`rate` over a window that's too short :: It needs at least two values. Take four times the fetch interval or more.
Labels with endless values :: Every combination is its own time series. Ids and full URLs are forbidden.
Alarm without `for` :: It flutters on every short peak.
A missing metric :: If the app is completely down, there are no errors either. Also set an alarm on `up == 0` or `absent(…)`.
#iq
How does Prometheus collect data? :: It fetches `/metrics` from its targets at a fixed interval. It finds the targets automatically, for example through the Kubernetes API.
Pull vs push? :: With pull, Prometheus knows at once when a target doesn't answer, and apps don't need to know the monitoring. Push fits short jobs and networks that can't be reached.
Counter vs gauge? :: A counter only rises and is used with `rate`. A gauge is a current value that goes up and down.
`rate` vs `irate` vs `increase`? :: `rate` is the average per second over the window, `irate` uses only the last two values, and `increase` is the total growth in the window.
What is cardinality? :: The number of different time series, so all combinations of labels. Too many make Prometheus slow and use a lot of memory.
What does the Alertmanager do? :: It groups, silences and forwards alarms, and suppresses follow-up alarms when a larger one is already active.
#take
- Pull from `/metrics`.
- Counters always with `rate`.
- First `rate`, then `sum`.
- Few label values.
#check
Which query shows requests per second? || http_requests_total || sum(http_requests_total) || *rate(http_requests_total[5m]) || count(http_requests_total) :: The counter itself only shows the total since the start.
The service is completely down, and the error alarm is silent. Why? || for is too short || *Without requests there are no errors || Grafana is down || The label is missing :: Also set an alarm on up == 0 or on missing traffic.
#cards
Growth per second of a counter :: `rate()`
p95 from a histogram :: `histogram_quantile(0.95, …)`
Groups and sends alarms :: Alertmanager
#play How rate() works
// A counter only goes up. After a restart it begins at 0 again.
const samples = [          // [second, value]
  [0, 1000], [15, 1150], [30, 1300], [45, 1450],
  [60, 30], [75, 180], [90, 330],          // restart before second 60
];

function increase(points) {
  let sum = 0;
  for (let i = 1; i < points.length; i++) {
    const diff = points[i][1] - points[i - 1][1];
    sum += diff >= 0 ? diff : points[i][1];   // it fell: a restart
  }
  return sum;
}
const rate = points => increase(points) / (points.at(-1)[0] - points[0][0]);

const naive = (samples.at(-1)[1] - samples[0][1]) / 90;
console.log('last minus first:', naive.toFixed(2), 'per second  <- nonsense');
console.log('rate():          ', rate(samples).toFixed(2), 'per second');

// Why not sum first? Two servers, one restarts.
const other = samples.map(([t]) => [t, 5000 + t * 10]);
const summed = samples.map(([t, v], i) => [t, v + other[i][1]]);
console.log('rate, then sum:  ', (rate(samples) + rate(other)).toFixed(2));
console.log('sum, then rate:  ', rate(summed).toFixed(2), ' <- wrong: the restart looks like a jump');

@@ mo-grafana | Dashboards and alert routing
#why
"Show me a dashboard you're proud of" and "you get 300 alarms in one night, what do you do?" check whether you think of the people who read them.
#model
A dashboard is a **newspaper front page**, not an archive. In five seconds you should know whether something's wrong, and in one minute where.
#body
### Three levels

1. **Overview**: is the business working? Orders, logins, SLO. One page for everyone.
2. **Service**: rate, errors, duration and saturation, the same layout for every service.
3. **Details**: database, queue, single pods.

Link from top to bottom, and from each graph to the logs of the same time.

### Good graphs

- The title is a question or a statement: "Failed payments per minute".
- A unit on every axis, and a line for the goal.
- Show **releases** as vertical lines. Most problems begin there.
- Percentiles as lines and distributions as a heatmap. No pie charts over time.
- At most about eight graphs on one page.

Dashboards belong in **Git**, with provisioning or Terraform. Otherwise there are 400 copies named "test2 final".

### From alarm to person

```
route:
  receiver: team-chat
  group_by: [alertname, service]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers: [severity="page"]
      receiver: on-call
inhibit_rules:
  - source_matchers: [alertname="ClusterDown"]
    target_matchers: [severity=~"page|ticket"]
    equal: [cluster]
receivers:
  - name: team-chat
  - name: on-call
```

| Term | Effect |
|---|---|
| **Grouping** | 50 pods with the same problem make one message |
| **Inhibition** | If the cluster is down, its 200 follow-up alarms stay quiet |
| **Silence** | Quiet for planned work, with an end time |

### 300 alarms in one night

1. Count them by name. Usually five rules cause 90%.
2. For each one: did someone have to act? If not, delete it or turn it into a ticket.
3. Group by service, not by pod.
4. Longer `for`, and alarms on symptoms instead of causes.
5. Look at them together every week. The goal is fewer than two interruptions per shift.

### Who watches the monitoring?

A **dead man's switch**: an alarm that's always active and is expected by an outside service. If it stops coming, the monitoring itself is broken.
#pit
One dashboard for each incident :: After a year there are hundreds. Improve the existing ones.
Only green and red :: Many people can't tell them apart. Add text or symbols.
An alarm by email to everyone :: Then nobody is responsible.
Graphs with 200 lines :: Show the five worst with `topk(5, …)`.
#iq
What belongs on a service dashboard? :: Traffic, errors, latency with percentiles and saturation, plus releases as markers and links to logs and traces.
How do you reduce alert noise? :: Group, inhibit follow-ups, set alarms on symptoms, wait longer, and delete every rule that needs no action.
Grouping vs inhibition vs silence? :: Grouping combines similar alarms. Inhibition hides alarms because a larger one is active. A silence is set by hand for a limited time.
How do you manage dashboards as code? :: As JSON or through Terraform in Git, with automatic provisioning. Changes in the web page aren't kept.
How do you notice that the monitoring is down? :: With an alarm that always fires and an outside service that reports when it's missing.
#take
- Overview, service, details.
- Same layout everywhere.
- Every alarm needs an action.
- Someone must watch the monitoring.
#check
The cluster is down, and 200 pod alarms arrive too. What prevents that? || A silence || *An inhibition rule || A longer graph || More receivers :: The alarm about the cluster suppresses the others.
#cards
Show only the five worst series :: `topk(5, …)`
Alarm that always fires on purpose :: Dead man's switch
Quiet during planned work :: Silence

@@ mo-logs | Logging and tracing in practice
#why
"You have 30 services. A customer reports an error from yesterday. How do you find it?" tests whether your logs are made for searching or only for reading.
#model
A good log line is an **index card**, not a diary entry. It has fields you can sort by.
#body
### Structured logs

```
{"time":"2026-05-04T10:12:31.204Z","level":"error","service":"orders","trace_id":"4bf92f3577b34da6","order_id":"8841","msg":"payment declined","provider":"upi","duration_ms":812}
```

You can ask: all errors from `orders` with `provider = upi` over 500 ms. With a sentence as text you can't.

| Level | Meaning |
|---|---|
| `error` | Somebody has to look at it |
| `warn` | Unusual, but handled |
| `info` | Important events: order created |
| `debug` | Details, normally off |

A wrong password is **not** an error of your system. If `error` is full of such things, nobody reads it any more.

### From the app to the search

App writes to **stdout** → an agent on each node collects it (Fluent Bit, Vector, OpenTelemetry Collector) → storage and search (Loki, OpenSearch, Datadog, CloudWatch).

| | Loki | OpenSearch, Elasticsearch |
|---|---|---|
| Index | Only labels | Every word |
| Price | Low | High |
| Search | Choose labels, then scan | Fast in any field |

### Following a request

The first service creates a **trace id** and passes it on in the `traceparent` header. Each service writes it into its logs.

```
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

Show this id on the error page. With it, the support team finds everything within seconds.

### Sampling

Nobody can pay for all traces. **Head sampling** decides at the start, for example 5%. It's simple, but misses rare errors. **Tail sampling** decides at the end: keep all errors and slow ones, and 1% of the rest.

### Keeping costs down

- `debug` off in production, and possible to turn on for a short time.
- Keep logs for 30 days for searching, and after that in cheap storage.
- Count with metrics instead of with logs.
- Shorten lines that repeat thousands of times.
#pit
Logs in files inside the container :: They're gone with the pod. Write to stdout.
Logging **and** passing on the error :: The same error appears five times. Log it once, where it's handled.
Full request bodies in logs :: Passwords, card numbers and tokens. Choose fields on purpose.
Clocks that differ :: The order of events is then wrong. Use UTC and synchronise the time.
#iq
What is structured logging? :: Logs as data with fixed fields, usually JSON, instead of free text. You can filter and group them.
How do you find one request across 30 services? :: With a trace id that's created at the entry, passed on in a header and written into every log line.
Head vs tail sampling? :: Head decides at the start and is cheap. Tail decides after the request and can keep all errors, but needs memory in the collector.
How do you collect logs in Kubernetes? :: Apps write to stdout. A DaemonSet reads the files on each node, adds the pod and namespace, and sends them on.
What must not be in logs? :: Passwords, tokens, card data, and personal data without a reason.
Loki vs Elasticsearch? :: Loki indexes only labels and is cheap. Elasticsearch indexes the content, which makes searching faster and running it more expensive.
#take
- Fields, not sentences.
- A trace id in every line.
- Write to stdout, the agent collects.
- Keep errors, sample the rest.
#check
You want to keep all failed requests as traces, but only 1% of the successful ones. What do you need? || Head sampling || *Tail sampling || More disk space || debug logs :: Only at the end do you know whether it failed.
Where should a container write its logs? || /var/log inside || A database || *stdout and stderr || A volume :: The platform collects them from there.
#cards
Header that carries the trace id :: `traceparent`
One JSON object per log line :: Structured logging
Agent on every node in Kubernetes :: DaemonSet

@@ mo-slo | SLOs, error budgets and good alerts
#why
"How reliable should the service be?" sounds simple. Whoever answers "100%" is out. SRE interviews are about error budgets and alarms that don't burn people out.
#model
The error budget is **pocket money**. As long as there's some left, you may take risks. When it's spent, you stay at home and tidy up.
#body
### Three abbreviations

| | Meaning | Example |
|---|---|---|
| **SLI** | What you **measure** | Share of requests under 300 ms without an error |
| **SLO** | The **goal** you set yourself | 99.9% in 30 days |
| **SLA** | The **contract** with customers | 99.5%, otherwise money back |

The SLO is stricter than the SLA, so you notice before it gets expensive.

### The error budget

100% minus the SLO. In 30 days:

| SLO | Allowed downtime |
|---|---|
| 99% | 7 hours 12 minutes |
| 99.9% | 43 minutes |
| 99.95% | 22 minutes |
| 99.99% | 4 minutes |

Each nine costs about ten times more. And users on a phone network don't notice the last one.

**Budget left**: release quickly, try things. **Budget used up**: reliability comes before new features. Product and engineering agree on that **beforehand**.

### When to wake someone

Only if users are suffering **and** a person has to act now. High CPU isn't a reason if nobody notices it.

**Burn rate**: how fast is the budget being used? 1 means it lasts exactly 30 days.

| Burn rate | Budget used up after | Reaction |
|---|---|---|
| 14.4 | About 2 days | Call someone now |
| 6 | 5 days | Call someone soon |
| 1 | 30 days | A ticket for tomorrow |

Use two windows, such as 1 hour **and** 5 minutes. The long one shows that it's serious, the short one that it's still going on.

### Every alarm needs

- a symptom that users feel
- a link to a **runbook**: what to check, what to do
- an owner

If an alarm is ignored three times, fix it or delete it.
#pit
100% as a goal :: It's impossible and stops every change. Your users' network isn't at 100% either.
Alarms on causes: "CPU over 80%" :: It's often harmless, and real problems have other causes. Set alarms on symptoms.
Measuring only inside the data centre :: DNS, CDN and certificate can be broken. Also test from outside.
Dependencies :: Five services one after the other at 99.9% give only about 99.5%.
#iq
SLI vs SLO vs SLA? :: The SLI is the measured value, the SLO is the internal goal and the SLA is the contract with consequences.
What is an error budget? :: The allowed share of failures, 100% minus the SLO. It decides whether the team releases features or works on stability.
Why not 100% availability? :: The cost rises extremely, every change would be forbidden, and users wouldn't notice the difference.
What makes a good alert? :: It reports a symptom for users, needs action now, has a runbook and an owner. Everything else is a ticket or a dashboard.
What is alert fatigue? :: So many alarms that people ignore them, including the important one. Remove, group or improve alarms.
What is a burn rate alert? :: It measures how fast the budget is being used. A fast burn wakes someone, a slow one creates a ticket.
DevOps vs SRE? :: DevOps is a culture of shared responsibility for building and running. SRE is one way to do it, with software methods, SLOs and error budgets.
#take
- Measure what users feel.
- The budget decides between speed and stability.
- Wake people only for symptoms.
- Every alarm has a runbook.
#check
SLO 99.9% in 30 days. How much downtime is allowed? || 4 minutes || *43 minutes || 7 hours || 0 :: 30 × 24 × 60 × 0.001 = 43.2 minutes.
Which alarm should wake someone at 3 a.m.? || CPU at 85% || One pod restarted || *5% of all payments have failed for ten minutes || Disk at 70% :: Only this one hurts users right now.
#cards
Goal you set for yourself :: SLO
100% minus SLO :: Error budget
Instructions for an alarm :: Runbook
#play Calculate an error budget
function budget(slo, days = 30) {
  const minutes = days * 24 * 60 * (1 - slo / 100);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${Math.round(minutes % 60)} min` : `${minutes.toFixed(1)} min`;
}
for (const slo of [99, 99.9, 99.95, 99.99]) console.log(`${slo}%`.padEnd(7), budget(slo));

// How fast is the budget being used?
function burn(slo, errorRate, days = 30) {
  const rate = errorRate / (100 - slo);
  const left = days / rate;
  const action = rate >= 14.4 ? 'PAGE now' : rate >= 6 ? 'page' : rate >= 1 ? 'ticket' : 'fine';
  console.log(`${String(errorRate).padStart(5)}% errors: burn rate ${rate.toFixed(1).padStart(5)}, budget gone in ${left.toFixed(1)} days: ${action}`);
}
console.log('\nSLO 99.9%');
[0.05, 0.2, 0.7, 2].forEach(e => burn(99.9, e));

// Services one after the other multiply
const chain = [99.9, 99.9, 99.9, 99.9, 99.9].reduce((a, s) => a * s / 100, 100);
console.log('\nfive services in a row:', chain.toFixed(2) + '%');

@@ mo-incident | Incidents and postmortems
#why
"Tell me about an outage you handled" comes in every senior interview. They listen for calm, order and what you learned, not for heroics.
#model
Be like a **fire brigade**: first put the fire out, then look for the cause. And one person leads, who doesn't hold a hose.
#body
### The order

1. **Notice and confirm.** Who is affected, and how badly?
2. **Declare it** early. Calling it off is easy.
3. **Stop the damage**: roll back, switch off a feature, redirect traffic, add capacity.
4. **Communicate** regularly, also when there's nothing new.
5. **Repair** properly, once users can work again.
6. **Learn**: the postmortem.

Reducing the damage comes **before** finding the cause. "What changed last?" is the best first question.

### Roles

| Role | Task |
|---|---|
| **Incident commander** | Leads and decides, doesn't repair |
| Operations | Investigates and changes things |
| Communication | Informs customers and management |
| Scribe | Writes down the times |

In a small team one person has several roles, but say out loud who leads.

### A message that helps

> 10:40: Payments by card have been failing for about 30% of customers since 10:22. UPI works. We're taking back this morning's release. Next update at 11:00.

Who, what, since when, what you're doing, and when the next news comes. No guesses about the cause.

### The postmortem

| Part | Content |
|---|---|
| Impact | How many users, how long, how much money |
| Timeline | What happened when, with facts |
| Causes | Usually several together |
| What went well | Also important |
| Actions | Few, with an owner and a date |

**Blameless** means: people acted sensibly with what they knew. Don't ask "who typed that?" but "**why was it possible**, and why did nobody notice?"

"Be more careful" isn't an action. "The script asks before it deletes more than ten objects" is one.

### Tell your own story

Situation, your task, what **you** did, the result in numbers, and what's different since then. Two minutes. Choose a real one, where you also made a mistake.
#pit
Three people change things at the same time :: Nobody knows what helped. One change at a time, announced first.
Looking for the cause while users wait :: Roll back first. Save logs for later.
A postmortem without follow-up :: The same outage comes back. Put the actions into the normal plan.
"Human error" as the cause :: That's where the questions begin, not where they end.
#iq
How do you handle an incident? :: Confirm the impact, name a leader, limit the damage first, inform regularly, then repair it properly and write a blameless postmortem.
What is a blameless postmortem? :: An analysis that looks for weaknesses in the system, not for guilty people. Only then do people tell the whole truth.
What do you do first after a bad release? :: Roll back, if the data allows it. I look for the cause when users can work again.
What is the five whys method? :: You keep asking why until you reach something you can change in the system. Complex outages usually have several causes, so don't stop at one chain.
MTTR, MTTD, MTBF? :: Mean time to recover, to detect, and between failures. Averages of rare events say little, so look at single incidents too.
How do you prepare for incidents? :: Runbooks, clear on-call rules, tested backups and rollbacks, and exercises in which you break something on purpose (game days, chaos engineering).
#take
- First the damage, then the cause.
- One person leads.
- Regular messages without guesses.
- Actions with an owner and a date.
#check
Errors rise sharply five minutes after a release. What's the first step? || Read all logs || Add servers || *Roll back || Write the postmortem :: Users come first. The logs are still there later.
Which is a good action from a postmortem? || Be more careful || Train everyone || *The deployment stops by itself when the error rate doubles || Nobody works on Fridays :: It changes the system and can be checked.
#cards
Leads an incident but doesn't repair :: Incident commander
Analysis without blame :: Blameless postmortem
Break something on purpose to learn :: Chaos engineering

@@ mo-load | Load tests and capacity
#why
"The sale starts on Friday with ten times more users. Will it hold?" You need a method: measure, find the bottleneck, calculate the reserve.
#model
A system is a **motorway**. Up to 70% full, everything flows. At 95% one person brakes, and everyone stands still.
#body
### Four kinds of test

| Test | Question |
|---|---|
| **Load** | Does it hold the expected number? |
| **Stress** | Where does it break, and how? |
| **Spike** | What about a sudden jump? |
| **Soak** | Is there a leak after eight hours? |

### A test with k6

```
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    sale: {
      executor: 'ramping-arrival-rate',
      startRate: 20, timeUnit: '1s', preAllocatedVUs: 200, maxVUs: 1000,
      stages: [
        { target: 200, duration: '5m' },
        { target: 200, duration: '20m' },
        { target: 0, duration: '2m' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<400'],
  },
};

export default function () {
  const res = http.get('https://staging.example.com/api/products');
  check(res, { 'is 200': r => r.status === 200 });
  sleep(1);
}
```

Use a fixed **rate** (arrival rate) and not a fixed number of users. Fixed users wait politely when the server gets slow, and hide the problem. Real customers don't.

### Little's law

**Requests at the same time = requests per second × duration.**

200 per second × 0.3 seconds = 60 at the same time. If the database becomes slow and one takes 3 seconds, it's 600, and your pool of 100 connections is empty. That's how a small delay turns into an outage.

### Finding the bottleneck

Raise the load step by step. The point where the number of answers no longer grows, but the time does, is the limit. Which resource is full there: CPU, connections, locks, an external service? Fix **this one** and measure again, because the next one is already waiting.

### Being safe under load

- **Timeouts** everywhere, shorter from outside to inside.
- **Retries** few, with pauses and a random part.
- **Circuit breaker**: after many errors stop asking for a moment.
- **Load shedding**: refuse early with 429 or 503, instead of dying slowly for everyone.
- **Graceful degradation**: the shop sells, even if recommendations are missing.

### Planning the sale

Last year's peak × growth, plus 30 to 50% reserve, plus the failure of a zone. **Scale up beforehand**, because autoscaling needs minutes. Raise the limits of the cloud in time. Have a list of what you can switch off.
#pit
Testing from one computer :: Its network is the limit, not the server.
Test with ten products in the database :: With a million, the indexes behave differently. Use realistic amounts.
Only one address in the test :: Everything comes from the cache. Mix requests like real users.
Testing production or others' services without asking :: It's an attack to them. Announce it, or replace external services.
#iq
How do you prepare a system for ten times the traffic? :: Define goals, test with a realistic load, fix one bottleneck after the other, scale up beforehand, prepare switches for unimportant functions, and watch it live.
Load vs stress vs soak test? :: Load checks the expected amount, stress looks for the limit, and soak runs for hours to find leaks.
What is Little's law? :: The number of requests at the same time equals the rate times the duration. It explains why slow dependencies fill up pools.
What is a circuit breaker? :: After many errors it stops calls to a service for a while and answers at once. The service can recover, and our threads stay free.
What is backpressure? :: A part that's too busy tells the one before it to slow down, for example with a full queue or a 429.
Autoscaling exists. Why plan capacity? :: It needs minutes, has limits, and doesn't help a database. For known peaks I scale beforehand.
#take
- A fixed rate, not fixed users.
- Rate × duration = at the same time.
- One bottleneck after the other.
- Better refuse early than die slowly.
#check
300 requests per second take 0.5 seconds each. How many are active at the same time? || 60 || *150 || 300 || 600 :: 300 × 0.5.
Why use an arrival rate instead of fixed virtual users? || It's cheaper || *Fixed users send less when the server gets slow || It needs no server || k6 requires it :: So the problem would stay hidden.
#cards
Test for leaks over many hours :: Soak test
Stop calling a failing service :: Circuit breaker
Refuse some requests to save the rest :: Load shedding
#play What happens when the database gets slow
// Pool of 100 connections, 200 requests per second.
const POOL = 100, RATE = 200, SECONDS = 20;

function simulate(title, dbSeconds, timeout) {
  const active = [];              // end times of running requests
  let ok = 0, failed = 0, waiting = [];
  for (let t = 0; t < SECONDS * 100; t++) {          // steps of 10 ms
    const now = t / 100;
    for (let i = active.length - 1; i >= 0; i--) if (active[i] <= now) { active.splice(i, 1); ok++; }
    for (let k = 0; k < RATE / 100; k++) waiting.push(now);
    waiting = waiting.filter(start => now - start < timeout || (failed++, false));
    while (active.length < POOL && waiting.length) { waiting.shift(); active.push(now + dbSeconds); }
  }
  console.log(`${title}\n   needed at once: ${Math.round(RATE * dbSeconds)} of ${POOL}   answered: ${ok}   timed out: ${failed}   still waiting: ${waiting.length}`);
}

simulate('Database answers in 0.3 s', 0.3, 5);
simulate('Database answers in 0.6 s', 0.6, 5);
simulate('Database answers in 3 s', 3, 5);
simulate('3 s, but we give up after 0.5 s of waiting', 3, 0.5);
