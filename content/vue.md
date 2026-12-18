@@ vu-basics | Templates, directives and single-file components
#why
Vue rounds start with the template: which directive does what, `v-if` against `v-show`, and why `v-for` needs a key. They're quick questions, so short, exact answers make a strong first impression.
#model
A single-file component is a **lunch box** with three compartments: logic, template and style. Everything one component needs travels together. Directives are the **instructions on the lid**: show this, repeat that, listen here.
#body
```
<script setup lang="ts">
import { computed, ref } from 'vue'

const items = ref([
  { id: 1, name: 'Notebook', price: 120 },
  { id: 2, name: 'Pen', price: 20 },
])
const total = computed(() => items.value.reduce((sum, i) => sum + i.price, 0))

function remove(id: number) {
  items.value = items.value.filter(i => i.id !== id)
}
</script>

<template>
  <ul v-if="items.length">
    <li v-for="item in items" :key="item.id">
      {{ item.name }}: ₹{{ item.price }}
      <button type="button" :aria-label="`Remove ${item.name}`" @click="remove(item.id)">Remove</button>
    </li>
  </ul>
  <p v-else>Your cart is empty.</p>
  <p>Total: ₹{{ total }}</p>
</template>

<style scoped>
li { display: flex; gap: 12px; }
</style>
```

`<script setup>` runs once for **each component instance**. Its top-level variables and imports are available in the template. Refs are unwrapped there, so you write `total`, not `total.value`.

### Directives to know

| Directive | Short form | Does |
|---|---|---|
| `v-bind:href` | `:href` | Binds an attribute or prop |
| `v-on:click` | `@click` | Listens to an event |
| `v-model` | | Two-way binding for inputs and components |
| `v-if`, `v-else-if`, `v-else` | | Creates or removes |
| `v-show` | | Toggles `display: none` |
| `v-for` | | Repeats |
| `v-html` | | Inserts raw HTML, so it's an XSS risk |

Event **modifiers** cover common cases: `@submit.prevent`, `@click.stop`, `@keyup.enter`.

### v-if or v-show

`v-if` destroys and recreates the element and the components in it, so it costs more to toggle and nothing while false. `v-show` renders once and only changes CSS. Use `v-show` for things toggled often, and `v-if` for things rarely shown.

### Scoped styles

`scoped` adds a data attribute so the rules apply only to this component's elements. `:deep(.child)` reaches into a child when you need it.
#pit
Using the index as a key :: After a delete or sort, Vue reuses the wrong elements, so input text and state jump to another row.
`v-if` and `v-for` on one element :: In Vue 3 `v-if` is evaluated first and can't see the loop variable. Filter in a `computed`, or put `v-for` on a `<template>`.
`v-html` with user content :: It runs whatever they wrote. Sanitise it or use normal text.
Forgetting `.value` in the script :: `items = []` on a const ref fails. Templates unwrap refs, scripts don't.
#iq
`v-if` vs `v-show`? :: `v-if` adds and removes the element, including component state and lifecycle. `v-show` keeps it and toggles CSS display. Frequent toggling favours `v-show`, and content that's rarely shown favours `v-if`.
Why does `v-for` need a key? :: The key tells Vue which element belongs to which item, so it can move elements instead of changing them in place. Without a stable key, component state and input values can end up on the wrong row.
What is `<script setup>`? :: A shorter way to use the Composition API in a single-file component. Top-level bindings are exposed to the template without a return, imports register components, and the compiler output is faster.
How does `v-model` work on an input? :: It's `:value` plus an `@input` listener that updates the variable. For checkboxes and selects it uses `checked` and `change`. Modifiers are `.trim`, `.number` and `.lazy`.
What does `{{ }}` do with HTML? :: It escapes it and shows it as text, which protects against XSS. Only `v-html` inserts raw HTML.
How do scoped styles work? :: The compiler adds a unique data attribute to the component's elements and to each selector. The styles don't leak out, except that a child's root element can be styled by both.
#take
- A component keeps logic, template and style together.
- `:` binds and `@` listens.
- `v-if` creates and destroys, `v-show` hides.
- Keys must be stable and unique.
- Templates unwrap refs.
#check
A tab panel is toggled dozens of times a minute and is costly to render. Use… || v-if || *v-show || v-html || v-once :: It renders once and then only changes CSS.
Which is safe for showing a user's comment? || v-html || *{{ comment }} || innerHTML in onMounted || :innerHTML :: Interpolation escapes HTML.
#cards
Short form of v-bind and v-on :: `:` and `@`
In Vue 3, v-if and v-for on one element :: `v-if` runs first
Style a child from scoped CSS :: `:deep()`

@@ vu-reactivity | Reactivity: ref, reactive and proxies | viz=vureact | vue=1
#why
Reactivity is the heart of Vue and its most asked senior topic. You need to explain how Vue knows what to update, and why destructuring a reactive object breaks it.
#model
A **library with a sign-out sheet**. When a function reads a value, the librarian writes down its name. When that book changes, the librarian calls everyone on the sheet. Photocopy the page and take it home, and nobody can call you about changes. That's destructuring.
#body
Vue 3 wraps objects in a JavaScript `Proxy`. Reading a property **tracks** the running effect, and writing a property **triggers** the effects that read it. Templates, `computed` and watchers are all such effects.

```
import { reactive, ref, toRefs } from 'vue'

const count = ref(0)                 // any value, read through .value
const user = reactive({ name: 'Asha', city: 'Pune' })   // objects only

count.value++
user.city = 'Delhi'

const { name } = user                // a plain string, no longer connected
const { city } = toRefs(user)        // a ref that stays connected
```

### ref or reactive

| | `ref` | `reactive` |
|---|---|---|
| Holds | Anything | Objects, arrays, Map, Set |
| Access | `.value` in scripts | Direct |
| Replace the whole value | Yes | No, the connection is lost |
| Destructure | Safe, you pass the ref | Loses reactivity |

Use `ref` by default. A function can pass a ref around without losing the connection, and `.value` makes reactive reads easy to see.

### Deep by default

Nested objects become reactive too. For large data you never change in place, `shallowRef` tracks only the replacement of `.value` and avoids creating thousands of proxies. `markRaw` keeps something like a chart instance out of the system completely.

### Updates are batched

Vue collects changes and updates the DOM once, in a microtask. Three changes in one function give one render. `await nextTick()` waits for that update.

### Vue 2 was different

Vue 2 used getters and setters created in advance, so it couldn't see new properties or `list[0] = x`, and you needed `Vue.set`. Proxies removed that limit.
#play Reactive or not?
const { createApp, reactive, ref, toRefs, watchEffect } = Vue;

createApp({
  setup() {
    const state = reactive({ count: 0 });
    const { count: copy } = state;             // a plain number
    const { count: linked } = toRefs(state);   // a ref
    const runs = ref(0);

    watchEffect(() => { console.log('the effect read count:', state.count); });

    function addThree() {
      state.count++; state.count++; state.count++;   // three writes, one update
      console.log('three writes done');
    }
    return { state, copy, linked, addThree };
  },
}).mount('#app');
#playhtml
<div id="app">
  <p>state.count: <b>{{ state.count }}</b></p>
  <p>toRefs: <b>{{ linked }}</b></p>
  <p>destructured: <b>{{ copy }}</b></p>
  <button @click="addThree">Add three</button>
