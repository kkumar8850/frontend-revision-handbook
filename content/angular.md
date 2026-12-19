@@ ng-basics | Components, templates and data binding
#why
Angular interviews usually open here: what a component is made of, the four kinds of binding and the built-in control flow. If you can explain current syntax and recognise the older `*ngIf` style, you sound like someone who works with Angular today.
#model
A component is a **shop**: the class is the stockroom, the template is the shop window. Property binding puts goods in the window, event binding carries customers' requests to the back. The customer never walks into the stockroom.
#body
A component is a TypeScript class with a template. Components are **standalone** by default since Angular 19, so each one lists what its template uses in `imports`.

```
import { Component, computed, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe],
  template: `
    <h2>Cart ({{ items().length }})</h2>
    @for (item of items(); track item.id) {
      <p>{{ item.name }}: {{ item.price | currency: 'INR' }}</p>
    } @empty {
      <p>Your cart is empty.</p>
    }
    @if (total() > 999) {
      <p>Free delivery</p>
    } @else {
      <p>Add {{ 1000 - total() | currency: 'INR' }} more for free delivery</p>
    }
    <button type="button" [disabled]="!items().length" (click)="clear()">Clear</button>
  `,
})
export class Cart {
  items = signal([{ id: 1, name: 'Keyboard', price: 899 }]);
  total = computed(() => this.items().reduce((sum, i) => sum + i.price, 0));
  clear() {
    this.items.set([]);
  }
}
```

### The four bindings

| Binding | Syntax | Direction |
|---|---|---|
| Interpolation | `{{ name() }}` | Class to template |
| Property | `[disabled]="busy()"` | Class to template |
| Event | `(click)="save()"` | Template to class |
| Two-way | `[(ngModel)]="name"` | Both |

`[(x)]` is short for `[x]` plus `(xChange)`. `[value]` sets a DOM **property**. Use `[attr.aria-label]` when only an HTML **attribute** exists.

### Control flow blocks

- `@if`, `@else if` and `@else` replaced `*ngIf`.
- `@for` replaced `*ngFor`, and `track` is required. It tells Angular which DOM node belongs to which item, like a React key.
- `@switch` replaced `ngSwitch`.
- `@let total = price() * qty();` names a value inside the template.

`*ngIf`, `*ngFor` and `ngSwitch` still work, but they have been deprecated since Angular 20.
#pit
Forgetting imports :: A standalone component must import every component, directive and pipe its template uses. Otherwise you get "is not a known element".
Reading a signal without calling it :: `@if (loading)` is always true because `loading` is a function. Write `loading()`.
Tracking by index for data that moves :: `track $index` reuses the wrong DOM nodes after a sort or delete. Track a stable id.
Heavy work in a template method :: A method in a template runs on every check of that component. Use `computed` or a pure pipe.
#iq
What is a component in Angular? :: A class with the `@Component` decorator that pairs state and behaviour with a template and styles. The selector says where it renders, and `imports` lists what the template can use. An application is a tree of components.
What types of data binding does Angular have? :: Interpolation and property binding send data from the class to the view, event binding sends events from the view to the class, and two-way binding combines the two with `[( )]`.
Property binding vs attribute binding? :: `[value]` sets a property on the DOM object, which can change over time. `[attr.colspan]` sets the HTML attribute. Use attribute binding for ARIA, SVG and other attributes that have no matching property.
What does `track` do in `@for`? :: It gives each item an identity. When the list changes, Angular moves, adds or removes only the matching DOM nodes instead of rebuilding them. That keeps focus and input state, and it's faster.
What is a standalone component? :: A component that declares its own dependencies in `imports` instead of belonging to an NgModule. It has been the default since Angular 19, so you no longer write `standalone: true`.
How do `@if` and `[hidden]` differ? :: `@if` creates and destroys the DOM and any components inside it. `[hidden]` keeps them alive and only hides them. Use `@if` for things rarely shown, and hiding when you toggle often or must keep state.
#take
- A component is a class, a template and a list of imports.
- Data flows out through property binding and comes back through events.
- Use `@if`, `@for` and `@switch`. The star syntax is deprecated.
- `track` needs a stable id.
- Call signals in templates: `name()`.
#check
A template has @if (isAdmin) where isAdmin is a signal. What happens? || It works || *The block always shows || A runtime error || It never shows :: Without the call you test the function itself, which is truthy.
Which syntax sets aria-label from the class? || [ariaText] || (aria-label) || *[attr.aria-label] || {{ aria-label }} :: Attribute binding uses the attr prefix.
#cards
[(x)] is short for… :: `[x]` plus `(xChange)`
Required part of @for :: `track`, with a stable id
Default since Angular 19 :: Standalone components

@@ ng-comm | Inputs, outputs and content projection
#why
"How do components talk to each other?" comes up in almost every Angular round. The strong answer picks a tool by relationship: parent and child, distant components, or a wrapper that doesn't know its content.
#model
Inputs are **letters delivered to the child**, outputs are the **bell the child rings**, and content projection is a **picture frame**: the frame decides the border, the parent decides the picture.
#body
```
import { Component, input, model, output } from '@angular/core';

@Component({
  selector: 'app-rating',
  template: `
    <p>{{ label() }}</p>
    @for (star of [1, 2, 3, 4, 5]; track star) {
      <button type="button" [attr.aria-pressed]="star <= value()" (click)="pick(star)">{{ star }}</button>
    }
  `,
})
export class Rating {
  label = input.required<string>();   // the parent must pass it
  readonlyMode = input(false);        // optional, with a default
  value = model(0);                   // two-way: [(value)]
  rated = output<number>();           // an event for the parent

  pick(star: number) {
    if (this.readonlyMode()) return;
    this.value.set(star);
    this.rated.emit(star);
  }
}
```

The parent writes:

```
<app-rating label="Delivery" [(value)]="delivery" (rated)="log($event)" />
```

`input()` returns a **read-only signal**, so a `computed` can depend on it. The decorator versions, `@Input()` and `@Output()`, are still supported and you'll see them in most existing code.

### Choosing a way to communicate

| Relationship | Use |
|---|---|
| Parent to child | `input()` |
| Child to parent | `output()` |
| A control whose value both sides own | `model()` |
| Parent calls a child method | `viewChild()` |
| Siblings or distant components | A shared service holding signals |
| Data in the URL | Router params and query params |

### Content projection

```
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `
    <header><ng-content select="[card-title]" /></header>
    <section><ng-content>Nothing here yet</ng-content></section>
  `,
})
export class Card {}
```

`select` picks matching content, and the plain slot takes the rest. Text inside `ng-content` is the fallback. Projected content belongs to the **parent**: its bindings use the parent's data, and it's created even if the card never shows it. To create it lazily, pass an `ng-template`.

`viewChild()` finds something in the component's own template. `contentChild()` finds something that was projected in.
#pit
Writing to an input :: Inputs are read-only. Copy into a `linkedSignal` for an editable version, or use `model()`.
Emitting DOM event names :: An output called `click` or `change` collides with the native event and can fire twice. Name outputs after what happened: `saved`, `rated`.
Reading `viewChild` too early :: It's undefined until the view has been created. Read it in `afterNextRender`, in an effect or in an event handler.
Passing data through five levels :: When middle components only forward an input, move the state to a service.
#iq
How do components communicate in Angular? :: Parents pass data with inputs, and children notify with outputs. `model()` covers two-way values. Distant components share a service that holds signals or observables, and the router carries state that belongs in the URL.
`input()` vs `@Input()`? :: `input()` is a signal: read-only, typed, usable in `computed` and `effect`, and it can be required. `@Input()` is a plain property, so reacting to changes needs `ngOnChanges` or a setter. Both work, and new code should prefer `input()`.
What is content projection? :: A component renders markup its parent placed between its tags, using `ng-content`. It's how you build cards, dialogs and tabs that don't need to know their content.
`viewChild` vs `contentChild`? :: `viewChild` queries the component's own template. `contentChild` queries content projected by the parent. Both return signals.
How would you make a component work with `[(value)]`? :: Declare `value = model(0)`. Angular then provides the `value` input and the `valueChange` output that two-way binding needs.
How do you share state between siblings? :: Lift it to the common parent if they're close. Otherwise put it in an injectable service with private writable signals and public read-only ones.
#take
- Data goes down through inputs and events come up through outputs.
- `input()` gives you a read-only signal.
- `model()` is for values both sides can change.
- Projected content belongs to the parent.
- Use a service when components aren't parent and child.
#check
A child needs its own editable copy of an input that resets when the input changes. Use… || effect that copies it || *linkedSignal || model || viewChild :: linkedSignal is writable and recalculates when its source changes.
Where are the bindings inside projected content evaluated? || In the child || *In the parent || In ng-content || In the root :: The parent's template declared them.
#cards
Required signal input :: `input.required<string>()`
Two-way binding on your own component :: `model()`
Query for projected content :: `contentChild()`

@@ ng-directives | Directives and pipes
#why
Interviewers ask you to write a small directive or pipe because it's short and shows whether you understand host elements, pure functions and when Angular re-runs your code.
#model
A directive is a **sticker** that gives an existing element a new ability. A pipe is a **lens**: the data behind it doesn't change, only how you see it.
#body
A component is a directive with a template. The other kinds are **attribute** directives, which change an element, and **structural** directives, which add or remove DOM.

```
import { Directive, ElementRef, inject, input, output } from '@angular/core';

@Directive({
  selector: '[appClickOutside]',
  host: { '(document:click)': 'onClick($event)' },
})
export class ClickOutside {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  enabled = input(true);
  appClickOutside = output<void>();

  onClick(event: Event) {
    const inside = this.el.nativeElement.contains(event.target as Node);
    if (this.enabled() && !inside) this.appClickOutside.emit();
  }
}
```

Usage: `<div class="menu" (appClickOutside)="close()">`. The `host` object is the recommended way to bind to the host element. It replaces `@HostListener` and `@HostBinding`.

### Pipes

```
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  transform(value: Date, now = Date.now()): string {
    const minutes = Math.floor((now - value.getTime()) / 60_000);
    if (minutes < 1) return 'just now';
    return minutes < 60 ? `${minutes} min ago` : `${Math.floor(minutes / 60)} h ago`;
  }
}
```

### Pure and impure pipes

| | Pure (default) | Impure (`pure: false`) |
|---|---|---|
| Runs | Only when an argument changes | Every time the view is checked |
| Change test | By reference for objects and arrays | None |
| Use for | Formatting | Rarely. `async` is the well-known one |

The `async` pipe subscribes to an observable or promise, returns the latest value, marks the component for checking and **unsubscribes** when the component is destroyed.

### Reusing behaviour

`hostDirectives` applies directives to a component from the inside, so a menu button can include tooltip and focus behaviour without inheritance.
#pit
Mutating an array and expecting a pure pipe to notice :: `items.push(x)` keeps the same reference, so the pipe doesn't re-run. Create a new array.
Filtering or sorting with an impure pipe :: It runs on every check. Use a `computed` signal.
Touching `nativeElement` everywhere :: Prefer host bindings. Direct DOM access breaks on the server and can skip sanitisation.
Building a structural directive for a simple condition :: `@if` already covers it.
#iq
What kinds of directives are there? :: Components, which have a template; attribute directives, which change an element's look or behaviour; and structural directives, which add or remove DOM using a template.
Pure vs impure pipes? :: A pure pipe runs only when its input value or reference changes. An impure pipe runs whenever the view is checked. Pure is the default and the right choice almost always.
What does the `async` pipe do for you? :: It subscribes, unwraps the latest value, triggers a check when a new value arrives and unsubscribes on destroy. That removes the most common source of leaks.
Pipe vs method in a template? :: A method runs on every check of the component. A pure pipe runs only when its arguments change, so its result is reused.
Pipe vs `computed`? :: `computed` suits values derived from a component's signals. A pipe suits formatting reused across many templates.
What does the star in `*ngIf` mean? :: It's shorthand. Angular wraps the element in an `ng-template` and passes it to the directive, which decides when to render it. The built-in blocks replaced the common cases.
#take
- A component is a directive with a template.
- Use `host` for host bindings and listeners.
- Pipes are pure by default and compare by reference.
- The `async` pipe unsubscribes for you.
- Derive lists with `computed`, not impure pipes.
#check
A pure pipe receives an array and you call items.push(). The output… || Updates at once || *Doesn't update || Throws || Updates after a timeout :: The reference hasn't changed.
Which pipe in Angular is impure and worth it? || date || currency || *async || slice :: It must report new values arriving over time.
#cards
A component is a directive with… :: A template
Pure pipe re-runs when… :: An argument's value or reference changes
Modern replacement for @HostListener :: The `host` object

@@ ng-lifecycle | Lifecycle hooks
#why
"Constructor or `ngOnInit`?" is one of the most asked Angular questions. Behind it is a practical skill: knowing when inputs, the DOM and child components are ready.
#model
Think of **moving into a flat**. The constructor is signing the lease: you own the place, but it's empty. `ngOnInit` is when the boxes (inputs) arrive. After the view renders, the furniture is in place and can be measured. `DestroyRef` is the checklist for moving out.
#body
| Order | Hook | Runs | Typical use |
|---|---|---|---|
| 1 | constructor | Once | `inject()`, create signals and effects |
| 2 | `ngOnChanges` | Before init, then when an input changes | Compare old and new inputs |
| 3 | `ngOnInit` | Once, inputs are set | Start work that needs inputs |
| 4 | `ngDoCheck` | Every check | Rare custom checks |
| 5 | `ngAfterContentInit` | Once | Projected content is ready |
| 6 | `ngAfterViewInit` | Once | The component's view is ready |
| 7 | `ngOnDestroy` | Once | Clean up |

`ngAfterContentChecked` and `ngAfterViewChecked` run after every check, so keep them almost empty.

### Render callbacks

