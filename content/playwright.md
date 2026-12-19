@@ pw-core | Playwright basics: browser, context, page
#why
Playwright is the most common choice for new projects. Interviewers want to know why it's less flaky than older tools, and what a browser context is.
#model
A **context** is a fresh private window. It opens in milliseconds, knows nothing about the others, and is thrown away afterwards.
#body
### A first test

```
import { test, expect } from '@playwright/test';

test('adds a product to the cart', async ({ page }) => {
  await page.goto('/products/17');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('1 item in your cart');
});
```

`npm init playwright@latest` sets up a project, and `npx playwright test --ui` opens a window where you can watch each step.

### Three levels

| Level | Meaning |
|---|---|
| **Browser** | One running Chromium, Firefox or WebKit. Expensive to start |
| **Context** | An isolated session with its own cookies and storage. Cheap |
| **Page** | A tab |

Every test gets its **own context**. So no test sees the login or cart of another. Two users in one test are two contexts:

```
test('support answers a customer', async ({ browser }) => {
  const customer = await (await browser.newContext()).newPage();
  const support = await (await browser.newContext()).newPage();
  await customer.goto('/chat');
  await support.goto('/support');
  await customer.getByLabel('Message').fill('Hello');
  await customer.keyboard.press('Enter');
  await expect(support.getByText('Hello')).toBeVisible();
});
```

### Auto-waiting

Before a click, Playwright checks that the element is there exactly once, **visible**, **stable** (not moving), **not covered** and **enabled**. Only then does it click. That's why you need almost no waits.

### Why it's fast

Selenium's classic commands are single HTTP requests to a driver. Playwright keeps **one open connection** to the browser, gets events from it at once and can control more: network, time, permissions.

### Assertions that wait

`await expect(locator).toBeVisible()` tries again for up to 5 seconds. `expect(await locator.isVisible()).toBe(true)` looks **once**, at this moment. The second is the most common beginner's mistake.
#pit
A missing `await` :: The test goes on without waiting, and ends green or fails at random. Turn on the lint rule `no-floating-promises`.
`page.waitForTimeout(3000)` :: It's a sleep. Wait for something visible.
`expect(await locator.textContent()).toBe(…)` :: It doesn't try again. Use `toHaveText`.
Reusing one page for many tests :: You lose the isolation, and one failure pulls the others with it.
#iq
What is a browser context? :: An isolated session within a browser, like a private window, with its own cookies and storage. Each test gets a new one.
What is auto-waiting? :: Before each action, Playwright checks whether the element is visible, stable, not covered and enabled, and waits until then.
Why is Playwright usually less flaky than Selenium? :: Automatic waiting, assertions that try again, and isolated contexts.
`isVisible()` vs `toBeVisible()`? :: `isVisible` answers immediately. `expect(…).toBeVisible()` tries again until the time limit.
Which browsers does it support? :: Chromium, Firefox and WebKit, plus installed Chrome and Edge. WebKit is close to Safari but not the same.
How do you test two users at once? :: With two contexts in one test.
#take
- Each test has a new context.
- Assertions on the locator, not on a value.
- Never forget `await`.
- No fixed waiting times.
#check
Which line waits until the text appears? || expect(await msg.textContent()).toBe('Saved') || *await expect(msg).toHaveText('Saved') || msg.isVisible() || expect(msg).toBe('Saved') :: It repeats the check.
Test B finds the cart of test A. What was probably done? || Too many workers || *A page or context was shared || A wrong locator || Missing headless :: By default every test is isolated.
#cards
Like a fresh private window :: Browser context
Watch tests step by step :: `npx playwright test --ui`
Default time of expect :: 5 seconds

@@ pw-locators | Locators like a user would describe them
#why
"Why `getByRole` and not a CSS selector?" separates those who copied a tutorial from those who understood it.
#model
On the phone you'd say "press the **Save button** in the **address form**". You wouldn't say "press the third blue box on the left".
#body
### In this order

| Locator | For |
|---|---|
| `getByRole('button', { name: 'Save' })` | Nearly everything you can operate |
| `getByLabel('Email')` | Form fields |
| `getByPlaceholder`, `getByText` | If there's no label, for text |
| `getByAltText`, `getByTitle` | Images |
| `getByTestId('cart-total')` | When nothing else is clear |
| `locator('css')` | Last choice |

If `getByRole` doesn't find your button, a screen reader often can't either. So the test checks a bit of accessibility too.

### Chain and filter

