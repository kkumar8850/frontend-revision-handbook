@@ ex-app | Express basics: routing, requests and responses
#why
Express questions start simple: "how do you read a query parameter?" Then they check two things juniors miss. First, **how Express finds a route**: it walks a list, so the order of routes and the number of routes both matter. Second, **what changed in Express 5**, because many teams are halfway through that upgrade and the defaults for `req.body` and `req.query` changed under them.
#model
I describe an Express app as an ordered list of layers. Each layer has a method, or any method for `app.use`, a path pattern and a function, and for every request Express tests them from the top until one sends a response. Nothing is sorted or indexed, so order matters twice. First, a fixed path like `/users/me` has to come before `/users/:id`, or the parameter route catches it. Second, route count matters: in my test, 5,000 flat routes cut throughput from about 10,500 to 750 requests a second, and splitting them into routers by prefix brought it back. I also mention what changed in Express 5: `req.body` is `undefined` without a parser, and nested query objects are gone.

**If they ask for an analogy:** a receptionist with a printed list of rules, reading from the top every time someone walks in.

#body
### Where the data comes from

| You want | Read | For `/users/42?page=2&tag=a&tag=b` |
|---|---|---|
| Part of the path | `req.params.id` | `'42'` |
| After the `?` | `req.query` | `{ page: '2', tag: ['a', 'b'] }` |
| The body | `req.body` | Only after a body parser ran |
| A header | `req.get('authorization')` | Case does not matter |

Path params are always **strings**. A query value can be a string, an **array** (when the key repeats) or missing. Validate before you use it, or `req.query.tag.toLowerCase()` throws the day someone sends two tags.

### A router for one resource

```
import express, { Router } from 'express';

const users = [{ id: 1, name: 'Asha' }, { id: 2, name: 'Ravi' }];
export const usersRouter = Router();

usersRouter.get('/me', (req, res) => res.json({ id: 0, name: 'You' }));   // fixed paths first

usersRouter.get('/:id', (req, res) => {
  const user = users.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

usersRouter.post('/', (req, res) => {
  const user = { id: users.length + 1, name: req.body.name };
  users.push(user);
  res.status(201).location(`/users/${user.id}`).json(user);
});

const app = express();
app.use(express.json());
app.use('/users', usersRouter);
```

Inside a mounted router the prefix is stripped. I logged the URL fields for `GET /api/v1/x?y=1` with a router mounted at `/api/v1`:

| Field | Value |
|---|---|
| `req.originalUrl` | `/api/v1/x?y=1` |
| `req.baseUrl` | `/api/v1` |
| `req.url` | `/x?y=1` |
| `req.path` | `/x` |

Log `originalUrl`, not `url`, or every log line from a router loses its prefix.

### Order matters: what I measured

I registered `/users/:id` **before** `/users/me` and called `GET /users/me`. The answer was `{"route":"/:id","id":"me"}`: the parameter route caught it, so `/me` never ran. Routing is also **case-insensitive and ignores a trailing slash** by default, so `/USERS/me` and `/users/me/` hit the same route. Turn on `case sensitive routing` and `strict routing` if your URLs must be exact.

### Why route count matters (senior angle)

Because matching is a linear walk, I put N unrelated routes in front of the one I called and loaded it with 50 connections for 5 seconds (Express 5.3, Node 22, 4 cores):

| Routes checked before the match | Requests per second | p99 latency |
|---|---|---|
| 0 | 10,487 | 8 ms |
| 1,000 | 2,408 | 38 ms |
| 5,000 | 746 | 191 ms |
| 5,000, split into 50 routers by prefix | 9,940 | 8 ms |

Each route test is a regex match, so thousands of flat routes cost real CPU. Mounting routers by prefix fixes it: a non-matching prefix skips the router's 100 routes with one test. Hot routes also belong near the top.

### HEAD requests run your GET handler

A `GET` route also answers `HEAD`. Your handler **runs**, Express just drops the body. So a `HEAD` request still hits the database if the `GET` handler does.

### What changed in Express 5

