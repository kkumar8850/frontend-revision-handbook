@@ html-a11y
How would you preserve focus across independently deployed page fragments? :: Let the shell own navigation and focus restoration. Each fragment exposes a labelled entry point and signals readiness. If it fails to load, move focus to a stable fallback and announce the failure.

@@ css-arch
How would you support tenant branding without shipping a stylesheet per tenant? :: Publish semantic CSS variables with safe defaults. Resolve a validated token set at the tenant boundary and cache it separately from shared component styles. Test contrast and prevent theme leakage during tenant switches.

@@ js-loop
How would you budget main thread time across third-party widgets? :: Reserve time for user input, measure each widget on slower devices and defer nonessential work. Move computation off the main thread where possible. Provide a kill switch for vendors that exceed their budget.

@@ br-vitals
How would you measure user experience across a site with mixed rendering models? :: Instrument initial navigation and client transitions separately. Record standard page metrics alongside custom route timing, tag rendering strategy and compare similar devices. Sample traces to explain changes in tail latency.

@@ sec-3p
How would you isolate a third-party widget that must receive limited customer data? :: Run the widget on an isolated origin in a restricted iframe. Send only approved fields through a versioned message contract. Check origin, sender and payload, revoke access on logout and provide a fallback.

@@ st-offline
How would you reconcile offline edits after a server schema change? :: Version queued operations and migrate them on replay. Use stable operation IDs and base revisions. Preserve unsupported edits for recovery, surface conflicts and test an old client reconnecting after several upgrades.

@@ ca-cdn
How would you invalidate global product pages without flooding the origin? :: Tag cached responses by product and publish invalidations after price commits. Coalesce simultaneous misses, stagger expirations and prewarm popular pages. Keep checkout authoritative and monitor stale age and origin load.

@@ ts-boundaries
How would you evolve shared TypeScript contracts across independently released clients? :: Publish versioned schemas and generated types. Add fields compatibly, validate at runtime and test against the oldest supported consumer. Use adapters for breaking changes and retire versions using adoption data.

@@ re-patterns
Where would you draw extension boundaries in a React component platform? :: Keep selection, focus and accessibility in a tested core. Expose typed slots for rendering and controlled callbacks for behaviour. Version public interfaces, document lifecycle guarantees and test extensions against core upgrades.

@@ nx-upgrade
How would you run two routing systems under one domain during migration? :: Route paths through a single entry point with explicit ownership. Share session and URL conventions, use full navigation across incompatible boundaries and preserve redirects. Switch routes independently and monitor fallback traffic.

@@ ng-upgrade
How would you replace an Angular application one business capability at a time? :: Put routing and authentication in a stable shell. Extract one capability behind a defined interface and avoid sharing framework internals. Route a small cohort to the replacement, compare behaviour and retire the old path gradually.

@@ vu-arch
How would you isolate per-request state in a server-rendered Vue platform? :: Create the Vue app, router and store per request. Share immutable configuration only. Serialise approved state for hydration and run concurrent requests with distinct accounts to check for cross-user leakage.

@@ te-strategy
How would you test compatibility across independently released frontend packages? :: Publish contract fixtures and run consumer tests against candidate packages. Cover the supported version matrix with representative applications, use canary releases and block incompatible public API changes until a migration exists.

@@ to-release
How would you distribute immutable frontend builds across multiple regions? :: Publish content-addressed assets to each region before switching the entry document. Verify regional availability, retain previous versions for open tabs and roll back by moving the release pointer.

@@ sd-scale
How would you keep a frontend shell usable when a remote module fails? :: Load each remote behind a timeout and error boundary. Keep navigation and session state in the shell, validate compatible versions and offer a local fallback. Test failed downloads and incompatible releases independently.

@@ ir-lead
How would you resolve two competing platform designs with no clear cost winner? :: Compare both designs against failure recovery, change cost and operational ownership. Prototype the most uncertain constraint, record the decision and define a measurable trigger for revisiting it.

@@ sc-team
How would you let old and new clients coexist through an API rename? :: Accept both names through a compatibility adapter, define precedence for conflicting inputs and normalise to one internal field. Measure old-client use and remove the old name after the announced support window.

