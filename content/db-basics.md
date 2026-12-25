@@ dbf-model | Relational model, keys and normalisation
#why
Almost every backend, data and full-stack interview has a database question, and most start here: "What is a primary key?", "Explain normalisation", "When would you denormalise?". A clean answer shows you can design tables that stay correct as the data grows.
#model
A relational database is a set of **spreadsheets that point at each other**. Each table holds one kind of thing, each row one instance, and a **key** is the row's name tag. Instead of copying a customer's address into every order, the order keeps the customer's tag, so the address lives in **one place** and can't disagree with itself.
#body
### Tables, rows and keys

| Term | Meaning | Example |
|---|---|---|
| Primary key | Uniquely identifies a row, never NULL | `users.id` |
| Candidate key | Any column set that could be the primary key | `users.email` |
| Natural key | A key with real-world meaning | email, ISBN, PAN number |
| Surrogate key | A generated key with no meaning | auto-increment id, UUID |
| Foreign key | A column that references another table's key | `orders.user_id → users.id` |
| Composite key | A key made of several columns | `(order_id, product_id)` in `order_items` |

Surrogate keys are the usual choice because natural keys change (people change emails). Keep a **UNIQUE** constraint on the natural key as well.

### Relationships

- **One to many**: a user has many orders. Put the foreign key on the "many" side (`orders.user_id`).
- **Many to many**: students and courses. Use a **junction table** `enrollments(student_id, course_id)` with a composite primary key.
- **One to one**: a user and their profile. Same primary key in both tables, or a unique foreign key.

### Constraints keep data honest

`NOT NULL`, `UNIQUE`, `CHECK (price >= 0)`, `FOREIGN KEY ... ON DELETE CASCADE | RESTRICT | SET NULL`. Constraints in the database protect you from every app, script and intern that writes to it, not only the one with validation code.

### Normalisation

Normalisation removes duplicated facts so that an update happens in one place.

| Form | Rule | Breaks it |
|---|---|---|
| 1NF | Atomic values, no repeating groups | `phones = '98…, 99…'` in one column |
| 2NF | 1NF, and every non-key column depends on the **whole** key | `order_items(order_id, product_id, product_name)`: name depends on product only |
| 3NF | 2NF, and no non-key column depends on another non-key column | `employees(id, dept_id, dept_name)`: dept_name depends on dept_id |
| BCNF | Every determinant is a candidate key | Rare edge cases of 3NF |

"The key, the whole key and nothing but the key" sums up 1NF to 3NF.

### The anomalies normalisation prevents

- **Update anomaly**: the department name is stored in 500 employee rows and one update misses a row.
- **Insert anomaly**: you can't add a department until it has an employee.
- **Delete anomaly**: deleting the last employee deletes the department's only record.

### When to denormalise

