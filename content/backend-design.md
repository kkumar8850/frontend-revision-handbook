@@ bd-approach | How to run a system design round
#why
A system design round has no single right answer, so interviewers grade **how you work**: whether you ask before you draw, whether your numbers lead anywhere, and whether you can defend a choice. A plan for the 45 minutes stops you from talking about Kafka for half an hour.
#model
Think of an **architect meeting a client**. A good one asks how many people will live in the house and what the budget is, sketches the whole floor plan, and only then discusses the staircase. A bad one starts with the staircase.
#body
### A plan for 45 minutes

| Minutes | Step | What you leave on the board |
|---|---|---|
| 0–5 | Requirements | 3 or 4 features, plus what's out of scope |
| 5–8 | Numbers | Requests per second, storage, read/write ratio |
| 8–15 | API and data | The main endpoints and tables |
| 15–25 | High-level design | Boxes and arrows for the main path |
| 25–40 | Deep dive | One or two hard parts in detail |
| 40–45 | Wrap up | Weak points, monitoring, what you'd do next |

### Ask two kinds of questions

- **Functional**: what must it do? "Can users edit a message after sending it?"
- **Non-functional**: how well must it do it? Latency, availability, consistency, durability, cost and region.

The second kind decides the design. "Is it acceptable if a like count is a few seconds old?" can remove half the difficulty.

### Rough numbers

A day has 86,400 seconds. Use **100,000** and the maths gets easy:

```
10 million users × 10 requests a day = 100 million requests a day
100 million / 100,000 s              = 1,000 requests per second
Peak is often 3 to 5 times that      = 3,000 to 5,000 per second
100 million rows × 1 KB              = 100 GB a day
```

Say what each number **means**. "1,000 reads per second fits on one database with a cache, so I won't shard." A number that changes nothing isn't worth the time.

### Start simple, then break it

Draw the smallest thing that works: client, load balancer, stateless API servers, one database. Then ask what fails first as traffic grows, and fix that. Each box you add should answer a problem you named.

### Trade-offs, in one sentence

"I'd use **X** because of **this requirement**. It costs us **Y**, and I'd switch to **Z** if **this changed**." That sentence is worth more than naming five products.
#pit
Drawing before asking :: You may solve the wrong problem. Agree on the features and the scale first.
Numbers that lead nowhere :: Say which decision each estimate changes, or skip it.
Naming products as answers :: "Kafka" isn't a reason. Say what you need, such as replay or ordering, and then name a tool.
Going quiet in the deep dive :: Say your options aloud and choose one. The interviewer can only grade what they hear.
#iq
How do you start a system design interview? :: I ask what the system must do and what's out of scope, then how many users, how fast, how available and how consistent it has to be. I repeat the agreed requirements before drawing anything.
What are functional and non-functional requirements? :: Functional requirements are what the system does, such as sending a message. Non-functional requirements are how well it does it: latency, availability, consistency, durability, security and cost. The non-functional ones usually decide the architecture.
How do you estimate requests per second? :: Multiply daily users by requests per user and divide by about 100,000 seconds. Ten million users making ten requests a day is about 1,000 per second. I multiply by three to five for the peak.
How do you decide what to go deep on? :: I pick the part with the most risk for this product, such as double booking in ticketing or fan-out in a feed. I name it, explain why it's hard, and check with the interviewer that it's what they want to see.
The interviewer asks what breaks first in your design. How do you answer? :: I follow the main request and look for the component with the least headroom, usually the database writes or a single hot key. I say how I'd notice it with a metric, and then the smallest change that fixes it.
What does a good trade-off explanation sound like? :: It names the choice, the requirement behind it, its cost and when I'd change my mind. For example, I'd accept slightly stale counts from a cache because reads are a hundred times more common than writes.
How would you handle a requirement that changes halfway through the interview? :: I repeat the change, say which earlier decisions still hold, and change only the parts it affects. Interviewers often do this to see whether the design was built on reasons or memorised.
#take
- Requirements, numbers, API and data, main design, deep dive, wrap up.
- Use 100,000 seconds a day for quick estimates.
- Start with the smallest design that works, then fix what breaks first.
- Give the reason and the cost with every choice.
#check
20 million requests a day is roughly how many per second? || 20 || *200 || 2,000 || 20,000 :: 20 million divided by 100,000 seconds is 200, before allowing for the peak.
Which question changes the architecture most? || What colour is the logo? || *May a count be a few seconds out of date? || Which language does the team use? || How long is the username? :: Accepting stale reads allows caches and replicas.
What should you draw first? || A sharded database || Every microservice || *The simplest design that serves the main request || The monitoring stack :: Add parts only when a problem calls for them.
#cards
Seconds in a day, for estimates :: About 100,000
First step in a design round :: Agree on requirements and scope
Peak traffic rule of thumb :: 3 to 5 times the average
Shape of a trade-off :: Choice, reason, cost, when I'd change it

@@ bd-api | API design: REST, gRPC, GraphQL and idempotency
#why
Nearly every design round reaches "what does the API look like?" within ten minutes. Good answers cover more than URLs: pagination that survives new data, retries that don't charge twice, and changes that don't break old clients.
#model
An API is a **restaurant menu**. Customers order by name and never see the kitchen. You can replace the oven whenever you like, but if you quietly swap what "number 12" means, regulars get angry.
#body
### Choosing a style

| | REST | gRPC | GraphQL |
|---|---|---|---|
| Format | JSON over HTTP | Protocol Buffers over HTTP/2 | JSON, one endpoint |
| Good for | Public APIs, simple caching | Service to service, streaming | Many clients that need different fields |
| Costs | Over-fetching, several round trips | Not directly usable from browsers without a proxy | Caching, query cost limits, N+1 in resolvers |

A common mix: REST or GraphQL at the edge, gRPC between internal services.

### Resources and status codes

```
POST   /orders            201 Created, with a Location header
GET    /orders/42         200, or 404 if it doesn't exist
PATCH  /orders/42         200
POST   /orders/42/cancel  an action that isn't a simple update
```

Use `400` for a malformed request, `401` for not signed in, `403` for not allowed, `409` for a conflict, `429` for too many requests and `503` when you're overloaded. Return errors in **one shape** everywhere, with a stable code that programs can check.

