@@ mt-basics | Testing basics: principles, levels and types
#why
Almost every testing interview starts here: "What's the difference between verification and validation?", "smoke or sanity?" Short, exact answers with an example make a good first impression.
#model
Testing is a **health check**. It can find an illness, but it can never prove that you'll stay healthy forever.
#body
### The words you must not mix up

| Pair | Difference |
|---|---|
| **Error, defect, failure** | A person makes an error, it leaves a defect in the code, and the defect causes a failure when the program runs |
| **Verification, validation** | Are we building it right? Are we building the right thing? |
| **QA, QC** | QA improves the process. QC checks the product. Testing is part of QC |
| **Testing, debugging** | Testing shows that something's wrong. Debugging finds and fixes the cause |

### The seven principles

1. Testing shows that defects exist, not that there are none.
2. You can't test everything.
3. Early testing saves time and money.
4. Defects cluster: a few modules contain most of them.
5. Tests wear out. The same tests stop finding new bugs.
6. Testing depends on the context: a game isn't a heart monitor.
7. "No defects" doesn't mean useful. The product may still be the wrong one.

### Four levels

| Level | Tests | Usually by |
|---|---|---|
| **Unit** | One function or class | Developers |
| **Integration** | Parts working together, APIs | Developers and testers |
| **System** | The whole product | Testers |
| **Acceptance** | Does it solve the customer's problem? | Customer, product owner |

### Types that sound alike

| Type | Question |
|---|---|
| **Smoke** | Does the new build work at all? Broad and shallow |
| **Sanity** | Does this one change make sense? Narrow and deeper |
| **Retesting** | Is the reported bug really fixed? |
| **Regression** | Did the change break something else? |
| **Alpha, beta** | Inside the company, or with real users outside |

**Black box** tests without knowing the code, **white box** with it, and **grey box** knows a little, such as the database.
#pit
"Testing proves that there are no bugs" :: It only lowers the risk. That's the first principle.
Regression and retesting as the same thing :: Retesting repeats the failed test. Regression checks the surroundings.
Defining terms without an example :: One example from your project shows that you've really used it.
#iq
Verification vs validation? :: Verification checks whether we build it according to the specification, for example with reviews. Validation checks by running it whether it's what the user needs.
Smoke vs sanity testing? :: Smoke checks the most important functions of a new build, to decide whether testing is worth it. Sanity checks one area after a small change.
Retesting vs regression testing? :: Retesting checks that a fixed bug is gone. Regression checks that the fix hasn't broken other parts.
Error vs defect vs failure? :: A person makes an error, it creates a defect in the code, and a user sees a failure when that code runs. A defect can exist without ever causing a failure.
What does "tests wear out" mean? :: If you always repeat the same tests, they find no new bugs. You need to review them and add new data and paths.
When do you stop testing? :: When the exit criteria are met: planned tests done, no open critical bugs, the risk is accepted, and the time is used well. Never because "everything" is tested.
#take
- Error, defect, failure: in this order.
- Smoke is broad, sanity is narrow.
- Retest the bug, regress the rest.
- Testing lowers risk, it proves nothing.
#check
A new build arrives. You check for ten minutes whether login, search and checkout open at all. What is it? || Sanity test || *Smoke test || Regression test || Beta test :: Broad and shallow, to decide if testing can start.
A login bug was fixed. You check whether sign-up and password reset still work. What is it? || Retesting || *Regression testing || Unit testing || Alpha testing :: You look at the parts around the change.
#cards
Are we building the right thing? :: Validation
Most bugs are in a few modules :: Defect clustering
Test with real users outside the company :: Beta testing

@@ mt-design | Test design: fewer tests, more bugs | viz=boundary
#why
"A field accepts ages from 18 to 60. Which values do you test?" It's the most common practical question, and it has a right answer.
#model
A field with rules is a **fenced garden**. Nobody needs to check every blade of grass. The problems are at the **fence**.
#body
### Equivalence partitioning

Split the input into groups that should behave the same, and test **one value of each**. For ages 18 to 60:

| Group | Example | Expected |
|---|---|---|
| Too low | 10 | Refused |
| Valid | 35 | Accepted |
| Too high | 75 | Refused |

Don't forget the invalid kinds: empty, text, decimal, negative.

### Boundary value analysis

