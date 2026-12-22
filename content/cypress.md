@@ cy-basics | How Cypress works: commands, the queue and the runner
#why
"How is Cypress different from Selenium?" opens almost every Cypress round. The answer lies in its architecture: it runs inside the browser and queues commands instead of executing them at once. That explains most of its strengths, its limits, and the classic "why can't I use the value here?" bug.
#model
Writing a Cypress test is **writing a shopping list, not shopping**. Each `cy.` line adds an item to the list. When your function ends, Cypress goes to the shop and works through the list in order, waiting at each shelf until the item is there.
#body
### Architecture

| | Cypress | Selenium |
|---|---|---|
| Where the test runs | **Inside** the browser, next to your app | In a separate process |
| Talks to the browser | Directly, plus a Node process for files, network and tasks | Through the WebDriver protocol |
| Waiting | Built in: commands retry | You write waits |
| Languages | JavaScript and TypeScript | Java, Python, C#, JS and more |
| Browsers | Chrome-family, Firefox, Electron, WebKit (experimental) | All major browsers |

Because it runs in the page, Cypress can see the DOM and network directly, and its runner shows a snapshot of the page for every command.

### A first test

```
// cypress/e2e/login.cy.ts
describe("login", () => {
  it("shows the dashboard after a valid login", () => {
    cy.visit("/login");
    cy.get("[data-cy=email]").type("asha@example.com");
    cy.get("[data-cy=password]").type("secret-pass", { log: false });
    cy.contains("button", "Sign in").click();
    cy.url().should("include", "/dashboard");
    cy.contains("h1", "Welcome, Asha").should("be.visible");
  });
});
```

### Commands are queued

```
let name;
cy.get("[data-cy=name]").invoke("text").then((t) => { name = t; });
console.log(name);          // undefined: the queue hasn't run yet
```

`cy` commands don't return values, and they aren't promises. Use the value **inside** `.then()`, or save it with an alias:

```
cy.get("[data-cy=name]").invoke("text").as("name");
cy.get("@name").then((name) => { /* use it here */ });
```

Don't mix `async/await` with `cy` commands.

### Folders and running

```
cypress/
  e2e/            *.cy.ts tests
  fixtures/       test data as JSON
  support/        commands.ts, e2e.ts (loaded before each spec)
cypress.config.ts
```

```
npx cypress open                     # interactive runner
npx cypress run --browser chrome     # headless, for CI
npx cypress run --spec "cypress/e2e/login.cy.ts"
```

### Configuration

```
import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 6000,
    retries: { runMode: 2, openMode: 0 },
  },
});
```

`baseUrl` lets you write `cy.visit("/login")`, and Cypress waits for the server before starting.

### What's current

Cypress 16 came out in September 2026. It needs a newer Node.js, removed `Cypress.env()` in favour of `cy.env()` and `Cypress.expose()`, and added HTTP/2 support. Version 16.2 added `cy.getByRole()` for finding elements by role and accessible name.
#pit
Using a value outside `.then()` :: The queue hasn't run, so the variable is still empty.
`async/await` with `cy` commands :: Cypress commands aren't promises. Chain them or use `.then()`.
Typing passwords into the command log :: Pass `{ log: false }` so screenshots and videos don't show them.
Hard-coded `localhost` URLs in every test :: Set `baseUrl` once.
#iq
How does Cypress differ from Selenium? :: Cypress runs inside the browser next to the app and talks to it directly, with built-in retrying and time-travel snapshots. Selenium drives the browser from outside through WebDriver and supports more languages and browsers.
Why can't you store a Cypress command's result in a variable? :: Commands are queued and run after the test function returns, so the value doesn't exist yet. Use `.then()` or an alias.
Are Cypress commands promises? :: No. They're queued commands that look chainable. Mixing them with `async/await` causes confusing behaviour.
What's in the `cypress` folder? :: `e2e` for specs, `fixtures` for test data, `support` for custom commands and global setup, and `cypress.config.ts` for settings.
`cypress open` vs `cypress run`? :: `open` starts the interactive runner for writing and debugging tests. `run` runs headless from the command line, for CI.
What does `baseUrl` do? :: It's the address that `cy.visit` and `cy.request` use for relative paths, and Cypress checks the server is reachable before running.
What changed in Cypress 16? :: It requires newer Node.js versions, replaces `Cypress.env()` with `cy.env()` and `Cypress.expose()`, and adds HTTP/2 support. 16.2 adds `cy.getByRole()`.
#take
- Cypress runs in the browser, next to the app.
- Commands are queued, not promises.
- Use values in `.then()` or aliases.
- `open` to write, `run` for CI.
- Set `baseUrl` once.
#check
let t; cy.get("h1").invoke("text").then(x => t = x); console.log(t) logs… || The heading text || *undefined || A promise || An error :: console.log runs before the queue does.
Which is true of Cypress? || It drives the browser through WebDriver || *It runs inside the browser next to the app || It only supports Java || It needs explicit waits :: That's why it can see the DOM directly.
#cards
Run Cypress headless :: `npx cypress run`
Keep a value for later commands :: `.as("name")`, then `cy.get("@name")`
Hide typed text from the log :: `{ log: false }`

