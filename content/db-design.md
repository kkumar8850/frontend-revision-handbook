@@ dd-shard | Sharding and consistent hashing | viz=dbring
#why
"The database can't keep up. What now?" is the turning point of most system design interviews. Interviewers want the scaling ladder in order, a sensible shard key, consistent hashing, and the costs sharding brings to queries, transactions and operations.
#model
Sharding is **splitting a phone book into volumes**: A–F, G–M, N–Z, each on its own shelf. Lookups by surname go straight to one volume. But "everyone in Pune" means **opening every volume**, and if half the city is called Sharma, one volume becomes enormous. Consistent hashing is a way to **add a shelf without reshuffling every book**.
#body
### The scaling ladder (do these first)

1. Fix queries and indexes; add connection pooling.
2. **Cache** hot reads (Redis, CDN).
3. **Scale up**: a bigger machine goes surprisingly far.
4. **Read replicas** for read-heavy traffic.
5. **Partition** big tables; archive cold data.
6. **Functional split**: move a domain (search, analytics, sessions) to its own database.
7. **Shard** when writes or data size exceed one primary.

### Sharding strategies

| Strategy | How | Pros | Cons |
|---|---|---|---|
| Range | Key ranges per shard (A–F, dates) | Range queries stay on one shard | Hot spots (new users all land on the last shard) |
| Hash | `hash(key) % N` | Even spread | Range queries scatter; changing N moves almost everything |
| Consistent hashing | Keys and shards on a ring | Adding a shard moves ~1/N of keys | Needs virtual nodes for balance |
| Directory | A lookup table key → shard | Flexible, can move tenants | The directory is a dependency to scale and cache |
| Geo | By region | Data near users, residency rules | Uneven regions |

### Choosing a shard key

- High **cardinality** and even traffic: `user_id`, `tenant_id`, `order_id`.
- Present in **most queries**, so each request hits one shard.
- Keeps data that's queried or updated together on the **same shard** (a tenant's rows together for B2B SaaS).
- Avoid monotonically increasing keys with range sharding, and low-cardinality keys like `country`.
- Hot keys (a celebrity, a giant tenant) may need their own shard or a key suffix.

### Consistent hashing

Hash both the **shards** and the **keys** onto a ring (say 0 to 2³²). Each key belongs to the first shard **clockwise**. Adding a shard takes keys only from its clockwise neighbour; removing one gives its keys to the next. Each physical shard gets many **virtual nodes** spread around the ring for an even split. Used by Cassandra, DynamoDB, Riak, memcached clients and load balancers.

### What sharding costs

- **Cross-shard queries** (scatter-gather) are slow; joins across shards need application work or denormalisation.
- **Cross-shard transactions** need two-phase commit or sagas.
- **Global unique IDs**: no single auto-increment. Use UUIDv7, ULID or Snowflake-style IDs (timestamp + machine + sequence).
- **Resharding** must move data online: double writes, backfill, verify, switch.
- Unique constraints across shards, backups, schema migrations and monitoring all multiply.

### Tools that help