| | Express 4 | Express 5 |
|---|---|---|
| `req.body` when no parser matched | `{}` | `undefined` |
| Default query parser | `extended` (the `qs` library) | `simple` (Node's `querystring`) |
| `?user[name]=asha` | `{ user: { name: 'asha' } }` | `{ 'user[name]': 'asha' }` |
| Wildcard | `/files/*` | `/files/*path`, and `req.params.path` is an array: `['a', 'b', 'c.txt']` |
| Optional part | `/users/:id?` | `/users{/:id}` |
| Rejected promise in a handler | Not caught | Sent to the error handler |
| `req.query` | Writable | A getter, can't be reassigned |
| `express.urlencoded` | `extended: true` by default | `extended: false` by default |

I ran both versions with `express.json()` and a POST without a body: Express 4 gave `{}`, Express 5 gave `undefined`. Code that did `req.body.name` without a check starts throwing after the upgrade.

The query parser change is also a **security** change. With Express 4, `?password[$ne]=x` arrives as `{ password: { $ne: 'x' } }`, which is a classic NoSQL injection if you pass it to MongoDB. With Express 5 it arrives as the harmless string key `'password[$ne]'`.
#pit
`/users/:id` registered before `/users/me` :: "me" is captured as an id. Register fixed paths first.
Forgetting `express.json()` :: `req.body` is `undefined` in Express 5, so reading a field throws a `TypeError`.
No `return` after an early `res.status(404).json(…)` :: The code goes on and tries to send a second response: `ERR_HTTP_HEADERS_SENT`.
Comparing `req.params.id === 42` :: The param is the string `'42'`, so it's never equal. Convert with `Number()` and check for `NaN`.
Assuming a query value is a string :: `?tag=a&tag=b` gives an array. Validate the shape with a schema.
Thousands of flat routes in one app :: Every request walks the list. Group routes into routers mounted by prefix.
#iq
`req.params`, `req.query` and `req.body`? :: `params` are the named parts of the path, such as `id` in `/users/:id`, always strings. `query` is the parsed part after the question mark; a value can be a string, an array when the key repeats, or missing. `body` exists only after a parser such as `express.json()` ran, and in Express 5 it's `undefined` otherwise. All three come from the client, so I validate them with a schema before use.
`app.use` vs `app.get`? :: `app.get` matches only GET (and HEAD) requests whose path matches the whole pattern. `app.use` matches every method and every path that **starts** with the given prefix, and strips that prefix from `req.url` for the functions inside, which is how routers are mounted. So `app.use('/api', fn)` runs for `/api/users` too. Middleware and routers go in `app.use`, endpoints in `app.get`, `app.post` and so on.
What is `express.Router` for? :: It's a mini app with its own middleware and routes, mounted under a prefix. It keeps one feature in one file, lets you apply auth to a group of routes, and it's faster: Express tests the prefix once and skips all the router's routes when it doesn't match. With 5,000 flat routes I measured 746 requests per second; split into 50 routers it was 9,940.
`res.send` vs `res.json` vs `res.end`? :: `res.json` serialises the value with `JSON.stringify` and sets `Content-Type: application/json`. `res.send` picks the type from the argument: a string becomes HTML, a Buffer becomes binary, an object goes to `res.json`. `res.end` is Node's raw method: it finishes the response without setting a type or an ETag. For an API I use `res.json` so the content type is always right, and `res.sendStatus(204)` when there's no body.
What's new in Express 5? :: Rejected promises in handlers go to the error handler, so `async` routes need no wrapper. Wildcards need a name (`/*path`) and optional parts use braces (`/users{/:id}`). `req.body` is `undefined` when no parser matched, `req.query` is a read-only getter and uses the simple parser, so nested `?a[b]=1` objects are gone. Old methods such as `app.del` were removed. Most upgrades are path syntax plus fixing code that assumed `req.body` is an object.
How do you serve static files? :: `app.use(express.static('public', { maxAge: '1d' }))` serves files with ETags and caching headers. Put it before the API routes only if those files are requested often, since it checks the disk for every path that reaches it. In production a CDN or Nginx usually serves them, because it's faster and keeps the Node event loop free for API work.
#take
- Express walks its route list from the top; the first match wins.
- Thousands of flat routes slow every request; group them in routers by prefix.
- Params are strings, query values may be arrays, the body needs a parser.
- Express 5: `req.body` is `undefined` without a parser and nested query objects are gone.
- Log `req.originalUrl`, not `req.url`, inside routers.
#check
GET /users/me returns "User not found". The routes are /:id, then /me. Why? || me needs a query || *The first route matches me as an id || Routers can't have two routes || The path needs a slash :: Express stops at the first match. Register /me before /:id.
After upgrading to Express 5, req.body.name throws on requests without a body. Why? || The client used GET || *req.body is now undefined when no parser matched || async routes break the parser || CORS blocked it :: Express 4 gave {} here. Check req.body or validate it with a schema.
#cards
Value of `?tag=a&tag=b` in `req.query.tag` :: An array: `['a', 'b']`
Named wildcard in Express 5 :: `/files/*path`, and `req.params.path` is an array
Why split thousands of routes into routers :: Express tests each route in order; a router prefix skips many at once

@@ ex-middleware | Writing your own middleware
#why
"Write a middleware that…" is the standard Express exercise: timing, a request id, an API key, a rate limit. A junior answer shows a function with `next()`. A strong answer also knows **when the code after** `next()` **runs**, what happens to an error in an `async` middleware, and why a counter in a variable breaks once you run more than one process.
#model
In Express, each app and router keeps an ordered list of functions, and every request walks that list from the top. Each middleware gets `req`, `res` and `next`, and it has to do exactly one of two things: send a response, or call `next()` to hand the request on. If it does neither, the request hangs until the client times out. One detail I always mention: `next()` returns as soon as the next function returns, which is often before an async handler has replied, so end-of-request work like logging the status goes in `res.on('finish')`. And in Express 5 a rejected promise goes to the error handler automatically; in Express 4 you need `.catch(next)`.

**If they ask for an analogy:** a relay race. Each runner carries the baton one leg and hands it on; a runner who sits down with it stops the race.

#body
### The three shapes you'll write

```
import { randomUUID } from 'node:crypto';

// 1. Plain middleware: runs for every request it's mounted on
export function requestId(req, res, next) {
  req.id = req.get('x-request-id') ?? randomUUID();
  res.set('x-request-id', req.id);
  next();
}

// 2. A factory: takes options, returns the middleware (the closure keeps the options)
export const requireKey = keys => (req, res, next) => {
  if (!keys.has(req.get('x-api-key'))) return res.status(401).json({ error: 'Invalid key' });
  next();
};

// 3. Async: loads data the handler needs
export const loadUser = db => async (req, res, next) => {
  const user = await db.findUser(req.params.id);   // if this rejects, Express 5 calls next(err)
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.locals.user = user;
  next();
};
```

Mount them for the whole app, for one path prefix, or for one route. **Order is the order of the** `app.use` **calls**, so put the request id first, then logging, then auth, then the routes, and the error handler last.

```
app.use(requestId);
app.use(timing);
app.use('/admin', requireKey(new Set([process.env.ADMIN_KEY])), adminRouter);
app.get('/users/:id', loadUser(db), (req, res) => res.json(res.locals.user));
app.use(errorHandler);   // four arguments, always last
```

### When does the code after next() run?

`next()` calls the next function **synchronously** and returns as soon as that function returns. If the next function is `async` and is waiting for the database, `next()` has already returned. So the line after `next()` usually runs **before** the response is sent.

I ran this against Express 5.3 with an outer middleware that logs before and after `next()`, and a route that waits 20 ms for a fake database:

```
A before
A after next() returned   <- printed first
handler                   <- the response is built later
GET /users/1 200 26.5ms
```

That's why a timing or logging middleware writes its line in `res.on('finish')`, where the status code is final:

```
export function timing(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)}ms id=${req.id}`);
  });
  next();
}
```

`finish` fires when the response has been handed to the operating system. `close` fires when the connection closes, including when the client gives up early, so use `close` to stop expensive work for a client that has left.

### Errors in async middleware: Express 4 vs 5

| | Express 4 | Express 5 |
|---|---|---|
| `throw` in a sync middleware | Goes to the error handler | Goes to the error handler |
| Rejected promise in an `async` middleware | **Not caught.** Unhandled rejection, and the request hangs | Express calls `next(err)` for you |
| What you write in Express 4 | `.catch(next)`, a wrapper, or `express-async-errors` | Nothing extra |
| Error in a callback or `setTimeout` | Call `next(err)` yourself | Still call `next(err)` yourself |

So in an interview, say which version you mean. Many codebases still run Express 4, where `loadUser` above would leave the request hanging if the database call fails.

### What next() can take

| Call | Result |
|---|---|
| `next()` | The next matching function |
| `next(err)` | Skips normal middleware and goes to the error handlers (four arguments) |
| `next('route')` | Skips the rest of this route's handlers and tries the next matching route |
| `next('router')` | Leaves the current router and goes back to the parent |

### The error handler at the end

```
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);       // already streaming: let Express close the connection
  req.log?.error({ err, id: req.id });
  res.status(err.status ?? 500).json({ error: err.expose ? err.message : 'Internal error', requestId: req.id });
}
```

Express recognises it by its **four parameters**, so keep `next` in the list even if you never call it.

### A rate limiter: why a variable isn't enough

A `Map` of counts works on one process. With four processes behind a load balancer, each has its own `Map`, so a client gets four times the limit, and a restart resets it. Keep the counter in **Redis** with `INCR` and `EXPIRE`, or use `express-rate-limit` with a Redis store.
#pit
Calling `next()` and also sending a response :: The next function tries to send too, and you get `ERR_HTTP_HEADERS_SENT`. Use `return res.status(...).json(...)` so the function stops there.
Code after `next()` that expects the result :: The handler may still be waiting for the database. Do end-of-request work in `res.on('finish')`.
An `async` middleware in Express 4 without `.catch(next)` :: A rejected promise isn't caught, the error handler never runs and the request hangs. Express 5 fixes this.
An error handler with three parameters :: Express treats it as normal middleware and skips it for errors. It needs `(err, req, res, next)`.
A rate limit that keeps counts in a variable :: Each process has its own counter. Use Redis when there's more than one process.
Keeping per-request data in a module variable :: All requests share it, so one user can see another's data. Put it on `req` or `res.locals`.
#iq
How do you write a middleware with options? :: Write a factory: a function that takes the options and returns `(req, res, next) => {…}`. The returned function closes over the options, so you build it once at startup, not on every request. For example `requireKey(keys)` returns a middleware that checks `x-api-key` against that set. It's the same pattern `cors()` and `express.json()` use.
How do you pass data from a middleware to a handler? :: Put it on `res.locals` or on `req`. Both exist only for this one request, so concurrent requests can't see each other's data. `res.locals` is meant for exactly this and is also available to templates. In TypeScript, extend the `Request` or `Locals` type so the handler knows the field exists. Never use a module variable, because every request shares it.
How do you run code after the response is sent? :: Listen for `res.on('finish')`, which fires when the response has been fully handed to the OS, and the status code is final. Use `res.on('close')` when you need to know that the client disconnected early, for example to cancel a slow query. Code right after `next()` is the wrong place, because `next()` returns as soon as the next function returns, often before an async handler has replied.
What does `next('route')` do? :: It skips the remaining handlers of the current route and continues with the next route that matches the same path. It only works in handlers added with `app.METHOD()` or `router.METHOD()`, not in `app.use()`. A typical use is a conditional check, such as sending admins to a different handler for the same URL. `next('router')` goes further and leaves the whole router.
How would you add logging with the duration? :: Take a high-resolution start time with `process.hrtime.bigint()`, register `res.on('finish')`, and call `next()`. In the listener, log method, URL, `res.statusCode`, the duration and a request id. Mount it near the top so it covers every route, after the request-id middleware. In production I'd use `pino-http`, which does this and writes JSON lines that a log system can search.
#take
- Send a response or call `next()`, never both, and never neither.
- Middleware runs in the order you `app.use` it; the error handler goes last.
- `next()` returns before an async handler finishes: use `finish` for end-of-request work.
- Express 5 forwards rejected promises; Express 4 needs `.catch(next)`.
- Per-request data goes on `req` or `res.locals`; shared counters go in Redis.
#check
Where does a middleware log the final status code? || Before next() || Right after next() || *In res.on('finish') || In the error handler :: Only then is the response complete. Right after next() the handler may still be waiting.
What does next(err) do? || Ends the process || Retries the route || Calls the next route || *Skips to the error handlers :: All normal middleware in between is skipped.
#cards
Skip to the error handler :: `next(err)`
Data that lives for one request :: `res.locals` or `req`
Event when a response is fully sent :: `finish`
#play Build a tiny Express
// Express in 25 lines: a list of functions and an index.
function tinyExpress() {
  const stack = [];
  const app = (req, res) => {
    let i = 0;
    const next = err => {
      const fn = stack[i++];
      if (!fn) return res.send(err ? 500 : 404, err ? err.message : 'Not found');
      const isErrorHandler = fn.length === 4;
      try {
        if (err) return isErrorHandler ? fn(err, req, res, next) : next(err);
        return isErrorHandler ? next() : fn(req, res, next);
      } catch (e) { next(e); }
    };
    next();
  };
  app.use = fn => stack.push(fn);
  app.get = (path, fn) => app.use((req, res, next) => (req.path === path ? fn(req, res, next) : next()));
  return app;
}

const app = tinyExpress();
app.use((req, res, next) => { console.log('1. log', req.path); next(); });
app.use((req, res, next) => (req.path === '/admin' ? res.send(401, 'No key') : next()));
app.get('/hello', (req, res) => res.send(200, 'Hi!'));
app.get('/boom', () => { throw new Error('Something broke'); });
app.use((err, req, res, next) => res.send(500, 'Handled: ' + err.message));

for (const path of ['/hello', '/admin', '/boom', '/nothing'])
  app({ path }, { send: (status, body) => console.log('   ->', status, body) });

@@ ex-errors | Errors and validation in Express
#why
Interviewers look at what your API says when things go wrong. A junior answer adds `try/catch` to each handler. A strong answer has **one error format, one error handler and validation at the door**, and also knows the cases that bypass the handler: Express's own default handler leaking stack traces, body-parser errors with their own status codes, an error after the response started, and a throw inside a timer that kills the whole process.
#model
In Express an error travels down the same middleware list as a request, but it skips every normal function and stops only at functions with four parameters, `(err, req, res, next)`. I start that trip by throwing in a handler, by rejecting a promise in Express 5, or by calling `next(err)` from a callback. So I put one error handler at the end, and it's the single place that decides the status code, what the client sees and what gets logged: a stable error code and a safe message for 4xx, a generic message and a log line for 5xx. Without it, Express's default handler answers in HTML, with the stack trace if `NODE_ENV` isn't `production`.

**If they ask for an analogy:** one complaints desk at the end of a corridor. Anyone can send a complaint there, and only that desk decides what the customer is told.

#body
### What happens without your own handler

I threw a `TypeError` in a route and sent bad JSON to `express.json()`, with no error handler of mine (Express 5.3):

| Case | Status | Body without `NODE_ENV` | Body with `NODE_ENV=production` |
|---|---|---|---|
| Bug in a handler | 500 | HTML page with the **full stack trace and file paths** | `Internal Server Error` |
| Malformed JSON | 400 | HTML with the `SyntaxError` and stack | `Bad Request` |
| Body over the limit | 413 | HTML with the `PayloadTooLargeError` and stack | `Payload Too Large` |

So a server started without `NODE_ENV=production` tells attackers your folder layout. And an API that answers errors in **HTML** breaks every client that parses JSON. Both are reasons for your own handler.

### One error class, one handler

```
export class AppError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.expose = status < 500;          // safe to show the message to the client
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);  // the response already started
  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error({ id: req.id, err });   // or your logger
  res.status(status).json({
    error: {
      code: err.code ?? err.type ?? 'internal',
      message: err.expose ? err.message : 'Something went wrong',
      fields: err.fields,
    },
  });
}
```

The `status` and `expose` fields are not invented: they follow the convention of the `http-errors` package, which Express's own body parser uses. That's why one handler covers both your errors and the parser's.

### Validation at the door

```
import { z } from 'zod';

