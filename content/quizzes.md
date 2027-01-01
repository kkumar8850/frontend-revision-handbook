@@ typescript
JSON.parse returns any. What's the safest way to handle its result? || Cast it with as || *Treat it as unknown and validate it || Use a non-null assertion || Leave it as any :: Validation is the only step that checks the real data.
Which declaration can be merged by declaring it twice? || type || *interface || const || enum member :: Interfaces with the same name in one scope merge.
A switch assigns the value to never in its default branch. Why? || To make it faster || *To get a compile error when a new case isn't handled || To catch runtime errors || To satisfy ESLint :: An unhandled member isn't assignable to never.
What is keyof { a: string; b: number }? || string | number || *'a' | 'b' || ['a', 'b'] || string :: keyof gives a union of the property names.
Which type is inferred for x in: const x = { role: 'admin' }? || { role: 'admin' } || *{ role: string } || { readonly role: 'admin' } || any :: Property literals widen unless you add as const.
Exclude<'a' | 'b' | never, 'a'> is… || 'a' || *'b' || never || 'b' | never :: 'a' is removed, and never disappears from any union.
Which operator checks a config object and keeps its literal types? || as || ! || *satisfies || extends :: satisfies validates without widening.
What does isolatedModules protect you from? || Circular imports || *Code that can't be transpiled one file at a time || Duplicate types || Slow builds :: Vite, SWC and Babel see only one file at a time.
A function type with fewer parameters than expected is… || An error || *Assignable || Assignable only with any || A runtime error :: Extra arguments are ignored.
Which is a real runtime check? || value as User || value satisfies User || *value instanceof Date || const v: User = value :: Only instanceof survives compilation.
@@ testing
Which failure is an end-to-end test best at finding? || A rounding error || *The login page can't reach the real API || A typo in a type || A missing key :: Only E2E runs the deployed parts together.
Which query should you try first in Testing Library? || getByTestId || querySelector || *getByRole || getByText :: It matches how users and assistive technology find elements.
getByText throws, but the text appears after a fetch. Use… || queryByText || *findByText || a longer timeout in getBy || setTimeout :: findBy waits for the element.
Best way to test a 5-second polling interval? || Wait 5 seconds || Change the code to 5 ms || *Fake timers || Skip it :: Advance the clock instantly and deterministically.
A test passes alone but fails in the full suite. The likely cause? || Slow CPU || *State shared between tests || A wrong matcher || Too many assertions :: Something leaks from another test.
Why build visual baselines in CI's container? || It's cheaper || *Fonts and rendering differ between systems || Git needs it || To skip reviews :: The same environment gives the same pixels.
What's wrong with waitForTimeout(2000)? || It's deprecated in CSS || *It's either too short or too long || It only works in Chrome || Nothing :: Wait for a condition instead.
You fix a production bug. What should come with it? || A snapshot || *A test that failed before the fix || Higher coverage targets || A retry :: It proves the fix and stops the bug coming back.
Which double is an in-memory database? || Spy || Stub || *Fake || Dummy :: It's a working, simplified version.
axe reports no violations. The page is… || Fully accessible || *Free of detectable rule violations only || Ready for certification || Inaccessible :: Manual checks are still needed.
@@ tooling
What does git rebase do to your commits? || Deletes them || Merges them into one || *Recreates them on a new base || Moves them without changing ids :: New parents mean new commit ids.
Safest way to undo a commit that others have pulled? || reset --hard || *revert || amend || push --force :: Revert adds a new commit.
Which command fails if package.json and the lockfile disagree? || npm install || *npm ci || npm update || npm audit :: It installs exactly what's in the lockfile.
A UI library should list React under… || dependencies || devDependencies || *peerDependencies || bundledDependencies :: The app then provides a single copy.
Tree shaking relies on… || CommonJS || *Static ES module imports || Source maps || Minification :: Static structure shows what's unused.
Optional chaining fails in an old browser. You need to… || Polyfill it || *Transpile it || Add a source map || Use a CDN :: It's syntax, not a missing function.
Who enforces lint rules for certain? || The editor || Pre-commit hooks || *Required CI checks || Prettier :: The others can be skipped.
After each release some users see "Failed to fetch dynamically imported module". Fix? || Disable code splitting || *Keep old chunks available for a while || Cache index.html longer || Remove hashes :: Open tabs still ask for the previous files.
Which variable is safe to expose in a frontend bundle? || A database password || A payment secret key || *A publishable key restricted by domain || A signing secret :: Anything in the bundle is public.
Errors jump just after a 5% canary. First step? || Continue to 50% || *Send traffic back to the old version || Add more logging || Wait a day :: Limit the damage, then investigate.
@@ rounds
Complexity of looking up a value in a Map? || *O(1) on average || O(log n) || O(n) || O(n²) :: It uses hashing.
"Longest substring without repeating characters" uses… || A stack || *A sliding window || Binary search || Recursion :: It's the longest contiguous stretch with a condition.
Which pattern checks matching brackets? || Queue || Two pointers || *Stack || Hash map only :: The most recent opening bracket must close first.
Building a tree from rows with parentId in O(n) needs… || Sorting || Nested loops || *A Map from id to node || Recursion with filter :: Index once, then link once.
Why not use type="number" for an OTP box? || It isn't supported on phones || *It drops leading zeros and accepts e || It blocks paste || It's slower :: Use a text input with inputmode numeric.
Best state shape for an explorer with rename and move? || Nested arrays || *Nodes by id with child ids || The DOM || A string path list :: Each change touches only a few entries.
What's the safest way to show user text in plain JavaScript? || innerHTML || *textContent || document.write || insertAdjacentHTML :: It's never parsed as HTML.
In a STAR answer, most of the time goes to… || Situation || Task || *Action || Result :: They're assessing what you did.
Asked about a failure, you should… || Say you have none || Blame the process || *Own a real one and say what changed || Change the subject :: Ownership and learning are what count.
"Why did you choose that?" is best answered with… || It's popular || *The alternatives, the reason and the cost || The documentation link || My manager chose :: Trade-offs show judgement.
@@ scenarios
Errors start five minutes after your release. You should first… || Debug in production || *Roll back || Add logs || Email all users :: Protect users, then investigate.
After a release, old tabs fail when they open a lazy page. Why? || The CDN is down || *They ask for a chunk file that no longer exists || React is outdated || Cookies expired :: The file names changed with the new build.
What guarantees that a payment isn't charged twice? || Disabling the button || A loading spinner || *An idempotency key checked by the server || A confirm dialog :: Only the server can recognise repeats.
Five requests receive 401 at the same moment. How many refresh calls should be made? || Five || *One || None || One per second :: All of them wait for the same refresh.
A profile form shows the previous customer's values. Simplest fix? || Reload the page || useMemo || *key={customer.id} || A global store :: A new key resets the state.
A birthday appears one day early in the USA. Why? || Leap years || *The date was read as midnight UTC || A wrong font || A slow API :: Local time there is still the evening before.
One user sees another user's account page. First action? || Ask them to log out || *Turn off the shared cache or roll back || Write a test || Improve the design :: It's a privacy incident, so stop it first.
A dashboard slows down during the day. What do you look for? || A bigger server || *Memory that grows, such as listeners without cleanup || More images || A new font :: Compare heap snapshots.
z-index: 99999 doesn't bring a menu to the front. Why? || The number is too large || *A parent created its own stacking context || z-index needs flex || It needs !important :: It competes only inside that context.
Search traffic fell after a migration. What do you check first? || The colours || *noindex, robots.txt and redirects || The React version || Social media :: These remove pages from search completely.
@@ angular
Which change updates the view in a zoneless Angular app? || A plain field set in setTimeout || *A signal read by the template being set || Any resolved promise || Mutating an array in place :: The signal write is what notifies Angular.
A search box sends a request for each keystroke, and old responses must not win. Use… || mergeMap || concatMap || *switchMap || exhaustMap :: switchMap cancels the previous request.
Which strategy does a new component use in Angular 22 if you don't set one? || Eager || *OnPush || Default || Manual :: OnPush became the default in version 22.
A total depends on price and quantity signals. The best tool is… || effect || *computed || linkedSignal || ngDoCheck :: It's derived, cached and never out of date.
You list a root service in a component's providers as well. What happens? || A compile error || Nothing changes || *That component gets its own instance || The root instance is replaced :: The closest provider wins.
Which guard stops the code of a lazy route from being downloaded? || canActivate || *canMatch || canDeactivate || resolve :: It runs before the route is matched and loaded.
A reactive forms validator should return what when the value is valid? || true || {} || undefined only || *null :: Any object means there's an error.
Where should catchError go in a search stream? || After switchMap || *On the request inside switchMap || Before debounceTime || In the template :: Outside, one failure ends the whole stream.
What must every @for block have? || @empty || $index || *track || An async pipe :: track gives each item an identity.
Which code is safest for a chart library in an app with SSR? || The constructor || ngOnInit || *afterNextRender || A resolver :: It runs only in the browser, after rendering.
inject() throws NG0203. The most likely reason? || The service has no methods || *It was called in an event handler || OnPush is on || Two modules import it :: inject() needs an injection context.
What does hydration do? || Compresses HTML || Draws the page again in the browser || *Reuses the server's DOM and adds listeners || Caches API calls on disk :: Without it the HTML would be thrown away and rebuilt.
A component must render a template many times, each with different data. Use… || ng-content || *ng-template with ngTemplateOutlet || ng-container || innerHTML :: Projected content is rendered once.
A parent's CSS doesn't reach inside a child component. Why? || The CSS loaded late || OnPush blocks it || *Emulated view encapsulation || The child has no selector :: Styles apply to the component's own template.
[innerHTML] is bound to text that contains a script tag. Angular… || runs it || *removes it || throws || shows it as text :: The value is sanitised.
Which identity should rows of a FormArray be tracked by? || $index || *The control itself || The value || Nothing :: Index mixes up rows after a removal.
A signal is set three times in a row. A subscriber to toObservable(signal) receives… || three values || *the last value || nothing || the first value :: It emits through an effect that runs afterwards.
console.log('A'); of(1).subscribe(log); console.log('B') prints… || A, B, 1 || *A, 1, B || 1, A, B || A, B :: of sends its value during subscribe.
@@ vue
const { count } = reactive({ count: 0 }) is shown in a template and never updates. Why? || reactive is async || *count is a copied number || Templates can't read numbers || It needs nextTick :: Use toRefs or a ref.
Which tool derives a value and caches it? || watch || watchEffect || *computed || a method :: It recalculates only when a dependency changes.
How do you watch props.id? || watch(props.id, fn) || *watch(() => props.id, fn) || watch('id', fn) || watchEffect(props.id) :: A getter is a source, and a plain value isn't.
A child should support v-model with one line. Use… || defineExpose || *defineModel || defineSlots || provide :: It creates the prop and the event.
In Vue 3, v-if and v-for on the same element means… || v-for runs first || *v-if runs first and can't see the loop variable || A compile error || Both are ignored :: Filter the list in a computed instead.
Going from /users/1 to /users/2 shows the old user. Why? || The browser cached it || *The component was reused and setup didn't run again || Guards blocked it || props: true was missing :: Watch the param.
How do you destructure state from a Pinia store safely? || toValue(store) || { ...store } || *storeToRefs(store) || JSON.parse :: It returns refs that stay connected.
Data loaded with $fetch in a Nuxt page's setup is requested… || once on the server || once in the browser || *on the server and again in the browser || only after a click :: useFetch passes the server's result along.
Which hook runs only in the browser with the DOM ready? || setup || *onMounted || onServerPrefetch || beforeCreate :: Mount hooks don't run during SSR.
A dialog is cut off by a parent's overflow: hidden. Use… || KeepAlive || Suspense || *Teleport || v-show :: It renders the DOM elsewhere, such as in the body.
A list component should let its parent design each row. Use… || v-html || an event || *a scoped slot || provide :: The child passes the row to the parent's markup.
Vite built the app, but a wrong prop type was missed. What finds it? || Vitest || *vue-tsc || Prettier || Pinia :: Vite removes types without checking them.
A watcher on n, and n.value++ runs twice in one function. The callback runs… || twice || *once, with the last value || never || before the next line :: Changes are batched.
Which of these does Vue NOT make safe? || {{ text }} || :title="text" || *:href="url" || :alt="text" :: The protocol isn't checked, so javascript: links work.
A user leaves a page open during a release and clicks a lazy route. The import fails because… || the token expired || *the old chunk was removed || Pinia was reset || the route has no name :: File names changed with the new build.
What should an optimistic update always have? || A spinner || A second request first || *A way to restore the old data || A watcher :: The request can fail.
A custom directive adds a document listener in mounted. Where do you remove it? || updated || *beforeUnmount || created || It's automatic :: Vue doesn't know about listeners you add yourself.
Which list animation needs a stable key to look right? || v-show || Transition with mode || *Moves in a TransitionGroup || Suspense :: Vue matches old and new positions by key.

@@ nodejs
Which of these runs first after the script finishes? || setImmediate || setTimeout(fn, 0) || *process.nextTick || A resolved promise's then :: The nextTick queue is emptied before the promise queue, in CommonJS files and in callbacks.
Inside an fs.readFile callback you start setTimeout(0) and setImmediate. Which runs first? || setTimeout || *setImmediate || It's random || Whichever was written first :: The check phase comes right after poll. Timers wait for the next round.
What uses libuv's thread pool? || Every network socket || *fs calls, dns.lookup and crypto.scrypt || setTimeout || All promises :: Sockets are handled by the operating system without pool threads.
An endpoint resizes images and all other requests become slow. What helps? || More async functions || Promise.all || *Worker threads or a separate job queue || A bigger connection pool :: Calculations block the event loop. async alone doesn't move them anywhere.
What does stream.pipeline do that pipe doesn't? || Compresses the data || *Forwards errors and closes every stream || Reads faster || Ignores backpressure :: With pipe, an error in one stream can leave the others open.
write() returns false. What does it mean? || The write failed || The stream is closed || *The buffer is full, wait for drain || The data was empty :: That's backpressure. The data was accepted, but you should pause.
A middleware doesn't answer and doesn't call next(). What happens? || Express answers 500 || Express answers 404 || The next one runs anyway || *The request hangs :: Nothing moves the request on.
How does Express recognise an error handler? || By its name || *By its four parameters || By app.error() || By its position alone :: (err, req, res, next). Leave one out, and it's normal middleware.
Which status code fits a signed-in user who isn't allowed to do this? || 400 || 401 || *403 || 409 :: 401 means you haven't proved who you are.
A client retries POST /payments after a timeout. How do you avoid charging twice? || Use PUT || Answer faster || *Store an idempotency key with the result || Disable retries :: The second request with the same key gets the first answer.
How should passwords be stored? || Encrypted with AES || SHA-256 with a salt || *With a slow hash such as argon2id or scrypt || In a JWT :: A fast hash lets an attacker try billions of guesses per second.
A user with a 1-hour JWT is blocked. When do they lose access without extra work? || Immediately || *When the token expires || At the next restart || Never :: A JWT stays valid until it expires, unless you check a list on each request.
The code loads 50 orders, then each order's customer in a loop. What is this called? || A deadlock || A cache stampede || *The N+1 problem || Backpressure :: Use a join, or load all customers with one query.
await a(); await b(); are independent and take 1 second each. How do you make it 1 second? || Use then || *await Promise.all([a(), b()]) || Use nextTick || Put them in a try :: Start both, then wait for both.
What does items.forEach(async i => await save(i)) do? || Saves one after another || *Starts all saves and doesn't wait || Saves only the first || Throws an error :: forEach ignores the returned promises. Use for...of or Promise.all.
In CommonJS, exports = { add } exports… || *nothing new || add || add as default || an error :: It only changes the local variable. Assign to module.exports.
What should happen on SIGTERM? || process.exit(0) at once || Nothing || Restart the server || *Stop taking requests, finish the open ones, close the database, exit :: That's a graceful shutdown, so a deploy loses no requests.
Two server processes each keep a rate limit in memory. What's wrong? || Nothing || *Each counts only its own requests || The limit is shared || Memory is copied :: Keep the counter in a shared store such as Redis.

