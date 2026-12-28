@@ nd-arch | How Node.js works
#why
"Node is single-threaded, so how does it handle thousands of requests?" opens most Node interviews. The full answer names V8, libuv and the thread pool, and says what Node is bad at.
#model
A **restaurant with one excellent waiter**. He takes an order, hands it to the kitchen and goes straight to the next table. He never stands and waits. But if one guest asks him to peel 500 potatoes at the table, everybody waits.
#body
| Part | Job |
|---|---|
| V8 | Compiles and runs your JavaScript, on one thread |
| libuv | The event loop, network events, timers, the thread pool |
| Node APIs | `http`, `fs`, `crypto` and others, in JavaScript and C++ |

### Two ways of waiting

**Network work** uses the operating system. libuv asks to be told when a socket is ready, so 10,000 open connections need no extra threads.

**Work without a good async system call** goes to the libuv **thread pool**, which has 4 threads by default: file system calls, `dns.lookup`, and the async versions of `crypto` and `zlib`. Change it with `UV_THREADPOOL_SIZE`.

So your JavaScript is single-threaded, and Node isn't.

```
import { pbkdf2 } from 'node:crypto';

const start = performance.now();
for (let i = 1; i <= 5; i++) {
  pbkdf2('secret', 'salt', 300_000, 64, 'sha512', () => {
    console.log(i, Math.round(performance.now() - start), 'ms');
  });
}
```

On a machine with enough cores, the first four finish at about the same time. The fifth takes about twice as long, because it had to wait for a free thread.

### Good and bad at

| Good fit | Poor fit |
|---|---|
| APIs and gateways | Video encoding, large calculations |
| Real-time apps: chat, notifications | Heavy data processing in one process |
| Streaming and proxies | |

The rule: many requests that mostly **wait** suit Node. Few requests that mostly **calculate** don't, unless you move the work to worker threads or another service.

### Versions

Even-numbered versions have been the long-term support (LTS) releases. Node 26 is the current LTS. From Node 27 there's one major version a year, and each one becomes LTS.
#pit
Saying "Node is single-threaded" and stopping there :: Only your JavaScript is. Mention libuv and its thread pool.
Using `readFileSync` in a request handler :: It stops every other request. Sync calls are fine at startup.
Raising the thread pool size to speed up HTTP calls :: Network requests don't use it, although their DNS lookups do.
Choosing Node for heavy calculations :: One long calculation blocks everyone.
#iq
Is Node.js single-threaded? :: Your JavaScript runs on one thread. Node itself uses more: libuv has a thread pool for files, DNS lookups and crypto, and you can create worker threads.
How does Node handle many connections at once? :: It never waits on one. The operating system tells libuv which sockets are ready, and the event loop runs the matching callbacks. Each connection costs a little memory, not a thread.
What is libuv? :: The C library behind the event loop. It gives Node one interface for async I/O on every system and runs the thread pool for work that has no async system call.
When would you not choose Node? :: For CPU-heavy work such as image processing or machine learning in the request path. I'd use worker threads, a queue with separate workers, or another language.
What's the difference between Node and the browser? :: Both run JavaScript with an event loop. The browser has the DOM and a sandbox. Node has files, network servers, processes and modules such as `fs`, and no DOM.
Node vs Deno vs Bun? :: All run JavaScript and TypeScript. Deno has permissions by default, and Bun aims for speed with built-in tools. Node has the largest ecosystem and the longest production record, so it's the default choice for most teams.
#take
- JavaScript runs on one thread, and Node uses several.
- Network I/O needs no threads, while files and crypto use the pool.
- The pool has 4 threads by default.
- Node suits waiting, not calculating.
- Never block the event loop in a request.
#check
Five pbkdf2 calls start together on an 8-core machine. Why does the fifth finish later? || V8 is slow || *The thread pool has 4 threads || The event loop has 5 phases || Memory ran out :: It waits for a free thread.
Which work uses the libuv thread pool? || An HTTP response || setTimeout || *fs.readFile || A Promise callback :: File system calls have no good async system call everywhere.
#cards
Default thread pool size :: 4, set with `UV_THREADPOOL_SIZE`
Runs JavaScript in Node :: V8
Runs the event loop in Node :: libuv

@@ nd-loop | The event loop, nextTick and setImmediate | viz=ndloop
#why
The most common Node.js question of all, usually as "what does this print?". A mid-level answer lists the phases. A senior answer also explains **why** the order is what it is, why `setTimeout(0)` vs `setImmediate` is sometimes random, what the thread pool has to do with it, and how you'd prove in production that the loop is blocked.
#model
Node runs my JavaScript on one thread. Underneath, libuv runs a loop that waits for events, like a socket with data, a timer that's due or a finished file read, and calls my callbacks one at a time, in phases: timers, then I/O callbacks, then `setImmediate`, then close handlers. Work the operating system can't do asynchronously, such as file system calls, DNS lookups, `crypto.pbkdf2` and `zlib`, runs on a thread pool of four threads by default. And after every single callback, Node empties two queues first: `process.nextTick`, then promise jobs. That's why a long synchronous loop, or a recursive `nextTick`, freezes every other request in the process.

**If they ask for an analogy:** a guard doing rounds through the same rooms in the same order, who clears two notes on his desk before leaving any room: nextTick first, then promises.

#body
### The phases

| Phase | Runs |
|---|---|
| Timers | `setTimeout` and `setInterval` callbacks that are due |
| Pending | A few system callbacks deferred from the last round, such as some TCP errors |
| **Poll** | Waits for I/O and runs I/O callbacks (sockets, files, most of your code) |
| **Check** | `setImmediate` callbacks |
| Close | `close` events, such as a destroyed socket |

The Node.js docs note one change: since libuv 1.45 (Node.js 20), timers run **after** the poll phase in each round, plus once before the loop starts. The order you're asked about in interviews is the same, but it's a good detail to know.

After **every callback**, before the loop moves on, Node empties:

1. the `process.nextTick` queue
2. the promise queue (`.then`, code after `await`, `queueMicrotask`)

### The order to remember

```
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');
```

I ran this on Node.js 22:

| File type | Output |
|---|---|
| CommonJS (`.js`, `.cjs`) | `sync nextTick promise timeout immediate` |
| ES module (`.mjs`, or `"type": "module"`) | `sync promise nextTick timeout immediate` |

Why the difference? An ES module is itself evaluated inside a promise job, so when its code finishes Node is already emptying the promise queue, and your `.then` runs before the nextTick queue gets a turn. The Node.js docs describe exactly this. In an interview, say which module type you assume.

### Random, then fixed: setTimeout(0) vs setImmediate

From the main script the two race. `setTimeout(fn, 0)` really means at least 1 ms, and whether 1 ms has passed by the time the loop checks timers depends on how busy the machine is. I ran it 40 times: `immediate` came first 39 times and `timeout` once.

Inside an I/O callback the order is fixed:

```
const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

Always `immediate`, then `timeout`: I got the same order in 5 out of 5 runs. The callback runs in the poll phase, check comes right after it, and timers wait for the next round.

### The thread pool: why "single-threaded" is half true

Your JavaScript is single-threaded, but libuv has a pool of **4 threads** by default (`UV_THREADPOOL_SIZE`, up to 1024) for file system calls, `dns.lookup`, `crypto.pbkdf2`, `crypto.scrypt` and `zlib`. Network sockets don't use it; they use the operating system's own async I/O.

I started 8 `pbkdf2` hashes at once with the default pool on a 4-core machine. The first four finished by 280 ms. The other four had to wait for a free thread and finished between 330 and 554 ms. So a burst of password hashes can slow down unrelated file reads in the same process, because they queue for the same 4 threads.

### Blocking the loop, and proving it

While a callback runs, nothing else in the process does: no other request, no timer, no health check. Usual causes: `JSON.parse` or `JSON.stringify` on large objects, sync `fs` or `crypto` calls, loops over huge arrays, and slow regular expressions.

```
const { monitorEventLoopDelay } = require('node:perf_hooks');

const h = monitorEventLoopDelay({ resolution: 10 });
h.enable();
setTimeout(() => { const s = Date.now(); while (Date.now() - s < 200) {} }, 50);  // 200 ms of CPU
setTimeout(() => console.log('max delay', Math.round(h.max / 1e6), 'ms'), 500);
```

This printed `max delay 209 ms`. Export that number as a metric: if p99 loop delay rises with latency on **every** route at once, the loop is blocked. Then record a CPU profile (`node --cpu-prof`) to find the function.

Fixes, from smallest to biggest: use the async API, split the work into chunks with `setImmediate` between them, stream instead of loading everything, move CPU work to a worker thread, or move it to a queue and another process.

### Recursive nextTick starves the loop

```
let n = 0;
setTimeout(() => console.log('timer ran after', n, 'nextTicks'), 0);
function spin() { if (++n < 1e6) process.nextTick(spin); }
process.nextTick(spin);
```

It printed `timer ran after 1000000 nextTicks`. The nextTick queue is emptied completely before the loop continues, so a recursive `nextTick` keeps I/O and timers waiting. `setImmediate` gives the loop a turn between calls.
#pit
Recursive `process.nextTick` :: The queue never empties, so I/O and timers never run. Use `setImmediate` to yield.
"setTimeout 0 runs immediately" :: It means at least 1 ms, and only after the current code and both queues are done.
Claiming a fixed order for timeout and immediate in the main script :: There isn't one. It's fixed only inside an I/O callback.
Thinking `await` frees the CPU :: It only helps while something is waiting. A loop inside an async function still blocks everybody.
Forgetting the thread pool :: Many parallel `fs`, `dns.lookup` or `pbkdf2` calls queue for 4 threads and slow each other down.
#iq
Explain the Node.js event loop. :: Node runs JavaScript on one thread, and libuv runs a loop that waits for events and calls callbacks one at a time. Each round has phases: timers, pending callbacks, poll for I/O, check for `setImmediate`, and close callbacks. After every callback Node empties the `process.nextTick` queue and then the promise queue. File, DNS and some crypto work runs on a 4-thread libuv pool and comes back as a callback, while sockets use the OS's own async I/O.
`process.nextTick` vs `setImmediate`? :: `nextTick` runs as soon as the current operation finishes, before the loop continues and, in CommonJS, before promise callbacks. `setImmediate` runs in the check phase of the next loop round, after I/O. Despite the names, nextTick is the earlier one. Recursive `nextTick` can starve I/O, so I use `setImmediate` when I want to yield to other work.
`setTimeout(fn, 0)` vs `setImmediate(fn)`? :: From the main script the order isn't guaranteed: `setTimeout(0)` means at least 1 ms, and whether that has passed when the loop checks timers depends on machine load. Inside an I/O callback, `setImmediate` always runs first, because the check phase comes straight after poll and timers wait for the next round. The Node.js docs show both cases.
How does it differ from the browser's event loop? :: Both run one callback at a time and empty microtasks after each. The browser has one task queue plus a rendering step between tasks. Node has no rendering, splits its tasks into libuv phases, and adds `process.nextTick` and `setImmediate`. Node also has a thread pool for file and crypto work, which the browser hides from you.
How do you find out that the event loop is blocked? :: I measure loop delay with `monitorEventLoopDelay` from `node:perf_hooks` and export the p99 as a metric. A blocked loop shows as latency rising on all routes at the same time, even cheap ones like a health check. Then I record a CPU profile with `node --cpu-prof` or the inspector and look for wide blocks in the flame graph, often `JSON.parse`, a regex or sync crypto.
How would you process a million items without blocking? :: If it's I/O-bound, stream it and process in batches so memory stays flat. If it's CPU-bound but short, split it into chunks and yield with `setImmediate` between them so requests still get served. If it's heavy, run it in a worker thread pool. If it takes seconds or more, put a job on a queue, answer 202 with a job id, and let a separate worker process it.
#take
- One JavaScript thread; libuv calls your callbacks one at a time.
- nextTick, then promises, after every callback; in ES modules promises come first.
- `setImmediate` beats `setTimeout(0)` inside I/O callbacks; from the main script it's a race.
- File, DNS and crypto work shares a 4-thread pool.
- Measure loop delay; a blocked loop slows every route at once.
#check
In a CommonJS file: nextTick, a resolved promise and a console.log. The order? || promise, log, nextTick || *log, nextTick, promise || nextTick, log, promise || log, promise, nextTick :: Sync code first, then the nextTick queue, then promises. In an ES module promise comes before nextTick.
Inside an fs.readFile callback, which runs first? || setTimeout 0 || *setImmediate || They're random || Neither :: The check phase follows poll; timers wait for the next round.
#cards
Phase that runs setImmediate :: Check
Queue that runs before promises (CommonJS) :: `process.nextTick`
Measure blocking :: `monitorEventLoopDelay()`

@@ nd-modules | Modules, npm and TypeScript
#why
"CommonJS or ES modules?" and "what's the lockfile for?" are quick checks of daily knowledge. They've become more interesting since Node can load both together and run TypeScript files directly.
#model
CommonJS is **calling a shop and waiting** for the answer before you go on. ES modules are a **shopping list** handed over in advance: the shop can see everything you need before it starts.
#body
| | CommonJS | ES modules |
|---|---|---|
| Syntax | `require`, `module.exports` | `import`, `export` |
| Loaded | At runtime, synchronously | Analysed first, then run |
| Top-level `await` | No | Yes |
| Tree shaking | Hard | Yes |
| `__dirname` | Yes | `import.meta.dirname` |
| Extension in relative imports | Optional | Required |

`"type": "module"` in `package.json` makes `.js` files ES modules. `.mjs` and `.cjs` always decide for themselves.

Importing CommonJS from an ES module has always worked. Current versions can also `require()` an ES module, as long as it doesn't use top-level `await`.

### Modules are cached

A module runs **once**. Everyone who imports it gets the same instance, so `export const pool = new Pool()` is a simple singleton.

With a **circular** import, CommonJS gives you an unfinished `exports` object. ES modules give you live bindings, which throw if you read them too early. Move the shared part into a third file.

### package.json

| Field | Meaning |
|---|---|
| `dependencies` | Needed in production |
| `devDependencies` | Only for development and building |
| `peerDependencies` | The user of your package must provide it |
| `exports` | The public entry points. Everything else is private |
| `engines` | Supported Node versions |

`^1.4.2` allows `1.x` from 1.4.2. `~1.4.2` allows only `1.4.x`.

The **lockfile** records the exact version of every package. Commit it, and use `npm ci` in CI: it installs exactly that and fails if `package.json` doesn't match.

### TypeScript without a build

Current Node runs `.ts` files directly by removing the types. It doesn't **check** them, so run `tsc --noEmit` in CI. Syntax that produces code, such as `enum` and parameter properties, isn't supported by default.

### Useful flags

`node --watch server.ts`, `node --env-file=.env server.ts`, `node --test`, `node --inspect`.
#pit
`npm install` in CI :: It can change the lockfile. Use `npm ci`.
Importing `./util` without an extension in an ES module :: It fails. Write `./util.js`, or `./util.ts` when running TypeScript directly.
Committing `.env` :: Secrets stay in the Git history. Commit an example file instead.
Assuming TypeScript errors stop the program :: Types are removed, not checked.
#iq
CommonJS vs ES modules? :: CommonJS loads synchronously at runtime with `require`. ES modules are static, so tools can analyse them, support top-level await and are the standard. New projects should use ES modules.
Are modules cached? :: Yes. The code runs once per process and file, and later imports get the same object. That's why a module can hold a database pool.
`dependencies` vs `devDependencies` vs `peerDependencies`? :: The first are needed to run, the second only to build or test, and the third must be installed by the project that uses your package, such as React for a component library.
What does the lockfile do? :: It fixes the exact versions and checksums of the whole dependency tree, so everyone gets the same install. `npm ci` uses it strictly.
Can Node run TypeScript? :: Yes, by stripping the types. There's no type check, and features that need code generation, such as enums, need a flag or a build step.
What do `^` and `~` mean? :: The caret allows minor and patch updates, the tilde only patch updates. Below 1.0 the caret is stricter: `^0.3.1` allows only `0.3.x`.
#take
- Use ES modules for new code.
- Modules run once and are cached.
- Commit the lockfile and use `npm ci`.
- `exports` defines a package's public parts.
- Node strips types but doesn't check them.
#check
Two files import the same module that creates a database pool. How many pools? || 2 || *1 || 0 until used || One per request :: The module is cached.
Which command belongs in a CI pipeline? || npm install || npm update || *npm ci || npm link :: It installs exactly what the lockfile says.
#cards
`__dirname` in ES modules :: `import.meta.dirname`
^1.4.2 allows up to… :: Any 1.x version, not 2.0
Install exactly the lockfile :: `npm ci`

@@ nd-async | Async patterns, errors and EventEmitter
#why
Interviewers want to see three things: that errors in async code never disappear, that you can run many tasks at once without overloading anything, and that every call to another service can be stopped. "Write a function that runs promises with a limit" is a favourite live-coding task, and "why didn't my `catch` fire?" is a favourite follow-up.
#model
A promise is a value that isn't there yet. An `async` function always returns one, and `await` pauses only that function until the promise settles, while the event loop keeps serving everything else. So for any async code I ask two questions: what runs at the same time, and who handles the rejection if something fails. Awaiting in a loop runs things one after another; `Promise.all` runs them together but rejects on the first failure without cancelling the others; `allSettled` waits for all and reports each result. And a rejection nobody handles crashes the process in current Node, so every promise needs an owner.

**If they ask for an analogy:** café orders. `Promise.all` waits for the whole tray and gives up if one cup breaks; `allSettled` brings the tray with a note about the broken cup.

#body
### Combining promises

| Method | Resolves | Rejects | Use it for |
|---|---|---|---|
| `Promise.all` | When all succeed | At the first failure | Parts you need together (user + permissions) |
| `Promise.allSettled` | When all are finished | Never | Independent jobs (send 100 emails, report each) |
| `Promise.any` | At the first success | Only if all fail (`AggregateError`) | Fastest of several mirrors |
| `Promise.race` | At the first settled result | If the first to settle failed | A hand-made timeout, rarely needed now |

`Promise.all` doesn't **cancel** the others when one fails. I ran three jobs where the 20 ms one failed: `all` rejected after 20 ms, but the other two kept running and finished 100 ms later. If they write to a database, those writes still happen. To really stop them, pass an `AbortSignal` (below).

### Sequential by accident, and unlimited by accident

```
// One after another: 3 x 200 ms = 600 ms
for (const id of ids) users.push(await load(id));

