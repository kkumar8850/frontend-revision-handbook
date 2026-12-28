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
The most common Node question of all, usually as "what does this print?". You need the order of the phases and the two queues that run between them.
#model
A **security guard doing rounds**. He visits the same rooms in the same order: timers, waiting letters, the post room, the check-out desk. Before he leaves any room, he clears two notes on his own desk first: nextTick, then promises.
#body
### The phases

| Phase | Runs |
|---|---|
| Timers | `setTimeout` and `setInterval` callbacks that are due |
| Pending | A few system callbacks, such as some TCP errors |
| **Poll** | Waits for I/O and runs its callbacks |
| **Check** | `setImmediate` callbacks |
| Close | `close` events, such as a destroyed socket |

After **every callback**, before anything else, Node empties two queues:

1. `process.nextTick` callbacks
2. Promise callbacks, the microtasks

### The order to remember

```
const fs = require('node:fs');

setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');
```

`sync`, `nextTick`, `promise`, and then `timeout` and `immediate` **in either order**. From the main script it depends on whether a millisecond has passed when the loop starts.

Inside an I/O callback the order is certain:

```
fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

Always `immediate` first. The callback runs in the poll phase, the check phase is next, and timers have to wait for the next round.

### A detail about ES modules

The classic answer is for CommonJS files and for callbacks. At the top level of an ES module it depends on the version: up to Node 24, promise callbacks run **before** `nextTick` there, because the module itself runs inside a promise job. In Node 26 it's the classic order again, unless the code comes after a top-level `await`.

### Blocking the loop

A calculation of 200 ms delays every other request by 200 ms. Usual causes: large `JSON.parse`, sync `crypto` or `fs` calls, loops over huge arrays, and slow regular expressions.

Measure it with `monitorEventLoopDelay()` from `node:perf_hooks`. Fix it by splitting the work with `setImmediate`, streaming, or using worker threads.
#pit
Recursive `process.nextTick` :: The queue never empties, so I/O never runs. Use `setImmediate`.
"setTimeout 0 runs immediately" :: The minimum is 1 ms, and it waits for the current code and both queues.
Claiming a fixed order for timeout and immediate in the main script :: There isn't one.
Thinking `await` frees the CPU :: It only helps while something is waiting. A loop inside an async function still blocks.
#iq
Explain the Node.js event loop. :: It goes round a set of phases: timers, pending callbacks, poll for I/O, check for setImmediate, and close events. After each callback it empties the nextTick queue and then the promise queue.
`process.nextTick` vs `setImmediate`? :: `nextTick` runs right after the current operation, before the loop continues. `setImmediate` runs in the check phase of the loop. Despite the names, nextTick is the earlier one.
`setTimeout(fn, 0)` vs `setImmediate(fn)`? :: From the main script the order isn't guaranteed. Inside an I/O callback, `setImmediate` always comes first.
How does it differ from the browser's event loop? :: Both have tasks and microtasks. Node's tasks are divided into phases, it has `nextTick` and `setImmediate`, and there's no rendering step.
How do you find out that the event loop is blocked? :: Measure the delay with `monitorEventLoopDelay`, watch response times that rise together on all routes, and record a CPU profile to find the function.
How would you process a million items without blocking? :: In chunks with `setImmediate` between them, as a stream, or in a worker thread. For long jobs I'd use a queue and a separate process.
#take
- Timers, poll, check, close.
- nextTick, then promises, after every callback.
- `setImmediate` beats `setTimeout` inside I/O callbacks.
- The order at the top of an ES module depends on the Node version.
- Long synchronous code blocks everybody.
#check
In a CommonJS file: nextTick, a resolved promise and a console.log. The order? || promise, log, nextTick || *log, nextTick, promise || nextTick, log, promise || log, promise, nextTick :: Sync code first, then the nextTick queue.
Inside an fs.readFile callback, which runs first? || setTimeout 0 || *setImmediate || They're random || Neither :: The check phase follows poll.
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
Interviewers want to see that errors in async code don't disappear and that you can run many tasks without overloading anything. "Write a function that runs promises with a limit" is a favourite.
#model
Promises are **order numbers in a café**. `Promise.all` waits for the whole tray and sends everything back if one cup breaks. `allSettled` gives you the tray with a note about the broken one.
#body
### Combining promises

| Method | Resolves | Rejects |
|---|---|---|
| `Promise.all` | When all succeed | At the first failure |
| `Promise.allSettled` | When all are finished | Never |
| `Promise.any` | At the first success | If all fail |
| `Promise.race` | At the first result | If the first result is a failure |

`Promise.all` doesn't **cancel** the others when one fails. They keep running.

### One after another by accident

```
// 3 x 200 ms = 600 ms
for (const id of ids) users.push(await load(id));

