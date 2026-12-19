EXTJS['js-iter']={
why:`<p>Iterables are the protocol behind for...of, spread, destructuring, Map and Set, and readable streams. Generators show up in Redux-Saga, lazy data pipelines and streaming responses (such as LLM tokens). Interviewers ask about the iteration protocol, for...in vs for...of, and writing a custom iterable.</p>`,
model:`<p>An iterator is a <b>vending machine with one button</b>: each press of <code>next()</code> drops one item and a light that says whether it's empty. A generator is a function that can <b>pause mid-sentence</b> at every yield and pick up exactly where it left off the next time you press the button.</p>`,
play:{title:'Custom iterable and lazy generator',sub:'Make range iterate backwards, or take more items from the infinite generator.',h:90,html:`<p>Console below.</p>`,js:`const range = { from: 1, to: 5, [Symbol.iterator]() { let c = this.from, t = this.to; return { next: () => c <= t ? { value: c++, done: false } : { value: undefined, done: true } }; } };
console.log([...range], Math.max(...range));
function* naturals() { let n = 1; while (true) yield n++; }
function* take(it, k) { for (const x of it) { if (k-- <= 0) return; yield x; } }
function* map(it, f) { for (const x of it) yield f(x); }
console.log([...take(map(naturals(), n => n * n), 5)]);
const gen = (function* () { const got = yield 'first'; console.log('received', got); yield 'second'; })();
console.log(gen.next().value, gen.next('hello').value, gen.next().done);
for (const k in ['a','b']) console.log('for...in gives keys:', k, typeof k);`},
pitfalls:[['for...in on arrays','It iterates string keys (and inherited enumerable ones), not values, and the order isn’t guaranteed for non-index keys. Use for...of.'],['Spreading infinite generators','<code>[...naturals()]</code> never ends. Always limit with take.'],['Reusing a generator object','Generators are one-shot; once done, they stay done. Call the generator function again for a fresh iterator.'],['Plain objects aren’t iterable','<code>for (const x of {})</code> throws. Use Object.entries(obj).']],
iq:[['What is the iteration protocol?',`<p>An object is iterable if it has a <code>[Symbol.iterator]()</code> method returning an iterator: an object with <code>next()</code> that returns <code>{ value, done }</code>. Optionally <code>return()</code> for early exit cleanup (called by break). for...of, spread, destructuring, Array.from, Promise.all, Map and Set constructors all consume iterables.</p>`],['for...in vs for...of?',`<p>for...in iterates enumerable string property keys, including inherited ones; use it for plain objects (with hasOwn checks). for...of iterates values from any iterable: arrays, strings, maps, sets, NodeLists, generators.</p>`],['What are generators used for in practice?',`<p>Lazy or infinite sequences, custom iterables without writing iterator objects by hand, pipelines over large data, cooperative scheduling, describing async flows (Redux-Saga effects), and async generators for paginated APIs and streams with for await...of.</p>`],['How do you consume a streaming fetch response?',`<p><code>const reader = res.body.getReader()</code> and loop on <code>read()</code>, or iterate <code>for await (const chunk of res.body)</code> where supported, decoding with TextDecoder (stream: true). Used for server-sent LLM tokens and large downloads with progress.</p>`]],
take:['Iterable means it has [Symbol.iterator]; the iterator’s next() returns { value, done }.','for...of for values; for...in for object keys.','Generators pause at yield and resume on next().','Async generators with for await...of handle pagination and streams.'],
check:[{q:'What does [..."hi"] produce?',o:['["hi"]','["h","i"]','Error','"hi"'],a:1,e:'Strings are iterable by code point.'},{q:'Which is NOT iterable by default?',o:['Map','Set','Plain object','NodeList'],a:2,e:'Plain objects need Object.entries, keys or values.'}],
cards:[['Iterator result shape','{ value, done }'],['Make an object iterable','Add a [Symbol.iterator]() method returning an iterator.'],['for...in vs for...of','for...in: keys (including inherited). for...of: values of an iterable.'],['Async iteration syntax','for await (const x of asyncIterable)']]};

EXTJS['js-errors']={
why:`<p>Error handling separates demo code from production code. Interviewers ask how errors propagate through async code, why fetch doesn't reject on 404, how to create custom errors, and how you'd capture errors in a React app. In practice it decides whether users see a useful message and whether you get actionable Sentry reports.</p>`,
model:`<p>An error is a <b>ball thrown up the call stack</b>. Each frame either catches it or lets it fly to the caller. Async code has a separate court: a rejected promise's ball flies down the <code>.then</code> chain or through <code>await</code>, and if nobody catches it, it lands in the global "unhandled rejection" bucket.</p>`,
play:{title:'Sync, async and fetch-style errors',sub:'See which errors each try/catch actually catches.',h:90,html:`<p>Console below.</p>`,js:`class ApiError extends Error {
  constructor(msg, { status, cause } = {}) { super(msg, { cause }); this.name = 'ApiError'; this.status = status; }
}
function fakeFetch(status) { return Promise.resolve({ ok: status < 400, status, json: async () => ({}) }); }
async function load(status) {
  const res = await fakeFetch(status);
  if (!res.ok) throw new ApiError('Request failed', { status });
  return res.json();
}
(async () => {
  try { await load(404); }
  catch (e) { console.log(e.name, e.status, e instanceof ApiError); }
  try { setTimeout(() => { try { throw new Error('inside timer'); } catch (e) { console.log('caught INSIDE the callback:', e.message); } }); }
  catch (e) { console.log('never reached'); }
  const err = new Error('wrapper', { cause: new TypeError('root cause') });
  console.log(err.message, '<- cause:', err.cause.name);
})();`},
pitfalls:[['Assuming fetch rejects on HTTP errors','It only rejects on network failure or abort. Check <code>res.ok</code>.'],['Swallowing errors','<code>catch {}</code> with no logging hides real failures. At minimum log or report, and show the user something.'],['Throwing strings','<code>throw "oops"</code> loses the stack trace. Always throw Error instances.'],['Expecting error boundaries to catch everything','They miss event handlers and async code. Use try/catch and state, or route errors to a boundary deliberately.']],
iq:[['How do you handle errors with async/await and promises?',`<p>Wrap awaits in try/catch (and use finally for cleanup); for chains, add .catch at the end, or handle per step if you need recovery. Return or await promises so rejections propagate. Use Promise.allSettled when partial failures are acceptable. Add global handlers (error and unhandledrejection) for reporting.</p>`],['Why doesn’t fetch reject on a 500? How do you handle it?',`<p>An HTTP error is still a successful network exchange, so fetch resolves. Check <code>res.ok</code> (status 200–299) and throw a custom error with the status and body. Axios rejects on non-2xx by default.</p>`],['How do you create custom error types and why?',`<p>Extend Error, set <code>name</code>, add fields (status, code), and pass <code>{ cause }</code> to keep the original error. This lets callers branch with instanceof or by name (ApiError, ValidationError, AuthError) instead of parsing message strings.</p>`],['How would you capture and report frontend errors in production?',`<p>Use Sentry or Datadog RUM: global error and unhandledrejection handlers, React error boundaries with onError reporting, manual captureException in catch blocks, privately uploaded source maps for readable stacks, PII scrubbing, release tagging, breadcrumbs, session replay for context, and alerting on new or spiking issues.</p>`]],
take:['fetch resolves on 4xx and 5xx: check res.ok.','Throw Error subclasses with name, status and cause.','try/catch around await; a catch around a non-awaited promise catches nothing.','Errors in timer callbacks escape any outer try.','Report with global handlers and boundaries; scrub PII.'],
check:[{q:'try { setTimeout(() => { throw new Error() }) } catch {} catches the error?',o:['Yes','No','Only in strict mode','Only in Node'],a:1,e:'The callback runs later in a different task, outside that try.'},{q:'What does Error’s cause option provide?',o:['Retries','The underlying error that triggered this one','A stack trace only','An HTTP status'],a:1,e:'It chains errors without losing the original.'}],
cards:[['Does fetch reject on 404?','No: check res.ok.'],['Global handlers to report errors','window error and unhandledrejection events'],['What do error boundaries miss?','Event handlers, async code, SSR, errors in the boundary itself.'],['How do you preserve the original error?','new Error(msg, { cause: original })']]};

