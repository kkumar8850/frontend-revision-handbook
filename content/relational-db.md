@@ rd-mvcc | Locks, MVCC and deadlocks in PostgreSQL and MySQL | viz=dbmvcc
#why
"Readers don't block writers" is a line interviewers expect you to explain, along with row locks, deadlocks and why a migration took the site down. These questions come up for any backend role that owns a PostgreSQL or MySQL database.
#model
MVCC is a **library that never erases a page**. When someone edits a book, the library prints a new copy and stamps it with the time. Readers who started earlier keep reading the old copy; new readers get the new one. Nobody waits, but someone has to **clear out old copies** later (vacuum or purge).
#body
### Multi-version concurrency control

- An `UPDATE` writes a **new row version**; the old version stays until no transaction can see it.
- Each transaction reads from a **snapshot**: the versions committed when the statement (read committed) or transaction (repeatable read) began.
- Result: **readers never block writers and writers never block readers**. Writers still block writers on the **same row**.

| | PostgreSQL | MySQL InnoDB |
|---|---|---|
| Where old versions live | In the table (dead tuples) | In the undo log |
| Cleanup | `VACUUM` / autovacuum | Purge thread |
| Risk | Table and index **bloat** if vacuum falls behind | Long undo history (history list length) |
| Transaction ID wraparound | Must freeze old rows (autovacuum does it) | Not an issue |

A transaction left open for hours stops cleanup in both: bloat grows and queries slow down.

### Row locks

```sql
SELECT * FROM seats WHERE id = 42 FOR UPDATE;             -- lock for writing
SELECT * FROM jobs WHERE status = 'new'
ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;              -- job queue: skip rows others hold
SELECT * FROM accounts WHERE id = 1 FOR SHARE;            -- others may read-lock, not write
```

`SKIP LOCKED` turns a table into a safe work queue: each worker grabs a different row. `NOWAIT` fails at once instead of waiting.

InnoDB also takes **gap and next-key locks** on index ranges in repeatable read, to stop phantoms. A `DELETE ... WHERE` on an unindexed column can lock far more than expected.

### Table locks and migrations

- `ALTER TABLE` takes a strong lock. In PostgreSQL even a quick `ALTER` waits behind a long query and **every new query queues behind the ALTER**. Set `lock_timeout` and retry.
- Adding a nullable column with no default is instant; since PostgreSQL 11 a constant default is instant too.
- `CREATE INDEX CONCURRENTLY` (PostgreSQL) or online DDL / `ALGORITHM=INPLACE` (MySQL), or tools like gh-ost and pt-online-schema-change, avoid blocking writes.
- Expand and contract: add the new column, write to both, backfill in batches, switch reads, drop the old one.

### Deadlocks

Transaction A locks row 1 then wants row 2; B locks row 2 then wants row 1. Neither can go on. The database **detects the cycle** and aborts one with a deadlock error.

Prevent and handle them:

1. Lock rows in a **consistent order** (for example by id).
2. Keep transactions short; don't wait on users or networks inside them.
3. Index the columns in `WHERE` so fewer rows are locked.
4. **Retry** the aborted transaction; deadlocks are normal under load.

Diagnose with `SHOW ENGINE INNODB STATUS` (latest detected deadlock) or PostgreSQL's log with `log_lock_waits` and `pg_locks` joined to `pg_stat_activity`.

### Advisory locks