```
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `<div #box>Width: {{ width() }}px</div>`,
})
export class Panel {
  private box = viewChild.required<ElementRef<HTMLElement>>('box');
  width = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(([entry]) => this.width.set(Math.round(entry.contentRect.width)));
      observer.observe(this.box().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
```

`afterNextRender` runs once after the next render, and `afterEveryRender` after each one. Neither runs on the server, so they're the safe place for browser-only code such as chart libraries.

### What signals replaced

- `ngOnChanges` to recalculate something: a `computed` over `input()`.
- `ngOnChanges` to start a request: `httpResource`, which re-runs when its signals change.
- `ngOnDestroy` with a list of subscriptions: `takeUntilDestroyed()`.
#pit
Reading a required input in the constructor :: Inputs aren't set yet, so you get an error. Read them in a `computed`, an effect or `ngOnInit`.
Changing state in `ngAfterViewInit` :: In development you can get ExpressionChangedAfterItHasBeenChecked, because the view was already checked. Use a signal, or derive the value earlier.
Browser code in `ngOnInit` with SSR :: `ngOnInit` also runs on the server, where `window` doesn't exist. Use `afterNextRender`.
Expecting `ngOnChanges` after mutating an object :: Angular compares references. Pass a new object.
#iq
Constructor vs `ngOnInit`? :: The constructor is plain TypeScript: use it for `inject()` and field setup. `ngOnInit` runs after Angular has set the inputs, so work that depends on inputs goes there. With signal inputs, much of that work moves into `computed` or a resource.
In what order do the hooks run? :: Constructor, `ngOnChanges`, `ngOnInit`, `ngDoCheck`, the content hooks, the view hooks, and `ngOnDestroy` at the end. Children finish their view hooks before the parent's `ngAfterViewInit`.
When does `ngOnChanges` run? :: Before `ngOnInit` if the component has bound inputs, and again whenever the parent passes a new value or reference. It doesn't run for changes inside an object.
What is `DestroyRef`? :: An injectable that lets you register cleanup next to the code that needs it. It also works in services and helper functions, which `ngOnDestroy` on a component doesn't.
`afterNextRender` vs `ngAfterViewInit`? :: `ngAfterViewInit` runs during change detection and on the server too. `afterNextRender` runs after the whole application has rendered and only in the browser, so it's right for measuring and third-party DOM libraries.
How do you prevent memory leaks in a component? :: Use `takeUntilDestroyed`, the `async` pipe or `toSignal` for streams, and register timers, observers and listeners with `DestroyRef`.
#take
- Inputs are ready in `ngOnInit`, not in the constructor.
- The view is ready after it renders. Use `afterNextRender` for DOM work.
- `DestroyRef` keeps cleanup next to setup.
- Signals replace many uses of `ngOnChanges`.
- Render callbacks don't run on the server.
#check
Where should you create a chart that needs a canvas element, in an app with SSR? || constructor || ngOnInit || *afterNextRender || ngDoCheck :: It runs only in the browser, after the element exists.
The parent mutates a property on an object it passes as an input. ngOnChanges… || runs once || runs twice || *doesn't run || throws :: The reference is the same.
#cards
First hook where inputs are available :: `ngOnChanges`, then `ngOnInit`
Cleanup outside ngOnDestroy :: `inject(DestroyRef).onDestroy(fn)`
Browser-only render hook :: `afterNextRender`

@@ ng-signals | Signals, computed and effect | viz=ngsignals
#why
Signals are the centre of modern Angular: inputs, forms, resources and change detection all build on them. Expect "signals vs observables" and a question about misusing `effect`.
#model
A spreadsheet. A signal is a **cell you type into**, `computed` is a **formula cell**, and `effect` is the **printer** connected to the sheet. Formulas update by themselves. You don't use the printer to calculate other cells.
#body
```
import { computed, effect, linkedSignal, signal } from '@angular/core';

const price = signal(500);
const qty = signal(2);
const total = computed(() => price() * qty());   // lazy and cached

qty.set(3);
price.update(p => p + 100);
total();   // 1800
```

### How tracking works

While a `computed` or `effect` runs, every signal it **reads** is recorded as a dependency. Dependencies are collected again on each run, so a signal behind a branch that didn't run isn't tracked. When a dependency changes, dependants are marked stale. A `computed` recalculates only when someone reads it.

### Four tools

| Tool | Writable | Use for |
|---|---|---|
| `signal` | Yes | State you own |
| `computed` | No | Anything you can calculate |
| `linkedSignal` | Yes | State that resets when something else changes |
| `effect` | Not applicable | Talking to things outside Angular |

`linkedSignal` covers a common case: a selected option that must reset when the list changes, but that the user can also change.

```
options = input.required<Option[]>();
selected = linkedSignal(() => this.options()[0]);
```

### Using effect well

Effects run **after** your code, as part of Angular's scheduling, not at the moment you call `set`. Good uses are saving to localStorage, analytics, and driving a canvas or a chart library. `onCleanup` cancels the previous run's work.

If an effect only sets another signal, use `computed` or `linkedSignal`.

### Equality

Signals compare with `Object.is`. Setting the same reference does nothing, so mutating an array and setting it back won't update the view. Create a new array: `items.update(list => [...list, item])`.

### Signals and observables

| | Signal | Observable |
|---|---|---|
| Has a current value | Always | Not necessarily |
| Best for | State | Events over time |
| Cancel, debounce, retry | Little built in | Operators |
| Cleanup | Automatic | Unsubscribe |

`toSignal()` and `toObservable()` from `@angular/core/rxjs-interop` convert between them.
#play Build a tiny signal library
let active = null;

function signal(value) {
  const subs = new Set();
  const read = () => { if (active) { subs.add(active); active.deps.add(subs); } return value; };
  read.set = next => {
    if (Object.is(next, value)) return;
    value = next;
    [...subs].forEach(s => s.notify());
  };
  read.update = fn => read.set(fn(value));
  return read;
}
function track(node, fn) {
  node.deps.forEach(d => d.delete(node)); node.deps.clear();
  const prev = active; active = node;
  try { return fn(); } finally { active = prev; }
}
function computed(fn) {
  const subs = new Set(); let value, stale = true;
  const node = { deps: new Set(), notify() { if (!stale) { stale = true; [...subs].forEach(s => s.notify()); } } };
  return () => {
    if (active) { subs.add(active); active.deps.add(subs); }
    if (stale) { value = track(node, fn); stale = false; }
    return value;
  };
}
function effect(fn) {
  let queued = false;
  const run = () => { queued = false; track(node, fn); };
  const node = { deps: new Set(), notify() { if (!queued) { queued = true; queueMicrotask(run); } } };
  run();
}

const price = signal(500), qty = signal(2);
const total = computed(() => { console.log('  calculating'); return price() * qty(); });

effect(() => console.log('total is', total()));
price.set(600);
qty.set(3);            // two writes, one effect run
console.log('writes done');
#playhtml
<p>The output is in the console.</p>
#pit
Copying state with `effect` :: It causes extra runs and can loop. If a value can be calculated, use `computed`.
Mutating in place :: `user().name = 'Asha'` changes the object without telling anyone. Use `update` with a new object.
Reading a signal after `await` in an effect :: Tracking stops at the first `await`. Read the signals you need before it.
Sharing a writable signal from a service :: Any component can change it. Expose `asReadonly()` and methods.
#iq
What is a signal? :: A value wrapper that knows who reads it. When it changes, Angular updates the computed values, effects and templates that depend on it and nothing else.
Signals vs observables? :: A signal always has a current value and suits state. An observable is a stream over time and suits events, cancellation, debouncing and combining. Most apps use both and convert with `toSignal` and `toObservable`.
When should you use `effect`? :: For side effects outside Angular's data flow: storage, logging, a chart library. Not for deriving state, where `computed` is simpler and never out of date.
Is `computed` lazy? :: Yes. It doesn't run until it's read, it caches the result, and it recalculates on the next read only if a dependency has changed.
What is `linkedSignal` for? :: Writable state with a source, such as a selection that resets when the options change. It avoids the effect that copies one signal into another.
What does `untracked` do? :: It reads a signal without adding a dependency. For example, an effect can log the current user whenever the cart changes without re-running when the user changes.
Why doesn't the view update after `items().push(x)`? :: The array reference is the same and `set` was never called, so nothing is notified. Use `items.update(list => [...list, x])`.
#take
- `signal` for state, `computed` for derived values, `effect` for the outside world.
- Dependencies are recorded by reading.
- `computed` is lazy and cached.
- Updates must create new references.
- Keep RxJS for events over time.
#check
A selected tab must go back to the first one whenever the tabs input changes, and the user can also change it. Use… || computed || effect with set || *linkedSignal || untracked :: It's writable and follows its source.
Three signals are set one after another in a click handler. An effect that reads all three runs… || three times || *once || never || on every read :: Effects are scheduled and run after the writes.
#cards
Cached, lazy, read-only derived value :: `computed`
Read without tracking :: `untracked(() => x())`
How signals compare values :: `Object.is`, so new references matter

@@ ng-cd | Change detection: OnPush and zoneless | viz=ngcd
#why
This is the deepest topic in most senior Angular interviews. You need three stories: how zone.js did it, what OnPush skips, and how a zoneless app knows when to update.
#model
**Checking flats for a water leak.** The old way: whenever anyone in the building does anything, the caretaker knocks on every door. OnPush: skip a flat unless someone there reported something. Signals: each flat has a sensor, and the caretaker goes straight to the one that beeped.
#body
Change detection compares each template's bindings with their last values and updates the DOM where they differ. The question is **when** it runs and **which** components it checks.

### What schedules it

| Setup | Runs after |
|---|---|
| With zone.js | Any async event: a click, timer or response, even if nothing changed |
| Zoneless | Angular is told about a change |

zone.js patches browser APIs such as `setTimeout` and `addEventListener` to know when something might have happened. Zoneless has been the default for new apps since Angular 21, and zone.js is no longer included.

In a zoneless app these schedule an update:

- Setting a signal that a template reads
- A listener in a template or on a host
- `markForCheck()`, which the `async` pipe calls
- Setting an input through `setInput`, or attaching a view

### What gets checked

| Strategy | The component is checked when |
|---|---|
| `Eager` | Change detection reaches it, every time |
| `OnPush` | An input changes, an event fires in its template, a signal it reads changes, or it's marked |

**OnPush is the default since Angular 22.** The check-always strategy, previously called `Default`, is now `Eager`, and the update adds it to existing components so their behaviour doesn't change.

When an OnPush component is marked, its ancestors are marked too, so Angular can reach it. A changed **signal** is more precise: Angular can refresh only the view that reads it, without checking the ancestors.

### The classic bug

```
import { Component } from '@angular/core';

@Component({ selector: 'app-timer', template: `{{ seconds }}` })
export class Timer {
  seconds = 0;
  constructor() {
    setInterval(() => this.seconds++, 1000);   // the view never updates
  }
}
```

Nothing told Angular about the change. With `seconds = signal(0)` and `seconds.update(s => s + 1)` it works, because writing the signal is the notification.
#pit
Plain fields changed in async code :: They work by luck with zone.js and fail with OnPush or zoneless. Use signals.
Mutating an object passed to an OnPush child :: The reference is the same, so the child is skipped.
Calling `detectChanges()` to fix things :: It hides the real problem, which is state Angular doesn't know about.
Expecting `NgZone.onStable` in a zoneless app :: It never emits. Use `afterNextRender`.
#iq
How does change detection work in Angular? :: Angular walks the component tree and compares each template binding with its last value, updating the DOM where it changed. With zone.js, any async event starts this. Without it, signals, template events and `markForCheck` do.
What does OnPush do? :: It skips a component and its subtree unless an input reference changed, an event happened in its template, a signal it reads changed, or it was marked for check. Since Angular 22 it's the default.
What is zone.js and why remove it? :: A library that patches async browser APIs so Angular knows when something may have changed. Removing it saves bundle size, avoids needless checks, gives cleaner stack traces and works better with native async code.
What does ExpressionChangedAfterItHasBeenChecked mean? :: In development Angular checks twice. If a binding gives a different value the second time, something changed state during the check, often a child changing its parent or a getter returning a new value. Move the change earlier or derive the value with `computed`.
`markForCheck` vs `detectChanges`? :: `markForCheck` marks the component and its ancestors for the next run. `detectChanges` checks this component and its children immediately. Prefer the first, or a signal.
How would you move an app to zoneless? :: Use OnPush and signals or the `async` pipe first, so nothing relies on zone.js. Then switch on `provideZonelessChangeDetection()` if your version doesn't default to it, remove zone.js from polyfills and tests, and replace `NgZone.onStable` style code.
Why might a third-party library fail to update the view? :: Its callbacks change plain fields, and Angular isn't notified. Write the result into a signal inside the callback.
#take
- Scheduling and checking are separate questions.
- Zoneless is the default since 21, OnPush since 22.
- Signals tell Angular exactly which view to refresh.
- OnPush compares input references.
- State that a template reads should be a signal.
#check
In a zoneless app, a setTimeout changes a plain class field used in the template. The view… || updates || *doesn't update || throws || updates twice :: Nothing notified Angular.
Which change does NOT get an OnPush child checked? || A new input reference || A click inside it || *Mutating the input object || A signal it reads changing :: The reference didn't change.
#cards
Default strategy since Angular 22 :: OnPush. The old behaviour is called `Eager`
What zone.js does :: Patches async APIs so Angular knows something may have changed
Cause of ExpressionChanged… :: State changed while Angular was checking

@@ ng-di | Dependency injection
#why
Dependency injection is what most separates Angular from React and Vue. Interviewers check that you know **where** an instance lives and how to swap it, not only that you can inject a service.
#model
Ordering from **room service**. You ask for tea and don't care who makes it. Your floor's kitchen is asked first, then the hotel's main kitchen. Put a different cook on one floor, and only the rooms there get different tea.
#body
```
import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export const API_URL = new InjectionToken<string>('API_URL');

interface Item { id: number; price: number }

@Injectable({ providedIn: 'root' })
export class CartStore {
  private http = inject(HttpClient);
  private url = inject(API_URL);
  private _items = signal<Item[]>([]);

  items = this._items.asReadonly();
  total = computed(() => this._items().reduce((sum, i) => sum + i.price, 0));

  add(item: Item) {
    this._items.update(list => [...list, item]);
    return this.http.post(`${this.url}/cart`, item);
  }
}
```

`providedIn: 'root'` creates one shared instance and removes the service from the bundle if nobody uses it. Angular 22 adds `@Service()`, a shorter way to write the same thing.

### Ways to provide a value

| Provider | Meaning |
|---|---|
| `{ provide: Logger, useClass: RemoteLogger }` | Create this class instead |
| `{ provide: API_URL, useValue: '/api' }` | Use this value |
| `{ provide: Cache, useFactory: createCache }` | Call this function, which can `inject()` |
| `{ provide: OldApi, useExisting: NewApi }` | Another name for the same instance |

Interfaces disappear at runtime, so they can't be tokens. That's what `InjectionToken` is for. `multi: true` collects many values under one token.

### The lookup

1. The **element injectors**: this component's `providers`, then its parents' up the tree.
2. The **environment injectors**: the lazy route's `providers`, then the application's.
3. Nothing found: NG0201, "No provider found".

So the same service can be one instance per application, per route or per component. Providing an `OrderForm` service on a component gives each copy of that component its own, destroyed with it.

### Injection context

`inject()` works only while Angular is creating something: in field initialisers, constructors, factories, functional guards and interceptors. In a click handler or after an `await`, it throws NG0203. Inject into a field first.
#pit
Adding a root service to a component's `providers` :: You get a second, separate instance, and state seems to disappear.
Calling `inject()` in an event handler :: There's no injection context. Store the dependency in a field.
Two services that inject each other :: Angular reports a circular dependency (NG0200). Move the shared part into a third service.
Forgetting that root services never reset :: After logout they still hold the previous user's data. Add a `reset()` method.
#iq
What is dependency injection, and why does Angular use it? :: A class asks for what it needs instead of creating it. Angular's injector supplies it. Classes stay loosely coupled, and you can replace a dependency by configuration or in a test.
What does `providedIn: 'root'` mean? :: One instance for the whole application, created on first use and removed from the bundle if unused. In Angular 22 `@Service()` is a shorter form.
How does hierarchical injection work? :: Angular looks in the component's own providers, then up through its parents, then in the route and application injectors. The first match wins, so providers closer to the component override those further away.
How do you get a separate service instance per component? :: List the service in that component's `providers`. It's created and destroyed with the component and shared with its children.
`inject()` vs constructor injection? :: They give the same result. `inject()` needs no constructor, keeps types simple with inheritance and works in functional guards, interceptors and reusable functions.
What is an InjectionToken? :: A token for something that isn't a class, such as a URL, a config object or an interface. It can have a default factory.
What do `optional`, `self`, `skipSelf` and `host` do? :: They limit the lookup. `optional` returns null instead of throwing, `self` looks only here, `skipSelf` starts at the parent, and `host` stops at the host component.
#take
- Classes ask for dependencies, and the injector provides them.
- Where you provide decides how many instances exist.
- The closest provider wins.
- Use `InjectionToken` for values and interfaces.
- `inject()` needs an injection context.
#check
Two copies of a form component must not share their draft. Provide DraftService… || in root || in the app config || *in the component's providers || as useValue :: Each component instance then gets its own.
Why can't a TypeScript interface be used as a provider token? || Interfaces are slow || *It doesn't exist at runtime || It needs a decorator || It can with strict mode :: Types are erased. Use an InjectionToken.
#cards
First place Angular looks for a provider :: The component's own element injector
Token for a non-class value :: `new InjectionToken<T>('name')`
NG0203 means… :: `inject()` was called outside an injection context

@@ ng-rxjs | RxJS that interviews ask about
#why
Signals took over state, but HttpClient, the router and thousands of existing apps use RxJS. The four flattening operators are the most common RxJS question, and a live search box is the usual exercise.
#model
New phone calls while you're already on one: `switchMap` **hangs up** and takes the new call. `concatMap` puts it **on hold**. `mergeMap` **talks to everyone at once**. `exhaustMap` **ignores it** until you finish.
#body
An observable is a function that can send many values over time. Nothing happens until someone subscribes.

### Choosing a flattening operator

| Operator | New value while one is running | Use for |
|---|---|---|
| `switchMap` | Cancels the old one | Search, loading by route id |
| `concatMap` | Waits its turn | Saves that must stay in order |
| `mergeMap` | Runs in parallel | Independent uploads |
| `exhaustMap` | Is ignored | Submit and login buttons |

### A search box

```
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, filter, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-search',
  imports: [ReactiveFormsModule],
  template: `
    <input type="search" aria-label="Search cities" [formControl]="query" />
    @for (city of results(); track city) { <p>{{ city }}</p> }
  `,
})
export class Search {
  private http = inject(HttpClient);
  query = new FormControl('', { nonNullable: true });

