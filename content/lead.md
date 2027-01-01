@@ html-a11y
How would you get five teams to fix keyboard traps before the next release? :: Reproduce the blocked journeys with a keyboard. Assign each trap to a component owner, fix shared dialogs first and require a keyboard walkthrough before release. Retest the full journey across team boundaries.

@@ css-arch
How would you retire conflicting CSS conventions without freezing delivery? :: Inventory conflicting selectors and agree on a layer order with team representatives. Migrate one screen behind visual checks, block new global overrides and retire old rules only after consumers move.

@@ js-loop
How would you coach a team whose fixes move long tasks into microtasks? :: Record input delay before and after the change. Demonstrate how a chain of resolved promises drains before paint. Pair on chunking work across tasks or moving it to a worker and measure again.

@@ br-vitals
Two teams dispute who owns poor mobile responsiveness. How would you resolve it? :: Break down interaction latency by route, device and interaction. Review a shared trace, assign fixes to the owners of the slow handlers and rendering work, then compare field percentiles after rollout.

@@ sec-3p
Marketing needs a tracking script tomorrow. What review would you lead? :: Ask what event data is essential and who receives it. Bring privacy and engineering owners together, test consent and performance, and agree on a rollback switch. Defer launch if required checks remain open.

@@ st-offline
How would you prioritise reports of lost offline edits that nobody can reproduce? :: Treat potential data loss as urgent. Preserve drafts, gather redacted operation IDs and reconstruct offline timelines. Pair support with engineering to simulate interruptions. Track unsynced edits and verify recovery before closing the incident.

@@ ca-cdn
How would you coordinate a stale price incident across storefront and CDN teams? :: Compare the price at origin, edge and checkout for the same item and currency. Assign targeted invalidation to the CDN owner and display safeguards to storefront. Verify affected regions and reconcile impacted orders.

@@ ts-boundaries
How would you introduce runtime validation to a team relying on type assertions? :: Show a failing production payload that passes compilation. Start at a high-risk boundary, infer types from the validator and track rejected shapes. Expand with reusable examples and clear ownership of schema changes.

@@ re-patterns
Three teams have forked a React table. How would you agree on a shared version? :: Compare the forks on real screens. Agree on shared behaviour and extension points, name maintainers and pilot one migration. Track remaining forks and let genuinely different use cases stay separate.

@@ nx-upgrade
How would you lead a Next.js router migration while shipping weekly features? :: Map routing dependencies, start with a low-risk route and split work by ownership. Keep weekly releases flowing with route-level rollback. Compare navigation, analytics and errors before migrating shared layouts.

@@ ng-upgrade
How would you sequence Angular upgrades across teams with conflicting dependencies? :: Build a compatibility matrix for Angular, shared libraries and build tools. Upgrade a reference application first, publish a supported sequence and assign library blockers. Gate each wave on integration tests and a rollback build.

@@ vu-arch
How would you resolve disagreement about shared state ownership in Vue? :: Ask each team to identify who writes the data, who consumes it and how long it lives. Keep local inputs in components, share durable cross-route state and document the decision with one worked example.

@@ te-strategy
How would you shift frontend tests away from fragile snapshots without losing coverage? :: Review recent failures and identify snapshots that change without detecting defects. Replace them with behaviour assertions and focused visual checks. Introduce deliberate failures to verify coverage before deleting the original tests.

@@ to-release
How would you reduce emergency frontend releases without making approvals slower? :: Group emergency releases by cause. Automate the checks that catch repeat failures and stage risky features behind flags. Give teams a rehearsed rollback path and track change failure rate alongside delivery time.

@@ sd-scale
How would you decide whether a small team should adopt micro-frontends? :: Identify whether independent deployment is a real bottleneck. Compare a modular application with a small remote pilot on build time, user latency and on-call cost. Agree on exit criteria before committing a small team.

@@ ir-lead
Your strongest developer blocks every design review. How would you intervene? :: Discuss specific examples privately and ask what risks they see. Separate blocking issues from preferences, time-box discussion and rotate decision ownership. Follow up on review delays and whether quieter engineers participate.

