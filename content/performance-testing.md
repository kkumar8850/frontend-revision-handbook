@@ pf-basics | Performance testing: terms and test types
#why
"Load or stress test? Throughput or response time? Why percentiles?" These five minutes decide whether you're believed to have performance experience.
#model
A **restaurant on Saturday evening**: how many guests per hour (throughput), how long does each wait (response time), and what happens when a coach party arrives (spike)?
#body
### Types of tests

| Type | Load | Finds |
|---|---|---|
| **Load** | Expected | Do we keep our goals? |
| **Stress** | More and more | Where's the limit, and what does failure look like? |
| **Spike** | Sudden jump | Can it react, and does it recover? |
| **Soak**, endurance | Normal, for hours | Memory leaks, full disks, connections |
| **Volume** | Much data | Slow queries |
| **Scalability** | Step by step with more servers | Does twice the hardware bring twice as much? |

### The numbers

| Term | Meaning |
|---|---|
| **Response time** | From sending to the last byte |
| **Latency** | Until the first byte, or only the way |
| **Throughput** | Requests per second |
| **Concurrent users** | Active at the same time |
| **Error rate** | Share of failed requests |
| **Think time** | Pause between two clicks |

### Percentiles, not averages

**p95 = 800 ms** means: 95% of the requests were faster, 5% slower. An average hides the bad ones: with 90 requests of 100 ms and 10 of 5,000 ms, the average is 590 ms. **Nobody** experienced that.

A page with 20 requests is slow if only one of them is. So many users meet p95 and p99.

### From users to load

**Users at the same time = new users per second × length of visit** (Little's law)

36,000 visits per hour are 10 per second. With 5 minutes each, that's 10 × 300 = **3,000** at the same time. If each opens a page every 30 seconds, that's 100 pages per second.

### Goals that can be tested

Bad: "The site should be fast." Good: "With 100 orders per second, p95 stays under 500 ms and the error rate under 0.1%, for 30 minutes."

### The steps

Goals → real usage from logs → environment and data → scripts → small test → real test → analysis → change **one** thing → repeat.
#pit
A test in an environment with a quarter of the hardware :: You can't simply multiply by four. Test it close to the original, or only compare versions.
Forgetting think time :: 100 users without pauses create the load of thousands.
Only looking at the average :: Ask for p95 and p99.
Beginning with the largest test :: First check with five users whether the script works at all.
#iq
Load vs stress testing? :: Load checks the expected amount against goals. Stress goes beyond the limit to see where and how it breaks and whether it recovers.
Response time vs throughput? :: Response time is how long one request takes. Throughput is how many are done per second. Under overload, time rises while throughput stays the same.
Why percentiles instead of averages? :: A few very slow requests disappear in the average. p95 shows what the slower users really experience.
How do you calculate concurrent users? :: New users per second times the length of the visit.
What is a soak test? :: Normal load for many hours to find leaks and things that fill up slowly.
How do you get performance requirements if there are none? :: From logs and analytics: peaks, most used pages, growth. I suggest goals and have them confirmed.
#take
- Load, stress, spike, soak.
- p95 and p99, never only the average.
- Arrivals × duration = at the same time.
- A goal has load, time and error rate.
#check
p99 is 4 seconds. What does it mean? || The average is 4 seconds || *1% of requests take longer than 4 seconds || 99% take 4 seconds || The longest takes 4 seconds :: With a million requests a day, that's 10,000.
Memory rises slowly and the app crashes after 9 hours. Which test finds it? || Spike || Smoke || *Soak || Unit :: Long running at normal load.
#cards
Pause between two clicks :: Think time
Requests per second :: Throughput
95% are faster than this :: p95
#play Average against percentiles
const percentile = (values, p) => {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.ceil(s.length * p / 100) - 1];
};
const times = [
  ...Array.from({ length: 900 }, (_, i) => 80 + (i % 60)),       // most are fast
  ...Array.from({ length: 80 }, (_, i) => 900 + (i % 40) * 10),  // some are slow
  ...Array.from({ length: 20 }, () => 6000),                     // a few are terrible
];
const average = times.reduce((a, b) => a + b, 0) / times.length;
console.log('average', Math.round(average), 'ms');
for (const p of [50, 90, 95, 99]) console.log('p' + p, percentile(times, p), 'ms');