Mistakes such as `>` instead of `>=` sit at the edges. With two values for each edge you test **17, 18, 60 and 61**. With three values you add 19 and 59.

### Decision table

For rules that depend on each other. "Free delivery for members, or for orders from 500":

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Member | yes | yes | no | no |
| Order ≥ 500 | yes | no | yes | no |
| **Free delivery** | yes | yes | yes | **no** |

Two conditions give 2² = 4 rules. Columns that don't matter can be combined.

### State transition

For things with a status. An order goes from New to Paid to Shipped to Delivered. Test every allowed step, and some that aren't allowed, such as paying for a cancelled order.

### Pairwise

Three browsers, three systems, three languages and two roles make 54 combinations. Most errors come from **two** values together, so a pairwise tool needs only about nine tests.

### Error guessing

Experience as a technique: double click on Pay, the back button after paying, two tabs, a name with an apostrophe, an emoji, 29 February, no connection.
#pit
Only testing valid values :: Most bugs are in the refused cases and their messages.
Testing 20, 30, 40 and 50 :: All four are in the same group. Three of them bring nothing.
Two invalid values in one test :: If it's refused, you don't know which rule did it. Test one at a time.
Forgetting the data type :: For prices, the next value after 60 is 60.01, not 61.
#iq
Equivalence partitioning vs boundary value analysis? :: Partitioning picks one value from each group. Boundary analysis adds the values at the edges, where most mistakes happen.
A field accepts 1 to 100. Which values do you test? :: 0, 1, 100 and 101 at the edges, one in the middle such as 50, and empty, text, negative and decimal input.
When do you use a decision table? :: When several conditions together decide the result, for example discounts or loan approval.
What is state transition testing? :: Testing the allowed and forbidden changes of status, such as an order, a ticket or an account that locks after three attempts.
What is pairwise testing? :: Choosing combinations so that every pair of values occurs at least once. It finds most combination errors with few tests.
What is exploratory testing? :: Learning, designing and testing at the same time, with a goal and a time limit. It finds what written cases miss.
#take
- One value for each group.
- Always the edges.
- Tables for rules, diagrams for status.
- One invalid value per test.
#check
A password must have 8 to 16 characters. Which lengths are the best edge tests? || 8, 12, 16 || *7, 8, 16, 17 || 1, 10, 20 || 8, 9, 10 :: The values at and just outside the edges.
Three yes-or-no conditions: how many rules does the full decision table have? || 3 || 6 || *8 || 9 :: 2³.
#cards
One value per group :: Equivalence partitioning
Where most input mistakes are :: At the boundaries
Every pair of values at least once :: Pairwise testing
#play Pairwise: 54 combinations or 9 tests?
const options = {
  browser: ['Chrome', 'Firefox', 'Safari'],
  system: ['Windows', 'macOS', 'Android'],
  language: ['English', 'Hindi', 'German'],
  role: ['user', 'admin'],
};

const names = Object.keys(options);
const all = names.reduce((rows, n) => rows.flatMap(r => options[n].map(v => ({ ...r, [n]: v }))), [{}]);
const pairsOf = row => names.flatMap((a, i) => names.slice(i + 1).map(b => `${a}=${row[a]}&${b}=${row[b]}`));

const open = new Set(all.flatMap(pairsOf));
console.log('all combinations:', all.length, '  pairs to cover:', open.size);

// Greedy: always take the row that covers the most open pairs.
const chosen = [];
while (open.size) {
  const score = row => pairsOf(row).filter(p => open.has(p)).length;
  const best = all.reduce((a, b) => (score(b) > score(a) ? b : a));
  pairsOf(best).forEach(p => open.delete(p));
  chosen.push(best);
}
console.log('pairwise tests:', chosen.length);
chosen.forEach((r, i) => console.log(String(i + 1).padStart(2), Object.values(r).join(', ')));

@@ mt-cases | Test cases, plans and coverage
#why
"Write test cases for this requirement" is a normal exercise. And you'll be asked for the difference between a test plan and a test strategy.
#model
A test case is a **recipe**. Someone who's never cooked the dish must get the same result.
#body
### A good test case