@@ sc-team
A backend change breaks several screens days before launch. How would you lead recovery? :: Confirm the contract change with a failing example. Assign separate owners for restoring compatibility and testing affected screens. Agree on a release cutoff, communicate impact and add a shared contract check.

@@ nd-scale
How would you divide ownership when slow Node.js jobs delay customer requests? :: Trace queue time and event loop lag together. Assign request latency to the API owner and job throughput to the worker owner. Agree on a shared saturation alert and test the handoff under peak load.

@@ ex-structure
How would you stop Express route handlers accumulating business logic? :: Review a complicated handler with the team. Extract rules into a service with explicit inputs, leave HTTP translation in the route and demonstrate independent tests. Apply the pattern to touched routes during reviews.

@@ ns-micro
How would you help a NestJS team move from direct calls to reliable events? :: Choose one workflow, document delivery guarantees and teach handlers to tolerate duplicates. Assign replay and monitoring ownership. Rehearse delayed delivery and compare business outcomes before removing the direct call.

@@ py-prod
How would you lead a Python runtime upgrade with poorly maintained dependencies? :: Inventory unsupported dependencies and identify owners. Run tests on both runtimes, isolate packages needing replacement and pilot a low-risk service. Keep the old image available until production metrics and scheduled jobs agree.

@@ dj-orm
How would you stop recurring Django query regressions across several squads? :: Use slow traces to identify expensive endpoints and add query budgets to representative Django tests. Teach teams to inspect query plans and eager loading. Assign endpoint owners and monitor latency as data grows.

@@ fa-async
How would you teach a FastAPI team to recognise blocking work in async handlers? :: Demonstrate event loop lag under a blocking dependency. Pair on moving blocking calls into a bounded pool or using an async client. Add concurrency tests and review timeouts on outbound calls.

@@ fl-scale
How would you decide if a Flask rewrite is worth delaying a release? :: Measure delivery delays and production failures attributable to Flask. Compare targeted changes with a prototype rewrite on one endpoint. Include migration and training costs and agree on a stop condition with product.

@@ pt-suite
How would you cut a slow pytest suite while keeping developers confident? :: Profile setup and execution separately. Remove redundant fixtures, parallelise independent groups and keep a fast change-focused suite plus scheduled full coverage. Track missed failures and time to first useful feedback.

@@ cl-reliable
How would you coordinate recovery when a Celery retry sends duplicate invoices? :: Pause affected delivery, identify duplicate invoice IDs and reconcile with the provider before replay. Assign customer communication and remediation separately. Add a uniqueness check and simulate a worker crash before acknowledgement.

@@ pd-merge
Analysts report different totals after a pandas merge. How would you settle the discrepancy? :: Agree on row grain, join keys and expected cardinality. Compare unmatched keys, duplicates and null handling on a small example. Add merge validation and reconcile totals before publishing corrected numbers.

@@ pc-design
How would you assess a candidate whose Python solution works only for small inputs? :: Ask for a complexity estimate and a concrete input that breaks the solution. Offer a larger constraint and observe how they revise the approach. Score correctness, reasoning and communication consistently against the rubric.

@@ lx-trouble
How would you organise a Linux incident when every team blames another service? :: Name an incident coordinator and assign one person to mitigation. Align timestamps across host metrics and request traces, give each team a falsifiable hypothesis and publish regular updates until customer latency recovers.

@@ gt-flow
How would you move a team from monthly integration branches to daily merges? :: Measure integration pain and start with a pilot team. Split features behind flags, agree on short review windows and protect main with fast checks. Track branch age, conflicts and failed builds before expanding.

@@ dk-file
How would you get teams to maintain shared Docker base images? :: Give the platform team ownership of patched bases and service teams ownership of adoption. Automate update proposals, publish support windows and track deployed digest age. Run compatibility tests before retiring old images.

@@ ci-deploy
How would you stop teams bypassing a slow deployment gate? :: Interview teams about delays, separate queue time from execution and remove duplicate checks. Parallelise independent jobs and provide a documented emergency route. Track bypass frequency and escaped defects together.

