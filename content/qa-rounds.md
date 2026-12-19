@@ qr-cases | Situations: release, conflict, escaped bugs
#why
"A critical bug two hours before the release. What do you do?" These questions have no single right answer. What counts is how you weigh things up, and who you talk to.
#model
A tester is like a **doctor with test results**: you explain clearly what you've found and what could happen. The patient decides.
#body
Say your answer aloud first. Then compare.

**1. You find a critical bug two hours before the release.**

?> Confirm it quickly and find out who it affects: all users or a rare case? Tell product owner and developers **immediately**, with facts and options: postpone, release without this feature (flag), fix and test shortly, or accept the risk with a workaround. Say what you recommend. The decision and reason are written down.

**2. A bug you didn't find reaches production.**

?> First help: reproduce, limit damage, test the fix. Then without blame: why did it slip through? Missing requirement, data, time, environment? Add a test at the lowest suitable level. Say openly if it was your gap.

**3. The developer says "works on my machine" and closes the ticket.**

?> Go there or make a call instead of writing the tenth comment. Show it together, and compare build, data and browser. Often it takes five minutes. Afterwards complete the ticket with the missing detail.

**4. You have one day instead of five for regression.**

?> By risk: what was changed, what brings money, where were there many bugs? Start the automated tests, do smoke and explore the changes. Say in writing what's **not** tested. The owner decides about the rest.

**5. The requirements are unclear, and nobody has time.**

?> Write down your understanding as examples: "I assume that…". It's easier to correct a wrong example than to answer an open question. Start with the clear parts.

**6. The team says testers hold everything up.**

?> Look at where the time goes: waiting for builds, late stories, long regression? Suggest one change, such as testing on the branch before the merge, and measure it for two sprints.

**7. You join a project without any tests.**

?> First week: use the app, list the most important ways and the biggest pains, look at old bugs. Second: a smoke test for the five most important ways in CI. Then every fixed bug gets a test. No framework for half a year.

**8. Your manager asks you to mark a test as passed that you didn't run.**

?> Say no calmly, and offer something: "I can mark it as not run and name the risk. Or I need 30 minutes for the most important part." A false report harms everyone if something happens later.
#pit
"I stop the release" :: You give facts and a recommendation. The decision belongs to the product owner.
Blaming developers or managers in your story :: The interviewer imagines being your next colleague.
"I'd work at the weekend" as the only idea :: They want to see priorities, not sacrifice.
#iq
A critical bug right before the release. What do you do? :: Confirm, judge the effect, inform at once, name options with a recommendation, and record the decision.
A bug slipped through. How do you react? :: Help first, then find the gap without blame, add a test and improve the process.
How do you decide what to test with little time? :: By risk: changes, money, frequency of use, and history of bugs. And I say what's left out.
How do you deal with disagreements about a bug? :: Show facts, look from the user's side, talk instead of commenting, and let the product owner decide.
How do you start in a project without tests? :: Understand the important ways, a small smoke test in CI, then a test for each bug, and grow from there.
Who's responsible for quality? :: The whole team. I make risks visible and help the others to build quality in.
#take
- Facts, options, recommendation.
- Say what wasn't tested.
- Talk before the third comment.
- Never report what you didn't do.
#check
Two hours before the release you find that invoices show a wrong tax. What's the best first step? || Stop the release yourself || Wait for the daily || *Confirm it and inform the product owner with options || Fix the code :: Time counts, and the decision needs facts.
#cards
Structure of a risk message :: Facts, options, recommendation
After each escaped bug :: A test at the lowest suitable level
Little time: test by :: Risk

@@ qr-coding | Coding tasks for test engineers
#why
For SDET roles there's a coding round, usually with strings, lists and maps. The tasks are easier than for developers, but you should solve them calmly and **test** them.
#model
You have an advantage: you're a tester. While others hope that their code works, you say aloud: "Now I'll try an empty one."
#body
### The way

