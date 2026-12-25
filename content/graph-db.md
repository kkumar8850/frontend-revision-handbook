@@ gx-graph | Graph databases: Neo4j, Cypher and when to use them
#why
Graph databases come up in interviews for social networks, recommendations, fraud detection and knowledge graphs, and in AI roles through graph RAG. Interviewers ask when a graph beats a relational database and expect you to read or write a simple Cypher query.
#model
A relational database finds friends of friends by **looking up name tags in a huge register**, once per hop. A graph database stores each person with **pointers straight to their friends**, so walking three hops is just following strings. That's why deep relationship questions stay fast as the data grows.
#body
### The property graph model

- **Nodes** (vertices) with **labels**: `(:Person {name: 'Asha'})`.
- **Relationships** (edges) with a **type** and direction: `-[:FOLLOWS {since: 2024}]->`.
- Both can hold properties.

Neo4j uses **index-free adjacency**: each node points directly at its relationships, so a hop costs the same whatever the total graph size. In SQL, each hop is a join through an index, and many-hop queries multiply the work.

### Cypher basics

```cypher
// Create
CREATE (a:Person {name: 'Asha'})-[:FOLLOWS]->(r:Person {name: 'Ravi'});

// Friends of friends Asha doesn't follow yet: recommendations
MATCH (me:Person {name: 'Asha'})-[:FOLLOWS]->()-[:FOLLOWS]->(fof)
WHERE fof <> me AND NOT (me)-[:FOLLOWS]->(fof)
RETURN fof.name, count(*) AS mutual
ORDER BY mutual DESC LIMIT 10;

// Shortest path
MATCH p = shortestPath((a:Person {name: 'Asha'})-[:KNOWS*..6]-(b:Person {name: 'Meera'}))
RETURN p;
```

`MATCH` describes a pattern as ASCII art; `*..6` means up to six hops. Create indexes or constraints on the properties you start from (`CREATE INDEX FOR (p:Person) ON (p.name)`).

### SQL for comparison

```sql
-- Friends of friends with two self joins; each extra hop is another join
SELECT DISTINCT f2.followee_id
FROM follows f1 JOIN follows f2 ON f2.follower_id = f1.followee_id
WHERE f1.follower_id = 1;
```

Recursive CTEs handle variable depth in SQL, but deep traversals over big tables get slow.

### When a graph database fits

- Relationships are the point and queries go **many hops** or **variable depth**: social graphs, recommendations, org charts.
- **Fraud detection**: rings of accounts sharing devices, cards and addresses.
- **Network and IT topology**, dependency analysis, impact of an outage.
- **Knowledge graphs**, master data, and **graph RAG** for AI assistants.
- Access control with nested groups and inherited permissions.

### When it doesn't

Simple CRUD, aggregates over whole tables, heavy reporting, or high-volume writes of independent records. A graph database is usually added **beside** the main database.

### Other options

| Option | Notes |
|---|---|
| Neo4j | Most popular, Cypher (and the GQL standard) |
| Amazon Neptune | Managed, Gremlin, openCypher and SPARQL |
| ArangoDB, Azure Cosmos DB (Gremlin) | Multi-model |
| PostgreSQL + Apache AGE, or recursive CTEs | Good enough for modest graphs |
| RDF triple stores (SPARQL) | Semantic web and linked data |

GQL became an ISO standard query language for property graphs in 2024, largely based on Cypher.

### Algorithms