Denormalise on purpose, for reads that are too slow with joins: a cached `order_total`, a `comment_count` on posts, a reporting table. Keep the normalised data as the source of truth and update the copy in the same transaction, with a trigger or a background job. Analytics warehouses use **star schemas** (a fact table surrounded by dimension tables) because they are read far more than written.
#pit
Using a natural key as the primary key :: Emails, phone numbers and usernames change. Use a surrogate key and a UNIQUE constraint on the natural one.
Storing lists in a column :: A comma-separated column can't be indexed, joined or constrained. Use a child table.
Skipping foreign keys "for speed" :: Orphaned rows appear and nobody notices for months. The cost of a foreign key check is tiny compared to cleaning bad data.
Denormalising before measuring :: Most joins on indexed keys are fast. Denormalise only a query you have measured, and keep one source of truth.
#iq
What is the difference between a primary key and a unique key? :: Both enforce uniqueness. A table has one primary key and it can't be NULL; it identifies the row and is what foreign keys usually reference. A table can have many unique keys, and in most databases they allow NULLs.
What is a foreign key? :: A column, or set of columns, whose values must exist as a key in another table. It enforces referential integrity, and its ON DELETE rule decides what happens to children when the parent row is deleted.
Surrogate or natural primary key? :: Usually surrogate, such as an auto-increment integer or a UUID, because natural values change and can be long. Keep a unique constraint on the natural key so duplicates are still rejected.
How do you model a many-to-many relationship? :: With a junction table holding the two foreign keys, for example enrollments(student_id, course_id), with a composite primary key or a unique constraint on the pair. Extra facts about the relationship, such as the enrollment date, go in that table.
Explain 1NF, 2NF and 3NF. :: 1NF: atomic values and no repeating groups. 2NF: no column depends on only part of a composite key. 3NF: no column depends on another non-key column. Together: every column depends on the key, the whole key and nothing but the key.
What anomalies does normalisation prevent? :: Update anomalies, where a fact stored in many rows is changed in only some; insert anomalies, where you can't record a fact without an unrelated one; and delete anomalies, where removing a row loses a fact you wanted to keep.
When would you denormalise? :: When a read path is measured to be too slow and joins or aggregates are the cause, for example counters, totals or reporting tables. Keep the normalised tables as the source of truth and keep the copy updated in the same transaction or by a reliable job.
What is a star schema? :: A warehouse design with a central fact table of events or measurements, such as sales, and dimension tables around it, such as date, product and store. It is denormalised on purpose so analytical queries need few joins.
#take
- Surrogate primary key, unique natural key.
- Foreign keys and constraints protect data from every writer.
- Normalise to 3NF by default.
- Denormalise measured hot paths, with one source of truth.
#check
order_items(order_id, product_id, product_name, qty) with key (order_id, product_id). Which normal form does it break? || 1NF || *2NF || 3NF || None :: product_name depends only on product_id, part of the key.
Where does the foreign key go in a one-to-many relationship between users and orders? || users.order_id || *orders.user_id || A junction table || Both tables :: The "many" side holds the reference.
Which is the best primary key for a users table? || The email || The phone number || *An auto-generated id, with email UNIQUE || The full name :: Natural keys change; keep them unique instead.
#cards
Primary key :: Unique, not NULL, one per table
Junction table :: Models many-to-many with two foreign keys
3NF in one line :: The key, the whole key and nothing but the key
Update anomaly :: A fact stored twice, changed once

@@ dbf-acid | Transactions, ACID and isolation levels
#why
"What does ACID mean?" and "What isolation level would you use?" are the most common database questions after joins. Senior rounds go further: dirty reads, lost updates, phantoms and how to stop two users booking the same seat.
#model
A transaction is a **shopping basket at the till**: everything in it is paid for together or nothing is. Isolation decides **how much you can see of other shoppers' baskets** while they're still queueing. Seeing nothing is safest but makes people wait; seeing more is faster but you may act on something that never happens.
#body
### ACID

| Letter | Promise | How databases keep it |
|---|---|---|
| Atomicity | All statements commit or none do | Undo log, rollback |
| Consistency | Constraints hold before and after | Constraints, triggers, your own rules |
| Isolation | Concurrent transactions don't corrupt each other | Locks or MVCC snapshots |
| Durability | A committed change survives a crash | Write-ahead log (WAL) flushed to disk |

```sql
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;          -- or ROLLBACK if anything failed
```

### The read anomalies

- **Dirty read**: you read a row another transaction changed but hasn't committed. It rolls back; you acted on a value that never existed.
- **Non-repeatable read**: you read a row twice in one transaction and get different values, because someone committed in between.
- **Phantom read**: you run the same range query twice and new rows appear.
- **Lost update**: two transactions read the same value, both add to it and write back; one change disappears.
- **Write skew**: two transactions each check a rule ("at least one doctor on call"), both pass, both change different rows, and together they break the rule.

### Isolation levels (SQL standard)

| Level | Dirty read | Non-repeatable read | Phantom |
|---|---|---|---|
| Read uncommitted | Possible | Possible | Possible |
| Read committed | No | Possible | Possible |
| Repeatable read | No | No | Possible (standard) |
| Serializable | No | No | No |

Defaults: **PostgreSQL and Oracle: Read committed. MySQL InnoDB: Repeatable read.** In PostgreSQL, repeatable read is a full snapshot, so phantoms don't appear; InnoDB uses next-key locks to stop phantoms for locking reads. Only **serializable** stops write skew.