// about 200 ms
const users = await Promise.all(ids.map(load));
```

With 10,000 ids the second version opens 10,000 requests at once. Use a limit:

```
async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
```

`next++` is safe without a lock, because no other JavaScript runs between reading and writing it.

### Errors

- A rejected promise that nobody handles **ends the process**. Always `await`, `return` or `catch`.
- `process.on('uncaughtException')` is for logging and a clean exit. The program's state is unknown, so don't carry on.
- Separate **expected** errors (wrong input, not found, timeout) from **bugs**. Handle the first, and let the second crash and restart.
- Keep the original: `throw new Error('Could not load the order', { cause: err })`.

### Timeouts and cancelling

```
const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
```

Every call to another service needs a timeout. `AbortSignal.any([userLeft, AbortSignal.timeout(3000)])` combines reasons to stop.

### EventEmitter

```
import { EventEmitter, once } from 'node:events';

const orders = new EventEmitter();
orders.on('paid', order => console.log('send email for', order.id));
orders.emit('paid', { id: 7 });   // listeners run now, synchronously
```

An `'error'` event without a listener is **thrown**. `await once(emitter, 'ready')` turns an event into a promise.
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
`await` inside `forEach` :: `forEach` ignores the promises. Use `for…of` or `Promise.all` with `map`.
`Promise.all` over a huge list :: You overload the database or the other API. Set a limit.
`return` instead of `return await` inside `try` :: The `catch` doesn't see the rejection.
Continuing after `uncaughtException` :: Memory or locks may be in a broken state. Log, close and exit.
#iq
`Promise.all` vs `Promise.allSettled`? :: `all` fails as soon as one fails, which suits parts you need together. `allSettled` always gives each result, which suits independent jobs such as sending 100 emails.
How do you limit concurrency? :: A few workers take the next item from a shared index until none is left. Libraries such as `p-limit` do the same. The limit protects the database and other services.
What happens with an unhandled rejection? :: Node prints the error and ends the process with a non-zero code. I catch errors where I can handle them and use a global handler only for logging.
Callbacks vs promises vs async/await? :: Callbacks take an error-first function and nest badly. Promises chain and combine. `async`/`await` is syntax over promises that reads like normal code and works with `try`/`catch`.
Is EventEmitter asynchronous? :: No. `emit` calls the listeners one after another before it returns. A slow listener blocks the emitter.
How do you add retries? :: Only for errors that may pass, such as timeouts and 503. Wait longer each time with some randomness, stop after a few attempts, and make sure repeating the request is safe.
#take
- Start independent work together, with a limit.
- Unhandled rejections end the process.
- Every outside call gets a timeout.
- Keep the original error as `cause`.
- `emit` is synchronous.
#check
You send 200 independent emails and need to know which failed. Use… || Promise.all || *Promise.allSettled || Promise.race || Promise.any :: It reports each result.
An emitter emits 'error' and nobody listens. What happens? || Nothing || A warning || *The error is thrown || It's emitted again :: Always add an error listener.
#cards
Timeout for fetch :: `AbortSignal.timeout(ms)`
Keep the original error :: `new Error(msg, { cause })`
Event as a promise :: `await once(emitter, 'name')`

@@ nd-streams | Streams, buffers and backpressure
#why
"How would you send a 5 GB file?" separates people who've run Node in production from those who haven't. The answer is streams, and the word they're waiting for is **backpressure**.
#model
Emptying a pool with a **hose instead of a bucket the size of the pool**. Backpressure is a hand on the tap: when the drain is slow, you turn the water down so nothing overflows.
#body
### The problem

```
// The whole file is in memory, for every user
app.get('/export', async (req, res) => res.send(await readFile('export.csv')));