// A page makes 20 requests. How many visits contain at least one of the slowest 1%?
for (const n of [1, 5, 20, 50])
  console.log(`${n} requests: ${(100 * (1 - 0.99 ** n)).toFixed(0)}% of visits meet a p99 request`);

@@ pf-jmeter | JMeter: what you have to know
#why
JMeter is the most common performance tool in job ads. The questions are almost always the same: thread group, ramp-up, correlation, listeners.
#model
JMeter is a **film script for extras**: how many, when do they come on, what do they do, and who writes down what happened?
#body
### The parts

| Element | Task |
|---|---|
| **Thread Group** | Number of users, ramp-up, loops |
| **Sampler** | One request: HTTP, JDBC, … |
| **Config** | Common addresses, headers, cookies, CSV data |
| **Timer** | Think time |
| **Pre, post processor** | Before and after a request, such as reading a value |
| **Assertion** | Is the answer right? |
| **Listener** | Results |
| **Controller** | Order: loop, if, transaction |

Order for each request: config → pre-processor → timer → **sampler** → post-processor → assertion → listener.

### Ramp-up

100 threads and a ramp-up of 50 seconds mean two new users per second. A ramp-up of 0 throws everyone in at the same moment, and you measure a spike.

### Correlation and parameters

**Parameters**: each user needs its own data, with a *CSV Data Set Config* and `${email}`.

**Correlation**: a value from one answer is needed in the next request, such as a token or order id. Read it with the *JSON Extractor* (`$.token`) and send `Bearer ${token}`. If that's missing, you only measure error pages.

### Run it without the window

```
jmeter -n -t shop.jmx -l results.jtl -e -o report \
  -Jusers=200 -JrampUp=60 -Jhost=staging.example.com
```

`-n` without a window, `-l` raw results, `-e -o` the HTML report. Inside the plan you read `${__P(users,10)}`. The window is only for building: with many threads it needs so much memory that it distorts the result.

### More load

One machine manages some hundred to a few thousand threads. After that, use several: **distributed** with `-R host1,host2`, or JMeter in containers. Watch the **load generator's** CPU. If it's at 100%, you're measuring it and not the server.

### Arrival rate

Threads wait for slow answers and then send less. With the *Precise Throughput Timer* or the *Concurrency* and *Arrivals* plugins you keep a fixed rate.

### Assertions

Check at least status and one word in the body. A fast error page is also fast.
#pit
View Results Tree during the load test :: It stores every answer. Switch it off.
Cookies without a Cookie Manager :: Every request is a new visitor, and the login is lost.
The same user 1,000 times :: Cached and locked data give unrealistic values.
Images and scripts not considered :: Decide deliberately: does the test load them too, or does a CDN do that in reality?
#iq
What is a thread group? :: It describes the virtual users: how many, how fast they start and how often they repeat.
What is ramp-up? :: The time in which all threads start. 100 threads in 50 seconds are two per second.
What is correlation? :: Reading a dynamic value from an answer, such as a token, and using it in later requests.
Why non-GUI mode? :: The window uses a lot of memory and CPU and distorts the results. Real tests run with `-n`.
How do you simulate 10,000 users? :: Several load generators, only necessary listeners, enough memory, and watching the generators. And asking whether it's really 10,000 at the same time.
In which order are the elements executed? :: Config, pre-processors, timers, sampler, post-processors, assertions, listeners.
#take
- Build with the window, test without.
- Correlation or you measure errors.
- Data from CSV.
- Watch the load generator.
#check
All requests after the login answer 401 in JMeter. What's missing? || More threads || *Correlation of the token || A listener || A longer ramp-up :: Read it from the login answer and send it.
#cards
Run JMeter without the window :: `jmeter -n -t … -l …`
Own data for each user :: CSV Data Set Config
Read a value from a JSON answer :: JSON Extractor

@@ pf-k6 | k6, Gatling and tests in the pipeline
#why
New teams like to write load tests as code, because they can be reviewed and run in CI. k6 is the most common tool for that.
#model
If JMeter is a **film script with a cutting table**, k6 is a **text file**. You can read it, compare it and put it into Git.
#body
### A realistic script

