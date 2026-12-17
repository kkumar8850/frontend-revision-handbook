@@ sc-method | How to answer "what would you do if…" questions | viz=scenarioflow
#why
From about three years of experience, interviewers replace definitions with situations: "users say the page is blank, what do you do?" They aren't waiting for one magic cause. They want to see whether you narrow a problem down calmly, protect users first, and stop it from happening again.
#model
Think like a **doctor in an emergency room**. First stop the bleeding (roll back). Then ask questions and measure (who, since when, where). Only then name the illness and treat it. A doctor who prescribes medicine before asking a question loses your trust, and so does a candidate who answers "I'd add useMemo".
#body
### Five steps that fit almost every scenario

| Step | Ask yourself | Say something like |
|---|---|---|
| 1. Scope | Who is affected, since when, how badly? | "Is it everyone, or one browser, country or version?" |
| 2. Protect | Can I reduce the harm right now? | "If it started with the release, I'd roll back first." |
| 3. Isolate | What changed? Which layer is it: network, data, rendering, CSS? | "I'd compare a working case with a failing one." |
| 4. Fix | What's the smallest correct change? | "The cause is X, so I'd change Y, and here's the trade-off." |
| 5. Prevent | How do we find it earlier next time? | "I'd add a test, an alert or a lint rule." |

### Questions that narrow things down quickly

- **When did it start?** Compare with deployments, feature flags, backend releases and third-party changes.
- **Who sees it?** One user, one browser, one country, logged-in users only?
- **Can I reproduce it?** In a private window, with a slow network, with that user's kind of data?
- **What does the evidence say?** Error tracking, the Network panel, server logs, analytics.

### A weak and a strong answer

> "The dashboard is slow. What do you do?"

**Weak:** "I'd use React.memo, useCallback and lazy loading."

**Strong:** "First I'd find out what slow means: loading, or reacting to clicks? For all users, or those with a lot of data? Then I'd record a performance profile. If the main thread is busy, I look at what's rendering. If it's waiting, I look at the requests. Suppose it's a table with 5,000 rows: I'd virtualise it, confirm the gain with the same recording, and add a test with large data."

The strong answer **measures before fixing**, states an assumption, and ends with proof.

### When you don't know the cause

Say so, and continue with how you'd find out: "I haven't seen this one. I'd start by checking whether the response is wrong or the rendering is, because that halves the search." That earns more than a guess.

### Use your own experience

If you've lived through something similar, tell it in a minute: situation, what you did, result. Don't invent one. Follow-up questions expose made-up stories quickly.
#pit
Jumping to a solution :: Naming a fix before asking a question shows guessing. Start with the scope.
Debugging while users suffer :: If a release broke something important, roll back first and investigate afterwards.
Listing every possible cause :: Pick the most likely two and say how you'd tell them apart.
Stopping at the fix :: Add how you'd verify it and how you'd prevent it.
#iq
How do you approach a production issue you've never seen before? :: Find out who is affected and since when, reduce the harm with a rollback or a flag, compare a working case with a failing one to find the layer, make the smallest fix, verify it, and add a test or an alert.
Should you roll back or fix forward? :: Roll back when the problem started with the release and the rollback is safe. Fix forward when the old version can't work any more, for example after a data migration, or when the fix is tiny and well understood.
The interviewer gives very little information. What do you do? :: Ask two or three questions that split the problem: everyone or some users, since when, and is the data or the display wrong. Then state your assumption and continue.
How do you decide how urgent a bug is? :: By how many people it affects, how bad it is for them (money, data, access), and whether there's a workaround. A typo for everyone can wait, and a payment failure for 1% can't.
What goes into a good post-mortem? :: A timeline, the impact, the cause, why it wasn't caught, and a few actions with owners. It describes the system and not who was to blame, so people keep reporting problems honestly.
How do you communicate during an incident? :: Say early what's known, who's affected, what you're doing and when the next update comes. Short and regular beats detailed and late, and one person should coordinate.
#take
- Scope, protect, isolate, fix, prevent.
- Ask what changed and who is affected.
- Measure before and after.
- Roll back first if a release broke it.
- Finish with prevention.
#check
Errors rise sharply five minutes after your deployment. What's the first step? || Read the code || *Roll back, then investigate || Add more logging || Wait for more reports :: Users are protected while you look for the cause.
Best first question for "the page is slow"? || Do you use React? || Which state library? || *Slow to load or slow to respond, and for whom? || How many components? :: It decides which half of the problem you look at.
#cards
Five steps for any scenario :: Scope, protect, isolate, fix, prevent
Most useful debugging question :: What changed?
End every scenario answer with :: How you'd verify it and prevent it
If you don't know the cause :: Say so, and explain how you'd narrow it down

@@ sc-prod | Production incidents: blank pages, broken releases and "works on my machine"
#why
"It works locally but not in production" is something every developer has lived through, so interviewers like it. These cases show whether you know what differs between your laptop and the real world.
#model
Your laptop is a **test kitchen**: fresh ingredients, one cook, no queue. Production is the **restaurant on a Saturday night**: old tabs, slow phones, blocked scripts and caches everywhere. A dish that works in the first may fail in the second for reasons that have nothing to do with the recipe.
#body
### 1. Some users see a blank page after each release

> "Since this morning's deployment, a few users get a white screen when they click Reports. A refresh helps."

**What's going on:** their tab still runs the old version, which asks for `reports.3f2a.js`. The release deleted that file, so the dynamic import fails and nothing catches it.

**Confirm:** error tracking shows "Failed to fetch dynamically imported module" or `ChunkLoadError`, mostly from tabs opened before the release.

**Fix:** keep the previous release's files on the server for some days, and recover once when it still happens:

```
// Vite fires this event when a chunk can't be loaded
window.addEventListener('vite:preloadError', event => {
  const last = Number(sessionStorage.getItem('chunk-reload') ?? 0);
  if (Date.now() - last < 60_000) return;        // don't reload in a loop
  sessionStorage.setItem('chunk-reload', String(Date.now()));
  event.preventDefault();
  window.location.reload();
});
```

**Also check:** HTML must not be cached for long, or users keep getting pages that point to old files. Put an error boundary around each route, so a failure is never a blank page.

### 2. It works locally but not in production

> "The login button does nothing on the live site. On my machine it's fine."

Go through what's different:

| Difference | Typical symptom |
|---|---|
| Environment variables | The API address is `undefined`, because it wasn't set when the app was **built** |
| File names | `./Button` and `button.tsx`: fine on macOS and Windows, not found on Linux |
| CORS, cookies, HTTPS | Requests blocked, or a `Secure` cookie missing |
| Content Security Policy | A script or request is refused, with a message in the console |
| Minification and dead code removal | Code that relies on function names, or a module with side effects removed |
| Real data | Empty lists, `null` names, very long text |

**Say:** "I'd open the console and Network panel on the live site first, then run the production build locally with production settings. That tells me whether it's the build or the environment."

### 3. Only iPhone users have the problem

> "Customers with iPhones can't see the Pay button."

**Likely:** `height: 100vh` includes the area behind Safari's toolbar, so a button at the bottom is hidden.

```
.checkout { min-height: 100vh; min-height: 100dvh; }            /* follows the visible area */
.pay-bar  { padding-bottom: env(safe-area-inset-bottom); }      /* above the home indicator */
```

`env(safe-area-inset-bottom)` needs `viewport-fit=cover` in the viewport tag.