1. Ask: upper and lower case? Spaces? Empty input?
2. Say one example with the result.
3. Write the simple solution.
4. **Test it yourself**: empty, one element, duplicates, very large.
5. Name time and memory, such as O(n).

### The classics

| Task | Idea |
|---|---|
| Reverse a string | From back to front |
| Palindrome | Two pointers from outside to inside |
| Anagram | Sort both, or count letters |
| Count letters | Map |
| First letter that isn't repeated | Count, then go through again |
| Find duplicates | Set |
| Missing number from 1 to n | n(n+1)/2 minus sum |
| Two numbers with sum x | Map with what's missing |
| Brackets balanced | Stack |
| FizzBuzz | Check 15 first |

### Two in Java

```
import java.util.*;

public class Tasks {
    static Optional<Character> firstUnique(String s) {
        Map<Character, Integer> count = new LinkedHashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        return count.entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();
    }

    static boolean balanced(String s) {
        Map<Character, Character> open = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (open.containsValue(c)) stack.push(c);
            else if (open.containsKey(c) && (stack.isEmpty() || stack.pop() != open.get(c))) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(firstUnique("swiss") + " " + firstUnique("aabb"));
        System.out.println(balanced("{[()]}") + " " + balanced("([)]") + " " + balanced("(("));
    }
}
```

### Tasks close to testing

- Read a log and count errors by type.
- Compare two lists: what's missing, and what's additional?
- Write a function that **waits** until a condition is true, with a time limit.
- Repeat a function up to three times.
- Is this table sorted?

You'll find three of them in the playground below.

### "Now test your function"

That's often the second half. For `balanced`: empty text, only text without brackets, one bracket, wrong order, never closed, closed without opening, very deep. Say the expected result for each.
#pit
Writing in silence :: The interviewer can't give points for thoughts.
Looking for the cleverest solution at once :: A simple one that works is worth more. Improve it afterwards.
Forgetting the empty input :: From a tester, it's twice as embarrassing.
Knowing only one solution by heart :: "And without `reverse()`?" is the usual follow-up.
#iq
How do you find the first letter that isn't repeated? :: Count all letters in a map that keeps the order, then take the first with the number 1. O(n).
How do you check whether two words are anagrams? :: Same length and same counts of letters, or both sorted and compared.
How do you find a missing number between 1 and n? :: Expected sum n(n+1)/2 minus the real sum.
How do you find differences between two lists? :: Turn both into sets and look at the differences in both directions. With duplicates, count in a map.
Write a function that waits for a condition. :: Loop until the time limit, check, return if it's true, otherwise pause briefly. At the end throw an error with a clear text.
#take
- Ask, example, simple solution, test.
- A map solves half of all tasks.
- Show your test cases.
- Speak while you think.
#check
Which structure do you need to check brackets? || Queue || *Stack || Set || Sorted list :: The last opened one must be closed first.
#cards
Missing number from 1 to n :: n(n+1)/2 minus the sum
Find duplicates quickly :: Set
Balanced brackets :: Stack
#play Three tasks from real automation work
// 1. Compare two lists, with duplicates
function diff(expected, actual) {
  const count = new Map();
  for (const x of expected) count.set(x, (count.get(x) ?? 0) + 1);
  for (const x of actual) count.set(x, (count.get(x) ?? 0) - 1);
  const missing = [], extra = [];
  for (const [x, n] of count) {
    for (let i = 0; i < n; i++) missing.push(x);
    for (let i = 0; i < -n; i++) extra.push(x);
  }
  return { missing, extra };
}
console.log(diff(['lamp', 'chair', 'chair'], ['chair', 'lamp', 'table']));