// All at once: about 200 ms, but 10,000 ids = 10,000 requests at the same moment
const users = await Promise.all(ids.map(load));
```

Neither is right for a big list. Use a limit:

```
async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;                     // safe: no other JS runs between read and write
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;                           // same order as the input
}
```

With 100 jobs of 100 ms each, I measured:

| Limit | Time | Jobs running at once |
|---|---|---|
| 1 | 10,036 ms | 1 |
| 10 | 1,004 ms | 10 |
| 100 | 101 ms | 100 |

The limit is a dial between speed and how hard you hit the database or the other API. In real code `p-limit` does the same.

### Where errors go missing

**Await inside forEach.** `forEach` ignores the promises its callback returns. Right after the loop my result array was still empty, and errors thrown inside it would be unhandled. Use `for…of` or `Promise.all(items.map(...))`.

**Return without await inside try.** I ran both:

```
async function withReturn() {
  try { return failing(); } catch { return 'caught'; }        // the rejection escaped
}
async function withReturnAwait() {
  try { return await failing(); } catch { return 'caught'; }  // returned 'caught'
}
```

Without `await`, the function hands back the pending promise and leaves the `try` before it rejects.

**Nobody handles the rejection.** Since Node.js 15 an unhandled rejection ends the process. I ran `Promise.reject(new Error(...))` with a timer still pending: the process printed the error and exited with code 1, and the timer never ran.

### Expected errors and bugs

- **Expected** errors (bad input, not found, a timeout from another service) are part of the API: handle them, return a 4xx or retry.
- **Bugs** (a `TypeError`, a broken invariant) mean the process state may be wrong. Log them, return a 500, and for `uncaughtException` exit and let the process manager restart you. Don't carry on.
- Keep the original when you wrap: `throw new Error('Could not load the order', { cause: err })`. Loggers like Pino print the whole cause chain.

### Timeouts and cancelling

```
const res = await fetch(url, { signal: AbortSignal.timeout(3000) });

// stop if the client disconnects OR after 3 seconds, whichever comes first
const clientGone = new AbortController();
res.on('close', () => { if (!res.writableEnded) clientGone.abort(); });
const signal = AbortSignal.any([clientGone.signal, AbortSignal.timeout(3000)]);
```

Every call to another service needs a timeout, or one slow dependency ties up your requests until they pile up. The abort reason tells you which one fired: mine came back as `TimeoutError` after 51 ms. Pass the same `signal` to everything the request starts, so they all stop together.

One detail: the timer behind `AbortSignal.timeout` doesn't keep the process alive on its own, so it won't stop a script from exiting.

### Retries

Retry only errors that may pass (timeouts, 503, connection resets), never a 400. Wait longer each time with some randomness (exponential backoff with jitter), stop after a few attempts, and only retry operations that are safe to repeat, or send an idempotency key.

### EventEmitter is synchronous

```
import { EventEmitter, once } from 'node:events';

const orders = new EventEmitter();
orders.on('paid', order => console.log('send email for', order.id));
console.log('before emit');
orders.emit('paid', { id: 7 });      // the listener runs here, before emit returns
console.log('after emit');
```

Output: `before emit`, `send email for 7`, `after emit`. A slow listener blocks the code that emitted, and an exception in a listener is thrown out of `emit`. An `'error'` event with no listener is **thrown** too: mine threw `no listener`. `await once(emitter, 'ready')` turns one event into a promise.
#play Run promises with a limit
const sleep = ms => new Promise(r => setTimeout(r, ms));
let running = 0, peak = 0;

async function load(id) {
  running++; peak = Math.max(peak, running);
  await sleep(100 + Math.random() * 100);
  running--;
  return 'user ' + id;
}

async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) { const i = next++; results[i] = await fn(items[i], i); }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

(async () => {
  const ids = Array.from({ length: 12 }, (_, i) => i + 1);
  for (const limit of [1, 4, 12]) {
    peak = 0;
    const start = Date.now();
    const users = await pool(ids, limit, load);
    console.log('limit', limit, '| at most', peak, 'at once |', Date.now() - start, 'ms | order kept:', users[0], '…', users[11]);
  }
})();
#playhtml
<p>The output is in the console.</p>
#pit
`await` inside `forEach` :: `forEach` ignores the promises, so the loop ends before the work and errors go unhandled. Use `for…of` or `Promise.all` with `map`.
`Promise.all` over a huge list :: You open thousands of requests at once and overload the database or the other API. Set a limit.
`return` instead of `return await` inside `try` :: The function leaves the `try` before the promise rejects, so the `catch` never sees it.
Expecting `Promise.all` to stop the others :: They keep running after the first failure. Pass an `AbortSignal` if they must stop.
Continuing after `uncaughtException` :: Memory or locks may be in a broken state. Log, close and exit.
#iq
`Promise.all` vs `Promise.allSettled`? :: `Promise.all` rejects at the first failure, which suits parts I need together, like a user and their permissions. `allSettled` waits for all and gives each status and value, which suits independent jobs like sending 100 emails and reporting which failed. In both cases the other promises keep running after a failure; `all` just stops waiting for them. If they must stop, I pass them an `AbortSignal` and abort it.
How do you limit concurrency? :: I start N workers that each take the next index from a shared counter until none is left, and await them all. The counter is safe without a lock because no other JavaScript runs between reading and incrementing it. With 100 jobs of 100 ms, a limit of 10 takes about a second instead of ten. In production I'd use `p-limit` and choose the limit from what the database or the other API can take.
What happens with an unhandled rejection? :: Since Node.js 15 the default is to throw it as an uncaught exception, so the process prints the error and exits with code 1. I make sure every promise is awaited, returned or has a `catch`, and watch for the usual leaks: `await` in `forEach` and fire-and-forget calls. A global `unhandledRejection` handler is only for logging before exiting, not for carrying on.
Callbacks vs promises vs async/await? :: Callbacks pass an error-first function and nest badly, and an exception inside one is easy to lose. Promises represent a future value, chain, and combine with `all`, `allSettled` and `any`. `async`/`await` is syntax over promises that reads like sequential code and works with `try`/`catch`. The trap is accidentally running independent awaits one after another, so I start them together and await the combination.
Is EventEmitter asynchronous? :: No. `emit` calls each listener synchronously in the order they were added and returns only after all have run. A slow listener blocks the emitter, and an exception in a listener is thrown out of `emit`. An `'error'` event with no listener is thrown too, so I always add one. If a listener should run later, it can use `setImmediate` or `queueMicrotask` itself.
How do you add retries? :: Only for errors that may pass: timeouts, connection resets, 429 and 503, never a 400 or a validation error. I wait longer each time with random jitter so clients don't retry in sync, cap the attempts, respect `Retry-After`, and keep the whole thing inside the request's overall timeout. The operation must be safe to repeat, so for payments or writes I send an idempotency key.
#take
- Start independent work together, but with a limit.
- `Promise.all` stops waiting at the first failure; it doesn't stop the others.
- `return await` inside `try`, never `await` inside `forEach`.
- Unhandled rejections end the process; every outside call gets a timeout.
- `emit` is synchronous, and an unhandled `'error'` event is thrown.
#check
You send 200 independent emails and need to know which failed. Use… || Promise.all || *Promise.allSettled || Promise.race || Promise.any :: It reports each result and never rejects.
An emitter emits 'error' and nobody listens. What happens? || Nothing || A warning || *The error is thrown || It's emitted again :: Always add an error listener.
#cards
Timeout for fetch :: `AbortSignal.timeout(ms)`
Keep the original error :: `new Error(msg, { cause })`
Event as a promise :: `await once(emitter, 'name')`

@@ nd-streams | Streams, buffers and backpressure
#why
"How would you send a 5 GB file?" or "import a CSV with ten million rows?" separates people who've run Node in production from those who haven't. The answer is streams, the word interviewers wait for is **backpressure**, and the senior follow-up is what happens to memory and errors when one side is slower than the other.
#model
A stream moves data in chunks instead of loading it all, so memory depends on the chunk size, not the file size. Every stream has an internal buffer with a limit called the `highWaterMark`. Backpressure is the signal that travels backwards when a buffer is full: `write()` returns `false`, the reader pauses, and it resumes on the `drain` event. If you ignore that and keep writing, a fast source fills memory with data the slow destination hasn't taken yet. That's why I connect streams with `pipeline()` from `node:stream/promises`: it handles backpressure, and it destroys every stream and gives one error if any of them fails, which plain `.pipe()` doesn't.

**If they ask for an analogy:** emptying a pool with a hose instead of a bucket the size of the pool, with a hand on the tap that turns the water down when the drain is slow.

#body
### What it saves: measured

I sent a 404 MB file into a writable stream two ways on Node.js 22:

| Code | Peak memory (RSS) |
|---|---|
| `await readFile(path)`, then write the buffer | 444 MB |
| `pipeline(createReadStream(path), destination)` | 88 MB |

With `readFile`, ten users downloading that file at once would need over 4 GB. With a stream it stays flat, and the first bytes reach the client before the file is fully read.

```
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