</div>
#pit
Destructuring a `reactive` object :: You copy the current value. Use `toRefs`, or keep the object.
Reassigning a reactive object :: `state = reactive({…})` leaves the template on the old object. Use a `ref`, or `Object.assign`.
Comparing a proxy with the original :: `reactive(obj) === obj` is false. Compare ids instead.
Putting class instances such as charts or maps in a ref :: Deep proxies can break them and slow them down. Use `shallowRef` or `markRaw`.
#iq
How does Vue 3's reactivity work? :: Objects are wrapped in a Proxy and refs use a getter and setter. A read during an effect records the dependency, and a write runs the effects that depend on it. Component rendering is one of those effects.
`ref` vs `reactive`? :: `ref` holds any value behind `.value` and can be replaced. `reactive` works only for objects and loses its connection when destructured or reassigned. I use `ref` by default.
Why does a ref need `.value`? :: JavaScript can't detect reads and writes of a plain variable. A property access on an object can be intercepted, so the value lives in one. Templates unwrap it for you.
Why did destructuring break my component? :: The destructured variable is a copy of a primitive value with no link to the proxy. Use `toRefs`, `toRef` or a `computed`.
`shallowRef` vs `ref`? :: `ref` makes nested objects reactive. `shallowRef` reacts only when `.value` is replaced. It suits large immutable data and third-party instances.
How does Vue 2 reactivity differ? :: Vue 2 converted existing properties to getters and setters with `Object.defineProperty`. It missed added properties and array index changes, so `Vue.set` was needed. Proxies catch all of these.
What is `nextTick`? :: DOM updates are batched and run asynchronously. `await nextTick()` resumes after the DOM has been updated, for example to focus an input you've just shown.
#take
- Reading tracks and writing triggers.
- Prefer `ref`.
- Destructuring a reactive object copies values.
- Several changes lead to one DOM update.
- Use `shallowRef` for large or foreign objects.
#check
const { page } = reactive({ page: 1 }) and then page is shown in the template. After the object changes, the screen… || updates || *stays the same || throws || updates on the next click :: page is a plain number.
You show an input with v-if and want to focus it. What first? || setTimeout 500 || *await nextTick() || forceUpdate || Nothing :: The element exists after the DOM update.
#cards
What reading and writing do :: Read tracks, write triggers
Keep reactivity when destructuring :: `toRefs(state)`
Reactive only at the top level :: `shallowRef`

@@ vu-computed | computed, watch and watchEffect | vue=1
#why
"`computed` or `watch`?" separates people who derive state from people who synchronise it by hand. Interviewers also ask about cancelling old requests, which is where watchers are tricky.
#model
`computed` is a **live total on a receipt**: always right, nobody updates it. `watch` is a **doorbell**: it rings when something happens, and you decide what to do.
#body
```
<script setup lang="ts">
import { computed, onWatcherCleanup, ref, watch } from 'vue'

const query = ref('')
const results = ref<string[]>([])
const canSearch = computed(() => query.value.trim().length > 1)

watch(query, async q => {
  if (!canSearch.value) {
    results.value = []
    return
  }
  const controller = new AbortController()
  onWatcherCleanup(() => controller.abort())
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
    results.value = await res.json()
  } catch (e) {
    if ((e as Error).name !== 'AbortError') throw e
  }
})
</script>

<template>
  <input v-model="query" aria-label="Search" />
  <p v-for="r in results" :key="r">{{ r }}</p>
</template>
```

`onWatcherCleanup` (Vue 3.5) runs before the next call and when the watcher stops, so an old response can't overwrite a newer one. Register it **before** the first `await`.

### Which one?

| | `computed` | `watch` | `watchEffect` |
|---|---|---|---|
| Returns | A cached value | Nothing | Nothing |
| Runs | When read, if something changed | When the source changes | At once, then on changes |
| Dependencies | Found automatically | You name the source | Found automatically |
| Old value | No | Yes | No |
| Use for | Deriving | Requests, storage, logging | Simple effects with several inputs |

### What to pass to watch

- A ref: `watch(query, …)`
- A getter: `watch(() => props.id, …)`
- A list: `watch([a, b], …)`

`watch(props.id, …)` is wrong, because it passes the current value, not a source.

Options: `immediate` runs it at once, `deep` follows nested changes and is slow on large objects, `once` stops after the first call, and `flush: 'post'` runs after the DOM update.

### computed or a method

A method in a template runs on every render. A `computed` keeps its result until a dependency changes.
#play Count the runs
const { createApp, computed, ref, watch, watchEffect } = Vue;

createApp({
  setup() {
    const first = ref('Asha'), last = ref('Rao'), clicks = ref(0);

    const full = computed(() => { console.log('computed ran'); return first.value + ' ' + last.value; });
    const byMethod = () => { console.log('method ran'); return first.value + ' ' + last.value; };

    watch(full, (now, before) => console.log('watch:', before, '->', now));
    watchEffect(() => console.log('watchEffect:', full.value));

    return { first, clicks, full, byMethod };
  },
}).mount('#app');
#playhtml
<div id="app">
  <input v-model="first" aria-label="First name">
  <p>{{ full }} / {{ byMethod() }}</p>
  <button @click="clicks++">Unrelated change: {{ clicks }}</button>
</div>
#pit
Using `watch` to set a value you could compute :: You get an extra render and a moment when the two disagree. Use `computed`.
Side effects inside a `computed` :: It may run at times you don't expect, or not at all. Keep it pure.
Sorting in place in a `computed` :: `list.value.sort()` changes the source. Copy first: `[...list.value].sort()` or `toSorted()`.
Dependencies after `await` in `watchEffect` :: Only reads before the first `await` are tracked.
#iq
`computed` vs `watch`? :: `computed` derives a value and caches it. `watch` runs code when something changes, such as a request or saving to storage. If the result is a value for the template, it should be a `computed`.
`watch` vs `watchEffect`? :: `watch` names its source, runs lazily and gives the old value. `watchEffect` runs at once and tracks whatever it reads. I use `watch` when I need control over what triggers it.
How do you watch a prop or an object's property? :: Pass a getter: `watch(() => props.userId, load)`. Passing `props.userId` gives a plain value that never changes.
How do you handle race conditions in a watcher? :: Cancel the previous request with an AbortController in `onWatcherCleanup`, or in the `onCleanup` argument in older versions. Otherwise a slow old response can replace the new one.
Is `computed` lazy? :: Yes. It runs when it's first read, keeps the result, and recalculates on the next read after a dependency changed.
Can a computed be writable? :: Yes, with `get` and `set`. It's used to wrap a store value for `v-model`. Most of the time `defineModel` or a plain event is clearer.
What does `flush: 'post'` do? :: It runs the watcher after Vue has updated the DOM. By default watchers run before the component updates, so they see the old DOM.
#take
- Derive with `computed`, react with `watch`.
- Watch a ref or a getter, never a plain value.
- Cancel old work in `onWatcherCleanup`.
- Keep computeds pure.
- `watchEffect` runs at once.
#check
fullName depends on two refs and is shown in the template. Use… || watch || watchEffect || *computed || a method :: It's a derived value.
watch(props.id, load) never fires. Why? || Props can't be watched || It needs deep || *It received a value, not a source || It needs nextTick :: Use () => props.id.
#cards
Runs immediately and tracks automatically :: `watchEffect`
Watch a single prop :: `watch(() => props.id, fn)`
Cancel old work in a watcher :: `onWatcherCleanup` (3.5+)

