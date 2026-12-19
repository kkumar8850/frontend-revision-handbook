@@ fw-design | Page objects and framework design | viz=fwlayers
#why
"Explain your framework" is the most important question for automation engineers. It often takes 15 minutes. With a clear picture in your head, it's your best moment.
#model
A framework is a **kitchen in a restaurant**. The cooks (tests) only say what they need. Where the pans hang and who washes up is arranged once for everyone.
#body
### The layers

| Layer | Knows | Doesn't know |
|---|---|---|
| **Tests** | What should happen | Locators, waits |
| **Pages, components, API clients** | How to operate it | Expectations of the test |
| **Core** | Driver, waits, configuration, logs | The product |
| **Data** | Users, orders, builders | The browser |

### Page object

```
import java.time.Duration;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;

public class LoginPage {
    private static final By EMAIL = By.id("email");
    private static final By PASSWORD = By.id("password");
    private static final By SUBMIT = By.cssSelector("[data-testid='sign-in']");
    private static final By ERROR = By.cssSelector("[role='alert']");

    private final WebDriver driver;
    private final WebDriverWait wait;

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open(String baseUrl) {
        driver.get(baseUrl + "/login");
        return this;
    }

    public void signInAs(String email, String password) {
        wait.until(ExpectedConditions.visibilityOfElementLocated(EMAIL)).sendKeys(email);
        driver.findElement(PASSWORD).sendKeys(password);
        driver.findElement(SUBMIT).click();
    }

    public String errorMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR)).getText();
    }
}
```

The test then reads like a sentence:

```
login.open(BASE).signInAs("asha@example.com", "wrong");
assertEquals(login.errorMessage(), "Email or password is incorrect");
```

If a locator changes, you change **one** line. **Assertions belong in the test**, not in the page.

**Page Factory** with `@FindBy` is an older way. `By` constants are simpler and make fewer problems with stale elements.

### Components instead of huge pages

Menu, table and date picker appear on many pages. Make a class for each and use it in the pages. So no page has 2,000 lines.

### Patterns they ask about

| Pattern | Where |
|---|---|
| **Page Object** | Pages |
| **Factory** | Create Chrome, Firefox or a remote driver |
| **Builder** | Test data: `anOrder().withItems(3).paid()` |
| **Singleton** | Configuration. Not the driver, because of parallel tests |
| **Strategy** | Sign in by form, API or cookie |

### Kinds of frameworks

Linear (recorded), modular, **data-driven** (data from outside), **keyword-driven** (words in a table), **hybrid** (mixture), and BDD. Most real ones are hybrid.

### How to explain yours

1. One sentence: "Java, Selenium, TestNG, Maven, for a web shop."
2. The layers from top to bottom.
3. Data and environments.
4. Parallel, CI, reports.
5. One number: "400 tests in 18 minutes."
6. One thing that you'd do differently today.
#pit
Assertions in page objects :: The page can't be reused for negative tests.
A `BaseTest` with 1,500 lines :: Everyone inherits everything. Use small helpers.
Building a framework for half a year before the first test :: Begin with ten tests, and let the framework grow.
Claiming you built everything yourself :: Follow-up questions uncover it. Say what your part was.
#iq
What is the Page Object Model? :: Each page or component has a class with its locators and actions. Tests use the methods and contain the expectations.
Advantages of it? :: A change in the page is corrected in one place, tests are readable, and actions are reused.
Page Object vs Page Factory? :: The first is a design pattern. Page Factory is a helper in Selenium that fills fields with `@FindBy`.
Explain your framework. :: Layers of tests, pages and clients, core and data, plus configuration for each environment, parallel runs, CI and reports, with a number and my part in it.
Data-driven vs keyword-driven? :: Data-driven runs the same test with many data sets. Keyword-driven describes steps as words in a table that code carries out.
Why shouldn't the driver be a singleton? :: Parallel tests would share one browser. Each thread needs its own.
Which OOP ideas do you use? :: Encapsulation in page objects, inheritance or composition for common functions, interfaces for drivers and clients, and polymorphism, for example `WebDriver driver = new ChromeDriver()`.
#take
- Tests say what, pages know how.
- Assertions stay in the test.
- Components for repeated parts.
- Practice explaining it in two minutes.
#check
Where does the check "error message is shown" belong? || In the page object || *In the test || In BaseTest || In the driver factory :: The page only returns the text.
#cards
Create test data with readable steps :: Builder
Locators and actions of a page in one class :: Page Object Model
Same test, many data sets :: Data-driven