app.get('/export', async (req, res) => {
  res.type('csv');
  await pipeline(createReadStream('export.csv'), res);
});
```

### Four kinds

| Type | Reads or writes | Example |
|---|---|---|
| Readable | You read from it | `fs.createReadStream`, an incoming request (`req`) |
| Writable | You write to it | `fs.createWriteStream`, a response (`res`) |
| Duplex | Both, independently | A TCP socket |
| Transform | Writes in, transformed data out | `zlib.createGzip()`, a CSV parser |

### Backpressure, step by step

```
const ok = writable.write(chunk);   // false = "my buffer is at highWaterMark, stop"
if (!ok) await once(writable, 'drain');
```

I made a writable with a 16 KB `highWaterMark` and wrote 4 KB chunks: `write()` returned `false` on the 4th chunk, with 16,384 bytes buffered, and `'drain'` fired once the buffer was empty. A `false` doesn't mean the chunk was lost. It was accepted; it means "don't send more yet".

Then I ignored the signal, piping a fast source into a writable that takes 1 ms per chunk:

| Code | After 1 second |
|---|---|
| `src.on('data', c => slow.write(c))` (ignores `false`) | 2,339 MB waiting in the writable's buffer |
| `pipeline(src, slow)` | 66 KB buffered, 65 MB RSS |

The first version is how Node processes get killed for running out of memory. In my first attempt without the 1 ms delay, the process was killed by the system before it could print anything.

### Use pipeline, not pipe

```
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

async function* upper(source) {
  for await (const chunk of source) yield chunk.toUpperCase();
}

await pipeline(createReadStream('in.txt', 'utf8'), upper, createGzip(), createWriteStream('out.gz'));
```

| | `.pipe()` | `pipeline()` |
|---|---|---|
| Backpressure | Yes | Yes |
| Error in any stream | Not forwarded; other streams stay open (file handles leak) | Forwarded, and **every** stream is destroyed |
| Result | Returns the destination | A promise you can `await` and `try`/`catch` |
| Async generators as steps | No | Yes |

`for await (const chunk of readable)` also respects backpressure: the next chunk isn't read until your loop body finishes.

### Buffers and text

A `Buffer` holds raw bytes outside the JavaScript heap, so large ones don't count toward `--max-old-space-size`. It's a subclass of `Uint8Array`.

Text in UTF-8 uses 1 to 4 bytes per character, and a chunk boundary can fall in the middle of one. The `€` sign is 3 bytes. When I split it 2 + 1 and called `toString()` on each part, I got `��`. Pass an encoding to the stream (`createReadStream(path, 'utf8')` or `setEncoding('utf8')`) or use a `StringDecoder`, which keeps the partial bytes until the rest arrives.

### Line by line, and into a database

```
import { open } from 'node:fs/promises';

const file = await open('access.log');
let errors = 0;
for await (const line of file.readLines()) {
  if (line.includes(' 500 ')) errors++;
}
```

For a big import, read rows as a stream, collect a batch of about 1,000, and `await` the insert before reading on. The `await` is your backpressure: a slow database slows down reading instead of filling memory.
#play Feel the backpressure
const sleep = ms => new Promise(r => setTimeout(r, ms));
// The browser has the same idea: web streams.
let made = 0;

const fast = new ReadableStream({
  pull(controller) {                       // called only when there's room
    made++;
    console.log('made   ' + made);
    controller.enqueue(made);
    if (made === 6) controller.close();
  },
}, { highWaterMark: 2 });

const slow = new WritableStream({
  async write(chunk) {
    await sleep(300);
    console.log('       wrote ' + chunk);
  },
}, { highWaterMark: 1 });

fast.pipeTo(slow).then(() => console.log('done'));
#playhtml
<p>The output is in the console.</p>
#pit
`readFile` for large files :: Memory grows with file size times users. A 404 MB file took 444 MB to send this way.
`.pipe()` without error handling :: An error in one stream leaves the others open. Use `pipeline`.
Ignoring the result of `write()` :: When the reader is faster, data piles up in memory. I saw 2.3 GB buffered after one second.
`toString()` on each chunk of text :: A multi-byte character split between chunks becomes `��`. Set an encoding.
Collecting all chunks in an array :: You've built `readFile` again.
#iq
What are streams and why use them? :: They move data in chunks, 64 KB by default for files, instead of loading it whole. Memory depends on the chunk size rather than the data size, and the first bytes go out before the last are read. Sending a 404 MB file with `readFile` peaked at 444 MB for me, with a stream at 88 MB. Files, HTTP requests and responses, sockets and compression are all streams in Node.
What is backpressure? :: It's the signal from a slow consumer to a fast producer to pause. A writable's `write()` returns `false` when its buffer reaches `highWaterMark`; the producer should stop and wait for `'drain'`. If it doesn't, the unwritten data piles up in memory until the process dies. `pipeline` and `for await` handle it for you, and in my test `pipeline` kept 66 KB buffered where ignoring it buffered 2.3 GB in a second.
`pipe` vs `pipeline`? :: Both connect streams and respect backpressure. The difference is errors: with `.pipe()` an error in one stream isn't forwarded and the others stay open, which leaks file handles and sockets. `pipeline` forwards the error, destroys every stream in the chain, and from `node:stream/promises` gives a promise I can await in a `try`. It also accepts async generators as transform steps.
What types of streams are there? :: Readable, which you read from, like `fs.createReadStream` or an incoming request. Writable, which you write to, like a file or the response. Duplex, which reads and writes independently, like a TCP socket. Transform, a duplex whose output is computed from its input, like gzip or a CSV parser. In modern code an async generator often replaces a hand-written Transform.
How would you import a CSV with ten million rows? :: Stream the file with an encoding set, parse it row by row with a streaming parser, validate each row, and collect batches of about a thousand. Then `await` a bulk insert per batch before reading more, so a slow database slows the reading instead of filling memory. I'd log bad rows to a separate file rather than fail the whole import, and make it resumable by recording the last committed row.
What is a Buffer? :: A fixed-length block of raw bytes, used for files, network data and binary formats. It's a subclass of `Uint8Array` and its memory lives outside the V8 heap. When it holds text, remember that one UTF-8 character can be up to 4 bytes, so decode across chunks with an encoding or a `StringDecoder`.
#take
- Streams keep memory flat: it depends on chunk size, not file size.
- `write()` returning `false` means wait for `'drain'`.
- Use `pipeline`, not `.pipe()`: it cleans up after errors.
- Set an encoding for text, or split characters turn into `��`.
- Batch database writes and `await` each batch.
#check
write() returns false. What should you do? || Retry the same chunk || Throw || *Wait for 'drain' before writing more || Ignore it :: The chunk was accepted, and the buffer is full.
A gzip stream in the middle of pipeline fails. The file streams… || stay open || *are destroyed || restart || finish normally :: pipeline cleans up all of them.
#cards
Connect streams safely :: `pipeline` from `node:stream/promises`
Event after a full buffer empties :: `drain`
Stream that changes data :: Transform

@@ nd-scale | Worker threads, cluster and child processes
#why
After "Node is single-threaded" comes "so how do you use all eight cores?". There are three tools with similar names, and the real question is which problem each one solves: CPU work inside a request, more requests per machine, or running another program. Senior rounds add what breaks when you go from one process to many.
#model
I start by asking what we're short of. If one request needs a lot of CPU, like resizing an image, I move that work off the event loop to a worker thread, which is a second V8 instance with its own event loop in the same process, so health checks and other requests keep answering. If we need more requests per machine, I run more processes, one per core, with `node:cluster`, a process manager or more containers behind a load balancer; they share nothing, so sessions and rate limits go to Redis. And if the job is another program, like `ffmpeg`, I start a child process with `execFile` or `spawn`, never a shell string built from user input.

**If they ask for an analogy:** worker threads are more hands in the same kitchen, cluster is more identical kitchens behind one door, and a child process is calling another company to do the job.

#body
### Why it matters: measured

I put `fib(40)`, about a second of CPU, behind `/fib` on a Node.js 22 server and called `/health` while it ran:

| Where `fib` ran | `/fib` took | `/health` during it |
|---|---|---|
| On the main thread | 1.09 s | **1.02 s**: it waited for `fib` to finish |
| In a worker thread | 1.34 s | **3 ms** |

The worker made that one request slightly slower (starting a worker cost about 64 ms in my test) but kept every other request fast. That's the trade you're making.

### Choosing the tool

| | Worker threads | Cluster or more processes | Child process |
|---|---|---|---|
| Solves | CPU-heavy work in a request | More HTTP throughput | Running another program |
| Memory | Own heap; can share a `SharedArrayBuffer` | Separate | Separate |
| Talks by | `postMessage` (copied or transferred) | Nothing shared; use Redis or a database | stdin/stdout, or IPC with `fork` |
| Cost to start | Tens of ms | Hundreds of ms | Depends on the program |
| Example | Image resize, PDF, big JSON | A web server on 8 cores | `ffmpeg`, `git`, a Python script |

Workers don't help with I/O. A database call already waits without using the thread, so moving it to a worker adds cost and gains nothing.

### A worker, and a pool

```
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url), { workerData: 40 });
  worker.on('message', n => console.log('fib(40) =', n));
  worker.on('error', err => console.error(err));
  console.log('the main thread is still free');
} else {
  const fib = n => (n < 2 ? n : fib(n - 1) + fib(n - 2));
  parentPort.postMessage(fib(workerData));
}
```

Starting a worker per request wastes that start-up time and can start hundreds at once under load. Keep a **pool** sized to the cores you can spare and queue jobs to it; `piscina` does this and adds timeouts and cancelling.

Messages are copied with the structured clone algorithm, so sending a 100 MB object copies 100 MB. An `ArrayBuffer` can be **transferred** instead: I transferred 8 MB and afterwards the sender's buffer had `byteLength` 0. A `SharedArrayBuffer` with `Atomics` is real shared memory, with the usual locking care.

### One process per core

`node:cluster` forks copies of your server that share one port; the primary process hands out connections. Today most teams run **one Node process per container** and let Kubernetes or a load balancer run several, because that also survives a broken machine and scales across machines, not just cores. Either way, set the container's CPU and memory to match.

### What breaks with several processes

Anything kept in memory is now per process:

| In memory | Symptom with 4 processes | Move it to |
|---|---|---|
| Sessions | Users signed out at random | Redis or the database |
| Rate-limit counters | Four times the limit | Redis |
| Cache | Four caches, different answers | Redis, or accept it with short lifetimes |
| WebSocket rooms | Messages reach only some users | Redis pub/sub or a broker |
| Scheduled jobs | The 9 AM email goes out four times | A lock, or a single scheduler process |
| Uploaded files on disk | Missing on the next request | Object storage (S3, GCS) |

### Child processes, safely

```
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const { stdout } = await promisify(execFile)('git', ['log', '-1', '--format=%s']);
```

| Function | Shell | Output | Use for |
|---|---|---|---|
| `execFile` | No | Buffered | A program with arguments, small output |
| `spawn` | No | Streamed | Large output, long-running programs |
| `exec` | **Yes** | Buffered | Only fixed commands, never user input |
| `fork` | No | IPC channel | Another Node script you talk to with messages |

I passed the name `x; echo INJECTED` to both. `exec('echo hello ' + name)` printed `hello x` and then `INJECTED`: the shell ran the second command. `execFile('echo', ['hello', name])` printed the name as plain text. That's command injection, and arguments as an array prevent it.
#pit
Worker threads for database calls :: That's I/O, which the event loop already handles. You add start-up and copying cost and gain nothing.
A new worker for each request :: Start-up costs tens of ms, and a traffic spike starts hundreds of threads. Use a pool.
Sending huge objects to a worker :: They're copied. Transfer `ArrayBuffer`s or send a file path instead.
Sessions or counters in memory with several processes :: Each process has its own copy. Users get signed out and limits multiply.
User input in `exec` :: The shell runs whatever it contains. Use `execFile` or `spawn` with an array.
#iq
Worker threads vs cluster? :: They solve different problems. Worker threads run JavaScript in parallel inside one process, for CPU-heavy work that would otherwise block the event loop, like resizing images. Cluster runs several copies of the whole server sharing a port, for more requests per machine. In my test a one-second calculation on the main thread made `/health` wait a second; in a worker it answered in 3 ms. Today I'd usually scale processes with containers rather than cluster.
How do you handle a CPU-heavy task in an API? :: If it takes milliseconds to a second, I run it in a worker thread pool like `piscina`, sized to the spare cores, so the event loop keeps serving other requests. If it takes longer, or must survive a restart, I put a job on a queue, answer 202 with a job id, and let separate worker processes do it, with the client polling or getting a webhook. I don't start a new worker per request.
How does Node use several cores? :: One Node process runs JavaScript on one main thread, so one core for your code. To use more I run more processes: with `node:cluster`, a process manager like PM2, or, most often now, more container replicas behind a load balancer. Inside a process, worker threads can use extra cores for CPU-heavy tasks, and libuv's thread pool uses a few for file and crypto work.
`spawn` vs `exec` vs `fork`? :: `spawn` starts a program with an argument array, no shell, and streams its output, so it suits large or long-running output. `exec` runs a command string through a shell and buffers the output, so it's only safe with fixed commands. `execFile` is like `exec` without the shell. `fork` starts another Node script with an IPC channel for `send` and `on('message')`.
What must you change to run several instances? :: Remove all in-memory state that must be shared: sessions, rate-limit counters, caches, WebSocket rooms and uploaded files go to Redis, a database or object storage. Scheduled jobs need a distributed lock or their own single process, or they run once per instance. I also make startup and shutdown clean so a load balancer can add and remove instances at any time.
Do worker threads share memory? :: Not by default. Each worker has its own V8 heap, and `postMessage` copies data with structured clone. An `ArrayBuffer` can be transferred instead of copied, which moves ownership and empties it on the sending side. For real shared memory there's `SharedArrayBuffer`, with `Atomics` to coordinate access safely.
#take
- Workers for CPU inside a request; processes for more requests.
- Keep a pool of workers; don't start one per request.
- Messages are copied; transfer buffers when they're big.
- With several processes, shared state moves out of memory.
- Pass arguments as an array, never through a shell.
#check
Resizing an image takes 300 ms of CPU in a request handler. Best fix? || More async/await || *A worker thread pool || A larger thread pool size || setTimeout :: It moves the calculation off the main thread.
After scaling to four instances, rate limiting lets through four times as many requests. Why? || The load balancer is broken || *Each instance counts in its own memory || Redis is slow || Cluster needs sticky sessions :: Share the counter.
#cards
Worker pool library :: `piscina`
Safe way to run a program with arguments :: `execFile` or `spawn` with an array
Answer for a long job :: 202 Accepted with a job id

@@ nd-express | HTTP servers: Express, Fastify and NestJS | viz=ndmw
#why
Nearly every Node job has an Express or NestJS codebase. Middleware order, error handling and "which framework would you choose?" come up every time.
#model
Middleware is an **airport**. Every passenger passes the same desks in the same order: check-in, security, passport control. Any desk can send you home. Put security after the gate, and it's useless.
#body
### Middleware

```
import express from 'express';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const app = express();
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(req.method, req.path, res.statusCode, Math.round(performance.now() - start) + 'ms'));
  next();
});