  results = toSignal(
    this.query.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(q => q.length > 1),
      switchMap(q =>
        this.http.get<string[]>('/api/cities', { params: { q } }).pipe(catchError(() => of([]))),
      ),
    ),
    { initialValue: [] },
  );
}
```

`catchError` sits **inside** `switchMap`. Outside, the first failure would end the whole stream, and the search box would stop working.

### Subjects

| Type | A new subscriber receives |
|---|---|
| `Subject` | Only what comes next |
| `BehaviorSubject` | The current value, then what comes next |
| `ReplaySubject(n)` | The last n values |

### Cold and hot

A **cold** observable starts again for each subscriber: two subscriptions to `http.get()` send two requests. A **hot** one shares a single source, like DOM events. `shareReplay({ bufferSize: 1, refCount: true })` shares one request and remembers the result.

### Cleaning up

Use the `async` pipe, `toSignal()` or `takeUntilDestroyed()`. An `http.get()` completes by itself, but its callback can still run after the component is gone.
#play Compare the four operators
const { interval, timer, take, map, switchMap, concatMap, mergeMap, exhaustMap } = rxjs;

// Try: switchMap, concatMap, mergeMap, exhaustMap
const operator = switchMap;

// Three clicks, 100 ms apart. Each request takes 250 ms.
const clicks = interval(100).pipe(take(3), map(i => 'request ' + (i + 1)));

const start = Date.now();
const at = () => String(Date.now() - start).padStart(4) + ' ms ';

console.log('operator:', operator.name);
clicks.pipe(
  operator(name => {
    console.log(at() + 'start  ' + name);
    return timer(250).pipe(map(() => name));
  }),
).subscribe({
  next: name => console.log(at() + 'result ' + name),
  complete: () => console.log(at() + 'done'),
});
#playhtml
<script src="https://cdnjs.cloudflare.com/ajax/libs/rxjs/7.8.1/rxjs.umd.min.js"></script>
#pit
Subscribing inside a subscribe :: You lose cancellation and error handling. Use a flattening operator.
`mergeMap` for search :: An old slow response can arrive last and overwrite the new one.
`switchMap` for saving :: It unsubscribes from the first save, so you never learn how it ended. Use `concatMap` or `exhaustMap`.
`shareReplay(1)` without `refCount` :: The source can stay subscribed forever. Pass `refCount: true`.
#iq
`switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap`? :: They differ in what happens when a new value arrives early. `switchMap` cancels the old inner stream, `mergeMap` runs both, `concatMap` queues, and `exhaustMap` ignores the new one. Search uses `switchMap`, and a submit button uses `exhaustMap`.
Observable vs Promise? :: A promise starts at once and gives one value. An observable starts on subscribe, can give many values, can be cancelled and has operators.
Subject vs BehaviorSubject? :: A BehaviorSubject needs an initial value and gives the current one to every new subscriber. A Subject gives only later values, so it suits events rather than state.
How do you avoid memory leaks with observables? :: Let something else unsubscribe: the `async` pipe, `toSignal`, or `takeUntilDestroyed`. Long-lived sources such as `interval`, DOM events and stores need it most.
What's the difference between cold and hot observables? :: A cold one creates its producer for each subscriber, so each `http.get()` subscription sends a request. A hot one shares a producer that exists anyway.
`combineLatest` vs `forkJoin`? :: `forkJoin` waits for all to complete and emits once, which suits parallel requests. `combineLatest` emits whenever any source changes after each has emitted, which suits filters. If one source never emits, neither does.
Where do you put `catchError`? :: As close as possible to what can fail. Inside the flattening operator it protects one request and keeps the outer stream alive.
#take
- `switchMap` for search, `exhaustMap` for submit, `concatMap` for ordered saves.
- Put `catchError` inside the inner stream.
- Cold observables repeat work for each subscriber.
- `BehaviorSubject` has a current value.
- Let the framework unsubscribe.
#check
A user double-clicks Pay. Which operator prevents a second payment request? || switchMap || mergeMap || *exhaustMap || combineLatest :: It ignores clicks while the first request runs.
Two templates use the async pipe on the same http.get() observable. How many requests? || None || One || *Two || It depends on OnPush :: It's cold. Share it or use one subscription.
#cards
Cancels the previous inner stream :: `switchMap`
Emits once when all complete :: `forkJoin`
Ends a stream with the component :: `takeUntilDestroyed()`

@@ ng-http | HTTP, interceptors and resources
#why
Every app loads data, so interviewers ask about auth headers, errors, loading states and cancelled requests. Newer code answers several of those at once with `httpResource`.
#model
Interceptors are the **security desk at an office**: every parcel going out gets a stamp, and every parcel coming in is checked. The people upstairs don't do it themselves.
#body
### Reading data with httpResource

```
import { Component, input } from '@angular/core';
import { httpResource } from '@angular/common/http';

interface User { id: string; name: string }

@Component({
  selector: 'app-profile',
  template: `
    @if (user.isLoading()) { <p>Loading the profile</p> }
    @if (user.error()) {
      <p role="alert">The profile didn’t load.</p>
      <button type="button" (click)="user.reload()">Try again</button>
    } @else if (user.hasValue()) {
      <h2>{{ user.value().name }}</h2>
    }
  `,
})
export class Profile {
  id = input.required<string>();
  user = httpResource<User>(() => `/api/users/${this.id()}`);
}
```

When `id` changes, the running request is cancelled and a new one starts. Return `undefined` from the function to send nothing. `httpResource`, `rxResource` and `resource` are stable since Angular 22. They're for **reading**. For POST, PUT and DELETE, call `HttpClient` from an event handler.

### Interceptors

```
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Auth {
  token = signal<string | null>(null);
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Auth).token();
  const router = inject(Router);
  const ours = req.url.startsWith('/api/');
  const authed = token && ours ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authed).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && ours) router.navigateByUrl('/login');
      return throwError(() => err);
    }),
  );
};
```

Register it with `provideHttpClient(withInterceptors([authInterceptor]))`. Requests pass through in the listed order, and responses come back in reverse. Requests are **immutable**, so you change them with `clone()`.

### Fetch is the default

Since Angular 22 `HttpClient` uses the Fetch API by default. Fetch can't report **upload** progress, so use `withXhr()` in the browser if you need a progress bar.
#pit
Calling `http.get()` without subscribing :: Nothing is sent. Observables from HttpClient are cold.
Sending the token to every host :: Check the URL in the interceptor, or you leak it to third parties.
Swallowing errors in an interceptor :: Re-throw after handling, or callers think the request succeeded.
Using `httpResource` to save data :: It can run again whenever a signal changes, and it cancels. Use `HttpClient`.
Reading `value()` in the error state :: It throws. Check `hasValue()` first.
#iq
What is an HTTP interceptor? :: A function that sees every request and response. It's used for auth headers, logging, retries, loading indicators and central error handling. It receives the request and `next`, and it must clone a request to change it.
How do you handle errors? :: The component shows a message for what the user was doing. An interceptor handles things common to all requests, such as 401. Retry only safe requests, with a delay, and only for network errors or 5xx.
How does `httpResource` differ from `HttpClient.get`? :: It's reactive: it reads signals, re-fetches when they change, cancels the old request and gives you `value`, `error`, `isLoading` and `reload` as signals. `HttpClient.get` returns an observable you manage yourself.
How do you refresh an expired token? :: On a 401, start one refresh request and share it, so parallel failures wait for the same one. Then repeat the original requests. If the refresh fails, sign out. Never try to refresh the refresh call itself.
How do you cancel a request? :: Unsubscribe, which aborts it. `switchMap`, `takeUntilDestroyed` and `httpResource` do that for you.
What does `get<User>()` check at runtime? :: Nothing. The type is a promise you make to the compiler. Validate untrusted data with a schema. `httpResource` has a `parse` option for that.
#take
- `httpResource` for reading, `HttpClient` for changes.
- Interceptors are functions, and requests are cloned.
- Send tokens only to your own API.
- HttpClient observables are cold.
- Response types aren't checked at runtime.
#check
http.post('/api/orders', order) is called and nothing reaches the server. Why? || Missing interceptor || *Nobody subscribed || fetch is disabled || The body isn't a string :: The observable is cold.
Which belongs in httpResource? || Placing an order || *Loading a product by its id || Uploading a file || Logging out :: Resources are for reads that can safely run again.
#cards
Change a request in an interceptor :: `req.clone({ … })`
Reactive GET as signals :: `httpResource(() => url)`
Why you may need withXhr() :: Upload progress events

@@ ng-routing | Routing, guards and lazy loading
#why
Routing questions mix design with security: how to split the bundle, how to protect a page, and why a guard alone protects nothing.
#model
Routes are a **metro map**. Lazy loading builds a station only when the first passenger wants to go there. A guard is the ticket gate: helpful for honest passengers, but the valuables must still be locked up at the destination.
#body
```
import { inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, provideRouter, Router, Routes, withComponentInputBinding } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class Session {
  user = signal<{ role: string } | null>(null);
}

export const signedIn: CanActivateFn = (route, state) =>
  inject(Session).user()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { from: state.url } });

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home').then(m => m.Home) },
  { path: 'orders/:id', loadComponent: () => import('./order').then(m => m.Order), canActivate: [signedIn] },
  { path: 'admin', loadChildren: () => import('./admin.routes').then(m => m.adminRoutes), canMatch: [signedIn] },
  { path: '**', loadComponent: () => import('./not-found').then(m => m.NotFound) },
];