@@ fw-bdd | BDD with Cucumber
#why
Cucumber is in many job descriptions, above all in India and with consulting firms. Good candidates also know when it doesn't help.
#model
BDD is a **conversation in writing**. If business never reads the file, you've only built a second programming language on top of the first.
#body
### A feature

```
Feature: Delivery costs

  Background:
    Given a product that costs 100

  @smoke
  Scenario: Members don't pay for delivery
    Given I am signed in as a member
    When I put 1 piece into the cart
    Then delivery costs 0

  Scenario Outline: Free delivery from 500
    Given I am a guest
    When I put <count> pieces into the cart
    Then delivery costs <cost>

    Examples:
      | count | cost |
      | 4     | 49   |
      | 5     | 0    |
```

### The steps

```
import static org.testng.Assert.assertEquals;

import io.cucumber.java.en.*;

public class CartSteps {
    private final Cart cart;

    public CartSteps(Cart cart) { this.cart = cart; }

    @Given("a product that costs {int}")
    public void product(int price) { cart.price = price; }

    @Given("I am signed in as a member")
    public void member() { cart.member = true; }

    @Given("I am a guest")
    public void guest() { cart.member = false; }

    @When("I put {int} piece(s) into the cart")
    public void add(int count) { cart.count = count; }

    @Then("delivery costs {int}")
    public void delivery(int expected) { assertEquals(cart.delivery(), expected); }
}
```

`Cart` is created new for each scenario by **dependency injection** (PicoContainer) and shared between step classes. Don't use `static` fields.

### The terms

| Term | Meaning |
|---|---|
| **Feature, Scenario** | Group and example |
| **Background** | Steps before each scenario |
| **Scenario Outline** | The same with several data sets |
| **Data table** | A table for one single step |
| **Tags** | Choose: `@smoke and not @slow` |
| **Hooks** | `@Before`, `@After` in the code |
| **Runner** | Starts it and creates reports |

### Good and bad steps

| Bad | Good |
|---|---|
| When I enter "asha" in the field "user" and click the button "login" | When I sign in as a member |

Describe **what**, not how. Then the text survives a new design.

### Is it worth it?

**Yes**, if product owner, developers and testers write the examples **together**, and business reads them. **No**, if only testers write and read them. Then normal tests with good names are cheaper.
#pit
Cucumber means BDD :: BDD is the conversation. Cucumber is only a tool for it.
Scenarios with 25 steps :: Nobody reads them. One behaviour, few steps.
Two step definitions fit the same sentence :: Error "ambiguous step". Write them more exactly.
Scenarios that depend on one another :: Each must run alone. Prepare everything with Given.
#iq
What is BDD? :: The team describes behaviour with examples before it's built, in a language everyone understands. The examples can be automated.
TDD vs BDD? :: TDD: developers write a failing unit test first, then the code. BDD: the team agrees on behaviour from the user's view.
Scenario Outline vs data table? :: The outline runs the whole scenario for each line. A data table gives one step several values.
Background vs hooks? :: Background is visible in the feature and belongs to the business description. Hooks are technical and in the code, such as starting the browser.
How do you share data between step classes? :: With dependency injection, for example PicoContainer. Not with static fields, because of parallel runs.
How do you run only certain scenarios? :: With tags, for example `@smoke and not @slow`.
#take
- The conversation counts, not the tool.
- Steps say what, not how.
- One scenario, one behaviour.
- No readers, no Cucumber.
#check
The browser must be started before each scenario. Where does it belong? || In Background || *In a @Before hook || In each Given || In the Examples :: It's technical and doesn't interest business.
#cards
Same scenario for many lines :: Scenario Outline with Examples
Choose scenarios :: Tags
Share state between step classes :: Dependency injection

