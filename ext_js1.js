const EXTJS={};
EXTJS['js-types']={
why:`<p>Most "JavaScript is weird" bugs, and a large share of output-based interview questions, come from types and implicit coercion. <code>[] == false</code>, a list that renders <code>0</code> in JSX, a price shown as <code>0.30000000000000004</code>, a 64-bit ID from an API silently rounded: these are everyday production bugs, not trivia.</p>`,
model:`<p>Picture every operator as a <b>machine with an input slot of a fixed shape</b>. <code>-</code>, <code>*</code> and <code>/</code> only accept numbers, so whatever you feed them gets reshaped into a number first. <code>+</code> has two slots: if either side turns out to be a string, it switches to the "glue strings" machine. <code>==</code> reshapes both sides until they fit; <code>===</code> refuses anything that doesn't already match.</p>`,
play:{title:'Coercion console',sub:'Predict each line before you read the console. Edit and add your own.',h:90,html:`<p>Open the console below.</p>`,js:`console.log(typeof null, typeof [], typeof function(){}, typeof NaN);
console.log(1 + '2', '6' / '2', true + 1, [] + [], [] + {});
console.log([] == false, null == 0, null >= 0, undefined == null);
console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2), Number.MAX_SAFE_INTEGER + 2);
console.log(NaN === NaN, Object.is(NaN, NaN), Object.is(0, -0));
console.log(0 || 'default', 0 ?? 'default', '' || 'x', '' ?? 'x');`},
pitfalls:[['<code>{list.length &amp;&amp; &lt;List/&gt;}</code>','Renders a literal <code>0</code> when empty, because 0 is falsy but still a renderable number. Use <code>list.length &gt; 0 &amp;&amp;</code>.'],['Float money maths','<code>0.1 + 0.2 !== 0.3</code>. Store amounts in integer paise or cents, or use a decimal library, and format with <code>Intl.NumberFormat</code>.'],['Large integer IDs','IDs above 2^53 − 1 lose precision in <code>JSON.parse</code>. Ask the API to send them as strings, or use BigInt-aware parsing.'],['<code>isNaN("abc")</code> is true','Global <code>isNaN</code> coerces first. <code>Number.isNaN</code> checks only for the NaN value itself.']],
iq:[['What are the primitive types in JavaScript?',`<p>Seven primitives: string, number, bigint, boolean, undefined, null and symbol. Everything else is an object (arrays, functions, dates, maps). Primitives are immutable and compared by value; objects are compared by reference.</p>`],['Explain == vs === and when, if ever, you would use ==.',`<p><code>===</code> compares without converting types (except that NaN never equals itself, and +0 equals −0). <code>==</code> applies the Abstract Equality algorithm: null and undefined equal each other and nothing else; numbers vs strings convert the string to a number; booleans convert to numbers first; objects convert to primitives with valueOf or toString. The one accepted use is <code>x == null</code> to check for null or undefined at once.</p>`],['Why is typeof null "object"?',`<p>It's a bug from the first implementation, where values carried a type tag and null used the object tag (zero). Fixing it would break existing sites, so it was kept. Check null with <code>value === null</code>.</p>`],['Why does 0.1 + 0.2 not equal 0.3?',`<p>Numbers are IEEE-754 64-bit floats. 0.1 and 0.2 have no exact binary representation, so the sum is 0.30000000000000004. Compare with a tolerance (<code>Math.abs(a - b) &lt; Number.EPSILON</code>), round for display, or keep money in integers.</p>`],['What is the difference between || and ??',`<p><code>a || b</code> returns b for any falsy a: 0, "", NaN, false, null, undefined. <code>a ?? b</code> returns b only for null or undefined. Use ?? for defaults where 0 or "" are valid values, such as a count or an empty search string.</p>`],['What does [] + {} produce, and why?',`<p><code>"[object Object]"</code>. Both operands are converted to primitives: [] becomes "" and {} becomes "[object Object]". Since one side is a string, + concatenates. (Typed at the start of a console line, {} + [] is parsed as an empty block followed by +[], giving 0.)</p>`]],
take:['Seven primitives plus object; primitives compare by value, objects by reference.','Use === by default; x == null is the one idiomatic loose check.','+ concatenates if either side becomes a string; other arithmetic converts to numbers.','Floats are imprecise: integers for money, BigInt beyond 2^53 − 1.','?? only falls back on null or undefined; || on any falsy value.'],
check:[{q:`What is "5" - 2 + "1"?`,o:['"31"','4','"51"','NaN'],a:0,e:`"5" - 2 is 3 (minus converts to number), then 3 + "1" concatenates to "31".`},{q:`Which value is truthy?`,o:['0','""','"0"','NaN'],a:2,e:`Any non-empty string is truthy, including "0" and "false".`}],
cards:[['List the falsy values','false, 0, -0, 0n, "", null, undefined, NaN'],['typeof null','"object" (a historic bug)'],['Safe integer limit','Number.MAX_SAFE_INTEGER = 2^53 − 1'],['Number.isNaN vs isNaN','Number.isNaN does not coerce; global isNaN converts to number first']]};