const orders = new Map([['1', { id: '1', total: 250 }]]);

app.get('/orders/:id', async (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
});

app.use((req, res) => res.status(404).json({ error: 'No such route' }));

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message });
});
```

- Middleware runs **in the order you register it**. Body parsing comes before the routes, and errors come last.
- Each one either answers or calls `next()`. If it does neither, the request hangs.
- An error handler is recognised by its **four parameters**.
- In **Express 5**, a rejected async handler goes to the error handler automatically. In Express 4 you had to catch it and call `next(err)`.

### Which framework?

| | Express | Fastify | NestJS |
|---|---|---|---|
| Style | Minimal | Minimal, with plugins | Complete structure: modules, DI, decorators |
| Validation | Add your own | JSON schema built in | Pipes with classes |
| Speed | Enough for most | Faster | Depends on the layer below |
| Good for | Small APIs, existing apps | New, performance-minded APIs | Large teams that want rules |

NestJS runs **on top of** Express or Fastify. The database is usually much slower than any of the three.

### Layers

Route, then controller, then service, then repository. The controller reads the request and writes the response. The **service** has the business rules and knows nothing about HTTP, so a job or a test can call it too.
#pit
Error handler before the routes :: It never receives their errors. Register it last.
Sending two responses :: "Headers already sent" means a `return` is missing after `res.json()`.
Showing `err.stack` to users :: It reveals paths and libraries. Log it, and send a short message.
Business rules in route handlers :: You can't reuse or test them without HTTP.
#iq
What is middleware? :: A function that gets the request, the response and `next`. It can read or change them, end the request or pass it on. Logging, auth, body parsing and error handling are all middleware.
How do you handle errors in Express? :: Throw errors with a status, and have one error middleware with four parameters at the end. It logs server errors and sends a safe message. Express 5 forwards rejected promises by itself.
Express vs Fastify vs NestJS? :: Express is the simplest and best known. Fastify is faster with schema validation and typed plugins. NestJS adds structure and dependency injection. I choose by team size and existing code, not by benchmarks.
What happens if a middleware doesn't call `next()`? :: If it also doesn't answer, the request hangs until it times out.
How would you structure an Express app? :: By feature, with routes, a service and data access in each. Controllers stay thin, and services don't know about HTTP. The app is exported without `listen`, so tests can use it.
How does NestJS process a request? :: Middleware, guards for access, interceptors, pipes for validation, then the controller. On the way back interceptors run again, and exception filters handle errors.
#take
- Order decides what middleware does.
- Answer or call `next()`.
- One error handler at the end, with four parameters.
- Services don't know about HTTP.
- The framework is rarely the bottleneck.
#check
An async Express 4 handler throws, and the request hangs. Why? || JSON parsing failed || *Express 4 doesn't catch rejected promises || next was called twice || The port is busy :: Express 5 fixed this.
Where do you register the error middleware? || First || Before body parsing || *After all routes || In each route :: Errors travel forward through the chain.
#cards
Mark of an Express error handler :: Four parameters: `err, req, res, next`
NestJS step for validation :: Pipes
NestJS step for access :: Guards

@@ nd-rest | REST API design and validation
#why
"Design the API for an online shop" is a standard task. Interviewers check names, status codes, pagination, and what happens when a client sends the same payment twice.
#model
An API is a **restaurant menu**. Dishes have clear names, prices don't change without notice, and ordering twice by mistake shouldn't mean paying twice.
#body
### Names and methods

| Request | Meaning | Success |
|---|---|---|
| `GET /orders?status=paid` | List | 200 |
| `POST /orders` | Create | 201 with a `Location` header |
| `GET /orders/7` | Read one | 200 |
| `PATCH /orders/7` | Change some fields | 200 |
| `PUT /orders/7` | Replace it | 200 |
| `DELETE /orders/7` | Delete | 204 |
| `POST /orders/7/refunds` | An action, as its own resource | 201 |

`GET`, `PUT` and `DELETE` are **idempotent**: repeating them leaves the same state. `POST` isn't.

### Status codes people mix up

- **400** the request is malformed, **422** it's well formed but the values are wrong
- **401** not signed in, **403** signed in but not allowed
- **404** not found, also used to hide something a user mustn't know about
- **409** conflict with the current state, **429** too many requests
- **500** our bug, **502**, **503** and **504** a problem behind or in front of us

### Check everything that comes in

```
import { z } from 'zod';

const NewOrder = z.strictObject({
  items: z.array(z.object({ sku: z.string().min(1), qty: z.int().min(1).max(99) })).min(1),
  note: z.string().max(500).optional(),
});

export function parseOrder(body) {
  const result = NewOrder.safeParse(body);
  if (result.success) return { order: result.data };
  return { status: 422, errors: z.flattenError(result.error).fieldErrors };
}
```

Prices, roles and user ids never come from the client. Look them up on the server.

### Pagination

| | Offset: `?page=3` | Cursor: `?after=abc` |
|---|---|---|
| Jump to a page | Yes | No |
| Speed on page 5,000 | Slow, the database reads and skips all rows before it | Fast with an index |
| New rows while reading | Items repeat or go missing | Stable |

Use a cursor for feeds and large tables. Sort by something unique, such as `(created_at, id)`.

### The same request twice

A client sends a payment, the network drops, and it tries again. Let it send an `Idempotency-Key`. The server stores the key with the result, and for a repeat it returns the **stored answer** instead of charging again. A unique index on the key covers two requests at the same moment.

### Changing an API

Adding a field is safe. Removing or renaming one isn't. Add the new one, keep the old one for a while, and use a new version such as `/v2` only for changes you can't avoid.
#pit
200 with `{ "error": … }` :: Clients, caches and monitoring think it worked. Use the right status.
Verbs in URLs, such as `/getOrders` :: The method is the verb. Use nouns.
A list without a limit :: One call can read the whole table. Set a default and a maximum.
Returning database rows directly :: A new column such as `password_hash` becomes public. Choose the fields.
#iq
What makes an API RESTful? :: Resources with URLs, standard methods and status codes, stateless requests, and responses that can be cached. Most APIs follow these points without the hypermedia part.
PUT vs PATCH vs POST? :: PUT replaces a resource and can be repeated. PATCH changes some fields. POST creates something or starts an action, and repeating it may create a second one.
401 vs 403? :: 401 means we don't know who you are, so sign in. 403 means we know, and you aren't allowed.
How do you make a payment endpoint safe to retry? :: With an idempotency key from the client, stored with a unique constraint together with the result. A repeat returns the first result.
Offset vs cursor pagination? :: Offset is simple and allows page numbers but gets slower and can skip rows. Cursor pagination continues after the last item, stays fast and stable, and can't jump.
REST vs GraphQL vs gRPC? :: REST is simple, cacheable and good for public APIs. GraphQL lets clients choose fields, at the cost of caching and query limits. gRPC is fast and typed, for communication between services.
#take
- Nouns in URLs, verbs in methods.
- Use status codes precisely.
- Validate input, and never trust prices or ids.
- Cursor pagination for large lists.
- Idempotency keys for anything that costs money.
#check
A signed-in user opens another user's invoice. The status code? || 401 || *403 or 404 || 400 || 409 :: They're known but not allowed. 404 also hides that it exists.
Which request is NOT idempotent? || GET || PUT || DELETE || *POST :: Repeating it may create a second item.
#cards
Created successfully :: 201 with `Location`
Too many requests :: 429, ideally with `Retry-After`
Safe retry of a POST :: `Idempotency-Key`

@@ nd-auth | Authentication: passwords, sessions and JWT
#why
Auth comes up in every backend round because mistakes are expensive and public. Expect "how do you store passwords?", "sessions or JWT?" and "how do you sign someone out?". A senior answer gives the **reason** behind each choice: why a hash must be slow, why a JWT can't be taken back, and why most security holes are about authorisation, not login.
#model
I keep two questions apart. Authentication is "who is this?": I check it once at login with a slow password hash, then remember it with a session id or a token. Authorisation is "may this person do this to this object?", and I check it on every request, including that the object belongs to them. The big design choice is how to remember the login. A server session is just a random id in an `HttpOnly` cookie, and I can revoke it any time by deleting it. A JWT carries the claims and a signature, so any service can verify it without a lookup, but I can't take it back before it expires, so I keep access tokens short and pair them with a refresh token.

**If they ask for an analogy:** a session is a coat-check ticket, and the coat stays with us. A JWT is a passport: anyone can check the stamp, but you can't take it back once issued.

#body
### Passwords: slow on purpose

If your database leaks, attackers guess passwords offline, as fast as their hardware allows. A plain SHA-256 is built to be fast: on one CPU core in my test it did **582,952 hashes a second**, and graphics cards do far more. A password hash is built to be slow and memory-hungry, so each guess is expensive.

```
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const OPTIONS = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

export async function hash(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, OPTIONS);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verify(password, stored) {
  const [salt, key] = stored.split(':').map(part => Buffer.from(part, 'hex'));
  return timingSafeEqual(key, await derive(password, salt, 64, OPTIONS));
}
```

With these settings one hash took **382 ms** on my machine, and hashing the same password twice gave two different results because of the random **salt**. The salt makes equal passwords look different and makes precomputed tables useless. `timingSafeEqual` compares in constant time, so the response time doesn't reveal how many bytes matched.

| Algorithm | OWASP's guidance | Note |
|---|---|---|
| **Argon2id** | First choice; at least 19 MiB memory, 2 iterations | Needs a package such as `argon2` |
| scrypt | When Argon2id isn't available; N=2^17, r=8, p=1 | Built into `node:crypto` |
| bcrypt | Legacy systems; cost 10 or more | Only the first 72 bytes of the password count |
| SHA-256, MD5 | Never for passwords | Fast is the problem |

`scrypt` runs on libuv's thread pool, which has 4 threads by default. Four logins at once can use all of them and delay file and DNS work in the same process. Rate-limit the login route, and raise `UV_THREADPOOL_SIZE` if logins are frequent.

### Session or JWT

| | Server session | JWT |
|---|---|---|
| Where the state lives | Server, usually Redis | Inside the token, on the client |
| Each request | Look up the session id | Verify the signature, no lookup |
| Sign out or ban now | Delete the session | Hard: wait for expiry, or add a blocklist lookup |
| Size | A short random id | Often 500+ bytes on every request |
| Good for | Browser apps on your own domain | Short-lived access between services, third-party APIs |

For a normal web app, a random session id in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie is the simplest safe answer. `HttpOnly` means page scripts can't read it, so an XSS bug can't steal it.

### If you use JWT

A JWT is **signed, not encrypted**. I decoded a sample token's payload with plain base64 and got `{"sub":"42","email":"asha@example.com","role":"admin",...}`. Anyone holding the token can read it, so keep personal data out.

Verify it strictly, with a maintained library such as `jose`:

```
const { payload } = await jwtVerify(token, key, {
  algorithms: ['HS256'],                 // fix the algorithm; never trust the header's choice
  issuer: 'https://auth.example.com',
  audience: 'orders-api',
});
```

In my test with `jose` 6, a valid token passed; the same token checked against another audience failed with `ERR_JWT_CLAIM_VALIDATION_FAILED`; an expired one failed with `ERR_JWT_EXPIRED`; and a forged token with `"alg":"none"` was refused with `ERR_JOSE_ALG_NOT_ALLOWED`.

The usual setup:

- **Access token**: short-lived, 5 to 15 minutes, sent with each request.
- **Refresh token**: long-lived, stored on the server (or its hash), sent only to the refresh endpoint, and **rotated** on each use. If an already-used refresh token comes back, it was stolen: revoke that user's whole token family.

### OAuth and OpenID Connect

OAuth 2 lets an app **act for** a user at another service ("let this app read my calendar"). OpenID Connect adds **who** the user is, as a signed ID token. "Sign in with Google" is OpenID Connect. Use the authorization code flow with PKCE, check the ID token's signature, issuer, audience and nonce, and then start **your own** session.

### Authorisation: the hole found most often

```
// checks the login, not the owner: any signed-in user can read invoice 8
const invoice = await db.query('SELECT * FROM invoices WHERE id = $1', [id]);