@@ cy-retry | Retry-ability, assertions and stable selectors
#why
Most flaky Cypress tests come from misunderstanding retries: which commands retry, why `.then()` doesn't, and how a long chain can retry the wrong part. Interviewers also ask what selectors you use, and why.
#model
Cypress is a **patient guest at a buffet**. It keeps coming back to the table until the dish appears, but only for a few seconds, and only for the dish it's asking about. If you tell it "take whatever is there now and then check", it stops being patient.
#body
### What retries

- **Queries** such as `get`, `find`, `contains`, `its`, `invoke` and their **assertions** retry until they pass or time out (4 seconds by default).
- **Actions** such as `click` and `type` wait until the element is visible, enabled and not covered, then act **once**.
- `.then()` doesn't retry. Its callback runs once with whatever the previous command found.

```
// retries until the list has 3 items
cy.get("[data-cy=todo]").should("have.length", 3);

// doesn't retry: checks once, maybe too early
cy.get("[data-cy=todo]").then(($li) => {
  expect($li).to.have.length(3);
});
```

### Assertions

```
cy.get("[data-cy=total]").should("have.text", "₹1,200");
cy.get("[data-cy=submit]").should("be.disabled");
cy.get("input[name=email]").should("have.value", "asha@example.com");
cy.get("[data-cy=row]").should(($rows) => {
  expect($rows.first()).to.contain("Pune");       // a callback inside should() retries
});
```

`.should()` with a callback is retried as a whole. Keep it free of side effects.

### Selectors

| Selector | Stable? |
|---|---|
| `[data-cy=submit]` | Yes, made for tests |
| `cy.getByRole("button", { name: "Sign in" })` | Yes, and checks accessibility |
| `cy.contains("button", "Sign in")` | Good, breaks when the text changes |
| `#btn-23`, `.css-1x9a2` | No, generated |
| `div > div:nth-child(3) > span` | No, breaks with any layout change |

`data-cy` (or `data-testid`) attributes say "a test depends on this". Role selectors also catch buttons that screen readers can't name.

### Timeouts

```
cy.get("[data-cy=report]", { timeout: 15000 }).should("be.visible");
```

Raise the timeout for one slow query instead of using `cy.wait(5000)`. A fixed wait is always too short on a slow day and too long on a fast one.

### Detached elements

If the app re-renders after you found an element, the old element is gone. Cypress 12 and later re-runs the whole query chain, which fixes most cases. Writing assertions right after the query, before actions, still helps.

### within and aliases

```
cy.get("[data-cy=cart-row]").contains("Pen").parents("[data-cy=cart-row]").within(() => {
  cy.get("[data-cy=qty]").clear().type("3");
  cy.get("[data-cy=price]").should("have.text", "₹60");
});
```

`within` keeps queries inside one part of the page, so two rows with the same buttons don't get mixed up.

### Conditional testing