@@ fw-data | Test data and environments
#why
"How do you manage test data?" sounds boring, but most unstable suites fail exactly here.
#model
Test data is like **milk**: fresh from the cow is best. What's been standing in the shared fridge for months, somebody has already drunk.
#body
### Four ways

| Way | Good | Bad |
|---|---|---|
| **Created in the test** through the API | Independent, clear | Needs an API |
| **Builders and factories** | Readable, only what matters | Some work |
| **Fixed basic data** (countries, roles) | Fast | Nobody may change it |
| **Copy of production** | Realistic | Personal data! |

Rule: **every test creates what it changes**. Fixed data is only read.

### A builder

```
let counter = 0;

const aUser = (changes = {}) => {
  counter += 1;
  return {
    email: `user-${Date.now()}-${counter}@example.com`,
    name: 'Test User',
    role: 'customer',
    active: true,
    ...changes,
  };
};

const blockedAdmin = aUser({ role: 'admin', active: false });
```

The test only names what's **important for it**. Unique emails make parallel runs possible.

### Random data?

Good for variety, bad if you can't repeat the failure. Solution: print the **seed** and set it again. And never use random values in the expectation.

### Personal data

Real customer data doesn't belong in test environments: in India under the DPDP Act, in Europe under the GDPR. Replace it (**masking**) or generate artificial data. Use `example.com` for emails, so that no real person gets mail from your test.

### Environments

| Environment | Purpose |
|---|---|
| Local | Developing |
| Test or QA | Testing together |
| **Staging** | As close to production as possible |
| **Preview** | New for each pull request, and thrown away afterwards |

Configuration comes from outside: `BASE_URL`, users, keys. The code is the same everywhere.

### Cleaning up

Afterwards (can be forgotten after a crash), beforehand (safer), or the best: isolated data that disturbs nobody, plus a job that deletes old test data at night.

With **Testcontainers** every run starts a fresh real database in Docker.

### Testing in production?

Yes, carefully: a few smoke tests with marked test accounts, no real payments, and no effects on statistics and emails.
#pit
All tests use `testuser1` :: Someone changes the password, and 200 tests are red.
Passwords in the repository :: Also for test systems. Use CI secrets.
Expected values calculated with the same formula as the app :: The mistake is then in both. Write down the number.
"Today" in a test :: It fails at midnight, at the end of the month or on 29 February. Set the date.
#iq
How do you manage test data? :: Each test creates its own through the API, with builders and unique values. Basic data is only read, and old data is deleted at night.
May you use production data for testing? :: Not with personal data. Mask it or generate artificial data.
How do you run the same tests in several environments? :: Addresses, users and keys come from environment variables or configuration files. The code doesn't change.
How do you make random data repeatable? :: I log the seed and can set it again.
What is Testcontainers? :: A library that starts real services such as PostgreSQL in Docker for a test and removes them afterwards.
The environment is often broken. What do you do? :: A health check before the suite, so that 300 failures become one message. Record the failures, name an owner, and work towards environments for each pull request.
#take
- Create what you change.
- Unique values for parallel runs.
- No real personal data.
- Configuration from outside.
#check
Two tests change the address of the same user and run in parallel. What's the best solution? || Run them one after another || *Each creates its own user || Repeat failures || A longer wait :: Independent data solves it for good.
#cards
Makes random data repeatable :: Seed
Real database for each run :: Testcontainers
Replace personal data :: Masking

@@ fw-java | Java and Python for automation engineers
#why
Automation interviews have a coding part on the language itself. It isn't about rare details, but about what's in every framework.
#model
The language is your **toolbox**. Nobody expects you to have forged the hammer, but you should know where it is.
#body
### Java: asked again and again