@@ nd-scale
How would you isolate interactive traffic from CPU-heavy jobs in Node.js? :: Place expensive work behind a bounded queue and isolated worker pool. Return a job reference, cap per-tenant concurrency and shed excess load. Scale on queue age while protecting interactive latency.

@@ ex-structure
How would you split a shared Express API while preserving client behaviour? :: Keep the public contract behind a gateway. Extract one route group with its own data owner, shadow safe reads and compare responses. Move writes to one authority and retain a route-level rollback path.

@@ ns-micro
How would you prevent lost events between a NestJS service and its broker? :: Commit the event to an outbox in the same transaction as the business update. A relay publishes and retries with a stable ID. Consumers deduplicate, and operators monitor the age of unpublished rows.

@@ py-prod
How would you offer multiple Python runtimes without duplicating every service? :: Maintain a small set of versioned runtime images with common telemetry and deployment contracts. Pin dependencies per application, test each supported combination and publish retirement dates to contain maintenance cost.

@@ dj-orm
How would you migrate a heavily used Django table without a long write outage? :: Add compatible nullable fields first, deploy readers that tolerate both shapes and backfill in bounded batches. Validate counts, switch reads gradually and remove old fields after older writers have drained.

@@ fa-async
How would you put a bound on downstream concurrency across FastAPI replicas? :: Start with the dependency’s safe capacity. Divide the budget across replicas with a safety margin or enforce a shared limit at a gateway. Bound queues, reject excess work and test during autoscaling.

@@ fl-scale
How would you move Flask sessions off one host while users remain signed in? :: Introduce a shared session store with expiry and a compatibility reader for existing sessions. Migrate on access, keep revocation authoritative and verify requests can alternate between nodes without losing identity.

@@ pt-suite
How would you give parallel tests isolated databases with realistic data? :: Build a sanitised database snapshot per schema version. Provision isolated clones per worker with unique credentials, seed test-specific records and discard clones afterwards. Limit concurrent provisioning to avoid exhausting storage.

@@ cl-reliable
How would you design a job pipeline that tolerates worker crashes after a side effect? :: Persist an operation ID before dispatch and send it to an idempotent provider. Record the outcome before acknowledging. After an uncertain result, query the provider or reconcile manually before retrying an irreversible action.

@@ pd-merge
How would you join two datasets that exceed the memory of any single worker? :: Hash partition both inputs by the same key, spill partitions to disk and join matching partitions independently. Detect skew and split hot keys carefully. Reconcile row counts and unmatched records before publishing.

@@ pc-design
How would you build a restartable Python file processor for daily imports? :: Split immutable input into resumable ranges. Record the file version and commit each range’s output with its checkpoint. Make replay safe through deterministic keys and quarantine invalid rows with enough context to retry.

@@ lx-trouble
How would you protect latency-sensitive Linux processes from batch workloads? :: Separate processes into control groups. Reserve CPU and memory for interactive work, cap batch throughput and monitor resource pressure. Move jobs to dedicated hosts if shared storage still causes tail latency spikes.

@@ gt-flow
How would you preserve release traceability across a dozen Git repositories? :: Record source revisions, artifact digests and dependency versions in a release manifest. Promote the exact tested set, preserve build provenance and verify that any deployed service can be traced to its source and rollback version.

@@ dk-file
How would you rebuild a fleet of images after a critical base update? :: Maintain a dependency graph from base digest to deployed services. Trigger reproducible rebuilds, verify final image contents and release by risk and region. Monitor remaining vulnerable deployments and keep a validated fallback.

@@ ci-deploy
How would you design regional rollouts that stop on customer impact? :: Promote one immutable artifact through progressively larger regions. Compare user errors and latency with a control cohort. Require enough traffic to decide, pause on missing data and automate rollback for reversible failures.

@@ k8-scale
How would you scale queue workers without overwhelming a shared database? :: Scale on queue age with a hard concurrency ceiling derived from database headroom. Pool connections, slow intake when latency rises and keep a reserve for interactive traffic. Test a backlog draining after an outage.