Graph data science libraries run PageRank (influence), community detection (Louvain), centrality, similarity and shortest paths, used for recommendations and fraud scoring.
#pit
Using a graph database for tabular data :: Simple lookups and aggregates are often slower and harder than in SQL. Use a graph where relationships drive the queries.
Unbounded variable-length paths :: MATCH (a)-[*]-(b) can explore the whole graph. Always cap the depth.
Supernodes :: A node with millions of relationships, like a celebrity, slows every traversal through it. Filter by relationship type or direction, or model it differently.
No index on the starting properties :: The query scans every node to find where to start. Index the lookup properties.
#iq
What is a graph database? :: A database that stores data as nodes and relationships, both with properties, and is optimised for traversing connections, such as Neo4j with the Cypher query language.
When would you use a graph database instead of a relational one? :: When the questions are about relationships many hops deep or of variable depth, such as friend-of-friend recommendations, fraud rings, network dependencies or knowledge graphs, where SQL would need many joins or slow recursive queries.
What is index-free adjacency? :: Each node stores direct references to its relationships, so following a relationship takes constant time regardless of the size of the graph, instead of an index lookup per hop.
Write a Cypher query for friends of friends. :: MATCH (me:Person {name: 'Asha'})-[:FOLLOWS]->()-[:FOLLOWS]->(fof) WHERE fof <> me AND NOT (me)-[:FOLLOWS]->(fof) RETURN fof.name, count(*) AS mutual ORDER BY mutual DESC.
How would you model friend-of-friend in SQL? :: A follows table with follower and followee, then self joins for each hop, or a recursive CTE for variable depth. It works for small depths but grows expensive for deep traversals.
What is a supernode and why is it a problem? :: A node with a huge number of relationships, like a celebrity account. Traversals that pass through it explode in size, so queries filter by relationship type and direction or the model treats it specially.
How are graph databases used in fraud detection? :: Accounts, cards, devices, addresses and phone numbers become nodes linked by use, so rings of accounts sharing the same devices or cards show up as connected clusters that tabular queries miss.
#take
- Nodes, relationships and properties.
- Index-free adjacency makes hops cheap.
- Cypher patterns: (a)-[:TYPE]->(b), cap path lengths.
- Fit: social, recommendations, fraud, topology, knowledge graphs.
- Usually beside the main database, not instead of it.
#check
Which question suits a graph database best? || Total sales per month || *People within three hops who share two employers || Insert a million log lines a second || Look up a user by id :: Deep relationship traversal.
In Cypher, what does -[:KNOWS*1..3]- match? || Exactly three relationships || *Paths of one to three KNOWS relationships || Three KNOWS nodes || A KNOWS property equal to 3 :: Variable-length path, capped at 3.
Why do many-hop queries stay fast in Neo4j? || Everything is cached || *Index-free adjacency: nodes point at their relationships || It uses SQL joins || It's columnar :: Each hop follows a pointer.
#cards
Property graph :: Nodes, relationships, properties
Cypher pattern :: (a:Label)-[:TYPE]->(b)
Index-free adjacency :: Constant-time hops
GQL :: ISO standard graph query language (2024)

@@ gx-timeseries | Time-series and analytical (columnar) databases
#why
Metrics, IoT, finance and product analytics all produce time-stamped data, and data engineering interviews ask how you'd store and query it. You should know why row stores struggle with analytics and what time-series and columnar databases do differently.
#model
A row store is a **filing cabinet of complete forms**: perfect for pulling one customer's form. Analytics asks "what's the average of box 7 across ten million forms?", so a **column store** keeps **all the box 7s together on one strip**. Reading one strip is far faster than opening ten million forms, and similar values on a strip compress beautifully.
#body
### OLTP and OLAP

| | OLTP (transactions) | OLAP (analytics) |
|---|---|---|
| Queries | Many small reads and writes by key | Few big scans and aggregates |
| Storage | Row-oriented | Column-oriented |
| Examples | PostgreSQL, MySQL | ClickHouse, Snowflake, BigQuery, Redshift, DuckDB |
| Schema | Normalised | Star or snowflake schema, wide tables |

### Why column stores are fast for analytics

- Read **only the columns** the query uses.
- **Compression** (run-length, dictionary, delta) shrinks similar values by 5–20×.
- **Vectorised execution** processes batches of values with CPU-friendly loops.
- Data skipping with min/max metadata per block, partitions and sort order.

They're slow for updating single rows and for point lookups; load data in batches.

### Time-series data

Append-mostly, ordered by time, queried by ranges, aggregated into buckets, and usually expired after a while.

| Database | Style |
|---|---|
| TimescaleDB | PostgreSQL extension: hypertables partitioned by time, continuous aggregates, compression |
| InfluxDB | Purpose-built, measurement + tags + fields |
| Prometheus | Pull-based metrics with labels, PromQL, local storage plus remote long-term storage |
| ClickHouse | Columnar, very fast for events and logs |
| Cassandra / DynamoDB | Time-bucketed partitions at huge write scale |

### Design points

- **Downsampling and rollups**: keep raw data for days, 1-minute averages for months, hourly for years (continuous aggregates, materialised views).
- **Retention policies** drop old chunks or partitions instead of deleting rows.
- **Cardinality**: in metrics systems each unique label combination is a series. Labels like user_id or request_id explode memory. Keep labels low-cardinality.
- **Late and out-of-order data**: decide how far back writes are accepted.
- Query in **time buckets**: `time_bucket('5 minutes', ts)` in TimescaleDB, `date_trunc` in PostgreSQL, `toStartOfInterval` in ClickHouse.

### Warehouses and lakes

