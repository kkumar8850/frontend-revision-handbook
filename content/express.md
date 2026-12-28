@@ ex-app | Express basics: routing, requests and responses
#why
Express questions start simple: "how do you read a query parameter?" Then they check whether you know what changed in Express 5.
#model
An Express app is a **list of rules**, read from top to bottom. Each rule says "if the method and path match, run this function". The first function that answers ends the search.
#body
### Where the data comes from

| You want | Read | Example |
|---|---|---|
| Part of the path | `req.params.id` | `/users/42` |
| After the `?` | `req.query.page` | `/users?page=2` |
| The body | `req.body` | JSON or a form |
| A header | `req.get('authorization')` | |

Everything in `params` and `query` is a **string**, and a query value can also be an array or missing. Check it before you use it.

### A router for one resource

```
import { Router } from 'express';

const users = [{ id: 1, name: 'Asha' }, { id: 2, name: 'Ravi' }];
export const usersRouter = Router();

usersRouter.get('/', (req, res) => {
  const search = String(req.query.search ?? '').toLowerCase();
  res.json(users.filter(u => u.name.toLowerCase().includes(search)));
});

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
```

```
app.use(express.json());
app.use('/users', usersRouter);
```

A `Router` is a small app. It has its own routes and middleware, and you mount it under a path.

### What changed in Express 5

- A rejected promise in a handler goes to the error handler by itself.
- Wildcards need a name: `/files/*path` instead of `/files/*`.
- Optional parts use braces: `/users{/:id}` instead of `/users/:id?`.
- `req.query` can't be reassigned any more.
- `req.body` is `undefined` if no parser ran. It used to be `{}`.
#pit
`/users/:id` registered before `/users/me` :: "me" is taken as an id. Put fixed paths first.
Forgetting `express.json()` :: `req.body` is undefined, and reading a field throws.
No `return` after an early answer :: The code goes on and tries to send a second response.
Comparing `req.params.id === 42` :: The param is a string, so it's never equal.
#iq
`req.params`, `req.query` and `req.body`? :: `params` are named parts of the path, `query` is everything after the question mark, and `body` is the parsed content of the request. The first two contain strings.
`app.use` vs `app.get`? :: `app.use` matches any method and every path that starts with the given one. `app.get` matches only GET and the whole path.
What is `express.Router` for? :: It groups the routes and middleware of one feature. You mount it with a prefix, so each feature lives in its own file.
`res.send` vs `res.json` vs `res.end`? :: `json` turns a value into JSON and sets the content type. `send` chooses the type from the value. `end` finishes without doing anything else.
What's new in Express 5? :: Async errors are forwarded automatically, wildcard and optional paths have a new syntax, and several old methods were removed. The upgrade is mostly changing paths.
How do you serve static files? :: With `express.static('public')`. In production a CDN or a proxy such as Nginx usually does it, because it's faster and keeps Node free.
#take
- Routes are checked from top to bottom.
- Params and query values are strings.
- One router per feature.
- Fixed paths before paths with parameters.
- Express 5 forwards async errors.
#check
GET /users/me returns "User not found". The routes are /:id, then /me. Why? || me needs a query || *The first route matches me as an id || Routers can't have two routes || The path needs a slash :: Register /me before /:id.
In Express 5, req.body is undefined. What's the likely reason? || The client used GET || *No body parser was registered || The route is async || CORS blocked it :: Add express.json() before the routes.
#cards
Read ?page=2 in Express :: `req.query.page`, a string
Named wildcard in Express 5 :: `/files/*path`
Status and header for a created resource :: 201 and `Location`

@@ ex-middleware | Writing your own middleware
#why
"Write a middleware that…" is the standard Express exercise: timing, a request id, an API key, a rate limit. A junior answer shows a function with `next()`. A strong answer also knows **when the code after** `next()` **runs**, what happens to an error in an `async` middleware, and why a counter in a variable breaks once you run more than one process.
#model
Express keeps an **ordered list of functions** for each app and router. For every request it walks that list from the top. Each function gets `req`, `res` and `next`, and must do exactly one of two things: **send a response**, or **call** `next()` to hand the request to the next matching function. If it does neither, the request hangs until the client times out.

Think of a relay race: each runner carries the baton (the request) one leg and hands it on. A runner who sits down with the baton stops the race.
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
Interviewers look at what your API says when things go wrong. A clean answer has one error format, one error handler and validation at the door.
#model
Errors are **letters to one office**. Any handler can send one by throwing. The office decides what the customer is told and what goes into the files.
#body
### Errors with a status

```
export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: { code: err.code ?? 'internal', message: status >= 500 ? 'Something went wrong' : err.message, fields: err.fields },
  });
}
```