@@ aw-design
How would you design regional recovery for a write-heavy ordering service? :: Define acceptable write loss and recovery time first. Replicate orders across regions, fence the previous writer before promotion and deduplicate retries by order ID. Rehearse replication lag, failover and reconciliation.

@@ az-devops
How would you separate Azure deployment permissions across multiple business units? :: Use distinct workload identities per environment and business unit, scoped to the resources each pipeline manages. Separate approval from execution and audit role inheritance. Test that a development pipeline cannot change production.

@@ tf-state
How would you divide Terraform state to limit the impact of a failed change? :: Split by lifecycle, environment and owner. Expose stable outputs through narrow interfaces and keep state access restricted. Use independent locks and backups. Avoid circular dependencies and practise recovering one stack in isolation.

@@ an-scale
How would you keep configuration consistent across intermittently connected sites? :: Publish signed, versioned desired state to local controllers. Apply idempotently when connectivity returns and retain the last known good configuration. Record drift and block outdated changes from overwriting newer local decisions.

@@ mo-slo
How would you build one availability measure across a chain of services? :: Measure eligible user journeys at the boundary and count success within a deadline. Correlate downstream calls by trace ID for diagnosis. Avoid counting internal retries as separate users and report regional failures separately.

@@ ds-policy
How would you verify software provenance across multiple build systems? :: Require each trusted builder to attest the source revision, inputs and output digest. At deployment verify identity and provenance against policy. Reject mismatches, log exceptions and test revocation of a compromised builder.

@@ ao-auto
How would you prevent automated remediation from amplifying an outage? :: Use one coordinator per affected resource with leases, cooldowns and action limits. Start on a small subset, verify independent health signals and halt if impact spreads. Keep a manual disable switch and action history.

@@ ml-monitor
How would you detect model drift when verified outcomes arrive months later? :: Monitor input shifts, prediction distributions and proxy outcomes by cohort. Keep a versioned link from predictions to eventual labels. Backfill quality metrics when labels arrive and validate proxy alerts against actual errors.

@@ dv-talk
How would you remove a shared deployment service as a single point of failure? :: Separate release authorisation from regional execution. Replicate verified manifests and artifacts, let regions finish approved work during isolation and pause unverified changes. Test controller loss and reconcile deployment state on recovery.

@@ mt-cases
How would you design a test environment for workflows spanning five vendors? :: Put versioned simulators at vendor boundaries with scenarios for delays and partial failures. Validate them against sandbox contracts. Reserve a small integrated environment for critical journeys and reconcile callbacks using trace IDs.

@@ is-manage
How would you connect requirements to test evidence across tools and teams? :: Assign stable IDs to requirements, tests, builds and results. Connect tools through versioned events, preserve the evidence for each release and flag requirements whose latest change lacks an applicable passing test.

@@ sq-checks
How would you compare billions of records between systems with different update schedules? :: Choose a common watermark and compare partition counts and canonical checksums at consistent snapshots. Drill into differing partitions by stable key. Recheck late events separately and retain evidence of unresolved discrepancies.

@@ ap-adv
How would you test a public API used by clients you cannot observe directly? :: Publish a machine-readable contract and retain representative historical clients. Check schema changes, error behaviour and pagination against them. Stage new behaviour through opt-in versions and monitor unexpected response patterns.

@@ sl-grid
How would you isolate browser sessions for teams sharing a Selenium Grid? :: Provision disposable sessions with separate browser profiles, test accounts and download directories. Apply per-team quotas and bounded session lifetimes. Verify cleanup after node crashes and restrict access to screenshots.

@@ pw-ci
How would you distribute browser tests across workers with very different execution times? :: Estimate work from historical duration per worker class. Use a shared queue with small balanced groups and unique test data. Reassign abandoned work with leases and preserve original failures separately from retries.

@@ cy-structure
How would you keep browser fixtures aligned with evolving service contracts? :: Generate baseline fixtures from versioned schemas and maintain reviewed examples for business edge cases. Validate mocks against provider responses and run a small real integration suite to detect behaviour the schema misses.

@@ fw-strategy
How would you support several test languages without duplicating business rules? :: Express business examples in language-neutral data with stable IDs and expected outcomes. Keep thin language-specific drivers and run the same conformance cases against each. Version the examples with the contract.