EXTJS['js-scope']={
why:`<p>Closures power almost everything in modern JS: React hooks, event handlers, debounce, memoisation, module privacy. And the most common React bug, the <b>stale closure</b>, is a scope question. Interviewers use hoisting, TDZ and the classic setTimeout-in-a-loop puzzle to check whether you understand how code actually runs rather than just how it reads.</p>`,
model:`<p>Each function call creates a <b>backpack</b> (its lexical environment) holding its local variables, with a label pointing to the backpack of the place where the function was <b>written</b>. When code looks up a variable, it checks its own backpack, then follows the labels outward. A closure is a function that keeps carrying its parent's backpack after the parent has returned.</p>`,
play:{title:'var vs let in loops, and a private counter',sub:'Run it, then change let to var in the second loop and watch the output change.',h:90,html:`<p>Watch the console.</p>`,js:`for (var i = 0; i < 3; i++) setTimeout(() => console.log('var:', i));
for (let j = 0; j < 3; j++) setTimeout(() => console.log('let:', j));

function makeCounter() {
  let count = 0;
  return { inc: () => ++count, get: () => count };
}
const a = makeCounter(), b = makeCounter();
a.inc(); a.inc(); b.inc();
console.log('a =', a.get(), 'b =', b.get());

try { console.log(x); let x = 1; } catch (e) { console.log('TDZ:', e.message); }`},
pitfalls:[['Stale closures in React','A callback created in an earlier render captures old state. Fix with correct dependencies, a functional update <code>setX(x =&gt; …)</code>, or a ref holding the latest value.'],['var in loops with async callbacks','var is function-scoped, so every callback shares one binding and sees the final value. let creates a fresh binding per iteration.'],['Accidental globals','Assigning to an undeclared name in sloppy mode creates a global. Modules and "use strict" throw a ReferenceError instead.'],['Closures retaining big objects','A long-lived handler that closes over a large array keeps it in memory. Null references you no longer need, or restructure.']],
iq:[['What is a closure? Give a practical example.',`<p>A closure is a function bundled with references to the variables in scope where it was defined, kept alive after that scope finishes. Practical uses: data privacy (a counter whose state can't be touched directly), function factories (<code>makeMultiplier(2)</code>), debounce and throttle keeping their timer between calls, memoisation caches, and React hooks remembering values between renders.</p>`],['Explain hoisting for var, let, const, functions and classes.',`<p>During the creation phase, declarations are registered in their scope. Function declarations are hoisted with their body, so they can be called before the line. var is hoisted and initialised to undefined. let, const and class are hoisted but left uninitialised in the temporal dead zone, so accessing them before the declaration line throws a ReferenceError. Function expressions and arrow functions follow the rules of the variable they're assigned to.</p>`],['What is the temporal dead zone and why does it exist?',`<p>The period from the start of the scope until the let, const or class declaration is evaluated. Reading or writing the binding there throws. It exists to catch use-before-initialisation bugs that var silently allows, and to make const meaningful: a const can't be observed before it holds its value.</p>`],['What does this print, and how do you fix it? for (var i = 0; i &lt; 3; i++) setTimeout(() =&gt; console.log(i))',`<p>It prints 3, 3, 3. There's one function-scoped i shared by all callbacks, and by the time they run the loop has finished. Fixes: use let (a fresh binding per iteration), pass i as the third setTimeout argument, or wrap the body in an IIFE that captures the current value.</p>`],['Lexical vs dynamic scope: which does JavaScript use?',`<p>Lexical (static): a variable's scope is decided by where the code is written, not by who calls it. The one dynamic-looking feature is <code>this</code>, which is set by how a function is called. Arrow functions make even <code>this</code> lexical.</p>`],['What is an execution context and what does the call stack contain?',`<p>An execution context is the environment a piece of code runs in: its lexical environment (variables), its <code>this</code> binding, and a reference to the outer environment. There's one global context, and each function call pushes a new context onto the call stack and pops it on return. Too-deep recursion overflows the stack ("Maximum call stack size exceeded").</p>`]],
take:['Scope is lexical: decided by where code is written.','let and const are block-scoped and sit in the TDZ until declared.','A closure keeps its outer variables alive after the outer function returns.','Stale closures are the root of many React bugs: dependencies, updater functions or refs fix them.','Each loop iteration with let gets a fresh binding.'],
check:[{q:`What does console.log(typeof f, typeof g); function f(){}; var g = function(){} print?`,o:['"function" "function"','"function" "undefined"','"undefined" "undefined"','ReferenceError'],a:1,e:`The function declaration is hoisted with its body; var g is hoisted as undefined.`},{q:`Which keyword declaration can be read before its line without throwing?`,o:['let','const','var','class'],a:2,e:`var is initialised to undefined during hoisting; the others are in the temporal dead zone.`}],
cards:[['Closure in one sentence','A function plus the variables from where it was defined, kept alive after that scope ends.'],['What is the TDZ?','The time before a let, const or class declaration runs, when accessing it throws a ReferenceError.'],['Why does let fix the setTimeout loop?','Each iteration gets a fresh binding.'],['Name three practical uses of closures','Private state, function factories, debounce and throttle, memoisation, hooks.']]};