| Field | Example |
|---|---|
| **ID, title** | TC-042: Login is refused with a wrong password |
| **Precondition** | The user `asha@example.com` exists and is active |
| **Steps** | 1. Open the login page 2. Enter the email and a wrong password 3. Press "Sign in" |
| **Data** | Password `wrong-123` |
| **Expected** | Message "Email or password is incorrect". The user stays on the page |
| **Result** | Passed or failed, with build number |

The title says **what's being checked**, not "Test login 2". One case has one purpose.

### Scenario, case, script

- **Scenario**: "Check login". What do we test?
- **Case**: steps, data and expected result.
- **Script**: the automated version.

### Plan and strategy

The **strategy** applies to the whole company or product and rarely changes: levels, tools, rules. The **plan** belongs to a project or release:

- What's in, and what's **not**?
- Approach, environments, test data
- Who does what, and when?
- **Entry criteria**: when do we start? For example, the build is installed and the smoke test passed.
- **Exit criteria**: when are we finished?
- Risks and what we do about them

### Traceability

A **traceability matrix** connects requirements with tests and bugs. It answers two questions: which requirement has no test? And which tests do I repeat if requirement 7 changes?

### Which tests first?

Risk = how likely × how bad. Payment is tested before the colour of the footer. If the time is cut in half, you can explain what you leave out.

### Estimating

Split into small pieces, estimate preparing, running, reporting and **retesting**, and add a reserve. Or use three values: (best + 4 × likely + worst) / 6.
#pit
"It works correctly" as the expected result :: Nobody can check that. Write what can be seen.
Cases that depend on each other :: If number 3 fails, numbers 4 to 20 can't run.
300 cases nobody maintains :: Old cases cost time and give a false feeling of safety. Delete them.
Promising a date without naming risks :: Say what the estimate depends on.
#iq
What belongs in a test case? :: ID, clear title, precondition, steps, test data, expected result and actual result, linked to the requirement.
Test plan vs test strategy? :: The strategy is general and long-lived. The plan describes scope, time, people and criteria for a certain project.
What is a traceability matrix? :: A table that connects requirements to test cases and defects. It shows gaps and what's affected by a change.
Entry vs exit criteria? :: Entry: what must be ready before testing starts. Exit: what must be reached to finish, such as all critical tests passed.
There's no documentation. How do you test? :: I talk to the product owner and developers, explore the app, look at similar products and old tickets, write down my assumptions and have them confirmed.
You have two days instead of five. What do you do? :: Test by risk: critical paths, changed parts, areas with many old bugs. I say openly what isn't tested, and let the team decide about the release.
#take
- One case, one purpose.
- Expected results must be visible.
- Risk decides the order.
- Say what you don't test.
#check
Which expected result is good? || The page works || No errors || *"Saved" appears and the new address is shown || Everything is okay :: Anyone can check it.
Requirement 12 changes. How do you find the affected tests? || By memory || Run everything || *With the traceability matrix || Ask the customer :: It links requirements and tests.
#cards
Links requirements and tests :: Traceability matrix
When may testing begin? :: Entry criteria
Risk = :: How likely × how bad

@@ mt-bugs | Bug reports, severity and the bug life cycle
#why
"Give me an example of high severity and low priority" is asked in nearly every round. And "the developer says it isn't a bug. What do you do?" tests your character.
#model
A bug report is a **treasure map**. If the developer finds the place at the first try, the map was good.
#body
### A report that gets fixed

- **Title**: what, where, when. "Checkout: total is negative if a voucher is larger than the order"
- **Environment**: build, browser, system, user role
- **Steps**: as few as possible, numbered
- **Expected** and **actual** result
- **Proof**: screenshot, video, network request, log, time
- **How often**: always, or 3 of 10 times

Before you report: can you repeat it? Has someone already reported it? What's the shortest way there?

### Severity and priority

**Severity**: how bad is the damage? The tester suggests it. **Priority**: how soon do we fix it? The product owner decides.

| | High priority | Low priority |
|---|---|---|
| **High severity** | Payment fails for everyone | Crash in a report that's used once a year |
| **Low severity** | The company name on the homepage is misspelled | A button is 2 pixels off on an admin page |

### The life cycle

New → Assigned → Open → Fixed → Retest → **Closed**

Side ways: **Reopened** (still there), **Rejected** (not a bug), **Duplicate**, **Deferred** (later), **Cannot reproduce**.

### "It's not a bug"