EXTJS['js-meta']={
why:`<p>Proxy powers Vue 3 reactivity, MobX, Immer and Valtio. Symbols and tagged templates power styled-components, GraphQL tags and the iteration protocol. Senior interviews use these to test depth, and knowing <code>Intl</code> saves you date and number libraries.</p>`,
model:`<p>A Proxy is a <b>receptionist</b> in front of an object. Every request (get, set, delete, has) goes to the receptionist first, who can log it, validate it, transform it, or pass it to the real object using Reflect.</p>`,
play:{title:'A reactive object with Proxy',sub:'Assign more properties and watch the "render" run.',h:90,html:`<p>Console below.</p>`,js:`function reactive(target, onChange) {
  return new Proxy(target, {
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      onChange(key, value);
      return ok;
    },
    get(obj, key, receiver) {
      const v = Reflect.get(obj, key, receiver);
      return v === undefined ? '(missing ' + String(key) + ')' : v;
    }
  });
}
const state = reactive({ count: 0 }, (k, v) => console.log('re-render because', k, '=', v));
state.count++;
state.name = 'Asha';
console.log(state.nope);
console.log(new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(1234567.5));
console.log(new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-1, 'day'));`},
pitfalls:[['Proxy identity','<code>proxy !== target</code>; Set and Map lookups and equality checks on the raw object won’t match the proxy.'],['Forgetting Reflect','Returning a raw value instead of Reflect.set or Reflect.get breaks receivers, getters and the proxy invariants.'],['Symbols in JSON','Symbol-keyed properties are skipped by JSON.stringify and Object.keys.'],['Locale-unaware formatting','Hand-formatting currency or dates breaks Indian lakh grouping and time zones. Use Intl.']],
iq:[['What is a Proxy and give a real use case.',`<p>A wrapper that intercepts fundamental operations through traps (get, set, has, deleteProperty, apply, construct). Uses: reactivity (Vue 3), validation, default values, logging, access control, immutable drafts (Immer), and API clients that build paths dynamically.</p>`],['What are Symbols used for?',`<p>Unique, non-colliding property keys (hidden metadata, library internals), and well-known symbols that hook into language behaviour: Symbol.iterator, Symbol.asyncIterator, Symbol.toPrimitive, Symbol.hasInstance, Symbol.toStringTag. Symbol.for creates registry-shared symbols.</p>`],['What are tagged templates?',`<p>A function called with a template literal: it receives the array of static string parts and the interpolated values separately. Used for CSS-in-JS, GraphQL, SQL escaping and i18n. String.raw is a built-in tag.</p>`],['How would you format "₹12,34,567.50" and "3 days ago" without libraries?',`<p><code>new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(1234567.5)</code> and <code>new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-3, "day")</code>. Cache formatter instances, because creating them is relatively expensive.</p>`]],
take:['Proxy intercepts operations; Reflect performs the default behaviour.','Symbols give collision-free keys and hook into language protocols.','Tagged templates receive strings and values separately.','Intl handles currency, dates, relative time and plurals for any locale.'],
check:[{q:'Which library’s reactivity is built on Proxy?',o:['React','Vue 3','jQuery','Lodash'],a:1,e:'Vue 3 wraps state in Proxies to track reads and writes.'},{q:'Are Symbol-keyed properties included in JSON.stringify?',o:['Yes','No','Only global symbols','Only if enumerable'],a:1,e:'They’re skipped by JSON and Object.keys.'}],
cards:[['Proxy vs Reflect','Proxy intercepts; Reflect does the default operation.'],['Well-known symbol for for...of','Symbol.iterator'],['What does a tag function receive?','The static strings array, then the interpolated values.'],['Lakh-grouped currency','Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })']]};

