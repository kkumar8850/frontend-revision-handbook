// Coding practice problems. The runner is in coding.js and the pages are in coding_pages.js.
// lv: e (easy), m (medium), h (hard). les: related lessons. fn: the name the tests call.
// JS and TS tests are async function bodies that get t (t.eq, t.ok, t.sleep, t.rejects).
// TS type tests (types) are checked by the compiler; each must compile without errors.
// Python tests are statements, usually assert. SQL problems compare the reader's result with the solution's
// on the sample data (db) and on a hidden second data set (db2).
const PR_LANG={js:'JavaScript',ts:'TypeScript',py:'Python',java:'Java',sql:'SQL'};
const PR_LV={e:'Easy',m:'Medium',h:'Hard'};
const PR_GROUPS=[['dsa','DSA: arrays and strings','Hash maps, two pointers, sliding windows, prefix sums and stacks.'],['dsa-s','DSA: searching, sorting and recursion','Binary search, merge sort, quickselect, intervals and memoization.'],['dsa-l','DSA: linked lists, stacks and queues','Reversal, fast and slow pointers, monotonic stacks and deques.'],['dsa-t','DSA: trees, tries and graphs','Traversals, BSTs, prefix trees, islands, shortest paths and topological sort.'],['dsa-h','DSA: greedy, heaps and bits','One safe choice at a time, the smallest item on top, and XOR.'],['dsa-b','DSA: backtracking','Every subset, permutation, combination and path, with one template.'],['dsa-d','DSA: dynamic programming','From a recursion to a table: 1D, grids, knapsack and subsequences.'],['fe','Frontend classics','The utilities interviewers ask you to write from scratch.'],['ts','TypeScript','Generics, mapped types and conditional types, checked by the real compiler.'],['py','Python','Text, nested data, generators and decorators.'],['sql','SQL','Joins, grouping and window functions on small tables.']];
const PROBS=[
// ---------- Frontend classics (JavaScript) ----------
{id:'debounce',lang:'js',g:'fe',lv:'m',les:['js-impl','js-asyncpat'],t:'Debounce',fn:'debounce',
d:'Write debounce in JavaScript and run it against tests in your browser: delay a call until the input goes quiet, keep the last arguments and this.',
q:`<p>Write <code>debounce(fn, wait)</code>. It returns a new function that delays calling <code>fn</code> until <code>wait</code> milliseconds have passed since the last call.</p>
<ul><li>Only the last call in a burst runs, with that call's arguments.</li><li>Keep <code>this</code> from the call.</li></ul>
<pre>const save = debounce(text => console.log('saved', text), 300);
save('a'); save('ab'); save('abc');
// 300 ms after the last call: saved abc</pre>`,
start:`function debounce(fn, wait) {
  // your code
}
`,
tests:[{n:'A burst of calls runs fn once, with the last arguments',ex:1,c:`let n=0,last;const f=debounce(x=>{n++;last=x;},40);f(1);f(2);f(3);t.eq(n,0,'fn should not run straight away');await t.sleep(90);t.eq(n,1,'fn should run once');t.eq(last,3,'fn should get the last arguments');`},
{n:'Calls far apart each run',c:`let n=0;const f=debounce(()=>n++,20);f();await t.sleep(50);f();await t.sleep(50);t.eq(n,2);`},
{n:'Each new call restarts the wait',c:`let n=0;const f=debounce(()=>n++,40);f();await t.sleep(25);f();await t.sleep(25);t.eq(n,0,'the second call should restart the timer');await t.sleep(40);t.eq(n,1);`},
{n:'Keeps this',c:`let got;const o={v:7,m:debounce(function(){got=this&&this.v;},20)};o.m();await t.sleep(50);t.eq(got,7);`}],
hints:['Keep a timer id in a closure, outside the returned function.','On every call, clear the old timer with clearTimeout and start a new one.','Use a regular function (not an arrow) for the returned function, and call fn.apply(this, args) inside the timer.'],
sol:`function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}
`,why:'<p>The timer lives in the closure, so every call can cancel the one before it. The arrow function inside setTimeout keeps the <code>this</code> of the returned function.</p>'},

{id:'throttle',lang:'js',g:'fe',lv:'m',les:['js-impl','js-asyncpat'],t:'Throttle',fn:'throttle',
d:'Write throttle in JavaScript with tests you run in the browser: run a function at most once per time window, starting with the first call.',
q:`<p>Write <code>throttle(fn, wait)</code>. The returned function runs <code>fn</code> at most once every <code>wait</code> milliseconds.</p>
<ul><li>The first call runs straight away.</li><li>Calls during the next <code>wait</code> ms are ignored.</li><li>Pass on the arguments and <code>this</code>.</li></ul>
<pre>const onScroll = throttle(() => console.log('scroll'), 100);
// scrolling fires 30 events in 100 ms: 'scroll' prints once</pre>`,
start:`function throttle(fn, wait) {
  // your code
}
`,
tests:[{n:'The first call runs straight away, the rest of the window is ignored',ex:1,c:`let n=0;const f=throttle(()=>n++,50);f();f();f();t.eq(n,1);`},
{n:'Runs again after the window',c:`let n=0;const f=throttle(()=>n++,40);f();await t.sleep(60);f();f();t.eq(n,2);`},
{n:'Passes arguments and this',c:`let got;const o={v:3,m:throttle(function(a,b){got=[this.v,a,b];},30)};o.m(1,2);t.eq(got,[3,1,2]);`}],
hints:['Remember when fn last ran, or keep a flag that says you are waiting.','If the window is still open, return without calling fn.'],
sol:`function throttle(fn, wait) {
  let last = -Infinity;
  return function (...args) {
    const now = Date.now();
    if (now - last < wait) return;
    last = now;
    fn.apply(this, args);
  };
}
`,why:'<p>Storing the time of the last run is enough. Starting at <code>-Infinity</code> lets the very first call through.</p>'},

{id:'deep-clone',lang:'js',g:'fe',lv:'m',les:['js-values','js-impl'],t:'Deep clone',fn:'deepClone',
d:'Write a deep clone in JavaScript that copies nested objects, arrays and Dates and survives circular references. Run tests in your browser.',
q:`<p>Write <code>deepClone(value)</code> that returns a deep copy.</p>
<ul><li>Copy plain objects and arrays at every level.</li><li>Copy <code>Date</code> objects as new dates.</li><li>Return primitives as they are.</li><li>Handle circular references: if an object points back to itself, so should the copy.</li></ul>
<pre>const a = { n: 1, list: [1, { x: 2 }] };
const b = deepClone(a);
b.list[1].x = 99;
a.list[1].x; // 2</pre>`,
start:`function deepClone(value) {
  // your code
}
`,
tests:[{n:'Copies nested objects and arrays',ex:1,c:`const a={n:1,list:[1,{x:2}]};const b=deepClone(a);t.eq(b,a);t.ok(b!==a&&b.list!==a.list&&b.list[1]!==a.list[1],'nested objects should be new objects');`},
{n:'Returns primitives as they are',c:`t.eq(deepClone(5),5);t.eq(deepClone('hi'),'hi');t.eq(deepClone(null),null);`},
{n:'Copies Dates',c:`const d=new Date(2020,1,2);const c=deepClone({d});t.ok(c.d instanceof Date,'should be a Date');t.ok(c.d!==d,'should be a new Date');t.eq(c.d.getTime(),d.getTime());`},
{n:'Handles circular references',c:`const a={name:'a'};a.self=a;const c=deepClone(a);t.ok(c!==a,'should be a copy');t.ok(c.self===c,'the copy should point to itself');`}],
hints:['Recursion handles the nesting: clone each key or item with deepClone.','For circular references, keep a Map from each original object to its copy. Check it before you copy.','Put the new object in the Map before you copy its children.'],
sol:`function deepClone(value, seen = new Map()) {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value);
  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}
`,why:'<p>The Map remembers every object already copied, so a loop back to an earlier object reuses its copy instead of recursing forever. <code>structuredClone</code> does this natively, but interviewers want to see it built.</p>'},

{id:'promise-all',lang:'js',g:'fe',lv:'m',les:['js-async'],t:'Promise.all',fn:'promiseAll',
d:'Write your own Promise.all in JavaScript: keep results in order, accept plain values and reject on the first failure. Tests run in your browser.',
q:`<p>Write <code>promiseAll(items)</code>, which works like <code>Promise.all</code>.</p>
<ul><li>Resolve with an array of results in the same order as <code>items</code>, not the order they finish.</li><li>Items may be plain values as well as promises.</li><li>Reject as soon as any item rejects.</li><li>An empty array resolves to <code>[]</code>.</li></ul>`,
start:`function promiseAll(items) {
  // your code
}
`,
tests:[{n:'Keeps the original order',ex:1,c:`const r=await promiseAll([new Promise(ok=>setTimeout(()=>ok('a'),30)),'b',Promise.resolve('c')]);t.eq(r,['a','b','c']);`},
{n:'An empty array resolves to []',c:`t.eq(await promiseAll([]),[]);`},
{n:'Rejects with the first error',c:`await t.rejects(promiseAll([Promise.resolve(1),Promise.reject(new Error('boom')),new Promise(()=>{})]),'boom');`},
{n:'Returns a promise',c:`const p=promiseAll([1]);t.ok(p&&typeof p.then==='function','should return a promise');t.eq(await p,[1]);`}],
hints:['Return new Promise((resolve, reject) => ...).','Wrap each item in Promise.resolve so plain values work too.','Count finished items. Write each result to results[i], and resolve when the count reaches the length.'],
sol:`function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    let done = 0;
    if (items.length === 0) return resolve(results);
    items.forEach((item, i) => {
      Promise.resolve(item).then(value => {
        results[i] = value;
        done++;
        if (done === items.length) resolve(results);
      }, reject);
    });
  });
}
`,why:'<p>Writing to <code>results[i]</code> keeps the order, and a counter (not <code>results.length</code>) tells you when everything has finished, because an array with a gap still has a length.</p>'},

{id:'flatten',lang:'js',g:'fe',lv:'e',les:['js-objects','js-impl'],t:'Flatten an array',fn:'flatten',
d:'Write flatten in JavaScript to flatten nested arrays to any depth without Array.prototype.flat. Practice with tests in your browser.',
q:`<p>Write <code>flatten(arr, depth = Infinity)</code> without using <code>Array.prototype.flat</code>.</p>
<pre>flatten([1, [2, [3, [4]]]]);     // [1, 2, 3, 4]
flatten([1, [2, [3, [4]]]], 1);  // [1, 2, [3, [4]]]</pre>`,
start:`function flatten(arr, depth = Infinity) {
  // your code
}
`,
tests:[{n:'Flattens every level by default',ex:1,c:`t.eq(flatten([1,[2,[3,[4]]]]),[1,2,3,4]);`},
{n:'Stops at the given depth',ex:1,c:`t.eq(flatten([1,[2,[3,[4]]]],1),[1,2,[3,[4]]]);`},
{n:'Depth 0 returns a copy',c:`const a=[1,[2]];const r=flatten(a,0);t.eq(r,[1,[2]]);t.ok(r!==a,'should be a new array');`},
{n:'Does not use flat',c:`const f=Array.prototype.flat;Array.prototype.flat=()=>{throw new Error('flat is not allowed');};try{t.eq(flatten([[1],[[2]]]),[1,2]);}finally{Array.prototype.flat=f;}`}],
hints:['Loop over the items. Push plain items into the result.','When an item is an array and depth is above 0, push the items of flatten(item, depth - 1).'],
sol:`function flatten(arr, depth = Infinity) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) out.push(...flatten(item, depth - 1));
    else out.push(item);
  }
  return out;
}
`,why:'<p>Each level of recursion uses up one unit of depth. With a very deep array, a loop with your own stack avoids running out of call stack.</p>'},

{id:'curry',lang:'js',g:'fe',lv:'m',les:['js-funcs','js-scope'],t:'Curry',fn:'curry',
d:'Write curry in JavaScript so a function can take its arguments one or more at a time. Check your answer with tests in the browser.',
q:`<p>Write <code>curry(fn)</code>. The curried function collects arguments until it has as many as <code>fn.length</code>, then calls <code>fn</code>.</p>
<pre>const add = curry((a, b, c) => a + b + c);
add(1)(2)(3);  // 6
add(1, 2)(3);  // 6
add(1)(2, 3);  // 6</pre>`,
start:`function curry(fn) {
  // your code
}
`,
tests:[{n:'One argument at a time',ex:1,c:`const add=curry((a,b,c)=>a+b+c);t.eq(add(1)(2)(3),6);`},
{n:'Several arguments at a time',c:`const add=curry((a,b,c)=>a+b+c);t.eq(add(1,2)(3),6);t.eq(add(1)(2,3),6);t.eq(add(1,2,3),6);`},
{n:'Partial calls can be reused',c:`const add=curry((a,b)=>a+b);const add5=add(5);t.eq(add5(1),6);t.eq(add5(2),7);`}],
hints:['Return a function that takes ...args.','If args.length >= fn.length, call fn. Otherwise return a function that waits for more arguments and calls again with both lists joined.'],
sol:`function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn(...args);
    return (...more) => curried(...args, ...more);
  };
}
`,why:'<p>Each partial call returns a new closure holding the arguments so far, which is why <code>add5</code> can be reused without the calls affecting each other.</p>'},

{id:'memoize',lang:'js',g:'fe',lv:'e',les:['js-scope','js-impl'],t:'Memoize',fn:'memoize',
d:'Write memoize in JavaScript to cache results by arguments and skip repeat work. Practice with tests that run in your browser.',
q:`<p>Write <code>memoize(fn)</code>. It returns a function that caches results, so calling it again with the same arguments returns the cached value without calling <code>fn</code>.</p>
<p>Use <code>JSON.stringify(args)</code> as the cache key.</p>`,
start:`function memoize(fn) {
  // your code
}
`,
tests:[{n:'Same arguments call fn once',ex:1,c:`let n=0;const sq=memoize(x=>{n++;return x*x;});t.eq(sq(4),16);t.eq(sq(4),16);t.eq(n,1);`},
{n:'Different arguments are cached separately',c:`let n=0;const add=memoize((a,b)=>{n++;return a+b;});add(1,2);add(2,1);add(1,2);t.eq(n,2);`},
{n:'Caches falsy results too',c:`let n=0;const z=memoize(()=>{n++;return 0;});z();z();t.eq(n,1,'0 should be cached as well');`}],
hints:['Keep a Map in the closure.','Check map.has(key), not the value, so cached 0, false or undefined still count.'],
sol:`function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn.apply(this, args));
    return cache.get(key);
  };
}
`,why:'<p><code>has</code> is the check that matters: <code>if (cache.get(key))</code> would call <code>fn</code> again for every falsy result.</p>'},

{id:'once',lang:'js',g:'fe',lv:'e',les:['js-scope'],t:'Once',fn:'once',
d:'Write once in JavaScript: run a function a single time and return the first result on every later call. Tests run in your browser.',
q:`<p>Write <code>once(fn)</code>. The returned function calls <code>fn</code> the first time only. Later calls return the first result.</p>
<pre>const init = once(() => { console.log('setup'); return 42; });
init(); // logs 'setup', returns 42
init(); // returns 42, logs nothing</pre>`,
start:`function once(fn) {
  // your code
}
`,
tests:[{n:'Calls fn only once',ex:1,c:`let n=0;const f=once(()=>++n);f();f();f();t.eq(n,1);`},
{n:'Returns the first result every time',c:`let n=0;const f=once(x=>x*2+(n++));t.eq(f(5),10);t.eq(f(100),10);`},
{n:'Passes arguments and this',c:`const o={v:2,m:once(function(a){return this.v+a;})};t.eq(o.m(3),5);`}],
hints:['Keep a done flag and the result in the closure.'],
sol:`function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) {
      done = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}
`,why:'<p>A flag is safer than checking <code>result</code>, because the first result might be <code>undefined</code>.</p>'},

{id:'event-emitter',lang:'js',g:'fe',lv:'m',les:['js-patterns','nd-async'],t:'Event emitter',fn:'EventEmitter',
d:'Build an EventEmitter class in JavaScript with on, off, once and emit, then run tests in your browser to check it.',
q:`<p>Write a class <code>EventEmitter</code> with:</p>
<ul><li><code>on(event, listener)</code> adds a listener.</li><li><code>off(event, listener)</code> removes it.</li><li><code>once(event, listener)</code> adds a listener that runs one time.</li><li><code>emit(event, ...args)</code> calls the listeners in the order they were added and returns <code>true</code> if there were any, otherwise <code>false</code>.</li></ul>`,
start:`class EventEmitter {
  // your code
}
`,
tests:[{n:'on and emit',ex:1,c:`const e=new EventEmitter();const got=[];e.on('x',(a,b)=>got.push(a+b));t.eq(e.emit('x',1,2),true);t.eq(got,[3]);`},
{n:'emit returns false with no listeners',c:`t.eq(new EventEmitter().emit('nothing'),false);`},
{n:'off removes a listener',c:`const e=new EventEmitter();let n=0;const f=()=>n++;e.on('x',f);e.off('x',f);e.emit('x');t.eq(n,0);`},
{n:'once runs one time',c:`const e=new EventEmitter();let n=0;e.once('x',()=>n++);e.emit('x');e.emit('x');t.eq(n,1);`},
{n:'Listeners run in order',c:`const e=new EventEmitter();const o=[];e.on('x',()=>o.push(1));e.on('x',()=>o.push(2));e.emit('x');t.eq(o,[1,2]);`},
{n:'A listener removed during emit does not break the others',c:`const e=new EventEmitter();const o=[];const a=()=>{o.push('a');e.off('x',a);};e.on('x',a);e.on('x',()=>o.push('b'));e.emit('x');e.emit('x');t.eq(o,['a','b','b']);`}],
hints:['Store a Map from event name to an array of listeners.','For once, wrap the listener in a function that removes itself and then calls the original.','In emit, loop over a copy of the array, so a listener removing itself does not skip the next one.'],
sol:`class EventEmitter {
  constructor() { this.events = new Map(); }
  on(event, listener) {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event).push(listener);
    return this;
  }
  off(event, listener) {
    const list = this.events.get(event);
    if (list) this.events.set(event, list.filter(l => l !== listener && l.original !== listener));
    return this;
  }
  once(event, listener) {
    const wrapper = (...args) => { this.off(event, wrapper); listener(...args); };
    wrapper.original = listener;
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const list = this.events.get(event);
    if (!list || list.length === 0) return false;
    [...list].forEach(l => l(...args));
    return true;
  }
}
`,why:'<p>Copying the list before looping is the detail interviewers look for. Keeping <code>original</code> on the wrapper lets <code>off</code> remove a <code>once</code> listener by the function you passed in.</p>'},

{id:'deep-equal',lang:'js',g:'fe',lv:'m',les:['js-values','js-types'],t:'Deep equal',fn:'deepEqual',
d:'Write deepEqual in JavaScript to compare nested objects and arrays by value, with NaN treated as equal. Run the tests in your browser.',
q:`<p>Write <code>deepEqual(a, b)</code> that returns <code>true</code> when two values have the same structure and values.</p>
<ul><li>Primitives are compared with <code>===</code>, except that <code>NaN</code> equals <code>NaN</code>.</li><li>Plain objects need the same keys with deeply equal values.</li><li>Arrays need the same length and items. An array never equals a plain object.</li></ul>`,
start:`function deepEqual(a, b) {
  // your code
}
`,
tests:[{n:'Nested objects and arrays',ex:1,c:`t.eq(deepEqual({a:[1,{b:2}]},{a:[1,{b:2}]}),true);t.eq(deepEqual({a:[1,{b:2}]},{a:[1,{b:3}]}),false);`},
{n:'Primitives and NaN',c:`t.eq(deepEqual(1,1),true);t.eq(deepEqual(1,'1'),false);t.eq(deepEqual(NaN,NaN),true);t.eq(deepEqual(null,undefined),false);`},
{n:'Different keys',c:`t.eq(deepEqual({a:1},{a:1,b:2}),false);t.eq(deepEqual({a:1,b:2},{a:1}),false);t.eq(deepEqual({a:undefined},{b:undefined}),false);`},
{n:'Array versus object',c:`t.eq(deepEqual([1,2],{0:1,1:2}),false);t.eq(deepEqual([],{}),false);`},
{n:'null versus object',c:`t.eq(deepEqual(null,{}),false);t.eq(deepEqual({},null),false);`}],
hints:['Handle the easy cases first: Object.is(a, b) covers equal primitives and NaN.','If either value is not an object, or is null, they are not equal.','Check Array.isArray for both, then compare the key lists and recurse into each key.'],
sol:`function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
}
`,why:'<p><code>Object.is</code> treats <code>NaN</code> as equal to itself. Checking that each key exists in <code>b</code> catches <code>{a: undefined}</code> against <code>{b: undefined}</code>.</p>'},

{id:'get-path',lang:'js',g:'fe',lv:'e',les:['js-objects'],t:'Get a value by path',fn:'get',
d:'Write lodash-style get in JavaScript: read a nested value from a path like a.b[0].c with a default. Tests run in your browser.',
q:`<p>Write <code>get(obj, path, defaultValue)</code> like lodash's <code>get</code>.</p>
<ul><li><code>path</code> is a string such as <code>'a.b[0].c'</code> or an array such as <code>['a', 'b', '0', 'c']</code>.</li><li>Return <code>defaultValue</code> when any step is missing or the result is <code>undefined</code>.</li></ul>
<pre>const o = { a: { b: [{ c: 3 }] } };
get(o, 'a.b[0].c');     // 3
get(o, 'a.x.y', 'none'); // 'none'</pre>`,
start:`function get(obj, path, defaultValue) {
  // your code
}
`,
tests:[{n:'Dots and brackets',ex:1,c:`const o={a:{b:[{c:3}]}};t.eq(get(o,'a.b[0].c'),3);`},
{n:'Default for a missing path',ex:1,c:`t.eq(get({a:{}},'a.x.y','none'),'none');`},
{n:'Array path',c:`t.eq(get({a:{b:[{c:3}]}},['a','b','0','c']),3);`},
{n:'Falsy values are returned, not the default',c:`t.eq(get({a:{b:0}},'a.b',5),0);t.eq(get({a:{b:null}},'a.b',5),null);`},
{n:'Missing object',c:`t.eq(get(null,'a',1),1);t.eq(get(undefined,'a.b'),undefined);`}],
hints:['Turn a string path into keys: replace [0] with .0, then split on dots.','Walk the keys, stopping when the current value is null or undefined.'],
sol:`function get(obj, path, defaultValue) {
  const keys = Array.isArray(path) ? path : path.replace(/\\[(\\w+)\\]/g, '.$1').split('.').filter(Boolean);
  let cur = obj;
  for (const key of keys) {
    if (cur == null) return defaultValue;
    cur = cur[key];
  }
  return cur === undefined ? defaultValue : cur;
}
`,why:'<p>Only <code>undefined</code> falls back to the default, so <code>0</code> and <code>null</code> come back as they are. This matches lodash.</p>'},

{id:'compose',lang:'js',g:'fe',lv:'e',les:['js-funcs'],t:'Compose functions',fn:'compose',
d:'Write compose in JavaScript to combine functions right to left, and check it with tests that run in your browser.',
q:`<p>Write <code>compose(...fns)</code>. <code>compose(f, g, h)(x)</code> returns <code>f(g(h(x)))</code>. With no functions it returns the input unchanged.</p>`,
start:`function compose(...fns) {
  // your code
}
`,
tests:[{n:'Runs right to left',ex:1,c:`const r=compose(x=>x+1,x=>x*2);t.eq(r(5),11);`},
{n:'No functions returns the input',c:`t.eq(compose()(7),7);`},
{n:'One function',c:`t.eq(compose(x=>x*3)(2),6);`}],
hints:['reduceRight walks the list from the end.'],
sol:`function compose(...fns) {
  return x => fns.reduceRight((acc, fn) => fn(acc), x);
}
`,why:'<p><code>pipe</code> is the same with <code>reduce</code>, running left to right.</p>'},

{id:'lru-cache',lang:'js',g:'fe',lv:'m',les:['nd-machine','js-objects'],t:'LRU cache',fn:'LRUCache',
d:'Build an LRU cache in JavaScript with get and put in constant time using a Map. Practice the classic interview problem with tests.',
q:`<p>Write a class <code>LRUCache</code> with a fixed capacity.</p>
<ul><li><code>get(key)</code> returns the value, or <code>-1</code> if it isn't there. Reading a key makes it the most recently used.</li><li><code>put(key, value)</code> adds or updates a key. When the cache is over capacity, remove the least recently used key.</li></ul>
<pre>const c = new LRUCache(2);
c.put(1, 'a'); c.put(2, 'b');
c.get(1);      // 'a'
c.put(3, 'c'); // removes key 2
c.get(2);      // -1</pre>`,
start:`class LRUCache {
  constructor(capacity) {
    // your code
  }
  get(key) {}
  put(key, value) {}
}
`,
tests:[{n:'The example',ex:1,c:`const c=new LRUCache(2);c.put(1,'a');c.put(2,'b');t.eq(c.get(1),'a');c.put(3,'c');t.eq(c.get(2),-1);t.eq(c.get(3),'c');`},
{n:'Updating a key makes it recent',c:`const c=new LRUCache(2);c.put('a',1);c.put('b',2);c.put('a',10);c.put('c',3);t.eq(c.get('b'),-1);t.eq(c.get('a'),10);`},
{n:'Capacity 1',c:`const c=new LRUCache(1);c.put(1,1);c.put(2,2);t.eq(c.get(1),-1);t.eq(c.get(2),2);`},
{n:'Stores falsy values',c:`const c=new LRUCache(2);c.put('z',0);t.eq(c.get('z'),0);`},
{n:'Many operations run fast',c:`const c=new LRUCache(40000);for(let i=0;i<40000;i++)c.put(i,i);const s=Date.now();let ok=true;for(let r=0;r<3;r++)for(let k=0;k<40000;k++){const i=r%2?39999-k:k;if(c.get(i)!==i)ok=false;}for(let i=40000;i<41000;i++)c.put(i,i);t.ok(ok,'every key should still be there');t.eq(c.get(0),-1);t.eq(c.get(40999),40999);t.ok(Date.now()-s<1000,'get and put must not search through a list');`}],
hints:['A Map remembers insertion order, and map.keys().next().value is the oldest key.','To mark a key as recent, delete it and set it again.'],
sol:`class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
  }
}
`,why:'<p>A Map keeps keys in insertion order, so delete-then-set moves a key to the end and the first key is always the least recently used. Both operations are O(1). In other languages you would use a hash map with a doubly linked list.</p>'},

{id:'retry',lang:'js',g:'fe',lv:'m',les:['js-asyncpat','js-async'],t:'Retry with delay',fn:'retry',
d:'Write an async retry helper in JavaScript that tries a failing call again after a delay and gives up after a limit. Test it in your browser.',
q:`<p>Write <code>retry(fn, retries, delay)</code>. <code>fn</code> returns a promise.</p>
<ul><li>Call <code>fn</code>. If it resolves, resolve with its value.</li><li>If it rejects, wait <code>delay</code> ms and try again, up to <code>retries</code> more times.</li><li>If every try fails, reject with the last error.</li></ul>`,
start:`async function retry(fn, retries, delay) {
  // your code
}
`,
tests:[{n:'Succeeds after two failures',ex:1,c:`let n=0;const r=await retry(async()=>{n++;if(n<3)throw new Error('fail '+n);return 'ok';},3,10);t.eq(r,'ok');t.eq(n,3);`},
{n:'Gives up with the last error',c:`let n=0;await t.rejects(retry(async()=>{n++;throw new Error('fail '+n);},2,5),'fail 3');t.eq(n,3,'1 try plus 2 retries');`},
{n:'Waits between tries',c:`let n=0;const s=Date.now();await retry(async()=>{if(++n<3)throw new Error('x');},5,40);t.ok(Date.now()-s>=70,'it should wait about 40 ms between tries');`},
{n:'No retry when the first try works',c:`let n=0;await retry(async()=>{n++;return 1;},3,10);t.eq(n,1);`}],
hints:['A for loop from 0 to retries with try/await/catch inside.','Wait with await new Promise(r => setTimeout(r, delay)), but not after the last try.'],
sol:`async function retry(fn, retries, delay) {
  let lastError;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) await new Promise(r => setTimeout(r, delay));
    }
  }
  throw lastError;
}
`,why:'<p><code>return await</code> inside <code>try</code> matters: without <code>await</code>, a rejection would skip the <code>catch</code>. In production you would usually double the delay each time (exponential backoff).</p>'},

{id:'concurrency-limit',lang:'js',g:'fe',lv:'h',les:['js-asyncpat','js-async'],t:'Run tasks with a concurrency limit',fn:'runWithLimit',
d:'Write a promise pool in JavaScript that runs async tasks with at most N at once and keeps results in order. Tests run in your browser.',
q:`<p>Write <code>runWithLimit(tasks, limit)</code>. Each task is a function that returns a promise.</p>
<ul><li>Run at most <code>limit</code> tasks at the same time. Start the next one as soon as one finishes.</li><li>Resolve with the results in the same order as <code>tasks</code>.</li><li>If a task rejects, reject.</li></ul>`,
start:`function runWithLimit(tasks, limit) {
  // your code
}
`,
tests:[{n:'Keeps the order of results',ex:1,c:`const w=(ms,v)=>()=>new Promise(r=>setTimeout(()=>r(v),ms));t.eq(await runWithLimit([w(30,'a'),w(10,'b'),w(20,'c')],2),['a','b','c']);`},
{n:'Never runs more than the limit',c:`let now=0,max=0;const task=()=>new Promise(r=>{now++;max=Math.max(max,now);setTimeout(()=>{now--;r(1);},15);});await runWithLimit(Array.from({length:7},()=>task),3);t.eq(max,3);`},
{n:'Starts the next task as soon as one finishes',c:`const start={};const w=(id,ms)=>()=>{start[id]=Date.now();return new Promise(r=>setTimeout(r,ms));};const s=Date.now();await runWithLimit([w('a',80),w('b',10),w('c',10)],2);t.ok(start.c-s<50,'c should start when b finishes, not after a');`},
{n:'Empty list',c:`t.eq(await runWithLimit([],3),[]);`},
{n:'Rejects when a task fails',c:`await t.rejects(runWithLimit([()=>Promise.resolve(1),()=>Promise.reject(new Error('bad'))],2),'bad');`}],
hints:['Keep an index of the next task to start.','Write a worker function that takes the next task, awaits it, stores the result at its index and loops. Start limit workers and wait for all of them.'],
sol:`async function runWithLimit(tasks, limit) {
  const results = new Array(tasks.length);
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++;
      results[i] = await tasks[i]();
    }
  }
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, worker);
  await Promise.all(workers);
  return results;
}
`,why:'<p>Each worker grabs the next index with <code>next++</code>. JavaScript runs one piece of code at a time, so two workers never take the same task. <code>Promise.all</code> on the workers passes on the first rejection.</p>'},

{id:'bind',lang:'js',g:'fe',lv:'m',les:['js-this'],t:'Polyfill for bind',fn:'myBind',
d:'Write a polyfill for Function.prototype.bind in JavaScript: fix this and pre-fill arguments. Check it with tests in your browser.',
q:`<p>Add <code>Function.prototype.myBind(thisArg, ...args)</code> without using <code>bind</code>. It returns a function that calls the original with <code>this</code> set to <code>thisArg</code> and the given arguments first.</p>
<pre>function greet(greeting, name) { return greeting + ', ' + name + this.mark; }
const hi = greet.myBind({ mark: '!' }, 'Hi');
hi('Asha'); // 'Hi, Asha!'</pre>`,
start:`Function.prototype.myBind = function (thisArg, ...args) {
  // your code
};
`,
tests:[{n:'Sets this and pre-fills arguments',ex:1,c:`function greet(g,n){return g+', '+n+this.mark;}t.eq(greet.myBind({mark:'!'},'Hi')('Asha'),'Hi, Asha!');`},
{n:'Later calls cannot change this',c:`function who(){return this.n;}const b=who.myBind({n:1});t.eq(b.call({n:2}),1);`},
{n:'Returns the result',c:`const sum=(a,b,c)=>a+b+c;t.eq(sum.myBind(null,1,2)(3),6);`},
{n:'Does not use bind',c:`const f=Function.prototype.bind;Function.prototype.bind=function(){throw new Error('bind is not allowed');};try{function v(){return this.v;}t.eq(v.myBind({v:4})(),4);}finally{Function.prototype.bind=f;}`}],
hints:['Inside myBind, this is the original function. Save it in a variable.','Return a function that calls fn.apply(thisArg, [...args, ...more]).'],
sol:`Function.prototype.myBind = function (thisArg, ...args) {
  const fn = this;
  return function (...more) {
    return fn.apply(thisArg, [...args, ...more]);
  };
};
`,why:'<p>The returned function ignores its own <code>this</code>, which is why <code>call</code> cannot change it later. The real <code>bind</code> also handles being called with <code>new</code>, which is a good follow-up to mention.</p>'},

// ---------- Arrays and strings (JavaScript) ----------
{id:'two-sum',lang:'js',g:'dsa',lv:'e',les:['ir-patterns','ir-complexity'],t:'Two sum',fn:'twoSum',
d:'Solve Two Sum in JavaScript in one pass with a hash map. Write your answer and run hidden tests in your browser.',
q:`<p>Write <code>twoSum(nums, target)</code>. Return the indexes <code>[i, j]</code> (with <code>i &lt; j</code>) of the two numbers that add up to <code>target</code>. There is exactly one answer, and you can't use the same item twice.</p>
<pre>twoSum([2, 7, 11, 15], 9); // [0, 1]
twoSum([3, 2, 4], 6);      // [1, 2]</pre>
<p>Aim for O(n) time.</p>`,
start:`function twoSum(nums, target) {
  // your code
}
`,
tests:[{n:'twoSum([2, 7, 11, 15], 9)',ex:1,c:`t.eq(twoSum([2,7,11,15],9),[0,1]);`},
{n:'twoSum([3, 2, 4], 6)',ex:1,c:`t.eq(twoSum([3,2,4],6),[1,2]);`},
{n:'Same value twice',c:`t.eq(twoSum([3,3],6),[0,1]);`},
{n:'Negative numbers',c:`t.eq(twoSum([-3,4,3,90],0),[0,2]);`},
{n:'Large input runs fast',c:`const n=200000,a=Array.from({length:n},(_,i)=>i);const s=Date.now();t.eq(twoSum(a,2*n-3),[n-2,n-1]);t.ok(Date.now()-s<1000,'use a hash map, not two loops');`}],
hints:['For each number, the partner you need is target - num.',"Store each number's index in a Map as you go, and check the Map for the partner before storing."],
sol:`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}
`,why:'<p>One pass with a Map is O(n) time and O(n) space. Checking before storing is what stops an item pairing with itself.</p>'},

{id:'valid-parentheses',lang:'js',g:'dsa',lv:'e',les:['ir-patterns'],t:'Valid parentheses',fn:'isValid',
d:'Check balanced brackets in JavaScript with a stack: the Valid Parentheses interview problem, with tests that run in your browser.',
q:`<p>Write <code>isValid(s)</code>. <code>s</code> contains only <code>()[]{}</code>. Return <code>true</code> if every bracket is closed by the same type, in the right order.</p>
<pre>isValid('()[]{}'); // true
isValid('([)]');   // false
isValid('{[]}');   // true</pre>`,
start:`function isValid(s) {
  // your code
}
`,
tests:[{n:'Simple pairs',ex:1,c:`t.eq(isValid('()[]{}'),true);`},
{n:'Wrong order',ex:1,c:`t.eq(isValid('([)]'),false);`},
{n:'Nested',c:`t.eq(isValid('{[]}'),true);t.eq(isValid('(([]){})'),true);`},
{n:'Left open or closed too early',c:`t.eq(isValid('(('),false);t.eq(isValid('))'),false);t.eq(isValid('('),false);`},
{n:'Empty string',c:`t.eq(isValid(''),true);`}],
hints:['Push opening brackets onto a stack.','On a closing bracket, pop and check that it matches. At the end the stack must be empty.'],
sol:`function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}
`,why:'<p>The stack always holds the brackets still waiting to close, most recent on top. O(n) time and space.</p>'},

{id:'longest-substring',lang:'js',g:'dsa',lv:'m',les:['ir-patterns'],t:'Longest substring without repeating characters',fn:'lengthOfLongestSubstring',
d:'Solve longest substring without repeating characters in JavaScript with a sliding window. Run tests in your browser.',
q:`<p>Write <code>lengthOfLongestSubstring(s)</code>. Return the length of the longest substring with no repeated characters.</p>
<pre>lengthOfLongestSubstring('abcabcbb'); // 3 ('abc')
lengthOfLongestSubstring('bbbbb');    // 1
lengthOfLongestSubstring('pwwkew');   // 3 ('wke')</pre>`,
start:`function lengthOfLongestSubstring(s) {
  // your code
}
`,
tests:[{n:"'abcabcbb'",ex:1,c:`t.eq(lengthOfLongestSubstring('abcabcbb'),3);`},
{n:"'bbbbb'",ex:1,c:`t.eq(lengthOfLongestSubstring('bbbbb'),1);`},
{n:"'pwwkew'",c:`t.eq(lengthOfLongestSubstring('pwwkew'),3);`},
{n:'Empty string and spaces',c:`t.eq(lengthOfLongestSubstring(''),0);t.eq(lengthOfLongestSubstring(' '),1);`},
{n:"'abba'",c:`t.eq(lengthOfLongestSubstring('abba'),2);`},
{n:'Long input runs fast',c:`const s='abcdefghij'.repeat(30000);const st=Date.now();t.eq(lengthOfLongestSubstring(s),10);t.ok(Date.now()-st<1000,'use a sliding window');`}],
hints:['Keep a window [left, right] with no repeats, and grow it one character at a time.','Remember the last index of each character. When you see a repeat inside the window, move left past its last index.','Never move left backwards: use Math.max. That is what the abba case checks.'],
sol:`function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch)) left = Math.max(left, last.get(ch) + 1);
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
`,why:'<p>Each character is visited once, so it is O(n). <code>Math.max</code> stops <code>left</code> jumping back to an old repeat that is already outside the window.</p>'},

{id:'merge-intervals',lang:'js',g:'dsa',lv:'m',les:['ir-patterns'],t:'Merge intervals',fn:'merge',
d:'Merge overlapping intervals in JavaScript by sorting and sweeping once. Practice the interview problem with tests in your browser.',
q:`<p>Write <code>merge(intervals)</code>. Each interval is <code>[start, end]</code>. Merge every overlapping pair and return the result sorted by start. Intervals that touch, like <code>[1, 4]</code> and <code>[4, 5]</code>, count as overlapping.</p>
<pre>merge([[1, 3], [2, 6], [8, 10], [15, 18]]); // [[1, 6], [8, 10], [15, 18]]</pre>`,
start:`function merge(intervals) {
  // your code
}
`,
tests:[{n:'The example',ex:1,c:`t.eq(merge([[1,3],[2,6],[8,10],[15,18]]),[[1,6],[8,10],[15,18]]);`},
{n:'Touching intervals',c:`t.eq(merge([[1,4],[4,5]]),[[1,5]]);`},
{n:'Unsorted input',c:`t.eq(merge([[8,10],[1,3],[2,6]]),[[1,6],[8,10]]);`},
{n:'One inside another',c:`t.eq(merge([[1,10],[2,3],[4,5]]),[[1,10]]);`},
{n:'Empty list',c:`t.eq(merge([]),[]);`}],
hints:['Sort by start first.','Walk the list. If the next interval starts before the last merged one ends, extend the end with Math.max. Otherwise start a new one.'],
sol:`function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [start, end] of sorted) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
`,why:'<p>Sorting is O(n log n) and the sweep is O(n). <code>Math.max</code> handles an interval fully inside another.</p>'},

{id:'max-subarray',lang:'js',g:'dsa',lv:'m',les:['ir-patterns','ir-complexity'],t:'Maximum subarray sum',fn:'maxSubArray',
d:'Find the maximum subarray sum in JavaScript with Kadane’s algorithm in O(n). Write it and run tests in your browser.',
q:`<p>Write <code>maxSubArray(nums)</code>. Return the largest sum of any non-empty run of neighbouring items.</p>
<pre>maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]); // 6, from [4, -1, 2, 1]
maxSubArray([-3, -1, -2]);                   // -1</pre>`,
start:`function maxSubArray(nums) {
  // your code
}
`,
tests:[{n:'The example',ex:1,c:`t.eq(maxSubArray([-2,1,-3,4,-1,2,1,-5,4]),6);`},
{n:'All negative',ex:1,c:`t.eq(maxSubArray([-3,-1,-2]),-1);`},
{n:'One item',c:`t.eq(maxSubArray([5]),5);`},
{n:'Whole array',c:`t.eq(maxSubArray([5,4,-1,7,8]),23);`},
{n:'Large input runs fast',c:`const a=Array.from({length:300000},(_,i)=>i%3===0?-2:1);const s=Date.now();t.eq(maxSubArray(a),2);t.ok(Date.now()-s<1000,'aim for one pass');`}],
hints:['At each item, either extend the run that ends before it or start a new run here.','Track the best run ending here, and the best seen so far.'],
sol:`function maxSubArray(nums) {
  let here = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    here = Math.max(nums[i], here + nums[i]);
    best = Math.max(best, here);
  }
  return best;
}
`,why:'<p>This is Kadane\'s algorithm: one pass, O(1) space. Starting from <code>nums[0]</code> rather than 0 is what makes the all-negative case right.</p>'},

{id:'binary-search',lang:'js',g:'dsa',lv:'e',les:['ir-complexity'],t:'Binary search',fn:'binarySearch',
d:'Write binary search in JavaScript on a sorted array in O(log n), with edge cases checked by tests in your browser.',
q:`<p>Write <code>binarySearch(nums, target)</code>. <code>nums</code> is sorted ascending with no duplicates. Return the index of <code>target</code>, or <code>-1</code>.</p>`,
start:`function binarySearch(nums, target) {
  // your code
}
`,
tests:[{n:'Finds a value',ex:1,c:`t.eq(binarySearch([-1,0,3,5,9,12],9),4);`},
{n:'Missing value',ex:1,c:`t.eq(binarySearch([-1,0,3,5,9,12],2),-1);`},
{n:'First and last',c:`t.eq(binarySearch([1,2,3],1),0);t.eq(binarySearch([1,2,3],3),2);`},
{n:'Empty and single',c:`t.eq(binarySearch([],1),-1);t.eq(binarySearch([4],4),0);`},
{n:'Uses binary search',c:`const a=Array.from({length:1000},(_,i)=>i*2);let reads=0;const p=new Proxy(a,{get(o,k){if(/^\\d+$/.test(k))reads++;return o[k];}});t.eq(binarySearch(p,1234),617);t.ok(reads<=30,'read about log2(n) items, not all of them (read '+reads+')');`}],
hints:['Keep lo and hi. Look at the middle item and throw away the half that can\'t hold the target.','Loop while lo <= hi.'],
sol:`function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
`,why:'<p>Each step halves the range, so it is O(log n). <code>lo &lt;= hi</code> (not <code>&lt;</code>) is the off-by-one that most bugs come from.</p>'},

// ---------- TypeScript ----------
{id:'ts-pick',lang:'ts',g:'ts',lv:'e',les:['ts-mapped','ts-utility'],t:'Build Pick yourself',
d:'Write your own Pick utility type in TypeScript with keyof and mapped types. The real TypeScript compiler checks your answer in the browser.',
q:`<p>Write <code>MyPick&lt;T, K&gt;</code> without using <code>Pick</code>. It keeps only the keys <code>K</code> of <code>T</code>, and <code>K</code> must be keys of <code>T</code>.</p>
<pre>interface Todo { title: string; done: boolean; tags: string[] }
type T = MyPick&lt;Todo, 'title' | 'done'&gt;; // { title: string; done: boolean }</pre>`,
start:`type MyPick<T, K> = any;
`,
types:[{n:'Picks one key',ex:1,c:`interface Todo { title: string; done: boolean; tags: string[] }
type Case1 = Expect<Equal<MyPick<Todo, 'title'>, { title: string }>>;`},
{n:'Picks several keys',c:`interface Todo2 { title: string; done: boolean; tags: string[] }
type Case2 = Expect<Equal<MyPick<Todo2, 'title' | 'done'>, { title: string; done: boolean }>>;`},
{n:'Rejects a key that does not exist',c:`interface Todo3 { title: string }
// @ts-expect-error
type Case3 = MyPick<Todo3, 'nope'>;`}],
hints:['Constrain K with K extends keyof T.','A mapped type walks keys: { [P in K]: T[P] }.'],
sol:`type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
`,why:'<p>The constraint makes the compiler reject unknown keys, and the mapped type copies each picked key with its type, <code>T[P]</code>.</p>'},

{id:'ts-deep-readonly',lang:'ts',g:'ts',lv:'m',les:['ts-mapped','ts-conditional'],t:'DeepReadonly',
d:'Write a DeepReadonly type in TypeScript that makes every nested property readonly. Your answer is checked by the real compiler.',
q:`<p>Write <code>DeepReadonly&lt;T&gt;</code>. Every property at every level becomes <code>readonly</code>. Functions stay as they are.</p>
<pre>type C = DeepReadonly&lt;{ a: { b: number[] } }&gt;;
// { readonly a: { readonly b: readonly number[] } }</pre>`,
start:`type DeepReadonly<T> = T;
`,
types:[{n:'Top level is readonly',ex:1,c:`type R1 = DeepReadonly<{ a: number }>;
const r1: R1 = { a: 1 };
// @ts-expect-error
r1.a = 2;`},
{n:'Nested objects are readonly',c:`type R2 = DeepReadonly<{ a: { b: { c: string } } }>;
const r2: R2 = { a: { b: { c: 'x' } } };
// @ts-expect-error
r2.a.b.c = 'y';`},
{n:'Arrays become readonly arrays',c:`type R3 = DeepReadonly<{ list: number[] }>;
const r3: R3 = { list: [1] };
// @ts-expect-error
r3.list.push(2);`},
{n:'Functions are left alone',c:`type R4 = DeepReadonly<{ f: () => number }>;
type Case4 = Expect<Equal<R4['f'], () => number>>;`}],
hints:['A mapped type with the readonly modifier: { readonly [K in keyof T]: ... }.','Call DeepReadonly again for each property. Use a conditional type to stop at functions: T[K] extends Function ? T[K] : DeepReadonly<T[K]>.'],
sol:`type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends Function ? T[K] : DeepReadonly<T[K]>;
};
`,why:'<p>A mapped type over an array type keeps it an array, so <code>number[]</code> becomes <code>readonly number[]</code> for free. Primitives pass through mapped types unchanged, which ends the recursion.</p>'},

{id:'ts-group-by',lang:'ts',g:'ts',lv:'m',les:['ts-generics'],t:'Typed groupBy',fn:'groupBy',
d:'Write a generic groupBy function in TypeScript whose return type follows its input. Checked by the real compiler and runtime tests.',
q:`<p>Write a generic <code>groupBy(items, key)</code>. <code>key</code> returns a group name for each item. Return an object from group name to the items in that group, typed so that the compiler knows both.</p>
<pre>const byParity = groupBy([1, 2, 3], n => (n % 2 ? 'odd' : 'even'));
// type: Record&lt;'odd' | 'even', number[]&gt;
// value: { odd: [1, 3], even: [2] }</pre>
<p>Keep the code as a plain script (no <code>export</code>).</p>`,
start:`function groupBy(items: any[], key: (item: any) => string): any {
  // your code
}
`,
types:[{n:'Item and key types flow through',ex:1,c:`const g1 = groupBy([1, 2, 3], n => (n % 2 ? 'odd' : 'even'));
type Case1 = Expect<Equal<typeof g1, Record<'odd' | 'even', number[]>>>;`},
{n:'Works with objects',c:`const g2 = groupBy([{ name: 'a', team: 'x' }], u => u.team);
type Case2 = Expect<Equal<typeof g2, Record<string, { name: string; team: string }[]>>>;`},
{n:'The callback gets the item type',c:`// @ts-expect-error
groupBy([1, 2], n => n.toUpperCase());`}],
tests:[{n:'Groups by the key',ex:1,c:`t.eq(groupBy([1,2,3],n=>n%2?'odd':'even'),{odd:[1,3],even:[2]});`},
{n:'Empty input',c:`t.eq(groupBy([],x=>x),{});`}],
hints:['Use two type parameters: T for the item and K extends PropertyKey for the group name.','The return type is Record<K, T[]>. Start from {} as Record<K, T[]> and fill it in a loop.'],
sol:`function groupBy<T, K extends PropertyKey>(items: T[], key: (item: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const item of items) {
    const k = key(item);
    (out[k] ||= []).push(item);
  }
  return out;
}
`,why:'<p>Because <code>K</code> is constrained to <code>PropertyKey</code>, TypeScript keeps the literal types <code>\'odd\' | \'even\'</code> instead of widening them to <code>string</code>. The <code>as</code> is needed once, because <code>{}</code> doesn\'t have the keys yet.</p>'},

{id:'ts-pluck',lang:'ts',g:'ts',lv:'e',les:['ts-generics','ts-mapped'],t:'Typed pluck',fn:'pluck',
d:'Write a typed pluck function in TypeScript with keyof and indexed access types. The real compiler and runtime tests check your answer.',
q:`<p>Write <code>pluck(items, key)</code> that returns the value of <code>key</code> from every item. Only real keys are allowed, and the return type follows the key.</p>
<pre>const users = [{ name: 'Asha', age: 30 }, { name: 'Ravi', age: 25 }];
pluck(users, 'name'); // ['Asha', 'Ravi'], type string[]
pluck(users, 'age');  // [30, 25], type number[]
pluck(users, 'nope'); // compile error</pre>`,
start:`function pluck(items: any[], key: string): any[] {
  // your code
}
`,
types:[{n:'Returns the key\'s type',ex:1,c:`const users1 = [{ name: 'Asha', age: 30 }];
const names1 = pluck(users1, 'name');
type Case1 = Expect<Equal<typeof names1, string[]>>;
const ages1 = pluck(users1, 'age');
type Case2 = Expect<Equal<typeof ages1, number[]>>;`},
{n:'Rejects a missing key',c:`const users2 = [{ name: 'Asha' }];
// @ts-expect-error
pluck(users2, 'nope');`}],
tests:[{n:'Plucks values',ex:1,c:`t.eq(pluck([{name:'Asha',age:30},{name:'Ravi',age:25}],'age'),[30,25]);`}],
hints:['Use T for the item type and K extends keyof T for the key.','The return type is T[K][].'],
sol:`function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map(item => item[key]);
}
`,why:'<p><code>T[K]</code> is an indexed access type: the type of property <code>K</code> on <code>T</code>.</p>'},

{id:'ts-awaited',lang:'ts',g:'ts',lv:'m',les:['ts-conditional'],t:'Unwrap a promise type',
d:'Write your own Awaited type in TypeScript with conditional types and infer, unwrapping nested promises. Checked by the real compiler.',
q:`<p>Write <code>MyAwaited&lt;T&gt;</code> without using <code>Awaited</code>. It gives the value a promise resolves to, unwrapping nested promises. A type that is not a promise stays the same.</p>
<pre>MyAwaited&lt;Promise&lt;string&gt;&gt;          // string
MyAwaited&lt;Promise&lt;Promise&lt;number&gt;&gt;&gt; // number
MyAwaited&lt;boolean&gt;                  // boolean</pre>`,
start:`type MyAwaited<T> = T;
`,
types:[{n:'Unwraps a promise',ex:1,c:`type A1 = Expect<Equal<MyAwaited<Promise<string>>, string>>;`},
{n:'Unwraps nested promises',c:`type A2 = Expect<Equal<MyAwaited<Promise<Promise<number>>>, number>>;`},
{n:'Leaves other types alone',c:`type A3 = Expect<Equal<MyAwaited<boolean>, boolean>>;`},
{n:'Works with a union inside',c:`type A4 = Expect<Equal<MyAwaited<Promise<string | number>>, string | number>>;`}],
hints:['A conditional type with infer pulls a type out: T extends Promise<infer U> ? U : T.','Call MyAwaited again on U to unwrap more levels.'],
sol:`type MyAwaited<T> = T extends Promise<infer U> ? MyAwaited<U> : T;
`,why:'<p><code>infer U</code> names the type inside the promise, and the recursive call keeps unwrapping until it reaches a type that is not a promise. The built-in <code>Awaited</code> also handles any object with a <code>then</code> method.</p>'},

// ---------- Python ----------
{id:'py-reverse-words',lang:'py',g:'py',lv:'e',les:['py-machine','py-collections'],t:'Reverse the words in a sentence',fn:'reverse_words',
d:'Reverse the words in a sentence in Python, handling extra spaces. Write your code and run the tests with real Python in your browser.',
q:`<p>Write <code>reverse_words(s)</code>. Return the words of <code>s</code> in reverse order, joined by single spaces. Ignore spaces at the start, at the end and between words.</p>
<pre>reverse_words("the sky is blue")    # "blue is sky the"
reverse_words("  hello   world  ")  # "world hello"</pre>`,
start:`def reverse_words(s):
    # your code
    pass
`,
tests:[{n:'"the sky is blue"',ex:1,c:`assert reverse_words("the sky is blue") == "blue is sky the", reverse_words("the sky is blue")`},
{n:'Extra spaces',ex:1,c:`assert reverse_words("  hello   world  ") == "world hello", repr(reverse_words("  hello   world  "))`},
{n:'One word',c:`assert reverse_words("hi") == "hi"`},
{n:'Only spaces',c:`assert reverse_words("   ") == "", repr(reverse_words("   "))`}],
hints:['split() with no argument splits on any run of whitespace and drops empty pieces.','Reverse with [::-1] or reversed(), then " ".join(...).'],
sol:`def reverse_words(s):
    return " ".join(reversed(s.split()))
`,why:'<p><code>split()</code> without an argument is different from <code>split(" ")</code>: it never returns empty strings, so extra spaces disappear.</p>'},

{id:'py-palindrome',lang:'py',g:'py',lv:'e',les:['py-machine'],t:'Valid palindrome',fn:'is_palindrome',
d:'Check whether a string is a palindrome in Python, ignoring case and punctuation, using two pointers. Tests run with real Python in your browser.',
q:`<p>Write <code>is_palindrome(s)</code>. Ignore case and every character that is not a letter or digit. Return <code>True</code> if what's left reads the same both ways.</p>
<pre>is_palindrome("A man, a plan, a canal: Panama")  # True
is_palindrome("race a car")                      # False</pre>`,
start:`def is_palindrome(s):
    # your code
    pass
`,
tests:[{n:'Panama',ex:1,c:`assert is_palindrome("A man, a plan, a canal: Panama") is True`},
{n:'race a car',ex:1,c:`assert is_palindrome("race a car") is False`},
{n:'Empty and punctuation only',c:`assert is_palindrome("") is True
assert is_palindrome(".,!") is True`},
{n:'Digits count',c:`assert is_palindrome("0P") is False
assert is_palindrome("12321") is True`}],
hints:['str.isalnum() tells you whether to keep a character.','Either build the cleaned string and compare it with its reverse, or walk two indexes inward and skip characters that aren\'t letters or digits.'],
sol:`def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if not s[left].isalnum():
            left += 1
        elif not s[right].isalnum():
            right -= 1
        elif s[left].lower() != s[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True
`,why:'<p>Two pointers use O(1) extra space. The one-line version, <code>t == t[::-1]</code> on a cleaned string, is O(n) space but easier to read, and fine to mention.</p>'},

{id:'py-group-anagrams',lang:'py',g:'py',lv:'m',les:['py-collections','py-machine'],t:'Group anagrams',fn:'group_anagrams',
d:'Group anagrams in Python with a dictionary keyed by sorted letters. Write the solution and run tests with real Python in your browser.',
q:`<p>Write <code>group_anagrams(words)</code>. Return a list of groups, where each group holds words that are anagrams of each other. The order of the groups and of words inside them doesn't matter.</p>
<pre>group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
# [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]</pre>`,
start:`def group_anagrams(words):
    # your code
    pass
`,
tests:[{n:'The example',ex:1,c:`r = group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
assert sorted(sorted(g) for g in r) == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]], r`},
{n:'Empty string',c:`assert group_anagrams([""]) == [[""]]`},
{n:'No anagrams',c:`r = group_anagrams(["a", "b"])
assert sorted(sorted(g) for g in r) == [["a"], ["b"]], r`},
{n:'Same letters, different counts',c:`r = group_anagrams(["aab", "abb"])
assert len(r) == 2, r`}],
hints:['Anagrams look the same once their letters are sorted.','Use a defaultdict(list) keyed by "".join(sorted(word)).'],
sol:`from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    return list(groups.values())
`,why:'<p>Sorting each word costs O(k log k), so the whole thing is O(n·k log k). A tuple of 26 letter counts as the key brings it down to O(n·k).</p>'},

{id:'py-top-k',lang:'py',g:'py',lv:'m',les:['py-collections'],t:'Top k frequent elements',fn:'top_k_frequent',
d:'Find the k most frequent elements in Python with Counter and a heap. Practice the interview question with tests in your browser.',
q:`<p>Write <code>top_k_frequent(nums, k)</code>. Return the <code>k</code> values that appear most often, most frequent first. There are no ties at the boundary.</p>
<pre>top_k_frequent([1, 1, 1, 2, 2, 3], 2)  # [1, 2]</pre>`,
start:`def top_k_frequent(nums, k):
    # your code
    pass
`,
tests:[{n:'The example',ex:1,c:`assert top_k_frequent([1, 1, 1, 2, 2, 3], 2) == [1, 2], top_k_frequent([1, 1, 1, 2, 2, 3], 2)`},
{n:'One item',c:`assert top_k_frequent([7], 1) == [7]`},
{n:'Negative numbers',c:`assert top_k_frequent([4, -1, -1, 4, -1, 2], 2) == [-1, 4]`}],
hints:['collections.Counter counts for you.','Counter.most_common(k) returns (value, count) pairs, most common first.'],
sol:`from collections import Counter

def top_k_frequent(nums, k):
    return [value for value, _ in Counter(nums).most_common(k)]
`,why:'<p><code>most_common(k)</code> uses a heap, so it is O(n log k). Interviewers sometimes ask for bucket sort instead, which is O(n).</p>'},

{id:'py-flatten',lang:'py',g:'py',lv:'e',les:['py-iter','py-machine'],t:'Flatten a nested list',fn:'flatten',
d:'Flatten a nested list in Python with recursion or a generator. Write your solution and run the tests with real Python in your browser.',
q:`<p>Write <code>flatten(items)</code>. <code>items</code> is a list that can contain lists at any depth. Return one flat list.</p>
<pre>flatten([1, [2, [3, [4]], 5]])  # [1, 2, 3, 4, 5]</pre>`,
start:`def flatten(items):
    # your code
    pass
`,
tests:[{n:'The example',ex:1,c:`assert flatten([1, [2, [3, [4]], 5]]) == [1, 2, 3, 4, 5], flatten([1, [2, [3, [4]], 5]])`},
{n:'Empty lists',c:`assert flatten([[], [[]], []]) == []`},
{n:'Strings stay whole',c:`assert flatten(["ab", ["cd"]]) == ["ab", "cd"]`},
{n:'Already flat',c:`assert flatten([1, 2]) == [1, 2]`}],
hints:['isinstance(x, list) tells you whether to go deeper.','A generator with yield from reads nicely: yield from flatten(x) for lists, yield x otherwise. Wrap it in list().'],
sol:`def flatten(items):
    def walk(xs):
        for x in xs:
            if isinstance(x, list):
                yield from walk(x)
            else:
                yield x
    return list(walk(items))
`,why:'<p>Checking for <code>list</code> (not "anything iterable") keeps strings whole, because a string is iterable too and would split into letters.</p>'},

{id:'py-merge-sorted',lang:'py',g:'py',lv:'e',les:['py-machine'],t:'Merge two sorted lists',fn:'merge_sorted',
d:'Merge two sorted lists in Python with two pointers in O(n + m), without sorting again. Tests run with real Python in your browser.',
q:`<p>Write <code>merge_sorted(a, b)</code>. Both lists are sorted. Return one sorted list without calling <code>sort</code> or <code>sorted</code>.</p>
<pre>merge_sorted([1, 3, 5], [2, 4, 6])  # [1, 2, 3, 4, 5, 6]</pre>`,
start:`def merge_sorted(a, b):
    # your code
    pass
`,
tests:[{n:'The example',ex:1,c:`assert merge_sorted([1, 3, 5], [2, 4, 6]) == [1, 2, 3, 4, 5, 6]`},
{n:'One list empty',c:`assert merge_sorted([], [1, 2]) == [1, 2]
assert merge_sorted([3], []) == [3]`},
{n:'Duplicates',c:`assert merge_sorted([1, 2, 2], [2, 3]) == [1, 2, 2, 2, 3]`},
{n:'Different lengths',c:`assert merge_sorted([1], [0, 2, 4, 6]) == [0, 1, 2, 4, 6]`},
{n:'Without sorting',c:`import builtins
_real_sorted = builtins.sorted
def _no(*a, **k):
    raise AssertionError("sorted() is not allowed here")
builtins.sorted = _no
try:
    assert merge_sorted([1, 4], [2, 3]) == [1, 2, 3, 4]
finally:
    builtins.sorted = _real_sorted`}],
hints:['Keep an index into each list and take the smaller item each time.','When one list runs out, add the rest of the other.'],
sol:`def merge_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out
`,why:'<p>This is the merge step of merge sort: O(n + m) time. Using <code>&lt;=</code> keeps equal items in their original order (a stable merge).</p>'},

{id:'py-memoize',lang:'py',g:'py',lv:'m',les:['py-decorators','py-functions'],t:'Write a caching decorator',fn:'memoize',
d:'Write a memoize decorator in Python with a closure and functools.wraps. Run the tests with real Python in your browser.',
q:`<p>Write a decorator <code>memoize</code>. The decorated function caches its result for each set of positional arguments, and keeps its name and docstring.</p>
<pre>@memoize
def fib(n):
    """nth Fibonacci number"""
    return n if n &lt; 2 else fib(n - 1) + fib(n - 2)

fib(80)       # fast
fib.__name__  # "fib"</pre>`,
start:`def memoize(fn):
    # your code
    pass
`,
tests:[{n:'Caches results',ex:1,c:`calls = []
@memoize
def sq(x):
    calls.append(x)
    return x * x
assert sq(4) == 16 and sq(4) == 16
assert calls == [4], calls`},
{n:'Fast recursion',c:`@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
assert fib(80) == 23416728348467685`},
{n:'Keeps the name and docstring',c:`@memoize
def f(x):
    """doc here"""
    return x
assert f.__name__ == "f", f.__name__
assert f.__doc__ == "doc here"`},
{n:'Caches None results too',c:`calls = []
@memoize
def g(x):
    calls.append(x)
    return None
g(1); g(1)
assert calls == [1], calls`}],
hints:['A decorator takes fn and returns a new function. Put a dict in the closure.','Use the args tuple as the key, and check "key in cache" rather than the value.','Decorate the inner function with @functools.wraps(fn).'],
sol:`import functools

def memoize(fn):
    cache = {}
    @functools.wraps(fn)
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    return wrapper
`,why:'<p>The cache lives in the closure, so each decorated function gets its own. In real code, <code>functools.cache</code> or <code>lru_cache</code> does this for you.</p>'},

{id:'py-chunked',lang:'py',g:'py',lv:'m',les:['py-iter'],t:'Split into chunks with a generator',fn:'chunked',
d:'Write a Python generator that splits any iterable into chunks of n items, lazily. Tests run with real Python in your browser.',
q:`<p>Write a generator <code>chunked(iterable, n)</code> that yields lists of <code>n</code> items. The last chunk can be shorter. It must work on any iterable, including an endless one, and read items only as they are needed.</p>
<pre>list(chunked(range(7), 3))  # [[0, 1, 2], [3, 4, 5], [6]]</pre>`,
start:`def chunked(iterable, n):
    # your code
    pass
`,
tests:[{n:'The example',ex:1,c:`assert list(chunked(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]`},
{n:'Exact fit',c:`assert list(chunked([1, 2, 3, 4], 2)) == [[1, 2], [3, 4]]`},
{n:'Empty input',c:`assert list(chunked([], 3)) == []`},
{n:'Works on an endless iterator',c:`import itertools
g = chunked(itertools.count(), 2)
assert next(g) == [0, 1]
assert next(g) == [2, 3]`},
{n:'Is a generator',c:`import types
assert isinstance(chunked([1], 1), types.GeneratorType)`}],
hints:['Use yield inside the function to make it a generator.','Build a list, yield it when it reaches n items, and yield what is left at the end if it isn\'t empty.'],
sol:`def chunked(iterable, n):
    chunk = []
    for item in iterable:
        chunk.append(item)
        if len(chunk) == n:
            yield chunk
            chunk = []
    if chunk:
        yield chunk
`,why:'<p>Because it yields as it goes, it never holds more than one chunk in memory, which is why it works on an endless iterator. Python 3.12 added <code>itertools.batched</code>, which yields tuples.</p>'},

// ---------- SQL ----------
{id:'sql-second-salary',lang:'sql',g:'sql',lv:'m',les:['sq-select','sq-joins'],t:'Second highest salary',
d:'Find the second highest salary in SQL, handling ties and missing values. Write the query and run it on a real database in your browser.',
q:`<p>Return the second highest <b>distinct</b> salary from <code>employees</code> as one column named <code>second_salary</code>. If there isn't one, return one row with <code>NULL</code>.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Asha', 90000), (2, 'Ravi', 75000), (3, 'Meera', 90000), (4, 'John', 60000);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Solo', 50000);`,
start:`SELECT salary AS second_salary
FROM employees;
`,
hints:['DISTINCT removes the tie between the two 90000 salaries.','Either ORDER BY salary DESC LIMIT 1 OFFSET 1 inside a subquery, or MAX(salary) WHERE salary < (SELECT MAX(salary) ...).','Wrap it as SELECT (subquery) AS second_salary so an empty result becomes NULL.'],
sol:`SELECT (
  SELECT DISTINCT salary
  FROM employees
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS second_salary;
`,why:'<p>A scalar subquery that finds nothing returns <code>NULL</code> instead of no rows, which is what the hidden data with one employee checks. <code>DENSE_RANK()</code> is the window-function way to find the Nth salary.</p>'},

{id:'sql-above-manager',lang:'sql',g:'sql',lv:'e',les:['sq-joins'],t:'Employees who earn more than their manager',
d:'Use a self join in SQL to find employees who earn more than their manager. Write the query and run it on a real database in your browser.',
q:`<p>Each employee has a <code>manager_id</code>, which is another row's <code>id</code>. Return the <code>name</code> of every employee who earns more than their manager, sorted by name.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Asha', 70000, 3), (2, 'Ravi', 80000, 4), (3, 'Meera', 60000, NULL), (4, 'John', 90000, NULL), (5, 'Zoya', 65000, 3);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'A', 100, NULL), (2, 'B', 100, 1), (3, 'C', 101, 1), (4, 'D', 50, 3), (5, 'E', 200, 4);`,
start:`SELECT name
FROM employees;
`,
hints:['Join the table to itself: one copy for the employee (e) and one for the manager (m).','JOIN employees m ON e.manager_id = m.id, then WHERE e.salary > m.salary.'],
sol:`SELECT e.name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary
ORDER BY e.name;
`,why:'<p>A self join gives each row access to another row of the same table. The inner join also drops employees with no manager, which is what we want here.</p>'},

{id:'sql-dept-summary',lang:'sql',g:'sql',lv:'e',les:['sq-select','sq-joins'],t:'Headcount and average salary by department',
d:'Group and join in SQL to show headcount and average salary for each department, including empty ones. Runs on a real database in your browser.',
q:`<p>Return one row per department with <code>department</code> (the name), <code>headcount</code> and <code>avg_salary</code> (rounded to a whole number). Include departments with no employees (headcount 0, avg_salary <code>NULL</code>). Sort by headcount, highest first, then by name.</p>`,
db:`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, dept_id INTEGER);
INSERT INTO departments VALUES (1, 'Engineering'), (2, 'Sales'), (3, 'Legal');
INSERT INTO employees VALUES (1, 'Asha', 90000, 1), (2, 'Ravi', 75000, 1), (3, 'Meera', 60000, 2), (4, 'John', 81000, 1);`,
db2:`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, dept_id INTEGER);
INSERT INTO departments VALUES (1, 'B'), (2, 'A'), (3, 'C');
INSERT INTO employees VALUES (1, 'x', 10, 1), (2, 'y', 11, 2), (3, 'z', 30, 3), (4, 'w', 31, 3);`,
start:`SELECT name AS department
FROM departments;
`,
hints:['Start FROM departments and LEFT JOIN employees, so empty departments stay.','COUNT(e.id), not COUNT(*), gives 0 for a department with no employees.','GROUP BY the department, then ORDER BY headcount DESC, department.'],
sol:`SELECT d.name AS department,
       COUNT(e.id) AS headcount,
       ROUND(AVG(e.salary)) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY headcount DESC, department;
`,ord:1,why:'<p><code>COUNT(*)</code> would count the one row the left join makes for an empty department, giving 1. <code>COUNT(e.id)</code> skips <code>NULL</code>s.</p>'},

{id:'sql-duplicate-emails',lang:'sql',g:'sql',lv:'e',les:['sq-select','sq-checks'],t:'Find duplicate emails',
d:'Find duplicate values in SQL with GROUP BY and HAVING, a common data check for testers. Run the query on a real database in your browser.',
q:`<p>Return each <code>email</code> that appears more than once in <code>users</code>, with the number of times as <code>times</code>. Sort by email.</p>`,
db:`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO users VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, 'a@x.com'), (4, 'c@x.com'), (5, 'b@x.com'), (6, 'a@x.com');`,
db2:`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO users VALUES (1, 'z@y.com'), (2, 'q@y.com');`,
start:`SELECT email
FROM users;
`,
hints:['GROUP BY email, then COUNT(*).','WHERE filters rows before grouping. Use HAVING to filter groups.'],
sol:`SELECT email, COUNT(*) AS times
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email;
`,ord:1,why:'<p><code>HAVING</code> runs after grouping, so it can use <code>COUNT(*)</code>. This is a standard data-quality check before adding a unique index.</p>'},

{id:'sql-no-orders',lang:'sql',g:'sql',lv:'e',les:['sq-joins'],t:'Customers who never ordered',
d:'Find rows with no match in another table in SQL using LEFT JOIN or NOT EXISTS. Write the query and run it on a real database in your browser.',
q:`<p>Return the <code>name</code> of every customer with no rows in <code>orders</code>, sorted by name.</p>`,
db:`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
INSERT INTO customers VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera'), (4, 'John');
INSERT INTO orders VALUES (1, 1, 500), (2, 3, 200), (3, 1, 150);`,
db2:`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
INSERT INTO customers VALUES (1, 'A'), (2, 'B');
INSERT INTO orders VALUES (1, NULL, 5), (2, 2, 7);`,
start:`SELECT name
FROM customers;
`,
hints:['LEFT JOIN orders and keep the rows where the order side is NULL.','Or use WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id).','Watch out for NOT IN when orders.customer_id can be NULL.'],
sol:`SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.name;
`,ord:1,why:'<p>The hidden data has an order with a <code>NULL</code> customer. <code>NOT IN (SELECT customer_id ...)</code> returns nothing at all when the list holds a <code>NULL</code>, which is a classic trap. <code>NOT EXISTS</code> and the <code>LEFT JOIN</code> version both work.</p>'},

{id:'sql-top-earner-dept',lang:'sql',g:'sql',lv:'m',les:['sq-joins'],t:'Highest paid employee in each department',
d:'Find the top earner in each department in SQL with a window function, keeping ties. Write the query and run it on a real database in your browser.',
q:`<p>Return <code>department</code>, <code>name</code> and <code>salary</code> for the highest paid employee in each department. If two people tie, return both. Sort by department, then name.</p>`,
db:`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, dept_id INTEGER);
INSERT INTO departments VALUES (1, 'Engineering'), (2, 'Sales');
INSERT INTO employees VALUES (1, 'Asha', 90000, 1), (2, 'Ravi', 75000, 1), (3, 'Meera', 60000, 2), (4, 'John', 90000, 1), (5, 'Zoya', 55000, 2);`,
db2:`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, dept_id INTEGER);
INSERT INTO departments VALUES (1, 'X'), (2, 'Y'), (3, 'Z');
INSERT INTO employees VALUES (1, 'a', 5, 1), (2, 'b', 9, 1), (3, 'c', 9, 2), (4, 'd', 1, 2);`,
start:`SELECT d.name AS department, e.name, e.salary
FROM employees e
JOIN departments d ON d.id = e.dept_id;
`,
hints:['RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) numbers employees within each department.','Put that in a subquery or CTE and keep the rows where the rank is 1. RANK gives ties the same number.'],
sol:`WITH ranked AS (
  SELECT e.*, RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM employees e
)
SELECT d.name AS department, r.name, r.salary
FROM ranked r
JOIN departments d ON d.id = r.dept_id
WHERE r.rnk = 1
ORDER BY department, r.name;
`,ord:1,why:'<p><code>RANK()</code> keeps ties, and <code>ROW_NUMBER()</code> would pick one at random. The older way is a join on <code>MAX(salary)</code> per department, which also keeps ties.</p>'},

{id:'sql-running-total',lang:'sql',g:'sql',lv:'h',les:['sq-select'],t:'Running total of sales by day',
d:'Calculate a running total in SQL with SUM() OVER and a window frame, after grouping by day. Run the query on a real database in your browser.',
q:`<p>Return <code>day</code>, the total <code>amount</code> for that day as <code>daily</code>, and the running total of all days so far as <code>running</code>. Sort by day.</p>
<pre>day        | daily | running
2024-01-01 |   300 |     300
2024-01-02 |   150 |     450</pre>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, amount INTEGER);
INSERT INTO orders VALUES (1, '2024-01-01', 100), (2, '2024-01-01', 200), (3, '2024-01-02', 150), (4, '2024-01-04', 50), (5, '2024-01-04', 25);`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, amount INTEGER);
INSERT INTO orders VALUES (1, '2024-03-02', 5), (2, '2024-03-01', 7), (3, '2024-03-02', 1);`,
start:`SELECT day, amount
FROM orders
ORDER BY day;
`,
hints:['First GROUP BY day to get the daily totals.','Then SUM(SUM(amount)) OVER (ORDER BY day) adds up the daily totals so far. A window function runs after GROUP BY, so it can wrap an aggregate.'],
sol:`SELECT day,
       SUM(amount) AS daily,
       SUM(SUM(amount)) OVER (ORDER BY day) AS running
FROM orders
GROUP BY day
ORDER BY day;
`,ord:1,why:'<p>Window functions are calculated after <code>GROUP BY</code>, so the inner <code>SUM</code> is the daily total and the outer one adds those up. A CTE with the daily totals first is just as good and easier to read.</p>'},
// ---------- SQL for the Databases subject ----------
{id:'sql-orders-per-customer',lang:'sql',g:'sql',lv:'e',les:['sx-joins','sx-group'],t:'Orders per customer, including zero',
d:'Count orders per customer in SQL with a LEFT JOIN and GROUP BY, keeping customers who never ordered. Run the query on a real database in your browser.',
q:`<p>Return every customer's <code>name</code> and their number of orders as <code>orders</code>, including customers with 0 orders. Sort by orders, highest first, then by name.</p>`,
db:`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO orders VALUES (10, 1, 500), (11, 1, 150), (12, 3, 200);`,
db2:`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER);
INSERT INTO customers VALUES (1, 'Zed'), (2, 'Amy');
INSERT INTO orders VALUES (1, 9, 10);`,
start:`SELECT c.name
FROM customers c;
`,
hints:['Start from customers and LEFT JOIN orders, so customers without orders stay.','COUNT(*) would count the empty joined row as 1. Count a column from the orders side instead.'],
sol:`SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;
`,ord:1,why:'<p><code>COUNT(o.id)</code> skips the NULL that the left join adds for a customer with no orders, so they show 0. Order 1 in the hidden data points at a customer who doesn\'t exist and must not be counted.</p>'},

