@@ te-strategy | What to test, and at which level
#why
"How do you decide what to test?" is the question that separates seniors from people who chase a coverage number. A good answer links each kind of test to the confidence it gives and what it costs.
#model
Tests are **safety nets hung at different heights**. Unit tests are small nets close to the trapeze: cheap, and they catch small slips. End-to-end tests are one huge net over the arena: they catch everything, but they're slow to set up and one gust of wind shakes them. You need a few of the big ones and many of the close ones.
#body
| Level | What runs | Speed | Finds |
|---|---|---|---|
| Static | TypeScript, ESLint | Instant | Typos, wrong shapes, hook mistakes |
| Unit | One function or hook | Milliseconds | Logic errors and edge cases |
| Integration | Components together, network mocked | Tens of milliseconds | Wiring, state, user behaviour |
| End-to-end | A real browser and a deployed app | Seconds | Broken journeys, config, real APIs |

### Pyramid or trophy?

The **pyramid** recommends many unit tests, fewer integration tests and very few end-to-end tests. The **testing trophy** puts most of the effort into integration tests, because frontend bugs usually sit between units: a form that doesn't send its data, a list that doesn't refresh. Both agree on the top: few end-to-end tests, for the journeys that matter most.

### Deciding for a real feature

Take a checkout page:

- **Unit:** price, tax and discount calculation, including rounding and zero quantity.
- **Integration:** applying a coupon updates the total, an expired coupon shows an error, and submit is disabled while sending.
- **End-to-end:** a signed-in user can buy one item. One test, not twenty.
- **Skip:** that React renders a heading, or that a library's date picker opens.

### What makes a test valuable

1. It fails when the behaviour breaks.
2. It doesn't fail when you refactor without changing behaviour.
3. Its failure message tells you what went wrong.
4. It's fast and gives the same result every time.

Tests that check implementation details fail the second rule: they break on every refactor and still miss real bugs.

### Working on risk

Multiply how likely something is to break by how bad it would be. Payment, login and data loss come first. A marketing banner may not need any tests.
#pit
Treating coverage as the goal :: 100% coverage with weak assertions proves only that the lines ran.
Too many end-to-end tests :: The suite becomes slow and flaky, and people start ignoring red builds.
Testing the framework :: You don't need to prove that React re-renders when state changes.
Mocking everything :: If every collaborator is mocked, the test only checks your mocks.
#iq
How do you decide what to test? :: By risk and confidence. Static checks cover shapes, unit tests cover logic with many edge cases, integration tests cover behaviour through the UI, and a handful of end-to-end tests cover the critical journeys. I avoid testing implementation details and third-party code.
Testing pyramid vs testing trophy? :: The pyramid favours many unit tests. The trophy favours integration tests, with static analysis as the base, because most frontend bugs are in how pieces connect. The right mix depends on the app: a calculation-heavy app needs more unit tests.
What is a good coverage target? :: Coverage is useful for finding untested areas, not as a quality score. I'd set a threshold that stops it falling, look at branches in critical modules, and review the assertions themselves.
How would you add tests to a legacy app with none? :: Start with a few end-to-end tests over the key journeys, as a net for refactoring. Then add a test with each bug fix and each changed area, instead of stopping to cover everything.
#take
- Static checks, unit, integration and end-to-end each catch different bugs.
- Put most effort where the units connect.
- Keep end-to-end tests few and focused on key journeys.
- Good tests survive refactoring.
- Prioritise by risk, not by coverage.
#check
A coupon field should update the order total on screen. The best test level is… || Static || *Integration || End-to-end only || None :: It's behaviour across components, which an integration test checks quickly.
A refactor that keeps behaviour the same breaks 40 tests. The likely cause? || Too few tests || *Tests tied to implementation details || Slow CI || Missing types :: Tests should depend on behaviour, not structure.
#cards
Base of the testing trophy :: Static analysis: types and linting
Where most frontend bugs live :: Between units, so integration tests pay off
Two marks of a good test :: Fails when behaviour breaks, survives refactoring
Coverage is good for… :: Finding untested areas, not proving quality

