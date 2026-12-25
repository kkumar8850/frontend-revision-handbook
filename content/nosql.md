@@ nq-cap | SQL or NoSQL, CAP and consistency models | viz=dbquorum
#why
"SQL or NoSQL for this system?" is asked in nearly every system design round, usually followed by CAP. Interviewers want a reasoned choice based on access patterns and consistency needs, not "NoSQL scales better".
#model
Picture a bank with **branches in two cities** and the phone line between them cut. Each branch can **keep serving** customers and risk the cities disagreeing (availability), or **refuse withdrawals** until the line is back (consistency). CAP is that choice, made only when the line is cut. When the line works, the trade-off is **speed versus freshness** (PACELC).
#body
### The four main NoSQL families

| Family | Data shape | Examples | Good at |
|---|---|---|---|
| Key-value | Key → opaque value | Redis, DynamoDB, Memcached | Sessions, caches, counters, lookups by key |
| Document | Key → JSON document | MongoDB, Couchbase, Firestore | Varied fields, nested objects read together |
| Wide-column | Partition key → sorted rows of columns | Cassandra, ScyllaDB, Bigtable, HBase | Huge write volumes, time series |
| Graph | Nodes and edges | Neo4j, Amazon Neptune | Relationships many hops deep |

Plus search engines (Elasticsearch, OpenSearch), time-series databases and vector databases.

### Choosing SQL or NoSQL

Choose **relational** when you need joins, ad-hoc queries, strong consistency, multi-row transactions and a stable schema: payments, orders, inventory. PostgreSQL also handles JSON, full-text search and moderate scale well.

Choose **NoSQL** when the access pattern is known and simple (get by key), the volume or write rate is beyond one server, the data shape varies, or you need very low latency at global scale: carts, sessions, feeds, IoT readings, leaderboards.

Many systems use **both** ("polyglot persistence"): PostgreSQL for orders, Redis for sessions, Elasticsearch for search.

### CAP

In a distributed system, when a **network partition** happens you must choose:

- **CP**: stay consistent and reject some requests (HBase, MongoDB with majority writes, etcd, ZooKeeper).
- **AP**: stay available and accept that replicas may disagree, then reconcile (Cassandra, DynamoDB by default, Riak, CouchDB).

"CA" isn't an option for a distributed system, because partitions will happen. **PACELC** adds: Else (no partition), choose **Latency** or **Consistency**.

### Consistency models

| Model | Guarantee |
|---|---|
| Strong (linearizable) | Every read sees the latest committed write |
| Read-your-writes | You always see your own updates |
| Monotonic reads | You never see an older value after a newer one |
| Causal | Effects are seen after their causes |
| Eventual | Replicas converge if writes stop |

### Quorums

With **N** replicas, a write waits for **W** acknowledgements and a read asks **R** replicas. If **R + W > N**, every read overlaps at least one replica with the latest write. Cassandra's `QUORUM` with N = 3 means W = 2, R = 2. `ONE` is faster but can return stale data.

### BASE