@@ k8-scale
Two teams keep exhausting a Kubernetes cluster. How would you negotiate capacity? :: Measure requests, actual consumption and business priority with both teams. Agree on quotas, burst rules and protected capacity for critical work. Review denied workloads and adjust after a peak traffic rehearsal.

@@ aw-design
How would you lead an AWS cost review without undermining reliability? :: Attribute costs by service and unit of demand. Start with idle capacity and waste, then test rightsizing against peak traffic and failover. Treat savings as provisional until reliability targets still hold.

@@ az-devops
How would you standardise Azure pipelines while preserving team autonomy? :: Define reusable templates for build, checks and promotion. Let teams own their tests through versioned extension points. Pilot with contrasting services and provide an exception process with expiry and named owners.

@@ tf-state
How would you coordinate a Terraform refactor when several teams share state? :: Map ownership and freeze competing applies during the move. Preserve state versions, rehearse address changes with moved blocks and have each team review a plan showing no unintended replacement before resuming work.

@@ an-scale
How would you manage an Ansible rollout across servers with undocumented differences? :: Collect host facts and compare proposed changes in check mode where supported. Review exceptions with service owners, pilot on representative hosts and expand in small batches with health checks and a stop rule.

@@ mo-slo
How would you resolve competing demands for new features and reliability work? :: Agree on a customer-facing objective and error budget with product. When consumption accelerates, reserve capacity for the largest failure sources. Resume normal release pace after recovery and review whether the policy worked.

@@ ds-policy
How would you roll out a security policy that initially fails half the builds? :: Start in report-only mode and group failures by cause and impact. Provide working fixes for common cases. Block new high-risk violations first, give existing exceptions an owner and deadline and measure false positives.

@@ ao-auto
How would you decide which operational fixes are safe to automate first? :: Rank incidents by frequency, confidence in diagnosis and reversibility. Choose a narrow low-impact action, run in recommendation mode and compare with operator decisions. Require explicit stop criteria before unattended rollout.

@@ ml-monitor
A model looks healthy offline but complaints rise. How would you lead the investigation? :: Group complaints by customer cohort and model release. Compare live inputs with evaluation data and inspect the entire serving path. Assign separate owners for mitigation and diagnosis, then add confirmed failures to the evaluation set.

@@ dv-talk
How would you run a postmortem after two teams dispute the incident timeline? :: Reconstruct the timeline from deployment records, traces and customer reports. Mark disputed events explicitly, separate observations from assumptions and assign corrective actions with owners. Revisit open questions when evidence arrives.

@@ mt-cases
How would you allocate two testers across four simultaneous releases? :: Rank workflows by business impact, recent changes and recovery cost. Give each tester a critical path and ask developers to cover lower-risk checks. Publish gaps and negotiate staged releases if residual risk exceeds tolerance.

@@ is-manage
How would you challenge a release report that treats every defect equally? :: Show how one payment defect can outweigh dozens of cosmetic issues. Report severity, likelihood, affected journeys and recovery options. Ask the accountable release owner to accept specific residual risks in writing.

@@ sq-checks
Two teams disagree about a revenue total. How would you lead a SQL reconciliation? :: Agree on currency, time zone, refunds and recognition date. Compare aggregates by day, then isolate mismatched order IDs and trace joins. Publish the agreed query and keep representative discrepancies as regression cases.

@@ ap-adv
How would you negotiate API compatibility when a consumer cannot upgrade this quarter? :: Identify the exact fields the consumer needs. Offer a time-limited adapter or versioned endpoint with contract tests. Agree on an owner, migration milestone and usage threshold before removing compatibility.

@@ sl-grid
How would you cut Selenium queue time without buying more runners? :: Measure queue time, setup and browser occupancy. Move nonvisual checks to cheaper layers, shard by observed duration and stagger scheduled jobs. Compare critical path and failure rates before changing capacity.

@@ pw-ci
How would you convince teams to trust a flaky Playwright release gate again? :: Keep first-failure traces and rank flaky cases by impact. Assign owners and expiry dates for quarantines, maintain replacement coverage and restore gates only after repeated clean runs under representative load.