**Other common iPhone causes:** inputs with text under 16px zoom the page, date strings such as `"2026-03-05 10:00"` fail in older Safari versions, and popups opened after an `await` are blocked. All browsers on an iPhone have traditionally used Safari's engine, so "also in Chrome on iPhone" still points to Safari.

### 4. A third-party script takes the site down

> "The site was very slow for an hour, then fine. We didn't deploy anything."

**What's going on:** a chat, analytics or A/B testing script was slow to answer. If it's loaded in the `<head>` without `async`, the browser waits for it before showing the page.

**Fix:** load such scripts with `async` or after the page is interactive, start the chat only when someone clicks it, and block the provider's domain in DevTools to prove that the site works without it. **Prevent:** keep a list of third-party scripts with an owner for each, and a monitor for each one's loading time.

### 5. One customer reports a bug nobody can reproduce

> "The total is wrong. Here's a screenshot."

**Collect:** the time, page address, browser, language, account and app version. A support form can attach these automatically. **Then look** for that user's session in error tracking and compare the API response with the screenshot. If the response is right, the display is wrong.

**Likely:** something only they have, such as another time zone or number format, a browser extension or auto-translation that changes the page, or an old value in `localStorage`. Auto-translation replaces text nodes, which can even crash a React app with "Failed to execute 'removeChild'".

**Say:** "I'd copy their conditions before touching code, and add better logging if I still can't see it."
#pit
Asking users to clear their cache :: It hides the problem for one person. Fix cache headers and file versions.
Reloading automatically without a limit :: If the new version fails too, users are stuck in a loop.
Testing only in your own browser :: Check real iPhones and mid-range Android phones, at least for the main flow.
Closing "can't reproduce" without adding information :: Improve logging, so the next report contains the answer.
#iq
Users get ChunkLoadError after every deployment. Why, and what do you do? :: Old tabs ask for files the release removed. Keep old files for a while, don't cache HTML for long, catch the error and reload once, and show an error boundary instead of a blank page.
The app works with npm run dev, but the production build is broken. Where do you look? :: Build locally and run that. Check environment variables that must exist at build time, letter case in import paths, modules removed as unused, and code that depends on names changed by minification.
Your error tracker shows 10,000 new errors overnight. How do you handle it? :: Group them and check how many users are affected. Compare the start with releases and flags. Filter noise from extensions and bots, fix or roll back what hurts users, and set an alert on the rate of affected users, not on the raw count.
A feature works for you but not for your colleague. What do you compare? :: Branch and installed dependencies, Node version, environment file, feature flags, account permissions, browser and its extensions, and cached data. A private window and a clean install rule out most of them.
A third-party payment script fails to load for some users. What do you do? :: Detect it with a timeout, show a clear message and another way to pay, and log it. Ad blockers and company networks are common causes. Never leave the button waiting for ever.
You deployed a bug on Friday evening. What now? :: Roll back, tell the people affected, confirm that the numbers are normal again, and write down what happened. Fix it on Monday with a test. Afterwards, talk about why it got through and not only about deploying on Fridays.
The site is down, and the cause is a server you don't own. What can the frontend do? :: Show a useful message instead of endless loading, keep working parts usable, show cached data marked as old, retry with increasing delays, and link to a status page.
#take
- Old tabs ask for old files after a release.
- Compare environments before reading code.
- `100dvh`, 16px inputs and popups cover many iPhone bugs.
- Third-party scripts must never block the page.
- Collect version, browser and time with each report.
#check
After a release, users with open tabs get errors when changing pages. Best lasting fix? || Tell them to refresh || *Keep old files available and reload once if a chunk is missing || Put everything in one bundle || Cache the HTML longer :: Old versions keep working, and the rest recover.
A build fails on the Linux server with "module not found", but works on a Mac. Most likely? || Node is too new || *The letter case in an import path is wrong || The server is slow || Missing CSS :: macOS usually ignores letter case in file names.
#cards
Blank page after a release :: Old tab, deleted chunk
Bottom button hidden on iPhone :: `100vh`: use `100dvh`
iPhone zooms when you tap an input :: Its text is smaller than 16px
Crash with "removeChild" for some users :: Auto-translation or an extension changed the DOM

@@ sc-slow | Performance complaints: slow pages, laggy typing and memory leaks
#why
"The app is slow" is the most common complaint in real projects and a favourite interview opener. The skill being tested is turning a vague complaint into a number, then into a cause.
#model
A slow app is like **being late for work**. "Leave earlier" helps a little, but first you need to know where the time goes: waiting for the lift (server), traffic (network), or looking for your keys (JavaScript). Speeding up the wrong part changes nothing.
#body
### 1. Fast in the office, slow for customers

> "It loads in one second here. Customers in smaller cities say it takes ten."

**Why:** you have a fast laptop, a good connection and a warm cache. They have a budget phone, mobile data and a first visit.

**Measure:** use data from real users at the 75th percentile, split by country, device and connection. Then reproduce it with network and CPU throttling.

| What you see | Cause | Fix |
|---|---|---|
| Long wait for the first byte | Server far away, or nothing cached | CDN, caching, streaming |
| Large files before anything shows | Too much JavaScript, big images | Split code, AVIF or WebP, right sizes |
| Page visible, but taps do nothing | Long hydration on a slow CPU | Less client JavaScript |
| Text appears late | Web fonts | `font-display: swap`, preload one font |

### 2. Typing in a form is laggy

> "In the order form, letters appear half a second after I type them."

**Find out why:** record typing in the Performance panel, then use the React Profiler. Usually every key press renders the whole page, because the form's state sits at the top, next to a large table.

**Fix, in this order:**

1. Move the state down, so only the input renders.
2. Defer the expensive part, so typing stays first:

```
const [text, setText] = useState('');
const deferred = useDeferredValue(text);
const rows = useMemo(() => filterRows(allRows, deferred), [allRows, deferred]);

<input value={text} onChange={e => setText(e.target.value)} />
<Table rows={rows} />          {/* Table wrapped in memo, or compiled by the React Compiler */}
```

3. Virtualise the table if it has thousands of rows.

**Say:** "I'd start with where the state lives, because moving it often removes the problem without any memoisation."

### 3. The dashboard gets slower all day

> "It's fine in the morning. By the afternoon the tab uses 2 GB and freezes."

**What's going on:** a memory leak, or data that only ever grows.

**Find it:** take a heap snapshot, open and close the suspicious screen ten times, take another and compare. Look for "Detached" elements and for counts that rose by ten.

**Usual causes:** intervals, listeners, sockets and observers without cleanup, a global array of live messages with no limit, and charts that aren't destroyed.

```
useEffect(() => {
  const socket = connect(feedUrl);
  socket.onmessage = e => setPoints(p => [...p.slice(-499), JSON.parse(e.data)]);   // keep only 500
  return () => socket.close();
}, [feedUrl]);
```

### 4. Scores dropped, but nobody changed the code

> "Our Core Web Vitals turned red this week. There was no release."

**Check what changes without a release:** new tags in the tag manager, a bigger banner from the CMS, an A/B test, an ad, more traffic from slower devices, or a slower API. Also remember that Google's field data covers 28 days, so the cause may be weeks old.

**Say:** "I'd look at which metric moved. LCP points to images or the server, INP to scripts, and CLS to banners or ads."

### 5. The bundle doubled in one pull request

> "The build grew from 300 KB to 650 KB."

**Find it:** compare bundle reports before and after. **Likely:** a whole library for one function, all icons or languages imported, a second copy of a package in another version, or a server-only package that reached the client.