// 2. Wait for a condition
async function waitFor(condition, { timeout = 1000, interval = 50, message = 'condition' } = {}) {
  const end = Date.now() + timeout;
  while (true) {
    const value = await condition();
    if (value) return value;
    if (Date.now() >= end) throw new Error(`Timed out after ${timeout} ms waiting for ${message}`);
    await new Promise(r => setTimeout(r, interval));
  }
}
async function demo() {
  let status = 'new';
  setTimeout(() => { status = 'shipped'; }, 200);
  console.log('status:', await waitFor(() => status === 'shipped' && status));
  await waitFor(() => false, { timeout: 150, message: 'the invoice' }).catch(e => console.log(e.message));
}
demo();

// 3. First letter that isn't repeated, with its own tests
const firstUnique = s => [...s].find(c => s.indexOf(c) === s.lastIndexOf(c)) ?? null;
for (const [input, expected] of [['swiss', 'w'], ['aabb', null], ['', null], ['z', 'z']]) {
  const got = firstUnique(input);
  console.log(got === expected ? 'ok  ' : 'FAIL', JSON.stringify(input), '->', got);
}

@@ qr-strategy | Design a test strategy
#why
For senior and lead roles there's a task like "We're building a food delivery app. How would you test it?" You have 30 to 45 minutes, and nobody helps you with the structure.
#model
You plan **security for a city**. You don't put a guard at every door. You ask where the bank is.
#body
### A plan for 40 minutes

| Minutes | Step |
|---|---|
| 0–5 | Questions: users, goals, team, release rhythm, laws |
| 5–12 | Map: parts of the system and where they talk to each other |
| 12–18 | Risks: what hurts most? |
| 18–30 | Levels, tools, data, environments |
| 30–36 | Pipeline, release, monitoring |
| 36–40 | Plan for the first 90 days, and what you leave out |

### Example: food delivery

**Parts**: customer app, restaurant app, driver app, API, payment, maps, notifications.

**Risks**

| Risk | Likely × bad | Answer |
|---|---|---|
| Paid twice, or paid without an order | medium × very high | API tests for idempotency, comparison every night |
| Order doesn't reach the restaurant | medium × high | Test with three roles, alarm for orders without a reaction |
| Friday evening: ten times the load | high × high | Load test before each season |
| Wrong allergens shown | low × **very high** | Checks of the data, review by people |
| Map is slightly off | high × low | Accept |

**Levels**

- Unit: prices, discounts, delivery times
- API: each service, access rights, contracts between the apps
- Browser and app: five ways, such as ordering, cancelling, refund
- By hand: new functions, usability, on the street with a real phone
- Non-functional: load, security, accessibility, battery of the driver app

**Data and environments**: test restaurants and cards, simulated drivers, a new environment for each pull request.

**Release**: every day behind feature flags, 5% first, then everyone. Smoke test in production with marked orders.

**Measuring**: failed orders, escaped bugs, time until feedback.

### First 90 days

30: understand, smoke tests for the most important way. 60: API tests and contract with payment. 90: load test, device selection, report for the team.

### What they listen for

Do you ask first? Do you set priorities? Do you give a reason for each choice, and what it costs? Do you say what you would **not** do?
#pit
Listing tools :: "Selenium, JMeter, Postman" isn't a strategy. First risks, then levels, then tools.
Testing everything equally :: Then the payment gets as much time as the profile picture.
Forgetting people :: Who writes the tests? What can the team do?
A plan without an end :: Say when it's good enough.
#iq
How do you create a test strategy? :: Goals and risks first, then levels and responsibilities, tools, data and environments, pipeline, and how we measure success.
How would you test a food delivery app? :: Three roles in one process, payment and order status as the largest risks, API tests as the basis, a few ways in the app, load at peak times and monitoring after the release.
How do you test microservices? :: Each service on its own with mocks, contracts between them, a few tests across everything, and traces and monitoring in production.
How do you test AI features, such as a chatbot? :: Not for exact texts. With a collection of questions and criteria, limits for wrong or harmful answers, comparison between versions, attempts to trick it, and people who check samples.
How do you build a QA team? :: Testers in the product teams, common standards and tools, hiring for curiosity and communication, and showing results with few numbers.
How do you know that the strategy works? :: Fewer escaped bugs, faster feedback, and the team dares to release on a Friday.
#take
- Risks before tools.
- Payment before profile picture.
- Say what you leave out.
- End with a plan for 90 days.
#check
With what do you begin in a strategy interview? || Tools || *Questions about users, goals and risks || The number of testers || Automation percentage :: Everything else follows from them.
#cards
Risk × ? :: Likelihood × damage
Testing microservices without starting everything :: Contract tests
Not testing AI answers word for word, but with :: Criteria and sample questions