{id:'sql-busy-departments',lang:'sql',g:'sql',lv:'e',les:['sx-group'],t:'Departments with several high earners',
d:'Filter groups with HAVING in SQL: find departments with at least two employees earning over 50,000. Run the query on a real database in your browser.',
q:`<p>Return <code>dept</code> and <code>high_earners</code>, the number of employees in that department with a salary above 50000, for departments with at least 2 of them. Sort by dept.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Asha', 'Eng', 90000), (2, 'Ravi', 'Eng', 60000), (3, 'Zoya', 'Eng', 40000), (4, 'Meera', 'Ops', 70000), (5, 'John', 'Ops', 30000), (6, 'Lina', 'Sales', 55000), (7, 'Omar', 'Sales', 52000);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'A', 'X', 50000), (2, 'B', 'X', 50000), (3, 'C', 'Y', 50001), (4, 'D', 'Y', NULL), (5, 'E', 'Y', 99999);`,
start:`SELECT dept
FROM employees
GROUP BY dept;
`,
hints:['Filter the rows with salary > 50000 in WHERE, before grouping.','Then keep only the groups with COUNT(*) >= 2 in HAVING.'],
sol:`SELECT dept, COUNT(*) AS high_earners
FROM employees
WHERE salary > 50000
GROUP BY dept
HAVING COUNT(*) >= 2
ORDER BY dept;
`,ord:1,why:'<p><code>WHERE</code> removes rows before grouping and <code>HAVING</code> removes whole groups afterwards. A salary of exactly 50000 isn\'t above 50000, and a NULL salary never passes the comparison.</p>'},