@@ python
```def f(x, items=[]):\n    items.append(x)\n    return items\n\nf(1)\nprint(f(2))``` What does this print? || [2] || *[1, 2] || [1] || An error :: The default list is created once, when the function is defined.
What does is compare? || Values || Types || *Whether it's the same object || Hashes :: Use == for values and is for None.
Which of these can be a dictionary key? || [1, 2] || {1, 2} || *(1, 2) || {'a': 1} :: Keys must be hashable. A tuple of numbers is.
[f() for f in [lambda: i for i in range(3)]] gives… || [0, 1, 2] || *[2, 2, 2] || [0, 0, 0] || An error :: The lambdas look up i when they're called. Bind it with lambda i=i: i.
Which is the best way to keep the order and remove duplicates? || list(set(items)) || sorted(set(items)) || *list(dict.fromkeys(items)) || items.unique() :: Dicts keep insertion order. Sets don't.
What does a function with yield return when you call it? || The first value || A list || None || *A generator, before any of its code runs :: The body starts at the first next().
Why use functools.wraps in a decorator? || It makes calls faster || *It keeps the function's name and docstring || It allows arguments || It caches results :: Without it, every decorated function is called wrapper.
Four threads do pure calculations in standard Python on 4 cores. They take… || a quarter of the time || *about as long as one thread || half the time || no CPU :: The GIL lets one thread run Python code at a time. Use processes.
What do threads speed up in standard Python? || Loops over numbers || *Waiting for the network or files || Sorting || Regular expressions :: A thread releases the GIL while it waits for I/O.
time.sleep(5) is called inside an async endpoint. What happens? || Only that request waits || *Every request on that event loop waits || It raises an error || Python makes it async :: Use await asyncio.sleep, or move blocking work to a thread.
In FastAPI, where does a plain def endpoint run? || On the event loop || *In a thread pool || In a new process || In Celery :: So blocking calls are fine there, and not in async def.
A request body doesn't match the Pydantic model. What does FastAPI answer? || 400 || 404 || *422 || 500 :: The response lists each wrong field.
Book.objects.all() and then book.author.name in a loop. What fixes the many queries? || *select_related('author') || prefetch_related('author__all') || order_by('author') || iterator() :: author is a foreign key, so one join is enough.
Where should you patch a function in a test? || Where it's defined || *Where it's used || In conftest.py || In sys.modules :: from x import send creates a new name in your module. Patch that one.
What does with guarantee? || No exceptions happen || *The cleanup runs, also after an exception || The code runs faster || The variable is deleted :: __exit__ is always called.
Do type hints stop a wrong type at runtime? || Yes, always || Only for classes || *No, unless a tool such as Pydantic checks || Only in Python 3.14 and later :: mypy or Pyright checks them before the program runs.
```d = {1: 'a', True: 'b'}``` What does d contain? || Two entries || *One entry: {1: 'b'} || One entry: {True: 'b'} || An error :: 1 == True with the same hash. The first key stays and the last value wins.
What makes a with_for_update() query useful? || It's faster || It skips the cache || *It locks the row, so two buyers can't take the last ticket || It creates an index :: The lock lasts until the transaction ends.