Vitess (MySQL, used by YouTube and Slack), Citus (PostgreSQL), and distributed SQL databases that shard automatically: CockroachDB, YugabyteDB, TiDB, Google Spanner, Aurora Limitless. MongoDB, Cassandra and DynamoDB shard natively.
#pit
Sharding too early :: It adds permanent complexity. Exhaust indexes, caching, bigger hardware, replicas and partitioning first.
hash(key) % N :: Changing N remaps nearly every key. Use consistent hashing or a directory.
A shard key missing from common queries :: Every request becomes scatter-gather. Pick the key your main queries filter on.
Auto-increment IDs per shard :: IDs collide across shards. Use globally unique, ideally time-ordered IDs.
#iq
How would you scale a database that can't keep up? :: In order: tune queries and indexes, add pooling, cache hot reads, scale up, add read replicas, partition and archive, split domains into separate databases, and shard only when writes or data size exceed one primary.
What is sharding? :: Horizontally splitting data across several database servers by a shard key, so each server holds and serves a subset, scaling writes and storage beyond one machine.
How do you choose a shard key? :: High cardinality, even distribution of traffic, present in most queries so they target one shard, and grouping data that's used together, such as tenant_id for a SaaS product. Avoid hot and monotonically increasing keys.
What is consistent hashing and why is it used? :: Keys and nodes are hashed onto a ring and each key goes to the next node clockwise. Adding or removing a node only moves the keys next to it, about 1/N, instead of remapping almost everything as modulo hashing does. Virtual nodes even out the load.
What problems does sharding introduce? :: Cross-shard queries and joins, distributed transactions, globally unique IDs, rebalancing and resharding, uneven or hot shards, and more complex backups, migrations and monitoring.
How do you generate unique IDs across shards? :: UUIDs, preferably time-ordered UUIDv7 or ULIDs, or Snowflake-style 64-bit IDs combining a timestamp, a machine ID and a sequence, so IDs are unique and roughly sortable without coordination.
What is a hot shard and how do you fix it? :: A shard receiving far more traffic than others, because of a skewed key or a very large tenant. Fix it by splitting that key range, salting the key, giving the big tenant its own shard, or caching its reads.
Range or hash sharding? :: Range keeps related keys together and supports range scans but can create hot spots at the end of the range. Hash spreads load evenly but makes range queries hit every shard.
#take
- Shard last: indexes, cache, scale up, replicas, partitions first.
- Shard key: high cardinality, in most queries, even traffic.
- Consistent hashing moves ~1/N keys; use virtual nodes.
- Costs: scatter-gather, distributed transactions, global IDs, resharding.
#check
You add a fifth server to four that use hash(key) % 4. Roughly how many keys move? || 20% || 25% || *About 80% || None :: Almost every key's remainder changes. Consistent hashing would move about 20%.
Best shard key for a B2B SaaS app where every query is per company? || created_at || country || *tenant_id || email domain :: Each request stays on one shard.
Which should come before sharding? || Microservices || *Read replicas and caching || A NoSQL rewrite || Multi-region :: Cheaper steps go first.
#cards
Scaling ladder :: Tune, cache, scale up, replicas, partition, split, shard
Consistent hashing :: Ring; adding a node moves ~1/N keys
Good shard key :: High cardinality, in most queries
Global IDs :: UUIDv7, ULID, Snowflake
#play Modulo hashing versus consistent hashing
// How many keys move when we go from 4 to 5 servers?
const hash = s => {            // FNV-1a, then a mixing step so similar keys spread out
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
};
const keys = Array.from({ length: 20000 }, (_, i) => 'user:' + i);

// 1. hash(key) % N
const mod = n => k => hash(k) % n;
const movedMod = keys.filter(k => mod(4)(k) !== mod(5)(k)).length;

// 2. Consistent hashing with virtual nodes
function ring(servers, vnodes = 100) {
  const points = [];
  for (const s of servers) for (let v = 0; v < vnodes; v++) points.push([hash(s + '#' + v), s]);
  points.sort((a, b) => a[0] - b[0]);
  return k => { const h = hash(k); const p = points.find(x => x[0] >= h) || points[0]; return p[1]; };
}
const before = ring(['A', 'B', 'C', 'D']), after = ring(['A', 'B', 'C', 'D', 'E']);
const movedRing = keys.filter(k => before(k) !== after(k)).length;

console.log(`Modulo: ${(100 * movedMod / keys.length).toFixed(1)}% of keys moved`);
console.log(`Consistent hashing: ${(100 * movedRing / keys.length).toFixed(1)}% of keys moved`);
const load = {}; keys.forEach(k => load[after(k)] = (load[after(k)] || 0) + 1);
console.log('Keys per server after adding E:', load);

@@ dd-consist | Distributed transactions, sagas and the outbox pattern
#why
Once data lives in several databases or services, "how do you keep them consistent?" becomes the hardest question in a backend interview. Two-phase commit, sagas, idempotency and the transactional outbox are the expected vocabulary.
#model
Booking a holiday with **three separate shops** (flight, hotel, car) can't be one till receipt. Either you get all three shops to **promise, then confirm together** (two-phase commit), or you **book one at a time and cancel the earlier ones** if a later one fails (a saga). The second is how most real systems work, because shops don't like holding promises.
#body
### Two-phase commit (2PC)

1. **Prepare**: the coordinator asks every participant to get ready; each locks what it needs and votes yes or no.
2. **Commit**: if all said yes, the coordinator tells all to commit; otherwise to abort.

Problems: participants **hold locks** while waiting; if the coordinator dies after prepare, they're **blocked** until it recovers; latency adds up; many modern systems (message brokers, SaaS APIs) don't support XA transactions. Distributed SQL databases (Spanner, CockroachDB) use consensus-backed commits internally, which hides much of this.