### Pagination

- **Offset** (`?page=500`): easy, but the database still reads and skips every earlier row, and new rows shift the pages, so items repeat or go missing.
- **Cursor** (`?after=<last id>`): `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20`. It stays fast on page 5,000 and stable while data is added. You give up jumping to a page number.

### Idempotency keys

A client sends a payment, the network drops, and it doesn't know whether the payment went through. If it retries, does the customer pay twice?

1. The client creates a unique key and sends it as `Idempotency-Key`.
2. The server stores the key with a **unique constraint**, in the same transaction as the work.
3. A repeat with the same key returns the **stored response** and does nothing new.
4. The same key with a different body is an error.

`GET`, `PUT` and `DELETE` are idempotent by definition. `POST` isn't, so it's the one that needs a key.

### Changing an API without breaking clients

Adding an optional field is safe. Removing one, renaming one or making one required is not. For a breaking change, run a new version (`/v2`) beside the old one, measure who still calls the old one, announce a date and only then remove it.
#pit
Offset pagination on a large, busy table :: Deep pages get slow and rows repeat. Use a cursor.
Checking the idempotency key first and inserting it later :: Two retries at the same moment both pass the check. Let a unique constraint decide.
200 OK with an error in the body :: Clients, proxies and monitoring read the status code. Use the right one.
Returning database rows as they are :: Internal columns become part of the contract, and may leak data. Map to a response shape.
#iq
When would you choose gRPC over REST? :: For internal calls between services, where a compact binary format, generated clients, strict schemas and streaming help. For public APIs and browsers I'd stay with REST, because every client can use it and HTTP caching works.
What are the trade-offs of GraphQL? :: Clients ask for exactly the fields they need in one request, which suits many different clients. In return, HTTP caching is harder, resolvers can cause N+1 queries, and I have to limit query depth or cost.
Offset or cursor pagination? :: Offset is simple and can jump to a page, but deep pages are slow and shift when rows are added. A cursor continues after the last item through an index, so it stays fast and stable. I use cursors for feeds and large tables.
How do you make a payment endpoint safe to retry? :: The client sends an idempotency key. I store it under a unique constraint in the same transaction as the payment and save the response. A retry with the same key gets the saved response, so the customer is charged once.
What is idempotency? :: Doing the same operation several times has the same effect as doing it once. GET, PUT and DELETE are idempotent by definition, POST isn't. It matters because networks fail and clients retry.
How do you make a breaking change to a public API? :: I avoid it by adding optional fields where I can. Otherwise I run a new version next to the old one, track who still uses the old version, give a clear end date, and remove it only when traffic has moved.
How would you design an endpoint for an operation that takes five minutes? :: Accept the request, put a job in a queue and return 202 with a link to a status resource. The client polls it, or receives a webhook when it's finished. An idempotency key stops a retry from starting a second job.
#take
- REST at the edge, gRPC inside, GraphQL when clients differ a lot.
- Cursors for large or busy lists.
- Idempotency key plus a unique constraint makes POST safe to retry.
- Add fields freely. Remove them only with a new version.
#check
Which change can break existing clients? || Adding an optional response field || *Renaming a field || Adding a new endpoint || Making a query faster :: Old clients still look for the old name.
Two identical retries arrive at the same moment. What stops a double charge? || An if-check in the code || A longer timeout || *A unique constraint on the idempotency key || A bigger server :: The database lets only one insert succeed.
Which status code fits "you're sending too many requests"? || 400 || 403 || *429 || 500 :: 429 Too Many Requests, ideally with a Retry-After header.
#cards
Makes POST safe to retry :: An idempotency key with a unique constraint
Cursor pagination :: Continue after the last item, through an index
Long-running work over HTTP :: 202 Accepted plus a status URL
Safe API change :: Adding an optional field

@@ bd-cache | Caching a backend: patterns, invalidation and stampedes
#why
A cache is the first tool you'd reach for when reads grow, and the first one interviewers poke at: "What if the data changes? What if the key expires while a thousand requests are waiting? What if Redis goes down?"
#model
A cache is the **notepad next to your phone**. Looking up a number there takes a second, while the phone book takes a minute. But if someone moves house, your notepad is wrong until you cross the number out.
#body
### Where a cache can sit

Browser → CDN → API server memory → Redis or Memcached → the database's own cache. The closer to the user, the faster it is and the harder it is to clear.

### Patterns

| Pattern | How it works | Watch out for |
|---|---|---|
| **Cache-aside** | Read the cache; on a miss, read the database and fill the cache | The usual default. The first read is slow |
| **Read-through** | The cache loads from the database itself | Needs support in the cache layer |
| **Write-through** | Write to the cache and the database together | Slower writes, and data nobody reads |
| **Write-back** | Write to the cache, and to the database later | Fast, but a crash can lose writes |

### Invalidation

With cache-aside, a write should update the database and then **delete** the key, not set it. If two writers each set the key, the slower one can leave the older value behind. Always add a **TTL** as well, so a missed delete heals itself.

A small race remains: a reader misses, reads the old row, a writer updates and deletes the key, and then the reader stores the old value. A short TTL limits the damage. Versioned values, or filling the cache from the database's change log, close the gap.

### The stampede

A popular key expires and a thousand requests miss at once. All of them run the same heavy query.

- **Single flight**: one request recomputes, the others wait for its result or get the stale value.
- **Stale-while-revalidate**: serve the old value and refresh in the background.
- **Jitter**: add a random amount to each TTL so keys don't expire together.

### Other failures to mention

- **Penetration**: requests for ids that don't exist always miss. Cache the "not found" for a short time, or check a Bloom filter.
- **Hot key**: one key gets more traffic than one cache node can serve. Copy it to several keys, or keep it in server memory for a second.
- **The cache is down**: the database suddenly gets everything. Limit concurrency to the database and serve fewer features rather than falling over.

### Eviction