```
const row = page.getByRole('row').filter({ hasText: 'Asha' });
await row.getByRole('button', { name: 'Delete' }).click();

const cards = page.getByTestId('product');
await expect(cards).toHaveCount(3);
await expect(cards.getByRole('heading')).toHaveText(['Lamp', 'Chair', 'Table']);

await page.getByRole('listitem')
  .filter({ has: page.getByRole('img', { name: 'sold out' }) })
  .first()
  .hover();
```

### Strict mode

If a locator fits **two** elements, `click()` fails. That's good: it's better than clicking on the wrong one. Make it more exact, and don't reach for `.first()` right away.

### A locator is a description

It isn't an element that was found, but an **instruction for finding one**. It's carried out anew for each action. So there's no `StaleElementReference`.

### Other actions

```
await page.getByLabel('Country').selectOption('IN');
await page.getByLabel('Photo').setInputFiles('tests/files/photo.jpg');
await page.getByRole('checkbox', { name: 'I agree' }).check();
await page.frameLocator('#payment').getByLabel('Card number').fill('4242424242424242');

page.once('dialog', dialog => dialog.accept());
await page.getByRole('button', { name: 'Delete' }).click();

const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Terms' }).click();
const popup = await popupPromise;
await expect(popup).toHaveTitle(/Terms/);
```

Note the popup: start waiting **before** the click, without `await`. Otherwise you can miss the event.

Shadow DOM is searched automatically with everything except XPath.

### Finding them

`npx playwright codegen https://example.com` records your clicks and suggests locators. Good for starting, but read through the result.
#pit
`.nth(3)` everywhere :: It breaks with every new entry. Filter by content.
Dialogs without a handler :: Playwright closes them by itself, and "Delete" is never confirmed.
`await` directly at `waitForEvent` before the click :: The test waits for something that your click should cause. It hangs.
Text that changes with the language :: Use test ids, or run the tests in one fixed language.
#iq
Why is `getByRole` recommended? :: It searches like a user and a screen reader, by role and name. It survives changes of the structure and shows missing accessibility.
What is strict mode? :: Actions fail if the locator fits more than one element, so nobody clicks the wrong one.
Locator vs element handle? :: A locator is a description that's searched again for each action. A handle points to one element and can become stale. Handles are discouraged.
How do you find a button in a certain row? :: `getByRole('row').filter({ hasText: 'Asha' }).getByRole('button', …)`.
How do you handle a new tab? :: Start `waitForEvent('popup')` before the click, then click, then await the promise.
How do you handle alerts? :: With `page.once('dialog', …)`, registered before the action. Without a handler they're dismissed.
#take
- Role, label, text, test id, CSS.
- Filter instead of counting.
- Two hits are an error, and that's good.
- Wait for events before the click.
#check
`getByRole('button', { name: 'Delete' })` fits 12 buttons. What's the best solution? || .first() || .nth(4) || *Filter the row first || XPath :: Say which row you mean.
#cards
Field by its label :: `getByLabel('Email')`
Fails if there's more than one hit :: Strict mode
Records clicks as code :: `npx playwright codegen`

@@ pw-fixtures | Fixtures, sign-in and configuration
#why
"How do you avoid signing in before each of 300 tests?" The answer shows whether you've run a larger Playwright project.
#model
A fixture is **room service**. You order "a signed-in page", and it's prepared, used and cleared away. If nobody orders, nothing's done.
#body
### Configuration

```
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html'], ['junit', { outputFile: 'results.xml' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/user.json' },
      dependencies: ['setup'],
    },
    {
      name: 'phone',
      use: { ...devices['iPhone 15'], storageState: '.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### Sign in once

```
// tests/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('sign in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.TEST_USER!);
  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('link', { name: 'My account' })).toBeVisible();
  await page.context().storageState({ path: '.auth/user.json' });
});
```

Cookies and local storage are saved, and all tests start signed in. `.auth` belongs in `.gitignore`. A test for guests: `test.use({ storageState: { cookies: [], origins: [] } })`.

### Your own fixture

```
import { test as base, expect } from '@playwright/test';

class CartPage {
  constructor(private page: import('@playwright/test').Page) {}
  goto() { return this.page.goto('/cart'); }
  total() { return this.page.getByTestId('total'); }
}

type Fixtures = { cart: CartPage; order: { id: number } };