### Stopping lost updates

```sql
-- 1. Atomic update: let the database do the arithmetic
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;

-- 2. Pessimistic lock: block others until I commit
SELECT stock FROM products WHERE id = 7 FOR UPDATE;

-- 3. Optimistic lock: fail if someone changed it
UPDATE products SET stock = 4, version = version + 1
WHERE id = 7 AND version = 12;   -- 0 rows updated = retry
```

Use the atomic update when you can, optimistic locking for low contention (most web forms), and `FOR UPDATE` when conflicts are frequent and retries would be wasteful.

### Durability and the WAL

Changes are written to the **write-ahead log** before the data pages. After a crash the database replays the log. `synchronous_commit = off` in PostgreSQL or `innodb_flush_log_at_trx_commit = 2` in MySQL trade a little durability for speed.

### Keep transactions short

Long transactions hold locks, block vacuum in PostgreSQL, and grow undo logs in MySQL. Never wait for a user, an HTTP call or a file upload inside a transaction.
#pit
Read-modify-write in application code :: SELECT the stock, subtract in code, UPDATE: two requests lose an update. Use an atomic UPDATE, a version column or FOR UPDATE.
Assuming repeatable read means serializable :: Repeatable read still allows write skew. Use serializable or explicit locks for rules that span rows.
Calling an external API inside a transaction :: Locks are held for the whole network call. Do the call outside, or use an outbox table.
Not retrying serialization failures :: Serializable transactions can fail with a serialization error by design. The application must retry them.
#iq
What does ACID stand for? :: Atomicity, all or nothing; consistency, constraints hold before and after; isolation, concurrent transactions don't interfere; durability, committed data survives a crash, usually via a write-ahead log.
What are the isolation levels and what does each prevent? :: Read uncommitted allows dirty reads. Read committed stops dirty reads. Repeatable read also stops non-repeatable reads. Serializable also stops phantoms and write skew, making the result equal to some serial order.
What is the default isolation level in PostgreSQL and MySQL? :: PostgreSQL uses read committed. MySQL InnoDB uses repeatable read.
What is a dirty read? :: Reading a change another transaction hasn't committed. If it rolls back, you used a value that never existed. Read committed and above prevent it.
What is the difference between a non-repeatable read and a phantom read? :: A non-repeatable read is the same row returning a different value when read again. A phantom is a range query returning new or missing rows when run again.
What is a lost update and how do you prevent it? :: Two transactions read the same value and both write back a modified copy, so one change is lost. Prevent it with an atomic update such as SET stock = stock - 1, a SELECT ... FOR UPDATE lock, or optimistic locking with a version column.
Optimistic or pessimistic locking? :: Optimistic locking checks a version at write time and retries on conflict; it suits low contention and web forms. Pessimistic locking takes a lock when reading; it suits high contention where retries would waste work, but it can block and deadlock.
What is write skew? :: Two transactions read overlapping data, each checks a rule and updates different rows, and together they break the rule, for example both on-call doctors going off call. Only serializable isolation or explicit locks on the rows checked prevent it.
How does a database guarantee durability? :: It writes changes to a write-ahead log and flushes the log to disk before reporting commit. After a crash it replays the log to rebuild committed changes and undo uncommitted ones.
How would you stop two users booking the same seat? :: Use a unique constraint on (show_id, seat_id) in the bookings table so the second insert fails, or lock the seat row with SELECT ... FOR UPDATE inside the transaction. The constraint is the simplest and safest.
#take
- ACID: all or nothing, rules hold, no interference, survives crashes.
- Postgres default read committed, MySQL repeatable read.
- Lost updates: atomic UPDATE, FOR UPDATE or a version column.
- Only serializable stops write skew; retry its failures.
- Keep transactions short.
#check
Two requests each read stock = 5, subtract 1 in code and write 4. What happened? || A dirty read || A phantom || *A lost update || A deadlock :: One decrement was lost.
Which isolation level prevents write skew? || Read committed || Repeatable read || *Serializable || Read uncommitted :: Only serializable guarantees a serial order.
What is MySQL InnoDB's default isolation level? || Read committed || *Repeatable read || Serializable || Read uncommitted :: PostgreSQL defaults to read committed.
#cards
Default isolation in PostgreSQL :: Read committed
Default isolation in MySQL InnoDB :: Repeatable read
Optimistic locking :: WHERE version = n, retry if 0 rows updated
WAL :: Log written before data pages, replayed after a crash

