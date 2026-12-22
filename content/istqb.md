@@ is-foundation | ISTQB foundations: principles, terms and the test process
#why
Many testing interviews in India use ISTQB terms, even when the company doesn't ask for the certificate. "What are the seven principles?", "error, defect or failure?" and "what are the test activities?" are standard opening questions. This topic follows the current syllabus, CTFL 4.0.
#model
ISTQB is a **shared dictionary for testers**. Two testers from different companies may work very differently, but with the dictionary they mean the same thing when they say "regression", "defect" or "exit criteria".
#body
### Error, defect, failure

| Term | Meaning | Example |
|---|---|---|
| **Error** (mistake) | A human action that's wrong | A developer misreads the discount rule |
| **Defect** (bug, fault) | The flaw in the code or document | `>` written instead of `>=` |
| **Failure** | Wrong behaviour when the code runs | A ₹1,000 order gets no discount |
| **Root cause** | Why the error happened | The rule was unclear in the story |

Not every defect causes a failure: code that never runs can't fail. Failures can also come from the environment, such as a full disk.

### Testing and debugging

**Testing** finds failures or defects. **Debugging** finds their cause and removes it. Testers test, developers usually debug, and then testers run a **confirmation test**.

### Quality assurance and quality control

**QA** improves the process, so fewer defects are made: reviews, standards, training. **QC**, which includes testing, checks the product. Testing is part of QC.

### The seven principles

1. **Testing shows the presence of defects**, not their absence.
2. **Exhaustive testing is impossible**, so choose with risks and techniques.
3. **Early testing saves time and money**: shift left.
4. **Defects cluster together**: a few modules hold most of the defects.
5. **Tests wear out**: repeating the same tests finds fewer new defects, so update them. Older syllabi called this the pesticide paradox.
6. **Testing is context dependent**: a banking app and a game are tested differently.
7. **The absence-of-defects fallacy**: a bug-free system that users don't need is still a failure.

### The test process

| Activity | Main question | Output |
|---|---|---|
| Test planning | What, how and when? | Test plan |
| Test monitoring and control | Are we on track? What do we change? | Progress reports |
| Test analysis | **What** to test? | Test conditions, risks |
| Test design | **How** to test it? | Test cases, data needs |
| Test implementation | Is everything ready? | Test procedures, data, environment |
| Test execution | Run, compare, log | Results, defect reports |
| Test completion | What did we learn? | Completion report, archived testware |

The activities overlap and repeat, especially in agile teams.

### Testware and traceability

Testware is everything testing produces: plans, cases, data, scripts, reports. **Traceability** links requirements to tests to results to defects, so you can answer "is this requirement tested, and did it pass?"

### Independence

An author tests their own work less objectively. More independence (another developer, a test team, an outside company) finds different defects, but can slow communication. Most teams mix levels.
#pit
Using defect and failure as the same thing :: A defect is in the code, a failure is what the user sees.
"Testing proves the software works" :: Testing can only show defects that exist.
Treating QA as only testing :: QA improves the process, testing checks the product.
Quoting the "pesticide paradox" as the current term :: CTFL 4.0 calls it "tests wear out".
#iq
What is the difference between an error, a defect and a failure? :: An error is a human mistake, a defect is the resulting flaw in code or documents, and a failure is the wrong behaviour seen when the defect is executed.
What are the seven principles of testing? :: Testing shows the presence of defects, exhaustive testing is impossible, early testing saves money, defects cluster, tests wear out, testing depends on context, and the absence-of-defects fallacy.
QA vs QC? :: QA focuses on the process to prevent defects. QC, including testing, checks the product to find them.
What are the activities of the test process? :: Planning, monitoring and control, analysis, design, implementation, execution and completion.
Test analysis vs test design? :: Analysis decides what to test, the test conditions. Design decides how to test them, the test cases and data.
What is traceability, and why does it matter? :: Links between requirements, tests, results and defects. It shows coverage, the impact of changes and which requirements are at risk.
Testing vs debugging? :: Testing finds failures. Debugging finds and fixes the cause. A confirmation test then checks the fix.
#take
- Error, then defect, then failure.
- Know the seven principles in the 4.0 wording.
- Seven test activities, from planning to completion.
- Analysis is what, design is how.
- Traceability links requirements to results.
#check
A developer misreads a requirement and writes wrong code. The misreading is… || A defect || A failure || *An error || A root cause :: It's the human mistake that leads to a defect.
Which principle means you should update tests regularly? || Defects cluster || *Tests wear out || Early testing || Context dependence :: The same tests find fewer new defects over time.
#cards
Wrong behaviour seen when code runs :: Failure
Decides what to test :: Test analysis
Current syllabus version :: CTFL 4.0