EXTJS['js-values']={h:'Values, references and copying',
body:`<p>JavaScript is always <b>pass by value</b>. For objects, the value being copied is a <b>reference</b>, so a function can mutate the caller's object but can't replace the caller's variable.</p>
<pre><code>function mutate(o) { o.x = 2; }        // changes the shared object
function replace(o) { o = { x: 3 }; }  // rebinds the local copy only
const a = { x: 1 };
mutate(a);  replace(a);
a.x;  // 2</code></pre>
<div class="tbl"><table><thead><tr><th>Comparison</th><th>NaN vs NaN</th><th>+0 vs −0</th><th>Coerces</th><th>Used by</th></tr></thead><tbody>
<tr><td><code>==</code></td><td>false</td><td>true</td><td>yes</td><td>legacy code, x == null</td></tr>
<tr><td><code>===</code></td><td>false</td><td>true</td><td>no</td><td>everyday comparisons</td></tr>
<tr><td><code>Object.is</code></td><td>true</td><td>false</td><td>no</td><td>React state and dependency comparison</td></tr>
<tr><td>SameValueZero</td><td>true</td><td>true</td><td>no</td><td>includes, Map and Set keys</td></tr>
</tbody></table></div>
<h3>Copying</h3>
<ul>
<li><b>Shallow:</b> spread <code>{...o}</code> and <code>[...a]</code>, <code>Object.assign</code>, <code>slice</code> and <code>Array.from</code> copy one level; nested objects stay shared.</li>
<li><b>Deep:</b> <code>structuredClone</code> handles cycles, Map, Set, Date and typed arrays; not functions, DOM nodes or class identity.</li>
<li><b>Structural sharing:</b> immutable updates copy only the changed path and reuse untouched branches. That's why Redux and React updates stay cheap, and why <code>===</code> checks are enough to detect change.</li>
<li><b>Deep equality</b> needs a recursive comparison (or a library); <code>===</code> on objects only checks identity. <code>JSON.stringify</code> comparison breaks on key order and special values.</li>
</ul>`,
why:`<p>Reference semantics explain why React doesn't re-render after a mutation, why a "copied" object changes when the original does, why a memoised selector recomputes, and why includes finds NaN but indexOf doesn't. It's also the basis of a dozen output-based interview questions.</p>`,
model:`<p>A variable holding an object is like a <b>contact saved in your phone</b>: copying the variable copies the phone number, not the person. Calling the number and asking them to change their hair (mutation) is visible to everyone with that number. Saving a different number under the same name (reassignment) changes only your phone.</p>`,
play:{title:'Equality and copying traps',sub:'Predict, run, then change the copying technique.',h:90,html:`<p>Console below.</p>`,js:`console.log([NaN].includes(NaN), [NaN].indexOf(NaN), Object.is(-0, 0), -0 === 0);
console.log({} === {}, [1] == '1', [1, 2] == '1,2');
const original = { a: 1, nested: { b: 2 }, when: new Date(0), tags: new Set(['x']) };
const viaSpread = { ...original };
const viaJson = JSON.parse(JSON.stringify(original));
const viaClone = structuredClone(original);
viaSpread.nested.b = 99;
console.log('spread shares nested:', original.nested.b);
console.log('JSON date type:', typeof viaJson.when, '| JSON set:', JSON.stringify(viaJson.tags));
console.log('structuredClone date:', viaClone.when instanceof Date, '| set:', viaClone.tags instanceof Set);`},
pitfalls:[['Mutating props or state','Breaks memoisation and change detection everywhere. Treat them as read-only.'],['Default parameter objects shared','<code>function f(opts = DEFAULTS)</code> then mutating opts mutates DEFAULTS. Spread a copy.'],['Comparing objects with ===','Two equal-looking objects are never ===. Compare fields, or use a deep-equal utility.'],['JSON deep copy','Loses Date, Map, Set, undefined and functions; throws on cycles.']],
iq:[['Is JavaScript pass-by-value or pass-by-reference?',`<p>Always pass by value. For objects, the value passed is a reference (a pointer), sometimes called "call by sharing". Mutating the object inside a function affects the caller; reassigning the parameter doesn't.</p>`],['Difference between ===, Object.is and SameValueZero?',`<p>=== treats NaN as unequal to itself and +0 equal to −0. Object.is treats NaN equal to NaN and +0 unequal to −0. SameValueZero (used by includes, Map and Set) treats NaN equal to NaN and +0 equal to −0. React uses Object.is for state and dependencies.</p>`],['Implement a deep equality check.',`<p>Return true if Object.is(a, b). If either isn't an object, or their prototypes differ, return false. Compare the lengths of Reflect.ownKeys, then recursively compare every key. Handle Date (compare getTime), RegExp, Map and Set specially, and track visited pairs in a WeakMap to survive cycles.</p>`],['What is structural sharing?',`<p>Updating immutably by copying only the nodes along the changed path and reusing the rest. Memory and copying cost stay low, and unchanged subtrees keep their identity, so memo, selectors and shallow comparisons can skip work.</p>`]],
take:['Pass-by-value; object values are references.','Mutation is visible through every reference; reassignment isn’t.','Object.is is React’s equality; includes uses SameValueZero.','Spread is shallow; structuredClone is deep.','Structural sharing keeps immutable updates cheap.'],
check:[{q:'[NaN].indexOf(NaN) returns…',o:['0','-1','NaN','true'],a:1,e:'indexOf uses ===; includes uses SameValueZero and returns true.'},{q:'function f(o){ o = {x:2} } const a = {x:1}; f(a); a.x is…',o:['1','2','undefined','Error'],a:0,e:'Reassigning the parameter doesn’t affect the caller’s variable.'}],
cards:[['Pass by value or reference?','Always by value; object values are references.'],['Object.is vs ===','Object.is: NaN equals NaN, +0 differs from −0.'],['What does includes use?','SameValueZero'],['Structural sharing','Copy only the changed path; reuse the rest.']]};

