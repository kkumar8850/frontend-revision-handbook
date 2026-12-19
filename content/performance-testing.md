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
Open vs closed workload model? :: Closed: a fixed number of users who wait for answers. Open: a fixed rate of new requests, independent of the server.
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