`headersSent` is true when a response has already started, for example while streaming. Then only Express itself can close the connection, so pass the error on.

### Validation as middleware

```
import { z } from 'zod';

export const validate = schema => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const err = new AppError(422, 'invalid_body', 'Some fields are wrong');
    err.fields = z.flattenError(result.error).fieldErrors;
    throw err;
  }
  req.body = result.data;
  next();
};

const newUser = z.strictObject({ email: z.email(), age: z.int().min(18) });
```

```
app.post('/users', validate(newUser), (req, res) => res.status(201).json(req.body));
app.use((req, res) => { throw new AppError(404, 'no_route', 'No such route'); });
app.use(errorHandler);
```

After `validate`, the handler can trust `req.body`. Unknown fields such as `isAdmin` are refused.

### Two kinds of error

- **Expected**: wrong input, not found, no permission. Answer with a 4xx.
- **Bugs**: reading a field of undefined. Answer 500 and log it. If an error reaches `uncaughtException`, log it and restart, because the state can no longer be trusted.
#pit
`try/catch` in every handler :: Repeated code, and one is always forgotten. Throw, and handle it once.
A callback that throws later :: An error inside `setTimeout` or an old callback API isn't caught by Express. Pass it to `next(err)`.
Sending the database error to the client :: It shows table and column names.
Status 200 with `{ error: … }` :: Clients, caches and monitoring all think it worked.
#iq
How do you handle errors in one place? :: Throw an error with a status and a code anywhere. One error middleware at the end turns it into the response and logs the 5xx ones.
Does Express 5 catch all async errors? :: It catches what an async handler throws or rejects. It doesn't catch errors in a callback that runs later, such as in a timer or an event listener.
Why check `res.headersSent`? :: If the response has started, you can't change the status any more. Passing the error on lets Express close the connection.
Where do you validate input? :: At the edge, before the handler, with a schema. The handler then only sees data with the right shape.
400 or 422 for wrong input? :: Both are used. 400 for a request that can't be read, and 422 for a readable one with wrong values. Being consistent matters more.
#take
- Throw anywhere, handle in one place.
- Clients get a code and a safe message.
- Validate before the handler.
- Log only what is your fault: 5xx.
#check
A setTimeout callback in a handler throws. What happens in Express 5? || The error handler answers || The client gets 400 || *It becomes an uncaught exception || Nothing :: The handler has already returned, so Express can't catch it.
Why use z.strictObject for a request body? || It's faster || *Unknown fields are refused || It converts types || It allows null :: A client can't slip in isAdmin.
#cards
Can you still change the status? :: Only while `res.headersSent` is false
Where the error handler goes :: After all routes and the 404
Validate without throwing in Zod :: `safeParse`

@@ ex-security | Cookies, CORS and secure defaults
#why
"How would you make this Express app safe?" is a common end to a live coding round. The list is short, and the reasons matter more than the packages.
#model
A new Express app is a **house without locks**. Nothing is broken, but every lock is your job.
#body
```
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

const ALLOWED = new Set(['https://app.example.com']);

export function secure(app) {
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use('/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }));

  app.use((req, res, next) => {
    const origin = req.get('origin');
    res.vary('Origin');
    if (ALLOWED.has(origin)) {
      res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' });
      if (req.method === 'OPTIONS') {
        res.set({ 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE', 'Access-Control-Allow-Headers': 'content-type' });
        return res.sendStatus(204);
      }
    }
    next();
  });
}
```

- **helmet** sets security headers, such as a Content Security Policy and `X-Content-Type-Options`.
- The **body limit** stops someone from filling your memory.
- The **rate limit** on the login slows down password guessing.
- **trust proxy** tells Express how many proxies stand in front. Without it, `req.ip` is the proxy's address, and everyone shares one limit.

In real projects the `cors` package does the CORS part. Writing it once shows that you know what it sends.

### Session cookies

```
res.cookie('sid', id, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 7 * 24 * 3600_000 });
```