@@ vu-comm | Props, emits, v-model and provide/inject
#why
Component communication is asked in every Vue interview, often with a small exercise: "build an input component that works with `v-model`". The modern answer is one line, and you should also know what it does underneath.
#model
Props are a **parcel from the parent**: you can use what's inside, not repaint it. Emits are a **reply card**. `provide` is a **radio station** that any descendant can tune in to.
#body
```
<script setup lang="ts">
const { label, max = 5 } = defineProps<{ label: string; max?: number }>()
const emit = defineEmits<{ rated: [stars: number] }>()
const value = defineModel<number>({ default: 0 })

function pick(n: number) {
  value.value = n      // updates the parent through v-model
  emit('rated', n)
}
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <button v-for="n in max" :key="n" type="button" :aria-pressed="n <= value" @click="pick(n)">{{ n }}</button>
  </fieldset>
</template>
```

Used as: `<StarRating v-model="delivery" label="Delivery" @rated="track" />`

`defineProps`, `defineEmits` and `defineModel` are compiler macros, so you don't import them.

### What v-model means on a component

`v-model="x"` is short for `:modelValue="x" @update:modelValue="x = $event"`. `defineModel()` (Vue 3.4) creates that prop and event and gives you a ref that writes back. You can have several: `v-model:title` and `v-model:body`.

### Props are read-only

Data flows one way, from parent to child. If a child needs its own version, derive it with `computed` or copy it into a `ref`. Props destructured in `<script setup>` stay reactive since Vue 3.5. Pass them to `watch` as a getter: `watch(() => label, …)`.

### Choosing a way

| Need | Use |
|---|---|
| Parent to child | Props |
| Child to parent | Emits |
| A form control | `defineModel` |
| Deep descendants: theme, form context | `provide` and `inject` |
| Unrelated parts of the app | Pinia |

Provide a readonly ref together with functions that change it, so descendants can't modify it directly. Use an `InjectionKey` symbol to keep the type.
#pit
Mutating a prop :: Vue warns, and the parent overwrites it on the next render. Emit an event instead.
Changing a nested object inside a prop :: It works, because the reference is shared, and it hides who changed the data. Avoid it.
Providing a plain value :: `provide('theme', theme.value)` sends a copy. Provide the ref itself.
Undeclared emits :: An event not in `defineEmits` is treated as a native listener on the root element and can fire twice.
#iq
How do components communicate in Vue? :: Props down and events up. `v-model` combines them for controls. `provide` and `inject` reach deep descendants, and Pinia shares state across the app.
How does `v-model` work on a custom component? :: It passes a `modelValue` prop and listens for `update:modelValue`. `defineModel()` sets up both and returns a writable ref.
Why can't you mutate props? :: The parent owns the data. If children changed it, you couldn't tell where a change came from, and the parent's next render would overwrite it. Emit an event or use a local copy.
`provide`/`inject` vs Pinia? :: `provide` is limited to one part of the tree, which suits component libraries, forms and tabs. Pinia is for app-wide state and has dev tools and plugins.
Are destructured props reactive? :: Since Vue 3.5, yes, inside `<script setup>`: the compiler turns the variable back into a props access. In older versions it lost reactivity and you needed `toRefs(props)`.
What are fallthrough attributes? :: Attributes such as `class`, `id` or listeners that aren't declared as props or emits. They go to the single root element. Set `inheritAttrs: false` and bind `$attrs` to place them elsewhere.
#take
- Props go down, events go up, and props are read-only.
- `defineModel` is the modern way to support `v-model`.
- Provide refs, not their values.
- Declare every event you emit.
- Use Pinia when the sharing crosses the tree.
#check
A child wants to change a value it got as a prop. It should… || assign to the prop || use $parent || *emit an event or use defineModel || use v-html :: The parent owns the value.
v-model="name" on a component is short for… || :value and @input || *:modelValue and @update:modelValue || :name and @name || provide and inject :: Those are the default prop and event.
#cards
Macro for v-model support :: `defineModel()`
Where undeclared attributes go :: The component's root element
Typed key for provide/inject :: `InjectionKey<T>`

@@ vu-slots | Slots, Teleport and KeepAlive | vue=1
#why
Slots are how reusable Vue components stay flexible. The scoped slot is the part candidates often can't explain, and it's the basis of every table and list component.
#model
A normal slot is a **picture frame** you fill. A scoped slot is a **cake shop**: the shop bakes the cake (the data) and hands it to you, and you decide the decoration.
#body
### Named and scoped slots

```
<script setup lang="ts" generic="T extends { id: number }">
defineProps<{ items: T[] }>()
defineSlots<{
  header?(): unknown
  default(props: { item: T; index: number }): unknown
  empty?(): unknown
}>()
</script>

<template>
  <slot name="header" />
  <ul v-if="items.length">
    <li v-for="(item, index) in items" :key="item.id">
      <slot :item="item" :index="index" />
    </li>
  </ul>
  <slot v-else name="empty"><p>Nothing here yet.</p></slot>
</template>
```

The parent decides how each row looks:

```
<DataList :items="users">
  <template #header><h2>Users</h2></template>
  <template #default="{ item }">
    <strong>{{ item.name }}</strong> {{ item.email }}
  </template>
</DataList>
```

Slot content is compiled in the **parent's scope**: it sees the parent's variables. The values in `#default="{ item }"` are the child passing data back. Content inside `<slot>` is the fallback.

### Built-in components

| Component | Does | Watch out for |
|---|---|---|
| `<Teleport to="body">` | Renders elsewhere in the DOM, for dialogs and toasts | Props, events and provide still follow the component tree |
| `<KeepAlive>` | Keeps inactive components in memory | Use `onActivated` and `onDeactivated`, and limit with `max` |
| `<Transition>` | Adds classes while entering and leaving | One element at a time. Lists need `<TransitionGroup>` |
| `<Suspense>` | Shows a fallback while async children load | Still experimental |

### Dynamic and async components

`<component :is="tabs[current]" />` switches components. `defineAsyncComponent(() => import('./Chart.vue'))` loads one only when it's first rendered.
#play A renderless list with a scoped slot
const { createApp, ref } = Vue;

const FilterList = {
  props: { items: Array },
  setup() { return { query: ref('') }; },
  template: `
    <input v-model="query" placeholder="Filter" aria-label="Filter">
    <ul>
      <li v-for="item in items.filter(i => i.name.toLowerCase().includes(query.toLowerCase()))" :key="item.id">
        <slot :item="item">{{ item.name }}</slot>
      </li>
    </ul>`,
};

createApp({
  components: { FilterList },
  setup() {
    return { people: [
      { id: 1, name: 'Asha', role: 'Designer' },
      { id: 2, name: 'Ravi', role: 'Developer' },
      { id: 3, name: 'Meera', role: 'Tester' },
    ] };
  },
}).mount('#app');
#playhtml
<div id="app">
  <filter-list :items="people">
    <template #default="{ item }"><b>{{ item.name }}</b> works as a {{ item.role }}</template>
  </filter-list>