// About 64 KB at a time
app.get('/export', async (req, res) => {
  res.type('csv');
  await pipeline(createReadStream('export.csv'), res);
});
```

### Four kinds

| Type | Example |
|---|---|
| Readable | `fs.createReadStream`, an incoming request |
| Writable | `fs.createWriteStream`, a response |
| Duplex | A TCP socket |
| Transform | `zlib.createGzip()`, a CSV parser |

### Putting them together

```
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

async function* upper(source) {
  for await (const chunk of source.setEncoding('utf8')) yield chunk.toUpperCase();
}

await pipeline(createReadStream('in.txt'), upper, createGzip(), createWriteStream('out.gz'));
```

`pipeline` handles backpressure, passes errors on and **closes every stream** if one fails. The older `.pipe()` doesn't clean up after errors, so prefer `pipeline`.

### Backpressure

Each writable has a buffer with a limit, the `highWaterMark`. `write()` returns **false** when it's full. You should then stop and wait for the `'drain'` event. If you ignore it, the data piles up in memory until the process crashes. `pipeline` and `for await` do this for you.

### Buffers

A `Buffer` holds raw bytes outside the normal JavaScript heap. Text can be split in the middle of a character between two chunks, so set an encoding instead of calling `toString()` on each chunk. The `€` sign takes three bytes.

### Reading line by line

```
import { open } from 'node:fs/promises';