{id:'sql-status-pivot',lang:'sql',g:'sql',lv:'m',les:['sx-group','sx-drills'],t:'Orders by status per day (pivot)',
d:'Pivot rows into columns in SQL with conditional aggregation: count paid and cancelled orders per day. Run the query on a real database in your browser.',
q:`<p>Return one row per <code>day</code> with <code>total</code> (all orders), <code>paid</code> and <code>cancelled</code> counts. Sort by day.</p>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, status TEXT);
INSERT INTO orders VALUES (1, '2026-12-01', 'paid'), (2, '2026-12-01', 'cancelled'), (3, '2026-12-01', 'paid'), (4, '2026-12-02', 'new'), (5, '2026-12-02', 'paid');`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, status TEXT);
INSERT INTO orders VALUES (1, '2026-01-05', NULL), (2, '2026-01-04', 'cancelled'), (3, '2026-01-04', 'cancelled');`,
start:`SELECT day, COUNT(*) AS total
FROM orders
GROUP BY day;
`,
hints:['One pass over the table is enough: count every order, then add up 1s and 0s for each status.','SUM(CASE WHEN status = \'paid\' THEN 1 ELSE 0 END) counts the paid orders in each group.'],
sol:`SELECT day,
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM orders
GROUP BY day
ORDER BY day;
`,ord:1,why:'<p>Conditional aggregation pivots in a single scan. The <code>ELSE 0</code> matters: without it, a day with no paid orders would show NULL instead of 0. PostgreSQL can also write <code>COUNT(*) FILTER (WHERE status = \'paid\')</code>.</p>'},

{id:'sql-third-salary-dept',lang:'sql',g:'sql',lv:'m',les:['sx-window'],t:'Third highest salary in each department',
d:'Use DENSE_RANK with PARTITION BY in SQL to find the third highest distinct salary per department. Run the query on a real database in your browser.',
q:`<p>For each department that has at least three distinct salaries, return <code>dept</code> and its third highest distinct salary as <code>salary</code>. Sort by dept.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Asha', 'Eng', 90), (2, 'Ravi', 'Eng', 90), (3, 'Zoya', 'Eng', 80), (4, 'Kiran', 'Eng', 70), (5, 'Meera', 'Ops', 70), (6, 'John', 'Ops', 60);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'A', 'X', 5), (2, 'B', 'X', 4), (3, 'C', 'X', 3), (4, 'D', 'X', 3), (5, 'E', 'Y', 9), (6, 'F', 'Y', 8), (7, 'G', 'Y', 7), (8, 'H', 'Y', 6);`,
start:`SELECT dept, salary
FROM employees;
`,
hints:['Rank salaries inside each department: DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC).','Window functions can\'t go in WHERE, so rank in a CTE and filter rank = 3 outside. Two people can share the third salary, so return each department once.'],
sol:`WITH r AS (
  SELECT dept, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT DISTINCT dept, salary
FROM r
WHERE rnk = 3
ORDER BY dept;
`,ord:1,why:'<p><code>DENSE_RANK</code> counts the two 90s as one place, so Eng\'s third salary is 70, not 80. <code>RANK</code> would skip to 3 for the 80 and give the wrong answer. <code>DISTINCT</code> handles two people sharing the third salary.</p>'},

{id:'sql-dedupe-signups',lang:'sql',g:'sql',lv:'m',les:['sx-window'],t:'Keep the first signup for each email',
d:'Find duplicate rows in SQL with ROW_NUMBER and keep only the earliest one per email. Run the query on a real database in your browser.',
q:`<p>Some people signed up twice. Emails should be compared without case. Return the <code>id</code> of every row to <b>delete</b>: all but the earliest signup (by <code>created_at</code>, then lowest id) for each email. Sort by id.</p>`,
db:`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, created_at TEXT);
INSERT INTO users VALUES (1, 'asha@x.com', '2026-01-03'), (2, 'ravi@x.com', '2026-01-01'), (3, 'Asha@x.com', '2026-01-02'), (4, 'ravi@x.com', '2026-01-05'), (5, 'meera@x.com', '2026-01-01');`,
db2:`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, created_at TEXT);
INSERT INTO users VALUES (1, 'a@b.c', '2026-02-01'), (2, 'A@B.C', '2026-02-01'), (3, 'z@b.c', '2026-01-01');`,
start:`SELECT id
FROM users;
`,
hints:['Number each email\'s rows: ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY created_at, id).','Every row numbered 2 or more is a duplicate to delete.'],
sol:`WITH n AS (
  SELECT id,
         ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY created_at, id) AS rn
  FROM users
)
SELECT id FROM n
WHERE rn > 1
ORDER BY id;
`,ord:1,why:'<p>Row 3 is Asha\'s earliest signup even though its id is higher, so row 1 is the one to delete. The tie-breaker on id makes the result the same every time when two signups share a timestamp. Use it in <code>DELETE FROM users WHERE id IN (...)</code>, then add a unique index on <code>LOWER(email)</code>.</p>'},

{id:'sql-day-over-day',lang:'sql',g:'sql',lv:'m',les:['sx-window'],t:'Day-over-day revenue change',
d:'Compare each day with the previous one in SQL using LAG over daily totals. Run the query on a real database in your browser.',
q:`<p>Return <code>day</code>, the day\'s revenue as <code>revenue</code>, and <code>change</code>: revenue minus the previous day <b>in the data</b> (NULL for the first day). Sort by day.</p>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-12-01', 100), (2, '2026-12-01', 50), (3, '2026-12-02', 120), (4, '2026-12-03', 90), (5, '2026-12-03', 40);`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, day TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-05-02', 10), (2, '2026-05-01', 30);`,
start:`SELECT day, SUM(total) AS revenue
FROM orders
GROUP BY day;
`,
hints:['Get daily totals first, in a CTE.','LAG(revenue) OVER (ORDER BY day) is the previous day\'s revenue, and NULL for the first row.'],
sol:`WITH d AS (
  SELECT day, SUM(total) AS revenue
  FROM orders
  GROUP BY day
)
SELECT day, revenue,
       revenue - LAG(revenue) OVER (ORDER BY day) AS change
FROM d
ORDER BY day;
`,ord:1,why:'<p><code>LAG</code> reads the row before in the window\'s order, so the result is right even when the rows were inserted out of order, as in the hidden data. For a percentage, divide by <code>NULLIF(LAG(revenue) OVER (ORDER BY day), 0)</code>.</p>'},

{id:'sql-top-product-category',lang:'sql',g:'sql',lv:'m',les:['sx-window','sx-joins'],t:'Best-selling product in each category',
d:'Join sales to products and use ROW_NUMBER per category in SQL to pick the top seller, breaking ties by name. Runs on a real database in your browser.',
q:`<p>Return <code>category</code>, <code>product</code> (the name) and <code>units</code> for the product with the most units sold in each category. If two products tie, pick the name that comes first alphabetically. Sort by category.</p>`,
db:`CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE sales (id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1, 'Kettle', 'Home'), (2, 'Lamp', 'Home'), (3, 'Novel', 'Books'), (4, 'Atlas', 'Books');
INSERT INTO sales VALUES (1, 1, 3), (2, 2, 5), (3, 1, 1), (4, 3, 4), (5, 4, 2), (6, 4, 2);`,
db2:`CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE sales (id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1, 'Zip', 'Toys'), (2, 'Yo-yo', 'Toys'), (3, 'Pen', 'Office');
INSERT INTO sales VALUES (1, 1, 2), (2, 2, 2), (3, 3, 1);`,
start:`SELECT p.category, p.name AS product
FROM products p;
`,
hints:['Total the units per product first: join sales to products and GROUP BY the product.','Then ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, name) and keep row 1.'],
sol:`WITH t AS (
  SELECT p.category, p.name AS product, SUM(s.qty) AS units
  FROM products p
  JOIN sales s ON s.product_id = p.id
  GROUP BY p.id, p.category, p.name
),
r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, product) AS rn
  FROM t
)
SELECT category, product, units
FROM r
WHERE rn = 1
ORDER BY category;
`,ord:1,why:'<p>In Books, Novel and Atlas both sold 4, so the tie-breaker picks Atlas. <code>ROW_NUMBER</code> guarantees exactly one row per category; <code>DENSE_RANK</code> would return both tied products.</p>'},

{id:'sql-org-chart',lang:'sql',g:'sql',lv:'h',les:['sx-cte'],t:'Everyone under a manager (recursive CTE)',
d:'Walk a reporting hierarchy with a recursive CTE in SQL and return each person\'s depth below the manager. Run the query on a real database in your browser.',
q:`<p>Return <code>name</code> and <code>depth</code> for everyone who reports to employee 1 directly (depth 1) or indirectly (depth 2, 3, …). Don\'t include employee 1. Sort by depth, then name.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Asha', NULL), (2, 'Ravi', 1), (3, 'Meera', 1), (4, 'John', 2), (5, 'Zoya', 4), (6, 'Omar', NULL), (7, 'Lina', 6);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Boss', NULL), (2, 'B', 1), (3, 'C', 2), (4, 'D', 3), (5, 'E', 4), (6, 'A', 1);`,
start:`WITH RECURSIVE reports AS (
  SELECT id, name, 1 AS depth
  FROM employees
  WHERE manager_id = 1
)
SELECT name, depth FROM reports;
`,
hints:['The anchor selects the direct reports of employee 1 with depth 1.','Add UNION ALL and a recursive step: join employees to reports on employees.manager_id = reports.id, with depth + 1.'],
sol:`WITH RECURSIVE reports AS (
  SELECT id, name, 1 AS depth
  FROM employees
  WHERE manager_id = 1
  UNION ALL
  SELECT e.id, e.name, r.depth + 1
  FROM employees e
  JOIN reports r ON e.manager_id = r.id
)
SELECT name, depth
FROM reports
ORDER BY depth, name;
`,ord:1,why:'<p>Each round adds the reports of the people found in the round before, and the query stops when a round adds nobody. Omar and Lina sit in another branch and never appear. With data that might contain a cycle, add a depth limit such as <code>WHERE r.depth < 20</code>.</p>'},

{id:'sql-above-dept-average',lang:'sql',g:'sql',lv:'m',les:['sx-cte','sx-window'],t:'Employees paid above their department average',
d:'Compare each employee with their own department\'s average salary in SQL, with a window function or a correlated subquery. Run it in your browser.',
q:`<p>Return <code>name</code>, <code>dept</code> and <code>salary</code> of employees whose salary is above the average salary of their own department. Sort by name.</p>`,
db:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Asha', 'Eng', 100), (2, 'Ravi', 'Eng', 80), (3, 'Zoya', 'Eng', 60), (4, 'Meera', 'Ops', 70), (5, 'John', 'Ops', 50);`,
db2:`CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1, 'Solo', 'X', 10), (2, 'Even', 'Y', 5), (3, 'Odd', 'Y', 5), (4, 'Hi', 'Z', 9), (5, 'Lo', 'Z', 1);`,
start:`SELECT name, dept, salary
FROM employees;
`,
hints:['AVG(salary) OVER (PARTITION BY dept) puts the department average on every row.','Compute it in a CTE, then keep rows where salary > that average.'],
sol:`WITH e AS (
  SELECT name, dept, salary,
         AVG(salary) OVER (PARTITION BY dept) AS dept_avg
  FROM employees
)
SELECT name, dept, salary
FROM e
WHERE salary > dept_avg
ORDER BY name;
`,ord:1,why:'<p>The window function reads the table once. A correlated subquery, <code>WHERE salary > (SELECT AVG(salary) FROM employees x WHERE x.dept = e.dept)</code>, gives the same result. Someone alone in a department, or a department where everyone earns the same, is never above the average.</p>'},

{id:'sql-not-cancelled',lang:'sql',g:'sql',lv:'e',les:['sx-nulls'],t:'Orders that are not cancelled (watch the NULLs)',
d:'Filter rows with != in SQL without losing NULL values: return every order that isn\'t cancelled. Run the query on a real database in your browser.',
q:`<p>Return the <code>id</code> of every order whose status is not <code>'cancelled'</code>. Orders with no status (NULL) count as not cancelled. Sort by id.</p>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT);
INSERT INTO orders VALUES (1, 'paid'), (2, 'cancelled'), (3, NULL), (4, 'new');`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT);
INSERT INTO orders VALUES (1, NULL), (2, NULL), (3, 'cancelled');`,
start:`SELECT id
FROM orders
WHERE status <> 'cancelled'
ORDER BY id;
`,
hints:['Run the starting query: order 3 is missing. NULL <> \'cancelled\' is unknown, not true.','Add OR status IS NULL, or compare COALESCE(status, \'\') instead.'],
sol:`SELECT id
FROM orders
WHERE status <> 'cancelled' OR status IS NULL
ORDER BY id;
`,ord:1,why:'<p><code>WHERE</code> keeps only rows where the condition is true, and any comparison with NULL is unknown. PostgreSQL can write <code>status IS DISTINCT FROM \'cancelled\'</code>, and SQLite <code>status IS NOT \'cancelled\'</code>.</p>'},

{id:'sql-december-revenue',lang:'sql',g:'sql',lv:'e',les:['sx-nulls'],t:'Revenue for December, including the last evening',
d:'Filter a timestamp column by month in SQL with a half-open range that includes the whole last day. Run the query on a real database in your browser.',
q:`<p><code>created_at</code> holds timestamps like <code>'2026-12-31 21:15:00'</code>. Return the total of orders created in December 2026 as <code>revenue</code>.</p>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, created_at TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-11-30 23:59:59', 100), (2, '2026-12-01 00:00:00', 200), (3, '2026-12-15 10:00:00', 300), (4, '2026-12-31 21:15:00', 400), (5, '2027-01-01 00:00:00', 500);`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, created_at TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-12-31 23:59:59', 7), (2, '2026-12-31 00:00:00', 3);`,
start:`SELECT SUM(total) AS revenue
FROM orders
WHERE created_at BETWEEN '2026-12-01' AND '2026-12-31';
`,
hints:['The starting query misses the order at 21:15 on the 31st: \'2026-12-31\' means the very start of that day.','Use a half-open range: created_at >= \'2026-12-01\' AND created_at < \'2027-01-01\'.'],
sol:`SELECT SUM(total) AS revenue
FROM orders
WHERE created_at >= '2026-12-01'
  AND created_at < '2027-01-01';