export const routerProviders = [provideRouter(routes, withComponentInputBinding())];
```

With `withComponentInputBinding()`, the `:id` param arrives as a normal input: `id = input.required<string>()`. Query params and resolved data work the same way.

### Guards

| Guard | Question it answers |
|---|---|
| `canMatch` | Should this route be considered at all? Runs before its code is loaded |
| `canActivate` | May the user enter? |
| `canActivateChild` | May they enter any child route? |
| `canDeactivate` | May they leave, for example with unsaved changes? |
| `resolve` | Load this data before showing the page |

A guard returns true, false, or a `UrlTree` to redirect. Returning the redirect is better than calling `navigate()` and returning false, because there's only one navigation.

### Things to know

- The **first match wins**, so `**` goes last and specific paths come before general ones.
- The router **reuses** a component when only the params change. `ngOnInit` doesn't run again for `/orders/2` after `/orders/1`. Input signals and param observables do update.
- Since Angular 22 child routes **inherit** params from their parents by default.
- `withPreloading(PreloadAllModules)` fetches lazy chunks in the background after the first page loads.
#pit
Treating guards as security :: They run in the user's browser. The API must check permissions for every request.
Reading `route.snapshot` once :: It's out of date when the component is reused for another id.
Eager imports next to lazy routes :: A normal import of a lazy component elsewhere pulls it back into the main bundle.
A resolver on a slow request :: The user clicks and nothing seems to happen. Show the page with a loading state instead.
#iq
How does lazy loading work? :: `loadComponent` or `loadChildren` uses a dynamic `import()`. The bundler creates a separate file, and the browser downloads it when the route is first visited. The first load gets smaller.
`canActivate` vs `canMatch`? :: `canMatch` runs first and decides whether the route matches at all. If it returns false, the code isn't downloaded and the router tries the next route, so two routes can share a path for different roles. `canActivate` runs after the match.
How do you read route params? :: As component inputs with `withComponentInputBinding()`, or from `ActivatedRoute`. Use the observable or the input signal, because the snapshot doesn't update when the component is reused.
How do you warn about unsaved changes? :: A `canDeactivate` guard that asks the component whether it's dirty and shows a dialog. Add a `beforeunload` listener as well, since the guard doesn't cover closing the tab.
Are route guards secure? :: No. They improve the experience by hiding pages. Anyone can read the bundle or call the API directly, so the server must enforce access.
What is a resolver, and when would you avoid it? :: It loads data before the route activates, so the component always has it. I'd avoid it for slow requests, because the user sees no feedback. A resource with a loading state feels faster.
#take
- Split by route with `loadComponent` and `loadChildren`.
- Return a `UrlTree` to redirect from a guard.
- Guards are for experience, and the server is for security.
- Components are reused when only params change.
- The first matching route wins.
#check
Navigating from /orders/1 to /orders/2 shows the old order. The likely cause? || Missing guard || *The id was read once from the snapshot || No preloading || The wildcard route :: The component instance was reused.
Admin code must not even be downloaded by normal users. Use… || canActivate || resolve || *canMatch || canDeactivate :: It runs before the lazy code loads.
#cards
Params as component inputs :: `withComponentInputBinding()`
Redirect from a guard :: Return a `UrlTree`
Guard that runs before lazy code loads :: `canMatch`

@@ ng-forms | Template-driven, reactive and signal forms
#why
Forms are where enterprise Angular apps spend most of their code. You should be able to compare the three approaches, write a custom validator, and explain when errors should appear.
#model
Template-driven is a **paper form**: you write straight on it. Reactive is a **spreadsheet behind the form** that you control in code. Signal Forms make your **data itself the form**: the model is a signal, and the form is a view of it.
#body
| | Template-driven | Reactive | Signal Forms |
|---|---|---|---|
| Source of truth | The template | `FormGroup` objects | Your own signal |
| Validation | Directives in HTML | Functions in the class | A schema in the class |
| Types | Weak | Typed | Inferred from the model |
| Status | Supported | Supported, most common today | Stable since Angular 22 |

### Signal Forms

```
import { Component, signal } from '@angular/core';
import { email, form, FormField, minLength, required, submit, validate } from '@angular/forms/signals';

@Component({
  selector: 'app-signup',
  imports: [FormField],
  template: `
    <form (submit)="save($event)" novalidate>
      <label>Email <input type="email" [formField]="f.email" /></label>
      @if (f.email().touched()) {
        @for (e of f.email().errors(); track e.kind) { <p role="alert">{{ e.message }}</p> }
      }
      <label>Password <input type="password" [formField]="f.password" /></label>
      <label>Repeat password <input type="password" [formField]="f.repeat" /></label>
      <button [disabled]="f().submitting()">Create account</button>
    </form>
  `,
})
export class Signup {
  model = signal({ email: '', password: '', repeat: '' });

  f = form(this.model, p => {
    required(p.email, { message: 'Enter your email' });
    email(p.email, { message: 'Enter a valid email' });
    minLength(p.password, 12, { message: 'Use at least 12 characters' });
    validate(p.repeat, ctx =>
      ctx.value() === ctx.valueOf(p.password) ? undefined : { kind: 'mismatch', message: 'The passwords don’t match' },
    );
  });

  save(event: Event) {
    event.preventDefault();
    submit(this.f, async () => {
      await fetch('/api/signup', { method: 'POST', body: JSON.stringify(this.model()) });
    });
  }
}
```

`submit` marks every field as touched and runs your function only if the form is valid. `submitting()` is true meanwhile.

### Reactive Forms

```
import { Component, inject } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

const matches = (group: AbstractControl): ValidationErrors | null =>
  group.get('password')?.value === group.get('repeat')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-signup-reactive',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <input formControlName="email" />
      <input type="password" formControlName="password" />
      <input type="password" formControlName="repeat" />
      <button>Create account</button>
    </form>
  `,
})
export class SignupReactive {
  private fb = inject(NonNullableFormBuilder);
  form = this.fb.group(
    { email: ['', [Validators.required, Validators.email]], password: ['', Validators.minLength(12)], repeat: [''] },
    { validators: matches },
  );
  save() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    console.log(this.form.getRawValue());
  }
}
```

A validator returns **null when valid** and an error object when not. Rules that compare fields go on the group. `FormArray` holds a list whose length changes.

### Custom controls

For Reactive Forms, a custom input implements `ControlValueAccessor`: `writeValue`, `registerOnChange`, `registerOnTouched` and `setDisabledState`. For Signal Forms, a component with `value = model('')` is enough.
#pit
Using `form.value` when a control is disabled :: Disabled controls are left out. `getRawValue()` includes them.
Showing errors at once :: Wait until a field is touched or the user submits.
Disabling submit until valid :: People can't find out what's wrong. Keep it enabled and show the errors on submit.
Mixing `ngModel` and `formControlName` on one input :: Two sources of truth. It's deprecated, so pick one.
#iq
Template-driven vs reactive forms? :: Template-driven forms live in HTML with `ngModel` and suit small forms. Reactive forms are built in code, so they're typed, easy to test and better for dynamic fields and complex validation.
What are Signal Forms? :: Forms built on signals, stable since Angular 22. You own the model as a signal, `form()` creates a typed field tree over it, and validation is a schema. Values, errors and status are all signals.
How do you write a custom validator? :: In Reactive Forms, a function that takes a control and returns null or an error object. Put it on the control for one field, or on the group to compare fields.
How do async validators work? :: They return a promise or observable and run only after the synchronous ones pass. The control is `PENDING` meanwhile. For a username check, wait for a pause in typing or use `updateOn: 'blur'`, and check again on the server.
What is ControlValueAccessor? :: The bridge between Angular's form API and a custom input. It writes values into the component and reports changes and touches back, so your date picker works with `formControlName`.
`setValue` vs `patchValue`? :: `setValue` needs every field and throws if one is missing. `patchValue` updates only the fields you pass.
How do you build a form with a variable number of rows? :: Use a `FormArray` of groups in Reactive Forms, or an array in the model with `applyEach` in Signal Forms. Track rows by a stable id so inputs keep their focus.
#take
- Signal Forms are stable since 22. Most existing code uses Reactive Forms.
- A validator returns null when valid.
- Compare fields on the group or with `valueOf`.
- `getRawValue()` includes disabled fields.
- Show errors after touch or submit.
#check
form.value is missing the country, which is shown but disabled. Use… || patchValue || *getRawValue() || updateValueAndValidity || setValue :: value leaves out disabled controls.
A reactive validator returns {} for a valid control. The control is… || valid || *invalid || pending || disabled :: Any object counts as an error. Return null.
#cards
Valid result from a validator :: `null`
Bridge for a custom reactive input :: `ControlValueAccessor`
Source of truth in Signal Forms :: Your own model signal

@@ ng-state | State management: services, NgRx and SignalStore
#why
"Would you use NgRx here?" is a judgement question. A good answer starts with the kinds of state in the app and adds a library only when it solves a problem the team has.
#model
A service with signals is a **family notebook on the fridge**: quick, and everyone knows who writes. NgRx Store is a **bank ledger**: each change is a signed entry you can replay later, which is worth it when many people touch the same account.
#body
### Sort the state first

| Kind | Where it belongs |
|---|---|
| A dialog that's open | The component |
| Filters, page, selected tab | The URL |
| Data from the server | A resource or a data service with a cache |
| Session, cart, preferences | A shared store |

### A service is often enough

Private writable signals, public read-only signals, and methods that name what happens:

```
import { computed, Injectable, signal } from '@angular/core';

interface Todo { id: number; title: string; done: boolean }

@Injectable({ providedIn: 'root' })
export class TodoStore {
  private todos = signal<Todo[]>([]);
  readonly all = this.todos.asReadonly();
  readonly left = computed(() => this.todos().filter(t => !t.done).length);

  add(title: string) {
    this.todos.update(list => [...list, { id: Date.now(), title, done: false }]);
  }
  toggle(id: number) {
    this.todos.update(list => list.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }
}
```

### NgRx SignalStore

`@ngrx/signals` gives the same idea a standard shape:

```
import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

export const CounterStore = signalStore(
  { providedIn: 'root' },
  withState({ count: 0, step: 1 }),
  withComputed(({ count }) => ({ double: computed(() => count() * 2) })),
  withMethods(store => ({
    increment() {
      patchState(store, s => ({ count: s.count + s.step }));
    },
  })),
);
```

### NgRx Store

The Redux pattern: a component dispatches an **action**, a pure **reducer** returns new state, **selectors** read it, and **effects** handle async work and dispatch more actions.

It's useful when many features react to the same events, when you need a full history for debugging, or when a large team needs one strict pattern. The cost is more files and more indirection for each change.
#pit
Putting server data in a global store by default :: You then write caching, refetching and invalidation by hand.
Storing derived values :: A saved `total` goes out of date. Use a `computed` or a selector.
Public writable signals :: Anyone can change them, and you can't find who did.
Async work in a reducer :: Reducers must be pure. Use an effect.
#iq
How do you manage state in an Angular app? :: I split it by kind: local state in the component, shareable view state in the URL, server data in a resource or cached service, and the small remainder in a signal-based service. I add NgRx when the size of the app or team needs its structure.
Explain the NgRx data flow. :: A component dispatches an action. A reducer computes the next state. Selectors give components the parts they need. Effects listen for actions, call APIs and dispatch success or failure actions.
NgRx Store vs SignalStore? :: Store is one global, event-based state tree with actions and reducers. SignalStore is lighter: a store per feature with state, computed values and methods built on signals. I'd choose SignalStore for most new features.
Why are selectors memoised? :: They recalculate only when their inputs change and return the same reference otherwise, so components aren't updated for unrelated changes.
Why must reducers be pure? :: The same state and action must always give the same result. That makes changes predictable, testable and replayable in the dev tools.
How do you reset state on logout? :: Give stores a `reset()` method, or provide them on the signed-in route so they're destroyed with it. In NgRx, a meta-reducer can return the initial state for the logout action.
#take
- Decide what kind of state it is before choosing a tool.
- A service with private signals covers most apps.
- SignalStore adds structure, and NgRx Store adds an event history.
- Never store what you can compute.
- Plan how state resets on logout.
#check
Product filters should survive a refresh and be shareable. Keep them in… || NgRx || a root service || *the URL || localStorage :: A link then reproduces the view.
Where does an API call belong in NgRx Store? || In a reducer || In a selector || *In an effect || In an action :: Effects handle side effects.
#cards
NgRx flow :: Action, reducer, store, selector, with effects for async work
Expose a signal safely :: `asReadonly()`
SignalStore update function :: `patchState(store, …)`

@@ ng-perf | Performance: defer, SSR and hydration
#why
You'll be asked to speed up a slow Angular app. Interviewers want a method: measure, find whether the problem is loading or updating, then use the matching tool.
#model
A restaurant: bring the **starter** straight away and cook the **dessert** when it's ordered. `@defer` is the dessert. Server rendering puts the food on the table quickly, and hydration is the waiter arriving to take requests.
#body
### Slow to load

`@defer` moves a part of the template, with its components, into a separate file:

```
@defer (on viewport; prefetch on idle) {
  <app-reviews [productId]="id()" />
} @placeholder {
  <div class="reviews-space"></div>
} @loading (after 100ms; minimum 500ms) {
  <app-spinner />
} @error {
  <p>The reviews didn’t load.</p>
}
```

Triggers include `on idle` (the default), `on viewport`, `on interaction`, `on hover`, `on timer(…)` and `when condition`. The placeholder is loaded at once, so keep it light and give it the final height to avoid a layout shift.

Also: lazy routes, `NgOptimizedImage` with `priority` on the largest image, and budgets in `angular.json` so a large dependency fails the build.

### Server rendering and hydration

1. The server renders HTML, so content appears early and crawlers can read it.
2. The browser downloads the JavaScript.
3. **Hydration** reuses the existing DOM and attaches listeners, instead of drawing everything again.

Each route can use server rendering, prerendering at build time, or client rendering. Event replay records clicks made before hydration and plays them back.

**Incremental hydration** leaves a block as static HTML until it's needed: `@defer (hydrate on viewport)`. It's on by default with `provideClientHydration()` since Angular 22.

### Slow to update