// the owner is part of the query
const invoice = await db.query('SELECT * FROM invoices WHERE id = $1 AND user_id = $2', [id, req.user.id]);
```

This is called IDOR or broken object-level authorisation, and it's at the top of the OWASP API Security list. Return 404 rather than 403 for someone else's object, so you don't confirm it exists.
#pit
SHA-256 for passwords :: One CPU core did over half a million a second in my test. Use Argon2id, scrypt or bcrypt.
Personal data in a JWT :: The payload is only base64. Everyone who has the token can read it.
Trusting the token's `alg` header :: Fix the allowed algorithms when verifying, or a forged token may pass.
"No account with this email" :: It tells an attacker who has an account. Use one message for both cases.
No rate limit on login :: Guessing becomes cheap, and slow hashes can tie up the thread pool. Limit by account and by IP address.
#iq
How do you store passwords? :: With a slow, salted password hash: Argon2id first, or scrypt or bcrypt. Each password gets its own random salt, so equal passwords hash differently and precomputed tables don't work. The slowness is the point: a fast hash like SHA-256 lets an attacker try hundreds of thousands of guesses a second per core after a leak. I verify by hashing the attempt with the stored salt and comparing with `timingSafeEqual`, and I raise the cost over time, rehashing at the next login.
Sessions vs JWT? :: A session keeps the state on the server and sends only a random id, usually in an `HttpOnly` cookie, so I can sign someone out or ban them instantly by deleting it. A JWT carries the claims and is checked by signature without a lookup, which suits service-to-service calls, but it can't be withdrawn before it expires. For a browser app I default to sessions; for APIs between services, short-lived JWTs.
How do you sign out a user who has a JWT? :: I delete or revoke their refresh token on the server, so no new access tokens are issued, and let the short access token, 5 to 15 minutes, run out. If logout must be immediate, for example after a password change, I keep a blocklist of token ids until they expire, or a token version per user that the token must match. Both bring back a lookup on each request, which is the trade-off.
Authentication vs authorisation? :: Authentication establishes who you are, like logging in or verifying a token. Authorisation decides whether that identity may do this action on this particular object. Both run on every request. Most real breaches are authorisation bugs: a route checks that the user is logged in but not that the invoice belongs to them. I put the owner into the query itself.
What is the purpose of a refresh token? :: It lets access tokens be short-lived, so a stolen access token is only useful for minutes, while the user stays signed in. The refresh token is sent only to the token endpoint, stored on the server so it can be revoked, and rotated on every use. If an old refresh token is ever reused, that means it was stolen, so I revoke the whole family and force a new login.
How does "Sign in with Google" work? :: It's OpenID Connect with the authorization code flow and PKCE. My app sends the browser to Google with a code challenge; Google redirects back with a short-lived code; my server exchanges it, plus the code verifier, for tokens. I verify the ID token's signature, issuer, audience and nonce, read the user's id from `sub`, and then create my own session. I don't keep using Google's tokens as my session.
#take
- Password hashes are slow and salted on purpose; Argon2id first.
- Sessions are the simple default for browser apps.
- A JWT is readable by anyone and hard to withdraw; keep it short-lived.
- Fix the algorithm, issuer and audience when verifying.
- Check the owner of every object, in the query.
#check
What does a salt protect against? || Stolen cookies || *Ready-made hash tables and equal hashes || SQL injection || Slow logins :: The same password gets a different hash each time.
Where is the safest place for a web session id? || localStorage || The URL || *An HttpOnly, Secure cookie || A global variable :: Scripts can't read it.
#cards
Recommended password hash :: Argon2id
Compare secrets without leaking time :: `timingSafeEqual`
A JWT is signed, not… :: Encrypted

@@ nd-db | Databases: pools, transactions and N+1
#why
Most slow or buggy APIs have a database problem behind them: too many connections, a race between two requests, 51 queries where 2 would do, or a missing index. Interviewers ask about pools, transactions, isolation, N+1 and indexes whichever ORM you use, and senior rounds expect you to explain **why** each one goes wrong, not just name the fix.
#model
I keep three ideas apart. A connection is an expensive session with the database, so I keep a small pool open and lend connections out, and the total across all app instances has to fit under the server's connection limit. A transaction groups statements so they all commit or all roll back, and its isolation level decides what concurrent transactions can see of each other, which is where lost updates and deadlocks come from. An index is a sorted copy of some columns that lets the database jump to the rows instead of reading the whole table, at the cost of slower writes. Most slow-database problems I've seen are one of these three: the pool, a transaction held too long, or a missing index.

**If they ask for an analogy:** an index is the index at the back of a book, and a transaction is a sealed envelope: everything inside arrives, or nothing does.

#body
### Connection pools: why, and how big

Opening a PostgreSQL connection costs a TCP and often TLS handshake, authentication and a new server process (several MB of memory each). So you open a few, keep them, and borrow one per query.

```
import { Pool } from 'pg';

const pool = new Pool({
  max: 10,                          // node-postgres' default
  idleTimeoutMillis: 30_000,        // close connections idle this long
  connectionTimeoutMillis: 2_000,   // fail fast instead of waiting forever for a free one
});

const { rows } = await pool.query('SELECT id, name FROM users WHERE email = $1', [email]);
```

`$1` sends the value separately from the SQL text, so it can never change the query. That's what **prevents SQL injection**. Never build SQL by joining strings.

Bigger isn't better. The database runs one process per connection, and past a point they just fight over CPU and locks. The real limit is the **sum across all instances**: 10 instances × `max: 20` = 200 connections, and PostgreSQL's `max_connections` is **100** by default (I checked on PostgreSQL 16). Leave room for migrations and admin tools. With autoscaling or serverless, keep `max` small and put a pooler such as **PgBouncer** or RDS Proxy in front.

### Transactions, and the race they prevent

First, the bug. Two requests each try to spend 80 from a balance of 100 by reading first and writing later:

```
const { rows } = await c.query('SELECT balance FROM accounts WHERE id = 1');
if (rows[0].balance >= amount)
  await c.query('UPDATE accounts SET balance = $1 WHERE id = 1', [rows[0].balance - amount]);
```

I ran two of these at the same time against PostgreSQL 16: **both returned ok, and the balance ended at 20**. 160 was spent but only 80 was taken. A transaction alone doesn't fix it: at the default isolation level both reads see 100.

The fix is to put the check **inside** the write, so the database does it atomically:

```
async function transfer(from, to, amount) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rowCount } = await client.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1', [amount, from]);
    if (rowCount === 0) throw new Error('Not enough money');
    await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, to]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

Run twice at once, this gave `ok` and `Not enough money`, with balances 20 and 80. The second `UPDATE` waits for the first one's row lock, then re-checks `balance >= 80` against the new value.

Every statement of a transaction must use the **same** `client`. `pool.query` may pick a different connection each time, so a `BEGIN` on one and an `UPDATE` on another isn't a transaction at all.

| Need | Use |
|---|---|
| A check on the same row you change | Put the condition in the `UPDATE … WHERE`, then check `rowCount` |
| Logic between read and write | `SELECT … FOR UPDATE` inside the transaction, to lock the row |
| Conflicts are rare, you don't want to hold locks | Optimistic locking: a `version` column and `WHERE version = $n` |

### Isolation levels

PostgreSQL's default is **Read Committed**: each statement sees data committed before **that statement** started. Two `SELECT`s in one transaction can return different results.

| Level | Prevents | Cost |
|---|---|---|
| Read Committed (default) | Dirty reads | Non-repeatable reads and lost updates still possible |
| Repeatable Read | Also non-repeatable and, in PostgreSQL, phantom reads | Can fail with a serialization error |
| Serializable | All anomalies: the result matches some one-at-a-time order | More serialization errors under contention |

At Repeatable Read and Serializable, PostgreSQL aborts a conflicting transaction with SQLSTATE **40001**. The docs say to **retry the whole transaction**, including the logic that chose the values, so wrap it in a retry loop.

### Deadlocks

Request A updates account 1 then 2. Request B updates account 2 then 1. Each holds one lock and waits for the other. I reproduced it: PostgreSQL detected it after about a second, aborted one with `40P01 deadlock detected`, and let the other finish. Prevent it by always locking rows **in the same order** (for example by id), keep transactions short, and retry on `40P01`.

### The N+1 problem

```
const { rows: orders } = await pool.query('SELECT id, customer_id FROM orders LIMIT 50');
for (const o of orders)
  await pool.query('SELECT name FROM customers WHERE id = $1', [o.customer_id]);   // 50 more
```

That ran **51** queries. Each is fast, but 51 network round trips add up, and under load they hold pool connections. Load all customers at once instead:

```
const ids = [...new Set(orders.map(o => o.customer_id))];
const { rows: customers } = await pool.query('SELECT id, name FROM customers WHERE id = ANY($1)', [ids]);
const byId = new Map(customers.map(c => [c.id, c]));
```

That's **2** queries, or 1 with a `JOIN`. In ORMs use `include` (Prisma, Sequelize), `with` (Drizzle) or `relations` (TypeORM). In GraphQL resolvers use DataLoader, which batches the ids of one tick into one query. To catch it, log the number of queries per request.

### Indexes, and why column order matters

Most indexes are B-trees sorted by their columns **in order**. An index on `(status, created_at)` is sorted by status first, then by date inside each status, like a phone book sorted by surname then first name.

I filled a table with 200,000 orders and indexed `(status, created_at)`:

| Query | Plan | Time |
|---|---|---|
| `WHERE status = 'paid' AND created_at > now() - interval '1 hour'` | Index scan on `orders_status_created` | 0.06 ms |
| `WHERE created_at > now() - interval '1 hour'` | Parallel sequential scan of the whole table | 13.5 ms |

Without the leading column the index can't be used, just as a phone book can't find everyone called "Asha" quickly.

- Index columns you filter, join or sort by. Put equality columns first, range columns last.
- Each index slows writes and takes disk, so don't index every column.
- Run `EXPLAIN ANALYZE` to see the real plan and time instead of guessing.

### ORM, query builder or SQL

| | Prisma, TypeORM | Drizzle, Kysely | `pg` |
|---|---|---|---|
| Comfort and type safety | High | High | Low |
| Control over the SQL | Less | High | Full |
| Risk of hidden N+1 | Higher | Lower | You write each query |