@@ te-unit | Unit tests with Vitest and Jest
#why
Interviewers may hand you a function and ask for tests. They're looking at which cases you choose, how clearly each test reads and whether your assertions would catch a real bug.
#model
A unit test is a **small science experiment**: set up the conditions, change one thing, measure the result. If the experiment needs fifteen pieces of equipment, the thing you're testing is probably doing too much.
#body
Vitest and Jest share nearly the same API. Vitest reuses your Vite config and handles ES modules and TypeScript directly, so it's the usual choice for new Vite projects.

```
import { describe, it, expect } from 'vitest';
import { applyDiscount } from './price';

describe('applyDiscount', () => {
  it('takes a percentage off the price', () => {
    const price = 200;                          // arrange
    const result = applyDiscount(price, 10);    // act
    expect(result).toBe(180);                   // assert
  });

  it.each([
    [100, 0, 100],
    [100, 100, 0],
    [0, 50, 0],
  ])('applyDiscount(%i, %i) is %i', (price, pct, expected) => {
    expect(applyDiscount(price, pct)).toBe(expected);
  });

  it('rejects a percentage above 100', () => {
    expect(() => applyDiscount(100, 120)).toThrow(/between 0 and 100/);
  });
});
```

### Matchers that matter

| Matcher | Use |
|---|---|
| `toBe` | Primitives and same reference (`Object.is`) |
| `toEqual` | Deep equality, ignoring undefined properties |
| `toStrictEqual` | Deep equality including undefined keys and class types |
| `toBeCloseTo` | Decimals: `0.1 + 0.2` |
| `toMatchObject` | Only part of an object |
| `resolves` / `rejects` | Promises, always with `await` |

### Choosing cases

Go through this list for any function: a normal case, empty input, one item, the boundaries (0, max, just over), invalid input, duplicates, and anything that depends on the time zone or locale.

### Keep tests independent

Create fresh data in each test, reset shared state in `beforeEach`, and never rely on the order in which tests run. A small factory keeps setup short:

```
const makeUser = (over = {}) => ({ id: 'u1', name: 'Asha', role: 'user', ...over });
const admin = makeUser({ role: 'admin' });    // the test shows only what matters
```

### Snapshots

Small inline snapshots are handy for error messages or serialised output. Large component snapshots get updated without being read, so avoid them.
#pit
Forgetting to await :: `expect(p).rejects.toThrow()` without `await` can pass even when it should fail.
toBe on objects :: It compares references. Use `toEqual` or `toStrictEqual`.
Passing the call instead of a function :: `expect(fn()).toThrow()` throws before `expect` runs. Wrap it: `expect(() => fn()).toThrow()`.
Copying the logic into the test :: If the test calculates the expected value the same way, it repeats the same bug. Hard-code expected values.
#iq
toBe vs toEqual vs toStrictEqual? :: `toBe` uses `Object.is`, so it's for primitives and identity. `toEqual` compares recursively and ignores undefined properties. `toStrictEqual` also checks undefined keys, sparse arrays and class types.
How do you choose test cases for a function? :: The normal case, then the boundaries and the empty case, then invalid input, and one test for every bug found later. Table-driven tests with `it.each` keep that readable.
Vitest or Jest? :: The APIs are almost identical. Vitest shares Vite's config and transforms and supports ES modules directly, so it's simpler in Vite projects. Jest is mature and common in older and React Native codebases. Moving between them is mostly configuration.
What makes code easy to unit test? :: Pure functions with explicit inputs. Pass in the clock, random source or API client instead of reaching for globals, and keep logic out of components.
#take
- Arrange, act, assert, with one behaviour per test.
- Use `it.each` for tables of cases.
- `toBe` is identity and `toEqual` is structure.
- Always await async assertions.
- Hard-code expected values.
#check
expect({a:1}).toBe({a:1}) … || Passes || *Fails, because they are different references || Throws a type error || Passes only in Vitest :: toBe uses Object.is. Use toEqual for structure.
Best matcher for 0.1 + 0.2? || toBe(0.3) || toEqual(0.3) || *toBeCloseTo(0.3) || toMatchObject(0.3) :: Floating point gives 0.30000000000000004.
#cards
Deep equality that notices undefined keys :: `toStrictEqual`
Table-driven tests :: `it.each([...])`
Testing that a function throws :: `expect(() => fn()).toThrow()`
Three parts of a test :: Arrange, act, assert
#play Build a tiny test runner
// Underneath, a test runner is simple: run functions, catch errors.
const test = (name, fn) => {
  try { fn(); console.log('PASS', name); }
  catch (e) { console.error('FAIL', name, '-', e.message); }
};
const expect = actual => ({
  toBe(v) { if (!Object.is(actual, v)) throw new Error('expected ' + v + ' but got ' + actual); },
  toEqual(v) {
    const a = JSON.stringify(actual), b = JSON.stringify(v);
    if (a !== b) throw new Error('expected ' + b + ' but got ' + a);
  },
});