- Use signals with OnPush, so only the affected views are checked.
- Give `@for` a stable `track`.
- Replace template methods with `computed`.
- Show long lists with virtual scrolling (`cdk-virtual-scroll-viewport`) or pages.
- Record with Angular DevTools and the Chrome Performance panel, which show the components that take the time.
#pit
Deferring content at the top of the page :: The main content arrives later and may shift the layout. Defer what's below the fold.
Importing a deferred component elsewhere in the same file :: If it's used outside the `@defer` block too, it goes into the main bundle.
Different HTML on server and client :: Dates, random values and `window` checks break hydration (NG0500 errors).
`ngSkipHydration` as a fix :: That part is destroyed and drawn again. Use it only until you've fixed the cause.
#iq
How would you improve a slow Angular app? :: Measure first. If loading is slow, I look at bundle size, lazy routes, `@defer`, images and SSR. If interaction is slow, I look at change detection, `track`, template methods, long lists and long tasks. Then I measure again.
What does `@defer` do? :: It splits the block's components into their own file and loads them on a trigger such as viewport or interaction. Placeholder, loading and error blocks cover the states in between.
What is hydration? :: Making server-rendered HTML interactive by reusing the DOM and attaching listeners. Without it the client would discard the HTML and draw it again, which flickers.
What is incremental hydration? :: Parts of the page stay as static HTML, and their JavaScript loads only on a trigger such as scrolling into view. The page is complete but costs less JavaScript at the start.
How do you write code that's safe for SSR? :: Put browser-only work in `afterNextRender`, inject `DOCUMENT` instead of using the global, and avoid output that differs between server and client.
How does Angular avoid requesting data twice with SSR? :: Responses to `HttpClient` requests on the server are stored in the page and reused by the browser on the first render. Requests with credentials are left out by default since Angular 22.
SSR vs prerendering? :: Prerendering creates HTML at build time and suits pages that are the same for everyone. SSR creates it for each request and suits personal or fast-changing pages. Angular lets you choose per route.
#take
- Separate slow loading from slow updating.
- `@defer` is for heavy content below the fold.
- Hydration reuses the server's DOM.
- Server and client must produce the same HTML.
- Set budgets so the bundle can't grow unnoticed.
#check
A heavy chart sits far down a product page. The best first step? || ngSkipHydration || *@defer (on viewport) || Preload it || Put it in a service :: Its code then loads only when needed.
A hydration error appears on an element showing new Date(). Why? || Dates are slow || *The server and browser produced different text || OnPush || Missing track :: The HTML must match.
#cards
Default @defer trigger :: `on idle`
Avoids a layout shift with @defer :: A placeholder with the final size
Keep a block static until needed :: `@defer (hydrate on …)`

@@ ng-testing | Testing Angular components and services
#why
Most Angular teams expect tests with every pull request. You may be asked to test a component that loads data, which needs TestBed, a fake HTTP backend and the right way to wait.
#model
TestBed is a **film set**. It builds just enough of the house for one scene, and you can replace any wall with painted cardboard. The actors don't notice, and that's dependency injection at work.
#body
Since Angular 21, new projects run unit tests with **Vitest**. Older projects use Karma, which is deprecated, with Jasmine. TestBed works the same with both.

```
import { Component, input } from '@angular/core';
import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

@Component({
  selector: 'app-profile',
  template: `@if (user.hasValue()) { <h2>{{ user.value().name }}</h2> } @else { <p>Loading</p> }`,
})
class Profile {
  id = input.required<string>();
  user = httpResource<{ name: string }>(() => `/api/users/${this.id()}`);
}

it('shows the user’s name', async () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(Profile);
  fixture.componentRef.setInput('id', '42');
  TestBed.tick();

  TestBed.inject(HttpTestingController).expectOne('/api/users/42').flush({ name: 'Asha' });
  await fixture.whenStable();

  expect(fixture.nativeElement.textContent).toContain('Asha');
});
```

### The parts

| Tool | Job |
|---|---|
| `TestBed` | Creates a test injector and renders components |
| `componentRef.setInput()` | Sets an input the way a parent would |
| `fixture.whenStable()` | Waits for pending work and rendering |
| `HttpTestingController` | Catches requests and lets you answer them |
| Component harnesses | Use Angular Material components without relying on their HTML |

### Services and functions

A service without dependencies can be tested with `TestBed.inject(CartStore)` and plain calls. Run guards and interceptors inside `TestBed.runInInjectionContext()`. Replace dependencies with `{ provide: Api, useValue: fakeApi }`.

### What to test

Test what the user sees and does. Find elements by role and text, click, and check the result. Angular Testing Library supports this style. Calling `component.save()` directly skips the template, which is where many bugs are.
#pit
Asserting before rendering finishes :: Signals don't update the DOM immediately. Wait with `await fixture.whenStable()`.
Using `fakeAsync` in a zoneless project :: It needs zone.js. Use your test runner's fake timers.
Forgetting `httpTesting.verify()` :: Unexpected extra requests go unnoticed.
Mocking every child component :: You end up testing only your mocks. Render real children unless they're heavy.
#iq
What is TestBed? :: Angular's test environment. It creates an injector with the providers you choose and renders components for real, so you can test a component together with its template.
How do you test a component that makes HTTP calls? :: Add `provideHttpClientTesting()`, create the component, then use `HttpTestingController` to expect the request and flush a response or an error. Wait for the fixture to be stable and check the DOM.
How do you replace a service in a test? :: Provide a fake with the same token: `{ provide: UserApi, useValue: { load: () => of(user) } }`. Dependency injection means the component doesn't change.
What does `detectChanges()` do in tests? :: It runs change detection for the fixture now. In zoneless and signal-based tests, `await fixture.whenStable()` is closer to how the app behaves, because Angular decides when to render.
How do you test a functional guard? :: Call it inside `TestBed.runInInjectionContext()` with a fake session service, and check that it returns true or the expected `UrlTree`.
Shallow vs deep component tests? :: Deep tests render real children and catch wiring bugs. Shallow tests replace them and run faster. I use deep tests by default and replace only heavy or external parts.
#take
- TestBed tests the class and template together.
- Set inputs with `setInput`.
- Wait with `whenStable()` before checking the DOM.
- Fake the network, not your own code.
- Test through the template.
#check
How do you set a signal input in a test? || component.id = '42' || component.id.set('42') || *fixture.componentRef.setInput('id', '42') || TestBed.set('id', '42') :: Signal inputs are read-only from inside.
Which tool answers HTTP requests in a unit test? || fakeAsync || *HttpTestingController || ComponentHarness || NgZone :: expectOne finds the request and flush answers it.
#cards
Default test runner since Angular 21 :: Vitest
Run a guard in a test :: `TestBed.runInInjectionContext()`
Wait for rendering :: `await fixture.whenStable()`

@@ ng-upgrade | NgModules, upgrades and comparisons
#why
Many Angular jobs involve an app that is several versions old. Interviewers ask how you'd upgrade it, and they ask for a fair comparison with React and Vue.
#model
Upgrading is like **climbing stairs**: one step at a time, checking your balance on each. Jumping five steps may look faster until you fall.
#body
### NgModules in older code

Before standalone components, every component belonged to an `@NgModule`:

| Field | Meaning |
|---|---|
| `declarations` | Components, directives and pipes this module owns |
| `imports` | Other modules whose exports you use |
| `exports` | What other modules may use |
| `providers` | Services |
| `bootstrap` | The root component |

Modules made it hard to see what a component depends on and to load only what's needed. They still work, and the two styles can be mixed: a standalone component can import a module and the other way round.

### Old and new side by side

| You'll see | Today |
|---|---|
| `*ngIf`, `*ngFor` | `@if`, `@for` |
| `@Input()`, `@Output()` | `input()`, `output()` |
| Constructor injection | `inject()` |
| Class guards and interceptors | Functions |
| `BehaviorSubject` for state | `signal` |
| zone.js | Zoneless |
| `@angular/animations` | CSS with `animate.enter` and `animate.leave` |
| Karma | Vitest |

### An upgrade plan

1. Make sure the important flows have end-to-end tests.
2. Go up **one major version at a time** with `ng update @angular/core@N @angular/cli@N`. It edits your code to match.
3. Build, test and commit after each step. Check that third-party libraries support the version before you start.
4. Then modernise with the official schematics, in separate pull requests: `ng generate @angular/core:standalone`, `control-flow`, `signal-input-migration`, `inject`.
5. Switch to OnPush, then zoneless.

Users should see no change between steps, so you can release after each one.

### Angular, React and Vue

| | Angular | React | Vue |
|---|---|---|---|
| Scope | Complete framework | UI library | Core with official add-ons |
| Templates | HTML with blocks | JSX | HTML with directives |
| Reactivity | Signals | Re-render and compare | Proxies |
| Dependency injection | Built in | Context | provide and inject |
| Language | TypeScript | JavaScript or TypeScript | JavaScript or TypeScript |

Angular makes most decisions for you, which helps large teams stay consistent. React leaves them to you and has the largest ecosystem. Vue is in between.

**AngularJS** (1.x) is a different, older framework and reached its end of life in January 2022. "Angular" means version 2 and later.
#pit
Skipping major versions with `ng update` :: The automatic code changes are written for one step at a time.
Upgrading and refactoring in one pull request :: If something breaks, you can't tell which change did it.
`--force` for peer dependency errors :: It hides a library that doesn't support the new version.
Saying "React is faster" in a comparison :: For most apps the code matters more than the framework. Compare the fit for the team and product.
#iq
NgModule vs standalone? :: An NgModule groups declarations and controls what is shared. A standalone component lists its own dependencies, so there's less code, lazy loading works per component and unused code is easier to remove. Standalone is the default since Angular 19.
How would you upgrade an app from Angular 14 to the current version? :: One major at a time with `ng update`, testing and committing after each. I'd check library support first. Once on a current version, I'd run the schematics for standalone, control flow and signals as separate changes.
Angular vs React: how do you choose? :: By team and product. Angular includes routing, forms, HTTP and DI with one way to do things, which suits large long-lived apps. React is more flexible with a bigger ecosystem but needs more decisions. The team's experience often decides.
What is the difference between AngularJS and Angular? :: AngularJS is the 1.x framework with scopes and controllers in JavaScript, unsupported since January 2022. Angular is a complete rewrite in TypeScript with components and ahead-of-time compilation.
What is AOT compilation? :: Templates are compiled to JavaScript during the build. Errors show up earlier, the browser doesn't need the compiler, and pages start faster. JIT compiles in the browser and is now rare.
How do you move from AngularJS to Angular? :: Run both together with `ngUpgrade` and replace one route or feature at a time, or build new sections as separate apps behind the same domain. A complete rewrite at once is the riskiest option.
#take
- Modules and standalone components can live together.
- Upgrade one major version at a time.
- Keep upgrades and refactoring separate.
- The official schematics do most of the modernising.
- Compare frameworks by fit, not by speed claims.
#check
The safest way from Angular 17 to 20? || Update package.json to 20 || *17 to 18, then 19, then 20 || A rewrite || npm install with --force :: Each step runs its own automatic changes.
Which is true about AngularJS? || It's the JavaScript build of Angular || *It's an older framework that is no longer supported || It's Angular without TypeScript || It's the same as Angular 2 :: Support ended in January 2022.
#cards
Upgrade command :: `ng update @angular/core@N @angular/cli@N`
AOT stands for… :: Ahead-of-time: templates are compiled during the build
Why module-based apps were harder to split :: A component's dependencies were hidden in its module

@@ ng-cli | The CLI, project structure and builds
#why
"What happens when you run `ng build`?" and "walk me through your project" are common warm-up questions. They show whether you've only written components or also looked after a real application.
#model
The CLI is a **prefabricated kitchen**. Pipes, wiring and cupboards are fitted to a plan that every Angular cook knows. You can move things, but a new colleague finds the cutlery on the first day.
#body
### From main.ts to the screen

```
import { ApplicationConfig, Component, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-root', imports: [RouterOutlet], template: '<router-outlet />' })
export class App {}

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter([]), provideHttpClient()],
};

bootstrapApplication(App, appConfig).catch(err => console.error(err));
```

1. The browser loads `index.html`, which contains `<app-root>`.
2. `main.ts` calls `bootstrapApplication` with the root component and the app's providers.
3. Angular creates the application injector, finds `<app-root>` and renders the component there.

### Files worth knowing

| File | Holds |
|---|---|
| `angular.json` | Projects, build options, budgets, configurations |
| `app.config.ts` | Application-wide providers |
| `app.routes.ts` | Top-level routes |
| `tsconfig.json` | TypeScript and `strictTemplates` |
| `proxy.conf.json` | Sends `/api` to a backend during development |

### What ng build does

The build uses esbuild, and `ng serve` uses Vite. A production build:

- compiles templates to JavaScript ahead of time (AOT) and reports type errors in them
- removes unused code and minifies the rest
- makes a separate file for every lazy route and `@defer` block
- adds a hash to file names, so they can be cached for a long time
- fails if a **budget** is exceeded

### Environments

`ng generate environments` creates one file per environment, and the build swaps them with `fileReplacements`. These values are fixed **at build time**. To use one build in several environments, load a small `config.json` at startup with `provideAppInitializer`.

### Everyday commands

`ng generate component orders`, `ng test`, `ng update`, `ng add @angular/material`, and `ng build --stats-json` to see what's in the bundle.
#pit
Secrets in environment files :: They end up in the JavaScript that everyone downloads. Keep secrets on the server.
Raising the budget when the build fails :: First find what grew. It's often one import of a large library.
A slow app initialiser :: Nothing is shown until it finishes. Load only what the first screen needs.
Comparing sizes with a development build :: It isn't optimised. Measure the production build.
#iq
How does an Angular application start? :: The browser loads `index.html` and the main script. `bootstrapApplication` creates the injector from the config, then renders the root component into its selector, and the router loads the first page.
What does a production build do differently? :: It compiles templates ahead of time, removes unused code, minifies, splits lazy parts into chunks, adds hashes to file names and checks budgets.
What are budgets? :: Size limits in `angular.json` for the first load or for component styles. The build warns or fails when they're exceeded, so a large dependency is noticed in the pull request.
How do you use different API URLs per environment? :: Environment files replaced at build time are the simple way. When the same build must move from staging to production, I load a config file at startup and provide it through an InjectionToken.
What is `provideAppInitializer` for? :: Running code before the app renders, such as loading configuration or restoring a session. It can return a promise, and Angular waits for it.
How would you find out why the bundle is large? :: Build with `--stats-json` and open the result in a bundle analyser. Then look for large libraries, duplicate versions, and lazy code that's also imported directly.
#take
- `bootstrapApplication` takes the root component and its providers.
- Production builds use AOT, splitting, hashing and budgets.
- Environment values are fixed at build time and visible to everyone.
- Use runtime configuration for one build in many environments.
- Analyse the bundle before you optimise it.
#check
One Docker image must run in staging and production with different API URLs. Best approach? || environment.prod.ts || Two builds || *Load a config file at startup || Put both URLs in the code :: The image stays the same and only the file differs.
Which files get a content hash in production? || Only images || *The generated JavaScript and CSS files || angular.json || None :: It makes long-term caching safe.
#cards
Where app-wide providers go :: `app.config.ts`
Run code before the first render :: `provideAppInitializer()`
Size limits for a build :: Budgets in `angular.json`