`,why:'<p>A half-open range includes the whole of the last day and still uses an index on <code>created_at</code>. Wrapping the column, as in <code>strftime(\'%Y-%m\', created_at) = \'2026-12\'</code>, gives the right total but can\'t use the index.</p>'},

{id:'sql-login-streaks',lang:'sql',g:'sql',lv:'h',les:['sx-drills','sx-window'],t:'Users with a three-day login streak',
d:'Solve the gaps-and-islands problem in SQL: find users who logged in on at least three consecutive days. Run the query on a real database in your browser.',
q:`<p><code>logins</code> has one row per login; a user can log in several times a day. Return the <code>user_id</code> of everyone who logged in on at least 3 consecutive calendar days. Sort by user_id.</p>`,
db:`CREATE TABLE logins (user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES (1, '2026-12-01'), (1, '2026-12-02'), (1, '2026-12-02'), (1, '2026-12-03'), (2, '2026-12-01'), (2, '2026-12-03'), (2, '2026-12-04'), (3, '2026-12-10'), (3, '2026-12-11');`,
db2:`CREATE TABLE logins (user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES (7, '2026-01-30'), (7, '2026-01-31'), (7, '2026-02-01'), (8, '2026-03-01'), (8, '2026-03-01'), (8, '2026-03-01');`,
start:`SELECT DISTINCT user_id
FROM logins;
`,
hints:['Remove duplicate logins on the same day first: SELECT DISTINCT user_id, login_date.','Consecutive dates minus their row number give the same value. In SQLite: julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date). Group by user and that value and keep groups of 3 or more.'],
sol:`WITH d AS (
  SELECT DISTINCT user_id, login_date FROM logins
),
g AS (
  SELECT user_id,
         julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM d
)
SELECT DISTINCT user_id
FROM g
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id;
`,ord:1,why:'<p>For dates in a streak, the date and the row number both go up by one each step, so their difference stays the same and marks the island. Converting to a day number handles month ends, as in the hidden data. User 8 logged in three times on one day, which isn\'t a streak; that\'s why duplicates are removed first. In PostgreSQL use <code>login_date - CAST(ROW_NUMBER() ... AS int)</code>.</p>'},

{id:'sql-day1-retention',lang:'sql',g:'sql',lv:'h',les:['sx-drills','sx-joins'],t:'Day-1 retention rate',
d:'Calculate day-1 retention in SQL: the share of users who came back the day after signing up. Run the query on a real database in your browser.',
q:`<p>Return <code>retention</code>: the percentage of users with activity on the day after their <code>signup_date</code>, rounded to 1 decimal place.</p>`,
db:`CREATE TABLE users (id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE activity (user_id INTEGER, day TEXT);
INSERT INTO users VALUES (1, '2026-12-01'), (2, '2026-12-01'), (3, '2026-12-02'), (4, '2026-12-03');
INSERT INTO activity VALUES (1, '2026-12-02'), (1, '2026-12-02'), (2, '2026-12-05'), (3, '2026-12-03'), (4, '2026-12-03');`,
db2:`CREATE TABLE users (id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE activity (user_id INTEGER, day TEXT);
INSERT INTO users VALUES (1, '2026-01-31'), (2, '2026-02-01'), (3, '2026-02-01');
INSERT INTO activity VALUES (1, '2026-02-01');`,
start:`SELECT COUNT(*) AS retention
FROM users;
`,
hints:['Start from users and LEFT JOIN activity on the same user and the next day: a.day = date(u.signup_date, \'+1 day\') in SQLite.','Divide COUNT(DISTINCT a.user_id) by COUNT(DISTINCT u.id), multiplying by 100.0 first so the division isn\'t integer division.'],
sol:`SELECT ROUND(100.0 * COUNT(DISTINCT a.user_id) / COUNT(DISTINCT u.id), 1) AS retention
FROM users u
LEFT JOIN activity a
  ON a.user_id = u.id
 AND a.day = date(u.signup_date, '+1 day');
`,why:'<p>The left join keeps users who never came back in the denominator, and <code>DISTINCT</code> stops user 1\'s two visits counting twice. Activity on the signup day itself, like user 4\'s, doesn\'t count. In PostgreSQL write <code>u.signup_date + 1</code>.</p>'},

{id:'sql-monthly-growth',lang:'sql',g:'sql',lv:'h',les:['sx-drills','sx-window'],t:'Month-over-month revenue growth',
d:'Group revenue by month and compare with the previous month in SQL using LAG and NULLIF. Run the query on a real database in your browser.',
q:`<p>Return <code>month</code> (as <code>'YYYY-MM'</code>), <code>revenue</code> and <code>growth_pct</code>: the percentage change from the previous month in the data, rounded to 1 decimal place. It is NULL for the first month and when the previous month\'s revenue was 0. Sort by month.</p>`,
db:`CREATE TABLE orders (id INTEGER PRIMARY KEY, created_at TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-10-03', 100), (2, '2026-10-20', 100), (3, '2026-11-11', 300), (4, '2026-12-01', 150), (5, '2026-12-24', 75);`,
db2:`CREATE TABLE orders (id INTEGER PRIMARY KEY, created_at TEXT, total INTEGER);
INSERT INTO orders VALUES (1, '2026-01-05', 0), (2, '2026-02-05', 50), (3, '2026-03-05', 25);`,
start:`SELECT strftime('%Y-%m', created_at) AS month, SUM(total) AS revenue
FROM orders
GROUP BY month;
`,
hints:['Monthly totals go in a CTE.','growth = (revenue - prev) * 100.0 / NULLIF(prev, 0), where prev is LAG(revenue) OVER (ORDER BY month).'],
sol:`WITH m AS (
  SELECT strftime('%Y-%m', created_at) AS month, SUM(total) AS revenue
  FROM orders
  GROUP BY month
)
SELECT month, revenue,
       ROUND((revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0
             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS growth_pct
FROM m
ORDER BY month;
`,ord:1,why:'<p>November grew 50% on October, and December fell 25%. <code>NULLIF</code> turns a zero previous month into NULL, so the division returns NULL instead of an error, as the hidden data checks. In PostgreSQL use <code>date_trunc(\'month\', created_at)</code>.</p>'},

{id:'sql-double-booked-seats',lang:'sql',g:'sql',lv:'e',les:['sx-group','dd-case'],t:'Find seats booked twice for the same show',
d:'Find duplicate bookings in SQL with GROUP BY and HAVING: seats sold twice for one show. Run the query on a real database in your browser.',
q:`<p>A bug let some seats be sold twice. Return <code>show_id</code>, <code>seat</code> and <code>bookings</code> for every seat with more than one <b>confirmed</b> booking on the same show. Sort by show_id, then seat.</p>`,
db:`CREATE TABLE bookings (id INTEGER PRIMARY KEY, show_id INTEGER, seat TEXT, status TEXT);
INSERT INTO bookings VALUES (1, 7, 'C7', 'confirmed'), (2, 7, 'C7', 'confirmed'), (3, 7, 'C8', 'confirmed'), (4, 8, 'C7', 'confirmed'), (5, 7, 'D1', 'cancelled'), (6, 7, 'D1', 'confirmed');`,
db2:`CREATE TABLE bookings (id INTEGER PRIMARY KEY, show_id INTEGER, seat TEXT, status TEXT);
INSERT INTO bookings VALUES (1, 1, 'A1', 'confirmed'), (2, 1, 'A1', 'confirmed'), (3, 1, 'A1', 'confirmed'), (4, 2, 'A1', 'cancelled'), (5, 2, 'A1', 'cancelled');`,
start:`SELECT show_id, seat
FROM bookings;
`,
hints:['Only confirmed bookings count: filter them in WHERE.','GROUP BY show_id, seat and keep groups with COUNT(*) > 1.'],
sol:`SELECT show_id, seat, COUNT(*) AS bookings
FROM bookings
WHERE status = 'confirmed'
GROUP BY show_id, seat
HAVING COUNT(*) > 1
ORDER BY show_id, seat;
`,ord:1,why:'<p>Seat C7 on show 8 is a different seat from C7 on show 7, so the group needs both columns. A cancelled booking plus a confirmed one is fine. The real fix is a unique index on <code>(show_id, seat)</code> for active bookings, such as a partial unique index <code>WHERE status = \'confirmed\'</code> in PostgreSQL.</p>'},

{id:'sql-friend-suggestions',lang:'sql',g:'sql',lv:'m',les:['sx-joins','gx-graph'],t:'Friends of friends to suggest',
d:'Suggest friends of friends in SQL with a self join and an anti join, ranked by mutual friends. Run the query on a real database in your browser.',
q:`<p><code>friends(a, b)</code> stores each friendship in both directions. For user 1, return <code>user_id</code> and <code>mutual</code> (number of mutual friends) for every friend of a friend who isn\'t user 1 and isn\'t already their friend. Sort by mutual, highest first, then user_id.</p>`,
db:`CREATE TABLE friends (a INTEGER, b INTEGER);
INSERT INTO friends VALUES (1,2),(2,1),(1,3),(3,1),(2,4),(4,2),(3,4),(4,3),(2,5),(5,2),(3,2),(2,3);`,
db2:`CREATE TABLE friends (a INTEGER, b INTEGER);
INSERT INTO friends VALUES (1,2),(2,1),(2,3),(3,2),(3,4),(4,3);`,
start:`SELECT f2.b AS user_id
FROM friends f1
JOIN friends f2 ON f2.a = f1.b
WHERE f1.a = 1;
`,
hints:['f1 holds user 1\'s friends; f2 holds their friends. Remove user 1 with f2.b <> 1.','Remove existing friends with NOT EXISTS (SELECT 1 FROM friends x WHERE x.a = 1 AND x.b = f2.b), then GROUP BY f2.b and COUNT(*) for mutual friends.'],
sol:`SELECT f2.b AS user_id, COUNT(*) AS mutual
FROM friends f1
JOIN friends f2 ON f2.a = f1.b
WHERE f1.a = 1
  AND f2.b <> 1
  AND NOT EXISTS (SELECT 1 FROM friends x WHERE x.a = 1 AND x.b = f2.b)
GROUP BY f2.b
ORDER BY mutual DESC, user_id;
`,ord:1,why:'<p>User 4 is reached through both 2 and 3, so they have 2 mutual friends; user 5 only through 2. Users 2 and 3 are friends of each other, but they\'re already user 1\'s friends, so the anti join drops them. Each extra hop is another self join, which is where graph databases start to win.</p>'}
];

// ---------- DSA problems, each in JavaScript and Python ----------
// p.alt holds the second language: {lang, fn, start, tests, sol}. p.al is its short code, for the lists.
// cases: [name, example?, arguments, expected]. They become tests in both languages.
// cmp: 'inplace' checks the first argument after the call; 'groups' ignores the order of the outer list and of each inner one.
//      'set' ignores the order of the outer list. 'class' tests a class: [name, example?, constructor arguments, calls], and each call is
//      [method, arguments, expected?]. Python gets the method name in snake_case. These problems bring their own start: [JavaScript, Python].
// more: extra tests as [name, JavaScript, Python].
const prPy=v=>v===null?'None':v===true?'True':v===false?'False':Array.isArray(v)?'['+v.map(prPy).join(', ')+']':JSON.stringify(v);
// io: inputs and outputs that are trees or linked lists. io.a names a kind for each argument, io.r for the result.
// 'tree' is a level-order array with null for a missing child, 'list' is an array of values,
// 'lists' is an array of those. 'cyc' is [values, pos]: a list whose last node points back to index pos (-1: no cycle).
// The tests build the nodes before the call and turn a tree or list result back into an array.
const PR_NODE_JS="if(typeof TreeNode==='undefined')globalThis.TreeNode=class{constructor(val=0,left=null,right=null){this.val=val;this.left=left;this.right=right;}};if(typeof ListNode==='undefined')globalThis.ListNode=class{constructor(val=0,next=null){this.val=val;this.next=next;}};"
 +"const _mkT=a=>{if(!a.length||a[0]==null)return null;const r=new TreeNode(a[0]),q=[r];let i=1;while(q.length&&i<a.length){const n=q.shift();if(i<a.length&&a[i]!=null){n.left=new TreeNode(a[i]);q.push(n.left);}i++;if(i<a.length&&a[i]!=null){n.right=new TreeNode(a[i]);q.push(n.right);}i++;}return r;};"
 +"const _arT=r=>{const o=[],q=[r];let k=0;while(k<q.length){const n=q[k++];if(n==null){o.push(null);continue;}o.push(n.val);q.push(n.left,n.right);if(q.length>20000)return 'too many nodes';}while(o.length&&o[o.length-1]==null)o.pop();return o;};"
 +"const _mkL=a=>{let h=null;for(let i=a.length-1;i>=0;i--)h=new ListNode(a[i],h);return h;};"
 +"const _mkLs=a=>a.map(_mkL);"
 +"const _mkC=([a,p])=>{const h=_mkL(a);if(p>=0){let t=h,n=h,i=0;while(t.next)t=t.next;while(i++<p)n=n.next;t.next=n;}return h;};"
 +"const _arL=h=>{const o=[];while(h){o.push(h.val);h=h.next;if(o.length>10000)return 'the list never ends: is there a cycle?';}return o;};";
const PR_NODE_PY=`_g = globals()
if "TreeNode" not in _g:
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val, self.left, self.right = val, left, right
    _g["TreeNode"] = TreeNode
if "ListNode" not in _g:
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val, self.next = val, next
    _g["ListNode"] = ListNode
TreeNode, ListNode = _g["TreeNode"], _g["ListNode"]
# Python frees a chain of nodes by nested calls, and a very long one overflows the browser's stack. So every node is kept
# in a list, and the links are cut one by one when the next test starts and at the end (_cx_cut in coding.js).
if "_cx_nodes" not in _g:
    _g["_cx_nodes"] = []
    def _keep(cls):
        init = cls.__init__
        def __init__(self, *a, **k):
            init(self, *a, **k)
            _g["_cx_nodes"].append(self)
        cls.__init__ = __init__
    _keep(TreeNode); _keep(ListNode)
_g["_cx_cut"]()
def _mkT(a):
    if not a or a[0] is None:
        return None
    r = TreeNode(a[0]); q = [r]; i = 1
    while q and i < len(a):
        n = q.pop(0)
        if i < len(a) and a[i] is not None:
            n.left = TreeNode(a[i]); q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None:
            n.right = TreeNode(a[i]); q.append(n.right)
        i += 1
    return r
def _arT(r):
    o, q, k = [], [r], 0
    while k < len(q):
        n = q[k]; k += 1
        if n is None:
            o.append(None); continue
        o.append(n.val); q += [n.left, n.right]
        if len(q) > 20000:
            return "too many nodes"
    while o and o[-1] is None:
        o.pop()
    return o
def _mkL(a):
    h = None
    for v in reversed(a):
        h = ListNode(v, h)
    return h
def _mkLs(a):
    return [_mkL(x) for x in a]
def _mkC(ap):
    a, p = ap; h = _mkL(a)
    if p >= 0:
        t = n = h
        while t.next:
            t = t.next
        for _ in range(p):
            n = n.next
        t.next = n
    return h
def _arL(h):
    o = []
    while h:
        o.append(h.val); h = h.next
        if len(o) > 10000:
            return "the list never ends: is there a cycle?"
    return o
`;
const prSnake=s=>s.replace(/[A-Z]/g,c=>'_'+c.toLowerCase());
const prCalls=(py,name,[,,args,calls])=>{const f=py?prPy:JSON.stringify,A=a=>a.map(f).join(', '),m=s=>py?prSnake(s):s;
  return [py?`o = ${name}(${A(args)})`:`const o=new ${name}(${A(args)});`].concat(calls.map(([k,a,...e])=>{const c=`${m(k)}(${A(a)})`;
    return !e.length?`o.${c}${py?'':';'}`:py?`r = o.${c}\nassert r == ${f(e[0])}, ${JSON.stringify(c+': expected '+f(e[0])+', got ')} + repr(r)`:`t.eq(o.${c},${f(e[0])},${JSON.stringify(c)});`;})).join('\n');};
const prCases=(fn,py,cases,cmp,more,io)=>{
  if(cmp==='class')return [0,1].map(i=>cases.map(c=>({n:c[0],c:prCalls(i,i?py:fn,c),...(c[1]&&{ex:1})})).concat((more||[]).filter(m=>m[1+i]).map(m=>({n:m[0],c:m[1+i]}))));
  const K=io&&io.a||[],R=io&&io.r,mk={tree:'_mkT',list:'_mkL',lists:'_mkLs',cyc:'_mkC'},back={tree:'_arT',list:'_arL'};
  const js=(a,e)=>{const A=a.map((x,i)=>K[i]?`${mk[K[i]]}(${JSON.stringify(x)})`:JSON.stringify(x)).join(','),E=JSON.stringify(e);
    if(io)return `{${PR_NODE_JS}t.eq(${R?back[R]+'(':''}${fn}(${A})${R?')':''},${E});}`;
    return cmp==='inplace'?`{const a=${JSON.stringify(a[0])};${fn}(a${a.slice(1).map(x=>','+JSON.stringify(x)).join('')});t.eq(a,${E});}`
      :cmp==='set'?`{const n=g=>g.map(x=>JSON.stringify(x)).sort();t.eq(n(${fn}(${A})),n(${E}));}`
      :cmp==='groups'?`{const n=g=>g.map(x=>[...x].sort()).map(x=>JSON.stringify(x)).sort();t.eq(n(${fn}(${A})),n(${E}));}`:`t.eq(${fn}(${A}),${E});`;};
  const p=(a,e)=>{const A=a.map((x,i)=>K[i]?`${mk[K[i]]}(${prPy(x)})`:prPy(x)).join(', '),E=prPy(e);
    if(io)return `${PR_NODE_PY}r = ${R?back[R]+'(':''}${py}(${A})${R?')':''}\nassert r == ${E}, "Expected " + repr(${E}) + ", got " + repr(r)`;
    return cmp==='inplace'?`a = ${prPy(a[0])}\n${py}(${['a'].concat(a.slice(1).map(prPy)).join(', ')})\nassert a == ${E}, f"Expected ${E.replace(/[{}"]/g,m=>m==='"'?"'":m+m)}, got {a}"`
      :cmp==='set'?`r = ${py}(${A})\nassert sorted(r) == sorted(${E}), r`
      :cmp==='groups'?`r = ${py}(${A})\nassert sorted(sorted(g) for g in r) == sorted(sorted(g) for g in ${E}), r`:`r = ${py}(${A})\nassert r == ${E}, "Expected " + repr(${E}) + ", got " + repr(r)`;};
  return ['js','py'].map((l,i)=>cases.map(([n,ex,...io])=>{const pairs=[];for(let k=0;k<io.length;k+=2)pairs.push([io[k],io[k+1]]);const t={n,c:pairs.map(([a,e])=>(i?p:js)(a,e)).join('\n')};if(ex)t.ex=1;return t;})
    .concat((more||[]).filter(m=>m[1+i]).map(m=>({n:m[0],c:(io?(i?PR_NODE_PY:'{'+PR_NODE_JS):'')+m[1+i]+(io&&!i?'}':'')}))));
};
const prStub=(js,py)=>[`function ${js} {\n  // your code\n}\n`,`def ${py}:\n    # your code\n    pass\n`];
// The node classes the tests use, shown above the function so the reader knows their shape.
const PR_HEAD={tree:['// class TreeNode { constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }\n','# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None): self.val, self.left, self.right = val, left, right\n'],
  list:['// class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }\n','# class ListNode:\n#     def __init__(self, val=0, next=None): self.val, self.next = val, next\n']};
const prHead=io=>{if(!io)return['',''];const k=[...(io.a||[]),io.r].some(x=>x==='tree')?'tree':'list';return PR_HEAD[k];};
const prDsa=o=>{const [fn]=o.js.split('('),[pf]=o.py.split('('),[a,b]=prCases(fn,pf,o.cases,o.cmp,o.more,o.io),[s0,t0]=o.start||prStub(o.js,o.py),[hj,hp]=prHead(o.io),s=hj+s0,t=hp+t0;
  PROBS.push({id:o.id,slug:'practice-dsa-'+o.id,lang:'js',g:o.g||'dsa',lv:o.lv,les:o.les,t:o.t,fn,d:o.d,q:o.q,start:s,tests:a,hints:o.hints,sol:o.sol,why:o.why,raw:{cases:o.cases,cmp:o.cmp,io:o.io},alt:{lang:'py',fn:pf,start:t,tests:b,sol:o.psol}});};

prDsa({id:'contains-duplicate',lv:'e',les:['al-approach','al-hash'],t:'Contains duplicate',js:'hasDuplicate(nums)',py:'has_duplicate(nums)',
d:'Check whether an array contains a duplicate in O(n) with a set. Solve it in JavaScript or Python and run the tests in your browser.',
q:`<p>Return <code>true</code> if any value appears more than once in <code>nums</code>, and <code>false</code> if every value is different.</p>
<pre>[1, 2, 3, 1]  ->  true
[1, 2, 3, 4]  ->  false</pre>
<p>Aim for O(n) time.</p>`,
cases:[['[1, 2, 3, 1]',1,[[1,2,3,1]],true],['[1, 2, 3, 4]',1,[[1,2,3,4]],false],['Empty and one item',0,[[]],false,[[5]],false],['Negative numbers and zero',0,[[-1,0,1,-1]],true,[[0,-0+1,-1]],false]],
more:[['Large input runs fast',`const a=Array.from({length:200000},(_,i)=>i);const s=Date.now();t.eq(hasDuplicate(a),false);t.ok(Date.now()-s<1000,'use a set, not two loops');`,`import time
a = list(range(200000))
s = time.time()
assert has_duplicate(a) is False
assert time.time() - s < 3, "use a set, not two loops"`]],
hints:['For each number, the question is "have I seen this before?". Which structure answers that fastest?','Add each number to a set. If it is already there, you are done.'],
sol:`function hasDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
`,psol:`def has_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
`,why:'<p>O(n) time and O(n) space. Comparing the size of a set with the length of the array is shorter, but it always reads the whole input, while the loop can stop early. Sorting first uses less memory and takes O(n log n).</p>'});

prDsa({id:'buy-sell-stock',lv:'e',les:['al-inplace'],t:'Best time to buy and sell',js:'maxProfit(prices)',py:'max_profit(prices)',
d:'Find the best profit from one buy and one sell in a single pass. Practice this common array question in JavaScript or Python with tests.',
q:`<p><code>prices[i]</code> is the price on day <code>i</code>. You may buy once and sell once, on a later day. Return the largest profit you can make, or <code>0</code> if no trade makes a profit.</p>
<pre>[7, 1, 5, 3, 6, 4]  ->  5   (buy at 1, sell at 6)
[7, 6, 4, 3, 1]     ->  0</pre>`,
cases:[['[7, 1, 5, 3, 6, 4]',1,[[7,1,5,3,6,4]],5],['Prices only fall',1,[[7,6,4,3,1]],0],['Lowest price comes last',0,[[3,8,1]],5],['One day, or none',0,[[5]],0,[[]],0],['Prices only rise',0,[[1,2,3,9]],8]],
more:[['Large input runs fast',`const a=Array.from({length:200000},(_,i)=>200000-i);const s=Date.now();t.eq(maxProfit(a),0);t.ok(Date.now()-s<1000,'aim for one pass');`,`import time
a = list(range(200000, 0, -1))
s = time.time()
assert max_profit(a) == 0
assert time.time() - s < 3, "aim for one pass"`]],
hints:['If you sell today, which earlier day would you like to have bought on?','Remember the lowest price so far. Today\'s best profit is the price minus that.'],
sol:`function maxProfit(prices) {
  let low = Infinity, best = 0;
  for (const price of prices) {
    low = Math.min(low, price);
    best = Math.max(best, price - low);
  }
  return best;
}
`,psol:`def max_profit(prices):
    low, best = float("inf"), 0
    for price in prices:
        low = min(low, price)
        best = max(best, price - low)
    return best
`,why:'<p>One pass, O(1) space. Taking the lowest and the highest price of the whole array is the usual mistake: the highest may come before the lowest.</p>'});

prDsa({id:'move-zeroes',lv:'e',les:['al-inplace'],t:'Move zeroes',js:'moveZeroes(nums)',py:'move_zeroes(nums)',cmp:'inplace',
d:'Move all zeroes to the end of an array in place with a read and a write pointer. Solve it in JavaScript or Python in your browser.',
q:`<p>Move every <code>0</code> in <code>nums</code> to the end and keep the other numbers in their order. Change the array itself. The tests look at the array after your function has run, not at what it returns.</p>
<pre>[0, 1, 0, 3, 12]  ->  [1, 3, 12, 0, 0]</pre>
<p>Use O(1) extra space.</p>`,
cases:[['[0, 1, 0, 3, 12]',1,[[0,1,0,3,12]],[1,3,12,0,0]],['No zeroes',1,[[1,2,3]],[1,2,3]],['Only zeroes',0,[[0,0]],[0,0]],['Empty, and a single zero',0,[[]],[],[[0]],[0]],['Negative numbers stay in order',0,[[0,-1,0,-2,5,0]],[-1,-2,5,0,0,0]]],
hints:['Keep an index for the next place a non-zero number should go.','When you find a non-zero number, swap it with the item at that index, then move the index on.'],
sol:`function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
}
`,psol:`def move_zeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
`,why:'<p>Everything before <code>write</code> is non-zero and in order. That stays true after every step, which is why the result is right. O(n) time and O(1) space.</p>'});

prDsa({id:'rotate-array',lv:'m',les:['al-inplace'],t:'Rotate an array',js:'rotate(nums, k)',py:'rotate(nums, k)',cmp:'inplace',
d:'Rotate an array to the right by k steps in place with three reversals. Write it in JavaScript or Python and run the tests.',
q:`<p>Rotate <code>nums</code> to the right by <code>k</code> steps. Change the array itself. <code>k</code> can be larger than the array.</p>
<pre>nums = [1, 2, 3, 4, 5], k = 2  ->  [4, 5, 1, 2, 3]</pre>
<p>Try to use O(1) extra space.</p>`,
cases:[['[1, 2, 3, 4, 5] by 2',1,[[1,2,3,4,5],2],[4,5,1,2,3]],['By 0',1,[[1,2,3],0],[1,2,3]],['k larger than the array',0,[[1,2,3],5],[2,3,1]],['By exactly the length',0,[[1,2,3],3],[1,2,3]],['Empty, and one item',0,[[],3],[],[[9],4],[9]]],
hints:['Rotating by the full length changes nothing, so use k % n. Mind the empty array.','Reverse the whole array. Then reverse the first k items, and then the rest.'],
sol:`function rotate(nums, k) {
  const n = nums.length;
  if (n === 0) return;
  k %= n;
  const reverse = (l, r) => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++;
      r--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
}
`,psol:`def rotate(nums, k):
    n = len(nums)
    if n == 0:
        return
    k %= n

    def reverse(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
`,why:'<p>Reversing everything brings the last <code>k</code> items to the front, but backwards. The two smaller reversals put each part in the right order again. O(n) time and O(1) space. Copying into a new array is easier, and uses O(n) space.</p>'});

prDsa({id:'product-except-self',lv:'m',les:['al-prefix'],t:'Product of array except self',js:'productExceptSelf(nums)',py:'product_except_self(nums)',
d:'Compute the product of all other items without division, using a left and a right pass. JavaScript or Python, with tests in your browser.',
q:`<p>Return an array where each position holds the product of all <b>other</b> numbers in <code>nums</code>. Don't use division. <code>nums</code> has at least two items.</p>
<pre>[1, 2, 3, 4]  ->  [24, 12, 8, 6]</pre>
<p>Aim for O(n) time.</p>`,
cases:[['[1, 2, 3, 4]',1,[[1,2,3,4]],[24,12,8,6]],['Two items',1,[[5,7]],[7,5]],['One zero',0,[[2,0,4]],[0,8,0]],['Two zeroes',0,[[0,3,0]],[0,0,0]],['Negative numbers',0,[[-1,2,-3]],[-6,3,-2]]],
more:[['Large input runs fast',`const a=new Array(100000).fill(1);a[5]=2;const s=Date.now();const r=productExceptSelf(a);t.eq(r[5],1);t.eq(r[6],2);t.ok(Date.now()-s<1000,'aim for O(n)');`,`import time
a = [1] * 100000
a[5] = 2
s = time.time()
r = product_except_self(a)
assert r[5] == 1 and r[6] == 2
assert time.time() - s < 3, "aim for O(n)"`]],
hints:['The answer at i is everything to the left of i, times everything to the right of i.','Fill the result with the left products in one pass. In a second pass from the end, multiply by the right products.'],
sol:`function productExceptSelf(nums) {
  const out = new Array(nums.length).fill(1);
  let left = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= right;
    right *= nums[i];
  }
  return out.map(x => x + 0);   // turns -0 into 0
}
`,psol:`def product_except_self(nums):
    out = [1] * len(nums)
    left = 1
    for i in range(len(nums)):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out
`,why:'<p>Two passes, so O(n) time, and O(1) space besides the result. Zeroes need no special case, which is the advantage over dividing the total product.</p>'});

prDsa({id:'subarray-sum-k',lv:'m',les:['al-prefix','al-hash'],t:'Subarray sum equals k',js:'subarraySum(nums, k)',py:'subarray_sum(nums, k)',
d:'Count the subarrays that add up to k in O(n) with prefix sums and a hash map. Solve it in JavaScript or Python and run the tests.',
q:`<p>Return how many runs of neighbouring items in <code>nums</code> add up to exactly <code>k</code>. The numbers can be negative.</p>
<pre>nums = [1, 1, 1], k = 2  ->  2
nums = [1, 2, 3], k = 3  ->  2   ([1, 2] and [3])</pre>`,
cases:[['[1, 1, 1], k = 2',1,[[1,1,1],2],2],['[1, 2, 3], k = 3',1,[[1,2,3],3],2],['Negative numbers',0,[[1,-1,0],0],3],['No match',0,[[1,2],10],0],['Empty array with k = 0',0,[[],0],0],['A mix of signs',0,[[3,4,-7,1,3,3,1,-4],7],4]],
more:[['Large input runs fast',`const a=new Array(100000).fill(1);const s=Date.now();t.eq(subarraySum(a,50000),50001);t.ok(Date.now()-s<1000,'aim for O(n)');`,`import time
a = [1] * 100000
s = time.time()
assert subarray_sum(a, 50000) == 50001
assert time.time() - s < 3, "aim for O(n)"`]],
hints:['The sum of a run is the difference of two prefix sums.','At each item, count how many earlier prefix sums equal sum - k. Keep those counts in a map that starts with 0 seen once.'],
sol:`function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}
`,psol:`def subarray_sum(nums, k):
    seen = {0: 1}
    total = count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
`,why:'<p>O(n) time and space. A sliding window doesn\'t work here, because a negative number can lower the sum when the window grows. The <code>0</code> in the map stands for the empty prefix, so runs that start at index 0 are counted.</p>'});

prDsa({id:'min-subarray-len',lv:'m',les:['al-window'],t:'Smallest subarray with a given sum',js:'minSubarrayLen(target, nums)',py:'min_subarray_len(target, nums)',
d:'Find the shortest subarray with a sum of at least target using a sliding window. Practice in JavaScript or Python with tests in your browser.',
q:`<p>All numbers in <code>nums</code> are positive. Return the length of the shortest run of neighbouring items with a sum of <b>at least</b> <code>target</code>. Return <code>0</code> if there isn't one.</p>
<pre>target = 7, nums = [2, 3, 1, 2, 4, 3]  ->  2   ([4, 3])</pre>`,
cases:[['target 7, [2, 3, 1, 2, 4, 3]',1,[7,[2,3,1,2,4,3]],2],['Not possible',1,[11,[1,1,1]],0],['One item is enough',0,[4,[1,4,4]],1],['Needs the whole array',0,[15,[1,2,3,4,5]],5],['Empty array',0,[3,[]],0]],
more:[['Large input runs fast',`const a=new Array(200000).fill(1);const s=Date.now();t.eq(minSubarrayLen(100000,a),100000);t.ok(Date.now()-s<1000,'use a sliding window');`,`import time
a = [1] * 200000
s = time.time()
assert min_subarray_len(100000, a) == 100000
assert time.time() - s < 3, "use a sliding window"`]],
hints:['Add items on the right until the sum is large enough.','While the sum is large enough, record the length and remove the item on the left.'],
sol:`function minSubarrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}
`,psol:`def min_subarray_len(target, nums):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best
`,why:'<p>Each item enters the window once and leaves at most once, so it\'s O(n) with O(1) space. The length is recorded inside the inner loop, because you want the shortest window that still works.</p>'});

prDsa({id:'container-water',lv:'m',les:['al-twoptr'],t:'Container with most water',js:'maxArea(heights)',py:'max_area(heights)',
d:'Solve Container With Most Water with two pointers in O(n). Write the solution in JavaScript or Python and run the tests in your browser.',
q:`<p>Each number is the height of a wall, and the walls stand one step apart. Choose two walls that hold the most water between them. The amount is the distance between them times the shorter height. Return that amount.</p>
<pre>[1, 8, 6, 2, 5, 4, 8, 3, 7]  ->  49   (heights 8 and 7, 7 steps apart)</pre>`,
cases:[['[1, 8, 6, 2, 5, 4, 8, 3, 7]',1,[[1,8,6,2,5,4,8,3,7]],49],['Two walls',1,[[1,1]],1],['Tall walls close together',0,[[1,2,100,100,2,1]],100],['Rising heights',0,[[1,2,3,4,5]],6],['A wall of height 0',0,[[0,5]],0]],
more:[['Large input runs fast',`const a=new Array(100000).fill(3);const s=Date.now();t.eq(maxArea(a),299997);t.ok(Date.now()-s<1000,'aim for O(n)');`,`import time
a = [3] * 100000
s = time.time()
assert max_area(a) == 299997
assert time.time() - s < 3, "aim for O(n)"`]],
hints:['Start with the two outer walls, which are the furthest apart.','Move the shorter wall inwards. Moving the taller one can never give more water.'],
sol:`function maxArea(heights) {
  let l = 0, r = heights.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(heights[l], heights[r]));
    if (heights[l] < heights[r]) l++;
    else r--;
  }
  return best;
}
`,psol:`def max_area(heights):
    l, r, best = 0, len(heights) - 1, 0
    while l < r:
        best = max(best, (r - l) * min(heights[l], heights[r]))
        if heights[l] < heights[r]:
            l += 1
        else:
            r -= 1
    return best
`,why:'<p>The shorter wall limits the height. With any closer partner it holds less water than now, so it can be dropped. Each step drops one wall: O(n) time and O(1) space.</p>'});

prDsa({id:'three-sum',lv:'m',les:['al-twoptr'],t:'Three sum',js:'threeSum(nums)',py:'three_sum(nums)',cmp:'groups',
d:'Find all unique triplets that add up to zero by sorting and using two pointers. Solve 3Sum in JavaScript or Python with tests.',
q:`<p>Return every <b>different</b> set of three numbers from <code>nums</code> that adds up to 0. Each position can be used once per set, and the same set must not appear twice. The order doesn't matter.</p>
<pre>[-1, 0, 1, 2, -1, -4]  ->  [[-1, -1, 2], [-1, 0, 1]]</pre>
<p>Aim for O(n²) time.</p>`,
cases:[['[-1, 0, 1, 2, -1, -4]',1,[[-1,0,1,2,-1,-4]],[[-1,-1,2],[-1,0,1]]],['No answer',1,[[1,2,3]],[]],['All zeroes',0,[[0,0,0,0]],[[0,0,0]]],['Many repeats',0,[[-2,0,0,2,2]],[[-2,0,2]]],['Fewer than three numbers',0,[[0,0]],[],[[]],[]]],
more:[['Larger input runs fast',`const a=Array.from({length:1500},(_,i)=>i+1);const s=Date.now();t.eq(threeSum(a),[]);t.ok(Date.now()-s<1500,'aim for O(n^2)');`,`import time
a = list(range(1, 801))
s = time.time()
assert three_sum(a) == []
assert time.time() - s < 5, "aim for O(n^2)"`]],
hints:['Sort first. Fix one number, and look for a pair that adds up to its negative.','Skip a fixed number that equals the one before it. After a match, move past equal numbers too.'],
sol:`function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;                       // three positive numbers can't make 0
    if (i > 0 && a[i] === a[i - 1]) continue;
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        l++;
        r--;
        while (l < r && a[l] === a[l - 1]) l++;
      }
    }
  }
  return out;
}
`,psol:`def three_sum(nums):
    a = sorted(nums)
    out = []
    for i in range(len(a) - 2):
        if a[i] > 0:  # three positive numbers can't make 0
            break
        if i > 0 and a[i] == a[i - 1]:
            continue
        l, r = i + 1, len(a) - 1
        while l < r:
            total = a[i] + a[l] + a[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                out.append([a[i], a[l], a[r]])
                l += 1
                r -= 1
                while l < r and a[l] == a[l - 1]:
                    l += 1
    return out
`,why:'<p>Sorting costs O(n log n), and the pair search runs once for each number, so the total is O(n²). Skipping equal neighbours avoids duplicates without a set of results.</p>'});

prDsa({id:'first-last-position',g:'dsa-s',lv:'m',les:['al-bsearch'],t:'First and last position',js:'searchRange(nums, target)',py:'search_range(nums, target)',
d:'Find the first and last position of a value in a sorted array with two binary searches. JavaScript or Python, with tests in your browser.',
q:`<p><code>nums</code> is sorted and can hold duplicates. Return the first and the last index of <code>target</code>, or <code>[-1, -1]</code> if it isn't there.</p>
<pre>nums = [5, 7, 7, 8, 8, 10], target = 8  ->  [3, 4]</pre>
<p>Aim for O(log n) time.</p>`,
cases:[['Target 8',1,[[5,7,7,8,8,10],8],[3,4]],['Missing value',1,[[5,7,7,8,8,10],6],[-1,-1]],['Empty array',0,[[],0],[-1,-1]],['All equal',0,[[2,2,2],2],[0,2]],['At the edges',0,[[1,2,3],1],[0,0],[[1,2,3],3],[2,2]],['Larger than everything',0,[[1,2],5],[-1,-1]]],
more:[['Reads few items',`const a=new Array(100000).fill(7);let reads=0;const p=new Proxy(a,{get(o,k){if(/^\\d+$/.test(String(k)))reads++;return o[k];}});t.eq(searchRange(p,7),[0,99999]);t.ok(reads<200,'use binary search for both ends (read '+reads+' items)');`,`class _L(list):
    reads = 0
    def __getitem__(self, i):
        _L.reads += 1
        return list.__getitem__(self, i)
assert list(search_range(_L([7] * 100000), 7)) == [0, 99999]
assert _L.reads < 200, "use binary search for both ends"`]],
hints:['Write one helper: the first index where the value is at least x.','The first position is the first index with a value >= target. The last is one before the first index with a value > target.'],
sol:`function searchRange(nums, target) {
  const firstIndex = test => {
    let lo = 0, hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (test(nums[mid])) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  };
  const first = firstIndex(v => v >= target);
  if (first === nums.length || nums[first] !== target) return [-1, -1];
  return [first, firstIndex(v => v > target) - 1];
}
`,psol:`def search_range(nums, target):
    def first_index(test):
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if test(nums[mid]):
                hi = mid
            else:
                lo = mid + 1
        return lo

    first = first_index(lambda v: v >= target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, first_index(lambda v: v > target) - 1]
`,why:'<p>Two boundary searches, each O(log n). Finding one match and walking outwards looks fine, but it\'s O(n) when the whole array holds the same value. In Python, <code>bisect_left</code> and <code>bisect_right</code> do the same.</p>'});

prDsa({id:'search-rotated',g:'dsa-s',lv:'m',les:['al-bsanswer'],t:'Search in a rotated sorted array',js:'searchRotated(nums, target)',py:'search_rotated(nums, target)',
d:'Search a rotated sorted array in O(log n): find the sorted half, then choose a side. Solve it in JavaScript or Python with tests.',
q:`<p>A sorted array without duplicates was rotated, for example from <code>[0, 1, 2, 4, 5, 6, 7]</code> to <code>[4, 5, 6, 7, 0, 1, 2]</code>. Return the index of <code>target</code>, or <code>-1</code>.</p>
<pre>nums = [4, 5, 6, 7, 0, 1, 2], target = 0  ->  4</pre>
<p>Aim for O(log n) time.</p>`,
cases:[['Target 0',1,[[4,5,6,7,0,1,2],0],4],['Missing value',1,[[4,5,6,7,0,1,2],3],-1],['Not rotated',0,[[1,2,3,4,5],4],3],['Two items',0,[[3,1],1],1,[[3,1],3],0],['Empty, and one item',0,[[],1],-1,[[1],1],0],['Every position',0,[[6,7,1,2,3,4,5],6],0,[[6,7,1,2,3,4,5],7],1,[[6,7,1,2,3,4,5],1],2,[[6,7,1,2,3,4,5],5],6]],
hints:['Cut the array in the middle. At least one half is in sorted order.','Find the sorted half by comparing nums[lo] with nums[mid]. If the target lies within its limits, go there. If not, go to the other half.'],
sol:`function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
`,psol:`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
`,why:'<p>Each step drops half of the range, so it\'s O(log n). The <code>&lt;=</code> in <code>nums[lo] &lt;= nums[mid]</code> matters when two items are left and <code>lo</code> and <code>mid</code> are the same index.</p>'});

prDsa({id:'min-reading-speed',g:'dsa-s',lv:'m',les:['al-bsanswer'],t:'Smallest reading speed',js:'minSpeed(piles, hours)',py:'min_speed(piles, hours)',
d:'Find the smallest speed that finishes in time with binary search on the answer. Practice this pattern in JavaScript or Python with tests.',
q:`<p>You have piles of pages to read, and <code>hours</code> hours. Each hour you choose one pile and read up to <code>s</code> pages from it. If the pile has fewer pages left, you finish it and rest until the next hour. Return the smallest whole number <code>s</code> that lets you finish in time.</p>
<p>There are never more piles than hours, so an answer always exists.</p>
<pre>piles = [3, 6, 7, 11], hours = 8  ->  4</pre>`,
cases:[['[3, 6, 7, 11] in 8 hours',1,[[3,6,7,11],8],4],['One hour for each pile',1,[[30,11,23,4,20],5],30],['One extra hour',0,[[30,11,23,4,20],6],23],['Plenty of time',0,[[5],100],1],['One pile',0,[[10],3],4]],
more:[['Very large piles',`const s=Date.now();t.eq(minSpeed([1000000000],2),500000000);t.ok(Date.now()-s<1000,'don\\'t try every speed: use binary search');`,`import time
s = time.time()
assert min_speed([1000000000], 2) == 500000000
assert time.time() - s < 3, "don't try every speed: use binary search"`]],
hints:['If a speed is fast enough, every higher speed is too. So the speeds go no, no, no, yes, yes.','Search between 1 and the largest pile. At speed s, a pile of p pages takes ceil(p / s) hours.'],
sol:`function minSpeed(piles, hours) {
  const hoursAt = s => piles.reduce((total, p) => total + Math.ceil(p / s), 0);
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (hoursAt(mid) <= hours) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
`,psol:`def min_speed(piles, hours):
    def hours_at(s):
        return sum((p + s - 1) // s for p in piles)  # rounds up

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_at(mid) <= hours:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,why:'<p>This is binary search on the answer. Each check costs O(n), and there are about log₂(largest pile) checks, so the total is O(n log m). The same shape solves shipping capacity and splitting an array into k parts.</p>'});

prDsa({id:'merge-sort',g:'dsa-s',lv:'m',les:['al-merge','al-recursion'],t:'Merge sort',js:'mergeSort(nums)',py:'merge_sort(nums)',
d:'Write merge sort yourself: split, sort the halves and merge. Run your JavaScript or Python solution against tests in your browser.',
q:`<p>Return a new array with the numbers of <code>nums</code> in ascending order. Write merge sort yourself, without the built-in sort.</p>
<pre>[5, 2, 8, 1]  ->  [1, 2, 5, 8]</pre>`,
cases:[['[5, 2, 8, 1]',1,[[5,2,8,1]],[1,2,5,8]],['Empty, and one item',1,[[]],[],[[3]],[3]],['Duplicates and negative numbers',0,[[3,-1,3,0,-1]],[-1,-1,0,3,3]],['Compares numbers, not text',0,[[10,9,1,100]],[1,9,10,100]],['Already sorted, and reversed',0,[[1,2,3]],[1,2,3],[[3,2,1]],[1,2,3]]],
more:[['The built-in sort isn\'t used',`const S=Array.prototype.sort,T=Array.prototype.toSorted;let used=false;Array.prototype.sort=function(...a){used=true;return S.apply(this,a);};if(T)Array.prototype.toSorted=function(...a){used=true;return T.apply(this,a);};try{mergeSort([3,1,2]);}finally{Array.prototype.sort=S;if(T)Array.prototype.toSorted=T;}t.ok(!used,'write the sort yourself');`,`import builtins
_real = builtins.sorted
def _no(*a, **k):
    raise AssertionError("write the sort yourself")
builtins.sorted = _no
try:
    assert merge_sort([3, 1, 2]) == [1, 2, 3]
finally:
    builtins.sorted = _real`],
['Large input runs fast',`const a=Array.from({length:50000},(_,i)=>(i*7919)%50021);const e=[...a].sort((x,y)=>x-y);const s=Date.now();const r=mergeSort(a);t.ok(Array.isArray(r)&&r.length===e.length&&r.every((x,i)=>x===e[i]),'the result isn\\'t sorted correctly');t.ok(Date.now()-s<1500,'aim for O(n log n)');`,`import time
a = [(i * 7919) % 20011 for i in range(20000)]
e = sorted(a)
s = time.time()
assert merge_sort(a) == e
assert time.time() - s < 5, "aim for O(n log n)"`]],
hints:['An array with 0 or 1 items is already sorted. That\'s the base case.','Sort both halves with the same function. Then merge them by taking the smaller front item each time.'],
sol:`function mergeSort(nums) {
  if (nums.length <= 1) return [...nums];
  const mid = nums.length >> 1;
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) out.push(left[i++]);
    else out.push(right[j++]);
  }
  while (i < left.length) out.push(left[i++]);
  while (j < right.length) out.push(right[j++]);
  return out;
}
`,psol:`def merge_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    left, right = merge_sort(nums[:mid]), merge_sort(nums[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]
`,why:'<p>There are log n levels of splitting, and each level merges n items: O(n log n) in every case, with O(n) extra space. The <code>&lt;=</code> keeps equal items in their order, so the sort is stable.</p>'});

prDsa({id:'kth-largest',g:'dsa-s',lv:'m',les:['al-quick','al-structures'],t:'Kth largest element',js:'kthLargest(nums, k)',py:'kth_largest(nums, k)',
d:'Find the kth largest element with quickselect or a heap. Write it in JavaScript or Python and run the tests in your browser.',
q:`<p>Return the <code>k</code>th largest number in <code>nums</code>, counting duplicates. <code>k</code> is always valid.</p>
<pre>nums = [3, 2, 1, 5, 6, 4], k = 2           ->  5
nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4  ->  4</pre>
<p>Sorting works. Can you do it without sorting everything?</p>`,
cases:[['k = 2',1,[[3,2,1,5,6,4],2],5],['With duplicates, k = 4',1,[[3,2,3,1,2,4,5,5,6],4],4],['One item',0,[[7],1],7],['The smallest',0,[[2,1,3],3],1],['Negative numbers',0,[[-5,-2,-9],1],-2],['Compares numbers, not text',0,[[10,9,100],2],10]],
more:[['Many equal items',`const a=new Array(50000).fill(4);a[100]=9;const s=Date.now();t.eq(kthLargest(a,2),4);t.ok(Date.now()-s<1500,'equal items make a simple partition slow');`,`import time
a = [4] * 50000
a[100] = 9
s = time.time()
assert kth_largest(a, 2) == 4
assert time.time() - s < 5, "equal items make a simple partition slow"`]],
hints:['Choose a pivot at random and split the numbers into larger, equal and smaller ones.','If k fits into the larger group, continue there. If it falls in the equal group, the pivot is the answer. If not, continue in the smaller group with a smaller k.'],
sol:`function kthLargest(nums, k) {
  let items = nums;
  while (true) {
    const pivot = items[Math.floor(Math.random() * items.length)];
    const larger = items.filter(x => x > pivot);
    const equal = items.filter(x => x === pivot).length;
    if (k <= larger.length) items = larger;
    else if (k <= larger.length + equal) return pivot;
    else {
      k -= larger.length + equal;
      items = items.filter(x => x < pivot);
    }
  }
}
`,psol:`import random

def kth_largest(nums, k):
    items = nums
    while True:
        pivot = random.choice(items)
        larger = [x for x in items if x > pivot]
        equal = items.count(pivot)
        if k <= len(larger):
            items = larger
        elif k <= len(larger) + equal:
            return pivot
        else:
            k -= len(larger) + equal
            items = [x for x in items if x < pivot]
`,why:'<p>Quickselect with three groups: O(n) on average, and many equal items don\'t slow it down. A random pivot makes the O(n²) worst case very unlikely. It uses O(n) extra space, which a partition in place avoids. Be ready to compare it with the heap of size k, which also works for data that keeps arriving.</p>'});

prDsa({id:'sort-colors',g:'dsa-s',lv:'m',les:['al-inplace','al-sorting'],t:'Sort colors',js:'sortColors(nums)',py:'sort_colors(nums)',cmp:'inplace',
d:'Sort an array of 0s, 1s and 2s in place in one pass: the Dutch national flag problem in JavaScript or Python, with tests.',
q:`<p><code>nums</code> holds only the numbers 0, 1 and 2. Sort it in place, without the built-in sort. The tests look at the array after your function has run.</p>
<pre>[2, 0, 2, 1, 1, 0]  ->  [0, 0, 1, 1, 2, 2]</pre>
<p>Can you do it in one pass with O(1) extra space?</p>`,
cases:[['[2, 0, 2, 1, 1, 0]',1,[[2,0,2,1,1,0]],[0,0,1,1,2,2]],['[2, 0, 1]',1,[[2,0,1]],[0,1,2]],['Only one colour',0,[[1,1]],[1,1],[[2]],[2]],['Empty array',0,[[]],[]],['Reversed',0,[[2,2,1,1,0,0]],[0,0,1,1,2,2]]],
hints:['Zeroes belong at the front and twos at the back. The ones then end up in the middle.','Keep low, i and high. After you swap a 2 to the back, don\'t move i: the item that came in hasn\'t been checked.'],
sol:`function sortColors(nums) {
  let low = 0, i = 0, high = nums.length - 1;
  while (i <= high) {
    if (nums[i] === 0) {
      [nums[low], nums[i]] = [nums[i], nums[low]];
      low++;
      i++;
    } else if (nums[i] === 2) {
      [nums[high], nums[i]] = [nums[i], nums[high]];
      high--;
    } else i++;
  }
}
`,psol:`def sort_colors(nums):
    low, i, high = 0, 0, len(nums) - 1
    while i <= high:
        if nums[i] == 0:
            nums[low], nums[i] = nums[i], nums[low]
            low += 1
            i += 1
        elif nums[i] == 2:
            nums[high], nums[i] = nums[i], nums[high]
            high -= 1
        else:
            i += 1
`,why:'<p>Everything before <code>low</code> is 0, everything after <code>high</code> is 2, and everything between <code>low</code> and <code>i</code> is 1. One pass, O(1) space. Counting the three values and writing them back also works, in two passes.</p>'});

prDsa({id:'climb-stairs',g:'dsa-s',lv:'e',les:['al-recursion'],t:'Climbing stairs',js:'climbStairs(n)',py:'climb_stairs(n)',
d:'Count the ways to climb stairs with recursion and memoization, or two variables. Solve it in JavaScript or Python and run the tests.',
q:`<p>You climb a staircase with <code>n</code> steps, 1 or 2 steps at a time. Return the number of different ways to reach the top.</p>
<pre>n = 2  ->  2   (1+1, 2)
n = 3  ->  3   (1+1+1, 1+2, 2+1)</pre>`,
cases:[['n = 2',1,[2],2],['n = 3',1,[3],3],['n = 1',0,[1],1],['n = 5',0,[5],8],['n = 10',0,[10],89]],
more:[['n = 70 runs fast',`const s=Date.now();t.eq(climbStairs(70),308061521170129);t.ok(Date.now()-s<1000,'remember the results you already have');`,`assert climb_stairs(70) == 308061521170129`]],
hints:['Your last move was from step n - 1 or from step n - 2. So how do their numbers of ways combine?','Plain recursion solves the same step again and again. Store each result, or go up from the bottom with two variables.'],
sol:`function climbStairs(n) {
  let previous = 1, current = 1;           // ways to reach step 0 and step 1
  for (let step = 2; step <= n; step++) {
    [previous, current] = [current, previous + current];
  }
  return current;
}
`,psol:`def climb_stairs(n):
    previous, current = 1, 1  # ways to reach step 0 and step 1
    for _ in range(2, n + 1):
        previous, current = current, previous + current
    return current
`,why:'<p>ways(n) = ways(n - 1) + ways(n - 2), the Fibonacci rule. Plain recursion is exponential, and memoization makes it O(n). Only the last two values are needed, so the loop uses O(1) space.</p>'});

// The second language for problems that were written in one, and their place in the DSA groups.

// ---------- trees ----------
prDsa({id:'max-depth',g:'dsa-t',lv:'e',les:['bt-basics','bt-dfs'],t:'Maximum depth of a binary tree',js:'maxDepth(root)',py:'max_depth(root)',io:{a:['tree']},
d:'Find the maximum depth of a binary tree with one recursive call per child. Solve it in JavaScript or Python and run the tests in your browser.',
q:`<p>Given the root of a binary tree, return its maximum depth: the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0.</p>
<p>Trees are written in level order, with <code>null</code> for a missing child. Your function receives the root node.</p>
<pre>[3, 9, 20, null, null, 15, 7]  ->  3
[1, null, 2]                   ->  2</pre>`,
cases:[['[3, 9, 20, null, null, 15, 7]',1,[[3,9,20,null,null,15,7]],3],['[1, null, 2]',1,[[1,null,2]],2],['Empty tree, and one node',0,[[]],0,[[0]],1],
['A chain to the left',0,[[1,2,null,3,null,4,null,5]],5],['Deepest leaf on the right',0,[[1,2,3,null,null,4,null,null,5]],4],['Perfect tree of 15 nodes',0,[[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],4]],
more:[['Large input runs fast',`const r=_mkT(Array.from({length:50000},(_,i)=>i));const s=Date.now();t.eq(maxDepth(r),16);t.ok(Date.now()-s<1000,'visit each node once');`,`import time
r = _mkT(list(range(50000)))
s = time.time()
assert max_depth(r) == 16
assert time.time() - s < 3, "visit each node once"`]],
hints:['An empty tree has depth 0. What does a node need from its two children to know its own depth?','Return 1 plus the larger of the depths of the left and right subtrees.'],
sol:`function maxDepth(root) {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
`,psol:`def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
`,why:'<p>Each node is visited once: O(n) time, and O(h) space for the call stack, where h is the height. A level order BFS that counts the levels gives the same answer and avoids deep recursion on a very tall tree, at the cost of O(w) memory for the widest level.</p>'});

prDsa({id:'invert-tree',g:'dsa-t',lv:'e',les:['bt-basics','bt-dfs'],t:'Invert a binary tree',js:'invertTree(root)',py:'invert_tree(root)',io:{a:['tree'],r:'tree'},
d:'Mirror a binary tree by swapping the children of every node. Practice tree recursion in JavaScript or Python and run the tests in your browser.',
q:`<p>Invert a binary tree: swap the left and right child of every node, so that the tree becomes its mirror image. Return the root.</p>
<pre>[4, 2, 7, 1, 3, 6, 9]  ->  [4, 7, 2, 9, 6, 3, 1]
[2, 1, 3]              ->  [2, 3, 1]</pre>
<p>An empty tree stays empty.</p>`,
cases:[['[4, 2, 7, 1, 3, 6, 9]',1,[[4,2,7,1,3,6,9]],[4,7,2,9,6,3,1]],['[2, 1, 3]',1,[[2,1,3]],[2,3,1]],['Empty tree, and one node',0,[[]],[],[[1]],[1]],
['Only a left child',0,[[1,2]],[1,null,2]],['Uneven shape',0,[[1,2,3,4,null,null,5]],[1,3,2,5,null,null,4]]],
more:[['Large input runs fast',`const r=_mkT(Array.from({length:50000},(_,i)=>i));const s=Date.now();let n=invertTree(r);t.ok(Date.now()-s<1000,'visit each node once');const p=[];while(n){p.push(n.val);n=n.right;}t.eq(p,Array.from({length:16},(_,k)=>2**k-1),'the right edge should be the old left edge');`,`import time
r = _mkT(list(range(50000)))
s = time.time()
n = invert_tree(r)
assert time.time() - s < 3, "visit each node once"
p = []
while n:
    p.append(n.val)
    n = n.right
assert p == [2 ** k - 1 for k in range(16)], "the right edge should be the old left edge"`]],
hints:['What does the mirror of an empty tree look like? And the mirror of a tree whose two subtrees are already mirrored?','Invert both subtrees, then swap them. Return the node.'],
sol:`function invertTree(root) {
  if (root === null) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}
`,psol:`def invert_tree(root):
    if root is not None:
        root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root
`,why:'<p>Each node is visited once: O(n) time and O(h) stack space. The order of the visits doesn\'t matter here: preorder, postorder, or a BFS that swaps the children of every node it takes from the queue all work. The BFS avoids deep recursion on a very tall tree.</p>'});

prDsa({id:'level-order',g:'dsa-t',lv:'m',les:['bt-bfs'],t:'Level order traversal',js:'levelOrder(root)',py:'level_order(root)',io:{a:['tree']},
d:'Return the values of a binary tree level by level with a queue and the level-size trick. Practice BFS in JavaScript or Python with tests.',
q:`<p>Return the values of a binary tree level by level: a list of levels from the root down, each level from left to right.</p>
<pre>[3, 9, 20, null, null, 15, 7]  ->  [[3], [9, 20], [15, 7]]
[1]                            ->  [[1]]
[]                             ->  []</pre>`,
cases:[['[3, 9, 20, null, null, 15, 7]',1,[[3,9,20,null,null,15,7]],[[3],[9,20],[15,7]]],['One node',1,[[1]],[[1]]],['Empty tree',1,[[]],[]],
['Gaps in the middle',0,[[1,2,3,4,null,null,5]],[[1],[2,3],[4,5]]],['A chain',0,[[1,null,2,null,3]],[[1],[2],[3]]],['Negative values and duplicates',0,[[0,-1,-1,2,2]],[[0],[-1,-1],[2,2]]]],
more:[['Large input runs fast',`const r=_mkT(Array.from({length:50000},(_,i)=>i));const s=Date.now();const lv=levelOrder(r);t.ok(Date.now()-s<1000,'each node should enter and leave the queue once');t.eq(lv.length,16);t.eq(lv[1],[1,2]);t.eq(lv[15].length,17233);t.eq(lv[15][0],32767);`,`import time
r = _mkT(list(range(50000)))
s = time.time()
lv = level_order(r)
assert time.time() - s < 3, "each node should enter and leave the queue once (use collections.deque)"
assert len(lv) == 16
assert lv[1] == [1, 2]
assert len(lv[15]) == 17233 and lv[15][0] == 32767`]],
hints:['A queue gives the nodes back in the order they were added, which is level by level. How do you know where one level ends?','At the start of each round, read the queue length. Take exactly that many nodes, record their values as one level, and add their children to the queue.'],
sol:`function levelOrder(root) {
  const levels = [];
  let level = root ? [root] : [];
  while (level.length) {
    levels.push(level.map(node => node.val));
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return levels;
}
`,psol:`from collections import deque

def level_order(root):
    levels, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):  # only the nodes of this level
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels
`,why:'<p>Each node enters and leaves the queue once: O(n) time, and O(w) space for the widest level, about n / 2 in a complete tree. A DFS that passes the depth down and appends to <code>levels[depth]</code> also works, with O(h) stack space. Avoid <code>shift()</code> or <code>pop(0)</code> on a long queue, because each call moves every item that is left.</p>'});

prDsa({id:'validate-bst',g:'dsa-t',lv:'m',les:['bt-bst'],t:'Validate a binary search tree',js:'isValidBST(root)',py:'is_valid_bst(root)',io:{a:['tree']},
d:'Check whether a binary tree is a valid BST by passing bounds down, and avoid the classic children-only check. Practice in JavaScript or Python.',
q:`<p>Return <code>true</code> if the binary tree is a valid binary search tree: for every node, all values in its left subtree are smaller than the node, and all values in its right subtree are larger. Equal values are not allowed. An empty tree is valid.</p>
<pre>[2, 1, 3]                    ->  true
[5, 1, 4, null, null, 3, 6]  ->  false   (4 is the right child of 5 but smaller)
[5, 4, 6, null, null, 3, 7]  ->  false   (3 is in the right subtree of 5)</pre>`,
cases:[['[2, 1, 3]',1,[[2,1,3]],true],['A right child that is too small',1,[[5,1,4,null,null,3,6]],false],['The trap: a grandchild breaks the rule',1,[[5,4,6,null,null,3,7]],false],
['Empty tree, and one node',0,[[]],true,[[1]],true],['Equal values',0,[[2,2,2]],false,[[1,1]],false],['A valid tree of 15 nodes',0,[[8,4,12,2,6,10,14,1,3,5,7,9,11,13,15]],true],
['Extreme values',0,[[2147483647]],true,[[-2147483648,null,2147483647]],true],['A value in the left subtree that is too large',0,[[10,5,15,null,11]],false]],
more:[['Large input runs fast',`const n=32767,r=_mkT(new Array(n).fill(0));let k=0,c=r;const st=[];while(c||st.length){while(c){st.push(c);c=c.left;}c=st.pop();c.val=k++;c=c.right;}
const s=Date.now();t.eq(isValidBST(r),true);t.ok(Date.now()-s<1000,'visit each node once');
let d=r.left;while(d.right)d=d.right;d.val=r.val+1;t.eq(isValidBST(r),false,'a deep node in the left subtree is now larger than the root');`,`import time
n = 32767
r = _mkT([0] * n)
k, c, st = 0, r, []
while c or st:
    while c:
        st.append(c)
        c = c.left
    c = st.pop()
    c.val = k
    k += 1
    c = c.right
s = time.time()
assert is_valid_bst(r) is True
assert time.time() - s < 3, "visit each node once"
d = r.left
while d.right:
    d = d.right
d.val = r.val + 1
assert is_valid_bst(r) is False, "a deep node in the left subtree is now larger than the root"`]],
hints:['Comparing a node only with its children is not enough. Look at [5, 4, 6, null, null, 3, 7]: what range must 3 be in?','Pass a lower and an upper bound down. Going left, the node becomes the upper bound. Going right, it becomes the lower bound.'],
sol:`function isValidBST(root) {
  const check = (node, low, high) => {
    if (node === null) return true;
    if (node.val <= low || node.val >= high) return false;
    return check(node.left, low, node.val) && check(node.right, node.val, high);
  };
  return check(root, -Infinity, Infinity);
}
`,psol:`def is_valid_bst(root):
    def check(node, low, high):
        if node is None:
            return True
        if not low < node.val < high:
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)

    return check(root, float("-inf"), float("inf"))
`,why:'<p>Each node is checked once against its range: O(n) time and O(h) space. The other correct method is an inorder traversal that checks that each value is larger than the one before. Starting the bounds at the smallest and largest 32-bit integer fails when a node holds exactly that value, which is why the tests include them.</p>'});

prDsa({id:'diameter-tree',g:'dsa-t',lv:'e',les:['bt-paths'],t:'Diameter of a binary tree',js:'diameterOfBinaryTree(root)',py:'diameter_of_binary_tree(root)',io:{a:['tree']},
d:'Find the longest path between any two nodes of a binary tree in one pass: return the height, record the best. Practice in JavaScript or Python.',
q:`<p>Return the diameter of a binary tree: the number of <b>edges</b> on the longest path between any two nodes. The path doesn't have to pass through the root. An empty tree and a single node have diameter 0.</p>
<pre>[1, 2, 3, 4, 5]  ->  3   (4, 2, 1, 3)
[1, 2]           ->  1</pre>`,
cases:[['[1, 2, 3, 4, 5]',1,[[1,2,3,4,5]],3],['[1, 2]',1,[[1,2]],1],['Empty tree, and one node',0,[[]],0,[[1]],0],
['The longest path misses the root',0,[[1,2,null,3,4,5,null,null,6,7,null,null,8]],6],['A chain',0,[[1,2,null,3,null,4]],3],['Perfect tree of 7 nodes',0,[[1,2,3,4,5,6,7]],4]],
more:[['Large input runs fast',`const r=_mkT(Array.from({length:50000},(_,i)=>i));const s=Date.now();t.eq(diameterOfBinaryTree(r),30);t.ok(Date.now()-s<1000,'get the height and the answer from the same call');`,`import time
r = _mkT(list(range(50000)))
s = time.time()
assert diameter_of_binary_tree(r) == 30
assert time.time() - s < 3, "get the height and the answer from the same call"`]],
hints:['The longest path bends at some node: it goes down into the left subtree and down into the right one. How long is the longest path that bends at a given node?','Write a height function. At each node, update a best answer with left height + right height, and return 1 + the larger height.'],
sol:`function diameterOfBinaryTree(root) {
  let best = 0;
  const height = node => {
    if (node === null) return 0;
    const left = height(node.left), right = height(node.right);
    best = Math.max(best, left + right);    // the longest path that bends here
    return 1 + Math.max(left, right);       // what the parent can extend
  };
  height(root);
  return best;
}
`,psol:`def diameter_of_binary_tree(root):
    best = 0

    def height(node):
        nonlocal best
        if node is None:
            return 0
        left, right = height(node.left), height(node.right)
        best = max(best, left + right)  # the longest path that bends here
        return 1 + max(left, right)     # what the parent can extend

    height(root)
    return best
`,why:'<p>One pass: O(n) time and O(h) space. Calling a separate height function at every node gives the same answer but computes the same heights again and again: O(n log n) on a balanced tree and O(n²) on a chain. The same pattern (return the height, record <code>left + right</code>) solves the longest path with equal values and the maximum path sum.</p>'});

prDsa({id:'lowest-common-ancestor',g:'dsa-t',lv:'m',les:['bt-build'],t:'Lowest common ancestor',js:'lowestCommonAncestor(root, p, q)',py:'lowest_common_ancestor(root, p, q)',io:{a:['tree']},
d:'Find where two nodes of a binary tree meet with one recursive pass that asks both subtrees. Practice the LCA question in JavaScript or Python.',
q:`<p>Given the root of a binary tree and two <b>values</b> <code>p</code> and <code>q</code>, return the <b>value</b> of their lowest common ancestor: the deepest node that has both of them in its subtree. A node counts as a descendant of itself.</p>
<p>In this version <code>p</code> and <code>q</code> are numbers, not nodes, and the function returns a number. All values in the tree are unique, <code>p</code> and <code>q</code> are different, and both are in the tree. The tree is <b>not</b> a search tree, so the order of the values doesn't help.</p>
<pre>root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]
p = 5, q = 1  ->  3
p = 5, q = 4  ->  5   (5 is an ancestor of 4)</pre>`,
cases:[['5 and 1',1,[[3,5,1,6,2,0,8,null,null,7,4],5,1],3],['5 and 4',1,[[3,5,1,6,2,0,8,null,null,7,4],5,4],5],
['Both deep in one subtree',0,[[3,5,1,6,2,0,8,null,null,7,4],7,4],2,[[3,5,1,6,2,0,8,null,null,7,4],6,4],5],['Leaves on opposite sides',0,[[3,5,1,6,2,0,8,null,null,7,4],7,8],3],
['Two nodes only',0,[[1,2],1,2],1,[[1,2],2,1],1],['Values not in search tree order',0,[[10,30,20,null,40,50],40,30],30,[[10,30,20,null,40,50],40,50],10],['Zero and negative values',0,[[0,-1,2,-3,4],-3,4],-1]],
more:[['Large input runs fast',`const r=_mkT(Array.from({length:50000},(_,i)=>i));const s=Date.now();t.eq(lowestCommonAncestor(r,49998,49999),1561);t.eq(lowestCommonAncestor(r,40000,40001),9999);t.ok(Date.now()-s<1000,'one pass over the tree is enough');`,`import time
r = _mkT(list(range(50000)))
s = time.time()
assert lowest_common_ancestor(r, 49998, 49999) == 1561
assert lowest_common_ancestor(r, 40000, 40001) == 9999
assert time.time() - s < 3, "one pass over the tree is enough"`]],
hints:['Ask each subtree: did you find p or q? What does it mean if both subtrees say yes?','Return the node if it is null or holds p or q. Otherwise call both children: if both return a node, this node is the answer. If not, pass up the one that isn\'t null.'],
sol:`function lowestCommonAncestor(root, p, q) {
  const find = node => {
    if (node === null || node.val === p || node.val === q) return node;
    const left = find(node.left), right = find(node.right);
    if (left && right) return node;         // one on each side: they meet here
    return left || right;                   // pass up whatever was found
  };
  return find(root).val;
}
`,psol:`def lowest_common_ancestor(root, p, q):
    def find(node):
        if node is None or node.val in (p, q):
            return node
        left, right = find(node.left), find(node.right)
        if left and right:
            return node  # one on each side: they meet here
        return left or right

    return find(root).val
`,why:'<p>Each node is visited at most once: O(n) time and O(h) space. Stopping at p or q is safe: the other value is either below it, so p is the answer, or on another branch, so a higher node joins the two. In a binary search tree you can follow one path instead, in O(h). With parent pointers, walk up from p into a set, then up from q until you reach a node in the set.</p>'});

// ---------- graphs ----------
prDsa({id:'num-islands',g:'dsa-t',lv:'m',les:['gr-traverse','gr-basics'],t:'Number of islands',js:'numIslands(grid)',py:'num_islands(grid)',
d:'Count the islands in a grid of land and water with BFS or DFS. Practice this classic graph question in JavaScript or Python with tests.',
q:`<p><code>grid</code> is a map of <code>"1"</code> (land) and <code>"0"</code> (water), given as rows of single-character strings. An island is a group of land cells joined up, down, left or right (not diagonally). Return the number of islands. The grid has at least one cell, and you may change it.</p>
<pre>[["1","1","0","0","0"],
 ["1","1","0","0","0"],
 ["0","0","1","0","0"],
 ["0","0","0","1","1"]]   ->  3</pre>
<p>Aim for O(rows × columns) time.</p>`,
cases:[['Three islands',1,[[['1','1','0','0','0'],['1','1','0','0','0'],['0','0','1','0','0'],['0','0','0','1','1']]],3],
['One big island',1,[[['1','1','1','1','0'],['1','1','0','1','0'],['1','1','0','0','0'],['0','0','0','0','0']]],1],
['One cell',0,[[['1']]],1,[[['0']]],0],
['Only water',0,[[['0','0','0'],['0','0','0']]],0],
['Diagonal cells are separate islands',0,[[['1','0'],['0','1']]],2],
['A winding island',0,[[['1','1','1'],['0','0','1'],['1','1','1'],['1','0','0'],['1','1','1']]],1],
['One row and one column',0,[[['1','0','1','1','0','1']]],3,[[['1'],['1'],['0'],['1']]],2]],
more:[['Large input runs fast',`const g=Array.from({length:300},(_,r)=>Array.from({length:300},()=>r%2===0?'1':'0'));const s=Date.now();t.eq(numIslands(g),150);t.ok(Date.now()-s<1500,'visit each cell a constant number of times');`,`import time
g = [["1" if r % 2 == 0 else "0" for _ in range(300)] for r in range(300)]
s = time.time()
assert num_islands(g) == 150
assert time.time() - s < 5, "visit each cell a constant number of times"`]],
hints:['Scan every cell. Land you haven\'t seen yet is the start of a new island.','From that cell, walk the whole island with a stack or queue, and mark each land cell as seen (for example by turning it into "0") so it isn\'t counted again.'],
sol:`function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let islands = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== '1') continue;
      islands++;
      grid[r][c] = '0';
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        for (const [dr, dc] of DIRS) {
          const nr = cr + dr, nc = cc + dc;
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] !== '1') continue;
          grid[nr][nc] = '0';
          stack.push([nr, nc]);
        }
      }
    }
  }
  return islands;
}
`,psol:`def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1":
                continue
            islands += 1
            grid[r][c] = "0"
            stack = [(r, c)]
            while stack:
                cr, cc = stack.pop()
                for nr, nc in ((cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                        grid[nr][nc] = "0"
                        stack.append((nr, nc))
    return islands
`,why:'<p>Every cell is pushed at most once and looks at four neighbours, so it\'s O(rows × columns) time, with up to O(rows × columns) space for the stack. Sinking the land saves a separate visited grid. If the input must stay unchanged, keep a <code>seen</code> grid instead. A recursive DFS is shorter, but a grid that is all land makes it go rows × columns calls deep, which can overflow the call stack. Union-find also works, and suits the version where land is added one cell at a time.</p>'});

prDsa({id:'flood-fill',g:'dsa-t',lv:'e',les:['gr-traverse'],t:'Flood fill',js:'floodFill(image, sr, sc, color)',py:'flood_fill(image, sr, sc, color)',
d:'Paint a connected region of an image with BFS or DFS, like a paint bucket tool. Solve flood fill in JavaScript or Python with tests.',
q:`<p><code>image</code> is a grid of numbers. Starting at row <code>sr</code>, column <code>sc</code>, change the colour of that pixel and of every pixel joined to it up, down, left or right that has the same starting colour, to <code>color</code>. Return the image.</p>
<pre>image = [[1, 1, 1],
         [1, 1, 0],
         [1, 0, 1]], sr = 1, sc = 1, color = 2
->  [[2, 2, 2],
     [2, 2, 0],
     [2, 0, 1]]</pre>
<p>The bottom-right 1 isn't joined to the start, so it stays 1.</p>`,
cases:[['The example',1,[[[1,1,1],[1,1,0],[1,0,1]],1,1,2],[[2,2,2],[2,2,0],[2,0,1]]],
['The new colour equals the old one',1,[[[0,0,0],[0,0,0]],0,0,0],[[0,0,0],[0,0,0]]],
['One pixel',0,[[[5]],0,0,9],[[9]]],
['Diagonal pixels are not joined',0,[[[1,0],[0,1]],0,0,3],[[3,0],[0,1]]],
['Start inside a smaller region',0,[[[0,0,1],[0,1,1]],1,2,5],[[0,0,5],[0,5,5]]],
['Fill the whole image',0,[[[4,4],[4,4],[4,4]],2,1,7],[[7,7],[7,7],[7,7]]]],
more:[['Large input runs fast',`const N=200;const img=Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>r===0||c%2===0?0:1));const s=Date.now();const out=floodFill(img,0,0,7);t.ok(Date.now()-s<1500,'visit each pixel once');for(let r=0;r<N;r++)for(let c=0;c<N;c++)t.eq(out[r][c],r===0||c%2===0?7:1,'pixel ['+r+', '+c+']');`,`import time
N = 200
img = [[0 if r == 0 or c % 2 == 0 else 1 for c in range(N)] for r in range(N)]
s = time.time()
out = flood_fill(img, 0, 0, 7)
assert time.time() - s < 5, "visit each pixel once"
for r in range(N):
    for c in range(N):
        assert out[r][c] == (7 if r == 0 or c % 2 == 0 else 1), f"pixel [{r}, {c}]"`]],
hints:['Remember the starting colour. If it already equals the new colour, there is nothing to do: return the image straight away.','Walk from the start with a stack or queue. Paint a pixel when you push it, and push only neighbours inside the image that still have the starting colour.'],
sol:`function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image;
  const R = image.length, C = image[0].length;
  image[sr][sc] = color;
  const stack = [[sr, sc]];
  while (stack.length) {
    const [r, c] = stack.pop();
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && image[nr][nc] === old) {
        image[nr][nc] = color;
        stack.push([nr, nc]);
      }
    }
  }
  return image;
}
`,psol:`def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image
    rows, cols = len(image), len(image[0])
    image[sr][sc] = color
    stack = [(sr, sc)]
    while stack:
        r, c = stack.pop()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and image[nr][nc] == old:
                image[nr][nc] = color
                stack.append((nr, nc))
    return image
`,why:'<p>Each pixel of the region is painted and pushed once, so it\'s O(rows × columns) time and up to the same space for the stack. The painted colour doubles as the visited mark, which is why the early return matters: if the new colour equals the old one, painted pixels still match and the walk never ends. A recursive DFS is fine for small images, but a large region can overflow the call stack.</p>'});

