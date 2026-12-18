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