</div>
#pit
Expecting slot content to see the child's data :: It can't. The child must pass it as slot props.
KeepAlive with everything in it :: Memory grows and timers keep running. Set `max` and pause work in `onDeactivated`.
Objects in a ref for `:is` :: Vue warns when a component definition is made reactive. Use `shallowRef` or a plain map.
A modal without Teleport :: A parent with `overflow: hidden` or a `transform` clips it.
#iq
What are slots? :: Places in a component where the parent can insert its own markup. A component can have a default slot and several named ones, each with fallback content.
What is a scoped slot? :: A slot that passes data from the child to the parent's content, such as the current row. The child controls the data and loop, and the parent controls how it looks.
Slots vs props? :: Props pass data, slots pass markup. If you're adding props such as `iconLeft` and `titleHtml`, a slot is usually cleaner.
When do you use Teleport? :: For dialogs, menus and toasts that must escape a parent's overflow or stacking context. It moves the DOM, while the component relationship stays the same.
What does KeepAlive do? :: It keeps a component's instance and DOM when you switch away, so form input and scroll position survive. The hooks `onActivated` and `onDeactivated` run instead of mounting again.
Scoped slots vs composables for sharing logic? :: Composables share logic without adding components, so they're the default choice. Scoped slots are right when the component also owns markup or rendering, as in a virtual list.
#take
- Slots pass markup, and scoped slots also pass data back.
- Slot content sees the parent's scope.
- Teleport moves DOM, not the component relationship.
- KeepAlive needs a limit and pause logic.
- Load heavy components with `defineAsyncComponent`.
#check
A table should let its user design each cell. Use… || v-html || provide || *a scoped slot || an event :: The table passes the row, and the parent renders it.
A tab with a half-filled form loses its input when you switch. Fix it with… || Teleport || *KeepAlive || Transition || nextTick :: The instance stays in memory.
#cards
Pass data from child to slot content :: `<slot :item="item" />`
Hook when a kept-alive component returns :: `onActivated`
Render a dialog under body :: `<Teleport to="body">`

@@ vu-lifecycle | Lifecycle hooks and template refs
#why
Lifecycle questions look simple, and the follow-ups aren't: where do you fetch data, which hooks run on the server, and how do you clean up a listener?
#model
A **theatre show**. `setup` is writing the script, `onMounted` is the curtain going up with the set in place, `onUpdated` is after each scene change, and `onUnmounted` is clearing the stage for the next company.
#body
| Composition API | Options API | Runs |
|---|---|---|
| `setup` | `beforeCreate`, `created` | Before rendering, also on the server |
| `onBeforeMount` | `beforeMount` | Before the first DOM is created |
| `onMounted` | `mounted` | The DOM exists. Browser only |
| `onBeforeUpdate` | `beforeUpdate` | State changed, the DOM is still old |
| `onUpdated` | `updated` | After a DOM update |
| `onBeforeUnmount` | `beforeUnmount` | Still fully working |
| `onUnmounted` | `unmounted` | Removed, effects stopped |

`onErrorCaptured` catches errors from descendants, and `onActivated` and `onDeactivated` belong to KeepAlive.

### Parent and child order

Setup runs parent first, then child. Mounting finishes child first, then parent. So in the parent's `onMounted`, the children are already in the DOM, except async ones.

### Template refs

```
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const box = useTemplateRef<HTMLDivElement>('box')
const width = ref(0)
let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    width.value = Math.round(entry!.contentRect.width)
  })
  observer.observe(box.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box">{{ width }}px wide</div>
</template>
```

`useTemplateRef` arrived in Vue 3.5. Before that, you declared a `ref(null)` with the same name as in the template. It's `null` until the component is mounted.

On a component, a template ref gives you only what the child lists in `defineExpose`, because `<script setup>` components are closed by default.

### Where to fetch

Start in `setup`, or in a composable called from it. Waiting for `onMounted` delays the request with no benefit, unless you need the DOM or the code must run only in the browser.
#pit
Registering a hook after `await` :: Vue doesn't know which component is active any more. Register hooks first. In `<script setup>`, the compiler restores the instance after a top-level `await`.
Changing state in `onUpdated` :: It can cause an endless update loop. Use a watcher.
Forgetting cleanup :: Window listeners, intervals and sockets live on after the component. Remove them in `onUnmounted`.
Using `window` in `setup` with SSR :: It runs on the server too. Move it to `onMounted`.
#iq
Explain the Vue lifecycle. :: Setup runs first and creates state. Then the component mounts, updates whenever state used in the template changes, and unmounts. Each phase has a before and an after hook, such as `onBeforeMount` and `onMounted`.
Where should you fetch data? :: In `setup` or a composable, so the request starts as early as possible. With Nuxt, use `useFetch` or `useAsyncData`, so the server's result is reused in the browser.
`onMounted` vs `created`? :: `created`, or `setup` today, runs before any DOM exists and also on the server. `onMounted` runs in the browser when the DOM is ready, so it's for measuring and DOM libraries.
In what order do parent and child hooks run? :: Parent setup, child setup, child mounted, parent mounted. Unmounting works the same way: the child's unmounted hook runs before the parent's.
What is `defineExpose` for? :: Components with `<script setup>` don't expose anything to a template ref. `defineExpose({ focus })` publishes selected methods, such as `focus` on a custom input.
Which hooks run during SSR? :: Only setup, `beforeCreate` and `created`, plus `onServerPrefetch`. Mount and update hooks run only in the browser.
#take
- Setup runs early and on the server, and `onMounted` runs only in the browser.
- Children mount before their parent.
- Template refs are null until mounted.
- Clean up everything you start.
- Fetch in setup, not in `onMounted`.
#check
Which runs on the server during SSR? || onMounted || onUpdated || *setup || onUnmounted :: Mount and update hooks are for the browser.
The parent's onMounted runs… || before the child's setup || before the child's onMounted || *after the child's onMounted || only once the data arrives :: Mounting finishes from the inside out.
#cards
Template ref helper in 3.5 :: `useTemplateRef('name')`
Expose a method from script setup :: `defineExpose({ focus })`
Hook for DOM measurements :: `onMounted`

@@ vu-composables | Composables and the Composition API
#why
Composables are Vue's answer to sharing logic. "Write a `useFetch`" is a favourite exercise, and it shows how you handle changing inputs, errors, cancellation and cleanup.
#model
Composables are **kitchen appliances**. Each one does a job and has a plug. Any kitchen can use them, and each kitchen gets its own unless you deliberately share one.
#body
A composable is a function that uses Vue's reactivity and returns refs. By convention its name starts with `use`.

```
import { onWatcherCleanup, ref, shallowRef, toValue, watchEffect, type MaybeRefOrGetter } from 'vue'

export function useFetch<T>(url: MaybeRefOrGetter<string>) {
  const data = shallowRef<T | null>(null)
  const error = shallowRef<Error | null>(null)
  const loading = ref(false)

  watchEffect(async () => {
    const target = toValue(url)          // read before the first await
    const controller = new AbortController()
    onWatcherCleanup(() => controller.abort())
    loading.value = true
    error.value = null
    try {
      const res = await fetch(target, { signal: controller.signal })
      if (!res.ok) throw new Error(`Request failed with ${res.status}`)
      data.value = (await res.json()) as T
    } catch (e) {
      if (!controller.signal.aborted) error.value = e as Error
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  })

  return { data, error, loading }
}
```