Basically available, soft state, eventually consistent: the NoSQL counterpart to ACID. Many NoSQL stores now offer transactions too (MongoDB multi-document, DynamoDB `TransactWriteItems`), with limits.
#pit
"NoSQL because it scales" :: PostgreSQL handles far more than most products need. Choose by access patterns, consistency and team skills.
Treating CAP as a permanent label :: Many databases are tunable per query. And CAP is only about behaviour during a partition.
Eventual consistency for money :: Balances and stock need strong consistency or careful conflict handling.
Ignoring query patterns in NoSQL :: Without joins, a schema built without knowing the queries forces scans or rewrites.
#iq
When would you choose NoSQL over SQL? :: When the access pattern is simple and known, such as lookups by key, the write volume or data size exceeds one server, the data shape varies a lot, or you need very low latency across regions. Choose SQL for joins, ad-hoc queries, multi-row transactions and strong consistency.
Explain the CAP theorem. :: When a network partition splits a distributed system, it can't be both fully consistent and fully available. It either rejects some requests to stay consistent (CP) or serves them and lets replicas diverge temporarily (AP).
Why is CA not a real choice? :: Partitions are a fact of networks, so a distributed system must decide what to do during one. CA only describes a single-node system.
What is PACELC? :: An extension of CAP: during a Partition choose Availability or Consistency; Else, in normal operation, choose Latency or Consistency. It explains why some systems serve slightly stale reads even when healthy.
What is eventual consistency? :: If no new writes arrive, all replicas eventually return the same value. In between, different replicas may return different values.
What does R + W > N mean? :: With N replicas, if writes wait for W acknowledgements and reads query R replicas, R + W > N guarantees the read set overlaps the latest write, so a quorum read sees it.
Name the main types of NoSQL databases. :: Key-value stores like Redis and DynamoDB, document stores like MongoDB, wide-column stores like Cassandra, and graph databases like Neo4j, plus search, time-series and vector databases.
What is polyglot persistence? :: Using several databases in one system, each for what it does best, such as PostgreSQL for orders, Redis for sessions and Elasticsearch for search, with care about keeping them in sync.
#take
- Choose by access pattern and consistency, not hype.
- CAP: during a partition, consistency or availability.
- PACELC: otherwise, latency or consistency.
- Quorum: R + W > N.
- Many systems use SQL and NoSQL together.
#check
N = 3 replicas. Which setting guarantees reads see the latest write? || W=1, R=1 || W=1, R=2 || *W=2, R=2 || W=3, R=0 :: 2 + 2 > 3, so the sets overlap.
During a partition, Cassandra by default keeps accepting writes on both sides. That makes it? || CP || *AP || CA || ACID :: Availability first, reconciled later.
Which is the strongest reason to choose PostgreSQL for an order system? || It's free || *Multi-row transactions and constraints || It has JSON || It's NoSQL :: Orders and payments need atomic, consistent updates.
#cards
CAP choice :: During a partition: consistency or availability
Quorum rule :: R + W > N
Eventual consistency :: Converges when writes stop
PACELC :: Else: latency or consistency
#play Quorum reads and writes
// N replicas. A write reaches W of them; a read asks R of them.
// Does the read always see the latest value?
function trial(N, W, R) {
  const replicas = Array(N).fill(1);              // everyone has version 1
  const pick = k => [...Array(N).keys()].sort(() => Math.random() - 0.5).slice(0, k);
  pick(W).forEach(i => replicas[i] = 2);           // write version 2 to W replicas
  const seen = Math.max(...pick(R).map(i => replicas[i]));
  return seen === 2;
}

function staleRate(N, W, R, runs = 10000) {
  let stale = 0;
  for (let i = 0; i < runs; i++) if (!trial(N, W, R)) stale++;
  return (100 * stale / runs).toFixed(1) + '% stale';
}

for (const [N, W, R] of [[3, 1, 1], [3, 1, 2], [3, 2, 2], [5, 3, 3], [5, 1, 1]]) {
  console.log(`N=${N} W=${W} R=${R}  R+W>N: ${R + W > N}  ->  ${staleRate(N, W, R)}`);
}

@@ nq-mongo | MongoDB: document modelling, indexes and aggregation
#why
MongoDB is the most popular NoSQL database and appears in MERN-stack, Node.js and backend interviews. Expect "embed or reference?", "how do you index this?", aggregation pipelines and when MongoDB is the wrong choice.
#model
A document database stores **one folder per thing**, with everything you usually read together **inside the folder**: the order, its line items and the delivery address. A relational database files each sheet in its own cabinet and staples them together at read time. Folders are fast to read whole, but awkward when one sheet belongs in many folders.
#body
### Documents and collections

```js
// orders collection
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),
  status: "paid",
  items: [ { sku: "TSHIRT-M", qty: 2, price: 499 } ],
  shipping: { city: "Pune", pin: "411001" },
  createdAt: ISODate("2026-12-25T10:00:00Z")
}
```