- **Data warehouse** (Snowflake, BigQuery, Redshift): managed columnar SQL, storage separate from compute.
- **Data lake / lakehouse**: Parquet files in object storage with table formats like Apache Iceberg or Delta Lake, queried by Spark, Trino or DuckDB.
- Data reaches them through **ETL/ELT** pipelines or change data capture from the OLTP database.
#pit
Running heavy analytics on the production OLTP database :: Big scans compete with user traffic. Replicate to a warehouse or a read replica for reports.
High-cardinality labels in Prometheus :: A label per user or request creates millions of series and exhausts memory. Use logs or traces for per-request detail.
Row-by-row updates in a column store :: Each update rewrites large blocks. Batch inserts, and model changes as new rows.
Keeping raw data forever :: Storage and query cost grow without end. Roll up and expire.
#iq
What is the difference between OLTP and OLAP? :: OLTP handles many small transactional reads and writes by key with row-oriented, normalised storage. OLAP runs large scans and aggregates for analytics, usually on columnar, denormalised storage.
Why are columnar databases faster for analytics? :: They read only the needed columns, compress similar values heavily, process data in vectorised batches and skip blocks using min/max metadata, so scanning billions of values is cheap.
What makes time-series data different? :: It is append-mostly, ordered by time, queried by time ranges and aggregated into buckets, and older data is usually downsampled or deleted, so storage is partitioned by time and compressed.
What is downsampling? :: Replacing old raw data with aggregates such as 1-minute or hourly averages, keeping long history cheaply while raw detail is kept only for recent data.
What is cardinality in a metrics system? :: The number of unique label combinations, each creating a separate time series. High-cardinality labels like user IDs explode memory and slow queries.
How would you store IoT sensor readings from a million devices? :: A time-series or wide-column store partitioned by device and time bucket, batched writes, compression, rollups for dashboards and a retention policy, for example TimescaleDB, ClickHouse or Cassandra depending on scale.
What is a data lakehouse? :: Open-format files such as Parquet in object storage, managed by a table format like Iceberg or Delta Lake that adds transactions and schema evolution, queried by engines like Spark, Trino or DuckDB.
#take
- OLTP rows, OLAP columns.
- Columnar: read fewer columns, compress, vectorise.
- Time series: partition by time, roll up, expire.
- Watch label cardinality in metrics.
- Keep analytics off the production database.
#check
Which query benefits most from a column store? || Fetch order 42 || *Average order value per month over three years || Update one user's email || Insert one row :: Scans few columns over many rows.
A Prometheus label holds the user id. What problem follows? || Slow scrapes only || *A series per user: cardinality explosion || Data loss on restart || Wrong averages :: Each label value creates a new series.
What keeps years of metrics affordable? || Bigger disks || *Downsampling and retention policies || More indexes || Row storage :: Old data is kept as aggregates.
#cards
OLTP vs OLAP :: Small transactions vs big scans
Column store advantages :: Fewer columns read, compression, vectorised
Downsampling :: Raw recent, aggregates for old data
Metric cardinality :: Unique label combinations = series

@@ gx-vector | Vector databases and similarity search
#why
Vector search is now part of database interviews for backend and AI roles: "How does semantic search work?", "pgvector or a dedicated vector database?", "What is HNSW?". It builds on the embeddings lesson in AI Engineering and focuses on the database side.
#model
An embedding places each item on a **huge map** where similar meanings sit close together. A vector database answers "what's nearest to this point?". Measuring the distance to every point is exact but slow, so indexes build **shortcuts**, like motorways between neighbourhoods, and accept occasionally missing the very closest house.
#body
### Vectors and distance

- An embedding model turns text, images or audio into a vector of a few hundred to a few thousand numbers.
- Distance: **cosine** (angle; most text models), **dot product** (with normalised vectors, equivalent to cosine), **Euclidean (L2)**.
- Query: embed the question, find the **k nearest neighbours** (kNN), return those items.

### Exact versus approximate search

Exact kNN compares the query with every vector: fine for tens of thousands, too slow for millions. **Approximate nearest neighbour (ANN)** indexes trade a little **recall** for big speed-ups.

| Index | Idea | Trade-off |
|---|---|---|
| HNSW | Layered graph of neighbours; greedy search from coarse to fine | Fast and accurate; memory-hungry, slower builds |
| IVF (inverted file) | Cluster vectors; search only the nearest clusters | Less memory; recall depends on clusters probed |
| Product quantisation (PQ) | Compress vectors into short codes | Much less memory; some accuracy lost |
| DiskANN | Graph index on SSD | Billions of vectors on modest RAM |

Tuning knobs: HNSW `m` and `ef_construction` at build time and `ef_search` at query time; IVF `lists` and `probes`. Measure **recall@k** against exact search on a sample.