| Option | Protects against |
|---|---|
| `httpOnly` | Scripts reading the cookie after XSS |
| `secure` | Sending it over plain HTTP |
| `sameSite: 'lax'` | Most cross-site form posts (CSRF) |
#pit
`Access-Control-Allow-Origin: *` with cookies :: Browsers refuse the combination. Send the exact origin.
Returning any origin that asks :: That's the same as allowing everyone, but with cookies.
`trust proxy` set to `true` without a proxy :: A client can then invent its IP with `X-Forwarded-For`.
Thinking CORS protects the API :: It only limits browsers. curl ignores it. You still need authentication.
#iq
How do you secure an Express app? :: Security headers with helmet, body limits, validation, rate limits on sensitive routes, strict CORS, safe cookies, parameterised queries, and updated packages.
What is a CORS preflight? :: Before some requests, the browser sends OPTIONS and asks whether the method and headers are allowed. The server answers with the `Access-Control-Allow` headers, without running the route.
Why `Vary: Origin`? :: The response depends on the origin. Without it, a cache could give one site's answer to another.
What does `trust proxy` do? :: It makes Express read the client's address and protocol from the proxy's headers. The number says how many proxies to trust.
Sessions in Express: where are they stored? :: The cookie holds only an id. The default store of `express-session` is memory, which leaks and isn't shared, so production uses Redis or a database.
#take
- Headers, limits, validation and rate limits come first.
- `httpOnly`, `secure` and `sameSite` on every session cookie.
- CORS names exact origins.
- CORS is a browser rule, not authentication.
#check
Behind a load balancer, all users hit the rate limit together. Why? || The limit is too low || CORS is missing || *Every request seems to come from the proxy's IP || Cookies are off :: Set trust proxy to the number of proxies.
Which option keeps JavaScript from reading a cookie? || secure || *httpOnly || sameSite || maxAge :: The browser still sends it with requests.
#cards
Cookie options for a session :: `httpOnly`, `secure`, `sameSite: 'lax'`
Request a browser sends before a cross-origin PUT :: An OPTIONS preflight
Package for security headers :: `helmet`

@@ ex-structure | Structure and testing of an Express app
#why
"How do you organise an Express project?" has no official answer, and that's the point. Interviewers want to hear how you keep it testable when it grows.
#model
Think of a **restaurant**. The waiter (route) takes the order and brings the plate. The cook (service) knows the recipes. The store room (repository) has the ingredients. A cook who also serves tables can't be replaced.
#body
### By feature

```
src/
  orders/   orders.routes.js  orders.service.js  orders.repo.js  orders.test.js
  users/    …
  shared/   errors.js  validate.js
  app.js    builds the app
  server.js connects to the database and listens
```

### Pass dependencies in

```
export const createOrderService = ({ repo, mail }) => ({
  async place(userId, items) {
    if (!items.length) throw new AppError(422, 'empty', 'An order needs items');
    const order = await repo.save({ userId, items, total: items.reduce((s, i) => s + i.price * i.qty, 0) });
    await mail.send(userId, `Order ${order.id} received`);
    return order;
  },
});

export function createApp({ orders }) {
  const app = express();
  app.use(express.json());
  app.post('/orders', async (req, res) => res.status(201).json(await orders.place(req.get('x-user'), req.body.items)));
  app.use(errorHandler);
  return app;
}
```

`createApp` doesn't connect to anything and doesn't listen. A test can give it whatever it needs.

### Test over HTTP

```
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

test('places an order', async () => {
  const sent = [];
  const orders = createOrderService({
    repo: { save: async o => ({ id: 1, ...o }) },
    mail: { send: async (...args) => sent.push(args) },
  });
  const res = await request(createApp({ orders }))
    .post('/orders').set('x-user', 'u1').send({ items: [{ price: 50, qty: 2 }] });

  assert.equal(res.status, 201);
  assert.equal(res.body.total, 100);
  assert.equal(sent.length, 1);
});
```

`supertest` starts the app on a free port and stops it afterwards.
#pit
`app.listen` in the same file as the app :: Importing it in a test opens a port.
Services that take `req` and `res` :: You can't call them from a job or a test.
Importing the database directly everywhere :: Replacing it in tests needs tricks with the module system.
Folders by type in a large app :: One change touches `controllers`, `services`, `models` and `routes`. Group by feature.
#iq
How do you structure a large Express app? :: By feature, with thin routes, services for the rules and repositories for data. `app.js` builds the app and `server.js` starts it.
How do you do dependency injection without a framework? :: With functions that take their dependencies and return the service. One file puts everything together at startup.
How do you test an Express API? :: Mostly over HTTP with supertest against the real app and a test database. Business rules with many cases get unit tests on the service.
When would you move from Express to NestJS? :: When several teams build many services and every project invents its own structure. For a small API the extra concepts cost more than they give.
#take
- Build the app in one file and start it in another.
- Services know nothing about HTTP.
- Pass dependencies in.
- Test through HTTP.
#check
Why export createApp instead of a running server? || It's faster || Express requires it || *Tests can create it with other dependencies and no port || It avoids async :: The server file connects and listens.
#cards
Test HTTP routes without opening a port yourself :: `supertest`
Where the business rules live :: In the service
Who calls `app.listen` :: `server.js` only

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