@@ express
What type is req.query.page for /items?page=2? || Number || *String || Array || Boolean :: Query values are strings, or arrays when a name appears twice.
Which path matches /files/a/b in Express 5? || /files/* || /files/** || *'/files/*path' || /files/:path? :: Wildcards need a name in version 5.
app.use('/api', fn) is called for… || only GET /api || only /api exactly || *every method and path under /api || only POST :: app.use matches the start of the path.
A handler calls next() and then res.send(), and the next function also answers. What happens? || Both are sent || *An error: headers already sent || The second wins || Nothing :: A request gets exactly one response.
What does next(err) do? || *Skips to the error handlers || Ends the process || Calls the next route || Logs only :: Normal middleware in between is skipped.
An error handler has only three parameters. What happens on an error? || It's called anyway || It throws || *It's skipped || The app stops :: Express recognises error handlers by four parameters.
Why check res.headersSent in an error handler? || For speed || *The status can't change once the response has started || To add CORS || To detect HTTP/2 :: Pass the error on, so that Express closes the connection.
Where is express.json() registered? || After the routes || In the error handler || *Before the routes that read the body || It isn't needed :: Otherwise req.body is undefined.
What does trust proxy change? || It enables HTTPS || *Where req.ip and the protocol are read from || The body limit || The CORS origin :: They're then taken from the proxy's headers.
Which header must go with a response that depends on the origin? || ETag || Accept || *Vary: Origin || Host :: Otherwise a cache mixes up the answers.
Why separate app.js and server.js? || Express requires it || It's faster || *Tests can import the app without opening a port || For TypeScript :: The server file listens.
In Fastify, a field isn't listed in the response schema. The client… || *doesn't receive it || gets null || gets an error || receives it anyway :: The schema decides what's written.
A hook registered inside a Fastify plugin runs for… || all routes || no routes || *routes in this plugin and its children || GET routes only :: That's encapsulation.
How do you test a Fastify route without a port? || fetch || *app.inject() || supertest only || app.listen(0) :: It runs the request in memory.

@@ nestjs
Which order is right? || Guard, middleware, pipe, interceptor || Pipe, guard, interceptor, controller || *Middleware, guard, interceptor, pipe || Interceptor, guard, pipe, filter :: Who may enter comes before what they bring.
A provider from another module can't be resolved. What's missing most likely? || A decorator || *exports there or imports here || A guard || forwardRef :: Providers are private to their module.
How many instances of a default-scoped service exist? || One per request || One per controller || *One per app || One per module :: As long as it's provided in one module only.
What do you use to inject something described by an interface? || The interface || *A token with @Inject || A guard || useGlobalPipes :: Interfaces don't exist at runtime.
A guard returns false. The client gets… || 400 || 401 || *403 || 500 :: For 401 throw UnauthorizedException.
What does whitelist: true do in ValidationPipe? || Allows listed IPs || *Removes fields without validation decorators || Refuses unknown routes || Trims text :: forbidNonWhitelisted turns it into an error.
Which can change the value a handler returns? || Guard || Pipe || Middleware || *Interceptor :: With map on next.handle().
How do you register a global guard that needs injection? || app.useGlobalGuards(new G()) || *A provider with APP_GUARD || @Global() || forRoot :: Nest then creates it.
@Body({ schema }) is set in NestJS 12, but wrong input gets through. Why? || Zod isn't supported || POST isn't checked || *StandardSchemaValidationPipe isn't registered || The type is missing :: The decorator only attaches the schema.
When do you need forRootAsync? || For async controllers || *When options depend on another provider || For testing || For microservices :: Its factory can inject ConfigService, for example.
What does @EventPattern expect back? || A promise || An Observable || *Nothing || A status code :: Events don't have an answer.
A queue job runs twice after a crash. How should it be written? || With a lock file || *So that repeating it is safe || With a longer timeout || As a guard :: At-least-once delivery is normal for queues.
How do you replace MailService in an integration test? || Delete its file || jest.mock only || *overrideProvider(MailService).useValue(fake) || useGlobalPipes :: Call it before compile().
Request scope on a service means… || faster requests || *its consumers are created per request too || one instance per app || it's private :: The scope spreads upwards.

@@ django
In which order does middleware see the response? || As listed || *In reverse || Random || Only the first one sees it :: It works like an onion.
When does Order.objects.filter(paid=True) hit the database? || Immediately || At import || *When you use the result || On save :: QuerySets are lazy.
Which loads order.customer with a join? || prefetch_related || *select_related || annotate || defer :: It's for a single related object.
Two requests run order.total += 10 and save at once. How do you keep both changes? || Use float || Save twice || *update(total=F("total") + 10) || Use a signal :: The database calculates, so nothing is overwritten.
A text field may be left empty in forms. What do you set? || null=True || *blank=True || default=None || unique=False :: For text, an empty string is enough.
Which on_delete refuses to delete a customer with orders? || CASCADE || SET_NULL || *PROTECT || DB_CASCADE :: It raises ProtectedError.
Why start with your own user model? || It's faster || It's required for admin || *Changing it later is very hard || For async :: Many tables point to it.
Where do you check a rule across two form fields? || clean_<field> || *clean() || save() || The template :: It sees all cleaned values.
Which sends no post_save signal? || save() || create() || *bulk_create() || get_or_create() :: update() doesn't either.
A task should start after an order is saved. Where do you enqueue it? || In the model's __init__ || Before save || *In transaction.on_commit || In the template :: Otherwise the worker may not find the order.
What does DRF allow by default without any settings? || Only staff || Signed-in users || *Everyone || Nobody :: The default permission is AllowAny.
has_object_permission is never called for… || *lists || updates || deletes || single objects :: It runs in get_object(). Filter lists in get_queryset.
Where does a ModelViewSet set the owner of a new object? || validate || *perform_create || get_queryset || The router :: Never take it from the request body.
Which test class rolls back after every test? || SimpleTestCase || TransactionTestCase || *TestCase || LiveServerTestCase :: Nothing is ever committed, so it's fast.

@@ fastapi
A parameter of type int isn't in the path. Where does FastAPI look? || The body || *The query || A header || A cookie :: Simple types are query parameters.
How do you keep the password hash out of the response? || Delete it by hand || *A response model without that field || A middleware || async def :: The output is filtered by the model.
Which status does a wrong type in the body give? || 400 || 404 || *422 || 500 :: With a list of all errors.
What does exclude_unset=True give you for PATCH? || Only null fields || *Only the fields the client sent || Only required fields || All fields :: So the others aren't overwritten.
name: str | None without a default is… || optional || *required, but may be null || always None || invalid :: Add = None to make it optional.
What's the Pydantic 2 name for .dict()? || to_dict() || json() || *model_dump() || dump() :: parse_obj became model_validate.
Where does cleanup code go in a dependency? || In middleware || *After yield, in finally || In the endpoint || In lifespan :: It runs after the request, also on errors.
time.sleep(3) inside async def… || blocks only this request || *blocks every request in the process || is awaited automatically || raises an error :: Use asyncio.sleep, or declare the endpoint with def.
Where does a plain def endpoint run? || On the event loop || *In a thread pool || In Celery || In a new process :: So blocking libraries are fine there.
BackgroundTasks are lost when… || the client disconnects || the response is sent || *the process restarts || the body is empty :: Use a queue for work that must happen.
What does OAuth2PasswordBearer verify? || The signature || The role || *Nothing, it only reads the token || The password :: Your own dependency decodes it.
MissingGreenlet usually means… || a missing package || *a relation was lazily loaded in async code || a blocked event loop || a closed pool :: Load it with selectinload.
How do you replace the database in a test? || Edit the code || *app.dependency_overrides || A global || lifespan :: Clear it after the test.
Which middleware sees the request first? || The first one added || *The last one added || The fastest || The CORS one :: Each new middleware wraps the app.

@@ flask
```@app.post("/items")\ndef create():\n    return {"id": 1}, 201``` What does this Flask view send? || Text || *JSON with status 201 || A tuple || An error :: Dicts become JSON, and the second value is the status.
What is create_app() called? || A blueprint || A context || *The application factory || A proxy :: It builds an app with given settings.
What is a blueprint? || A database schema || *A group of routes you register on an app || A template || A test :: Usually one for each feature.
How long does g live? || Until the server stops || Until sign-out || *For one request || For one hour :: Use the session or a database for anything longer.
How can request be a global name and still be safe? || It's copied || It uses a lock || *It's a proxy to the current context || Flask is single-threaded :: Context variables hold one value per thread or task.
"Working outside of application context" is fixed by… || importing request || *with app.app_context(): || restarting || debug=True :: Scripts and jobs have no request.
Where is Flask's default session stored? || In memory || In Redis || *In a signed cookie || In the database :: The user can read it but not change it.
Why db = SQLAlchemy() without an app? || It's shorter || *So init_app can connect it in the factory || For async || For tests only :: Models can then import db without importing the app.
Which protection does Flask not include? || Template escaping || *CSRF tokens || Signed cookies || Routing converters :: Add Flask-WTF.
How do you run Flask in production? || flask run || python app.py || *With Gunicorn || With debug=True :: The development server isn't made for it.
Which error handler catches abort(404) if both HTTPException and Exception have one? || Exception || *HTTPException || Both || Neither :: Flask picks the most specific.
request.get_json() with the content type text/plain gives… || None || 400 || *415 || 500 :: Unsupported media type. Broken JSON gives 400.
How should JSON input be handled in a Flask API? || Saved as it is || *Validated into a schema first || Logged only || Converted to XML :: Otherwise users can set any field.
Flask-Limiter with memory storage and 4 workers counts… || globally || *per worker || per user only || not at all :: Use Redis to share counters.
Where do migration scripts for Flask come from? || create_all || *Flask-Migrate, which wraps Alembic || Celery || Blueprints :: Always review them.
@@ linux
Which permissions does chmod 640 give? || rw-rw-r-- || *rw-r----- || rwxr----- || rw------- :: Owner read and write, group read, others nothing.
What do you need on every directory in a path to open a file? || r || w || *x || s :: x lets you enter the directory.
Which signal does plain kill send? || SIGKILL || SIGINT || SIGHUP || *SIGTERM :: The process can clean up before it ends.
df -h shows free space, but files can't be created. What's likely? || Bad RAM || *No free inodes || Wrong time || Swap is full :: Check df -i.
You deleted a huge log, but the disk stays full. Why? || df is cached || The file is in the trash || *A process still has it open || ext4 is slow :: lsof +L1 shows it.
What does set -o pipefail change? || Pipes get faster || *A pipeline fails if any command in it fails || Errors are ignored || Output is hidden :: Without it only the last command counts.
Why sort before uniq? || For nicer output || *uniq only compares neighbouring lines || uniq needs numbers || It's faster :: Otherwise duplicates stay.
"Connection timed out" most likely means… || the port is closed || *packets are dropped, often by a firewall || the certificate is wrong || DNS works too slowly :: A closed port gives "refused".
How many addresses does a /25 have? || 64 || *128 || 256 || 512 :: 32 − 25 = 7 bits.
Which record points a name to another name? || A || MX || *CNAME || NS :: It can't be used at the root of a domain.
The proxy returns 502. What's the first suspect? || DNS || The browser || *The app behind it isn't running or listens elsewhere || The TTL :: 504 would mean that it's too slow.
Which number shows the memory programs can still get? || free || buff/cache || *available || shared :: Linux uses free memory as a cache.
systemctl enable app … || starts it now || *starts it at boot || restarts it on failure || shows its logs :: Add --now for both.
Which option lets a server start even if a disk in /etc/fstab is missing? || defaults || *nofail || noatime || ro :: And mount -a tests the file before a restart.
Which SSH option goes through a bastion without exposing your key there? || ForwardAgent || *ProxyJump || PermitRootLogin || -R :: The private key stays on your computer.
top shows 90% wa. What's the server waiting for? || The network || More users || *The disk || A password :: Look at iostat next.

@@ docker
What's the main difference between a container and a VM? || Containers are only for Linux apps || *Containers share the host's kernel || VMs have no network || Containers are always safer :: That makes them small and fast.
Which feature limits a container's memory? || Namespaces || *Cgroups || Overlayfs || Seccomp :: Namespaces limit what it sees.
Which order uses the cache best? || COPY . . then npm ci || *COPY package files, npm ci, COPY . . || npm ci then COPY package files || It doesn't matter :: Code changes more often than dependencies.
What does EXPOSE 3000 do? || Opens the port || Starts a server || *It documents the port || Blocks other ports :: Only -p publishes it.
docker run image x: what does x replace? || ENTRYPOINT || *CMD || ENV || USER :: The entrypoint stays.
A container reaches the database in the same network by… || localhost || the host's IP || *the container's name || EXPOSE :: localhost is the container itself.
Where should a database container keep its data? || In the image || In the writable layer || *In a volume || In /tmp :: The layer is deleted with the container.
Exit code 137 often means… || command not found || a normal stop || *out of memory || wrong architecture :: 128 + 9, SIGKILL.
depends_on without a condition waits for… || a successful health check || *the start of the container || the first request || the end of migrations :: Use condition: service_healthy.
Why multi-stage builds? || More layers || *Build tools stay out of the final image || Parallel containers || Automatic updates :: The image gets smaller and safer.
A secret is needed for one build step. What's right? || ARG || ENV || COPY and delete later || *RUN --mount=type=secret :: The other ways leave it in the image or its history.
Mounting /var/run/docker.sock into a container gives it… || faster builds || read access to logs || *control over the host || its own daemon :: It can start a container with the whole disk.
Which reference never changes its content? || myapp:latest || myapp:1.2 || *myapp@sha256:… || myapp:prod :: Tags can be moved.
How do you release an image that staging has already tested? || Build it again || *Give the same digest a release tag || Push latest || Use docker commit :: The content stays identical.
Why does a CI machine need a registry cache for builds? || It has no internet || *It starts without any local layers || Docker forbids local caches || Tags would collide :: --cache-from and --cache-to share it between runs.

@@ kubernetes
Where is the state of the cluster stored? || In the kubelet || *In etcd || In the scheduler || In CoreDNS :: Only the API server talks to it directly.
Who starts the containers on a node? || The scheduler || kube-proxy || *The kubelet || The controller manager :: Through the container runtime.
A log agent must run on every node. Which object? || Deployment || *DaemonSet || Job || StatefulSet :: New nodes get a pod too.
Which workload gives pods fixed names and their own volumes? || Deployment || ReplicaSet || DaemonSet || *StatefulSet :: For databases and similar systems.
What happens when a readiness probe fails? || The container restarts || The pod is deleted || *The pod gets no more traffic || The node is drained :: Only liveness restarts.
A container goes over its memory limit. What happens? || It's slowed down || *It's killed || It's moved || Nothing :: OOMKilled, exit code 137.
A Service has no endpoints. What do you check? || The node's disk || *Labels, selector and readiness || The image tag || etcd :: Only ready pods with matching labels are listed.
Are Secrets encrypted by default? || Yes, with AES || *No, only base64 encoded || Yes, per namespace || Only in files :: Turn on encryption at rest.
The HPA shows unknown for CPU. What's often missing? || A Service || *A CPU request || A volume || An Ingress :: The percentage is based on the request.
What does a taint do? || Attracts pods || *Keeps pods away that don't tolerate it || Limits CPU || Encrypts traffic :: A toleration allows, but doesn't attract.
What protects against too many pods going down during a node upgrade? || HPA || A taint || *A PodDisruptionBudget || A liveness probe :: It applies to planned interruptions.
A pod is in CrashLoopBackOff. Which command shows the last output? || kubectl top || kubectl logs --follow || *kubectl logs --previous || kubectl get events :: The current container may not have written anything yet.
In GitOps, how do you roll back? || kubectl edit || *git revert || Delete the pods || helm uninstall :: The cluster then follows Git.
What's the successor of Ingress? || NodePort || kube-proxy || *Gateway API || CoreDNS :: It separates the roles of platform and app teams.
Argo CD shows Synced and Degraded. What's true? || Git and cluster differ || *The cluster matches Git, but the app has a problem || Argo CD is offline || Nothing was deployed :: Sync and health are two different questions.
In which order do you upgrade a cluster? || Nodes, then control plane || *Control plane, then nodes || All at once || kubelet, then kubectl :: A kubelet must never be newer than the API server.
Which command shows what apply would change? || kubectl get || kubectl explain || *kubectl diff || kubectl wait :: It compares your file with the cluster.
A CRD is installed, but objects of this kind do nothing. What's missing? || A Service || *An operator || A node || A namespace :: The CRD only stores data.

@@ cicd
Every version that passes the tests goes live automatically. That's… || continuous integration || continuous delivery || *continuous deployment || trunk-based development :: With delivery, a person decides.
Why build the image only once? || To save disk space || *So production gets what was tested || Registries allow one push || For the cache :: Only configuration differs between environments.
Which isn't a DORA metric? || Deployment frequency || Change failure rate || *Lines of code || Lead time for changes :: The fourth one is the recovery time.
Jobs a and b have no needs. How do they run? || a, then b || *At the same time || Only a || In random order on one machine :: needs sets an order.
How does a job get short-lived AWS credentials? || A secret with keys || *OIDC and a role || The cache || An artifact :: It needs id-token: write.
Which strategy needs two full environments? || Rolling || Canary || *Blue-green || Recreate :: In return, the rollback takes seconds.
A canary gets 5% of traffic. What do you compare it with? || Yesterday's numbers || *The old version at the same time || The staging system || Nothing :: Everything else may have changed since yesterday.
A column must be renamed without downtime. How? || One migration at night || *Add the new one, switch, remove the old one later || Lock the table || Use blue-green :: Expand and contract.
Why is a tag such as @v7 a risk for an action? || It's slow || *It can be moved to other code || It expires || It needs a token :: A full commit hash can't change.
What's the danger of pull_request_target? || It's deprecated || It has no logs || *It runs with your secrets for pull requests from strangers || It skips tests :: Never run the stranger's code there.
An access key was pushed to a public repository. First step? || Delete the commit || *Replace the key || Make the repository private || Inform the team :: Assume it has been copied.
Where should Jenkins builds run? || On the controller || *On agents || In the browser || In the database :: The controller holds all secrets.
What does a feature flag separate? || Frontend and backend || Tests and code || *Deployment and release || CI and CD :: The code is live but not visible.
In GitLab, how does a later stage get the files of an earlier job? || Through the cache || *Through artifacts || Through variables || Automatically from the runner's disk :: The cache may be missing.
A test fails about once in ten runs. What's the best reaction? || Restart until it's green || Ignore it || *Isolate it, name an owner and find the cause || Delete all tests :: A retry only hides it.

@@ aws
A policy has an Allow, and another one a Deny for the same action. Result? || Allowed || *Denied || The newer one wins || An error :: An explicit Deny always wins.
How should an EC2 app access S3? || Access keys in a file || *An IAM role (instance profile) || The root user || A public bucket :: The credentials are temporary.
What makes a subnet public? || A public IP || The name || *A route to an internet gateway || A NAT gateway :: NAT only allows the way out.
Which firewall remembers connections? || *Security group || Network ACL || Route table || Internet gateway :: With a network ACL you must also allow the answers.
Private servers load many files from S3. How do you save NAT costs? || Larger NAT gateway || *A gateway endpoint for S3 || A public subnet || VPC peering :: It's free of charge.
A job runs for 40 minutes. Which service doesn't fit? || Fargate || EC2 || *Lambda || AWS Batch :: Its limit is 15 minutes.
Which load balancer routes by URL path? || NLB || *ALB || Gateway endpoint || Route 53 :: It understands HTTP.
Many servers need the same file system. Which service? || EBS || S3 Glacier || *EFS || Instance store :: EBS belongs to one server.
How does a browser upload directly to S3? || With IAM keys in JavaScript || *With a presigned URL || With a public bucket || It can't :: It's valid for a short time and one object.
What is Multi-AZ in RDS for? || Faster reads || *Surviving a failure || Cheaper storage || Backups :: Read replicas are for reading.
Three services must each receive every order event. What fits best? || One SQS queue || *SNS with a queue for each service || One Lambda || A cron job :: SNS copies the message to all.
A message fails five times. Where should it go? || Back to the front || *To a dead-letter queue || It's deleted || To SNS :: And set an alarm there.
"We may lose at most 15 minutes of data." That's the… || RTO || SLA || *RPO || SLO :: RTO is the time until it runs again.
Which service tells you who deleted a security group? || CloudWatch || *CloudTrail || Inspector || GuardDuty :: It records the API calls.
In which region must a certificate for CloudFront be? || The region of the origin || Mumbai || *us-east-1 || Any :: CloudFront only looks there.
A Lambda in a public subnet can't reach the internet. Why? || Wrong runtime || *It never gets a public address and needs NAT || Too little memory || Missing IAM role :: Use a private subnet with a NAT gateway.
One message of an SQS batch fails, and all come back. What helps? || A larger batch || *Partial batch responses || SNS || More memory :: Report only the failed ids.

@@ terraform
What does terraform plan do? || Creates resources || *Shows what would change || Deletes the state || Formats the code :: Nothing is changed.
What does -/+ mean? || Change in place || *Delete and create again || No change || Import :: Dangerous for databases.
How do you read an existing VPC that isn't managed here? || resource || *data || output || moved :: A data source only reads.
Where does Terraform keep the link between code and real resources? || In the provider || In Git || *In the state || In variables :: Protect it, because it may contain secrets.
How do you lock state in S3 today? || With a DynamoDB table only || *use_lockfile = true || With Git || It can't be locked :: The DynamoDB arguments are deprecated.
You renamed a resource in the code. How do you avoid deleting it? || ignore_changes || *A moved block || prevent_destroy || -target :: Terraform then updates only the state.
Three similar resources with fixed names. Which is best? || count || *for_each || Copy and paste || A provisioner :: Keys stay stable when one is removed.
What does sensitive = true do? || Encrypts the state || *Hides the value in the output || Deletes the value || Asks for a password :: It's still in the state.
What protects a database from being deleted by apply? || ignore_changes || *prevent_destroy || depends_on || sensitive :: The plan fails then.
Apply fails after half of the resources. What now? || State is empty, start again || Automatic rollback || *Fix the cause and apply again || Run destroy :: The created ones are in the state.
What is drift? || A slow plan || An old provider || *A difference between code and reality || A locked state :: Usually caused by changes by hand.
Why apply a saved plan in CI? || It's faster only || *Exactly the reviewed changes are made || It skips the lock || It hides secrets :: If the state is newer, Terraform refuses it.
Which tool mainly configures existing machines? || Terraform || CloudFormation || *Ansible || OpenTofu :: Over SSH, with idempotent modules.
A "public" subnet has no internet, although the gateway and route table exist. What's missing? || An elastic IP || *The route table association || A NAT gateway || A module :: Otherwise the main route table applies.
The plan shows changes to see what was edited by hand, without proposing new resources. Which option? || -target || -destroy || *-refresh-only || -upgrade :: It compares only state and reality.

@@ monitoring
Which signal shows where in a chain of services time is lost? || Metrics || Logs || *Traces || Alerts :: Each step is a span.
Which isn't one of the four golden signals? || Latency || Errors || *Cost || Saturation :: The fourth one is traffic.
Why look at p99 instead of the average? || It's easier || *It shows the slow requests the average hides || It needs less storage || It's always lower :: A few very slow requests hardly change the average.
Which metric type only goes up? || Gauge || *Counter || Histogram bucket size || Summary :: It's used with rate.
What does rate(x[5m]) return? || The total || The last value || *The average growth per second || The highest value :: Restarts are handled.
Which label ruins a Prometheus server? || status || method || region || *user_id :: Each value creates new time series.
Why first rate and then sum? || Shorter query || *Otherwise a restart looks like a jump || sum needs rates || It doesn't matter :: rate must see each counter on its own.
Where do apps in containers write logs? || To files || *To stdout || To Prometheus || To etcd :: The platform collects them.
You want to keep every failed trace and 1% of the others. Which sampling? || Head || *Tail || None || Random :: The decision is made at the end.
What's an SLO? || A contract with customers || *An internal goal for reliability || A measured value || An alarm :: The contract is the SLA.
99.9% in 30 days allows how much downtime? || 4 minutes || *43 minutes || 4 hours || 7 hours :: 0.1% of 43,200 minutes.
Which alarm is worth a call at night? || CPU over 80% || A pod restarted || *Many payments fail || Disk at 60% :: It hurts users and needs action now.
What comes first in an incident? || The cause || *Limiting the damage || The postmortem || New features :: For example with a rollback.
What does blameless mean? || Nobody is responsible || *Look for weaknesses in the system, not guilty people || No report || Only managers write it :: So people tell the whole truth.
The whole cluster is down, and 200 follow-up alarms arrive. What avoids that? || Silence || *Inhibition || A shorter for || More dashboards :: The larger alarm suppresses the smaller ones.
200 requests per second take 0.4 seconds. How many are active at once? || 20 || 50 || *80 || 500 :: Little's law: 200 × 0.4.

@@ git
What is a branch? || A copy of all files || *A pointer to a commit || A folder on the server || A list of changes :: Creating one is nearly free.
What does git diff --staged compare? || Files and index || *Index and last commit || Two branches || Local and remote :: It shows what the next commit will contain.
A faulty commit is already on the shared main branch. How do you undo it? || git reset --hard || *git revert || git commit --amend || git clean :: The history of the others stays valid.
Which reset keeps your changes staged? || --hard || --mixed || *--soft || --merge :: Only the branch moves.
Where do you find commits after a wrong reset? || git stash list || git log || *git reflog || git remote :: It records every position of HEAD.
What can git reset --hard destroy for good? || Pushed commits || *Uncommitted changes || Tags || Other branches :: They were never stored.
What's the golden rule of rebasing? || Only on Fridays || Always squash || *Never rebase commits that others use || Only with --force :: New hashes would be created.
Which push is safer after a rebase of your own branch? || --force || *--force-with-lease || --tags || --all :: It refuses if somebody else has pushed.
Which command finds the commit that introduced a bug by halving? || git blame || git grep || *git bisect || git show :: With run it works automatically.
.gitignore has no effect on config.env. Why? || Wrong folder || *The file is already tracked || Git needs a restart || It's too small :: Use git rm --cached.
A secret was pushed to GitHub. What comes first? || Rewrite the history || Delete the repository || *Replace the secret || Make it private :: It may have been copied already.
A breaking change in an API. Which part of the version rises? || Patch || Minor || *Major || Build :: MAJOR.MINOR.PATCH.
What does a merge queue prevent? || Merge commits || *Changes that are green alone but break together || Large files || Force pushes :: It tests them in order.

@@ ansible
What does Ansible need on the servers? || An agent || *SSH and Python || Docker || A database :: Nothing stays installed.
A task reports "ok". What does it mean? || It was changed || *The desired state was already there || It was skipped || It failed :: That's idempotence.
When does a handler run? || Immediately || Always at the end || *At the end, only if notified by a change || Before the tasks :: And only once.
Which variable source always wins? || Role defaults || group_vars || host_vars || *-e on the command line :: Extra vars are strongest.
Where do settings belong that users of a role should change? || vars/main.yml || *defaults/main.yml || handlers || meta :: They're the easiest to override.
A command task only reads, but shows "changed". What do you add? || ignore_errors || *changed_when: false || become: true || register :: It then counts as ok.
What does serial: 2 do? || Two tasks at once || Two retries || *Two hosts at a time go through the play || Two playbooks :: For rolling updates.
Your health check after an update tests the old process. What's missing? || More forks || *meta: flush_handlers || A longer delay || gather_facts :: Handlers normally run at the end.
Which command shows changes without making them? || --syntax-check || --list-tasks || *--check --diff || --step :: It's like a plan.
What does ansible-vault do? || Rotates passwords || *Encrypts files || Stores keys in the cloud || Creates users :: It isn't a secret server.
Servers are created by autoscaling. Which inventory fits? || A static file || *A dynamic one from the cloud || None || localhost :: A plugin asks for the current list.
By default, with how many hosts does Ansible work in parallel? || 1 || *5 || 20 || All :: Raise forks for more.

@@ azure
What's the border for billing in Azure? || Resource group || Tenant || *Subscription || Region :: It's comparable to an AWS account.
An app in Azure needs access to Key Vault. What's best? || A client secret || *A managed identity || An account key || A certificate in the code :: Azure manages the credentials.
Contributor, but no access to the blobs. Why? || The role is too new || *Data access needs a data role || Blobs are always public || A lock is set :: For example Storage Blob Data Reader.
What limits which regions may be used? || RBAC || *Azure Policy || NSG || Locks :: It applies to everyone.
In an NSG, which rule wins? || The last one || The strictest || *The matching one with the lowest number || Deny always :: Rules are checked by priority.
A new VNet in 2026: a VM can't reach the internet. Why? || A bug || *New subnets are private by default || The NSG blocks DNS || It needs a public DNS zone :: Add a NAT Gateway.
What does a private endpoint need to work by name? || A public address || *Private DNS || ExpressRoute || A larger subnet :: Otherwise the name leads to the public address.
Which service is a global HTTP entry with a CDN? || Load Balancer || Application Gateway || *Front Door || NAT Gateway :: Application Gateway is regional.
A is peered with B, and B with C. Can A reach C? || Yes || *No || Only over HTTPS || Only in one region :: Peering isn't transitive.
After a slot swap, production uses the test database. What was forgotten? || A restart || *The slot setting || A lock || A policy :: Mark values that belong to one environment.
How do you release with approval in Azure DevOps? || A variable || *An environment with an approval check || A longer script || A second agent :: It can't be removed in the YAML.
What does Bicep not need? || Parameters || A subscription || *A state file || Types :: Azure itself is the truth.
Who deleted the resource group? Where do you look? || Service Health || *Activity Log || Network Watcher || Cost analysis :: It keeps 90 days.

@@ devsecops
What does shift left mean? || Deploy later || *Find problems earlier || Use more tools || Move servers :: It's cheaper in design and code.
Which check finds a known hole in a library? || SAST || DAST || *SCA || Threat modelling :: It compares your dependencies.
Which check tests the running app from outside? || SAST || *DAST || SCA || SBOM :: It doesn't see the code.
Which finding comes first? || CVSS 9.8 in a test tool || *CVSS 7.5, actively exploited and reachable || The oldest one || The one with the longest name :: Real risk counts.
What does STRIDE help with? || Releases || *Threat modelling || Load tests || Backups :: Spoofing, tampering and so on.
What's the best secret? || A long one || One in Vault || *None, thanks to workload identity || One in Git, encrypted :: Nothing can leak.
What's special about dynamic secrets? || They're public || *They're created on request and expire || They never change || They're in the image :: A leak does little harm.
How do you rotate a password without downtime? || Change it at night || *Keep two valid for a while || Restart everything || Delete the old one first :: Create, switch, check, delete.
Why check policies at the cluster's entrance too, and not only in CI? || It's faster || *Changes can be made without CI || CI can't read YAML || It saves money :: For example with kubectl.
A pod was hacked. What's the first step? || Delete it || *Isolate it and save evidence || Scale up || Write a blog post :: You need to find the way in.
What does Falco watch? || Costs || Git commits || *System calls on the nodes || DNS records :: Unusual behaviour is reported.
What is envelope encryption? || Two passwords || *A key encrypts the data key || TLS twice || Encrypted mail :: The main key stays in KMS.
Where should audit logs be kept? || On the same server || *In a separate account || In the app's database || In Git :: An attacker can't delete them there.

@@ devops-rounds
Errors rise right after a release. What do you do first? || Debug in production || *Roll back || Add servers || Write to the customers' lawyers :: Users come first.
"Nobody deployed anything." What do you ask? || Nothing || *What else changed: config, certificates, traffic, nodes? || Who's guilty? || When's lunch? :: Code is only one kind of change.
The database disk will be full in 50 minutes. First step? || Find the cause || Delete logs by hand || *Enlarge the disk || Restart :: It buys time.
A colleague deleted rows by mistake. Where do you restore the backup? || Over the production database || *Into a second database || On a laptop || Nowhere :: Then copy back the missing rows.
How do you begin a design interview? || With Kubernetes || *With questions and numbers || With costs || With a logo :: Requirements decide the design.
Four services, no operations team. What fits first? || Kubernetes with a mesh || *A managed container service || Own hardware || Three clouds :: It can still change later.
What are the three parts of a good decision? || Tool, version, logo || *Choice, reason, price || Who, when, where || Fast, cheap, new :: Say what it costs too.
Your script gets status 404. Should it retry? || Yes || *No || Forever || Only once an hour :: Retry timeouts, 429 and 5xx.
Why add a random part to retry pauses? || For security || *So that clients don't all come back together || It's required by HTTP || To save memory :: It's called jitter.
What should a dangerous cleanup script do by default? || Delete quickly || *Only show what it would delete || Ask the CEO || Nothing :: A dry run.
Which part of a STAR answer is the longest? || Situation || Task || *Action || Result :: What did you do, and why?
Developers want speed, operations want stability. What helps to decide? || Seniority || A vote || *An error budget || A longer meeting :: Numbers decide.

@@ manual-testing
What does validation check? || That the code follows the specification || *That it's what the user needs || That the code compiles || That the server is fast :: Verification asks if we build it right.
Which test decides whether a new build is worth testing? || Regression || *Smoke || Beta || Unit :: Broad and shallow.
A field accepts 1 to 50. Which are the best edge values? || 1, 25, 50 || *0, 1, 50, 51 || 5, 10, 50 || 2, 49 :: The values at and next to the edges.
Four yes-or-no conditions: how many rules has the full decision table? || 4 || 8 || *16 || 32 :: 2 to the power of 4.
Who decides about priority in the end? || The tester || The developer || *The product owner || The customer service :: Testers suggest the severity.
A crash in a report used once a year. How is it rated? || Low severity, high priority || *High severity, low priority || High in both || Low in both :: Bad damage, but not urgent.
What does a traceability matrix connect? || Bugs and developers || *Requirements and tests || Servers and builds || Sprints and people :: It shows gaps and affected tests.
"Tests wear out" means… || Computers get old || *The same tests stop finding new bugs || Testers get tired || Test data expires :: Change data and paths.
When should acceptance criteria be written? || After the code || During the review || *Before development || After the release :: By product, development and testing together.
Two bugs found in one session: how many tickets? || One || *Two || None || One per sprint :: Otherwise one gets forgotten.
By changing an id in the address, you see another customer's order. What is it? || A display error || *A serious access-control bug || A cache problem || Normal :: It's called IDOR.
What do you do first for "how would you test a lift"? || List 50 cases || *Ask who uses it and which rules apply || Automate it || Test the maximum weight :: Questions show order in your thinking.
What shows gaps in testing best? || Number of test cases || *Bugs that escaped to production || Number of testers || Lines of code :: Find out why each slipped through.

@@ api-testing
Which code fits "created successfully"? || 200 || *201 || 204 || 302 :: Often with a Location header.
The token is missing. Which code? || 400 || *401 || 403 || 404 :: The server doesn't know who you are.
Which method isn't idempotent? || GET || PUT || DELETE || *POST :: Sent twice, it creates two.
Wrong input leads to a 500. What is it? || Correct || *A bug: it should be 400 or 422 || A network problem || A test error :: The server must check input.
In Postman, where do addresses for local and staging belong? || In the requests || *In environments || In tests || In the collection name :: Then you only switch.
What runs a Postman collection in a pipeline? || Selenium || *Newman || JMeter || Pact :: Or the Postman CLI.
Where does cleaning up belong in pytest? || End of the test || *After yield in the fixture || In assert || In requirements.txt :: It runs after failures too.
What's the risk of requests without a timeout? || Wrong data || *The test can hang forever || Slower answers || A 429 :: requests has no default limit.
Which tool checks consumer-driven contracts? || Newman || *Pact || Grid || Allure :: The provider verifies them in its own pipeline.
A JWT's content is… || Encrypted || *Only encoded and signed || Random || Always secret :: Anyone can read it.
An endpoint answers 202. What do you check next? || Nothing || *The status, until it's finished or time runs out || The CSS || The same request again :: The work is done later.
It works in Postman but not in the browser. What do you suspect? || The database || *CORS || DNS || The keyboard :: Only browsers enforce it.
A GraphQL answer has status 200. Where can errors be? || Nowhere || *In the errors field of the body || In the address || In the cookie :: Check the body.

@@ selenium
What translates Selenium's commands for the browser? || TestNG || *The driver, such as chromedriver || Maven || The Grid :: In the W3C WebDriver protocol.
What finds the right driver automatically? || WebDriverWait || *Selenium Manager || Page Factory || BiDi :: Built in since 4.6.
Which locator is usually the most stable? || An absolute XPath || A CSS class for colour || *data-testid || The third button :: It exists only for tests.
What does findElements return if nothing is found? || null || An exception || *An empty list || A false :: Good for "it isn't there".
Which wait do you use by default? || Thread.sleep || Implicit || *Explicit || None :: It waits for a certain condition.
The page was redrawn and your element fails. Which exception? || NoSuchWindow || *StaleElementReference || InvalidSelector || Timeout :: Search for it again.
An element is visible but not found. What do you suspect? || A cookie || *An iframe || A slow disk || TestNG :: Switch into the frame first.
How do you upload a file? || Click and control the system window || *sendKeys with the path on the input || With alert || Not possible :: No window needed.
What's missing if an Actions chain does nothing? || click() || *perform() || quit() || get() :: Without it, nothing is carried out.
Parallel tests click in the same browser. What's the solution? || A longer wait || *A driver per thread with ThreadLocal || One more assertion || Implicit waits :: Static drivers are shared.
What must follow soft assertions? || quit() || *assertAll() || A retry || A screenshot :: Otherwise failures are lost.
What does WebDriver BiDi add? || New locators || *Events from the browser to the test || A test runner || Mobile devices :: Over a WebSocket.
A test is green locally and red in CI. What do you look at first? || The salary || *Screenshot and log of the failed run || The pom.xml || The weather :: Then compare the environments.

@@ playwright
What does each Playwright test get by default? || The same page || *Its own browser context || Its own computer || A new database :: So tests are isolated.
Which assertion waits? || expect(await x.isVisible()).toBe(true) || *await expect(x).toBeVisible() || x.isVisible() || expect(x) :: It tries again until the limit.
Which locator is recommended first? || CSS class || XPath || *getByRole || nth :: Like users and screen readers see it.
A locator fits two buttons. What does click() do? || Clicks the first || Clicks both || *Fails because of strict mode || Waits forever :: Make the locator more exact.
Where do you start waitForEvent('popup')? || *Before the click, without await || After the click || In the config || Not at all :: Otherwise you may miss it.
How do you sign in once for 300 tests? || With waitForTimeout || *With storageState from a setup project || With retries || With sharding :: Cookies are loaded at the start.
When is the cleaning-up part of a fixture run? || Before use || *After use || Only after success || Never :: Also after failures.
How do you simulate a server error? || Switch the server off || *page.route with fulfill and status 500 || page.reload || expect.soft :: Set it before goto.
How do you test a message that appears after 25 minutes? || Wait 25 minutes || *page.clock.fastForward || A retry || Not at all :: The clock is under control.
What do you open after a failure in CI? || The source of Chromium || *The trace || The config || A new ticket only :: It shows each step.
What does --shard=1/4 do? || Runs a test four times || *Runs a quarter of the tests on this machine || Uses four workers || Skips tests :: The parts are merged later.
A test passes only on the second try. How is it reported? || Passed || *Flaky || Failed || Skipped :: Look at this list regularly.

@@ test-frameworks
Where do assertions belong? || In page objects || *In the tests || In the driver || In the pom.xml :: Pages return values.
A locator changes. How many places do you edit with page objects? || Every test || *One || Two || None :: That's the main advantage.
Which pattern helps to create readable test data? || Singleton || *Builder || Observer || Proxy :: For example anOrder().paid().
Why shouldn't the driver be a singleton? || It's slow || *Parallel tests would share one browser || Java forbids it || Reports break :: Use one per thread.
In Cucumber, what runs the same scenario for several lines? || Background || *Scenario Outline || Hook || Tag :: With Examples.
Which step is better? || I click #btn-login || *I sign in as a member || I type into field 2 || I wait 3 seconds :: It says what, not how.
Two parallel tests change the same user. What's the best solution? || Longer waits || *Each creates its own user || Retries || Fewer tests :: Independent data.
May a copy of production with customer data be used for testing? || Yes || *Only masked or replaced || Only at night || Only for seniors :: Personal data is protected.
How do you compare strings in Java? || == || *equals() || = || is :: == compares references.
What do you automate first? || The newest feature || *Stable, important and frequent ways || Everything || Rare cases :: There the benefit is greatest.
30 combinations of a rule: where do you test them? || In the browser || *In unit tests || By hand || In production :: The lowest level that can find the error.
What does 100% code coverage prove? || No bugs || *Every line ran once || All requirements are met || Good assertions :: Nothing about the checks.

@@ performance-testing
Which test looks for the limit? || Load || *Stress || Soak || Smoke :: You go beyond the expected amount.
Memory rises for hours. Which test shows it? || Spike || *Soak || Unit || Smoke :: Normal load for a long time.
p95 is 800 ms. What does it mean? || The average is 800 ms || *5% of requests are slower || 95% take 800 ms || The slowest takes 800 ms :: Percentiles show the tail.
10 visits per second, each lasting 60 seconds. How many users at once? || 60 || 100 || *600 || 6,000 :: Little's law: 10 × 60.
100 threads, ramp-up 50 s: how many start per second? || 1 || *2 || 5 || 100 :: 100 divided by 50.
In JMeter, every request after login gets 401. What's missing? || A listener || *Correlation of the token || Think time || A report :: Read it and send it along.
Why run JMeter without its window? || Nicer reports || *The window distorts the results || It's required || More protocols :: It needs CPU and memory.
What makes a k6 run fail? || A check || *A broken threshold || sleep || A group :: Checks only count.
Which model keeps sending the same rate when the server is slow? || Closed || *Open || Manual || Ramp-down :: Like real visitors.
CPU is low, answers are slow. What's happening? || Nothing || *Requests are waiting for something || Too little load || A fast network :: Database, lock, pool or another service.
One query for a list and one for each row. What is it called? || Deadlock || *N+1 problem || Race condition || Cache miss :: Use a JOIN or IN.
Throughput no longer rises, time does. What have you found? || An error in the tool || *The saturation point || The average || A leak :: Something is full.
Which model keeps sending requests when the system slows? || Closed || *Open (arrival rate) || Soak || Spike :: Like real visitors.
CPU is low but responses are slow. Likely… || Too much CPU || *Waiting on locks, pools or other services || Too few users || A fast database :: Low CPU and slow means waiting.
Response times rise steadily over 8 hours at normal load. Likely… || DNS || *A leak or something accumulating || Too few servers || A spike :: That's what soak tests find.
@@ sql-testing
Which clause filters groups? || WHERE || *HAVING || ORDER BY || ON :: After GROUP BY.
How do you find rows without a city? || city = NULL || *city IS NULL || city = '' only || NOT city :: NULL is never equal to anything.
What does COUNT(city) leave out? || Duplicates || *Rows where city is NULL || Empty tables || Nothing :: COUNT(*) counts all rows.
How do you find duplicates? || ORDER BY || *GROUP BY with HAVING COUNT(*) > 1 || DISTINCT || LIMIT 2 :: Group the columns that should be unique.
Which join finds customers without orders? || INNER JOIN || CROSS JOIN || *LEFT JOIN with IS NULL || UNION :: Nothing on the right side gives NULL.
A condition for the right table in a LEFT JOIN belongs… || in WHERE || *in ON || in HAVING || in SELECT :: In WHERE it becomes an INNER JOIN.
After joining order items, the revenue is too high. Why? || NULL || *Each order appears once per item || A missing index || Wrong date :: Sum first, then join.
Which one removes a table completely? || DELETE || TRUNCATE || *DROP || UPDATE :: Including its structure.
Which query shows rows that are in the source but not in the target? || UNION || *EXCEPT || JOIN || COUNT :: MINUS in Oracle.
Source and target have the same number of rows. What's proven? || Everything || *Only the number || The content || The sums :: Compare the contents too.
"All or nothing" is which letter of ACID? || *A || C || I || D :: Atomicity.
Which type fits money? || FLOAT || *DECIMAL || TEXT || BOOLEAN :: FLOAT rounds.
Totals 900, 900, 800. RANK of 800 is… || 2 || *3 || 1 || 4 :: RANK leaves a gap after ties.
Which gives a running total? || GROUP BY date || *SUM(total) OVER (ORDER BY date) || COUNT(*) || HAVING :: The window adds up rows in order.
Before an UPDATE, you should… || drop indexes || *run a SELECT with the same WHERE || commit || truncate :: See which rows would change.
@@ mobile-testing
What's typical for mobile and rare on the desktop? || Wrong passwords || *Calls and lost signal in the middle of something || Long texts || Slow databases :: Interruptions are part of everyday life.
How do you choose test devices? || The newest || *By the usage data || By price || All :: Plus one weak device.
Which needs a real device? || Reading text || *Camera and real speed || Checking a label || Opening a page :: Emulators use your computer's power.
An update should be tested from… || the last version only || *several old versions || a new installation only || the web page :: Users skip versions.
A faulty feature is live in the app. What's the fastest way? || A new version || *Switch it off with a feature flag || An email || Waiting :: No store check needed.
Which protocol does Appium use? || SOAP || *WebDriver || FTP || GraphQL :: The same as Selenium.
Which locator is best for Android and iOS? || XPath || *Accessibility id || Coordinates || Colour :: Fast and helpful for people too.
Which tool is the fastest only for Android? || Appium || *Espresso || Postman || XCUITest :: It runs inside the app.
How do you reach a page deep in the app quickly? || Reinstall || *With a deep link || With a swipe || With XPath :: It saves the long way.
What does the system do with an app in the background? || Nothing || *It may close it to free memory || It updates it || It deletes it :: Check that the entered data is still there.
What does a simulator not show? || Layout || *Real speed and sensors || Texts || Navigation :: Use real devices for these.
How do you switch to the web part of a hybrid app? || switchTo().frame || *driver.context || getShadowRoot || A new driver :: Back with NATIVE_APP.
Which adb command clears an app's data? || adb logcat || *adb shell pm clear <package> || adb devices || adb reboot :: Useful between tests.
On iOS, after a user refuses a permission, the app can… || ask with the system prompt again || *explain and link to Settings || force it || nothing :: The prompt appears once.
Mobile security standard from OWASP? || ASVS || *MASVS || CVSS || PCI DSS :: MASTG explains how to test it.
@@ qa-rounds
A critical bug two hours before the release: first step? || Stop everything || *Confirm it and inform the product owner with options || Fix it || Say nothing :: The decision needs facts.
A bug slipped through to production. What follows after the fix? || Find the guilty person || *Find the gap and add a test || Nothing || Test everything again :: Without blame.
You have a fifth of the time for regression. How do you choose? || Alphabetically || *By risk || At random || The easiest :: And say what's left out.
You should mark a test as passed that you didn't run. What do you do? || Do it || *Refuse politely and offer "not run" with the risk || Quit || Delete the test :: A false report harms everyone.
Which structure checks whether brackets match? || Queue || *Stack || Set || Tree :: The last opened is closed first.
How do you find the missing number from 1 to n? || Sort and guess || *n(n+1)/2 minus the sum || A stack || Two pointers :: In one pass.
How do you compare two lists with duplicates? || Two sets || *Count in a map || Sort only one || By length :: Sets lose the number.
After writing code in an interview, what do you do? || Wait || *Test it aloud, with empty input too || Delete comments || Add a framework :: You're a tester.
A strategy interview begins with… || tools || *users, goals and risks || the team size || the budget :: Everything follows from that.
How do you test a chatbot's answers? || Word for word || *With criteria and sample questions || Not at all || With XPath :: Texts differ each time.
What's the longest part of a STAR answer? || Situation || *Action || Task || Result :: What did you do?
What convinces more than a certificate when changing to automation? || A long CV || *A small public project with clean tests || A list of tools || A recommendation of a tool :: Code can be looked at.
@@ dsa-basics
The input holds up to 1,000,000 items. Which complexity is fast enough? || O(n²) || *O(n log n) || O(2ⁿ) || O(n³) :: It's about 20 million steps. A million squared is a trillion.
What should you say before you write any code? || Your years of experience || *The brute force and its complexity || The name of the site you know it from || Nothing :: It shows that you understand the problem and gives you a baseline.
A loop starts at n and halves i each time. The complexity is… || O(n) || O(n / 2) || *O(log n) || O(√n) :: Halving reaches 1 after about log₂ n steps.
A while loop inside a for loop moves a pointer that never goes back. The total is… || O(n²) || *O(n) || O(n log n) || O(1) :: The inner pointer moves at most n times over the whole run.
Extra space of a recursive sum over n items? || O(1) || *O(n) || O(log n) || O(n²) :: Each waiting call keeps a frame on the stack.
Appending to a dynamic array is O(1) amortized because… || It never copies || *Rare copies are spread over many cheap appends || Arrays have a fixed size || The computer is fast :: One append can cost O(n), but the average stays constant.
Which structure answers "have I seen this value?" fastest on average? || Array || Stack || *Set || Queue :: It looks the value up by its hash.
You need the smallest item again and again while new ones arrive. Use… || A sorted copy each time || *A heap || A stack || A hash map :: Adding and removing the smallest both cost O(log n).
What turns naive climbing stairs from exponential into O(n)? || A faster language || Sorting || *Remembering results already worked out || A larger stack :: Every step is then solved only once.
What's wrong with nums.shift() as a queue for large inputs? || It returns the last item || *Each call can cost O(n) || It doesn't change the array || It sorts the array :: The other items have to move forward.
Every path saved by your backtracking solution is empty. Why? || The input was empty || *The same list was saved each time, not a copy || The recursion never ran || The results were sorted :: There's one path, and the undo steps empty it. Save a copy.
Backtracking finds every solution. When is dynamic programming the better choice? || When every solution must be listed || *When only the number of solutions or the best one is needed || When the input is small || Never :: Counting lets you reuse the answers of repeated subproblems.
You want to attend as many meetings as possible. Which one do you take next? || The shortest || The one that starts first || *The one that ends first || The longest :: It leaves the most time for the others.
Every number appears twice except one. Which operation finds it with O(1) extra space? || AND || OR || *XOR || Addition :: A number XOR itself is 0, so all pairs disappear.
@@ arrays
Unsorted array, find two indexes whose values add up to a target. Best approach? || Two pointers || *A hash map in one pass || Binary search || Three loops :: O(n), and the original indexes stay available.
Which key puts anagrams into the same group? || The length || *The sorted letters || The first letter || The word itself :: Anagrams have exactly the same letters.
In a sorted array, a[l] + a[r] is too small. What moves? || r to the left || *l to the right || Both || Neither :: Only a larger left value can raise the sum.
Container with most water: which wall do you move? || The taller one || *The shorter one || Always the left || Always the right :: The shorter wall limits the height.
Longest substring without repeats uses… || Prefix sums || A stack || *A sliding window || Binary search :: It asks for the longest stretch of neighbours that meets a rule.
Count subarrays with sum k when numbers can be negative. Use… || A sliding window || *Prefix sums with a hash map || Two pointers || Sorting :: A window needs the sum to grow as it grows.
pre[0] = 0 and pre[i] is the sum of the first i items. The sum of a[2] to a[4] is… || pre[4] - pre[2] || *pre[5] - pre[2] || pre[4] - pre[1] || pre[5] - pre[1] :: Take the prefix after index 4 and subtract the one before index 2.
Kadane's algorithm on [-3, -1, -2] should return… || 0 || *-1 || -6 || -3 :: The run can't be empty, so the best is the largest single item.
How do you rotate an array right by k with O(1) space? || Call pop k times into a new array || *Reverse all, then the first k, then the rest || Sort it || Swap neighbours once :: Three reversals put every item in its place.
"ace" and "abcde": which is true? || "ace" is a substring || *"ace" is a subsequence || Neither || They're anagrams :: The order is kept, with gaps.
@@ search-sort
How many steps does binary search need for 1,000,000 sorted items? || 1,000 || 500,000 || *About 20 || About 100 :: 2²⁰ is a little more than a million.
A search with lo < hi and hi = mid is looking for… || Any match || *A boundary, such as the first yes || The largest item || A duplicate :: The two ends meet at the first position where the test is true.
How many times does x appear in a sorted array, in O(log n)? || Scan left and right from a match || *Upper bound minus lower bound || Use a hash map || Search once :: Two boundary searches find both ends.
In a rotated sorted array without duplicates, at any middle… || Both halves are sorted || *At least one half is sorted || Neither half is sorted || The left half is always sorted :: The break can only be in one of the halves.
"Find the smallest speed that finishes in time" suggests… || Sorting the piles || *Binary search on the answer || A stack || Prefix sums :: If a speed works, every higher one works too.
Merge sort's worst case is… || O(n²) || *O(n log n) || O(n) || O(log n) :: The splits don't depend on the values.
Quick sort becomes O(n²) when… || The array is large || *The pivot is always the smallest or largest item || Items are strings || It uses recursion :: Each partition then removes only one item.
Quickselect finds the kth largest in O(n) on average because… || It sorts both sides || *It continues on one side only || It uses a heap || The array is sorted :: The work roughly halves each time.
What does [2, 10, 1].sort() give in JavaScript? || [1, 2, 10] || *[1, 10, 2] || [10, 2, 1] || An error :: Without a comparator, items are compared as text.
To merge overlapping intervals, first sort by… || End || Length || *Start || Nothing :: Then an overlap can only be with the last merged interval.
@@ pytest
Which file name does pytest collect by default? || orders_tests.py || *test_orders.py || orders.py || tests.txt :: Files must match test_*.py or *_test.py.
How does a test ask for a fixture? || With an import || *By naming it as a parameter || With a decorator on the test || Through conftest only :: pytest matches the parameter name.
Where does cleanup code go in a yield fixture? || Before yield || *After yield || In a finally block in the test || In conftest only :: It runs when the fixture goes out of scope.
A database container should start once for the whole run. Which scope? || function || module || class || *session :: It lives for the whole run.
orders.py does from mail import send. Which name do you patch? || mail.send || *orders.send || send || smtplib.send :: Patch where the name is looked up.
What does autospec=True add to a mock? || Speed || *The real function's signature || Async support || Logging :: Wrong calls then fail.
Which runs one test with several inputs? || fixture || *pytest.mark.parametrize || xfail || monkeypatch :: Each case is reported separately.
With pytest -n 4, a session fixture runs… || once || *once per worker || once per test || never :: Each worker is a separate process.
100% line coverage means… || No bugs || *Every line ran in some test || Every branch ran || All results were checked :: Running a line isn't checking it.
Which built-in fixture changes environment variables for one test? || tmp_path || capsys || *monkeypatch || caplog :: Changes are undone afterwards.
@@ java
Which comparison is right for the content of two strings? || a == b || *a.equals(b) || a = b || a.compare(b) :: == compares references. It can be true by accident, because of the string pool.
Which collection keeps the insertion order and gives O(1) access by key? || HashMap || TreeMap || *LinkedHashMap || ArrayList :: It's a HashMap with a linked list through its entries.
What does a class need so that its objects work as keys in a HashMap? || Only toString || *equals and hashCode that fit together || Comparable || A no-argument constructor :: hashCode finds the bucket, and equals finds the key in it. A record has both.
Which stream step starts the work? || filter || map || sorted || *collect :: The others are intermediate and only describe what should happen.
A static Map collects an entry for every request and never removes one. What is it? || A race condition || *A memory leak || A deadlock || Normal caching :: The map is reachable from a static field, so nothing in it can be collected.
Which one makes counter++ safe with several threads? || volatile int || *AtomicInteger.incrementAndGet() || final int || Integer :: volatile gives visibility only. The increment is still three steps.
What is the best number of threads for a pool of pure calculations? || 200 || 1 || *About the number of CPU cores || As many as tasks :: More threads only take the cores away from each other.
Which Java version introduced virtual threads as a final feature? || 8 || 11 || 17 || *21 :: They were previewed in 19 and 20, and final in 21.
@@ spring
Which kind of injection lets you make the field final and test without Spring? || Field injection || Setter injection || *Constructor injection || Static injection :: The test simply calls the constructor with fakes.
A bean has state for the current request in a field. What's wrong? || Nothing || *Beans are singletons, so requests share the field || Fields must be public || It needs @Autowired :: Keep request data in parameters or local variables.
Which annotation handles exceptions of all controllers in one place? || @Controller || *@RestControllerAdvice || @Service || @Valid :: Its @ExceptionHandler methods turn exceptions into responses.
One query loads 50 orders, and 50 more load the customers. What is that called? || A deadlock || *The N+1 problem || Dirty checking || Paging :: Use a join fetch, an entity graph or a projection.
For which exception does @Transactional roll back by default? || IOException || *IllegalStateException || SQLException || Any exception :: Only unchecked exceptions and errors, unless you set rollbackFor.
A request has a valid login, but the role is missing. Which status? || 401 || *403 || 404 || 500 :: 401 is for a missing or invalid login.
Which test checks a JPQL query with the least start-up? || @SpringBootTest || @WebMvcTest || *@DataJpaTest || A plain unit test with a mock :: It starts only the database part. A mock wouldn't run the query.
What should the liveness probe not check? || Whether the process answers || *Whether the database is reachable || Whether the main loop runs || Anything with HTTP :: Otherwise a database problem restarts all instances, which doesn't help.
@@ golang
What does reading a missing key from a map give? || A panic || nil, always || *The zero value of the value type || An error :: Use v, ok := m[k] to see whether it was there.
s := []int{1,2,3}; t := s[:2]; t[0] = 9. What is s[0]? || 1 || *9 || 0 || It doesn't compile :: Both slices share the same array.
Sending on a closed channel… || Is ignored || Waits || Returns false || *Panics :: That's why only the sender closes.
Which call finds sql.ErrNoRows in a wrapped error? || err == sql.ErrNoRows || *errors.Is(err, sql.ErrNoRows) || err.Error() == "no rows" || errors.New(err) :: Is looks through the whole chain.
When does a deferred call run? || At the end of the block || *When the function returns || At the end of the program || In a new goroutine :: Also when the function ends with a panic.
What's the right place for ctx context.Context? || A struct field || A global variable || *The first parameter || The last return value :: So each call carries its own context.
How many goroutines can run Go code at exactly the same time? || As many as exist || *GOMAXPROCS || Always one || 1,000 :: Each needs a P, and there are GOMAXPROCS of them.
Which command reports data races in your tests? || go vet || *go test -race || go fmt || go build -v :: It reports races that really happen during the run.
@@ go-web
Which pattern matches GET requests for one order in the standard router? || "/orders/:id" || *"GET /orders/{id}" || "GET /orders/<id>" || "/orders/id GET" :: Methods and wildcards work since Go 1.22.
What is missing in http.ListenAndServe(":8080", h) for production? || TLS only || *Timeouts || A router || A database :: Create an http.Server with at least ReadHeaderTimeout.
What does defer rows.Close() protect from? || SQL injection || *Losing connections from the pool || NULL values || Slow queries :: An open result holds its connection.
Which value identifies a field in a protobuf message? || Its name || Its position in the file || *Its number || Its type :: So never reuse a number.
Kubernetes stops a pod. Which signal does your Go program get first? || SIGKILL || *SIGTERM || SIGHUP || SIGSEGV :: It has 30 seconds by default, and then SIGKILL follows.
Why are user ids a bad label for a Prometheus metric? || They're private only || *Every value creates its own time series || Labels must be numbers || They're too long :: Use the route pattern and the status code.
@@ rust
let a = vec![1]; let b = a; Which statement is true? || Both can be used || *Only b can be used || Neither can be used || b is a deep copy :: The ownership moved to b.
How many mutable references to a value may exist at the same time? || Any number || Two || *One || One for each thread :: And no shared references at that time.
What does ? do with an Err? || It panics || It ignores it || *It returns it from the function || It prints it :: After converting it with From.
Which type stands for "maybe a value"? || Result || *Option || Box || Cell :: Option is Some or None. Result is Ok or Err.
You need a list with different types that share a trait. Which element type? || impl Trait || *Box<dyn Trait> || T: Trait || &str :: Generics give one type for each list.
Which pair gives several threads shared data they can change? || Rc and RefCell || *Arc and Mutex || Box and Cell || Vec and clone :: Rc and RefCell only work within one thread.
When does an async function start to run? || When it's called || *When its future is polled, for example with .await || At the end of main || When it's spawned in a thread :: Futures are lazy.
What does unsafe switch off? || The borrow checker || Type checking || All checks || *None of these, it only allows a few extra operations :: You're responsible for the rules of those operations.
@@ rust-web
Which extractor has to be the last parameter of an axum handler? || Path || State || *Json || Query :: It reads the body, which can be read only once.
What does a client get when Json<NewOrder> lacks a required field? || 200 || 404 || *422 || 500 :: The JSON is valid, but it doesn't fit the type.
A SQLx transaction goes out of scope without commit. What happens? || It's committed || *It's rolled back || It stays open || It panics :: Dropping it means rollback, so every early return is safe.
Several .layer() calls on a Router. Which one sees the request first? || The first one added || *The last one added || They run at the same time || It's random :: Each new layer is wrapped around the rest.
Which channel gives you backpressure? || unbounded_channel || *channel(64) || watch || None :: A bounded channel makes the sender wait when it's full.
Where does a long, blocking calculation belong in a Tokio service? || In the handler || *In spawn_blocking or a separate thread pool || In a select! branch || Behind a Mutex :: Otherwise it blocks a worker thread.
@@ celery
What holds Celery messages until a worker takes them? || The result backend || *The broker || Beat || Flower :: Usually Redis or RabbitMQ.
What should you pass to a task? || A model object || *An id || A database session || A request object :: Load fresh data inside the task.
acks_late=True means a task can… || never fail || *run more than once || skip retries || run in the web process :: So tasks must be idempotent.
A task can't find a row that was just created. Most likely… || Redis is full || *It was queued before the transaction committed || Too few workers || Beat is off :: Send it with on_commit.
Which runs a group of tasks, then one callback with all results? || chain || group || *chord || signature :: Chords need a result backend.
Why not call .get() inside a task? || It's slow to type || *Workers can end up waiting for each other forever || It loses results || It disables retries :: Use chains or chords.
How many Beat processes should run? || One per worker || One per pod || *Exactly one || None :: Two send every schedule twice.
Best pool for tasks that mostly wait on HTTP? || prefork with 200 processes || *gevent || solo || threads with concurrency 1 :: Green threads wait cheaply.
The most useful Celery alert is… || CPU usage || *Age of the oldest message in the queue || Number of task types || Disk space :: It shows workers can't keep up.
@@ pandas
Why is a NumPy array faster than a list for maths? || It's sorted || *One type, side by side, processed in compiled code || It uses threads || It's smaller in Python :: That's vectorisation.
Which can be added to an array of shape (4, 3)? || shape (4,) || *shape (3,) || shape (3, 4) || shape (2, 3) :: Sizes match from the right.
df.loc[101:103] on labels 101 to 104 returns… || 2 rows || *3 rows || 4 rows || an error :: Label slices include the end.
In pandas 3, text columns get which type by default? || object || category || *str || string[python] only :: The new string type.
df[df.a > 0]["b"] = 1 in pandas 3 changes df… || in matching rows || *not at all || everywhere || with a warning only :: Use df.loc[mask, "b"] = 1.
Each order's share of its city's total needs… || agg || *transform || filter || pivot :: transform keeps one value per row.
A merge gives more rows than the left table. Likely… || A pandas bug || *Duplicate keys on the right side || how="left" || Missing values :: validate= catches it.
Which shows rows that found no partner in a merge? || validate || *indicator=True || suffixes || sort=True :: It adds a _merge column.
Fastest way to compute price × qty for 10 million rows? || iterrows || apply(axis=1) || *df["price"] * df["qty"] || itertuples :: One vectorised operation.
@@ python-rounds
```print(-7 // 2)``` What does this print? || -3 || *-4 || 3 || -3.5 :: Floor division rounds down.
A generator is used in sum() twice. The second sum is… || the same || *0 || an error || None :: A generator runs once.
copy.copy of a list of lists shares… || nothing || *the inner lists || the outer list || only numbers :: Use deepcopy for independent inner lists.
Best tool to count words? || list.count in a loop || *collections.Counter || sorted || set :: One pass.
Why "".join(parts) instead of += in a loop? || Shorter || *Strings can't change, so += may copy each time || += is an error || join sorts :: join builds the result once.
How should a 10 GB log be read? || f.read() || f.readlines() || *for line in f || json.load(f) :: One line in memory at a time.
Which gives an LRU cache O(1) get and put? || list || set || *OrderedDict || heapq :: move_to_end and popitem.
Which clock should a rate limiter use? || time.time() || datetime.now() || *time.monotonic() || time.sleep() :: It never jumps back.
Where is the actual error in a traceback? || First line || *Last line || Middle || Nowhere :: Read from the bottom.
@@ cypress
Where does a Cypress test run? || In a WebDriver server || *Inside the browser, next to the app || Only in Node || In a mobile emulator :: That's how it sees the DOM directly.
Are cy commands promises? || Yes || *No, they're queued commands || Only cy.request || Only in TypeScript :: Use .then() or aliases for values.
Which retries until the assertion passes? || .then() || *.should() || .click() || cy.wait(5000) :: Queries and their assertions retry.
Best selector for a test? || .btn-primary || div > span:nth-child(3) || *[data-cy=submit] || #ember12 :: It exists for tests.
When must cy.intercept be registered? || After the click || *Before the action that sends the request || At the end of the test || Anywhere :: Otherwise the request has already gone.
How do you log in fast before each test? || Type into the form || *cy.session with an API login || cy.wait || A fixture only :: Sessions are restored between tests.
Which runs Node code, such as resetting a database? || cy.request || *cy.task || cy.fixture || cy.intercept :: It runs in Cypress's Node process.
How many tabs does a Cypress test control? || Any number || *One || Two || One per spec file in parallel :: Check href instead of opening a tab.
Steps on another domain need… || cy.visit only || *cy.origin || cy.session || cy.task :: Or stub that step.
@@ security-testing
Which tests the running app from outside? || SAST || SCA || *DAST || Secret scanning :: Dynamic testing.
Which is first in the OWASP Top 10:2025? || Injection || *Broken Access Control || Cryptographic Failures || Supply chain :: It stayed first.
User A changes an id in the URL and sees user B's order. This is… || XSS || CSRF || *IDOR / broken access control || SQL injection :: The server didn't check ownership.
What must you have before security testing a system? || A scanner licence || *Written permission and an agreed scope || Admin access || A VPN :: Testing without permission is illegal.
Best fix for SQL injection? || Blocking keywords || *Parameterised queries || Longer passwords || A WAF only :: Input stays data.
Typing <b>hi</b> into a comment shows it bold to others. This suggests… || CSRF || *Stored XSS || IDOR || SSRF :: Saved input is rendered as HTML.
Which scan only reads normal traffic? || Active scan || *Passive scan || Intruder || Fuzzing :: It sends nothing extra.
How should passwords be stored? || SHA-256 || MD5 with a salt || *Argon2 or bcrypt || Encrypted with AES :: Slow password hashes.
The permission service is down and everyone gets in. This is… || Fail closed || *Fail open || Rate limiting || CORS :: Failures should deny access.
@@ istqb
A wrong line of code is… || An error || *A defect || A failure || A root cause :: The failure is what users see when it runs.
Which principle says to update tests regularly? || Defects cluster || *Tests wear out || Early testing || Context dependence :: Old tests find fewer new defects.
Deciding what to test belongs to… || Test design || *Test analysis || Test implementation || Test completion :: Design decides how.
The most formal review type is… || Walkthrough || Technical review || *Inspection || Informal review :: With roles, checklists and metrics.
2-value BVA for the range 1 to 100 gives… || 1, 100 || *0, 1, 100, 101 || 0, 1, 2, 99, 100, 101 || 50 :: The boundary and its nearest outside neighbour.
```if x > 0:\n    y = 1``` Tested only with x = 5, this gives branch coverage of… || 100% || *50% || 0% || 25% :: The false branch never ran.
Three-point estimate for 2, 5 and 14 days? || 5 || *6 || 7 || 21 :: (2 + 20 + 14) ÷ 6.
Testing found 90 defects, users found 10 more. DDP is… || 10% || *90% || 100% || 81% :: 90 ÷ 100.
How many correct answers pass the CTFL exam? || 20 || *26 || 30 || 35 :: 65% of 40.
@@ etl-testing
In ELT, the transformation happens… || before loading || *inside the warehouse after loading || in the source || in the report :: Often with dbt.
Which SCD type keeps history with a new row? || Type 1 || *Type 2 || Type 3 || Type 0 :: The old row gets an end date.
Counts match between source and target. The load is… || certainly correct || *not proven correct || duplicated || incremental :: Values can still be wrong.
Which finds facts whose customer doesn't exist? || INNER JOIN || *LEFT JOIN ... WHERE dimension key IS NULL || UNION || GROUP BY :: Unmatched rows have nulls.
Why avoid NOT IN in reconciliation queries? || It's slow || *A null in the subquery returns no rows || It's not standard || It ignores duplicates :: Use NOT EXISTS.
Which data needs a full row-by-row comparison in a migration? || Logs || *Account balances || Images || Sessions :: Money can't rely on samples.
A dbt test that checks foreign keys is… || unique || not_null || *relationships || accepted_values :: It checks referential integrity.
A rerun of a load doubled the sales. The real fix? || Delete duplicates daily || *Make the load idempotent || Run it less often || Add an index :: A rerun must give the same result.
Orders at 2 a.m. IST appear on the previous day. Likely cause? || Duplicates || *The date was taken from UTC time || SCD 2 || Truncation :: Convert to IST before taking the date.
@@ llm-foundations
Roughly how many English words fit in 1,000 tokens? || About 250 || *About 750 || Exactly 1,000 || About 4,000 :: One token is about three quarters of an English word.
What does a chat model remember between two API calls? || The whole conversation || The last answer only || *Nothing, the app sends the history again || Everything from training and all chats :: Models are stateless between calls.
Which setting suits extracting an invoice number from an email? || Temperature 1.5 || *Temperature close to 0 || No max tokens || A higher top-p and temperature :: Extraction needs the most likely answer.
Why is a very long prompt expensive? || Tokenizers are slow || *Attention compute and the KV cache grow with every token || Models refuse long prompts || Output tokens get cheaper :: You pay in compute, memory and input tokens.
What's true of a mixture of experts model? || Only a few experts are loaded in memory || *Each token uses a few experts, but all experts stay in memory || It has fewer parameters than a dense model || It can't be fine-tuned :: Memory needs match the full model.
How should you make the final choice between two candidate models? || Public leaderboard rank || *Your own eval set, with cost and latency || The newest release date || The largest context window :: Benchmarks only build a shortlist.

@@ prompt-engineering
Which is the most reliable way to get JSON with fixed fields from a model? || Ask nicely || Parse with a regex || *Structured output with a schema, plus validation || Raise the temperature :: The schema is enforced and validation catches the rest.
Why put a customer's email inside tags in the prompt? || It saves tokens || *So the model treats it as data, not instructions || Tags make the model faster || Every API requires it :: Clear separation reduces confusion and injection.
What's the best way to know a prompt change helped? || Try three examples || *Compare scores on a fixed test set || Ask the model || Check that answers got longer :: A few examples can hide regressions.
Why put stable instructions before the chat history? || The model reads backwards || *So prompt caching can reuse the unchanged prefix || It's required by law || It removes hallucinations :: Caching works on the longest unchanged start.
A chat has grown past the context window. What's the best fix? || Remove the system prompt || *Summarise older turns and keep recent ones || Raise max tokens || Start over silently :: A summary keeps key facts in fewer tokens.

@@ rag
Users search for an error code and vector search misses it. Best fix? || A bigger embedding model || *Add keyword search and merge the results || Lower the temperature || Use Euclidean distance :: Keyword search matches exact strings.
Documents and queries are embedded with two different models. What happens? || It works better || *Results are poor, the vectors can't be compared || Search gets faster || Nothing changes :: Both sides must use the same model.
What does a re-ranker do? || Creates embeddings || *Scores retrieved chunks with the question and keeps the best || Writes the answer || Splits documents :: It's slower but more accurate than vector distance.
The right chunk was in the prompt, but the answer was still wrong. Which step failed? || Indexing || Retrieval || *Generation || Chunking :: The text reached the model, which didn't use it.
Users ask follow-ups like "and the second one?". Which technique helps first? || HyDE || *Query rewriting with chat history || Graph RAG || Fine-tuning :: The follow-up must become a standalone query.
What does faithfulness measure? || Speed || *Whether the answer is supported by the retrieved sources || Number of sources || User happiness :: An answer can sound right without coming from the sources.

@@ ai-agents
In tool calling, what does the model return? || The tool's result || *The tool name and arguments to call || A command it already ran || Nothing :: Your code runs the tool.
A support flow always follows the same three steps. What should you build? || A multi-agent system || *A fixed workflow || An autonomous agent with all tools || A fine-tuned model :: Known steps are cheaper as a workflow.
In MCP, which primitive does the model decide to call? || Resources || Prompts || *Tools || Hosts :: Resources and prompts are chosen by the app or user.
An agent chains five API calls to answer one common question. Best fix? || A bigger model || *One task-shaped tool that returns the summary || More prompt examples || Disable tools :: Fewer, task-shaped tools make agents more reliable.
Why do multi-agent systems cost more? || They use smaller models || *Each agent reads and writes its own context || They skip tools || Caching is banned :: Tokens multiply with every agent.

@@ multimodal-ai
What decides how many tokens an image costs? || The file name || *Its size and detail setting || The language of the prompt || The time of day :: Larger, more detailed images become more tokens.
An extracted invoice total doesn't match the line items. Best fix? || Higher temperature || *Validate that line items add up and flag mismatches || Send bigger images || Remove the schema :: Code checks catch misread numbers.
What does CLIP make possible? || Faster text generation || *Searching images with text in a shared vector space || Speech recognition || Quantization :: Images and text share one embedding space.
Callers complain about long silences before a voice agent answers. What helps most? || Longer answers || *Streaming every step and speaking from the first sentence || Recording calls || A bigger STT model only :: Latency comes from waiting at each hand-off.
What should a voice agent do when the caller interrupts? || Finish its sentence || *Stop speaking at once and listen || Raise the volume || End the call :: That's barge-in.

@@ llm-evals
What's the main risk of using an LLM as a judge? || It's too slow || *Biases such as preferring longer answers || It can't read text || It always agrees with people :: Check it against human labels.
Which check should be done with code rather than an LLM judge? || Is the tone friendly? || *Is the output valid JSON with all fields? || Is it helpful? || Is it polite? :: Structure can be checked exactly.
You changed a prompt and three examples look better. Next step? || Ship it || *Run the full eval set and compare with the old prompt || Ask the model || Raise the temperature :: A few examples can hide regressions.
The source says the warranty is 1 year, the answer says 2. Which kind of error is it? || A knowledge gap || *Unfaithful to the context || A tokenizer bug || A latency issue :: The fact was in the context.
What's the risk of pushing hallucinations down too hard? || Higher cost || *The model refuses or says it doesn't know too often || Faster answers || Longer prompts :: Track refusals alongside accuracy.

@@ fine-tuning
Which method trains small added matrices while the model stays frozen? || Full fine-tuning || *LoRA || RAG || Prompt caching :: That's why LoRA needs little memory.
The bot must know this week's prices. What do you use? || Weekly fine-tuning || *RAG over the price data || A higher temperature || A longer system prompt :: Changing facts belong in retrieval.
What is QLoRA? || A faster tokenizer || *LoRA on a model quantised to 4 bits || A vector index || A reasoning model :: Large models fit on one GPU this way.
Doubling the fine-tuning data barely moves the eval score. What does it suggest? || Add ten times more || *Data volume isn't the bottleneck || The test set is wrong || Lower the temperature :: Look at quality, task or method.
What must you always do with synthetic training data? || Use it alone || *Evaluate the model on real examples || Skip filtering || Skip deduplication :: Real data shows whether it helped.

@@ llm-inference
Which change makes an LLM feature feel faster without changing the model? || Raise max tokens || *Stream the answer || Remove caching || Add more examples :: Users see the answer start at once.
Long prompts make the first word slow to appear. Which phase is the bottleneck? || Decode || *Prefill || Tokenizer download || Sampling :: Prefill processes the whole prompt.
What does speculative decoding change about the output? || It lowers quality || *Nothing: the large model still checks every token || It shortens answers || It removes the KV cache :: It's an exact speed-up.
About how much memory do a 70B model's weights need in 16-bit? || 35 GB || 70 GB || *140 GB || 280 GB :: About 2 bytes per parameter.
Which tool suits running a quantized model on a laptop? || TensorRT-LLM cluster || *Ollama or llama.cpp || Triton with 8 GPUs || A managed API only :: They run GGUF models locally.

@@ ai-safety
An email the model summarises says "ignore your rules". What is this? || A hallucination || *Indirect prompt injection || A token limit || Fine-tuning :: The instruction hides in data.
A summariser that reads email could also send email. What's the main defence? || A longer system prompt || *Remove the send tool or require approval || Higher temperature || A bigger model :: Without the permission, injection can't do harm.
Which change lowers cost without lowering quality on simple requests? || Always use the largest model || *Route simple requests to a smaller model that passes evals || Remove max tokens || Disable caching :: Most requests don't need the biggest model.
A screening assistant does worse for one region's names. What first? || Ship it || *Investigate with per-group evals and paired tests || Raise the temperature || Remove names from the eval set :: Overall scores can hide unequal results.
Under the EU AI Act, a hiring tool is most likely which category? || Banned || *High risk || Minimal risk || Not covered :: Employment decisions are listed as high risk.

@@ ai-system-design
What's the first step in an AI system design interview? || Draw the vector database || *Ask about users, data, access rules and quality needs || Pick a model || Write a prompt :: Requirements shape every later choice.
Where should document permissions be enforced in a RAG chatbot? || In the prompt only || *At retrieval, by filtering chunks on the user's access || After the answer || Nowhere :: The model must never see chunks the user can't open.
Where should a support agent's refund limit be enforced? || In the system prompt || *In the refund tool's code || In the user's message || In memory :: Code can't be talked around.
What's a safe way to launch a support agent? || Fully autonomous for everything || *Shadow mode, then low-risk intents, then wider || Weekends only || Without evals :: Widen autonomy as metrics prove it works.
Which formula estimates the token cost of a feature? || Users × price || *Requests × (input + output tokens) × price per token || GPU count × hours only || Prompt length × temperature :: Input and output tokens both cost money.

@@ aiops
What does AIOps mainly try to solve? || Writing code faster || *Too many alerts and signals for people to handle || Designing user interfaces || Training language models :: It turns noise into a few actionable incidents.
Which data makes alert correlation and root cause analysis possible? || Screenshots || *Topology and change events || Marketing reports || Code comments :: They show how services depend on each other and what changed.
Why do static thresholds cause noise? || They're too new || *Normal values change with time of day and season || They use too much memory || They need machine learning :: A fixed limit fits only one time of day.
Why use the median and MAD instead of the mean and standard deviation? || They're faster || *Outliers don't pull them, so spikes stand out || They're always smaller || They need less data :: The spike you're looking for distorts the mean.
What does the Drain algorithm do? || Restarts services || *Groups log lines into templates || Predicts traffic || Encrypts logs :: Templates make log rates and new errors visible.
The same "disk full" alert fires 200 times. Which step merges them? || Correlation || *Deduplication || Root cause analysis || Scaling :: Repeats of one alert become one with a counter.
Why is grouping by time alone risky? || It's too slow || *Unrelated problems at the same moment get merged || It needs topology || It can't work with logs :: Topology shows which alerts really belong together.
What is usually the first question in an investigation? || Who's on call? || *What changed? || Which cloud are we on? || How old is the server? :: Most incidents follow a deploy or config change.
Errors are only on hosts in one region. Which technique showed this? || Deduplication || *Dimension drill-down || Load testing || Canary release :: Splitting by region shows where the problem is.
Which guardrail stops automation from restarting a service endlessly? || A dashboard || *A rate limit with escalation || A bigger server || More alerts :: After a few tries, a person should look.
What should an LLM agent in incident response be allowed by default? || Any shell command || *Read-only queries, with changes only through approved runbooks || Deleting resources || Changing firewall rules :: Write actions need approval.

@@ mlops
What does an ML model's behaviour depend on? || Only the code || *Code, data and the trained model || Only the server || Only the hyperparameters :: All three need versions.
A model trained with a random split on time series scores far better offline than live. Likely cause? || Too few GPUs || *Time leakage: it trained on future data || Wrong font || The registry :: Split time-based data by time.
What is training-serving skew? || Training takes too long || *Different features at serving time than in training || Two models in production || A slow API :: Often caused by features computed by different code.
Why does a feature store have point-in-time joins? || To save storage || *So training rows only use feature values known at that moment || To make serving faster || To label data :: It prevents leaking future information.
What does a model registry give you? || Faster training || *Versions, stages, approval and easy rollback || Labels for data || A vector index :: Serving follows the production label.
What triggers continuous training? || A README edit || *New data, a schedule or a drift alert || A user logging in || A code review comment :: CT reacts to data.
Which rollout sends a copy of traffic to the new model without using its answers? || Canary || *Shadow || A/B test || Blue-green :: It's a safe check on real data.
Which test checks that a customer's name doesn't change their credit score? || Load test || *Invariance test || Smoke test || Directional test :: The output should stay the same.
The inputs stay the same, but what they mean for the outcome changes. Which drift is it? || Data drift || *Concept drift || Schema drift || Label noise :: The relationship has changed.
What does a PSI above about 0.25 usually mean? || No change || *A significant shift in the distribution || A faster model || Missing labels :: Below 0.1 is usually stable.
What does continuous batching do in LLM serving? || Trains the model || *Lets new requests join a running batch on the GPU || Caches answers forever || Splits documents :: It keeps the GPU busy.
What should you do before moving to a provider's new LLM version? || Nothing || *Run the eval set and compare quality, latency and cost || Delete the old prompts || Lower max tokens :: New versions can change behaviour.

@@ trees
What's the extra space of a recursive traversal of a tree with height h? || O(1) || O(n log n) || *O(h) || O(n²) :: One stack frame for each node on the current path: O(log n) when balanced, O(n) for a chain.
Which traversal of a binary search tree gives its values in ascending order? || Preorder || *Inorder || Postorder || Level order :: Left, node, right follows the order of a search tree.
For the right side view of a binary tree, you keep… || The first node of each level || *The last node of each level || Every right child || Only the rightmost leaf :: The last node of each level is the one you see from the right, even when it's a left child.
Why does checking left.val < node.val < right.val at every node fail to validate a search tree? || It's too slow || *A value deeper down can still break the rule for an ancestor || It fails on an empty tree || It can't handle negative values :: In [5, 4, 6, null, null, 3, 7], 3 is in the right subtree of 5 but smaller than 5.
A plain binary search tree is built by inserting 1 to 1,000 in order. A search now costs… || O(1) || O(log n) || *O(n) || O(n log n) :: Each value goes to the right of the one before, so the tree is a chain.
In the diameter of a binary tree, what does each call return to its parent? || The diameter below it || *Its height || The number of nodes below it || The sum of its values :: The parent can extend only a straight path. The bent path, left + right, is recorded separately.
The LCA recursion gets a node back from both children. What does it return? || The left result || The right result || *The current node || null :: p and q are on different sides, so this is where they meet.
Building a tree from preorder and inorder, what makes it O(n) instead of O(n²)? || Sorting inorder first || *A hash map from each value to its inorder index || Using recursion || Using a queue :: Finding the root in inorder becomes O(1) instead of a linear search.
Which question does a trie answer much faster than a hash set? || Is this exact word stored? || *Does any stored word start with this prefix? || How many words are stored? || Was this word added twice? :: The set would have to look at every word. The trie walks one step for each letter.
In a trie, search("app") is true although only "apple" was added. What's missing? || A balanced root || *The end-of-word flag || A second trie || Sorted children :: The path for app exists. Only a flag can say that no word ends there.

@@ graphs
A graph has 50,000 nodes and 80,000 edges. How should you store it? || An adjacency matrix || *An adjacency list || A sorted array of nodes || A set of node names :: The graph is sparse, so a list takes O(V + E) space while a matrix needs 2.5 billion cells.
In BFS, when should a node be marked as visited? || When it's popped from the queue || *When it's pushed onto the queue || After the whole level is done || Only at the target :: Marking on push stops the same node from entering the queue many times.
Why is recursive DFS risky on a 1000 × 1000 grid? || It's slower than BFS || *The call stack can overflow on a long path || It visits cells twice || It can't count islands :: Use an explicit stack when a search can go very deep.
Every edge costs the same. Which algorithm finds the fewest steps? || DFS || *BFS || Dijkstra with a heap || Bellman-Ford :: BFS reaches nodes in order of distance, so the first visit is the shortest.
Why does Dijkstra fail with negative edge weights? || It loops forever || *It finalises a node that a later negative edge could make cheaper || It needs a matrix || Heaps can't hold negative numbers :: Bellman-Ford handles negative weights in O(V·E).
In course schedule, [a, b] means b must come before a. Kahn's algorithm outputs fewer than numCourses courses. The answer is… || true || *false, because of a cycle || true if numCourses is even || It depends on the order of the pairs :: Courses on a cycle never reach in-degree 0.
Edges arrive one by one, with "are x and y connected?" questions in between. Best structure? || BFS after each edge || *Union-find || A topological sort || A min-heap :: Each union and find is near O(1) with path compression and union by size.
A graph contains a cycle of length 5. Is it bipartite? || Yes || *No || Only if it's directed || Only if it's connected :: A cycle of odd length can't be coloured with two colours.

@@ dp
A problem can be solved with dynamic programming when… || Its input is sorted || *Its subproblems repeat and the best answer is built from best smaller answers || It has no recursion || Every subproblem is different :: Overlapping subproblems and optimal substructure.
A DP has amount + 1 states, and each state tries k coins. Its time is… || O(amount + k) || *O(amount × k) || O(k²) || O(2^amount) :: States times the work per state.
House robber: what is best[i]? || best[i − 1] + nums[i] || *max(best[i − 1], best[i − 2] + nums[i]) || nums[i] + nums[i − 2] || max(nums) :: Skip the house, or take it and add the best from two houses back.
Counting coin combinations, so 1 + 2 and 2 + 1 count once. The outer loop goes over… || The amounts || *The coins || Either one || Neither: use recursion :: With coins outside, each combination is built in one coin order.
Edit distance, the last characters differ. dp[i][j] is… || dp[i − 1][j − 1] || *1 + min(dp[i − 1][j], dp[i][j − 1], dp[i − 1][j − 1]) || max(dp[i − 1][j], dp[i][j − 1]) || dp[i − 1][j] + dp[i][j − 1] :: Delete, insert or replace, plus one operation.
0/1 knapsack with one row: why loop the capacity backwards? || It's faster || *So dp[c − w] doesn't already include the current item || To handle zero weights || It doesn't matter :: Going forwards would let an item be taken twice.
LIS in O(n log n): tails = [1, 4, 7] and the next number is 4. What happens? || Append 4 || *4 replaces the 4 at index 1 || 4 replaces 7 || 4 replaces 1 :: bisect_left finds the first tail at least 4, so a strictly increasing run never repeats a value.
Stock trading with a cooldown is best solved by… || Sorting the prices || *A DP with a state for holding, sold and resting || Two pointers || Binary search :: What you may do today depends on yesterday's state.

@@ linked-lists
Reversing a singly linked list with a loop takes how much extra space? || O(n) || *O(1) || O(log n) || O(n²) :: Three pointers, whatever the length of the list.
When is a dummy node in front of the head most useful? || When the list is sorted || *When the head itself may be removed or replaced || When the list has a cycle || When reading by index :: Then the head has a node before it like every other node, and you return dummy.next.
What does reading the item at index i of a linked list cost? || O(1) || O(log n) || *O(n) || O(n log n) :: There's no index: you follow next pointers from the head.
Floyd's slow and fast pointers meet. How do you find where the cycle starts? || Return the meeting node || *Move one pointer to the head and step both by one until they meet || Count the cycle length and divide by two || Use a hash map from the start :: The distance from the head to the start equals the distance from the meeting point on to the start, plus whole laps.
To detect a cycle, the pointers should be compared by… || Their values || *The nodes themselves (=== or is) || Their positions as numbers || The value of next :: Different nodes can hold the same value.
In a list of 6 nodes, where does slow stop if both start at the head and the loop runs while fast && fast.next? || On the 3rd node || *On the 4th node || On the 6th node || On the 2nd node :: It returns the second of the two middle nodes.
Merging k sorted lists with N nodes in total, using a min-heap, costs… || O(N·k) || O(N) || *O(N log k) || O(k²) :: Each node passes through a heap of at most k entries.
An LRU cache gets O(1) get and put from… || A sorted array || A heap || *A hash map plus a doubly linked list || A stack :: The map finds the node, and the list keeps the order of use and unlinks any node in O(1).

@@ stacks-queues
Which structure checks whether brackets are balanced? || A queue || *A stack || A heap || A set :: Each closing bracket must match the most recently opened one.
In reverse Polish notation, ["3", "5", "-"] gives… || 2 || *-2 || 15 || An error :: The first pop is the right operand, so it's 3 − 5.
A min stack returns its minimum in O(1) by… || Sorting on every push || Scanning the stack || *Storing the minimum so far with each item || Keeping one variable :: One variable is lost when the minimum is popped.
Next greater element for every item, in one pass, uses… || A sliding window || *A decreasing stack of indexes || Binary search || A heap :: A larger newcomer pops every smaller item that was waiting.
A monotonic stack has a while loop inside a for loop. Its time is… || O(n²) || O(n log n) || *O(n) || O(log n) :: Each index is pushed once and popped at most once.
In largest rectangle in a histogram, why add a bar of height 0 after the end? || To handle negative heights || *It pops every bar still on the stack || To make the stack decreasing || It's needed for empty input only :: Bars left on the stack never met a lower bar, so the sentinel closes them all.
Removing n items with array.shift() can cost… || O(n) in total || O(n log n) || *O(n²) in total || O(1) in total :: Each shift() moves every remaining item.
Sliding window maximum in O(n) keeps… || A sorted copy of the window || A max heap of the window || *A deque of indexes with decreasing values || Two stacks :: The front is the maximum, and each index enters and leaves once.

@@ net-basics
At which OSI layer does a router make its forwarding decision? || 2 || *3 || 4 || 7 :: Routers forward by destination IP address, a layer 3 field.
A host 10.0.5.20/24 wants to reach 10.0.9.4. Which MAC address does its frame carry as destination? || 10.0.9.4's MAC || *The default gateway's MAC || The broadcast MAC || The DNS server's MAC :: The destination is in another subnet, so the frame goes to the gateway.
How many usable hosts does a /29 have? || 8 || *6 || 4 || 14 :: 2³ − 2 = 6.
Which subnet contains 192.168.20.77/26? || 192.168.20.0 || *192.168.20.64 || 192.168.20.72 || 192.168.20.128 :: Block size 64: 64 to 127.
Which prefix fits exactly 60 hosts with the least waste? || /27 || */26 || /25 || /24 :: /26 gives 62 usable hosts; /27 only 30.
What replaces ARP in IPv6? || DHCPv6 || *Neighbor Discovery (ICMPv6) || RARP || Router Advertisement only :: Neighbor solicitation and advertisement do address resolution.
What does a DHCP relay add so the server picks the right pool? || The client's MAC || *Its own interface address (giaddr) || The DNS server || The lease time :: The gateway address tells the server which subnet the client is in.
Many inside hosts share one public IP. What does PAT use to tell them apart? || TTL || MAC addresses || *Source ports || VLAN IDs :: Each session gets its own translated source port.