@@ qr-talk | Your experience, and questions from HR
#why
"Tell me about yourself" and "Your most interesting bug?" come in every interview. If you prepare these two well, you start relaxed.
#model
Your career is a **trailer, not the film**. Two minutes, the best scenes, and the wish to see more.
#body
### "Tell me about yourself" in 90 seconds

1. **Now**: "I'm a QA engineer with four years of experience, for the last two at a payment provider."
2. **What you do**: "I test APIs and the web app, and built our Playwright suite."
3. **A result**: "Regression now takes 25 minutes instead of two days."
4. **Why here**: "I'd like to work on a product with many more users."

No list of all your schools.

### Your best bug

Keep one ready with **STAR** (situation, task, action, result):

> *Situation*: a few customers were charged twice, about one in 5,000. *Task*: nobody could repeat it. *Action*: I compared the times in the logs and noticed that both requests always came within two seconds, on slow networks. I slowed down the network and pressed Pay twice. *Result*: the button was locked too late, and the API had no protection. We added an idempotency key, and I wrote a test. There were no more cases.

Why it's good: numbers, a method, your part, and a lasting solution.

### Prepare six stories

A difficult bug, a bug you missed, a conflict, something you improved, a tight deadline, something you learned.

### From manual testing to automation

Many have this question. Honest and good: "I tested by hand for three years. Since spring I've been learning Java and have automated our ten most important ways, here's the project." Show code in a public repository: ten clean tests, a README, a pipeline. That's worth more than a certificate.

### Certificates

ISTQB Foundation helps with consulting companies and with the vocabulary. It doesn't replace practical experience. Name it, but don't lead with it.

### Difficult questions

| Question | Good direction |
|---|---|
| Why do you want to leave? | Towards something, not away from people |
| Weakness? | A real one, and what you're doing about it |
| Salary? | A researched range, for the whole package |
| Testing or development? | Why testing attracts you |
| Will AI replace testers? | It writes drafts and cases. Asking the right questions and judging risks stays with people |

### Your questions to them

- How does a story get into production here?
- Who writes the tests, and who repairs them?
- What was the last bug that really hurt?
- What should I have achieved after six months?
#pit
"We did…" for the whole answer :: Say what **you** did.
Naming tools you've only read about :: One follow-up question is enough. Say "I've tried it out".
Complaining about the old company :: It falls back on you.
"No, I have no questions" :: It sounds like no interest.
#iq
Tell me about yourself. :: Present, tasks, one result with a number, and why this position. 90 seconds.
What's the most interesting bug you've found? :: A STAR story with a method: how I narrowed it down, what the cause was, and how we prevented it.
Tell me about a bug you missed. :: Honest, with what I've changed since then: a new test, a checklist, an earlier question.
Why testing and not development? :: I like to understand how things break, to think from the user's side, and to see the whole system.
How do you keep up to date? :: Release notes of my tools, communities, small projects of my own. I name something I learned in the last month.
How do you use AI in testing? :: For ideas, test data and drafts of code. I check everything, and don't enter customer data.
#take
- 90 seconds, one number.
- Six stories with STAR.
- Show code.
- Prepare three questions.
#check
Which answer about a bug is strongest? || "We had a difficult bug" || "The developers made a mistake" || *"I noticed in the logs that both requests came within two seconds" || "I've found hundreds" :: It shows your method.
#cards
Situation, task, action, result :: STAR
Length of "tell me about yourself" :: About 90 seconds
Better than a list of tools :: A small project with code