EXTJS['js-funcs']={
why:`<p>Functions are the main unit of abstraction in JavaScript. Interviews probe arrow vs regular function differences, higher-order functions, currying and composition, and implementing call, apply and bind. Day to day, these decide whether your callbacks keep the right <code>this</code>, whether your utilities compose cleanly, and whether your React handlers stay stable.</p>`,
model:`<p>Treat functions as <b>values you can hand around</b>, like numbers. A higher-order function is a machine that takes machines as input (map, filter, debounce) or builds new ones (currying, bind). Arrow functions are lightweight machines without their own <code>this</code> or <code>arguments</code>; they borrow them from where they were built.</p>`,
play:{title:'call, apply, bind and currying',sub:'Change the arguments and see how each call behaves.',h:90,html:`<p>Console below.</p>`,js:`function greet(greeting, mark) { return greeting + ', ' + this.name + mark; }
const user = { name: 'Asha' };
console.log(greet.call(user, 'Hi', '!'));
console.log(greet.apply(user, ['Hello', '?']));
const bound = greet.bind(user, 'Hey');
console.log(bound('.'), bound.call({ name: 'Other' }, '!'));

const curry = fn => function c(...a) { return a.length >= fn.length ? fn(...a) : (...b) => c(...a, ...b); };
const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3), add3(1, 2)(3));

const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);
console.log(pipe(x => x + 1, x => x * 2)(5));`},
pitfalls:[['Arrow functions as object methods','<code>{ name: "a", hi: () =&gt; this.name }</code> uses the outer this, not the object.'],['Passing methods as callbacks','<code>btn.addEventListener("click", obj.handle)</code> loses <code>this</code>. Bind it, or use an arrow wrapper.'],['Default parameter surprises','Defaults apply only for undefined, not null. <code>f(null)</code> keeps null.'],['Re-binding a bound function','A function returned by bind ignores later bind or call attempts to change this.']],
iq:[['What are the differences between arrow functions and regular functions?',`<p>Arrows have no own <code>this</code>, <code>arguments</code>, <code>super</code> or <code>new.target</code>; they take them lexically. They can't be used as constructors (no [[Construct]], no prototype). They have implicit return for single expressions. Regular functions get this from the call site. Use arrows for callbacks, regular functions or method syntax for object methods and constructors.</p>`],['Explain call, apply and bind. Implement bind.',`<p>call and apply invoke the function immediately with a given this; call takes arguments individually, apply takes an array. bind returns a new function with this (and optionally leading arguments) fixed permanently. Implementation: <code>Function.prototype.myBind = function (ctx, ...pre) { const fn = this; return function (...args) { return fn.apply(ctx, [...pre, ...args]); }; }</code>. A complete version also handles being called with <code>new</code>, where this should be the new object.</p>`],['What is currying? How is it different from partial application?',`<p>Currying converts a function of n arguments into n nested unary functions: <code>f(a, b, c)</code> becomes <code>f(a)(b)(c)</code>. Partial application fixes some arguments and returns a function expecting the rest, in any number. Both enable reuse, such as <code>const log = logger("app")</code>.</p>`],['What is a pure function and why does it matter in React?',`<p>Same input always gives the same output, with no side effects (no mutation, I/O or randomness). React requires render functions and reducers to be pure so it can render twice in Strict Mode, interrupt renders in concurrent mode, and memoise results safely.</p>`],['What is a higher-order function? Give examples.',`<p>A function that takes a function as an argument or returns one. Built-in: map, filter, reduce, sort with a comparator, setTimeout. Your own: debounce, throttle, memoize, middleware, React HOCs, and custom hooks that return callbacks.</p>`]],
take:['Functions are values: pass them, return them, store them.','Arrows have lexical this and no arguments; don’t use them as methods or constructors.','call and apply invoke now; bind returns a permanently bound function.','Currying gives f(a)(b)(c); compose and pipe chain functions.','Purity is what lets React render safely and memoise.'],
check:[{q:'What does an arrow function NOT have?',o:['A return value','Its own this','Parameters','A name'],a:1,e:'Arrows take this, arguments and super from the enclosing scope.'},{q:'fn.bind(a).bind(b) is called. What is this?',o:['a','b','undefined','The global object'],a:0,e:'A bound function can’t be re-bound; the first bind wins.'}],
cards:[['call vs apply','Both invoke now; call takes arguments individually, apply takes an array.'],['Can arrow functions be constructors?','No: no [[Construct]] and no prototype.'],['Currying vs partial application','Currying: one argument at a time. Partial: fix some arguments, any number left.'],['Pure function','Same input gives the same output, with no side effects.']]};