When memory is full, something has to go. **LRU** removes what hasn't been used for longest, **LFU** what's used least often. Watch the **hit rate**: a cache with a 20% hit rate mostly adds latency.
#pit
Updating the key instead of deleting it :: Two concurrent writers can leave the older value in the cache. Delete it, and let the next read fill it.
No TTL "because we invalidate" :: One missed delete and the value is wrong forever.
The same TTL for keys loaded together :: They expire together too, and the database gets the whole load. Add jitter.
Caching personal data under a shared key :: One user sees another's page. Put the user or the permissions in the key, or don't cache it.
#iq
How does cache-aside work? :: The application reads the cache first. On a miss it reads the database, stores the result with a TTL and returns it. On a write it updates the database and deletes the cached key.
Why delete a cached key on write instead of updating it? :: With two concurrent writes, the updates to the cache can arrive in the wrong order and leave an old value there. Deleting is safe in any order, and the next read loads the current value.
What is a cache stampede, and how do you prevent it? :: A popular key expires and many requests recompute it at once, which can overload the database. I let one request refresh it while the others get the stale value or wait, and I add jitter to the TTLs.
How do you keep a cache consistent with the database? :: Perfect consistency isn't realistic, so I agree on how stale data may be. Then I delete keys after writes, set a TTL as a safety net, and for stricter cases update the cache from the database's change log.
What happens if Redis goes down? :: Every read falls through to the database, which may not cope. I use a replica with failover, short timeouts, a limit on concurrent database queries, and a plan for which features to switch off.
Write-through or write-back? :: Write-through writes to the cache and the database together, so it's safe but slower. Write-back saves to the database later, so it's fast but can lose data in a crash. I'd use write-back only for data I can afford to lose, such as view counts.
What is a hot key, and what do you do about it? :: One key that receives so much traffic that its cache node can't keep up, like a celebrity's profile. I keep a copy in each server's memory for a second or two, or spread copies over several keys.
When shouldn't you cache? :: When the data changes as often as it's read, when each request needs different data, or when a stale value would be harmful, such as a balance during a transfer. A low hit rate means the cache isn't helping.
#take
- Cache-aside by default: read, miss, fill. On write, delete.
- Always set a TTL, with jitter.
- Prevent stampedes with single flight or stale values.
- Plan for the cache being down.
#check
After updating a row, what should cache-aside do with its key? || Set it to the new value || *Delete it || Leave it alone || Extend its TTL :: Deleting is safe even when two writes overlap.
A thousand keys were loaded together with a 60 minute TTL. What's the risk? || They use more memory || *They all expire at once and hit the database || Redis rejects them || They're never evicted :: Add a random amount to each TTL.
Requests for ids that don't exist keep reaching the database. What helps? || A longer TTL || More replicas || *Caching the "not found" result briefly || Write-back :: Otherwise each of these requests is a miss.
#cards
Default caching pattern :: Cache-aside
Many requests recompute one expired key :: Cache stampede
Stops keys from expiring together :: Jitter on the TTL
Eviction by least recent use :: LRU
#play Watch a stampede, then stop it
// 100 requests arrive while the key is missing. How many reach the database?
const sleep = ms => new Promise(r => setTimeout(r, ms));
let dbCalls = 0;
const slowQuery = async () => { dbCalls++; await sleep(50); return 'report'; };

// 1. Plain cache-aside
let cache = new Map();
async function plain(key) {
  if (cache.has(key)) return cache.get(key);
  const value = await slowQuery();
  cache.set(key, value);
  return value;
}

// 2. Single flight: everyone waits for the request that is already running
const running = new Map();
async function singleFlight(key) {
  if (cache.has(key)) return cache.get(key);
  if (!running.has(key)) {
    running.set(key, slowQuery()
      .then(v => { cache.set(key, v); return v; })
      .finally(() => running.delete(key)));
  }
  return running.get(key);
}

(async () => {
  for (const [name, read] of [['Plain cache-aside', plain], ['Single flight', singleFlight]]) {
    cache = new Map(); dbCalls = 0;
    await Promise.all(Array.from({ length: 100 }, () => read('daily-report')));
    console.log(`${name}: ${dbCalls} database calls for 100 requests`);
  }
})();

@@ bd-queue | Queues and event streams
#why
"What if that step is slow, or fails?" The answer is usually a queue. Interviewers then ask what happens when a message arrives twice, arrives out of order or never succeeds, and why you chose Kafka or RabbitMQ.
#model
A queue is the **order rail in a restaurant kitchen**. Waiters clip orders on it and go back to the guests. Cooks take them when they're free. On a busy evening the rail gets longer, but nobody has to stand at the counter and wait.
#body
### What a queue gives you

- **Speed**: the user gets an answer while the slow work happens later.
- **Smoothing**: a spike fills the queue instead of crashing the service behind it.
- **Independence**: the email service can be down for ten minutes and no order is lost.

It costs you **immediate consistency**, one more system to run, and harder debugging.

### Queue or log?

| | Message queue (RabbitMQ, SQS) | Event log (Kafka, Kinesis) |
|---|---|---|
| A message is | Removed once it's processed | Kept for days, and can be read again |
| Consumers | Compete for messages | Each group reads everything at its own position |
| Order | Limited, and lost with retries | Guaranteed within a **partition** |
| Good for | Background jobs, task routing | Events that several services need, replay, analytics |

### Delivery guarantees

- **At most once**: may lose messages, never repeats them.
- **At least once**: never loses them, may repeat them. This is what you normally get.
- **Exactly once** holds inside some systems, for example Kafka transactions from topic to topic. As soon as you send an email or call another API, it doesn't.

So make consumers **idempotent**: store processed message ids under a unique key, or write updates that can safely run twice.

### Order

Kafka keeps order only within a partition. Use the thing that needs order as the **key**, such as the order id, and all its events go to one partition. Global order would mean a single partition, and so no parallel work.

### When a message fails

1. Retry with **exponential backoff and jitter**.
2. After a few attempts, move it to a **dead letter queue**, so one bad message doesn't block the rest.
3. Alert on that queue, fix the cause and send the messages again.

### When consumers fall behind