@@ cy-structure
How would you unwind a Cypress suite that depends on execution order? :: Randomise order to identify hidden dependencies. Move shared setup into explicit fixtures and give tests unique accounts. Migrate one workflow at a time, requiring isolated and shuffled runs before removing old setup.

@@ fw-strategy
How would you decide whether to retire a custom test framework? :: Measure maintenance time, onboarding friction and missing features. Prototype the hardest workflows using an alternative, include migration and parallel operation costs and define a cutoff for switching or retaining the framework.

@@ pf-workload
How would you agree on a realistic workload for a high-profile launch? :: Combine traffic history, campaign estimates and product assumptions. Agree on arrival rates, request mix, cache state and bursts. Test a range of plausible peaks and publish which assumptions most affect capacity.

@@ mb-quality
How would you prioritise a mobile regression affecting a small device cohort? :: Estimate severity and absolute affected users alongside percentage. Reproduce on representative devices, identify workarounds and compare rollback risk. Pause expansion for irreversible harm and verify recovery in the affected cohort.

@@ st-access
How would you assign ownership of permission tests across product teams? :: Map roles and resource boundaries to owning services. Maintain a shared permission matrix and require service teams to test each allow and deny case. Review cross-team journeys jointly whenever roles change.

@@ et-migration
How would you lead a data migration rehearsal when rollback takes six hours? :: Compare the six-hour restore with the actual outage budget. Set an early abort point, rehearse with realistic data and time validation as well as copying. Use staged cutover if rollback cannot meet the budget.

@@ qr-strategy
How would you introduce risk-based testing to a team rewarded for test counts? :: Compare high test counts with actual escaped defects. Pilot coverage by critical journey and failure impact. Agree with management to measure severe escapes and feedback time, then retire redundant cases with recorded justification.

@@ al-complexity
How would you coach a reviewer who always favours the lowest asymptotic complexity? :: Ask for expected sizes, memory limits and latency targets. Benchmark both implementations with realistic inputs and worst cases. Document the crossover point and prefer the simpler solution when it meets the constraint reliably.

@@ al-window
How would you review a sliding window implementation that assumes ordered events? :: Ask for the ordering guarantee and construct examples with duplicates, late arrivals and boundary timestamps. Compare against a simple reference calculation. Either enforce ordering upstream or define a lateness policy before approval.

@@ al-merge
How would you help a team diagnose an external sort that slows as files grow? :: Measure spill volume, merge passes and read throughput separately. Inspect whether uneven runs or excessive file handles cause extra passes. Benchmark a different run size and merge width at realistic scale.

@@ ll-merge
How would you teach safe pointer changes during a linked list merge review? :: Draw the reachable nodes before each assignment. Save the successor before relinking, maintain a tail invariant and walk through empty lists, equal keys and shared tails. Test for cycles and missing nodes.

@@ sk-queue
How would you resolve starvation complaints about a team-owned priority queue? :: Measure wait times by priority and tenant, then agree on maximum tolerable delay. Pilot ageing or reserved service slots and review tail latency for both urgent and ordinary work under sustained load.

@@ bt-bst
How would you review a tree index benchmark that uses only random keys? :: Request sorted, reverse-sorted, duplicate-heavy and skewed inputs alongside random data. Compare tree height, tail lookup time and update cost. Ask the team to justify balancing overhead using the expected workload.

@@ gr-topo
How would you settle a dispute over which team should break a dependency cycle? :: Map the cycle and identify which edge violates the intended dependency direction. Compare extraction, interface inversion and event delivery with both teams. Assign ownership and add an automated cycle check after the change.

@@ dp-states
How would you mentor a developer whose dynamic program passes examples but fails hidden cases? :: Ask them to state what each state represents and what future decisions depend on. Compare small exhaustive solutions with the recurrence and shrink a counterexample. Add boundary cases before optimising storage.

@@ ae-models
How would you run a model selection trial when teams prefer different vendors? :: Have teams agree on representative tasks, blind scoring criteria and hard limits for privacy, latency and cost before the trial. Run the same cases against each candidate and report uncertainty and cohort failures.