prDsa({id:'rotting-oranges',g:'dsa-t',lv:'m',les:['gr-shortest','gr-traverse'],t:'Rotting oranges',js:'orangesRotting(grid)',py:'oranges_rotting(grid)',
d:'Find how many minutes it takes for rot to spread through a grid with multi-source BFS. Practice it in JavaScript or Python with tests.',
q:`<p>Each cell of <code>grid</code> is <code>0</code> (empty), <code>1</code> (a fresh orange) or <code>2</code> (a rotten orange). Every minute, each fresh orange next to a rotten one (up, down, left or right) becomes rotten. Return the number of minutes until no fresh orange is left, or <code>-1</code> if that never happens. You may change the grid.</p>
<pre>[[2, 1, 1],
 [1, 1, 0],
 [0, 1, 1]]   ->  4

[[2, 1, 1],
 [0, 1, 1],
 [1, 0, 1]]   ->  -1   (the bottom-left orange can't be reached)</pre>`,
cases:[['Four minutes',1,[[[2,1,1],[1,1,0],[0,1,1]]],4],
['One orange can\'t be reached',1,[[[2,1,1],[0,1,1],[1,0,1]]],-1],
['No fresh oranges at the start',1,[[[0,2]]],0],
['No oranges at all',0,[[[0]]],0],
['Fresh oranges but nothing rotten',0,[[[1]]],-1,[[[1,1],[0,0]]],-1],
['Two rotten oranges spread at once',0,[[[2,1,1,1,2]]],2],
['A column',0,[[[2],[1],[1],[1]]],3]],
more:[['Large input runs fast',`const g=Array.from({length:300},()=>new Array(300).fill(1));g[0][0]=2;const s=Date.now();t.eq(orangesRotting(g),598);t.ok(Date.now()-s<1500,'one BFS from all rotten oranges, not a scan of the grid every minute');`,`import time
g = [[1] * 300 for _ in range(300)]
g[0][0] = 2
s = time.time()
assert oranges_rotting(g) == 598
assert time.time() - s < 5, "one BFS from all rotten oranges, not a scan of the grid every minute"`]],
hints:['All rotten oranges spread at the same time. Put every one of them in the queue before you start, and count the fresh oranges.','Work through the queue one minute (one level) at a time. Each fresh neighbour becomes rotten and joins the next level. At the end, if any fresh orange is left, return -1.'],
sol:`function orangesRotting(grid) {
  const R = grid.length, C = grid[0].length;
  let queue = [], fresh = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  while (queue.length && fresh > 0) {
    const next = [];
    for (const [r, c] of queue) {
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
`,psol:`def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue, fresh = [], 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while queue and fresh:
        nxt = []
        for r, c in queue:
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    nxt.append((nr, nc))
        queue = nxt
        minutes += 1
    return minutes if fresh == 0 else -1
`,why:'<p>This is a multi-source BFS: all rotten oranges start in the queue at minute 0, and each level of the BFS is one minute. Every cell joins the queue at most once, so it\'s O(rows × columns) time and space. Stopping when <code>fresh</code> reaches 0 avoids counting an extra empty minute. Simulating minute by minute with a scan of the whole grid each time also works, but costs O((rows × columns)²) in the worst case.</p>'});

prDsa({id:'course-schedule',g:'dsa-t',lv:'m',les:['gr-topo'],t:'Course schedule',js:'canFinish(numCourses, prerequisites)',py:'can_finish(num_courses, prerequisites)',
d:'Decide whether all courses can be finished by finding a cycle with topological sort. Solve course schedule in JavaScript or Python.',
q:`<p>There are <code>numCourses</code> courses, numbered from 0. Each pair <code>[a, b]</code> in <code>prerequisites</code> means you must take course <code>b</code> before course <code>a</code>. Return <code>true</code> if you can finish every course, and <code>false</code> if not.</p>
<pre>numCourses = 2, prerequisites = [[1, 0]]          ->  true
numCourses = 2, prerequisites = [[1, 0], [0, 1]]  ->  false</pre>
<p>There can be up to 10,000 courses.</p>`,
cases:[['One prerequisite',1,[2,[[1,0]]],true],
['Two courses that need each other',1,[2,[[1,0],[0,1]]],false],
['No prerequisites',0,[3,[]],true,[1,[]],true],
['A course that needs itself',0,[2,[[1,1]]],false],
['A diamond',0,[4,[[1,0],[2,0],[3,1],[3,2]]],true],
['A cycle of three behind a free course',0,[5,[[1,0],[2,1],[3,2],[1,3]]],false],
['A cycle in one part only',0,[6,[[1,0],[3,2],[4,3],[2,4]]],false]],
more:[['Large input runs fast',`const n=10000,chain=[];for(let i=0;i<n-1;i++)chain.push([i+1,i]);const s=Date.now();t.eq(canFinish(n,chain),true,'a chain of 10,000 courses');t.eq(canFinish(n,chain.concat([[0,n-1]])),false,'the same chain closed into a cycle');t.ok(Date.now()-s<1500,'aim for O(V + E), and avoid deep recursion');`,`import time
n = 10000
chain = [[i + 1, i] for i in range(n - 1)]
s = time.time()
assert can_finish(n, chain) is True, "a chain of 10,000 courses"
assert can_finish(n, chain + [[0, n - 1]]) is False, "the same chain closed into a cycle"
assert time.time() - s < 5, "aim for O(V + E), and avoid deep recursion"`]],
hints:['Draw each pair as an edge from the prerequisite b to the course a. You can finish everything exactly when this graph has no cycle.','Count how many prerequisites each course still waits for. Start with the courses that wait for none, and each time you take a course, lower the count of the courses after it. Did you take all of them?'],
sol:`function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [course, before] of prerequisites) {
    adj[before].push(course);
    indeg[course]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) queue.push(i);
  let taken = 0;
  for (let head = 0; head < queue.length; head++) {
    taken++;
    for (const next of adj[queue[head]]) {
      if (--indeg[next] === 0) queue.push(next);
    }
  }
  return taken === numCourses;
}
`,psol:`from collections import deque

def can_finish(num_courses, prerequisites):
    adj = [[] for _ in range(num_courses)]
    indeg = [0] * num_courses
    for course, before in prerequisites:
        adj[before].append(course)
        indeg[course] += 1
    queue = deque(i for i in range(num_courses) if indeg[i] == 0)
    taken = 0
    while queue:
        node = queue.popleft()
        taken += 1
        for nxt in adj[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                queue.append(nxt)
    return taken == num_courses
`,why:'<p>Kahn\'s algorithm: O(V + E) time and space. Courses on a cycle, and the ones that depend on them, never reach in-degree 0, so the count of taken courses falls short. A DFS with three states (unvisited, on the current path, finished) is just as fast, but a chain of 10,000 courses makes a recursive version 10,000 calls deep, which can overflow the call stack. Returning the order itself (course schedule II) only needs the queue order.</p>'});

prDsa({id:'network-delay',g:'dsa-t',lv:'m',les:['gr-shortest'],t:'Network delay time',js:'networkDelayTime(times, n, k)',py:'network_delay_time(times, n, k)',
d:'Find how long a signal takes to reach every node of a weighted network with Dijkstra. Practice it in JavaScript or Python with tests.',
q:`<p>A network has <code>n</code> nodes, numbered from 1 to <code>n</code>. Each item <code>[u, v, w]</code> in <code>times</code> is a one-way link: a signal takes <code>w</code> time to travel from <code>u</code> to <code>v</code>. All times are 0 or more, and no link appears twice. A signal starts at node <code>k</code>. Return the time it takes for every node to receive it, or <code>-1</code> if some node never does.</p>
<pre>times = [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n = 4, k = 2  ->  2
times = [[1, 2, 1]], n = 2, k = 2                       ->  -1</pre>`,
cases:[['The example',1,[[[2,1,1],[2,3,1],[3,4,1]],4,2],2],
['One link',1,[[[1,2,1]],2,1],1],
['Links are one-way',1,[[[1,2,1]],2,2],-1],
['One node and no links',0,[[],1,1],0],
['A longer path can be faster',0,[[[1,2,10],[1,3,1],[3,2,2]],3,1],3],
['Links that take no time',0,[[[1,2,0],[2,3,0]],3,1],0],
['The last node is cut off',0,[[[1,2,1],[2,3,2],[1,3,4]],4,1],-1]],
more:[['Large input runs fast',`const n=3000,times=[];for(let i=n-1;i>=1;i--){times.push([i,i+1,1]);for(let k=2;k<=20&&i+k<=n;k++)times.push([i,i+k,1000*k]);}const s=Date.now();t.eq(networkDelayTime(times,n,1),n-1);t.ok(Date.now()-s<1500,'use Dijkstra rather than relaxing every edge again and again');`,`import time
n = 3000
times = []
for i in range(n - 1, 0, -1):
    times.append([i, i + 1, 1])
    for k in range(2, 21):
        if i + k <= n:
            times.append([i, i + k, 1000 * k])
s = time.time()
assert network_delay_time(times, n, 1) == n - 1
assert time.time() - s < 5, "use Dijkstra rather than relaxing every edge again and again"`]],
hints:['This is a shortest path from k to every node, with non-negative weights. The answer is the largest of those shortest times.','Use Dijkstra: keep the best known time for each node and always continue from the closest node that isn\'t finished. In JavaScript, a small binary heap or, for small inputs, a loop that picks the closest node will do.'],
sol:`function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  // A small binary min-heap of [time, node].
  const heap = [[0, k]];
  const push = item => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, u] = pop();
    if (d > dist[u]) continue;              // an old, longer entry
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        push([d + w, v]);
      }
    }
  }
  let worst = 0;
  for (let i = 1; i <= n; i++) worst = Math.max(worst, dist[i]);
  return worst === Infinity ? -1 : worst;
}
`,psol:`import heapq

def network_delay_time(times, n, k):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))
    dist = [float("inf")] * (n + 1)
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    worst = max(dist[1:])
    return -1 if worst == float("inf") else worst
`,why:'<p>Dijkstra with a binary heap: O((V + E) log V) time and O(V + E) space. Instead of lowering a key inside the heap, a better time pushes a new entry, and the old one is skipped when it comes out. JavaScript has no heap, so the solution has a small one. For small graphs, picking the closest unfinished node with a loop is O(V²) and needs no heap. Bellman-Ford, which relaxes every edge up to V − 1 times, is O(V·E): too slow here, but needed if times could be negative.</p>'});

prDsa({id:'count-components',g:'dsa-t',lv:'m',les:['gr-union','gr-traverse'],t:'Number of connected components',js:'countComponents(n, edges)',py:'count_components(n, edges)',
d:'Count the connected components of an undirected graph with union-find or DFS. Solve it in JavaScript or Python and run the tests.',
q:`<p>A graph has <code>n</code> nodes, numbered from 0 to <code>n − 1</code>. Each pair <code>[a, b]</code> in <code>edges</code> is an undirected edge. Return the number of connected components: groups of nodes that are linked to each other and to no other node.</p>
<pre>n = 5, edges = [[0, 1], [1, 2], [3, 4]]          ->  2
n = 5, edges = [[0, 1], [1, 2], [2, 3], [3, 4]]  ->  1</pre>
<p>A node with no edges is a component on its own.</p>`,
cases:[['Two components',1,[5,[[0,1],[1,2],[3,4]]],2],
['One chain',1,[5,[[0,1],[1,2],[2,3],[3,4]]],1],
['No edges',0,[3,[]],3,[1,[]],1],
['A cycle and a lone node',0,[4,[[0,1],[1,2],[2,0]]],2],
['Lone nodes between groups',0,[6,[[0,5],[2,3]]],4],
['Edges in any order',0,[6,[[4,5],[0,2],[5,3],[2,1]]],2]],
more:[['Large input runs fast',`const n=60000,edges=[];for(let i=1;i<40000;i++)edges.push([0,i]);const s=Date.now();t.eq(countComponents(n,edges),20001);t.ok(Date.now()-s<1500,'use path compression and union by size, or one BFS');`,`import time
n = 60000
edges = [[0, i] for i in range(1, 40000)]
s = time.time()
assert count_components(n, edges) == 20001
assert time.time() - s < 5, "use path compression and union by size, or one BFS"`]],
hints:['Start with n separate groups. Every edge that joins two different groups reduces the count by one.','With union-find, find each end\'s root. If the roots differ, link the smaller group under the larger one and subtract one from the count. Keep the trees flat with path compression.'],
sol:`function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);
  const find = x => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];       // path halving
      x = parent[x];
    }
    return x;
  };
  let count = n;
  for (const [a, b] of edges) {
    let ra = find(a), rb = find(b);
    if (ra === rb) continue;
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    size[ra] += size[rb];
    count--;
  }
  return count;
}
`,psol:`def count_components(n, edges):
    parent = list(range(n))
    size = [1] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    count = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            continue
        if size[ra] < size[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        size[ra] += size[rb]
        count -= 1
    return count
`,why:'<p>Union-find with path halving and union by size: O(V + E·α(V)) time, effectively linear, and O(V) space. Without the two speed-ups, a star of edges can build a long chain and make each find O(V). Building an adjacency list and starting a BFS or iterative DFS from every unvisited node is also O(V + E). Union-find wins when the edges arrive one at a time with questions in between.</p>'});

// ---------- dp ----------
prDsa({id:'house-robber',g:'dsa-d',lv:'m',les:['dp-1d','dp-intro'],t:'House robber',js:'rob(nums)',py:'rob(nums)',
d:'Find the most money you can take from houses in a row without taking two neighbours. Practice 1D dynamic programming in JavaScript or Python.',
q:`<p>Houses stand in a row, and <code>nums[i]</code> is the money in house <code>i</code>. You can't take from two houses that are next to each other. Return the largest total you can take.</p>
<pre>[1, 2, 3, 1]     ->  4    (houses 0 and 2: 1 + 3)
[2, 7, 9, 3, 1]  ->  12   (houses 0, 2 and 4: 2 + 9 + 1)</pre>
<p>Every value is between 0 and 400. The array can be empty.</p>`,
cases:[['[1, 2, 3, 1]',1,[[1,2,3,1]],4],['[2, 7, 9, 3, 1]',1,[[2,7,9,3,1]],12],['Empty and one house',0,[[]],0,[[5]],5],['Two houses',0,[[2,1]],2,[[1,3]],3],['Skipping two in a row pays',0,[[2,1,1,2]],4],['Zeros',0,[[0,0,0]],0]],
more:[['Large input runs fast',`const a=Array.from({length:500},(_,i)=>(i*37)%100);const s=Date.now();t.eq(rob(a),14985);t.ok(Date.now()-s<1000,'plain recursion tries every choice: remember each answer, or use a loop');`,`import time
a = [(i * 37) % 100 for i in range(500)]
s = time.time()
assert rob(a) == 14985
assert time.time() - s < 3, "plain recursion tries every choice: remember each answer, or use a loop"`]],
hints:['For the last house you have two choices: take it and add the best up to two houses before, or skip it and keep the best up to the house before.','best[i] = max(best[i - 1], best[i - 2] + nums[i]). You only ever need the last two values.'],
sol:`function rob(nums) {
  let skip = 0, take = 0;                  // best total two houses back, and one house back
  for (const x of nums) {
    [skip, take] = [take, Math.max(take, skip + x)];
  }
  return take;
}
`,psol:`def rob(nums):
    two_back, one_back = 0, 0
    for x in nums:
        two_back, one_back = one_back, max(one_back, two_back + x)
    return one_back
`,why:'<p>best[i] = max(best[i − 1], best[i − 2] + nums[i]): skip this house, or take it and add the best that ends two houses earlier. Each house is looked at once, so it\'s O(n) time, and two variables make the space O(1). Plain recursion makes two calls per house, which is O(2ⁿ). Taking every other house is a wrong greedy idea: [2, 1, 1, 2] gives 4 by taking both ends.</p>'});

prDsa({id:'coin-change',g:'dsa-d',lv:'m',les:['dp-1d','dp-knapsack'],t:'Coin change',js:'coinChange(coins, amount)',py:'coin_change(coins, amount)',
d:'Find the fewest coins that make an amount, or -1 if it can\'t be made. Practice bottom-up dynamic programming in JavaScript or Python with tests.',
q:`<p>You have coins of the values in <code>coins</code>, and as many of each as you like. Return the smallest number of coins that add up to exactly <code>amount</code>. If no combination works, return <code>-1</code>.</p>
<pre>coins = [1, 2, 5], amount = 11  ->  3    (5 + 5 + 1)
coins = [2], amount = 3         ->  -1
coins = [1], amount = 0         ->  0</pre>
<p>Coin values are positive and different. <code>amount</code> is between 0 and 1,000.</p>`,
cases:[['[1, 2, 5], 11',1,[[1,2,5],11],3],['[2], 3',1,[[2],3],-1],['Amount 0',1,[[1],0],0],['Greedy fails here',0,[[1,3,4],6],2],['One coin type',0,[[3],9],3,[[3],10],-1],['Coins larger than the amount',0,[[5,10],3],-1],['Unsorted coins',0,[[25,10,1,5],63],6]],
more:[['Large input runs fast',`const s=Date.now();t.eq(coinChange([7,13],997),79);t.eq(coinChange([4,6],999),-1);t.ok(Date.now()-s<1000,'plain recursion tries every order of coins: remember the answer for each amount');`,`import time
s = time.time()
assert coin_change([7, 13], 997) == 79
assert coin_change([4, 6], 999) == -1
assert time.time() - s < 3, "plain recursion tries every order of coins: remember the answer for each amount"`]],
hints:['Think of the last coin. If it was c, the rest is the best way to make amount - c, plus one coin.','Fill dp[0..amount] from 0 upwards, with dp[0] = 0 and every other entry starting at "impossible". dp[a] = min over coins c of dp[a - c] + 1.'],
sol:`function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);   // dp[a]: fewest coins for amount a
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}
`,psol:`def coin_change(coins, amount):
    impossible = amount + 1                 # more coins than any real answer
    dp = [0] + [impossible] * amount        # dp[a]: fewest coins for amount a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] == impossible else dp[amount]
`,why:'<p>There are amount + 1 states, and each one tries every coin, so it\'s O(amount × k) time for k coins and O(amount) space. Always taking the largest coin is wrong: with [1, 3, 4] and 6, greedy gives 4 + 1 + 1 but 3 + 3 is better. A breadth-first search from 0, where each coin is one step, also finds the fewest coins.</p>'});

prDsa({id:'unique-paths',g:'dsa-d',lv:'m',les:['dp-grid'],t:'Unique paths',js:'uniquePaths(m, n)',py:'unique_paths(m, n)',
d:'Count the paths from the top-left to the bottom-right of a grid moving only right or down. Practice grid dynamic programming in JavaScript or Python.',
q:`<p>A robot starts in the top-left cell of a grid with <code>m</code> rows and <code>n</code> columns. It can only move right or down. Return the number of different paths to the bottom-right cell.</p>
<pre>m = 3, n = 7  ->  28
m = 3, n = 2  ->  3    (right-down-down, down-right-down, down-down-right)</pre>
<p><code>1 &lt;= m, n &lt;= 100</code>, and the answer is at most 2 × 10⁹.</p>`,
cases:[['m = 3, n = 7',1,[3,7],28],['m = 3, n = 2',1,[3,2],3],['One cell',0,[1,1],1],['One row or one column',0,[1,10],1,[10,1],1],['Square grids',0,[2,2],2,[3,3],6,[10,10],48620]],
more:[['Large input runs fast',`const s=Date.now();t.eq(uniquePaths(17,17),601080390);t.eq(uniquePaths(51,9),1916797311);t.ok(Date.now()-s<1000,'plain recursion walks every path: count each cell once');`,`import time
s = time.time()
assert unique_paths(17, 17) == 601080390
assert unique_paths(51, 9) == 1916797311
assert time.time() - s < 3, "plain recursion walks every path: count each cell once"`]],
hints:['The robot reaches a cell either from the cell above or from the cell on the left. So how do their counts combine?','Cells in the first row and the first column have exactly one path. Fill the rest row by row; one array of length n is enough.'],
sol:`function uniquePaths(m, n) {
  const row = new Array(n).fill(1);        // the first row: one path to each cell
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      row[c] += row[c - 1];                // from above (old value) + from the left (new value)
    }
  }
  return row[n - 1];
}
`,psol:`def unique_paths(m, n):
    row = [1] * n                           # the first row: one path to each cell
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]            # from above + from the left
    return row[-1]
`,why:'<p>paths[r][c] = paths[r − 1][c] + paths[r][c − 1]. There are m × n cells with O(1) work each, so it\'s O(m·n) time, and one row makes the space O(n). Every path is m − 1 moves down and n − 1 moves right in some order, so the answer is also the binomial coefficient C(m + n − 2, m − 1), which can be computed in O(min(m, n)). Plain recursion follows every path one by one, and there can be billions.</p>'});

prDsa({id:'longest-common-subsequence',g:'dsa-d',lv:'m',les:['dp-grid'],t:'Longest common subsequence',js:'longestCommonSubsequence(text1, text2)',py:'longest_common_subsequence(text1, text2)',
d:'Find the length of the longest subsequence two strings share, with a 2D table. Practice two-string dynamic programming in JavaScript or Python.',
q:`<p>Return the length of the longest <b>subsequence</b> that appears in both <code>text1</code> and <code>text2</code>. A subsequence keeps the order of the characters but may skip some. If nothing is shared, return <code>0</code>.</p>
<pre>"abcde", "ace"  ->  3    ("ace")
"abc", "abc"    ->  3
"abc", "def"    ->  0</pre>
<p>Both strings have at most 1,000 lower-case letters, and either can be empty.</p>`,
cases:[['"abcde", "ace"',1,['abcde','ace'],3],['"abc", "abc"',1,['abc','abc'],3],['"abc", "def"',1,['abc','def'],0],['Empty strings',0,['',''],0,['abc',''],0],['Order matters',0,['abc','cba'],1],['Repeated letters',0,['aab','azb'],2,['bsbininm','jmjkbkjkv'],1],['One letter',0,['a','a'],1]],
more:[['Large input runs fast',`const g=(n,s)=>{let o='';for(let i=0;i<n;i++){s=(s*1103+12345)%65536;o+='abcd'[(s>>8)&3];}return o;};const x=g(300,1),y=g(300,7);const s=Date.now();t.eq(longestCommonSubsequence(x,y),189);t.ok(Date.now()-s<1000,'plain recursion branches at every mismatch: store each (i, j) answer');`,`import time
def g(n, s):
    o = ""
    for _ in range(n):
        s = (s * 1103 + 12345) % 65536
        o += "abcd"[(s >> 8) & 3]
    return o
x, y = g(300, 1), g(300, 7)
s = time.time()
assert longest_common_subsequence(x, y) == 189
assert time.time() - s < 3, "plain recursion branches at every mismatch: store each (i, j) answer"`]],
hints:['Compare the last characters. If they match, they can end the common subsequence. If not, one of them is not part of it: drop the last character of one string or of the other.','Use a table with one extra row and column for the empty prefix, all 0. dp[i][j] = dp[i-1][j-1] + 1 on a match, otherwise max(dp[i-1][j], dp[i][j-1]).'],
sol:`function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  let prev = new Array(n + 1).fill(0);      // the row for the empty prefix of text1
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      cur[j] = text1[i - 1] === text2[j - 1]
        ? prev[j - 1] + 1                   // both last characters are used
        : Math.max(prev[j], cur[j - 1]);    // drop one of them
    }
    prev = cur;
  }
  return prev[n];
}
`,psol:`def longest_common_subsequence(text1, text2):
    n = len(text2)
    prev = [0] * (n + 1)                    # the row for the empty prefix of text1
    for a in text1:
        cur = [0] * (n + 1)
        for j in range(1, n + 1):
            if a == text2[j - 1]:
                cur[j] = prev[j - 1] + 1
            else:
                cur[j] = max(prev[j], cur[j - 1])
        prev = cur
    return prev[n]
`,why:'<p>dp[i][j] is the answer for the first i characters of text1 and the first j of text2. There are m × n cells with O(1) work each: O(m·n) time. Each row only needs the row above, so two rows make the space O(min(m, n)) if the shorter string runs along the row. Keeping the full table lets you walk back from the corner to rebuild the subsequence itself. Plain recursion is exponential.</p>'});