`pg_advisory_lock(42)` or MySQL's `GET_LOCK('job-42', 10)` lock an application-chosen key, useful to make sure only one instance runs a cron job.
#pit
Long-running transactions :: They hold old row versions, block vacuum or purge, and can keep locks. Set idle_in_transaction_session_timeout and monitor transaction age.
ALTER TABLE at peak hours without lock_timeout :: The ALTER waits behind one slow query and blocks every query behind it. Set a short lock_timeout and retry.
Locking rows in random order :: Two transactions locking the same rows in different orders deadlock. Sort the ids first.
Ignoring autovacuum :: Turning it off or leaving defaults on huge, busy tables causes bloat and, in PostgreSQL, wraparound risk.
#iq
What is MVCC? :: Multi-version concurrency control keeps several versions of a row. Each transaction reads a consistent snapshot, so readers don't block writers. Old versions are cleaned up later by VACUUM in PostgreSQL or purge in InnoDB.
Why do readers not block writers in PostgreSQL? :: An UPDATE creates a new row version instead of overwriting, and readers see the version that matches their snapshot, so they never need to wait for the writer's lock.
What is VACUUM and why is it needed? :: In PostgreSQL, updates and deletes leave dead row versions. VACUUM marks their space reusable, updates the visibility map and freezes old transaction IDs to prevent wraparound. Autovacuum runs it automatically.
What is a deadlock and how do you handle it? :: Two or more transactions each hold a lock the other needs. The database detects the cycle and aborts one. Prevent with consistent lock ordering, short transactions and good indexes, and always retry the aborted transaction.
What does SELECT ... FOR UPDATE SKIP LOCKED do? :: It locks the selected rows and skips rows already locked by others, so several workers can take different jobs from the same table without waiting or double processing.
How do you add an index to a large production table without downtime? :: In PostgreSQL use CREATE INDEX CONCURRENTLY, which doesn't block writes but takes longer and must be checked for an invalid index if it fails. In MySQL use online DDL or a tool like gh-ost.
How do you run a risky schema migration safely? :: Use expand and contract: add new structures without breaking old code, backfill in batches, deploy code that uses both, switch over, then remove the old parts later. Set lock_timeout so a blocked ALTER fails fast instead of queueing everything.
What are gap locks in InnoDB? :: Locks on the gaps between index records, taken in repeatable read by locking reads and writes, to stop other transactions inserting phantom rows into a scanned range. They can cause unexpected blocking and deadlocks.
#take
- MVCC: new versions, snapshots, readers never wait.
- Cleanup: VACUUM in PostgreSQL, purge in InnoDB; long transactions break it.
- FOR UPDATE, SKIP LOCKED for queues.
- Deadlocks: consistent order, short transactions, retry.
- Migrations: CONCURRENTLY, lock_timeout, expand and contract.
#check
In PostgreSQL, where do old row versions live after an UPDATE? || In the undo log || *In the table, as dead tuples until vacuum || In the WAL only || They are deleted at once :: InnoDB uses an undo log instead.
Several workers must each take a different pending job from one table. What helps? || SELECT ... FOR SHARE || *SELECT ... FOR UPDATE SKIP LOCKED || LOCK TABLE || Serializable isolation :: Locked rows are skipped, not waited on.
What is the most reliable way to prevent deadlocks between two transactions updating the same rows? || Longer timeouts || *Lock rows in a consistent order || More connections || Disable autovacuum :: Opposite orders create the cycle.
#cards
MVCC promise :: Readers don't block writers
VACUUM :: Reclaims dead tuples, freezes old XIDs
Job queue in SQL :: FOR UPDATE SKIP LOCKED
Deadlock fix :: Same lock order, short transactions, retry

@@ rd-repl | Replication, backups and high availability
#why
"How do you scale reads?", "What happens if the primary dies?" and "What's your RPO?" come up in backend and system design rounds. You need to explain replication, its lag, failover and the difference between a replica and a backup.
#model
Replication is a **live photocopier**: every change on the primary is copied to the replicas, a moment later. A backup is a **dated photo in a safe**. If someone deletes a table, the photocopier copies the delete instantly; only the photo saves you.
#body
### How replication works

- **PostgreSQL**: physical **streaming replication** sends WAL records to standbys, which replay them byte for byte. **Logical replication** sends row changes per table (useful for upgrades and partial copies).
- **MySQL**: the primary writes the **binary log**; replicas fetch it into a relay log and apply it. Use row-based binlog format and **GTIDs** for easier failover.

### Synchronous or asynchronous

| Mode | Commit waits for | Data loss on primary failure | Latency |
|---|---|---|---|
| Asynchronous (default) | Nothing remote | Last few transactions | Lowest |
| Semi-synchronous (MySQL) | One replica to receive | Usually none | Medium |
| Synchronous (PostgreSQL `synchronous_standby_names`) | Replica to confirm | None | Highest, stalls if the replica is down |

### Replication lag