@@ dbf-index | Indexes: B-trees, composite, covering and LSM trees | viz=dbindex
#why
"Why is this query slow?" is answered with an index nine times out of ten, so interviewers check that you know how indexes work, when they're used, why column order matters in a composite index and what indexes cost on writes.
#model
An index is the **index at the back of a book**. Instead of reading every page to find "deadlock", you look it up in a sorted list that points to page 212. A **composite index** is a phone book sorted by surname, then first name: great for "Sharma, Priya", useless for "everyone called Priya".
#body
### Full scan or index

Without an index, `WHERE email = 'a@b.com'` reads every row: **O(n)**. A B-tree index finds it in **O(log n)** page reads: three or four levels cover millions of rows.

### The B-tree (B+tree)

- Keys are kept **sorted** in pages. Internal pages route the search; leaf pages hold the keys and a pointer to the row (or the row itself).
- Leaf pages are linked, so **range scans** (`BETWEEN`, `>`, `ORDER BY`, prefix `LIKE 'abc%'`) walk along the leaves.
- Supports `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, `MIN/MAX`, and `LIKE 'prefix%'`. Not `LIKE '%suffix'`.

### Clustered and secondary indexes

- **Clustered**: the table rows are stored in index order. In MySQL InnoDB the primary key is the clustered index, and secondary indexes store the primary key, so a lookup by a secondary index does a second search in the primary key.
- PostgreSQL stores rows in a **heap**; every index points to a row location. `CLUSTER` reorders once but isn't maintained.
- A random UUID primary key scatters inserts across InnoDB pages. Prefer sequential keys (bigint, UUIDv7, ULID).

### Composite indexes and the leftmost prefix

An index on `(country, city, created_at)` helps:

| Query | Uses the index? |
|---|---|
| `WHERE country = 'IN'` | Yes |
| `WHERE country = 'IN' AND city = 'Pune'` | Yes |
| `WHERE country = 'IN' AND city = 'Pune' ORDER BY created_at` | Yes, no sort needed |
| `WHERE city = 'Pune'` | No (skips the first column) |
| `WHERE country = 'IN' AND created_at > '2026-01-01'` | Partly: country only, then filters |

Put **equality columns first, then the range or sort column**. Among equality columns, order by how queries use them, not by "most selective first" alone.

### Covering indexes

If the index holds every column the query needs, the table isn't read at all (an **index-only scan**). `CREATE INDEX ON orders (user_id) INCLUDE (status, total);` in PostgreSQL, or simply add the columns in MySQL.

### Other kinds

| Type | Good for |
|---|---|
| Hash | Equality only |
| Partial / filtered | `WHERE deleted_at IS NULL`: smaller and faster |
| Expression | `ON lower(email)` for case-insensitive lookups |
| GIN | JSONB, arrays, full-text search (PostgreSQL) |
| GiST / SP-GiST | Geometry, ranges, nearest neighbour |
| BRIN | Huge append-only tables ordered by time |

### When an index isn't used

- A function on the column: `WHERE YEAR(created_at) = 2026` (rewrite as a range, or index the expression).
- Implicit type conversion: comparing a text column to a number.
- Leading wildcard: `LIKE '%son'`.
- Low selectivity: `WHERE is_active = true` on 95% of rows; a scan is cheaper.
- `OR` across different columns (sometimes); `NOT IN`, `!=`.

### What indexes cost

Every insert, update and delete must update every index. Indexes use disk and memory. Unused and duplicate indexes are pure cost, so check usage statistics (`pg_stat_user_indexes`, `sys.schema_unused_indexes`).

### LSM trees

Write-heavy stores (Cassandra, RocksDB, ScyllaDB, LevelDB) use **log-structured merge trees**: writes go to an in-memory table and a log, are flushed as sorted immutable files (SSTables) and merged in the background (**compaction**). Writes are fast and sequential; reads may check several files, helped by **Bloom filters**. B-trees favour reads, LSM trees favour writes.
#pit
Indexing every column :: Each index slows every write and costs memory. Index the columns your real queries filter, join and sort on.
Wrong column order in a composite index :: (created_at, user_id) can't serve WHERE user_id = ? alone. Equality columns first, range last.
Wrapping the column in a function :: WHERE DATE(created_at) = '2026-12-25' skips the index. Use created_at >= '2026-12-25' AND created_at < '2026-12-26'.
Forgetting foreign key indexes :: PostgreSQL doesn't index foreign keys automatically. Joins and cascading deletes on unindexed foreign keys scan the child table.
#iq
How does a B-tree index speed up a query? :: It keeps keys sorted in a shallow balanced tree, so finding a key takes a few page reads, O(log n), instead of scanning every row. Linked leaf pages also make range scans and ORDER BY cheap.
What is the difference between a clustered and a non-clustered index? :: A clustered index stores the table rows themselves in key order, so there is only one; in InnoDB it is the primary key. A non-clustered index is a separate structure pointing to the rows, so a lookup may need a second read.
What is a composite index and why does column order matter? :: An index on several columns, sorted by the first, then the second, and so on. It can only be used from the left: an index on (a, b, c) helps queries on a, or a and b, but not b alone. Put equality filters first and the range or sort column last.
What is a covering index? :: An index containing every column a query needs, so the database answers from the index alone without reading the table, an index-only scan.
When will the database not use an index? :: When the column is wrapped in a function or cast, with a leading wildcard LIKE, when the filter matches a large share of rows so a scan is cheaper, with some OR and negation conditions, or when statistics are stale.
What is the downside of indexes? :: Every write must update each index, so inserts and updates slow down; indexes use disk and memory; and unused or duplicate indexes add cost with no benefit.
Why can a random UUID primary key hurt performance? :: In a clustered index like InnoDB, random keys insert into random pages, causing page splits, fragmentation and poor cache use. Sequential IDs such as bigint, UUIDv7 or ULID insert at the end.
What is a partial index? :: An index with a WHERE clause, such as only rows where deleted_at IS NULL. It is smaller and faster when queries always use that filter.
B-tree or LSM tree? :: B-trees update pages in place and favour reads and range scans; most relational databases use them. LSM trees append writes and compact sorted files in the background; they favour heavy writes and are used by Cassandra and RocksDB, with Bloom filters to keep reads fast.
How would you find which index a query is missing? :: Run EXPLAIN ANALYZE on the slow query, look for sequential scans on large tables or expensive sorts, check which columns are filtered, joined and sorted, then add an index matching them and confirm the plan and timing improve.
#take
- B-tree: sorted, O(log n), ranges along the leaves.
- Composite: leftmost prefix; equality first, range last.
- Covering index: no table read.
- Functions, casts and leading wildcards skip indexes.
- Indexes cost writes; LSM trees favour writes.
#check
An index exists on (user_id, created_at). Which query can't use it efficiently? || WHERE user_id = 5 || WHERE user_id = 5 ORDER BY created_at || *WHERE created_at > '2026-01-01' || WHERE user_id = 5 AND created_at > '2026-01-01' :: It skips the leftmost column.
Why is WHERE LOWER(email) = 'a@b.com' slow with an index on email? || LOWER is slow || *The function stops the index being used || Emails are long || The index is clustered :: Index the expression lower(email), or store emails in lower case.
Which store is built on LSM trees? || PostgreSQL || MySQL InnoDB || *Cassandra || SQLite :: Cassandra writes to a memtable and SSTables.
#cards
B-tree lookup cost :: O(log n) page reads
Leftmost prefix rule :: (a, b, c) serves a, or a+b, not b alone
Covering index :: All needed columns in the index: no table read
LSM tree :: Memtable + SSTables + compaction; fast writes
#play Full scan versus index lookup
// Count the comparisons for finding one id in a million rows.
const N = 1_000_000;
const ids = Array.from({ length: N }, (_, i) => i * 3);   // sorted, like an index

function fullScan(target) {
  let steps = 0;
  for (const id of ids) { steps++; if (id === target) return steps; }
  return steps;
}

function indexLookup(target) {
  let lo = 0, hi = ids.length - 1, steps = 0;
  while (lo <= hi) {
    steps++;
    const mid = (lo + hi) >> 1;
    if (ids[mid] === target) return steps;
    if (ids[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return steps;
}

for (const t of [30, 1_500_000, 2_999_997]) {
  console.log(`id ${t}: scan ${fullScan(t)} rows, index ${indexLookup(t)} steps`);
}
// A real B-tree has hundreds of keys per page, so a million rows fit in about 3 levels.
console.log('B-tree levels with 300 keys per page:', Math.ceil(Math.log(N) / Math.log(300)));

@@ dbf-plan | Reading query plans with EXPLAIN
#why
Senior interviewers hand you a slow query, sometimes with its plan, and ask what you'd do. Reading EXPLAIN output, spotting the expensive step and knowing the join algorithms is what separates guessing from fixing.
#model
The query planner is a **sat-nav**. Your SQL says where to go; the planner picks the route using what it knows about traffic (table statistics). EXPLAIN shows the **route it picked**, and EXPLAIN ANALYZE **drives it and times each turn**. A bad route usually means stale traffic data or a missing road (index).
#body
### EXPLAIN and EXPLAIN ANALYZE

```sql
EXPLAIN ANALYZE
SELECT o.id, o.total
FROM orders o JOIN users u ON u.id = o.user_id
WHERE u.country = 'IN' AND o.created_at > now() - interval '7 days';
```

```
Hash Join  (cost=120.5..4521.3 rows=850 width=16) (actual time=2.1..38.4 rows=12034 loops=1)
  Hash Cond: (o.user_id = u.id)
  ->  Seq Scan on orders o  (cost=0..4100.0 rows=9000) (actual rows=91000 loops=1)
        Filter: (created_at > (now() - '7 days'::interval))
        Rows Removed by Filter: 909000
  ->  Hash  (cost=95.0..95.0 rows=2040)
        ->  Index Scan using users_country_idx on users u