"If the cookie banner is there, close it" is fragile, because the banner may appear a moment later. Control the state instead: set the cookie that hides the banner before `cy.visit`, so every run starts the same way.
#pit
`cy.wait(3000)` to wait for the page :: Slow and still flaky. Wait for an element, a route alias or a state.
Assertions inside `.then()` :: They run once and don't retry. Use `.should()`.
CSS classes from a styling library as selectors :: They change with every build. Use `data-cy` or roles.
`if` checks on the page state :: The state may change a moment later. Make the state known before the test.
#iq
What is retry-ability in Cypress? :: Queries and their assertions are repeated until the assertion passes or the timeout ends, so tests wait for the app automatically.
Which commands retry, and which don't? :: Queries like `get`, `find`, `contains` and their `should` assertions retry. Actions like `click` wait for actionability and act once. `.then()` callbacks run once.
`should` vs `then`? :: `should` retries the query and assertion until they pass. `then` runs its callback once with the current result, for using a value, not for waiting.
Which selectors do you prefer, and why? :: `data-cy` attributes or role and name, because they don't change with styling or layout and show the intent. Generated classes and long CSS paths break easily.
How do you avoid `cy.wait(ms)`? :: Wait for something meaningful: an element's state with `should`, a network alias with `cy.wait("@alias")`, or a larger timeout on one query.
How do you handle an element that may or may not appear? :: Avoid conditional tests. Put the app in a known state first, for example by setting a cookie or stubbing the response that controls it.
How does `within` help? :: It limits queries to one element, so repeated structures such as table rows or cards don't match each other's buttons.
#take
- Queries retry, actions act once, `then` runs once.
- Assert with `should`.
- `data-cy` and roles for selectors.
- No fixed waits.
- Make the state known, don't test it with `if`.
#check
Which waits until the list has 5 items? || cy.get("li").then($l => expect($l).to.have.length(5)) || *cy.get("li").should("have.length", 5) || cy.wait(5000) || cy.get("li").click() :: should retries, then doesn't.
Best selector for a Sign in button? || .btn.btn-primary || div > button:nth-child(2) || *[data-cy=sign-in] || #ember412 :: It exists for tests and doesn't change with styling.
#cards
Default command timeout :: 4 seconds
Find by role and accessible name (16.2) :: `cy.getByRole("button", { name: "Save" })`
Keep queries inside one element :: `.within()`

@@ cy-network | Network control: intercept, request, session and clock
#why
Controlling the network is Cypress's biggest advantage, and interviewers ask about it in every round: stubbing a response, waiting for a call, testing an error, logging in without the UI, and faking time.
#model
`cy.intercept` is a **receptionist at the front desk**. Every call to the backend passes them. They can note who called, hand over a prepared answer, or put the call through, depending on your instructions.
#body
### Spy: wait for a real call

```
cy.intercept("GET", "/api/orders*").as("orders");
cy.visit("/orders");
cy.wait("@orders").its("response.statusCode").should("eq", 200);
cy.get("[data-cy=order]").should("have.length.at.least", 1);
```

Set up the intercept **before** the action that sends the request.

### Stub: give a prepared answer

```
cy.intercept("GET", "/api/orders*", { fixture: "orders.json" }).as("orders");
cy.intercept("GET", "/api/profile", { statusCode: 500, body: { error: "down" } });
cy.intercept("POST", "/api/pay", { delay: 3000, body: { ok: true } });
```

With stubs you can test empty lists, errors and slow responses that are hard to create on a real server.

### Check what was sent

```
cy.intercept("POST", "/api/orders").as("create");
cy.get("[data-cy=place-order]").click();
cy.wait("@create").its("request.body").should("deep.include", { qty: 2, item: "pen" });
```

### Change a real response

```
cy.intercept("GET", "/api/cart", (req) => {
  req.continue((res) => {
    res.body.items = [];          // the real response, with an empty cart
  });
});
```

### cy.request: talk to the API directly

`cy.request` sends a request from Cypress, not from the page. It's for setup and checks:

```
cy.request("POST", "/api/test/seed", { orders: 3 });
cy.request("/api/orders/42").its("body.status").should("eq", "shipped");
```

It doesn't go through `cy.intercept`, because it doesn't come from the app.

### Log in once with cy.session

```
Cypress.Commands.add("login", (email) => {
  cy.session(email, () => {
    cy.request("POST", "/api/login", { email, password: "test-pass" });
  }, {
    validate: () => cy.request("/api/me").its("status").should("eq", 200),
  });
});

beforeEach(() => cy.login("asha@example.com"));
```

The first test logs in, and later tests restore the saved cookies and storage. Test the login **form** in one test, and log in through the API everywhere else.

### Time