EXTJS['js-this']={
why:`<p><code>this</code> and prototypes are the classic senior interview filter, and they matter in real code: lost <code>this</code> in callbacks, class components, library internals, and understanding what <code>class</code> actually compiles to.</p>`,
model:`<p><code>this</code> is the <b>name of whoever is holding the phone</b> when the function is called, not who owns the phone. Calling <code>obj.method()</code> hands the phone to obj. Passing the method elsewhere and calling it plainly means nobody holds it (undefined in strict mode). Prototypes are a <b>chain of fallback lookup tables</b>: if the object doesn't have a property, ask its prototype, then that prototype's prototype, up to null.</p>`,
play:{title:'Find this in each call',sub:'Predict each line, then run. Try changing obj.regular to an arrow function.',h:90,html:`<p>Console below.</p>`,js:`'use strict';
const obj = {
  name: 'obj',
  regular() { return this && this.name; },
  arrow: () => typeof this,
  delayed() { setTimeout(() => console.log('arrow inside method:', this.name)); }
};
console.log('method call:', obj.regular());
const loose = obj.regular;
console.log('detached:', loose());
console.log('arrow property:', obj.arrow());
obj.delayed();
function Person(n) { this.n = n; }
Person.prototype.hi = function () { return 'hi ' + this.n; };
const p = new Person('Ravi');
console.log(p.hi(), Object.getPrototypeOf(p) === Person.prototype, p.hasOwnProperty('hi'));`},
pitfalls:[['Detaching methods','<code>const f = obj.m; f()</code> or passing <code>obj.m</code> as a callback loses this.'],['Modifying built-in prototypes','<code>Array.prototype.myThing = …</code> can clash with future standards (the "SmooshGate" problem). Use utility functions.'],['__proto__ in code','A legacy accessor. Use <code>Object.getPrototypeOf</code>, <code>Object.setPrototypeOf</code> or <code>Object.create</code>; setPrototypeOf on hot objects also hurts performance.'],['for...in over objects with prototypes','It walks inherited enumerable keys too. Prefer <code>Object.keys</code> or <code>Object.hasOwn</code> checks.']],
iq:[['What are the rules that determine this?',`<p>In priority order: (1) <code>new</code> binding: this is the new object. (2) Explicit binding: call, apply or bind. (3) Implicit binding: <code>obj.fn()</code> makes this obj. (4) Default: undefined in strict mode, the global object otherwise. Arrow functions skip all of these and use the enclosing scope's this. DOM event handlers set this to currentTarget for regular functions.</p>`],['What happens when you call a function with new?',`<p>(1) A new object is created. (2) Its [[Prototype]] is set to <code>Constructor.prototype</code>. (3) The constructor runs with this bound to the new object. (4) If the constructor returns an object, that object is the result; otherwise the new object is.</p>`],['Explain prototypal inheritance and the prototype chain.',`<p>Every object has an internal [[Prototype]] link. Property reads that miss on the object continue to its prototype, recursively, until null. Methods are shared through the prototype, not copied. Writes always create an own property, shadowing inherited ones. <code>class</code> and <code>extends</code> set up the same chain: <code>Child.prototype</code> links to <code>Parent.prototype</code>.</p>`],['Difference between __proto__, prototype and Object.getPrototypeOf?',`<p><code>prototype</code> is a property of constructor functions: the object that instances will link to. <code>__proto__</code> is a legacy accessor on every object exposing its [[Prototype]]. <code>Object.getPrototypeOf(obj)</code> is the standard way to read it.</p>`],['How would you implement inheritance without class?',`<p><code>function Child(...a) { Parent.call(this, ...a); }</code>, then <code>Child.prototype = Object.create(Parent.prototype); Child.prototype.constructor = Child;</code>. Or compose objects with <code>Object.create(proto)</code> and factory functions.</p>`]],
take:['this is set by the call site: new, then explicit, then implicit, then default.','Arrow functions inherit this lexically.','new links the instance to Constructor.prototype.','Property lookup walks the prototype chain; writes create own properties.','class is syntax over prototypes.'],
check:[{q:'In strict mode, what is this inside a plain function call fn()?',o:['window','undefined','fn','The module'],a:1,e:'Default binding gives undefined in strict mode (and modules are always strict).'},{q:'What does new do with the constructor’s returned primitive value?',o:['Returns it','Ignores it and returns the new object','Throws','Wraps it in an object'],a:1,e:'Only a returned object replaces the newly created instance.'}],
cards:[['this binding priority','new, then explicit (call/apply/bind), then implicit (obj.fn()), then default.'],['What does new do (4 steps)?','Create object, link prototype, run constructor with this, return the object unless the constructor returns an object.'],['Where do class methods live?','On Class.prototype, shared by all instances.'],['Standard way to read an object’s prototype','Object.getPrototypeOf(obj)']]};

EXTJS['js-objects']={
why:`<p>Immutability, copying and collection choice are behind most state bugs in React and Redux, and behind performance problems in large lists. Interviewers ask about mutation vs non-mutation array methods, Map vs Object, freezing, and how to update nested state correctly.</p>`,
model:`<p>Variables don't hold objects; they hold <b>addresses</b>. Copying a variable copies the address, so two names point at the same house. Mutating changes the house everyone points at; creating a new object builds a new house with a new address, which is exactly the signal React uses to decide that something changed.</p>`,
play:{title:'Mutation vs new references',sub:'See which operations change the original array and which return a new one.',h:90,html:`<p>Console below.</p>`,js:`const nums = [10, 9, 1];
const sorted = nums.toSorted((a, b) => a - b);
console.log('toSorted:', sorted, 'original:', nums);
nums.sort();
console.log('default sort (strings!):', nums);
const state = { user: { name: 'A', tags: ['x'] } };
const shallow = { ...state };
shallow.user.name = 'B';
console.log('shallow copy leaked into original:', state.user.name);
const deep = structuredClone(state);
deep.user.tags.push('y');
console.log('deep copy isolated:', state.user.tags, deep.user.tags);
const m = new Map([[{ id: 1 }, 'obj key']]);
console.log('Map size', m.size, 'grouped:', JSON.stringify(Object.groupBy([1,2,3,4], n => n % 2 ? 'odd' : 'even')));`},
pitfalls:[['Mutating state then setting it','<code>state.items.push(x); setItems(state.items)</code> keeps the same reference, so React skips the render.'],['Default sort','<code>[10, 9, 1].sort()</code> compares strings: <code>[1, 10, 9]</code>. Always pass a comparator for numbers.'],['JSON deep copy','<code>JSON.parse(JSON.stringify(x))</code> drops undefined, functions and symbols, turns Dates into strings, Map and Set into {}, and throws on cycles. Use <code>structuredClone</code>.'],['Objects as hash maps','Keys are strings only, and inherited keys like "constructor" can collide. Use <code>Map</code>, or <code>Object.create(null)</code>.']],
iq:[['Which array methods mutate and which return new arrays?',`<p>Mutating: push, pop, shift, unshift, splice, sort, reverse, fill, copyWithin. Non-mutating: map, filter, reduce, slice, concat, flat, flatMap, and the ES2023 copies toSorted, toReversed, toSpliced and with(index, value). In React state, use the non-mutating ones.</p>`],['Map vs Object: when would you choose each?',`<p>Use Map when keys aren't strings (objects, DOM nodes), when you add and delete often, need insertion order and size, or need no prototype collisions. Use plain objects for fixed-shape records, JSON serialisation and destructuring. WeakMap holds object keys weakly, which suits caching metadata without leaks.</p>`],['How do you deep clone an object? What are the trade-offs?',`<p><code>structuredClone(obj)</code> handles nested objects, arrays, Dates, Maps, Sets, typed arrays and cycles, but not functions, DOM nodes or class prototypes (instances become plain objects). JSON round-tripping loses many types. Libraries like lodash cloneDeep handle more cases. Often the better answer is to avoid deep cloning and copy only the path you update.</p>`],['Object.freeze vs Object.seal vs const.',`<p><code>const</code> prevents reassigning the variable, but the object stays mutable. <code>Object.seal</code> prevents adding or removing properties but allows changing values. <code>Object.freeze</code> prevents all changes to own properties. Both seal and freeze are shallow. In strict mode, violating them throws; otherwise it fails silently.</p>`],['How do you update a deeply nested value immutably?',`<p>Copy each level along the path: <code>{ ...s, user: { ...s.user, address: { ...s.user.address, city: "Pune" } } }</code>. For complex state, use Immer (<code>produce(s, d =&gt; { d.user.address.city = "Pune" })</code>), or normalise the state so it isn't deeply nested.</p>`]],
take:['Know which array methods mutate; prefer toSorted, toReversed, with and spread in state.','Spread and Object.assign copy one level only.','structuredClone for deep copies; JSON round-trips lose types.','Map for dynamic keyed collections; WeakMap for metadata without leaks.','freeze and seal are shallow; const only stops reassignment.'],
check:[{q:'Which returns a new array without mutating?',o:['sort','splice','toSorted','reverse'],a:2,e:'toSorted (ES2023) returns a sorted copy.'},{q:'const a = { x: { y: 1 } }; const b = { ...a }; b.x.y = 2; What is a.x.y?',o:['1','2','undefined','Error'],a:1,e:'Spread is shallow: a.x and b.x are the same object.'}],
cards:[['Five mutating array methods','push, pop, splice, sort, reverse (also shift, unshift, fill)'],['ES2023 non-mutating copies','toSorted, toReversed, toSpliced, with'],['Limits of structuredClone','No functions, DOM nodes or class prototypes.'],['freeze vs seal','freeze: no changes at all. seal: values can change, no add or delete. Both shallow.']]};