1. Show the requirement or an accepted standard.
2. Show it live, with the effect on the user.
3. If the requirement is silent, let the **product owner** decide.
4. Write the decision into the ticket.

It's about the product, not about being right.

### Bugs you can't repeat

Collect the time, user, data, browser and logs. Try another speed, an empty cache, two tabs, an old session, other time zones. Report it even so, marked as rare: others may have the missing piece.

### After a bug in production

Help to limit the damage, find out which test was missing, and add it. Ask "why did it slip through?", not "who missed it?"
#pit
Two bugs in one ticket :: One gets fixed, the ticket is closed, and the other is forgotten.
"Doesn't work" :: Nobody can do anything with it. Say what happened instead.
Every bug is "critical" :: Then nobody believes you any more.
Blaming the developer in the ticket :: Write about the program: "the page shows…", not "you forgot…".
#iq
Severity vs priority? :: Severity is the damage, priority is the order of fixing. A misspelled company name on the homepage has low severity and high priority.
Example of high severity and low priority? :: A crash in an old export that one person uses once a year and that has a workaround.
Describe the bug life cycle. :: New, assigned, open, fixed, retest, closed. It can also be reopened, rejected, deferred or marked as a duplicate.
The developer rejects your bug. What do you do? :: I check it again, show the steps and the requirement, and explain the effect. If we disagree, the product owner decides.
A bug appears only sometimes. What do you do? :: I collect conditions and logs, change one thing at a time, and report it with how often it happens and everything I know.
What is defect leakage? :: The share of bugs found after the release instead of before. It shows where our tests have gaps.
#take
- One bug, one ticket, few steps.
- Severity is damage, priority is order.
- The product owner decides disputes.
- Every escaped bug becomes a test.
#check
The CEO's name is misspelled on the homepage before a press event. How do you rate it? || High severity, low priority || *Low severity, high priority || High severity, high priority || Low severity, low priority :: Nothing is broken, but it must be fixed today.
You retest a fixed bug and it's still there. Which status? || Closed || New || *Reopened || Deferred :: The history stays in one ticket.
#cards
How bad is it? :: Severity
How soon do we fix it? :: Priority
Bugs found only after release :: Defect leakage

@@ mt-agile | Testing in agile teams
#why
Most teams work in sprints. Interviewers ask what a tester does all day when there's no "test phase", and how you keep up with a release every two weeks.
#model
In the old model, the tester is the **inspector at the end of the belt**. In an agile team you stand next to the belt and say something before the wrong part is made.
#body
### STLC: the phases of testing

Requirements → planning → test design → environment → execution → closure. In a waterfall project this happens once. In agile it happens in small form for **each story**.

### A sprint from a tester's view

| Moment | What you do |
|---|---|
| **Refinement** | Ask "what if?", find gaps, agree on acceptance criteria |
| **Planning** | Estimate testing with the development |
| **During the sprint** | Test stories as soon as they're ready, automate, pair with developers |
| **Daily** | Say what blocks you |
| **Review** | Show it, listen to feedback |
| **Retrospective** | Which bugs could we have avoided? |

### Acceptance criteria

```
Given a cart worth 400
When I add an item for 150
Then delivery is free
And the page shows "Free delivery"
```

Written **before** the code, by product owner, developer and tester together. That's called "three amigos".

**Definition of Ready**: can we start? **Definition of Done**: coded, reviewed, tested, automated, no critical bugs.

### The four quadrants

| | Supports the team | Questions the product |
|---|---|---|
| **Business** | Examples, story tests | Exploratory, usability, acceptance |
| **Technical** | Unit and integration tests | Performance, security |

### Exploratory testing with a plan

A **session** has a goal ("explore vouchers with several currencies"), 60 to 90 minutes and short notes. That way it's free, but can still be reported.

### Shift left and shift right

**Left**: think earlier, with reviews, examples and unit tests. **Right**: learn in production, with monitoring, feature flags and a small share of users first.

### Useful numbers