const file = await open('access.log');
let errors = 0;
for await (const line of file.readLines()) {
  if (line.includes(' 500 ')) errors++;
}
```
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
`readFile` for large files :: Ten users downloading 500 MB need 5 GB of memory.
`.pipe()` without error handling :: Streams stay open after a failure. Use `pipeline`.
Ignoring the result of `write()` :: Memory grows when the reader is slow.
Collecting all chunks in an array :: You've built `readFile` again.
#iq
What are streams and why use them? :: They process data piece by piece, so memory stays low and the first bytes go out early. Files, HTTP requests and responses, and compression are all streams.
What is backpressure? :: When the writer is slower than the reader, the reader must slow down, or data fills the memory. `write()` returns false, and you wait for `drain`. `pipeline` does this automatically.
`pipe` vs `pipeline`? :: Both connect streams and respect backpressure. `pipeline` also forwards errors, destroys all streams when one fails and gives you a promise.
What types of streams are there? :: Readable, Writable, Duplex for both directions, and Transform, which changes data as it passes.
How would you import a CSV with ten million rows? :: Stream the file, parse it row by row, group rows into batches of about a thousand, and insert each batch with `await`, so a slow database slows down the reading.
What is a Buffer? :: A fixed block of raw bytes, used for files and network data. It's a subclass of `Uint8Array`.
#take
- Streams keep memory flat.
- Use `pipeline`, not `.pipe()`.
- Backpressure protects memory.
- Set an encoding for text.
- Batch the writes to a database.
#check
write() returns false. What should you do? || Retry the same chunk || Throw || *Wait for 'drain' before writing more || Ignore it :: The chunk was accepted, and the buffer is full.
A gzip stream in the middle of pipeline fails. The file streams… || stay open || *are destroyed || restart || finish normally :: pipeline cleans up all of them.
#cards
Connect streams safely :: `pipeline` from `node:stream/promises`
Event after a full buffer empties :: `drain`
Stream that changes data :: Transform

@@ nd-scale | Worker threads, cluster and child processes
#why
After "Node is single-threaded" comes "so how do you use all eight cores?". There are three tools with similar names, and choosing the right one is the real question.
#model
Worker threads are **more hands in the same kitchen**. Cluster is **more identical kitchens behind one door**. A child process is **calling another company** to do a job.
#body
| | Worker threads | Cluster | Child process |
|---|---|---|---|
| For | Heavy calculations | More HTTP capacity | Running another program |
| Memory | Separate, can share a buffer | Separate | Separate |
| Cost to start | Medium | High | High |
| Example | Image resizing, parsing | A web server on 8 cores | `ffmpeg`, `git` |

### A worker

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

Starting a worker takes time and memory, so keep a **pool** and reuse them. The library `piscina` does that. Messages are copied. Large buffers can be **transferred** without a copy, and `SharedArrayBuffer` can be shared.

Workers don't help with I/O. The event loop already handles that.

### One process per core

`node:cluster` starts several copies of your server that share a port. Today most teams run one process per container and let Kubernetes or a load balancer start more of them. That also survives a broken machine.

### What breaks with several processes

Anything kept in memory: sessions, rate limits, caches, WebSocket rooms, scheduled jobs. Put sessions and counters in Redis, use its publish and subscribe for sockets, and make sure a cron job runs only once.

### Child processes

```
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const { stdout } = await promisify(execFile)('git', ['log', '-1', '--format=%s']);
```

`execFile` and `spawn` take the arguments as an array. `exec` starts a **shell**, so user input in the command can run anything. `spawn` streams the output, which suits large results.
#pit
Worker threads for database calls :: Those are I/O. You add cost and gain nothing.
A new worker for each request :: Starting it can take longer than the job. Use a pool.
Sessions in memory with several processes :: Users are signed out at random, depending on which process answers.
User input in `exec` :: It's command injection. Use `execFile` with an array.
#iq
Worker threads vs cluster? :: Workers run JavaScript in parallel inside one process, for CPU-heavy tasks. Cluster runs several processes that share a port, for more requests. They solve different problems.
How do you handle a CPU-heavy task in an API? :: If it takes milliseconds, a pool of worker threads. If it takes seconds, I put it in a queue, answer with 202 and a job id, and let separate workers do it.
How does Node use several cores? :: One process runs JavaScript on one core. I run several processes, through cluster, a process manager or containers, behind a load balancer.
`spawn` vs `exec` vs `fork`? :: `spawn` runs a program and streams its output. `exec` runs a command in a shell and collects the output. `fork` starts another Node process with a message channel.
What must you change to run several instances? :: Keep no state in memory: sessions, rate limits and cache go to Redis, files to object storage, and scheduled jobs get a lock or their own process.
Do worker threads share memory? :: Not by default. Messages are copied, and buffers can be transferred. `SharedArrayBuffer` with `Atomics` gives real shared memory.
#take
- Workers for calculations, processes for traffic.
- Keep a pool of workers.
- Long jobs belong in a queue.
- Several processes need shared state outside memory.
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
Auth is asked in every backend round because mistakes are expensive. Expect "sessions or JWT?", "how do you store passwords?" and "how do you sign someone out?".
#model
A session is a **coat check ticket**: the ticket is only a number, and the coat is with us. A JWT is a **passport**: everything is written inside, and anyone can check the stamp, but you can't take it back once it's issued.
#body
### Passwords

Store a slow, salted hash. Never the password, and never a fast hash such as SHA-256. Good choices are **Argon2id**, scrypt and bcrypt.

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

The **salt** makes equal passwords look different and defeats ready-made tables. The slowness makes guessing expensive. `timingSafeEqual` doesn't reveal how many bytes matched.

### Session or JWT

| | Session | JWT |
|---|---|---|
| Stored on | The server, usually Redis | The client |
| Each request | Look up the session | Check the signature |
| Sign out now | Delete it | Hard: wait, or keep a blocklist |
| Good for | Web apps | Short-lived access between services, mobile APIs |

For a normal web app, a session id in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie is the simplest safe answer.

### If you use JWT

- The content is **signed, not encrypted**. Anyone can read it.
- Keep access tokens short, about 5 to 15 minutes.
- Use a **refresh token** that's stored on the server and replaced on each use. If an old one comes back, it was stolen: end all of that user's sessions.
- Fix the algorithm when checking, and check `exp`, `iss` and `aud`.

### OAuth and OpenID Connect

OAuth 2 lets an app **act for** a user at another service. OpenID Connect adds **who** the user is. "Sign in with Google" is OpenID Connect. Use the authorization code flow with PKCE.

### Authorisation

Knowing who someone is doesn't say what they may do. The most common hole is `GET /invoices/8` that checks the login but not the **owner**. Put the owner into the query: `WHERE id = $1 AND user_id = $2`.
#pit
SHA-256 for passwords :: A graphics card can try billions per second. Use Argon2id, scrypt or bcrypt.
Personal data in a JWT :: Everyone who has the token can read it.
"No account with this email" :: It tells an attacker who has an account. Use one message for both cases.
No rate limit on login :: Guessing becomes easy. Limit by account and by IP address.
#iq
How do you store passwords? :: With a slow, salted hash made for passwords, such as Argon2id. Each password has its own salt. I verify by hashing again and raise the cost over time.
Sessions vs JWT? :: A session keeps the state on the server, so signing out works at once. A JWT is checked without a lookup but can't easily be withdrawn. I use sessions for web apps and short-lived JWTs between services.
How do you sign out a user who has a JWT? :: Delete the refresh token and let the short access token run out. If it must be immediate, keep a blocklist of token ids or a version number per user, which needs a lookup again.
Authentication vs authorisation? :: Authentication finds out who you are. Authorisation decides what you may do. Both are needed on every request.
What is the purpose of a refresh token? :: Access tokens can be short-lived, so a stolen one is useful only briefly. The refresh token gets new ones, is stored more carefully and can be withdrawn.
How does "Sign in with Google" work? :: The browser goes to Google and comes back with a short-lived code. My server exchanges it for tokens, checks the ID token's signature and audience, and starts its own session.
#take
- Slow, salted hashes for passwords.
- Sessions are the simple default for web apps.
- JWTs are readable and hard to withdraw.
- Rotate refresh tokens.
- Check the owner of every object.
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
Keep three ideas apart:

- A **connection** is an expensive, stateful session with the database. A pool keeps a few open and lends them out.
- A **transaction** groups statements so they all commit or all roll back, and controls what concurrent transactions can see of each other.
- An **index** is a sorted copy of some columns that lets the database jump to rows instead of reading the whole table.

An index is the index at the back of a book. A transaction is a sealed envelope: everything inside arrives, or nothing does.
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

Every statement of a transaction must use the **same `client`**. `pool.query` may pick a different connection each time, so a `BEGIN` on one and an `UPDATE` on another isn't a transaction at all.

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

Request A updates account 1 then 2. Request B updates account 2 then 1. Each holds one lock and waits for the other. I reproduced it: PostgreSQL detected it after about a second, aborted one with **`40P01 deadlock detected`**, and let the other finish. Prevent it by always locking rows **in the same order** (for example by id), keep transactions short, and retry on `40P01`.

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
"What do you do when the database can't keep up?" is a typical senior question. Caching, queues and limits are the three answers, and each brings its own problems.
#model
A cache is the **notes on your desk**, so you don't walk to the archive. A queue is a **ticket machine**: people take a number, and work is done at a steady pace. A rate limit is the **doorman**.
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
```