| Question | Short answer |
|---|---|
| `==` or `equals` | Same object, or same content. Strings always with `equals` |
| `String`, `StringBuilder` | Unchangeable, or changeable and fast in loops |
| `ArrayList`, `LinkedList` | Fast access by index, or fast changes at the ends |
| `List`, `Set`, `Map` | Order with duplicates, no duplicates, key and value |
| `final`, `finally`, `finalize` | Unchangeable, block after try, outdated method |
| Checked, unchecked exception | Must be handled, or not |
| Interface, abstract class | What can it do? Shared basis with state |
| Overloading, overriding | Same name with other parameters, or new in the subclass |

**Where in your framework?** `WebDriver driver = new ChromeDriver();` is polymorphism: `WebDriver` is an interface. Page objects are encapsulation.

### Streams in tests

```
import java.util.*;
import java.util.stream.*;

public class StreamsInTests {
    public static void main(String[] args) {
        List<String> prices = List.of("₹1,200", "₹300", "₹4,500");
        List<Integer> numbers = prices.stream()
            .map(p -> p.replaceAll("[^0-9]", ""))
            .map(Integer::parseInt)
            .toList();
        List<Integer> sorted = numbers.stream().sorted().toList();
        System.out.println(numbers + " sorted by price? " + numbers.equals(sorted));

        Map<String, Long> count = Stream.of("pass", "fail", "pass")
            .collect(Collectors.groupingBy(s -> s, TreeMap::new, Collectors.counting()));
        System.out.println(count);
    }
}
```

That's how you check whether a list is really sorted by price.

### Python: asked again and again

| Question | Short answer |
|---|---|
| List, tuple, set, dict | Changeable, unchangeable, without duplicates, key and value |
| `is`, `==` | Same object, same value |
| `def f(x=[])` | The list is shared between calls. Use `None` |
| Decorator | Function around a function, like `@pytest.fixture` |
| `with` | Cleans up safely |
| `*args`, `**kwargs` | Any number of values, or named values |

### Maven in one minute

`pom.xml` names dependencies and plugins. **Surefire** runs unit tests, **Failsafe** integration tests. `mvn clean test -Dgroups=smoke -DbaseUrl=https://staging.example.com` gives the suite its settings.

### Git for testers

Branch, small commits, pull request, review. Test code gets the same review as product code.
#pit
Comparing strings with `==` in Java :: Sometimes it works because of the string pool, and sometimes it doesn't.
Catching `Exception` and printing it :: The test goes on and is green. Let it fail.
Learning definitions by heart :: The next question is "where did you use it?" Have an example from your framework.
#iq
`==` vs `equals()` in Java? :: `==` compares references, `equals` the content.
Why is String immutable? :: It can be shared safely between threads, stored in the pool and used as a key in a map.
Overloading vs overriding? :: Overloading: same name, different parameters, chosen while compiling. Overriding: a subclass replaces a method, chosen at runtime.
Interface vs abstract class? :: An interface describes abilities, and a class can have several. An abstract class can have state and constructors, and you can only extend one.
Where do you use polymorphism in your framework? :: `WebDriver` as the type and ChromeDriver, FirefoxDriver or RemoteWebDriver as the object, chosen by a factory.
How do you check that a table is sorted? :: Read the texts, convert them to numbers or dates, make a sorted copy and compare.
What is a mutable default argument in Python? :: A default such as `[]` is created once and shared by all calls. I use `None` and create the list inside.
#take
- Every term with an example from your framework.
- Strings with `equals`.
- Convert before you compare the order.
- Let errors fail the test.
#check
Prices "₹1,200", "₹300" and "₹4,500" are compared as text. What's the problem? || Nothing || *"1,200" comes before "300" as text || The currency is missing || Lists can't be compared :: Convert them to numbers first.
#cards
Content of two strings in Java :: `equals()`
Runs unit tests in Maven :: Surefire
`WebDriver driver = new ChromeDriver()` shows :: Polymorphism

@@ fw-strategy | What to automate, and proving its value
#why
Leads are asked less about locators and more about decisions: "What do you automate first? How do you show that it was worth it?"
#model
Automation is a **washing machine**. Great for the weekly laundry, pointless for one sock, and the silk shirt is better done by hand.
#body
### What to automate