Async replicas are behind by milliseconds normally, seconds or minutes under load. Effects:

- A user saves a profile, the next page reads from a replica and shows the old value.
- Fixes: **read-your-writes** (read from the primary for a few seconds after a write, or for that user), pin a session to one replica, or check the replica's position (LSN or GTID) before reading.

Monitor lag (`pg_stat_replication`, `Seconds_Behind_Source`) and alert on it.

### Read replicas for scale

Send reporting and read-heavy traffic to replicas through the app, a proxy (ProxySQL, Pgpool) or a cloud reader endpoint. Writes still go to **one primary**, so replicas don't scale writes.

### Failover

1. Detect that the primary is down (health checks, with care to avoid false alarms).
2. **Promote** the most up-to-date replica.
3. Point clients at it (virtual IP, DNS, proxy, or a cloud endpoint that moves).
4. Stop the old primary from coming back as a second writer: **fencing**, to avoid **split brain**.

Tools: Patroni (PostgreSQL with etcd or Consul), Orchestrator and MySQL InnoDB Cluster/Group Replication, or managed services (RDS Multi-AZ, Aurora, Cloud SQL) that fail over in under a minute.

### Backups

| Type | What | Restore |
|---|---|---|
| Logical | `pg_dump`, `mysqldump`: SQL or archive | Slow for big databases, portable across versions |
| Physical | `pg_basebackup`, Percona XtraBackup, disk snapshots | Fast, same major version |
| Point-in-time recovery | Base backup + archived WAL or binlogs | To any second, for example just before a bad `DELETE` |

- **RPO** (recovery point objective): how much data you can lose. **RTO** (recovery time objective): how long recovery may take.
- Keep backups in another region and account, encrypted, with retention rules.
- **Test restores** regularly. An untested backup is a hope, not a backup.

### Delayed replicas

A replica that applies changes an hour late (`recovery_min_apply_delay`, `SOURCE_DELAY`) gives you a quick way back from a bad deploy without a full restore.
#pit
Treating replicas as backups :: A DROP TABLE replicates in milliseconds. You still need backups with point-in-time recovery.
Reading your own write from a replica :: Lag shows the old value. Route reads after a write to the primary or check the replica position.
Automatic failover without fencing :: The old primary may still accept writes: split brain and conflicting data. Fence it before promoting.
Never testing a restore :: Backups fail silently: missing WAL, wrong permissions, corrupted files. Restore on a schedule and time it.
#iq
How does replication work in PostgreSQL and MySQL? :: PostgreSQL streams WAL records to standbys, which replay them; logical replication sends row changes per table. MySQL replicas read the primary's binary log into a relay log and apply it, ideally row-based with GTIDs.
What is the difference between synchronous and asynchronous replication? :: Synchronous replication waits for a replica to confirm before commit returns, so no committed data is lost on failover but writes are slower. Asynchronous returns immediately, so it's faster but can lose the last transactions.
What is replication lag and how do you handle it? :: The delay before a replica shows a change. Handle it with read-your-writes routing to the primary after a write, session stickiness, checking the replica position before reading, and alerting on lag.
Do read replicas help with write scaling? :: No. Every write still goes to the single primary and is replayed on each replica. Write scaling needs sharding, batching or a different database.
What happens during a failover? :: The failure is detected, the most current replica is promoted, clients are redirected through a proxy, DNS or virtual IP, and the old primary is fenced so it can't accept writes and cause split brain.
What is the difference between RPO and RTO? :: RPO is the maximum acceptable data loss, measured in time. RTO is the maximum acceptable time to restore service. They drive the choice of replication mode and backup strategy.
How would you recover from an accidental DELETE of important rows? :: Use point-in-time recovery: restore a base backup to a separate server, replay WAL or binlogs up to just before the DELETE, then copy the lost rows back. A delayed replica can make this faster.
Logical or physical backup? :: Logical dumps are portable and allow restoring single tables but are slow for large databases. Physical backups and snapshots are fast to take and restore but tied to the version, and together with WAL or binlogs they allow point-in-time recovery.
#take
- WAL streaming in PostgreSQL, binlog in MySQL.
- Async is fast but can lose data; sync waits.
- Replicas scale reads, not writes; watch lag.
- Failover needs fencing.
- Backups with PITR, and tested restores.
#check
A developer drops a table by mistake. What saves the data? || A synchronous replica || A read replica || *A backup with point-in-time recovery || A bigger primary :: Replicas copy the drop at once.
A user updates their name but sees the old one on the next page. Most likely cause? || A deadlock || *Reading from a lagging replica || A missing index || VACUUM :: Route reads after a write to the primary.
What stops two primaries accepting writes after a failover? || Async replication || *Fencing the old primary || More replicas || Logical backups :: Split brain is prevented by fencing.
#cards
Replication in PostgreSQL :: WAL streaming to standbys
Replication in MySQL :: Binary log, relay log, GTIDs
RPO vs RTO :: Data you can lose vs time to recover
Split brain :: Two primaries; prevent with fencing