@@ pf-workload
How would you model a flash sale when the load generator itself can saturate? :: Use several synchronised generators with independent monitoring and open arrival rates. Verify achieved load against ingress counts. Model hot items, retries and abandonment. Discard runs where the generators miss their schedule.

@@ mb-quality
How would you measure mobile reliability when devices are frequently offline? :: Persist compact event counters locally with session IDs and timestamps. Upload in bounded batches after reconnect, deduplicate and account for late arrivals. Report coverage gaps because devices that never reconnect remain unobserved.

@@ st-access
How would you verify tenant boundaries consistently across APIs and background jobs? :: Carry a verified tenant context through requests and queued work. Enforce resource ownership at the data boundary and recheck permissions before delayed actions. Run isolation tests across APIs, exports, caches and workers.

@@ et-migration
How would you validate a migration while both data stores still receive writes? :: Capture changes with source positions and stable event IDs. Assign an authoritative writer per key during transition. Reconcile both snapshots at common watermarks, investigate conflicts and stop cutover on unexplained differences.

@@ qr-strategy
How would you design a release quality signal for independently deployed services? :: Combine service contract results, critical journey probes and canary outcomes by deployed version. Preserve hard stops for severe failures so averages cannot hide them. Mark missing or stale evidence explicitly.

@@ al-complexity
How would you choose between exact and approximate counts under a strict memory cap? :: Use exact counts for bounded keys or decisions requiring precise totals. For distinct estimates use a mergeable sketch with a stated error bound. Validate against exact samples and route borderline decisions to exact computation.

@@ al-window
How would you compute rolling activity counts across partitions with late arrivals? :: Partition events by key and maintain time buckets with event-time watermarks. Merge partial aggregates for each window and issue versioned corrections for permitted late arrivals. Bound state using retention and track discarded events.

@@ al-merge
How would you sort a terabyte of records while preserving the order of ties? :: Attach the original offset to each record, sort bounded chunks by key and offset and write sorted runs. Merge with the same comparator in bounded fan-in passes. Verify ordering and input counts after each restart.

@@ ll-merge
How would you merge sorted linked streams when only a few sources fit in memory? :: Keep one head per active source in a min-heap. If even the heads exceed memory, merge bounded groups into intermediate runs and repeat. Persist source offsets and use a deterministic tie breaker during recovery.

@@ sk-queue
How would you balance urgent jobs and fair access across tenants in a shared queue? :: Use per-tenant queues with weighted fair scheduling. Reserve a bounded share for urgent jobs and age waiting work. Account for job cost, enforce admission limits and test continuous high-priority arrivals.

@@ bt-bst
How would you choose a tree structure for a disk-backed range index? :: Use a B+ tree with nodes sized for storage pages and linked leaves for sequential scans. Tune fill factor against insert frequency. Compare page reads, splits and write amplification with a write-optimised alternative.

@@ gr-topo
How would you plan incremental rebuilds for a graph of a million dependencies? :: Store forward and reverse edges. Traverse dependants of changed nodes, stop at unchanged output hashes and schedule the affected subgraph topologically. Detect cycles and version cached results by inputs and toolchain.

@@ dp-states
How would you fit a dynamic program into memory while retaining a reconstructable solution? :: Use rolling rows for scores and store periodic checkpoints. During reconstruction recompute the intervals between checkpoints with consistent tie breaking. Choose checkpoint spacing by measuring peak memory and extra work.

@@ ae-models
How would you route requests between models with different latency and privacy constraints? :: Classify data before routing and exclude providers that cannot handle it. Choose among eligible models by measured quality, remaining deadline and cost. Apply the same restrictions on fallback and return a safe failure when none qualify.

@@ ae-context
How would you budget context across instructions, conversation history and retrieved documents? :: Reserve space for mandatory instructions and output first. Keep recent turns and validated task state, retrieve evidence by relevance and remove duplicates. Record dropped material and test long conversations for missing constraints.

@@ ae-ragadv
How would you keep retrieval results current when document permissions change? :: Propagate permission changes to the index but enforce current access again before returning content. Key caches by access scope and revision. Invalidate revoked material immediately and deny access when permission cannot be verified.