@@ ae-context
How would you review prompt changes when a small wording edit can break existing tasks? :: Require a versioned prompt diff and representative examples from each affected task. Review failures with task owners, run repeated evaluations and canary the candidate. Retain the previous version for quick rollback.

@@ ae-ragadv
How would you divide responsibility for poor answers between search and model teams? :: Trace failures from query through ranked passages to final claims. Have search owners measure whether relevant evidence was retrieved and model owners test with known-good context. Keep shared end-to-end examples and track both metrics.

@@ ae-multiagent
How would you decide whether to replace an agent workflow with deterministic steps? :: Measure where the agent actually makes useful decisions. Replace predictable transitions with explicit rules and keep model judgement only where inputs vary. Compare completion rates, operator intervention, latency and cost on replayed tasks.

@@ ae-speech
How would you evaluate speech recognition quality across accents before launch? :: Use consented samples stratified by accent, noise and device. Compare word error rates and task-critical mistakes with human transcripts. Investigate underrepresented groups, agree on acceptance criteria and rerun after changes.

@@ ae-evals
How would you settle disagreements between human reviewers and an automated judge? :: Ask independent reviewers to label a blinded disagreement set using a shared rubric. Adjudicate ambiguous examples, measure agreement by error type and recalibrate the judge. Keep consequential borderline decisions under human review.

@@ ae-data
How would you decide if fine-tuning is justified after several prompt experiments? :: Classify persistent failures and test whether better retrieval or examples solve them first. Check data rights and label quality. Compare a small fine-tune with the best baseline on held-out tasks, maintenance cost and regressions.

@@ ae-serving
How would you set a latency target for a team running shared inference servers? :: Separate time to first token from generation speed. Measure both under representative context lengths and tenant loads. Agree on percentile targets and overload behaviour with product, then rehearse a demand spike.

@@ ae-responsible
How would you handle a quality gap between language groups discovered before launch? :: Confirm the disparity on reviewed examples and estimate harm by task. Pause affected capabilities where necessary, provide an alternative path and involve fluent reviewers. Resume expansion only after the affected group meets explicit criteria.

@@ ae-sysagent
How would you define launch criteria for an assistant that can change customer records? :: Define which changes require approval, what evidence users review and how errors are reversed. Run a read-only pilot and measure incorrect proposals and overrides. Enable low-risk writes gradually with named owners and a stop switch.

@@ nb-subnet
How would you coordinate an address renumbering across several office teams? :: Inventory static addresses, access lists and DNS dependencies. Assign site owners and pilot a small subnet. Run old and new addressing together where supported, verify critical services and reserve time for rollback.

@@ sw-redund
How would you lead a switch maintenance window when redundancy has never been tested? :: Map both paths and verify spare capacity. Arrange independent management access, define abort conditions and test one failover under observation. Confirm convergence and customer connectivity before touching the second path.

@@ rt-bgp
How would you coordinate a routing change involving two internet providers? :: Agree on the intended traffic shift, maintenance window and rollback contacts with both carriers. Capture routes and reachability first, change one policy at a time and verify from independent networks before proceeding.

@@ wn-wifi
How would you prioritise wireless complaints in a crowded lecture hall? :: Correlate complaints with seating area, time and device type. Measure airtime, interference and client density during a full session. Pilot channel and power changes and compare application success under similar attendance.

@@ dn-dc
How would you resolve a dispute over the cost of redundant data centre links? :: Compare the cost of downtime with independent link and device failures. Check whether the proposed paths share power or conduits. Present options with residual risks, capacity during failure and a test plan for the chosen design.

@@ op-auto
How would you introduce network automation to engineers used to manual changes? :: Start with read-only inventory and generated diffs. Pair operators with automation maintainers, require review and pilot reversible changes on a small group. Measure drift and recovery time before expanding access.

@@ dbf-acid
How would you help a team reproduce a rare database isolation bug? :: Write down the invariant and reconstruct the exact order of reads and commits. Use two sessions with explicit barriers on the production database engine. Turn the interleaving into a repeatable test and compare fixes under contention.