@@ rd-partition | Partitioning large tables
#why
Tables with billions of rows (events, logs, orders by date) come up in senior interviews: "How would you keep this table fast?" and "How would you delete old data?". Partitioning is the first answer before sharding, and you should know when it helps and when it hurts.
#model
Partitioning is **splitting one filing cabinet into drawers by month**. The cabinet still has one label, so the app doesn't change, but a question about December opens only December's drawer, and throwing away 2023 means **tossing a drawer**, not pulling out a billion folders one by one.
#body
### Declarative partitioning

```sql
CREATE TABLE events (
  id bigint, user_id bigint, created_at timestamptz NOT NULL, payload jsonb
) PARTITION BY RANGE (created_at);

CREATE TABLE events_2026_12 PARTITION OF events
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
```

MySQL: `PARTITION BY RANGE (TO_DAYS(created_at)) (PARTITION p202612 VALUES LESS THAN (...))`.

### Partition types

| Type | Splits by | Good for |
|---|---|---|
| Range | Ranges of a value, usually time | Logs, events, orders |
| List | Explicit values | Region, tenant tier, status |
| Hash | Hash of a key modulo N | Spreading load evenly when there's no natural range |
| Composite | Range then hash, for example | Very large time series per tenant |

### What you gain

- **Partition pruning**: a query with `WHERE created_at >= '2026-12-01'` scans only the matching partitions.
- **Cheap retention**: `DROP TABLE events_2024_01` or `DETACH PARTITION` is instant, unlike `DELETE` of millions of rows (which bloats and floods the WAL).
- **Smaller indexes per partition**, so recent, hot partitions fit in memory.
- Maintenance (vacuum, reindex) one partition at a time.

### What it costs

- Queries **without** the partition key scan every partition.
- In PostgreSQL, primary keys and unique constraints **must include the partition key**.
- Thousands of partitions slow planning; keep the count sensible (monthly or daily, not hourly for years).
- New partitions must exist before data arrives: automate with `pg_partman` or a scheduled job, plus a default partition as a safety net.

### Partitioning versus sharding

| | Partitioning | Sharding |
|---|---|---|
| Where | One database server | Many servers |
| App changes | None | Routing by shard key |
| Scales | Manageability, pruning | Storage, writes, throughput |
| Cross-part queries | Normal SQL | Hard: scatter-gather |

Partition first; shard when one machine can't take the writes or the data.

### Other ways to keep big tables fast