### Sagas

A saga is a sequence of **local transactions**, each with a **compensating action** that undoes it.

```
Order created → Payment charged → Stock reserved → Shipment booked
                                    ✗ fails
                ← Refund payment ← Cancel order
```

- **Choreography**: each service reacts to events from the previous one. Simple for few steps; hard to follow as it grows.
- **Orchestration**: a coordinator (a workflow engine such as Temporal, AWS Step Functions or Camunda) tells each service what to do and handles failures. Easier to see and change.

Sagas give up isolation: other requests can see the intermediate state ("payment taken, stock not yet reserved"). Design states explicitly (PENDING, CONFIRMED, CANCELLED) and make compensations safe to retry.

### The dual-write problem

```
db.save(order)          // succeeds
broker.publish(event)   // fails → other services never hear about the order
```

Writing to a database **and** a message broker can't be atomic.

### Transactional outbox

1. In the **same database transaction**, write the order **and** a row in an `outbox` table.
2. A relay process (polling, or **change data capture** with Debezium) reads the outbox and publishes to Kafka or RabbitMQ, marking rows sent.
3. Publishing may repeat, so consumers must be **idempotent**.

The **inbox** pattern on the consumer side records processed message IDs to drop duplicates.

### Idempotency

- An **idempotency key** sent by the client (`Idempotency-Key` header) is stored with the result; a retry with the same key returns the stored result instead of charging twice.
- Natural idempotency: `UPDATE ... SET status = 'paid' WHERE id = 7` is safe to repeat; `balance = balance + 100` is not.
- Message delivery is usually **at least once**; exactly-once effects come from idempotent handling plus deduplication.

### Read models and CQRS

**CQRS** splits the write model from read models; events update denormalised views (search index, dashboards) asynchronously. Readers accept a little staleness in exchange for fast, tailored queries.
#pit
Publishing events outside the transaction :: The database commit and the publish can disagree. Use an outbox in the same transaction.
Non-idempotent consumers :: At-least-once delivery means duplicates. Store processed IDs or make updates idempotent.
Compensations that can fail silently :: A refund that errors leaves money taken. Retry compensations, alert on failures and keep the saga's state visible.
Using 2PC across microservices by default :: It couples services and blocks on failures. Prefer sagas unless you truly need atomicity across stores.
#iq
What is two-phase commit? :: A protocol where a coordinator first asks all participants to prepare and vote, then tells them all to commit if every vote is yes, or to abort otherwise, making a transaction atomic across several resources.
What are the problems with two-phase commit? :: Participants hold locks while waiting, a coordinator failure after prepare can block them, it adds latency, and many systems such as brokers and external APIs don't support it.
What is a saga? :: A long-running business transaction made of local transactions in each service, where each step has a compensating action to undo it if a later step fails.
Choreography or orchestration for sagas? :: Choreography lets services react to each other's events, which is simple for a few steps but hard to trace. Orchestration uses a central coordinator or workflow engine, which makes the flow explicit and easier to monitor and change.
What is the dual-write problem? :: Writing to two systems, such as a database and a message broker, can't be atomic, so one may succeed and the other fail, leaving them inconsistent.
Explain the transactional outbox pattern. :: Write the business change and an event row to an outbox table in the same database transaction. A separate relay or CDC process publishes outbox rows to the broker, retrying until sent, and consumers handle duplicates idempotently.
How do you make a payment API idempotent? :: Require an idempotency key from the client, store it with the request and the result under a unique constraint, and return the stored result for repeats with the same key instead of processing again.
What is CQRS? :: Command query responsibility segregation: separate models for writes and reads, with read models built from events or changes, often in different stores, accepting eventual consistency for faster, tailored queries.
#take
- 2PC: atomic but blocking and coupled.
- Sagas: local steps plus compensations.
- Outbox: event row in the same transaction, relay publishes.
- At-least-once delivery needs idempotent consumers.
- Idempotency keys stop double charges.
#check
An order is saved but the "order created" event is never published. Which pattern fixes this? || 2PC with the broker || *Transactional outbox || Read replicas || A bigger broker :: The event is written in the same transaction.
A saga's stock reservation fails after payment succeeded. What happens? || The database rolls back everything || *A compensating refund runs || Nothing || The payment is retried forever :: Each step has a compensating action.
Why must outbox consumers be idempotent? || Brokers lose messages || *Messages may be delivered more than once || Consumers run in parallel only || For speed :: The relay may publish a row twice.
#cards
2PC phases :: Prepare (vote), then commit or abort
Saga :: Local transactions + compensations
Outbox :: Event row in the same transaction; relay publishes
Idempotency key :: Same key, same result, no double charge