@@ ng-templates | ng-template, ng-container and dynamic components
#why
Interviewers like the trio `ng-template`, `ng-container` and `ng-content` because the names are so similar. After that comes a design question: how do you render a component you only know at runtime?
#model
`ng-template` is a **recipe card**: nothing is cooked until somebody uses it. `ng-container` is a **transparent bag**: it holds things together and leaves no trace on the table. `ng-content` is an **empty plate** for food the guest brings.
#body
| | Renders by itself | Leaves an element in the DOM |
|---|---|---|
| `<ng-template>` | No | No |
| `<ng-container>` | Yes, its children | No |
| `<ng-content>` | The parent's content | No |

### Passing a template to a component

A list that lets its user decide what a row looks like:

```
import { Component, contentChild, input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-list',
  imports: [NgTemplateOutlet],
  template: `
    <ul>
      @for (item of items(); track item.id) {
        <li>
          <ng-container [ngTemplateOutlet]="row()" [ngTemplateOutletContext]="{ $implicit: item, index: $index }" />
        </li>
      }
    </ul>
  `,
})
export class List<T extends { id: number }> {
  items = input.required<T[]>();
  row = contentChild.required<TemplateRef<{ $implicit: T; index: number }>>(TemplateRef);
}
```

```
<app-list [items]="users()">
  <ng-template let-user let-i="index">{{ i + 1 }}. {{ user.name }}</ng-template>
</app-list>
```

`let-user` without a value receives `$implicit`. `let-i="index"` receives the property called `index`. `ng-content` couldn't do this, because it renders its content **once**. A template can be rendered many times, each with its own data.

### Choosing a component at runtime

```
import { Component, computed, input, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

@Component({ selector: 'app-sales', template: `Sales for {{ range() }}` })
export class SalesWidget { range = input('today'); }

@Component({ selector: 'app-stock', template: `Stock for {{ range() }}` })
export class StockWidget { range = input('today'); }

const WIDGETS: Record<string, Type<unknown>> = { sales: SalesWidget, stock: StockWidget };

@Component({
  selector: 'app-widget',
  imports: [NgComponentOutlet],
  template: `<ng-container *ngComponentOutlet="type(); inputs: { range: range() }" />`,
})
export class Widget {
  kind = input.required<string>();
  range = input('today');
  type = computed(() => WIDGETS[this.kind()] ?? null);
}
```

When you need the instance, for example for a toast service, use `viewContainerRef.createComponent(Toast, { bindings: [inputBinding('text', this.text)] })`. It returns a reference, and you must destroy it yourself unless its container is destroyed.
#pit
Expecting content in `ng-template` to appear :: It's only a definition. Something has to render it.
Wrapping elements in extra divs for a condition :: They can break grids and tables. Use a block such as `@if`, or `ng-container`.
Changing inputs by setting fields on a created component :: Use `setInput` or `inputBinding`, so Angular notices the change.
One large `@switch` with twenty components :: They all land in the same bundle. Use a map with dynamic imports.
#iq
`ng-template` vs `ng-container` vs `ng-content`? :: `ng-template` defines markup that renders only when asked. `ng-container` groups elements without adding one to the DOM. `ng-content` marks where the parent's content goes.
How do you pass a template to a component? :: The parent writes an `ng-template` with `let-` variables. The component finds it with `contentChild(TemplateRef)` and renders it with `ngTemplateOutlet` and a context object.
When do you use a template instead of `ng-content`? :: When the content must repeat, needs data from the component, or should be created only when shown. Projected content is created once by the parent.
How do you create components dynamically? :: `NgComponentOutlet` in a template when the type comes from data. `ViewContainerRef.createComponent` in code when I need the reference. Both accept inputs.
How would you lazy load a dynamically chosen component? :: Map each key to a function that returns an `import()`, await it, and pass the resulting class to the outlet. Show a placeholder while it loads.
What is `$implicit`? :: The default value of a template context. It's what `let-item` receives when you don't name a property.
#take
- `ng-template` is a definition, not output.
- `ng-container` groups without adding an element.
- Use templates when content repeats or needs data.
- `NgComponentOutlet` renders a type you pick at runtime.
- Pass inputs with `setInput` or bindings.
#check
A table needs a custom cell for each of 50 rows, with the row's data. Use… || ng-content || *ng-template with ngTemplateOutlet || ng-container || innerHTML :: ng-content renders once and can't receive data.
What does <ng-template><p>Hi</p></ng-template> show on its own? || Hi || An empty p || *Nothing || An error :: It's only a definition.
#cards
Default template variable :: `$implicit`, read with `let-x`
Group without a DOM element :: `<ng-container>`
Render a component class from data :: `NgComponentOutlet`

@@ ng-styling | Styles, encapsulation and animations
#why
"Why doesn't my CSS apply to the child component?" happens to everyone who uses Angular, so it's a fair question. Interviewers also check that you know the old animations package is on its way out.
#model
Every component lives in a flat with **its own paint**. Emulated encapsulation writes the flat number on every brush, so the paint never reaches the neighbours. Shadow DOM builds a real wall.
#body
### View encapsulation

| Mode | How it works | Use |
|---|---|---|
| `Emulated` (default) | Adds generated attributes to elements and selectors | Almost always |
| `ShadowDom` | A real shadow root | Widgets for other people's pages |
| `None` | Styles become global | Rarely, for theming a wrapper |

Emulated styles apply to elements in **this component's template**. They don't reach inside child components or content added with `innerHTML`.

### Styling from the right place

```
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<ng-content />`,
  host: { '[class.urgent]': 'urgent()', '[style.--size.px]': 'size()' },
  styles: `
    :host { display: inline-block; font-size: var(--size); padding: 4px 8px; background: var(--badge-bg, #eee); }
    :host(.urgent) { background: #b42318; color: #fff; }
  `,
})
export class Badge {
  urgent = input(false);
  size = input(14);
}
```

- `:host` is the component's own element. It's `display: inline` unless you change it.
- **CSS variables** pass through encapsulation, so they're the best way to let a parent theme a child.
- `::ng-deep` also gets through, but it's deprecated and turns the rule global.

### Class and style bindings

`[class.active]="isActive()"`, `[class]="{ active: isActive(), big: size() > 20 }"` and `[style.width.%]="progress()"`. They do everything `ngClass` and `ngStyle` did.

### Animations

`@angular/animations` has been deprecated since Angular 20.2. Use normal CSS, with two helpers for entering and leaving:

```
@if (open()) {
  <div class="panel" animate.enter="slide-in" animate.leave="slide-out">…</div>
}
```

`animate.enter` adds the class when the element is created. `animate.leave` adds its class and keeps the element in the DOM **until the animation ends**. Add a `prefers-reduced-motion` rule for people who don't want movement.
#pit
Styling a child component's inner elements from the parent :: Encapsulation stops it. Offer an input or a CSS variable.
A component that ignores its width :: The host is inline. Set `:host { display: block }`.
`ViewEncapsulation.None` to fix one rule :: All its styles become global and stay after the component is gone.
Building class names as strings :: `'btn btn-' + type()` hides typos. Use class bindings.
#iq
What is view encapsulation? :: How Angular keeps a component's styles to itself. By default it's emulated with generated attributes. `ShadowDom` uses the browser's shadow DOM, and `None` makes the styles global.
How do you style a child component from its parent? :: Through something the child offers: an input, a host class or CSS variables. `::ng-deep` works but is deprecated and makes the rule global.
What does `:host` do? :: It selects the component's own element. `:host(.active)` matches when the host has a class, and `:host-context(.dark)` when an ancestor does.
How do you animate an element that's being removed? :: With `animate.leave`. Angular adds the class and waits for the animation to finish before it removes the element.
`ngClass` vs class binding? :: They do the same job. Class bindings are built in, need no import and are the recommended style. There's a schematic for the change.
How would you add a dark theme? :: Define colours as CSS variables on the root and change them with a class or `prefers-color-scheme`. Components only use the variables, so they don't need to know about themes.
#take
- Styles apply to the component's own template only.
- Offer CSS variables for theming.
- Hosts are inline by default.
- Avoid `::ng-deep` and `None`.
- Animate with CSS, `animate.enter` and `animate.leave`.
#check
A parent wants to change the background inside a shared button component. Cleanest way? || ::ng-deep || *A CSS variable the button reads || ViewEncapsulation.None || !important :: Variables pass through encapsulation.
app-card ignores width: 300px. Why? || OnPush || *The host element is inline || Shadow DOM || Missing import :: Set :host { display: block }.
#cards
Default encapsulation :: Emulated, with generated attributes
Keep an element until its exit animation ends :: `animate.leave`
Crosses encapsulation safely :: CSS variables

@@ ng-interop | Signals and RxJS together
#why
Most real codebases have both, so "how would you move this service to signals?" is a realistic exercise. It also shows whether you know what each tool is good at.
#model
RxJS is the **river**: things flow past, and you can dam, filter or join them. A signal is the **lake** at the end: at any moment you can see how full it is. `toSignal` is where the river meets the lake.
#body
### Converting

```
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, fromEvent, map } from 'rxjs';

@Component({ selector: 'app-toolbar', template: `{{ tab() }} {{ width() }}` })
export class Toolbar {
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(q => q.get('tab') ?? 'all')), {
    initialValue: 'all',
  });
  width = signal(0);
  query = signal('');
  slowQuery = toSignal(toObservable(this.query).pipe(debounceTime(300)), { initialValue: '' });

  constructor() {
    fromEvent(window, 'resize')
      .pipe(debounceTime(100), takeUntilDestroyed())
      .subscribe(() => this.width.set(window.innerWidth));
  }
}
```

| | `toSignal` | `toObservable` |
|---|---|---|
| Subscribes | At once, and once | When somebody subscribes |
| Cleans up | When the context is destroyed | The same |
| First value | `undefined`, `initialValue`, or `requireSync: true` for a BehaviorSubject | The current value, a moment later |
| Catch | An error is thrown when the signal is **read** | Quick changes are merged: only the last value arrives |

Call both where `inject()` works. `toSignal` in a method would subscribe again on every call.

### resource for async data

```
import { Component, inject, input, resource } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';

@Component({ selector: 'app-order', template: `{{ order.value()?.status }} {{ invoice.status() }}` })
export class OrderView {
  private http = inject(HttpClient);
  id = input.required<string>();