```
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { SharedArray } from 'k6/data';

const users = new SharedArray('users', () => JSON.parse(open('./users.json')));

export const options = {
  scenarios: {
    browsing: {
      executor: 'ramping-vus',
      stages: [
        { duration: '2m', target: 100 },
        { duration: '10m', target: 100 },
        { duration: '1m', target: 0 },
      ],
    },
    orders: {
      executor: 'constant-arrival-rate',
      rate: 20, timeUnit: '1s', duration: '13m',
      preAllocatedVUs: 50, maxVUs: 200,
      exec: 'order',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'p(99)<1500'],
    'http_req_duration{name:order}': ['p(95)<800'],
  },
};

const BASE = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  group('look around', () => {
    const res = http.get(`${BASE}/api/products`);
    check(res, { 'status 200': r => r.status === 200, 'has products': r => r.json().length > 0 });
  });
  sleep(Math.random() * 3 + 1);
}

export function order() {
  const user = users[__VU % users.length];
  const login = http.post(`${BASE}/api/login`, JSON.stringify(user), { headers: { 'Content-Type': 'application/json' } });
  http.post(`${BASE}/api/orders`, JSON.stringify({ productId: 17 }), {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.json('token')}` },
    tags: { name: 'order' },
  });
}
```

### check and threshold

A **check** counts how often something was true, and the test goes on. A **threshold** decides about **pass or fail**: if it's broken, k6 ends with an error and the pipeline turns red.

### Open and closed model

| | Closed (`ramping-vus`) | Open (`arrival-rate`) |
|---|---|---|
| Fixed | Number of users | Requests per second |
| If the server gets slow | It gets **less** load | The load stays |
| Like | A call centre with 50 people | Visitors of a website |

### In CI

- Pull request: one minute with little load. It finds coarse errors.
- At night: the real test against an environment like production.
- Compare with the **last good run**, not only with fixed limits. Shared CI machines vary, so leave a tolerance.

### Which tool?

| | JMeter | k6 | Gatling | Locust |
|---|---|---|---|---|
| Language | Window, XML | JavaScript | Java, Kotlin, Scala, JavaScript | Python |
| Strong | Many protocols | CI, little memory | Reports, much load | Easy for Python teams |

### Frontend performance

Load tests measure servers. What a person feels is shown by **LCP** (largest element visible, under 2.5 s), **INP** (reaction to input, under 200 ms) and **CLS** (jumping, under 0.1). k6 can also control a browser for a few users during the load.
#pit
`sleep` together with an arrival rate :: The rate decides when something starts. Sleep only blocks virtual users.
Thresholds without a load level :: "p95 under 500 ms" with how many requests?
Load tests against other companies' services :: Replace payment and email with mocks, or ask first.
A red test because of a slow CI machine :: Use a tolerance and your own generators.
#iq
Check vs threshold in k6? :: A check records results without stopping. A threshold decides whether the whole test passes or fails.
What's the difference between an open and a closed workload model? :: Closed: a fixed number of users who wait for answers. Open: a fixed rate of new requests, independent of the server.
JMeter or k6? :: JMeter for many protocols and people who prefer a window. k6 for tests as code in Git and CI.
How do you bring performance tests into CI? :: Short tests with thresholds for each change, large ones at night, and comparing with earlier results.
How do you use different data for each user? :: With a SharedArray from a file and the number of the virtual user as an index.
How do you measure what users feel? :: With Web Vitals from real users and Lighthouse, in addition to load tests of the server.
#take
- Thresholds make the test red.
- Open model for websites.
- Small in the pull request, large at night.
- Server time isn't user time.
#check
The server slows down, and your test suddenly sends fewer requests. Which model do you use? || Open || *Closed || Arrival rate || Spike :: Virtual users wait for the answers.
#cards
Decides about pass or fail in k6 :: Threshold
Fixed requests per second :: Arrival rate, open model
Performance tests in Python :: Locust

@@ pf-analyse | Finding the bottleneck
#why
"Response time doubles from 300 users on. How do you proceed?" Running a tool is easy. Reading the result is the job.
#model
A system is a **garden hose with several thin spots**. Only the thinnest counts. If you widen it, the next one shows.
#body
### Read the curve

As the load rises, look at three lines:

1. Throughput rises evenly, time stays the same: **healthy**.
2. Throughput flattens, time rises: the **knee**. That's the limit.
3. Throughput falls, errors rise: **overload**.

### What's full at the knee?

| Sign | Suspect | Next step |
|---|---|---|
| CPU of the app at 100% | Calculation, JSON, loops | Profiler, flame graph |
| CPU low, time high | **Waiting**: database, lock, other service | Traces, thread dump |
| Database CPU high | Missing index, N+1 | Slow query log, `EXPLAIN` |
| "Timeout waiting for connection" | Pool too small, or connections held too long | Pool metrics |
| Memory rises steadily | Leak | Heap dumps, compare two |
| Regular short pauses | Garbage collection | GC log |
| All fine, still slow | Network, load generator, limits | Test from elsewhere |

"CPU low but slow" is the most common case, and it always means: somebody's waiting.

### Method

1. Have I measured correctly? Check generator, errors, data.
2. From when? Which endpoint? Only some servers?
3. Follow one slow request with a **trace**.
4. One suspicion, **one** change, the same test again.
5. Write down before and after.

### Try it: what's the cause?

**1. 10 products: 60 ms. 1,000 products: 4 seconds. The database shows 1,001 queries.**

?> N+1: one query for the list and one for each product. Load everything with a JOIN or with `IN (…)`.

**2. Everything's fast, but every 10 minutes there's a peak of 5 seconds.**

?> Something regular: a cache expires and everyone rebuilds it at once, a scheduled job, or garbage collection. Compare the times. For caches: renew before expiry, and only once.

**3. From exactly 100 simultaneous users, the time rises like a staircase. The CPU is at 20%.**

?> A limit with a round number: connection pool, threads or workers. Look at its waiting queue. Don't just raise it: first ask why each connection is used for so long.

**4. Two servers instead of one bring hardly any more throughput.**

?> The bottleneck is shared: the database, a lock, an external service. Or the load balancer sends nearly everything to one server.

**5. The test is great, and production is slow.**

?> Too little data, cache always warm, no other users, short distance, few different products. Rebuild it from real logs.

### The report

One page: goal, result (met or not), one graph, the bottleneck, a suggestion with cost, risks. Raw data in the appendix.
#pit
Changing five things at once :: You don't know what helped, and something probably harmed.
Buying a larger server first :: It doesn't help against locks and N+1.
The first run counts :: Caches are cold and code isn't compiled yet. Warm up first, but know the cold value too.
Only reporting numbers :: Say what they mean and what should be done.
#iq
Response time doubles from 300 users. How do you proceed? :: Check the measurement, look at which resource is full at this point, follow a slow request with a trace, change one thing, and repeat.
The CPU is low, but the answers are slow. Why? :: Requests are waiting for a database, locks, a full pool or another service. Traces and thread dumps show where.
How do you find a memory leak? :: A soak test, then compare two heap dumps and see which objects increase and who holds them.
How do you recognise the saturation point? :: Throughput no longer rises although the load does, and response times climb.
What belongs in a performance report? :: Goals and results, test conditions, a graph, the bottleneck with evidence, recommendations and risks.
Test and production differ. What could be the reason? :: Amount of data, cache, network, hardware, other load and unrealistic usage.
#take
- Search for the knee.
- Low CPU and slow means waiting.
- One change per run.
- The report ends with a recommendation.
#check
App CPU 15%, database CPU 20%, response time 3 s, message "timeout waiting for connection". What's the bottleneck? || CPU || *The connection pool || The network || The load generator :: Requests queue up for a free connection.
#cards
1 query for the list + 1 for each row :: N+1 problem
Throughput flat, time rises :: Saturation point, the knee
Find a leak :: Soak test and two heap dumps

@@ pf-workload | Designing a realistic workload: mix, data, pacing and environment
#why
A load test is only as good as its model of real traffic. Senior rounds ask how you'd decide the mix of user journeys, the test data, pacing and the environment, and why a test that "passed" can still miss the problem users hit on sale day.
#model
A workload model is **rehearsing a wedding with the right guests**. If you rehearse with ten people who all go straight to the buffet, you learn nothing about the queue at the entrance, the photographer, or the uncle who arrives late with forty relatives.
#body
### Start from real usage

From access logs, analytics and the database, collect:

- The **peak hour** and the busiest minute in it
- The share of each journey: browse, search, add to cart, pay, track an order
- Requests per journey and think time between steps
- Growth expected, and special days such as sales, salary day or results day

### The mix

| Journey | Share of users | Requests per visit |
|---|---|---|
| Browse and leave | 60% | 6 |
| Search, view product | 25% | 9 |
| Add to cart, pay | 10% | 14 |
| Track an order | 5% | 3 |

Testing only the checkout misses the search that slows the database for everyone. Testing only the home page misses everything.

### Pacing and arrival rate

- **Think time** is the pause between steps within a journey.
- **Pacing** controls how often a virtual user starts a new journey.
- An **arrival-rate** (open) model starts new journeys at a fixed rate, whatever happens to the earlier ones. That's how real visitors behave on a sale day, because they don't wait for others to finish.

k6's `constant-arrival-rate` and JMeter's arrival-rate thread groups do this.

### Test data

- Enough **different** users, products and searches. A thousand users all buying the same product test one cached row.
- Realistic database size. A query that's fast on 10,000 rows can be slow on 50 million.
- Data that's used up, such as coupons, stock or one-time tokens, must be prepared in large amounts or reset between runs.
- Correlate dynamic values: session ids, CSRF tokens and order ids come from earlier responses.

### Caches

Real users hit a mix of cached and uncached pages. Decide whether to warm caches before the test, and know that a test with the same few URLs mostly measures the CDN.

### Environment

- As close to production as possible: same instance types, number of nodes, database size, settings and versions.
- If it's smaller, don't multiply results. Use it to **compare versions**, and run some tests in production at quiet times, or with shadow traffic, if the team agrees.
- Outside services such as payment gateways and SMS usually can't take load. Use stubs that respond with realistic delays.
- The load generators must not be the bottleneck: watch their CPU and network too.

### Kinds of runs for a sale day

| Test | Shape |
|---|---|
| Load | The expected peak, for 30 to 60 minutes |
| Spike | From normal to five times as much in one minute, when the sale opens |
| Stress | Keep increasing until it breaks, to find the limit and how it fails |
| Soak | Normal load for 8 to 24 hours, for leaks |
#pit
One journey only :: The real bottleneck is often a different journey sharing the same database.
The same test user for every virtual user :: Caches and locks make it unrealistically fast, or unrealistically slow.
Closed model for a sale opening :: Virtual users wait for slow responses, so the load drops exactly when the system struggles.
Load generators running at 100% CPU :: The results show the generator's limit, not the system's.
#iq
How do you build a workload model? :: From logs and analytics: peak traffic, the mix of user journeys, steps per journey, think time and growth. Then I confirm it with the business, especially for special events.
Think time vs pacing? :: Think time is the pause between steps inside a journey. Pacing controls the time between the starts of a virtual user's journeys.
Open vs closed workload model? :: In a closed model, each virtual user waits for a response before continuing, so load drops when the system slows. In an open model, new requests arrive at a set rate regardless, like real visitors.
How do you prepare test data for a load test? :: Many different users and items, a realistic database size, enough single-use data like coupons, and correlation of dynamic values from responses.
What if the test environment is smaller than production? :: Don't scale results linearly. Use it to compare versions and find regressions, and agree on careful tests in production or with shadow traffic for absolute numbers.
How do you handle third-party services in a load test? :: Replace them with stubs that respond with realistic delays and errors, unless the provider offers a sandbox that can take the load.
How would you test for a sale that opens at 12 noon? :: A spike test from normal to the expected peak within a minute, with an arrival-rate model and realistic data, plus a stress test to find the limit.
#take
- Model from real logs, confirmed by the business.
- A mix of journeys, not one.
- Arrival-rate models for real traffic peaks.
- Varied, realistic and plentiful data.
- Watch the load generators too.
#check
1,000 virtual users all search for "pen". What does the test mostly measure? || The database under real load || *The cache || The network || The payment service :: Varied data is needed to reach the database.
Which model keeps sending new requests when the system slows down? || Closed || *Open (arrival rate) || Soak || Ramp-down :: Real visitors don't wait for each other.
#cards
Pause between steps in a journey :: Think time
Fixed rate of new journeys in k6 :: `constant-arrival-rate`
Normal load for many hours :: Soak test

@@ pf-monitor | Watching the system during a test: APM, servers and databases
#why
A load test gives you response times, but not the reason. Interviewers ask what you monitor during a test, which tools you use, and how you'd find a slow query, a memory leak or a full connection pool.
#model
Response times are **a patient's fever**. They tell you something's wrong. The monitoring is the blood test, the X-ray and the heart monitor, which tell you what.
#body
### What to watch, and where

| Layer | Watch |
|---|---|
| Load generator | CPU, network, errors from the tool itself |
| Load balancer, CDN | Requests, errors, response codes, cache hit ratio |
| Application | Response time per endpoint, error rate, threads or workers busy, queue lengths |
| Runtime | Heap and garbage collection (Java, Node, .NET), event loop delay (Node) |
| Database | Slow queries, connections in use, locks and waits, CPU, disk I/O, cache hit ratio |
| Cache, queue | Hit ratio, memory, evictions, queue depth and age |
| Servers, containers | CPU, memory, disk, network, throttling, restarts |

### APM: following one request

Application performance monitoring tools such as Datadog, New Relic, Dynatrace, AppDynamics and Elastic APM, or OpenTelemetry with Grafana, show **traces**: one request broken into its parts.

```
GET /checkout                         1,820 ms
├─ auth middleware                       12 ms
├─ SELECT cart items                     35 ms
├─ call pricing-service                 210 ms
├─ SELECT stock ... FOR UPDATE        1,420 ms   ← waiting for a lock
└─ render                                 25 ms
```

Without traces you guess. With them you see the slow part in one look.

### Databases

- The **slow query log** (MySQL) or `pg_stat_statements` (PostgreSQL) lists the queries that used the most time.
- `EXPLAIN ANALYZE` shows whether a query uses an index or reads the whole table.
- **Connection pool** metrics: if all connections are busy, requests wait in the application before they even reach the database.
- **Locks**: many sessions waiting on the same rows show up as low CPU and high response times.

### Memory and garbage collection

- Memory that **only rises** during a soak test points to a leak.
- In Java, long or frequent GC pauses appear as spikes in response time. GC logs or JDK Flight Recorder show them.
- In Node.js, a growing **event loop delay** means something blocks the single thread.

### Profiling

When the code itself is slow, a profiler shows which functions use the time: async-profiler or JFR for Java, `py-spy` for Python, Node's `--prof` or Clinic.js, and the profilers built into APM tools. A **flame graph** shows the call stacks, with the widest boxes using the most time.

### Put it together

Line up the load test's timeline with the monitoring dashboards. "At 14:05, with 400 requests per second, p95 jumps from 300 ms to 3 s, and at the same moment the connection pool is full at 50 of 50." That sentence is a finding. "It got slow" isn't.

Set up dashboards and collect a **baseline** before the test, so you know what normal looks like.
#pit
Only reading the load tool's report :: You see that it's slow, not why.
Monitoring only CPU :: Many bottlenecks show low CPU: locks, pools, waiting on other services.
Starting monitoring after the test :: The interesting minute is gone. Record everything during the run.
Ignoring the load generator's health :: An overloaded generator reports slow responses that the system never produced.
#iq
What do you monitor during a load test? :: Response times and errors per endpoint, application workers and queues, runtime memory and GC, database queries, connections and locks, caches, and server resources, plus the load generators.
What is APM, and how does it help? :: Application performance monitoring shows traces of requests through services and databases, so you can see which part of a slow request takes the time.
How do you find a slow database query? :: With the slow query log or `pg_stat_statements` to find the most expensive queries, then `EXPLAIN ANALYZE` to see the plan and missing indexes.
How do you detect a memory leak? :: In a soak test, memory keeps rising and doesn't fall after garbage collection. A heap dump or memory profiler then shows which objects grow.
CPU is low but response times are high. What could it be? :: Waiting: a full connection pool, database locks, slow calls to other services, thread or worker limits, or network delays.
What is a flame graph? :: A picture of sampled call stacks where the width of each box shows how much time a function used, so the widest boxes are where to optimise.
#take
- Monitor every layer, including the generator.
- Traces show which part is slow.
- `EXPLAIN ANALYZE` for slow queries.
- Low CPU and slow means waiting.
- Line up the test timeline with the dashboards.
#check
p95 rises sharply, CPU stays at 30%, and the database pool shows 50 of 50 in use. The bottleneck? || CPU || *The connection pool || The CDN || The load generator :: Requests are waiting for a free connection.
Which PostgreSQL feature lists the queries that used the most time? || EXPLAIN || *pg_stat_statements || VACUUM || pg_dump :: It collects statistics per query.
#cards
Show a query's real plan and timing :: `EXPLAIN ANALYZE`
Picture of where CPU time goes :: Flame graph
Node.js sign that the thread is blocked :: Event loop delay

@@ pf-cases | Performance situations: what would you do?
#why
Senior performance rounds are mostly situations: the release is tomorrow and p95 doubled, the system crashes at 300 users, the soak test slows down after six hours. They want a calm method and clear communication, not a list of tools.
#model
A performance problem is **a traffic jam**. Adding lanes after the jam (more servers) helps only if the jam is on that road. First find the crossing where cars stop.
#body
### "p95 doubled between the last release and this one."

1. Repeat both versions in the same environment with the same data, to rule out noise.
2. Compare per endpoint: which one got slower?
3. Compare traces of that endpoint: a new query, an extra call, a missing cache?
4. Report the finding with the change that caused it, and the risk if the release goes out anyway.

### "The system works up to 300 users, then errors jump."

Look at what's full at the knee: connection pools, thread or worker limits, file handles, a rate limit on another service, or a database lock. Then raise or fix that limit and test again. Often the next bottleneck appears at a higher number, which is normal.

### "After six hours of a soak test, response times slowly rise."

Something accumulates: memory (a leak), a growing table or log, connections not returned to the pool, or a cache with no size limit. Compare heap and resource graphs at hour one and hour six.

### "The test passes, but users complain it's slow."

Compare the test with real traffic: different journeys, more data, real devices and networks, third-party scripts in the browser. Look at real user monitoring (RUM) data and Core Web Vitals. The backend may be fine while the frontend loads too much.

### "Management wants a yes or no for the sale tomorrow."

Give a clear answer with conditions: "Yes for up to 1,500 orders per minute with p95 under 1 s. Above that, checkout errors rise because of the payment service limit. To go higher we need the provider to raise our limit, or a queue for checkout." Decision-makers need the limit, the risk and the options.

### "The developers say the test environment is the problem."

It might be. Show the evidence per layer: if the database waits on locks in the test, it will in production too. Agree on a fair comparison, such as the old version in the same environment, or a careful test in production at a quiet time.

### "You have one day to test a new API."

Ask for the expected load and goals, write a short script for the main calls, run a smoke test with a few users, then a load test at the expected peak and a short stress test. Report what you couldn't cover, such as a soak test.

### A results report

- The goals and whether they were met
- The workload and environment, including differences from production
- Graphs: load, response time percentiles, errors and the key resource
- The bottleneck, with evidence
- Recommendations, and what to test again after changes
#pit
Recommending more servers first :: If the bottleneck is a lock or a pool, more servers make it worse.
Changing several things between runs :: You won't know which change helped.
Hiding the environment's differences :: Results get trusted beyond what they show.
Answering management with graphs only :: They need the limit, the risk and the options in plain words.
#iq
Response times doubled after a release. How do you investigate? :: Rerun old and new versions under the same conditions, compare per endpoint, then compare traces and queries of the slower endpoint to find the change, and report it with the risk.
The system fails at 300 users. What do you check? :: Which resource is full at that point: pools, workers, threads, file handles, locks, limits of other services or memory, then fix one and test again to find the next limit.
A soak test gets slower over hours. Why? :: Something accumulates: a memory leak, connections not returned, growing tables or logs, or unbounded caches. Compare resources over time and take heap dumps.
Management asks whether the system is ready for a big sale. How do you answer? :: With a tested limit and its conditions: the load we handle within goals, what fails first beyond it, and the options to go higher.
Your load test passes, but users say the site is slow. What now? :: Compare the test with real usage, check real user monitoring and Core Web Vitals, and look at the frontend, devices and networks, not only the backend.
What goes into a performance test report? :: Goals and results, workload and environment with differences from production, graphs, the bottleneck with evidence, recommendations and what to retest.
#take
- Same conditions before comparing versions.
- Find what's full at the knee.
- Accumulation over hours means leaks or growth.
- Answer with limits, risks and options.
- Change one thing per run.
#check
After 8 hours at normal load, response times rise steadily. The most likely cause? || The CDN || *Something accumulating, such as a memory leak or unreturned connections || Too few virtual users || DNS :: Soak tests exist to find this.
p95 doubled after a release. First step? || Add servers || *Rerun both versions under the same conditions and compare per endpoint || Rewrite the script || Reduce the load :: Rule out noise, then find which endpoint changed.
#cards
Real users' performance data from browsers :: RUM (real user monitoring)
Where the response time curve bends upwards :: The knee
Change between test runs :: One thing at a time