Planning Time: 0.4 ms
Execution Time: 41.2 ms
```

- Read **inside out**: the deepest, most indented nodes run first.
- `cost=start..total` is in arbitrary planner units. `rows` is the **estimate**; `actual rows` is reality.
- A big gap between estimated and actual rows (here 9,000 vs 91,000) means **stale or missing statistics**: run `ANALYZE`, or create extended statistics for correlated columns.
- `Rows Removed by Filter: 909000` on a Seq Scan screams for an index on `orders(created_at)` or `(user_id, created_at)`.
- `BUFFERS` (`EXPLAIN (ANALYZE, BUFFERS)`) shows pages read from cache or disk. MySQL: `EXPLAIN FORMAT=TREE` or `EXPLAIN ANALYZE` (8.0+).

### Scan types

| Node | Meaning |
|---|---|
| Seq Scan / type=ALL | Reads the whole table |
| Index Scan | Walks the index, fetches each row |
| Index Only Scan / Using index | Answers from the index alone |
| Bitmap Heap Scan | Collects matching row locations, then reads pages in order: good for medium selectivity |

### Join algorithms

| Algorithm | How | Best when |
|---|---|---|
| Nested loop | For each outer row, look up inner rows | Small outer side, index on the inner join key |
| Hash join | Build a hash table of the smaller side, probe with the larger | Large unsorted inputs, equality joins |
| Merge join | Walk two sorted inputs together | Both sides already sorted (indexes) |

### What to look for

1. The node with the most **actual time** (time is cumulative: subtract the children).
2. **Seq scans** on large tables with selective filters.
3. **Estimate vs actual** rows off by 10× or more.
4. **Sort** or **Hash** spilling to disk ("external merge", "Batches: 8").
5. **Nested loops** with many loops over an unindexed inner table.

### The usual fixes

- Add or reorder an index; make it covering.
- Rewrite non-sargable filters (functions on columns, casts).
- `ANALYZE` the table; raise the statistics target for skewed columns.
- Select only the columns you need; paginate with keyset pagination (`WHERE id > last_id LIMIT 50`) instead of large `OFFSET`s.
- Fix the **N+1** pattern in the application: one query per row in a loop. Use a join or `WHERE id IN (...)`.
- Raise `work_mem` for that query if sorts spill.

### Find the slow queries first

`pg_stat_statements` (PostgreSQL) and the slow query log or `performance_schema` (MySQL) rank queries by **total time**. A 5 ms query called a million times matters more than one 3-second report.
#pit
Reading EXPLAIN without ANALYZE :: Plain EXPLAIN shows estimates only. Use EXPLAIN ANALYZE, on a copy or inside a transaction you roll back for writes.
Ignoring the row estimates :: A wrong estimate makes the planner pick the wrong join. Compare estimated and actual rows before adding indexes.
Deep pagination with OFFSET :: OFFSET 100000 still reads and throws away 100,000 rows. Use keyset pagination.
Optimising the slowest query instead of the costliest :: Rank by total time across all calls, not by the single slowest run.
#iq
How do you investigate a slow query? :: Find it by total time in pg_stat_statements or the slow log, run EXPLAIN ANALYZE, find the node with the most time, check for sequential scans, bad row estimates and spilling sorts, then fix with an index, a rewrite or fresh statistics, and measure again.
What is the difference between EXPLAIN and EXPLAIN ANALYZE? :: EXPLAIN shows the planned steps with estimated costs and rows without running the query. EXPLAIN ANALYZE runs it and adds actual times and row counts, so you can see where time really goes.
What do the cost numbers in a PostgreSQL plan mean? :: They are planner units, not milliseconds: the startup cost before the first row and the total cost for all rows, based on page reads and CPU estimates. Use them to compare plans, and actual time to measure.
What does a large gap between estimated and actual rows tell you? :: The statistics are stale or can't capture the data, for example correlated columns or skew. The planner may choose a bad join or scan. Run ANALYZE, raise the statistics target or add extended statistics.
Explain nested loop, hash and merge joins. :: Nested loop looks up the inner side for each outer row and is best with a small outer side and an index. Hash join builds a hash table of the smaller input and probes it, for large equality joins. Merge join walks two sorted inputs together, for inputs already sorted.
What is the N+1 query problem? :: Loading a list with one query, then running one more query per item, often from an ORM's lazy loading. Fix it with a join, eager loading or a single WHERE id IN (...) query.
Why is OFFSET pagination slow on large tables? :: The database still reads and discards all the skipped rows. Keyset pagination, WHERE id > last_seen ORDER BY id LIMIT n, jumps straight there through the index.
What is a sargable query? :: One whose filters can use an index, meaning the indexed column is compared directly, not wrapped in a function or cast. created_at >= '2026-01-01' is sargable; YEAR(created_at) = 2026 isn't.
#take
- EXPLAIN ANALYZE, read inside out.
- Estimates versus actual rows: big gaps mean bad statistics.
- Know nested loop, hash and merge joins.
- Fix N+1, deep OFFSET and non-sargable filters.
- Rank queries by total time.
#check
A plan shows estimated rows 10, actual rows 200,000. What is the first thing to do? || Add more RAM || *Run ANALYZE to refresh statistics || Rewrite in a stored procedure || Drop the index :: The planner chose its plan on a wrong estimate.
Which join is best for a small outer table and an indexed inner join key? || Hash join || Merge join || *Nested loop || Cross join :: One index lookup per outer row is cheap.
Page 5,000 of a list loads slowly with OFFSET. What helps most? || A bigger page size || *Keyset pagination on the sort key || SELECT * || A hash index :: OFFSET reads and discards every skipped row.
#cards
EXPLAIN ANALYZE :: Runs the query and shows actual times and rows
Read a plan :: Inside out, deepest node first
N+1 :: One query per row in a loop; use a join or IN
Keyset pagination :: WHERE id > last_id ORDER BY id LIMIT n