  order = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.http.get<{ status: string }>(`/api/orders/${id}`),
  });

  invoice = resource({
    params: () => (this.order.hasValue() ? this.id() : undefined),
    loader: ({ params: id, abortSignal }) =>
      fetch(`/api/invoices/${id}`, { signal: abortSignal }).then(r => r.blob()),
  });
}
```

`params` is tracked like a `computed`. While it returns `undefined`, nothing loads, so here the invoice waits for the order. Signals read **inside the loader aren't tracked**.

### Moving a BehaviorSubject service to signals

1. Replace the private `BehaviorSubject` with a private `signal`.
2. Expose `asReadonly()`, and turn `map` and `combineLatest` into `computed`.
3. Keep `user$ = toObservable(this.user)` until the last consumer has moved.
4. Leave streams that depend on time, such as debounce, websockets and retry, in RxJS.
#pit
`toSignal` inside a method or a template getter :: Every call creates a subscription. Make it a field.
Expecting `toObservable` to emit every change :: Three quick `set` calls give one emission. Use a Subject when every event matters.
Reading signals in a resource loader :: They aren't tracked. Put them in `params`.
Converting everything to signals :: Debounce, retry and cancellation are harder without operators.
#iq
How do you use an observable in a signal-based component? :: With `toSignal` as a field. It subscribes once, gives the latest value as a signal and unsubscribes when the component is destroyed. I set an `initialValue` so the type doesn't include undefined.
When does RxJS still make sense? :: For events over time: debounce, cancelling, retry with delay, websockets and combining several streams. For state and derived values, signals are simpler.
What does `resource` do? :: It connects async loading to signals. `params` says what to load, the loader does it, and the result is available as `value`, `status`, `error` and `isLoading`. When the params change, the old request is aborted.
`resource` vs `rxResource` vs `httpResource`? :: They share one interface. `resource` takes a function returning a promise, `rxResource` takes an observable, and `httpResource` takes a URL or request and uses HttpClient with its interceptors.
What happens if the source of `toSignal` fails? :: The signal throws the error when it's read, often in a template. Handle it in the pipe with `catchError`, or use a resource, which has an error state.
How would you move a BehaviorSubject store to signals? :: One service at a time: a private signal, public read-only and computed signals, and a `toObservable` version for old consumers until they've moved.
#take
- `toSignal` belongs in a field.
- `toObservable` merges quick changes.
- Resource params are tracked, and loaders aren't.
- Return `undefined` from params to wait.
- Signals for state, RxJS for time.
#check
count.set(1); count.set(2); count.set(3) run in one handler. A subscriber to toObservable(count) gets… || 1, 2, 3 || *only 3 || nothing || 1 and 3 :: It emits through an effect, after the writes.
A resource must wait until a user is selected. How? || Throw in the loader || *Return undefined from params || Use effect || requireSync :: The loader doesn't run then.
#cards
toSignal for a BehaviorSubject without undefined :: `requireSync: true`
Observable-based resource :: `rxResource({ params, stream })`
Cancel a fetch in a resource loader :: Pass the `abortSignal`

@@ ng-dynforms | Dynamic forms and custom controls
#why
Machine coding rounds love forms: "add and remove rows", "show this field only if…", "build our own rating input". All of them test whether you know the forms API beyond `formControlName`.
#model
A form is a **tree with the same shape as your data**: groups are branches, controls are leaves, and an array is a branch that can grow. Keep the shapes the same and dynamic forms stay simple.
#body
### Rows that can be added and removed

```
import { Component, inject } from '@angular/core';
import { FormArray, FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type Line = FormGroup<{ name: FormControl<string>; qty: FormControl<number> }>;

@Component({
  selector: 'app-invoice',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <div formArrayName="lines">
        @for (line of lines.controls; track line; let i = $index) {
          <fieldset [formGroupName]="i">
            <legend>Item {{ i + 1 }}</legend>
            <input formControlName="name" aria-label="Name" />
            <input formControlName="qty" type="number" aria-label="Quantity" />
            <button type="button" (click)="lines.removeAt(i)">Remove</button>
          </fieldset>
        }
      </div>
      <button type="button" (click)="lines.push(newLine())">Add item</button>
      <button>Save</button>
    </form>
  `,
})
export class Invoice {
  private fb = inject(NonNullableFormBuilder);
  form = this.fb.group({ lines: this.fb.array<Line>([], Validators.minLength(1)) });

  get lines(): FormArray<Line> {
    return this.form.controls.lines;
  }
  newLine(): Line {
    return this.fb.group({ name: ['', Validators.required], qty: [1, Validators.min(1)] });
  }
  save() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    console.log(this.form.getRawValue());
  }
}
```

`track line` uses the control itself as the identity. Tracking by index would move focus and text to the wrong row after a removal.

### Conditional fields

In Reactive Forms, **disable** a control that doesn't apply. A disabled control is left out of validation and out of `value`. In Signal Forms, the schema says it directly:

```
import { Component, signal } from '@angular/core';
import { applyEach, applyWhen, form, FormField, hidden, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-checkout',
  imports: [FormField],
  template: `
    <label><input type="checkbox" [formField]="f.gift" /> This is a gift</label>
    @if (!f.message().hidden()) {
      <label>Message <textarea [formField]="f.message"></textarea></label>
    }
    @for (item of f.items; track item) {
      <input type="number" aria-label="Quantity" [formField]="item.qty" />
    }
  `,
})
export class Checkout {
  model = signal({ gift: false, message: '', items: [{ qty: 1 }] });
  f = form(this.model, p => {
    hidden(p.message, ctx => !ctx.valueOf(p.gift));
    applyWhen(p, ctx => ctx.value().gift, gift => required(gift.message, { message: 'Write a message' }));
    applyEach(p.items, item => min(item.qty, 1));
  });
}
```

### Your own control

For Reactive Forms, implement `ControlValueAccessor`:

```
import { Component, forwardRef, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-stars',
  template: `
    @for (n of [1, 2, 3, 4, 5]; track n) {
      <button type="button" [disabled]="off()" [attr.aria-pressed]="n <= value()" (click)="pick(n)" (blur)="touched()">
        {{ n }}
      </button>
    }
  `,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Stars), multi: true }],
})
export class Stars implements ControlValueAccessor {
  value = signal(0);
  off = signal(false);
  changed: (n: number) => void = () => {};
  touched: () => void = () => {};

  writeValue(n: number | null) { this.value.set(n ?? 0); }
  registerOnChange(fn: (n: number) => void) { this.changed = fn; }
  registerOnTouched(fn: () => void) { this.touched = fn; }
  setDisabledState(off: boolean) { this.off.set(off); }

  pick(n: number) {
    this.value.set(n);
    this.changed(n);
  }
}
```

With Signal Forms, `value = model(0)` in a component that implements `FormValueControl<number>` replaces all of that.
#pit
`track $index` in a form array :: Removing a row mixes up focus and values. Track the control.
Hiding a field with `@if` only :: The control still exists and can keep the form invalid. Disable it too.
Calling `onChange` in `writeValue` :: `writeValue` comes from the form, so reporting it back can loop.
Building controls in the template :: Build them in the class, where they're typed and testable.
#iq
How do you build a form with rows that can be added? :: A `FormArray` of `FormGroup`s. `push` and `removeAt` change it, the template loops over `controls`, and each row is tracked by its control.
How do you validate a field only in some cases? :: Disable the control when it doesn't apply, since disabled controls aren't validated. Otherwise add or remove validators and call `updateValueAndValidity()`. Signal Forms have `applyWhen`.
How does ControlValueAccessor work? :: Angular calls `writeValue` when the form's value changes. It gives the component two callbacks, one for new values and one for touched. `setDisabledState` is called when the control is enabled or disabled.
How would you build a form from a JSON description? :: Turn each field description into a control with its validators, keyed by name, then loop over the descriptions and choose an input by type. Keep the list of allowed types fixed, and validate again on the server.
Why use `useExisting` with `forwardRef` for a custom control? :: `useExisting` gives the form the same component instance instead of creating a second one. `forwardRef` is needed because the class isn't defined yet when the decorator runs.
How do you warn about leaving a half-filled form? :: Check `form.dirty` in a `canDeactivate` guard and show a dialog. Mark the form as pristine after saving.
#take
- Give the form the same shape as the data.
- Use `FormArray` for rows and track the control.
- Disable controls that don't apply.
- ControlValueAccessor has four methods and one provider.
- Signal Forms describe conditions in the schema.
#check
A hidden required field stops the form from submitting. Best fix? || Remove the validator from the code || *Disable the control while it's hidden || Use ng-deep || Set its value to a space :: Disabled controls aren't validated.
In a custom control, when do you call the registered change function? || In writeValue || *When the user changes the value || In ngOnInit || On every render :: writeValue is the other direction.
#cards
Provider for a custom control :: `NG_VALUE_ACCESSOR` with `multi: true`
Add a row to a form array :: `lines.push(newLine())`
Condition in Signal Forms :: `applyWhen` or `hidden`

@@ ng-security | Security in Angular apps
#why
Angular protects against most XSS by default, so the interview question is: what does it do, and how do developers switch it off by accident? Tokens and CSRF usually follow.
#model
Angular is a **careful receptionist**. Anything you hand over is treated as a message to be read out, never as an order. `bypassSecurityTrust…` is you telling the receptionist, "Let this person through, I vouch for them."
#body
### What Angular does for you

| You write | Angular does |
|---|---|
| `{{ value }}` | Shows it as text, so HTML isn't run |
| `[innerHTML]="html"` | **Sanitises**: removes scripts, event handlers and risky elements |
| `[href]="url"` | Turns `javascript:` links into harmless ones |
| `[src]` on an iframe or script | Throws, unless you've marked the URL as trusted |

### Where it can go wrong

```
import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-video',
  template: `<iframe [src]="src()" title="Lesson video" allowfullscreen></iframe>`,
})
export class Video {
  private sanitizer = inject(DomSanitizer);
  videoId = input.required<string>();
  src = computed(() => {
    const id = this.videoId();
    if (!/^[\w-]{11}$/.test(id)) throw new Error('Invalid video id');
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube-nocookie.com/embed/${id}`);
  });
}
```

Bypass the sanitiser only for a value you've **built or checked yourself**, as here: a fixed address and a strict pattern for the id. Never pass on something a user or an API gave you.

The other ways around the protection are `nativeElement.innerHTML = …`, and templates created on the server from user input.

### CSRF

If your session is in a cookie, another site can make the browser send it. `HttpClient` helps: for POST, PUT, PATCH and DELETE to your own origin, it copies the `XSRF-TOKEN` cookie into an `X-XSRF-TOKEN` header. The server must set the cookie **and** compare the two. `SameSite` cookies add a second layer.

### Tokens

| Stored in | XSS can read it | CSRF risk |
|---|---|---|
| `localStorage` | Yes | No |
| `HttpOnly` cookie | No | Yes, so add protection |
| Memory only | Harder | No, but lost on refresh |

A common choice is an `HttpOnly`, `Secure`, `SameSite` cookie for the session, or for the refresh token, with the access token kept in memory.

### Content Security Policy

CSP limits where scripts may come from, so injected ones don't run. Angular adds inline styles, so it needs a nonce: put `ngCspNonce` on the root element, or use the `autoCsp` build option.
#pit
A pipe called `safeHtml` that bypasses the sanitiser :: It makes an XSS hole that can be reused everywhere. Let `[innerHTML]` sanitise.
Trusting guards :: They only hide pages. Check permissions on the server.
Adding the token to every request :: Third parties receive it too. Check the URL first.
API keys in the bundle :: Everything in the browser is public. Call such APIs from your server.
#iq
How does Angular prevent XSS? :: It treats bound values as untrusted. Interpolation shows text, `innerHTML` is sanitised, dangerous URLs are neutralised, and script or iframe sources need an explicit decision.
When is `bypassSecurityTrustHtml` acceptable? :: When the content comes from a source I control completely, and preferably has been cleaned on the server too. I keep it in one reviewed place. For user content, never.
How does Angular help against CSRF? :: HttpClient reads the `XSRF-TOKEN` cookie and sends its value in a header for changing requests to the same origin. Another site can't read the cookie, so it can't create the header. The server has to check it.
Where would you store a JWT? :: Preferably not where JavaScript can read it: an `HttpOnly`, `Secure`, `SameSite` cookie. If the API needs a bearer token, I keep a short-lived one in memory and refresh it with the cookie.
How do you show rich text written by users? :: Sanitise it on the server with an allowlist when saving, bind it with `[innerHTML]` so Angular sanitises again, and add a CSP.
How do you hide features by role? :: Show or hide with `@if` and guards for the experience, based on permissions from the server. The API checks each request, because anyone can change the client.
#take
- Bindings are safe by default, and bypassing isn't.
- Check or build a value before trusting it.
- CSRF protection needs the server.
- Keep tokens away from JavaScript when you can.
- Add CSP as a second layer.
#check
A comment containing <img src=x onerror=alert(1)> is bound with [innerHTML]. What happens? || The alert runs || *The image is kept and onerror is removed || Angular throws || The text is shown as code :: The sanitiser strips event handlers.
HttpClient's XSRF header is sent on… || every request || GET requests || *changing requests to your own origin || requests to any API :: It would leak or be useless elsewhere.
#cards
Cookie and header for CSRF :: `XSRF-TOKEN` and `X-XSRF-TOKEN`
What [innerHTML] removes :: Scripts, event handlers and unsafe elements
CSP support attribute :: `ngCspNonce`

@@ ng-arch | Structuring a large Angular app
#why
For senior and lead roles, the question is how you'd organise an app for five teams. Interviewers listen for boundaries: who may import what, and how you'd enforce it.
#model
A city with **districts**. Each has its own shops and streets, main roads connect them, and you don't walk through someone's living room to reach the station. A feature's public file is its front door.
#body
### Group by feature

```
src/app/
  core/         one per app: auth, layout, interceptors
  shared/ui/    buttons, dialogs: no business logic
  orders/
    data/       order.api.ts, order.store.ts
    feature/    order-list, order-detail
    ui/         order-status-badge
    orders.routes.ts
  catalog/
    …
```

Folders by type, such as `components/`, `services/` and `pipes/`, work for a small app. In a large one, a single change then touches five folders.

### Two kinds of components

| | Container | Presentational |
|---|---|---|
| Knows about | Stores, the router, APIs | Only its inputs |
| Sends changes through | Service methods | Outputs |
| Reuse | Low | High |
| Tests | Integration | Simple, or a story in Storybook |

It's a guide, not a law. A small feature doesn't need the split.

### Rules for imports

- Features don't import each other. Shared needs go into `shared` or a data library.
- `ui` never imports `feature` or `data`.
- Other parts use only what a feature exports on purpose.

Rules that aren't checked are soon forgotten. Use ESLint import rules, Sheriff, or the module boundary rule in **Nx**.

### Monorepo or micro frontends

| | Monorepo with libraries | Micro frontends |
|---|---|---|
| Deploy | Together, or per app | Each team separately |
| Shared versions | One | Must be coordinated |
| Cost | Build tooling | Runtime complexity, duplicate code, harder testing |

Choose micro frontends when **teams must release independently** and can't coordinate. With Angular that's usually Native Federation or Module Federation, loaded per route. Otherwise lazy routes and clear library boundaries give most of the benefit.

### Keep the first load small

Every feature has its own routes file loaded with `loadChildren`, and its services are provided in those routes. Then the code, and its state, exist only when the feature is open.
#pit
One `SharedModule` or barrel with everything :: A single import pulls in all of it and creates cycles. Export small pieces.
A feature that imports from another feature's folder :: The two can no longer be changed or loaded separately.
Micro frontends for a team of six :: You pay the cost without needing the independence.
A `utils` folder that keeps growing :: Put helpers next to the feature that uses them until a second one needs them.
#iq
How would you structure a large Angular app? :: By feature, each with its routes, data, feature and UI parts. Shared UI has no business logic. Features are lazy loaded and don't import each other, and a lint rule enforces that.
Container vs presentational components? :: Containers get data from stores and pass it down. Presentational ones have only inputs and outputs, so they're easy to reuse and test. I split when it helps, not everywhere.
When would you choose micro frontends? :: When several teams need to release independently and the organisation can carry the cost: a shared shell, version alignment and extra testing. For one or two teams a modular monolith is simpler.
What does Nx add? :: Generators, a graph of dependencies, boundary rules between libraries, caching, and running tests only for what a change affects.
How do you avoid circular dependencies? :: Let dependencies point one way: feature to data to shared. If two parts need each other, I extract the common piece. A lint rule catches new cycles.
How would you introduce structure to a messy app? :: Start with the area that changes most. Move it into a feature folder with a public file, add a lint rule for that boundary, then go on to the next. No large rewrite.
#take
- Organise by feature, not by file type.
- Dependencies point in one direction.
- Enforce boundaries with tools.
- Micro frontends solve a team problem, not a code problem.
- Provide feature services in the feature's routes.
#check
Orders needs a price formatter that lives in the catalog feature. Best move? || Import it from catalog || *Move it to a shared library || Copy it || Put it in app.config :: Features shouldn't depend on each other.
Which is a good reason for micro frontends? || Faster rendering || Smaller bundles || *Teams that must deploy independently || Using signals :: They usually add weight and complexity.
#cards
Direction of dependencies :: Feature to data to shared, never back
Enforces library boundaries in a monorepo :: Nx
Where feature-only services are provided :: In the feature's route `providers`

@@ ng-cdk | Accessible UI with the CDK and Angular Aria
#why
"Build a modal" and "make this dropdown accessible" are popular tasks. Knowing which parts Angular already gives you saves time, and knowing why they're needed is what gets you the job.
#model
The CDK is a **box of tested car parts** without paint: brakes, steering, seat belts. You choose the colour. Building your own brakes is possible, and it's rarely a good idea.
#body
### Three layers

| Package | Gives you | Looks |
|---|---|---|
| `@angular/aria` | Accessible patterns as directives: tabs, menu, listbox, combobox, tree, grid, accordion, toolbar | None |
| `@angular/cdk` | Overlays, dialogs, focus, drag and drop, virtual scrolling | None |
| `@angular/material` | Finished components | Material Design |

Angular Aria is stable since Angular 22. It handles roles, states, keyboard use and focus. You write the HTML and CSS.

```
import { Component } from '@angular/core';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';