```
cy.clock(new Date("2026-03-31T23:59:00Z").getTime());
cy.visit("/offers");
cy.tick(60_000);                    // one minute later
cy.contains("Offer ended").should("be.visible");
```

`cy.clock` replaces `Date`, `setTimeout` and `setInterval` in the page, so you don't wait for real timers.

### Fixtures

```
cy.fixture("users/admin.json").then((admin) => {
  cy.get("[data-cy=email]").type(admin.email);
});
```
#pit
Intercept set up after the click :: The request has already gone, so `cy.wait("@alias")` times out.
Stubbing everything in every test :: The frontend passes against fake data that the real API doesn't send. Keep some tests against the real backend.
Logging in through the UI in every test :: It's slow and fails for reasons unrelated to the test. Use `cy.session` with an API login.
Expecting `cy.request` to be intercepted :: It's sent by Cypress, not the app.
#iq
What can `cy.intercept` do? :: Spy on requests so you can wait for them and check their data, stub responses with fixtures, errors or delays, and change real requests or responses.
How do you wait for an API call to finish? :: Register `cy.intercept(...).as("name")` before the action, then `cy.wait("@name")`, and assert on the request or response.
How do you test an error message from the server? :: Stub the request with `cy.intercept` and `statusCode: 500`, then check that the page shows a helpful message and offers a retry.
`cy.request` vs `cy.intercept`? :: `cy.request` sends a request from Cypress for setup or checks. `cy.intercept` watches or changes requests that the app itself sends.
How do you avoid logging in through the UI in every test? :: Log in once through the API inside `cy.session`, which saves and restores cookies and storage between tests, with a `validate` callback.
How do you test something that depends on time? :: With `cy.clock` to set the date and control timers, and `cy.tick` to move time forward.
Should you stub every network call? :: No. Stubs make edge cases easy, but some end-to-end tests must use the real backend, or the contract between them is never tested.
#take
- Intercept before the action.
- Stub to create rare cases, spy to wait.
- `cy.request` for setup, not for the app's calls.
- `cy.session` for fast logins.
- `cy.clock` instead of real waiting.
#check
cy.wait("@orders") times out, but the page shows orders. Most likely… || The server is slow || *cy.intercept was registered after the request was sent || The fixture is wrong || cy.session failed :: Register intercepts before the action.
You want to log in quickly before every test. Best choice? || Type into the form each time || *cy.session with an API login || cy.wait(2000) || A fixture file only :: The session is created once and restored afterwards.
#cards
Wait for an intercepted call :: `cy.wait("@alias")`
Stub with a server error :: `cy.intercept(url, { statusCode: 500 })`
Move a fake clock forward :: `cy.tick(ms)`

@@ cy-structure | Custom commands, page objects, data and component tests
#why
"How is your Cypress framework structured?" is a standard question for automation roles. Interviewers want to hear about custom commands, whether you use page objects, how you handle test data and environments, and whether you know component testing.
#model
A test suite is a **recipe book**. Custom commands are the basic techniques, like "make a dough", written once. Each recipe, each test, should read like steps a person understands, not a list of every finger movement.
#body
### Custom commands

```
// cypress/support/commands.ts
Cypress.Commands.add("addToCart", (sku: string, qty = 1) => {
  cy.get(`[data-cy=product-${sku}]`).within(() => {
    cy.get("[data-cy=qty]").clear().type(String(qty));
    cy.contains("button", "Add to cart").click();
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      addToCart(sku: string, qty?: number): Chainable<void>;
    }
  }
}
```

Use commands for actions repeated across many specs: login, seeding data, adding to cart. Don't hide assertions in them, or the tests stop showing what they check.

### Page objects or app actions?

| Approach | How | Note |
|---|---|---|
| Page objects | A class per page with selectors and methods | Familiar from Selenium, many teams use them |
| Custom commands | Global helpers | Simple, but the list can grow long |
| App actions | Set state through the app or API, not the UI | Fastest, used for setup |

A common mix: setup through the API or app actions, the step under test through the UI, and small page objects or commands to keep selectors in one place.

### Test data

- Create the data each test needs, through `cy.request` to a seed endpoint or `cy.task` to the database.
- Use unique values, such as an email with a timestamp, so parallel runs don't clash.
- Put larger, fixed responses in `fixtures/`.