**Fix:** import only what you need, replace the library, or load it when it's used. **Prevent:** a size limit in CI that fails the pull request and shows the difference.
#pit
Optimising before measuring :: You may speed up something that takes 2% of the time.
Trusting only a lab score :: Lighthouse on your laptop isn't your customers' phone. Use field data.
Adding memo everywhere :: If props change on each render, it costs work and prevents nothing.
Showing a spinner for everything :: It hides slowness but doesn't reduce it. Show useful content first.
#iq
A page takes eight seconds to load for some users. Walk me through it. :: Find which users from field data, reproduce with throttling, and split the time into server, download and main thread. Fix the largest part, for example caching, image size or JavaScript, and check the same metric again in the field.
A table with 10,000 rows freezes the page. Options? :: Ask whether anyone needs 10,000 rows. If not, use server-side pagination and search. If yes, virtualise so only visible rows are in the DOM, and move sorting and filtering to the server or a worker.
How do you prove there's a memory leak? :: Repeat an action that should leave nothing behind, force garbage collection, and compare heap snapshots. If memory or the number of detached nodes rises each time, something still holds a reference.
Search results appear slowly, though the API answers in 100 ms. Why? :: Check the debounce delay, whether requests run one after another, how long rendering takes, and whether images block. The Performance panel shows which of them fills the gap.
Marketing wants to add five tracking scripts. What do you say? :: Show what each costs in loading time and INP, ask which decision each one supports, load them after consent and after the page is usable, and agree on a budget. I'd offer server-side tracking as an alternative.
Images make your page slow. What do you change first? :: Send the size that's displayed, with `srcset` and `sizes`, use AVIF or WebP, lazy load what's below the fold, and don't lazy load the main image. Always set width and height.
After your optimisation, the score didn't change. What now? :: Check that the change is live and that it touched the actual bottleneck. Field data needs up to 28 days. If the profile is the same, I measured the wrong thing and go back to the recording.
#take
- Turn "slow" into a number, a user group and a phase.
- Move state down before memoising.
- Repeat and compare snapshots to find leaks.
- Pages can slow down without a release.
- Put a size limit in CI.
#check
Typing lags because a big table renders on each key press. Best first step? || Debounce the input's value || *Move the input state away from the table, or defer the table || Use a faster laptop || Add more memo :: The input must update at once, and the table can follow.
Memory grows each time a dialog is opened and closed. Likely cause? || Too much CSS || *A listener or timer that isn't cleaned up || A slow API || Large images :: Something still refers to the closed dialog.
#cards
Keep typing smooth with a heavy list :: `useDeferredValue`, with a memoised list
Find a leak :: Repeat the action and compare heap snapshots
Vitals changed without a release :: Tags, CMS content, ads, tests, devices
Google's field data covers :: 28 days

@@ sc-data | Data and API problems: double payments, stale data and expired tokens
#why
Bugs in data handling cost money and trust: a customer charged twice, a date off by one day, a price that's wrong by a cent. Interviewers use them because the simple fix, such as disabling the button, is only half the answer.
#model
Every request is a **letter sent by post**. It may arrive late, twice, out of order, or not at all, and no answer doesn't mean it wasn't delivered. Good frontend code is written for that postal service, not for a phone call.
#body
### 1. The customer was charged twice

> "I clicked Pay, nothing happened, so I clicked again. Now I have two charges."

**The half answer:** disable the button. It helps, but it doesn't cover a timeout followed by a retry, a refresh, or two tabs.

**The full answer:** an **idempotency key**. Create one key per purchase attempt and send the same key with each retry. The server saves the result under that key and returns it again instead of charging twice.

```
const key = useRef(null);

async function pay() {
  key.current ??= crypto.randomUUID();           // the same key for every retry of this order
  setStatus('sending');
  try {
    const res = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key.current },
      body: JSON.stringify({ orderId }),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    setStatus('paid');
  } catch {
    setStatus('unknown');      // it may have worked: check the order before offering to pay again
  }
}
```

Keep the key with the order, for example in the database or `sessionStorage`, if it must survive a refresh. After a timeout, the honest message is "We're checking your payment", not "Payment failed".

### 2. The token expires while five requests are running

> "Every 15 minutes, users are suddenly logged out."

**What's going on:** five requests get a 401 together, and each one refreshes the token. If refresh tokens can be used only once, the first call succeeds and the other four look like theft, so the server ends the session.

**Fix:** share **one** refresh between all of them:

```
let refreshing = null;

async function api(url, options) {
  let res = await fetch(url, options);
  if (res.status === 401) {
    refreshing ??= refreshToken().finally(() => { refreshing = null; });
    await refreshing;                            // everyone waits for the same refresh
    res = await fetch(url, options);             // one retry only
  }
  return res;
}
```

With several tabs, coordinate with the Web Locks API or a `BroadcastChannel`. If the refresh itself fails, send the user to the login page once and bring them back afterwards.

### 3. The list shows old data after an edit

> "I changed the name, went back, and the old name was there. After a refresh it's correct."

**Cause:** the list comes from a cache that nobody told about the change.

**Fix:** invalidate it after the mutation (`invalidateQueries`, `updateTag` or `revalidatePath`). If it happens even after a refresh, go through the layers: browser cache, CDN, server cache, and a database replica that's slightly behind.

### 4. The date is one day off

> "My birthday is 5 March. The profile shows 4 March."

**Cause:** `new Date('2026-03-05')` means midnight in **UTC**. In New York it's still 4 March. In India it goes wrong the other way: midnight on 5 March local time is 4 March in UTC, so `toISOString()` sends the wrong day.

```
const d = new Date(2026, 2, 5);                  // local midnight on 5 March
d.toISOString().slice(0, 10);                    // in India: "2026-03-04"

const day = [d.getFullYear(), d.getMonth() + 1, d.getDate()]
  .map(n => String(n).padStart(2, '0')).join('-');   // "2026-03-05" everywhere
```

**Rule:** a **moment** (a meeting) is stored in UTC and shown in local time. A **calendar date** (a birthday) is a plain string, without any time zone.

### 5. The total is wrong by one cent

> "The cart says 59.97, the invoice says 59.96."

**Cause:** decimal numbers such as `0.1 + 0.2` aren't exact in JavaScript, and the frontend and backend round at different points.

**Fix:** calculate in the smallest unit (paise or cents) with whole numbers, round once at an agreed point, and let the **server's total be the truth**. The frontend only formats it, with `Intl.NumberFormat`.

### 6. The API is slow or fails now and then

> "Once in twenty times, the page shows an error. Trying again works."

**Frontend:** set a timeout, retry only safe requests (reads, or writes with an idempotency key), wait longer each time with a little randomness, stop after about three tries, and keep the rest of the page usable.