Call it with a getter, and it re-runs when the id changes: `useFetch<User>(() => '/api/users/' + props.id)`.

### What makes a good composable

- Accept values, refs or getters, and read them with `toValue()`.
- Return an object of refs, so callers can destructure it safely.
- Clean up what it starts, in a watcher cleanup or `onScopeDispose`.
- Be called at the top of `setup`, so Vue can connect it to the component.

### Shared or separate state

State created **inside** the function is new for every call. State created **outside**, at module level, is shared by everyone. That's a simple store, and it's dangerous with SSR, because all users of the server would share it.

### Composition or Options API

| | Options API | Composition API |
|---|---|---|
| Organised by | Kind: data, methods, computed | Feature |
| Sharing logic | Mixins | Composables |
| TypeScript | Needs helpers | Natural |
| Status | Supported, not deprecated | Recommended for new apps |

Mixins had unclear origins and name clashes: you couldn't see where `this.user` came from. Composables show it in the import and the variable name.
#pit
Passing `props.id` to a composable :: You pass a value that never changes. Pass `() => props.id`.
Returning a `reactive` object :: Destructuring it breaks reactivity. Return refs.
Calling a composable in an event handler :: Its lifecycle hooks have no component to attach to.
Module-level state with SSR :: One user's data can appear in another user's page. Use Pinia or Nuxt's `useState`.
#iq
What is a composable? :: A function that holds reactive state and logic with the Composition API, such as `useMouse` or `useFetch`. It's how Vue 3 reuses logic between components.
Composables vs mixins? :: Mixins merge into the component, so names can clash and the source of a property isn't visible. Composables are plain functions with explicit inputs and outputs and work well with TypeScript.
Composables vs React hooks? :: Both share logic through functions. Vue's setup runs once for each instance, so there are no dependency arrays, no stale closures, and composables may be called inside conditions. React hooks run on every render and must keep their order.
Options API or Composition API? :: Composition API for new code: logic is grouped by feature, reuse is simple and types work. The Options API is still supported, so I wouldn't rewrite working components only to switch.
How do you share state between components with a composable? :: Create the ref outside the function, so all callers get the same one. For anything bigger, or with SSR, use Pinia.
What does `toValue` do? :: It takes a value, a ref or a getter and returns the plain value. It lets a composable accept all three.
#take
- A composable is a function that returns refs.
- Accept getters and read them with `toValue`.
- Clean up inside the composable.
- State inside is separate, state outside is shared.
- Setup runs once, unlike a React component.
#check
useFetch(props.url) doesn't refetch when the prop changes. Why? || fetch is cached || *A plain string was passed || It needs deep || Props aren't reactive :: Pass () => props.url.
Two components call useCounter(), where the ref is created inside the function. They… || share the count || *have separate counts || throw || share it only in development :: Each call creates new state.
#cards
Read a value, ref or getter :: `toValue()`
Cleanup in a composable :: `onWatcherCleanup` or `onScopeDispose`
What replaced mixins :: Composables

@@ vu-router | Vue Router
#why
Routing questions test the same three things in any framework: lazy loading, guards and what happens when only the param changes. Vue has a well-known trap in the last one.
#model
`<RouterView>` is a **stage** and the routes are the plays. If the next play uses the same actor, he stays on stage and only changes his lines. That's why your setup doesn't run again.
#body
```
import { createRouter, createWebHistory } from 'vue-router'
import { useSession } from './session'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./Home.vue') },
    { path: '/users/:id', name: 'user', component: () => import('./User.vue'), props: true, meta: { signedIn: true } },
    { path: '/:rest(.*)*', component: () => import('./NotFound.vue') },
  ],
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
})

router.beforeEach(to => {
  if (to.meta.signedIn && !useSession().user.value) {
    return { path: '/login', query: { from: to.fullPath } }
  }
})
```

A function that returns `import()` makes the route **lazy**. `props: true` passes `:id` as a normal prop, so the component doesn't depend on the router. A guard **returns** `false` to cancel, a location to redirect, or nothing to continue. Calling `next()` is the older style and is now deprecated.

### Guard order

1. `beforeRouteLeave` in the component you're leaving
2. `beforeEach`, for the whole router
3. `beforeRouteUpdate` in reused components
4. `beforeEnter` on the route
5. The lazy component is loaded
6. `beforeRouteEnter` in the new component
7. `beforeResolve`, then the navigation is confirmed and `afterEach` runs

In `<script setup>`, use `onBeforeRouteLeave` and `onBeforeRouteUpdate`.

### The same component, another id

Going from `/users/1` to `/users/2` keeps the component instance. Setup and `onMounted` don't run again. Three ways to handle it:

- `watch(() => route.params.id, load, { immediate: true })`, the usual choice
- `onBeforeRouteUpdate(to => load(to.params.id))`
- `<RouterView :key="$route.path" />`, which creates everything again and loses state

### History modes

`createWebHistory()` gives clean URLs, and the server must return `index.html` for unknown paths, or a refresh gives a 404. `createWebHashHistory()` needs no server setup but puts `#` in the URL and is poor for SEO.

Vue Router 5 includes **file-based routing** as an option, with typed route names.
#pit
Fetching only in `onMounted` :: The page shows the old user after the param changes. Watch the param.
Redirect loops in `beforeEach` :: Exclude the login page from the check.
Destructuring `useRoute()` :: The values are copied and stop updating. Keep `route`, or use `computed`.
Guards as security :: They run in the browser. The API must check access.
#iq
How do you lazy load routes? :: Give the route a function that returns `import()`. The bundler creates a separate chunk that is loaded on first visit.
What navigation guards are there? :: Global ones such as `beforeEach` and `afterEach`, `beforeEnter` on a route, and component guards for enter, update and leave. Auth checks usually go in `beforeEach` with route `meta`.
Why doesn't my component reload when the id changes? :: Vue Router reuses the instance when only params change, so setup doesn't run again. Watch the param, or pass it as a prop and watch that.
`useRoute` vs `useRouter`? :: `useRoute` is the current location with params, query and meta. `useRouter` is the router itself, with `push`, `replace` and guards.
History mode vs hash mode? :: History mode has clean URLs and needs a server fallback to `index.html`. Hash mode works on any static host, but the part after `#` never reaches the server.
How do you protect a route? :: Mark it with `meta`, check the session in `beforeEach`, and return a redirect to login with the original path in the query. The server still checks every request.
#take
- Lazy load pages with `() => import()`.
- Guards return a value. `next()` is deprecated.
- Param changes reuse the component.
- `props: true` keeps pages independent of the router.
- History mode needs a server fallback.
#check
A refresh on /orders/5 gives a 404 in production only. Fix… || Use a guard || *Make the server return index.html for unknown paths || Use props: true || Add a key :: The server doesn't know client routes.
How should a guard redirect to login? || next('/login') || window.location || *return '/login' || throw an error :: Returning the location is the current style.
#cards
Param as a component prop :: `props: true`
Current route vs router :: `useRoute()` vs `useRouter()`
Guard for unsaved changes :: `onBeforeRouteLeave`