EXTJS['js-modules']={id:'js-modules',h:'Modules: ESM, CommonJS and bundling',
body:`<div class="tbl"><table><thead><tr><th></th><th>ES modules</th><th>CommonJS</th></tr></thead><tbody>
<tr><td>Syntax</td><td><code>import</code> / <code>export</code></td><td><code>require()</code> / <code>module.exports</code></td></tr>
<tr><td>Loading</td><td>Static, analysed before running; async in browsers</td><td>Dynamic, synchronous, at runtime</td></tr>
<tr><td>Bindings</td><td>Live, read-only views of the exporter’s variables</td><td>Copied values at require time</td></tr>
<tr><td>Top-level this</td><td>undefined (always strict)</td><td>module.exports</td></tr>
<tr><td>Tree shaking</td><td>Yes</td><td>Hard or impossible</td></tr>
<tr><td>Top-level await</td><td>Yes</td><td>No</td></tr>
</tbody></table></div>
<ul>
<li><b>Imports are hoisted</b> and evaluated before the module body. Each module is evaluated <b>once</b> and cached; every importer shares the same instance, which is why a module can act as a singleton.</li>
<li><b>Live bindings:</b> if a module exports <code>let count</code> and increments it, importers see the new value. They can't assign to it.</li>
<li><b>Circular dependencies</b> work in ESM, but a binding read before its module finishes evaluating is in the TDZ and throws. Break cycles by moving shared code into a third module.</li>
<li><b>Dynamic import:</b> <code>const { Chart } = await import('./Chart.js')</code> returns a promise. It's how code splitting and <code>React.lazy</code> work.</li>
<li><b>Named vs default exports:</b> named exports are better for tree shaking, auto-imports and refactoring. Default exports invite inconsistent names.</li>
<li><b>Barrel files</b> (<code>index.ts</code> re-exporting everything) can pull whole libraries into a bundle and slow dev servers. Import from specific paths, or mark packages <code>"sideEffects": false</code>.</li>
<li><b>In the browser:</b> <code>&lt;script type="module"&gt;</code> is deferred, strict and CORS-fetched. <b>Import maps</b> map bare specifiers (<code>"react"</code>) to URLs without a bundler.</li>
<li><b>In Node:</b> <code>"type": "module"</code> or the <code>.mjs</code> extension selects ESM. Package <code>"exports"</code> maps control entry points and conditions (import vs require, browser vs node).</li>
</ul>`,
why:`<p>Bundle size, tree shaking, code splitting, "require is not defined" errors and dual ESM/CJS package headaches all come from the module system. Interviewers ask ESM vs CommonJS, how tree shaking works, and how dynamic import enables lazy loading.</p>`,
model:`<p>ES modules are <b>wired up before the power is switched on</b>: the bundler or browser reads every import and export first, so it knows exactly which exports are used and can drop the rest (tree shaking). CommonJS is <b>wired while running</b>: require can happen anywhere, in any condition, so tools can't safely know what's unused.</p>`,
pitfalls:[['Side effects in modules','Top-level code that patches globals or registers things prevents tree shaking and runs on import.'],['Mixing default and named imports from CJS','Interop differs between bundlers and Node; <code>import x from "cjs-lib"</code> may give you the whole module.exports object.'],['Circular imports','Reading a value from a module that hasn’t finished evaluating throws in the TDZ or gives undefined.'],['Barrel files in large apps','Importing one icon from a barrel can pull in thousands of modules during development and bloat bundles.']],
iq:[['Differences between ES modules and CommonJS?',`<p>ESM is static (imports must be top-level declarations, analysed before execution), asynchronous in browsers, uses live read-only bindings, is always strict, supports top-level await, and enables tree shaking. CJS loads synchronously at runtime, copies values on require, allows conditional requires, and is hard to tree-shake. Node supports both; mixing them needs care with "exports" conditions.</p>`],['How does tree shaking work and what breaks it?',`<p>The bundler builds a graph of static imports and exports, marks used exports, and drops unused code in minification. It breaks with CommonJS, dynamic property access on namespaces, modules with side effects (unless marked sideEffects: false), and re-export chains that bundlers can't analyse.</p>`],['What is dynamic import used for?',`<p>Loading code on demand: route- and component-level code splitting, heavy libraries only when needed (charts, editors, PDF), feature flags, polyfills. It returns a promise of the module namespace; bundlers emit a separate chunk.</p>`],['What are live bindings?',`<p>Imported names in ESM are references to the exporter's variables, not copies. If the exporter changes the value, importers see the update. Importers can't reassign them (TypeError), though they can mutate exported objects.</p>`]],
take:['ESM is static and tree-shakeable; CJS is dynamic and synchronous.','Modules evaluate once and are shared: a natural singleton.','Dynamic import() powers code splitting.','Prefer named exports; be careful with barrel files and side effects.','Break circular dependencies by extracting shared code.'],
check:[{q:'Which enables tree shaking?',o:['require()','Static import/export','eval','JSON modules only'],a:1,e:'Static structure lets bundlers prove which exports are unused.'},{q:'An imported ESM binding can be…',o:['Reassigned by the importer','Read, and sees the exporter’s updates','Only read once','Converted to CJS'],a:1,e:'Bindings are live and read-only for importers.'}],
cards:[['ESM vs CJS loading','ESM: static and async. CJS: dynamic and sync.'],['What does import() return?','A promise of the module namespace object.'],['How many times does a module evaluate?','Once; later imports reuse the instance.'],['Why avoid barrel files?','They can pull in many modules and defeat tree shaking.']]};