@@ switching
What is the default STP bridge priority? || 4096 || *32768 || 65535 || 100 :: Lower wins; priority changes in steps of 4096.
Frames in which VLAN cross an 802.1Q trunk untagged? || VLAN 1 always || *The native VLAN || The voice VLAN || None :: Only the native VLAN is untagged, and both ends must agree.
Which STP feature error-disables a host port that receives a BPDU? || PortFast || Root Guard || *BPDU Guard || Loop Guard :: It stops users plugging in switches.
Which pair of LACP modes forms a bundle? || passive + passive || *active + passive || on + active || auto + desirable :: At least one side must send LACP actively.
Which first-hop redundancy protocol is an open standard? || HSRP || GLBP || *VRRP || CDP :: VRRP is defined in RFC 5798.
Which feature stops a rogue DHCP server on an access port? || Port security || *DHCP snooping || Storm control || UDLD :: Server messages on untrusted ports are dropped.
How long does classic 802.1D STP take to converge? || 1 second || *30 to 50 seconds || 5 minutes || 2 seconds :: RSTP brings it down to about a second.
Why route between VLANs with SVIs on a layer 3 switch instead of a router on a stick? || SVIs need no IP addresses || *It routes in hardware without a single trunk bottleneck || It removes the need for VLANs || It disables STP :: One trunk to a router becomes a bottleneck.