EXTJS['js-classes']={
why:`<p>Classes appear in libraries, SDKs, Web Components, error types and services, and interviewers ask about private fields, static members, inheritance and what <code>super</code> does. Knowing their sharp edges also helps you decide when composition is the better design.</p>`,
model:`<p>A class is a <b>blueprint plus a shared toolbox</b>. The constructor stamps out each instance with its own fields; methods live in one shared toolbox (the prototype) that every instance can reach. <code>extends</code> puts the parent's toolbox behind the child's, and <code>super</code> is the phone line to the parent.</p>`,
play:{title:'Private fields, static and inheritance',sub:'Try reading #balance from outside, or calling deposit with a negative amount.',h:90,html:`<p>Console below.</p>`,js:`class Account {
  static count = 0;
  #balance = 0;
  constructor(owner) { this.owner = owner; Account.count++; }
  get balance() { return this.#balance; }
  deposit(n) { if (n <= 0) throw new RangeError('Positive only'); this.#balance += n; return this; }
}
class Savings extends Account {
  constructor(owner, rate) { super(owner); this.rate = rate; }
  addInterest() { return this.deposit(this.balance * this.rate); }
}
const s = new Savings('Asha', 0.1).deposit(1000).addInterest();
console.log(s.owner, s.balance, Account.count, s instanceof Account);
try { s.deposit(-5); } catch (e) { console.log(e.name + ': ' + e.message); }
console.log(Object.getOwnPropertyNames(Account.prototype));`},
pitfalls:[['Using this before super()','In a derived constructor, accessing this before calling super throws a ReferenceError.'],['Arrow class fields everywhere','<code>handle = () =&gt; {}</code> creates a new function per instance and isn’t on the prototype, so it can’t be overridden via super or spied on easily.'],['Deep inheritance trees','Changes to a base class ripple everywhere ("fragile base class"). Prefer composition of small objects or functions.'],['instanceof across realms','Objects from iframes or workers fail instanceof checks against your constructor. Use duck typing or brand checks.']],
iq:[['What does class syntax give you beyond constructor functions?',`<p>Mostly the same prototype mechanics, plus: methods are non-enumerable, class bodies are strict mode, classes must be called with new, they're in the TDZ until declared, and you get extends and super, static members, private fields and methods (#x), static blocks and accessors.</p>`],['How are #private fields different from _private conventions or closures?',`<p>#fields are enforced by the language: inaccessible outside the class body, not visible to Object.keys or Proxy, and checkable with <code>#field in obj</code>. _private is just a naming convention. Closures also give real privacy but create per-instance functions.</p>`],['What does super do?',`<p>In a constructor, <code>super(...)</code> calls the parent constructor and initialises this. In methods, <code>super.method()</code> calls the parent prototype's implementation with the current this. Static methods can call <code>super.staticMethod()</code>.</p>`],['Composition vs inheritance: how do you decide?',`<p>Use inheritance for genuine is-a relationships with a stable base (custom errors extending Error, web components extending HTMLElement). Prefer composition for has-a and behaviour reuse: combine small functions or objects, inject dependencies, and in React compose components and hooks. Composition avoids fragile base classes and deep hierarchies.</p>`]],
take:['class is prototype syntax with stricter rules.','#private is truly private; check with #x in obj.','Call super() before using this in derived constructors.','Static members belong to the class, not instances.','Favour composition; inherit only for stable is-a relationships.'],
check:[{q:'Where is a regular method declared in a class body stored?',o:['On each instance','On Class.prototype','On the class as static','In a closure'],a:1,e:'Methods are shared on the prototype; fields are per instance.'},{q:'What happens if you call a class without new?',o:['Works like a function','TypeError','Returns undefined','Creates a global'],a:1,e:'Class constructors can’t be invoked without new.'}],
cards:[['How do you check for a private field?','#field in obj (a brand check)'],['Rule for super in derived constructors','Call super() before touching this.'],['Where do class field arrows live?','On each instance, not the prototype.'],['When is inheritance appropriate?','Stable is-a relationships, such as custom errors or custom elements.']]};