EXTJS['js-memory']={id:'js-memory',h:'Memory management and garbage collection',viz:'gcanim',
body:`<p>JavaScript manages memory automatically: you allocate by creating values, and the engine frees what's no longer <b>reachable</b>. Leaks happen when something you no longer need is still reachable.</p>
<ul>
<li><b>Stack vs heap:</b> call frames and small primitives live on the stack; objects, arrays, closures and strings live on the heap and are referenced from the stack or from other objects.</li>
<li><b>Reachability:</b> roots are globals, the current call stack, active closures, the DOM tree, and pending callbacks (timers, listeners, promises). Anything reachable from a root survives.</li>
<li><b>Mark-and-sweep:</b> the collector marks everything reachable from the roots, then sweeps (frees) the rest. Cycles are collected fine, which is why simple reference counting isn't used.</li>
<li><b>Generational GC (V8):</b> most objects die young. New objects go into a small <b>young generation</b> collected often and cheaply (a scavenger that copies survivors). Objects that survive are promoted to the <b>old generation</b>, collected less often with incremental and concurrent marking to avoid long pauses.</li>
</ul>
<h3>Common frontend leaks</h3>
<div class="tbl"><table><thead><tr><th>Leak</th><th>Fix</th></tr></thead><tbody>
<tr><td>Event listeners on window or document never removed</td><td>removeEventListener in cleanup, or pass an AbortController signal and abort it</td></tr>
<tr><td>setInterval or subscriptions left running after unmount</td><td>clearInterval or unsubscribe in the useEffect cleanup</td></tr>
<tr><td>Detached DOM nodes still referenced from JS</td><td>Null the references; avoid caching DOM nodes in module scope</td></tr>
<tr><td>Ever-growing caches and Maps</td><td>Size limits (LRU), TTL, or WeakMap keyed by object</td></tr>
<tr><td>Closures capturing large objects</td><td>Capture only what's needed</td></tr>
<tr><td>Global stores accumulating history</td><td>Cap undo stacks and logs</td></tr>
</tbody></table></div>
<p><b>Weak references:</b> <code>WeakMap</code> and <code>WeakSet</code> hold keys weakly (they don't prevent collection). <code>WeakRef</code> and <code>FinalizationRegistry</code> exist for caches, but GC timing isn't deterministic, so never rely on them for program logic.</p>
<p><b>Finding leaks:</b> DevTools Memory → take a heap snapshot, repeat the action several times, take another, and compare; filter for "Detached" nodes; use the allocation timeline and the Performance monitor's JS heap graph.</p>`,
why:`<p>Single-page apps stay open for hours: dashboards, admin panels, trading screens. Small leaks per navigation add up to hundreds of MB and eventually crash the tab. Interviewers ask how GC works, what causes leaks in React apps and how you'd find them.</p>`,
model:`<p>The garbage collector is a <b>cleaner who starts at the front door</b> (the roots) and follows every string tied between objects. Anything they can't reach by following strings gets thrown out. A leak is a forgotten string, such as an event listener still tying an old component to the window, keeping a whole room of objects from being cleaned.</p>`,
pitfalls:[['Missing effect cleanup','Subscriptions, timers and listeners in useEffect without a returned cleanup leak on every mount.'],['console.log of big objects','DevTools keeps logged objects alive while the console is open, which can mask or create leaks while debugging.'],['Relying on WeakRef timing','Collection may never happen during the session. Use explicit eviction for correctness.'],['Unbounded memoisation','A memoize helper with a Map that never evicts is a leak with good intentions.']],
iq:[['How does garbage collection work in JavaScript?',`<p>Engines use tracing GC based on reachability from roots (globals, stack, closures, the DOM). Mark-and-sweep marks reachable objects and frees the rest, handling cycles. V8 uses generational collection: a frequent, fast scavenge for the young generation and incremental, concurrent mark-compact for the old generation, to minimise main-thread pauses.</p>`],['What causes memory leaks in a React app and how do you prevent them?',`<p>Listeners, intervals, observers and subscriptions not cleaned up in effects; async callbacks setting state after unmount and holding large data; caches that only grow; references to detached DOM nodes; global stores accumulating data. Prevent them with effect cleanups, AbortController for fetches and listeners, bounded caches, and profiling with heap snapshots.</p>`],['WeakMap vs Map?',`<p>WeakMap keys must be objects and are held weakly: if nothing else references the key, the entry can be collected. WeakMaps aren't iterable and have no size. Use them for private data or metadata attached to objects or DOM nodes without extending their lifetime.</p>`],['How do you find a memory leak?',`<p>Reproduce the suspected action repeatedly while watching the JS heap in the Performance monitor. Take heap snapshots before and after, compare, and look for growing object counts, detached DOM trees and retainers. The retainers panel shows the reference path keeping an object alive, which points to the culprit (often a listener or closure).</p>`]],
take:['GC frees what’s unreachable from roots; leaks are unwanted reachability.','Mark-and-sweep handles cycles; V8 adds generations and incremental marking.','Always clean up listeners, timers, observers and subscriptions.','Bound your caches; WeakMap for object-keyed metadata.','Find leaks with heap snapshot comparison and retainer paths.'],
check:[{q:'Two objects reference each other but nothing else references them. They are…',o:['Leaked forever','Collected by mark-and-sweep','Collected only with WeakRef','Moved to old space'],a:1,e:'Tracing GC doesn’t care about cycles, only reachability from roots.'},{q:'Best tool to find what keeps an object alive?',o:['Lighthouse','Heap snapshot retainers','Network panel','console.time'],a:1,e:'The retainers view shows the chain of references from a root.'}],
cards:[['GC roots','Globals, the call stack, active closures, the DOM, pending callbacks.'],['Generational hypothesis','Most objects die young.'],['Top React leak source','Effects without cleanup (listeners, intervals, subscriptions).'],['WeakMap key requirement','Keys must be objects, held weakly.']]};