prDsa({id:'longest-increasing-subsequence',g:'dsa-d',lv:'m',les:['dp-lis'],t:'Longest increasing subsequence',js:'lengthOfLIS(nums)',py:'length_of_lis(nums)',
d:'Find the length of the longest strictly increasing subsequence, first in O(n²), then in O(n log n) with binary search. Practice it in JavaScript or Python.',
q:`<p>Return the length of the longest <b>strictly increasing</b> subsequence of <code>nums</code>. A subsequence keeps the order but may skip items.</p>
<pre>[10, 9, 2, 5, 3, 7, 101, 18]  ->  4    (2, 3, 7, 18)
[0, 1, 0, 3, 2, 3]            ->  4
[7, 7, 7, 7]                  ->  1</pre>
<p>The array has up to 20,000 items, so aim for O(n log n). It can be empty.</p>`,
cases:[['[10, 9, 2, 5, 3, 7, 101, 18]',1,[[10,9,2,5,3,7,101,18]],4],['[0, 1, 0, 3, 2, 3]',1,[[0,1,0,3,2,3]],4],['All equal',1,[[7,7,7,7]],1],['Empty and one item',0,[[]],0,[[5]],1],['Sorted and reversed',0,[[1,2,3,4,5]],5,[[5,4,3,2,1]],1],['Negative numbers',0,[[-2,-1,-5,0,-3,1]],4],['A late small start',0,[[4,10,4,3,8,9]],3]],
more:[['Large input runs fast',`const a=Array.from({length:20000},(_,i)=>(i*7919)%20011);const s=Date.now();t.eq(lengthOfLIS(a),145);t.ok(Date.now()-s<1500,'aim for O(n log n) with binary search');`,`import time
a = [(i * 7919) % 20011 for i in range(20000)]
s = time.time()
assert length_of_lis(a) == 145
assert time.time() - s < 3, "O(n squared) is too slow here: keep the smallest tail for each length and use binary search"`]],
hints:['The O(n²) idea: lis[i] is the longest run that ends at nums[i]. It is 1 + the best lis[j] for an earlier j with nums[j] < nums[i].','For O(n log n), keep tails[k]: the smallest last value of any increasing subsequence of length k + 1. For each number, binary search the first tail that is >= it and replace it, or append if there is none.'],
sol:`function lengthOfLIS(nums) {
  const tails = [];                        // tails[k]: smallest end of an increasing run of length k + 1
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {                      // first tail >= x
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1; else hi = mid;
    }
    tails[lo] = x;                         // replace it, or append when lo === tails.length
  }
  return tails.length;
}
`,psol:`from bisect import bisect_left

def length_of_lis(nums):
    tails = []                              # tails[k]: smallest end of a run of length k + 1
    for x in nums:
        k = bisect_left(tails, x)           # first tail >= x
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)
`,why:'<p>The DP with lis[i] = 1 + max lis[j] over earlier smaller values is O(n²): fine for a few thousand items, too slow here in Python. The tails array stays sorted, so each number costs one binary search: O(n log n) time and O(n) space. tails is not itself a valid subsequence, only its length is the answer. <code>bisect_left</code> (first tail >= x) keeps the run strictly increasing; <code>bisect_right</code> would allow equal values.</p>'});

prDsa({id:'partition-equal-subset',g:'dsa-d',lv:'m',les:['dp-knapsack'],t:'Partition equal subset sum',js:'canPartition(nums)',py:'can_partition(nums)',
d:'Decide whether an array splits into two parts with equal sums, as a 0/1 knapsack. Practice subset sum dynamic programming in JavaScript or Python.',
q:`<p>Return <code>true</code> if <code>nums</code> can be split into two groups with the same sum, using every number exactly once, and <code>false</code> otherwise.</p>
<pre>[1, 5, 11, 5]  ->  true    ([1, 5, 5] and [11])
[1, 2, 3, 5]   ->  false</pre>
<p>There are 1 to 200 numbers, each between 1 and 100.</p>`,
cases:[['[1, 5, 11, 5]',1,[[1,5,11,5]],true],['[1, 2, 3, 5]',1,[[1,2,3,5]],false],['One number',0,[[1]],false,[[2]],false],['Two equal numbers',0,[[7,7]],true],['Odd total',0,[[1,2,4]],false],['Even total, still impossible',0,[[2,2,10]],false],['Needs several numbers on each side',0,[[3,3,3,4,5]],true]],
more:[['Large input runs fast',`const a=new Array(150).fill(100).concat([2]);const b=[];for(let i=1;i<=100;i++)b.push(i,i);const s=Date.now();t.eq(canPartition(a),false);t.eq(canPartition(b),true);t.ok(Date.now()-s<1000,'plain recursion tries every subset: track which sums can be reached');`,`import time
a = [100] * 150 + [2]
b = [i for i in range(1, 101) for _ in range(2)]
s = time.time()
assert can_partition(a) is False
assert can_partition(b) is True
assert time.time() - s < 3, "plain recursion tries every subset: track which sums can be reached"`]],
hints:['If the total is odd, the answer is false. Otherwise the question becomes: is there a subset that adds up to exactly half?','Keep a boolean array can[0..half], with can[0] = true. For each number x, go through the sums from half down to x and set can[s] if can[s - x] is true. Going down stops x from being used twice.'],
sol:`function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const half = total / 2;
  const can = new Array(half + 1).fill(false); // can[s]: some subset adds up to s
  can[0] = true;
  for (const x of nums) {
    for (let s = half; s >= x; s--) {        // backwards: each number is used at most once
      if (can[s - x]) can[s] = true;
    }
    if (can[half]) return true;
  }
  return can[half];
}
`,psol:`def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half           # can[s]: some subset adds up to s
    for x in nums:
        for s in range(half, x - 1, -1):    # backwards: each number is used at most once
            if can[s - x]:
                can[s] = True
        if can[half]:
            return True
    return can[half]
`,why:'<p>This is 0/1 knapsack with "can I reach this sum?" in each cell. n numbers times half the total gives O(n · sum) time and O(sum) space, which is pseudo-polynomial: it depends on the size of the values, not only on how many there are. The inner loop runs backwards so that can[s − x] still describes the numbers before x. In Python, a set of reachable sums, or one big integer used as a bitset (<code>bits |= bits &lt;&lt; x</code>), is shorter and often faster.</p>'});

prDsa({id:'word-break',g:'dsa-d',lv:'m',les:['dp-states','dp-1d'],t:'Word break',js:'wordBreak(s, wordDict)',py:'word_break(s, word_dict)',
d:'Decide whether a string can be cut into dictionary words with a DP over prefixes. Practice this common DP question in JavaScript or Python.',
q:`<p>Return <code>true</code> if <code>s</code> can be cut into a sequence of one or more words from <code>wordDict</code>. A word may be used more than once.</p>
<pre>s = "leetcode", wordDict = ["leet", "code"]                      ->  true
s = "applepenapple", wordDict = ["apple", "pen"]                  ->  true
s = "catsandog", wordDict = ["cats", "dog", "sand", "and", "cat"]  ->  false</pre>
<p><code>s</code> has 1 to 300 lower-case letters. Words have 1 to 20 letters and are all different.</p>`,
cases:[['"leetcode"',1,['leetcode',['leet','code']],true],['"applepenapple"',1,['applepenapple',['apple','pen']],true],['"catsandog"',1,['catsandog',['cats','dog','sand','and','cat']],false],['One word',0,['a',['a']],true,['b',['a']],false],['A greedy cut fails',0,['aaab',['aa','aaa','b']],true,['cars',['car','ca','rs']],true],['Leftover letters',0,['goalspecial',['go','goal','goals','special']],true,['abcd',['a','abc','b','cd']],true,['abcde',['ab','cd']],false]],
more:[['Large input runs fast',`const d=['a','aa','aaa','aaaa','aaaaa','aaaaaa','aaaaaaa','aaaaaaaa','aaaaaaaaa','aaaaaaaaaa'];const s=Date.now();t.eq(wordBreak('a'.repeat(299)+'b',d),false);t.eq(wordBreak('a'.repeat(300),d),true);t.ok(Date.now()-s<1000,'plain recursion tries every way to cut the string: remember which positions work');`,`import time
d = ["a" * k for k in range(1, 11)]
s = time.time()
assert word_break("a" * 299 + "b", d) is False
assert word_break("a" * 300, d) is True
assert time.time() - s < 3, "plain recursion tries every way to cut the string: remember which positions work"`]],
hints:['Let ok[i] mean "the first i letters can be cut into words". ok[0] is true: the empty prefix needs no words.','ok[i] is true if some word w ends at position i and ok[i - w.length] is true. Put the words in a set, and only try lengths up to the longest word.'],
sol:`function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const longest = Math.max(...wordDict.map(w => w.length));
  const ok = new Array(s.length + 1).fill(false);  // ok[i]: s.slice(0, i) can be cut into words
  ok[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let len = 1; len <= Math.min(i, longest); len++) {
      if (ok[i - len] && words.has(s.slice(i - len, i))) { ok[i] = true; break; }
    }
  }
  return ok[s.length];
}
`,psol:`def word_break(s, word_dict):
    words = set(word_dict)
    longest = max(map(len, word_dict))
    ok = [True] + [False] * len(s)          # ok[i]: s[:i] can be cut into words
    for i in range(1, len(s) + 1):
        for length in range(1, min(i, longest) + 1):
            if ok[i - length] and s[i - length:i] in words:
                ok[i] = True
                break
    return ok[len(s)]
`,why:'<p>There are n + 1 positions. Each tries up to L word lengths, and each try slices and hashes up to L characters, so it\'s O(n · L²) time for words of at most L letters, and O(n + total size of the dictionary) space. Without the limit on lengths it\'s O(n³). Plain recursion re-checks the same suffix many times and is exponential on input like "aaaa…ab". A trie of the words lets each position walk forward letter by letter instead of slicing.</p>'});

// ---------- linked-lists ----------
prDsa({id:'reverse-list',g:'dsa-l',lv:'e',les:['ll-basics'],t:'Reverse a linked list',js:'reverseList(head)',py:'reverse_list(head)',io:{a:['list'],r:'list'},
d:'Reverse a singly linked list in place with prev, cur and next pointers, in O(n) time and O(1) space. Solve it in JavaScript or Python with tests.',
q:`<p>You get the <code>head</code> of a singly linked list. Reverse the list and return the new head.</p>
<pre>1 → 2 → 3 → 4 → 5  ->  5 → 4 → 3 → 2 → 1
1 → 2              ->  2 → 1
(empty)            ->  (empty)</pre>
<p>The tests show a list as an array of its values. Aim for O(n) time and O(1) extra space, and change the links instead of making new nodes. The list can have up to 100,000 nodes, so a recursive solution may run out of stack.</p>`,
cases:[['1 → 2 → 3 → 4 → 5',1,[[1,2,3,4,5]],[5,4,3,2,1]],['1 → 2',1,[[1,2]],[2,1]],['Empty list',1,[[]],[]],['One node',0,[[7]],[7]],['Repeated values',0,[[1,1,2,2]],[2,2,1,1]],['Negative numbers and zero',0,[[-3,0,4,-1]],[-1,4,0,-3]]],
more:[['Large input runs fast',`const h=_mkL(Array.from({length:100000},(_,i)=>i));const s=Date.now();let r;
try{r=reverseList(h);}catch(e){t.ok(false,'it crashed on 100,000 nodes ('+e.message+'). Use a loop, not recursion');}
t.ok(Date.now()-s<1000,'aim for one pass');let k=0,good=true;for(let n=r;n&&k<=100000;n=n.next){if(n.val!==99999-k)good=false;k++;}
t.eq(k,100000,'number of nodes');t.ok(good,'the values are in the wrong order');`,`import time
h = _mkL(list(range(100000)))
s = time.time()
try:
    r = reverse_list(h)
except RecursionError:
    raise AssertionError("recursion is too deep for 100,000 nodes: use a loop")
assert time.time() - s < 3, "aim for one pass"
k, good = 0, True
while r and k <= 100000:
    if r.val != 99999 - k:
        good = False
    k += 1
    r = r.next
assert k == 100000, "expected 100000 nodes, got " + str(k)
assert good, "the values are in the wrong order"`]],
hints:['Walk along the list and turn each arrow round. Before you change <code>cur.next</code>, what do you need to remember?','Keep <code>prev</code> (starts as null) and <code>cur</code>. Save <code>next = cur.next</code>, set <code>cur.next = prev</code>, then move <code>prev</code> and <code>cur</code> one step on. Return <code>prev</code>.'],
sol:`function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;   // save the rest
    cur.next = prev;         // flip the arrow
    prev = cur;
    cur = next;
  }
  return prev;
}
`,psol:`def reverse_list(head):
    prev, cur = None, head
    while cur:
        cur.next, prev, cur = prev, cur, cur.next
    return prev
`,why:'<p>O(n) time and O(1) space: each node is visited once and only three pointers are kept. The recursive version (reverse the rest, then point <code>head.next.next</code> back at <code>head</code>) is also O(n) time, but it needs O(n) stack space and fails on very long lists. Copying the values into an array and writing them back works too, with O(n) extra space.</p>'});

prDsa({id:'merge-two-lists',g:'dsa-l',lv:'e',les:['ll-merge','ll-basics'],t:'Merge two sorted linked lists',js:'mergeTwoLists(list1, list2)',py:'merge_two_lists(list1, list2)',io:{a:['list','list'],r:'list'},
d:'Merge two sorted linked lists into one sorted list with a dummy node and a tail pointer. Practice it in JavaScript or Python and run the tests.',
q:`<p>You get the heads of two linked lists, each sorted in non-decreasing order. Merge them into one sorted list by linking their nodes together, and return its head.</p>
<pre>[1, 2, 4] and [1, 3, 4]  ->  [1, 1, 2, 3, 4, 4]
[] and [0]               ->  [0]
[] and []                ->  []</pre>
<p>Aim for O(n + m) time and O(1) extra space. Each list can have up to 100,000 nodes.</p>`,
cases:[['[1, 2, 4] and [1, 3, 4]',1,[[1,2,4],[1,3,4]],[1,1,2,3,4,4]],['[] and [0]',1,[[],[0]],[0]],['Both empty',1,[[],[]],[]],['The first list is empty',0,[[0],[]],[0]],['One list ends early',0,[[5],[1,2,3]],[1,2,3,5],[[1,2,3],[7,8]],[1,2,3,7,8]],['Negative numbers and repeats',0,[[-5,-2,-2,3],[-3,-2,6]],[-5,-3,-2,-2,-2,3,6]]],
more:[['Large input runs fast',`const A=_mkL(Array.from({length:100000},(_,i)=>2*i)),B=_mkL(Array.from({length:100000},(_,i)=>2*i+1));const s=Date.now();let r;
try{r=mergeTwoLists(A,B);}catch(e){t.ok(false,'it crashed on 100,000 nodes ('+e.message+'). Use a loop, not recursion');}
t.ok(Date.now()-s<1000,'aim for one pass');let k=0,good=true;for(let n=r;n&&k<=200000;n=n.next){if(n.val!==k)good=false;k++;}
t.eq(k,200000,'number of nodes');t.ok(good,'the merged list is not sorted');`,`import time
A = _mkL(list(range(0, 200000, 2)))
B = _mkL(list(range(1, 200000, 2)))
s = time.time()
try:
    r = merge_two_lists(A, B)
except RecursionError:
    raise AssertionError("recursion is too deep for 100,000 nodes: use a loop")
assert time.time() - s < 3, "aim for one pass"
k, good = 0, True
while r and k <= 200000:
    if r.val != k:
        good = False
    k += 1
    r = r.next
assert k == 200000, "expected 200000 nodes, got " + str(k)
assert good, "the merged list is not sorted"`]],
hints:['Only the two front nodes can be the next smallest. Compare them, take the smaller one, and move on in that list.','Start with a dummy node and a <code>tail</code> pointer. Attach the smaller front node to <code>tail.next</code>. When one list is empty, attach the rest of the other and return <code>dummy.next</code>.'],
sol:`function mergeTwoLists(list1, list2) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
    else { tail.next = list2; list2 = list2.next; }
    tail = tail.next;
  }
  tail.next = list1 ?? list2;
  return dummy.next;
}
`,psol:`def merge_two_lists(list1, list2):
    dummy = tail = ListNode(0)
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next, list1 = list1, list1.next
        else:
            tail.next, list2 = list2, list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next
`,why:'<p>O(n + m) time and O(1) space, because the existing nodes are relinked and no new ones are made. The dummy node removes the special case for the first node. The recursive version is shorter, but it uses O(n + m) stack space and fails on long lists. Taking from the first list on ties keeps the merge stable, which matters when the values carry other data.</p>'});

prDsa({id:'linked-list-cycle',g:'dsa-l',lv:'e',les:['ll-fastslow'],t:'Linked list cycle',js:'hasCycle(head)',py:'has_cycle(head)',io:{a:['cyc']},
d:"Detect a cycle in a linked list with Floyd's slow and fast pointers in O(n) time and O(1) memory. Solve it in JavaScript or Python with tests.",
q:`<p>You get the <code>head</code> of a linked list. Return <code>true</code> if following <code>next</code> pointers ever brings you back to a node you have already visited, and <code>false</code> if the list ends.</p>
<p>The tests describe a list as <code>[values, pos]</code>: the last node points back to the node at index <code>pos</code>, and <code>pos = -1</code> means there is no cycle. Your function only gets the head.</p>
<pre>[[3, 2, 0, -4], 1]  ->  true    (-4 points back to 2)
[[1, 2], 0]         ->  true
[[1], -1]           ->  false</pre>
<p>A set of visited nodes solves it in O(n). The follow-up: can you do it with O(1) memory?</p>`,
cases:[['[3, 2, 0, -4], tail to index 1',1,[[[3,2,0,-4],1]],true],['[1, 2], tail to index 0',1,[[[1,2],0]],true],['One node, no cycle',1,[[[1],-1]],false],['Empty list',0,[[[],-1]],false],['One node that points to itself',0,[[[1],0]],true],['Longer list without a cycle',0,[[[1,2,3,4,5],-1]],false],['The last node points to itself',0,[[[1,2,3,4,5,6],5]],true],['Repeated values but no cycle',0,[[[1,1,1,1],-1]],false]],
more:[['Large input runs fast',`const a=Array.from({length:100000},(_,i)=>i);const h1=_mkC([a,50000]),h2=_mkL(a);const s=Date.now();
t.eq(hasCycle(h1),true,'100,000 nodes with a cycle');t.eq(hasCycle(h2),false,'100,000 nodes without a cycle');t.ok(Date.now()-s<1000,'aim for O(n)');`,`import time
a = list(range(100000))
h1, h2 = _mkC([a, 50000]), _mkL(a)
s = time.time()
assert has_cycle(h1) is True, "100,000 nodes with a cycle"
assert has_cycle(h2) is False, "100,000 nodes without a cycle"
assert time.time() - s < 3, "aim for O(n)"`]],
hints:['With a set, remember every node you visit and stop if you meet one again. For O(1) memory, think of two runners on a circular track.','Move <code>slow</code> one node and <code>fast</code> two nodes at a time. If <code>fast</code> reaches null, there is no cycle. If <code>slow === fast</code>, there is one.'],
sol:`function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
`,psol:`def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
`,why:'<p>Floyd\'s algorithm is O(n) time and O(1) space. Inside a loop the fast pointer gains one node on the slow one per step, so the gap closes without jumping over, and they meet before slow finishes one lap. A set of visited nodes is also O(n) time, but it uses O(n) memory. Compare nodes, never values, because different nodes can hold the same value.</p>'});

prDsa({id:'remove-nth-from-end',g:'dsa-l',lv:'m',les:['ll-fastslow','ll-basics'],t:'Remove the nth node from the end',js:'removeNthFromEnd(head, n)',py:'remove_nth_from_end(head, n)',io:{a:['list'],r:'list'},
d:'Remove the nth node from the end of a linked list in one pass with a dummy node and two pointers n apart. Practice it in JavaScript or Python.',
q:`<p>You get the <code>head</code> of a linked list and a number <code>n</code>. Remove the <code>n</code>th node from the end of the list and return its head. <code>n</code> is always between 1 and the length of the list.</p>
<pre>[1, 2, 3, 4, 5], n = 2  ->  [1, 2, 3, 5]
[1], n = 1              ->  []
[1, 2], n = 2           ->  [2]     (the head is removed)</pre>
<p>Can you do it in one pass?</p>`,
cases:[['[1, 2, 3, 4, 5], n = 2',1,[[1,2,3,4,5],2],[1,2,3,5]],['The only node',1,[[1],1],[]],['Remove the head',1,[[1,2],2],[2]],['Remove the last node',0,[[1,2],1],[1],[[1,2,3,4],1],[1,2,3]],['Remove the head of a longer list',0,[[10,20,30],3],[20,30]],['Repeated values',0,[[7,7,7,7],2],[7,7,7]]],
more:[['Large input runs fast',`const a=Array.from({length:100000},(_,i)=>i);const s=Date.now();
let r=removeNthFromEnd(_mkL(a),100000);t.ok(r&&r.val===1,'removing the head of 100,000 nodes');
r=removeNthFromEnd(_mkL(a),1);let k=0,last=null;for(let n=r;n&&k<=100000;n=n.next){last=n.val;k++;}
t.ok(Date.now()-s<1000,'aim for O(n)');t.eq(k,99999,'number of nodes');t.eq(last,99998,'the last value');`,`import time
a = list(range(100000))
s = time.time()
r = remove_nth_from_end(_mkL(a), 100000)
assert r is not None and r.val == 1, "removing the head of 100,000 nodes"
r = remove_nth_from_end(_mkL(a), 1)
k, last = 0, None
while r and k <= 100000:
    last = r.val
    k += 1
    r = r.next
assert time.time() - s < 3, "aim for O(n)"
assert k == 99999, "expected 99999 nodes, got " + str(k)
assert last == 99998, "the last value should be 99998"`]],
hints:['Two pointers with a gap of exactly n between them: when the front one reaches the end, where is the back one?','Start both at a dummy node before the head. Move <code>fast</code> n steps, then move both until <code>fast.next</code> is null. Now <code>slow.next</code> is the node to remove. Return <code>dummy.next</code>.'],
sol:`function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let fast = dummy, slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next) {
    fast = fast.next;
    slow = slow.next;
  }
  slow.next = slow.next.next;
  return dummy.next;
}
`,psol:`def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast, slow = fast.next, slow.next
    slow.next = slow.next.next
    return dummy.next
`,why:'<p>O(n) time and O(1) space in one pass. Counting the length first and then walking to position length − n is also O(n), with two passes. The dummy node matters when <code>n</code> equals the length: the head is removed, <code>slow</code> stays on the dummy, and <code>dummy.next</code> is the new head.</p>'});

prDsa({id:'middle-of-list',g:'dsa-l',lv:'e',les:['ll-fastslow'],t:'Middle of a linked list',js:'middleNode(head)',py:'middle_node(head)',io:{a:['list'],r:'list'},
d:'Find the middle node of a linked list in one pass with slow and fast pointers. Solve it in JavaScript or Python and run the tests in your browser.',
q:`<p>You get the <code>head</code> of a non-empty linked list. Return the middle node. If the list has two middle nodes, return the <b>second</b> one.</p>
<p>The tests show the list from the node you return to the end.</p>
<pre>[1, 2, 3, 4, 5]     ->  [3, 4, 5]
[1, 2, 3, 4, 5, 6]  ->  [4, 5, 6]   (two middles: 3 and 4)
[1]                 ->  [1]</pre>
<p>Can you do it in one pass, without counting the nodes first?</p>`,
cases:[['[1, 2, 3, 4, 5]',1,[[1,2,3,4,5]],[3,4,5]],['Even length: the second middle',1,[[1,2,3,4,5,6]],[4,5,6]],['One node',1,[[1]],[1]],['Two nodes',0,[[1,2]],[2]],['Three nodes',0,[[7,8,9]],[8,9]],['Repeated and negative values',0,[[-1,-1,0,0]],[0,0]]],
more:[['Large input runs fast',`const s=Date.now();let r=middleNode(_mkL(Array.from({length:100000},(_,i)=>i)));t.ok(r&&r.val===50000,'100,000 nodes: the middle is the node with value 50000');
r=middleNode(_mkL(Array.from({length:99999},(_,i)=>i)));t.ok(r&&r.val===49999,'99,999 nodes: the middle is the node with value 49999');t.ok(Date.now()-s<1000,'aim for O(n)');`,`import time
s = time.time()
r = middle_node(_mkL(list(range(100000))))
assert r is not None and r.val == 50000, "100,000 nodes: the middle is the node with value 50000"
r = middle_node(_mkL(list(range(99999))))
assert r is not None and r.val == 49999, "99,999 nodes: the middle is the node with value 49999"
assert time.time() - s < 3, "aim for O(n)"`]],
hints:['If one pointer moves twice as fast as another, where is the slow one when the fast one reaches the end?','Start <code>slow</code> and <code>fast</code> at the head. While <code>fast</code> and <code>fast.next</code> exist, move slow one step and fast two. Return <code>slow</code>.'],
sol:`function middleNode(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
`,psol:`def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
`,why:'<p>O(n) time and O(1) space. Counting the nodes and then walking half way is also O(n), with two passes. Copying the nodes into an array and returning the one at index <code>Math.floor(n / 2)</code> is simple, but uses O(n) space. For the first of two middles instead, start <code>fast</code> at <code>head.next</code>.</p>'});

// ---------- stacks-queues ----------
prDsa({id:'next-greater-element',g:'dsa-l',lv:'e',les:['sk-mono'],t:'Next greater element',js:'nextGreater(nums)',py:'next_greater(nums)',
d:'Find the next greater value for every item in one pass with a monotonic stack. Solve it in JavaScript or Python and run the tests.',
q:`<p>For every item in <code>nums</code>, find the first value to its right that is strictly greater. Return an array of the same length with those values, and <code>-1</code> where no greater value follows.</p>
<pre>[2, 1, 2, 4, 3]  ->  [4, 2, 4, -1, -1]
[1, 3, 2, 4]     ->  [3, 4, 4, -1]</pre>
<p>This is the simple one-array version. A well-known variant gives two arrays and asks only about the items of the first one: the same stack solves it, with a map from value to answer.</p>
<p>Aim for O(n) time.</p>`,
cases:[['[2, 1, 2, 4, 3]',1,[[2,1,2,4,3]],[4,2,4,-1,-1]],['[1, 3, 2, 4]',1,[[1,3,2,4]],[3,4,4,-1]],['Empty and one item',0,[[]],[],[[7]],[-1]],['Only falling',0,[[5,4,3]],[-1,-1,-1]],['Equal values are not greater',0,[[2,2,2]],[-1,-1,-1],[[3,3,4]],[4,4,-1]],['Negative numbers',0,[[-5,-2,-3,0]],[-2,0,0,-1]]],
more:[['Large input runs fast',`const n=100000,a=Array.from({length:n},(_,i)=>n-i);const s=Date.now();const r=nextGreater(a);t.eq(r.length,n);t.ok(r.every(x=>x===-1),'a falling array has no greater values');a.push(n+1);const r2=nextGreater(a);t.eq(r2[0],n+1);t.eq(r2[n-1],n+1);t.ok(Date.now()-s<1500,'use a stack, not a scan to the right for every item');`,`import time
n = 100000
a = list(range(n, 0, -1))
s = time.time()
r = next_greater(a)
assert r == [-1] * n, "a falling array has no greater values"
a.append(n + 1)
r2 = next_greater(a)
assert r2[0] == n + 1 and r2[n - 1] == n + 1
assert time.time() - s < 4, "use a stack, not a scan to the right for every item"`]],
hints:['Walk from left to right and keep the items that are still waiting for their answer. Where do you keep them?','Keep their indexes on a stack. When a new value is larger than the value at the top, it is the answer for that index: pop it and record it, and repeat. Then push the new index.'],
sol:`function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1);
  const stack = [];                       // indexes still waiting for an answer
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      ans[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return ans;
}
`,psol:`def next_greater(nums):
    ans = [-1] * len(nums)
    stack = []  # indexes still waiting for an answer
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            ans[stack.pop()] = x
        stack.append(i)
    return ans
`,why:'<p>O(n) time and O(n) space. The values at the indexes on the stack only go down, so a larger newcomer answers every smaller item at the top. Each index is pushed once and popped at most once. Scanning to the right for every item is O(n²), which a falling array makes slow.</p>'});

prDsa({id:'daily-temperatures',g:'dsa-l',lv:'m',les:['sk-mono'],t:'Daily temperatures',js:'dailyTemperatures(temperatures)',py:'daily_temperatures(temperatures)',
d:'Count the days until a warmer day with a monotonic stack in O(n). Practice this classic stack question in JavaScript or Python.',
q:`<p><code>temperatures[i]</code> is the temperature on day <code>i</code>. For every day, return how many days you have to wait for a warmer one. If no warmer day comes, the answer for that day is <code>0</code>.</p>
<pre>[73, 74, 75, 71, 69, 72, 76, 73]  ->  [1, 1, 4, 2, 1, 1, 0, 0]
[30, 40, 50, 60]                  ->  [1, 1, 1, 0]</pre>
<p>An equal temperature isn't warmer. Aim for O(n) time.</p>`,
cases:[['[73, 74, 75, 71, 69, 72, 76, 73]',1,[[73,74,75,71,69,72,76,73]],[1,1,4,2,1,1,0,0]],['[30, 40, 50, 60]',1,[[30,40,50,60]],[1,1,1,0]],['Getting colder',1,[[30,20,10]],[0,0,0]],['One day, or none',0,[[50]],[0],[[]],[]],['Equal days are not warmer',0,[[50,50,51]],[2,1,0]],['A long wait',0,[[55,38,40,45,30,60]],[5,1,1,2,1,0]]],
more:[['Large input runs fast',`const n=100000,a=new Array(n).fill(50);a.push(51);const s=Date.now();const r=dailyTemperatures(a);t.eq(r.length,n+1);t.eq(r[0],n);t.eq(r[n-1],1);t.eq(r[n],0);t.ok(Date.now()-s<1500,'use a stack, not a scan for every day');`,`import time
n = 100000
a = [50] * n + [51]
s = time.time()
r = daily_temperatures(a)
assert len(r) == n + 1 and r[0] == n and r[n - 1] == 1 and r[n] == 0
assert time.time() - s < 4, "use a stack, not a scan for every day"`]],
hints:['For each day you need the next day that is warmer: the next greater element, measured as a distance.','Keep a stack of the indexes of days still waiting. When a warmer day i arrives, pop each cooler day j and store i - j.'],
sol:`function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = [];                       // indexes of days still waiting
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {
      const j = stack.pop();
      ans[j] = i - j;
    }
    stack.push(i);
  }
  return ans;
}
`,psol:`def daily_temperatures(temperatures):
    ans = [0] * len(temperatures)
    stack = []  # indexes of days still waiting
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans
`,why:'<p>O(n) time and O(n) space: every index is pushed once and popped at most once. The stack keeps indexes, not temperatures, so the distance <code>i - j</code> is easy to work out. Scanning ahead from each day is O(n²). Another O(n) way walks from the right and jumps along the answers already found, using O(1) extra space besides the result.</p>'});

prDsa({id:'eval-rpn',g:'dsa-l',lv:'m',les:['sk-stack'],t:'Evaluate reverse Polish notation',js:'evalRPN(tokens)',py:'eval_rpn(tokens)',
d:'Evaluate an expression in reverse Polish notation with a stack, including division toward zero. Solve it in JavaScript or Python.',
q:`<p><code>tokens</code> is an expression in reverse Polish notation: every operator comes after its two operands. The operators are <code>+</code>, <code>-</code>, <code>*</code> and <code>/</code>, and the numbers are whole numbers, which may be negative. Return the value.</p>
<pre>["2", "1", "+", "3", "*"]   ->  9    ((2 + 1) * 3)
["4", "13", "5", "/", "+"]  ->  6    (4 + 13 / 5)</pre>
<p>Division between two whole numbers truncates toward zero, so <code>-7 / 2</code> is <code>-3</code>. The expression is always valid, and there's no division by zero.</p>`,
cases:[['(2 + 1) * 3',1,[['2','1','+','3','*']],9],['4 + 13 / 5',1,[['4','13','5','/','+']],6],['A longer one',0,[['10','6','9','3','+','-11','*','/','*','17','+','5','+']],22],['One number',0,[['42']],42,[['-8']],-8],['The order of the operands',0,[['3','5','-']],-2,[['20','4','/']],5],['Division toward zero',0,[['-7','2','/']],-3,[['7','-2','/']],-3,[['-9','-2','/']],4]],
more:[['Large input runs fast',`const tokens=['1'];for(let i=1;i<50000;i++)tokens.push('1','+');const s=Date.now();t.eq(evalRPN(tokens),50000);t.ok(Date.now()-s<1500,'use a stack, and read each token once');`,`import time
tokens = ["1"] + ["1", "+"] * 49999
s = time.time()
assert eval_rpn(tokens) == 50000
assert time.time() - s < 4, "use a stack, and read each token once"`]],
hints:['Push numbers on a stack. What should an operator do with the stack?','An operator pops two numbers: the first pop is the right operand. Push the result. For division, truncate toward zero: Math.trunc in JavaScript, int(a / b) in Python, because // rounds down.'],
sol:`function evalRPN(tokens) {
  const stack = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = stack.pop(), a = stack.pop();     // b was pushed last
      if (t === '+') stack.push(a + b);
      else if (t === '-') stack.push(a - b);
      else if (t === '*') stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else stack.push(Number(t));
  }
  return stack.pop();
}
`,psol:`def eval_rpn(tokens):
    stack = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b = stack.pop()  # pushed last: the right operand
            a = stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))  # toward zero; // would round down
        else:
            stack.append(int(t))
    return stack.pop()
`,why:'<p>O(n) time and O(n) space. Compare the whole token with the operators: <code>"-11"</code> starts with a minus but is a number. In Python, <code>//</code> rounds down and turns <code>-7 / 2</code> into <code>-4</code>. <code>int(a / b)</code> is right for the usual 32-bit values. For very large numbers, divide the absolute values with <code>//</code> and fix the sign, because a float loses precision.</p>'});

prDsa({id:'largest-rectangle',g:'dsa-l',lv:'h',les:['sk-mono'],t:'Largest rectangle in a histogram',js:'largestRectangleArea(heights)',py:'largest_rectangle_area(heights)',
d:'Find the largest rectangle in a histogram in O(n) with an increasing stack and a sentinel. A hard classic in JavaScript or Python.',
q:`<p><code>heights</code> are the heights of bars of width 1, standing next to each other. Return the area of the largest rectangle that fits inside the histogram.</p>
<pre>[2, 1, 5, 6, 2, 3]  ->  10   (height 5, over the bars 5 and 6)
[2, 4]              ->  4</pre>
<p>Heights are 0 or more. An empty histogram has area 0. Aim for O(n) time.</p>`,
cases:[['[2, 1, 5, 6, 2, 3]',1,[[2,1,5,6,2,3]],10],['[2, 4]',1,[[2,4]],4],['Empty and one bar',0,[[]],0,[[5]],5],['Equal bars',0,[[2,2,2]],6],['Rising and falling',0,[[1,2,3,4,5]],9,[[5,4,3,2,1]],9],['Zeros split it',0,[[0,2,0]],2,[[3,0,3,3]],6],['A wide low one wins',0,[[6,2,5,4,5,1,6]],12]],
more:[['Large input runs fast',`const n=100000,a=Array.from({length:n},(_,i)=>i+1);const s=Date.now();t.eq(largestRectangleArea(a),2500050000);t.eq(largestRectangleArea(new Array(n).fill(3)),3*n);t.ok(Date.now()-s<1500,'use a stack, not every pair of bars');`,`import time
n = 100000
s = time.time()
assert largest_rectangle_area(list(range(1, n + 1))) == 2500050000
assert largest_rectangle_area([3] * n) == 3 * n
assert time.time() - s < 4, "use a stack, not every pair of bars"`]],
hints:['The best rectangle of a bar\'s height reaches left and right until a lower bar. So for each bar you need the nearest lower bar on each side.','Keep an increasing stack of indexes. When a lower bar arrives at i, pop: the popped bar\'s width is i - (new top) - 1, or i if the stack is empty. A bar of height 0 after the end empties the stack.'],
sol:`function largestRectangleArea(heights) {
  const stack = [];                         // indexes with increasing heights
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const cur = i === heights.length ? 0 : heights[i];   // the sentinel
    while (stack.length && heights[stack[stack.length - 1]] >= cur) {
      const height = heights[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    stack.push(i);
  }
  return best;
}
`,psol:`def largest_rectangle_area(heights):
    stack = []  # indexes with increasing heights
    best = 0
    for i in range(len(heights) + 1):
        cur = heights[i] if i < len(heights) else 0  # the sentinel
        while stack and heights[stack[-1]] >= cur:
            height = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best
`,why:'<p>O(n) time and O(n) space. When a bar is popped, the bar that popped it is the nearest lower one on the right, and the bar below it on the stack is the nearest lower one on the left, so its widest rectangle is known. Each index is pushed and popped once. Trying every pair of bars is O(n²). Divide and conquer around the lowest bar is O(n log n) on average but O(n²) on sorted input.</p>'});