**Say:** "Retries hide the problem, so I'd also log them and talk to the backend team with numbers."
#pit
Disabling the button as the only protection :: Timeouts, refreshes and second tabs still send the request twice.
Retrying every failed request :: A retried write may run twice, and a 400 won't get better. Retry only what's safe.
Saying "Payment failed" after a timeout :: You don't know that. Check the status first.
Calculating prices in the frontend :: Display what the server calculated, or the two will differ some day.
#iq
How do you prevent duplicate orders? :: Disable the button while sending, and send an idempotency key that stays the same for every retry. The server stores it with a unique constraint and returns the first result for repeats. The frontend alone can't guarantee it.
Users with two open tabs are logged out at random. What do you suspect? :: Both tabs refresh the token at the same moment. With single-use refresh tokens, the second attempt looks like theft and ends the session. Let one tab refresh at a time with the Web Locks API, or share the result through a `BroadcastChannel`.
A user submits a form and the connection drops. What should they see? :: Their input must still be there, with a message that it isn't sent yet and a retry button. For important forms, save a draft locally, and use a key so a retry can't create a duplicate.
Two people edit the same record. How do you avoid lost changes? :: Send the version or `ETag` you loaded with the update. If the server has a newer one, it answers 409 or 412, and you show both versions to choose from, instead of silently overwriting.
The backend isn't ready, but your deadline is. What do you do? :: Agree on the contract first, such as an OpenAPI file or shared types, then build against mocks with MSW, including errors and slow answers. Plan time for the real integration, because something always differs.
The API returns a field that's sometimes missing, and the page crashes. What's your fix? :: Check the data at the boundary with a schema, choose a sensible fallback, and log the violation. Then clarify with the backend whether it's optional, so the type tells the truth.
A report of 50,000 rows must be exported as a file. How? :: Create it on the server in the background, show the progress, and provide a download link or email. Building it in the browser uses a lot of memory and dies with the tab.
#take
- An unanswered request may still have worked.
- One idempotency key for each attempt to buy.
- One shared refresh for all 401 answers.
- Moments in UTC, calendar dates as plain strings.
- Money in whole units, and the server decides.
#check
A payment request times out. What's the right next step? || Show "failed" and let them pay again || *Check the order's status, and retry only with the same key || Reload the page || Send it three more times :: It may have succeeded on the server.
Where should a birthday's time zone be stored? || In UTC || In the user's zone || *Nowhere: it's a plain date || In a cookie :: It's the same calendar day everywhere.
#cards
Safe retry of a payment :: The same idempotency key
Five 401s at once :: One shared refresh promise
Lost updates between two editors :: Version or `ETag`, and a 409 or 412
`new Date('2026-03-05')` is midnight in :: UTC
#play Five requests, one token refresh
// A fake server: refresh tokens work only once, as with token rotation.
let access = 'old', refresh = 'r1', refreshCalls = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const server = async (url, token) => { await wait(50); return { status: token === access && token !== 'old' ? 200 : 401 }; };
async function refreshToken() {
  const mine = client.refresh; refreshCalls++;
  await wait(100);
  if (mine !== refresh) throw new Error('refresh token reused: session ended');
  refresh = 'r2'; access = 'new';
  client = { access, refresh };
}
let client = { access: 'old', refresh: 'r1' };

let refreshing = null;
const SHARE = true;                 // change to false to see users being logged out

async function api(url) {
  let res = await server(url, client.access);
  if (res.status === 401) {
    if (SHARE) {
      refreshing ??= refreshToken().finally(() => { refreshing = null; });
      await refreshing;
    } else await refreshToken();
    res = await server(url, client.access);
  }
  return url + ' ' + res.status;
}

Promise.allSettled(['/me', '/cart', '/orders', '/offers', '/news'].map(api)).then(results => {
  results.forEach(r => console.log(r.status === 'fulfilled' ? r.value : 'LOGGED OUT: ' + r.reason.message));
  console.log('refresh calls:', refreshCalls);
});

@@ sc-react | React bugs from real projects | react=1
#why
These are the bugs that appear in code reviews and support tickets again and again: a request that never stops, a form that empties itself, a screen that shows the previous customer. Recognising them quickly is what "three years of React" is supposed to mean.
#model
React bugs are usually **identity problems**, like a hotel mixing up guests. Either React thinks something is new when it isn't (and throws its state away), or thinks it's the same when it's new (and keeps old state). Ask "what does React believe here?" and most mysteries end.
#body
### 1. The API is called thousands of times

> "The backend team says our page sends 200 requests per second."

```
function Orders({ userId }) {
  const [orders, setOrders] = useState([]);
  const filters = { userId, status: 'open' };                          // a new object on every render
  useEffect(() => {
    fetchOrders(filters).then(setOrders);                              // sets state, which renders again
  }, [filters]);                                                       // so the effect runs again
}
```

**Fix:** depend on the simple value and create the object inside the effect:

```
useEffect(() => {
  let ignore = false;
  fetchOrders({ userId, status: 'open' }).then(o => { if (!ignore) setOrders(o); });
  return () => { ignore = true; };
}, [userId]);
```

**Prevent:** the hooks lint rule, a data library, and an alert on requests per user.

### 2. The form shows the previous customer's data

> "I opened Ravi's profile after Asha's, and the form still had Asha's phone number. I almost saved it."

**Cause:** `useState(customer.phone)` uses its argument only on the first render. The component stayed mounted and only its props changed.

**Fix:** give it an identity. A new key means a new component with fresh state:

```
<CustomerForm key={customer.id} customer={customer} />
```

Copying props into state with an effect also works, but it shows the wrong data for a moment and may overwrite what the user is typing.

### 3. The input loses focus after every letter

> "I have to click into the field again for each character."

**Cause:** the component type or its key changes on each render. Look for a component defined **inside** another component, `key={Math.random()}`, or a wrapper created in render.

**Fix:** define components at the top level of the file, and use stable ids as keys.

### 4. Deleting a row removes the wrong one

> "I deleted the second item, but the text I typed in the third moved up."

**Cause:** `key={index}`. After the deletion, the third row gets index 1, and React matches it with the old second row and its state. **Fix:** `key={item.id}`. If the data has no id, create one when the item is added, not during rendering.

### 5. "It shows the old value in my callback"

> "The chat always sends the first message I typed."

**Cause:** a stale closure. A listener, timer or socket callback was created once and still sees the values of that render.

**Fix:** add the missing dependency, use an updater function (`setCount(c => c + 1)`), or read the latest value through `useEffectEvent` (React 19.2) or a ref when the subscription mustn't restart.

### 6. Everything renders when the theme changes, or on every key press

> "The profiler shows 400 components rendering when I type in the header search."

**Cause:** one large context holds the user, theme, search text and cart. Every change renders every consumer.

**Fix:** keep the search text next to the search box, split the context by how often things change, and use a store with selectors for frequently changing shared state.

### 7. It crashes only for some customers

> "Cannot read properties of undefined (reading 'city')."

**Cause:** real data is messier than test data. Some customers have no address.