| Yes | No |
|---|---|
| Runs often (regression, smoke) | Runs once |
| Stable functions | Changes every week |
| Important for money or safety | Nobody misses it |
| Many data sets | Judging looks and feeling |
| Boring and error-prone by hand | Exploring something new |

### At which level?

The **pyramid**: many unit tests, fewer at API level, few through the browser. Ask for each test: "What's the **lowest** level where I can find this error?" Twenty rules for discounts belong in unit tests, and one way through the checkout in the browser.

An **ice cream cone** is the opposite: nearly everything through the browser or by hand. It's slow, expensive and unreliable.

### In the pipeline

| When | What | Time |
|---|---|---|
| Pull request | Unit, API, some smoke tests | Under 10 minutes |
| After the merge | Full API tests, important ways in the browser | 30 minutes |
| At night | All browsers, long tests | Hours |
| After the release | Smoke in production | 2 minutes |

### Reports that are read

Allure or the HTML report shows steps, pictures and history. More important: **who** gets **what**? Developers get the failure with a trace directly at the pull request. The manager gets a trend once a week.

### Is it worth it?

```
benefit = runs × (minutes by hand − minutes to look at results)
costs   = building + maintenance
```

Example: regression takes 3 people 2 days for each release, with 24 releases a year. That's 144 days. But the greatest benefit isn't saved time: it's that you can release **every day**.

### Good numbers

- Time from commit to result
- Share of flaky tests (under 1%)
- Escaped bugs per release
- Share of real bugs among the red tests

"80% automated" says little. 80% of what?

### Code coverage

It shows what was **not** run. 90% doesn't mean good tests, because a test without an assertion also counts. **Mutation testing** changes the code on purpose and checks whether a test notices.
#pit
Automating all old manual cases one to one :: Many are outdated or fit better at a lower level.
Automation as a separate team that comes two sprints later :: The feedback arrives too late. It belongs to the story.
A goal such as "1,000 tests" :: You get 1,000 tests and no confidence.
Forgetting the maintenance :: Plan about a fifth of the time for it.
#iq
What do you automate first? :: Smoke tests of the most important ways, then stable regression with high risk and many repetitions.
What shouldn't be automated? :: One-time checks, things that change constantly, usability and exploring.
What is the test pyramid? :: Many fast unit tests, fewer integration and API tests, and few through the browser. So feedback is fast and reliable.
How do you show the benefit? :: Saved time, faster releases, fewer escaped bugs, compared with the costs of building and maintaining.
Does 100% code coverage mean no bugs? :: No. It only means every line was run, not that the result was checked or that requirements aren't missing.
How do you choose a tool? :: By product, team skills, browsers, integration in CI and maintenance. I try two with the same five tests.
#take
- Often, stable, important.
- As low as possible.
- Feedback in under ten minutes.
- Measure confidence, not the number.
#check
You must check 30 combinations of a discount rule. Where? || 30 browser tests || *Unit tests, plus one way in the browser || By hand || Only in production :: The lowest level that finds the error.
#cards
Mostly slow browser tests :: Ice cream cone
Changes the code to test the tests :: Mutation testing
Share of flaky tests to aim for :: Under 1%
#play Is automating this worth it?
// Change the numbers for your own project.
const plan = [
  // name, runs per month, minutes by hand, hours to build, maintenance hours per month
  ['Smoke test',            60, 20,  16, 1],
  ['Regression: checkout',  20, 90,  60, 4],
  ['Yearly tax report',   1/12, 60,  30, 0.5],
  ['Page that changes weekly', 8, 30, 24, 10],
];

for (const [name, runs, minutes, build, care] of plan) {
  const saved = runs * minutes / 60;            // hours saved per month
  const net = saved - care;
  const payback = net > 0 ? build / net : Infinity;
  const verdict = payback <= 3 ? 'automate first' : payback <= 12 ? 'yes, later' : 'leave it manual';
  console.log(
    name.padEnd(26),
    'saves', net.toFixed(1).padStart(5), 'h/month,',
    'pays back after', Number.isFinite(payback) ? payback.toFixed(1) + ' months' : 'never', '->', verdict);
}