prDsa({id:'sliding-window-max',g:'dsa-l',lv:'h',les:['sk-queue'],t:'Sliding window maximum',js:'maxSlidingWindow(nums, k)',py:'max_sliding_window(nums, k)',
d:'Return the maximum of every window of size k in O(n) with a monotonic deque. A hard classic to practice in JavaScript or Python.',
q:`<p>A window of size <code>k</code> slides over <code>nums</code> from left to right, one place at a time. Return the maximum of each window, in order.</p>
<pre>nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3  ->  [3, 3, 5, 5, 6, 7]
nums = [1], k = 1                         ->  [1]</pre>
<p><code>1 &lt;= k &lt;= nums.length</code>. Checking every window is O(n·k). Can you do it in O(n)?</p>`,
cases:[['k = 3',1,[[1,3,-1,-3,5,3,6,7],3],[3,3,5,5,6,7]],['One item',1,[[1],1],[1]],['k = 1 keeps every item',0,[[4,-2,7],1],[4,-2,7]],['One window over everything',0,[[2,9,4,1],4],[9]],['Falling values',0,[[9,8,7,6],2],[9,8,7]],['Equal values',0,[[4,4,4],2],[4,4]],['Negative numbers',0,[[-1,-5,-3,-8],2],[-1,-3,-3]]],
more:[['Large input runs fast',`const n=100000,k=50000,a=Array.from({length:n},(_,i)=>n-i);const s=Date.now();const r=maxSlidingWindow(a,k);t.eq(r.length,n-k+1);t.eq(r[0],n);t.eq(r[n-k],k);t.ok(Date.now()-s<1500,'use a deque, not a scan of every window');`,`import time
n, k = 100000, 50000
a = list(range(n, 0, -1))
s = time.time()
r = max_sliding_window(a, k)
assert len(r) == n - k + 1 and r[0] == n and r[n - k] == k
assert time.time() - s < 4, "use a deque, not a scan of every window"`]],
hints:['When a new value arrives, every smaller value before it in the window can never be a maximum again. Why?','Keep a deque of indexes whose values decrease from front to back. Drop the front when it leaves the window, drop smaller or equal values from the back, add the new index, and read the maximum at the front.'],
sol:`function maxSlidingWindow(nums, k) {
  const dq = [], out = [];                 // dq[head..] holds indexes, values falling
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    if (head < dq.length && dq[head] <= i - k) head++;           // left the window
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}
`,psol:`from collections import deque

def max_sliding_window(nums, k):
    dq = deque()  # indexes, values falling from front to back
    out = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:  # the front left the window
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
`,why:'<p>O(n) time and O(k) space for the deque. A value with a larger value after it in the window can never be the maximum, so it can be dropped. Each index enters the deque once and leaves once. JavaScript has no deque, so the solution moves a head index instead of calling <code>shift()</code>, which is O(n). A max heap with lazy removal is O(n log n), and checking every window is O(n·k).</p>'});