- Archive cold rows to cheaper storage (S3 in Parquet) and query with a warehouse.
- Summary tables or materialised views for dashboards.
- **BRIN indexes** on naturally ordered time columns: tiny and effective.
- Time-series extensions such as TimescaleDB that partition automatically (hypertables).
#pit
Choosing a partition key queries don't filter on :: Every query scans every partition. Pick the column in most WHERE clauses, usually time or tenant.
Too many tiny partitions :: Planning slows and memory grows. Size partitions so each holds a meaningful chunk.
Forgetting to create future partitions :: Inserts fail or land in the default partition. Automate creation ahead of time.
Deleting old rows instead of dropping partitions :: Mass DELETE bloats the table and floods replication. Detach and drop the partition.
#iq
What is table partitioning? :: Splitting one logical table into smaller physical tables by a key, such as a date range, list of values or hash, while queries still use the parent table name.
What is partition pruning? :: The planner skips partitions that can't contain matching rows, based on the WHERE clause on the partition key, so a query for one month reads only that month's partition.
When would you use range, list or hash partitioning? :: Range for time-based data like logs and orders, list for discrete groups like regions or tenant tiers, and hash to spread rows evenly when there is no natural range.
What is the difference between partitioning and sharding? :: Partitioning splits a table inside one database server, transparently to the app. Sharding spreads data across many servers, needs routing by a shard key and makes cross-shard queries and transactions hard.
How do you delete data older than a year from a huge events table? :: If it's partitioned by time, detach and drop the old partitions, which is instant. If not, delete in small batches with pauses to limit locks, bloat and replication lag, and consider partitioning it.
What are the downsides of partitioning? :: Queries without the partition key scan every partition, unique constraints must include the key in PostgreSQL, too many partitions slow planning, and new partitions must be created ahead of time.
#take
- Partition by the key queries filter on, usually time.
- Pruning skips partitions; dropping one is instant.
- Unique keys include the partition key.
- Partition first, shard later.
#check
An events table is partitioned by month. Which query benefits most? || WHERE user_id = 5 || *WHERE created_at >= '2026-12-01' || ORDER BY id || SELECT COUNT(*) :: Pruning needs the partition key.
What's the fastest way to remove 2024's rows from a monthly-partitioned table? || DELETE WHERE year = 2024 || TRUNCATE the parent || *Detach and drop the 2024 partitions || VACUUM FULL :: Dropping a partition is a metadata change.
In PostgreSQL, a primary key on a partitioned table must? || Be a UUID || *Include the partition key || Be on one partition || Be deferred :: Uniqueness is enforced per partition.
#cards
Partition pruning :: Skips partitions the WHERE rules out
Range partitioning :: Usually by time
Retention on partitions :: Detach and drop
Partitioning vs sharding :: One server vs many

@@ rd-ops | Connection pooling, configuration and everyday operations
#why
Production database problems are rarely exotic: too many connections, a cache that's too small, a missing timeout, a table nobody vacuumed. DevOps, SRE and senior backend interviews ask how you'd run PostgreSQL or MySQL day to day and what you'd check first when it's slow.
#model
A database connection is a **chef's station**. Each one costs space and attention, so a kitchen with 50 stations and 5,000 waiters shouting orders grinds to a halt. A **connection pool** is a **pass window**: waiters hand orders through a few busy stations, and the kitchen stays calm.
#body
### Connection pooling

- PostgreSQL forks a **process per connection** (several MB each); thousands of idle connections waste memory and slow everything. MySQL uses threads, cheaper but still limited.
- Application pools (HikariCP, SQLAlchemy, Prisma, node-postgres) reuse connections inside one app instance.
- With many app instances or serverless functions, add a **server-side pooler**: **PgBouncer** (transaction pooling), RDS Proxy, ProxySQL for MySQL.
- Transaction pooling breaks session features: session-level `SET`, temporary tables, advisory locks held across transactions, and (on older PgBouncer) prepared statements.
- Size the pool small: about **CPU cores × 2 to 4** busy connections is often enough. More connections than the database can serve only adds queueing.

### Memory settings worth knowing

| PostgreSQL | MySQL InnoDB | Meaning |
|---|---|---|
| `shared_buffers` (~25% RAM) | `innodb_buffer_pool_size` (~60–75% RAM on a dedicated server) | Cache for data pages |
| `work_mem` | `sort_buffer_size`, `join_buffer_size` | Per-operation sort/hash memory (multiplied by operations × connections) |
| `effective_cache_size` | n/a | Planner's guess of OS cache |
| `max_connections` | `max_connections` | Keep low, use a pooler |

A **buffer cache hit ratio** well below 99% on an OLTP database suggests too little memory or too many full scans.

### Timeouts

- `statement_timeout`: kill runaway queries.
- `idle_in_transaction_session_timeout`: kill sessions that opened a transaction and wandered off.
- `lock_timeout`: fail fast instead of queueing behind locks.
- Application side: connection, query and pool-acquire timeouts, with retries for safe operations.

### First checks when the database is slow