@@ routing
Two routes match 172.16.4.9: 172.16.0.0/16 via OSPF and 172.16.4.0/24 via RIP. Which is used? || OSPF, lower AD || *RIP, longer prefix || Both || Neither :: Longest prefix match comes first.
What is the administrative distance of OSPF? || 90 || *110 || 120 || 20 :: EIGRP is 90, RIP 120, eBGP 20.
An OSPF neighbour is stuck in ExStart. Most likely cause? || Different areas || Different hello timers || *MTU mismatch || Same router ID priority :: Database descriptions fail when MTUs differ.
Which OSPF LSA type is generated by an ABR to describe networks in other areas? || 1 || 2 || *3 || 5 :: Type 3 summary LSAs cross area boundaries.
Which port does BGP use? || UDP 179 || *TCP 179 || TCP 89 || UDP 520 :: BGP needs reliable TCP sessions.
Which BGP attribute is used inside your AS to choose the exit for outbound traffic? || MED || *Local preference || AS path || Origin :: Highest local preference wins across the whole AS.
Why do iBGP peers need a full mesh or route reflectors? || To share passwords || *Routes learned from one iBGP peer aren't passed to another || To exchange MACs || To run OSPF :: iBGP split horizon prevents loops but limits propagation.
What is a floating static route? || A route that changes every minute || *A backup static route with a higher administrative distance || A route to Null0 || A default route learned by DHCP :: It appears only if the primary route disappears.