@Component({
  selector: 'app-product-tabs',
  imports: [Tabs, TabList, Tab, TabPanel, TabContent],
  template: `
    <div ngTabs>
      <div ngTabList selectedTab="details" aria-label="Product">
        <button ngTab value="details">Details</button>
        <button ngTab value="reviews">Reviews</button>
      </div>
      <div ngTabPanel value="details"><ng-template ngTabContent>Size and weight</ng-template></div>
      <div ngTabPanel value="reviews"><ng-template ngTabContent>Four stars</ng-template></div>
    </div>
  `,
})
export class ProductTabs {}
```

### A dialog

```
import { Component, inject } from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-confirm',
  template: `
    <h2 id="confirm-title">Delete {{ data.name }}?</h2>
    <p>You can’t undo this.</p>
    <button type="button" (click)="ref.close(false)">Keep it</button>
    <button type="button" (click)="ref.close(true)">Delete</button>
  `,
})
export class Confirm {
  ref = inject<DialogRef<boolean>>(DialogRef);
  data = inject<{ name: string }>(DIALOG_DATA);
}

@Component({ selector: 'app-files', template: `<button type="button" (click)="remove()">Delete file</button>` })
export class Files {
  private dialog = inject(Dialog);
  remove() {
    this.dialog
      .open<boolean>(Confirm, { data: { name: 'report.pdf' }, ariaLabelledBy: 'confirm-title' })
      .closed.subscribe(ok => console.log(ok ? 'delete' : 'keep'));
  }
}
```

The CDK dialog does what people forget: it moves focus in, **keeps it inside**, closes with Escape, stops background scrolling, and returns focus to the button afterwards.

### Small helpers

- `LiveAnnouncer.announce('3 results')` tells screen readers about a change on the page.
- `cdkTrapFocus` keeps focus inside an element.
- `FocusMonitor` tells you whether focus came from the keyboard or the mouse.
- `cdk-virtual-scroll-viewport` shows only the visible rows.

### After a route change

The browser doesn't announce a new page in a single-page app. Give each route a `title`, then move focus to the main heading when navigation ends.
#pit
A clickable div as a button :: No keyboard, no role, no focus. Use `<button>`.
`role="menu"` for a list of links :: That role promises arrow-key behaviour. A `nav` with links is enough.
A dialog without a name :: Screen readers only say "dialog". Point `aria-labelledby` to its heading.
Removing the focus outline :: Keyboard users lose their place. Style `:focus-visible` instead.
#iq
What is the Angular CDK? :: A set of behaviours without styling: overlays, dialogs, focus management, drag and drop, virtual scrolling. Angular Material is built on it, and it's the base for your own design system.
CDK vs Angular Aria vs Material? :: Aria gives accessible patterns such as tabs and menus as directives. The CDK gives lower-level behaviour such as overlays. Material gives finished components with a design.
What must an accessible modal do? :: Have the dialog role and a name, take focus when it opens, keep it inside, close with Escape, make the background inert and return focus to where it was.
How do you make a single-page app accessible on navigation? :: Set the page title per route, move focus to the new page's heading or main region, and offer a skip link.
How do you test accessibility? :: Automated checks with axe in unit or end-to-end tests, then by hand: use only the keyboard, and try a screen reader on the main flows. Tools find only part of the problems.
How would you build a design system on Angular? :: Native elements first, then Aria and CDK for behaviour, CSS variables for design tokens, and Storybook with accessibility checks. Wrap them in components with small, stable APIs.
#take
- Start with native elements.
- Aria for patterns, the CDK for behaviour, Material for a finished look.
- A modal has to manage focus.
- Announce changes people can't see.
- Test with a keyboard.
#check
Your design team wants custom-looking tabs with correct keyboard behaviour. Use… || Material with overrides || *Angular Aria tabs || Divs with click handlers || role="tab" only :: Behaviour without styles is what Aria offers.
What should happen to focus when a dialog closes? || It goes to body || It goes to the first link || *It returns to the element that opened it || Nothing :: Otherwise keyboard users start from the top.
#cards
Tell a screen reader about a change :: `LiveAnnouncer`
Keep focus inside an element :: `cdkTrapFocus`
Accessible patterns without styles :: `@angular/aria`

@@ ng-output | Predict the output: Angular and RxJS
#why
Short "what does this log?" snippets are quick to ask and hard to fake. They test whether you know when a `computed` runs, when an effect runs and in which order hooks fire.
#model
Read the code like a **train timetable**: what leaves now, what waits for the next train, and what never leaves because nobody bought a ticket.
#body
Say your answer aloud before you open each one.

### 1. A computed that's read twice

```
const n = signal(1);
const double = computed(() => { console.log('run'); return n() * 2; });

n.set(2);
n.set(3);
console.log('read');
double();
double();
```

?> **Logs:** `read`, `run`. Nothing runs until the first read, and the second read uses the cached value.

### 2. An effect and two writes

```
constructor() {
  const n = signal(0);
  effect(() => console.log('effect', n()));
  n.set(1);
  n.set(2);
  console.log('end');
}
```

?> **Logs:** `end`, `effect 2`. The effect is scheduled, so it runs after the constructor and sees only the last value.

### 3. Parent and child hooks

Parent and Child both log in their constructor, `ngOnInit` and `ngAfterViewInit`. The parent's template contains the child.

?> **Logs:** `parent constructor`, `child constructor`, `parent init`, `child init`, `child view`, `parent view`. A parent's view is ready only when its children's views are.

### 4. Is an observable asynchronous?

```
console.log('A');
of(1, 2).subscribe(v => console.log(v));
from(Promise.resolve(3)).subscribe(v => console.log(v));
console.log('B');
```

?> **Logs:** `A`, `1`, `2`, `B`, `3`. `of` sends its values immediately. Only the promise waits for a microtask.

### 5. Subject or BehaviorSubject

```
const s = new Subject<number>();
const b = new BehaviorSubject<number>(0);
s.next(1);
b.next(1);
s.subscribe(v => console.log('s', v));
b.subscribe(v => console.log('b', v));
s.next(2);
```

?> **Logs:** `b 1`, `s 2`. The Subject's first value came before anybody listened.

### 6. switchMap with quick values

```
from([1, 2, 3]).pipe(
  switchMap(v => of(v).pipe(delay(10))),
).subscribe(v => console.log(v));
```

?> **Logs:** `3`. Each new value cancels the one before. With `mergeMap` it would be `1`, `2`, `3`.

### 7. combineLatest

```
combineLatest([of(1, 2), of('x', 'y')]).subscribe(v => console.log(v));
```

?> **Logs:** `[2, 'x']`, `[2, 'y']`. The first source finishes before the second starts, so its `1` is already gone.

### 8. A mutated signal

```
items = signal(['a']);
add() {
  this.items().push('b');
  console.log(this.items().length);
}
```

?> **Logs:** `2`, but the screen still shows one item. The array changed and the signal was never told.
#play Try the RxJS ones yourself
const { of, from, Subject, BehaviorSubject, combineLatest, switchMap, mergeMap, delay } = rxjs;

console.log('A');
of(1, 2).subscribe(v => console.log(v));
from(Promise.resolve(3)).subscribe(v => console.log('promise', v));
console.log('B');

const b = new BehaviorSubject(0);
b.next(1);
b.subscribe(v => console.log('behavior', v));

combineLatest([of(1, 2), of('x', 'y')]).subscribe(v => console.log('latest', JSON.stringify(v)));

// Change switchMap to mergeMap
from([1, 2, 3]).pipe(switchMap(v => of(v).pipe(delay(10)))).subscribe(v => console.log('inner', v));
#playhtml
<script src="https://cdnjs.cloudflare.com/ajax/libs/rxjs/7.8.1/rxjs.umd.min.js"></script>
#pit
Saying "observables are async" :: They can be either. `of` and `from([…])` send synchronously.
Expecting an effect right after `set` :: It's scheduled and runs later, once.
Counting on `computed` to run :: If nobody reads it, its function never runs.
Answering without a reason :: Interviewers want to hear why. Say the rule first, then the result.
#iq
When does an effect run for the first time? :: Not where it's created. Angular schedules it, so the rest of the constructor runs first. After that it runs once for each batch of changes.
Why does the child's view hook run before the parent's? :: The parent's view includes the child, so it's complete only after the child's view is.
How many times does a `computed` run if three dependencies change? :: At most once, at the next read. Changes only mark it as out of date.
Are observables synchronous or asynchronous? :: It depends on the source. `of(1)` sends during `subscribe`. Timers, HTTP and promises send later.
What does `combineLatest` log if one source never emits? :: Nothing. It waits until every source has sent at least one value. `startWith` gives a source an initial value.
Why does the last value win with `switchMap`? :: Each new outer value unsubscribes from the previous inner observable, so only the latest can still send.
#take
- `computed` runs when read, at most once per change.
- Effects run after the current code, with the latest values.
- Children's views are ready before the parent's.
- `of` is synchronous, and promises aren't.
- Mutation changes data but notifies nobody.
#check
A computed has a console.log inside and nothing reads it. After its signal changes five times, how many logs? || 5 || 1 || *0 || 6 :: Lazy means no reader, no run.
of(1).subscribe(() => log('x')); log('y') gives… || y, x || *x, y || only y || It depends :: of sends synchronously.
#cards
Order of view hooks :: Child first, then parent
First value a late BehaviorSubject subscriber gets :: The current one
combineLatest starts when… :: Every source has emitted once

@@ ng-machine | Machine coding: a searchable table
#why
Angular machine coding rounds usually give you 45 to 60 minutes for a small screen with data. A table with search, sorting and pages is the most common one, and it maps neatly to signals.
#model
Think of a **water filter with stages**: all rows go in at the top, then search, then sort, then the page. Each stage only knows the one before it, so you can test and explain them one at a time.
#body
### Before you type

Ask a few things: how many rows, does the server or the browser do the filtering, and should the state be in the URL? Then say your plan: a few signals for what the user controls, and a chain of `computed` for the rest.

### The solution

```
import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

interface Product { id: number; name: string; price: number }
type Column = 'name' | 'price';

@Component({
  selector: 'app-product-table',
  imports: [CurrencyPipe],
  template: `
    <label>Search <input type="search" [value]="query()" (input)="query.set($any($event.target).value)" /></label>
    <p role="status">{{ sorted().length }} products</p>

    <table>
      <thead>
        <tr>
          @for (c of columns; track c) {
            <th [attr.aria-sort]="sort().by === c ? (sort().up ? 'ascending' : 'descending') : null">
              <button type="button" (click)="sortBy(c)">{{ c }}</button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (p of rows(); track p.id) {
          <tr><td>{{ p.name }}</td><td>{{ p.price | currency: 'INR' }}</td></tr>
        } @empty {
          <tr><td colspan="2">No products match “{{ query() }}”.</td></tr>
        }
      </tbody>
    </table>

    <button type="button" [disabled]="page() === 1" (click)="page.set(page() - 1)">Previous</button>
    Page {{ page() }} of {{ pages() }}
    <button type="button" [disabled]="page() === pages()" (click)="page.set(page() + 1)">Next</button>
  `,
})
export class ProductTable {
  products = input.required<Product[]>();
  pageSize = input(10);

  readonly columns: Column[] = ['name', 'price'];
  query = signal('');
  sort = signal<{ by: Column; up: boolean }>({ by: 'name', up: true });

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.products().filter(p => p.name.toLowerCase().includes(q)) : this.products();
  });
  sorted = computed(() => {
    const { by, up } = this.sort();
    const dir = up ? 1 : -1;
    return this.filtered().toSorted((a, b) =>
      dir * (by === 'price' ? a.price - b.price : a.name.localeCompare(b.name)),
    );
  });
  pages = computed(() => Math.max(1, Math.ceil(this.sorted().length / this.pageSize())));
  page = linkedSignal({ source: this.sorted, computation: () => 1 });
  rows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.sorted().slice(start, start + this.pageSize());
  });

  sortBy(by: Column) {
    this.sort.update(s => ({ by, up: s.by === by ? !s.up : true }));
  }
}
```

### Why it scores well

- **Nothing is stored twice.** Only the query, the sort and the page are state.
- **The page resets by itself.** `linkedSignal` goes back to page 1 whenever the filtered or sorted list changes. Forgetting this is the most common bug in this task.
- **No input is changed.** `toSorted` returns a new array. `sort()` would reorder the parent's data.
- **It's accessible.** Real buttons, `aria-sort`, and a status message with the number of results.

### If there's time

Put the state in query params, debounce the search if the server filters, add a loading and an error state, use virtual scrolling for thousands of rows, and write one test: search for something on page 3 and expect page 1.

### Other tasks to practice

A typeahead with `switchMap`, a nested comment tree with a recursive component, a star rating with `ControlValueAccessor`, a multi-step form, and a countdown timer that cleans up.
#pit
Keeping `filteredProducts` as a separate signal set by hand :: It gets out of step. Derive it.
`this.products().sort()` :: It changes the parent's array.
Staying on page 5 after a search :: The table looks empty. Reset the page.
Writing silently for 40 minutes :: Explain what you're doing, and get a basic version working early.
#iq
How would you approach a machine coding task? :: Clarify for two minutes, list the state and what can be derived, get the simplest version working, then add features in order of value. I talk through decisions and leave time for edge cases.
Client-side or server-side filtering? :: Client-side for a few hundred rows that are already loaded. For large or changing data, the server filters, sorts and pages, and the component sends those as query params.
How do you keep table state in the URL? :: Read the query params as inputs with `withComponentInputBinding` and update them with `router.navigate` and `queryParamsHandling: 'merge'`. Refresh, back and sharing then work.
How do you make the search fast with 10,000 rows? :: Debounce the input, filter in a `computed` so it runs only when needed, and render only the visible rows with pages or virtual scrolling. Rendering is usually slower than filtering.
How would you make the table reusable? :: Columns as an input with a key, a label and an optional cell template, a generic row type, and outputs for row actions. Data loading stays outside.
What would you test? :: That searching resets the page, that sorting twice reverses the order, the empty state, and that the last page shows the remaining rows.
#take
- List the state, then derive everything else.
- Filter, sort, then slice.
- Reset the page when the list changes.
- Never sort an input in place.
- Get it working first, then improve it aloud.
#check
After searching, the table is empty although there are 3 matches. Why? || Sorting failed || *The page number is still from the longer list || track is wrong || The pipe threw :: Page 4 of a one-page list has no rows.
Which values should be writable state in this task? || filtered, sorted, rows || *query, sort and page || pages and rows || All of them :: The rest can be calculated.
#cards
Order of the pipeline :: Filter, sort, page
Reset page when the list changes :: `linkedSignal` with the list as its source
Sort without changing the original :: `toSorted()`