@@ ae-multiagent
How would you prevent two agents from executing the same external action? :: Route actions through a single execution service. Reserve a unique business operation ID transactionally and reuse it with the external provider. Reconcile uncertain outcomes before retrying and retain an audit record for each attempt.

@@ ae-speech
How would you keep live captions responsive when the network becomes unreliable? :: Number audio segments and buffer a small window locally. Show provisional text and reconcile final transcripts by sequence. Switch to local recognition where available, mark missing audio and bound delay instead of replaying an unlimited backlog.

@@ ae-evals
How would you build an evaluation pipeline that detects regressions in rare tasks? :: Maintain a versioned test set stratified by task and risk. Oversample rare critical cases and report them separately from traffic-weighted averages. Compare paired outputs across runs and block releases on confirmed severe regressions.

@@ ae-data
How would you maintain training data lineage when examples can be withdrawn? :: Assign stable example IDs and track dataset snapshots, transformations and model runs. Propagate withdrawals through derived datasets and exclude them from future runs. Identify affected models for review or retraining and verify removal with audit records.

@@ ae-serving
How would you serve short interactive prompts alongside long batch jobs? :: Partition queues by workload and reserve interactive capacity. Batch compatible requests under a token budget, limit long prefill work and age batch requests to avoid starvation. Monitor latency, throughput and per-tenant fairness.

@@ ae-responsible
How would you minimise sensitive data in an AI service while preserving auditability? :: Redact inputs before logging and separate restricted evidence from routine telemetry. Record policy decisions, model versions and opaque operation IDs. Limit retention and access, then test incident reconstruction without exposing raw prompts.

@@ ae-sysagent
How would you resume a long-running agent workflow after a crash during approval? :: Persist a versioned proposal with actor, scope and expiry. On restart verify approval against that exact proposal and recheck permissions and current data. Execute once using a durable operation ID and reconcile ambiguous results.

@@ nb-subnet
How would you allocate network address space for regions with uneven growth? :: Allocate non-overlapping regional blocks with contiguous growth space and summarisation boundaries. Track utilisation centrally, reserve ranges for new sites and review the trade-off between wasted space and future renumbering.

@@ sw-redund
How would you limit the failure domain of a campus switching loop? :: Keep layer-two domains small and route between access blocks. Use consistent spanning-tree roots, edge protections and storm limits. Monitor topology changes and verify in a lab that a loop stays inside one segment.

@@ rt-bgp
How would you design regional routing that tolerates a provider failure without oscillation? :: Use explicit route preferences, diverse paths and health signals that reflect actual service reachability. Withdraw unhealthy routes with bounded detection time and require sustained recovery before restoring preference. Test repeated partial failures.

@@ wn-wifi
How would you separate guest and employee wireless access across many campuses? :: Map authenticated identities to separate network segments. Give guests internet-only egress and enforce employee policies consistently at each site. Isolate management traffic and test roaming, failed authentication and loss of central services.

@@ dn-dc
How would you plan a data centre fabric for unpredictable east-west traffic? :: Use a leaf-spine topology with multiple equal-cost paths. Estimate oversubscription from measured traffic and test large flows under link loss. Reserve expansion ports and monitor congestion by path rather than fabric-wide averages.

@@ op-auto
How would you recover from a partially applied configuration across hundreds of routers? :: Persist the intended version and per-device checkpoints. Stop on a failed health gate, compare actual and desired state and isolate unreachable devices. Resume idempotently or restore compatible prior configurations in dependency order using independent management access.

@@ dbf-acid
How would you protect a cross-row business rule under concurrent writes? :: Use a database constraint when possible. Otherwise serialise access through a shared parent row or use serializable transactions with bounded retries. Ensure every writer follows the rule and test conflicting changes to different rows.

@@ sx-window
How would you calculate rolling retention without scanning every event for every report? :: Materialise each user’s first qualifying date and deduplicate activity by user and day. Aggregate by cohort and elapsed period, update changed partitions for late arrivals and keep incomplete periods separate from observed drop-off.