@@ vu-pinia | State management with Pinia
#why
Pinia is Vue's official store and replaced Vuex. Interviewers ask what belongs in it, why destructuring a store breaks, and how it differs from Vuex.
#model
A store is the **shared fridge in an office**. Put in what several people need. Your own lunch stays in your bag, which is component state.
#body
```
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

interface Line { id: number; name: string; price: number; qty: number }

export const useCart = defineStore('cart', () => {
  const lines = ref<Line[]>([])                                   // state
  const total = computed(() =>                                    // getter
    lines.value.reduce((sum, l) => sum + l.price * l.qty, 0))

  function add(item: Omit<Line, 'qty'>) {                         // action
    const line = lines.value.find(l => l.id === item.id)
    if (line) line.qty++
    else lines.value.push({ ...item, qty: 1 })
  }
  function $reset() {
    lines.value = []
  }
  return { lines, total, add, $reset }
})
```

In a component:

```
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCart } from './cart'

const cart = useCart()
const { lines, total } = storeToRefs(cart)   // state and getters stay reactive
const { add } = cart                         // actions can be destructured directly
</script>

<template>
  <p>{{ lines.length }} products, ₹{{ total }}</p>
  <button type="button" @click="add({ id: 1, name: 'Pen', price: 20 })">Add a pen</button>
</template>
```

This is a **setup store**. The **option store** form, `{ state, getters, actions }`, looks like the Options API and includes `$reset()` automatically.

### What belongs in a store

| Put it in Pinia | Keep it elsewhere |
|---|---|
| Session, permissions | Form input: the component |
| Cart, wizard across routes | Filters and page number: the URL |
| Preferences, theme | Server lists: TanStack Query or Nuxt's `useFetch` |

### Pinia and Vuex

| | Vuex | Pinia |
|---|---|---|
| Changing state | Mutations only | Directly or in actions |
| Modules | Nested, with namespaces | Separate stores that import each other |
| TypeScript | Hard | Inferred |
| Status | Maintenance only | Recommended |

### Extras

`$patch` groups several changes, `$subscribe` reacts to every change, for example to save to localStorage, and plugins add features to all stores.
#pit
Destructuring state from the store :: It loses reactivity. Use `storeToRefs`.
Not returning a ref from a setup store :: State that isn't returned breaks SSR and the dev tools. Return all of it.
Using a store before Pinia is installed :: Calling `useCart()` at the top of a module fails. Call it inside a function, guard or setup.
One store for everything :: Create a store per area of the app.
#iq
What is Pinia, and why did it replace Vuex? :: The official Vue store. There are no mutations, types are inferred, stores are separate instead of nested modules, and it's smaller. Vuex is in maintenance mode.
How do you destructure a store? :: `storeToRefs(store)` for state and getters, so they stay reactive. Actions can be taken directly from the store.
Setup store vs option store? :: A setup store is a function with refs, computeds and functions, so it can use composables and watchers. An option store is more structured and has `$reset()` built in.
When don't you need Pinia? :: When one component or a parent and child use the state, when it belongs in the URL, or when it's server data that a fetching library can cache.
How do you keep a store after a refresh? :: Subscribe with `$subscribe` and write to localStorage, or use a persistence plugin. Read it when creating the state, validate it, and never store tokens or sensitive data that way.
Can one store use another? :: Yes. Call the other store's function inside an action or getter. Avoid two stores that read each other's state while being set up, because that creates a cycle.
#take
- Use Pinia for state shared across the app.
- `storeToRefs` for state, plain destructuring for actions.
- Refs are state, computeds are getters, functions are actions.
- Pinia has no mutations.
- Server data usually belongs in a query cache.
#check
const { total } = useCart() shows a number that never changes. Fix… || Use watch || *storeToRefs(useCart()) || Make total a method || Use $patch :: Destructuring copied the value.
Which is true about Pinia? || It needs mutations || It has one global store || *State can be changed directly || It needs Vuex :: Actions are recommended, and direct changes are allowed.
#cards
Keep store state reactive when destructuring :: `storeToRefs(store)`
Getter in a setup store :: A `computed`
Vuex concept missing in Pinia :: Mutations

@@ vu-perf | Rendering and performance
#why
"How does Vue render?" and "how would you speed up this page?" are common senior questions. A good answer explains what the compiler already does, then what's left for you.
#model
Most virtual DOM libraries **compare two whole photo albums** to find a changed picture. Vue's compiler puts **sticky notes** on the pages that can change, so only those are compared.
#body
### What happens on a change

1. A component's render effect reads reactive values.
2. One of them changes, so that component is put in a queue. Its parent isn't.
3. In the next microtask, the component renders a new virtual DOM tree.
4. Vue compares it with the old one and changes the real DOM.

A child re-renders only if its props or slots changed, or if state it uses changed. There's no need for `React.memo`.

### What the compiler does

- **Static hoisting:** parts that never change are created once.
- **Patch flags:** each dynamic element notes what can change, such as only its class, so the rest isn't compared.
- **Block tree:** dynamic elements are kept in a flat list, so static levels are skipped.

Hand-written render functions and JSX don't get these.

### What you can do

| Problem | Tool |
|---|---|
| Large first download | Lazy routes, `defineAsyncComponent` |
| Thousands of rows | Virtual scrolling or pages |
| Large read-only data | `shallowRef` |
| Every row re-renders when one is selected | Pass `:active="item.id === activeId"`, not `activeId` |
| Expensive work in the template | `computed` |
| A long list where few rows change | `v-memo="[item.id === selected]"` |
| Content that never changes | `v-once` |

The `activeId` row is worth knowing. If every row receives `activeId`, one selection changes a prop on all rows. If each row receives a boolean, only two of them change.

### Vapor Mode

Vue 3.6, a release candidate in December 2026, adds **Vapor Mode**. Components marked `<script setup vapor>` are compiled to direct DOM operations, with no virtual DOM. It's optional for each component, needs `<script setup>`, and can be mixed with normal components through an interop plugin.
#pit
Optimising before measuring :: Record with Vue DevTools and the Performance panel first.
Deep watchers on large objects :: Vue has to visit every property. Watch a getter for the part you need.
New objects or functions in a template prop :: `:options="{ a: 1 }"` can give the child a new object on each render. Vue hoists constant ones, but not those with dynamic values.
`v-memo` everywhere :: A forgotten dependency leaves the row out of date. Use it only for very long lists.
#iq
How does Vue decide what to re-render? :: Each component's render function is a reactive effect. Vue knows which state it read, so a change re-renders only the components that used it, not the whole subtree.
What is the virtual DOM, and how does Vue optimise it? :: A tree of JavaScript objects describing the DOM. Vue compares old and new trees and applies the differences. Its compiler marks dynamic parts in advance, so static content is skipped.
How do you render 10,000 rows? :: Show only the visible ones with virtual scrolling, or use pages. Keep the data in a `shallowRef`, use stable keys and give each row simple props.
Vue vs React rendering? :: In React a state change re-renders the component and its children unless they're memoised. In Vue only the components that read the changed state re-render, so manual memoisation is rare.
What is Vapor Mode? :: An optional compile mode in Vue 3.6 that creates direct DOM updates instead of a virtual DOM. It reduces memory and bundle size. As of December 2026 it's in a release candidate, so I'd test it but not build a product on it yet.
What does `v-memo` do? :: It skips updating a part of the template until one of the listed values changes. It's for very long lists.
#take
- Vue re-renders only components that read the changed state.
- The compiler skips static content.
- Pass small, stable props to rows.
- `shallowRef` for large data, virtual scrolling for long lists.
- Measure first.
#check
Selecting a row in a 2,000-row list is slow, and each row has :active-id="activeId". Best fix? || v-memo on the page || *Pass a boolean :active to each row || deep: true || Use v-show :: Then only two rows get a changed prop.
Which keeps a big list from getting deep proxies? || reactive || ref || *shallowRef || computed :: Only replacing .value is tracked.
#cards
Compiler hints on dynamic elements :: Patch flags
Skip updates until listed values change :: `v-memo`
Vapor Mode removes… :: The virtual DOM, for components that opt in