@@ dd-choose | Choosing a database: a decision guide
#why
"Which database would you use and why?" appears in almost every design round, and the answer is judged on reasoning. A short method based on data shape, access patterns, consistency and scale beats naming the trendiest database.
#model
Choosing a database is like **choosing a vehicle**. A car (PostgreSQL) does most trips well. You add a lorry (a warehouse) for heavy loads, a motorbike (Redis) for quick errands, and a train (Cassandra) for the same route at massive volume. Nobody buys a train to go to the shop.
#body
### Questions to ask

1. **Data shape**: tables with relationships, documents, key-value, graph, time series, vectors, files?
2. **Access patterns**: lookups by key, ad-hoc filters, joins, full-text search, aggregates over everything, traversals?
3. **Consistency**: must every read be current? Are multi-row transactions needed?
4. **Scale**: reads and writes per second, data size now and in three years, peak versus average.
5. **Latency and geography**: single region, multi-region, edge?
6. **Operations and team**: managed service available? What does the team already run well? Cost?

### Default answers

| Need | Good default |
|---|---|
| General application data, transactions, reporting | PostgreSQL (or MySQL) |
| Cache, sessions, rate limits, leaderboards | Redis |
| Flexible documents, read as a whole | MongoDB, or PostgreSQL JSONB |
| Massive write throughput, key-based queries | Cassandra, ScyllaDB, DynamoDB |
| Serverless, pay per request, AWS | DynamoDB |
| Full-text and faceted search | Elasticsearch, OpenSearch, Meilisearch |
| Analytics over billions of rows | ClickHouse, BigQuery, Snowflake, Redshift, DuckDB |
| Metrics and time series | Prometheus, TimescaleDB, InfluxDB |
| Relationship traversal | Neo4j, Neptune |
| Semantic search, RAG | pgvector, or a dedicated vector database |
| Files, images, backups | Object storage (S3), with metadata in a database |
| Global strong consistency at scale | Spanner, CockroachDB, YugabyteDB |
| Embedded, mobile, edge | SQLite |

### PostgreSQL goes far

JSONB with GIN indexes, full-text search, pgvector, partitioning, PostGIS for geospatial, logical replication, and extensions like TimescaleDB and Citus. Starting with PostgreSQL and adding specialised stores **when a measured need appears** is a strong, defensible default. In the 2025 Stack Overflow survey it was again the most used database among developers.

### How to say it in an interview

"Orders and payments need transactions and constraints, so **PostgreSQL**, with read replicas for the catalogue. Sessions and the cart go in **Redis** with TTLs. Product search goes to **Elasticsearch**, fed from PostgreSQL by change data capture. Click events go to **Kafka** then **ClickHouse** for analytics. If order volume outgrows one primary, I'd shard by `customer_id` with Citus."

Then name the trade-off you accepted and how you'd keep the stores in sync.

### Signs you chose wrong