@@ rd-repl
How would you guarantee customers see their own writes when reads use replicas? :: Return a commit position with the write and propagate it with subsequent reads. Choose a replica that has replayed that position or wait briefly before falling back to the primary. Bound waiting and monitor fallback load.

@@ nq-cap
How would you keep inventory correct during a network partition? :: Keep one authoritative writer per stock partition or allocate bounded regional quotas in advance. Reject reservations when authority or quota is unavailable. Deduplicate retries and reconcile outstanding holds before reallocating stock.

@@ gx-vector
How would you migrate vector indexes between incompatible embedding models? :: Build a separate versioned index, backfill documents and capture ongoing changes. Embed each query with the model matching its index. Compare shadow results, switch traffic gradually and retain the old pipeline for rollback.

@@ dd-shard
How would you split a hot tenant without changing public identifiers? :: Resolve stable tenant IDs through a versioned routing directory. Partition within the tenant by a second stable key, backfill and replay changes. Fence old writers during cutover and handle cross-partition queries explicitly.

@@ re-forms
How would you design a form engine that can resume drafts across schema versions? :: Persist a schema version with each draft. Migrate through tested steps, retain unrecognised values for recovery and rerun current validation. Let users review changed fields and keep the original draft until migration succeeds.

@@ re-testing
How would you validate a shared React library against multiple consumer versions? :: Test supported React and dependency combinations with consumer fixtures. Build candidate packages into representative apps and check behaviour, accessibility and public types. Publish a prerelease and retain compatibility adapters during migration.

@@ re-perf
How would you design a React grid for live updates and a million searchable rows? :: Push filtering, sorting and cursor pagination to the server. Virtualise visible rows and subscribe to relevant updates using stable IDs and versioned snapshots. Bound local cache size and resynchronise on sequence gaps.

@@ re-statemgmt
How would you keep state consistent across React applications deployed separately? :: Keep a single owner for each domain and exchange versioned events rather than sharing a mutable store across applications. Use URLs for navigation state and refetch authoritative data after missed updates or incompatible events.

@@ re-errors
How would you keep a React application usable when optional services are unavailable? :: Separate critical content from optional widgets. Give each optional dependency its own timeout, loading state and error boundary. Preserve user input during retries, label stale data and test simultaneous failures under slow connections.

@@ re-a11y
How would you manage keyboard navigation across nested React portals? :: Give a shared overlay manager ownership of the focus stack. Limit interaction to the top modal, label each dialog and restore focus to a valid trigger on close. Handle removed triggers and nested dismissal with explicit fallbacks.

@@ re-data
How would you prevent a React dashboard from causing a burst of downstream requests? :: Collect page requirements before rendering. Batch compatible lookups, deduplicate in-flight reads within the right account scope and bound concurrency at the gateway. Stream optional panels and measure downstream fan-out per page.

@@ js-async
How would you coordinate cancellation across a tree of JavaScript requests? :: Give the root operation a cancellation signal and pass it to child tasks. Combine local deadlines with parent cancellation, clean up listeners and distinguish shared work from owned work. Test aborts during both network calls and retry delays.

@@ js-modules
How would you let multiple JavaScript applications share dependencies safely? :: Share stable dependencies through a versioned runtime contract. Keep incompatible versions isolated and give singleton libraries an explicit host owner. Validate combinations at build time and fall back to compatible bundles if a remote fails.

@@ js-memory
How would you bound browser memory for a live stream with unlimited history? :: Retain a bounded window of recent events and page older history from durable storage. Maintain cursors and sequence numbers for recovery. Evict offscreen objects, cap pending work and measure memory over sustained bursts.

@@ js-errors
How would you keep client error reporting reliable during a large outage? :: Bound the local queue, deduplicate repeated errors and sample high-volume events while retaining counts. Send batches with jitter and backoff through an independent endpoint. Prevent reporting failures from recursively generating more reports.

@@ ts-config
How would you structure TypeScript builds for a monorepo with hundreds of packages? :: Use project references along an acyclic dependency graph. Publish declaration boundaries, cache outputs by compiler options and inputs and rebuild affected dependants when public types change. Compare incremental output with clean builds.

