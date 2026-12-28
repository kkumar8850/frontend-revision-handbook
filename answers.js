// Short answers shown at the top of a lesson, plus optional text added before (pre) or after (post) its body, a repeated paragraph to remove from it (drop), text to swap (rep), extra pitfalls (pit) and extra interview questions (iq).
// Keep each answer to two or three sentences that answer the lesson's main question directly.
const SHORT_ANS={
'js-loop':{
ans:`<p>JavaScript runs one task at a time. After each task, the browser runs every queued <b>microtask</b> (promise callbacks, the code after an <code>await</code>, <code>queueMicrotask</code>) before it renders or starts the next <b>task</b>, such as a <code>setTimeout</code> callback. That's why a resolved promise's callback always logs before a <code>setTimeout(fn, 0)</code> callback.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>Callback</th><th>Queue</th><th>When it runs</th></tr></thead><tbody>
<tr><td><code>Promise.then</code>, <code>catch</code>, <code>finally</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td>Code after <code>await</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td><code>queueMicrotask</code>, <code>MutationObserver</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td><code>requestAnimationFrame</code></td><td>Rendering step</td><td>Before the next paint, after microtasks</td></tr>
<tr><td><code>setTimeout</code>, <code>setInterval</code></td><td>Task</td><td>In a later task, after at least the delay</td></tr>
<tr><td>Clicks, key presses, <code>MessageChannel</code></td><td>Task</td><td>In a later task</td></tr>
</tbody></table></div>`,
post:`<p>Node.js has its own event loop, with phases plus <code>process.nextTick</code> and <code>setImmediate</code>: see <a href="../nd-loop/">The event loop, nextTick and setImmediate</a>. To practice, try <a href="../js-output/">Predict the output: interview snippets</a>.</p>`},
'nd-loop':{
ans:`<p>Node runs your JavaScript on one thread while libuv loops through phases: timers, pending callbacks, poll for I/O, check for <code>setImmediate</code>, and close callbacks. After every callback it empties the <code>process.nextTick</code> queue and then the promise queue; in an ES module promises come first. File, DNS and some crypto work runs on a 4-thread pool, and any long synchronous code blocks every request.</p>`,
post:`<p>The browser's event loop works differently, with a rendering step between tasks: see <a href="../js-loop/">The JavaScript event loop</a>.</p>`},
'nd-async':{
ans:`<p>Start independent work together, but with a concurrency limit, and make sure every promise is awaited, returned or caught: since Node.js 15 an unhandled rejection ends the process. <code>Promise.all</code> stops waiting at the first failure but doesn't stop the other promises, so pass an <code>AbortSignal</code> when they must stop. Give every call to another service a timeout with <code>AbortSignal.timeout()</code>, and remember that <code>EventEmitter.emit</code> runs its listeners synchronously.</p>`},
'nd-streams':{
ans:`<p>Streams move data in chunks (64 KB by default for files), so memory depends on the chunk size, not the file size. Backpressure is the signal from a slow destination to a fast source: <code>write()</code> returns <code>false</code> when the buffer is full, and the source waits for <code>'drain'</code>. Use <code>pipeline</code> from <code>node:stream/promises</code>: it handles backpressure, forwards errors and destroys every stream if one fails.</p>`},
'nd-scale':{
ans:`<p>Use worker threads for CPU-heavy work inside a request, so the event loop keeps serving other requests, and keep them in a pool. Use more processes (cluster, or more containers behind a load balancer) for more requests per machine, and move shared state such as sessions, rate limits and caches to Redis. Use <code>execFile</code> or <code>spawn</code> with an argument array to run other programs, never <code>exec</code> with user input.</p>`},
'nd-auth':{
ans:`<p>Store passwords with a slow, salted password hash such as Argon2id or scrypt, never SHA-256. For a browser app, a random session id in an <code>HttpOnly</code>, <code>Secure</code> cookie is the simplest safe choice because you can end a session instantly. A JWT is signed, not encrypted, and can't be withdrawn before it expires, so keep access tokens short-lived, rotate refresh tokens, and fix the algorithm, issuer and audience when verifying. Check the owner of every object on every request.</p>`},
'nd-cache':{
ans:`<p>Cache hot reads with cache-aside in Redis: read the cache, on a miss load the database and store it with a lifetime plus some randomness, and delete the key after every write. Protect hot keys from a stampede by letting one request load them. Put work the user needn't wait for on a queue, and make jobs safe to run twice because delivery is at least once. Rate-limit with a token bucket whose counters live in Redis, and answer 429 with <code>Retry-After</code>.</p>`},
'nd-security':{
ans:`<p>Most API holes come from outside data treated as trusted: check the owner of every object in the query, validate input with a schema that rejects unknown fields (including <code>__proto__</code>), use SQL parameters and argument arrays, and check file paths stay inside their folder. Avoid regular expressions with nested repeats, which can block the event loop. Lock dependencies with <code>npm ci</code>, audit them, and remember CORS only controls browsers.</p>`},
'nd-prod':{
ans:`<p>Handle <code>SIGTERM</code>: fail readiness, call <code>server.close()</code> to finish open requests, close pools, then exit, with a hard limit shorter than the platform's grace period. Keep liveness checks to the process itself and put dependencies in readiness. Log JSON with a request id, watch event loop delay and heap after garbage collection, and find leaks by comparing two heap snapshots.</p>`},
'ex-app':{
ans:`<p>Express keeps an ordered list of routes and middleware and tests them from the top for every request; the first route that sends a response wins, so register fixed paths such as <code>/users/me</code> before <code>/users/:id</code>, and group large APIs into routers by prefix (5,000 flat routes cut throughput from about 10,500 to 750 requests per second in my test). <code>req.params</code> values are strings, <code>req.query</code> values can be arrays, and in Express 5 <code>req.body</code> is <code>undefined</code> until a parser such as <code>express.json()</code> ran.</p>`},
'ex-errors':{
ans:`<p>Throw errors that carry a <code>status</code>, a stable <code>code</code> and an <code>expose</code> flag, and handle them in one four-argument middleware registered after all routes and the 404. It returns JSON, hides 5xx messages, logs only 5xx, and passes to <code>next(err)</code> if <code>res.headersSent</code>. Validate input with a schema before the handler. Errors thrown later in a timer or callback bypass Express and crash the process, so call <code>next(err)</code> there.</p>`},
'ex-security':{
ans:`<p>Add <code>helmet()</code> for security headers, a body size limit, schema validation, a Redis-backed rate limit on login, and CORS with an exact allow list. Set <code>trust proxy</code> to the number of proxies, never <code>true</code>, or clients can fake <code>req.ip</code>. Session cookies get <code>httpOnly</code>, <code>secure</code> and <code>sameSite: 'lax'</code>. CORS only instructs browsers: a direct request from another origin still reaches your route, so authentication and validation do the protecting.</p>`},
'ex-structure':{
ans:`<p>Group code by feature, with thin routes, services that hold the business rules and know nothing about HTTP, and repositories for the database. <code>app.js</code> exports <code>createApp(deps)</code> without connecting or listening; <code>server.js</code> is the one place that creates real dependencies and calls <code>listen</code>. Pass dependencies in through factory functions, test mostly over HTTP with supertest and fakes, and test repositories against a real database.</p>`},
'ns-di':{
ans:`<p>Nest reads constructor parameter types from TypeScript's decorator metadata and uses each class as a token; interfaces and <code>import type</code> become <code>Object</code>, so they need <code>@Inject(TOKEN)</code>. Providers are singletons by default and only exported ones are visible to importing modules. <code>Scope.REQUEST</code> bubbles up to every class that injects it and creates the chain on each request, so use <code>AsyncLocalStorage</code> for per-request data. Break circular dependencies with a third service or events; <code>forwardRef</code> is a last resort.</p>`},
'ns-pipeline':{
ans:`<p>Middleware runs first, then guards, interceptors before the call, pipes, the handler, and interceptors after the call in reverse. Each level goes global, controller, route on the way in and the reverse on the way out, and parameter pipes run from the last parameter to the first. If anything throws, only the closest matching exception filter handles it. A false guard skips interceptors, pipes and the handler, and a middleware error reaches only global filters.</p>`},
'ns-auth':{
ans:`<p>A decorator such as <code>@Roles(['admin'])</code> only stores metadata; a global guard registered with <code>APP_GUARD</code> verifies the JWT, sets <code>req.user</code>, reads the metadata with <code>reflector.getAllAndOverride(Roles, [handler, class])</code> and returns true or false. Throw <code>UnauthorizedException</code> for a missing or bad token (401); returning false gives 403. Check that the record belongs to the user in the service query (answer 404), and keep tokens short because roles inside them go stale.</p>`},
'ns-data':{
ans:`<p>Validate the environment at startup with <code>ConfigModule.forRoot({ isGlobal: true, validationSchema })</code> using a Zod schema that coerces types, and read values with <code>getOrThrow</code>. Use <code>forRootAsync</code> for anything that needs config, <code>forFeature</code> per module, and <code>ConfigurableModuleBuilder</code> for your own dynamic modules. Inside a transaction every query must use the transaction's client, and <code>app.enableShutdownHooks()</code> is needed for <code>onModuleDestroy</code> to run on SIGTERM.</p>`},
'dj-request':{
ans:`<p>Django wraps the view in the <code>MIDDLEWARE</code> list like an onion: the request passes each middleware from top to bottom, the URL resolver calls the first pattern that matches, and the response passes the middleware again from bottom to top. Any middleware can answer early and skip the rest, and exceptions become 404 or 500 responses inside each layer. <code>SessionMiddleware</code> must come before <code>AuthenticationMiddleware</code>, and catch-all URL patterns go last.</p>`},
'dj-models':{
ans:`<p>A model maps to a table; Django validates in Python with <code>full_clean()</code>, which <code>save()</code> does not call, so put important rules in database constraints too. <code>null</code> is for the database, <code>blank</code> for validation. Python-level <code>CASCADE</code> loads rows and sends signals (205 queries for 20,000 orders in my test), while Django 6.1's <code>DB_CASCADE</code> is one SQL statement. Read <code>sqlmigrate</code> before changing a big table, and use <code>db_default</code> so old code keeps working during a deploy.</p>`},
'dj-views':{
ans:`<p>Function views are explicit; generic class-based views save code for standard pages but depend on method order, so mixins such as <code>LoginRequiredMixin</code> go on the left or their check is skipped. Form validation runs field checks, then <code>clean_&lt;field&gt;</code> for fields that passed, then <code>clean()</code> always. List <code>ModelForm</code> fields by name, redirect after a successful POST, and load related objects in the view so templates don't run a query per row.</p>`},
'dj-auth':{
ans:`<p>Start with a custom user model before the first migration and use <code>get_user_model()</code>. Create users with <code>create_user</code> or <code>set_password</code>: Django 6.1 hashes with PBKDF2 at 1,500,000 iterations, while assigning <code>password</code> stores plain text. <code>login()</code> gives the session a new key. Model permissions are per model, so per-object rules go in the query. XSS, SQL injection, CSRF and clickjacking are covered by default until code switches a protection off; run <code>check --deploy</code>.</p>`},
'dj-drf':{
ans:`<p>A serializer turns model instances into plain data and validates incoming data with field checks, <code>validate_&lt;field&gt;</code> and <code>validate</code>. In a viewset, filter by owner in <code>get_queryset</code> (another user's object becomes a 404), set server values such as the owner in <code>perform_create</code>, and load relations with <code>select_related</code> or <code>prefetch_related</code>, or each row runs a query. Nested writes need your own <code>create()</code>, and very large lists should be paginated.</p>`},
'dj-drfauth':{
ans:`<p>Before the handler, DRF runs authentication, then permissions, then throttling. The default permission is <code>AllowAny</code>, so set <code>IsAuthenticated</code> globally. <code>has_object_permission</code> runs only through <code>get_object()</code>, never on list views, so protect lists with the queryset. Session authentication answers 403 and token authentication 401 for anonymous users. Cursor pagination stays fast at any depth, while offset pages get slower the further you go.</p>`},
'dj-signals':{
ans:`<p>Signals are synchronous: receivers run in the same thread and transaction as the save, add their time to the request, and aren't sent by <code>update()</code> or <code>bulk_create()</code>. Background tasks run in another process with another connection, so enqueue them in <code>transaction.on_commit</code> and pass ids, not objects. Django 6's task backends are for development only. Cache with Redis and clear keys on writes; async views help only when a view waits on other services.</p>`},
'dj-testing':{
ans:`<p><code>TestCase</code> wraps each test in a transaction and rolls it back, which is fast; <code>TransactionTestCase</code> commits and empties every table, for real commits or locks only. <code>on_commit</code> callbacks don't run inside <code>TestCase</code> unless you use <code>captureOnCommitCallbacks(execute=True)</code>. Use <code>assertNumQueries</code> with several rows to catch N+1. Keep settings and secrets in the environment, <code>DEBUG = False</code> in production, and serve user uploads from separate storage.</p>`},
'fa-params':{
ans:`<p>FastAPI reads the function signature: a name in the path is a path parameter, a simple type like <code>int</code> is a query parameter, a Pydantic model is the JSON body, and <code>Header</code>, <code>Cookie</code>, <code>Form</code> and <code>File</code> are explicit. Invalid input gets 422 with every error listed, and your function never runs. The return type or <code>response_model</code> filters the output, so separate input and output models keep fields like password hashes private.</p>`},
'fa-pydantic':{
ans:`<p>Pydantic turns untrusted data into typed objects. In the default lax mode it converts values when the intent is clear, <code>"90"</code> to <code>90</code>, but refuses <code>"90.5"</code> for an <code>int</code>, and it reports every error at once. Field validators check one field; a <code>model_validator(mode="after")</code> checks rules across fields, and only runs once every field is valid. Version 2 renamed the API to <code>model_dump</code>, <code>model_validate</code> and <code>model_config</code>.</p>`},
'fa-depends':{
ans:`<p><code>Depends(fn)</code> makes FastAPI call <code>fn</code> for each request, with its own dependencies, and pass in the result. Within a request each dependency runs once and is shared. With <code>yield</code>, the code before it is setup, the endpoint's exception is passed back in, and the code after it runs after the response is sent, or before it with <code>scope="function"</code>. In tests you replace dependencies with <code>app.dependency_overrides</code>.</p>`},
'fa-auth':{
ans:`<p>A login endpoint reads form data with <code>OAuth2PasswordRequestForm</code>, checks the password against an Argon2 or bcrypt hash, and signs a short-lived JWT with <code>sub</code> and <code>exp</code>. A dependency reads the bearer token, verifies it with a fixed algorithm, loads the user and raises 401 on any problem; a role check raises 403. A JWT is signed, not encrypted, and can't be revoked before it expires, so keep it short and store refresh tokens on the server.</p>`},
'fa-db':{
ans:`<p>Create one engine per worker at startup and open one <code>AsyncSession</code> per request in a dependency with <code>yield</code>; commit once at the end of the action. Async SQLAlchemy can only query where you <code>await</code>, so a lazy relationship raises <code>MissingGreenlet</code>: load it up front with <code>selectinload</code> for lists or <code>joinedload</code> for single objects, which also removes N+1, and set <code>expire_on_commit=False</code>. Workers times pool size must fit the database's connection limit.</p>`},
'fa-structure':{
ans:`<p>Organise by feature, with a router, schemas, models and service per folder, and build the app in a <code>create_app</code> factory. Services raise your own exception, and one <code>exception_handler</code>, plus one for <code>RequestValidationError</code>, gives every error the same JSON shape. The middleware added last is the outermost. Test with <code>with TestClient(app)</code> so lifespan runs, use <code>dependency_overrides</code>, and never combine <code>allow_origins=["*"]</code> with credentials in CORS.</p>`},
'fl-context':{
ans:`<p><code>request</code>, <code>session</code>, <code>g</code> and <code>current_app</code> are proxies. For each request Flask pushes an application context and a request context into context variables, so every thread or task sees its own objects, and pops them at the end, when <code>g</code> is cleared and teardown functions run, even after errors. "Working outside of application context" means nothing was pushed: in scripts, tests and threads, use <code>with app.app_context()</code> or pass plain values.</p>`},
'fl-db':{
ans:`<p>Create extensions without an app, like <code>db = SQLAlchemy()</code>, and attach them in the factory with <code>init_app</code>; <code>db.session</code> then needs an app context. Flask's default session is a cookie with JSON signed by <code>SECRET_KEY</code>: users can read it but not change it, and the server stores nothing, so logout can't cancel a saved copy. Keep only an id in it, protect the key, and add CSRF protection with Flask-WTF and <code>SameSite</code> cookies.</p>`},
'nd-db':{
ans:`<p>Keep a small connection pool, because each PostgreSQL connection is a server process and the total across all app instances must fit under <code>max_connections</code> (100 by default). Run every statement of a transaction on one <code>client</code> and release it in <code>finally</code>. Put checks inside the <code>UPDATE … WHERE</code> or lock the row, otherwise two requests can both pass the check, and fix N+1 by loading related rows with one <code>JOIN</code> or <code>WHERE id = ANY($1)</code>.</p>`},
'ex-middleware':{
ans:`<p>A middleware is a function <code>(req, res, next)</code> that must either send a response or call <code>next()</code>; Express runs them in the order you register them. <code>next()</code> returns as soon as the next function returns, often before an async handler has replied, so end-of-request work such as logging goes in <code>res.on('finish')</code>. Express 5 passes a rejected promise from an <code>async</code> middleware to the error handler for you; Express 4 needs <code>.catch(next)</code>.</p>`},
'dj-orm':{
ans:`<p>A QuerySet is a lazy description of a query: it runs only when you need the rows, then caches them. Accessing a related object in a loop runs one query per row (N+1); fix it with <code>select_related</code> (a SQL join, for ForeignKey and one-to-one) or <code>prefetch_related</code> (one extra <code>IN</code> query, for reverse and many-to-many relations). Use <code>F()</code> so read-modify-write happens in one SQL statement.</p>`},
'fa-async':{
ans:`<p>FastAPI runs <code>async def</code> endpoints directly on the event loop, so one blocking call there, like <code>time.sleep</code> or <code>requests.get</code>, stalls every request in that worker. <code>def</code> endpoints and dependencies run in a thread pool of 40 threads, so blocking libraries are safe there. Use <code>async def</code> with async libraries, <code>def</code> with blocking ones, and a process pool or task queue for CPU-heavy work.</p>`},
're-customhooks':{
drop:`<p>A custom hook is a function whose name starts with <code>use</code> and which calls other hooks. It shares <b>stateful logic</b>, not state: every component calling it gets its own independent state.</p>`,
ans:`<p>A custom hook is a function whose name starts with <code>use</code> followed by a capital letter, and which calls other hooks. It shares <b>stateful logic, not state</b>: every component that calls it gets its own independent state and effects.</p>`,
pre:`<div class="tbl"><table><thead><tr><th></th><th>Custom hook</th><th>Plain function</th><th>Component</th></tr></thead><tbody>
<tr><td>Name</td><td>Starts with <code>use</code></td><td>Any name</td><td>Starts with a capital letter</td></tr>
<tr><td>Can call hooks</td><td>Yes, at the top level</td><td>No</td><td>Yes, at the top level</td></tr>
<tr><td>Returns</td><td>Any value</td><td>Any value</td><td>JSX</td></tr>
<tr><td>Shares state between callers</td><td>No, each call has its own</td><td>Not applicable</td><td>No, each instance has its own</td></tr>
</tbody></table></div>`},
're-effects':{
ans:`<p>An effect runs after React commits a render, usually after the browser has painted. It runs again after any commit where a dependency changed, and its cleanup runs first, with the old values. The cleanup also runs once more when the component is removed.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>When</th><th>What React does</th></tr></thead><tbody>
<tr><td>Mount</td><td>Render, commit to the DOM, then run the effect</td></tr>
<tr><td>Update, a dependency changed</td><td>Render, commit, run the old cleanup, then run the effect with the new values</td></tr>
<tr><td>Update, no dependency changed</td><td>Render and commit. The effect doesn't run</td></tr>
<tr><td>Unmount</td><td>Run the cleanup one last time</td></tr>
<tr><td>Strict Mode, development only</td><td>One extra setup and cleanup before the first real setup</td></tr>
</tbody></table></div>`},
'ts-objects':{
ans:`<p>Both describe object shapes, and for most objects either works. Only an <code>interface</code> can be reopened to add fields (declaration merging), and only a <code>type</code> can name unions, tuples, mapped and conditional types. The TypeScript handbook's rule of thumb: use <code>interface</code> until you need a feature of <code>type</code>.</p>`,
post:`<p>For typing props, state, events and refs, see <a href="../re-ts/">TypeScript with React</a>.</p>`},
'te-unit':{
ans:`<p>Vitest is a test runner built on Vite, and its API is compatible with most of Jest: <code>describe</code>, <code>it</code> and <code>expect</code> work the same, and <code>vi</code> takes the place of <code>jest</code> for mocks. In an interview, you're usually asked to pick good test cases and the right matcher, and to explain how Vitest's setup differs from Jest's.</p>`,
pre:`<div class="tbl"><table><thead><tr><th></th><th>Vitest</th><th>Jest</th></tr></thead><tbody>
<tr><td>Config</td><td>Can share <code>vite.config</code> with the app</td><td>Its own <code>jest.config</code></td></tr>
<tr><td>TypeScript and ES modules</td><td>Work out of the box through Vite</td><td>TypeScript through Babel or ts-jest; ES modules support is experimental</td></tr>
<tr><td><code>describe</code>, <code>it</code>, <code>expect</code></td><td>Imported by default; <code>globals: true</code> makes them global</td><td>Global by default</td></tr>
<tr><td>Mock helpers</td><td><code>vi.fn</code>, <code>vi.mock</code>, <code>vi.spyOn</code></td><td><code>jest.fn</code>, <code>jest.mock</code>, <code>jest.spyOn</code></td></tr>
<tr><td>Default environment</td><td>Node</td><td>Node</td></tr>
<tr><td>Watch mode</td><td><code>vitest</code> watches in development and runs once in CI</td><td><code>jest --watch</code></td></tr>
</tbody></table></div>`,
post:`<h3>Vitest setup questions</h3>
<p><b>Do you have to import <code>describe</code>, <code>it</code> and <code>expect</code>?</b> By default, yes. Vitest's <code>globals</code> option is off, which favours explicit imports. Set <code>globals: true</code> in the config, or pass <code>--globals</code>, to use them without imports as in Jest. Some libraries, such as Testing Library's automatic cleanup, need globals turned on.</p>
<p><b>Why do you get "document is not defined"?</b> The default environment is Node. Install <code>jsdom</code> or <code>happy-dom</code> and set <code>environment</code> in the config, or set it for one file with a comment at the top:</p>
<pre><code>// @vitest-environment jsdom
import { it, expect } from 'vitest';

it('can use the DOM', () => {
  document.body.innerHTML = '&lt;button&gt;Save&lt;/button&gt;';
  expect(document.querySelector('button')?.textContent).toBe('Save');
});</code></pre>
<p><b><code>vitest</code> or <code>vitest run</code>?</b> <code>vitest</code> watches files and re-runs tests in development, and runs once in CI or a terminal that isn't interactive. <code>vitest run</code> always runs once and exits, which suits scripts and pre-commit hooks.</p>
<p><b>How do you run or skip a single test?</b> <code>it.only</code> runs only the marked tests in a file, <code>it.skip</code> skips one, and <code>it.todo</code> lists a test you still have to write. In CI, Vitest fails the run if it finds <code>.only</code>, so a forgotten one can't hide the rest of the suite.</p>
<p>Mocking with <code>vi.fn</code>, <code>vi.mock</code> and fake timers is in <a href="../te-doubles/">Mocks, stubs, spies and fake timers</a>. For testing Python code, see <a href="../py-testing/">pytest interview questions</a>.</p>`,
pit:[['Expecting the DOM in the default environment','Vitest and Jest both run in Node by default, so <code>document</code> is undefined. Set <code>jsdom</code> or <code>happy-dom</code> for tests that need it.']]},
'py-testing':{
ans:`<p>pytest collects functions whose names start with <code>test</code> from files named <code>test_*.py</code> or <code>*_test.py</code>, and a plain <code>assert</code> is enough because pytest shows both values when it fails. A <b>fixture</b> prepares something a test needs: the test asks for it by naming it as a parameter, and code after <code>yield</code> cleans up. Interviewers most often ask about fixture scope, <code>parametrize</code> and where to patch.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>Fixture scope</th><th>Created</th><th>Cleaned up</th><th>Typical use</th></tr></thead><tbody>
<tr><td><code>function</code> (default)</td><td>For each test</td><td>At the end of that test</td><td>Fresh data for every test</td></tr>
<tr><td><code>class</code></td><td>Once per test class</td><td>After the last test in the class</td><td>Shared setup for a group</td></tr>
<tr><td><code>module</code></td><td>Once per file</td><td>After the last test in the file</td><td>An expensive client for one file</td></tr>
<tr><td><code>package</code></td><td>Once per package</td><td>After the last test in the package</td><td>Setup for a folder of tests</td></tr>
<tr><td><code>session</code></td><td>Once per run</td><td>At the end of the run</td><td>A database container</td></tr>
</tbody></table></div>`,
post:`<h3>More pytest questions</h3>
<p><b>What is <code>conftest.py</code> for?</b> Fixtures defined there can be used by every test in that folder and below it, without an import. Put shared fixtures there instead of in a helpers module.</p>
<p><b><code>skip</code> vs <code>xfail</code>?</b> A skip means the test should pass only when a condition is met, so pytest doesn't run it otherwise. An xfail means you expect the test to fail, for example because of a known bug. By default, an xfail test that passes is reported but doesn't fail the run. With <code>strict=True</code>, or <code>xfail_strict</code> in the config, it does, so you notice when the bug is fixed.</p>
<p><b><code>monkeypatch</code> vs <code>unittest.mock.patch</code>?</b> The <code>monkeypatch</code> fixture changes attributes, dictionary items and environment variables, and undoes every change when the test finishes. <code>patch</code> replaces a name with a <code>Mock</code> that you can check calls on.</p>
<pre><code>import os
import pytest

def test_payment_mode(monkeypatch):
    monkeypatch.setenv("PAYMENTS_MODE", "test")
    assert os.environ["PAYMENTS_MODE"] == "test"     # undone after the test

@pytest.mark.skipif(os.name == "nt", reason="uses a Unix path")
def test_unix_path():
    assert os.path.join("a", "b") == "a/b"

@pytest.mark.xfail(reason="2.675 is stored as 2.67499...", strict=True)
def test_round():
    assert round(2.675, 2) == 2.68</code></pre>
<p>For JavaScript unit tests, see <a href="../te-unit/">Unit tests with Vitest and Jest</a>.</p>`,
pit:[['An xfail test that starts passing','By default it doesn\u2019t fail the run, so a fixed bug can go unnoticed. Use <code>strict=True</code> or <code>xfail_strict</code>.']]},
'js-objects':{
ans:`<p>JavaScript's <b>keyed collections</b> are <code>Map</code>, <code>Set</code>, <code>WeakMap</code> and <code>WeakSet</code>. A <code>Map</code> holds key-value pairs with keys of any type, keeps insertion order and has a <code>size</code>, and a <code>Set</code> holds unique values. Use a plain object for records whose shape you know in advance, and a <code>Map</code> when the keys come from data at run time.</p>`,
rep:[[`<div class="tbl"><table><thead><tr><th></th><th>Object</th><th>Map</th></tr></thead><tbody>
<tr><td>Key types</td><td>strings and symbols</td><td>anything, including objects</td></tr>
<tr><td>Order</td><td>the rules above</td><td>insertion order</td></tr>
<tr><td>Size</td><td><code>Object.keys(o).length</code></td><td><code>map.size</code></td></tr>
<tr><td>Frequent add and delete</td><td>slower</td><td>optimised for it</td></tr>
<tr><td>JSON</td><td>native</td><td>needs conversion</td></tr>
</tbody></table></div>`,`<div class="tbl"><table><thead><tr><th></th><th>Object</th><th>Map</th><th>Set</th><th>WeakMap</th></tr></thead><tbody>
<tr><td>Holds</td><td>key-value pairs</td><td>key-value pairs</td><td>unique values</td><td>key-value pairs</td></tr>
<tr><td>Key types</td><td>strings and symbols</td><td>anything, including objects</td><td>not applicable</td><td>objects and non-registered symbols</td></tr>
<tr><td>Order</td><td>the rules above</td><td>insertion order</td><td>insertion order</td><td>not iterable</td></tr>
<tr><td>Size</td><td><code>Object.keys(o).length</code></td><td><code>map.size</code></td><td><code>set.size</code></td><td>not available</td></tr>
<tr><td>Frequent add and delete</td><td>slower</td><td>optimised for it</td><td>optimised for it</td><td>optimised for it</td></tr>
<tr><td>JSON</td><td>native</td><td>needs conversion</td><td>needs conversion</td><td>can't be converted</td></tr>
</tbody></table></div>`]],
post:`<p>To group an array, <code>Object.groupBy(items, fn)</code> returns a plain object, and <code>Map.groupBy(items, fn)</code> returns a <code>Map</code>, which keeps keys of any type.</p>`},
'lx-net':{
post:`<h3>Downloading from the shell: wget and curl</h3>
<p>Both fetch URLs from the command line. <b>wget</b> is built for downloading files: it saves to a file by default, follows redirects, retries and can download a whole site. <b>curl</b> is built for talking to servers and APIs: it prints to the terminal by default, supports many more protocols and can upload, and its library, libcurl, is used inside many other programs.</p>
<div class="tbl"><table><thead><tr><th></th><th>wget</th><th>curl</th></tr></thead><tbody>
<tr><td>Output</td><td>Saves to a file</td><td>Prints to the terminal; <code>-o file</code> or <code>-O</code> saves</td></tr>
<tr><td>Redirects</td><td>Followed by default</td><td>Only with <code>-L</code></td></tr>
<tr><td>Resume a broken download</td><td><code>-c</code></td><td><code>-C -</code></td></tr>
<tr><td>Retries</td><td>20 by default; <code>--tries</code></td><td>None by default; <code>--retry</code></td></tr>
<tr><td>Download a site</td><td><code>-r</code>, <code>--mirror</code></td><td>No</td></tr>
<tr><td>HTTP error such as 404</td><td>Exit code 8</td><td>Exit code 0, unless you add <code>-f</code></td></tr>
<tr><td>Typical use</td><td>Files, mirrors, unreliable connections</td><td>APIs, headers, uploads, debugging</td></tr>
</tbody></table></div>
<pre><code>wget -c https://example.com/big.iso                 # resume where it stopped
wget --tries=5 --timeout=10 -O app.tar.gz https://example.com/app.tar.gz
wget -r -np -l 2 https://example.com/docs/          # 2 levels, never above /docs/
curl -fsSL -o install.sh https://example.com/install.sh
curl -s -C - -o big.iso https://example.com/big.iso</code></pre>
<p>In scripts, add <code>-f</code> to curl, or a 404 page is saved as if it were the file and the script carries on.</p>`,
iq:[['wget vs curl?','<p>wget downloads files: it saves to disk, follows redirects, retries and can download recursively. curl talks to servers: it prints to the terminal by default, supports more protocols and uploads, and comes with a library, libcurl. I use wget for files and mirrors, and curl for APIs and debugging.</p>'],['A download over a bad connection keeps breaking. What do you do?','<p>Resume it instead of starting again: <code>wget -c URL</code> or <code>curl -C - -o file URL</code>. Both need the server to support range requests. Add retries and a timeout, for example <code>wget --tries=10 --timeout=30</code> or <code>curl --retry 5</code>.</p>']]},
'fs-core':{
ans:`<p>Fastify is a Node.js web framework built around three ideas: a <b>JSON schema</b> on each route checks the input and decides exactly what the output contains, <b>hooks</b> run at fixed steps of every request, and <b>plugins</b> keep what they register to themselves. Interviewers usually ask how it differs from Express and how schemas, hooks and plugins work.</p>`,
pre:`<div class="tbl"><table><thead><tr><th></th><th>Express</th><th>Fastify</th></tr></thead><tbody>
<tr><td>Sending the answer</td><td><code>res.json()</code></td><td>Return a value from the handler</td></tr>
<tr><td>Validating input</td><td>A library you add</td><td>JSON schema on the route</td></tr>
<tr><td>Writing JSON</td><td><code>JSON.stringify</code></td><td>Compiled from the response schema</td></tr>
<tr><td>Shared code</td><td>Middleware for everything after it</td><td>Hooks and plugins with their own scope</td></tr>
<tr><td>Logging</td><td>A library you add</td><td>Pino built in, off until <code>logger: true</code></td></tr>
<tr><td>Testing</td><td>Usually supertest</td><td><code>app.inject()</code></td></tr>
</tbody></table></div>`,
post:`<h3>Request lifecycle</h3>
<p>For each request the hooks run in this order: <code>onRequest</code>, <code>preParsing</code>, <code>preValidation</code>, <code>preHandler</code>, then your handler, then <code>preSerialization</code>, <code>onSend</code> and <code>onResponse</code>.</p>
<h3>Decorators and errors</h3>
<pre><code>const app = Fastify();
app.decorateRequest('user', null);                // set the shape once
app.addHook('onRequest', async (req) => {
  req.user = req.headers['x-user'] ? { name: req.headers['x-user'] } : null;
});
app.setErrorHandler((err, req, reply) => {
  const status = err.statusCode ?? 500;
  reply.code(status).send({ error: status === 500 ? 'Something went wrong' : err.message });
});
app.get('/me', async (req) => {
  if (!req.user) throw Object.assign(new Error('Sign in first'), { statusCode: 401 });
  return { name: req.user.name };
});</code></pre>
<p>Give a request decorator a starting value of <code>null</code> or <code>''</code> and set the real value in a hook. Fastify refuses an object or array as the starting value, because every request would share it. For Express and Fastify interview questions together, see <a href="../questions-express/">the Express and Fastify questions</a>.</p>`,
iq:[['In what order do Fastify hooks run?','<p><code>onRequest</code>, <code>preParsing</code>, <code>preValidation</code>, <code>preHandler</code>, the handler, <code>preSerialization</code>, <code>onSend</code>, <code>onResponse</code>. Authentication goes in <code>onRequest</code>, because the body hasn\u2019t been read yet, and checks that need the validated body go in <code>preHandler</code>.</p>'],['What are decorators in Fastify?','<p><code>decorate</code>, <code>decorateRequest</code> and <code>decorateReply</code> add properties or methods to the server, request or reply. Give a request decorator a starting value such as <code>null</code> and set it per request in a hook. Fastify throws if the starting value is an object, because all requests would share it.</p>'],['How do you handle errors in Fastify?','<p>Throw from an async handler, or return an error, and Fastify sends a response. <code>setErrorHandler</code> lets you shape it, for example to hide the details of a 500. A schema failure becomes a 400 before the handler runs.</p>']]},
're-ts':{
post:`<p>For when to use <code>interface</code> or <code>type</code> in general, see <a href="../ts-objects/">Interfaces, type aliases and object types</a>.</p>`}
};
M.forEach(m=>m.secs.forEach(s=>{const a=SHORT_ANS[s.id];if(!a)return;if(a.ans)s.ans=a.ans;if(a.drop&&s.body.includes(a.drop))s.body=s.body.replace(a.drop,'');if(a.rep)a.rep.forEach(([o,n])=>{if(s.body.includes(o))s.body=s.body.replace(o,n);});if(a.pre||a.post)s.body=(a.pre||'')+s.body+(a.post||'');if(a.pit)s.pitfalls=s.pitfalls.concat(a.pit);if(a.iq)s.iq=s.iq.concat(a.iq);}));
// A note shown under the heading of a module's interview questions page.
const QNOTE={
'express':`<p>Most of these questions are about Express. For Fastify's schemas, hooks, plugins and decorators, with an Express vs Fastify table, see <a href="../fs-core/">Fastify: schemas, hooks and plugins</a>.</p>`,
'testing':`<p>These questions cover testing JavaScript and frontend code. For Vitest setup and Vitest vs Jest, see <a href="../te-unit/">Unit tests with Vitest and Jest</a>. Testing Python code? See <a href="../py-testing/">pytest interview questions</a>.</p>`
};
M.forEach(m=>{if(QNOTE[m.id])m.qnote=QNOTE[m.id];});