**Fix:** decide what the user should see without an address, and make the type say `address?: Address` so TypeScript points to every place that needs it. An error boundary limits the damage to one card. Sprinkling `?.` everywhere only hides the question.
#pit
Silencing the dependency warning :: The warning usually describes the bug you'll get later.
Fixing duplicated state with more effects :: Remove the copy: calculate the value, or use a key.
Adding ?. until it stops crashing :: The page now shows nothing, and no one knows why. Handle the missing case on purpose.
Blaming Strict Mode for double requests :: It shows in development that the effect lacks cleanup. Fix the effect.
#iq
Your component makes an endless number of API calls. How do you find the cause? :: Look at the effect that fetches: something in its dependencies is new on every render, such as an object, array or function, or the effect sets a value it depends on. Use simple values as dependencies and create objects inside the effect.
Switching between two users shows the first user's form values. Why? :: `useState` reads its initial value only once, and the component stays mounted. Give the form `key={user.id}`, so React creates a new one.
An input loses focus while typing. What do you check? :: Whether it's remounted: a component defined inside another, a random or changing key, or a different parent element on each render. The Elements panel shows the node being replaced.
A checkbox in a list stays ticked on the wrong row after sorting. Why? :: The rows use their index as the key, so state stays with the position and not the item. Use a stable id.
Your setInterval counter stops at 1. Why? :: The callback captured the value from the first render. Use `setCount(c => c + 1)`, so it doesn't depend on the captured value.
A modal opens, but its parent re-renders and the modal's input is cleared. What could be wrong? :: The modal is probably defined inside the parent or gets a new key, so it remounts. Move it out, and keep its state in a component that stays mounted.
The UI shows success, but the save failed. How did that happen? :: The code probably doesn't check `res.ok`, isn't awaiting the promise, or has an optimistic update without rollback. Handle the error, restore the old value and tell the user.
You inherit a 1,500-line component. What do you do? :: Write tests for its current behaviour first, then extract pieces step by step: pure functions, custom hooks for each concern, and small presentational parts. Do it together with feature work, not as one large rewrite.
#take
- New objects in dependencies cause endless effects.
- `key` resets state, and an index key mixes it up.
- Define components at the top level.
- Keep fast-changing state near its use.
- Decide what missing data should look like.
#check
Opening another customer shows the last one's form values. Cleanest fix? || An effect that copies props to state || *key={customer.id} on the form || Reload the page || useMemo :: A new key gives a new component with fresh state.
An effect depends on an object created in render and sets state. Result? || It runs once || It never runs || *It runs again after every render || A syntax error :: The object is new each time, so the dependency always differs.
#cards
Form keeps the last customer's values :: Add `key={customer.id}`
Input loses focus on each letter :: The component is being remounted
Wrong row keeps the state :: `key={index}`
Endless requests from an effect :: A dependency is new on every render
#play Reproduce the wrong-customer bug
const h = React.createElement;
const { useState } = React;
const customers = [{ id: 1, name: 'Asha', phone: '11111' }, { id: 2, name: 'Ravi', phone: '22222' }];

function Form({ customer }) {
  const [phone, setPhone] = useState(customer.phone);      // read only on the first render
  return h('p', null, customer.name + ' ', h('input', { value: phone, onChange: e => setPhone(e.target.value) }));
}

function App() {
  const [i, setI] = useState(0);
  const c = customers[i];
  return h('div', null,
    h('button', { onClick: () => setI(1 - i) }, 'Switch customer'),
    h('h4', null, 'Without a key: shows the old number'),
    h(Form, { customer: c }),
    h('h4', null, 'With a key: correct'),
    h(Form, { key: c.id, customer: c }));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));

@@ sc-next | Next.js problems in production
#why
Next.js bugs often appear only after deployment, because caching, prerendering and serverless behave differently from `next dev`. Some of them are serious: showing one customer's data to another is the kind of story interviewers remember.
#model
A Next.js app has **several photocopiers between the author and the reader**: build output, server cache, CDN and the browser. When someone reads an old or a wrong page, the question is always the same: which copier made this copy, and who told it to?
#body
### 1. A customer sees another customer's name

> "I logged in and the page greeted me as someone else."

**Treat it as a security incident:** switch off the shared cache for those pages or roll back, clear the CDN, find out how many people were affected, and tell whoever is responsible for privacy.

**Usual causes:**

- A personal page got `Cache-Control: public` and the CDN stored it.
- Personal data was cached without the user in the key.
- User data was kept in a variable at the top of a module, which all requests on that server share:

```
let currentUser;                                  // shared between ALL visitors
export async function getUser() {
  currentUser ??= await loadUserFromCookie();     // the second visitor gets the first one's user
  return currentUser;
}
```

**Fix:** use React's `cache()` to share a value within one request, mark personal responses `private, no-store`, and write a test that logs in as two users.

### 2. It works in development, but the value is undefined in production

> "`NEXT_PUBLIC_API_URL` is set on the server, but the browser gets undefined."

**Cause:** `NEXT_PUBLIC_` values are written into the JavaScript at **build** time. Setting them when the container starts is too late. Variables without the prefix are never sent to the browser at all.

**Fix:** provide them during the build, or read settings on the server at request time and pass them down. This also explains why one Docker image can't easily be used for both staging and production.

### 3. The editor updated the page, but the old one is still live

> "I fixed the price in the CMS an hour ago."

**Work from the outside in:** private window (browser cache), response headers (CDN), server cache, CMS API. **Fix:** a webhook from the CMS that calls `revalidateTag('product-42', 'max')`, plus a sensible lifetime as a safety net. With several servers, make sure they share a cache. Otherwise one shows the new page and another the old, and it seems to change at random.

### 4. The build takes 40 minutes

> "We can't release a hotfix before lunch."

**Cause:** thousands of pages are generated during the build, each with its own request to the CMS.

**Fix:** prerender the most visited pages and create the others on the first visit. Load shared data once, keep the build cache in CI, and move type checks and tests into parallel jobs. For real emergencies, use instant rollback or a feature flag, which need no build.

### 5. Search traffic fell after the move to Next.js

> "We launched the new site two weeks ago, and visits from Google are down 40%."

**Check, in this order:**

1. `noindex` or a `robots.txt` block left over from staging.
2. Old addresses without a permanent redirect (301 or 308).
3. Canonical tags pointing to the wrong domain.
4. Missing titles, headings, text or structured data that the old pages had.
5. Content that appears only after a click or a client-side request.
6. Slower pages.

Search Console shows which pages dropped out and why. Some movement after a migration is normal, but missing redirects don't repair themselves.

### 6. Database errors appear as soon as traffic grows

> "Too many connections."

**Cause:** every serverless instance opens its own connections, and hot reload in development does the same. **Fix:** a connection pooler, a small pool per instance, one shared client per process, and more caching, so fewer pages reach the database at all.

### 7. "Hydration failed", but only for some users

**Cause:** the server and the browser rendered different text: a time or number in another time zone or language, a value from `localStorage`, or an extension. **Fix:** format on the server with a fixed time zone and locale, or render that small part only in the browser, with a placeholder of the same size.
#pit
Testing caching in next dev :: It behaves differently there. Use a production build.
Keeping request data in module variables :: They're shared by all visitors of that server process.
Making the page dynamic to fix stale data :: It works, but you lose the speed. Refresh by tag instead.
Launching a new site without a redirect list :: Export all old addresses first, and test each one.
#iq
One user sees another user's data on a cached page. What do you do first? :: Stop it: disable caching for those pages or roll back, and clear the CDN. Then find the cause, usually public cache headers, a cache key without the user, or a module variable. Report it as a privacy incident.
An environment variable is undefined in the browser, but correct on the server. Why? :: It lacks the `NEXT_PUBLIC_` prefix, or it has the prefix but wasn't set during the build, when the value is inserted into the JavaScript.
After a CMS change, some visitors see the new page and others the old. Why? :: Several servers or CDN locations have separate caches, and only some were refreshed. Use a shared cache, refresh by tag, and clear the CDN as well.
How do you reduce a very long build? :: Prerender only popular pages, generate others on demand, fetch shared data once, keep caches between builds, run checks in parallel, and find the slowest step from the build log before changing anything.
Organic traffic fell after your migration. What do you check? :: Leftover `noindex` or `robots.txt` rules, redirects from old addresses, canonical tags, missing content or metadata, and speed. Search Console shows which pages were affected and the reason.
Your Server Action runs twice. Why could that be? :: The user clicked twice, the browser or a proxy retried, or the form is submitted by two handlers. Disable the button with `useFormStatus`, and make the action safe to repeat with a key or a unique constraint.
Your Next.js bill tripled. Where do you look? :: At which routes and functions grew. Typical causes are pages that became dynamic, missing caching, prefetching of hundreds of links, bots, and image optimisation of too many sizes. Cache what's shared and limit the rest.
The site must survive a TV advert with 50 times the traffic. How do you prepare? :: Serve the landing page from the CDN, keep personal parts small and separate, protect the API and database with limits, load test in advance, freeze risky releases, and prepare a simple static fallback.
#take
- Another user's data on screen is a security incident.
- `NEXT_PUBLIC_` values are fixed at build time.
- Find stale data from the browser inwards.
- Prerender popular pages, not all of them.
- Redirects decide whether a migration keeps its traffic.
#check
let user is declared at the top of a server module and filled on the first request. Who gets that value? || Only that visitor || *Every later visitor served by the same process || Nobody || Only admins :: Module variables live as long as the server process.
You change NEXT_PUBLIC_API_URL on the server and restart it. The browser… || Uses the new value || *Still uses the value from the build || Shows an error || Asks the server :: The value was written into the JavaScript files.
#cards
Share a value within one request only :: React's `cache()`
Personal responses need :: `Cache-Control: private, no-store`
First check after traffic drops from a migration :: `noindex`, robots.txt and redirects
Too many database connections :: A pooler, and one client per process