@@ nx-cache
How would you coordinate Next.js cache invalidation across regions? :: Publish durable versioned invalidation events after writes. Map tags to affected entries in each region and ignore obsolete events. Use bounded expiry as a fallback, deduplicate refreshes and monitor propagation lag.

@@ sd-api
How would you aggregate five services for a high-latency mobile connection? :: Provide a client-specific aggregation endpoint. Fetch independent data concurrently under a shared deadline and return explicit partial results for optional sections. Cache only within correct access scopes and measure payload size and tail latency.

@@ sd-chat
How would you preserve chat ordering when a user reconnects from another device? :: Assign a monotonic sequence within each conversation and keep stable message IDs. Resume from a durable cursor, fetch missing ranges and deduplicate overlapping live deliveries. Keep read receipts separate from message ordering.

@@ bd-services
How would you design shared customer data for twenty services without a shared database? :: Give one service ownership of customer data. It publishes versioned change events through an outbox, and consumers keep only the fields they need in a local copy. Offer a synchronous read for cases that need the latest value, plus replay to rebuild copies and a process for erasing personal data everywhere.

@@ bd-notify
How would you design a notification platform for teams in several regions with data residency rules? :: Keep personal data, templates and delivery logs in the user's home region and route requests there by a region id. Share the code and the configuration, not the data. Isolate tenants with quotas and separate queues, and report only aggregated numbers globally.
@@ jv-virtual
When would you base a new Java platform on virtual threads, and what would you still plan for? :: For services that mostly wait for databases and other services, it's my default, because blocking code stays simple and still scales. What I still have to plan is the protection of everything behind it: limits for each dependency, timeouts, bounded connection pools and load shedding, because the thread pool no longer limits the traffic by accident. For calculations, I keep a separate fixed pool.
@@ sb-services
A company with 40 Spring services says that every change touches five of them. What do you recommend? :: That's a sign of wrong boundaries, not of too few tools. I look at which services change together and who owns them, and compare that with the business areas. Services that always change together should be merged. Where data is shared, I define one owner and events for the others. I do it step by step, starting with the pair that hurts most, and measure how many services a typical change touches.
@@ go-runtime
You run hundreds of Go services on Kubernetes and have to cut the infrastructure cost by 30 percent. Where do you start? :: With the gap between what is requested and what is used, because that's usually the largest saving and needs no code. I set memory limits together with GOMEMLIMIT, and check that the CPU limits fit GOMAXPROCS. Then I take continuous profiles of the ten most expensive services and use them for profile-guided builds and for finding allocations. Each team gets its cost on a dashboard, so the saving lasts.
@@ gw-grpc
Would you use gRPC for all communication in a system with Go, Java and browser clients? :: Between the services, yes, if the teams accept the tooling: one schema, generated clients and deadlines that travel along. For browsers, I'd offer a thin layer with JSON, or Connect, which serves both from the same schema. Things that only need to be announced go over events and not over calls. The schemas are in one repository with a check for breaking changes, because that's where such systems usually break.
@@ rw-prod
Under which conditions would you introduce Rust into a company that uses Java and Go? :: I need a clear reason, such as strict latency, high load with expensive hardware, or safety in code close to the system. I need at least three or four people who want to maintain it, and a first project with a clear border, such as a library behind an existing interface. I'd define the exit as well: if it doesn't bring the expected numbers after a few months, we go back. And I'd provide the same base as for other languages: logging, metrics, builds and templates.
@@ rs-traits
You design the public API of a Rust library that many teams will use. What do you pay attention to? :: I keep the surface small and accept general types, such as a string slice or anything that converts into one. Errors are an enum marked as non-exhaustive, so I can add cases later. I think carefully before I show types of other crates, because their versions then become part of my API. Traits that others shouldn't implement are sealed. In the CI, a tool checks for breaking changes.

@@ en-project
How would you explain a complex system design in English to people who aren't engineers? :: I'd start with the problem and what changes for them, in one or two sentences without technical terms. Then I'd show one simple picture with three to five parts and follow a single example through it, such as one order. I'd name the main trade-off in their terms, such as cost, time or risk, and say what decision I need from them. Details stay in a document for those who want them, and I'd ask someone to repeat the decision, to check that we understood each other.