Constant data duplication to work around missing joins, scans for everyday queries, application-level transactions everywhere, or a team fighting operational problems in a system nobody knows.
#pit
Choosing by popularity :: "Everyone uses MongoDB" isn't a reason. Tie the choice to data shape, access patterns and consistency.
Too many databases on day one :: Each store adds sync, backups, monitoring and on-call load. Add one when a measured need appears.
Ignoring the team :: A database nobody can operate is worse than a less ideal one the team knows.
Forgetting growth and peaks :: Size for peak traffic and three years of data, and say how you'd scale past it.
#iq
How do you choose a database for a new system? :: Look at the data shape, the access patterns, consistency and transaction needs, scale and growth, latency and regions, and what the team can operate. Default to a relational database and add specialised stores for proven needs.
Why is PostgreSQL a common default? :: It's reliable, ACID, feature-rich and extensible: JSONB, full-text search, pgvector, PostGIS, partitioning and extensions like TimescaleDB and Citus cover many needs before another system is required.
When would you add Redis to a system? :: For caching hot reads, sessions, rate limiting, leaderboards, counters, short-lived locks and simple queues, where in-memory speed matters and the data can be rebuilt from the source of truth.
When would you use object storage instead of a database? :: For large binary files like images, videos, documents and backups. Store the file in S3 or similar and keep its key and metadata in the database.
What is distributed SQL? :: Databases such as Spanner, CockroachDB, YugabyteDB and TiDB that keep SQL and ACID transactions while sharding and replicating automatically across nodes and regions.
Which databases would you use for an e-commerce platform? :: PostgreSQL for orders, payments, inventory and users; Redis for sessions, carts and caching; Elasticsearch for product search; object storage for images; and a warehouse such as ClickHouse or BigQuery for analytics, synced by change data capture.
#take
- Shape, access patterns, consistency, scale, latency, team.
- PostgreSQL first; specialise on measured needs.
- Redis, search, warehouse and object storage complement it.
- Say the trade-off and how the stores stay in sync.
#check
Product images for an online shop should be stored in? || PostgreSQL BYTEA || Redis || *Object storage, with keys in the database || Elasticsearch :: Databases aren't built for large binary files.
Which is the weakest reason to choose a database? || The access patterns || Consistency needs || *It's trending || The team already runs it well :: Popularity alone isn't a reason.
Which needs strong transactions most? || Click analytics || Search index || *Payments ledger || Cache :: Money needs atomic, consistent updates.
#cards
Default database :: PostgreSQL, specialise later
Cache and sessions :: Redis
Analytics at scale :: Columnar warehouse (ClickHouse, BigQuery)
Large files :: Object storage + metadata row

@@ dd-case | The database design interview: schema for a booking system
#why
"Design the database for X" (a ride app, a movie booking site, Instagram) is a standard round for backend and senior roles. Interviewers watch your process: requirements, entities, keys, constraints, indexes, concurrency and scale. This lesson works one example end to end.
#model
Design the database the way an **architect draws a house**: first ask who lives there and what they do every day, then sketch the rooms (entities) and doors (relationships), then check the busiest corridors (hot queries) are wide enough, and only then worry about building an extension (scaling).
#body
### The method

1. **Requirements**: main actions, numbers (users, writes per second, data size), consistency needs.
2. **Entities and relationships**: draw the ER diagram.
3. **Tables, keys and constraints**.
4. **Access patterns → indexes**.
5. **Concurrency**: where can two users collide?
6. **Scale and growth**: caching, partitioning, sharding, archiving.
7. **Trade-offs** you accepted.

### Example: movie ticket booking

**Requirements**: browse shows by city and date, see the seat map, book seats without double booking, pay within 10 minutes, cancel. Peak: a popular release with thousands trying to book the same show.

**Tables**

```sql
cities(id, name)
theatres(id, city_id → cities, name, address)
screens(id, theatre_id → theatres, name)
seats(id, screen_id → screens, row_label, seat_number, category,
      UNIQUE (screen_id, row_label, seat_number))
movies(id, title, duration_min, language, release_date)
shows(id, screen_id → screens, movie_id → movies, starts_at, base_price)
bookings(id, user_id → users, show_id → shows, status, total_amount,
         created_at, expires_at)           -- PENDING, CONFIRMED, CANCELLED, EXPIRED
booking_seats(booking_id → bookings, show_id, seat_id → seats, price,
              PRIMARY KEY (booking_id, seat_id))
payments(id, booking_id → bookings, provider_ref UNIQUE, amount, status, idempotency_key UNIQUE)
```

### Stopping double booking

The rule is "one active booking per show and seat". Enforce it **in the database**:

```sql
CREATE TABLE show_seats (
  show_id bigint, seat_id bigint,
  status text NOT NULL DEFAULT 'free',     -- free, held, booked
  booking_id bigint, held_until timestamptz,
  PRIMARY KEY (show_id, seat_id)
);

-- Hold seats atomically; succeeds only if every seat is free or its hold expired
UPDATE show_seats
SET status = 'held', booking_id = $1, held_until = now() + interval '10 minutes'
WHERE show_id = $2 AND seat_id = ANY($3)
  AND (status = 'free' OR (status = 'held' AND held_until < now()))
RETURNING seat_id;     -- fewer rows than requested → roll back and tell the user
```

- The conditional `UPDATE` is atomic per row and runs in one transaction, so two users can't both hold seat C7.
- Payment success flips `held` to `booked`; a job (or the condition above) releases expired holds.
- The payment webhook uses the **idempotency key** so retries don't double charge.