### Options

| Option | When |
|---|---|
| **pgvector** (PostgreSQL) | Vectors beside relational data, SQL filters, transactions; up to millions of vectors |
| Elasticsearch / OpenSearch | Already running search; hybrid BM25 + vector |
| Pinecone, Weaviate, Qdrant, Milvus, Chroma | Dedicated, large scale, managed options, advanced filtering |
| Redis, MongoDB Atlas, Cassandra | Vector search inside a database you already run |

```sql
CREATE EXTENSION vector;
CREATE TABLE docs (id bigserial PRIMARY KEY, body text, embedding vector(1536));
CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);
SELECT id, body FROM docs
WHERE tenant_id = 7
ORDER BY embedding <=> $1    -- cosine distance to the query vector
LIMIT 5;
```

### Filtering and hybrid search

- **Metadata filters** (tenant, date, permissions) with ANN: pre-filtering can starve the index of candidates; post-filtering can return too few results. Good engines filter during the graph search.
- **Hybrid search** combines keyword (BM25) and vector scores, often with reciprocal rank fusion, then a **re-ranker** model reorders the top results.

### Operations

- Store the source text and metadata, not just vectors; record the **embedding model and version**. Changing the model means re-embedding everything.
- Vectors are big: 1,536 floats × 4 bytes = 6 KB each, about 6 GB per million before index overhead. Use smaller dimensions or quantisation when you can.
- Deletes and updates can degrade graph indexes; rebuild periodically.
- Enforce **access control** in the query, so search never returns documents a user can't see.
#pit
Mixing embeddings from different models :: Vectors from different models aren't comparable. Store the model version and re-embed on change.
Assuming ANN is exact :: Approximate indexes miss some neighbours. Measure recall and tune ef_search or probes.
Filtering after retrieval only :: If 5 results are fetched and 4 belong to another tenant, the user sees 1. Filter inside the search or over-fetch.
A dedicated vector database too early :: For a few million vectors, pgvector next to your data is simpler and keeps transactions and filters.
#iq
What is a vector database? :: A store optimised for saving embedding vectors with metadata and finding the nearest vectors to a query vector quickly, using approximate nearest neighbour indexes and filters.
What is approximate nearest neighbour search? :: Finding vectors close to the query without comparing against every vector, using indexes like HNSW or IVF that are much faster and miss a small share of the true nearest neighbours.
How does HNSW work? :: It builds a multi-layer graph where each vector links to its near neighbours; sparse upper layers act as long-distance shortcuts. A search starts at the top and greedily moves closer layer by layer, then explores neighbours at the bottom.
Cosine similarity or Euclidean distance? :: Use the metric the embedding model was trained for, usually cosine for text. With normalised vectors, cosine, dot product and Euclidean give the same ranking.
pgvector or a dedicated vector database? :: pgvector when vectors live beside relational data, scale is up to millions and you want SQL filters and transactions. A dedicated database for very large scale, high query rates or advanced vector features, accepting another system to sync.
What is hybrid search? :: Combining keyword search like BM25 with vector similarity, merging the rankings, for example with reciprocal rank fusion, so exact terms and meaning both count. A re-ranker often refines the top results.
How do you measure the quality of a vector index? :: Compute recall@k against exact search on sample queries, together with latency and memory, and tune parameters like ef_search or probes to find the trade-off.
What happens when you change embedding models? :: Old and new vectors aren't comparable, so every item must be re-embedded and the index rebuilt, usually into a new index switched over once complete.
#take
- Embeddings + distance metric + kNN.
- ANN indexes (HNSW, IVF, PQ) trade recall for speed.
- pgvector first; dedicated stores at large scale.
- Filter inside the search; hybrid with BM25.
- Record the model version; re-embed on change.
#check
What does ef_search control in HNSW? || Vector dimensions || *How many candidates are explored at query time: recall vs speed || The distance metric || Disk usage :: Higher means better recall, slower queries.
A search returns 1 result instead of 5 because of a tenant filter applied afterwards. What fixes it? || A bigger model || *Filter inside the search or over-fetch before filtering || Euclidean distance || More shards :: Post-filtering removes most of the candidates.
You switch to a new embedding model. What must happen? || Nothing || Only new documents use it || *Re-embed every document and rebuild the index || Change the metric :: Vectors from different models can't be compared.
#cards
ANN :: Approximate nearest neighbour: fast, not exact
HNSW :: Layered neighbour graph, greedy search
recall@k :: Share of true neighbours found
pgvector operator <=> :: Cosine distance