Watch the **lag**: how many messages are waiting, and how old the oldest is. Add consumers, up to the number of partitions in Kafka. Work in batches. If lag grows all day and not only at peak time, you need more capacity.
#pit
Assuming each message arrives once :: Consumers crash between doing the work and confirming it. Make the work safe to repeat.
Retrying forever at full speed :: A broken message blocks the queue, and the service behind it never recovers. Back off, then use a dead letter queue.
Publishing after the database commit and hoping :: The process can die in between. Use the outbox pattern.
More Kafka consumers than partitions :: The extra ones sit idle. One partition is read by one consumer of a group.
#iq
When would you put a queue between two services? :: When the caller doesn't need the result right away, when traffic comes in spikes, or when the second service may be slow or down. The caller gets a quick answer and the work isn't lost.
Kafka or RabbitMQ? :: RabbitMQ is a message queue: good for background jobs and routing, and a message is gone once it's processed. Kafka is a log: events stay, several consumer groups read them independently, and you can replay them. I choose Kafka for event streams and RabbitMQ or SQS for jobs.
What does at-least-once delivery mean for your code? :: A message may arrive more than once, for example when a consumer crashes before confirming it. So the consumer has to be idempotent, by storing processed ids or by using updates that are safe to repeat.
How do you keep messages in order? :: I decide what needs order, usually one entity such as an order or an account, and use its id as the partition key. Kafka keeps order within a partition. I avoid global order because it stops parallel processing.
What is a dead letter queue? :: A separate queue for messages that still fail after several retries. It keeps them from blocking the others, and lets someone look at them, fix the cause and process them again.
Is exactly-once delivery possible? :: Within one system it can be, like Kafka transactions between topics. With external effects such as emails or payments it isn't, so I aim for at-least-once delivery with idempotent processing, which has the same result.
Consumers can't keep up. What do you do? :: I check whether it's a spike or permanent, and whether one slow dependency is the cause. Then I add consumers, up to the number of partitions, process in batches, and move slow work to its own queue.
#take
- Queues absorb spikes and failures, at the price of immediate consistency.
- Queue for jobs, log for events that many services read.
- Expect duplicates and make consumers idempotent.
- Back off, then dead letter queue. Watch the lag.
#check
A consumer does the work and crashes before confirming the message. What happens with at-least-once delivery? || The message is lost || *It's delivered again || The queue stops || It goes to the dead letter queue at once :: That's why consumers must be idempotent.
How do you keep all events of one order in sequence in Kafka? || Use one consumer per topic || *Use the order id as the partition key || Add timestamps || Use a bigger broker :: Order is kept within a partition.
A topic has 6 partitions and a group has 8 consumers. What do two of them do? || Share partitions || *Nothing || Read old data || Balance the load :: Each partition is read by one consumer of the group.
#cards
Keeps order in Kafka :: The partition, chosen by the key
Where failing messages go :: Dead letter queue
Normal delivery guarantee :: At least once
How far behind a consumer is :: Lag

@@ bd-limit | Rate limiting, timeouts, retries and circuit breakers
#why
"Design a rate limiter" is a classic question on its own. The rest of this lesson answers the follow-up for every other design: "One of the services you call gets slow. What happens to yours?"
#model
A rate limiter is a **turnstile that gives out tokens**. A circuit breaker is the **fuse box at home**: when a device short-circuits, the fuse goes out so the house doesn't burn down, and you try again later.
#body
### Rate limiting algorithms

| Algorithm | How | Trade-off |
|---|---|---|
| Fixed window | Count requests per minute | Simple, but allows double the limit around the edge of a minute |
| Sliding window log | Store the time of each request | Exact, but uses the most memory |
| Sliding window counter | Weigh the previous window's count | Close to exact, with little memory |
| **Token bucket** | Tokens refill at a steady rate, each request takes one | Allows short bursts. The usual choice |
| Leaky bucket | Requests leave a queue at a fixed rate | Smooth output, but adds waiting |

### Across several servers

A counter in each server's memory lets a user have the limit **once per server**. Keep the counter in Redis and change it in **one atomic step**, with `INCR` or a small Lua script. Reading, checking and writing in three steps lets two requests through at once.

Reply with `429` and a `Retry-After` header. Decide what to limit by: user, API key or IP address. Many people can share one IP address, for example in an office.

If Redis is down, choose on purpose: **fail open** lets everything in, which suits most APIs. **Fail closed** blocks, which suits login attempts.

### Timeouts

Without one, a slow service holds your threads or connections until you have none left, and then you're down too. Set a timeout on **every** network call, and make it shorter than the caller's own timeout.

### Retries

Retry only errors that may go away, such as timeouts and `503`, and only operations that are **idempotent**. Wait longer each time and add **jitter**, so that thousands of clients don't come back at the same moment.

Retries multiply. Three layers that each try three times turn one request into 27. Retry in one layer only, and set a budget such as "no more than 10% extra requests".

### Circuit breaker

- **Closed**: calls go through, failures are counted.
- **Open**: too many failed, so calls fail immediately and the other service can recover.
- **Half-open**: after a pause, a few test calls decide whether to close it again.

Have a **fallback** ready: a cached value, a default, or the page without that section.

### Bulkheads and load shedding

