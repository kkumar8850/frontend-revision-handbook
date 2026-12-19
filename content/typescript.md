@@ ts-why | What TypeScript does (and doesn't do)
#why
TypeScript is the default for professional frontend work, and "what happens to types at runtime?" is a common opening question. If you know that types are erased and that typing is structural, most of the confusing behaviour later on makes sense.
#model
TypeScript is a **building inspector who reads the blueprints**. The inspector catches mistakes before construction, then leaves. Nobody from the inspector's office stands at the door once people move in, so anything arriving at runtime (API data, form input, localStorage) still has to be checked by your own code.
#body
TypeScript is JavaScript plus a static type checker. Two separate things happen to your code:

- **Type checking** finds errors. It never changes the output.
- **Emit** removes the types (and optionally lowers syntax for older targets). Vite, SWC and Babel only do this step, which is why they're fast and why a build can succeed with type errors in it.

```
function total(price: number, qty: number): number {
  return price * qty;
}
// emitted JavaScript: the types are gone
function total(price, qty) {
  return price * qty;
}
```

### Types are erased

You can't use a type at runtime, because it no longer exists.

```
interface User { name: string }

if (value instanceof User) {}        // Error: 'User' only refers to a type
if ('name' in value) {}              // fine: a real runtime check

const data = await res.json() as User;  // no check happens here, only a promise from you
```

### Typing is structural

A value fits a type if it has the right shape. Names and declarations don't matter. This is "duck typing", checked at compile time.

```
type Point = { x: number; y: number };
class Pixel { constructor(public x: number, public y: number, public colour: string) {} }

const draw = (p: Point) => {};
draw(new Pixel(1, 2, 'red'));   // fine: Pixel has x and y
```

### The compiler today

TypeScript 6 switched on `strict` by default and deprecated old options. TypeScript 7 (July 2026) is a native port of the compiler written in Go. The language and the type system are the same, and full builds are typically around ten times faster.

### What it can't catch

| Problem | Caught by TypeScript? |
|---|---|
| Typo in a property name | Yes |
| Forgetting that a value may be `undefined` | Yes, with `strict` |
| The API returns a different shape from your type | No |
| Wrong business logic (adds tax twice) | No, that's what tests are for |
| Out-of-range array access | Only with `noUncheckedIndexedAccess` |
#pit
Expecting runtime validation :: `as User` doesn't check anything. Validate external data with a schema library or a type guard.
Relying on the bundler for type errors :: Vite and SWC strip types without checking them. Run `tsc --noEmit` in CI.
Expecting nominal types :: Two types with the same shape are interchangeable, so a `UserId` string and an `OrderId` string mix freely unless you brand them.
#iq
What happens to TypeScript types at runtime? :: They're erased. Interfaces, type aliases and annotations produce no JavaScript, so you can't use `instanceof` with an interface or inspect a generic parameter. The exceptions are constructs that create values: enums, classes, parameter properties and namespaces.
What is structural typing? :: Compatibility depends on shape, not on the declared name. If an object has every property a type needs with compatible types, it's assignable. Java and C# use nominal typing instead, where the declared type matters.
How can a project with type errors still build and deploy? :: Tools such as Vite, SWC and Babel only strip types, one file at a time. Type checking is a separate step, so CI needs `tsc --noEmit` as a required check.
Is TypeScript sound? :: No, deliberately. `any`, type assertions and unchecked array access can all make the static type disagree with the runtime value. The team chose practicality over complete soundness.
#take
- Type checking and emitting JavaScript are separate steps.
- Types are erased, so validate anything that comes from outside.
- Typing is structural: shape matters, names don't.
- Run `tsc --noEmit` in CI, because bundlers don't type-check.
#check
Which of these exists at runtime? || An interface || A type alias || *An enum || A generic parameter :: A regular enum compiles to a JavaScript object. The others are erased.
Vite builds a file containing a type error. What happens? || The build always fails || *The build succeeds, because types are only stripped || The types are checked in the browser || The file is skipped :: Transpilers don't type-check.
#cards
Types at runtime :: Erased. Only enums, classes and similar constructs emit code.
Structural typing :: Compatibility depends on shape, not on name.
Type-check without emitting files :: `tsc --noEmit`
`as User` on API data :: No runtime check. It only silences the compiler.

@@ ts-basics | Everyday types, any, unknown and never
#why
"What's the difference between any and unknown?" is probably the most common TypeScript interview question. The basic types also decide how much help the compiler gives you everywhere else.
#model
Think of types as **sets of values**. `string` is the set of all strings, `'left'` is a set with one member, and a union joins sets. `unknown` is the set of everything, `never` is the empty set, and `any` is a switch that turns checking off.
#body
### Let inference work

Annotate function parameters, public return types and empty collections. Let TypeScript infer the rest.

```
const count = 3;              // type 3 (const keeps the literal)
let size = 3;                 // type number (let widens, because it can change)
const ids: number[] = [];     // annotate: there's nothing to infer from
```

### The special types

| Type | Meaning | You can assign to it | You can use it |
|---|---|---|---|
| `any` | Checking switched off | Anything | However you like, with no safety |
| `unknown` | Some value, type not known yet | Anything | Only after narrowing |
| `never` | No value is possible | Nothing | It never exists |
| `void` | The return value should be ignored | `undefined` | Don't rely on it |

```
function parse(json: string): unknown {
  return JSON.parse(json);      // JSON.parse returns any, so hide it behind unknown
}
const v = parse('{"a":1}');
v.a;                            // Error: 'v' is of type 'unknown'
if (typeof v === 'object' && v !== null && 'a' in v) {
  v.a;                          // fine: narrowed
}
```

`any` is contagious: anything you read from an `any` value is also `any`, so one untyped API call can switch off checking across many files.

### Literals, unions and tuples

```
type Size = 'sm' | 'md' | 'lg';          // a union of literals
type Id = string | number;
type Range = [start: number, end: number];  // a labelled tuple

const config = { size: 'md' };            // size: string, too wide for Size
const fixed = { size: 'md' } as const;    // size: 'md', readonly
```

### Enum or union?

Most teams now prefer a union, or an `as const` object when they also need the values at runtime.

```
const ROLE = { Admin: 'admin', User: 'user' } as const;
type Role = typeof ROLE[keyof typeof ROLE];   // 'admin' | 'user'
```

Enums emit extra code, numeric enums have odd reverse mappings, and tools that only strip types (including Node's built-in TypeScript support) can't handle them. The `erasableSyntaxOnly` option bans them.
#pit
Reaching for any when stuck :: Use `unknown` and narrow. If you must silence an error, `@ts-expect-error` with a reason at least fails once the problem is fixed.
Object literals widening :: `{ size: 'md' }` infers `string`. Use `as const`, `satisfies` or an annotation.
Using Function, Object or {} as types :: They accept almost anything. Write the real signature, `Record<string, unknown>` or `object`.
Annotating everything :: Redundant annotations add noise and can widen a more precise inferred type.
#iq
any vs unknown? :: Both accept any value. `any` switches checking off, so every operation is allowed and the lack of safety spreads. `unknown` forces you to narrow before using the value. Use `unknown` for JSON, caught errors and other untrusted data.
When does never appear? :: As the return type of functions that always throw or never finish, when a union has been fully narrowed, and when an intersection is impossible, such as `string & number`. It's useful for exhaustive checks.
What does as const do? :: It infers the narrowest type: literals stay literal, properties become readonly and arrays become readonly tuples. It has no effect at runtime, so it doesn't freeze the object.
Why do many teams avoid enums? :: They generate runtime code, numeric enums have reverse mappings, two enums with the same values aren't compatible, and type-stripping tools can't process them. Unions or `as const` objects give the same safety with plain JavaScript.
#take
- Think of types as sets of values.
- `unknown` is the safe alternative to `any`.
- `never` is the empty set, useful for exhaustiveness.
- `as const` keeps literals narrow but doesn't freeze anything.
- Prefer unions or `as const` objects to enums.
#check
Which type must you narrow before using? || any || *unknown || void || object :: unknown accepts everything but allows almost nothing until it's narrowed.
What is the type of x in: let x = 'a'? || 'a' || *string || any || unknown :: let widens the literal because x can be reassigned.
#cards
any vs unknown :: any turns checking off. unknown makes you narrow first.
string & number :: never
Literal types from an object :: `as const`
Union of an object's values :: `typeof O[keyof typeof O]`

@@ ts-objects | Interfaces, type aliases and object types
#why
"interface or type?" comes up in nearly every TypeScript interview. The useful answer is short, and it leads into practical topics: optional properties, readonly, index signatures and the excess property check that surprises people.
#model
An interface is a **form that other departments can add fields to**. A type alias is a **name tag for any type at all**: an object, a union, a tuple or a function. For plain object shapes, either one works.
#body
### interface vs type

| | `interface` | `type` |
|---|---|---|
| Object shapes | Yes | Yes |
| Unions, tuples, mapped and conditional types | No | Yes |
| Extending | `extends` (conflicts are errors) | `&` (conflicts can become `never`) |
| Declaration merging | Yes | No |
| Implemented by a class | Yes | Yes, unless it's a union |

```
interface Animal { name: string }
interface Dog extends Animal { bark(): void }

type Status = 'idle' | 'loading';            // only a type alias can do this
type WithId<T> = T & { id: string };

// Declaration merging: add to a type you don't own
declare global {
  interface Window { analytics: { track(name: string): void } }
}
```

A sensible team rule: choose one for object shapes and stay consistent, use `type` for everything else, and use `interface` where others need to extend it.

### Optional is not the same as undefined

```
type A = { nick?: string };             // the key may be missing
type B = { nick: string | undefined };  // the key must be present

const a: A = {};                        // fine
const b: B = {};                        // Error: property 'nick' is missing
```

With `exactOptionalPropertyTypes`, `nick?: string` also rejects an explicit `undefined`.

### Excess property checks

A fresh object literal is checked for unknown keys. A variable isn't, because extra properties are fine in a structural system.

```
type Opts = { title: string };
const open = (o: Opts) => {};

open({ title: 'Hi', colour: 'red' });    // Error: 'colour' does not exist in type 'Opts'
const o = { title: 'Hi', colour: 'red' };
open(o);                                 // fine: not a fresh literal
```

### Dynamic keys

```
type Scores = Record<string, number>;
const s: Scores = {};
s.maths.toFixed();      // compiles, but crashes at runtime

// with noUncheckedIndexedAccess: s.maths is number | undefined
```

Prefer `Record<'maths' | 'art', number>` when the keys are known, and a `Map` when they're truly dynamic.

### readonly

`readonly` and `ReadonlyArray<T>` stop you assigning in typed code. They're shallow and disappear at runtime. `Object.freeze` is the runtime version, and that's shallow too.
#pit
Intersections with conflicting properties :: `{ id: string } & { id: number }` gives `id: never` with no error at the definition. `interface extends` reports the conflict straight away.
Trusting index signatures :: Reading a missing key gives `undefined` at runtime while the type says `number`. Turn on `noUncheckedIndexedAccess`.
Accidental declaration merging :: Two interfaces with the same name in the same scope merge silently.
Object.keys returning string[] :: It's deliberate, because the object may have extra keys at runtime. Cast only when you control the object.
#iq
interface vs type: which do you use? :: For object shapes they're nearly interchangeable. Interfaces support declaration merging and report conflicts when extended. Type aliases can name unions, tuples, mapped and conditional types. I use `type` for unions and utilities, interfaces for public contracts that others extend, and keep it consistent within a codebase.
Why does an object literal fail when the same object in a variable passes? :: Fresh literals get an excess property check, because an unknown key there is almost always a typo. Once the object is in a variable, normal structural rules apply and extra properties are allowed.
Why does Object.keys(obj) return string[]? :: Typing is structural, so the object may have more keys than its type lists. Returning `(keyof T)[]` would be unsound.
What is declaration merging used for? :: Adding to types you don't own: `Window`, a theme interface in a styling library, or Express's `Request`.
#take
- Either works for objects. Only `type` can express unions and mapped types.
- `interface extends` reports conflicts. `&` can silently produce `never`.
- Optional means the key may be missing.
- Excess property checks apply only to fresh literals.
- `readonly` is shallow and compile-time only.
#check
Which one can only a type alias do? || Describe an object || Be extended || *Name a union || Be generic :: Interfaces describe object shapes only.
What is the type of id in { id: string } & { id: number }? || string | number || any || *never || unknown :: No value is both a string and a number.
#cards
Only interfaces can… :: Merge declarations
Only type aliases can… :: Name unions, tuples, mapped and conditional types
Excess property check applies to… :: Fresh object literals
`Object.keys(o)` returns :: `string[]`, because the object may have extra keys

@@ ts-narrowing | Narrowing and discriminated unions | viz=narrowing
#why
Narrowing is how you work safely with unions, `null` and unknown data. Discriminated unions are the pattern interviewers most like to see in React and reducer code, because they make impossible states impossible to write.
#model
Picture an **airport with checkpoints**. A crowd of possible types enters. Each check (`typeof`, `in`, `===`) sends some of them through another door, and past the checkpoint you know exactly who's left. If nobody can be left, the type is `never`.
#body
TypeScript follows your control flow. After each check, it removes the union members that can't be there any more.

```
function format(v: string | number | Date | null) {
  if (v === null) return '-';              // removes null
  if (typeof v === 'string') return v.trim();  // string here
  if (v instanceof Date) return v.toISOString();
  return v.toFixed(2);                     // only number is left
}
```

### Ways to narrow

| Check | Good for |
|---|---|
| `typeof x === 'string'` | Primitives and functions |
| `x instanceof Date` | Class instances |
| `'email' in x` | Telling object shapes apart |
| `x.kind === 'circle'` | Discriminated unions |
| `Array.isArray(x)` | Arrays |
| `if (x)` | Removing null and undefined (careful with `0` and `''`) |

### Discriminated unions

Give every member a shared literal property. Checking that property narrows the whole object.

```
type Request =
  | { status: 'loading' }
  | { status: 'success'; data: User[] }
  | { status: 'error'; error: string };

function view(r: Request) {
  switch (r.status) {
    case 'loading': return 'Loading…';
    case 'success': return r.data.length + ' users';  // data exists only here
    case 'error':   return r.error;
    default: {
      const unreachable: never = r;     // fails to compile if you add a status and forget it
      return unreachable;
    }
  }
}
```

Compare that with `{ loading: boolean; data?: User[]; error?: string }`, which allows nonsense such as loading, with data, and with an error, all at once.

### Your own type guards

```
function isUser(x: unknown): x is User {
  return typeof x === 'object' && x !== null && 'name' in x && typeof x.name === 'string';
}

function assertDefined<T>(x: T): asserts x is NonNullable<T> {
  if (x == null) throw new Error('Expected a value');
}
```

TypeScript trusts the body of a guard, so a wrong guard lies to the compiler. Since 5.5, simple guards are inferred, so `items.filter(x => x !== null)` already gives you the non-null type.
#pit
typeof null is 'object' :: After `typeof x === 'object'`, x may still be null. Check for both.
Truthiness dropping valid values :: `if (count)` also skips 0. Use `count !== undefined` or `count != null`.
Narrowing lost in callbacks :: A `let` variable that's reassigned later isn't narrowed inside a callback, because it may have changed. Copy it to a `const` first.
Destructuring too early :: Pulling out `data` before checking `status` loses the link between them, unless the union is destructured in one go from a const or a parameter.
#iq
What is a discriminated union? :: A union of object types that share a literal property, such as `status` or `type`. Checking it narrows to the matching member, so its other properties become available. It models state machines, reducer actions and API results without impossible combinations.
How do you make a switch exhaustive? :: In the default branch, assign the value to a variable of type `never`. If someone adds a new member and doesn't handle it, the value is no longer `never` and compilation fails.
What is a type predicate? :: A return type such as `x is User`. When the function returns true, the caller's variable is narrowed. The compiler doesn't verify the logic, so the check inside has to be correct.
Type guard vs assertion function? :: A guard returns a boolean and narrows inside the branch. An assertion function (`asserts x is T`) throws when the check fails and narrows everything after the call.
#take
- Control flow narrows unions automatically.
- Model state as a discriminated union, not as optional flags.
- Use `never` in the default branch to catch missing cases.
- Type predicates are trusted, so get them right.
- Truthiness checks also remove 0 and ''.
#check
After if (typeof x === 'object'), x could still be… || a string || *null || undefined || a number :: typeof null is 'object'.
What makes a union "discriminated"? || Optional properties || *A shared property with literal types || A class hierarchy || Generics :: The literal value tells TypeScript which member it has.
#cards
Exhaustive check :: `const x: never = value` in the default branch
Type predicate syntax :: `x is User`
Assertion function syntax :: `asserts x is User`
Better than loading/error/data flags :: A discriminated union on `status`
#play Runtime narrowing
// Types are erased, so narrowing relies on real JavaScript checks.
function isUser(x) {
  return typeof x === 'object' && x !== null && typeof x.name === 'string';
}

const inputs = [{ name: 'Asha' }, null, 'Asha', { name: 42 }, [1, 2]];
for (const i of inputs) console.log(JSON.stringify(i), '->', isUser(i));

// Try it: remove the null check and run again.
console.log('typeof null is', typeof null);

@@ ts-functions | Typing functions, overloads and callbacks
#why
Functions are where types pay off most, since every call is checked. Interviewers use them to test optional parameters, overloads, callback typing and the surprising rule that a `void` callback may return a value.
#model
A function type is a **power socket**. The parameters are the holes and the return type is what flows out. A plug with fewer pins still fits (a callback can ignore arguments), but one that needs more pins than the socket offers doesn't.
#body
```
type Compare<T> = (a: T, b: T) => number;

function greet(name: string, title?: string) {}      // title: string | undefined
function page(n = 1, ...tags: string[]) {}           // defaults are inferred; rest is an array
const onSave = async (id: string): Promise<void> => {};
```

### Callbacks may take fewer parameters

```
[1, 2, 3].map(n => n * 2);      // map passes (value, index, array); using only one is fine

['1', '2', '3'].map(parseInt);  // [1, NaN, NaN]: it compiles, because index fits the radix parameter
```

### void callbacks may return something

`void` in a callback type means "the result will be ignored", so a function that returns a value is accepted. That's why `items.forEach(x => list.push(x))` compiles.

### Overloads

Use overloads when the return type depends on the arguments in a way a union can't show. Callers see only the overload signatures, not the implementation signature.

```
function find(id: string): User | undefined;
function find(ids: string[]): User[];
function find(arg: string | string[]): User | User[] | undefined {
  return Array.isArray(arg) ? users.filter(u => arg.includes(u.id)) : users.find(u => u.id === arg);
}
```

Try a union parameter or a generic first. Overloads are more work to maintain, and the compiler checks the body only loosely against them.

### Parameters and assignability

A handler for `Animal` can stand in where a handler for `Dog` is expected, because it can deal with any dog. The reverse isn't safe. This is **contravariance**: parameter types go the opposite way from return types.

```
type Handler<T> = (x: T) => void;
declare let onAnimal: Handler<Animal>;
declare let onDog: Handler<Dog>;

onDog = onAnimal;    // fine
onAnimal = onDog;    // Error under strictFunctionTypes
```

### Typing this

```
function toggle(this: HTMLButtonElement) { this.disabled = !this.disabled; }
```

The `this` parameter is erased. It only tells the compiler how the function has to be called.
#pit
Making callback parameters optional :: `cb: (err?: Error) => void` forces every caller to handle undefined. Make a parameter optional only if you sometimes call without it.
Calling with the implementation signature :: It isn't visible to callers. Add another overload if you need that form.
Missing return types on exported functions :: An accidental change in the body changes your public API. Annotate what you export.
Method syntax is looser :: `{ on(x: Dog): void }` is checked bivariantly, while `{ on: (x: Dog) => void }` gets the strict check.
#iq
When would you use overloads instead of a union parameter? :: When the return type depends on which argument type was passed. If the return type is the same either way, a union is simpler. A generic with a conditional return type is the third option.
Why can I pass a function with fewer parameters as a callback? :: The extra arguments are simply ignored at runtime, so it's safe. A function that needs more parameters than the caller provides isn't safe and is rejected.
What is contravariance? :: For function parameters, assignability is reversed. A function accepting a wider type can replace one accepting a narrower type. Return types are covariant, so they follow the normal direction.
What does a void return type mean for a callback? :: That the caller will ignore the result. Functions returning a value are still assignable. A function declaration explicitly annotated `: void` can't return a value, though.
#take
- Callbacks can ignore parameters but can't demand extra ones.
- `void` in a callback type means the result is ignored.
- Prefer unions or generics, and use overloads when the return type varies.
- Parameters are contravariant under `strictFunctionTypes`.
- Annotate return types on exported functions.
#check
Which assignment is safe? || Handler of Dog used as Handler of Animal || *Handler of Animal used as Handler of Dog || Both || Neither :: A handler that accepts any animal can handle a dog.
['1','2','3'].map(parseInt) gives… || [1, 2, 3] || *[1, NaN, NaN] || A type error || [1, 2, NaN] :: The index is passed as the radix.
#cards
Function parameters are… :: Contravariant
Function return types are… :: Covariant
void callback type means… :: The return value will be ignored
Callers of an overloaded function see… :: Only the overload signatures
#play Why map(parseInt) surprises people
console.log(['1', '2', '3'].map(parseInt).join(', '));

// map calls the callback with (value, index, array)
['1', '2', '3'].map((...args) => console.log('map passes', args));

console.log('fixed:', ['1', '2', '3'].map(s => parseInt(s, 10)));
console.log('or:', ['1', '2', '3'].map(Number));

@@ ts-generics | Generics and constraints
#why
Generics separate people who use typed libraries from people who can write them. Expect to type a `getProperty` helper, a `useFetch` hook or a `groupBy` function live.
#model
A generic is a **function at the type level**. `Array<T>` takes a type and gives back a type. Constraints (`extends`) are the parameter's own type, and inference works like TypeScript filling in the argument for you.
#body
Use a generic when there's a **relationship** to keep between inputs, or between input and output.

```
function first(arr: any[]): any { return arr[0]; }                  // loses the type
function firstOf<T>(arr: T[]): T | undefined { return arr[0]; }     // keeps it

const n = firstOf([1, 2, 3]);    // number | undefined, T inferred
```

### Constraints

```
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
longest('abc', 'de');
longest([1], [2, 3]);
longest(10, 20);               // Error: number has no length
```

### keyof: the classic question

```
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { name: 'Ravi', age: 31 };
getProp(user, 'age');          // number
getProp(user, 'email');        // Error: not a key of user
```

`K extends keyof T` limits the key, and `T[K]` looks up the type of exactly that property. If the parameter were just `key: keyof T`, the return type would be the union `string | number`.

### A typed groupBy

```
function groupBy<T, K extends PropertyKey>(items: T[], key: (item: T) => K) {
  const out = {} as Partial<Record<K, T[]>>;
  for (const it of items) (out[key(it)] ??= []).push(it);
  return out;
}
```

`Partial` is the honest return type, because some groups may not exist.

### Defaults and literal inference

```
type ApiResult<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function tabs<const T extends readonly string[]>(names: T): T[number] { return names[0]; }
tabs(['home', 'about']);       // 'home' | 'about', thanks to the const type parameter
```

### When not to use one

If a type parameter appears only once in the signature, it isn't linking anything. Replace it with its constraint or `unknown`.

```
function log<T>(x: T): void {}        // T adds nothing
function logIt(x: unknown): void {}   // simpler
```
#pit
fetchJson<User>() as fake safety :: `function fetchJson<T>(url): Promise<T>` is a hidden cast. T appears only in the return type, so nothing checks it.
Arrow generics in .tsx files :: `<T>(x: T) => x` is parsed as JSX. Write `<T,>(x: T) => x`.
Over-constraining :: Returning `{ length: number }` instead of `T` throws away the caller's type.
Creating a T from nothing :: `return {} as T` is a lie. The caller may choose a T with required fields.
#iq
Write a type-safe getProperty function. :: `function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }`. K is inferred as the literal key, so the return type is that property's type rather than a union of all of them.
When should you use generics rather than unions or unknown? :: When two positions in the signature are related, such as an input and an output, or two parameters. If there's no relationship, a generic only adds noise.
What does extends mean in a generic? :: In a parameter list it's a constraint: T must be assignable to that type. In `T extends U ? A : B` it's a condition. In an interface it's inheritance.
Why is apiGet<User>(url) not type-safe? :: The caller picks T and nothing verifies it, so it's the same as `as User`. Accept a schema or parser and infer T from that instead.
#take
- Generics keep a relationship between types.
- `K extends keyof T` with `T[K]` is the pattern to memorise.
- A type parameter used once is usually unnecessary.
- A generic used only in the return type is a hidden cast.
- Let callers rely on inference.
#check
getProp(user, 'age') returns number because… || keyof returns number || *T[K] is looked up with the literal K || TypeScript runs the code || age is optional :: K is inferred as the literal 'age', so T['age'] is number.
Which signature has a useless generic? || <T>(a: T[]) => T || <T, K extends keyof T>(o: T, k: K) => T[K] || *<T>(x: T) => void || <T>(a: T, b: T) => T :: T appears once, so it links nothing.
#cards
Type-safe property getter :: `<T, K extends keyof T>(o: T, k: K) => T[K]`
Generic arrow function in .tsx :: `<T,>(x: T) => x`
Keep literals when inferring :: `<const T>`
A generic used only in the return type :: A cast in disguise

@@ ts-mapped | keyof, typeof, indexed access and mapped types
#why
These operators let you derive types from one source of truth instead of copying them. They're the building blocks of `Partial`, `Pick` and `Record`, which you may be asked to write from scratch.
#model
Mapped types are `Array.map` **for object types**: go through every key and produce a new property for each. `keyof` gives you the list of keys, and `T[K]` reads the value at a key.
#body
### Three operators

```
const theme = { primary: '#4f46e5', danger: '#c92a2a' };

type Theme = typeof theme;             // { primary: string; danger: string }
type Colour = keyof Theme;             // 'primary' | 'danger'
type Value = Theme['primary'];         // string
type Item = string[][number];          // string: the element type of an array
```

The `typeof` used in a type position is different from JavaScript's. It reads the static type of a value.

### Mapped types

```
type Flags<T> = { [K in keyof T]: boolean };

type MyPartial<T>  = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };
```

### Adding and removing modifiers

```
type Concrete<T> = { [K in keyof T]-?: T[K] };         // remove optional (that's Required)
type Mutable<T>  = { -readonly [K in keyof T]: T[K] }; // remove readonly
```

### Renaming keys with as

```
type Getters<T> = {
  [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K]
};
type G = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }

type OnlyStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K]   // never drops the key
};
```

### One source of truth

```
const ROUTES = { home: '/', user: '/user/:id' } as const;
type RouteName = keyof typeof ROUTES;      // add a route and the type follows

type FormErrors<T> = Partial<Record<keyof T, string>>;
type LoginErrors = FormErrors<{ email: string; password: string }>;
```
#pit
Mixing up the two typeofs :: In an expression you get a runtime string. In a type position you get the static type.
Forgetting as const :: Without it, `(typeof LIST)[number]` is just `string`.
Expecting mapped types to go deep :: `Partial` and `Readonly` affect only the first level. You need a recursive type for nested objects.
keyof with index signatures :: `keyof Record<string, X>` is `string | number`, because JavaScript turns numeric keys into strings.
#iq
Implement Pick from scratch. :: `type MyPick<T, K extends keyof T> = { [P in K]: T[P] }`. K is limited to T's keys, then we map over K only and look up each property's type.
How do you get a union type from an array of values? :: Declare the array with `as const`, then use `(typeof SIZES)[number]`. Indexing a tuple type with `number` gives the union of its elements.
How do you filter properties by their type? :: Use key remapping: `{ [K in keyof T as T[K] extends string ? K : never]: T[K] }`. A key mapped to `never` is removed.
What does -? do? :: It removes the optional modifier in a mapped type. `Required<T>` is `{ [K in keyof T]-?: T[K] }`.
#take
- `keyof` lists keys, `T[K]` reads a property type and `typeof` lifts a value into a type.
- Mapped types loop over keys.
- `as` renames keys, and mapping to `never` drops them.
- `-?` and `-readonly` remove modifiers.
- Derive types from one source instead of duplicating them.
#check
const A = ['a','b'] as const. What is (typeof A)[number]? || string || *'a' | 'b' || number || string[] :: Indexing a readonly tuple with number gives the union of its elements.
In a mapped type, mapping a key to never… || Makes it optional || Causes an error || *Removes the key || Makes its value never :: Keys remapped to never are filtered out.
#cards
Partial, implemented :: `{ [K in keyof T]?: T[K] }`
Union from a const array :: `(typeof ARR)[number]`
Remove readonly :: `-readonly [K in keyof T]`
Filter keys in a mapped type :: `as Condition ? K : never`

@@ ts-conditional | Conditional types, infer and template literals
#why
This is the advanced end of TypeScript interviews. You don't need to write clever types every day, but you should be able to read library types and implement `ReturnType` or `Awaited`.
#model
A conditional type is an **if statement for types**, and `infer` is **pattern matching with a blank**: "if this looks like a Promise of something, call that something U and give it to me."
#body
```
type IsString<T> = T extends string ? true : false;

type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
type ElementOf<T>    = T extends readonly (infer U)[] ? U : never;
type MyAwaited<T>    = T extends Promise<infer U> ? MyAwaited<U> : T;   // recursive
```

### Conditional types distribute over unions

When the checked type is a bare type parameter, the condition runs once for each union member.

```
type ToArray<T> = T extends any ? T[] : never;
type A = ToArray<string | number>;         // string[] | number[]

type ToArrayOnce<T> = [T] extends [any] ? T[] : never;
type B = ToArrayOnce<string | number>;     // (string | number)[]
```

That behaviour is what makes `Exclude` work, because `never` disappears from a union:

```
type MyExclude<T, U> = T extends U ? never : T;
type C = MyExclude<'a' | 'b' | 'c', 'a'>;   // 'b' | 'c'
```

Wrapping both sides in a tuple (`[T] extends [U]`) switches distribution off.

### The never surprise

```
type IsNever<T> = T extends never ? true : false;
type X = IsNever<never>;          // never, not true: an empty union distributes to nothing

type IsNeverFixed<T> = [T] extends [never] ? true : false;   // true
```

### Template literal types

```
type Side = 'top' | 'bottom';
type Margin = `margin-${Side}`;                 // 'margin-top' | 'margin-bottom'

type Params<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<`/${Rest}`>
  : P extends `${string}:${infer Name}` ? Name
  : never;

type R = Params<'/user/:id/post/:postId'>;      // 'id' | 'postId'
```

This is how typed routers know which parameters a path needs.

### Keep it readable

Put complex types in a library layer, name the intermediate steps, and stop when the error messages become worse than the bug you're preventing. Application code rarely needs more than one level of conditional type.
#pit
Surprise distribution :: `T extends X ? …` on a union runs per member. Wrap it in tuples when you mean the union as a whole.
Testing for never directly :: `T extends never` returns never for never. Use `[T] extends [never]`.
infer outside a condition :: `infer` is only allowed in the `extends` clause of a conditional type.
Type gymnastics in app code :: Deeply recursive types slow down the editor and produce unreadable errors.
#iq
Implement ReturnType. :: `type MyReturnType<F extends (...args: any[]) => any> = F extends (...args: any[]) => infer R ? R : never`. We match any function and capture its return type with `infer R`.
What is a distributive conditional type? :: When the checked type is a bare type parameter and receives a union, the condition is applied to each member and the results are joined. `Exclude` and `Extract` depend on it. Wrap both sides in a tuple to prevent it.
Implement Awaited. :: `type MyAwaited<T> = T extends Promise<infer U> ? MyAwaited<U> : T`. It's recursive, so nested promises unwrap fully. The built-in version also handles any object with a callable `then`.
Where are template literal types useful? :: For event names such as `on${Capitalize<E>}`, CSS property names, route parameters and translation keys.
#take
- `T extends U ? X : Y` is an if statement for types.
- `infer` captures part of a matched type.
- Bare type parameters distribute over unions.
- `[T] extends [U]` stops distribution.
- Clever types belong in libraries, not in everyday app code.
#check
ToArray<string | number>, where ToArray<T> = T extends any ? T[] : never, gives… || (string | number)[] || *string[] | number[] || never || any[] :: The bare parameter distributes over the union.
Where can infer appear? || In any type || In function bodies || *In the extends clause of a conditional type || In interfaces only :: It names a part of the pattern being matched.
#cards
ReturnType, implemented :: `F extends (...a: any[]) => infer R ? R : never`
Exclude, implemented :: `T extends U ? never : T`
Stop distribution :: `[T] extends [U]`
Test for never :: `[T] extends [never]`

@@ ts-utility | Utility types and typical type challenges
#why
Interviewers ask "which utility types do you use?" and then "can you write one?". Knowing the built-ins saves you from duplicate types, and implementing them shows you understand mapped and conditional types.
#model
Utility types are **kitchen tools for shapes**: `Pick` is a cookie cutter, `Omit` removes a piece, `Partial` softens everything and `Required` sets it firm. You keep one dough (the base type) and cut every variant from it.
#body
### The ones you'll use

| Type | Result | Typical use |
|---|---|---|
| `Partial<T>` | Every property optional | Update payloads |
| `Required<T>` | Every property required | Config after defaults are applied |
| `Readonly<T>` | Shallow readonly | State and props |
| `Pick<T, K>` | Only keys K | A card that needs three fields |
| `Omit<T, K>` | Everything except K | Create payload without `id` |
| `Record<K, V>` | Keys K with values V | Lookup maps |
| `Exclude<T, U>` / `Extract<T, U>` | Filter a union | Removing one status |
| `NonNullable<T>` | Without null and undefined | After a check |
| `ReturnType<F>` / `Parameters<F>` | Parts of a function type | Wrapping functions |
| `Awaited<T>` | The unwrapped promise value | Async results |

```
type User = { id: string; name: string; email: string; role: 'admin' | 'user' };

type NewUser   = Omit<User, 'id'>;
type UserPatch = Partial<NewUser>;
type UserCard  = Pick<User, 'id' | 'name'>;
type ByRole    = Record<User['role'], User[]>;
type Loaded    = Awaited<ReturnType<typeof fetchUser>>;
```

### Omit has two traps

It doesn't check that the key exists, so a typo passes silently. It also flattens unions, keeping only the properties all members share.

```
type StrictOmit<T, K extends keyof T> = Omit<T, K>;
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
```

### Challenges worth practicing

```
// 1. Deep partial
type DeepPartial<T> =
  T extends (...args: any[]) => any ? T :
  T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

// 2. Make only some keys optional
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// 3. Require at least one of the keys
type AtLeastOne<T> = { [K in keyof T]: Required<Pick<T, K>> & Partial<Omit<T, K>> }[keyof T];

// 4. Either one prop or the other, never both
type Either =
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never };
```

Number 4 is the practical one. It lets a Button component be a link or an action, and rejects both at once.
#pit
Omit with a typo :: `Omit<User, 'emial'>` compiles and removes nothing. Use a strict version.
Omit on a union :: The members collapse into their common properties. Use the distributive version.
Partial for update endpoints :: `Partial` also allows `{}`, so validate that at least one field was sent.
Long chains of utilities :: `Omit<Partial<Pick<…>>>` is hard to read in errors. Name the steps.
#iq
Which utility types do you use most? :: `Pick` and `Omit` to derive view and payload types from one entity, `Partial` for patches, `Record` for lookup maps, and `ReturnType` with `Awaited` to take types from functions. The aim is one source of truth.
Implement Omit. :: `type MyOmit<T, K extends PropertyKey> = Pick<T, Exclude<keyof T, K>>`. Take all keys, exclude K, then pick the rest.
How do you type props where either href or onClick is required, but not both? :: A union in which each member marks the other prop as optional `never`: `{ href: string; onClick?: never } | { onClick: () => void; href?: never }`.
How would you write DeepReadonly? :: `type DeepReadonly<T> = T extends (...a: any[]) => any ? T : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T`. Functions are returned unchanged and objects recurse.
#take
- Derive variants from one entity type.
- `Omit` is `Pick` plus `Exclude`, and it doesn't catch typos.
- `Partial` and `Readonly` are shallow.
- Optional `never` props express "one or the other".
- Name intermediate types so errors stay readable.
#check
Omit<T, K> is equivalent to… || Partial<Pick<T, K>> || *Pick<T, Exclude<keyof T, K>> || Extract<T, K> || Record<K, T> :: Exclude removes the keys, then Pick keeps the rest.
What does Omit<User, 'emial'> do? || Fails to compile || Removes email || *Compiles and removes nothing || Returns never :: Omit's key parameter isn't limited to keyof T.
#cards
Omit, implemented :: `Pick<T, Exclude<keyof T, K>>`
Type of an async function's resolved value :: `Awaited<ReturnType<typeof fn>>`
Make a prop forbidden :: `prop?: never`
Make some keys optional :: `Omit<T, K> & Partial<Pick<T, K>>`

@@ ts-boundaries | Safe boundaries: validation, satisfies and branded types
#why
Most production type errors come from data the compiler never saw: API responses, URL parameters, localStorage, environment variables. Seniors are expected to explain where types can be trusted and where they have to be earned.
#model
Your app is a **country with border control**. Inside, people carry valid papers and nobody is stopped. At the border (network, storage, URL, forms), every traveller is checked once. If you wave people through with `as`, the papers inside mean nothing.
#body
### Parse at the edge

```
import { z } from 'zod';

const User = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number().optional(),
});
type User = z.infer<typeof User>;        // the type comes from the schema

async function getUser(id: string): Promise<User> {
  const res = await fetch('/api/users/' + encodeURIComponent(id));
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return User.parse(await res.json());   // throws a clear error if the shape is wrong
}
```

Valibot, ArkType and others do the same job. If you control the API, generating types from OpenAPI or GraphQL, or sharing them with tRPC, keeps both sides in step.

### satisfies, annotation or as

| | Checks the value | Keeps the precise type |
|---|---|---|
| `const x: T = v` | Yes | No, x is typed as T |
| `v as T` | Barely | No, it becomes T |
| `v satisfies T` | Yes | Yes |

```
type Colour = string | { r: number; g: number; b: number };

const palette = {
  primary: '#4f46e5',
  danger: { r: 201, g: 42, b: 42 },
} satisfies Record<string, Colour>;

palette.primary.toUpperCase();   // fine: still known to be a string
palette.sucess;                  // Error: the typo is caught
```

### Branded types

Structural typing treats all strings alike. A brand makes some of them distinct.

```
type UserId  = string & { readonly __brand: 'UserId' };
type OrderId = string & { readonly __brand: 'OrderId' };

const toUserId = (s: string) => s as UserId;   // the one place a cast is allowed
declare function loadUser(id: UserId): void;

loadUser('123');                 // Error
loadUser(toUserId('123'));       // fine
```

The brand exists only in the type system. Use it for ids, money in minor units and sanitised HTML.

### Errors are unknown

```
try { await save(); }
catch (e) {
  const message = e instanceof Error ? e.message : String(e);
}
```

Anything can be thrown, so `strict` types `e` as `unknown`. For expected failures, returning a result union (`{ ok: true, value } | { ok: false, error }`) makes callers handle them.
#pit
Casting API data :: `await res.json() as User` moves the crash from the boundary to some unrelated component.
Validating everywhere :: Parse once at the edge. Checking again in every layer is noise.
Non-null assertions (!) :: `user!.name` is a cast. Narrow, return early or throw with a message.
Trusting env variables :: `process.env.X` is `string | undefined`. Validate them all once at startup.
#iq
How do you type API responses safely? :: Treat the response as `unknown` and validate it at the boundary with a schema, deriving the static type with `z.infer`. Or generate types from OpenAPI or GraphQL, and still validate where the server isn't under your control.
What does satisfies do that an annotation doesn't? :: It checks that a value matches a type without changing the value's inferred type. You get error checking and keep the precise literals and known keys, which suits config objects, route maps and themes.
What is a branded type? :: A primitive intersected with a fake unique property, so two strings with different meanings aren't interchangeable. It costs nothing at runtime, and values are created through one function that validates or casts.
Why is the catch variable unknown? :: JavaScript can throw anything, not only Error objects. `unknown` makes you check with `instanceof Error` before reading `message`.
#take
- Validate at the boundary, trust inside.
- Derive the type from the schema, not the reverse.
- `satisfies` checks a value while keeping its precise type.
- Brands stop you mixing up ids.
- Treat `as` and `!` as places where the compiler stopped helping.
#check
Which keeps the literal type while checking the shape? || const x: T = v || v as T || *v satisfies T || <T>v :: satisfies checks but doesn't change the inferred type.
Where should external data be validated? || In every component || *Once, where it enters the app || Never, types are enough || Only in tests :: Parse at the edge, then trust the type inside.
#cards
Type from a zod schema :: `z.infer<typeof Schema>`
Check a value but keep its precise type :: `satisfies`
Stop UserId and OrderId mixing :: Branded types
Type of e in catch (strict) :: `unknown`
#play A tiny schema validator
// The idea behind zod: a schema is a function that checks and returns.
const str = v => { if (typeof v !== 'string') throw new Error('expected string, got ' + typeof v); return v; };
const num = v => { if (typeof v !== 'number') throw new Error('expected number, got ' + typeof v); return v; };
const obj = shape => v => {
  if (typeof v !== 'object' || v === null) throw new Error('expected object');
  const out = {};
  for (const k in shape) {
    try { out[k] = shape[k](v[k]); } catch (e) { throw new Error(k + ': ' + e.message); }
  }
  return out;   // unknown keys are dropped
};

const User = obj({ name: str, age: num });
console.log(User({ name: 'Asha', age: 30, extra: true }));
try { User({ name: 'Asha', age: '30' }); } catch (e) { console.error(e.message); }

@@ ts-config | tsconfig, strict mode and declaration files
#why
Leads set up the compiler for the whole team. Interviewers ask what `strict` includes, why an import fails to resolve, and how to type a JavaScript library with no types.
#model
`tsconfig.json` is the **rulebook for the inspector**: how strict to be, which files are in scope, what environment the code runs in, and how to find imported modules. Most "cannot find module" errors mean the rulebook describes a different environment from the one you run.
#body
A good starting point for an app built with Vite:

```
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

### What strict turns on

| Flag | Catches |
|---|---|
| `strictNullChecks` | Using a value that may be null or undefined |
| `noImplicitAny` | Parameters that silently become `any` |
| `strictFunctionTypes` | Unsafe callback parameters |
| `strictPropertyInitialization` | Class fields that are never set |
| `useUnknownInCatchVariables` | Assuming a caught value is an Error |

`noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are **not** part of `strict`. The first is worth adding to new projects.

### Options people mix up

- `target` decides which syntax is emitted. `lib` decides which APIs the checker believes exist. Neither adds polyfills.
- `moduleResolution: "bundler"` suits Vite and Next.js. Use `"nodenext"` for code that Node runs directly, where relative imports need file extensions.
- `isolatedModules` warns about code that can't be transpiled one file at a time.
- `paths` aliases are only for the checker. Your bundler and test runner need the same alias.
- `skipLibCheck` skips checking `.d.ts` files. It's faster, and nearly everyone uses it.

### Declaration files

A `.d.ts` file holds types with no implementation. Types come from the package itself, from `@types/…`, or from you:

```
// src/types/legacy-chart.d.ts
declare module 'legacy-chart' {
  export function draw(el: HTMLElement, data: number[]): void;
}

// src/types/assets.d.ts
declare module '*.svg' {
  const url: string;
  export default url;
}
```

### Bigger repositories

Project references (`composite: true` and `tsc --build`) split a monorepo into parts that are checked incrementally.

### Version notes

TypeScript 6 made `strict` the default and deprecated older settings, including the `es5` target. TypeScript 7 turns those deprecations into errors, so upgrade to 6 first and fix the warnings. Version 7.0 also shipped without a stable programmatic API, so check that your lint and framework tools support it before switching.
#pit
Turning strict on in one go for a big codebase :: Thousands of errors get silenced with `any`. Enable flags one at a time.
Expecting lib to polyfill :: Adding ES2023 to `lib` hides the error but doesn't add `toSorted` to old browsers.
An alias only in tsconfig :: The editor is happy and the build fails. Configure the bundler and test runner too.
A global .d.ts with a top-level import :: The import turns the file into a module, so its declarations stop being global. Wrap them in `declare global`.
#iq
What does strict include, and would you add more? :: A group of flags, most importantly `strictNullChecks`, `noImplicitAny` and `strictFunctionTypes`. On new projects I add `noUncheckedIndexedAccess`, because array and record access is the most common remaining hole.
target vs lib? :: `target` controls the syntax of the emitted JavaScript and sets a default `lib`. `lib` tells the checker which built-in APIs exist. Neither adds polyfills.
How do you use a library with no types? :: Look for an `@types` package first. Otherwise write a small `declare module` file covering only the functions you use, and improve it over time.
How would you migrate a large JavaScript codebase? :: Turn on `allowJs` so files can be mixed, add `tsc --noEmit` to CI, convert leaf modules and shared utilities first, type the API boundary, then enable strict flags one by one. Track the number of `any` and `@ts-expect-error` uses so it keeps falling.
#take
- Start with `strict` plus `noUncheckedIndexedAccess`.
- `target` is syntax and `lib` is known APIs. Neither polyfills.
- Use `bundler` resolution for bundled apps and `nodenext` for Node.
- Path aliases must also exist in the bundler and test runner.
- Migrate gradually, starting with leaf modules.
#check
Which flag is NOT included in strict? || strictNullChecks || noImplicitAny || *noUncheckedIndexedAccess || strictFunctionTypes :: You have to enable it separately.
Adding "ES2023" to lib… || Polyfills new methods || *Only tells the checker those APIs exist || Changes the emitted syntax || Upgrades the browser :: lib affects type checking only.
#cards
Most valuable flag outside strict :: `noUncheckedIndexedAccess`
Resolution mode for Vite apps :: `"moduleResolution": "bundler"`
Type an untyped package :: `declare module 'name' { … }`
paths aliases also need… :: Matching bundler and test runner config

@@ ts-practice | TypeScript interview practice
#why
TypeScript rounds usually follow a pattern: explain a concept, spot what's wrong in a snippet, then type a small function. Practicing that pattern aloud matters more than memorising rare features.
#model
Treat each question as **finding the missing link**. Somewhere the code knows something the types don't say. Your job is to state that link with a union, a generic or a guard, and not to silence the error.
#body
### 1. What's wrong here?

```
function getLabel(state: { loading: boolean; error?: string; data?: string[] }) {
  if (state.loading) return 'Loading';
  if (state.error) return state.error;
  return state.data!.join(', ');
}
```

The `!` hides a possible crash, because the type allows "not loading, no error, no data". Use a discriminated union and the `!` isn't needed.

### 2. Type this event emitter

```
type Events = { login: { userId: string }; logout: undefined };

class Emitter<E extends Record<string, unknown>> {
  private handlers: { [K in keyof E]?: Array<(payload: E[K]) => void> } = {};

  on<K extends keyof E>(name: K, fn: (payload: E[K]) => void) {
    (this.handlers[name] ??= []).push(fn);
  }
  emit<K extends keyof E>(name: K, payload: E[K]) {
    this.handlers[name]?.forEach(fn => fn(payload));
  }
}

const bus = new Emitter<Events>();
bus.on('login', p => p.userId);         // p is { userId: string }
bus.emit('login', { userId: 1 });       // Error: number is not assignable to string
```

One map of events gives you autocompletion and payload checking in both methods.

### 3. Type a reducer

```
type Action =
  | { type: 'add'; text: string }
  | { type: 'toggle'; id: number }
  | { type: 'clear' };

function reducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case 'add':    return [...state, { id: Date.now(), text: action.text, done: false }];
    case 'toggle': return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case 'clear':  return [];
  }
}
```

With no default branch and an explicit return type, forgetting a case is a compile error.

### 4. Type a debounce

```
function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
const search = debounce((q: string, page: number) => {}, 300);
search('react', 1);      // parameters are preserved
```

`ReturnType<typeof setTimeout>` works in both browsers and Node, where the return types differ.

### How to answer aloud

1. Say what the code knows that the types don't.
2. Choose the simplest tool: annotation, then union, then generic, then conditional.
3. Show one call that should pass and one that should fail.
4. Mention the runtime side if data comes from outside.
#pit
Silencing instead of modelling :: Adding `as` or `!` in an interview suggests you don't see the actual problem.
Jumping to advanced types :: A union often beats a conditional type. Start simple.
Not showing a failing call :: Types are only useful if wrong code is rejected. Demonstrate it.
Forgetting runtime validation :: Mention it whenever the data comes from an API.
#iq
How do you type a debounce function so that parameters are preserved? :: Make the argument list generic: `<A extends unknown[]>(fn: (...args: A) => void, ms: number) => (...args: A) => void`. TypeScript infers the tuple A from the function you pass.
How do you type an event emitter? :: Use a map type from event name to payload, then methods generic over `K extends keyof Events` with the payload typed as `Events[K]`.
Your teammate uses any everywhere to move fast. What do you do? :: Find out which types are painful, because it's often the API layer. Fix that with generated or schema types, add the `no-explicit-any` lint rule as a warning, suggest `unknown` for the unclear cases, and show a real bug the types would have caught.
What are TypeScript's downsides? :: Setup and learning cost, types that lag behind the library, compile time on large repositories, and false confidence about runtime data. On a small throwaway script it may not be worth it.
#take
- State what the code knows and the types don't.
- Use the simplest tool that expresses it.
- Show a call that passes and one that fails.
- Generic argument tuples preserve function parameters.
- Mention runtime validation for external data.
#check
Best way to keep a wrapped function's parameters? || any[] || Function || *A generic tuple: A extends unknown[] || Overloads for each case :: The tuple is inferred from the function you pass.
A reducer has a return type and no default branch. A new action is added. What happens? || Nothing || *A compile error, because a path returns undefined || A runtime type error || It returns any :: The function no longer returns in every case.
#cards
Type for a timer id :: `ReturnType<typeof setTimeout>`
Preserve parameters in a wrapper :: `<A extends unknown[]>(fn: (...a: A) => void)`
Typed emitter key idea :: `K extends keyof Events`, payload `Events[K]`
Order of tools :: Annotation, union, generic, conditional