@@ sx-window
How would you resolve conflicting SQL definitions of monthly active users? :: Agree on qualifying events, identity merging, exclusions and time zone. Compare both queries on users at month boundaries and inspect mismatches. Publish a reviewed metric definition with fixtures and an accountable owner.

@@ rd-repl
A database replica falls behind during peak hours. How would you manage the incident? :: Identify whether lag comes from transport or replay and estimate stale-read impact. Route critical reads to a healthy source within capacity. Pause heavy jobs, monitor recovery and verify freshness before restoring normal routing.

@@ nq-cap
How would you review a proposal to replace SQL with a document database? :: Ask for measured query patterns, consistency needs and failure cases. Prototype the hardest update and reporting paths with representative data. Include migration, operations and rollback costs before accepting a database change.

@@ gx-vector
How would you run a fair trial of two vector search engines? :: Use the same corpus, filters and labelled queries. Compare recall against exact search at fixed latency and memory limits. Include ingestion, deletion and recovery tests, then review cost per successful query with both teams.

@@ dd-shard
How would you plan a shard migration with no dedicated migration team? :: Break the move into small independently verifiable ranges. Assign owners for copy, validation and cutover within existing teams. Reserve a low-risk pilot window and stop expansion if replication lag or on-call load increases.

@@ re-forms
How would you align three React teams on form validation and error handling? :: Collect actual error responses and agree on field paths, message ownership and accessible presentation. Publish a shared adapter and example form. Pilot in one team, then track duplicate validation logic and support tickets.

@@ re-testing
How would you decide which React tests must block a release? :: Map tests to essential journeys, defect history and feedback time. Block on reliable checks for serious failures. Move slower permutations to scheduled runs with owners and review escaped defects before reducing coverage further.

@@ re-perf
How would you get teams to own React performance after a successful optimisation sprint? :: Assign owners to key interactions and agree on budgets using field data. Add reproducible traces to reviews, track percentile regressions by release and reserve capacity for fixes. Revisit budgets when usage changes.

@@ re-statemgmt
How would you mediate a dispute over Redux and local React state? :: Map each value to its readers, writers and lifetime. Keep transient edits local and use a shared store for coordinated workflows. Pilot one feature and review debugging effort, render cost and testability with both sides.

@@ re-errors
How would you organise a response to a blank React screen affecting one tenant? :: Assign mitigation and diagnosis separately. Compare tenant configuration and release flags with an unaffected account, disable the failing widget and preserve redacted traces. Reproduce using sanitised fixtures and add a tenant-specific regression test.

@@ re-a11y
How would you introduce accessibility reviews to a React team with a large backlog? :: Audit critical flows with keyboard and screen readers. Fix shared components that block tasks first. Assign backlog owners, add accessible examples to review templates and track completion of user journeys alongside automated checks.

@@ re-data
How would you settle competing approaches to fetching data in React? :: Classify data by freshness, ownership and interaction needs. Compare route loading and client caching on one journey using request counts and navigation time. Document defaults and the conditions that justify an exception.

@@ js-async
How would you review a proposal to retry every failed JavaScript request? :: Classify requests by replay safety, business impact and error type. Require operation keys for retryable mutations and cap total retry time. Simulate an outage and compare duplicate actions and backend load before rollout.

@@ js-modules
How would you coordinate a breaking JavaScript library upgrade across repositories? :: Inventory consumers and publish a compatibility window, migration examples and an automated rewrite where safe. Test a prerelease with representative teams, track remaining versions and retire the old interface after verified adoption.

@@ js-memory
How would you assign ownership of a memory leak seen only in long browser sessions? :: Build a repeatable long-session scenario and collect heap snapshots at feature boundaries. Assign investigation by retaining path, pair component and platform owners and agree on a memory plateau target for a soak test.

@@ js-errors
How would you improve JavaScript error reports without collecting customer data? :: Agree on an allowlist of diagnostic fields and remove raw payloads, URLs and user-entered values. Use release identifiers and opaque correlation IDs. Test redaction with synthetic data and review sample reports with support.

@@ ts-config
How would you roll out strict TypeScript checks in a mixed codebase? :: Measure errors by package and agree on a baseline that cannot grow. Start with leaf modules, pair on unsafe boundaries and require owners and expiry dates for suppressions. Track converted packages and production defects.