EXTJS['js-patterns']={id:'js-patterns',h:'Design patterns in JavaScript',
body:`<div class="tbl"><table><thead><tr><th>Pattern</th><th>Idea</th><th>Frontend example</th></tr></thead><tbody>
<tr><td>Module</td><td>Encapsulate private state and expose a public API</td><td>ES modules, IIFE closures, a service file</td></tr>
<tr><td>Singleton</td><td>One shared instance</td><td>An API client, a QueryClient, a store, an analytics wrapper (an ES module is evaluated once)</td></tr>
<tr><td>Factory</td><td>Create objects without exposing construction logic</td><td><code>createStore()</code>, <code>createLogger(name)</code>, component factories</td></tr>
<tr><td>Observer / pub-sub</td><td>Subscribers are notified of changes</td><td>DOM events, EventEmitter, Redux subscribe, RxJS, <code>useSyncExternalStore</code></td></tr>
<tr><td>Strategy</td><td>Swap algorithms behind one interface</td><td>Payment providers, validation rules, sort comparators</td></tr>
<tr><td>Decorator / HOC</td><td>Wrap to add behaviour</td><td><code>withAuth(Component)</code>, logging or retry wrappers around fetch</td></tr>
<tr><td>Proxy</td><td>Control access to an object</td><td>Vue reactivity, caching or validating API clients</td></tr>
<tr><td>Facade</td><td>A simple API over complex subsystems</td><td>An <code>api.ts</code> hiding fetch, auth headers and retries</td></tr>
<tr><td>Mediator</td><td>Central coordination between components</td><td>A form controller, a chat room hub, an event bus</td></tr>
<tr><td>Command</td><td>Encapsulate actions as objects</td><td>Undo/redo stacks, Redux actions, keyboard shortcut maps</td></tr>
<tr><td>Dependency injection</td><td>Pass dependencies in instead of importing them</td><td>React context providers, passing a fetcher to a hook, testability</td></tr>
</tbody></table></div>
<pre><code>// Observer: a tiny store compatible with useSyncExternalStore
function createStore(initial) {
  let state = initial; const subs = new Set();
  return {
    get: () =&gt; state,
    set: (fn) =&gt; { state = fn(state); subs.forEach(s =&gt; s()); },
    subscribe: (s) =&gt; { subs.add(s); return () =&gt; subs.delete(s); },
  };
}
// Strategy
const shipping = { standard: w =&gt; 40 + w * 5, express: w =&gt; 99 + w * 9 };
const cost = (type, kg) =&gt; shipping[type](kg);</code></pre>
<p><b>Patterns are vocabulary, not goals.</b> In interviews, name the pattern you'd use, explain the trade-off, and show a small example. Avoid forcing class-heavy Gang of Four structures where a function or module is simpler.</p>`,
why:`<p>Machine coding and senior design rounds reward engineers who can name and apply patterns: a pub/sub event bus, a store with subscriptions, a strategy map instead of a giant if/else. Patterns also make codebases easier for teams to reason about.</p>`,
model:`<p>Patterns are <b>named recipes</b> chefs share so they don't re-describe a technique every time. "Use a pub/sub here" communicates a whole design in four words, just as "blanch the vegetables" does in a kitchen.</p>`,
play:{title:'Build a pub/sub event bus',sub:'Add a once() method, or make unsubscribe return a boolean.',h:90,html:`<p>Console below.</p>`,js:`function createBus() {
  const topics = new Map();
  return {
    on(t, fn) { (topics.get(t) || topics.set(t, new Set()).get(t)).add(fn); return () => topics.get(t).delete(fn); },
    emit(t, payload) { (topics.get(t) || []).forEach(fn => fn(payload)); }
  };
}
const bus = createBus();
const off = bus.on('cart:add', p => console.log('badge updates:', p.qty));
bus.on('cart:add', p => console.log('analytics:', p.sku));
bus.emit('cart:add', { sku: 'SHOE-42', qty: 1 });
off();
bus.emit('cart:add', { sku: 'SOCK-7', qty: 2 });`},
pitfalls:[['Singleton global state everywhere','Hidden coupling makes testing hard and leaks state between tests and SSR requests. Inject dependencies, and create per-request instances on the server.'],['Event bus spaghetti','Too many implicit events make flow untraceable. Prefer explicit props, state and stores for core data flow.'],['Over-engineering','A strategy class hierarchy where a plain object map of functions would do.'],['HOC wrapper hell','Deeply nested HOCs obscure props and refs. Hooks usually replace them.']],
iq:[['Implement an EventEmitter with on, off, once and emit.',`<p>Use a Map of event name to a Set of listeners. on adds and returns an unsubscribe function; off deletes; once wraps the listener in a function that removes itself before calling the original (keep a reference so off works with the original too); emit iterates over a copy of the listeners so ones removed mid-emit don't break the loop. Discuss error isolation and memory cleanup.</p>`],['Where do you see the observer pattern in React and the browser?',`<p>DOM addEventListener; MutationObserver, IntersectionObserver and ResizeObserver; Redux store.subscribe; React's useSyncExternalStore subscribing components to external stores; TanStack Query's QueryObserver; RxJS observables; WebSocket message handlers.</p>`],['How would you avoid a long if/else or switch for payment methods?',`<p>The strategy pattern: a map from method to handler object (validate, pay, refund) behind a shared interface. Adding a method means adding an entry, not editing the conditional (open/closed principle). Combine with a factory that picks the strategy by config.</p>`],['Singleton in JavaScript: how and when?',`<p>An ES module exporting an instance is a singleton per bundle (module evaluation is cached). Use it for genuinely global resources: an API client, a logger, a QueryClient in the browser. On the server (SSR), create per-request instances so user data isn't shared across requests.</p>`]],
take:['Patterns are shared vocabulary; name them and their trade-offs.','Observer and pub-sub underpin events, stores and useSyncExternalStore.','Strategy maps replace growing conditionals.','ES modules are natural singletons; avoid shared singletons on the server.','Prefer functions and composition over class-heavy patterns.'],
check:[{q:'Which pattern best describes Redux’s store.subscribe?',o:['Factory','Observer','Strategy','Command'],a:1,e:'Subscribers are notified whenever state changes.'},{q:'Why are singletons risky in SSR?',o:['They are slow','State can leak between different users’ requests','They break imports','They can’t be tested'],a:1,e:'A module-level instance lives across requests on the server.'}],
cards:[['Observer vs pub-sub','Observer: subject knows its observers. Pub-sub: a broker decouples publishers and subscribers.'],['Strategy pattern','Interchangeable algorithms behind one interface, often an object map.'],['Facade example','An api.ts hiding fetch, headers, retries and errors.'],['Natural singleton in JS','An ES module exporting an instance.']]};