const applyDiscount = (price, pct) => price - price * (pct / 100);

test('10% off 200', () => expect(applyDiscount(200, 10)).toBe(180));
test('same shape', () => expect({ a: 1 }).toEqual({ a: 1 }));
test('same reference?', () => expect({ a: 1 }).toBe({ a: 1 }));   // fails: why?
test('decimals', () => expect(0.1 + 0.2).toBe(0.3));              // fails: why?

@@ te-doubles | Mocks, stubs, spies and fake timers
#why
"When would you mock, and when wouldn't you?" is a judgement question. Over-mocking is the most common reason test suites pass while the product is broken.
#model
Test doubles are **stunt doubles**. A stub stands in and says its line. A spy watches and remembers what happened. A fake really does the job in a simpler way. Use them for the dangerous scenes (network, time, payment), not for the whole film.
#body
| Double | What it does | Example |
|---|---|---|
| Stub | Returns a fixed answer | `getUser` always resolves to Asha |
| Spy | Records calls to something | Was `track` called once? |
| Mock | A stub with expectations about calls | `send` must be called with this payload |
| Fake | A simple working version | An in-memory store instead of IndexedDB |

```
import { vi, it, expect } from 'vitest';

it('tracks a purchase', () => {
  const track = vi.fn();                        // pass it in: no module mocking needed
  checkout({ items: ['book'], track });
  expect(track).toHaveBeenCalledWith('purchase', { count: 1 });
});

const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
// …
spy.mockRestore();
```

### Mocking a module

```
vi.mock('./analytics', () => ({ track: vi.fn() }));
```

`vi.mock` (and `jest.mock`) is hoisted above the imports, so the factory can't use variables defined later in the file. Use `vi.hoisted` if you need one. Passing dependencies as arguments usually avoids the problem.

### Fake timers

```
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('debounces', () => {
  const fn = vi.fn();
  const run = debounce(fn, 300);
  run(); run(); run();
  vi.advanceTimersByTime(299);
  expect(fn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(fn).toHaveBeenCalledTimes(1);
});
```

Use `vi.setSystemTime(new Date('2026-01-31'))` for logic that depends on the date. With promises involved, use `advanceTimersByTimeAsync` so that microtasks run too.

### What to mock

- **Yes:** network, time, randomness, payment providers, analytics.
- **Rarely:** your own child components and hooks. Render the real ones.
- **No:** the thing you're testing.

Don't mock what you don't own, directly. Wrap a third-party SDK in a small module of your own, and mock that. Your tests then survive an SDK upgrade.
#pit
Mocks leaking between tests :: Call history and implementations persist. Turn on `restoreMocks`, or reset in `afterEach`.
A mock that differs from the real thing :: Your mock returns `{ data }`, but the API returns `{ items }`. Share types or handlers so they can't drift apart.
Checking calls instead of results :: Prefer what the user sees to "this internal function was called".
Fake timers with user-event :: Pass `advanceTimers` to `userEvent.setup`, or the test hangs.
#iq
Stub vs mock vs spy vs fake? :: A stub returns set answers, a spy records calls (and may pass them through), a mock also checks how it was called, and a fake is a simplified working version, such as an in-memory database. In Jest and Vitest, `fn()` can play the first three roles.
When should you avoid mocking? :: When the real thing is fast and reliable, such as your own modules and child components. Each mock removes confidence, so I mock at the edges: network, time and third-party services.
How do you test a debounced function? :: With fake timers. Call it several times, advance to just before the delay and check nothing has happened, then advance past it and check it was called once with the last arguments.
clearAllMocks vs resetAllMocks vs restoreAllMocks? :: Clear wipes the call history. Reset also removes custom implementations. Restore puts back the original methods replaced by `spyOn`. Exact behaviour differs a little between versions, so check the docs when upgrading.
#take
- Mock at the edges: network, time, randomness, third parties.
- Inject dependencies and you'll rarely need module mocks.
- Use fake timers for debounce, polling and dates.
- Reset mocks between tests.
- Wrap third-party SDKs and mock the wrapper.
#check
An in-memory version of a storage service is a… || Stub || Spy || *Fake || Mock :: It really works, only in a simpler way.
Why can't a vi.mock factory use a const defined below the imports? || Constants can't be mocked || *The call is hoisted above it || It runs in another process || Vitest bans closures :: Hoisting moves it before the variable is initialised.
#cards
Spy :: Records how something was called
Fake :: A simplified working implementation
Advance timers with promises :: `advanceTimersByTimeAsync`
Where to mock :: At the edges of your system
#play Write your own spy
function fn(impl = () => undefined) {
  const spy = (...args) => { spy.calls.push(args); return impl(...args); };
  spy.calls = [];
  return spy;
}