```
// cypress.config.ts
setupNodeEvents(on) {
  on("task", {
    "db:reset": () => resetDatabase(),          // runs in Node, can use the database
  });
},
```

```
beforeEach(() => cy.task("db:reset"));
```

`cy.task` runs code in the Node process, so it can reach databases and files, which the browser can't.

### Environments and secrets

```
npx cypress run --config baseUrl=https://staging.example.com
```

In Cypress 16, read values with `cy.env("API_TOKEN")`, which keeps them out of the browser bundle, and use `Cypress.expose()` only for values that may be public. `Cypress.env()` was removed. Keep secrets in the CI's secret store, never in `cypress.config` or fixtures.

### Component testing

```
// src/components/Counter.cy.tsx
import Counter from "./Counter";

it("adds one", () => {
  cy.mount(<Counter start={2} />);
  cy.contains("button", "+").click();
  cy.get("[data-cy=count]").should("have.text", "3");
});
```

Component tests mount one component in a real browser, without the rest of the app. They're faster than end-to-end tests and test real CSS and events. Cypress supports React, Vue, Angular and Svelte.

### Linting

`eslint-plugin-cypress` warns about common mistakes, such as assigning command results to variables or unnecessary `cy.wait(ms)`.
#pit
Every step as a custom command :: Tests become a wall of helper names, and the actual checks disappear.
Tests that depend on the previous test's data :: Running one test alone or in parallel fails. Each test sets up its own data.
Secrets in fixtures or config files :: They end up in the repository. Use CI secrets and `cy.env`.
Page objects that also assert :: A page object should do things and report state. Assertions belong in the test.
#iq
How do you structure a Cypress framework? :: Specs by feature in `e2e`, custom commands or small page objects for repeated actions, setup through the API or `cy.task`, fixtures for fixed data, and config per environment.
When do you write a custom command? :: For an action repeated across many specs, such as logging in or seeding data. Add TypeScript types for it, and keep assertions in the tests.
Do you use page objects in Cypress? :: They work and are familiar, but many teams prefer setting state through the API and keeping only small helpers for selectors. I'd use whatever keeps the tests readable and the selectors in one place.
What is `cy.task` for? :: Running code in Cypress's Node process, such as resetting a database or reading files, which the browser can't do.
How do you handle test data in Cypress? :: Each test creates what it needs through a seed endpoint or `cy.task`, with unique values so parallel runs don't clash, and fixtures for fixed responses.
What is component testing in Cypress? :: Mounting one component in a real browser with `cy.mount`, testing its behaviour and styling without running the whole app.
How do you handle secrets in Cypress 16? :: Store them in CI secrets and read them with `cy.env()`. `Cypress.env()` was removed, and `Cypress.expose()` is only for values that may be public.
#take
- Commands for repeated actions, assertions in tests.
- Setup through the API or `cy.task`.
- Unique data per test.
- Secrets through `cy.env`.
- Component tests for single components.
#check
A test needs to clear the database first. Which runs in Node and can reach it? || cy.request || *cy.task || cy.intercept || cy.fixture :: The browser can't open a database connection.
Where should assertions usually be? || In custom commands || *In the test itself || In fixtures || In cypress.config :: Then the test shows what it checks.
#cards
Run Node code from a test :: `cy.task("name")`
Mount a component :: `cy.mount(<Comp />)`
Read a secret in Cypress 16 :: `cy.env("NAME")`

@@ cy-ci | Cypress in CI: parallel runs, flaky tests and hard cases
#why
Senior questions are about running the suite: how to make it fast in CI, what to do with flaky tests, and how to handle things Cypress finds hard, such as other domains, iframes and new tabs.
#model
A CI run is a **relay race**. Splitting the specs across several runners shortens the race. But one runner who sometimes trips (a flaky test) makes everyone doubt the result, so you fix the runner instead of rerunning the race.
#body
### Running in CI

```
# GitHub Actions
- uses: cypress-io/github-action@v7
  with:
    build: npm run build
    start: npm start
    wait-on: "http://localhost:3000"
    browser: chrome
```

The official action caches the Cypress binary, starts the app and waits for it. Cypress also publishes Docker images with browsers installed (`cypress/included`).

### Parallel runs