BSON documents up to **16 MB**, flexible fields, `_id` primary key (ObjectId by default, roughly time-ordered).

### Embed or reference?

| Embed when | Reference when |
|---|---|
| Data is read together (order and its items) | Data is shared by many parents (a product in many orders) |
| One-to-few, bounded | One-to-many unbounded (a user's millions of events) |
| Child has no life of its own | Child is queried on its own or updated often |

Patterns: **extended reference** (copy the few fields you display, like the product name, into the order), **bucket** (group time-series readings per hour), **subset** (embed the 10 latest reviews, store the rest separately), **computed** (keep running totals). Model for your **queries**, not for normal forms.

### Indexes

```js
db.orders.createIndex({ userId: 1, createdAt: -1 })   // compound: equality, then sort
db.users.createIndex({ email: 1 }, { unique: true })
db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })   // TTL
db.products.createIndex({ name: "text" })
```

The **ESR rule** for compound indexes: **E**quality fields first, then **S**ort, then **R**ange. Check with `.explain("executionStats")`: `IXSCAN` is good, `COLLSCAN` on a big collection is not; compare `totalDocsExamined` with `nReturned`.

### Aggregation pipeline

```js
db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-12-01") } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.sku", units: { $sum: "$items.qty" } } },
  { $sort: { units: -1 } },
  { $limit: 10 }
])
```

Stages pass documents along like a Unix pipe. `$match` early so indexes apply. `$lookup` performs a left outer join, but heavy use is a sign the data might be relational.

### Consistency and transactions

- A **replica set** has one primary and secondaries with automatic election.
- **Write concern** `w: "majority"` waits for a majority; **read concern** `majority` reads only majority-committed data. `readPreference: secondary` can return stale data.
- Single-document writes are atomic. **Multi-document transactions** exist (4.0+) but cost more; good modelling makes them rare.

### Sharding

Data is split by a **shard key** across shards; `mongos` routes queries. Pick a key with high cardinality that spreads writes and appears in most queries. A monotonically increasing key (like a timestamp) sends all inserts to one shard; **hashed** keys spread them but turn range queries into scatter-gather.

### When not to use MongoDB

Highly relational data with many joins, strict multi-entity transactions (ledgers), and heavy ad-hoc analytics.
#pit
Modelling MongoDB like SQL tables :: Normalising everything and joining with $lookup loses MongoDB's advantage. Embed what is read together.
Unbounded arrays :: Pushing every comment or event into one document hits the 16 MB limit and slows updates. Reference or bucket instead.
A monotonically increasing shard key :: Every insert lands on the last shard. Use a hashed or compound key.
Reading from secondaries and expecting fresh data :: Secondaries lag. Read from the primary or use causal consistency sessions where freshness matters.
#iq
When would you embed and when would you reference in MongoDB? :: Embed data that is read together, owned by the parent and bounded in size, like an order's items. Reference data that is shared, unbounded, updated on its own or queried separately, like products or a user's events.
What is the ESR rule? :: For compound indexes, put fields used for Equality first, then fields used to Sort, then fields used in Range filters, so the index can both filter and return results in order.
What is the aggregation pipeline? :: A sequence of stages, such as $match, $group, $sort, $project, $unwind and $lookup, each transforming the documents from the previous stage, used for reporting and transformations inside MongoDB.
Does MongoDB support transactions? :: Yes. Single-document operations are always atomic, and since 4.0 multi-document ACID transactions are supported on replica sets and later sharded clusters, though they are slower and should be the exception.
What are write concern and read concern? :: Write concern sets how many replica set members must acknowledge a write, such as w: majority. Read concern sets which data a read may see, such as only majority-committed data. Together they control durability and consistency.
How do you choose a shard key? :: High cardinality, even distribution of writes, and present in most queries so they target one shard. Avoid monotonically increasing keys unless hashed, and remember a hashed key makes range queries scatter.
What is a TTL index? :: An index on a date field with expireAfterSeconds; a background task deletes documents once they are older than that, useful for sessions and temporary data.
When is MongoDB a poor choice? :: When data is highly relational with many joins, when strong multi-entity transactions are central like a bank ledger, or when most work is ad-hoc analytical queries across collections.
#take
- Model for your queries: embed what is read together.
- Avoid unbounded arrays; use patterns like bucket and subset.
- Compound indexes follow ESR.
- Majority write and read concerns for safety.
- Shard key: high cardinality, even writes, in queries.
#check
A blog post has thousands of comments that grow forever. How do you store them? || Embed all comments in the post || *A separate comments collection referencing the post || One document per site || In the post's title field :: Unbounded arrays hit the 16 MB limit.
Index order for find({status:"paid"}).sort({createdAt:-1}) with a price range filter? || price, createdAt, status || *status, createdAt, price || createdAt, price, status || Any order :: Equality, sort, range.
What does a COLLSCAN in explain() mean? || The index was used || *Every document was scanned || The query was cached || A shard was skipped :: Add an index that matches the filter.
#cards
Document size limit :: 16 MB
ESR rule :: Equality, Sort, Range
$lookup :: Left outer join in a pipeline
Safe writes :: w: "majority"

@@ nq-redis | Redis: data structures, caching patterns and persistence
#why
Redis is in almost every backend stack, and interviews ask beyond "it's a cache": which data structure for a leaderboard or a rate limiter, cache-aside versus write-through, eviction policies, persistence and what happens when the cache goes down.
#model
Redis is a **whiteboard next to your desk**: everything is in memory, so reading it is instant, and it holds not just notes but **ready-made shapes**: lists, sets, scoreboards and counters. The catch: a whiteboard is small and can be wiped, so the **filing cabinet (your database) stays the source of truth**.
#body
### Data structures and their uses

| Type | Commands | Use |
|---|---|---|
| String | `SET`, `GET`, `INCR`, `SETEX` | Cache entries, counters, flags |
| Hash | `HSET`, `HGET`, `HINCRBY` | An object's fields (a user profile) |
| List | `LPUSH`, `RPOP`, `BLPOP`, `LTRIM` | Queues, latest-N feeds |
| Set | `SADD`, `SISMEMBER`, `SINTER` | Unique visitors, tags, friends in common |
| Sorted set | `ZADD`, `ZINCRBY`, `ZREVRANGE`, `ZRANK` | Leaderboards, priority queues, time-ordered items |
| Stream | `XADD`, `XREADGROUP` | Event logs with consumer groups |
| HyperLogLog | `PFADD`, `PFCOUNT` | Approximate unique counts in 12 KB |
| Bitmap, geo | `SETBIT`, `GEOADD`, `GEOSEARCH` | Daily active flags, nearby places |

Commands are **atomic**: Redis executes them one at a time on a single main thread, so `INCR` never loses an update. `MULTI/EXEC` groups commands; **Lua scripts** run several steps atomically.

### Caching patterns

- **Cache-aside (lazy loading)**: read from Redis; on a miss, read the database and `SET key value EX 300`. On update, write the database and **delete** the key. The most common pattern.
- **Write-through**: write to the cache and database together; reads are always warm, writes slower.
- **Write-behind**: write to the cache, flush to the database later; fast but risks losing writes.
- Always set a **TTL** (with a little random jitter) so stale data heals itself.

### Cache problems

| Problem | What happens | Fix |
|---|---|---|
| Stampede (thundering herd) | A hot key expires; thousands of requests hit the database at once | A lock or single-flight per key, early refresh, jittered TTLs |
| Penetration | Requests for keys that don't exist always miss | Cache the "not found" briefly, Bloom filter |
| Avalanche | Many keys expire together, or Redis goes down | Jitter TTLs, replicas, fall back gracefully, rate-limit the database |
| Stale data | Cache keeps an old value after an update | Delete on write, short TTLs, versioned keys |

### Eviction

`maxmemory` caps memory; `maxmemory-policy` decides what goes: `allkeys-lru` or `allkeys-lfu` for a pure cache, `volatile-ttl` or `volatile-lru` when some keys must stay, `noeviction` (writes fail) for data you can't lose.

### Persistence

- **RDB**: point-in-time snapshots; compact, fast restarts, can lose minutes of writes.
- **AOF**: append every write; `appendfsync everysec` loses at most about a second.
- Use both for durability, or none for a pure cache.

### High availability and scale

- **Replication** with **Sentinel** for automatic failover.
- **Redis Cluster** splits keys across **16,384 hash slots** over several primaries; multi-key commands need keys in the same slot (`{user:42}:cart` hash tags).
- Managed: ElastiCache, MemoryDB, Upstash, Redis Cloud. Valkey is the open-source fork many providers now run.

### Classic interview designs

- **Rate limiter**: `INCR` a key per user per window with `EXPIRE`, or a sorted set of timestamps for a sliding window.
- **Leaderboard**: `ZINCRBY board 10 user:42`, `ZREVRANGE board 0 9 WITHSCORES`, `ZREVRANK`.
- **Distributed lock**: `SET lock:job NX PX 30000` with a unique value, release with a Lua check-and-delete. For strict correctness, use fencing tokens or a consensus system.
- **Session store**: hash per session with a TTL.
#pit
Treating Redis as the only copy of important data :: Memory can be wiped and async replication loses writes on failover. Keep a durable source of truth.
Using KEYS * in production :: It blocks the single thread while scanning every key. Use SCAN.
No TTLs :: Memory fills, eviction starts dropping keys you needed, and stale values live forever.
Huge values or big collections :: One 50 MB key or a million-element set blocks Redis while it's read or deleted. Split it; use UNLINK.
#iq
Why is Redis fast? :: Data lives in memory, it uses efficient data structures, and a single main thread executes commands without locking, with I/O multiplexing to handle many clients.
Explain the cache-aside pattern. :: The app reads the cache first; on a miss it reads the database and stores the result with a TTL. On writes it updates the database and deletes the cached key so the next read reloads it.
What is a cache stampede and how do you prevent it? :: When a popular key expires, many requests miss at once and overload the database. Prevent it with a per-key lock or single-flight so one request rebuilds the value, early background refresh and jittered TTLs.
Which Redis data structure would you use for a leaderboard? :: A sorted set: ZINCRBY to update scores, ZREVRANGE with WITHSCORES for the top N and ZREVRANK for a user's position, all in O(log n).
How would you build a rate limiter with Redis? :: Fixed window: INCR a key like rate:user:minute and set EXPIRE on first use, rejecting above the limit. Sliding window: a sorted set of request timestamps, trimming old ones with ZREMRANGEBYSCORE and counting with ZCARD, in a Lua script for atomicity.
What are RDB and AOF? :: RDB writes periodic snapshots, compact and fast to restore but may lose recent writes. AOF logs every write, more durable with fsync every second, but larger. They can be combined.
What eviction policies does Redis have? :: noeviction, allkeys-lru, allkeys-lfu, allkeys-random, and volatile versions that only evict keys with a TTL, plus volatile-ttl. A pure cache usually uses allkeys-lru or allkeys-lfu.
How does Redis Cluster distribute data? :: Keys are hashed into 16,384 slots spread across primaries, each with replicas. Clients route by slot. Multi-key operations need all keys in one slot, which hash tags like {user:42} make possible.
How do you implement a distributed lock with Redis? :: SET key unique-value NX PX ttl to acquire, and release with a Lua script that deletes only if the value still matches. For strict safety add fencing tokens checked by the resource, or use a consensus store.
#take
- Pick the structure: sorted sets for rankings, sets for uniques, streams for events.
- Cache-aside with TTLs; delete on write.
- Guard against stampede, penetration and avalanche.
- RDB snapshots, AOF log; eviction for caches.
- The database stays the source of truth.
#check
Best structure for a top-10 game leaderboard? || List || Hash || *Sorted set || HyperLogLog :: Ordered by score with O(log n) updates.
A hot key expires and the database is flooded. This is called? || Cache penetration || *Cache stampede || Eviction || Split brain :: Rebuild with one request per key.
Which command should replace KEYS * in production? || FLUSHALL || *SCAN || MONITOR || DEBUG :: SCAN iterates without blocking.
#cards
Leaderboard :: Sorted set: ZINCRBY, ZREVRANGE
Cache-aside :: Miss → DB → SET with TTL; delete on write
Stampede fix :: Single-flight lock, jittered TTL
Redis Cluster :: 16,384 hash slots

@@ nq-wide | Cassandra and DynamoDB: query-first modelling
#why
Cassandra and DynamoDB power feeds, messaging, IoT and shopping carts at huge scale. Interviews test whether you can design tables from access patterns, pick partition keys that avoid hot spots and explain the trade-offs of tunable consistency.
#model
These databases are **post office sorting halls**. The **partition key** is the street name: it decides which hall (node) gets the letter. Inside a street, letters are kept **sorted by house number** (the sort or clustering key). Finding all letters for one street, in order, is instant. "All letters with a red stamp, anywhere" means **visiting every hall**.
#body
### Keys

| Concept | Cassandra | DynamoDB |
|---|---|---|
| Decides the node | Partition key | Partition key (hash key) |
| Orders rows within a partition | Clustering columns | Sort key (range key) |
| Together | Primary key | Primary key |

```sql
-- Cassandra (CQL): messages for a chat, newest first
CREATE TABLE messages_by_chat (
  chat_id uuid, sent_at timeuuid, sender text, body text,
  PRIMARY KEY ((chat_id), sent_at)
) WITH CLUSTERING ORDER BY (sent_at DESC);
```

### Query-first design

1. List every **access pattern** ("latest 50 messages in a chat", "chats for a user").
2. Design **one table per query** (Cassandra) or overload one table with generic keys (DynamoDB **single-table design**: `PK = USER#42`, `SK = ORDER#2026-12-25#981`).
3. **Denormalise**: write the same data to several tables. Writes are cheap; scans and joins don't exist.

### Partition keys and hot spots

- A good key has **high cardinality** and spreads traffic evenly: user_id, device_id.
- Bad: `status`, `country`, today's date (every write today hits one partition).
- Big partitions hurt (Cassandra: keep under about 100 MB; DynamoDB: a partition serves about 3,000 reads and 1,000 writes per second). Add a **bucket**: `(sensor_id, day)` instead of `sensor_id`.

### Cassandra architecture

- **Leaderless ring**: every node is equal; consistent hashing with virtual nodes places data; replication factor (RF) copies per data centre.
- Writes go to a commit log and memtable, flushed to **SSTables** (an LSM tree); compaction merges them.
- **Tunable consistency** per query: `ONE`, `QUORUM`, `LOCAL_QUORUM`, `ALL`. `LOCAL_QUORUM` writes and reads give strong consistency within a data centre.
- Conflicts resolve by **last write wins** on timestamps. Deletes write **tombstones**, which slow reads until compaction removes them.
- Lightweight transactions (`IF NOT EXISTS`) use Paxos and are slow; use sparingly.

### DynamoDB specifics

- Fully managed, single-digit millisecond latency, on-demand or provisioned capacity.
- **GSI** (global secondary index): a different partition and sort key, eventually consistent, its own capacity. **LSI**: same partition key, different sort key, created with the table.
- Reads are eventually consistent by default; strongly consistent reads cost double and aren't available on GSIs.
- **Query** reads one partition by key (cheap); **Scan** reads the whole table (expensive).
- Item limit 400 KB; conditional writes for optimistic locking; TTL; Streams for change data capture; transactions across up to 100 items.

### When they fit

Huge write volumes, predictable queries by key, global availability, time series and event data. They don't fit ad-hoc analytics, many-to-many relationships queried in many ways, or strict multi-row transactions.
#pit
Designing tables before listing queries :: You'll end up needing scans or ALLOW FILTERING. List access patterns first.
Low-cardinality partition keys :: A key like status or date creates hot partitions. Use high-cardinality keys and bucket by time.
Lots of deletes in Cassandra :: Tombstones pile up and reads slow or fail. Model with TTLs and time buckets you can drop.
Using Scan for normal requests in DynamoDB :: Scans read every item and burn capacity. Add a GSI for the access pattern.
#iq
What is the difference between a partition key and a clustering or sort key? :: The partition key is hashed to decide which node stores the data and must be given in queries. The clustering or sort key orders rows inside the partition, allowing range queries and sorted results within it.
What is query-first data modelling? :: Listing the application's access patterns first and designing tables so each query reads one partition, duplicating data across tables as needed, because joins and efficient ad-hoc queries aren't available.
What is a hot partition and how do you avoid it? :: A partition getting far more traffic than others, such as a key on today's date. Avoid it with high-cardinality keys, adding a bucket or shard suffix to the key, and spreading writes evenly.
How does Cassandra achieve high availability? :: Leaderless replication: every node can accept reads and writes, data is replicated to several nodes and data centres, and tunable consistency like LOCAL_QUORUM lets requests succeed while some nodes are down.
What are tombstones in Cassandra? :: Markers written for deletes and expired data. Reads must skip them until compaction removes them after gc_grace_seconds, so many tombstones make reads slow or fail.
What is single-table design in DynamoDB? :: Storing several entity types in one table with generic partition and sort keys, such as USER#42 and ORDER#2026-12-25, so related items are fetched in one Query. GSIs serve the other access patterns.
What is the difference between a GSI and an LSI? :: A global secondary index has its own partition and sort keys, can be added any time, is eventually consistent and has separate capacity. A local secondary index keeps the table's partition key with a different sort key and must be created with the table.
When would you choose Cassandra or DynamoDB over PostgreSQL? :: For very high write throughput, data larger than one server, simple key-based access patterns and multi-region availability, accepting no joins, limited transactions and query-first modelling.
#take
- Partition key picks the node; sort key orders within it.
- List queries first; one table per query or single-table design.
- High-cardinality keys, time buckets, no hot partitions.
- Cassandra: leaderless, tunable consistency, tombstones.
- DynamoDB: Query not Scan, GSIs for other patterns.
#check
A sensor writes every second for years. Best Cassandra partition key? || sensor_id || reading_time || *(sensor_id, day) || country :: Bucketing by day keeps partitions bounded.
Which DynamoDB operation should normal requests avoid? || Query || GetItem || *Scan || PutItem :: Scan reads the whole table.
What consistency level gives strong consistency within one Cassandra data centre? || ONE || ANY || *LOCAL_QUORUM for reads and writes || TWO :: Quorum reads and writes overlap.
#cards
Partition key :: Decides which node stores the data
Clustering/sort key :: Orders rows inside a partition
Tombstone :: Delete marker; slows reads until compaction
GSI :: Different keys, eventually consistent, add anytime

@@ nq-search | Elasticsearch and full-text search
#why
"How would you build search for this product?" comes up in e-commerce, content and logging interviews. You need to explain inverted indexes, analysers, relevance scoring and why search engines sit beside the main database rather than replacing it.
#model
An inverted index is the **index at the back of a cookbook**: for each word, the pages where it appears. To find "paneer tikka" you look up both words and take pages in both lists, **best match first**. A database scanning every recipe for the text "paneer" is reading the whole book for every question.
#body
### Inverted index

Documents are split into **terms**; the index maps each term to the documents (and positions) containing it. Queries look up terms and combine the lists.

### Analysis

An **analyser** turns text into terms at index and query time:

1. Character filters (strip HTML).
2. **Tokeniser** (split on whitespace and punctuation).
3. Token filters: lowercase, stop words, **stemming** ("running" → "run"), synonyms, n-grams for autocomplete.

Use a `text` field for full-text search and a `keyword` field for exact filters, sorting and aggregations (status, category, email).

### Relevance

**BM25** scores documents by how often a term appears (term frequency, with diminishing returns), how rare it is across all documents (inverse document frequency) and field length. Boost fields (`title^3`), use `bool` queries with `must`, `should`, `filter` (filters don't score and are cached), and function scores for recency or popularity.

```json
{ "query": { "bool": {
    "must":   { "multi_match": { "query": "paneer tikka", "fields": ["title^3", "body"] } },
    "filter": [ { "term": { "status": "published" } }, { "range": { "price": { "lte": 500 } } } ]
} } }
```

### Architecture

- An **index** is split into **primary shards**, each with **replicas**, spread across nodes. Shard count is fixed at creation (reindex to change it).
- **Near real time**: new documents become searchable after a refresh (default about 1 second).
- Writes are durable through a translog; segments are merged in the background.
- Aggregations power facets ("brand (24)", price ranges).
- OpenSearch is the open-source fork; managed services exist for both.

### Keeping it in sync with the database

The database stays the **source of truth**. Sync through:

- Dual writes from the app (simple, but can drift if one write fails).
- **Change data capture**: Debezium reads the database log into Kafka, a consumer updates the index.
- Periodic reindex jobs, with an alias swap for zero-downtime reindexing.

### Alternatives

- **PostgreSQL full-text search** (`tsvector`, GIN index) and `pg_trgm` for fuzzy matching: enough for many products, no extra system.
- Meilisearch, Typesense, Algolia for product search with typo tolerance out of the box.
- **Hybrid search**: combine BM25 with vector similarity for semantic results.

### Other uses

Log analytics (the ELK/Elastic stack), observability, security analytics.
#pit
Using Elasticsearch as the primary database :: It isn't transactional and can lose acknowledged writes in some failure cases. Keep a source of truth and reindex from it.
Mapping everything as text :: You can't sort or aggregate efficiently on analysed text. Use keyword sub-fields for exact values.
Too many small shards :: Each shard costs memory and threads. Size shards in the tens of gigabytes.
Deep pagination with from/size :: It gets slower and is capped by default. Use search_after or point-in-time.
#iq
What is an inverted index? :: A map from each term to the list of documents, and positions, that contain it, so a search looks up the query terms directly instead of scanning every document.
What does an analyser do in Elasticsearch? :: It converts text into searchable terms through character filters, a tokeniser and token filters such as lowercasing, stop words, stemming and synonyms, at both index and query time.
What is the difference between text and keyword fields? :: Text fields are analysed for full-text search. Keyword fields store the exact value for filtering, sorting and aggregations.
How does Elasticsearch rank results? :: By default with BM25, which weighs term frequency with diminishing returns, inverse document frequency and field length, adjusted by field boosts and function scores.
How do you keep Elasticsearch in sync with your database? :: Treat the database as the source of truth and sync with change data capture, for example Debezium and Kafka, or with application writes plus periodic reindexing through an alias swap.
Why not just use LIKE '%term%' in SQL? :: It can't use a B-tree index, scans every row, and has no stemming, ranking or typo tolerance. Full-text indexes or a search engine solve all three.
What are shards and replicas in Elasticsearch? :: An index is split into primary shards spread across nodes for scale, and each shard has replica copies for availability and read throughput. The primary shard count is fixed at index creation.
#take
- Inverted index: term → documents.
- Analysers: tokenise, lowercase, stem.
- text for search, keyword for filters and sorting.
- BM25 relevance; filters don't score.
- Database is the source of truth; sync with CDC.
#check
Which field type should you use for sorting by status? || text || *keyword || nested || completion :: Analysed text can't sort efficiently.
"Running shoes" matches a document about "run shoe". Which step makes that happen? || Sharding || *Stemming in the analyser || Replicas || Refresh interval :: Stemming reduces words to their root.
A new product doesn't appear in search for a second after indexing. Why? || A bug || *Near-real-time refresh || Replication lag in PostgreSQL || The shard is full :: Documents appear after the next refresh.
#cards
Inverted index :: Term → list of documents
Analyser steps :: Char filters, tokeniser, token filters
BM25 :: TF with saturation × IDF × length norm
Sync search :: Database as truth, CDC into the index