EXTJS['js-loop']={
why:`<p>The event loop explains why the UI freezes, why a Promise callback runs before a setTimeout, why React batches updates, and why long tasks hurt INP. "Predict the output" questions on microtasks and macrotasks are among the most common JavaScript interview rounds in India and globally.</p>`,
model:`<p>Think of a <b>single cashier</b> (the main thread) with two queues. The <b>VIP queue</b> (microtasks: promise callbacks, queueMicrotask, MutationObserver) must be completely empty before the cashier serves anyone from the <b>regular queue</b> (tasks: timers, events, messages). Between regular customers, the store may repaint its signs (rendering), but never while VIPs are waiting.</p>`,
play:{title:'Ordering puzzle',sub:'Predict the full order, then run. Move lines around and predict again.',h:90,html:`<p>Console below.</p>`,js:`console.log('1 sync');
setTimeout(() => console.log('6 timeout'), 0);
queueMicrotask(() => console.log('3 microtask'));
Promise.resolve()
  .then(() => console.log('4 then 1'))
  .then(() => console.log('5 then 2'));
(async () => {
  console.log('2 async start (sync part)');
  await null;
  console.log('4b after await');
})();
requestAnimationFrame(() => console.log('rAF (before next paint, after microtasks)'));
console.log('1b sync end');`},
pitfalls:[['Expecting setTimeout(fn, 0) to run immediately','It runs after the current task, all microtasks and possibly a render, and the delay is a minimum, clamped to about 4ms when nested.'],['Microtask floods','A recursive promise chain never yields, so the page can’t render or handle input.'],['Heavy synchronous work in handlers','A 300ms JSON parse in a click handler blocks everything. Chunk it with scheduler.yield or move it to a worker.'],['Assuming await pauses the thread','await only suspends that async function; other code keeps running.']],
iq:[['Explain the event loop in detail.',`<p>JavaScript runs on one thread with a call stack. The host (browser) provides Web APIs (timers, network, DOM events) that queue callbacks. The loop: take one task from the task queue and run it to completion; then drain the microtask queue completely (including microtasks added during draining); then, if it's time for a frame, run requestAnimationFrame callbacks, style, layout and paint; then repeat. Node.js has a similar model with phases (timers, poll, check) plus process.nextTick, which runs before promise microtasks.</p>`],['Microtasks vs macrotasks: what goes where?',`<p>Microtasks: promise reactions (then, catch, finally, the continuation after await), queueMicrotask, MutationObserver callbacks. Tasks (macrotasks): setTimeout, setInterval, MessageChannel, I/O, UI events, script execution. All microtasks run before the next task and before rendering.</p>`],['What will this print? console.log(1); setTimeout(() =&gt; console.log(2)); Promise.resolve().then(() =&gt; console.log(3)); console.log(4)',`<p>1, 4, 3, 2. The synchronous logs run first, the microtask (3) drains when the stack empties, and the timer task (2) runs on the next loop turn.</p>`],['How does async/await relate to the event loop?',`<p>An async function runs synchronously until its first await. await converts the value to a promise and schedules the rest of the function as a microtask when it settles. So code after await always runs asynchronously, even for <code>await 5</code>.</p>`],['Where does requestAnimationFrame fit?',`<p>rAF callbacks run once per frame, after the current task and its microtasks, right before style, layout and paint. Use them for visual updates. They pause in background tabs. setTimeout-based animation drifts and can fire mid-frame.</p>`],['How would you keep the UI responsive during heavy computation?',`<p>Split the work into chunks and yield between them (<code>await scheduler.yield()</code>, or a setTimeout or MessageChannel loop), use requestIdleCallback for low-priority work, move CPU-heavy work to a Web Worker, virtualise large DOM updates, and in React use startTransition so urgent updates can interrupt.</p>`]],
take:['One thread: one task, then all microtasks, then maybe a render, repeat.','Promise callbacks and code after await are microtasks; timers and events are tasks.','Microtasks always beat the next setTimeout.','Long tasks (over 50ms) block input and rendering: yield or offload.','rAF runs right before paint; use it for visual work.'],
check:[{q:'Which runs first after the current script finishes?',o:['setTimeout(fn, 0)','Promise.resolve().then(fn)','requestAnimationFrame(fn)','A click handler'],a:1,e:'The microtask queue drains before any other task or render.'},{q:'async function f(){ console.log("a"); await 0; console.log("b"); } f(); console.log("c");',o:['a b c','a c b','c a b','b a c'],a:1,e:'The sync part logs a, await yields, c logs, then the continuation logs b as a microtask.'}],
cards:[['Microtask sources','Promise reactions, await continuations, queueMicrotask, MutationObserver.'],['Task (macrotask) sources','setTimeout, setInterval, MessageChannel, I/O, UI events.'],['When does rendering happen?','Between tasks, after the microtask queue is empty, when a frame is due.'],['Long task threshold','50ms']]};