After a change, **delete** the key. Don't write the new value there, because two updates at once can leave the older one behind.

| Problem | What happens | Answer |
|---|---|---|
| Stale data | Users see old values | A short lifetime, and delete on change |
| Stampede | A popular key ends, and 1,000 requests hit the database | One request loads it and the others wait |
| All keys end together | A sudden peak | Add a random part to the lifetime |
| Cache is down | Everything is slow | A short timeout, then use the database |

Cache what's read often, changes rarely and may be a little old. Never share cached personal data between users: the user id belongs in the key.

### Queues

Anything the user doesn't need to wait for goes into a queue: emails, PDFs, image processing, webhooks. The request saves the job and answers at once. A worker process does it, with retries. In Node, BullMQ with Redis is the usual choice. Kafka, RabbitMQ and SQS are the larger ones.

Most queues deliver **at least once**, so a job can run twice. Make jobs idempotent: check whether the email was already sent.

A job that keeps failing goes to a **dead letter queue**, where someone looks at it.

### Rate limiting

| Method | Idea |
|---|---|
| Fixed window | 100 per minute. Allows 200 around the change of the minute |
| Sliding window | Looks at the last 60 seconds. Fairer |
| Token bucket | Tokens refill steadily and allow short bursts. The usual choice |

Keep the counter in Redis, so all instances share it. Answer with 429 and `Retry-After`. Limit by user or API key, and by IP address for people who aren't signed in.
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
Caching before measuring :: You add a second source of truth and may miss the slow query.
No lifetime on keys :: Memory fills up, and mistakes stay forever.
Jobs that aren't safe to repeat :: A retry sends the invoice twice.
A rate limit in process memory :: With four instances it's four times as high.
#iq
How do you add caching to an API? :: Measure first. Then cache-aside for the hot reads with a short lifetime, delete the key on writes, and a fallback if Redis is down. I also set HTTP cache headers where responses are public.
How do you keep a cache correct? :: Delete keys after a successful write, use short lifetimes as a safety net, and put a version in the key when the format changes. I also agree with the team how old data may be.
What is a cache stampede? :: Many requests miss the same key at once and all go to the database. Let one load it under a lock, or refresh it shortly before it ends.
When do you use a queue? :: When the user doesn't need the result now, when work comes in peaks, or when another system is slow or unreliable. The queue smooths the load and allows retries.
How does a token bucket work? :: A bucket holds up to N tokens and refills at a steady rate. Each request takes one, and without a token it's refused. It allows bursts but limits the average.
What does at-least-once delivery mean for your code? :: A job can arrive twice, for example after a crash before it was confirmed. The handler must give the same result, using a unique job id or a check before acting.
#take
- Cache reads that are frequent and may be a little old.
- Delete keys on change, and always set a lifetime.
- Queue what the user needn't wait for.
- Jobs must be safe to run twice.
- Share rate limit counters between instances.
#check
After updating a product, the cache should… || be left alone || *have its key deleted || be flushed completely || get a longer lifetime :: The next read loads the fresh value.
A worker crashes after sending an email but before confirming the job. What happens? || Nothing || The queue stops || *The job is delivered again || The email is recalled :: Delivery is at least once.
#cards
Header with 429 :: `Retry-After`
Where failing jobs end up :: A dead letter queue
Allows bursts with a steady average :: Token bucket