@@ sc-ui | Layout, mobile and accessibility complaints
#why
Interface bugs arrive as screenshots with the words "it looks broken". They're quick to fix if you recognise the pattern and slow if you try CSS properties at random. Accessibility complaints can also be a legal matter, so companies take them seriously.
#model
A layout is a **suitcase packed for one trip**. It closes perfectly with the designer's content: short names, three cards, one language. Then a real traveller adds a winter coat (long German words, 300 items, huge text). Good CSS is a suitcase that stretches.
#body
### 1. The design breaks with real content

> "It looked perfect in the design. With real customers, names overlap the price."

**Cause:** flex and grid items don't shrink below the width of their content, because their minimum size is `auto`.

```
.row   { display: flex; gap: 12px; }
.name  { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.price { flex-shrink: 0; }
```

**Prevent:** test each component with a very long word, empty content, one item, 100 items and text at 200%. German or Tamil labels can be much longer than English ones, so avoid fixed widths on buttons.

### 2. The dropdown hides behind the header

> "I set z-index: 99999 and it still doesn't work."

**Cause:** `z-index` only competes inside its **stacking context**. A parent with `transform`, `opacity` below 1, `filter` or its own `z-index` creates one, and the child can't get out of it. If the menu is cut off rather than covered, look for `overflow: hidden` on a parent.

**Fix:** put it in the top layer with `popover` or `<dialog>`, or use a portal to `body`. Agree on a few named z-index levels for the project.

### 3. The page jumps while loading

> "I wanted to tap Cancel, and an advert pushed Buy under my finger."

**Find it:** the Performance panel marks layout shifts and the elements that moved. **Fix:** `width` and `height` on images, reserved space for ads and banners, skeletons with the final size, and fonts with similar metrics. Notices should cover content or use space that's already there, not push everything down.

### 4. The keyboard covers the input on a phone

> "When I write a comment, I can't see what I'm typing."

**Cause:** the on-screen keyboard makes the **visual** viewport smaller, but elements with `position: fixed` and `100vh` often don't react.

**Fix:** avoid a fixed footer around inputs, use `dvh` units, and for chat screens follow the `visualViewport` resize event. Chrome also supports `interactive-widget=resizes-content` in the viewport tag. Test on a real phone, because desktop emulation has no keyboard.

### 5. A blind customer can't complete the checkout

> "My screen reader says 'button' for everything, and after clicking Continue, nothing happens."

**Try it yourself:** use only the keyboard, then a screen reader. **Typical findings and fixes:**

| Finding | Fix |
|---|---|
| Icon buttons without a name | Visible text or `aria-label` |
| `div` with a click handler | A real `button` |
| Errors shown only in red | Text linked to the field with `aria-describedby` |
| Focus lost after a step | Move focus to the new heading or the first error |
| Changes not announced | A `role="status"` area |

**Say:** "I'd fix this customer's path first, thank them and ask them to check it. Then I'd add automated checks, which find only part of the problems, and a keyboard test to our definition of done."

### 6. Dark mode flashes white

> "Every time I open a page, it's white for a moment."

**Cause:** the theme is applied by JavaScript after the first paint. **Fix:** set it with a tiny inline script in the `<head>` before the styles are used, or read a cookie on the server. Set `color-scheme`, so scrollbars and form fields match too.

### 7. The designer says it isn't pixel-perfect

> "The spacing is off by 2 pixels on my screen."

Compare in the same browser, zoom and font. Use design tokens, so both sides work with the same values. Agree on what matters: consistent spacing and alignment do, identical text rendering on every system isn't possible. If a design can't work with long text or small screens, show it and suggest an alternative early.
#pit
Raising z-index until it works :: The next component needs a higher number. Find the stacking context.
Testing with perfect content :: Real names are long, missing or in another script.
Checking mobile only in DevTools :: It has no keyboard, no toolbar and a much faster CPU.
Adding aria-label to a div :: It still can't be focused or pressed. Use a button.
#iq
z-index: 9999 has no effect. What's your next step? :: Look for a parent that creates a stacking context, such as one with `transform`, `opacity`, `filter` or a `z-index`. Move the element into the top layer or a portal, or fix the order of the parents.
A long email address breaks your card layout. How do you fix it? :: Allow the flex item to shrink with `min-width: 0`, then either let it wrap with `overflow-wrap: anywhere` or cut it with an ellipsis and offer the full text. Then test other extreme content.
Users on phones tap the wrong button. What could be the reasons? :: Layout shifts during loading, targets that are too small or too close, or a fixed bar covering content. Reserve space, make targets at least 24 by 24 CSS pixels (better 44 or more), and leave gaps.
An accessibility audit found 200 problems. Where do you start? :: With whatever blocks people from important tasks, such as login and checkout. Then fix shared components, because one fix removes many findings. Add checks in CI so that no new ones appear.
The site must support Arabic next quarter. What do you plan? :: Set `dir="rtl"` and `lang`, replace left and right with logical properties, mirror directional icons, load suitable fonts, format numbers and dates with `Intl`, and test long and mixed-direction text early.
Horizontal scrolling appears on mobile. How do you find the cause? :: Look for an element wider than the screen: in DevTools, or by giving everything an outline. Usual causes are fixed widths, `100vw` with a scrollbar, long words, tables and negative margins.
A customer has set large text, and your page falls apart. What's wrong? :: Sizes in `px` and fixed heights. Use `rem` for text, let containers grow with `min-height`, and test at 200% zoom, which WCAG requires.
#take
- Test with long, empty and many items.
- `min-width: 0` lets flex items shrink.
- z-index works only inside its stacking context.
- Reserve space for everything that loads late.
- Use the keyboard and a real phone.
#check
A flex item with long text refuses to shrink. What helps? || z-index: 1 || *min-width: 0 || height: auto || position: absolute :: The default minimum is the width of the content.
A menu is cut off at the edge of its card. Most likely cause? || A low z-index || *overflow: hidden on a parent || A missing key || The font size :: Covered means stacking, and cut off means overflow.
#cards
Cut off vs covered :: `overflow` vs stacking context
Avoid a white flash in dark mode :: Set the theme in the `<head>` before the first paint
Stops layout jumps from images :: `width` and `height` attributes
First accessibility test :: Use the page with only the keyboard

@@ sc-team | Situations at work: deadlines, reviews, legacy code and conflict
#why
Not every real-life scenario is technical. "The deadline can't move and the work doesn't fit" happens on most projects, and your answer tells the interviewer what it would be like to work with you.
#model
Work problems are like **driving with passengers**. Anyone can drive fast alone. What people remember is whether you told them early that the road was closed, offered another route, and didn't argue at the wheel.
#body
### 1. The deadline is fixed, but the work doesn't fit