- With **Cypress Cloud**, `cypress run --record --parallel` on several machines lets the Cloud hand out specs by their past duration.
- Without the Cloud, split specs yourself across CI jobs (a matrix), or use a free plugin that balances by duration.
- Long specs limit the speed. Several shorter spec files parallelise better than one huge one.

### Artifacts

Screenshots are taken on failure in `cypress run`. Video is off by default since Cypress 13. Turn it on with `video: true` if your team watches them. Save `cypress/screenshots` and `cypress/videos` as CI artifacts. A JUnit reporter gives results the CI can show.

### Retries and flaky tests

```
retries: { runMode: 2, openMode: 0 }
```

Retries keep the pipeline moving, but **track which tests needed them**. Common causes of flakiness in Cypress:

- Not waiting for a network call before checking the page
- Shared data between tests, or tests depending on order
- Animations covering elements
- Re-rendering after the element was found
- Real third-party services such as payment or maps

### Other domains

A test that goes from your shop to a payment page on another domain needs `cy.origin`:

```
cy.origin("https://pay.example-gateway.com", () => {
  cy.get("[data-cy=card]").type("4111111111111111");
});
```

Better: stub the payment step in most tests, and test the real gateway in a few, against its sandbox.

### iframes and new tabs

- **iframes**: Cypress has no built-in command. Get the iframe's body (`its("0.contentDocument.body")`) and wrap it, or use a plugin. Cross-origin iframes are much harder.
- **New tabs**: Cypress controls one tab. For a link with `target="_blank"`, check its `href`, or remove the `target` attribute and click.

### Speed

- Log in with `cy.session`, seed data through the API.
- Test business rules in unit and component tests, and keep end-to-end tests for important journeys.
- Turn off video if nobody watches it.
#pit
Retries without tracking :: Flaky tests hide behind green builds until a real bug looks the same.
One huge spec file :: It can't be split across machines, so parallel runs barely help.
Testing a third-party payment page in every test :: Slow and outside your control. Stub it, and keep a few sandbox tests.
Fighting `target="_blank"` :: Check the link's address instead of opening a second tab.
#iq
How do you run Cypress in CI? :: With the official action or Docker image: build and start the app, wait for it, run headless, and keep screenshots, videos and a JUnit report as artifacts.
How do you make a Cypress suite faster? :: Run specs in parallel across machines, split long spec files, log in with `cy.session`, seed through the API, turn off unused video, and move rules down to unit and component tests.
How do you handle flaky Cypress tests? :: Use retries only as a safety net, track which tests needed them, and fix the causes: missing waits on network aliases, shared data, animations and real third-party calls.
How do you test a flow that goes to another domain? :: With `cy.origin` for the steps on the other domain, or better, stub that step and test the real integration in a few sandbox tests.
How do you handle iframes in Cypress? :: Get the iframe's document body, wrap it with `cy.wrap`, and query inside it, or use a plugin. Same-origin iframes work best.
How do you test a link that opens a new tab? :: Cypress controls one tab, so check the link's `href`, or remove `target="_blank"` and click it in the same tab.
#take
- Official action or Docker image in CI.
- Parallel runs need several short specs.
- Retries with tracking, then fix the cause.
- `cy.origin` for other domains, stubs for most tests.
- Check `href` instead of opening tabs.
#check
Cypress retries a test and it passes. What should the team do? || Nothing, it passed || *Track it as flaky and fix the cause || Raise the retries to 5 || Delete the test :: Retries hide problems that real users may hit.
A link opens in a new tab. The usual Cypress approach? || cy.switchTab() || *Check the href, or remove target and click || Use two browsers || cy.origin :: Cypress controls one tab.
#cards
Steps on another domain :: `cy.origin(url, () => { ... })`
Run in parallel with Cypress Cloud :: `cypress run --record --parallel`
Retry setting for CI only :: `retries: { runMode: 2 }`

@@ cy-vs | Cypress, Playwright or Selenium? Scenarios and limits
#why
Many interviews end with a comparison: "Why did your team choose Cypress?" or "Would you move to Playwright?" A balanced answer with real trade-offs shows experience. So do clear answers to situations like a test that only fails in CI.
#model
Choosing a tool is **choosing a vehicle**. A scooter (Cypress) is quick in the city and easy to learn. A car (Playwright) carries more and goes further. A bus (Selenium) takes every passenger, in every language, but needs a driver who knows the routes.
#body
### Comparison