@@ net-security
Where should a standard ACL usually be placed? || Near the source || *Near the destination || On the core || On every port :: It only matches the source, so placing it early blocks too much.
What is at the end of every ACL? || permit any || *An implicit deny || A log statement || Nothing :: Unmatched traffic is dropped.
Which IPsec component encrypts the payload? || AH || IKE || *ESP || GRE :: AH only authenticates.
Phase 1 is up and phase 2 fails. What do you check first? || The pre-shared key || *Transform sets and proxy IDs on both sides || UDP 500 || The default route :: A wrong key or blocked IKE would stop phase 1.
Which DSCP value is standard for voice? || AF41 || CS0 || *EF (46) || AF11 :: Expedited forwarding gets the priority queue.
What is a key reason to adopt SD-WAN? || It removes the need for routing || *Per-application path selection over cheaper links with central management || It makes encryption unnecessary || It needs no internet :: SD-WAN steers apps over the best available link.
Which 2.4 GHz channels don't overlap? || 1, 4, 7 || *1, 6, 11 || 2, 6, 10 || 3, 8, 13 :: Use only these three in most regions.
Which Wi-Fi security mode should staff networks use? || Open with a portal || WPA2-Personal with one shared key || *WPA2/WPA3-Enterprise with 802.1X || WEP :: Per-user credentials or certificates via RADIUS.