### Indexes from access patterns

| Query | Index |
|---|---|
| Shows in a city on a date | `shows(starts_at)` plus join via screens and theatres; or a denormalised `city_id` on shows with `(city_id, starts_at)` |
| Seat map for a show | Primary key `(show_id, seat_id)` on show_seats |
| A user's bookings | `bookings(user_id, created_at DESC)` |
| Expired holds | Partial index `ON show_seats(held_until) WHERE status = 'held'` |

### Scale

- Read traffic (browsing) is far larger than bookings: cache show listings and seat maps briefly (seconds), and serve from replicas.
- The hot spot is one show's seats during a big release: the row-level conditional update handles contention; a **virtual queue** in front limits concurrent bookers.
- Partition `bookings` by month; archive old shows.
- Shard by `city_id` or `theatre_id` if one primary can't take the writes; a show's seats then stay on one shard.

### Trade-offs to state

Seat holds add a little complexity but stop people losing seats at payment. Cached seat maps may be a few seconds old, but booking always checks the database. Strong consistency is kept for seats and payments; listings can be eventually consistent.

### Practise the same method on

URL shortener (key-value, base62 IDs, read-heavy cache), chat (messages partitioned by conversation and time), Instagram feed (fan-out on write versus read), ride hailing (geospatial index on driver locations in Redis or PostGIS), banking ledger (double-entry rows, immutable, sums per account).
#pit
Jumping to tables before requirements :: The schema follows the actions and numbers. Ask first.
Enforcing uniqueness only in application code :: Two servers check at the same time and both insert. Use a unique key or an atomic conditional update.
Designing without the hot queries :: List the top queries and design keys and indexes for them.
Forgetting the lifecycle :: Holds expire, bookings are cancelled, payments are retried. Model statuses and timestamps explicitly.
#iq
How do you approach a database design interview? :: Clarify requirements and scale, identify entities and relationships, define tables with keys and constraints, derive indexes from the main queries, handle concurrency on contended data, then discuss caching, partitioning, sharding and trade-offs.
How would you prevent double booking of a seat? :: Make (show_id, seat_id) a primary or unique key and claim seats with an atomic conditional update or insert inside a transaction, so only one request can change a free seat to held. Expire holds that aren't paid in time.
Why use a seat hold with an expiry? :: It reserves seats while the user pays, so they don't lose them at the last step, and releases them automatically if payment isn't completed, keeping seats available for others.
How would you model a payment so retries don't charge twice? :: Store an idempotency key with a unique constraint, and record the provider's reference uniquely too. A retried request or webhook with the same key returns the existing result instead of charging again.
How would you handle a huge spike for a popular show? :: Cache listings and seat maps briefly, put a virtual waiting queue in front of booking, keep seat claims as short atomic row updates, scale reads with replicas, and protect the database with rate limits.
How would you design the database for a URL shortener? :: A table mapping a short code, generated with base62 from a unique ID or random with a collision check, to the long URL, owner and expiry, with the code as primary key, heavy caching for reads and a separate store for click analytics.
How would you design a banking ledger? :: Double-entry bookkeeping: an immutable entries table where every transfer writes a debit and a matching credit in one transaction, balances computed or maintained from entries, strong consistency, idempotency keys and audit trails.
#take
- Requirements, entities, tables, indexes, concurrency, scale, trade-offs.
- Enforce business rules with keys and atomic updates.
- Model lifecycles with statuses and expiries.
- Indexes follow the hot queries.
- Strong consistency where money and seats are; caching elsewhere.
#check
Two users click "book" on seat C7 at the same moment. What prevents both succeeding? || Checking availability in the app first || *An atomic conditional update on (show_id, seat_id) || A cache || A bigger server :: The database enforces it per row.
Which index serves "my bookings, newest first"? || bookings(created_at) || *bookings(user_id, created_at DESC) || bookings(status) || bookings(total_amount) :: Equality on user, then the sort.
What should happen to held seats when payment never completes? || They stay held || *The hold expires and seats become free || The booking is confirmed || The show is cancelled :: Holds carry an expiry time.
#cards
Design steps :: Requirements, entities, tables, indexes, concurrency, scale
No double booking :: Unique (show, seat) + atomic conditional update
Seat hold :: Status held + held_until expiry
Ledger :: Double-entry, immutable rows