export const test = base.extend<Fixtures>({
  cart: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  order: async ({ request }, use) => {
    const res = await request.post('/api/orders', { data: { productId: 17 } });
    const order = await res.json();
    await use(order);                                 // the test runs here
    await request.delete(`/api/orders/${order.id}`);  // clean up
  },
});
export { expect };
```

Before `use` is preparation, after it is cleaning up, even if the test failed. With `{ scope: 'worker' }` it's created once for each worker.

### Fixtures or beforeEach?

Hooks are fine in one file. Fixtures can be shared between files, are only created if needed, and can use each other.

### Data for several runs

```
for (const { total, text } of [{ total: 499, text: '49' }, { total: 500, text: 'Free' }]) {
  test(`delivery for ${total}`, async ({ page }) => {
    await page.goto(`/cart?total=${total}`);
    await expect(page.getByTestId('delivery')).toHaveText(text);
  });
}
```
#pit
`.auth/user.json` in Git :: It contains valid session cookies.
All tests use the same user and change its data :: In parallel they disturb each other. Use one user per worker.
Code after `use` forgotten :: Data remains, and the next run stumbles over it.
`test.only` committed :: CI runs one single test and is green. `forbidOnly` prevents that.
#iq
What is a fixture? :: Something a test asks for by name. It's prepared before, and cleaned up after `use`. `page` and `request` are built-in ones.
How do you sign in only once? :: A setup project signs in and saves the `storageState`. The other projects load it.
Fixtures vs hooks? :: Fixtures are reusable, only run when needed, and can be combined. Hooks belong to one file or group.
What are projects? :: Groups with their own settings, such as browsers or devices. With `dependencies` one runs before another.
How do you pass different environments? :: With `baseURL` from an environment variable, and secrets from CI.
What is worker scope? :: The fixture is created once for each worker process instead of each test, for example for a user or database.
#take
- Sign in once, load the state.
- Prepare, `use`, clean up.
- Projects for browsers and devices.
- `forbidOnly` in CI.
#check
Where does the cleaning up of a fixture belong? || Before use || *After use || In the test || In the config :: This part also runs if the test fails.
What's saved with storageState? || Screenshots || *Cookies and local storage || The password || The whole page :: So the next context is signed in.
#cards
Save the session :: `context().storageState({ path })`
Extend the test with your own fixtures :: `test.extend`
Once for each worker process :: `scope: 'worker'`

@@ pw-network | Network, API and time under control
#why
"How do you test the error message when the server is down?" With Playwright, that's three lines. It also tests APIs without another tool.
#model
You sit at the **switchboard** between the page and the world. You can let calls through, answer them yourself, or cut the line.
#body
### Answer yourself

```
test('shows a message if products fail', async ({ page }) => {
  await page.route('**/api/products', route =>
    route.fulfill({ status: 500, json: { error: 'boom' } }));
  await page.goto('/products');
  await expect(page.getByRole('alert')).toHaveText('Please try again later');
});