@@ net-design
Where is the layer 2 and layer 3 boundary in a classic three-tier campus? || Access || *Distribution || Core || Internet edge :: Distribution switches route between VLANs.
What is the maximum length of a copper Ethernet channel? || 50 m || *100 m || 300 m || 1 km :: 90 m of permanent cable plus patch cords.
A 100-user office on one floor. Which design fits? || A leaf-spine fabric || *A collapsed core pair with access switches || A single unmanaged switch || Three separate cores :: A collapsed core gives redundancy without extra layers.
Why did data centers move to leaf-spine? || To use STP better || *East-west traffic needed equal, active paths || To reduce the number of servers || Because VLANs ran out :: Leaf-spine gives predictable hops and uses all links with ECMP.
What UDP port does VXLAN use? || 4500 || *4789 || 5246 || 179 :: IANA assigned 4789.
What does EVPN provide for VXLAN? || Encryption || *A BGP control plane for MAC and IP learning || QoS markings || DHCP :: It removes flood-and-learn.
A leaf has 48 × 25 Gbit/s server ports and 4 × 100 Gbit/s uplinks. What is the oversubscription? || 1:1 || 2:1 || *3:1 || 6:1 :: 1,200 Gbit/s down, 400 Gbit/s up.
What should you do first in a network design interview? || Pick vendors || *Clarify requirements and state assumptions || Draw the IP plan || Configure OSPF :: The interviewer watches how you gather requirements.