const debounce = (f, ms) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); };
};

const save = fn();
const run = debounce(save, 200);
run('a'); run('b'); run('c');

console.log('straight away:', save.calls.length, 'calls');
setTimeout(() => console.log('after 250 ms:', save.calls.length, 'call, args', save.calls[0]), 250);
// A real test would use fake timers, so it wouldn't have to wait.

@@ te-network | Testing async code and the network with MSW | viz=mswflow
#why
Most frontend code waits for something. Tests that mock `fetch` by hand become brittle, and tests that guess at timing become flaky. Interviewers want to hear how you test loading, success and error states reliably.
#model
MSW (Mock Service Worker) is a **film set behind a real door**. Your component opens the real door (`fetch`), and walks into a set you built instead of the real street. The component can't tell the difference, so you test the code you actually ship.
#body
```
// mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/todos', () => HttpResponse.json([{ id: 1, text: 'Revise' }])),
];

// test setup file
import { setupServer } from 'msw/node';
export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### Loading, success, error, empty

```
it('shows the todos', async () => {
  render(<Todos />);
  expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
  expect(await screen.findByText('Revise')).toBeInTheDocument();
});

it('shows an error and lets the user retry', async () => {
  server.use(
    http.get('/api/todos', () => new HttpResponse(null, { status: 500 }), { once: true })
  );
  render(<Todos />);
  await userEvent.click(await screen.findByRole('button', { name: /retry/i }));
  expect(await screen.findByText('Revise')).toBeInTheDocument();
});
```

`server.use` overrides a handler for one test. `resetHandlers` removes the override afterwards.

### Checking what was sent

Prefer testing the visible result. When the request itself matters, read it in the handler:

```
let body;
server.use(http.post('/api/todos', async ({ request }) => {
  body = await request.json();
  return HttpResponse.json({ id: 2 }, { status: 201 });
}));
```

### Waiting properly

| Need | Use |
|---|---|
| Something will appear | `await screen.findBy…` |
| Something will disappear | `await waitForElementToBeRemoved(…)` |
| Any other condition | `await waitFor(() => expect(…))` |
| A fixed pause | Never |

Keep one assertion inside `waitFor`, and no clicks or other side effects, because the callback runs repeatedly.

### Race conditions

For search-as-you-type, make the first response slow and the second fast (`await delay(100)` in a handler), then check that the older result never replaces the newer one. It's a bug that manual testing nearly always misses.
#pit
Sharing a cache between tests :: With TanStack Query, create a new `QueryClient` per test and turn retries off, or results leak and error tests time out.
Fixed sleeps :: `await sleep(500)` is either too short (flaky) or too long (slow). Wait for a condition.
Unhandled requests passing silently :: Set `onUnhandledRequest: 'error'` so a wrong URL fails loudly.
Ignoring act warnings :: They usually mean state changed after the test ended. Wait for the final UI state.
#iq
Why use MSW rather than mocking fetch? :: It intercepts at the network level, so your real fetching code, headers, parsing and error handling all run. It doesn't depend on whether you use fetch, axios or a library, and the same handlers work in tests, Storybook and local development.
findBy vs waitFor? :: `findBy` is `waitFor` plus `getBy`, for an element that will appear. `waitFor` is for other conditions, such as a mock having been called.
How do you test a race condition in search? :: Return a slow response for the first query and a fast one for the second, type both, then assert the final list matches the second query and stays that way after the first resolves.
How do you test an error state? :: Override the handler for that test to return a 500 or a network error (`HttpResponse.error()`), check the message and the retry button, then check that retrying recovers.
#take
- Intercept the network, don't replace `fetch`.
- Test loading, success, empty and error states.
- Wait for conditions, never for a fixed time.
- Use a fresh cache per test with retries off.
- Simulate slow and out-of-order responses.
#check
Where does MSW replace the response? || In the component || In React || *At the network request level || On the server :: Your fetching code runs unchanged.
Which belongs inside waitFor? || A click || *One assertion || A fixed delay || A render call :: The callback is retried, so side effects would repeat.
#cards
Override one handler in a test :: `server.use(…)`
Wait for an element to appear :: `await screen.findBy…`
Simulate a network failure in MSW :: `HttpResponse.error()`
TanStack Query in tests :: New QueryClient per test, `retry: false`

@@ te-component | Component tests that survive refactoring
#why
Component tests are where most frontend testing time goes. Done well, they let you rewrite the inside of a component without touching a test. Interviewers often ask you to test a form or fix a brittle test.
#model
Write the test as if you were **giving phone instructions to a friend using the page**: "click the Save button, and you should see 'Saved'". Your friend can't see class names or state variables, so your test shouldn't use them either.
#body
The React lesson on testing covers the Testing Library basics. This one is about using them well.

### Query in the order a user would

| Priority | Query | When |
|---|---|---|
| 1 | `getByRole('button', { name: /save/i })` | Nearly always |
| 2 | `getByLabelText('Email')` | Form fields |
| 3 | `getByText` | Non-interactive text |
| 4 | `getByTestId` | Nothing else works |

`getByRole` also works as a small accessibility check: a `div` with a click handler can't be found as a button.

### A form, start to finish

```
it('asks for a valid email, then submits', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  render(<SignupForm onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText(/email/i), 'asha');
  await user.click(screen.getByRole('button', { name: /sign up/i }));
  expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
  expect(onSubmit).not.toHaveBeenCalled();

  await user.type(screen.getByLabelText(/email/i), '@example.com');
  await user.click(screen.getByRole('button', { name: /sign up/i }));
  expect(onSubmit).toHaveBeenCalledWith({ email: 'asha@example.com' });
});
```

One longer test that follows a real journey is fine. It doesn't need splitting into five.

### Brittle and robust

```
// Brittle: knows about the structure
expect(container.querySelector('.form > div:nth-child(2) .err').textContent).toBe('Invalid');