| | Cypress | Playwright | Selenium |
|---|---|---|---|
| Languages | JS, TS | JS, TS, Python, Java, .NET | Java, Python, C#, JS, Ruby |
| Browsers | Chrome-family, Firefox, WebKit (experimental) | Chromium, Firefox, WebKit | All, including real Safari |
| Several tabs and windows | One tab | Yes | Yes |
| Network control | `cy.intercept` | `page.route` | Limited, BiDi is adding more |
| Parallel runs | Cloud, or split yourself | Built in, free | Grid |
| Debugging | Time-travel runner | Trace viewer, UI mode | IDE debugger |
| Component testing | Yes | Experimental | No |

### When Cypress fits

- A JavaScript team testing its own web app
- Developers who will write and run the tests
- Fast feedback while writing, with the interactive runner
- Component tests in the same tool

### When to choose something else

- Tests in Python or Java, written by a QA team using those languages: Playwright or Selenium
- Several tabs, windows or users at once: Playwright
- Real Safari or many browser versions: Selenium Grid or a cloud service
- Free built-in parallel runs: Playwright

### Moving from Cypress to Playwright

Teams do it for multi-tab support, free sharding or other languages. Plan it step by step: new tests in Playwright, old ones moved when they're touched, and a shared set of API helpers for test data. The biggest change is from queued commands to `async/await`.

### Situations

**A test passes locally and fails in CI.**
Compare the browser and screen size, check timing (CI machines are slower), check data from earlier tests, look at the screenshot and video, and run that spec alone in the same Docker image.

**A test fails one run in ten.**
Look for a missing wait on a network call, an animation, or shared data. Run it 20 times in a loop (`cypress-repeat` or a CI loop) to reproduce, then fix.

**The suite takes 50 minutes.**
Measure the slowest specs, log in with `cy.session`, seed through the API, split long specs and run them in parallel, and move business-rule checks to unit tests.

**Developers stopped trusting the suite.**
Quarantine flaky tests, fix them with owners and dates, and show the flaky rate on a dashboard until it's near zero.
#pit
"Cypress is better" or "Playwright is better" :: Interviewers want trade-offs that fit the team, not loyalty.
Rewriting everything in a new tool at once :: Months without coverage. Move step by step.
Using Cypress for multi-user flows :: Two users chatting needs two contexts, which Playwright handles naturally.
Debugging a CI-only failure by guessing :: Reproduce it in the same Docker image first.
#iq
Why would a team choose Cypress? :: For JavaScript teams testing their own web app: easy setup, a great interactive runner, built-in waiting, strong network control and component tests.
What are Cypress's main limitations? :: JavaScript and TypeScript only, one tab per test, limited support for other domains and iframes, experimental WebKit, and parallel runs that need the paid Cloud or your own splitting.
Cypress vs Playwright? :: Both auto-wait and control the network. Playwright supports more languages, several tabs and contexts, WebKit and free sharding. Cypress has its time-travel runner, stable component testing, and a simpler queued-command style.
A Cypress test passes locally but fails in CI. What do you do? :: Compare browser, screen size and timing, check data dependencies, look at screenshots and video, and reproduce in the same Docker image used in CI.
How would you move a suite from Cypress to Playwright? :: Write new tests in Playwright, move old ones gradually, share API helpers and test data setup, and keep both suites in CI until the old one is empty.
When would you pick Selenium? :: When tests must be in Java or another language the team uses, when real Safari or many browser versions are needed, or when an existing Grid setup is already in place.
#take
- Choose by language, browsers and team.
- Cypress: JS teams, great runner, one tab.
- Playwright: many languages, tabs and free sharding.
- Selenium: every language and real browsers.
- Reproduce CI failures in the same image.
#check
Your test needs two users chatting in separate windows at the same time. Best fit? || Cypress || *Playwright || Postman || JMeter :: Playwright creates several browser contexts in one test.
The QA team writes all tests in Python. Which isn't an option? || Playwright || Selenium || *Cypress || pytest :: Cypress tests are written in JavaScript or TypeScript.
#cards
Cypress languages :: JavaScript and TypeScript
Playwright's command for network control :: `page.route`
Docker image with Cypress and browsers :: `cypress/included`