> "The launch is on Monday. You have five days of work left, and it's Thursday."

**Do:** say it today, not on Sunday. Bring options instead of a problem:

| Option | Cost |
|---|---|
| Launch without filters and export, add them next week | Fewer features |
| Launch to 10% of users behind a flag | Slower rollout |
| Move the date by three days | The campaign has to move |
| Skip tests and review | Not really an option: say why |

**Say:** "I'd recommend the first one, because login and checkout are done and tested. Which features does the launch really need?"

### 2. Your estimate was badly wrong

> "You said three days. It's day six."

**Do:** tell people as soon as you notice, which is often on day two. Explain what you found, what's done, and a new estimate with how sure you are. **Learn:** split tasks until each takes a day or less, try the unknown part first, and give a range.

### 3. A colleague rejects your pull request, and you disagree

**Do:** ask what problem they see, since they may know something you don't. Compare on facts such as bundle size, behaviour or team rules. If it's taste, follow the code style. If two rounds of comments don't settle it, talk for ten minutes and write the result in the pull request.

**Say:** "If it's easy to change later, I'd rather accept their version and move on."

### 4. Requirements change halfway through

> "The client wants it completely different. Half is already built."

**Do:** find out what changed and why, and show what the change costs: what can stay, what's lost, what it means for the date. Then let the product owner decide. **Prevent:** show something clickable after a few days, not after a month.

### 5. You're asked to add a feature to code nobody understands

> "It's eight years old, has no tests, and the author has left."

**Do:**

1. Run it and follow **one** path from click to server.
2. Write a few tests that record what it does today, including the odd behaviour.
3. Change as little as possible, and tidy up only what you touch.
4. Write down what you learned.

**Don't** start by suggesting a rewrite. The strange `if` may be a customer's contract.

### 6. A junior colleague is stuck, and you have your own deadline

**Do:** give 20 focused minutes now, so they aren't blocked for a day. Ask what they've tried, and look for the next step together instead of typing it yourself. Then agree on when you'll look again. If it happens often, pair regularly or write a guide.

### 7. Your manager asks you to skip tests or security checks

**Do:** name the risk in their terms: "If this field isn't checked on the server, anyone can change the price." Offer a faster safe option, such as tests for the payment path only, and a date for the rest. If they still decide against it, make sure the decision and risk are written down. Refuse politely if it would harm users or break the law.

### 8. You broke production

**Do:** say it at once, roll back, and help with the clean-up. Afterwards, describe how it got through and improve that step. Hiding it is the only real mistake here.

**Say (from your own experience):** what happened, what you did in the first ten minutes, and what's different today. Interviewers ask this to hear ownership.
#pit
Saying "I'd work the weekend" :: It shows effort, but not planning. Talk about scope and early warning first.
Winning the argument in the review :: You have to work together tomorrow. Aim for the better result.
Suggesting a rewrite on the first day :: You don't know yet what the old code knows.
Inventing a story :: Follow-up questions expose it. Use a small true one.
#iq
You realise you'll miss a deadline. What do you do? :: Tell the people affected at once, with what's done, what's left and options: less scope, a staged release or a new date. I recommend one and let them decide. Early bad news leaves choices, and late bad news doesn't.
How do you handle a senior developer who blocks your pull request on style? :: Ask for the reason and check whether a team rule exists. If it's taste, I follow the more experienced person or suggest a lint rule, so that nobody has to discuss it again.
A stakeholder asks for "just a small change" every day. How do you deal with it? :: Collect the requests in one place, estimate them, and ask the product owner to put them in order. I also ask what problem they solve, because five small changes often have one cause.
Two urgent tasks arrive at once. How do you choose? :: By impact on users and by what else is blocked. If it isn't clear, I ask the people responsible to decide together, and say which one will wait and for how long.
You join a project with poor code quality. What do you do in the first month? :: Deliver something small to learn the process, note the problems that really slow people down, and fix one with a clear benefit, such as a slow build or a flaky test. Trust first, then larger proposals.
The designer's idea is hard to build and bad for performance. What do you say? :: Show the cost with a quick prototype on a normal phone, and ask what the idea should achieve. Often a simpler version reaches the same goal. Bring an alternative, not just a no.
A teammate often misses commitments, and it affects you. What do you do? :: Talk to them privately, with a specific example and an open question, because there may be a reason I don't know. Offer help and agree on something concrete. Only if nothing changes do I involve the lead.
You strongly disagree with a technical decision. What do you do after the decision is made? :: I make my case once, with data and an alternative. Then I support the decision and help it succeed. I'd suggest a date to review it and what we'd measure by then.
#take
- Bring bad news early, with options.
- Protect scope for login and payment, cut the rest.
- Discuss facts in reviews, and talk after two rounds.
- Record current behaviour before changing old code.
- Own mistakes quickly and openly.
#check
On Thursday you see that Monday's launch won't fit. Best move? || Work all weekend and say nothing || *Tell people today and offer a smaller scope || Skip the tests || Wait until Sunday to be sure :: Others still have time to choose.
First step before changing old code without tests? || Rewrite it || Delete unused parts || *Write tests for what it does now || Add TypeScript everywhere :: You'll notice if you change behaviour by accident.
#cards
Bad news should come :: Early, and with options
A review discussion after two rounds :: Talk, then write down the result
Tests for old code that record what it does :: Characterisation tests
When asked to skip safety checks :: Explain the risk in business terms and offer a faster safe option

@@ sc-forms | Form input scenarios: blocking paste and handling script input
#why
"How do you stop users from pasting a password?" and "what if someone types a script into a text box?" sound like small coding questions. Both have a hidden second half. The first checks whether you question a requirement that harms users, and the second whether you know where XSS is really stopped.
#model
A form field is a **letterbox**. You can't control what people push through it, and making the slot smaller mostly annoys honest senders. What protects you is how you **open** the letters: treat each one as paper to read, never as instructions to follow.
#body
### 1. "Users must not paste into the password field"

> "For security, please block pasting the password on our login form."

**How to do it.** Cancel the event that inserts the text. `beforeinput` covers the keyboard shortcut, the context menu and drag and drop:

```
const blocked = new Set(['insertFromPaste', 'insertFromDrop']);

password.addEventListener('beforeinput', e => {
  if (!blocked.has(e.inputType)) return;
  e.preventDefault();
  hint.textContent = 'Please type your password.';       // never fail silently
});
```

In React, the usual short version is:

```
<input
  type="password"
  autoComplete="current-password"
  onPaste={e => { e.preventDefault(); setHint('Please type your password.'); }}
  onDrop={e => e.preventDefault()}
/>
```

**Why you should push back.** It's a convenience rule and not a security control: anyone can remove it in DevTools or send the request without your page. And it does harm:

| Effect | Why it matters |
|---|---|
| Some password managers stop working | People choose short passwords they can type, and reuse them |
| It goes against the NIST password guideline (SP 800-63B) | Password managers and autofill must be allowed, and paste should be |
| It can fail WCAG 2.2, criterion 3.3.8 (level AA) | People who can't remember or retype a password are locked out, unless there's another way to log in |

**What to offer instead.** Ask which problem the rule should solve:

| The worry | A better answer |
|---|---|
| Bots trying stolen passwords | Rate limits, checks against leaked passwords, multi-factor login |
| Typing mistakes | A "show password" button |
| Passwords left in the clipboard | Support autofill with the right `autocomplete` values, or passkeys, so nobody needs to copy |

**One place where it's more reasonable:** a "type your email again" or "type DELETE to confirm" field, because pasting defeats its purpose. Even there, a verification email works better.