// Robust: knows what the user sees
expect(screen.getByRole('alert')).toHaveTextContent(/invalid/i);
```

### A render helper with providers

```
export function renderApp(ui, { route = '/' } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}
```

### jsdom or a real browser?

jsdom is fast but has no layout, so element sizes are all zero and scrolling, `IntersectionObserver` and real focus behaviour are missing or simplified. Vitest's browser mode (stable since version 4) and Playwright component testing run the component in a real browser. Use one for drag and drop, virtualised lists, canvas and anything that depends on measurement.
#pit
Looking for things with getBy that shouldn't exist :: `getBy` throws. Use `expect(screen.queryByText('x')).not.toBeInTheDocument()`.
fireEvent for typing :: It sends a single event. `userEvent` sends focus, key and input events, as a person would.
Testing state directly :: Check the output of the state, not `useState` values.
Test ids everywhere :: They work, but they hide missing labels and roles.
#iq
What does "test behaviour, not implementation" mean? :: Interact through what users perceive (roles, labels, text) and check visible results or calls to the outside. Don't check internal state, child component names or class names. You can then refactor freely, and failures mean something really broke.
getBy, queryBy and findBy? :: `getBy` returns the element or throws, for things already there. `queryBy` returns null, for checking absence. `findBy` returns a promise and waits, for things that appear later. Each has an `All` version.
When is jsdom not enough? :: When the component depends on layout or real browser features: measuring, scrolling, drag and drop, canvas, or complex focus. Use browser mode or Playwright there.
How do you test a custom hook? :: Preferably through a component that uses it. For a reusable hook with its own API, use `renderHook`, wrap updates in `act`, and check `result.current`.
#take
- Query by role and name first.
- Follow a user journey in one readable test.
- Assert visible results, not internals.
- Use a shared render helper for providers.
- Move to a real browser when layout matters.
#check
How do you check that an error is NOT shown? || getByRole || findByRole || *queryByRole || getByTestId :: queryBy returns null instead of throwing.
Which needs a real browser to test properly? || Form validation || *A virtualised list that measures rows || A counter || A price formatter :: jsdom has no layout, so every size is 0.
#cards
First-choice query :: `getByRole` with a name
Checking absence :: `queryBy…` with `not.toBeInTheDocument()`
jsdom's biggest limitation :: No layout
Realistic typing and clicking :: `@testing-library/user-event`

@@ te-e2e | End-to-end tests with Playwright
#why
End-to-end tests are the only ones that prove the deployed product works. They're also the ones teams give up on when they get flaky, so interviewers ask how you keep them fast and trustworthy.
#model
An end-to-end test is a **mystery shopper**. They walk into the real shop, buy something and report back. You wouldn't send one to check every shelf label, but you'd want to know the moment the tills stop working.
#body
```
import { test, expect } from '@playwright/test';