@@ vu-nuxt | SSR and Nuxt
#why
Many Vue jobs are Nuxt jobs. You should be able to explain hydration, why a plain `fetch` in setup runs twice, and which rendering mode suits which page.
#model
Server rendering sends a **furnished show flat**: it looks complete at once, but the switches don't work until the electrician arrives. Hydration is the electrician, and he expects to find the rooms exactly as on the plan.
#body
### The steps

1. The server runs your components and sends HTML with the data included.
2. The browser shows it immediately.
3. Vue **hydrates** it: it runs the components again, matches them with the existing DOM and adds listeners.

If the two results differ, you get a **hydration mismatch**. Usual causes: dates and time zones, random values, `window` checks in the template, and invalid HTML such as a `<div>` in a `<p>`.

### Loading data in Nuxt

```
<script setup lang="ts">
const route = useRoute()
const { data: post, error, refresh } = await useFetch(() => `/api/posts/${route.params.slug}`)
</script>
```

| Tool | Use for |
|---|---|
| `useFetch(url)` | Data for a page. The server's result is sent to the browser and not requested again |
| `useAsyncData(key, fn)` | The same for an SDK or several calls |
| `$fetch` | Clicks and form submits |

`$fetch` directly in setup runs on the server **and** again in the browser.

### Rendering for each route

```
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
    '/blog/**': { swr: 3600 },
    '/account/**': { ssr: false },
  },
})
```

- `prerender`: HTML made at build time
- `swr`: served from a cache and refreshed in the background
- `ssr: false`: rendered in the browser, for private dashboards

### What Nuxt adds

File-based pages, layouts, automatic imports, API routes in `server/api`, route middleware and modules. Nuxt 4 keeps application code in the `app/` folder.

### Shared state on the server

One server process handles many users. A `ref` at module level is shared by **all of them**. `useState('key', …)` or Pinia create state for each request.

### Hydrating later

In Vue 3.5, `defineAsyncComponent` accepts a `hydrate` strategy such as `hydrateOnVisible()`. In Nuxt, write `<LazyReviews hydrate-on-visible />`.
#pit
`$fetch` in setup for page data :: Two requests and a possible mismatch. Use `useFetch`.
Module-level refs on the server :: User data can leak between requests.
Reading localStorage in the template :: It doesn't exist on the server. Read it in `onMounted` or wrap the part in `<ClientOnly>`.
Secrets in `runtimeConfig.public` :: Everything under `public` is sent to the browser.
#iq
SSR, SSG and SPA: how do you choose? :: SSG for content that is the same for everyone, SSR for public pages with fresh or personal data, and SPA for private tools where SEO doesn't matter. Nuxt lets you choose per route.
What is a hydration mismatch, and how do you fix it? :: The browser's first render differs from the server's HTML. Find the value that differs, such as a date or random id. Make it the same on both sides with data from the server or `useId()`, or render it only in the browser.
`useFetch` vs `$fetch`? :: `useFetch` is for setup: it runs once, passes the server's result to the browser and gives refs. `$fetch` is a plain request for event handlers and server code.
Why can't you keep state at module level with SSR? :: The module is loaded once for the whole server process, so the state is shared between users. Use `useState` or Pinia, which create it per request.
What is Nuxt route middleware? :: Code that runs before a navigation, such as an auth check that returns `navigateTo('/login')`. It runs on the server for the first request and in the browser afterwards. Server middleware, in `server/middleware`, runs for every HTTP request.
When would you use Nuxt instead of plain Vue? :: When SEO or first load matters, or when you want routing, data loading and an API layer with conventions. For an internal dashboard, Vite with Vue Router is simpler.
#take
- Hydration needs the same HTML on both sides.
- `useFetch` in setup, `$fetch` in handlers.
- Choose the rendering mode per route.
- Never keep user state at module level.
- Browser APIs belong in `onMounted`.
#check
A page requests its data twice, once on the server and once in the browser. The likely cause? || useFetch || *$fetch directly in setup || useState || routeRules :: $fetch doesn't pass its result to the browser.
A marketing page changes once a month. Best mode? || ssr: false || *prerender || SSR for each request || swr: 1 :: Build-time HTML is the fastest and cheapest.
#cards
State per request in Nuxt :: `useState('key', () => value)`
Ids that match on server and client :: `useId()`
Cache and refresh in the background :: `routeRules` with `swr`

@@ vu-testing | TypeScript and testing
#why
Teams using Vue 3 expect typed components and a few good tests. Interviewers ask how you type props, what `vue-tsc` is for, and how you'd test a component without testing its internals.
#model
Types are the **spell checker** and tests are the **proofreader**. The spell checker finds wrong words immediately. Only the proofreader notices that the sentence says the wrong thing.
#body
### Typing a component

```
<script setup lang="ts">
import { computed, ref } from 'vue'

interface User { id: number; name: string; role: 'admin' | 'member' }

const { users, pageSize = 10 } = defineProps<{ users: User[]; pageSize?: number }>()
const emit = defineEmits<{ select: [user: User]; close: [] }>()

const query = ref('')
const picked = ref<User | null>(null)
const shown = computed(() => users.filter(u => u.name.includes(query.value)).slice(0, pageSize))

function pick(user: User) {
  picked.value = user
  emit('select', user)
}
function onInput(e: Event) {
  query.value = (e.target as HTMLInputElement).value
}
</script>

<template>
  <input :value="query" aria-label="Find a user" @input="onInput" />
  <button v-for="u in shown" :key="u.id" type="button" @click="pick(u)">{{ u.name }}</button>
</template>
```

Vite removes types without checking them. `vue-tsc --noEmit` checks scripts **and templates**, so run it in CI. Props typed this way also get runtime checks in development, created by the compiler.

### Testing a component

```
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import UserPicker from './UserPicker.vue'

const users = [
  { id: 1, name: 'Asha', role: 'admin' as const },
  { id: 2, name: 'Ravi', role: 'member' as const },
]

it('filters the list and reports the choice', async () => {
  const wrapper = mount(UserPicker, { props: { users } })

  await wrapper.get('input').setValue('Ra')
  const buttons = wrapper.findAll('button')
  expect(buttons.map(b => b.text())).toEqual(['Ravi'])

  await buttons[0]!.trigger('click')
  expect(wrapper.emitted('select')).toEqual([[users[1]]])
})
```