EXTJS['js-impl']={
why:`<p>Machine coding and JavaScript rounds very often ask you to implement a built-in or utility from scratch: polyfills for map, reduce, bind and Promise.all; debounce and throttle; deep clone; flatten; get by path; curry; memoize; an event emitter. They test closures, this, async and edge-case thinking in one go.</p>`,
model:`<p>Approach every implementation the same way: <b>(1)</b> state the contract (inputs, outputs, edge cases), <b>(2)</b> write the happy path, <b>(3)</b> handle edge cases (empty input, this binding, errors, ordering), <b>(4)</b> talk through complexity and tests. Interviewers grade the process as much as the code.</p>`,
play:{title:'Polyfill workbench',sub:'Implement or tweak the polyfills and run the checks.',h:90,html:`<p>Console below.</p>`,js:`Array.prototype.myMap = function (fn, thisArg) {
  const out = new Array(this.length);
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = fn.call(thisArg, this[i], i, this);
  return out;
};
Array.prototype.myReduce = function (fn, ...init) {
  let i = 0, acc;
  if (init.length) acc = init[0];
  else { while (i < this.length && !(i in this)) i++; if (i >= this.length) throw new TypeError('Reduce of empty array with no initial value'); acc = this[i++]; }
  for (; i < this.length; i++) if (i in this) acc = fn(acc, this[i], i, this);
  return acc;
};
const get = (obj, path, def) => path.split(/[.[\\]]+/).filter(Boolean).reduce((o, k) => o == null ? undefined : o[k], obj) ?? def;
console.log([1, 2, 3].myMap(x => x * 2), [1, 2, 3].myReduce((a, b) => a + b));
try { [].myReduce((a, b) => a + b); } catch (e) { console.log(e.message); }
console.log(get({ a: { b: [{ c: 42 }] } }, 'a.b[0].c'), get({}, 'x.y', 'fallback'));`},
pitfalls:[['Ignoring sparse arrays','Built-ins skip holes; a naive polyfill calls the callback for them.'],['reduce without an initial value','Must start from the first present element and throw on an empty array.'],['debounce losing this and arguments','Use a regular function wrapper and fn.apply(this, args).'],['Promise.all ordering','Store results by index, not push order, and resolve immediately for an empty input.']],
iq:[['Implement Promise.all. What edge cases matter?',`<p>Return a new Promise; wrap each input with Promise.resolve (inputs may be plain values); store results by index; count completions; resolve when the count reaches the length; reject on the first rejection. Edge cases: empty input resolves to [] immediately; the input can be any iterable (convert with Array.from); the order of results matches the input, not completion time.</p>`],['Implement debounce with leading and trailing options and cancel.',`<p>Keep a timer in a closure. On each call: if leading and no timer is active, invoke immediately; clear and reset the timer; on timeout, invoke the trailing call if enabled and one is pending. Preserve this and arguments with apply. Expose cancel (clearTimeout and reset state) and flush.</p>`],['Implement a memoize function. What are its risks?',`<p>Cache results in a Map keyed by the argument, or a serialised key for multiple arguments. Risks: unbounded memory (add LRU or TTL), key collisions when serialising objects, stale results if the function isn't pure, and object arguments needing a WeakMap. React's useMemo and reselect are bounded, single-entry memoisers.</p>`],['Flatten a nested object into dot paths.',`<p>Recurse with a prefix: for each own key, if the value is a plain object (not null or an array, unless you want indices), recurse with prefix + key + "."; otherwise assign result[prefix + key] = value. Discuss arrays, empty objects and cycles (track visited objects in a WeakSet).</p>`],['Implement Array.prototype.flat with depth.',`<p>Use reduce with recursion: for each element, if it's an array and depth > 0, concat the recursive flat with depth − 1; otherwise push the element. An iterative version uses an explicit stack of [value, depth] to avoid recursion limits. Skip holes like the built-in.</p>`]],
take:['State the contract and edge cases before coding.','Polyfills must preserve this, indices, holes and error behaviour.','Promise.all: by-index results, empty input, first rejection wins.','debounce and throttle: closures, apply, cancel.','Memoize with bounded caches.'],
check:[{q:'Promise.all([]) resolves to…',o:['Never resolves','[] immediately','undefined','Rejects'],a:1,e:'An empty iterable resolves to an empty array.'},{q:'Why use fn.apply(this, args) in debounce?',o:['Speed','To preserve the caller’s this and arguments','To prevent errors','To cancel timers'],a:1,e:'The wrapped function must behave like the original when used as a method.'}],
cards:[['Promise.all edge cases','Empty input, non-promise values, results in order, first rejection.'],['reduce with no initial value','Starts from the first element; throws on an empty array.'],['Memoize risk','Unbounded cache growth.'],['Interview process for implementations','Contract, happy path, edge cases, complexity and tests.']]};