test('a signed-in user can buy a book', async ({ page }) => {
  await page.goto('/books');
  await page.getByRole('link', { name: 'Eloquent JavaScript' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByTestId('total')).toHaveText('₹1,499');
});
```

### Why Playwright tests rarely need sleeps

- **Locators are lazy.** They look up the element again for each action, so a re-render doesn't leave you with a stale one.
- **Actions auto-wait** until the element is visible, stable, enabled and not covered.
- **Web-first assertions retry.** `await expect(locator).toHaveText(…)` keeps trying until it passes or times out.

```
expect(await page.getByRole('status').textContent()).toBe('Saved');   // reads once: flaky
await expect(page.getByRole('status')).toHaveText('Saved');            // retries: stable
```

### Log in once

Signing in through the UI in every test is slow. Do it in a setup project and reuse the saved state.

```
// auth.setup.ts
await page.context().storageState({ path: '.auth/user.json' });

// playwright.config.ts
use: { storageState: '.auth/user.json', trace: 'on-first-retry' }
```

Keep that file out of Git, because it contains session cookies.

### Test data

Each test should create what it needs, ideally through the API, with unique names. Tests that share one account can't run in parallel.

### Debugging a CI failure

Open the **trace**: it has a DOM snapshot, network log and console for every step. `--ui` mode gives the same view locally.

### Real backend or mocked?

Run the critical journeys against a real test environment. For rare cases, such as a declined card, intercept with `page.route`. Use the payment provider's test mode, never real payments.

### Playwright or Cypress?

Playwright drives Chromium, Firefox and WebKit, runs in parallel for free, and handles several tabs and origins easily. Cypress runs inside the browser and has a friendly interactive runner, with more limits around tabs and origins.
#pit
waitForTimeout :: A fixed pause is the leading cause of flaky and slow suites. Wait for a visible result.
CSS or XPath selectors :: They break with every redesign. Use roles, labels and test ids.
Tests that depend on each other :: If test 3 needs test 2, you can't run it alone or in parallel.
Retries hiding real problems :: Retries keep the build moving, but track which tests needed them.
#iq
How do you keep end-to-end tests from being flaky? :: Use role-based locators and retrying assertions, never fixed sleeps. Give each test its own data, control third-party calls, keep the suite small, run against a stable environment, and treat each flaky test as a bug to fix or quarantine.
How do you handle login? :: Log in once in a setup step, save the storage state and reuse it. Keep one separate test for the login flow itself.
What should be covered end to end? :: The journeys that lose money or trust when broken: sign in, search, checkout, and the main create or edit flow. Edge cases belong in cheaper tests.
How do you speed up a 40-minute suite? :: Run tests in parallel and shard across machines, set data up through the API, reuse login state, move edge cases to integration tests, and run a small smoke set on pull requests with the full suite after merge or nightly.
#take
- Cover critical journeys only.
- Use locators with retrying assertions.
- Never sleep for a fixed time.
- Reuse login state and create data per test.
- Use traces to debug CI failures.
#check
Which assertion retries until it passes? || expect(await el.textContent()).toBe('Saved') || *await expect(el).toHaveText('Saved') || expect(el).toBeTruthy() || Both of the first two :: Web-first assertions on a locator poll the page.
A declined-card scenario is best tested by… || A real card || Skipping it || *Intercepting the request or using the provider's test mode || Asking QA :: You control the outcome without a real payment.
#cards
Why locators don't go stale :: They're resolved again for each action
Save login state :: `context.storageState({ path })`
Main cause of flaky E2E tests :: Fixed waits and shared data
Best tool for a CI-only failure :: The Playwright trace

@@ te-visual | Visual regression and accessibility testing
#why
A test can pass while the button is white on white. Visual and accessibility checks catch what functional tests can't see, and design-system and lead roles are often asked how to automate them.
#model
Visual tests are **spot the difference** between yesterday's photo and today's. Accessibility tools are a **spellchecker**: very good at certain mistakes, and no judge of whether the text makes sense.
#body
### Visual regression

The tool takes a screenshot, compares it with an approved baseline and fails if the difference is above a threshold.

```
test('pricing card', async ({ page }) => {
  await page.goto('/storybook/pricing-card');
  await expect(page.getByTestId('card')).toHaveScreenshot('card.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.01,
  });
});
```

Options include Playwright's `toHaveScreenshot`, Vitest's `toMatchScreenshot` in browser mode, and hosted services such as Chromatic and Percy, which add a review screen for approving changes.

### Keeping screenshots stable

| Cause of noise | Fix |
|---|---|
| Fonts differ between operating systems | Create baselines in the same container as CI |
| Animations and cursors | Disable them |
| Dates, avatars, ads | Fixed data, or mask the area |
| Images loading late | Wait for them before capturing |

Test components and a few key pages, in the themes and widths that matter. Full-page shots of everything create more noise than value.

### Automated accessibility checks

```
import AxeBuilder from '@axe-core/playwright';