A **bulkhead** gives each dependency its own pool of connections, so a slow one can't use them all. **Load shedding** refuses some requests early when you're overloaded, the least important first, so the rest still get good answers.
#pit
Counting in each server's memory :: With ten servers, a user gets ten times the limit. Use a shared atomic counter.
Retrying without backoff and jitter :: Every client comes back together, and the service goes down again.
Retrying a payment without an idempotency key :: The first try may have worked. The customer pays twice.
No timeout, or the library's default :: Some defaults wait forever. One slow service then takes yours down.
#iq
How would you design a rate limiter? :: I'd use a token bucket per user or API key, stored in Redis and updated atomically with a script so all servers share it. It sits in the gateway, returns 429 with Retry-After, and has a clear rule for when Redis is down.
Token bucket or fixed window? :: A fixed window is simple, but a user can send twice the limit around the boundary of two windows. A token bucket refills steadily and still allows short bursts up to its size, so it fits most APIs.
What does a circuit breaker do? :: It counts failures of a dependency. When there are too many it opens, and calls fail at once instead of waiting. After a pause it lets a few test calls through, and closes again if they succeed.
Why add jitter to retries? :: Without it, all clients that failed together retry together and overload the service again. A random delay spreads them out.
A service you depend on becomes slow. How do you protect yours? :: Short timeouts on every call, a separate connection pool for that dependency, a circuit breaker, and a fallback such as a cached value. Then the slow part degrades, and the rest keeps working.
Which requests are safe to retry? :: Ones that failed for a temporary reason, such as a timeout or a 503, and that are idempotent. For a POST that creates something I need an idempotency key first. I don't retry 400 or 403, because the result won't change.
How do retries cause an outage? :: Each layer multiplies them: three layers with three tries each make 27 calls out of one, exactly when the service is weakest. I retry in one layer, with backoff, jitter and a retry budget.
What is load shedding? :: Refusing part of the traffic early when the system is overloaded, starting with the least important requests. It's better to serve 80% of users well than to be slow or down for everyone.
#take
- Token bucket in Redis, updated atomically.
- A timeout on every call, shorter than the caller's.
- Retry idempotent calls, with backoff and jitter, in one layer.
- Circuit breaker plus fallback for each dependency.
#check
Ten servers each allow 100 requests a minute in their own memory. What can one user send? || 10 || 100 || *Up to 1,000 || No limit :: The counters aren't shared.
Which response is worth retrying? || 400 || 403 || 404 || *503 :: The service may be back in a moment. The others won't change.
What does an open circuit breaker do with a call? || Queues it || Retries it || *Fails it immediately || Sends it to a replica :: It gives the failing service time to recover.
#cards
Rate limiter that allows bursts :: Token bucket
Status for "too many requests" :: 429, with Retry-After
Circuit breaker states :: Closed, open, half-open
Separate pools per dependency :: Bulkhead
#play A token bucket you can try
// 5 tokens at most, 2 new ones per second. Time is passed in, so the result is the same on every run.
class TokenBucket {
  constructor(size, perSecond) {
    this.size = size; this.perSecond = perSecond;
    this.tokens = size; this.last = 0;
  }
  allow(now) {                                      // now, in seconds
    this.tokens = Math.min(this.size, this.tokens + (now - this.last) * this.perSecond);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

const bucket = new TokenBucket(5, 2);
const show = (label, now, n) => {
  const r = Array.from({ length: n }, () => bucket.allow(now) ? 'ok' : '429');
  console.log(`${label}: ${r.join(' ')}`);
};
show('0 s, a burst of 7', 0, 7);     // the bucket holds 5
show('1 s later, 3 more ', 1, 3);    // 2 tokens came back
show('5 s later, 6 more ', 6, 6);    // full again, but never more than 5

@@ bd-services | Monolith, microservices and how services talk
#why
"Would you use microservices here?" is a test of judgement. The strong answer isn't yes. It's knowing what you gain, what it costs, and where you'd draw the lines.
#model
A monolith is **one big shop**: everything is under one roof, and moving something is easy. Microservices are a **street of small shops**. Each has its own hours and can be renovated alone, but a customer who needs three things now walks between them, and it may be raining.
#body
### Monolith first

| | Monolith | Microservices |
|---|---|---|
| Deploy | Everything together | Each service alone |
| A call | A function call: fast, and it can't get lost | A network call: slow, and it can fail |
| Transactions | One database transaction | Sagas and events |
| Scaling | The whole app | Only the busy part |
| Teams | Get in each other's way as they grow | Independent, with clear ownership |
| Running it | One thing to watch | Tracing, discovery, and many pipelines |

A **modular monolith** is a good start: one deployment with strict modules inside, each owning its tables. You can take a module out later, once you know where the borders are.

### Reasons to split

- A part needs to scale very differently, such as video processing.
- Several teams wait for each other's releases.
- A part needs stronger isolation, such as payments.

"It's more modern" isn't a reason.

### Where to cut

Cut along **business capabilities**, such as orders, payments and catalogue, not along technical layers. Each service **owns its data**. If two services share tables, neither can change its schema alone, and you have a **distributed monolith**: the costs of both and the benefits of neither.

A useful test: does one feature usually need changes in one service? If it's always three, the border is in the wrong place.

### How services talk

- **Synchronous** (REST, gRPC): simple, and you get an answer. But availability multiplies: five services in a chain at 99.9% each give about 99.5%.
- **Asynchronous** (events): the sender doesn't wait, and new consumers need no change in it. But data arrives later, and flows are harder to follow.

A common rule is to use synchronous calls when the user needs the answer now, and events for everything that follows.

### What sits around them

- **API gateway**: one entrance for login checks, rate limits and routing. Keep business rules out of it.
- **Service discovery**: finds healthy instances by name, for example with Kubernetes Services.
- **Distributed tracing**: a trace id travels with every call, so you can see where the time went.

### Moving away from a monolith

Use the **strangler** pattern: put a router in front, move one capability at a time to a new service, send its traffic there, and delete the old code. A rewrite in one go usually takes far longer than planned.
#pit
Starting a new product with twenty services :: You don't know the borders yet, and moving a border between services is expensive.
Two services using the same tables :: They can't change or deploy alone. Give the data one owner, and share it through an API or events.
A long chain of synchronous calls :: The latencies add up and any failure breaks the request. Use events, or keep a local copy of the data you need.
Splitting by technical layer :: A "database service" and a "logic service" change together for each feature. Split by business capability.
#iq
Monolith or microservices for a new product? :: A modular monolith. The team is small, the borders aren't clear yet, and one deployment with real transactions is faster to build. I'd split out a part when scaling, team size or isolation gives a reason.
What are the costs of microservices? :: Network calls that are slower and can fail, no simple transactions across services, more to deploy and monitor, and harder debugging. They pay off when several teams need to work and release independently.
How do you decide service boundaries? :: By business capability, such as orders or payments, so that most features change one service. Each one owns its data. If two services always change together, they should probably be one.
What is a distributed monolith? :: Services that are deployed separately but can't change separately, because they share a database or depend tightly on each other. You pay for the network and get none of the independence.
Synchronous calls or events between services? :: Synchronous when the caller needs the answer to continue, such as checking a price. Events for what follows, such as emails or analytics, so that a slow or broken consumer doesn't affect the user.
What does an API gateway do? :: It's the single entrance for clients. It handles routing, authentication checks, rate limits and TLS, so each service doesn't have to. Business logic should stay in the services.
How would you move from a monolith to services? :: Step by step with the strangler pattern. I put a router in front, move one capability with its data, send traffic there gradually, compare the results, and remove the old code before starting the next one.
One feature needs data from three services. How do you get it? :: For a few calls, an API layer asks them in parallel and combines the answers. If it's needed often, I keep a read copy that's updated from their events, and accept that it's slightly behind.
#take
- Start with a modular monolith, and split for a reason you can name.
- Cut by business capability. Each service owns its data.
- Synchronous when the user is waiting, events for the rest.
- Move step by step with the strangler pattern.
#check
Two services read and write the same tables. What have you built? || A modular monolith || *A distributed monolith || Event sourcing || A service mesh :: Neither can change its schema alone.
Four services in a chain are each up 99.9% of the time. The chain is up about… || 99.99% || 99.9% || *99.6% || 96% :: 0.999 to the power of 4 is about 0.996.
Which is the best reason to split out a service? || Microservices are modern || The code has many files || *It has to scale very differently from the rest || To use another language :: Then you can scale only that part.
#cards
Moving away from a monolith step by step :: The strangler pattern
Separate deployments that can't change alone :: Distributed monolith
One entrance for all clients :: API gateway
Best way to cut services :: By business capability

@@ bd-scale | Load balancing, scaling and high availability
#why
"Now it has ten times the users" and "now a data center goes down" are the two questions that follow almost every design. Both have standard answers, and interviewers listen for whether you know the limits of each one.
#model
Think of a **supermarket**. When queues grow you open more tills, which only works because **any till can serve any customer**. If your shopping list were kept at till 4, you'd have to queue there however long the line was.
#body
### Up or out

- **Scale up**: a bigger machine. No code changes, and it goes further than people think. It ends at the biggest machine, and that one can still fail.
- **Scale out**: more machines. Practically no limit, and it survives failures, but servers must be **stateless**.

Stateless means that a server keeps nothing between requests that another one would need. Sessions go to Redis or into a signed token, files to object storage, and scheduled jobs to a queue.

### Load balancers

| Layer 4 | Layer 7 |
|---|---|
| Sees addresses and ports | Understands HTTP |
| Very fast, any protocol | Routes by path or header, ends TLS |

How it picks a server: **round robin** for similar requests, **least connections** when some take much longer, a **hash** of a key when the same user should reach the same cache.

It asks each server for a **health check** and stops sending traffic to those that fail. Keep that check cheap. If it tests the database too, one slow database takes all servers out at once.

### How available is it?

| Availability | Down per year |
|---|---|
| 99% | 3.7 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

Things in a **row** multiply: two parts at 99.9% give 99.8%. Things **side by side** help each other: two independent copies at 99% give 99.99%, if either one is enough.

### Remove single points of failure

Go along the request and ask of every box, "what if this one dies?"

- **Servers**: at least two, in different availability zones.
- **Database**: a replica with automatic failover. Say how much data you could lose: with asynchronous replication, the last moments of writes.
- **Load balancer**: a managed one, or a pair.
- **A bad release**: roll out to a few servers first, and roll back automatically.

### Several regions

- **Active-passive**: one region works, the other waits. Simpler, but failover takes minutes and has to be practised.
- **Active-active**: both serve users. Lower latency and no waiting, but two regions can change the same record. Give each user a home region, or accept merging conflicts.

Most products are well served by one region with several zones. Say so, and explain what would change your mind.

### Autoscaling

Scale on the signal that matches the work: CPU for calculations, **queue length** for workers, requests per server for APIs. New servers need a minute or more to start, so keep some spare capacity, and warm up before an event you know about.
#pit
Sessions in server memory :: Users are signed out when their server goes away. Keep sessions outside the server.
A health check that tests every dependency :: One slow dependency takes all servers out of rotation. Check only whether this server can work.
A backup region that's never been tried :: It won't work on the day. Practise the failover.
Autoscaling the servers but not the database :: More servers open more connections, and the database falls over first. Use a pool, and know its limit.
#iq
Vertical or horizontal scaling? :: Vertical means a bigger machine: no code changes, but there's a limit and it's still one point of failure. Horizontal means more machines: it scales further and survives failures, but servers have to be stateless. I often scale up first and prepare to scale out.
What does stateless mean, and why does it matter? :: A server keeps nothing between requests that another server would need. Sessions, files and jobs live elsewhere. Then any server can handle any request, and I can add, replace or lose servers without users noticing.
Which load balancing algorithm would you choose? :: Round robin when requests are similar. Least connections when some take much longer. A hash of the user or key when the same requests should reach the same server, for example to use its cache.
How do you remove single points of failure? :: I follow the request and ask what happens if each part dies. Then I run at least two servers in different zones, a database replica with automatic failover, a managed load balancer, and safe rollouts.
What does 99.99% availability mean in practice? :: About 53 minutes of downtime a year. That leaves no time for a person to wake up and fix things by hand, so it needs automatic failover, tested recovery and safe deployments.
Active-active or active-passive across regions? :: Active-passive is simpler: one region serves and the other takes over. Active-active serves from both and has lower latency, but the same data can change in two places. I'd need a home region per user or a way to resolve conflicts.
What should a health check test? :: Whether this server can do its work, cheaply and quickly. If it also tests shared dependencies, one slow database makes all servers look unhealthy and takes the whole service down.
You expect ten times the traffic tomorrow. What do you do? :: Load test to find what breaks first, start servers in advance, cache what I can, check the database's connection limit, prepare switches for less important features, and freeze risky releases.
#take
- Stateless servers can be added, replaced and lost.
- Parts in a row multiply their downtime. Copies side by side reduce it.
- Two zones first. A second region only with a reason.
- Scale on the signal that matches the work.
#check
Two servers, each up 99% of the time and independent, sit behind a balancer. Either is enough. Together? || 98% || 99% || *99.99% || 100% :: Both must fail at once: 0.01 × 0.01 is 0.0001.
Background workers fall behind. Which signal should add more of them? || CPU of the API servers || *Length or age of the queue || Number of users || Disk space :: It measures the waiting work directly.
Some requests take 10 seconds and most take 50 ms. Which algorithm fits? || Round robin || *Least connections || Random || By country :: Busy servers get fewer new requests.
#cards
99.9% availability :: About 8.8 hours down a year
Lets any server handle any request :: Statelessness
Picks the server with the least work :: Least connections
Both regions serve users :: Active-active

@@ bd-short | Worked design: a URL shortener
#why
It's the most common warm-up design, because it's small enough to finish and still has real decisions: how to create the codes, which redirect to use, and how to serve a hundred reads for every write.
#model
A URL shortener is a **cloakroom**. You hand over a long coat and get a small numbered ticket. The whole art is to make tickets that are short and never the same, and to find the coat quickly when a hundred people show the same number.
#body
### 1. Requirements

- Create a short link for a long URL, and redirect visitors to it.
- Optional: custom names, expiry, click counts.
- Redirects must be fast and nearly always available. A link must never point to the wrong page.
- Out of scope: user accounts and editing.

### 2. Numbers

```
100 million new links a month  ≈ 40 writes per second
100 reads for each write       ≈ 4,000 reads per second, perhaps 20,000 at peak
500 bytes per link × 100 million × 12 months × 5 years ≈ 3 TB
```

What this means: writes are easy, reads need a cache, and the data fits on one large database for a good while.

### 3. API and data

```
POST /links     { "url": "https://…", "alias": "sale", "expiresAt": "…" }  → 201
GET  /{code}    → 302, Location: the long URL
```

```sql
CREATE TABLE links (
  code       VARCHAR(16) PRIMARY KEY,
  url        TEXT        NOT NULL,
  owner_id   BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ
);
```

Every read is one lookup by primary key, so a key-value store such as DynamoDB fits as well.

### 4. The hard part: creating codes

With 62 characters (`a–z A–Z 0–9`), 7 places give 62⁷ ≈ **3.5 trillion** codes.

| Way | Good | Bad |
|---|---|---|
| Hash the URL and cut it | Same URL, same code | Collisions, which you must check for |
| **Random** 7 characters | Can't be guessed, no coordination | Rare collisions: insert, and try again if it exists |
| **Counter** in base 62 | Never collides | Easy to guess, and the counter needs coordination |

For the counter, give each server a **block of a thousand numbers**, so it asks the central counter only rarely. If guessing is a problem, choose random codes. The primary key catches the rare collision.

### 5. Serving reads

Client → CDN → load balancer → API servers → Redis → database.

A few links get most of the clicks, so a cache of the popular ones answers most requests. Links rarely change, so stale data is hardly a problem. Cache "not found" for a short time too.

### 6. 301 or 302?

- **301, permanent**: browsers remember it and skip your server. Less load, but you lose the click counts and can't change the target.
- **302, temporary**: each click reaches you, so you can count it.

If analytics matter, choose 302 and say why.

### 7. Counting clicks

Don't update a counter in the database on each redirect. Put an event in a queue, add them up in batches, and store totals per minute. The redirect stays fast even when analytics is down.

### 8. Weak points

- **Abuse**: check URLs against lists of dangerous sites, and limit how many links a user may create.
- **Expired links**: check `expires_at` on read, and delete old rows in the background.
- **Growth**: split by a hash of the code, which works because each query has it.
#pit
Checking whether a code is free, then inserting it :: Two requests can both see it as free. Insert it and let the primary key refuse the second.
Updating a click counter on each redirect :: One popular link makes thousands of writes to one row. Collect events and add them up.
Choosing 301 without thinking about analytics :: Browsers stop asking you, so the clicks disappear from your counts.
Sharding in the first minute :: 40 writes a second doesn't need it. Say when you'd do it.
#iq
How do you generate short codes? :: Seven random base 62 characters give about 3.5 trillion codes. I insert the code and rely on the primary key: if it already exists, I try another one. If codes may be guessable, a counter with blocks of numbers per server never collides.
Would you return a 301 or a 302? :: A 302 if I need click counts or may change the target, because each click reaches my server. A 301 is cached by browsers, so it saves traffic but hides the clicks.
How do you make redirects fast? :: Reads are about a hundred times more common than writes, and few links get most clicks. So I cache popular codes in Redis and at the CDN, and a miss is a single primary key lookup.
How do you handle two users creating the same custom name? :: The code is the primary key, so the database accepts only one insert. The other request gets a 409 and can offer another name. Checking first and inserting later would leave a gap.
How would you count clicks? :: The redirect sends an event to a queue and answers at once. A consumer adds events up in batches and writes totals per minute. If analytics is down, redirects still work.
Which database would you choose for a URL shortener? :: Any store with a fast lookup by key. PostgreSQL is enough for this size and simple to run. DynamoDB or another key-value store fits when I need to spread it over many machines.
Should the same long URL always get the same code? :: It's optional. It saves a little space, but then two users share the click counts and the expiry. I'd create a new code each time, unless the interviewer asks for it.
#take
- Few writes, many reads: cache the popular links.
- Seven base 62 characters give 3.5 trillion codes.
- Let the primary key catch collisions.
- 302 keeps your click counts. Count them through a queue.
#check
Roughly how many codes do 7 base 62 characters give? || 62 million || 3.5 billion || *3.5 trillion || Unlimited :: 62 to the power of 7 is about 3.5 × 10¹².
You need to count every click. Which redirect? || 301 || *302 || 404 || 201 :: Browsers don't normally keep a 302, so each click reaches you.
Two requests pick the same random code. What should stop the second? || A check before inserting || *The primary key || A longer code || The cache :: Only the database sees both inserts.
#cards
62⁷ :: About 3.5 trillion codes
Redirect that keeps analytics :: 302
Code generator that never collides :: A counter, with a block per server
How to count clicks :: Events in a queue, added up in batches
#play Turn a number into a short code
// Base 62: like decimal, but with 62 digits.
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const encode = n => { let s = ''; do { s = ABC[n % 62] + s; n = Math.floor(n / 62); } while (n); return s; };
const decode = s => [...s].reduce((n, c) => n * 62 + ABC.indexOf(c), 0);

for (const id of [1, 61, 62, 125000, 3500000000]) {
  const code = encode(id);
  console.log(id, '→', code, '→', decode(code));
}
console.log('Codes with 7 characters:', (62 ** 7).toLocaleString('en'));

// Each server takes a block of numbers, so they never hand out the same one.
let central = 0;
const nextBlock = (size = 1000) => { const from = central; central += size; return { next: from, end: from + size }; };
const a = nextBlock(), b = nextBlock();
console.log('Server A starts at', encode(a.next + 100000), ' Server B starts at', encode(b.next + 100000));

@@ bd-notify | Worked design: a notification service
#why
It brings the whole topic together: queues, retries, duplicates, rate limits and outside services that fail. It's also something most companies have built, so interviewers know exactly where it goes wrong.
#model
A notification service is a **post office**. Senders drop off letters and leave. Inside, letters are sorted by van, bike or air mail, each with its own queue. Someone checks that the person still wants letters, and nobody gets the same letter twice because a van came back.
#body
### 1. Requirements

- Other services ask for a notification. Users get it by email, SMS or push.
- Users choose what they receive, and when they don't want to be disturbed.
- A password code must arrive within seconds. A marketing email may take an hour.
- No lost notifications, and as few duplicates as possible.

### 2. Numbers

10 million users with 5 notifications a day is 50 million a day: about 500 per second on average. But a marketing send can put **5 million in the queue at once**. That spike decides the design.

### 3. API and data

```
POST /notifications
{ "eventId": "order-42-shipped", "userId": 7, "type": "order_shipped", "data": { "orderId": 42 } }
→ 202 Accepted
```

`202` because the message is accepted, not delivered. `eventId` lets callers retry safely.

Tables: `preferences` (user, type, channel, on or off, quiet hours), `templates`, `devices` (push tokens) and `deliveries` (event, channel, status, attempts), with a **unique key on (event, user, channel)**.

### 4. The main path

1. The API checks the request, stores it with an outbox row in one transaction, and answers `202`.
2. A worker loads preferences and quiet hours, and picks the channels.
3. It creates one delivery per channel and puts each in that channel's queue.
4. Channel workers fill in the template and call the provider, such as an email or SMS service.
5. The provider reports back through a **webhook**: delivered, bounced or marked as spam.

### 5. Deep dive: urgent messages

A login code mustn't wait behind 5 million marketing emails. Use **separate queues** for urgent and bulk messages, with separate workers. Priorities within one queue help less, because all workers may already be busy with bulk work.

### 6. Deep dive: failures and duplicates

- **Temporary errors**: retry with backoff and jitter, then a dead letter queue.
- **Permanent errors**: a wrong address or an invalid device token. Don't retry. Mark it, and stop sending there.
- **The provider is down**: a circuit breaker opens, and a second provider takes over for urgent messages.
- **Duplicates**: the unique key stops the same event from creating two deliveries. But a worker can still crash after the provider accepted the message and before saving that. Pass the delivery id to providers that support idempotency keys. For the others, accept a rare duplicate. For most notifications that's better than losing one.

### 7. Limits

- Per **provider**: they allow a fixed rate, so channel workers share a rate limiter.
- Per **user**: at most a few marketing messages a day, and similar ones collected into one digest.
- Codes expire. Don't send a login code that's ten minutes old. Drop it.

### 8. How you know it works

Measure the time from request to delivery per channel, the queue age, the failure rate per provider and the size of the dead letter queue. Alert on login codes first.
#pit
Calling the email provider inside the request :: Your checkout is then as slow and as unreliable as the provider. Accept, queue and answer.
One queue for everything :: A marketing send delays login codes by an hour. Separate urgent and bulk.
Retrying permanent errors :: Sending again to a bounced address hurts your reputation as a sender. Stop, and mark the address.
Checking preferences only when the message is created :: The user may unsubscribe before a delayed message goes out. Check again just before sending.
#iq
How would you design a notification service? :: An API accepts the request, stores it and answers 202. Workers check preferences, create one delivery per channel and put it in that channel's queue. Channel workers call the providers with retries and a dead letter queue, and webhooks report the result.
How do you make sure a login code isn't delayed by a marketing campaign? :: Separate queues and workers for urgent and bulk messages, so bulk work can't use up the capacity. Bulk sends are also rate limited, and expired codes are dropped instead of being sent late.
How do you avoid sending a notification twice? :: Callers send an event id, and a unique key on event, user and channel stops a second delivery. I pass the delivery id to the provider if it supports idempotency keys. A rare duplicate after a crash remains, and I'd accept it for most messages.
What happens when the SMS provider is down? :: Retries with backoff, then a circuit breaker stops the calls. Urgent messages go to a second provider or another channel. Bulk messages wait in the queue until it's back.
Which errors do you retry? :: Temporary ones, such as timeouts, 429 and 5xx, with backoff and jitter. Permanent ones, such as an invalid address or token, I don't retry. I mark the address so nothing more is sent there.
Why return 202 instead of 200? :: 202 says that the request was accepted and will be processed later. The message hasn't been delivered yet, and the caller can follow its status with the id.
How would you send to five million users? :: A job reads the users in batches and puts deliveries in the bulk queue, saving its position so it can continue after a crash. Workers send at the rate the provider allows, and the campaign can be paused.
#take
- Accept with 202, then work through queues.
- Separate urgent from bulk, and one queue per channel.
- Unique key on event, user and channel.
- Retry temporary errors only. Check preferences just before sending.
#check
What keeps login codes fast during a campaign? || A faster database || *Separate queues and workers for urgent messages || Longer timeouts || Sending emails at night :: Bulk work then can't take their capacity.
An email address bounced permanently. What next? || Retry with backoff || Send an SMS instead, always || *Mark it and stop sending there || Put it back in the queue :: Repeated sends to bad addresses damage your sender reputation.
Which key prevents duplicate deliveries of one event? || The user id || The timestamp || *Event, user and channel together || The template name :: The same event may go to several users and channels, but once to each.
#cards
Status for "accepted, not done yet" :: 202
How providers report delivery :: Webhooks
Login code older than its lifetime :: Drop it
Protects urgent messages from bulk ones :: Separate queues and workers