Change the schema with **migrations** in version control. On a live system, rename a column in steps: add the new column, write to both, copy old data, switch reads, then drop the old one.
#pit
Forgetting `client.release()` :: The pool runs dry and every request waits until `connectionTimeoutMillis`. Always release in `finally`.
`BEGIN` with `pool.query` :: Each call may use a different connection, so the statements aren't in one transaction. Use one `client` from `pool.connect()`.
Read the balance, then write a new value :: Two requests both pass the check and one update is lost. Put the condition in the `UPDATE`, or lock with `FOR UPDATE`.
Calling another API inside a transaction :: Locks are held while you wait on the network. Do it before or after.
Money as a JavaScript number :: `0.1 + 0.2` is `0.30000000000000004`. Store whole paise or cents, or `numeric`, which `pg` returns as a string on purpose.
An index on every column :: Each write must update all of them. Index what your queries filter and sort by.
#iq
What is the N+1 query problem? :: Loading a list with one query, then running one more query per row for related data: 50 orders and 50 customer lookups is 51 queries. Each is fast, but the round trips add up and hold pool connections. I fix it with a `JOIN`, or one `WHERE id = ANY($1)` query and a `Map`, or the ORM's `include`, and DataLoader in GraphQL. I find it by logging queries per request or in APM traces.
What are the ACID properties? :: Atomicity: all statements of a transaction commit or none do. Consistency: constraints like foreign keys and checks hold before and after. Isolation: concurrent transactions don't see each other's partial work, to a degree set by the isolation level; PostgreSQL defaults to Read Committed. Durability: once committed, data survives a crash, because it's in the write-ahead log. In practice isolation is the one with trade-offs, since stricter levels mean more retries.
How do you prevent SQL injection? :: Pass values as parameters (`$1`, `$2`) so the driver sends them separately and they can never become SQL. ORMs do this for you, but their raw query helpers need the same care. Table and column names can't be parameters, so I check them against a fixed list before building the query. Least-privilege database users limit the damage if something slips through.
How do you find and fix a slow query? :: First find it: the slow query log, `pg_stat_statements` or an APM trace. Then run `EXPLAIN ANALYZE` and look for sequential scans on big tables, row estimates far from actual rows, and sorts or joins that spill. Fixes in order: add or reorder an index, rewrite the query to read less, fix an N+1, and only then cache. I re-run `EXPLAIN ANALYZE` to confirm the plan changed.
SQL or NoSQL? :: I start with a relational database because I get transactions, joins, constraints and flexible queries. A document store fits data that's always read and written as one whole and whose shape varies, like product catalogues. Redis fits caches, counters, rate limits and queues. The deciding question is how the data is read and what must stay consistent, not which is faster in general.
How do you handle two users editing the same record? :: With optimistic locking: a `version` column, and `UPDATE … SET …, version = version + 1 WHERE id = $1 AND version = $2`. If `rowCount` is 0, someone saved first, so I return 409 Conflict and the client reloads. It holds no locks while the user is editing. If conflicts are frequent and short, `SELECT … FOR UPDATE` inside a transaction is the pessimistic alternative.
#take
- Keep pools small; the total across all instances must fit under `max_connections`.
- One `client` per transaction, released in `finally`.
- Put the check inside the `UPDATE`, or lock the row, or two requests can both pass it.
- Read Committed is the default; retry the whole transaction on 40001 and 40P01.
- In a composite index the leading column decides whether it can be used.
#check
A page with 100 comments runs 101 queries. The problem? || Missing pool || *N+1 || A deadlock || No transaction :: One query for the list and one for each author.
An index on (country, city) helps least with… || WHERE country = 'IN' || WHERE country = 'IN' AND city = 'Pune' || *WHERE city = 'Pune' || ORDER BY country :: The leading column is missing, so the sorted order can't be used.
#cards
Give a connection back :: `client.release()` in `finally`
See how a query really runs :: `EXPLAIN ANALYZE`
Optimistic locking uses… :: A version column in the `WHERE`

@@ nd-cache | Caching, queues and rate limiting
#why
"What do you do when the database can't keep up?" is a typical senior question. Caching, queues and rate limits are the three answers, and each brings its own failure modes: stale data, a stampede when a hot key expires, jobs that run twice, limits that multiply with every new server. Interviewers want the trade-offs, not just the names.
#model
I pick the tool by how it moves load. A cache answers repeated reads from memory, usually Redis, so the database sees fewer of them; I trade freshness for speed, so I decide the expiry and how to invalidate on writes, and I protect hot keys against a stampede when they expire. A queue takes work the user doesn't need to wait for, like emails or reports, and runs it later at a steady pace in separate workers, with retries; I trade immediacy for smoothness, so tasks must be safe to run twice. A rate limit refuses excess requests at the door, so one client can't take everyone's capacity, and with several processes the counter has to live in Redis.

**If they ask for an analogy:** a cache is the notes on your desk, a queue is a ticket machine, and a rate limit is the doorman.

#body
### Cache-aside

```
async function getProduct(id) {
  const key = `product:${id}`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);

  const product = await db.product(id);
  await redis.set(key, JSON.stringify(product), { EX: 300 + Math.floor(Math.random() * 60) });
  return product;
}

async function updateProduct(id, changes) {
  await db.updateProduct(id, changes);
  await redis.del(`product:${id}`);          // delete, don't write the new value
}
```

I ran this against Redis 7 with the `redis` package: two reads made **1** database call and the key had a lifetime of 310 seconds; after the update deleted it, the next read went to the database again.

Why delete instead of writing the new value? Two updates at the same time can finish their database writes in one order and their cache writes in the other, leaving the **older** value in the cache until it expires. Deleting has no order to get wrong: the next read loads whatever the database has now.

### What goes wrong

| Problem | What happens | Answer |
|---|---|---|
| Stale data | Users see old values | Delete on change, plus a short lifetime as a safety net |
| Stampede | A hot key expires; every request misses at once and hits the database | Let one request load it; the others wait for that result |
| Synchronised expiry | Keys set together expire together: a sudden spike | Add a random part to the lifetime, as above |
| Cache is down | Every call waits for a timeout | Short timeout, then read the database; don't fail the request |
| Personal data shared | One user sees another's data | The user id belongs in the key, or don't cache it |

The stampede, measured: I fired 1,000 concurrent requests at a cold key. Plain cache-aside made **1,000** database calls. With a "single-flight" map, where later requests await the promise the first one started, it made **1**:

```
const inflight = new Map();

async function getProductOnce(id) {
  const key = `product:${id}`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);
  if (!inflight.has(key)) {
    inflight.set(key, getProduct(id).finally(() => inflight.delete(key)));
  }
  return inflight.get(key);
}
```

That protects one process. Across many servers, take a short Redis lock (`SET key value NX PX 5000`) so only one loads, or refresh hot keys shortly before they expire.

Cache what's read often, changes rarely, and may be a little old. Measure first: a cache in front of a query that's missing an index hides the real problem.

### Queues

Anything the user doesn't need to wait for goes into a queue: emails, PDFs, image processing, webhooks to other systems. The request saves the job and answers at once, often with 202 and a job id. Worker processes take jobs at their own pace and retry failures.

| | Good for |
|---|---|
| BullMQ (Redis) | The usual choice in Node apps: retries, delays, schedules |
| RabbitMQ, SQS | Separate services, more delivery options |
| Kafka | A durable log of events that many consumers read, high volume |

Most queues deliver **at least once**. If a worker sends the email and crashes before it acknowledges the job, the job comes back and the email goes out twice. So make jobs **idempotent**: record "email 123 sent" in the database with a unique key, and check it before acting.

A job that keeps failing after its retries goes to a **dead letter queue**, where someone looks at it, instead of retrying forever.

### Rate limiting

| Method | Idea | Weakness |
|---|---|---|
| Fixed window | Count per minute, reset at the start of each minute | Allows double the limit around the reset |
| Sliding window | Count the last 60 seconds | More bookkeeping |
| Token bucket | Tokens refill steadily; each request takes one | The usual choice: allows short bursts, limits the average |

The fixed-window weakness, measured: with a limit of 100 a minute, I sent 150 requests just before the minute changed and 150 just after. **200** got through in about a second.

```
async function allow(userId, limit = 100, windowSec = 60) {
  const key = `rl:${userId}:${Math.floor(Date.now() / 1000 / windowSec)}`;
  const [count] = await redis.multi().incr(key).expire(key, windowSec).exec();
  return count <= limit;
}
```