1. Is it one query or everything? `pg_stat_statements`, slow query log.
2. Active sessions and waits: `pg_stat_activity` (wait_event), `SHOW PROCESSLIST`, `performance_schema`.
3. Locks: blocked and blocking sessions.
4. Resources: CPU, memory, disk IOPS and latency, connections.
5. Replication lag, autovacuum activity, checkpoints.
6. What changed: a deploy, a new index, data growth, a plan flip.

### Routine maintenance

- Autovacuum tuned for big tables (lower scale factors), `ANALYZE` after bulk loads.
- Reindex bloated indexes (`REINDEX CONCURRENTLY`).
- Rotate and archive logs; monitor disk space (a full disk stops writes).
- Minor version upgrades for security; major upgrades with `pg_upgrade`, logical replication or blue/green deployments.

### Security basics

Least-privilege roles (the app doesn't need superuser or DDL rights), TLS for connections, secrets in a secrets manager, no public network exposure, parameterised queries against **SQL injection**, audit logging for sensitive tables.

### Managed or self-hosted

Managed services (RDS, Aurora, Cloud SQL, Azure Database, Neon, PlanetScale) handle backups, patching and failover. You still own schema design, queries, indexes, connection counts and cost.
#pit
One connection per request with no pool :: Connection setup costs milliseconds and thousands of connections exhaust memory. Pool in the app and, with many instances, in front of the database.
A huge pool "to be safe" :: More connections than cores means contention, not throughput. Size small and queue in the pool.
Setting work_mem very high globally :: It applies per sort per connection, so 200 connections × 4 sorts × 256 MB can exhaust RAM. Raise it per session or query.
No statement or idle-in-transaction timeouts :: One stuck session can hold locks and block vacuum for hours.
#iq
Why do you need connection pooling? :: Opening connections is slow and each one uses memory, a whole process in PostgreSQL. A pool reuses a small number of connections across many requests, protecting the database from connection storms.
What is PgBouncer and what are its pooling modes? :: A lightweight PostgreSQL connection pooler. Session mode gives a client a server connection for the whole session; transaction mode only for each transaction, which scales best but breaks session state; statement mode per statement.
How big should a connection pool be? :: Small: roughly two to four times the database's CPU cores for active work. Beyond that, extra connections add contention. Let requests wait in the pool instead.
What would you check first if the database suddenly became slow? :: Whether it is one query or everything, the top queries by total time, active sessions and wait events, blocked locks, CPU, memory, disk latency and connection count, replication and vacuum activity, and what changed recently.
Which settings matter most for PostgreSQL performance? :: shared_buffers for the page cache, work_mem for sorts and hashes, effective_cache_size for planning, max_connections kept low with a pooler, and autovacuum settings for large tables, plus timeouts.
How do you prevent SQL injection? :: Use parameterised queries or prepared statements so input is never concatenated into SQL, validate input, give the app a least-privilege role, and be careful with dynamic identifiers by whitelisting them.
What does a managed database still leave to you? :: Schema and index design, query performance, connection management, capacity and cost, access control and data retention. The provider handles hardware, patching, backups and failover.
#take
- Pool connections; PgBouncer for many app instances.
- Small pools beat big ones.
- shared_buffers or buffer pool, work_mem per operation.
- Timeouts: statement, idle in transaction, lock.
- Slow database: top queries, waits, locks, resources, changes.
#check
200 serverless functions each open their own PostgreSQL connections. What helps most? || Raise max_connections to 5,000 || *Put PgBouncer or RDS Proxy in front || Increase shared_buffers || Disable autovacuum :: Many short-lived clients need a server-side pooler.
Which PgBouncer mode breaks session-level SET and temporary tables? || Session || *Transaction || None || Replication :: Each transaction may run on a different server connection.
A session opened a transaction an hour ago and is idle. What setting would have stopped this? || work_mem || *idle_in_transaction_session_timeout || shared_buffers || fsync :: It ends sessions idle inside a transaction.
#cards
PgBouncer modes :: Session, transaction, statement
Pool size rule of thumb :: About cores × 2 to 4
InnoDB cache :: innodb_buffer_pool_size
SQL injection fix :: Parameterised queries