// ---------- Backtracking ----------
prDsa({id:'subsets',g:'dsa-b',lv:'m',les:['al-backtrack'],t:'Subsets',js:'subsets(nums)',py:'subsets(nums)',cmp:'groups',
d:'Return every subset of a list of different numbers. Learn the backtracking template and run your JavaScript or Python solution in the browser.',
q:`<p>All numbers in <code>nums</code> are different. Return every possible subset, including the empty one and the full list. The order of the subsets, and of the numbers inside them, doesn't matter.</p>
<pre>[1, 2, 3]  ->  [], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]
[0]        ->  [], [0]</pre>
<p><code>nums</code> has at most 16 items.</p>`,
cases:[['[1, 2, 3]',1,[[1,2,3]],[[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]],['[0]',1,[[0]],[[],[0]]],['Empty list',0,[[]],[[]]],['Negative numbers',0,[[-1,5]],[[],[-1],[5],[-1,5]]],['Unsorted input',0,[[9,0,3]],[[],[9],[0],[3],[9,0],[9,3],[0,3],[9,0,3]]]],
more:[['16 numbers run fast',`const a=Array.from({length:16},(_,i)=>i);const s=Date.now();const r=subsets(a);t.eq(r.length,65536);t.eq(new Set(r.map(x=>x.join())).size,65536);t.ok(Date.now()-s<2000,'this should take well under a second');`,`import time
s = time.time()
r = subsets(list(range(16)))
assert len(r) == 65536, len(r)
assert len(set(map(tuple, r))) == 65536, "some subsets appear twice"
assert time.time() - s < 5, "this should take about a second"`]],
hints:['Each number is either in a subset or not. How many subsets does that make for 3 numbers?','Keep one path. Save a copy of it, then for every later number: add it, recurse from the number after it, and take it off again.'],
sol:`function subsets(nums) {
  const out = [], path = [];
  const go = start => {
    out.push([...path]);                 // every path is a subset
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);                // choose
      go(i + 1);                         // explore the numbers after it
      path.pop();                        // undo
    }
  };
  go(0);
  return out;
}
`,psol:`def subsets(nums):
    out, path = [], []

    def go(start):
        out.append(path[:])              # every path is a subset
        for i in range(start, len(nums)):
            path.append(nums[i])         # choose
            go(i + 1)                    # explore the numbers after it
            path.pop()                   # undo

    go(0)
    return out
`,why:'<p>There are 2ⁿ subsets and copying one costs up to n, so it\'s O(n · 2ⁿ), and no solution can beat the size of the output. Passing <code>i + 1</code> keeps every subset in the order of the input, so none appears twice. If <code>nums</code> could contain equal numbers, sort it and skip a number that equals the one before it at the same level.</p>'});

prDsa({id:'permutations',g:'dsa-b',lv:'m',les:['al-backtrack'],t:'Permutations',js:'permute(nums)',py:'permute(nums)',cmp:'set',
d:'Return every order of a list of different numbers with backtracking. Write it in JavaScript or Python and run the tests in your browser.',
q:`<p>All numbers in <code>nums</code> are different. Return every possible order of them. The order of the permutations doesn't matter.</p>
<pre>[1, 2, 3]  ->  [1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]
[0, 1]     ->  [0,1], [1,0]
[1]        ->  [1]</pre>
<p><code>nums</code> has between 1 and 8 items.</p>`,
cases:[['[1, 2, 3]',1,[[1,2,3]],[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]],['[0, 1]',1,[[0,1]],[[0,1],[1,0]]],['[1]',1,[[1]],[[1]]],['Negative numbers',0,[[-1,2]],[[-1,2],[2,-1]]]],
more:[['8 numbers run fast',`const s=Date.now();const r=permute([1,2,3,4,5,6,7,8]);t.eq(r.length,40320);t.eq(new Set(r.map(x=>x.join())).size,40320);t.ok(r.every(x=>x.length===8&&new Set(x).size===8),'every result needs all 8 numbers');t.ok(Date.now()-s<2000,'this should take well under a second');`,`import time
s = time.time()
r = permute([1, 2, 3, 4, 5, 6, 7, 8])
assert len(r) == 40320, len(r)
assert len(set(map(tuple, r))) == 40320, "some permutations appear twice"
assert all(sorted(x) == [1, 2, 3, 4, 5, 6, 7, 8] for x in r), "every result needs all 8 numbers"
assert time.time() - s < 5, "this should take about a second"`],['The input is unchanged',`const a=[3,1,2];permute(a);t.eq(a,[3,1,2]);`,`a = [3, 1, 2]
permute(a)
assert a == [3, 1, 2], "put the input back as it was"`]],
hints:['Any number can come first. After that, any number that is left. How do you know which ones are left?','Keep a path and a list of used flags. When the path has all the numbers, save a copy. Otherwise try every unused number: mark it, recurse, unmark it.'],
sol:`function permute(nums) {
  const out = [], path = [], used = new Array(nums.length).fill(false);
  const go = () => {
    if (path.length === nums.length) { out.push([...path]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;                    // choose
      path.push(nums[i]);
      go();                              // explore
      path.pop();                        // undo both
      used[i] = false;
    }
  };
  go();
  return out;
}
`,psol:`def permute(nums):
    out, path, used = [], [], [False] * len(nums)

    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if used[i]:
                continue
            used[i] = True               # choose
            path.append(x)
            go()                         # explore
            path.pop()                   # undo both
            used[i] = False

    go()
    return out
`,why:'<p>The first place has n options, the next n − 1, and so on, which makes n! results of length n: O(n · n!) time. The space besides the result is O(n) for the path, the flags and the call stack. The loop starts at 0 each time because the order matters, and that\'s the difference from subsets. In Python, <code>itertools.permutations</code> does this, but an interviewer will ask you to write it.</p>'});

prDsa({id:'combination-sum',g:'dsa-b',lv:'m',les:['al-backtrack','dp-knapsack'],t:'Combination sum',js:'combinationSum(candidates, target)',py:'combination_sum(candidates, target)',cmp:'groups',
d:'Find every combination of numbers that adds up to a target, where a number can be used again. Backtracking in JavaScript or Python with tests.',
q:`<p>The numbers in <code>candidates</code> are positive and all different. Return every combination that adds up to <code>target</code>. You may use the same number as often as you like.</p>
<p>Two combinations are the same if they use the same numbers equally often, so <code>[2, 3]</code> and <code>[3, 2]</code> count once. The order of the result doesn't matter.</p>
<pre>[2, 3, 6, 7], 7  ->  [2, 2, 3], [7]
[2, 3, 5], 8     ->  [2, 2, 2, 2], [2, 3, 3], [3, 5]
[2], 1           ->  []</pre>`,
cases:[['[2, 3, 6, 7], 7',1,[[2,3,6,7],7],[[2,2,3],[7]]],['[2, 3, 5], 8',1,[[2,3,5],8],[[2,2,2,2],[2,3,3],[3,5]]],['[2], 1',1,[[2],1],[]],['One number, used again',0,[[3],9],[[3,3,3]]],['Unsorted candidates',0,[[8,3,5],11],[[3,3,5],[3,8]]],['All candidates too large',0,[[7,9],5],[]]],
more:[['Larger target runs fast',`const s=Date.now();const r=combinationSum([2,3,5,7],60);t.eq(r.length,254);t.ok(r.every(c=>c.reduce((a,b)=>a+b,0)===60),'every combination must add up to 60');t.ok(Date.now()-s<1000,'you seem to build the same combination in many orders: only move forward in the list');`,`import time
s = time.time()
r = combination_sum([2, 3, 5, 7], 60)
assert len(r) == 254, len(r)
assert all(sum(c) == 60 for c in r), "every combination must add up to 60"
assert time.time() - s < 3, "you seem to build the same combination in many orders: only move forward in the list"`]],
hints:['After you choose a number, you may choose it again or move on to a later one. Never go back to an earlier one. Why does that prevent duplicates?','Pass the index and what is left of the target. Recurse with the same i, not i + 1. If the numbers are sorted, you can stop the loop at the first one that is too large.'],
sol:`function combinationSum(candidates, target) {
  const nums = [...candidates].sort((a, b) => a - b), out = [], path = [];
  const go = (start, left) => {
    if (left === 0) { out.push([...path]); return; }
    for (let i = start; i < nums.length; i++) {
      if (nums[i] > left) break;         // the later ones are larger still
      path.push(nums[i]);
      go(i, left - nums[i]);             // i, not i + 1: it can be used again
      path.pop();
    }
  };
  go(0, target);
  return out;
}
`,psol:`def combination_sum(candidates, target):
    nums, out, path = sorted(candidates), [], []

    def go(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(nums)):
            if nums[i] > left:
                break                    # the later ones are larger still
            path.append(nums[i])
            go(i, left - nums[i])        # i, not i + 1: it can be used again
            path.pop()

    go(0, target)
    return out
`,why:'<p>The depth is at most target / smallest number, and each level tries up to k candidates, so the time is exponential: O(k^(t/m)) for target t and smallest number m. Only moving forward in the list makes every combination appear once. Sorting allows the <code>break</code>, which cuts off most of the dead ends. If only the <b>number</b> of combinations were asked, a table over the amounts would be much faster, as in Coin change.</p>'});

prDsa({id:'generate-parentheses',g:'dsa-b',lv:'m',les:['al-backtrack','sk-stack'],t:'Generate parentheses',js:'generateParenthesis(n)',py:'generate_parenthesis(n)',cmp:'set',
d:'Generate every valid string of n pairs of parentheses by building only valid ones. Backtracking practice in JavaScript or Python with tests.',
q:`<p>Return every valid string made of <code>n</code> pairs of round brackets. Valid means that every bracket is closed, and that no bracket closes before one is open. The order doesn't matter.</p>
<pre>n = 3  ->  "((()))", "(()())", "(())()", "()(())", "()()()"
n = 1  ->  "()"</pre>
<p><code>n</code> is between 1 and 12.</p>`,
cases:[['n = 3',1,[3],['((()))','(()())','(())()','()(())','()()()']],['n = 1',1,[1],['()']],['n = 2',0,[2],['(())','()()']]],
more:[['n = 4 has 14 different strings',`const r=generateParenthesis(4);t.eq(r.length,14);t.eq(new Set(r).size,14);`,`r = generate_parenthesis(4)
assert len(r) == 14, len(r)
assert len(set(r)) == 14, "some strings appear twice"`],['Large n runs fast',`const s=Date.now();const r=generateParenthesis(12);t.eq(r.length,208012);t.ok(Date.now()-s<1500,'don\\'t build invalid strings: check before you add a bracket');`,`import time
s = time.time()
assert len(generate_parenthesis(12)) == 208012
assert time.time() - s < 6, "don't build invalid strings: check before you add a bracket"`]],
hints:['Build the string from left to right. When may you add "("? When may you add ")"?','Count the open and the closed brackets. Add "(" while open < n, and ")" while closed < open. A string of length 2n is finished.'],
sol:`function generateParenthesis(n) {
  const out = [];
  const go = (text, open, closed) => {
    if (text.length === 2 * n) { out.push(text); return; }
    if (open < n) go(text + '(', open + 1, closed);
    if (closed < open) go(text + ')', open, closed + 1);
  };
  go('', 0, 0);
  return out;
}
`,psol:`def generate_parenthesis(n):
    out = []

    def go(text, opened, closed):
        if len(text) == 2 * n:
            out.append(text)
            return
        if opened < n:
            go(text + "(", opened + 1, closed)
        if closed < opened:
            go(text + ")", opened, closed + 1)

    go("", 0, 0)
    return out
`,why:'<p>The two conditions make every partial string extendable, so no work is wasted. The number of results is the Catalan number, which grows like 4ⁿ / (n√n), and each has length 2n, so the time is O(4ⁿ / √n). Strings can\'t be changed in place, so <code>text + "("</code> makes a new one, and there is nothing to undo. With a list of characters you would push and pop.</p>'});

prDsa({id:'word-search',g:'dsa-b',lv:'m',les:['al-backtrack','gr-traverse'],t:'Word search',js:'exist(board, word)',py:'exist(board, word)',
d:'Check whether a word can be traced through neighbouring cells of a letter grid. Backtracking on a grid in JavaScript or Python, with tests.',
q:`<p><code>board</code> is a grid of letters. Return <code>true</code> if you can spell <code>word</code> by moving from cell to cell, up, down, left or right. Each cell can be used only once for the word.</p>
<pre>A B C E
S F C S      "ABCCED"  ->  true
A D E E      "SEE"     ->  true
             "ABCB"    ->  false   (B would be used twice)</pre>`,
cases:[['"ABCCED"',1,[[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'ABCCED'],true],['"SEE"',1,[[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'SEE'],true],['"ABCB" needs B twice',1,[[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'ABCB'],false],['One cell',0,[[['A']],'A'],true,[[['A']],'B'],false,[[['A']],'AA'],false],['The first path fails, another works',0,[[['A','A','B'],['C','A','D']],'CAAB'],true],['A cell must be free again after a dead end',0,[[['C','A','A'],['A','A','A'],['B','C','D']],'AAB'],true],['Word longer than the board',0,[[['A','B']],'ABAB'],false]],
more:[['Many dead ends',`const b=Array.from({length:5},()=>Array(5).fill('A'));const s=Date.now();t.eq(exist(b,'AAAAAAAAAB'),false);t.ok(Date.now()-s<2000,'stop as soon as a letter does not match');`,`import time
b = [["A"] * 5 for _ in range(5)]
s = time.time()
assert exist(b, "AAAAAAAAAB") is False
assert time.time() - s < 5, "stop as soon as a letter does not match"`]],
hints:['Start a search from every cell. What do you need to know at each step, besides the position?','go(r, c, i) asks: can the rest of the word from letter i start here? Mark the cell, try the four neighbours with i + 1, and unmark it before you return.'],
sol:`function exist(board, word) {
  const go = (r, c, i) => {
    if (board[r]?.[c] !== word[i]) return false;   // outside, used or wrong
    if (i === word.length - 1) return true;
    board[r][c] = '#';                             // choose: this cell is used
    const found = go(r + 1, c, i + 1) || go(r - 1, c, i + 1)
      || go(r, c + 1, i + 1) || go(r, c - 1, i + 1);
    board[r][c] = word[i];                         // undo
    return found;
  };
  return board.some((row, r) => row.some((_, c) => go(r, c, 0)));
}
`,psol:`def exist(board, word):
    rows, cols = len(board), len(board[0])

    def go(r, c, i):
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False                 # outside, used or wrong
        if i == len(word) - 1:
            return True
        board[r][c] = "#"                # choose: this cell is used
        found = (go(r + 1, c, i + 1) or go(r - 1, c, i + 1)
                 or go(r, c + 1, i + 1) or go(r, c - 1, i + 1))
        board[r][c] = word[i]            # undo
        return found

    return any(go(r, c, 0) for r in range(rows) for c in range(cols))
`,why:'<p>There are r · c starting cells. From each one the first step has four directions and every later one at most three, because the cell you came from is used: O(r · c · 3ᴸ) for a word of length L. The space is the recursion depth, O(L). Marking the cell in the board saves a separate visited set, but ask whether you may change the input, and always put the letter back.</p>'});

// ---------- Tries, heaps, greedy, bits, and more strings, matrices and intervals ----------
prDsa({id:'implement-trie',g:'dsa-t',lv:'m',les:['bt-trie'],t:'Implement a trie',js:'Trie()',py:'Trie()',cmp:'class',
d:'Build a trie (prefix tree) with insert, search and startsWith. Write the class in JavaScript or Python and run the tests in your browser.',
q:`<p>Write a class <code>Trie</code> that stores lowercase words.</p>
<ul><li><code>insert(word)</code> adds a word.</li><li><code>search(word)</code> returns <code>true</code> if exactly this word was added.</li><li><code>startsWith(prefix)</code> returns <code>true</code> if any added word starts with the prefix. In Python it's called <code>starts_with</code>.</li></ul>
<pre>insert("apple")
search("apple")     ->  true
search("app")       ->  false   (only a prefix so far)
startsWith("app")   ->  true
insert("app")
search("app")       ->  true</pre>`,
start:[`class Trie {
  constructor() {
    // your code
  }
  insert(word) {}
  search(word) {}
  startsWith(prefix) {}
}
`,`class Trie:
    def __init__(self):
        # your code
        pass

    def insert(self, word):
        pass

    def search(self, word):
        pass

    def starts_with(self, prefix):
        pass
`],
cases:[['The example',1,[],[['insert',['apple']],['search',['apple'],true],['search',['app'],false],['startsWith',['app'],true],['insert',['app']],['search',['app'],true]]],
['Nothing added yet',0,[],[['search',['a'],false],['startsWith',['a'],false]]],
['Words that share a prefix',0,[],[['insert',['car']],['insert',['cart']],['insert',['dog']],['search',['car'],true],['search',['cart'],true],['search',['carts'],false],['startsWith',['ca'],true],['startsWith',['do'],true],['startsWith',['cat'],false]]],
['Adding a word twice',0,[],[['insert',['hi']],['insert',['hi']],['search',['hi'],true],['search',['h'],false]]]],
more:[['Many words and prefixes run fast',`const w=i=>{let s='';for(let k=0;k<6;k++){s+=String.fromCharCode(97+i%25);i=Math.floor(i/25);}return s;};const o=new Trie();for(let i=0;i<30000;i++)o.insert(w(i));const s=Date.now();let hit=0;for(let i=0;i<30000;i++){if(o.startsWith(w(i).slice(0,5)))hit++;if(o.startsWith('z'+w(i).slice(1,4)))hit--;}t.eq(hit,30000);t.ok(Date.now()-s<1000,'startsWith must not look at every word');`,`import time
def _w(i):
    s = ""
    for _ in range(6):
        s += chr(97 + i % 25)
        i //= 25
    return s
o = Trie()
words = [_w(i) for i in range(20000)]
for x in words:
    o.insert(x)
s = time.time()
assert all(o.starts_with(x[:5]) for x in words)
assert not any(o.starts_with("z" + x[1:4]) for x in words)
assert time.time() - s < 3, "starts_with must not look at every word"`]],
hints:['Think of a tree where every edge is a letter. Words with the same beginning share the same path.','Each node needs its children by letter, and a flag that says "a word ends here". Without the flag you can\'t tell "app" from "apple".'],
sol:`class Trie {
  constructor() {
    this.root = { next: new Map(), end: false };
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), end: false });
      node = node.next.get(ch);
    }
    node.end = true;                       // a word ends here
  }
  walk(text) {                             // the node after these letters
    let node = this.root;
    for (const ch of text) {
      node = node.next.get(ch);
      if (!node) return null;
    }
    return node;
  }
  search(word) {
    const node = this.walk(word);
    return node !== null && node.end;
  }
  startsWith(prefix) {
    return this.walk(prefix) !== null;
  }
}
`,psol:`class Node:
    def __init__(self):
        self.next = {}
        self.end = False


class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.next:
                node.next[ch] = Node()
            node = node.next[ch]
        node.end = True                    # a word ends here

    def walk(self, text):                  # the node after these letters
        node = self.root
        for ch in text:
            node = node.next.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self.walk(word)
        return node is not None and node.end

    def starts_with(self, prefix):
        return self.walk(prefix) is not None
`,why:'<p>Every operation walks one step per letter, so it takes O(L) for a word of length L, however many words are stored. <code>search</code> and <code>startsWith</code> differ only in the end flag. The space is at most one node per letter of all words, and less when words share a beginning.</p>'});

prDsa({id:'word-dictionary',g:'dsa-t',lv:'m',les:['bt-trie','al-backtrack'],t:'Add and search words',js:'WordDictionary()',py:'WordDictionary()',cmp:'class',
d:'Design a word dictionary whose search accepts a dot for any letter. A trie with backtracking, in JavaScript or Python, with tests in your browser.',
q:`<p>Write a class <code>WordDictionary</code> for lowercase words.</p>
<ul><li><code>addWord(word)</code> adds a word. In Python it's called <code>add_word</code>.</li><li><code>search(pattern)</code> returns <code>true</code> if an added word matches the whole pattern. A dot in the pattern stands for any one letter.</li></ul>
<pre>addWord("bad"), addWord("dad"), addWord("mad")
search("pad")  ->  false
search("bad")  ->  true
search(".ad")  ->  true
search("b..")  ->  true
search("b.")   ->  false   (too short)</pre>`,
start:[`class WordDictionary {
  constructor() {
    // your code
  }
  addWord(word) {}
  search(pattern) {}
}
`,`class WordDictionary:
    def __init__(self):
        # your code
        pass

    def add_word(self, word):
        pass

    def search(self, pattern):
        pass
`],
cases:[['The example',1,[],[['addWord',['bad']],['addWord',['dad']],['addWord',['mad']],['search',['pad'],false],['search',['bad'],true],['search',['.ad'],true],['search',['b..'],true],['search',['b.'],false]]],
['Only dots',0,[],[['addWord',['at']],['search',['..'],true],['search',['.'],false],['search',['...'],false]]],
['A dot that has to try a second letter',0,[],[['addWord',['cart']],['addWord',['dark']],['search',['.ark'],true],['search',['.ar.'],true],['search',['c.rk'],false]]],
['A prefix is not a word',0,[],[['addWord',['apple']],['search',['app'],false],['search',['app..'],true],['search',['.pp'],false]]]],
more:[['Many searches run fast',`const w=i=>{let s='';for(let k=0;k<6;k++){s+=String.fromCharCode(97+i%25);i=Math.floor(i/25);}return s;};const o=new WordDictionary();for(let i=0;i<30000;i++)o.addWord(w(i));const s=Date.now();let hit=0;for(let i=0;i<30000;i++){const x=w(i);if(o.search(x.slice(0,4)+'.'+x[5]))hit++;if(o.search('z'+x.slice(1,5)+'.'))hit--;}t.eq(hit,30000);t.ok(Date.now()-s<1000,'don\\'t compare the pattern with every word');`,`import time
def _w(i):
    s = ""
    for _ in range(6):
        s += chr(97 + i % 25)
        i //= 25
    return s
o = WordDictionary()
words = [_w(i) for i in range(20000)]
for x in words:
    o.add_word(x)
s = time.time()
assert all(o.search(x[:4] + "." + x[5]) for x in words)
assert not any(o.search("z" + x[1:5] + ".") for x in words)
assert time.time() - s < 4, "don't compare the pattern with every word"`]],
hints:['Without the dot this is a normal trie. What does a dot mean when you stand on a node?','Write a recursive search(node, i). For a letter, follow one child. For a dot, try every child until one of them works.'],
sol:`class WordDictionary {
  constructor() {
    this.root = { next: new Map(), end: false };
  }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), end: false });
      node = node.next.get(ch);
    }
    node.end = true;
  }
  search(pattern) {
    const go = (node, i) => {
      if (i === pattern.length) return node.end;
      if (pattern[i] !== '.') {
        const child = node.next.get(pattern[i]);
        return child !== undefined && go(child, i + 1);
      }
      for (const child of node.next.values()) {
        if (go(child, i + 1)) return true;   // any letter will do
      }
      return false;
    };
    return go(this.root, 0);
  }
}
`,psol:`class Node:
    def __init__(self):
        self.next = {}
        self.end = False


class WordDictionary:
    def __init__(self):
        self.root = Node()

    def add_word(self, word):
        node = self.root
        for ch in word:
            if ch not in node.next:
                node.next[ch] = Node()
            node = node.next[ch]
        node.end = True

    def search(self, pattern):
        def go(node, i):
            if i == len(pattern):
                return node.end
            if pattern[i] != ".":
                child = node.next.get(pattern[i])
                return child is not None and go(child, i + 1)
            return any(go(child, i + 1) for child in node.next.values())

        return go(self.root, 0)
`,why:'<p>Adding a word is O(L). A search without dots is O(L) too. Each dot can branch into every child, so a pattern of only dots may visit the whole trie: O(26ᴸ), limited by the number of nodes. In practice the letters around the dots cut off most branches. This is backtracking without an undo step, because the path isn\'t stored anywhere.</p>'});

prDsa({id:'jump-game',g:'dsa-h',lv:'m',les:['al-greedy'],t:'Jump game',js:'canJump(nums)',py:'can_jump(nums)',
d:'Can you reach the last index when each number is your longest jump? Solve it with a greedy O(n) scan in JavaScript or Python, with tests.',
q:`<p>You start at index 0. Each number is the <b>longest</b> jump you may make from that position. Return <code>true</code> if you can reach the last index.</p>
<pre>[2, 3, 1, 1, 4]  ->  true    (one step to index 1, then three to the end)
[3, 2, 1, 0, 4]  ->  false   (every way leads to index 3, where you're stuck)</pre>
<p>Aim for O(n) time and O(1) extra space.</p>`,
cases:[['[2, 3, 1, 1, 4]',1,[[2,3,1,1,4]],true],['[3, 2, 1, 0, 4]',1,[[3,2,1,0,4]],false],['One position',0,[[0]],true],['Stuck at the start',0,[[0,1]],false],['Zeros you can jump over',0,[[2,0,0]],true,[[3,0,0,0]],true,[[2,0,0,1]],false]],
more:[['Large input runs fast',`const n=100000,a=Array.from({length:n},(_,i)=>n-i);a.push(0,0);a[n]=0;a[n-1]=1;const s=Date.now();t.eq(canJump(a),false);t.ok(Date.now()-s<500,'one pass is enough: keep only the furthest index you can reach');`,`import time
n = 20000
a = [n - i for i in range(n)] + [0, 0]
s = time.time()
assert can_jump(a) is False
assert time.time() - s < 2, "one pass is enough: keep only the furthest index you can reach"`]],
hints:['You don\'t need to know which jumps to make. What is the one thing you have to remember from all positions so far?','Keep the furthest index you can reach. If you arrive at an index beyond it, you can\'t get there.'],
sol:`function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;             // no earlier position gets here
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}
`,psol:`def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False                     # no earlier position gets here
        reach = max(reach, i + jump)
    return True
`,why:'<p>O(n) time, O(1) space. It\'s safe to keep only the furthest index: if you can reach index <code>r</code>, you can also reach everything before it, because each number is a longest jump and shorter ones are allowed. That argument is what makes the greedy choice correct, so say it in the interview.</p>'});

prDsa({id:'gas-station',g:'dsa-h',lv:'m',les:['al-greedy'],t:'Gas station',js:'startStation(gas, cost)',py:'start_station(gas, cost)',
d:'Find the gas station from which you can drive the full circle. Learn the greedy O(n) solution in JavaScript or Python and test it in your browser.',
q:`<p>There are stations in a circle. At station <code>i</code> you get <code>gas[i]</code>, and driving on to the next one uses <code>cost[i]</code>. You start with an empty tank. Return the index of the station from which you can drive once around the circle, or <code>-1</code> if there is none.</p>
<p>If there is an answer, it's the only one.</p>
<pre>gas [1, 2, 3, 4, 5], cost [3, 4, 5, 1, 2]  ->  3
gas [2, 3, 4], cost [3, 4, 3]              ->  -1</pre>`,
cases:[['Start at index 3',1,[[1,2,3,4,5],[3,4,5,1,2]],3],['No way around',1,[[2,3,4],[3,4,3]],-1],['One station',0,[[5],[4]],0,[[3],[4]],-1],['Start at the last station',0,[[1,1,5],[2,2,1]],2],['Start at the first station',0,[[5,1,1],[1,2,2]],0],['Exactly enough gas',0,[[1,3],[2,2]],1]],
more:[['Large input runs fast',`const n=100000,g=new Array(n).fill(1),c=new Array(n).fill(1);g[n-1]=2;c[n-2]=2;const s=Date.now();t.eq(startStation(g,c),n-1);t.ok(Date.now()-s<500,'don\\'t drive the full circle from every station');`,`import time
n = 20000
g, c = [1] * n, [1] * n
g[n - 1] = 2
c[n - 2] = 2
s = time.time()
assert start_station(g, c) == n - 1
assert time.time() - s < 2, "don't drive the full circle from every station"`]],
hints:['If all the gas together is less than all the cost, no start works. Otherwise one does. Why?','Suppose you start at A and run dry before B. Could any station between A and B have been a better start? You arrived at each of them with gas left or an empty tank.'],
sol:`function startStation(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;
    if (tank < 0) {                          // can't get to i + 1
      start = i + 1;                         // so no start up to i works
      tank = 0;
    }
  }
  return total < 0 ? -1 : start;
}
`,psol:`def start_station(gas, cost):
    total = tank = start = 0
    for i in range(len(gas)):
        gain = gas[i] - cost[i]
        total += gain
        tank += gain
        if tank < 0:                         # can't get to i + 1
            start = i + 1                    # so no start up to i works
            tank = 0
    return -1 if total < 0 else start
`,why:'<p>O(n) time, O(1) space. If you start at A and run dry after station i, every station between them fails as well: you reached it with zero or more in the tank, and starting there means zero. So the next candidate is i + 1. And if the total isn\'t negative, the last candidate must work, because everything lost before it is made up for after it.</p>'});

prDsa({id:'merge-k-lists',g:'dsa-h',lv:'h',les:['ll-merge','al-structures'],t:'Merge k sorted lists',js:'mergeKLists(lists)',py:'merge_k_lists(lists)',io:{a:['lists'],r:'list'},
d:'Merge k sorted linked lists into one, in pairs or with a heap. Solve it in JavaScript or Python and run the tests in your browser.',
q:`<p><code>lists</code> is an array of linked lists, each sorted in ascending order. Merge them into one sorted list and return its head. A list can be empty, which is <code>null</code> or <code>None</code>.</p>
<pre>[1→4→5, 1→3→4, 2→6]  ->  1→1→2→3→4→4→5→6
[]                   ->  empty list</pre>`,
cases:[['Three lists',1,[[[1,4,5],[1,3,4],[2,6]]],[1,1,2,3,4,4,5,6]],['No lists',1,[[]],[]],['Empty lists',0,[[[]]],[],[[[],[1],[]]],[1]],['One list',0,[[[1,2,3]]],[1,2,3]],['Negative numbers',0,[[[-5,0],[-7,-5,9]]],[-7,-5,-5,0,9]]],
more:[['Many lists run fast',`const k=30000,l=Array.from({length:k},(_,i)=>new ListNode(i));const s=Date.now();let h=mergeKLists(l),n=0,ok=true;for(;h;h=h.next){if(h.next&&h.next.val<h.val)ok=false;if(++n>k)break;}t.eq(n,k);t.ok(ok,'the result must be sorted');t.ok(Date.now()-s<1000,'merging one list after the other walks over the result again and again');`,`import time
k = 15000
l = [ListNode(i) for i in range(k)]
s = time.time()
h, n = merge_k_lists(l), 0
while h and n <= k:
    assert h.next is None or h.val <= h.next.val, "the result must be sorted"
    h, n = h.next, n + 1
assert n == k, n
assert time.time() - s < 3, "merging one list after the other walks over the result again and again"`]],
hints:['You know how to merge two sorted lists. In which order should you merge many, so that no node is copied too often?','Merge them in pairs: k lists become k/2, then k/4. Or keep the head of every list in a min-heap and always take the smallest.'],
sol:`function mergeKLists(lists) {
  const merge = (a, b) => {
    const dummy = { next: null };
    let tail = dummy;
    while (a && b) {
      if (a.val <= b.val) { tail.next = a; a = a.next; }
      else { tail.next = b; b = b.next; }
      tail = tail.next;
    }
    tail.next = a || b;
    return dummy.next;
  };
  while (lists.length > 1) {
    const half = [];
    for (let i = 0; i < lists.length; i += 2) half.push(merge(lists[i], lists[i + 1] || null));
    lists = half;                            // half as many lists
  }
  return lists[0] || null;
}
`,psol:`def merge_k_lists(lists):
    def merge(a, b):
        dummy = tail = ListNode()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    while len(lists) > 1:
        pairs = range(0, len(lists), 2)      # half as many lists each round
        lists = [merge(lists[i], lists[i + 1] if i + 1 < len(lists) else None) for i in pairs]
    return lists[0] if lists else None
`,why:'<p>For N nodes in k lists: each round touches every node once and halves the number of lists, so there are log k rounds and the time is O(N log k). The links are reused, and the extra space is only the array of heads. A heap of k heads has the same time. Python has one in <code>heapq</code>, and in JavaScript you would have to write it, so merging in pairs is less code there.</p>'});

prDsa({id:'median-stream',g:'dsa-h',lv:'h',les:['al-structures'],t:'Median of a stream',js:'MedianFinder()',py:'MedianFinder()',cmp:'class',
d:'Keep the median while numbers arrive one by one, with two heaps. Write the class in JavaScript or Python and run the tests in your browser.',
q:`<p>Write a class <code>MedianFinder</code>.</p>
<ul><li><code>addNum(num)</code> adds a number. In Python it's called <code>add_num</code>.</li><li><code>findMedian()</code> returns the median of all numbers so far: the middle one in sorted order, or the average of the two middle ones. In Python it's called <code>find_median</code>.</li></ul>
<pre>addNum(1), addNum(2)
findMedian()  ->  1.5
addNum(3)
findMedian()  ->  2</pre>
<p>Both methods are called often, in any order.</p>`,
start:[`class MedianFinder {
  constructor() {
    // your code
  }
  addNum(num) {}
  findMedian() {}
}
`,`class MedianFinder:
    def __init__(self):
        # your code
        pass

    def add_num(self, num):
        pass

    def find_median(self):
        pass
`],
cases:[['The example',1,[],[['addNum',[1]],['addNum',[2]],['findMedian',[],1.5],['addNum',[3]],['findMedian',[],2]]],
['Numbers in descending order',0,[],[['addNum',[5]],['findMedian',[],5],['addNum',[4]],['findMedian',[],4.5],['addNum',[3]],['findMedian',[],4],['addNum',[2]],['findMedian',[],3.5]]],
['Negative numbers and repeats',0,[],[['addNum',[-1]],['addNum',[-1]],['findMedian',[],-1],['addNum',[-3]],['addNum',[7]],['addNum',[7]],['findMedian',[],-1],['addNum',[8]],['findMedian',[],3]]]],
more:[['Many numbers run fast',`const o=new MedianFinder(),n=50000;const s=Date.now();let x=0,sum=0;for(let i=0;i<n;i++){x=(x*7919+13)%100003;o.addNum(x);sum+=o.findMedian();}t.eq(Math.round(sum/n/1000),50);t.ok(Date.now()-s<2000,'don\\'t sort everything again for each call');`,`import time
o = MedianFinder()
s, x, total = time.time(), 0, 0
for i in range(50000):
    x = (x * 7919 + 13) % 100003
    o.add_num(x)
    total += o.find_median()
assert round(total / 50000 / 1000) == 50, total
assert time.time() - s < 4, "don't sort everything again for each call"`]],
hints:['You only ever need the one or two numbers in the middle. Everything to the left is smaller, everything to the right is larger.','Keep the smaller half in a max-heap and the larger half in a min-heap. Keep their sizes equal, or one apart. The tops are the middle.'],
sol:`class Heap {
  constructor(before) { this.a = []; this.before = before; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a;
    let i = a.push(x) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.before(a[c], a[m])) m = c;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

class MedianFinder {
  constructor() {
    this.low = new Heap((a, b) => a > b);    // smaller half, largest on top
    this.high = new Heap((a, b) => a < b);   // larger half, smallest on top
  }
  addNum(num) {
    this.low.push(num);
    this.high.push(this.low.pop());          // the largest of the low half moves up
    if (this.high.size > this.low.size) this.low.push(this.high.pop());
  }
  findMedian() {
    if (this.low.size > this.high.size) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}
`,psol:`import heapq


class MedianFinder:
    def __init__(self):
        self.low = []                        # smaller half, stored negative: a max-heap
        self.high = []                       # larger half, a min-heap

    def add_num(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
`,why:'<p>Adding is O(log n) and the median is O(1), with O(n) space. Every number goes through the low heap into the high heap, so the halves stay in order without any comparison of your own. The low half holds the extra number when the count is odd. JavaScript has no heap, so ask whether you may assume one. Python\'s <code>heapq</code> is a min-heap, so the low half stores negative numbers.</p>'});

prDsa({id:'single-number',g:'dsa-h',lv:'e',les:['al-bits'],t:'Single number',js:'singleNumber(nums)',py:'single_number(nums)',
d:'Every number appears twice except one. Find it in O(n) time and O(1) space with XOR, in JavaScript or Python, with tests in your browser.',
q:`<p>Every number in <code>nums</code> appears exactly twice, except for one that appears once. Return that one.</p>
<pre>[2, 2, 1]        ->  1
[4, 1, 2, 1, 2]  ->  4</pre>
<p>First solve it any way you like. Then try it with O(1) extra space.</p>`,
cases:[['[2, 2, 1]',1,[[2,2,1]],1],['[4, 1, 2, 1, 2]',1,[[4,1,2,1,2]],4],['One number',0,[[7]],7],['Negative numbers and zero',0,[[-3,5,5]],-3,[[0,-1,-1]],0]],
more:[['Large input runs fast',`const a=[];for(let i=1;i<=100000;i++)a.push(i);for(let i=1;i<=100000;i++)if(i!==777)a.push(i);const s=Date.now();t.eq(singleNumber(a),777);t.ok(Date.now()-s<1000,'don\\'t search the whole list for each number');`,`import time
a = list(range(1, 100001)) + [i for i in range(1, 100001) if i != 777]
s = time.time()
assert single_number(a) == 777
assert time.time() - s < 2, "don't search the whole list for each number"`]],
hints:['A map of counts works. What does x ^ x give, and what does x ^ 0 give?','XOR doesn\'t care about the order, so all pairs cancel out. What is left at the end?'],
sol:`function singleNumber(nums) {
  let x = 0;
  for (const n of nums) x ^= n;              // pairs cancel out
  return x;
}
`,psol:`def single_number(nums):
    x = 0
    for n in nums:
        x ^= n                               # pairs cancel out
    return x
`,why:'<p>O(n) time, O(1) space. XOR has three properties that matter here: <code>a ^ a</code> is 0, <code>a ^ 0</code> is a, and the order doesn\'t matter. So every pair becomes 0 and the single number stays. In JavaScript, XOR works on 32-bit integers, so it\'s correct for numbers up to about 2 billion in size.</p>'});

prDsa({id:'missing-number',g:'dsa-h',lv:'e',les:['al-bits'],t:'Missing number',js:'missingNumber(nums)',py:'missing_number(nums)',
d:'Find the one number from 0 to n that is missing, with a sum or with XOR. Solve it in JavaScript or Python and run the tests in your browser.',
q:`<p><code>nums</code> holds <code>n</code> different numbers from the range 0 to n, so exactly one number of that range is missing. Return it.</p>
<pre>[3, 0, 1]                    ->  2
[0, 1]                       ->  2
[9, 6, 4, 2, 3, 5, 7, 0, 1]  ->  8</pre>
<p>Aim for O(n) time and O(1) extra space.</p>`,
cases:[['[3, 0, 1]',1,[[3,0,1]],2],['[0, 1]',1,[[0,1]],2],['Nine numbers',0,[[9,6,4,2,3,5,7,0,1]],8],['Zero is missing',0,[[1]],0,[[2,1,3]],0],['The last one is missing',0,[[0]],1]],
more:[['Large input runs fast',`const a=[];for(let i=200000;i>=0;i--)if(i!==1234)a.push(i);const s=Date.now();t.eq(missingNumber(a),1234);t.ok(Date.now()-s<1000,'don\\'t search the whole list for each number');`,`import time
a = [i for i in range(200000, -1, -1) if i != 1234]
s = time.time()
assert missing_number(a) == 1234
assert time.time() - s < 2, "don't search the whole list for each number"`]],
hints:['What would all the numbers from 0 to n add up to?','n(n + 1) / 2 minus the sum of the list. Or XOR all indexes and all values: everything cancels out except the missing one.'],
sol:`function missingNumber(nums) {
  const n = nums.length;
  let missing = n * (n + 1) / 2;             // the sum of 0 to n
  for (const x of nums) missing -= x;
  return missing;
}
`,psol:`def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)      # the sum of 0 to n, minus what is there
`,why:'<p>O(n) time, O(1) space. In languages with fixed-size integers the sum can overflow, and that\'s the usual follow-up question. The XOR version avoids it. JavaScript numbers are exact up to 2⁵³, and Python integers have no limit, so the sum is safe in both.</p>'});

prDsa({id:'count-bits',g:'dsa-h',lv:'e',les:['al-bits','dp-1d'],t:'Counting bits',js:'countBits(n)',py:'count_bits(n)',
d:'Count the 1 bits of every number from 0 to n in O(n), reusing earlier answers. Practice bits and DP in JavaScript or Python with tests.',
q:`<p>Return an array with <code>n + 1</code> entries, where entry <code>i</code> is the number of 1 bits in the binary form of <code>i</code>.</p>
<pre>n = 2  ->  [0, 1, 1]            (0, 1, 10)
n = 5  ->  [0, 1, 1, 2, 1, 2]   (0, 1, 10, 11, 100, 101)</pre>
<p>Counting each number on its own works. Can you reuse the answers you already have?</p>`,
cases:[['n = 2',1,[2],[0,1,1]],['n = 5',1,[5],[0,1,1,2,1,2]],['n = 0',0,[0],[0]],['n = 16',0,[16],[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4,1]]],
more:[['Large n runs fast',`const s=Date.now();const r=countBits(300000);t.eq(r.length,300001);t.eq(r[262143],18);t.eq(r[262144],1);t.ok(Date.now()-s<1500,'this should take well under a second');`,`import time
s = time.time()
r = count_bits(300000)
assert len(r) == 300001, len(r)
assert r[262143] == 18 and r[262144] == 1, (r[262143], r[262144])
assert time.time() - s < 4, "this should take about a second"`]],
hints:['Write 5 and 2 in binary: 101 and 10. What happens to the bits when you halve a number?','i >> 1 has the same bits as i without the last one. So its answer, plus the last bit, is the answer for i.'],
sol:`function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    bits[i] = bits[i >> 1] + (i & 1);        // the answer for half, plus the last bit
  }
  return bits;
}
`,psol:`def count_bits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)     # the answer for half, plus the last bit
    return bits
`,why:'<p>O(n) time, and no space besides the result. This is dynamic programming on bits: <code>i &gt;&gt; 1</code> is smaller than i, so its answer is already known, and <code>i &amp; 1</code> is the bit that was cut off.</p>'});

prDsa({id:'min-window',g:'dsa',lv:'h',les:['al-window'],t:'Minimum window substring',js:'minWindow(s, t)',py:'min_window(s, t)',
d:'Find the shortest part of a string that contains all letters of another. Sliding window practice in JavaScript or Python with tests.',
q:`<p>Return the shortest substring of <code>s</code> that contains every letter of <code>t</code>, as often as it appears in <code>t</code>. If there is none, return an empty string.</p>
<pre>s = "ADOBECODEBANC", t = "ABC"  ->  "BANC"
s = "a", t = "a"                ->  "a"
s = "a", t = "aa"               ->  ""    (only one a)</pre>
<p>Upper and lower case letters are different. The tests have only one shortest answer.</p>`,
cases:[['"ADOBECODEBANC", "ABC"',1,['ADOBECODEBANC','ABC'],'BANC'],['"a", "a"',1,['a','a'],'a'],['"a", "aa"',1,['a','aa'],''],['Repeated letters',0,['aabbcab','aab'],'aab'],['The whole string',0,['xyz','zyx'],'xyz'],['Case matters',0,['aB','b'],''],['A letter that is missing',0,['hello','hz'],'']],
more:[['Large input runs fast',`const x='a'.repeat(100000)+'b';const s=Date.now();t.eq(minWindow(x,'ab'),'ab');t.ok(Date.now()-s<1000,'don\\'t start again from every index: move the left end of one window');`,`import time
x = "a" * 20000 + "b"
s = time.time()
assert min_window(x, "ab") == "ab"
assert time.time() - s < 2, "don't start again from every index: move the left end of one window"`]],
hints:['Use one window. Move the right end until it contains everything. What should you try then?','Keep the counts you still need, and one number for how many letters are still missing. While nothing is missing, save the window and move the left end.'],
sol:`function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length, left = 0, best = '', found = Infinity;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (need.has(ch)) {
      if (need.get(ch) > 0) missing--;       // this one was needed
      need.set(ch, need.get(ch) - 1);        // below 0: more than enough
    }
    while (missing === 0) {                  // complete: try to make it shorter
      if (right - left + 1 < found) {
        found = right - left + 1;
        best = s.slice(left, right + 1);
      }
      const out = s[left++];
      if (need.has(out)) {
        need.set(out, need.get(out) + 1);
        if (need.get(out) > 0) missing++;
      }
    }
  }
  return best;
}
`,psol:`from collections import Counter


def min_window(s, t):
    need, missing = Counter(t), len(t)
    left, best = 0, (float("inf"), 0, 0)
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1                     # this one was needed
        need[ch] -= 1                        # below 0: more than enough
        while missing == 0:                  # complete: try to make it shorter
            if right - left + 1 < best[0]:
                best = (right - left + 1, left, right + 1)
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return s[best[1]:best[2]]
`,why:'<p>O(n + m) time: each end of the window only moves forward. The space is O(k) for the different letters. The single number <code>missing</code> replaces a comparison of two maps at every step. A count below zero means the window has more of that letter than it needs, so it can lose one without becoming incomplete.</p>'});

prDsa({id:'char-replacement',g:'dsa',lv:'m',les:['al-window'],t:'Longest repeating character replacement',js:'characterReplacement(s, k)',py:'character_replacement(s, k)',
d:'Find the longest run of one letter you can get by changing at most k letters. Sliding window in JavaScript or Python with tests in your browser.',
q:`<p><code>s</code> contains uppercase letters. You may change at most <code>k</code> of them to any other letter. Return the length of the longest substring in which all letters are then the same.</p>
<pre>"ABAB", 2     ->  4   (change both As or both Bs)
"AABABBA", 1  ->  4   (change one letter in "AABA" or in "BABB")</pre>`,
cases:[['"ABAB", 2',1,['ABAB',2],4],['"AABABBA", 1',1,['AABABBA',1],4],['No changes allowed',0,['AABBBC',0],3],['One letter',0,['A',0],1,['A',3],1],['All different',0,['ABCDE',1],2],['The best run is in the middle',0,['XAAZAAY',1],5]],
more:[['Large input runs fast',`const x='A'.repeat(100000);const s=Date.now();t.eq(characterReplacement(x,1),100000);t.ok(Date.now()-s<1000,'don\\'t start again from every index: slide one window');`,`import time
x = "A" * 20000
s = time.time()
assert character_replacement(x, 1) == 20000
assert time.time() - s < 2, "don't start again from every index: slide one window"`]],
hints:['In a window, which letter should you keep, and how many others have to change?','A window works if its length minus the count of its most frequent letter is at most k. Grow it on the right. If it doesn\'t work any more, move the left end by one.'],
sol:`function characterReplacement(s, k) {
  const count = new Map();
  let left = 0, top = 0;                     // top: the best count seen in any window
  for (let right = 0; right < s.length; right++) {
    const c = (count.get(s[right]) || 0) + 1;
    count.set(s[right], c);
    top = Math.max(top, c);
    if (right - left + 1 - top > k) {        // too many letters to change
      count.set(s[left], count.get(s[left]) - 1);
      left++;
    }
  }
  return s.length - left;                    // the window never shrinks
}
`,psol:`def character_replacement(s, k):
    count, left, top = {}, 0, 0              # top: the best count seen in any window
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        top = max(top, count[ch])
        if right - left + 1 - top > k:       # too many letters to change
            count[s[left]] -= 1
            left += 1
    return len(s) - left                     # the window never shrinks
`,why:'<p>O(n) time, and O(1) space for at most 26 counts. The surprising part is that <code>top</code> is never lowered when a letter leaves. It doesn\'t have to be: a longer window needs a higher count than any before, so an old, higher value can\'t produce a wrong answer. The window grows or moves, but never shrinks, so its final size is the result.</p>'});

prDsa({id:'longest-palindrome',g:'dsa',lv:'m',les:['dp-lis','al-strings'],t:'Longest palindromic substring',js:'longestPalindrome(s)',py:'longest_palindrome(s)',
d:'Find the longest part of a string that reads the same both ways. Expand around the centre in JavaScript or Python, with tests in your browser.',
q:`<p>Return the longest substring of <code>s</code> that reads the same forwards and backwards.</p>
<pre>"cbbd"         ->  "bb"
"forgeeksskeegfor"  ->  "geeksskeeg"
"a"            ->  "a"</pre>
<p>The tests have only one longest answer.</p>`,
cases:[['"cbbd"',1,['cbbd'],'bb'],['"forgeeksskeegfor"',1,['forgeeksskeegfor'],'geeksskeeg'],['One letter',1,['a'],'a'],['The whole string',0,['racecar'],'racecar',['noon'],'noon'],['At the end',0,['xyzabba'],'abba'],['Empty string',0,[''],'']],
more:[['Large input runs fast',`const x='a'.repeat(2500)+'bc'+'a'.repeat(2500);const s=Date.now();t.eq(longestPalindrome(x).length,2500);t.ok(Date.now()-s<1000,'don\\'t check every substring from scratch');`,`import time
x = "a" * 2000 + "bc" + "a" * 2000
s = time.time()
assert len(longest_palindrome(x)) == 2000
assert time.time() - s < 4, "don't check every substring from scratch"`]],
hints:['A palindrome has a centre. How many centres are there in a string of length n?','There are 2n − 1: every letter, and every gap between two letters. From each one, move outwards while both sides are equal.'],
sol:`function longestPalindrome(s) {
  let start = 0, length = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > length) { start = l + 1; length = r - l - 1; }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);                            // odd length: a letter in the middle
    expand(i, i + 1);                        // even length: a gap in the middle
  }
  return s.slice(start, start + length);
}
`,psol:`def longest_palindrome(s):
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l, r = l - 1, r + 1
        return s[l + 1:r]

    best = ""
    for i in range(len(s)):
        for part in (expand(i, i), expand(i, i + 1)):   # odd and even length
            if len(part) > len(best):
                best = part
    return best
`,why:'<p>O(n²) time in the worst case, when all letters are equal, and O(1) space besides the result. On ordinary text it\'s close to O(n), because most centres stop at once. Forgetting the even centres is the most common bug, so test "bb". There is an O(n) algorithm by Manacher. Know that it exists; nobody expects you to write it.</p>'});

prDsa({id:'rotate-image',g:'dsa',lv:'m',les:['al-inplace'],t:'Rotate an image',js:'rotateImage(matrix)',py:'rotate_image(matrix)',cmp:'inplace',
d:'Rotate a square matrix by 90 degrees in place: transpose, then reverse each row. Solve it in JavaScript or Python and run the tests.',
q:`<p><code>matrix</code> has n rows and n columns. Rotate it by 90 degrees clockwise. Change the matrix itself and return nothing.</p>
<pre>1 2 3        7 4 1
4 5 6   ->   8 5 2
7 8 9        9 6 3</pre>
<p>Try to do it without a second matrix.</p>`,
cases:[['3 × 3',1,[[[1,2,3],[4,5,6],[7,8,9]]],[[7,4,1],[8,5,2],[9,6,3]]],['2 × 2',1,[[[1,2],[3,4]]],[[3,1],[4,2]]],['1 × 1',0,[[[5]]],[[5]]],['4 × 4',0,[[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]]],[[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]]]],
more:[['Four turns give the original',`const m=[[1,2,3],[4,5,6],[7,8,9]];for(let i=0;i<4;i++)rotateImage(m);t.eq(m,[[1,2,3],[4,5,6],[7,8,9]]);`,`m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
for _ in range(4):
    rotate_image(m)
assert m == [[1, 2, 3], [4, 5, 6], [7, 8, 9]], m`]],
hints:['Where does the first row go? It becomes the last column. Can you get there with two simpler steps?','Swap rows and columns (transpose), then reverse each row. When you transpose in place, only go through one half, or you swap everything back.'],
sol:`function rotateImage(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {        // only above the diagonal
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
    }
  }
  for (const row of matrix) row.reverse();
}
`,psol:`def rotate_image(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):            # only above the diagonal
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
`,why:'<p>O(n²) time, which is every cell once or twice, and O(1) space. The transpose turns rows into columns, and reversing each row gives the clockwise turn. To turn counterclockwise, reverse the order of the rows instead. In Python, <code>matrix[:] = [list(r) for r in zip(*matrix[::-1])]</code> is a one-liner, but it builds a second matrix.</p>'});

prDsa({id:'spiral-order',g:'dsa',lv:'m',les:['al-inplace'],t:'Spiral order',js:'spiralOrder(matrix)',py:'spiral_order(matrix)',
d:'Read a matrix in spiral order with four borders that move inwards. Practice careful loops in JavaScript or Python, with tests in your browser.',
q:`<p>Return all values of <code>matrix</code> in spiral order: along the top row, down the right side, back along the bottom, up the left side, and so on towards the middle.</p>
<pre>1 2 3
4 5 6   ->  [1, 2, 3, 6, 9, 8, 7, 4, 5]
7 8 9</pre>
<p>The matrix doesn't have to be square.</p>`,
cases:[['3 × 3',1,[[[1,2,3],[4,5,6],[7,8,9]]],[1,2,3,6,9,8,7,4,5]],['3 rows, 4 columns',1,[[[1,2,3,4],[5,6,7,8],[9,10,11,12]]],[1,2,3,4,8,12,11,10,9,5,6,7]],['One row',0,[[[1,2,3]]],[1,2,3]],['One column',0,[[[1],[2],[3]]],[1,2,3]],['4 rows, 2 columns',0,[[[1,2],[3,4],[5,6],[7,8]]],[1,2,4,6,8,7,5,3]],['1 × 1',0,[[[9]]],[9]]],
hints:['Keep four borders: top, bottom, left and right. After each side, move its border inwards.','After the top row and the right side, check that there is still a row and a column left. Otherwise a single row is read twice.'],
sol:`function spiralOrder(matrix) {
  const out = [];
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) {                     // is there still a row?
      for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {                     // is there still a column?
      for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
      left++;
    }
  }
  return out;
}
`,psol:`def spiral_order(matrix):
    out = []
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        out += matrix[top][left:right + 1]
        top += 1
        out += [matrix[r][right] for r in range(top, bottom + 1)]
        right -= 1
        if top <= bottom:                    # is there still a row?
            out += [matrix[bottom][c] for c in range(right, left - 1, -1)]
            bottom -= 1
        if left <= right:                    # is there still a column?
            out += [matrix[r][left] for r in range(bottom, top - 1, -1)]
            left += 1
    return out
`,why:'<p>O(rows · columns) time, and O(1) space besides the result. There is no trick here. The question checks whether you can keep the borders straight, so test it with one row, one column and a matrix that isn\'t square before you say you\'re done.</p>'});

prDsa({id:'insert-interval',g:'dsa-s',lv:'m',les:['al-sorting'],t:'Insert an interval',js:'insertInterval(intervals, added)',py:'insert_interval(intervals, added)',
d:'Insert a new interval into a sorted list and merge what overlaps, in O(n). Solve it in JavaScript or Python with tests in your browser.',
q:`<p><code>intervals</code> is sorted by start and nothing in it overlaps. Add the interval <code>added</code>, and merge where needed, so that the result is sorted again without overlaps. Intervals that touch, like <code>[1, 2]</code> and <code>[2, 3]</code>, are merged.</p>
<pre>[[1,3],[6,9]], [2,5]                        ->  [[1,5],[6,9]]
[[1,2],[3,5],[6,7],[8,10],[12,16]], [4,8]  ->  [[1,2],[3,10],[12,16]]</pre>`,
cases:[['Overlaps the first one',1,[[[1,3],[6,9]],[2,5]],[[1,5],[6,9]]],['Overlaps several',1,[[[1,2],[3,5],[6,7],[8,10],[12,16]],[4,8]],[[1,2],[3,10],[12,16]]],['Empty list',0,[[],[5,7]],[[5,7]]],['Before and after everything',0,[[[3,4]],[1,2]],[[1,2],[3,4]],[[[1,2]],[3,4]],[[1,2],[3,4]]],['Already covered',0,[[[1,9]],[3,4]],[[1,9]]],['In a gap',0,[[[1,2],[8,9]],[4,5]],[[1,2],[4,5],[8,9]]],['Touching on both sides',0,[[[1,2],[5,6]],[2,5]],[[1,6]]]],
hints:['The list is already sorted, so you don\'t have to sort. Into which three parts does the new interval divide it?','First copy every interval that ends before the new one starts. Then merge those that overlap into the new one. Then copy the rest.'],
sol:`function insertInterval(intervals, added) {
  const out = [];
  let [start, end] = added, i = 0;
  while (i < intervals.length && intervals[i][1] < start) out.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  out.push([start, end]);
  while (i < intervals.length) out.push(intervals[i++]);
  return out;
}
`,psol:`def insert_interval(intervals, added):
    out, i, n = [], 0, len(intervals)
    start, end = added
    while i < n and intervals[i][1] < start:         # completely before
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= end:          # overlaps: merge into the new one
        start, end = min(start, intervals[i][0]), max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    return out + intervals[i:]                       # completely after
`,why:'<p>O(n) time and O(n) space for the result. Two intervals overlap when each one starts before the other ends. The first loop rules out everything on the left, so the second one only has to check one side. Ask whether touching intervals count as overlapping: it decides between <code>&lt;</code> and <code>&lt;=</code>.</p>'});

prDsa({id:'meeting-rooms',g:'dsa-s',lv:'m',les:['al-sorting','al-structures'],t:'Meeting rooms',js:'minRooms(meetings)',py:'min_rooms(meetings)',
d:'How many rooms do these meetings need? Solve it with sorted times or a heap in JavaScript or Python, and run the tests in your browser.',
q:`<p>Each meeting is <code>[start, end]</code>. Return the smallest number of rooms in which all of them can take place. A room is free again at the moment a meeting ends, so <code>[1, 5]</code> and <code>[5, 8]</code> can share one.</p>
<pre>[[0,30],[5,10],[15,20]]  ->  2
[[7,10],[2,4]]           ->  1</pre>`,
cases:[['[[0,30],[5,10],[15,20]]',1,[[[0,30],[5,10],[15,20]]],2],['[[7,10],[2,4]]',1,[[[7,10],[2,4]]],1],['No meetings',0,[[]],0],['Back to back',0,[[[1,5],[5,8],[8,9]]],1],['All at the same time',0,[[[1,4],[1,4],[1,4]]],3],['A long one and short ones',0,[[[1,10],[2,3],[3,4],[4,5]]],2]],
more:[['Large input runs fast',`const a=Array.from({length:60000},(_,i)=>[i,i+3]);const s=Date.now();t.eq(minRooms(a),3);t.ok(Date.now()-s<1000,'don\\'t compare every meeting with every other one');`,`import time
a = [[i, i + 3] for i in range(15000)]
s = time.time()
assert min_rooms(a) == 3
assert time.time() - s < 2, "don't compare every meeting with every other one"`]],
hints:['The answer is the largest number of meetings that run at the same time. When does that number change?','Sort all starts and all ends separately. Go through the starts: if the earliest end is not later than this start, one room became free.'],
sol:`function minRooms(meetings) {
  const starts = meetings.map(m => m[0]).sort((a, b) => a - b);
  const ends = meetings.map(m => m[1]).sort((a, b) => a - b);
  let rooms = 0, e = 0;
  for (const start of starts) {
    if (ends[e] <= start) e++;               // a room is free again
    else rooms++;                            // all rooms are busy
  }
  return rooms;
}
`,psol:`def min_rooms(meetings):
    starts = sorted(m[0] for m in meetings)
    ends = sorted(m[1] for m in meetings)
    rooms = e = 0
    for start in starts:
        if ends[e] <= start:
            e += 1                           # a room is free again
        else:
            rooms += 1                       # all rooms are busy
    return rooms
`,why:'<p>O(n log n) for sorting and O(n) space. It may look wrong to separate the starts from their ends, but it doesn\'t matter <b>which</b> meeting ends, only that one does. If you also need to say which meeting gets which room, use the version with a heap.</p>'});

prDsa({id:'min-stack',g:'dsa-l',lv:'m',les:['sk-stack'],t:'Min stack',js:'MinStack()',py:'MinStack()',cmp:'class',
d:'Design a stack that returns its smallest value in O(1). Write the class in JavaScript or Python and run the tests in your browser.',
q:`<p>Write a class <code>MinStack</code> in which every method takes O(1) time.</p>
<ul><li><code>push(value)</code> puts a value on top.</li><li><code>pop()</code> removes the top value.</li><li><code>top()</code> returns the top value.</li><li><code>getMin()</code> returns the smallest value in the stack. In Python it's called <code>get_min</code>.</li></ul>
<pre>push(-2), push(0), push(-3)
getMin()  ->  -3
pop()
top()     ->  0
getMin()  ->  -2</pre>
<p><code>pop</code>, <code>top</code> and <code>getMin</code> are never called on an empty stack.</p>`,
start:[`class MinStack {
  constructor() {
    // your code
  }
  push(value) {}
  pop() {}
  top() {}
  getMin() {}
}
`,`class MinStack:
    def __init__(self):
        # your code
        pass

    def push(self, value):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def get_min(self):
        pass
`],
cases:[['The example',1,[],[['push',[-2]],['push',[0]],['push',[-3]],['getMin',[],-3],['pop',[]],['top',[],0],['getMin',[],-2]]],
['The smallest value twice',0,[],[['push',[1]],['push',[1]],['push',[5]],['pop',[]],['pop',[]],['getMin',[],1],['top',[],1]]],
['Descending, then back',0,[],[['push',[3]],['push',[2]],['push',[1]],['getMin',[],1],['pop',[]],['getMin',[],2],['pop',[]],['getMin',[],3]]],
['Empty and filled again',0,[],[['push',[0]],['pop',[]],['push',[9]],['getMin',[],9],['top',[],9]]]],
more:[['Many calls run fast',`const o=new MinStack(),n=100000;const s=Date.now();let sum=0;for(let i=0;i<n;i++){o.push(i);sum+=o.getMin();}t.eq(sum,0);t.ok(Date.now()-s<1000,'getMin must not look through the whole stack');`,`import time
o = MinStack()
s, total = time.time(), 0
for i in range(50000):
    o.push(i)
    total += o.get_min()
assert total == 0
assert time.time() - s < 3, "get_min must not look through the whole stack"`]],
hints:['One variable for the minimum isn\'t enough. What happens when that value is popped?','Store the minimum together with every value: the smallest one of everything from the bottom up to here.'],
sol:`class MinStack {
  constructor() {
    this.items = [];                         // pairs: [value, smallest up to here]
  }
  push(value) {
    const min = this.items.length ? Math.min(value, this.getMin()) : value;
    this.items.push([value, min]);
  }
  pop() {
    this.items.pop();
  }
  top() {
    return this.items[this.items.length - 1][0];
  }
  getMin() {
    return this.items[this.items.length - 1][1];
  }
}
`,psol:`class MinStack:
    def __init__(self):
        self.items = []                      # pairs: (value, smallest up to here)

    def push(self, value):
        low = min(value, self.items[-1][1]) if self.items else value
        self.items.append((value, low))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def get_min(self):
        return self.items[-1][1]
`,why:'<p>Every method is O(1), with O(n) space. It works because of how a stack behaves: when a value is on top, everything below it is unchanged since the day it was pushed, so the minimum stored with it is still right.</p>'});

prDsa({id:'edit-distance',g:'dsa-d',lv:'m',les:['dp-grid'],t:'Edit distance',js:'editDistance(a, b)',py:'edit_distance(a, b)',
d:'Count the fewest inserts, deletes and replacements that turn one word into another. The DP table in JavaScript or Python, with tests.',
q:`<p>Return the smallest number of steps that turn <code>a</code> into <code>b</code>. One step inserts a letter, deletes a letter or replaces a letter.</p>
<pre>"horse", "ros"            ->  3   (replace h by r, delete r, delete e)
"intention", "execution"  ->  5</pre>`,
cases:[['"horse", "ros"',1,['horse','ros'],3],['"intention", "execution"',1,['intention','execution'],5],['One is empty',0,['','abc'],3,['abc',''],3,['',''],0],['Equal words',0,['same','same'],0],['One letter off',0,['cat','cut'],1,['cat','cats'],1,['cat','at'],1],['Nothing in common',0,['abc','xyz'],3]],
more:[['Longer words run fast',`const x='abcde'.repeat(100),y='edcba'.repeat(100);const s=Date.now();t.eq(editDistance(x,y),400);t.ok(Date.now()-s<1000,'you seem to solve the same pair of prefixes again and again');`,`import time
x, y = "abcde" * 80, "edcba" * 80
s = time.time()
assert edit_distance(x, y) == 320
assert time.time() - s < 4, "you seem to solve the same pair of prefixes again and again"`]],
hints:['Look at the last letters. If they are equal, they cost nothing. If not, which three choices do you have?','Let dp[i][j] be the answer for the first i letters of a and the first j of b. It comes from the cell above, the one to the left and the one diagonally above.'],
sol:`function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;     // delete everything
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;     // insert everything
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }                                        // delete, insert, replace
  }
  return dp[a.length][b.length];
}
`,psol:`def edit_distance(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        dp[i][0] = i                         # delete everything
    for j in range(len(b) + 1):
        dp[0][j] = j                         # insert everything
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:                            # delete, insert, replace
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[-1][-1]
`,why:'<p>O(m · n) time and space, one cell for each pair of prefixes. The first row and column aren\'t zero: turning an empty word into j letters takes j inserts. Spell checkers and <code>git diff</code> solve close relatives of this problem. With the full table you can also walk back from the corner to list the steps.</p>'});

const PR_ALT={
'lru-cache':{py:'LRUCache()',g:'dsa-l',les:['ll-merge','nd-machine','js-objects'],cmp:'class',start:`class LRUCache:
    def __init__(self, capacity):
        # your code
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass
`,
cases:[['The example',1,[2],[['put',[1,'a']],['put',[2,'b']],['get',[1],'a'],['put',[3,'c']],['get',[2],-1],['get',[3],'c']]],
['Updating a key makes it recent',0,[2],[['put',['a',1]],['put',['b',2]],['put',['a',10]],['put',['c',3]],['get',['b'],-1],['get',['a'],10]]],
['Capacity 1',0,[1],[['put',[1,1]],['put',[2,2]],['get',[1],-1],['get',[2],2]]],
['Stores 0 as a value',0,[2],[['put',['z',0]],['get',['z'],0]]]],
more:[['Many operations run fast','',`import time
c = LRUCache(20000)
for i in range(20000):
    c.put(i, i)
s = time.time()
for r in range(3):
    for i in range(19999, -1, -1) if r % 2 else range(20000):
        assert c.get(i) == i, i
for i in range(20000, 40000):
    c.put(i, i)
assert c.get(0) == -1 and c.get(39999) == 39999
assert time.time() - s < 1.5, "get and put must not search through a list"`]],
sol:`from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()           # oldest first

    def get(self, key):
        if key not in self.items:
            return -1
        self.items.move_to_end(key)          # now the most recent
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)   # remove the oldest
`},
'two-sum':{py:'two_sum(nums, target)',les:['al-hash','ir-patterns'],cases:[['[2, 7, 11, 15], 9',1,[[2,7,11,15],9],[0,1]],['[3, 2, 4], 6',1,[[3,2,4],6],[1,2]],['Same value twice',0,[[3,3],6],[0,1]],['Negative numbers',0,[[-3,4,3,90],0],[0,2]]],
more:[['Large input runs fast','',`import time
n = 200000
s = time.time()
assert list(two_sum(list(range(n)), 2 * n - 3)) == [n - 2, n - 1]
assert time.time() - s < 3, "use a hash map, not two loops"`]],
sol:`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
`},
'valid-parentheses':{py:'is_valid(s)',les:['al-structures','ir-patterns'],cases:[['Simple pairs',1,['()[]{}'],true],['Wrong order',1,['([)]'],false],['Nested',0,['{[]}'],true,['(([]){})'],true],['Left open or closed too early',0,['(('],false,['))'],false],['Empty string',0,[''],true]],
sol:`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
`},
'longest-substring':{py:'length_of_longest_substring(s)',les:['al-window','ir-patterns'],cases:[['"abcabcbb"',1,['abcabcbb'],3],['"bbbbb"',1,['bbbbb'],1],['"pwwkew"',0,['pwwkew'],3],['Empty string and spaces',0,[''],0,[' '],1],['"abba"',0,['abba'],2]],
more:[['Long input runs fast','',`import time
s = time.time()
assert length_of_longest_substring("abcdefghij" * 20000) == 10
assert time.time() - s < 3, "use a sliding window"`]],
sol:`def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best
`},
'merge-intervals':{g:'dsa-s',py:'merge(intervals)',les:['al-sorting'],cases:[['The example',1,[[[1,3],[2,6],[8,10],[15,18]]],[[1,6],[8,10],[15,18]]],['Touching intervals',1,[[[1,4],[4,5]]],[[1,5]]],['Unsorted input',0,[[[8,10],[1,3],[2,6]]],[[1,6],[8,10]]],['One inside another',0,[[[1,10],[2,3],[4,5]]],[[1,10]]],['Empty list',0,[[]],[]]],
sol:`def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
`},
'max-subarray':{py:'max_sub_array(nums)',les:['al-inplace'],cases:[['The example',1,[[-2,1,-3,4,-1,2,1,-5,4]],6],['All negative',1,[[-3,-1,-2]],-1],['One item',0,[[5]],5],['Whole array',0,[[5,4,-1,7,8]],23]],
more:[['Large input runs fast','',`import time
a = [-2 if i % 3 == 0 else 1 for i in range(200000)]
s = time.time()
assert max_sub_array(a) == 2
assert time.time() - s < 3, "aim for one pass"`]],
sol:`def max_sub_array(nums):
    here = best = nums[0]
    for x in nums[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best
`},
'binary-search':{g:'dsa-s',py:'binary_search(nums, target)',les:['al-bsearch'],cases:[['Finds a value',1,[[-1,0,3,5,9,12],9],4],['Missing value',1,[[-1,0,3,5,9,12],2],-1],['First and last',0,[[1,2,3],1],0,[[1,2,3],3],2],['Empty and single',0,[[],1],-1,[[4],4],0]],
more:[['Uses binary search','',`class _L(list):
    reads = 0
    def __getitem__(self, i):
        _L.reads += 1
        return list.__getitem__(self, i)
    def __iter__(self):
        raise AssertionError("don't go through the whole list")
    def __contains__(self, x):
        raise AssertionError("don't go through the whole list")
    def index(self, *a):
        raise AssertionError("don't use index()")
assert binary_search(_L(range(0, 2000, 2)), 1234) == 617
assert _L.reads <= 30, "read about log2(n) items, not all of them"`]],
sol:`def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`},
'py-palindrome':{g:'dsa',js:'isPalindrome(s)',les:['al-twoptr','al-strings'],cases:[['Panama',1,['A man, a plan, a canal: Panama'],true],['race a car',1,['race a car'],false],['Empty and punctuation only',0,[''],true,['.,!'],true],['Digits count',0,['0P'],false,['12321'],true]],
sol:`function isPalindrome(s) {
  const keep = c => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (!keep(s[l])) l++;
    else if (!keep(s[r])) r--;
    else if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    else {
      l++;
      r--;
    }
  }
  return true;
}
`},
'py-group-anagrams':{g:'dsa',js:'groupAnagrams(words)',cmp:'groups',les:['al-hash'],cases:[['The example',1,[['eat','tea','tan','ate','nat','bat']],[['eat','tea','ate'],['tan','nat'],['bat']]],['Empty string',0,[['']],[['']]],['No anagrams',0,[['a','b']],[['a'],['b']]],['Same letters, different counts',0,[['aab','abb']],[['aab'],['abb']]]],
sol:`function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
`},
'py-top-k':{g:'dsa',js:'topKFrequent(nums, k)',les:['al-hash','al-structures'],cases:[['The example',1,[[1,1,1,2,2,3],2],[1,2]],['One item',0,[[7],1],[7]],['Negative numbers',0,[[4,-1,-1,4,-1,2],2],[-1,4]]],
sol:`function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  return [...count]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([value]) => value);
}
`},
'py-merge-sorted':{g:'dsa-s',js:'mergeSorted(a, b)',les:['al-merge'],cases:[['The example',1,[[1,3,5],[2,4,6]],[1,2,3,4,5,6]],['One list empty',0,[[],[1,2]],[1,2],[[3],[]],[3]],['Duplicates',0,[[1,2,2],[2,3]],[1,2,2,2,3]],['Different lengths',0,[[1],[0,2,4,6]],[0,1,2,4,6]]],
more:[['Without sorting',`const S=Array.prototype.sort;Array.prototype.sort=()=>{throw new Error('sort() is not allowed here');};let r;try{r=mergeSorted([1,4],[2,3]);}finally{Array.prototype.sort=S;}t.eq(r,[1,2,3,4]);`,'']],
sol:`function mergeSorted(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}
`}};
for(const id in PR_ALT){const a=PR_ALT[id],p=PROBS.find(x=>x.id===id),L=a.js?'js':'py',sig=a.js||a.py,fn=sig.split('(')[0];
  const t=prCases(fn,fn,a.cases,a.cmp,a.more)[L==='js'?0:1],st=a.start||prStub(sig,sig)[L==='js'?0:1];
  if(a.g)p.g=a.g;p.les=a.les.concat(p.les.filter(l=>/^py-/.test(l)));p.alt={lang:L,fn,start:st,tests:t,sol:a.sol};p.raw={cases:a.cases,cmp:a.cmp};}
PROBS.forEach(p=>{if(p.alt)p.al=p.alt.lang;});
// Problems are listed group by group, and Previous and Next follow the same order.
PROBS.sort((a,b)=>PR_GROUPS.findIndex(g=>g[0]===a.g)-PR_GROUPS.findIndex(g=>g[0]===b.g));