EXTJS['js-output']={id:'js-output',h:'Predict the output: interview snippets',
body:`<p>Output-based questions are a staple of JavaScript rounds. Read each snippet, say the output out loud with a reason, then open the answer.</p>
<h3>Hoisting and scope</h3>
<details class="iq"><summary><code>console.log(a); var a = 1; console.log(b); let b = 2;</code></summary><div class="prose"><p><b>undefined</b>, then <b>ReferenceError</b>. var is hoisted as undefined; let b is in the TDZ.</p></div></details>
<details class="iq"><summary><code>var x = 1; function f() { console.log(x); var x = 2; } f();</code></summary><div class="prose"><p><b>undefined</b>. The inner var x is hoisted within f and shadows the outer x.</p></div></details>
<details class="iq"><summary><code>foo(); bar(); function foo() { console.log('foo'); } var bar = () =&gt; console.log('bar');</code></summary><div class="prose"><p><b>"foo"</b>, then <b>TypeError: bar is not a function</b>. The function declaration is hoisted; bar is undefined at that point.</p></div></details>
<h3>Closures</h3>
<details class="iq"><summary><code>for (var i = 0; i &lt; 3; i++) setTimeout(() =&gt; console.log(i), 0);</code></summary><div class="prose"><p><b>3 3 3</b>. One shared var binding. With let: 0 1 2.</p></div></details>
<details class="iq"><summary><code>const fns = []; for (let i = 0; i &lt; 3; i++) fns.push(() =&gt; i); console.log(fns.map(f =&gt; f()));</code></summary><div class="prose"><p><b>[0, 1, 2]</b>. let creates a binding per iteration.</p></div></details>
<h3>this</h3>
<details class="iq"><summary><code>const o = { n: 1, a() { return this.n; }, b: () =&gt; this?.n }; const { a } = o; console.log(o.a(), o.b(), a());</code></summary><div class="prose"><p>In a module: <b>1 undefined</b>, then <b>TypeError</b> (this is undefined in the detached call). In a sloppy-mode script, a() would read window.n, giving undefined.</p></div></details>
<details class="iq"><summary><code>const obj = { name: 'A', greet() { setTimeout(function () { console.log(this?.name); }); } }; obj.greet();</code></summary><div class="prose"><p><b>undefined</b> (or window.name in a sloppy script). A regular function callback loses this; an arrow function would log "A".</p></div></details>
<h3>Event loop</h3>
<details class="iq"><summary><code>setTimeout(() =&gt; console.log(1)); Promise.resolve().then(() =&gt; console.log(2)); queueMicrotask(() =&gt; console.log(3)); console.log(4);</code></summary><div class="prose"><p><b>4 2 3 1</b>. Synchronous code first, microtasks in order, then the timer.</p></div></details>
<details class="iq"><summary><code>async function f() { console.log(1); await null; console.log(2); } f(); console.log(3);</code></summary><div class="prose"><p><b>1 3 2</b>. Everything before the first await runs synchronously.</p></div></details>
<details class="iq"><summary><code>Promise.resolve(1).then(x =&gt; { throw x + 1; }).catch(x =&gt; x + 1).then(console.log);</code></summary><div class="prose"><p><b>3</b>. The throw rejects with 2, catch recovers and returns 3, and the next then logs it.</p></div></details>
<h3>Types and objects</h3>
<details class="iq"><summary><code>console.log([] == ![], '2' + 2 * '2', null + 1, undefined + 1);</code></summary><div class="prose"><p><b>true "24" 1 NaN</b>. ![] is false, and [] == false is true through numeric conversion; 2 * '2' is 4, then '2' + 4 is "24"; null becomes 0; undefined becomes NaN.</p></div></details>
<details class="iq"><summary><code>const a = {}; const b = { k: 1 }; const c = { k: 2 }; a[b] = 'b'; a[c] = 'c'; console.log(a[b]);</code></summary><div class="prose"><p><b>"c"</b>. Object keys become strings: both b and c turn into "[object Object]", so the second write overwrites the first. A Map would keep them separate.</p></div></details>
<details class="iq"><summary><code>const arr = [1, 2, 3]; arr[10] = 11; console.log(arr.length, arr.filter(x =&gt; x === undefined).length);</code></summary><div class="prose"><p><b>11 0</b>. The array has holes; filter skips holes, so no undefined values are found.</p></div></details>
<details class="iq"><summary><code>console.log(typeof typeof 1, [1, 2, 3].map(parseInt));</code></summary><div class="prose"><p><b>"string"</b> and <b>[1, NaN, NaN]</b>. map passes (value, index): parseInt(2, 1) and parseInt(3, 2) are invalid radix conversions.</p></div></details>
<details class="iq"><summary><code>let x = { v: 1 }; let y = x; x = { v: 2 }; console.log(y.v);</code></summary><div class="prose"><p><b>1</b>. y still points at the original object; reassigning x doesn't affect it.</p></div></details>`,
why:`<p>Many Indian service and product company interviews start with five to ten "what does this print?" snippets. They're quick to ask and reveal whether you truly understand hoisting, closures, this, the event loop and coercion. Practicing them turns lessons into instant recall.</p>`,
model:`<p>For every snippet, run the code <b>like the engine</b>: first the creation phase (what's hoisted, and with what value), then line by line, tracking the call stack and the two queues. Say each step out loud. This turns guessing into reasoning, which is what interviewers want to hear.</p>`,
pitfalls:[['Answering without the "why"','A correct output with no reasoning scores poorly. Name the rule: TDZ, microtask, default binding.'],['Forgetting module vs script differences','this at the top level and in detached calls differs between ES modules (strict) and sloppy scripts. State your assumption.'],['Mixing up array holes and undefined','Holes are skipped by forEach, map and filter; undefined values aren’t.'],['Rushing event loop puzzles','List the sync, microtask and task queues explicitly before answering.']],
iq:[['How do you approach an output-based question you’re unsure about?',`<p>State assumptions (module or script, strict or not), simulate the creation phase (hoisting), then execute line by line, keeping a small table of the call stack, microtasks and tasks. Explain each transition. If still unsure, give your best answer with the rule you're applying; partial credit for correct reasoning is common.</p>`]],
take:['Simulate hoisting first, then execution.','Track the sync, microtask and task queues on paper for async puzzles.','Always say why, naming the rule.','State whether you assume a module or a script.'],
check:[{q:'console.log(1 < 2 < 3, 3 > 2 > 1)',o:['true true','true false','false true','false false'],a:1,e:'3 > 2 is true, and true > 1 is 1 > 1, which is false.'},{q:'[..."👍"].length',o:['1','2','4','Error'],a:0,e:'Spread iterates by code point; .length on the string itself would be 2 (UTF-16 code units).'}],
cards:[['[1,2,3].map(parseInt)','[1, NaN, NaN]'],['typeof typeof 1','"string"'],['Object keys from objects','Become "[object Object]", so they collide; use Map.'],['[] == ![]','true']]};

const JSM=M.find(m=>m.id==='js');
['js-asyncpat','js-modules','js-memory','js-patterns','js-output'].forEach(id=>{const s=EXTJS[id];JSM.secs.push(Object.assign({k:''},s));});
for(const id in EXTJS){const x=JSM.secs.find(s=>s.id===id);if(x)Object.assign(x,EXTJS[id]);}
JSM.meta='Core, async, modules, memory, patterns, output';
JSM.lead='Everything JavaScript interviews test: types and coercion, scope and closures, this and prototypes, the event loop, promises and async patterns, modules, memory, design patterns, implementations, and predict-the-output practice.';
JSM.quiz=JSM.quiz.concat([
{q:'Which statement about ES module imports is true?',o:['They are copies of values','They are live, read-only bindings','They can be reassigned','They load synchronously in browsers'],a:1,e:'Importers see the exporter’s updates but can’t assign to them.'},
{q:'A component adds a window resize listener in useEffect with no cleanup. Result after mounting it 50 times?',o:['One listener','50 listeners: a leak and repeated work','Browser removes them','React removes them'],a:1,e:'Each mount adds a listener; without cleanup they accumulate and keep closures alive.'},
{q:'Best way to limit 1,000 uploads to 5 at a time?',o:['Promise.all on all','A promise pool with 5 workers','setTimeout between each','Promise.race'],a:1,e:'A pool runs at most N tasks concurrently.'},
{q:'const a = {}; a[{}] = 1; a[{x:1}] = 2; Object.keys(a).length is…',o:['2','1','0','Error'],a:1,e:'Both keys stringify to "[object Object]".'},
{q:'Which pattern replaces a growing switch over payment providers?',o:['Singleton','Strategy','Facade','Command'],a:1,e:'A map of interchangeable strategies behind one interface.'},
{q:'Promise.resolve().then(()=>console.log("a")); setTimeout(()=>console.log("b")); console.log("c"); prints…',o:['a b c','c a b','c b a','a c b'],a:1,e:'Sync first, then the microtask, then the task.'}]);