export const validate = schema => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const { formErrors, fieldErrors } = z.flattenError(result.error);
    throw new AppError(422, 'invalid_body', 'Some fields are wrong', { ...fieldErrors, _: formErrors });
  }
  req.body = result.data;                  // parsed, typed, unknown keys gone
  next();
};

const newUser = z.strictObject({ email: z.email(), age: z.int().min(18) });

app.use(express.json({ limit: '1kb' }));
app.post('/users', validate(newUser), (req, res) => res.status(201).json(req.body));
app.use((req, res) => { throw new AppError(404, 'no_route', 'No such route'); });
app.use(errorHandler);                     // last
```

What the client got when I ran it:

| Request | Status | `error` in the body |
|---|---|---|
| Valid user | 201 | (the user) |
| `{"email":"nope","age":15.5,"isAdmin":true}` | 422 | `invalid_body`, `email: ["Invalid email address"]`, `age: ["Invalid input: expected int, received number"]`, and the unknown `isAdmin` key in `_` |
| `{"email":` (broken JSON) | 400 | `entity.parse.failed` |
| A 2 KB body | 413 | `entity.too.large` |
| A `TypeError` in a handler | 500 | `internal`, "Something went wrong" |
| Unknown path | 404 | `no_route` |

After `validate`, the handler can trust `req.body`: it has the right types, and fields like `isAdmin` can't slip through to the database.

### Errors Express can't catch

| Where the error happens | What I saw |
|---|---|
| `throw` in a handler, or a rejected promise in Express 5 | Goes to the error handler |
| `throw` inside `setTimeout` or an event listener | **The process exited with code 1**. The handler had already returned, so Express never saw it |
| `throw` after `res.write()` started a response | The status was already sent, so Express can only cut the connection; the client got a socket error |

For callback code, catch the error and call `next(err)` yourself. For the process-level case, let it crash and have a process manager restart it: after an unknown exception the state can't be trusted.

### Expected errors and bugs

- **Expected** (bad input, not found, no permission, conflict): a 4xx with a stable `code` the client can switch on. Don't log them as errors, or your alerts fill with noise.
- **Bugs** (a field of `undefined`, a failed query): a 500 with a generic message, logged with the request id so you can find the stack trace.
#pit
`try/catch` in every handler :: Repeated code, and one is always forgotten. Throw, and handle it once.
Running without `NODE_ENV=production` :: Express's default handler sends the stack trace and file paths to the client.
A callback that throws later :: An error inside `setTimeout` or an old callback API isn't caught by Express and crashes the process. Pass it to `next(err)`.
Sending the database error message to the client :: It shows table and column names. Only send messages you marked as safe.
Status 200 with `{ error: … }` :: Clients, caches and monitoring all think it worked.
Ignoring `formErrors` from Zod :: Unknown keys in a strict object are reported there, not in `fieldErrors`, so the client never learns why it failed.
#iq
How do you handle errors in one place? :: I throw an error object with `status`, a stable `code` and an `expose` flag from anywhere, and one four-argument middleware registered after all routes and the 404 turns it into JSON. It logs only 5xx errors with the request id, and hides their message behind "Something went wrong". Because body-parser errors use the same `status` and `expose` convention, malformed JSON gets a 400 and an oversized body a 413 without extra code.
Does Express 5 catch all async errors? :: It catches what an async handler throws and promises it returns or awaits that reject. It doesn't catch errors thrown later from a callback, a timer or an event listener, because the handler has already returned; I measured one in `setTimeout` exiting the process with code 1. Those must call `next(err)` themselves. Express 4 doesn't catch rejected promises at all, so you need `.catch(next)` or a wrapper.
Why check `res.headersSent`? :: Once the first byte of the response is sent, the status code and headers can't change. If a stream fails halfway, your handler can't send a JSON error any more. Calling `next(err)` hands it to Express's default handler, which closes the connection, so the client sees a broken response instead of a truncated one that looks complete. Without the check you'd get `ERR_HTTP_HEADERS_SENT` inside your error handler.
Where do you validate input? :: At the edge, in a middleware before the handler, with a schema library such as Zod. The schema checks types, ranges and formats, removes unknown fields with a strict object, and replaces `req.body` with the parsed value, so the handler only sees valid data. I do the same for params and query, which are strings. Business rules that need the database, such as "email already taken", stay in the service and return a 409.
400 or 422 for wrong input? :: The RFCs allow both. Common practice: 400 for a request that can't be read at all, such as broken JSON (that's what `express.json()` sends), and 422 for valid JSON whose values break the rules. What matters more is consistency and a stable error `code` with per-field messages, because clients build their error display on that, not on the status alone.
#take
- Your own error handler, registered last, decides every error response.
- Without it and without `NODE_ENV=production`, Express sends stack traces.
- Use `status`, `code` and `expose`; body-parser errors follow the same convention.
- Validate with a schema before the handler and replace `req.body`.
- Timers and callbacks bypass Express: call `next(err)` or the process dies.
#check
A setTimeout callback in a handler throws. What happens in Express 5? || The error handler answers || The client gets 400 || *The process crashes with an uncaught exception || Nothing :: The handler has already returned, so Express can't catch it. Catch it and call next(err).
The client sends broken JSON to a route behind express.json(). What does your error handler receive? || Nothing, the route runs with an empty body || *An error with status 400 and type entity.parse.failed || A 500 TypeError || A 422 from Express :: The body parser creates an http-errors style error, so one handler covers it.
#cards
Can you still change the status? :: Only while `res.headersSent` is false
What the default handler leaks without `NODE_ENV=production` :: The stack trace and file paths
Error `type` for a body over the limit :: `entity.too.large`, status 413

@@ ex-security | Cookies, CORS and secure defaults
#why
"How would you make this Express app safe?" is a common end to a live coding round. A list of packages is a junior answer. A senior answer explains **what each setting stops**, and knows the traps that look safe but aren't: CORS doesn't protect your API, `trust proxy: true` lets clients choose their IP, and the Express 4 query parser turns a URL into a MongoDB operator.
#model
I start from the fact that a new Express app has no security headers, no rate limit and no idea about proxies, and it even announces itself with `X-Powered-By: Express`. Every protection is middleware I add, and each one answers one question. What may the browser do with my responses? That's `helmet`, CORS and cookie flags. How much may a client send? That's the body limit and the rate limit. And who is the client really? That's `trust proxy`, set to the number of proxies, never `true`. I always add that CORS and cookie flags are instructions to browsers: curl and scripts ignore them, so authentication and validation on the server are what actually protect the API.

**If they ask for an analogy:** a new house without locks. Nothing is broken, but every lock is your job.

#body
### The baseline

```
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

const ALLOWED = new Set(['https://app.example.com']);

export function secure(app) {
  app.set('trust proxy', 1);                       // exactly one proxy (the load balancer)
  app.use(helmet());                               // security headers, removes X-Powered-By
  app.use(cors({ origin: (o, cb) => cb(null, ALLOWED.has(o)), credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }));
}
```

### What helmet actually adds

Plain Express sent one extra header: `x-powered-by`. With `helmet()` (version 9) the response had 12 security headers instead, and no `x-powered-by`:

| Header | What it stops |
|---|---|
| `content-security-policy` | Injected scripts from other origins running (limits XSS damage) |
| `strict-transport-security` | Downgrade to plain HTTP on later visits |
| `x-content-type-options: nosniff` | The browser guessing a JSON file is a script |
| `x-frame-options` | Your page in someone's iframe (clickjacking) |
| `referrer-policy` | Full URLs with tokens leaking to other sites |
| `cross-origin-opener-policy` and `cross-origin-resource-policy` | Other sites holding a handle to your window or embedding your resources |

For a pure JSON API the CSP matters less than for HTML pages, but `nosniff` and HSTS still apply.

### Who is the client? The trust proxy setting

Behind a load balancer, every request comes from the balancer's IP. The real client is in `X-Forwarded-For`. I sent `X-Forwarded-For: 6.6.6.6, 10.0.0.5` (the first address typed by the client, the second added by our proxy):

| `trust proxy` | `req.ip` | `req.protocol` |
|---|---|---|
| `false` (default) | `127.0.0.1` (the proxy) | `http` |
| `true` | `6.6.6.6`, **the address the client invented** | `https` |
| `1` | `10.0.0.5`, the address our proxy saw | `https` |

With `false`, the rate limiter sees one IP for all users and blocks everybody together. With `true`, an attacker sends a new fake IP on every request and never hits the limit. Set it to the **number of proxies** you run, or to their addresses.

### Rate limiting the login

With `limit: 3`, the first three POSTs to `/login` got 200 and the fourth got **429** with `Retry-After: 60`. That turns a password-guessing script from thousands of tries a minute into a handful. The default store is memory, so with several processes each has its own counter: use the Redis store in production.

### CORS: what it does and doesn't do

I ran the `cors` setup above and sent three requests:

| Request | Result |
|---|---|
| Preflight `OPTIONS` from `https://app.example.com` for a PUT | 204 with `access-control-allow-origin: https://app.example.com`, `allow-credentials: true`, `vary: Origin` |
| Preflight from `https://evil.example` | No CORS headers, so a browser refuses to send the PUT |
| A direct `PUT` from `https://evil.example` (as curl or a server would send it) | **200, the route ran and updated the item** |

So CORS stops a browser page on another site from reading your responses. It does not stop the request reaching your code. Authentication and CSRF protection still do that job. Two rules: never reflect any `Origin` back with credentials (that equals allowing everyone), and send `Vary: Origin` so a cache doesn't hand one site's answer to another.

### The query parser trap (Express 4)

With Express 4, `GET /login?password[$ne]=x` gave `req.query.password` as `{ $ne: 'x' }`. Passed to MongoDB as `{ password: req.query.password }`, that matches every user whose password is not "x". Express 5 uses the simple parser and gives a plain string key, but the fix in either version is the same: **validate types** with a schema before a value reaches a query, and use parameterised SQL.

### Session cookies

```
res.cookie('__Host-sid', id, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 3600_000 });
```

That produced `__Host-sid=…; Max-Age=604800; Path=/; Expires=…; HttpOnly; Secure; SameSite=Lax`.

| Option | Protects against |
|---|---|
| `httpOnly` | Scripts reading the cookie after an XSS bug |
| `secure` | Sending it over plain HTTP |
| `sameSite: 'lax'` | The cookie riding along on cross-site form POSTs (most CSRF) |
| The `__Host-` prefix | A subdomain setting or overwriting it; the browser only accepts it with `Secure`, `Path=/` and no `Domain` |

`SameSite=Lax` still sends the cookie on top-level GET navigation, so a GET route must never change data.
#pit
`Access-Control-Allow-Origin: *` with cookies :: Browsers refuse the combination. Send the exact origin from an allow list.
Reflecting any origin that asks :: That's the same as allowing everyone, but with cookies.
`trust proxy` set to `true` :: A client invents its IP with `X-Forwarded-For` and escapes the rate limit. Use the number of proxies.
Thinking CORS protects the API :: It only limits browsers. My direct PUT from a foreign origin still ran the route.
A rate limit with the memory store on several processes :: Each process counts alone, so the real limit is multiplied. Use Redis.
Passing `req.query` values straight to MongoDB :: In Express 4 they can be objects such as `{ $ne: 'x' }`. Validate types first.
#iq
How do you secure an Express app? :: `helmet()` for security headers, `trust proxy` set to the number of proxies so `req.ip` is right, a body size limit, schema validation of every input, a Redis-backed rate limit on login and other expensive routes, CORS with an exact allow list, `httpOnly`, `secure` and `sameSite` session cookies, parameterised queries, and `npm audit` in CI. Errors return generic messages, and the app runs with `NODE_ENV=production` so Express hides stack traces.
What is a CORS preflight? :: Before a cross-origin request that isn't "simple", such as a PUT or one with a JSON content type or an `Authorization` header, the browser sends an `OPTIONS` request with the method and headers it wants. The server answers with `Access-Control-Allow-Origin`, `-Methods` and `-Headers`, usually 204, without running the route. If the answer doesn't allow it, the browser never sends the real request. Simple GETs and form POSTs skip the preflight, which is why CORS isn't CSRF protection.
Why `Vary: Origin`? :: When the `Access-Control-Allow-Origin` value depends on the request's `Origin`, two sites get different headers for the same URL. `Vary: Origin` tells caches and CDNs to keep one copy per origin. Without it, a CDN could store the answer made for `app.example.com` and serve it to another site, so that site either gets wrongly allowed or legitimate users get CORS errors. The `cors` package adds it for you.
What does `trust proxy` do? :: It tells Express how far to trust `X-Forwarded-For` and `X-Forwarded-Proto` when computing `req.ip`, `req.protocol` and `req.secure`. With one load balancer, set it to `1`: Express takes the last address added, which our proxy wrote. I measured `true` returning the address the client typed itself, so anyone can fake their IP, and `false` returning the proxy's IP, so all users share one rate limit.
Sessions in Express: where are they stored? :: The cookie holds only a random session id, signed with a secret. The data lives on the server. The default store of `express-session` is memory: it grows without limit, isn't shared between processes, and is lost on restart, so production uses Redis or a database. I set `httpOnly`, `secure`, `sameSite: 'lax'`, regenerate the id after login to stop session fixation, and destroy it on logout.
#take
- Each protection is a middleware you add; Express starts with none.
- `helmet()` adds about a dozen headers and removes `X-Powered-By`.
- `trust proxy` is the number of proxies, never `true`.
- CORS and cookie flags instruct browsers; they don't protect the API from curl.
- Validate types so query values can't become database operators.
#check
Behind a load balancer, all users hit the rate limit together. Why? || The limit is too low || CORS is missing || *Every request seems to come from the proxy's IP || Cookies are off :: Set trust proxy to the number of proxies so req.ip is the client.
A request from a site that isn't in your CORS allow list sends PUT /items/1 with curl. What happens? || The server answers 403 || The preflight blocks it || *The route runs, CORS only limits browsers || Express drops it :: CORS headers tell browsers what they may read. Server-side checks must stop the request.
#cards
Cookie options for a session :: `httpOnly`, `secure`, `sameSite: 'lax'`, ideally a `__Host-` name
`trust proxy` with one load balancer :: `1`, not `true`
Header plain Express adds that helmet removes :: `X-Powered-By: Express`

@@ ex-structure | Structure and testing of an Express app
#why
"How do you organise an Express project?" has no official answer, and that's the point: Express gives you no structure, so the interviewer learns how **you** keep a codebase testable as it grows. Strong answers name three things: business rules that don't know about HTTP, dependencies passed in instead of imported, and an app you can build without opening a port.
#model
I split the code by what it depends on. Routes depend on HTTP: they read `req`, call one service method and shape the response. Services hold the business rules, like "an order needs items", and depend only on plain data and on the repositories I pass in. Repositories depend on the database. Dependencies point inwards only, so the same rules run from an HTTP route, a queue worker, a script or a test. In practice that means feature folders, factory functions like `createOrderService({ repo, mail })` instead of imports, and an `app.js` that builds the app without listening, so tests can call it through supertest without opening a port.

**If they ask for an analogy:** a restaurant. The waiter takes the order, the cook knows the recipes and the store room holds the ingredients; a cook who also waits tables can't be replaced or tested alone.

#body
### By feature, not by type

```
src/
  orders/   orders.routes.js  orders.service.js  orders.repo.js  orders.test.js
  users/    …
  shared/   errors.js  validate.js
  app.js     builds the app from its dependencies (no listen, no connect)
  server.js  reads config, connects to the database, calls createApp, listens
```

| | Folders by type (`controllers/`, `services/`, `models/`) | Folders by feature (`orders/`, `users/`) |
|---|---|---|
| One feature change touches | 4 or more folders | One folder |
| Who owns what | Unclear | One team per folder |
| Deleting a feature | Hunt in every folder | Delete one folder |
| Works well for | A tiny app | Anything that grows |

### The service: rules only

```
import { AppError } from '../shared/errors.js';

export const createOrderService = ({ repo, mail }) => ({
  async place(userId, items) {
    if (!items?.length) throw new AppError(422, 'empty_order', 'An order needs at least one item');
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const order = await repo.save({ userId, items, total });
    await mail.send(userId, `Order ${order.id} received`);
    return order;
  },
});
```

It never sees `req` or `res`. It throws an error with a status, and the app's error handler turns that into a response. This is dependency injection without a framework: a factory function that takes what it needs.

### The route and the app

```
// orders.routes.js
export function ordersRouter({ orders }) {
  const r = Router();
  r.post('/', async (req, res) => {
    const order = await orders.place(req.get('x-user'), req.body.items);
    res.status(201).location(`/orders/${order.id}`).json(order);
  });
  return r;
}

// app.js
export function createApp(deps) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use('/orders', ordersRouter(deps));
  app.use(errorHandler);
  return app;
}

// server.js: the only file that connects and listens
const pool = new Pool({ connectionString: config.DATABASE_URL });
const orders = createOrderService({ repo: createOrderRepo(pool), mail: createMailer(config) });
createApp({ orders }).listen(config.PORT);
```

`server.js` is the **composition root**: the one place that knows which real implementations are used.

### Tests over HTTP, with fakes passed in

```
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

function setup() {
  const sent = [];
  const orders = createOrderService({
    repo: { save: async o => ({ id: 7, ...o }) },
    mail: { send: async (...args) => sent.push(args) },
  });
  return { app: createApp({ orders }), sent };
}

test('places an order and mails the user', async () => {
  const { app, sent } = setup();
  const res = await request(app).post('/orders').set('x-user', 'u1')
    .send({ items: [{ price: 50, qty: 2 }, { price: 30, qty: 1 }] });
  assert.equal(res.status, 201);
  assert.equal(res.headers.location, '/orders/7');
  assert.equal(res.body.total, 130);
  assert.deepEqual(sent, [['u1', 'Order 7 received']]);
});

test('hides internal errors behind a 500', async () => {
  const orders = createOrderService({ repo: { save: async () => { throw new Error('db down: orders table locked'); } }, mail: {} });
  const res = await request(createApp({ orders })).post('/orders').send({ items: [{ price: 1, qty: 1 }] });
  assert.equal(res.status, 500);
  assert.equal(res.body.error.message, 'Something went wrong');
});
```

I ran four tests like these (success, empty order 422, hidden 500, and the service called directly without HTTP) with `node --test`: all passed in about **0.2 seconds** in total. `supertest` binds the app to a temporary port per request and closes it, so nothing stays open.

### The mistake that hangs a test run

I then moved `app.listen(3000)` into the module that exports the app and tested it the same way. The test itself **passed**, but the test file never finished, because the open server kept Node's event loop alive. Without a timeout the run hung until I killed it after 15 seconds; with `--test-timeout=3000` it was reported as `test timed out after 3000ms`. That's the practical reason `app.js` must not listen.

### Which tests where

| Test type | What it covers | Speed |
|---|---|---|
| Service unit tests with fakes | Rules with many cases (prices, discounts, permissions) | Milliseconds |
| HTTP tests with supertest and fakes | Routing, validation, status codes, error format | Milliseconds |
| HTTP tests against a real test database | Queries, constraints, transactions | Seconds |
| A few end-to-end tests | The deployed system works together | Slow, keep few |

Fakes are cheap but can lie about the database, so repository code gets tests against a real Postgres (for example in a container), not a fake.
#pit
`app.listen` in the same file as the app :: Importing it in a test opens a port, and the test run never exits.
Services that take `req` and `res` :: You can't call them from a queue worker, a script or a unit test.
Importing the database client directly everywhere :: Replacing it in tests needs module mocking tricks. Pass it in from one composition root.
Folders by type in a large app :: One change touches `controllers`, `services`, `models` and `routes`. Group by feature.
Only fake repositories in tests :: SQL mistakes, missing indexes and constraint errors are never tested. Test the repository against a real database.
Reading `process.env` inside services :: Hidden inputs and untestable branches. Validate config once at startup and pass values in.
#iq
How do you structure a large Express app? :: By feature folders, each with thin routes, a service for the rules and a repository for data, plus a `shared` folder for errors and validation. `app.js` exports `createApp(deps)`, which builds the Express app without connecting or listening. `server.js` is the composition root: it validates config, creates the database pool and real services, and calls `listen`. Dependencies point inwards, so services never import Express.
How do you do dependency injection without a framework? :: With factory functions: `createOrderService({ repo, mail })` returns an object whose methods close over those dependencies. One composition root, usually `server.js`, creates the real implementations once and wires them together; tests pass fakes instead. It's explicit, type-checks well in TypeScript, and needs no decorators or container. A container like Nest's pays off only when the graph of dependencies gets large.
How do you test an Express API? :: Most tests go through HTTP with supertest against `createApp`, passing fake services or repositories, which checks routing, validation and error format in milliseconds; my four tests ran in about 0.2 seconds. Rules with many cases get plain unit tests on the service. Repository code is tested against a real test database, because fakes can't catch SQL mistakes. A few end-to-end tests check the deployed system.
When would you move from Express to NestJS? :: When several teams build many services and each Express project invents its own structure, DI style and error handling, Nest's fixed conventions, container and built-in guards and pipes save more than they cost. For a small API or a team that already has a clean factory-based structure, Express plus a few conventions is simpler and has fewer concepts to learn. It's a team-scaling decision more than a performance one.
#take
- Build the app in `app.js`, connect and listen only in `server.js`.
- Services hold the rules and know nothing about HTTP.
- Pass dependencies in through factories from one composition root.
- Test mostly through HTTP with fakes; test repositories against a real database.
#check
Why export createApp instead of a running server? || It's faster || Express requires it || *Tests can build it with fake dependencies and no open port || It avoids async :: A listening server keeps the test run from exiting; server.js connects and listens instead.
#cards
Test HTTP routes without opening a port yourself :: `supertest`
Where the business rules live :: In the service, with no `req` or `res`
The one file that creates real dependencies and calls `listen` :: `server.js`, the composition root

@@ fs-core | Fastify: schemas, hooks and plugins
#why
Fastify comes up as "have you used anything besides Express?" Three ideas make it different: schemas, hooks with fixed places, and plugins with their own scope.
#model
Express is one **long corridor** that everyone walks through. Fastify is a **building with rooms**. What you install in one room (a plugin) is only there, unless you put it in the hallway.
#body
### A schema does two jobs

```
import Fastify from 'fastify';

export function build() {
  const app = Fastify();

  app.post('/users', {
    schema: {
      body: {
        type: 'object',
        required: ['email'],
        properties: { email: { type: 'string', format: 'email' }, age: { type: 'integer', minimum: 18 } },
      },
      response: {
        201: { type: 'object', properties: { id: { type: 'integer' }, email: { type: 'string' } } },
      },
    },
  }, async (req, reply) => {
    reply.code(201);
    return { id: 1, ...req.body, passwordHash: 'never sent' };
  });

  return app;
}
```

1. **Validation**: a wrong body gets a 400 before your code runs.
2. **Serialization**: only fields in the response schema are sent. That's faster than `JSON.stringify`, and `passwordHash` can't leak.

Handlers **return** the answer. You don't call `res.json()`.

### Hooks

| Hook | Typical use |
|---|---|
| `onRequest` | Authentication, before the body is read |
| `preValidation` | Change the input before the check |
| `preHandler` | Permissions that need the checked body |
| `onSend` | Change the finished answer |
| `onResponse` | Metrics |

### Plugins have a scope

```
export function buildWithPlugins() {
  const app = Fastify();
  app.register(async admin => {
    admin.addHook('onRequest', async (req, reply) => {
      if (req.headers['x-key'] !== 'secret') return reply.code(401).send({ error: 'No key' });
    });
    admin.get('/stats', async () => ({ users: 2 }));
  }, { prefix: '/admin' });
  app.get('/health', async () => ({ ok: true }));
  return app;
}
```

The hook protects only `/admin`. To share a decorator or hook with the rest of the app, wrap the plugin in `fastify-plugin`.

### Tests

```
const res = await build().inject({ method: 'POST', url: '/users', payload: { email: 'a@b.in' } });
console.log(res.statusCode, res.json());
```

`inject` runs the request without a network port.
#pit
A field is missing in the answer :: It isn't in the response schema. That's the protection working.
Calling `reply.send()` and returning a value :: In an async handler, do one of them. Return `reply` if you've already sent.
A decorator isn't found outside its plugin :: Plugins are closed. Use `fastify-plugin` to open one.
Choosing it only for benchmarks :: With a database call of 5 ms, the framework is rarely what's slow.
#iq
Express vs Fastify? :: Express has the largest number of examples and packages. Fastify has validation and fast serialization from schemas, hooks in fixed places, plugin scopes and logging built in. I'd take Fastify for a new API and keep Express where it works.
Why is Fastify faster? :: It compiles the schemas into functions for checking and for writing JSON, and it has a fast router. The difference matters with many small requests.
What is encapsulation in Fastify? :: Hooks, decorators and routes registered in a plugin are visible only there and in its children. `fastify-plugin` removes that border.
Why declare a response schema? :: It makes the output faster, documents it and drops every field that isn't listed.
How do you use Express middleware in Fastify? :: With `@fastify/express` or `@fastify/middie`, mainly as a step during a migration.
#take
- The schema checks the input and filters the output.
- Return the answer from the handler.
- Hooks have fixed places.
- Plugins are closed by default.
- Test with `inject`.
#check
A Fastify handler returns passwordHash, but the client never sees it. Why? || It's encrypted || *The response schema doesn't list it || onSend removed all fields || Objects are frozen :: Only declared fields are written.
A hook is added inside a registered plugin. Where does it run? || For every route || Only for GET || *For routes in that plugin and its children || Nowhere :: That's encapsulation.
#cards
Test a route in Fastify :: `app.inject()`
Share a plugin's decorators with the parent :: `fastify-plugin`
Status for a failed schema in Fastify :: 400

@@ ex-output | What does this server answer?
#why
Some interviewers show you ten lines of Express and ask what the client gets. It's the server version of "what does this log?", and it tests order more than syntax.
#model
Read it like the router does: from the **top**, one function at a time, asking "does it match, and does it answer?"
#body
All examples use Express 5. Decide on the status and the body before you open the answer.

### 1. Order

```
app.get('/a', (req, res) => res.send('route'));
app.use((req, res, next) => { res.set('x-powered', 'me'); next(); });
```

Does GET `/a` have the header `x-powered`?

?> No. The route answers first, so the middleware below it never runs. Middleware that must run for a route goes above it.

### 2. A prefix

```
app.use('/api', (req, res) => res.send(req.path + ' ' + req.originalUrl));
```

What does GET `/api/users` return?

?> `/users /api/users`. Inside a mounted function, `req.path` no longer contains the mount path. `originalUrl` keeps everything.

### 3. Two answers

```
app.get('/b', (req, res) => {
  if (!req.query.id) res.status(400).send('id missing');
  res.send('ok');
});
```

What does the client get for GET `/b`?

?> 400 and "id missing". Then the second `send` throws "Cannot set headers after they are sent", which ends up in the error handler and your log. A `return` is missing.

### 4. Async

```
app.get('/c', async (req, res) => {
  throw Object.assign(new Error('gone'), { status: 410 });
});
app.use((err, req, res, next) => res.status(err.status ?? 500).send(err.message));
```

?> 410 and "gone". Express 5 passes the rejected promise to the error handler. In Express 4 the request would hang.

### 5. Three parameters

```
app.get('/d', () => { throw new Error('secret detail'); });
app.use((err, req, res) => res.status(500).send('Sorry'));
```

Does the client see "Sorry"?

?> No. With three parameters Express takes it for normal middleware, so errors skip it. The built-in handler answers with 500 and, outside production, the stack trace. Keep `next`, even if you don't use it.

### 6. A number

```
app.get('/e', (req, res) => res.json(req.query.a + req.query.b));
```

What does GET `/e?a=1&b=2` return?

?> `"12"`. Query values are strings, so `+` joins them. Convert them with `Number` and check for `NaN`.

### 7. After next()

```
app.use((req, res, next) => { next(); console.log('after'); });
app.get('/f', async (req, res) => {
  await new Promise(r => setTimeout(r, 50));
  console.log('handler');
  res.send('ok');
});
```

What's the order in the log?

?> `after`, then `handler`. `next()` returns as soon as the handler reaches its first `await`.
#pit
Reading the routes as a table :: They're a sequence. The position decides.
Assuming Express 4 behaviour :: Ask which version it is. The async example has a different answer.
Forgetting the built-in error handler :: Without your own, Express sends HTML, with the stack outside production.
#iq
`req.path` vs `req.originalUrl`? :: `path` is relative to where the function is mounted. `originalUrl` is what the client asked for, including the query.
What does "Cannot set headers after they are sent" mean? :: The code tried to answer twice. Usually a `return` is missing after an early response, or both a callback and the main code answer.
What does Express send if there's no error handler? :: Status 500, or the status on the error, as an HTML page. It contains the stack unless `NODE_ENV` is `production`.
What happens to a request that matches no route? :: Express answers 404 with a short HTML text. Add your own function after all routes to send JSON instead.
#take
- Go from top to bottom.
- Four parameters make an error handler.
- Query values are strings.
- `next()` doesn't wait for async work.
#check
An error handler has the signature (err, req, res). What does Express do? || Calls it for errors || Throws at startup || *Treats it as normal middleware || Adds next itself :: It counts the parameters and needs four.
#cards
Full URL inside a mounted router :: `req.originalUrl`
`'1' + '2'` from a query :: `'12'`