With a limit of 5, seven calls gave `ok ok ok ok ok 429 429`. The counter lives in Redis, so every server instance shares it. Answer refused requests with **429** and a `Retry-After` header. Limit by user or API key, and by IP address for people who aren't signed in.
#play A token bucket
class TokenBucket {
  constructor(size, perSecond) {
    Object.assign(this, { size, perSecond, tokens: size, last: performance.now() });
  }
  take() {
    const now = performance.now();
    this.tokens = Math.min(this.size, this.tokens + (now - this.last) / 1000 * this.perSecond);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens--;
    return true;
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const bucket = new TokenBucket(5, 2);   // bursts of 5, then 2 per second

(async () => {
  let line = '';
  for (let i = 0; i < 8; i++) line += bucket.take() ? ' ok' : ' 429';
  console.log('8 at once:      ', line);
  await sleep(1000);
  line = '';
  for (let i = 0; i < 4; i++) line += bucket.take() ? ' ok' : ' 429';
  console.log('one second later:', line);
})();
#playhtml
<p>The output is in the console.</p>
#pit
Caching before measuring :: You add a second source of truth and may hide a missing index.
Writing the new value into the cache on update :: Two updates can land in the wrong order and leave the old value. Delete the key.
No lifetime on keys :: Memory fills up, and mistakes stay forever.
Jobs that aren't safe to repeat :: At-least-once delivery means a retry sends the invoice twice.
A rate limit in process memory :: With four instances it's four times as high. Count in Redis.
#iq
How do you add caching to an API? :: I measure first, to be sure the slow part isn't a missing index. Then cache-aside for the hot reads: look in Redis, on a miss read the database and store it with a lifetime plus some randomness. On writes I delete the key rather than overwrite it, and if Redis is down I fall back to the database with a short timeout. For public responses I also set HTTP cache headers so a CDN can help.
How do you keep a cache correct? :: Delete the key after a successful database write, because writing the new value can race with another update and leave the older one behind. Keep lifetimes short as a safety net for anything I missed. Put a version in the key when the stored format changes, so old entries are ignored. And agree with the product team how stale each kind of data may be, because a perfectly fresh cache is just a slower database.
What is a cache stampede? :: A hot key expires and many concurrent requests all miss, so they all hit the database at once, sometimes taking it down. In my test, 1,000 requests on a cold key made 1,000 database calls; with single-flight, where later requests await the first request's promise, it was 1. Across servers I'd use a short Redis lock so only one loads, or refresh hot keys shortly before they expire, and add random jitter to lifetimes.
When do you use a queue? :: When the user doesn't need the result to continue, like emails, PDFs or image processing; when work arrives in peaks that the system should absorb; or when it calls a slow or unreliable service that needs retries. The request stores the job and answers right away, and workers process it at a steady rate. I make jobs idempotent and send repeated failures to a dead letter queue.
How does a token bucket work? :: A bucket holds up to N tokens and refills at a steady rate, say 2 per second. Each request takes a token; with none left it's refused with 429 and `Retry-After`. A full bucket allows a short burst of N, but over time the average can't exceed the refill rate. It avoids the fixed-window problem, where a limit of 100 a minute let 200 through around the minute change in my test. The state lives in Redis so all instances share it.
What does at-least-once delivery mean for your code? :: A job can be delivered more than once, for example if a worker crashes after doing the work but before acknowledging it. So the handler must be idempotent: give each job a unique id, record in the database that the effect happened, inside the same transaction where possible, and check that record before acting. For calls to outside services I pass an idempotency key so they deduplicate too.
#take
- Cache-aside: read through, delete on change, lifetime with jitter.
- Guard hot keys against stampedes with single-flight or a lock.
- Queue what the user needn't wait for; jobs must be safe to run twice.
- Token bucket beats fixed window; return 429 with `Retry-After`.
- Shared counters and caches live in Redis, not process memory.
#check
After updating a product, the cache should… || be left alone || *have its key deleted || be flushed completely || get a longer lifetime :: The next read loads the fresh value, and there's no write order to get wrong.
A worker crashes after sending an email but before confirming the job. What happens? || Nothing || The queue stops || *The job is delivered again || The email is recalled :: Delivery is at least once.
#cards
Header with 429 :: `Retry-After`
Where failing jobs end up :: A dead letter queue
Allows bursts with a steady average :: Token bucket

@@ nd-security | Securing a Node.js API
#why
Security questions in Node rounds are concrete: what do you check before an API goes live, how does this particular attack work, and what can go wrong with npm packages? A short, ordered answer with the reason behind each item makes a better impression than a list of acronyms, and being able to show **how** a hole is exploited proves you'd spot it in review.
#model
Almost every security bug I've seen has the same shape: data from outside gets treated as something more trusted. A file name becomes a path outside the folder, a JSON key like `__proto__` becomes a property of every object, a string becomes part of a SQL query or a shell command, or a URL makes my server call our own internal network. So my defence is one idea applied everywhere: validate every input against what I expect, keep data and code apart with parameterised queries and `execFile`, and give each part of the system only the access it needs. On top of that I keep dependencies patched and never leak stack traces to clients.

**If they ask for an analogy:** a house with many doors. Locking the front door is good, but burglars try the cellar window and the spare key under the mat.

#body
### The common holes

| Risk | Looks like | Defence |
|---|---|---|
| Missing owner check | `/invoices/8` shows someone else's invoice | Put the user into the query (`AND user_id = $2`) |
| Injection | Strings joined into SQL or a shell command | Parameters, `execFile` with an array |
| Mass assignment | `{ "role": "admin" }` in a profile update | Accept only known fields, via a schema |
| SSRF | "Import from URL" fetches `http://169.254.169.254` (cloud credentials) | Allow-list hosts, block private addresses after DNS lookup |
| Path traversal | `?file=../../.env` | Resolve the path and check it stays in the folder |
| Prototype pollution | `{"__proto__": {...}}` merged into an object | Schemas, `Map` or `Object.create(null)`, safe merge |
| ReDoS | A slow regular expression blocks the event loop | Simple patterns, input length limits |

### Path traversal, done right

```
import path from 'node:path';

const ROOT = path.resolve('uploads');

export function safePath(name) {
  const full = path.resolve(ROOT, name);
  if (!full.startsWith(ROOT + path.sep)) throw new Error('Invalid file name');
  return full;
}
```

I tested it with `ROOT` at `/srv/app/uploads`: `report.pdf` resolved inside the folder; `../../.env`, `/etc/passwd` and `../uploads-old/x` were all refused. The `+ path.sep` matters: without it, `startsWith(ROOT)` accepted `../uploads-old/x`, because `/srv/app/uploads-old` starts with the same letters.

### Prototype pollution, shown

```
function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key]) merge(target[key] ??= {}, source[key]);
    else target[key] = source[key];
  }
  return target;
}

merge({}, JSON.parse('{"__proto__": {"isAdmin": true}}'));
console.log({}.isAdmin);   // true: every object in the process now has it
```

I ran this naive deep merge: afterwards a brand-new empty object had `isAdmin === true`. Any `if (user.isAdmin)` on an object without its own `isAdmin` now passes. Validate request bodies with a schema that rejects unknown keys, use `Map` or `Object.create(null)` for dictionaries keyed by user input, and keep merge libraries up to date.

### ReDoS: one regex, one blocked server

A regular expression with nested repeats can take exponential time on input that almost matches. I timed `/^(a+)+$/` on a string of `a`s followed by `!`:

| Input length | Time |
|---|---|
| 20 + 1 | 43 ms |
| 24 + 1 | 108 ms |
| 26 + 1 | 416 ms |
| 28 + 1 | 1,643 ms |

Every two extra characters roughly quadrupled the time, and the whole time the event loop was blocked, so every other request waited too. Avoid nested quantifiers, limit input length before matching, and use a tested validator library for emails and URLs.

### Dependencies: the supply chain

Installing a package runs its install scripts with your permissions, and requiring it runs its code inside your process.

- Commit the lockfile and install with `npm ci` in CI, so builds use exactly the reviewed versions.
- Run `npm audit` in CI and let a bot open update pull requests.
- Don't take brand-new versions the minute they're published. Hijacked packages are usually caught within days.
- Disable install scripts where you can (`npm ci --ignore-scripts`) and allow them only for packages that need them.
- Check names twice. Typo-squatted packages are a common trap.

Node's **permission model** limits what a compromised dependency can reach. I ran a script with `node --permission --allow-fs-read=./app`; when it tried to read `/etc/hostname` it failed with `ERR_ACCESS_DENIED`, and adding that path to `--allow-fs-read` let it through.

### A checklist before going live

- HTTPS only, and security headers (`helmet`)
- CORS for the sites that need it; `*` together with credentials isn't allowed by browsers
- Body size limits, request timeouts, rate limits
- Validation on every input, with unknown fields rejected
- Secrets from a secret manager or the environment, never from Git
- Short error messages to clients, full ones in logs, without passwords or tokens
- Run as a non-root user in the container, with a read-only file system where possible
#pit
Thinking CORS protects your API :: It only tells browsers what other websites may read. curl, scripts and servers ignore it.
`Object.assign(user, req.body)` :: The client can set any field, including `role`. Pick the allowed fields.
`startsWith(ROOT)` without the separator :: `/uploads-old` passes a check for `/uploads`. Compare with `ROOT + path.sep`.
Logging whole requests :: Passwords and tokens end up in the log, where more people can read them.
Regular expressions with nested repeats, like `(a+)+$` :: 28 characters took 1.6 seconds in my test, blocking the whole server.
#iq
How do you secure a Node API? :: In order of how often things go wrong: check ownership on every object in the query, validate every input with a schema that rejects unknown fields, use parameters for SQL and argument arrays for commands, and limit body size, time and request rate. Then the platform: HTTPS, security headers, secrets from a manager, non-root containers. And the supply chain: lockfile with `npm ci`, automated audits and updates.
What is SSRF? :: Server-side request forgery: the attacker gives a URL and your server fetches it from inside your network, for example `http://169.254.169.254` to read cloud credentials, or an internal admin service. I allow only the hosts the feature needs, resolve the name and block private and link-local addresses after resolution, don't follow redirects blindly, and run outbound fetches from a network zone that can't reach internal services.
What is prototype pollution? :: If code merges user-controlled JSON into an object, the key `__proto__` writes onto `Object.prototype`, so every object in the process inherits the attacker's property. In my test a naive deep merge made `{}.isAdmin` true for all objects. I prevent it with schema validation that rejects unknown keys, `Map` or `Object.create(null)` for user-keyed data, and up-to-date merge libraries that skip `__proto__` and `constructor`.
How do you reduce risks from npm packages? :: Fewer dependencies, a committed lockfile, `npm ci` in CI, `npm audit` and an update bot, and a delay before adopting brand-new versions, since hijacked releases are usually caught in days. I disable install scripts by default and allow them per package. At runtime, Node's permission model can restrict file system and child process access, so a compromised package can do less.
What does CORS do? :: It lets a server tell browsers which other origins may read its responses, and with credentials it must name the origin exactly instead of `*`. It protects users' browsers from other websites reading data with their cookies. It isn't access control for the API, because curl, mobile apps and servers don't enforce it. Authentication and authorisation still have to happen on the server.
How do you handle secrets? :: They're injected at runtime from a secret manager or the environment, never committed to Git or baked into images. Each service gets only the secrets it needs, with the narrowest permissions, and they're rotated on a schedule and after anyone leaves. I make sure loggers redact them, and I scan the repository and CI logs for accidental leaks.
#take
- Most holes are outside data treated as trusted.
- The owner check is the one found most often.
- Accept known fields only; reject `__proto__`.
- Check paths against the folder plus a separator.
- Packages run with your permissions; CORS isn't authentication.
#check
A profile update uses db.user.update(req.body). The biggest risk? || It's slow || *Users can set fields such as role || CORS || Memory leaks :: Only accept the fields you expect.
Which request does CORS stop? || curl || A server script || *A browser script on another site reading the response || A mobile app :: Only browsers enforce it.
#cards
Reading ../../.env through a parameter :: Path traversal
Server fetches an attacker's URL :: SSRF
Limit what a Node process may do :: `--permission`

@@ nd-testing | Testing Node.js APIs
#why
Teams want proof that you test behaviour and not just functions. For APIs the most useful test sends a real request to the app with a real database behind it.
#model
Testing an API through HTTP is **ordering at your own restaurant as a guest**. You don't check whether the cook holds the knife correctly. You check whether the right dish arrives.
#body
Node has a test runner built in: `node --test`.

```
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app } from './app.js';

let server, url;

before(async () => {
  await new Promise(ready => (server = app.listen(0, ready)));   // 0: any free port
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('returns an order', async () => {
  const res = await fetch(`${url}/orders/1`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: '1', total: 250 });
});

test('answers 404 for an unknown order', async () => {
  const res = await fetch(`${url}/orders/999`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'Order not found' });
});
```

That's why the app is **exported without** `listen`. Vitest and Jest work the same way and add more features. Supertest shortens the requests.

### What to test where

| Level | Example | How many |
|---|---|---|
| Unit | A discount calculation | Many |
| Integration | A request through the app to a test database | The most valuable |
| Contract | Our client and the payment service agree | A few per partner |
| End-to-end | A complete purchase | Very few |

### The database

Use the **same database** as in production, in a container (Testcontainers), not SQLite in its place: types, locks and errors differ. Keep tests apart by running each in a transaction that's rolled back, or by emptying the tables.

### Mocking

Mock what you don't own and can't run: payment, email, the clock.

```
import { mock, test } from 'node:test';

test('a code runs out after ten minutes', () => {
  mock.timers.enable({ apis: ['Date'], now: 0 });
  const expires = Date.now() + 600_000;
  mock.timers.setTime(600_001);
  if (Date.now() <= expires) throw new Error('should have expired');
  mock.timers.reset();
});
```

Passing dependencies as parameters, `createApp({ mailer })`, is simpler than replacing modules.

### What people forget

Test the unhappy paths: missing fields, someone else's record, the same request twice, and an outside service that doesn't answer.
#pit
Mocking the database in every test :: The SQL is never tested, and that's where the bugs are.
A fixed port in tests :: Parallel runs collide. Use port 0.
Tests that depend on each other :: They fail when run alone or in another order.
Checking only status 200 :: Look at the body and at what was stored.
#iq
How do you test an Express API? :: Export the app, start it on a free port or use Supertest, send requests, and check status, body and database. I use a real database in a container and fake only outside services.
Unit or integration tests for a backend? :: Both. Unit tests for rules with many cases, integration tests for routes, queries and permissions. For typical CRUD code, integration tests give more confidence.
How do you isolate database tests? :: Run each in a transaction that's rolled back, or clean the tables before each test. For parallel runs, one schema or database per worker.
How do you test code that calls an external API? :: Put it behind a small client, fake that at the network level with MSW or undici's MockAgent, and test errors and timeouts too. Contract tests catch changes on the other side.
How do you test time-dependent code? :: With a fake clock, or by passing the current time as a parameter.
Does Node have a test runner? :: Yes, `node:test` with `node --test`. It has mocks, fake timers, coverage and watch mode, so small services don't need a library.
#take
- Export the app without listening.
- Test routes with a real database.
- Fake only what you don't own.
- Each test prepares its own data.
- Test failures, not only success.
#check
Why listen on port 0 in tests? || It's faster || *The system picks a free port || It disables networking || Express requires it :: Parallel tests don't collide.
What's the main risk of SQLite in tests for a PostgreSQL app? || It's slow || *Different types, locks and errors || It needs Docker || No SQL :: A test can pass and production still fail.
#cards
Built-in test command :: `node --test`
Real database in a container for tests :: Testcontainers
What to mock :: Things you don't own: payment, email, time

@@ nd-prod | Running Node.js in production
#why
"Why does the service restart every few hours?" or "why do we get errors on every deploy?" are questions that test real experience. Interviewers ask about graceful shutdown, health checks, memory leaks and observability because each has a common wrong answer that looks fine on a laptop and fails under traffic.
#model
In production I treat each process as one of many replicas that come and go: deploys replace them, autoscaling adds and removes them, and crashes get them restarted. So each process has to start safely, by validating its configuration and refusing to start if something is missing. It has to say whether it can take traffic, through health checks. It has to stop cleanly on `SIGTERM`: fail readiness, stop accepting new connections, finish the requests in flight, close pools, then exit, with a hard time limit. And it has to show what it's doing, through structured logs, metrics and traces, because I can't attach a debugger to a container that's already gone.

**If they ask for an analogy:** closing a shop. Lock the door to new customers, serve those already inside, then switch off the lights.

#body
### Graceful shutdown: measured

```
import { createServer } from 'node:http';

const server = createServer((req, res) => setTimeout(() => res.end('ok'), 300));
server.listen(Number(process.env.PORT ?? 3000));

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  setTimeout(() => process.exit(1), 10_000).unref();   // a hard limit, in case something hangs
  await new Promise(done => server.close(done));       // stop accepting, finish open requests
  // then: stop the queue worker, close the database pool, flush logs
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
```

I sent a request that takes 300 ms, then `SIGTERM` 100 ms into it, on Node.js 22:

| Server | The request in progress | A new request after the signal |
|---|---|---|
| With the handler above | Finished with **200**; the process exited 238 ms later | Connection refused |
| Without a handler | **Cut off**: curl got an empty reply | Connection refused |

Without the handler, every deploy breaks whatever requests happen to be running. `server.close()` stops new connections and waits for open ones; since Node.js 19 it also closes idle keep-alive connections right away (it took 1 ms in my test), so clients holding an idle connection don't keep the process alive.

Two details that trip people up:

- Kubernetes sends `SIGTERM`, waits `terminationGracePeriodSeconds` (30 by default), then sends `SIGKILL`. Your hard limit must be shorter.
- In Docker, start Node directly: `CMD ["node", "server.js"]`. Through `npm start` or a shell, the signal may reach `npm` or the shell instead of Node.

### Health checks

| | Liveness | Readiness |
|---|---|---|
| Question | Is the process stuck and needs a restart? | Should it get traffic right now? |
| Check | Only the process itself: can it answer at all? | What it needs: database reachable, warm-up done, not shutting down |
| On failure | Container is restarted | Taken out of the load balancer, not restarted |

Never put the database in the liveness check. If the database is slow, every replica fails liveness at once and Kubernetes restarts all of them, turning a slowdown into an outage. During shutdown, fail readiness first so traffic moves away before you stop.

### Logs, metrics, traces

**Logs:** JSON lines to standard output, with a logger like Pino; the platform collects them. Give every request an id, put it on every line, and pass it to other services in a header. `AsyncLocalStorage` carries it through `await`s without passing it through every function.

**Metrics:** the four golden signals: traffic, error rate, latency at p95 and p99, and saturation (CPU, memory, connections). For Node add **event loop delay** and **heap used after GC**.

**Traces:** OpenTelemetry follows one request across services and shows which call was slow.

### Memory: leak or not?

Heap that goes up and down is normal: V8 collects garbage when it needs to. A leak is heap that keeps rising **after** garbage collection. I simulated the most common one, a `Map` used as a cache with no eviction:

| Requests | Heap after a forced full GC |
|---|---|
| 50,000 | 27 MB |
| 100,000 | 51 MB |
| 150,000 | 77 MB |
| 200,000 | 99 MB |

Steady growth that GC can't free. On a server it ends with the process killed and restarted every few hours, which is often the first symptom anyone sees.

How to find it:

1. Confirm the trend in your heap-after-GC metric.
2. Take two heap snapshots some time apart: `node --heapsnapshot-signal=SIGUSR2` lets you trigger them in production with `kill -USR2`.
3. Compare them in Chrome DevTools ("Comparison" view), see which object type grew, and follow its retainers to what holds it.

Usual causes: caches without a size limit (use an LRU), listeners added per request and never removed, closures kept alive by timers, and module-level arrays.

Set V8's heap limit to fit the container, about 75% of its memory: `--max-old-space-size=1536` for a 2 GB container. Leave room for buffers, which live outside the heap.

### Configuration and the image

Read configuration from the environment, **validate it at startup** with a schema, and exit if something is missing. A failed deploy is better than an error at 3 AM. For the image: a slim base like `node:26-slim`, a multi-stage build, `npm ci --omit=dev`, `USER node`, and a `.dockerignore` so `node_modules` and `.env` stay out.
#pit
Exiting on `SIGTERM` immediately, or not handling it :: Requests in progress are cut off on every deploy; mine got an empty reply.
A liveness check that calls the database :: One slow database restarts every replica at once.
`CMD npm start` in Docker :: The signal may never reach Node, so it's killed after the grace period instead of shutting down.
`console.log` with large objects in hot paths :: On Linux it's synchronous when writing to a file or terminal, so it can block, and it's hard to search. Use a JSON logger.
Restarting as a fix for a leak :: It hides the problem until traffic grows and restarts come faster.
#iq
What is graceful shutdown? :: On `SIGTERM` the process fails its readiness check, calls `server.close()` so it stops accepting connections but finishes the open requests, stops queue consumers, closes the database pool and flushes logs, then exits 0. A timer shorter than Kubernetes' 30-second grace period forces an exit if something hangs. In my test a request running at the time of `SIGTERM` finished with 200; without the handler it was cut off.
How do you debug a memory leak in Node? :: First confirm it: heap used after garbage collection keeps rising, rather than just going up and down. Then take two heap snapshots some minutes apart, in production with `--heapsnapshot-signal`, and compare them in Chrome DevTools to see which object type grew and what retains it. The usual cause is a `Map` cache with no limit, listeners added per request, or timers holding closures.
How do you debug high CPU? :: I record a CPU profile, with `node --cpu-prof` locally or by attaching the inspector, or with a continuous profiler in production. In the flame graph I look for the widest blocks. Typical finds are `JSON.parse` or `stringify` on large objects, a regex with heavy backtracking, sync crypto or compression, and logging large objects. Event loop delay rising with CPU confirms it's blocking requests.
Liveness vs readiness? :: Liveness answers "is this process stuck?" and a failure restarts the container, so it should only check the process itself. Readiness answers "should this get traffic now?" and a failure removes it from the load balancer without a restart, so it can check dependencies and should fail during startup warm-up and shutdown. Putting the database in liveness turns a database slowdown into all pods restarting.
How do you deploy without downtime? :: Rolling updates: new pods start, pass readiness, and only then old pods get `SIGTERM`, fail readiness, drain and exit gracefully. Database changes must work with both versions during the rollout, so I use expand-and-contract migrations: add columns first, deploy code that uses them, remove old ones later. And I watch error rate and latency during the rollout with an automatic rollback.
How do you follow one request through the logs? :: Create or accept a request id at the edge, return it in a response header, and send it to every downstream service in a header. Inside the process, `AsyncLocalStorage` keeps it available across `await`s, so the logger adds it to every line automatically. With OpenTelemetry the trace id plays this role and also links the logs to a trace that shows the timing of each call.
#take
- Handle `SIGTERM`: stop accepting, finish open requests, then exit.
- Liveness checks the process only; readiness checks dependencies.
- Log JSON with a request id; watch loop delay and heap after GC.
- A leak is heap that keeps rising after GC; compare two snapshots.
- Validate configuration at startup and refuse to run without it.
#check
The database is slow, and Kubernetes restarts all API pods. The likely mistake? || No readiness check || *The liveness check calls the database || Too few replicas || Missing SIGTERM handler :: Liveness should only check the process.
Memory grows to 1.5 GB, then falls to 200 MB after garbage collection. Is it a leak? || Yes || *No || Only in Docker || Only with streams :: A leak stays after collection.
#cards
Signal before a container is stopped :: `SIGTERM`
Data that follows async calls :: `AsyncLocalStorage`
Record a CPU profile :: `node --cpu-prof`

@@ nd-output | Predict the output: Node.js
#why
Online tests for Node jobs almost always have two or three of these. Each one hides a single rule about the event loop, modules or errors.
#model
Work like a **sorter at a post office**: first the parcels on the counter (sync code), then nextTick, then promises, then whatever the next van brings.
#body
Say your answer aloud before you open each one. All of them are CommonJS files.

### 1. The classic

```
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
process.nextTick(() => console.log('4'));
console.log('5');
```

?> **Prints:** `1`, `5`, `4`, `3`, `2`. Sync code, then nextTick, then promises, then timers.

### 2. Nested queues

```
Promise.resolve().then(() => {
  console.log('p1');
  process.nextTick(() => console.log('tick'));
}).then(() => console.log('p2'));
```

?> **Prints:** `p1`, `p2`, `tick`. The promise queue is emptied completely before Node goes back to nextTick.

### 3. await splits the function

```
async function main() {
  console.log('a');
  await null;
  console.log('b');
}
main();
console.log('c');
```

?> **Prints:** `a`, `c`, `b`. Everything up to the first `await` runs at once.

### 4. forEach and await

```
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  [1, 2, 3].forEach(async n => {
    await wait(10);
    console.log(n);
  });
  console.log('done');
})();
```

?> **Prints:** `done`, `1`, `2`, `3`. `forEach` doesn't wait for the functions it calls.

### 5. Emit is synchronous

```
const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => console.log('listener'));
console.log('before');
e.emit('x');
console.log('after');
```

?> **Prints:** `before`, `listener`, `after`. Listeners run inside `emit`.

### 6. exports or module.exports

```
// math.js
exports.add = (a, b) => a + b;
exports = { sub: (a, b) => a - b };

// app.js
console.log(Object.keys(require('./math.js')));
```

?> **Prints:** `[ 'add' ]`. The second line only changes the local variable. Node returns `module.exports`.

### 7. return in try

```
const fail = async () => { throw new Error('no'); };
async function run() {
  try { return fail(); } catch { return 'caught'; }
}
run().then(v => console.log(v), e => console.log('outside:', e.message));
```

?> **Prints:** `outside: no`. The promise is returned without waiting, so `catch` never sees the error. With `return await fail()` it prints `caught`.

### 8. Immediate in I/O

```
require('node:fs').readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  process.nextTick(() => console.log('tick'));
});
```

?> **Prints:** `tick`, `immediate`, `timeout`. After the poll phase comes the check phase.
#pit
Forgetting nextTick between sync code and promises :: In CommonJS it goes first.
Treating `await` like a pause for the whole program :: Only this function waits.
Guessing the order of timeout and immediate in the main script :: Say that it isn't fixed, and why.
Mixing up CommonJS and ES modules :: At the top level of an ES module, promises come before nextTick in Node 24 and older.
#iq
In which order do sync code, nextTick, promises and timers run? :: Sync code, then all nextTick callbacks, then all promise callbacks, then timers when their phase comes.
Why does `forEach` with an async function not wait? :: It calls the function and ignores the returned promise. Use `for…of` with `await`, or `Promise.all` with `map`.
Why does `return` without `await` skip the catch block? :: The function has already left the `try` when the promise fails. `return await` keeps it inside.
What's the difference between `exports` and `module.exports`? :: At the start both point to the same object. `require` returns `module.exports`, so assigning a new object to `exports` has no effect.
What happens if a nextTick callback adds another nextTick? :: It's added to the same queue and also runs before the loop goes on. Doing it endlessly blocks all I/O.
Is the code before the first `await` synchronous? :: Yes. An async function runs normally until its first `await`.
#take
- Sync, nextTick, promises, then the phases.
- A queue is emptied completely before the next one.
- Async functions start synchronously.
- `emit` is synchronous.
- `return await` matters inside `try`.
#check
console.log('a'); Promise.resolve().then(() => console.log('b')); process.nextTick(() => console.log('c')) prints… || a, b, c || *a, c, b || c, a, b || b, c, a :: nextTick runs before promises in CommonJS.
An async function logs 'x' before any await. It's called, then 'y' is logged. Order? || y, x || *x, y || Depends on the CPU || Only y :: It runs synchronously up to the first await.
#cards
What require() returns :: `module.exports`
Keeps an async error inside try :: `return await`
After the poll phase comes… :: The check phase, with `setImmediate`

@@ nd-machine | Coding round: LRU cache and other classics
#why
Backend coding rounds in JavaScript come back to the same few tasks: an LRU cache, a rate limiter, retry with backoff, a promise pool and a small event emitter. Know these five, and you've seen most of them.
#model
An LRU cache is a **small bookshelf**. Each time you read a book, you put it back on the right. When the shelf is full, the leftmost book goes.
#body
### LRU cache

A JavaScript `Map` remembers the order of insertion. Deleting a key and setting it again moves it to the end, so the first key is always the one used longest ago.

```
class LRU {
  #map = new Map();
  constructor(limit) { this.limit = limit; }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);
    return value;
  }
  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.limit) this.#map.delete(this.#map.keys().next().value);
  }
}
```

Both operations are O(1). Say that the textbook version uses a hash map and a **doubly linked list**, and that `Map` gives you both.

### Retry with backoff

```
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function retry(fn, { attempts = 4, base = 100, when = () => true } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await fn(i);
    } catch (err) {
      if (i >= attempts || !when(err)) throw err;
      await sleep(Math.random() * base * 2 ** (i - 1));
    }
  }
}
```

Doubling the wait gives the other service time to recover. The **random** part stops a thousand clients from coming back at the same moment.

### A small event emitter

```
class Emitter {
  #listeners = new Map();
  on(name, fn) {
    if (!this.#listeners.has(name)) this.#listeners.set(name, new Set());
    this.#listeners.get(name).add(fn);
    return () => this.#listeners.get(name)?.delete(fn);
  }
  once(name, fn) {
    const off = this.on(name, (...args) => { off(); fn(...args); });
    return off;
  }
  emit(name, ...args) {
    for (const fn of [...(this.#listeners.get(name) ?? [])]) fn(...args);
  }
}
```

`emit` copies the set first, so a listener can remove itself while it's running.

### What interviewers listen for

1. Questions: how large, how often, one process or several?
2. A simple version that works, then improvements.
3. Edge cases: a limit of 0, a missing key, an error in the function.
4. Complexity in time and memory.
5. "With several servers I'd keep this in Redis."

### More to practice

A token bucket, a promise pool with a limit, a small router with parameters, a log parser that uses streams, a job queue in memory, and a key-value store with expiry.
#play Test your own LRU
class LRU {
  #map = new Map();
  constructor(limit) { this.limit = limit; }
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key); this.#map.set(key, value);
    return value;
  }
  set(key, value) {
    this.#map.delete(key); this.#map.set(key, value);
    if (this.#map.size > this.limit) this.#map.delete(this.#map.keys().next().value);
  }
}

const check = (name, got, want) => console.log((Object.is(got, want) ? 'pass  ' : 'FAIL  ') + name + ': ' + got);

const c = new LRU(2);
c.set('a', 1); c.set('b', 2);
check('reads a value', c.get('a'), 1);
c.set('c', 3);                                  // b was used longest ago
check('removes the oldest', c.get('b'), undefined);
check('keeps the recently read one', c.get('a'), 1);
c.set('c', 30); c.set('d', 4);
check('updating counts as use', c.get('c'), 30);
check('a is gone', c.get('a'), undefined);
#playhtml
<p>The output is in the console.</p>
#pit
An LRU that doesn't update the order on `get` :: It's then "first in, first out".
Using an array and `shift` :: Each removal is O(n). Use `Map`.
Retrying every error :: A 400 will fail again. Retry only what may pass.
Backoff without randomness :: All clients come back together.
#iq
How would you implement an LRU cache? :: With a `Map`: on read, delete and set again to move the key to the end. On write, remove the first key when it's over the limit. Both are O(1). In other languages it's a hash map with a doubly linked list.
Why add jitter to exponential backoff? :: After an outage many clients retry at the same moments and cause the next overload. A random wait spreads them out.
How would you make the LRU support expiry? :: Store the value with its end time, check it on `get` and delete it when it's over. For memory, also clean up in the background from time to time.
When should you not retry? :: When the error is permanent, such as 400, 401 or 404, or when the action isn't safe to repeat, such as a payment without an idempotency key.
How would you scale an in-memory cache to several servers? :: Move it to Redis with an LRU eviction policy, or keep a small local cache with a short lifetime in front of it and accept slightly old data.
What's the complexity of your solution? :: O(1) for get and set on average, because `Map` uses hashing. Memory grows with the limit, not with the number of requests.
#take
- `Map` keeps insertion order, so it makes an easy LRU.
- Reading must update the order.
- Back off exponentially, with randomness.
- Copy listeners before you call them.
- Mention what changes with several servers.
#check
An LRU with limit 2 gets set a, set b, get a, set c. Which key is gone? || a || *b || c || None :: b was used longest ago.
Which error is worth retrying? || 400 || 401 || 404 || *503 :: The service may be back in a moment.
#cards
Oldest key of a Map :: `map.keys().next().value`
Random part in a retry delay :: Jitter
Textbook structure for an LRU :: Hash map and doubly linked list