Escaped bugs, time from report to fix, share of flaky tests, time until feedback. "Number of test cases" says nothing about quality.
#pit
Testing everything on the last day of the sprint :: It's a small waterfall. Split stories, and test each one as soon as it's finished.
Carrying "we'll test it next sprint" along :: Then the story isn't done.
Only the tester is responsible for quality :: The whole team is. You help the others to test better.
Counting bugs per person :: People then hide bugs or split them up.
#iq
What does a tester do in a sprint? :: Clarifies stories, writes acceptance criteria with the others, tests as soon as a part is ready, automates, and gives feedback in the review and retrospective.
What is the Definition of Done? :: A list the team agreed on that says when a story is really finished, including testing.
How do you test if requirements keep changing? :: Short lists instead of long documents, close contact, automated regression for the stable parts, and tests chosen by risk.
What is shift left? :: Testing activities start earlier, such as reviews of requirements and unit tests, because early errors are cheap.
How do you keep regression short? :: Automate the stable, important paths, run them with every change, and choose by risk what is tested by hand.
SDLC vs STLC? :: The SDLC is the whole way of the software. The STLC contains the test activities within it.
#take
- Ask "what if?" before the code exists.
- Done includes tested.
- Quality belongs to the team.
- Measure escaped bugs, not test cases.
#check
A story is coded, but its tests will be written in the next sprint. Is it done? || Yes || *No, testing belongs to the Definition of Done || Only if the demo went well || Only for small stories :: Otherwise open work builds up unseen.
#cards
Given, When, Then :: Acceptance criteria as examples
Explore with a goal and a time limit :: Session-based testing
Learn from production :: Shift right

@@ mt-nonfunc | Beyond functions: security, accessibility, compatibility
#why
Many testers only check what a feature does. Being able to add "and is it safe, usable and readable for everyone?" sets you apart.
#model
Functional tests ask whether the **car drives**. Non-functional tests ask whether it's safe, comfortable, and works in the rain.
#body
### Security, as a tester

You don't need to be a hacker. Try this on your **own** test system:

| Try | Expected |
|---|---|
| Change `/orders/17` to `/orders/18` | 403 or 404, not another customer's order |
| Call an admin address as a normal user | Refused by the **server**, not only a hidden button |
| `<b>hi</b>` as a name | Shown as text |
| `' OR '1'='1` in a search | No error, no additional data |
| Go back after signing out | No private data |
| Wrong password 20 times | Slowed down or locked |

The first two belong to the most common holes of all: missing access checks.

### Accessibility

1. Put the mouse away: can you do everything with **Tab, Enter and Escape**, and do you always see where you are?
2. Zoom to 200%.
3. Contrast of at least 4.5 to 1 for normal text.
4. Images have a text, and fields have a label.
5. Listen with a screen reader, such as NVDA or VoiceOver.

Tools like axe find perhaps a third to half of the problems. The standard is **WCAG 2.2**, level AA, and in many countries it's required by law.

### Compatibility

Nobody tests every device. Look at your own usage numbers, take the combinations that cover 90 to 95% of the users, and add the oldest supported one. Real devices for touch and camera, emulators for the rest.

### Localisation

German words are longer, Arabic runs from right to left, 1,000.50 is written as 1.000,50 in Germany, and 03/04 is March or April. Test with long texts and names such as "Nguyễn" or "O'Brien".

### Usability

Five people who try a task show you most of the big problems. Watch and don't help.

### Others

**Performance**, **recovery** (what happens after a power cut?), **installation and update** (does old data survive?).
#pit
Security tests on other people's systems :: It's illegal without written permission, even with good intentions.
"The automatic check is green, so it's accessible" :: Tools can't tell whether a text makes sense.
Testing only with English and fast internet :: Your users may have neither.
Non-functional tests at the very end :: Then they can only be reported, not fixed.
#iq
Functional vs non-functional testing? :: Functional checks what the system does. Non-functional checks how well: speed, security, usability, accessibility.
How would you test security without being an expert? :: I check access rights by changing ids and roles, try harmful input, look at sessions and error messages, and use a scanner such as ZAP on our test system.
How do you test accessibility? :: Keyboard only, zoom, contrast, labels, a screen reader, and an automatic check with axe as a start.
Which browsers do you test? :: Those our users have, from the analytics. The most used ones fully, the others with a smoke test.
What is IDOR? :: An insecure direct object reference: by changing an id in the request you see other people's data, because the server doesn't check whose it is.
What do you check for another language? :: Text length, direction, date, number and currency formats, sorting, special characters and whether anything is left untranslated.
#take
- Change ids and roles.
- Try it without a mouse.
- Choose devices by real usage.
- Tools are only the beginning.
#check
A normal user doesn't see the Delete button, but the request works when sent directly. What is it? || Fine, the button is hidden || A usability problem || *A serious security hole || A browser bug :: The server must check permissions.
#cards
Standard for web accessibility :: WCAG 2.2
See others' data by changing an id :: IDOR
Minimum contrast for normal text :: 4.5 to 1

