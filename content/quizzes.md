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
def f(x, items=[]): items.append(x); return items. What does the second call f(2) return after f(1)? || [2] || *[1, 2] || [1] || An error :: The default list is created once, when the function is defined.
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
What does {1: 'a', True: 'b'} contain? || Two entries || *One entry: {1: 'b'} || One entry: {True: 'b'} || An error :: 1 == True with the same hash. The first key stays and the last value wins.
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
What does return {"id": 1}, 201 send? || Text || *JSON with status 201 || A tuple || An error :: Dicts become JSON, and the second value is the status.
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