test('empty list', async ({ page }) => {
  await page.route('**/api/products', route => route.fulfill({ json: [] }));
  await page.goto('/products');
  await expect(page.getByText('No products found')).toBeVisible();
});
```

Other ways: `route.abort()` for no connection, and change a real answer:

```
test('a very long name', async ({ page }) => {
  await page.route('**/api/products', async route => {
    const response = await route.fetch();
    const products = await response.json();
    products[0].name = 'x'.repeat(200);
    await route.fulfill({ response, json: products });
  });
  await page.goto('/products');
});
```

### Check what was sent

```
test('sends the right order', async ({ page }) => {
  await page.goto('/checkout');
  const requestPromise = page.waitForRequest(r => r.url().endsWith('/api/orders') && r.method() === 'POST');
  await page.getByRole('button', { name: 'Pay' }).click();
  const request = await requestPromise;
  expect(request.postDataJSON()).toMatchObject({ productId: 17, quantity: 1 });
});
```

### Test the API directly

```
test('creates and reads an order', async ({ request }) => {
  const created = await request.post('/api/orders', { data: { productId: 17, quantity: 2 } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  const read = await request.get(`/api/orders/${id}`);
  await expect(read).toBeOK();
  expect(await read.json()).toMatchObject({ id, status: 'new' });
});
```

The best mix: **prepare** through the API, **act** in the browser, **check** through both.

### Time

```
test('warns before the session ends', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-19T10:00:00') });
  await page.goto('/account');
  await page.clock.fastForward('25:00');
  await expect(page.getByText('You will be signed out soon')).toBeVisible();
});
```

### And more

Permissions and place (`geolocation`), language and time zone (`locale`, `timezoneId`), dark mode (`colorScheme`), offline (`context.setOffline(true)`).

### How much should you fake?

Own servers: rarely, because you want to know if things fit together. Others (payment, maps): usually, because they're slow and not yours. Error cases: always, because you can't create them otherwise.
#pit
Setting the route after `goto` :: The request is long gone. Set it before.
Everything faked :: The tests stay green, even if the real API has changed. Keep some without.
`waitForLoadState('networkidle')` :: Pages with permanent requests never get there. Wait for something visible.
A service worker answers instead of the network :: Then `route` sees nothing. Use `serviceWorkers: 'block'`.
#iq
How do you mock a request? :: With `page.route(pattern, handler)` and `route.fulfill`, before the page is loaded.
How do you test what happens without a connection? :: With `route.abort()` for single requests or `context.setOffline(true)`.
Can Playwright test APIs? :: Yes, with the `request` fixture. It's also useful to create data and clean up.
How do you check that the right data was sent? :: With `waitForRequest` before the action, and then `postDataJSON()`.
How do you test something that happens after 25 minutes? :: With `page.clock`: install it and fast forward.
When do you mock, when not? :: Foreign services and error cases yes, my own system as little as possible, so that integration is really tested.
#take
- Set the route before `goto`.
- Prepare through the API.
- Fake errors, not the whole world.
- Fast-forward instead of waiting.
#check
You set page.route after page.goto, and the mock has no effect. Why? || The wrong browser || *The request was already sent || fulfill needs a body || Mocks only work headless :: Routes apply to later requests.
#cards
Answer a request yourself :: `route.fulfill({ json })`
Let 25 minutes pass :: `page.clock.fastForward('25:00')`
Simulate a lost connection :: `route.abort()`

@@ pw-ci | Debugging, parallel runs and CI
#why
Writing tests is half the job. The other half: 400 tests in five minutes, and understanding a failure that happened at night on a server.
#model
A trace is the **flight recorder**. You can see every second before the crash, without having been on board.
#body
### Look at failures

| Tool | For |
|---|---|
| `--ui` | Writing and trying out |
| `--debug` | Step by step with the inspector |
| **Trace viewer** | After a failure in CI: every step with page, network, console |
| `show-report` | Overview as a web page |

`trace: 'on-first-retry'` records only if a test fails and is repeated. So it costs almost nothing.

### Parallel

- **Workers** are separate processes. By default, files run in parallel and tests in one file one after another.
- `fullyParallel: true` also distributes the tests in a file.
- **Sharding** splits the run over several machines: `--shard=1/4`.

```
name: e2e
on: [pull_request]
permissions: { contents: read }
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 26, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=${{ matrix.shard }}/4 --reporter=blob
        env:
          BASE_URL: ${{ vars.STAGING_URL }}
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: blob-${{ matrix.shard }}
          path: blob-report
```

A last job combines the four parts with `npx playwright merge-reports`.

### Flaky, honestly

A test that passes only on the second try is reported as **flaky**, not as passed. Look at this list every week. To find one: `npx playwright test cart.spec.ts --repeat-each=50`.

### Comparing pictures

```
test('product card', async ({ page }) => {
  await page.goto('/products/17');
  await expect(page.getByTestId('product')).toHaveScreenshot('card.png', {
    maxDiffPixelRatio: 0.01,
    mask: [page.getByTestId('price')],
  });
});
```

Fonts look different on each system. Create the pictures in the **same container** as in CI.

### ARIA snapshots

They compare the structure as a screen reader sees it, instead of pixels:

```
test('navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation')).toMatchAriaSnapshot(`
    - navigation:
      - link "Products"
      - link "Cart"
  `);
});
```

### Playwright and AI

Since 1.56 there are three **test agents**: the planner explores the app and writes a plan, the generator writes tests from it, and the healer repairs broken ones. Useful, but read it like a colleague's code. A healer can also "repair" a test that has just found a real bug.
#pit
`retries: 3` and a green check mark :: Flaky tests pile up without anyone noticing.
Traces for every test, always :: They're large and slow things down. `on-first-retry` is enough.
Screenshots from a Mac compared with Linux :: Always different. Use the container.
Tests that depend on each other with `fullyParallel` :: Order is no longer guaranteed.
#iq
How do you analyse a failure that only happens in CI? :: I open the trace: steps, page before and after, network and console. Then I repeat it in the same container.
Workers vs shards? :: Workers are processes on one machine. Shards split the tests over several machines.
How do you handle flaky tests in Playwright? :: Find them in the report, repeat with `--repeat-each`, fix the cause, and watch the rate.
How do you do visual tests? :: With `toHaveScreenshot`, masked changing parts, a small tolerance, and pictures from the CI container.
Which browsers do you install in CI? :: Only the needed ones, with `install --with-deps chromium`, or the official Docker image in the same version.
Would you let AI write your tests? :: As a draft, yes. I check the assertions, because a test that runs but checks nothing is worse than none.
#take
- The trace tells the story.
- Workers on one, shards on many machines.
- Flaky isn't passed.
- Pictures only from the same system.
#check
A test failed first and passed on the retry. How does Playwright report it? || Passed || Failed || *Flaky || Skipped :: It deserves attention.
400 tests should run on four machines. What do you use? || Four projects || *--shard=1/4 to 4/4 || Four retries || workers: 4 :: Workers only share one machine.
#cards
Every step, after the fact :: Trace viewer
Repeat one test 50 times :: `--repeat-each=50`
Combine reports of several shards :: `merge-reports`

@@ pw-move | Scenarios, and moving from Selenium
#why
Many companies are moving from Selenium to Playwright right now. So you'll be asked how you'd do it, and whether it's worth it.
#model
You don't pull down the **old bridge** before the new one carries traffic. For a while both stand next to each other.
#body
### What changes in your head

| Selenium | Playwright |
|---|---|
| `driver.findElement(By.id("pay"))` | `page.getByRole('button', { name: 'Pay' })` |
| `WebDriverWait` | Not necessary |
| `switchTo().frame(…)` | `page.frameLocator(…)` |
| `switchTo().window(…)` | A second `page` object |
| `Select` | `selectOption` |
| `ThreadLocal<WebDriver>` | Built in: context per test |
| TestNG, Allure, Grid | Own runner, report, shards |

### A plan for moving

1. **Why?** Write down numbers: duration, flaky rate, hours of maintenance.
2. Move ten typical tests in a week, and compare.
3. New tests only in the new tool.
4. Move the most important and the flakiest first.
5. Don't translate line by line. Delete what's unnecessary or belongs at API level.
6. Both run in CI until the old suite is empty.

**When not?** If the team only knows Java and the suite is stable, if you need real Safari or old browsers, or if you use Appium with shared code.

### Situations

**1. The test is green, but the feature is broken.**

?> Probably a missing `await`, an assertion on the wrong element, or everything is mocked. Test the test: break the feature on purpose. Does it turn red?

**2. "Element is not visible", but you can see it.**

?> Perhaps there are two, one of them hidden for phones. Strict mode or the trace shows it. Limit the locator to the visible region, or filter with `visible: true`.

**3. Works in Chromium, fails in WebKit.**

?> Check by hand in Safari: is it a real bug? Often dates, file upload, autoplay or missing features. If it's a real one, report it. If not, adjust the test with a reason.

**4. The sign-in uses Google.**

?> Don't automate another company's sign-in: it changes and blocks robots. Ask for a test sign-in in staging, or set the session through your own API.

**5. Emails with a code.**

?> Use a mail catcher such as Mailpit in the test environment and read the mail through its API. For authenticator apps, create the code from the known test secret.

**6. A page with endless scrolling.**

?> Scroll to the last entry until the number no longer rises, with a limit. Better: answer the API with small pages and only test that the next one is loaded.
#pit
Translating all old tests one to one :: You take over the old problems as well.
A large switch on one day :: Weeks without reliable tests. Go step by step.
Changing the tool because it's modern :: Without numbers you can't show the benefit.
Wrapping Playwright in your own layer that looks like Selenium :: You lose the advantages, such as locators that wait.
#iq
How would you move 800 tests from Selenium to Playwright? :: Show the benefit with a small part, new tests only there, move by importance, delete unnecessary ones, run both in parallel for a while.
When would you stay with Selenium? :: With a stable Java suite, real Safari or old browsers, or a lot of Appium code.
How do you make sure that a test really tests something? :: I break the feature or the expected value once and look whether it fails.
How do you test sign-in with Google? :: Not through Google's page. With a test sign-in or a session set through the API.
How do you test an email code? :: With a mail catcher in the test environment whose API the test reads.
Playwright in Java: does it make sense? :: Yes, the API is the same and waits too. Only the test runner with fixtures and projects exists only for JavaScript and TypeScript.
#take
- Numbers first, then the tool.
- New tests in the new tool.
- Break the feature to test the test.
- Don't automate other companies' sign-ins.
#check
What do you do first before moving to another tool? || Buy licences || *Measure the problems and try a small part || Delete the old suite || Train everyone :: It shows whether it's worth it.
#cards
Catch emails in the test environment :: Mailpit
Does my test notice errors? :: Break the feature on purpose
Runner with fixtures and projects exists for :: JavaScript and TypeScript