@@ nd-security | Securing a Node.js API
#why
Security questions here are concrete: what do you check before an API goes live, and what can go wrong with npm packages? A short, ordered list makes a better impression than a lecture.
#model
A **house with many doors**. Locking the front door is good. Burglars try the cellar window, the spare key under the mat and the delivery man nobody checked.
#body
### The common holes

| Risk | Looks like | Defence |
|---|---|---|
| Missing owner check | `/invoices/8` shows someone else's | Put the user into the query |
| Injection | Strings joined into SQL or a shell | Parameters, `execFile` |
| Mass assignment | `{ "role": "admin" }` in the body | Accept only known fields |
| SSRF | "Import from URL" fetches `http://169.254.169.254` | Allowlist hosts, block private addresses |
| Path traversal | `?file=../../.env` | Resolve and check the folder |
| ReDoS | A slow regular expression blocks the loop | Simple patterns, input limits |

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

### Prototype pollution

A careless deep merge of `{"__proto__": {"isAdmin": true}}` changes **every object** in the process. Validate the input with a schema, use `Map` or `Object.create(null)` for dictionaries, and keep merge libraries up to date.

### Dependencies

Installing a package runs its code with your permissions.

- Commit the lockfile and use `npm ci`.
- Run `npm audit` in CI and let a bot open update requests.
- Wait a few days before taking brand-new versions. Stolen accounts are usually noticed quickly.
- Block install scripts with `--ignore-scripts` where you can.
- Look at the name twice. Typing errors are used as traps.

Node's **permission model** limits the damage: `node --permission --allow-fs-read=./app server.js`.

### A checklist

- HTTPS only, and security headers (`helmet`)
- CORS for the sites that need it. `*` together with cookies isn't allowed
- Body size limit, timeouts, rate limits
- Secrets from a secret manager, not from Git
- Short error messages outside, full ones in the log, without passwords or tokens
- Run as a user without root rights in the container
#pit
Thinking CORS protects your API :: It only tells browsers what other websites may read. Scripts and servers ignore it.
`Object.assign(user, req.body)` :: The client can set any field. Pick the allowed ones.
Logging whole requests :: Passwords and tokens end up in the log.
Regular expressions with nested repeats, like `(a+)+$` :: A short text can block the server for minutes.
#iq
How do you secure a Node API? :: Check every input, use parameters for SQL, check ownership on every object, limit rates and sizes, send security headers, keep secrets out of the code, and keep packages up to date.
What is SSRF? :: The server is tricked into calling an address the attacker chooses, often inside the network. I allow only known hosts, resolve the name and block private ranges, and don't follow redirects blindly.
What is prototype pollution? :: Input such as `__proto__` is merged into an object and changes `Object.prototype`, so all objects get the attacker's value. Schemas and safe merges prevent it.
How do you reduce risks from npm packages? :: Fewer packages, a lockfile with `npm ci`, automatic audits, a delay before new versions, no install scripts where possible, and a review of what a package does.
What does CORS do? :: It lets a server tell the browser which other origins may read its responses. It isn't access control, because other clients don't follow it.
How do you handle secrets? :: They come from the environment or a secret manager at runtime, never from the repository. They're rotated, limited to what each service needs, and never logged.
#take
- The owner check is the hole found most often.
- Accept known fields only.
- Packages run with your permissions.
- CORS isn't authentication.
- Limit size, time and rate.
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