EXTJS['js-async']={
why:`<p>Every API call, file read and timer goes through promises. Interviewers ask about promise states, chaining, error propagation, the combinators, and how async/await maps onto promises. In production, getting these wrong causes swallowed errors, slow sequential requests and race conditions.</p>`,
model:`<p>A promise is an <b>order receipt</b>. Right now it says "pending". Later it's stamped once, either "fulfilled" with your item or "rejected" with a reason, and the stamp never changes. <code>.then</code> is leaving instructions at the counter: "when it's ready, do this, and give me a new receipt for the result".</p>`,
play:{title:'Combinators and error flow',sub:'Change which promise rejects and compare how all, allSettled, race and any behave.',h:90,html:`<p>Console below.</p>`,js:`const wait = (ms, v, fail) => new Promise((res, rej) => setTimeout(() => fail ? rej(new Error(v)) : res(v), ms));
const ps = () => [wait(300, 'A'), wait(100, 'B fails', true), wait(200, 'C')];
Promise.all(ps()).then(v => console.log('all', v)).catch(e => console.log('all rejected:', e.message));
Promise.allSettled(ps()).then(r => console.log('allSettled', r.map(x => x.status)));
Promise.race(ps()).then(v => console.log('race', v), e => console.log('race rejected:', e.message));
Promise.any(ps()).then(v => console.log('any', v));

(async () => {
  try { await wait(50, 'boom', true); }
  catch (e) { console.log('caught with try/await:', e.message); }
  finally { console.log('finally runs either way'); }
})();`},
pitfalls:[['Forgetting to return inside then','<code>.then(() =&gt; { fetchB(); })</code> doesn’t wait for fetchB; the chain continues with undefined.'],['await in a loop for independent work','Sequential awaits add up latencies. Start all, then <code>await Promise.all(...)</code>.'],['forEach with async callbacks','forEach ignores returned promises, so nothing is awaited. Use for...of or Promise.all with map.'],['Unhandled rejections','A rejected promise with no catch fires unhandledrejection, and Node may crash. Always handle or return the promise.']],
iq:[['What are the states of a promise?',`<p>Pending, then settled as either fulfilled (with a value) or rejected (with a reason). Settling happens once; later resolve or reject calls are ignored. "Resolved" means locked in to another promise or value, which may still be pending.</p>`],['Compare Promise.all, allSettled, race and any.',`<p>all: fulfils with all values in input order, rejects on the first rejection. allSettled: always fulfils with an array of status objects. race: settles like the first promise to settle, either way. any: fulfils with the first fulfilment and rejects with an AggregateError only if all reject. Use all for required parallel data, allSettled for best-effort, race for timeouts, any for redundant sources.</p>`],['How does error handling work in promise chains vs async/await?',`<p>A rejection or thrown error skips to the next catch (or the second argument of then) down the chain. A catch that returns normally recovers the chain. With async/await, wrap awaits in try/catch; an async function's returned promise rejects with any uncaught error. <code>finally</code> runs either way and passes the result through.</p>`],['Implement a sleep and a timeout wrapper.',`<p><code>const sleep = ms =&gt; new Promise(r =&gt; setTimeout(r, ms));</code> and <code>const withTimeout = (p, ms) =&gt; Promise.race([p, sleep(ms).then(() =&gt; { throw new Error("Timeout"); })]);</code>. For fetch, prefer <code>AbortSignal.timeout(ms)</code>, which actually cancels the request.</p>`],['What is the difference between returning and awaiting a promise inside try?',`<p><code>return await p</code> inside try lets catch handle a rejection from p; <code>return p</code> skips your catch because the function has already returned. Outside try/catch the two behave the same.</p>`],['Debounce vs throttle: implement and choose.',`<p>Debounce delays the call until events stop for N ms (search inputs, resize end); throttle calls at most once per N ms (scroll, mousemove). Both can run on the leading edge, the trailing edge or both, and both should be cancelled when the component unmounts.</p>`]],
take:['A promise settles once: fulfilled or rejected.','then always returns a new promise; return values chain, throws reject.','Use Promise.all for parallel work, allSettled for partial success.','try/catch around await; return await inside try if you want to catch.','Never use forEach with async callbacks.'],
check:[{q:'Promise.all with one rejected promise…',o:['Waits for all then rejects','Rejects immediately with that reason','Fulfils with partial results','Retries'],a:1,e:'It rejects on the first rejection; the other promises keep running but are ignored.'},{q:'items.forEach(async i => await save(i)); console.log("done") prints "done"…',o:['After all saves','Before the saves finish','Never','After the first save'],a:1,e:'forEach doesn’t await the callbacks’ promises.'}],
cards:[['Promise states','pending, fulfilled, rejected (settled = fulfilled or rejected)'],['Promise.any rejects when?','Only if every promise rejects, with an AggregateError.'],['Parallel awaits','await Promise.all(items.map(fn))'],['Debounce vs throttle','Debounce: after a pause. Throttle: at most once per interval.']]};

