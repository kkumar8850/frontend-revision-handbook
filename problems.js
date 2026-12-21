// Coding practice problems. The runner is in coding.js and the pages are in coding_pages.js.
// lv: e (easy), m (medium), h (hard). les: related lessons. fn: the name the tests call.
// JS and TS tests are async function bodies that get t (t.eq, t.ok, t.sleep, t.rejects).
// TS type tests (types) are checked by the compiler; each must compile without errors.
// Python tests are statements, usually assert. SQL problems compare the reader's result with the solution's
// on the sample data (db) and on a hidden second data set (db2).
const PR_LANG={js:'JavaScript',ts:'TypeScript',py:'Python',sql:'SQL'};
const PR_LV={e:'Easy',m:'Medium',h:'Hard'};
const PR_GROUPS=[['dsa','DSA: arrays and strings','Hash maps, two pointers, sliding windows, prefix sums and stacks.'],['dsa-s','DSA: searching, sorting and recursion','Binary search, merge sort, quickselect, intervals and memoization.'],['fe','Frontend classics','The utilities interviewers ask you to write from scratch.'],['ts','TypeScript','Generics, mapped types and conditional types, checked by the real compiler.'],['py','Python','Text, nested data, generators and decorators.'],['sql','SQL','Joins, grouping and window functions on small tables.']];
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
{n:'Stores falsy values',c:`const c=new LRUCache(2);c.put('z',0);t.eq(c.get('z'),0);`}],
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
`,ord:1,why:'<p>Window functions are calculated after <code>GROUP BY</code>, so the inner <code>SUM</code> is the daily total and the outer one adds those up. A CTE with the daily totals first is just as good and easier to read.</p>'}
];

// ---------- DSA problems, each in JavaScript and Python ----------
// p.alt holds the second language: {lang, fn, start, tests, sol}. p.al is its short code, for the lists.
// cases: [name, example?, arguments, expected]. They become tests in both languages.
// cmp: 'inplace' checks the first argument after the call; 'groups' ignores the order of the outer list and of each inner one.
// more: extra tests as [name, JavaScript, Python].
const prPy=v=>v===null?'None':v===true?'True':v===false?'False':Array.isArray(v)?'['+v.map(prPy).join(', ')+']':JSON.stringify(v);
const prCases=(fn,py,cases,cmp,more)=>{
  const js=(a,e)=>{const A=a.map(x=>JSON.stringify(x)).join(','),E=JSON.stringify(e);
    return cmp==='inplace'?`{const a=${JSON.stringify(a[0])};${fn}(a${a.slice(1).map(x=>','+JSON.stringify(x)).join('')});t.eq(a,${E});}`
      :cmp==='groups'?`{const n=g=>g.map(x=>[...x].sort()).map(x=>JSON.stringify(x)).sort();t.eq(n(${fn}(${A})),n(${E}));}`:`t.eq(${fn}(${A}),${E});`;};
  const p=(a,e)=>{const A=a.map(prPy).join(', '),E=prPy(e);
    return cmp==='inplace'?`a = ${prPy(a[0])}\n${py}(${['a'].concat(a.slice(1).map(prPy)).join(', ')})\nassert a == ${E}, f"Expected ${E.replace(/[{}"]/g,m=>m==='"'?"'":m+m)}, got {a}"`
      :cmp==='groups'?`r = ${py}(${A})\nassert sorted(sorted(g) for g in r) == sorted(sorted(g) for g in ${E}), r`:`r = ${py}(${A})\nassert r == ${E}, "Expected " + repr(${E}) + ", got " + repr(r)`;};
  return ['js','py'].map((l,i)=>cases.map(([n,ex,...io])=>{const pairs=[];for(let k=0;k<io.length;k+=2)pairs.push([io[k],io[k+1]]);const t={n,c:pairs.map(([a,e])=>(i?p:js)(a,e)).join('\n')};if(ex)t.ex=1;return t;})
    .concat((more||[]).filter(m=>m[1+i]).map(m=>({n:m[0],c:m[1+i]}))));
};
const prStub=(js,py)=>[`function ${js} {\n  // your code\n}\n`,`def ${py}:\n    # your code\n    pass\n`];
const prDsa=o=>{const [fn]=o.js.split('('),[pf]=o.py.split('('),[a,b]=prCases(fn,pf,o.cases,o.cmp,o.more),[s,t]=prStub(o.js,o.py);
  PROBS.push({id:o.id,slug:'practice-dsa-'+o.id,lang:'js',g:o.g||'dsa',lv:o.lv,les:o.les,t:o.t,fn,d:o.d,q:o.q,start:s,tests:a,hints:o.hints,sol:o.sol,why:o.why,alt:{lang:'py',fn:pf,start:t,tests:b,sol:o.psol}});};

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
`,psol:`import heapq

def kth_largest(nums, k):
    heap = []                       # the k largest so far, smallest on top
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
`,why:'<p>The JavaScript version is quickselect with three groups: O(n) on average, and many equal items don\'t slow it down. It uses O(n) extra space, which an in-place partition avoids. The Python version keeps a heap of size k: O(n log k) time and O(k) space, and it also works for data that keeps arriving. Be ready to compare the two.</p>'});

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
const PR_ALT={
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
  const t=prCases(fn,fn,a.cases,a.cmp,a.more)[L==='js'?0:1],st=prStub(sig,sig)[L==='js'?0:1];
  if(a.g)p.g=a.g;p.les=a.les.concat(p.les.filter(l=>/^py-/.test(l)));p.alt={lang:L,fn,start:st,tests:t,sol:a.sol};}
PROBS.forEach(p=>{if(p.alt)p.al=p.alt.lang;});
// Problems are listed group by group, and Previous and Next follow the same order.
PROBS.sort((a,b)=>PR_GROUPS.findIndex(g=>g[0]===a.g)-PR_GROUPS.findIndex(g=>g[0]===b.g));