test('checkout has no detectable accessibility problems', async ({ page }) => {
  await page.goto('/checkout');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toEqual([]);
});
```

Scan the page again after opening dialogs and menus, because axe only sees what's rendered now.

### What automation misses

Tools find missing labels, low contrast and invalid ARIA. They can't tell you whether the alt text is useful, the focus order makes sense, or the page can be understood with a screen reader. So also:

1. Go through the key journeys with the keyboard only.
2. Try them with a screen reader (NVDA or VoiceOver).
3. Zoom to 200% and 400%.
4. Turn on reduced motion and high contrast.

You can automate part of the keyboard check:

```
await page.keyboard.press('Tab');
await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
```
#pit
Baselines made on a laptop :: Font rendering differs from CI, so everything fails. Generate them in the CI image.
Approving diffs without looking :: The test then protects the bug. Review baseline changes like code.
"axe passes, so we're accessible" :: Automation finds only part of the problems.
Huge thresholds :: A 10% tolerance can hide a missing button.
#iq
How does visual regression testing work? :: It renders a component in a fixed state, takes a screenshot and compares it with an approved baseline. Differences above a threshold fail the check, and someone either approves the new baseline or fixes the bug. Stability comes from the same environment, fixed data and no animation.
Can accessibility be fully automated? :: No. Tools catch rule violations such as missing names, contrast and invalid ARIA. Whether the experience makes sense needs keyboard and screen reader testing, and ideally disabled users.
Where do these checks go in CI? :: Accessibility linting on every commit, axe in component tests and on key pages for each pull request, and visual tests on components per pull request with a human approving changes.
Why not use DOM snapshots for visual changes? :: They show markup, not appearance. A CSS change can break the page with no snapshot difference, and harmless markup changes cause noise.
#take
- Visual tests catch changes that functional tests can't see.
- Same environment, fixed data, no animations.
- Review baseline updates like code.
- axe catches rule violations, not usability.
- Add manual keyboard and screen reader passes.
#check
Screenshots fail in CI but pass locally. The most likely cause? || A React bug || *Different font rendering between systems || Slow tests || Wrong test ids :: Create baselines in the same container that CI uses.
What can axe NOT tell you? || A missing label || Low contrast || *Whether the alt text is meaningful || An invalid ARIA role :: Meaning needs human judgement.
#cards
Playwright screenshot assertion :: `toHaveScreenshot()`
Best place to generate baselines :: The same container image as CI
Scan again with axe after… :: Opening menus and dialogs
Manual accessibility minimum :: Keyboard only, screen reader, zoom, reduced motion

@@ te-practice | Test suites in practice: flakiness, TDD and contracts
#why
Leads look after the suite, not just single tests. Expect "the build is red half the time, what do you do?" and "how do you stop the frontend and backend drifting apart?"
#model
A test suite is a **smoke alarm**. If it goes off every time someone makes toast, people take out the battery. An alarm that's trusted and a bit less sensitive protects the house better than one everyone ignores.
#body
### Dealing with flaky tests

A flaky test gives different results for the same code. Usual causes:

| Cause | Fix |
|---|---|
| Fixed sleeps | Wait for a condition |
| Shared data or state | Fresh data, reset in `afterEach` |
| Order dependence | Run in random order to expose it |
| Real dates and time zones | Set the clock and time zone |
| Real network | MSW or a controlled environment |
| Animations | Disable them in tests |

A process that works: detect (track retries), quarantine the test with a ticket and an owner, fix the cause or delete it, and run it 50 times before bringing it back.

### Test-driven development

**Red** (write a failing test), **green** (simplest code that passes), **refactor** (clean up with the test as a net). It works very well for pure logic and for bug fixes: reproduce the bug in a test first, and it can't quietly return. It's less useful while you're still exploring a design.

### Contract testing

If your mocks say `{ name }` and the API now sends `{ fullName }`, every frontend test passes and production breaks. Ways to prevent it:

- Generate types and mock handlers from an OpenAPI or GraphQL schema.
- Consumer-driven contracts (Pact): the frontend records what it relies on, and the backend's CI verifies it.
- Validate real responses with a schema, and log mismatches.

### Measuring a suite

- **Mutation testing** (Stryker) changes your code on purpose, for example `>` to `>=`, and checks that a test fails. It tests your tests.
- Watch the total run time, the flake rate and the number of bugs that escaped to production. Those say more than coverage.

### What runs when

| Moment | Run |
|---|---|
| While coding | Watch mode on related files |
| Commit | Lint and format on staged files |
| Pull request | Types, lint, unit, integration, a small E2E smoke set |
| After merge or nightly | Full E2E, visual, cross-browser |
#pit
Retrying until it's green :: The flake may be a real race condition that users will also hit.
Quarantine with no owner :: Skipped tests are forgotten. Give each one a name and a date.
Mocks written by hand and never checked :: They drift away from the API without anyone noticing.
Slow suites :: If a pull request waits 30 minutes, people stop running tests and batch bigger changes.
#iq
The CI build fails randomly. How do you approach it? :: Measure first: which tests fail, and how often. Quarantine the worst with an owner so the team can trust the build again, then fix causes by category (waits, shared data, time, network). Reproduce by running a test many times, and check whether the flake is really a race in the product.
What is contract testing? :: A check that a consumer and provider agree on the API shape, without running both together. The consumer records its expectations and the provider verifies them in its own CI, so a breaking change is caught before deployment.
Do you practice TDD? :: A good honest answer: for logic and bug fixes, yes, since a failing test first proves the test works. For exploratory UI work I write tests once the behaviour settles.
How do you know your tests are good? :: Mutation testing on critical modules, escaped-bug reviews that ask which test should have caught it, and watching whether refactors break tests without breaking behaviour.
#take
- A flaky test destroys trust, so quarantine and fix it.
- Reproduce a bug with a failing test before fixing it.
- Keep mocks in step with the real API through schemas or contracts.
- Mutation testing measures how good the assertions are.
- Fast feedback on pull requests, heavier suites later.
#check
Mutation testing measures… || Speed || Coverage || *Whether tests notice deliberate bugs || Memory use :: If a changed operator doesn't fail a test, the assertions are weak.
The API renamed a field, all frontend tests pass, production breaks. What was missing? || More unit tests || *A contract or schema check between frontend and backend || Snapshots || Retries :: The mocks no longer matched the API.
#cards
Red, green, refactor :: The TDD cycle
Consumer-driven contracts :: The frontend records what it needs and the backend verifies it
First step with a flaky suite :: Measure, then quarantine with an owner
Tests your tests :: Mutation testing (Stryker)