@@ is-sdlc | Testing in the life cycle: levels, types and reviews
#why
"What are the test levels?" and "what's the difference between confirmation and regression testing?" are asked in every QA round. ISTQB also covers static testing, and many interviewers ask how a review works and why it finds defects so cheaply.
#model
Test levels are the **checks while building a car**. Each part is tested at the bench, then parts are tested together, then the whole car on a track, and finally the customer takes a test drive. Each level finds problems the others can't.
#body
### Test levels

| Level | Tests | Usually by |
|---|---|---|
| Component (unit) | One part alone | Developers |
| Component integration | Parts working together | Developers |
| System | The whole system against requirements | Testers |
| System integration | The system with other systems and services | Testers |
| Acceptance | Is it ready for users and the business? | Users, business, testers |

Kinds of acceptance testing: **user** acceptance (UAT), **operational** acceptance (backups, recovery, monitoring), **contractual and regulatory**, and **alpha** (at the company) and **beta** (at users' sites).

### Test types

| Type | Question |
|---|---|
| Functional | Does it do what it should? |
| Non-functional | How well? Performance, security, usability, compatibility, reliability |
| Black-box | Based on the specification |
| White-box | Based on the code's structure |

Every type can be used at every level.

### Confirmation and regression

- **Confirmation testing** (re-testing): the fixed defect is tested again.
- **Regression testing**: the rest still works after a change. It's the best candidate for automation, because it's repeated so often.

### Maintenance testing

Testing a system already in use after a change, a migration, or when it's retired, for example checking that archived data is still readable.

### Shift left

Testing activities start early: reviewing requirements, writing tests before code, running static analysis in the editor and CI. A defect found in a requirement costs far less than the same defect found in production.

### Static testing

Finding defects **without running the code**: reviews of requirements, designs, code and tests, and static analysis tools.

| Review type | How formal | Typical goal |
|---|---|---|
| Informal review | No process | Quick feedback |
| Walkthrough | Led by the author | Shared understanding, learning |
| Technical review | Led by a moderator, experts | Technical decisions, solutions |
| Inspection | Most formal, with roles, checklists and metrics | Finding as many defects as possible |

Roles in a review: manager, author, moderator (facilitator), scribe, reviewers and review leader.

Static testing finds things dynamic testing often can't: unclear requirements, missing cases, unreachable code, security patterns and deviations from standards.

### Entry and exit criteria

**Entry criteria** say when an activity can start, such as "the build is deployed and smoke tests pass". **Exit criteria** say when it's done, such as "all high-risk tests pass, no open critical defects". In agile teams they're called **Definition of Ready** and **Definition of Done**.
#pit
Calling retesting and regression the same :: Retesting checks the fix. Regression checks everything else.
Thinking non-functional testing happens only at the end :: Performance and security checks belong at every level.
Treating reviews as optional :: Defects in requirements are the cheapest to fix and the most expensive to miss.
Exit criteria like "testing is finished" :: Use measurable rules: coverage, pass rate, open defects by severity.
#iq
What are the test levels? :: Component, component integration, system, system integration and acceptance testing.
Confirmation vs regression testing? :: Confirmation testing checks that a reported defect is fixed. Regression testing checks that the change didn't break anything else.
What are the kinds of acceptance testing? :: User acceptance, operational acceptance, contractual and regulatory acceptance, and alpha and beta testing.
What is static testing? :: Finding defects without running the code, through reviews and static analysis of requirements, designs, code and tests.
What are the types of reviews? :: Informal review, walkthrough, technical review and inspection, from least to most formal.
What is shift-left testing? :: Starting test activities earlier, such as reviewing requirements and writing tests before code, so defects are found when they're cheapest to fix.
What are entry and exit criteria? :: Conditions for starting and finishing a test activity. In agile teams they're the Definition of Ready and the Definition of Done.
What is maintenance testing? :: Testing a live system after changes, migrations or before retirement, including regression testing of the unchanged parts.
#take
- Five levels, from component to acceptance.
- Types apply at every level.
- Retesting checks the fix, regression the rest.
- Reviews find defects before any code runs.
- Measurable entry and exit criteria.
#check
The most formal review, with roles, checklists and metrics, is… || A walkthrough || A technical review || *An inspection || An informal review :: Inspections aim to find as many defects as possible.
Backups and recovery are checked in… || UAT || *Operational acceptance testing || Component testing || Beta testing :: It checks the system can be run and maintained.
#cards
Testing with the parts working together :: Component integration testing
Retesting a fixed defect :: Confirmation testing
Agile name for exit criteria :: Definition of Done

@@ is-techniques | Test techniques the ISTQB way, with exam-style answers
#why
The exam and many interviews include small calculations: how many partitions, which boundary values, how many decision table rules, what branch coverage a set of tests gives. The answers follow precise rules, and CTFL 4.0 changed boundary value analysis.
#model
Techniques are **fishing nets with different holes**. One net catches big fish in each area of the lake (partitions), another catches fish near the shore (boundaries), another follows the current (state transitions). Using several catches more.
#body
### Three groups

| Group | Based on | Techniques |
|---|---|---|
| Black-box | Specification | Equivalence partitioning, boundary value analysis, decision tables, state transitions |
| White-box | Code structure | Statement testing, branch testing |
| Experience-based | The tester's knowledge | Error guessing, exploratory testing, checklist-based testing |

CTFL 4.0 also describes **collaboration-based** approaches: writing user stories together and acceptance test-driven development.

### Equivalence partitioning

"Age must be 18 to 60" gives three partitions: below 18 (invalid), 18 to 60 (valid), above 60 (invalid). One value from each is enough: **3 tests**. Coverage = partitions tested ÷ all partitions.

When there are several inputs, valid partitions can be combined in one test, but each invalid partition gets its own test, so one error doesn't hide another.

### Boundary value analysis

For the range 18 to 60:

| Method | Values per boundary | Tests |
|---|---|---|
| **2-value BVA** | The boundary and its nearest neighbour outside | 17, 18, 60, 61 → **4** |
| **3-value BVA** | The boundary and both neighbours | 17, 18, 19, 59, 60, 61 → **6** |

CTFL 4.0 includes both. Read the question for which one it asks.

### Decision tables

Two conditions, member (Y/N) and order above ₹1,000 (Y/N), give 2 × 2 = **4 rules**. Three yes/no conditions give 8. Rules that can't happen or give the same action can be merged or removed.

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Member | Y | Y | N | N |
| Above ₹1,000 | Y | N | Y | N |
| Free delivery | ✓ | ✓ | ✓ | ✗ |

### State transition testing

Draw the states and events, for example an order: Created → Paid → Shipped → Delivered, with Cancel from Created and Paid.

- **All states coverage**: every state visited.
- **Valid transitions coverage** (0-switch): every valid transition taken once.
- **All transitions coverage**: valid ones plus attempts at invalid ones, such as Cancel after Shipped.

### Statement and branch coverage

```
if amount > 1000:
    discount = 10
print(discount)
```

One test with `amount = 2000` runs every **statement**: 100% statement coverage. But the false branch, where `amount <= 1000`, never ran, so branch coverage is **50%**. That missing test would show that `discount` isn't set.

100% branch coverage always gives 100% statement coverage, but not the other way round.

### Experience-based

- **Error guessing**: from past defects, such as empty fields, zero, special characters, double clicks.
- **Exploratory testing**: learning, designing and running tests at the same time, in time-boxed sessions with a charter.
- **Checklist-based**: a list of things to check, updated from experience.
#pit
Using 3-value BVA when the question asks for 2-value :: The count changes from 4 to 6. Read carefully.
Combining several invalid partitions in one test :: The first error hides the others.
Thinking 100% statement coverage means all branches :: An `if` without an `else` can be fully run without testing its false side.
Treating exploratory testing as random clicking :: It's structured, with a charter, a time box and notes.
#iq
What is equivalence partitioning? :: Dividing inputs into groups the system treats the same way, and testing one value from each group. Valid partitions can share a test, invalid ones get their own.
What is boundary value analysis, and what are 2-value and 3-value BVA? :: Testing at the edges of partitions. 2-value uses the boundary and its nearest outside neighbour. 3-value adds the nearest inside neighbour as well.
For an input from 1 to 100, which values does 2-value BVA give? :: 0, 1, 100 and 101.
How many rules does a full decision table with three yes/no conditions have? :: 2 × 2 × 2 = 8, before merging or removing impossible rules.
Statement vs branch coverage? :: Statement coverage counts executed statements. Branch coverage counts decision outcomes taken, true and false. 100% branch coverage implies 100% statement coverage, not the reverse.
What is state transition testing? :: Testing a system modelled as states and events, covering states, valid transitions and attempts at invalid transitions.
What is exploratory testing? :: Testing where learning, test design and execution happen together, guided by a charter in time-boxed sessions, with notes on what was covered and found.
#take
- One value per partition, invalid ones alone.
- 2-value BVA: 4 values for a range, 3-value: 6.
- Rules = 2 to the power of the number of yes/no conditions.
- Branch coverage is stronger than statement coverage.
- Exploratory testing has a charter and a time box.
#check
Valid range 10 to 50. 3-value boundary value analysis gives how many test values? || 4 || *6 || 3 || 8 :: 9, 10, 11 and 49, 50, 51.
"if x > 0: y = 1" tested only with x = 5. Branch coverage is… || 100% || *50% || 0% || 75% :: The false branch never ran.
#cards
2-value BVA values for 18 to 60 :: 17, 18, 60, 61
Rules for 4 yes/no conditions :: 16
Coverage that includes the false side of an if :: Branch coverage

@@ is-plan | Test planning, risks and estimation
#why
Senior QA and lead rounds ask how you plan testing: what goes into a test plan, how you decide what to test first with risk-based testing, and how you estimate effort. The ISTQB answers give you a clear structure.
#model
A test plan is a **travel plan for a group trip**. Where are we going, who's coming, what do we pack, what could go wrong, and when do we decide we've arrived? Risk-based testing decides which sights to see first, in case the trip is cut short.
#body
### What a test plan covers

- Context: scope, objectives, what's **in and out** of scope, test basis
- Assumptions and constraints
- Stakeholders, roles and responsibilities, communication
- Risks: product risks and project risks
- Approach: levels, types, techniques, automation, entry and exit criteria
- Environments, tools and test data
- Estimates and schedule
- Deliverables and metrics

A test plan can be one page in an agile team, as long as it answers these questions.

### Test strategy or test plan?

A **test strategy** is the general approach for an organisation or product, used for many projects. A **test plan** applies it to one project or release.

### Risk-based testing

Risk level = **likelihood × impact**.

| Feature | Likelihood (1–5) | Impact (1–5) | Risk |
|---|---|---|---|
| Payment | 3 | 5 | **15** |
| New coupon rules | 4 | 3 | **12** |
| Profile photo | 2 | 1 | 2 |

Test the highest risks first and most deeply. Low risks get lighter tests, or are accepted.

| Product risk | Project risk |
|---|---|
| Something in the product may fail: wrong totals, slow search | Something in the project may go wrong: late builds, no test environment, missing skills |
| Handled by testing | Handled by management |

Risk responses: mitigate by testing, accept, transfer (for example insurance or a vendor contract), or plan a contingency.

### Estimation

| Technique | How |
|---|---|
| Ratios | Past projects: testing took 40% of development time |
| Extrapolation | Measure early in the project and project forward |
| Wideband Delphi | Experts estimate alone, discuss differences, repeat. Planning Poker is a variant. |
| Three-point | (Optimistic + 4 × Most likely + Pessimistic) ÷ 6 |

Example: optimistic 4 days, most likely 6, pessimistic 14. Estimate = (4 + 24 + 14) ÷ 6 = **7 days**. The spread, (14 − 4) ÷ 6 ≈ 1.7 days, shows the uncertainty.

### Prioritising test cases

By risk, by coverage (most new coverage first), or by requirement priority, while respecting dependencies: you can't test a refund before an order exists.

### The test pyramid and quadrants

The pyramid: many fast unit tests, fewer service tests, few slow UI tests. The **testing quadrants** group tests by whether they support the team or critique the product, and whether they face the business or the technology, so you don't forget a kind of testing.
#pit
A test plan copied from the last project :: The risks and scope are different. Start from the context.
Testing everything with the same depth :: Time runs out before the risky parts are covered.
One person's estimate as a fact :: Use several techniques or people, and show the uncertainty.
Ignoring project risks :: No environment for a week ruins a plan as surely as a bug.
#iq
What does a test plan contain? :: Scope and objectives, what's out of scope, approach, risks, roles, environments and data, entry and exit criteria, estimates and schedule, deliverables and metrics.
Test strategy vs test plan? :: A strategy describes the general testing approach for an organisation or product. A plan applies it to one project or release with specific scope, people and dates.
What is risk-based testing? :: Ranking areas by likelihood and impact of failure and putting the most testing effort on the highest risks first.
Product risk vs project risk? :: Product risks are about the software failing. Project risks threaten the project itself, like delays, missing environments or skills.
How do you estimate test effort? :: With ratios from past projects, extrapolation from early data, expert methods like Wideband Delphi or Planning Poker, and three-point estimates, then I add buffers for known risks.
Calculate a three-point estimate for 2, 5 and 14 days. :: (2 + 4 × 5 + 14) ÷ 6 = 36 ÷ 6 = 6 days.
How do you prioritise test cases? :: By risk, by requirement priority or by coverage, while respecting dependencies between them.
#take
- A plan answers scope, approach, risks, people and done.
- Risk = likelihood × impact.
- Product risks are tested, project risks are managed.
- Three-point: (O + 4M + P) ÷ 6.
- Test the riskiest parts first and deepest.
#check
Optimistic 3, most likely 6, pessimistic 15 days. The three-point estimate is… || 6 || *7 || 8 || 24 :: (3 + 24 + 15) ÷ 6 = 7.
"The test environment won't be ready until week 3" is… || A product risk || *A project risk || A defect || An exit criterion :: It threatens the project, not the product's quality.
#cards
Risk level :: Likelihood × impact
Three-point estimate :: (O + 4M + P) ÷ 6
Experts estimate, discuss and repeat :: Wideband Delphi

@@ is-manage | Test management: tools, defects, metrics and reports
#why
Test leads are asked how they track testing: which tools, what goes into a defect report, which metrics they show, and how they report progress to managers who don't read test cases. Clear answers here are what turns a tester into a lead.
#model
Test management is **the scoreboard of a match**. Players need it to know where they stand, the coach needs it to change tactics, and the crowd only needs the score. Show each audience the numbers it can act on.
#body
### Tools

| Need | Common tools |
|---|---|
| Stories and defects | Jira, Azure DevOps |
| Test cases and runs | Xray or Zephyr in Jira, TestRail, Azure Test Plans |
| Automation results | CI reports, Allure, the test management tool's import |
| Documentation | Confluence, a wiki |

A good setup links each test to a story, each run to a build, and each defect to the test that found it. That's traceability in daily work.

### The defect life cycle

New → Assigned (open) → In progress → Fixed → Ready for retest → **Closed**, or back to **Reopened**. Side exits: Rejected (not a defect), Duplicate, Deferred (fix later), Cannot reproduce.

### A good defect report

- A short, specific title: "Coupon SAVE10 gives 20% off on orders above ₹5,000"
- Steps, test data and the environment and build
- Expected and actual result
- Severity and priority
- Evidence: screenshots, logs, request and response

**Severity** is the effect on the system, set by testers. **Priority** is how soon to fix it, set by the product owner. A typo in the company name on the home page: low severity, high priority. A crash in a rarely used report: high severity, perhaps lower priority.

### Metrics

| Metric | Shows |
|---|---|
| Test progress: planned, run, passed, failed, blocked | Where we are |
| Requirement or risk coverage | What's tested and what isn't |
| Defects by severity, open vs closed over time | Whether quality is improving |
| Defect density: defects per size of module | Where defects cluster |
| **Defect detection percentage (DDP)** | Defects found by testing ÷ all defects, including those found later in production |
| Defect leakage | Defects that escaped to the next stage or production |
| Automation pass rate and flaky rate | How trustworthy the suite is |

Example: testing found 90 defects, users found 10 more after release. DDP = 90 ÷ 100 = **90%**, and leakage is 10%.

### Reports

- **Progress reports** during testing: status against plan, risks, blockers, what's next.
- **Completion report** at the end: what was tested, what wasn't, open defects and their risk, metrics, lessons learned.

Write for the reader. A manager wants: can we release, what's the risk, what do you need from me. Not 400 test case ids.

### Configuration management

Know exactly which version of the code, the tests, the data and the environment a result belongs to. Without it, "it passed" means little.

### Metrics that hurt

Counting defects per tester or test cases written per day leads to many trivial defects and padded cases. Measure outcomes, such as escaped defects and risk coverage, not activity.
#pit
Severity and priority mixed up :: Severity is the effect, priority is the urgency, and different people decide them.
Reports full of raw numbers :: Managers need a release recommendation and the main risks.
Rewarding defect counts :: Testers log trivial issues, developers argue, and trust drops.
Results without versions :: Nobody can tell which build a pass belongs to.
#iq
What's in a good defect report? :: A specific title, steps, data and environment, expected and actual results, severity and priority, and evidence like screenshots and logs.
Severity vs priority? :: Severity describes how badly the defect affects the system. Priority says how urgently it should be fixed, which also depends on business needs.
Give an example of high priority and low severity. :: A spelling mistake in the company name on the home page: it barely affects function, but must be fixed fast.
Describe the defect life cycle. :: New, assigned, in progress, fixed, retest, then closed or reopened. A defect can also be rejected, a duplicate, deferred or not reproducible.
What is defect detection percentage? :: Defects found by testing divided by all defects, including those found later. It shows how effective testing was.
What metrics would you report as a test lead? :: Progress against plan, coverage of requirements and risks, open defects by severity and trend, defect leakage, and the health of the automation suite.
What goes into a test completion report? :: What was and wasn't tested, results, open defects and their risks, deviations from the plan, metrics and lessons learned, with a recommendation.
Which test management tools have you used? :: Jira with Xray or Zephyr, or TestRail, linking tests to stories, runs to builds and defects to tests, plus Allure or CI reports for automation.
#take
- Link tests, runs, builds and defects.
- Severity is effect, priority is urgency.
- DDP = found by testing ÷ all defects.
- Report decisions and risks, not raw counts.
- Measure outcomes, not activity.
#check
Testing found 45 defects, production found 5 more. DDP is… || 45% || 5% || *90% || 10% :: 45 ÷ 50 = 90%.
A crash in a report used once a year, the night before a release. Likely… || Low severity, high priority || *High severity, lower priority || Low severity, low priority || Not a defect :: The effect is severe, the urgency depends on the business.
#cards
Set by the product owner :: Priority
Defects that escaped to production :: Defect leakage
Test management add-ons for Jira :: Xray, Zephyr

@@ is-exam | The CTFL exam and ISTQB questions in interviews
#why
Many candidates take the Foundation Level exam before job hunting, and interviewers sometimes ask about it. Knowing the format, how questions are worded, and which certificates come next helps you prepare and talk about your learning plan.
#model
The exam is a **driving test**. Knowing the rules of the road isn't the same as driving well, but it shows you share the same rules, and the examiners love to test the exact wording of the rule book.
#body
### Foundation Level (CTFL 4.0)

| | |
|---|---|
| Questions | 40, multiple choice |
| Time | 60 minutes, with extra time for non-native speakers |
| Pass mark | 65%, that's 26 correct answers |
| Prerequisites | None |
| Valid | For life |

In India the exam is offered by ISTQB member boards and exam providers, online or at test centres. Check the current fee and rules on the provider's site, because they change.

### Learning levels

Each learning objective has a K-level:

| Level | Means | Example question |
|---|---|---|
| K1 Remember | Recall a term | "Which is a test level?" |
| K2 Understand | Explain, compare | "Which describes regression testing best?" |
| K3 Apply | Use a technique | "Which boundary values for 1 to 100?" |

### How questions are worded

- "Which is **most** likely…" or "**best** describes": several answers may be partly true. Choose the one closest to the syllabus.
- "Which is **not**…": read twice.
- Calculations: equivalence partitions, boundary values, decision table rules, statement and branch coverage, three-point estimates.
- Scenarios: a short story about a project, then "which test level" or "which technique".

### How to prepare

1. Read the official syllabus, it's free on the ISTQB website.
2. Learn the glossary terms in its exact wording.
3. Practice with the official sample exams and their answer explanations.
4. Practice the calculations until they're quick.

### After Foundation

| Certificate | For |
|---|---|
| CTAL Test Analyst | Advanced test design |
| CTAL Technical Test Analyst | White-box, performance, security, automation |
| CTAL Test Management | Test leads and managers |
| CTAL Agile Tester | Testing in agile teams, at advanced level |
| Test Automation Engineering | Automation frameworks and architecture |
| Specialist modules | Performance, security, mobile, AI testing and more |

### What interviewers really want

The certificate shows you know the terms. Interviewers then check whether you can use them: "You said boundary values. Which ones would you test for this OTP field?" Always connect a term to an example from your work.

### Quick review of favourite questions

- Retesting vs regression
- Severity vs priority
- Verification ("are we building it right?") vs validation ("are we building the right thing?")
- Smoke vs sanity testing: smoke is a wide, shallow check that a build works at all, sanity is a narrow check of a specific change
- Alpha vs beta testing
- The seven principles
#pit
Learning answers from dumps :: Questions change, and interviews ask you to apply the ideas. Use the syllabus and official samples.
Answering from your company's habits :: The exam expects the syllabus wording, even where your team does it differently.
Skipping the calculations :: They're quick points with practice and slow without it.
Listing certificates without examples :: Interviewers want to see the knowledge used.
#iq
What is the format of the CTFL exam? :: 40 multiple-choice questions in 60 minutes, with extra time for non-native speakers, and 26 correct answers (65%) to pass. There are no prerequisites.
What are K-levels? :: Learning levels for each objective: K1 remember, K2 understand, K3 apply.
Verification vs validation? :: Verification checks that the product meets its specification, "built right". Validation checks that it meets users' real needs, "the right product".
Smoke vs sanity testing? :: Smoke testing is a broad, shallow check that a build is stable enough to test. Sanity testing is a narrow check that a specific change or fix works.
Alpha vs beta testing? :: Alpha testing is done by users or testers at the developer's site. Beta testing is done by real users in their own environment before the full release.
Which ISTQB certificates come after Foundation? :: Advanced Test Analyst, Advanced Agile Tester, Technical Test Analyst and Test Management, Test Automation Engineering, and specialist modules such as performance and security.
How do you prepare for the CTFL exam? :: Read the official syllabus and glossary, practice the calculations, and take the official sample exams, reading the explanations.
#take
- 40 questions, 60 minutes, 26 to pass.
- K1 remember, K2 understand, K3 apply.
- Learn the syllabus wording and practice the calculations.
- Advanced levels for analysts, technical testers and managers.
- Always connect a term to an example.
#check
How many correct answers are needed to pass CTFL? || 20 || *26 || 30 || 32 :: 65% of 40 questions.
"Are we building the right product?" describes… || Verification || *Validation || Regression || Static testing :: Validation checks real needs.
#cards
CTFL pass mark :: 65%, 26 of 40
K3 :: Apply
Wide, shallow check that a build works :: Smoke testing