EXTJS['js-asyncpat']={id:'js-asyncpat',h:'Async patterns in production',
body:`<p>Real apps need more than <code>await fetch()</code>. These patterns come up both in interviews ("implement a promise pool") and in daily work.</p>
<h3>Concurrency limit (promise pool)</h3>
<pre><code>async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next &lt; items.length) {
      const i = next++;                       // claim an index synchronously
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;                             // in input order
}
// await pool(files, 3, uploadFile)  → at most 3 uploads at a time</code></pre>
<h3>Cancellation and "latest request wins"</h3>
<pre><code>let ctrl;
async function search(q) {
  ctrl?.abort();                              // cancel the previous request
  ctrl = new AbortController();
  const res = await fetch('/api/search?q=' + encodeURIComponent(q), { signal: ctrl.signal });
  return res.json();                          // an aborted fetch rejects with AbortError
}</code></pre>
<h3>Timeouts, retries with backoff and jitter</h3>
<pre><code>const res = await fetch(url, { signal: AbortSignal.timeout(5000) });

async function retry(fn, { tries = 3, base = 300 } = {}) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i &gt;= tries - 1 || e.status &lt; 500) throw e;   // don't retry 4xx
      const delay = base * 2 ** i * (0.5 + Math.random()); // exponential + jitter
      await new Promise(r =&gt; setTimeout(r, delay));
    }
  }
}</code></pre>
<h3>Deduplicating identical in-flight requests</h3>
<pre><code>const inflight = new Map();
function getUser(id) {
  if (!inflight.has(id)) inflight.set(id, fetchUser(id).finally(() =&gt; inflight.delete(id)));
  return inflight.get(id);                    // 10 components asking → 1 request
}</code></pre>
<h3>Polling that stops</h3>
<pre><code>async function poll(check, { every = 2000, signal }) {
  while (!signal.aborted) {
    const done = await check();
    if (done) return done;
    await new Promise(r =&gt; setTimeout(r, every));
  }
}</code></pre>
<ul><li><b>Sequential vs parallel vs limited:</b> sequential when order or rate limits demand it, parallel for a few independent calls, a pool for many (uploads, crawls).</li><li>Libraries such as TanStack Query handle deduplication, retries, cancellation and polling for server state, so you rarely hand-write these in React apps. Interviews still expect you to.</li></ul>`,
why:`<p>Race conditions, request storms and hanging spinners are common production incidents in frontend apps. Interviewers at product companies increasingly ask you to implement a promise pool, retry logic or cancellable search, because these show you can reason about concurrency, not just syntax.</p>`,
model:`<p>Think of an <b>air traffic controller</b>. Many planes (requests) want to land; the controller limits how many use the runway at once (pool), redirects planes that are no longer needed (abort), sends one plane when ten ask for the same route (dedupe), and retries landings after a short, randomised wait when the weather is bad (backoff with jitter).</p>`,
play:{title:'Promise pool with a limit',sub:'Change the limit and watch how many tasks run at the same time.',h:90,html:`<p>Console below.</p>`,js:`const sleep = ms => new Promise(r => setTimeout(r, ms));
let running = 0, peak = 0;
async function task(n) {
  running++; peak = Math.max(peak, running);
  console.log('start', n, '| running', running);
  await sleep(200 + Math.random() * 300);
  running--;
  return n * n;
}
async function pool(items, limit, worker) {
  const out = new Array(items.length); let next = 0;
  const run = async () => { while (next < items.length) { const i = next++; out[i] = await worker(items[i]); } };
  await Promise.all(Array.from({ length: limit }, run));
  return out;
}
pool([1,2,3,4,5,6,7,8], 3, task).then(r => console.log('results', r.join(','), '| peak concurrency', peak));`},
pitfalls:[['Retrying non-idempotent requests','Retrying a POST that actually succeeded creates duplicates. Retry only safe methods, or use idempotency keys.'],['Retry storms','Fixed retry delays make thousands of clients retry at the same instant. Use exponential backoff with jitter.'],['Ignoring AbortError','Treating an abort as a real error shows a false error toast. Check <code>e.name === "AbortError"</code>.'],['Unbounded Promise.all','Firing 5,000 requests at once can exhaust browser connections and hit rate limits. Use a pool.']],
iq:[['Implement a function that runs async tasks with a maximum concurrency of N.',`<p>Keep a shared index; start N workers; each worker loops, claiming the next index synchronously, awaiting the task and storing the result at that index; return when all workers finish (Promise.all over the workers). Preserve input order by writing results by index. Discuss error handling: fail fast versus collecting errors like allSettled.</p>`],['How do you prevent race conditions in a search-as-you-type input?',`<p>Debounce the input; abort the previous request with AbortController before starting a new one; or tag each request with an incrementing id and ignore responses that aren't the latest. In React, abort in the effect's cleanup. TanStack Query keys by query and discards stale results automatically.</p>`],['Why add jitter to exponential backoff?',`<p>Without jitter, clients that failed at the same time retry at the same times, creating synchronised spikes (a thundering herd) that keep the server overloaded. Randomising each delay spreads retries out.</p>`],['How would you cancel a promise?',`<p>Promises themselves can't be cancelled. You cancel the underlying work: pass an AbortSignal to fetch or to your own functions (check <code>signal.aborted</code> and listen for the abort event), clear timers, and make the consumer ignore late results.</p>`],['How do you deduplicate concurrent identical requests?',`<p>Cache the in-flight promise by key in a Map and return it to every caller; delete it on settle (in finally). This is what SWR and TanStack Query do for queries mounted by many components at once.</p>`]],
take:['Use a pool for many async jobs; preserve order by index.','AbortController cancels fetches; abort the previous request for "latest wins".','Retry only idempotent work, with exponential backoff and jitter.','Deduplicate in-flight requests with a Map of promises.','Treat AbortError as expected, not as a failure.'],
check:[{q:'Which status codes should a retry helper usually retry?',o:['All errors','5xx and network errors','400 and 401','404 only'],a:1,e:'4xx are client errors that won’t succeed on retry (except 408 and 429, with care).'},{q:'What does AbortSignal.timeout(5000) do with fetch?',o:['Delays the request 5s','Aborts the request if not done in 5s','Retries after 5s','Caches for 5s'],a:1,e:'The signal aborts automatically after the time limit.'}],
cards:[['Promise pool idea','N workers loop, claiming the next index synchronously.'],['Why jitter?','To avoid synchronised retry storms.'],['Latest-request-wins technique','Abort the previous request, or ignore responses with an old request id.'],['Can a promise be cancelled?','No: cancel the underlying work with AbortSignal.']]};