**Say:** "I can do it with `beforeinput` or `onPaste`. Before that, I'd like to know the reason, because it weakens security for people with password managers. If it's about bots, I'd suggest rate limits and a second factor."

### 2. "A user typed a script into the text box"

> "Someone entered `<script>alert(1)</script>` as their name. What should happen?"

**The short answer:** store it as text, show it as text, and nothing runs. The danger isn't the input but the moment you **output** it as HTML.

```
el.textContent = name;                 // safe: shown as plain characters
el.innerHTML = name;                   // unsafe: parsed as HTML

<p>{name}</p>                                        // React: safe, values are escaped
<p dangerouslySetInnerHTML={{ __html: name }} />     // React: unsafe
```

**A detail many people miss:** a `<script>` tag inserted with `innerHTML` doesn't run, so a quick test looks harmless. This does run:

```
<img src="x" onerror="alert(document.cookie)">
```

So removing the word "script" protects nobody.

**Protection in layers:**

1. **Output:** use `textContent` or your framework's normal binding. This is the main defence.
2. **Validation on the server:** length, type and format, because requests can skip your form.
3. **Parameterised queries** in the database. That's for SQL injection, which is a different problem.
4. **A Content Security Policy**, so an injected script is blocked if something slips through.
5. **`HttpOnly` cookies**, so a script can't read the session.

**Say:** "I wouldn't reject or clean the text. I'd escape it wherever it's displayed, validate it on the server, and add a CSP as a safety net."

### 3. "But users need bold text and links in comments"

Now you have to output HTML, so **sanitise** it with a maintained library and a short list of allowed tags:

```
import DOMPurify from 'dompurify';

const clean = DOMPurify.sanitize(comment, {
  ALLOWED_TAGS: ['b', 'i', 'a', 'p', 'ul', 'li'],
  ALLOWED_ATTR: ['href'],
});
```

Sanitise just before output, or on the server on the way in **and** again on output if several apps show it. Don't change the HTML afterwards. Never write your own filter with regular expressions. Markdown isn't automatically safe either, because it may contain HTML.

### 4. "The website field in the profile is attacked"

> "A user saved `javascript:alert(1)` as their website."

Escaping doesn't help here, because the value is a valid address that runs code when it's clicked. Check the protocol:

```
function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
```

React 19 blocks `javascript:` addresses in `href`, but check anyway, because the same data may be shown in an email or another app.

### 5. "Customers named O'Brien can't register"

> "Our form rejects apostrophes, to stop hackers."

This is what happens when input is filtered instead of output being escaped. Real names contain apostrophes, hyphens, spaces and letters from every script. Comments about code contain `<` and `>`.

**Fix:** accept the characters, limit the length, and escape on output. If names appear as `O&#39;Brien` or `&amp;lt;`, the text was escaped **before saving** and then again on display. Store the original and escape once, at the end.

**And passwords:** never clean or change them. A password may contain `<script>`, and it's harmless, because you only hash it and never display it. If you remove characters silently, the user can't log in.
#pit
Blocking paste without a message :: The field seems broken. If you must block it, explain why next to the field.
Removing script tags with a regular expression :: Attackers use `onerror`, `onload` and broken tags. Escape on output, or use a sanitiser.
Validating only in the browser :: Anyone can send a request without your form. Repeat the checks on the server.
Escaping before saving :: The text is wrong everywhere else, such as in emails and exports, and ends up escaped twice.
#iq
How do you stop a user from pasting into a password field? :: Cancel the `paste` and `drop` events, or `beforeinput` with the type `insertFromPaste`, and show a message. I'd also say that it isn't a security control, harms password managers, and goes against NIST advice, so I'd ask for the reason first.
Why is blocking paste on a login form a bad idea? :: It pushes people to short, reused passwords, because long generated ones are hard to type. It can also fail WCAG 2.2 at level AA, and an attacker isn't affected, since they don't use the form.
What happens if a user enters a script tag in a text input? :: Nothing, as long as it's displayed as text. It becomes XSS when the value is inserted as HTML, for example with `innerHTML` or `dangerouslySetInnerHTML`. Escape on output, validate on the server, and add a CSP.
A script tag added through innerHTML doesn't run. Does that make innerHTML safe? :: No. The HTML standard stops those script tags, but event handler attributes such as `onerror` on an image still run. Use `textContent`, or sanitise first.
Should you sanitise input before saving it? :: Usually not. Save what the user wrote and escape it for the place where it's shown, because HTML, URLs, CSV and emails need different handling. Rich text is the exception: there you keep only allowed tags.
How do you safely show HTML that comes from users or a CMS? :: Run it through a maintained sanitiser such as DOMPurify with a list of allowed tags and attributes, check link protocols, and keep a CSP in place. Showing it in a sandboxed iframe is another option.
How do you validate a URL that a user enters? :: Parse it with `new URL()` in a `try` block and allow only `http:` and `https:`. That stops `javascript:` and `data:` addresses, which escaping doesn't.
How do you block paste but still let password managers work? :: Only cancel `paste`. Managers that fill fields directly set the value without a paste event, but those that rely on copy and paste will still fail, which is the reason to avoid it.
How do you test that a form is safe against XSS? :: Enter harmless probes such as an image with `onerror` in every field, then look at all places where the value appears: pages, admin screens, emails and exports. Add a test that the value appears as text.
#take
- Blocking paste is easy, and usually the wrong requirement.
- Ask what problem a rule should solve, then offer a better way.
- Escape on output. Don't rely on filtering input.
- Sanitise only when you must show HTML.
- Check URL protocols, and never change passwords.
#check
Which of these runs code when assigned to innerHTML? || <script>alert(1)</script> || *<img src=x onerror=alert(1)> || <b>alert(1)</b> || Plain text :: Script tags inserted this way don't run, but event handlers do.
Where should text from users be escaped? || When it's typed || Before it's saved || *When it's output || Never :: Each place where it's shown needs its own kind of escaping.
Best reply to "block pasting passwords for security"? || Do it without comment || Refuse || *Ask for the reason, explain the harm, and offer rate limits or MFA || Disable the keyboard :: You can build it, but it makes passwords weaker.
#cards
Event type for a paste in `beforeinput` :: `insertFromPaste`
Standard that says password managers must be allowed :: NIST SP 800-63B
Show user text safely without a framework :: `textContent`
Field where escaping isn't enough :: A URL: check the protocol
#play Try both: block paste, and enter a script
const $ = id => document.getElementById(id);

// 1. Block paste and drop, with a message
const blocked = new Set(['insertFromPaste', 'insertFromDrop']);
$('pw').addEventListener('beforeinput', e => {
  if (!$('block').checked || !blocked.has(e.inputType)) return;
  e.preventDefault();
  $('hint').textContent = 'Please type your password.';
  console.log('blocked:', e.inputType);
});

// 2. The same text, shown in two ways
$('show').onclick = () => {
  $('safe').textContent = $('name').value;      // characters
  $('unsafe').innerHTML = $('name').value;      // HTML: the image's onerror runs
};
#playhtml
<p><label>Password <input id="pw" type="password"></label>
<label><input id="block" type="checkbox" checked> Block paste</label></p>
<p id="hint" role="status"></p>
<p><label>Name <input id="name" size="46" value="&lt;img src=x onerror=&quot;console.log('the script ran!')&quot;&gt;"></label>
<button id="show">Show it</button></p>
<p>textContent: <span id="safe"></span></p>
<p>innerHTML: <span id="unsafe"></span></p>