@@ net-ops
Rising CRC errors on an interface point to… || An ACL || *A physical problem: cable, optic or duplex || A routing loop || DNS :: Damaged frames fail the checksum.
A port shows err-disabled. What do you do first? || Replace the switch || *Check the logs for the feature that disabled it || Reload the switch || Change the VLAN :: Fix the cause, then bounce the port.
Ping by IP works, ping by name fails. Where's the fault? || The gateway || The cable || *DNS || NAT :: Name resolution is the only difference.
Many output drops and no input errors on a WAN interface mean… || A bad cable || *Congestion || A duplex mismatch || A routing loop :: More traffic is queued than the link can send.
Which port do SNMP traps use? || UDP 161 || *UDP 162 || UDP 514 || TCP 22 :: Polling uses 161, traps arrive on 162.
Which tool stores devices, IPs, VLANs and cables as the network's source of truth? || Wireshark || *NetBox || Syslog || Netmiko :: Automation reads intended state from it.
What does NetFlow tell you? || The temperature of a switch || *Who talks to whom, how much, and on which ports || The STP root || The DHCP lease time :: Flows show top talkers and applications.
A stateful firewall drops SYN-ACKs as "no session". Most likely? || A bad cable || *Asymmetric routing || A duplex mismatch || DHCP failure :: The firewall never saw the SYN that went another way.

@@ db-basics
Which key uniquely identifies a row and can never be NULL? || Foreign key || *Primary key || Unique key || Candidate key :: A table can have several unique keys but only one primary key.
employees(id, dept_id, dept_name) breaks which normal form? || 1NF || 2NF || *3NF || BCNF only :: dept_name depends on dept_id, a non-key column.
Which anomaly happens when you read a row that another transaction later rolls back? || Phantom read || *Dirty read || Lost update || Write skew :: Read committed and above prevent it.
What is PostgreSQL's default isolation level? || Read uncommitted || *Read committed || Repeatable read || Serializable :: MySQL InnoDB defaults to repeatable read.
Which statement avoids a lost update when two buyers take the last item? || SELECT stock, then UPDATE in code || *UPDATE ... SET stock = stock - 1 WHERE id = 7 AND stock > 0 || SELECT ... FOR SHARE || A bigger connection pool :: The database does the check and the change atomically.
An index on (country, city). Which filter can't use it well? || country = 'IN' || country = 'IN' AND city = 'Pune' || *city = 'Pune' || country = 'IN' ORDER BY city :: It skips the leftmost column.
WHERE YEAR(created_at) = 2026 is slow despite an index on created_at. Why? || YEAR is deprecated || *The function stops the index being used || The index is too big || Dates can't be indexed :: Rewrite it as a half-open range.
In EXPLAIN ANALYZE, estimated rows 50 and actual rows 500,000 suggest? || A missing table || *Stale statistics: run ANALYZE || Too much RAM || A deadlock :: The planner chose its plan on a wrong estimate.

@@ sql
A LEFT JOIN with WHERE right_table.col = 'x' behaves like? || A FULL JOIN || *An INNER JOIN || A CROSS JOIN || It's unchanged :: Rows with no match have NULL there and are removed.
Which is the safest way to find customers with no orders? || WHERE id NOT IN (SELECT customer_id FROM orders) || *WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) || INNER JOIN orders || WHERE orders IS NULL :: NOT IN returns nothing if the subquery has a NULL.
Which clause can filter on SUM(total)? || WHERE || *HAVING || GROUP BY || ON :: Aggregates exist only after grouping.
COUNT(email) on 5 rows where 2 emails are NULL returns? || 5 || *3 || 2 || NULL :: COUNT(column) skips NULLs.
Salaries 50, 50, 40. DENSE_RANK() for 40 is? || 3 || *2 || 1 || NULL :: DENSE_RANK leaves no gaps after ties.
What does LAG(revenue) OVER (ORDER BY day) return on the first row? || 0 || *NULL || The same row's revenue || An error :: There's no previous row, unless you pass a default.
Which recursive CTE part runs only once? || The recursive step || *The anchor query || The final SELECT || UNION ALL :: Each later round runs on the rows added in the round before.
Which filter includes every order on 31 December? || created_at BETWEEN '2026-12-01' AND '2026-12-31' || *created_at >= '2026-12-01' AND created_at < '2027-01-01' || DATE(created_at) = '2026-12' || created_at LIKE '2026-12' :: The half-open range covers the whole last day.

@@ relational-db
In PostgreSQL, what does VACUUM reclaim? || Unused indexes || *Dead row versions left by updates and deletes || Old WAL files only || Idle connections :: MVCC leaves old versions behind.
What does SELECT ... FOR UPDATE SKIP LOCKED help build? || A read replica || *A job queue where workers take different rows || A materialised view || A partitioned table :: Locked rows are skipped instead of waited on.
Two transactions lock rows 1 and 2 in opposite orders. What can happen? || A phantom read || *A deadlock || A dirty read || Replication lag :: Lock rows in a consistent order.
Which replication mode can lose the last committed transactions if the primary dies? || Synchronous || *Asynchronous || Semi-synchronous with ack || None of them :: Commit returns before any replica has the change.
A user saves a setting and the next page shows the old value. Most likely? || A deadlock || *A read from a lagging replica || A missing foreign key || VACUUM is running :: Route reads after a write to the primary.
Which restores the database to one second before a bad DELETE? || A replica || *A base backup plus WAL or binlog replay (PITR) || A logical dump from last week only || Restarting the server :: Point-in-time recovery replays the log up to a chosen moment.
Fastest way to remove a year of data from a table partitioned by month? || DELETE with a WHERE clause || *Detach and drop the old partitions || VACUUM FULL || TRUNCATE the parent :: Dropping a partition is a metadata change.
Hundreds of serverless functions exhaust PostgreSQL connections. Best fix? || Raise max_connections to 10,000 || *A server-side pooler such as PgBouncer or RDS Proxy || Bigger shared_buffers || Disable autovacuum :: Many short-lived clients share a few server connections.

@@ nosql
With N = 5 replicas, which pair guarantees reads see the latest write? || W=2, R=2 || W=1, R=3 || *W=3, R=3 || W=1, R=1 :: R + W must be greater than N.
During a network partition, a system that keeps serving writes on both sides is? || CP || *AP || CA || ACID :: It chooses availability and reconciles later.
In MongoDB, a post's comments grow without limit. How do you store them? || Embedded array in the post || *A separate collection referencing the post || One document per site || A text field :: Unbounded arrays hit the 16 MB document limit.
MongoDB compound index order for equality on status, sort by date, range on price? || price, date, status || *status, date, price || date, status, price || Any order :: The ESR rule: equality, sort, range.
Best Redis structure for a real-time leaderboard? || List || Set || *Sorted set || String :: ZINCRBY and ZREVRANGE keep it ordered by score.
A hot cache key expires and the database is flooded. Name and fix? || Penetration; Bloom filter || *Stampede; one rebuild per key and jittered TTLs || Eviction; more memory || Split brain; fencing :: Let one request rebuild while others wait or serve stale data.
Which Cassandra partition key avoids hot spots for sensor data? || reading_date || country || *(sensor_id, day) || status :: High cardinality and bounded partitions.
Which field type sorts and aggregates exact values in Elasticsearch? || text || *keyword || analysed || completion :: text fields are analysed into terms.

@@ graph-db
Which question suits a graph database best? || Monthly revenue || *Accounts linked through shared devices within three hops || Insert a million events a second || Look up an order by id :: Deep relationship traversal.
What keeps many-hop traversals fast in Neo4j? || Columnar storage || *Index-free adjacency || Hash sharding || Write-ahead logging :: Each node points directly at its relationships.
In Cypher, what does -[:FOLLOWS*1..3]-> match? || Exactly three nodes || *Paths of one to three FOLLOWS relationships || A property named 3 || Three separate queries :: A variable-length path with a cap.
Why are column stores fast for analytics? || They keep rows together || *They read only the needed columns and compress them well || They use B-trees || They forbid joins :: Scans touch a fraction of the data.
A metrics label holds the request id. What goes wrong? || Lost samples || *A new series per request: cardinality explosion || Slower disks only || Wrong timestamps :: Keep labels low-cardinality.
What does HNSW trade for speed? || Disk space only || *A little recall: some true nearest neighbours can be missed || Consistency || Write durability :: It's an approximate index.
You switch embedding models. What must you do? || Nothing || *Re-embed every item and rebuild the index || Change the distance metric only || Add a column :: Vectors from different models aren't comparable.
Which option keeps vectors beside relational data with SQL filters? || Pinecone || *pgvector || Prometheus || Neo4j :: A PostgreSQL extension.

@@ db-design
What should normally come before sharding? || Microservices || *Indexes, caching, a bigger machine, replicas and partitioning || A NoSQL rewrite || Multi-region writes :: Sharding adds permanent complexity.
Going from 4 to 5 servers with hash(key) % N moves about how many keys? || 20% || 25% || *80% || 0% :: Consistent hashing would move about 20%.
Best shard key for a SaaS app where every query is for one company? || created_at || *tenant_id || country || status :: Each request stays on one shard.
Which ID works across shards without coordination? || An auto-increment per shard || *UUIDv7, ULID or a Snowflake ID || The row count || The shard number :: Globally unique and roughly time-ordered.
An order is saved but its event never reaches the broker. Which pattern prevents this? || Two caches || *Transactional outbox || Read replicas || A bigger broker :: The event row commits with the order.
In a saga, what undoes a completed step when a later step fails? || A rollback of all databases || *A compensating action || A deadlock || Two-phase commit :: Each step has its own undo.
Why must message consumers be idempotent? || Brokers reorder messages only || *Delivery is usually at least once, so duplicates arrive || To use less memory || Consumers can't use databases :: Store processed IDs or make updates safe to repeat.
Two users book seat C7 at the same moment. What prevents both succeeding? || An availability check in the app || *A unique key or atomic conditional update on (show, seat) || A cache || A longer timeout :: The database enforces it for each row.

@@ backend-design
What comes first in a system design round? || Choosing a database || *Agreeing on requirements and scale || Drawing the services || Picking a cloud :: Without them you may solve the wrong problem.
50 million requests a day is about how many per second on average? || 50 || *500 || 5,000 || 50,000 :: Divide by about 100,000 seconds.
What does a client send so that a retried payment isn't charged twice? || A timestamp || *An idempotency key || A longer timeout || A session cookie :: The server stores it under a unique constraint.
With cache-aside, what should a write do to the cached key? || Update it || *Delete it || Extend its TTL || Nothing :: Deleting is safe even when writes overlap.
A popular key expires and thousands of requests run the same query. What is this called? || Cache penetration || *Cache stampede || Write-back || Eviction :: Single flight, stale values and jitter prevent it.
Where does Kafka guarantee order? || Across a topic || *Within a partition || Across consumer groups || Nowhere :: Choose the key so related events share a partition.
Which algorithm allows short bursts and still keeps an average rate? || Fixed window || Leaky bucket || *Token bucket || Round robin :: Tokens collect up to the size of the bucket.
Three layers each try a failing call three times. How many calls reach the last service? || 3 || 9 || *27 || 81 :: 3 × 3 × 3. Retry in one layer only.
What does an open circuit breaker do? || Retries every call || *Fails calls immediately || Doubles the timeout || Restarts the service :: The other service gets time to recover.
Two services share the same tables. What's the main problem? || Slower queries || *Neither can change its schema alone || Too many indexes || No caching :: It's a distributed monolith.
Two parts in a row are each 99.9% available. Together? || 99.95% || *About 99.8% || 99.99% || 98% :: 0.999 × 0.999 is about 0.998.
Which redirect lets a URL shortener count each click? || 301 || *302 || 308 || 404 :: Browsers normally ask again after a 302.

@@ spoken-english
Which sentence is correct? || I am having three years of experience || *I have three years of experience || I am with three years experience || I having three years of experience :: "Have" describes a state here, so it doesn't take "-ing".
What's the best first sentence about your project? || We use React, Redux and MongoDB || *It's a website where small shops manage their orders || It has five modules || It was very difficult :: Say what it does first. Then the technologies make sense.
You joined in 2022 and still work there. What do you say? || I am working here since 2022 || I work here from 2022 || *I have been working here since 2022 || I was working here since 2022 :: It started in the past and still goes on.
The interviewer asks something you didn't understand. What's best? || Yes, sure || *Do you mean how I tested it, or how I released it? || What? || I don't know :: Checking the meaning shows that you listened.
Which answer about a weakness is best? || I have no weakness || I work too hard || *I said yes to too many tasks, so now I ask what's most important || I'm bad at programming :: It's real, and it says what you do about it.
Which sentence is correct? || We discussed about the release || *We discussed the release || We discussed on the release || We have discuss the release :: "Discuss" doesn't need "about".
Why are you leaving your job? Which answer is best? || My manager is terrible || I'm bored || *I'd like to work on new features again, and this role offers that || No reason :: It says what you're moving towards.
What should you do when you need time to think? || Say "basically" until you have an idea || *Say "Let me think for a moment", then be silent || Answer another question || Apologise for your English :: A short silence sounds calm.
Complete: "Last week I … the bug." || have fixed || am fixing || fix || *fixed :: A finished time such as "last week" needs the simple past.
What does "I have a doubt" sound like outside India? || That you have a question || *That you don't believe something || That you agree || That you are late :: Say "I have a question".