@@ nx-cache
How would you lead a review after Next.js customers see stale recommendations? :: Establish how stale the data was and which cohorts were affected. Trace update events through application and edge caches, assign invalidation owners and validate recovery with a known change. Agree on a freshness target.

@@ sd-api
How would you align frontend and backend delivery when an API is still changing? :: Agree on example payloads, loading and error states and a versioned schema. Build against fixtures validated by provider tests. Set integration checkpoints, assign breaking changes to named owners and preserve a fallback path.

@@ sd-chat
How would you prioritise fixes when chat messages arrive late or twice? :: Quantify duplicate and delayed messages separately. Prioritise irreversible side effects and customer impact, trace message IDs across teams and assign owners for acknowledgement and retry behaviour. Verify improvements during forced reconnects.

@@ bd-services
Two teams argue about whether to split a service out of the monolith. How would you lead the decision? :: Ask for the problem in numbers: release delays, scaling costs or incidents. Compare a stricter module with a separate service, including who would operate it. Try the cheaper option for one release cycle, agree on what would trigger a split, and write the decision down.

@@ bd-notify
Users complain about too many notifications, and product wants to send more. How would you lead this? :: Bring opt-out rates and complaints per type to the discussion. Agree on a limit per user that all teams share, with owners for each type. Move low-value messages into a digest and review the effect on engagement after a month.
@@ jv-memory
Your Java service is restarted by the platform every night because of memory. The team wants to double the heap. What do you do? :: I first ask for evidence: a heap dump from just before the restart and the memory graph over a week. Steady growth points to a leak, and a larger heap only delays it. If the heap is fine but the process is too large, I look at threads and buffers. Until we know more, I may raise the limit as a stopgap, with an owner and a date for the real fix.
@@ jv-modern
How would you plan the move of a large code base from Java 8 to a current version? :: I make a list of the dependencies and update those first, because most problems come from old libraries. Then I go in steps, 11, 17 and then the latest long-term version, with the tests running on both versions for a while. Tools such as OpenRewrite do the mechanical part. I start with a service that matters little, write down what broke, and only then plan the rest.
@@ sb-tx
A developer added an HTTP call to a payment provider inside a Transactional method, and the service stalls at peak times. How do you handle it as the lead? :: I explain what happens: each request holds a database connection while it waits for the provider, so the pool runs empty. The fix is to save the intent first, commit, call the provider, and store the result in a second transaction, with an idempotency key for retries. Then I look for the same pattern elsewhere and add a check to the review list or an architecture test.
@@ go-goroutines
Your Go team starts goroutines freely, and you have had two outages from leaks. What do you change? :: I agree on one rule: whoever starts a goroutine must be able to say how it ends. In practice that means a context and an errgroup or WaitGroup, and no bare go statement in handlers. I add the number of goroutines to the dashboard with an alert, switch the race detector on in CI, and go through the existing places with the team.
@@ gw-design
Two teams want to share a growing package of Go helpers. How do you decide? :: I ask what is really shared. Small helpers may be copied, because a dependency between teams costs more than ten lines. For things that must be the same everywhere, such as tracing or authentication, I make a small module with an owner, versions and a changelog. I avoid one package for everything, since each change would then affect all teams.
@@ rs-async
A team wants to rewrite a working Go service in Rust for performance. What do you ask them? :: Which number is too slow, and what a profile of the current service shows. Often the database is the limit, and Rust would change nothing. If it really is about CPU or steady latency, I suggest rewriting only that part and measuring it under real load. I also ask who will maintain it, because a service that only one person understands is a risk.

@@ en-phrases
Two engineers in your team stay silent in English meetings with a client. How would you help them take part? :: I'd find out whether it's the language, the topic or the fear of being wrong. Then I'd make it easier to prepare: an agenda with the questions a day before, a small part that each of them presents, and time to practise it with me. In the meeting I'd invite them by name on topics they know well, and accept answers in chat. After a few weeks I'd ask them and the client how it's going, and give them more of the meeting step by step.