@@ mt-practice | How would you test this? Login, lift and more
#why
"How would you test a pen?" isn't a joke. The interviewer wants to see order in your thinking. With one fixed plan, you can test anything.
#model
Before you look into the cupboard, **open all the drawers**: user, function, input, errors, environment. Then go through them one by one.
#body
### The plan

1. **Ask**: who uses it, what for, which rules?
2. **Normal way**: does the main job work?
3. **Input**: groups and edges, empty, too much, wrong kind
4. **Errors and interruptions**
5. **Non-functional**: speed, security, accessibility, devices
6. **Order by risk**: what would you test if you had only ten minutes?

Say it aloud for each one, then open the answer.

**1. A login page**

?> *Ask*: is there a lock after wrong attempts, two-factor, "remember me"? *Normal*: right data leads to the right page. *Input*: wrong password, unknown email, empty, spaces, upper case in the email, very long text. *Errors*: server is down, double click. *Security*: the same message for an unknown email and a wrong password, HTTPS, lock, back button after signing out, nothing in the address bar. *Others*: keyboard, password manager, show password, small screens, sessions on two devices.

**2. A lift**

?> *Ask*: how many floors, what weight, who uses it? *Normal*: it comes, opens and goes to the right floor. *Input*: several buttons at once, the current floor, a button pressed twice. *Order*: does it stop on the way in a sensible order? *Limits*: exactly the maximum weight, and one person more. *Safety*: something between the doors, power cut, fire alarm, emergency call. *Others*: braille, voice, waiting time at rush hour.

**3. Search in an online shop**

?> Exact, partial, misspelled, upper and lower case, plural, nothing found, special characters, one letter, 500 letters. Filters and sorting **together**, number of hits, next page, back button. Is a sold-out product shown? Speed with a million products. Can `<script>` be executed?

**4. A file upload**

?> Allowed and forbidden types, a renamed `.exe` as `.jpg`, 0 bytes, exactly the maximum, one byte more, the same name twice, special characters in the name, several at once, connection lost in the middle, cancel, a virus test file, and who may open the file afterwards.

**5. A payment**

?> Success, refused card, expired card, not enough money, 3-D Secure cancelled, timeout **after** the money was taken, double click, page reloaded, back button, two tabs, voucher plus rounding, refund in part, email and invoice. Afterwards: do order, payment and stock match in the database?

**6. A pen**

?> *Ask*: for whom? Children, astronauts, an office? *Normal*: does it write, in which colour, how long? *Input*: different papers, angles, pressure. *Limits*: heat, cold, upside down, dropped from a table. *Safety*: is the ink toxic, can the cap be swallowed? *Others*: how it feels, price, refill.
#pit
Starting with special cases right away :: Show the normal way first, and then go deeper.
A list without order :: Say your drawers. Then the interviewer can follow you.
Asking nothing :: The questions are half the points.
Never stopping :: After a while say: "With little time I'd begin with these three."
#iq
How would you test a login page? :: Ask about the rules, then the normal way, wrong and empty input, errors, security such as locking and equal messages, accessibility and devices, ordered by risk.
How do you test something you've never seen? :: The same plan: purpose and user, normal way, input and limits, errors, non-functional, then risk.
What would you test in ten minutes? :: The most important way of the most users, the last change, and the place where a failure costs the most.
Why the same message for a wrong email and a wrong password? :: Otherwise an attacker can find out which email addresses have an account.
How do you test a payment without real money? :: With the test mode of the provider and its test cards, plus simulated errors such as timeouts and refused cards.
#take
- Ask first.
- Always the same drawers.
- Interruptions find the best bugs.
- End with the order by risk.
#check
The connection is lost after the money was taken, and the user presses Pay again. What must not happen? || An error message || *A second payment || A slower page || A new session :: That's why requests carry an idempotency key.
#cards
First step for "how would you test X?" :: Ask who uses it and what for
Check after a payment :: Order, payment and stock match
Ten minutes of time: what first? :: The path with the highest risk