That's why the app is **exported without `listen`**. Vitest and Jest work the same way and add more features. Supertest shortens the requests.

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
"Why does the service restart every few hours?" is a question that tests real experience. So does graceful shutdown, which many apps get wrong on every deploy.
#model
A **shop at closing time**. You lock the door to new customers, serve those already inside, then switch off the lights. Pulling the plug while someone is paying isn't closing. It's an outage.
#body
### Graceful shutdown

```
import { createServer } from 'node:http';

const server = createServer((req, res) => setTimeout(() => res.end('ok'), 300));
server.listen(Number(process.env.PORT ?? 3000));

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  setTimeout(() => process.exit(1), 10_000).unref();   // a limit, in case something hangs
  await new Promise(done => server.close(done));       // finish open requests
  // then: stop the queue worker, close the database pool
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
```

Kubernetes sends `SIGTERM` and kills the process after 30 seconds. In Docker, start Node directly with `CMD ["node", "server.js"]`. Through `npm start` the signal may not arrive.

### Health checks

- **Liveness:** is the process alive? Keep it simple. If it checks the database, a database problem restarts all your servers.
- **Readiness:** can it take requests now? Check what it needs, and return an error while shutting down.

### Logs, metrics, traces

Log **JSON lines** to standard output, for example with Pino. Give every request an id and put it on every line. `AsyncLocalStorage` carries it through async calls without passing it along. OpenTelemetry collects traces across services.

Watch four numbers: traffic, error rate, latency at the 95th and 99th percentile, and how full the resources are. For Node, add event loop delay and heap size.

### Finding a memory leak

1. Confirm it: the heap keeps growing **after garbage collection**.
2. Take two heap snapshots some time apart, with `node --inspect` or `--heapsnapshot-signal=SIGUSR2`.
3. Compare them in Chrome DevTools and see what increased and what holds on to it.

Usual causes: a `Map` used as a cache without a limit, listeners added for each request, closures kept by timers, and global arrays.

V8's heap limit should fit the container: `--max-old-space-size` at about 75% of its memory.

### A good image

A small base image such as `node:26-slim`, several build stages, `npm ci --omit=dev`, `USER node`, and a `.dockerignore`.

### Configuration

Read it from the environment, **check it at startup**, and stop if something is missing. A crash during deploy is better than an error at 3 in the morning.
#pit
Exiting on `SIGTERM` immediately :: Open requests are cut off at each deploy.
A liveness check that calls the database :: One slow database restarts everything.
`console.log` with large objects in hot paths :: It can block and is hard to search. Use a JSON logger.
Restarting as a fix for a leak :: It hides the problem until traffic grows.
#iq
What is graceful shutdown? :: On `SIGTERM` the server stops taking new connections, finishes the open requests, closes the database and queue connections, and exits. A timer ends it if that takes too long.
How do you debug a memory leak in Node? :: Check that the heap grows after garbage collection, compare two heap snapshots in DevTools, and follow the objects that increased to what holds them. Often it's a cache without a limit or listeners that pile up.
How do you debug high CPU? :: Record a profile with `node --cpu-prof` or the inspector, open the flame graph and look for wide blocks. Typical finds are JSON on large objects, regular expressions and sync crypto.
Liveness vs readiness? :: Liveness decides whether to restart the container, readiness whether to send it traffic. Dependencies belong in readiness only.
How do you deploy without downtime? :: Rolling updates with readiness checks and graceful shutdown, and database changes that work with both the old and the new version.
How do you follow one request through the logs? :: A request id created at the edge, sent to other services in a header, and added to every line through `AsyncLocalStorage`. With OpenTelemetry the trace id does this.
#take
- Finish open requests before you exit.
- Keep liveness simple.
- Log JSON with a request id.
- Compare heap snapshots to find leaks.
- Check the configuration at startup.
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