`setValue` and `trigger` return promises. Await them, because the DOM updates in the next tick. Use `flushPromises()` for requests.

### Other cases

- **Composable without lifecycle hooks:** call it and check the refs.
- **Composable with hooks or inject:** mount a small component that uses it.
- **Component with a store:** `createTestingPinia()` from `@pinia/testing` replaces actions with spies.
- **Component with the router:** use a real router with memory history, or stub `RouterLink`.

Vue Testing Library offers queries by role and text on top of Vue Test Utils.
#pit
Not awaiting `trigger` or `setValue` :: You check the old DOM.
Testing `wrapper.vm` :: It ties the test to internals. Check the output and the emitted events.
Relying on Vite for type errors :: The build passes with wrong types. Run `vue-tsc`.
`shallowMount` as a default :: Stubbed children hide broken props and slots.
#iq
How do you type props and emits? :: With generics in `<script setup>`: `defineProps<{ id: number }>()` and `defineEmits<{ save: [value: string] }>()`. Defaults come from destructuring in Vue 3.5 or from `withDefaults` before that.
What is `vue-tsc`? :: The TypeScript checker for `.vue` files. It understands templates, so it finds a wrong prop type. Vite only strips types, so it belongs in CI.
How do you test a Vue component? :: Mount it with Vitest and Vue Test Utils or Testing Library, act as the user would, await the update, and check the rendered output and emitted events. I avoid checking internal state.
`mount` vs `shallowMount`? :: `mount` renders children, so it tests how they work together. `shallowMount` stubs them, which is faster but misses bugs between components. I use `mount` by default.
How do you test a component that uses Pinia? :: Pass a testing Pinia with an initial state in `global.plugins`. Actions are spies, so I can check the call, or let them run with `stubActions: false`.
How do you type a template ref? :: `useTemplateRef<HTMLInputElement>('field')` for elements. For a component, use `InstanceType<typeof Modal>`.
#take
- Type props and emits with generics.
- Run `vue-tsc` in CI, because Vite doesn't check types.
- Test output and events, not internals.
- Await every interaction.
- Prefer `mount` to `shallowMount`.
#check
CI builds with Vite and a wrong prop type reached production. What was missing? || ESLint || *vue-tsc || shallowMount || sourcemaps :: Vite doesn't check types.
After wrapper.get('button').trigger('click') the DOM looks old. Why? || Use shallowMount || *The promise wasn't awaited || Add a key || Call forceUpdate :: Vue updates in the next tick.
#cards
Check types in templates :: `vue-tsc --noEmit`
Events a component sent :: `wrapper.emitted('name')`
Wait for resolved requests in tests :: `await flushPromises()`

@@ vu-options | Options API, Vue 2 and migration
#why
Plenty of companies still run Vue 2 or Options API code. Interviewers want to know whether you can work in it, what changed in Vue 3, and how you'd migrate without stopping feature work.
#model
Migrating is **renovating a house while living in it**: one room at a time, with the kitchen always working. Knocking everything down means living in a tent for a year.
#body
### Reading the Options API

```
<script>
export default {
  props: { userId: { type: Number, required: true } },
  emits: ['saved'],
  data() {
    return { user: null, busy: false }
  },
  computed: {
    title() { return this.user ? this.user.name : 'Loading' },
  },
  watch: {
    userId: { immediate: true, handler: 'load' },
  },
  methods: {
    async load() {
      this.busy = true
      this.user = await fetch('/api/users/' + this.userId).then(r => r.json())
      this.busy = false
    },
  },
}
</script>

<template>
  <h2>{{ title }}</h2>
</template>
```

`data` is a **function** so that each instance gets its own object. `this` connects everything, so arrow functions as methods don't work: they have no own `this`. The Options API isn't deprecated and works in Vue 3.

### What changed from Vue 2 to Vue 3

| Vue 2 | Vue 3 |
|---|---|
| `new Vue({ … })` | `createApp(App).mount('#app')` |
| `Object.defineProperty`, `Vue.set` | Proxies |
| `value` and `input` for `v-model` | `modelValue` and `update:modelValue` |
| `.sync` | `v-model:title` |
| One root element | Several allowed |
| Filters | Removed. Use functions or `computed` |
| `$on`, `$off` event bus | Removed. Use props, a store or `mitt` |
| `beforeDestroy`, `destroyed` | `beforeUnmount`, `unmounted` |
| `v-for` wins over `v-if` | `v-if` wins |
| Vuex, Vue CLI | Pinia, Vite |

Vue 2 reached its end of life on 31 December 2023, so it no longer gets security fixes.

### A migration plan

1. Upgrade to **Vue 2.7**. It includes the Composition API and `<script setup>`, so new code is ready early.
2. Remove what Vue 3 dropped: filters, the event bus, `.sync`.
3. Check every dependency. The UI library is usually the hardest part.
4. Move to Vite.
5. Switch to the **migration build**, `@vue/compat`, which runs Vue 2 behaviour on Vue 3 with warnings. Fix the warnings one at a time.
6. Remove it, then move from Vuex to Pinia one store at a time.

For a very large app, route some pages to a new Vue 3 app and move them over gradually.
#pit
`data` as an object :: In Vue 2 all instances shared it. In Vue 3 it must be a function.
Arrow functions in `methods` or `computed` :: `this` is undefined. Use the method shorthand.
Rewriting every component to the Composition API during the migration :: It mixes two big changes. Do it later, where it helps.
Starting before checking the UI library :: An unsupported component library can block the whole project.
#iq
Why is `data` a function? :: Each component instance needs its own state. A shared object would make a change in one instance appear in all of them.
What are the main changes in Vue 3? :: The Composition API, proxy-based reactivity, several root elements, Teleport, better TypeScript support, a smaller tree-shakable core and a faster compiler. Filters and the event bus were removed.
How would you migrate a large Vue 2 app? :: In steps: 2.7 first, remove dropped features, check dependencies, move to Vite, use the migration build to find problems, then switch. Tests for the key flows come before all of that, and features keep shipping.
Can you use both APIs together? :: Yes. An options component can have a `setup()` function, and its result is available on `this`. New components can use `<script setup>` next to old ones.
What replaced the event bus? :: Props and emits for nearby components, `provide` and `inject` for a subtree, and Pinia for the app. For real events, a small library such as `mitt`.
Vue vs React: what would you tell a team? :: Vue has templates, automatic dependency tracking and official router and store packages, so there are fewer decisions. React has a larger ecosystem and job market, JSX, and more freedom. Both can build the same products, so team experience matters most.
#take
- The Options API is supported, and Vue 2 isn't.
- `data` must be a function.
- Migrate through 2.7 and the migration build.
- Check the UI library first.
- Change the framework and the code style separately.
#check
A safe first step from Vue 2.6 to Vue 3? || Rewrite in Nuxt || *Upgrade to 2.7 || Remove all tests || Switch to Pinia in Vue 3 :: It brings the Composition API while still on Vue 2.
A method written as save: () => this.user is broken because… || methods can't return || *Arrow functions have no own this || user is private || It needs async :: this isn't the component.
#cards
Vue 2 end of life :: 31 December 2023
Migration build package :: `@vue/compat`
Replacement for .sync :: `v-model:propName`
