const RTAB='js';const RHEAD=`<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.development.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.development.js"></script><div id="root"></div>`;
const RNOTE=' Runs React from a CDN without a build step, so JSX is written as h(type, props, ...children), which is what JSX compiles to.';
const EXTRE={};

/* ---------- existing lessons ---------- */
EXTRE['re-jsx']={
why:`<p>Every React question builds on this lesson: what JSX compiles to, why components must be pure functions of props, and how data flows one way. Interviewers often start here ("what is JSX?", "props vs state?", "why can't I mutate props?") to calibrate the rest of the round.</p>`,
model:`<p>A component is a <b>recipe</b>, an element is the <b>printed order ticket</b>. Calling the recipe with ingredients (props) produces tickets describing the dish; React's kitchen (the reconciler) decides what actually needs cooking. Tickets are cheap to print and throw away.</p>`,
pitfalls:[['<code>0 &amp;&amp; &lt;List/&gt;</code>','Renders a literal 0 when the count is zero. Use count > 0 && … or a ternary.'],['Lowercase component names','<code>&lt;button/&gt;</code> means the DOM tag; components must start with a capital letter.'],['Defining components inside components','A new component type every render remounts the subtree and loses its state. Define components at module level.'],['Mutating props','Props are read-only snapshots; copy into state only when you need an editable draft.']],
iq:[['What is JSX and what does it compile to?',`<p>A syntax extension that looks like HTML but compiles to function calls: with the modern JSX transform, &lt;Button size="lg"&gt;Hi&lt;/Button&gt; becomes jsx(Button, { size: "lg", children: "Hi" }) imported from react/jsx-runtime. The result is a plain object (an element) describing what to render. Expressions go in braces; attributes use camelCase DOM property names (className, htmlFor).</p>`],['Props vs state?',`<p>Props are inputs passed by the parent: read-only from the child's point of view. State is data the component owns and changes over time with a setter, which triggers a re-render. If a value can be computed from props or other state, it should be neither: compute it during render.</p>`],['What is an element vs a component vs an instance?',`<p>A component is a function (or class) that returns elements. An element is an immutable object { type, props, key } describing UI. An instance (for function components, a Fiber holding hooks and state) is what React creates and keeps for each rendered component in the tree.</p>`],['How does data flow in React? How do siblings share data?',`<p>Data flows down through props; events flow up through callbacks. Siblings share data by lifting state to their closest common parent and passing it down, or, for widely used data, through context or an external store.</p>`]],
take:['JSX compiles to jsx() calls that return plain element objects.','Components are pure functions of props and state.','Data flows down via props; events flow up via callbacks.','Use children and slot props for composition instead of inheritance.','Guard conditional rendering against 0 and undefined.'],
check:[{q:'What does {items.length && <List />} render when items is empty?',o:['Nothing','0','false','An empty List'],a:1,e:'0 is falsy but renderable, so React prints it.'},{q:'Why must component names be capitalised?',o:['Style convention only','Lowercase types are treated as DOM tags','For TypeScript','For hooks to work'],a:1,e:'JSX uses the case to decide between a string tag and a variable reference.'}],
cards:[['JSX compiles to…','jsx(type, props) calls returning element objects'],['Props vs state','Props: inputs, read-only. State: owned, changed via setter.'],['Lifting state up','Move shared state to the closest common parent.'],['Danger of {count && …}','Renders 0 when count is 0.']]};

EXTRE['re-phases']={
why:`<p>Most confusing React behaviour (effects running "late", DOM not updated yet after setState, Strict Mode double renders, hydration mismatches) makes sense once you know the trigger, render and commit phases. It's a standard interview topic for senior roles.</p>`,
model:`<p>Rendering is <b>drafting a plan on paper</b>; committing is <b>building it</b>. React can draft as many times as it wants, throw drafts away or pause halfway, which is why drafting must have no side effects. Only the final, approved plan is built, and only then do workers (effects) start using the building.</p>`,
pitfalls:[['Side effects during render','Fetching, subscribing or mutating the DOM while rendering can run several times or for a render that is thrown away.'],['Reading the DOM right after setState','The DOM updates during commit, later. Use an effect, a ref callback, or flushSync if you must measure synchronously.'],['Confusing re-render with DOM update','A component can render without any DOM change if the output is the same.'],['Panicking at Strict Mode double renders','In development, Strict Mode renders twice and re-runs effects to surface impure code. It doesn’t happen in production.']],
iq:[['Explain React’s render and commit phases.',`<p>Trigger: an initial render or a state update schedules work. Render: React calls components to produce a new element tree and reconciles it with the current Fiber tree to find changes; this phase is pure and, with concurrent features, interruptible. Commit: React applies DOM mutations synchronously, attaches refs, runs layout effects (before paint), then the browser paints, then passive effects (useEffect) run.</p>`],['Why does Strict Mode render components twice?',`<p>In development only, it double-invokes render functions, initialisers and reducers, and mounts, unmounts and remounts effects, to expose impure rendering and missing effect cleanups, which would break under concurrent rendering, Fast Refresh or features like Activity.</p>`],['When does useLayoutEffect run compared with useEffect?',`<p>useLayoutEffect runs synchronously after DOM mutations and before the browser paints, so you can measure layout and update without flicker (it blocks paint). useEffect runs after paint, asynchronously, and is the default for subscriptions, logging and data sync.</p>`]],
take:['Trigger, render (pure, interruptible), commit (synchronous DOM work), effects.','Render can happen without any DOM change.','Layout effects run before paint; passive effects after.','Strict Mode double-invokes in development to catch impurity.'],
check:[{q:'In which phase are DOM nodes updated?',o:['Trigger','Render','Commit','Passive effects'],a:2,e:'Render computes; commit mutates the DOM.'},{q:'Which runs before the browser paints?',o:['useEffect','useLayoutEffect','Both','Neither'],a:1,e:'Layout effects block paint so measurements can be applied without flicker.'}],
cards:[['React update phases','Trigger, render, commit, passive effects.'],['Which phase must be pure?','Render'],['useLayoutEffect timing','After DOM mutation, before paint.'],['Strict Mode double render','Development only, to catch impure code.']]};

EXTRE['re-state']={
why:`<p>"Why does console.log show the old value after setState?" and "why does count only go up by one?" are classic interview questions and classic production bugs. Understanding state as a snapshot, batching and updater functions prevents most of them.</p>`,
model:`<p>Each render is a <b>photograph</b>. Inside it, state values are frozen. Calling a setter doesn't edit the photo; it <b>orders a new photo</b> with the change. Updater functions are instructions like "add one to whatever the latest photo shows", so several of them stack correctly.</p>`,
pitfalls:[['setCount(count + 1) three times','All three read the same snapshot, so the count goes up by one. Use setCount(c => c + 1).'],['Mutating state objects','Changing user.name then calling setUser(user) passes the same reference, so React may skip the update.'],['Storing derived values','Keeping both items and filteredItems in state invites drift; compute the filtered list during render.'],['Mirroring props in state','useState(props.value) only reads the prop once; later prop changes are ignored.']],
iq:[['Why doesn’t state update immediately after calling the setter?',`<p>State is a snapshot for the current render; the setter schedules a re-render with the new value. Code later in the same handler still sees the old value. Use the value you computed, an updater function, or an effect to react after the update commits.</p>`],['What is automatic batching in React 18?',`<p>Multiple state updates in the same tick (event handlers, timeouts, promises, native event listeners) are combined into a single re-render. Before React 18, only updates inside React event handlers were batched. flushSync opts out when you must read the DOM immediately.</p>`],['When should you use an updater function?',`<p>When the next state depends on the previous one, especially with several updates in a row or in async callbacks and intervals that may hold a stale closure: setCount(c => c + 1). Updaters are queued and applied in order to the latest state.</p>`],['How do you update nested state immutably?',`<p>Copy each level you change: setUser(u => ({ ...u, address: { ...u.address, city } })). For deep or complex updates use useReducer, Immer (produce) or flatten the state shape.</p>`]],
take:['State is a per-render snapshot.','Updates are batched into one render (React 18+ everywhere).','Use updater functions when the next value depends on the previous one.','Never mutate; create new objects and arrays.','Derive values during render instead of storing them.'],
check:[{q:'count is 0. A click runs setCount(count + 1) three times. New count?',o:['3','1','0','Error'],a:1,e:'Each call computes 0 + 1 from the same snapshot.'},{q:'Which makes the count go up by 3?',o:['setCount(count + 3) once','Three setCount(c => c + 1) calls','Both','Neither'],a:2,e:'Both work: one computes it directly, the other queues three updaters.'}],
cards:[['State is a…','Snapshot per render'],['Updater function form','setX(prev => next)'],['React 18 batching','Batches updates from all sources, not only events.'],['Force sync update','flushSync(() => setX(v))']],
play:{title:'Snapshots, updaters and batching',sub:'Click both buttons and compare. Then watch the console: the render count shows batching.'+RNOTE,h:150,tab:'js',html:RHEAD,js:`const h = React.createElement;
let renders = 0;
function Counter() {
  const [count, setCount] = React.useState(0);
  console.log('render #' + (++renders), 'count =', count);
  return h('div', null,
    h('p', null, 'Count: ', h('b', null, count)),
    h('button', { onClick: () => { setCount(count + 1); setCount(count + 1); setCount(count + 1); console.log('after setters, count is still', count); } }, '+1 three times (snapshot)'),
    ' ',
    h('button', { onClick: () => { setCount(c => c + 1); setCount(c => c + 1); setCount(c => c + 1); } }, '+3 with updaters'),
    ' ',
    h('button', { onClick: () => setTimeout(() => { setCount(c => c + 1); setCount(c => c + 1); }, 0) }, '+2 in a timeout')
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(h(Counter));`}};

EXTRE['re-keys']={
why:`<p>Keys decide whether React keeps or recreates component state in lists. Using the index as a key causes real bugs (inputs showing the wrong text, animations on the wrong row), and "why do lists need keys?" is one of the most asked React interview questions.</p>`,
model:`<p>Keys are <b>name tags at a party</b>. Without them, React identifies guests by where they stand: if someone leaves the line, everyone gets the wrong name. With name tags (stable ids), React knows who's who, however the line is reordered.</p>`,
pitfalls:[['Index as key on dynamic lists','Inserting, removing or sorting moves state to the wrong item.'],['Math.random() or Date.now() keys','New keys every render remount every item, losing state and performance.'],['Keys only unique globally','Keys must be unique among siblings, not across the whole app, but must be stable.'],['Forgetting key resets state','Changing a component’s key intentionally remounts it, which is a useful way to reset a form.']],
iq:[['Why does React need keys in lists?',`<p>To match children between renders. Without keys React matches by position, so inserting or reordering items makes it update the wrong instances. Stable keys let React move, insert and delete the right items and preserve each item's state and DOM.</p>`],['When is using the index as a key acceptable?',`<p>When the list is static: never reordered, filtered or inserted into, and items have no state or uncontrolled inputs. Otherwise use a stable id from the data (or generate one when the item is created, not during render).</p>`],['Explain React’s reconciliation (diffing) heuristics.',`<p>React assumes elements of different types produce different trees, so a type change at a position destroys and remounts the subtree. Same type: keep the instance, update props, and recurse. Children lists are matched by key. These assumptions make diffing O(n) instead of the O(n³) general tree diff.</p>`],['How can you reset a component’s state from its parent?',`<p>Give it a key that changes when it should reset, for example &lt;ProfileForm key={userId} /&gt;. A new key means a new identity, so React unmounts the old instance and mounts a fresh one with initial state.</p>`]],
take:['Children are matched by key, otherwise by position.','Use stable ids from your data.','Index keys break when lists reorder, filter or insert.','Different element type at a position means remount.','Change a key on purpose to reset state.'],
check:[{q:'Typing in row 1, then deleting row 1 makes the text appear in the new first row. Likely cause?',o:['Missing memo','Index used as key','Controlled input','StrictMode'],a:1,e:'State stays with the position when keys are indexes.'},{q:'How do you reset a form when userId changes?',o:['useEffect clearing fields','key={userId} on the form','forceUpdate','Unmount the parent'],a:1,e:'A new key remounts the component with fresh state.'}],
cards:[['Lists are matched by…','key'],['Index key is OK when…','The list is static and items are stateless.'],['Type change at a position','Destroys and remounts the subtree.'],['Reset state from parent','Change its key.']],
play:{title:'Index keys vs stable keys',sub:'Type something into each input in both lists, then press "Add to top". Watch the left list misplace your text.'+RNOTE,h:290,tab:'js',html:RHEAD,css:`.cols{display:flex;gap:24px}.cols div{flex:1}li{margin:4px 0}input{width:110px}`,js:`const h = React.createElement;
let next = 3;
function App() {
  const [items, setItems] = React.useState([{ id: 1, name: 'Apple' }, { id: 2, name: 'Mango' }]);
  const row = it => h('li', null, it.name + ' ', h('input', { placeholder: 'note' }));
  return h('div', null,
    h('button', { onClick: () => setItems([{ id: next, name: 'Item ' + next++ }, ...items]) }, 'Add to top'),
    h('div', { className: 'cols' },
      h('div', null, h('b', null, 'key = index'), h('ul', null, items.map((it, i) => h(React.Fragment, { key: i }, row(it))))),
      h('div', null, h('b', null, 'key = id'), h('ul', null, items.map(it => h(React.Fragment, { key: it.id }, row(it)))))
    ));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));`}};

EXTRE['re-rerender']={
why:`<p>Unnecessary re-renders are the most common React performance problem, and "when does a component re-render?" is a near-guaranteed interview question. The precise answer (state, parent, context; not "props changed") separates strong candidates.</p>`,
model:`<p>Think of a <b>company announcement</b>. When a manager (parent) re-plans, every team below re-plans too, even if their instructions didn't change. React.memo is a team that first checks "did my instructions actually change?" before re-planning. Context is a company-wide email: everyone subscribed reads it whenever a new one is sent.</p>`,
pitfalls:[['memo with inline props','style={{}} or onClick={() => …} creates a new reference every render, so memo never skips.'],['Context value objects','value={{ user, setUser }} is new every render and re-renders all consumers.'],['memo everywhere','Comparing props has a cost; memoise components that are expensive or render often.'],['State too high','Typing in an input whose state lives at the page root re-renders the whole page.']],
iq:[['When does a React component re-render?',`<p>When its own state changes, when its parent re-renders (by default, regardless of props), or when a context it consumes changes value. Props changing isn't a separate trigger: props only change because the parent re-rendered. React.memo can skip the parent-triggered case when props are shallowly equal.</p>`],['How does React.memo work and when does it fail?',`<p>It wraps a component and skips re-rendering when every prop is Object.is-equal to the previous render's. It fails when props are new references each time (inline objects, arrays, functions, JSX children), or when the component reads context or its own state changes. Fix it with useMemo or useCallback, or by restructuring.</p>`],['How do you avoid re-rendering all context consumers?',`<p>Memoise the provider value, split contexts by update frequency (state vs dispatch, theme vs user), keep fast-changing values out of context, or use an external store with selectors (Zustand, Redux, useSyncExternalStore) so components subscribe only to the slice they use.</p>`],['What are "move state down" and "lift content up"?',`<p>Two restructuring techniques that avoid memoisation. Move state down: put state in a small child component so only it re-renders. Lift content up: pass expensive subtrees as children from a parent that doesn't re-render; the element objects keep the same reference, so React skips them.</p>`]],
take:['Re-render triggers: own state, parent render, context change.','memo needs stable props; inline objects and functions defeat it.','Memoise and split context values.','Restructure first: move state down, lift content up.','Re-rendering isn’t bad by itself; slow renders are.'],
check:[{q:'A memo child receives onSelect={() => select(id)}. Does it skip re-renders?',o:['Yes','No: the function is new each render','Only in production','Only with useMemo inside'],a:1,e:'Wrap the callback in useCallback or restructure.'},{q:'Which is NOT a re-render trigger by itself?',o:['setState','Parent re-render','Context change','A prop changing without the parent rendering'],a:3,e:'Props can only change when the parent renders.'}],
cards:[['Three re-render triggers','State, parent render, context.'],['React.memo compares…','Props with Object.is, shallowly.'],['Lift content up','Pass expensive subtrees as children so they keep their reference.'],['Context re-render fix','Memoise value, split contexts, or use selectors.']],
play:{title:'Render counts with and without memo',sub:'Type in the box. The plain child re-renders on every keystroke; the memoised one only when its props change. Then toggle "inline style" to see memo defeated.'+RNOTE,h:210,tab:'js',html:RHEAD,js:`const h = React.createElement;
const counts = { plain: 0, memo: 0 };
function Child({ label, style }) { counts[label]++; return h('p', { style }, label + ' child rendered ' + counts[label] + ' times'); }
const MemoChild = React.memo(Child);
const fixed = { color: 'teal' };
function App() {
  const [text, setText] = React.useState('');
  const [inline, setInline] = React.useState(false);
  const style = inline ? { color: 'teal' } : fixed;
  return h('div', null,
    h('input', { value: text, onChange: e => setText(e.target.value), placeholder: 'type here' }),
    h('label', null, ' ', h('input', { type: 'checkbox', checked: inline, onChange: e => setInline(e.target.checked) }), ' inline style object'),
    h(Child, { label: 'plain', style }),
    h(MemoChild, { label: 'memo', style }));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));`}};

EXTRE['re-perf']={
why:`<p>Leads are expected to diagnose slow React apps methodically, not sprinkle useMemo everywhere. Interviewers ask how you'd profile a slow page, when memoisation helps, and what the React Compiler changes.</p>`,
model:`<p>Performance work is <b>triage in an emergency room</b>: measure vital signs first (Profiler), treat the patient with the worst symptoms (the slowest commits), and prefer the treatment with the fewest side effects (restructuring before memoisation).</p>`,
pitfalls:[['Optimising without measuring','You’ll memoise cheap components and miss the 300ms list render.'],['Profiling in development only','Development builds are much slower; confirm with a production build and CPU throttling.'],['useMemo for cheap work','The dependency comparison and memory may cost more than the computation.'],['Ignoring bundle size','A fast render doesn’t help if 800KB of JS delays hydration and hurts INP.']],
iq:[['How would you debug a slow React page?',`<p>Reproduce with a production build and CPU throttling; record with the React DevTools Profiler (with "why did this render") and the Chrome Performance panel; find long commits and components rendering too often; fix structure first (state colocation, splitting contexts, children as props), then memoise expensive parts, virtualise long lists, use transitions for heavy updates, and code-split heavy routes. Verify the improvement with the same measurements and field INP.</p>`],['When do useMemo and useCallback actually help?',`<p>When a computation is genuinely expensive; when a reference must stay stable for a memoised child, an effect dependency, or a context value. They don't make a component render less by themselves; they help other optimisations (memo, effect deps) work.</p>`],['What does the React Compiler do?',`<p>A build-time compiler (stable since late 2025) that analyses components and hooks and automatically memoises values, callbacks and JSX where safe, so manual useMemo, useCallback and memo are rarely needed. It relies on code following the Rules of React (pure render, no mutation of props or state); code that breaks the rules is skipped.</p>`]],
take:['Measure with the Profiler and a production build.','Fix structure first, memoise second.','Virtualise long lists; use transitions for heavy updates.','Shrink JS with code splitting and Server Components.','The React Compiler automates most memoisation.'],
check:[{q:'First step for a slow React screen?',o:['Wrap everything in memo','Profile to find the slow commits','Switch to Preact','Add useCallback everywhere'],a:1,e:'Measure, then target the actual bottleneck.'},{q:'What does the React Compiler mainly automate?',o:['Code splitting','Memoisation','Server rendering','Testing'],a:1,e:'It inserts memoisation where it’s safe.'}],
cards:[['Profiling tool','React DevTools Profiler (+ Chrome Performance)'],['Optimise in this order','Measure, restructure, memoise, virtualise, split.'],['React Compiler','Automatic memoisation at build time.'],['Heavy update, keep typing smooth','startTransition / useDeferredValue']]};

EXTRE['re-hooks']={
why:`<p>"Why can't hooks be called conditionally?" tests whether you understand how React stores state. Knowing hooks are a per-fiber list matched by call order explains the rules, stale closures and most hook-related bugs.</p>`,
model:`<p>Hooks are <b>numbered lockers</b> assigned in the order you walk past them. On every render, React gives you locker 1, then locker 2, and so on. Skip a locker with an if statement, and every locker after it is handed to the wrong code.</p>`,
pitfalls:[['Hooks inside conditions or loops','Breaks the call order, so state is read from the wrong slot.'],['Missing effect dependencies','The effect reads stale values from an old render’s closure.'],['Object or function dependencies','A new reference each render re-runs the effect every time.'],['Calling hooks from regular functions','Hooks only work in components and custom hooks (named use…).']],
iq:[['Why can’t hooks be called conditionally?',`<p>React stores hook state in a list on the component's Fiber and identifies each hook purely by its call order. If a hook is skipped in one render, every subsequent hook reads the wrong slot, corrupting state. Hence the rules: call hooks unconditionally at the top level of components or custom hooks. (use() is the exception: it can be called conditionally because it doesn't store state in a slot.)</p>`],['What is a stale closure in React and how do you fix it?',`<p>A function created in an earlier render captures that render's props and state; if it runs later (an interval, a subscription, an effect with missing deps), it sees old values. Fix it with correct dependencies, updater functions for state, refs for the latest value, or useEffectEvent for non-reactive logic.</p>`],['How does useState preserve state between renders if the function runs again?',`<p>React keeps state outside the function, on the Fiber's hook list. On each render, useState returns the current value from its slot (initialising it on mount, and processing queued updates). The function's local variables are recreated, but the hook slots persist.</p>`]],
take:['Hooks live in an ordered list on the component’s Fiber.','Call hooks at the top level, never conditionally.','Each render’s functions close over that render’s values.','Keep dependency arrays honest; the linter is right.','use() is the one hook-like API allowed in conditions.'],
check:[{q:'Where does React store a component’s hook state?',o:['In closures','On the component’s Fiber, as an ordered list','In localStorage','In the DOM'],a:1,e:'Hooks are matched by call order on the Fiber.'},{q:'An interval logs count every second but always prints 0. Why?',o:['Batching','Stale closure from an effect with [] deps','StrictMode','Keys'],a:1,e:'The interval callback captured the first render’s count.'}],
cards:[['Rules of hooks','Top level only; only in components or custom hooks.'],['Why call order matters','Hooks are matched by position in a list.'],['Stale closure fixes','Deps, updater functions, refs, useEffectEvent.'],['Hook-like API usable conditionally','use()']]};

EXTRE['re-morehooks']={
why:`<p>Interviews often go hook by hook: "when would you use useReducer over useState?", "what's useLayoutEffect for?", "how does useSyncExternalStore work?", "why useId?". Knowing the purpose and gotcha of each hook shows breadth.</p>`,
model:`<p>Hooks are a <b>toolbox</b>: useState is the screwdriver you use daily, useReducer the power drill for bigger jobs, useRef a drawer for things that shouldn't trigger re-renders, and useSyncExternalStore the adapter that lets React plug into someone else's socket safely.</p>`,
pitfalls:[['useRef for values that should render','Changing ref.current doesn’t re-render; use state if the UI shows it.'],['useId for keys','useId is for accessibility ids, not list keys.'],['useLayoutEffect on the server','It doesn’t run on the server; use it only for client measurement.'],['Subscribing to stores with useEffect','Can tear in concurrent rendering. Use useSyncExternalStore.']],
iq:[['useReducer vs useState?',`<p>useState for independent, simple values. useReducer when state has several related fields or transitions depend on the previous state and an action type (forms, wizards, undo), when you want testable pure update logic, or to pass a stable dispatch down instead of many setters.</p>`],['What is useSyncExternalStore for?',`<p>Subscribing to an external mutable source (a Redux or Zustand store, browser APIs like online status or matchMedia) in a way that's safe under concurrent rendering. You pass subscribe and getSnapshot (plus getServerSnapshot for SSR); React re-renders when the snapshot changes and avoids tearing.</p>`],['What is useId and why not generate ids with Math.random?',`<p>useId generates a stable id that matches between server and client renders, for linking labels, aria-describedby and similar attributes. Random ids differ between server and client, causing hydration mismatches, and change every render.</p>`],['What does useImperativeHandle do?',`<p>It customises the value a parent receives through a ref: instead of the raw DOM node, expose a small API such as { focus, scrollToItem }. Use it sparingly; prefer props and state for most communication.</p>`]],
take:['useReducer for related state and complex transitions.','useRef for mutable values that don’t affect rendering.','useSyncExternalStore for external stores, safely.','useId for SSR-safe accessibility ids.','useLayoutEffect only when you must measure before paint.'],
check:[{q:'Best hook to subscribe to navigator.onLine?',o:['useEffect + useState','useSyncExternalStore','useMemo','useId'],a:1,e:'It’s designed for external mutable sources and avoids tearing.'},{q:'Changing ref.current causes…',o:['A re-render','Nothing visible until something else re-renders','A remount','An error'],a:1,e:'Refs are mutable containers outside the render cycle.'}],
cards:[['useReducer is best for…','Related state with defined transitions.'],['useSyncExternalStore args','subscribe, getSnapshot, getServerSnapshot'],['useId is for…','SSR-safe ids for labels and ARIA.'],['useRef changes trigger render?','No']]};

EXTRE['re-patterns']={
why:`<p>Design-system and senior interviews ask you to design component APIs: compound components, controlled vs uncontrolled, polymorphic props, headless hooks. The patterns you choose decide how flexible and maintainable a component library is.</p>`,
model:`<p>Component patterns are <b>furniture designs</b>. A compound component is a modular sofa: pieces that click together in any arrangement. Controlled vs uncontrolled is a thermostat you can either set yourself or let run automatically. Headless components are flat-pack frames: the structure and behaviour without the upholstery.</p>`,
pitfalls:[['Prop explosion','A component with 30 boolean props is hard to use; prefer composition and slots.'],['Switching controlled and uncontrolled','Going from value={undefined} to value="x" triggers a warning and bugs. Decide once.'],['HOC wrapper hell','Several HOCs obscure props and refs; custom hooks are usually clearer.'],['Context in every compound component without memo','Every part re-renders on any change; memoise the context value.']],
iq:[['What are compound components and how do you build one?',`<p>A set of components that work together sharing implicit state, such as &lt;Tabs&gt;, &lt;Tabs.List&gt;, &lt;Tabs.Trigger&gt;, &lt;Tabs.Panel&gt;. The parent holds state and provides it through context; children read it with a custom hook (useTabs) that throws if used outside the parent. Users get a flexible API without prop drilling.</p>`],['Controlled vs uncontrolled components?',`<p>Controlled: the parent owns the value through value and onChange, so it can validate, transform or sync it. Uncontrolled: the component keeps its own state (defaultValue), and the parent reads it through refs or form submission. Good library components support both, falling back to internal state when value is undefined.</p>`],['Custom hooks vs HOCs vs render props?',`<p>All share logic. HOCs wrap components (can clash on props and obscure refs); render props pass a function child (flexible but nest deeply). Custom hooks share stateful logic without changing the component tree and compose cleanly, so they're the default today. Render props remain useful for render customisation (virtualised rows).</p>`],['What is a headless component?',`<p>A component or hook that provides behaviour, state and accessibility (keyboard handling, ARIA) but no styling, such as Radix primitives, React Aria, TanStack Table and Downshift. Teams style them to match their design system.</p>`]],
take:['Custom hooks are the default for sharing logic.','Compound components share state through context.','Support both controlled and uncontrolled usage in libraries.','Headless components separate behaviour from styling.','Prefer composition over many boolean props.'],
check:[{q:'<Select value={v} onChange={setV}> is…',o:['Uncontrolled','Controlled','Compound','Headless'],a:1,e:'The parent owns the value.'},{q:'Best way to share stateful logic between components today?',o:['HOC','Mixins','Custom hook','Inheritance'],a:2,e:'Custom hooks compose without extra tree layers.'}],
cards:[['Compound component state sharing','Context plus a guarded custom hook.'],['Controlled props','value + onChange'],['Headless library examples','Radix, React Aria, TanStack Table, Downshift'],['asChild / Slot','Merges behaviour onto the child element you pass.']]};

EXTRE['re-concurrent']={
why:`<p>Concurrent features (transitions, deferred values, Suspense, streaming) are how React keeps big apps responsive and directly improve INP. Interviewers ask what concurrent rendering is and when you'd use useTransition or useDeferredValue.</p>`,
model:`<p>Concurrent React is a <b>chef who can pause</b>: while preparing a large banquet (an expensive re-render), the chef stops to serve a customer who just ordered a coffee (typing), then resumes the banquet. Transitions mark which orders are banquets.</p>`,
pitfalls:[['Transitions for input values','The input’s own state must update urgently; put only the expensive consequence in a transition.'],['Expecting transitions to speed up work','They don’t make rendering faster; they keep the page responsive while it happens.'],['One Suspense boundary for the whole page','Everything waits for the slowest part; use several boundaries.'],['Suspense flicker','Without transitions, revealing an already-shown boundary falls back to a spinner again.']],
iq:[['What is concurrent rendering?',`<p>React can prepare several versions of the UI and interrupt, pause or abandon render work. It yields to the browser every few milliseconds, so urgent updates such as typing and clicks are processed before non-urgent ones (transitions). Committing is still synchronous; only rendering is interruptible.</p>`],['useTransition vs useDeferredValue?',`<p>useTransition wraps state updates you control (startTransition(() => setFilter(v))) and gives an isPending flag. useDeferredValue takes a value (often a prop) and returns a lagging copy for an expensive child to render, when you can't wrap the setter. Both let urgent updates interrupt the expensive render.</p>`],['How does Suspense work?',`<p>When a component isn't ready (lazy code or data read through use() or a Suspense-enabled library), it suspends by throwing a promise-like signal. The nearest Suspense boundary renders its fallback until the promise resolves, then retries. With streaming SSR, each boundary streams in and hydrates independently.</p>`]],
take:['Concurrent rendering is interruptible; commit stays synchronous.','useTransition for updates you control; useDeferredValue for values you receive.','Transitions improve responsiveness (INP), not raw speed.','Suspense boundaries show fallbacks for code or data that isn’t ready.','Use multiple boundaries to avoid waterfalls of waiting.'],
check:[{q:'Typing in a search box filters 10,000 rows and feels laggy. Fix?',o:['Put the input value in a transition','Keep input state urgent; wrap the filter update in startTransition','Debounce with useEffect only','Use useLayoutEffect'],a:1,e:'The keystroke stays urgent; the expensive render becomes interruptible.'},{q:'Which phase can concurrent React interrupt?',o:['Commit','Render','Both','Neither'],a:1,e:'Commits are always synchronous.'}],
cards:[['useTransition returns','[isPending, startTransition]'],['useDeferredValue','A lagging copy of a value for expensive children.'],['What can suspend?','lazy() code, use(promise), Suspense-enabled data libraries.'],['Transitions help which metric?','INP']]};

EXTRE['re-errors']={
why:`<p>Without error boundaries, one runtime error unmounts the whole React tree and users see a blank page. Interviewers ask what boundaries catch and don't, and how you'd structure error handling in a real app.</p>`,
model:`<p>Error boundaries are <b>circuit breakers</b> in a building: a fault in one room trips that room's breaker, and the rest of the building stays lit. Put a main breaker at the entrance and smaller ones for each risky appliance.</p>`,
pitfalls:[['Expecting boundaries to catch event handler errors','Handlers run outside rendering; use try/catch and state, or showBoundary from react-error-boundary.'],['A single top-level boundary','A broken widget takes down the whole page.'],['No reset path','Users get stuck on the fallback; provide retry and resetKeys.'],['Swallowing errors','Always report to Sentry or similar in componentDidCatch or onError.']],
iq:[['What do error boundaries catch and not catch?',`<p>They catch errors thrown during rendering, in lifecycle methods and constructors of components below them. They don't catch errors in event handlers, asynchronous code (timeouts, promise callbacks), server-side rendering, or errors in the boundary itself. React 19 adds root options (onCaughtError, onUncaughtError) for reporting.</p>`],['Why are error boundaries still class components?',`<p>They rely on getDerivedStateFromError and componentDidCatch, which have no hook equivalents yet. In practice teams use react-error-boundary, which wraps a class and offers FallbackComponent, resetKeys, onReset and useErrorBoundary for async errors.</p>`],['How would you structure error handling in a React app?',`<p>A root boundary with a friendly full-page fallback; boundaries per route and per independent widget; Suspense paired with boundaries for data; try/catch in event handlers and mutations with user-visible messages; retries for transient network errors; and reporting everything to an error-tracking service with release and user context.</p>`]],
take:['Boundaries catch render-time errors below them.','Not caught: event handlers, async code, SSR, the boundary itself.','Use react-error-boundary for fallbacks, resets and async errors.','Place boundaries at root, route and widget levels.','Always report errors to monitoring.'],
check:[{q:'An onClick handler throws. Does the nearest error boundary catch it?',o:['Yes','No','Only in production','Only with Suspense'],a:1,e:'Event handlers aren’t part of rendering.'},{q:'How do you send an async fetch error to a boundary?',o:['throw in setTimeout','showBoundary from useErrorBoundary, or set state and throw during render','console.error','window.onerror'],a:1,e:'Errors must surface during render for a boundary to catch them.'}],
cards:[['Boundaries catch errors in…','Render, lifecycles, constructors below them.'],['Not caught by boundaries','Handlers, async code, SSR, the boundary itself.'],['Popular library','react-error-boundary'],['Reset a boundary when data changes','resetKeys']]};

EXTRE['re-forms']={
why:`<p>Almost every app has forms, and they're where performance, validation, accessibility and server integration meet. Interviewers ask controlled vs uncontrolled, how you'd validate, and how React 19 actions change forms.</p>`,
model:`<p>A controlled form is a <b>live transcript</b>: every keystroke is written into React state. An uncontrolled form is a <b>sealed envelope</b>: the browser holds the values and you open it on submit. Libraries like React Hook Form give you the envelope with a window to peek at the fields you need.</p>`,
pitfalls:[['Re-rendering a huge form on every keystroke','Controlled state at the top re-renders every field; use RHF or isolate field state.'],['Client-only validation','Attackers skip the UI; validate again on the server with the same schema.'],['Errors only in colour','Use text, aria-invalid and aria-describedby so everyone gets the message.'],['Losing data on failure','Keep the user’s input after a failed submit and show what to fix.']],
iq:[['Controlled vs uncontrolled inputs: which would you choose?',`<p>Controlled when the value drives other UI immediately (live validation, formatting, dependent fields). Uncontrolled (defaultValue, refs, FormData) for simple forms or for performance in large forms, as React Hook Form does. Both are valid; consistency within a form matters.</p>`],['How would you build a large validated form?',`<p>React Hook Form for registration and minimal re-renders, a zod schema shared with the server for types and rules, field-level errors with aria-invalid and aria-describedby, focus on the first invalid field on submit, disabled submit while pending, server errors mapped back to fields, and autosave drafts if the form is long.</p>`],['How do React 19 actions change forms?',`<p>&lt;form action={fn}&gt; calls an async function with FormData; useActionState tracks the returned state and pending flag; useFormStatus gives pending to nested submit buttons; useOptimistic shows instant results. With server actions in frameworks, the form works before JS loads (progressive enhancement), and React resets uncontrolled fields after a successful action.</p>`]],
take:['Controlled for interactive fields; uncontrolled for simplicity and performance.','React Hook Form + zod is the common production stack.','Validate on the client for UX and on the server for safety.','Make errors accessible and keep user input.','React 19 actions add pending state and progressive enhancement.'],
check:[{q:'Why does React Hook Form re-render less?',o:['It uses Redux','It registers uncontrolled inputs with refs','It disables validation','It uses web workers'],a:1,e:'Values live in the DOM until needed.'},{q:'Where must validation always run?',o:['Only on the client','Only on the server','On the server (and ideally the client too)','In the database only'],a:2,e:'Client validation is UX; server validation is security.'}],
cards:[['Controlled input props','value + onChange'],['Uncontrolled input','defaultValue; read via ref or FormData.'],['Popular form stack','React Hook Form + zod'],['React 19 form hooks','useActionState, useFormStatus, useOptimistic']]};

EXTRE['re-data']={
why:`<p>Data fetching is where most real-world React complexity lives: loading states, race conditions, caching and invalidation. Interviewers ask why not fetch in useEffect, how TanStack Query helps, and how Server Components change things.</p>`,
model:`<p>A server-state library is a <b>personal assistant with a notebook</b>: it remembers what you asked for (cache), checks back when it might be outdated (background refetch), never asks the same question twice at once (deduplication), and tells everyone who cares when the answer changes (subscriptions).</p>`,
pitfalls:[['Race conditions in effects','A slow earlier request overwrites a newer one; abort or ignore stale responses.'],['Copying server data into Redux','You re-implement caching and invalidation by hand.'],['Waterfalls','Child components fetching after parents render chain requests; prefetch or fetch in parallel.'],['Not invalidating after mutations','The UI shows stale data until a reload.']],
iq:[['Why not just fetch data in useEffect?',`<p>You'd have to handle race conditions, cancellation, loading and error states, caching, deduplication across components, refetching on focus or reconnect, retries, pagination, SSR data, and Strict Mode's double effects yourself. It also starts fetching only after render, causing waterfalls. Libraries (TanStack Query, SWR, RTK Query) or framework data loading solve these.</p>`],['How does TanStack Query manage server state?',`<p>Queries are cached by key; staleTime decides when data is considered stale, and gcTime when unused data is garbage-collected. Stale queries refetch in the background on mount, focus or reconnect while showing cached data. Mutations update or invalidate related queries; onMutate supports optimistic updates with rollback.</p>`],['How do you handle a race condition when fetching on input change?',`<p>Abort the previous request with an AbortController in the effect cleanup, or keep an "ignore" flag set in cleanup, so only the latest response updates state. Query libraries handle this automatically by keying on the input.</p>`]],
take:['Server state is a cache, not app state.','useEffect fetching needs race handling, caching and more.','TanStack Query: keys, staleTime, background refetch, invalidation.','Avoid waterfalls: parallel requests, prefetching, server fetching.','Invalidate or update caches after mutations.'],
check:[{q:'User types "re", then "react". The "re" response arrives last. Fix?',o:['Increase debounce','Abort or ignore stale requests in cleanup','Use useLayoutEffect','Use index keys'],a:1,e:'Only the latest request should update state.'},{q:'staleTime: 60_000 means…',o:['Data is deleted after 60s','Cached data is considered fresh for 60s, so no refetch','Requests time out after 60s','Retries every 60s'],a:1,e:'Fresh data isn’t refetched on mount or focus.'}],
cards:[['Server state vs client state','Server state is a cache of remote data.'],['TanStack Query freshness option','staleTime'],['Prevent fetch race conditions','AbortController or an ignore flag in cleanup.'],['After a mutation','Invalidate or update related queries.']]};

EXTRE['re-rsc']={
why:`<p>SSR, hydration and Server Components are now the default way to build React apps in frameworks. Interviewers ask how hydration works, what causes mismatches, and how RSC differs from SSR.</p>`,
model:`<p>SSR is sending a <b>photo of the finished room</b> so visitors see it instantly; hydration is the electrician wiring up the switches afterwards. Server Components are furniture that's <b>bolted down</b>: it's built on site and never shipped as a kit (JS) to the visitor.</p>`,
pitfalls:[['Browser APIs during render','window or localStorage during SSR crashes or mismatches; read them in effects.'],['Large hydration cost','A huge client tree delays interactivity; keep more components on the server.'],['Serialising too much data','Passing big objects from server to client components bloats the payload.'],['Invalid HTML nesting','<div> inside <p> is fixed by the browser and breaks hydration.']],
iq:[['What is hydration?',`<p>After the server sends HTML, React runs the components on the client, builds the Fiber tree and attaches event handlers to the existing DOM instead of recreating it. The client's first render must match the server's HTML; mismatches cause warnings and client re-rendering of that part.</p>`],['SSR vs React Server Components?',`<p>SSR renders the whole tree to HTML on the server for the first load, but every component's code is still sent and hydrated. Server Components never run on the client: they render to a serialised payload, can access server resources directly and ship no JS. Client Components inside them still SSR and hydrate. Frameworks use both together.</p>`],['What is selective hydration?',`<p>With streaming SSR and Suspense, React hydrates boundaries independently as their code and HTML arrive, and prioritises the part the user interacts with. The page becomes interactive in pieces instead of waiting for the entire bundle.</p>`]],
take:['Hydration attaches React to server HTML; output must match.','Avoid browser-only values during render.','RSC ships zero JS for server components.','Streaming plus selective hydration makes pages interactive in pieces.','Keep the client boundary small.'],
check:[{q:'Rendering new Date().toLocaleTimeString() in a component causes…',o:['Nothing','A hydration mismatch','A build error','A memory leak'],a:1,e:'Server and client times differ.'},{q:'Which ships no JavaScript to the browser?',o:['Client Components','Server Components','SSR pages','Hydrated components'],a:1,e:'Only their rendered output is sent.'}],
cards:[['Hydration','Attaching React to server-rendered HTML.'],['Common mismatch causes','Dates, random values, window checks, invalid nesting.'],['RSC vs SSR','RSC: server-only, no JS. SSR: HTML first, then hydrate.'],['Selective hydration','Boundaries hydrate independently, by priority.']]};

EXTRE['re-next']={
why:`<p>A quick recap of the App Router conventions from inside the React module. The full Next.js module (module 10) goes deeper into rendering, caching, Server Actions and deployment.</p>`,
model:`<p>The app folder is a <b>tree of nested frames</b>: layouts are frames that stay on the wall while the picture inside (the page) changes.</p>`,
pitfalls:[['Client components everywhere','"use client" at the page root throws away Server Component benefits.'],['Auth checks only in layouts','Layouts don’t re-run on child navigation; check access where data is read.'],['Assuming fetch is cached','From Next 15 it isn’t by default.']],
iq:[['What does each special file in the App Router do?',`<p>page (route UI), layout (persistent wrapper), template (remounting wrapper), loading (Suspense fallback), error (error boundary), not-found (404), route (API handler), and proxy, formerly middleware (runs before routing). Folders define segments; [param] and (group) folders add dynamic segments and organisation.</p>`],['Where should data fetching happen in the App Router?',`<p>In async Server Components close to where data is used, in parallel where possible, with Suspense boundaries for slow parts. Mutations go through Server Actions or route handlers followed by revalidation. Client fetching remains for interaction-driven or real-time data.</p>`]],
take:['Special files map to React features: Suspense, error boundaries, layouts.','Server Components by default; client islands where needed.','See module 10 for the full Next.js deep dive.'],
check:[{q:'loading.tsx is implemented with…',o:['An error boundary','A Suspense boundary','useEffect','A template'],a:1,e:'It becomes the fallback of a Suspense boundary for the segment.'},{q:'Which file remounts on every navigation?',o:['layout','template','page','route'],a:1,e:'Templates create a new instance each navigation.'}],
cards:[['loading.tsx is…','A Suspense fallback.'],['error.tsx is…','An error boundary (client component).'],['Persistent wrapper file','layout.tsx'],['Deep dive','Module 10: Next.js']]};

EXTRE['re-statemgmt']={
why:`<p>"Which state management would you choose?" is asked in nearly every senior React interview. A strong answer classifies state first and then picks tools, instead of defaulting to Redux for everything.</p>`,
model:`<p>State is <b>luggage</b>: carry small items in your pocket (local state), pack shared items in a suitcase (context or a store), keep borrowed items labelled with where they came from (server cache), and write the address on the door (URL state) so anyone can find the place.</p>`,
pitfalls:[['Everything in a global store','Server data, form state and UI flags mixed together become hard to reason about.'],['Context as a high-frequency store','Every consumer re-renders on each change.'],['Redux without Toolkit','Hand-written action types and immutable updates add boilerplate RTK removes.'],['Forgetting URL state','Filters and tabs in memory can’t be shared or survive reloads.']],
iq:[['How do you decide where state should live?',`<p>Classify it: server data goes in a query cache (TanStack Query, RTK Query, or Server Components); shareable navigation state goes in the URL; form state in a form library; ephemeral UI state in local component state, lifted only as far as needed; truly global client state (auth user, theme, cart) in context or a small store.</p>`],['Redux Toolkit vs Zustand vs Context?',`<p>Context: built-in, fine for low-frequency values, but re-renders all consumers. Zustand: tiny, hook-based store with selectors, little boilerplate, great for most apps. Redux Toolkit: opinionated structure, middleware, DevTools time travel, RTK Query and entity adapters, which suits large teams and complex domains. Choose by team size, complexity and tooling needs.</p>`],['How does useSelector avoid unnecessary re-renders?',`<p>It subscribes to the store and re-runs the selector after each action; the component re-renders only if the selected value changes by reference (or by a custom equality function). Selecting small slices, and memoised selectors (createSelector) for derived data, keeps re-renders minimal.</p>`]],
take:['Classify state: server, URL, form, local, global client.','Server data belongs in a query cache, not Redux.','Zustand for simple global state; RTK for large, complex domains.','Context for low-frequency values only.','Selectors keep store subscriptions efficient.'],
check:[{q:'Product list from an API with filters. Where should the list and filters live?',o:['Both in Redux','List in a query cache; filters in the URL','Both in Context','Both in localStorage'],a:1,e:'Server cache for remote data, URL for shareable filters.'},{q:'Main drawback of Context for frequently changing state?',o:['Can’t hold objects','All consumers re-render on every change','Not supported in React 19','Requires classes'],a:1,e:'There are no built-in selectors.'}],
cards:[['Server data belongs in…','A query cache (TanStack Query, RTK Query) or RSC.'],['Lightweight store with selectors','Zustand'],['Derived data in Redux','Memoised selectors (createSelector)'],['Shareable filters','URL search params']]};

EXTRE['re-testing']={
why:`<p>Leads are expected to define a testing strategy, not just write tests. Interviews ask what to test, how Testing Library differs from Enzyme-style testing, how to mock the network, and how to test hooks and async UI.</p>`,
model:`<p>Good tests behave like <b>a mystery shopper</b>: they use the shop exactly as customers do (by role, label and text) and report whether they could buy what they came for. They don't open the stockroom to count boxes (implementation details).</p>`,
pitfalls:[['Testing implementation details','Asserting state values or class names makes tests break on harmless refactors.'],['getByTestId everywhere','Misses accessibility problems; prefer getByRole.'],['Not awaiting async UI','Use findBy or waitFor; otherwise tests are flaky.'],['Mocking fetch per test by hand','MSW gives realistic, reusable network mocks for tests and development.']],
iq:[['How would you test a component that fetches data?',`<p>Render it inside the providers it needs (QueryClientProvider with retries off), mock the network with MSW handlers, assert the loading state, then await the content with findByRole or findByText, and test error states by overriding the handler. Don't mock the fetching hook itself unless you're isolating something specific.</p>`],['getBy vs queryBy vs findBy?',`<p>getBy returns the element or throws (for elements that should exist now); queryBy returns null instead of throwing (for asserting absence); findBy returns a promise and retries until it appears or times out (for async content). The *AllBy variants return arrays.</p>`],['How do you test a custom hook?',`<p>Use renderHook from @testing-library/react, wrapping it with needed providers; call returned functions inside act, and assert on result.current. For hooks with timers use fake timers. Often it's clearer to test the hook through a component that uses it.</p>`],['What’s your testing strategy for a React app?',`<p>The testing trophy: TypeScript and ESLint as the base; many integration tests with Testing Library and MSW for components and pages; unit tests for pure logic (utils, reducers); a few Playwright end-to-end tests for critical journeys (login, checkout); plus accessibility checks (axe) and visual regression for the design system. Run them in CI on every PR.</p>`]],
take:['Test behaviour the user sees, not internals.','Query by role first; it doubles as an a11y check.','Mock the network with MSW, not hooks.','Use findBy and user-event for realistic async interaction.','Strategy: static checks, many integration, some unit, few E2E.'],
check:[{q:'Asserting that an error message is NOT shown uses…',o:['getByText','queryByText','findByText','getByTestId'],a:1,e:'queryBy returns null instead of throwing.'},{q:'Best first-choice query?',o:['getByTestId','getByClassName','getByRole','querySelector'],a:2,e:'It matches how users and assistive tech find elements.'}],
cards:[['Testing Library principle','Test what users see and do.'],['Network mocking tool','MSW (Mock Service Worker)'],['Async query','findBy (returns a promise)'],['Testing hooks','renderHook']]};

EXTRE['re-ts']={
why:`<p>Almost every React codebase uses TypeScript, and interviews check whether you can type props, events, refs, generics and API data without reaching for any. Leads also set compiler options and conventions for the team.</p>`,
model:`<p>Types are <b>contracts printed on each box</b> in the warehouse: everyone handling the box knows what's inside without opening it. Generics are contracts with a blank: "this box holds a list of whatever you put in, and you'll get the same type back".</p>`,
pitfalls:[['any leaking from APIs','Untyped responses spread any through the codebase; parse with zod or generate types.'],['React.FC by habit','It used to add implicit children; plain function signatures with explicit props are clearer.'],['Wrong event types','Use <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code>, <code>React.MouseEvent&lt;HTMLButtonElement&gt;</code> and friends.'],['as casting to silence errors','Casting hides real bugs; narrow with type guards instead.']],
iq:[['How do you type a component that accepts all native button props?',`<p>Extend the intrinsic props: type ButtonProps = React.ComponentPropsWithoutRef&lt;"button"&gt; &amp; { variant?: "primary" | "ghost" }. Spread the rest onto the button. With React 19, ref is a regular prop, so use ComponentProps&lt;"button"&gt; if you also forward refs.</p>`],['How do you write a generic component, for example a typed List?',`<p>function List&lt;T&gt;({ items, renderItem }: { items: T[]; renderItem: (item: T) =&gt; React.ReactNode }) { … }. TypeScript infers T from items, so renderItem receives the correct item type. In .tsx files, arrow generics need &lt;T,&gt; to avoid JSX ambiguity.</p>`],['How do you type API responses safely?',`<p>Treat responses as unknown at the boundary and validate them with a schema (zod: z.infer gives the type) or generate types from OpenAPI or GraphQL schemas. This keeps runtime data and compile-time types in sync and avoids any.</p>`],['ReactNode vs ReactElement vs JSX.Element?',`<p>ReactNode is anything React can render (elements, strings, numbers, null, arrays), which is right for children. ReactElement (and JSX.Element) is a single element object, which is narrower, used when you need to clone or inspect an element.</p>`]],
take:['Extend intrinsic element props with ComponentPropsWithoutRef.','Use generics for reusable data components.','Validate API data at the boundary; avoid any.','ReactNode for children; specific event types for handlers.','Enable strict mode and noUncheckedIndexedAccess.'],
check:[{q:'Best type for a children prop?',o:['JSX.Element','React.ReactNode','string','any'],a:1,e:'It covers everything React can render.'},{q:'Type of an input’s onChange event?',o:['Event','React.ChangeEvent<HTMLInputElement>','InputEvent','React.FormEvent<any>'],a:1,e:'The generic gives you a typed currentTarget.'}],
cards:[['Native button props type','React.ComponentPropsWithoutRef<"button">'],['Children type','React.ReactNode'],['Infer a type from a zod schema','<code>z.infer&lt;typeof Schema&gt;</code>'],['Check without widening','satisfies']]};

/* ---------- new lessons ---------- */
const RNEW=[
{id:'re-effects',h:'Effects in depth (and when you don’t need one)',
body:`<p>An effect <b>synchronises a component with an external system</b>: a subscription, a timer, a non-React widget, a network connection, the document title. If no external system is involved, you probably don't need an effect.</p>
<div class="tbl"><table><thead><tr><th>You want to…</th><th>Instead of an effect</th></tr></thead><tbody>
<tr><td>Compute a value from props or state</td><td>Compute it during render (useMemo if expensive)</td></tr>
<tr><td>Respond to a user action (submit, click)</td><td>Do it in the event handler</td></tr>
<tr><td>Reset state when a prop changes</td><td>Give the component a <code>key</code></td></tr>
<tr><td>Fetch data</td><td>A data library, framework loader or Server Component</td></tr>
<tr><td>Notify the parent of a change</td><td>Call the parent's callback in the same handler</td></tr>
<tr><td>Subscribe to an external store</td><td><code>useSyncExternalStore</code></td></tr>
</tbody></table></div>
<pre><code>useEffect(() =&gt; {
  const conn = createConnection(roomId);   // set up
  conn.connect();
  return () =&gt; conn.disconnect();          // clean up the same thing
}, [roomId]);                               // re-sync when roomId changes</code></pre>
<ul>
<li><b>Lifecycle of an effect:</b> after commit and paint, React runs the effect. When dependencies change, it runs the <b>previous cleanup first</b>, then the new effect. On unmount it runs the last cleanup.</li>
<li><b>Think in synchronisation, not lifecycles:</b> "keep the connection matching roomId" rather than "on mount, on update".</li>
<li><b>Dependencies</b> are every reactive value the effect reads (props, state, values derived from them). Don't lie to the linter; change the code so the dependency isn't needed (move objects inside the effect, use updater functions).</li>
<li><b>useEffectEvent</b> (stable in React 19.2) extracts non-reactive logic: a function that always sees the latest props and state but doesn't make the effect re-run, for example logging with the current theme when a connection opens.</li>
<li><b>Strict Mode</b> mounts, unmounts and remounts effects in development: if that breaks something, the cleanup is missing or incomplete.</li>
<li><b>useLayoutEffect</b> runs before paint (measure a tooltip, then position it without a flicker); <b>useInsertionEffect</b> is for CSS-in-JS libraries injecting styles before layout.</li>
</ul>`,
why:`<p>Misused effects are the most common source of React bugs: infinite loops, race conditions, stale data, double requests and unnecessary renders. The React docs' "You Might Not Need an Effect" guidance comes up in many interviews, along with cleanup order and dependency questions.</p>`,
model:`<p>An effect is a <b>radio tuned to a station</b> (the external system). When the station changes (dependencies), you first switch off the old station (cleanup), then tune into the new one. You never need a radio to do arithmetic.</p>`,
pitfalls:[['Effects for derived state','useEffect(() => setFull(first + " " + last)) causes an extra render; compute during render.'],['Missing cleanup','Intervals, listeners and subscriptions pile up and leak memory.'],['Objects in dependencies','An object created during render is new every time, so the effect runs after every render.'],['setState in an effect without conditions','Can create an infinite render loop.']],
iq:[['What is the order of effect execution and cleanup?',`<p>After commit and paint, effects run (children before parents). On the next commit where deps changed, React runs the previous cleanups, then the new effects. On unmount, cleanups run. Layout effects follow the same pattern but before paint.</p>`],['When don’t you need an effect?',`<p>For data you can compute during render, for logic caused by a specific user event (put it in the handler), to reset state on prop change (use a key), to notify parents (call the callback in the handler), and for fetching in apps with a data layer. Effects are for synchronising with external systems.</p>`],['Why does my effect run twice in development?',`<p>Strict Mode intentionally mounts, unmounts and remounts components in development to verify effects clean up correctly. If your effect works once but breaks on the second run, add a proper cleanup (abort the request, remove the listener, disconnect). Production runs it once.</p>`],['How do you avoid an effect re-running because of a function dependency?',`<p>Move the function inside the effect if only the effect uses it; wrap it in useCallback if it's shared; read latest values through useEffectEvent if the logic shouldn't be reactive; or move it out of the component if it uses no props or state.</p>`]],
take:['Effects synchronise with external systems; most other logic belongs elsewhere.','Cleanup runs before the next effect and on unmount.','Dependencies must include every reactive value read.','useEffectEvent for non-reactive logic inside effects.','Strict Mode’s double run reveals missing cleanups.'],
check:[{q:'roomId changes from "a" to "b". What runs first?',o:['The new effect for "b"','The cleanup for "a"','Both at once','Nothing until unmount'],a:1,e:'React cleans up the previous synchronisation before starting the new one.'},{q:'fullName = first + last. Where should it be computed?',o:['In useEffect with setState','During render','In useLayoutEffect','In a ref'],a:1,e:'Derived values don’t need state or effects.'}],
cards:[['Purpose of an effect','Synchronise with an external system.'],['Reset state on prop change','Use a key, not an effect.'],['Non-reactive logic in effects','useEffectEvent'],['Effect runs twice in dev','Strict Mode checking your cleanup.']],
play:{title:'Effect and cleanup order',sub:'Change the room and toggle the component. Read the console to see cleanup always running before the next effect.'+RNOTE,h:140,tab:'js',html:RHEAD,js:`const h = React.createElement;
function ChatRoom({ roomId }) {
  React.useEffect(() => {
    console.log('connect to', roomId);
    const t = setInterval(() => console.log('  …heartbeat', roomId), 2000);
    return () => { clearInterval(t); console.log('disconnect from', roomId); };
  }, [roomId]);
  return h('p', null, 'Connected to room ', h('b', null, roomId));
}
function App() {
  const [room, setRoom] = React.useState('general');
  const [show, setShow] = React.useState(true);
  return h('div', null,
    h('select', { value: room, onChange: e => setRoom(e.target.value) }, ['general', 'travel', 'music'].map(r => h('option', { key: r }, r))),
    ' ', h('button', { onClick: () => setShow(s => !s) }, show ? 'Unmount' : 'Mount'),
    show && h(ChatRoom, { roomId: room }));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));`}},

{id:'re-refs',h:'Refs, DOM access and portals',
body:`<ul>
<li><b>useRef</b> returns a mutable object <code>{ current }</code> that persists across renders. Changing it doesn't re-render. Two uses: holding <b>DOM nodes</b>, and holding <b>mutable values</b> (timer ids, the previous value, the latest callback, an AbortController).</li>
<li><b>Don't read or write refs during render</b> (except lazy initialisation); do it in handlers and effects.</li>
<li><b>Ref as a prop (React 19):</b> function components receive <code>ref</code> like any other prop, so <code>forwardRef</code> is no longer needed (it still works).</li>
<li><b>Callback refs</b> run with the node when it attaches. In React 19 they can <b>return a cleanup function</b>, which is ideal for observers:</li>
</ul>
<pre><code>&lt;div ref={node =&gt; {
  const ro = new ResizeObserver(([e]) =&gt; setWidth(e.contentRect.width));
  ro.observe(node);
  return () =&gt; ro.disconnect();     // React 19 ref cleanup
}} /&gt;

// Exposing a small imperative API
function VideoPlayer({ src, ref }) {
  const video = useRef(null);
  useImperativeHandle(ref, () =&gt; ({ play: () =&gt; video.current.play(), pause: () =&gt; video.current.pause() }), []);
  return &lt;video ref={video} src={src} /&gt;;
}

// Portals: render into another DOM node
return createPortal(&lt;Modal onClose={close} /&gt;, document.body);</code></pre>
<ul>
<li><b>Portals</b> render children into a different DOM node (body, a modal root) to escape <code>overflow: hidden</code> and stacking contexts. Events still <b>bubble through the React tree</b>, not the DOM tree, and context still flows from the React parent.</li>
<li><b>Focus management</b> is the most common legitimate ref use: focus the first field in a dialog, return focus to the trigger when it closes, move focus to the heading after client navigation.</li>
<li><b>Escape hatches:</b> refs are for integrating with the DOM and non-React libraries (charts, maps, editors). If you find yourself syncing lots of state through refs, rethink the data flow.</li>
</ul>`,
why:`<p>Refs are needed for focus management, measuring, animations and integrating third-party libraries, and portals for modals, tooltips and toasts. Interviewers ask useRef vs useState, how forwardRef changed in React 19, and how events behave inside portals.</p>`,
model:`<p>A ref is a <b>sticky note on the side of the component</b>: you can scribble on it anytime without React noticing. A portal is a <b>teleporter</b>: the element appears elsewhere in the DOM, but it still belongs to its React family and its messages (events, context) travel home.</p>`,
pitfalls:[['Showing ref values in the UI','The UI won’t update when ref.current changes.'],['Accessing ref.current during render','It may be null or stale; read it in effects or handlers.'],['Forgetting focus return','Closing a modal without restoring focus strands keyboard users at the top of the page.'],['Surprised by portal event bubbling','A click inside a portal still bubbles to React ancestors, which can trigger an outer onClick.']],
iq:[['useRef vs useState?',`<p>Both persist across renders. Updating state triggers a re-render and should hold values shown in the UI; updating a ref doesn't re-render and should hold values used by handlers and effects (DOM nodes, timer ids, latest values, instances of non-React objects).</p>`],['How do portals handle events and context?',`<p>A portal changes where children are placed in the DOM, but they remain in the same place in the React tree. Synthetic events bubble up through React ancestors (not DOM ancestors), and context from React parents is available inside the portal.</p>`],['What changed about refs in React 19?',`<p>ref is a regular prop for function components, so forwardRef is unnecessary; callback refs can return a cleanup function; and string refs and legacy APIs are removed. useImperativeHandle still customises what a parent sees.</p>`],['How would you manage focus in a modal?',`<p>On open, store the previously focused element, render the dialog (native &lt;dialog&gt; with showModal(), or a portal with role="dialog" and aria-modal), move focus inside, trap Tab within it (or make the background inert), close on Escape, and on close restore focus to the stored element.</p>`]],
take:['useRef: mutable, persistent, doesn’t re-render.','Use refs for DOM, timers, latest values and third-party instances.','React 19: ref is a prop; callback refs can clean up.','Portals change DOM placement, not React tree membership.','Refs are central to good focus management.'],
check:[{q:'A click inside a portal rendered into body. Does the React parent’s onClick fire?',o:['No, DOM ancestors differ','Yes, events bubble through the React tree','Only with capture','Only in Strict Mode'],a:1,e:'Synthetic events follow the React hierarchy.'},{q:'You need a timer id to clear later. Use…',o:['useState','useRef','useMemo','A global variable'],a:1,e:'It persists without causing renders.'}],
cards:[['ref.current changes trigger render?','No'],['forwardRef in React 19','Not needed: ref is a prop.'],['Portal events bubble through…','The React tree'],['React 19 callback ref feature','Can return a cleanup function.']]},

{id:'re-context',h:'Context in depth',
body:`<pre><code>const ThemeCtx = createContext('light');                 // default used without a provider

function App() {
  const [theme, setTheme] = useState('light');
  const value = useMemo(() =&gt; ({ theme, setTheme }), [theme]);   // stable identity
  return &lt;ThemeCtx value={value}&gt;&lt;Page /&gt;&lt;/ThemeCtx&gt;;          // React 19: context as provider
}

function Button() {
  const { theme } = use(ThemeCtx);                       // or useContext(ThemeCtx)
  return &lt;button className={theme}&gt;Save&lt;/button&gt;;
}

// Guarded hook for required providers
function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCart must be used inside &lt;CartProvider&gt;');
  return ctx;
}</code></pre>
<ul>
<li>Context solves <b>prop drilling</b> for values many components need: theme, locale, the current user, feature flags, compound component state.</li>
<li><b>Every consumer re-renders when the value changes identity.</b> There are no selectors, and memo on an intermediate component doesn't block it.</li>
<li><b>Split contexts</b> by how often they change and who reads them: <code>CartStateCtx</code> and <code>CartDispatchCtx</code> (dispatch never changes, so components that only dispatch don't re-render).</li>
<li><b>Context + useReducer</b> is a capable built-in store for medium-sized features.</li>
<li><b>Defaults:</b> the default value is used only when there's no provider above. Use <code>null</code> plus a guarded hook to catch missing providers.</li>
<li><b>use(Ctx)</b> (React 19) can be called inside conditions and loops, unlike useContext.</li>
<li><b>When not to use context:</b> high-frequency values (mouse position, form input on every keystroke, real-time prices). Use local state, composition (pass children), or a store with selectors.</li>
</ul>`,
why:`<p>Context is built in and used everywhere, but it's also a common cause of app-wide re-renders. Interviews ask when to use it, how it differs from Redux, and how to prevent consumers from re-rendering unnecessarily.</p>`,
model:`<p>Context is a <b>building-wide intercom</b>. Anyone can tune in without running wires through every room (prop drilling), but every time someone speaks, everyone listening stops to hear it, even if the message isn't for them.</p>`,
pitfalls:[['Inline value objects','value={{ user, login }} creates a new object every render.'],['One giant AppContext','A change to any field re-renders every consumer of any field.'],['Using context to avoid two levels of props','Simple prop passing or composition is clearer for shallow trees.'],['Missing provider silently using the default','Use null defaults and a guarded hook that throws.']],
iq:[['Context vs Redux (or Zustand)?',`<p>Context is a dependency-injection mechanism: it passes a value down the tree and re-renders all consumers when it changes. Redux and Zustand are state stores with subscriptions and selectors, so components re-render only when their selected slice changes, plus middleware and devtools. Use context for low-frequency values or wiring; a store for frequently changing shared state.</p>`],['How do you prevent unnecessary re-renders from context?',`<p>Memoise the provider value; split state and dispatch (or setters) into separate contexts; split unrelated values into separate contexts; keep high-frequency state local; pass static parts as children; or switch to a store with selectors or useSyncExternalStore.</p>`],['Does React.memo stop a context consumer from re-rendering?',`<p>No. memo only compares props. A component that reads a context re-renders when that context's value changes, regardless of memo. Only components that don't read the context are shielded.</p>`]],
take:['Context removes prop drilling for widely needed values.','All consumers re-render when the value identity changes.','Memoise values and split contexts by update frequency.','Guarded hooks catch missing providers.','Use a store with selectors for high-frequency shared state.'],
check:[{q:'A memo component reads ThemeContext. The theme changes. It…',o:['Skips rendering','Re-renders','Unmounts','Throws'],a:1,e:'Context changes bypass memo.'},{q:'Why split CartState and CartDispatch contexts?',o:['Less code','Components that only dispatch don’t re-render on state changes','It’s required by React','For SSR'],a:1,e:'dispatch is stable, so its consumers stay put.'}],
cards:[['Context re-render rule','All consumers re-render when the value changes identity.'],['Context performance fixes','Memoise, split, keep fast state out.'],['React 19 provider syntax','<code>&lt;Ctx value={v}&gt;</code> instead of <code>&lt;Ctx.Provider&gt;</code>'],['Read context conditionally','use(Ctx)']]},

{id:'re-customhooks',h:'Designing custom hooks',
body:`<p>A custom hook is a function whose name starts with <code>use</code> and which calls other hooks. It shares <b>stateful logic</b>, not state: every component calling it gets its own independent state.</p>
<pre><code>function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() =&gt; {
    const t = setTimeout(() =&gt; setDebounced(value), delay);
    return () =&gt; clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() =&gt; {
    try { const raw = localStorage.getItem(key); return raw != null ? JSON.parse(raw) : initial; }
    catch { return initial; }
  });
  useEffect(() =&gt; { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}

function useMediaQuery(query) {
  return useSyncExternalStore(
    cb =&gt; { const m = matchMedia(query); m.addEventListener('change', cb); return () =&gt; m.removeEventListener('change', cb); },
    () =&gt; matchMedia(query).matches,
    () =&gt; false                       // server snapshot
  );
}</code></pre>
<h3>Design guidelines</h3>
<ul>
<li><b>Name by purpose</b> (useOnlineStatus, useChatRoom), not by mechanism (useMountEffect).</li>
<li><b>Return shape:</b> a tuple for two values that callers rename (<code>[value, setValue]</code>), an object for more (<code>{ data, error, isLoading, refetch }</code>).</li>
<li><b>Stable outputs:</b> wrap returned functions in useCallback and objects in useMemo when callers may use them as dependencies or pass them to memoised children.</li>
<li><b>Accept options objects</b> for extensibility; handle SSR (no window during render).</li>
<li><b>Keep them focused:</b> several small hooks compose better than one that does everything.</li>
<li><b>Test</b> with renderHook, or through a small component.</li>
</ul>
<p>Interview favourites to implement: useDebounce, useThrottle, usePrevious, useLocalStorage, useFetch (with abort), useOnClickOutside, useEventListener, useIntersectionObserver, useInterval (Dan Abramov's latest-callback pattern), useToggle, useCopyToClipboard.</p>`,
why:`<p>Custom hooks are how teams share logic, and implementing one live (useDebounce, usePrevious, useFetch) is a very common React interview task. Good hook design (naming, return values, stability, cleanup) signals seniority.</p>`,
model:`<p>A custom hook is a <b>recipe card</b>, not a shared pot of soup. Every component that follows the recipe cooks its own pot (its own state). To share the same soup, you need a shared pot: context or a store.</p>`,
pitfalls:[['Expecting shared state','Two components calling useCounter() get two separate counters.'],['Unstable returned functions','Returning a new function each render breaks consumers’ memo and effect dependencies.'],['Reading window during render','Breaks SSR; read browser APIs in effects or useSyncExternalStore with a server snapshot.'],['No cleanup','Listeners and timers in hooks must be removed in the effect cleanup.']],
iq:[['Implement usePrevious.',`<p>function usePrevious(value) { const ref = useRef(); useEffect(() => { ref.current = value; }, [value]); return ref.current; } On each render it returns the value stored after the previous commit. (A state-based version that updates during render also works and avoids reading refs in render.)</p>`],['Do custom hooks share state between components?',`<p>No. Each call creates independent hook state on the calling component's Fiber. To share state, lift it to a common parent, use context, or use an external store that the hook subscribes to (for example with useSyncExternalStore).</p>`],['Implement useInterval correctly.',`<p>Keep the latest callback in a ref updated in an effect (or use useEffectEvent), then set up the interval in an effect that depends only on the delay: useEffect(() => { if (delay == null) return; const id = setInterval(() => saved.current(), delay); return () => clearInterval(id); }, [delay]). This avoids stale closures and resetting the interval on every render.</p>`]],
take:['Custom hooks share logic, not state.','Name by purpose; start with use.','Return stable functions and objects.','Handle cleanup and SSR.','Common interview hooks: useDebounce, usePrevious, useFetch, useInterval, useLocalStorage.'],
check:[{q:'Two components call useCounter(). One increments. The other…',o:['Also increments','Is unaffected','Throws','Re-mounts'],a:1,e:'Each call has its own state.'},{q:'Which hook is best for subscribing to matchMedia?',o:['useState','useSyncExternalStore','useId','useMemo'],a:1,e:'It subscribes safely and supports a server snapshot.'}],
cards:[['Custom hooks share…','Logic, not state.'],['Tuple vs object return','Tuple for 2 renamable values; object for more.'],['Latest-callback pattern','Store the callback in a ref (or useEffectEvent).'],['Test a hook','renderHook from Testing Library.']],
play:{title:'A useDebouncedValue hook',sub:'Type quickly. The "search" only fires after you pause. Change the delay in the code and watch the console.'+RNOTE,h:150,tab:'js',html:RHEAD,js:`const h = React.createElement;
function useDebouncedValue(value, delay) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}
function Search() {
  const [q, setQ] = React.useState('');
  const dq = useDebouncedValue(q, 400);
  React.useEffect(() => { if (dq) console.log('search API called for:', dq); }, [dq]);
  return h('div', null,
    h('input', { value: q, onChange: e => setQ(e.target.value), placeholder: 'Search…' }),
    h('p', null, 'Typed: ', h('b', null, q || '—'), ' · Debounced: ', h('b', null, dq || '—')));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(Search));`}},

{id:'re-fiber',h:'Fiber, the reconciler and the scheduler',viz:'fiberwalk',
body:`<p><b>Fiber</b> is React's internal data structure and algorithm (since React 16). Each component instance and host element has a fiber node, and React walks the fiber tree in small units of work that can be paused and resumed.</p>
<div class="tbl"><table><thead><tr><th>Fiber field</th><th>Holds</th></tr></thead><tbody>
<tr><td><code>type</code>, <code>key</code></td><td>The component function or tag, and its key</td></tr>
<tr><td><code>child</code>, <code>sibling</code>, <code>return</code></td><td>Links forming the tree (first child, next sibling, parent), which lets React traverse without recursion</td></tr>
<tr><td><code>memoizedState</code></td><td>The hooks linked list for function components</td></tr>
<tr><td><code>pendingProps</code>, <code>memoizedProps</code></td><td>New and previous props</td></tr>
<tr><td><code>flags</code></td><td>Side effects to apply in commit (placement, update, deletion)</td></tr>
<tr><td><code>lanes</code></td><td>Priorities of pending updates</td></tr>
<tr><td><code>alternate</code></td><td>The matching fiber in the other tree (double buffering)</td></tr>
</tbody></table></div>
<ul>
<li><b>Double buffering:</b> React keeps the <b>current</b> tree (on screen) and builds a <b>work-in-progress</b> tree. On commit, the pointer swaps; the old current becomes the next work-in-progress.</li>
<li><b>The work loop:</b> for each fiber, <code>beginWork</code> renders the component and reconciles its children; when a fiber has no more children, <code>completeWork</code> prepares host nodes and bubbles flags up, then moves to the sibling or back to the parent.</li>
<li><b>The scheduler</b> runs the loop in time slices (about 5ms) and yields to the browser between them (via MessageChannel), so input and paint aren't blocked. Only concurrent updates (transitions) are interruptible; urgent updates run synchronously.</li>
<li><b>Lanes</b> are bitmask priorities: SyncLane (discrete input like clicks), InputContinuous (drag, scroll), DefaultLane, TransitionLanes, IdleLane. A higher-priority update can interrupt a lower-priority render, which restarts later.</li>
<li><b>Commit</b> is synchronous and has sub-phases: before mutation (read DOM snapshots), mutation (DOM inserts, updates, deletions; ref detach), layout (attach refs, run useLayoutEffect). Passive effects (useEffect) are scheduled after.</li>
<li><b>Bailouts:</b> if a fiber's props, state and context are unchanged, beginWork can reuse the existing child fibers and skip the subtree. That's what memo enables.</li>
</ul>`,
why:`<p>Senior interviews increasingly ask "how does React work internally?". Explaining Fiber, double buffering, the work loop, lanes and commit sub-phases shows you understand why render must be pure, how concurrent features work, and why some optimisations help.</p>`,
model:`<p>Fiber turns rendering into a <b>to-do list of small cards</b> instead of one long phone call. React works through cards one at a time and can put the stack down to answer a more urgent call (user input), then pick up exactly where it left off. Once every card is done, the finished result is swapped onto the screen in one go.</p>`,
pitfalls:[['Side effects during render','A render can be paused, restarted or discarded, so effects in render may run several times.'],['Thinking all updates are interruptible','Clicks and other discrete updates are synchronous; only transitions yield.'],['Confusing reconciler and renderer','react-reconciler is platform-agnostic; react-dom and react-native apply changes to their hosts.']],
iq:[['What is React Fiber?',`<p>A reimplementation of React's reconciler (React 16+) where each element instance is a fiber node linked by child, sibling and return pointers. Rendering is split into units of work processed in a loop that can pause, resume, prioritise or abandon work. This enables time slicing, Suspense, transitions and concurrent rendering.</p>`],['Explain current and work-in-progress trees.',`<p>React keeps the committed (current) tree and builds an alternate work-in-progress tree for the next update, reusing fibers via the alternate pointer. Render happens entirely on the work-in-progress tree; commit swaps the root pointer, making it current. If render is interrupted, the work-in-progress tree is simply discarded.</p>`],['What are lanes?',`<p>Bitmask-based priorities attached to updates and fibers. Discrete user input gets SyncLane, continuous input higher priority, default updates DefaultLane, and transitions TransitionLanes. The scheduler processes the highest-priority lanes first and can interrupt lower-priority render work, batching updates that share lanes.</p>`],['What happens during the commit phase?',`<p>Commit is synchronous: before-mutation (e.g. getSnapshotBeforeUpdate), mutation (apply DOM insertions, updates, deletions, detach old refs, run layout-effect cleanups), layout (attach refs, run useLayoutEffect and componentDidMount/Update). Then the browser paints, and passive effects (useEffect) run afterwards.</p>`]],
take:['Fiber = a node per instance + an interruptible work loop.','Current and work-in-progress trees swap on commit.','beginWork goes down; completeWork comes back up.','Lanes prioritise updates; the scheduler yields every ~5ms.','Commit is synchronous: before mutation, mutation, layout.'],
check:[{q:'Which tree does React render into during an update?',o:['Current','Work-in-progress','The DOM directly','A virtual DOM copy per component'],a:1,e:'The WIP tree becomes current on commit.'},{q:'Can a click update be interrupted mid-render?',o:['Yes, always','No, discrete updates are synchronous','Only in Strict Mode','Only on the server'],a:1,e:'Only transition-priority work yields.'}],
cards:[['Fiber tree links','child, sibling, return'],['Double buffering','Current tree + work-in-progress tree, swapped on commit.'],['Scheduler time slice','About 5ms, then yield to the browser.'],['Commit sub-phases','Before mutation, mutation, layout.']]},

{id:'re-react19',h:'React 19 and the React Compiler',
body:`<div class="tbl"><table><thead><tr><th>Feature</th><th>What it does</th></tr></thead><tbody>
<tr><td>Actions</td><td>Async functions passed to transitions or <code>&lt;form action&gt;</code>; React tracks pending state, errors and optimistic updates</td></tr>
<tr><td><code>useActionState</code></td><td><code>[state, formAction, isPending]</code> for an action's result</td></tr>
<tr><td><code>useFormStatus</code></td><td>Pending status of the parent form, for submit buttons</td></tr>
<tr><td><code>useOptimistic</code></td><td>Show an optimistic value while an action runs; reverts automatically</td></tr>
<tr><td><code>use(resource)</code></td><td>Read a promise (suspends) or context; can be called conditionally</td></tr>
<tr><td><code>ref</code> as a prop</td><td>No forwardRef needed; callback refs can return cleanups</td></tr>
<tr><td><code>&lt;Context value&gt;</code></td><td>Context renders as its own provider</td></tr>
<tr><td>Document metadata</td><td><code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;link&gt;</code> rendered anywhere are hoisted to head</td></tr>
<tr><td>Stylesheets and scripts</td><td><code>precedence</code> on stylesheets; deduplicated async scripts; <code>preload</code>, <code>preinit</code>, <code>prefetchDNS</code> APIs</td></tr>
<tr><td>Better errors</td><td>One message per error with the component stack; <code>onCaughtError</code>, <code>onUncaughtError</code> on roots; clearer hydration diffs</td></tr>
<tr><td>React 19.2</td><td><code>&lt;Activity mode="hidden"&gt;</code> (keep state of hidden UI, render it at low priority), <code>useEffectEvent</code>, partial prerendering APIs</td></tr>
<tr><td>React 19.3</td><td><code>&lt;ViewTransition&gt;</code> for animated changes, Fragment refs, <code>use(browser())</code> for client-only rendering. See <b>What's new: React 19.2 and 19.3</b></td></tr>
</tbody></table></div>
<pre><code>function LikeButton({ postId, liked }) {
  const [optimisticLiked, setOptimisticLiked] = useOptimistic(liked);
  const [isPending, startTransition] = useTransition();
  return (&lt;button disabled={isPending} onClick={() =&gt; startTransition(async () =&gt; {
    setOptimisticLiked(!optimisticLiked);
    await toggleLike(postId);               // reverts automatically if it throws
  })}&gt;{optimisticLiked ? '♥' : '♡'}&lt;/button&gt;);
}</code></pre>
<h3>React Compiler</h3>
<ul>
<li>A Babel/SWC plugin (1.0 released in 2025) that memoises components and hooks at build time, so most manual <code>useMemo</code>, <code>useCallback</code> and <code>memo</code> become unnecessary.</li>
<li>It relies on the <b>Rules of React</b>: pure render, no mutation of props, state or values after they're used in JSX, and hooks rules. Components that break them are skipped; the ESLint plugin reports violations.</li>
<li>Adopt incrementally (per directory or with an opt-in directive) and verify with the Profiler.</li>
</ul>
<h3>Removed or deprecated in React 19</h3>
<p><code>ReactDOM.render</code> and <code>hydrate</code> (use createRoot and hydrateRoot), string refs, legacy context, <code>propTypes</code> and <code>defaultProps</code> on function components (use default parameters and TypeScript), <code>react-test-renderer</code> (deprecated), UMD builds.</p>`,
why:`<p>React 19 changed how forms, async updates, refs and metadata work, and the Compiler changes how we think about memoisation. Interviewers ask what's new and whether you've upgraded a codebase, because it shows you keep up with the ecosystem.</p>`,
model:`<p>React 19 moves common chores <b>into the framework's kitchen</b>: pending spinners, optimistic UI, form resets, head tags and memoisation used to be hand-cooked in every component; now React prepares them, as long as you follow its kitchen rules (pure render).</p>`,
pitfalls:[['Upgrading without codemods','Run the official codemods for removed APIs and the types changes.'],['Breaking the Rules of React with the Compiler','Mutating values after rendering them makes the compiler skip or misbehave; fix lint errors first.'],['use(promise) with promises created during render','A new promise every render suspends forever; create promises outside render or cache them.'],['Relying on defaultProps for function components','Removed; use default parameter values.']],
iq:[['What are Actions in React 19?',`<p>Async functions used in transitions or as form actions. React manages their pending state, sequencing and errors; useActionState exposes the result and isPending, useFormStatus exposes pending to nested buttons, and useOptimistic shows temporary state that reverts if the action fails. Forms with actions reset uncontrolled fields after success.</p>`],['What does use() do and how is it different from hooks?',`<p>use(promise) reads the value of a promise, suspending until it resolves (errors go to the nearest error boundary); use(context) reads context. Unlike hooks, it can be called inside conditions and loops. Promises should come from a cache or a Server Component, not be created during render.</p>`],['What problem does the React Compiler solve?',`<p>Manual memoisation is error-prone and noisy: missing useCallback breaks memo, over-memoisation adds cost. The compiler analyses data flow and automatically memoises values and JSX at a fine grain, giving optimal re-render behaviour without manual hooks, provided code follows the Rules of React.</p>`],['What would you check when upgrading a large app to React 19?',`<p>First upgrade to 18.3 and fix its deprecation warnings; run the React 19 codemods (string refs, ReactDOM.render, propTypes, types); update libraries that rely on removed internals; replace defaultProps on function components; check hydration and error-reporting changes; run the full test suite and E2E; then adopt new APIs and the Compiler incrementally.</p>`]],
take:['Actions bring pending, optimistic and error handling into React.','use() reads promises and context, even conditionally.','ref is a prop; context is its own provider; metadata hoists to head.','The Compiler auto-memoises code that follows the Rules of React.','Upgrade via 18.3 warnings and codemods.'],
check:[{q:'Which hook gives a submit button the pending state of its form?',o:['useActionState','useFormStatus','useOptimistic','useTransition'],a:1,e:'It reads the status of the nearest parent form.'},{q:'What does the React Compiler need from your code?',o:['Class components','Following the Rules of React','No hooks','TypeScript'],a:1,e:'It skips components that break purity or hook rules.'}],
cards:[['useOptimistic','Temporary UI during an action that reverts on failure.'],['use(promise)','Suspends until the promise resolves.'],['Activity component','Hide UI while keeping its state (19.2).'],['Removed in React 19','ReactDOM.render, string refs, propTypes/defaultProps for functions.']]},

{id:'re-a11y',h:'Accessibility in React',
body:`<ul>
<li><b>Semantic HTML first:</b> button, a, label, input, nav, main, dialog. A div with onClick is not keyboard accessible or announced as a button.</li>
<li><b>Labels:</b> <code>htmlFor</code> with <code>useId()</code>; visible labels beat placeholders; aria-label only when no visible text exists.</li>
<li><b>Focus management on client navigation:</b> SPAs don't reset focus on route change. Move focus to the main heading (or a skip target) and announce the new page title.</li>
<li><b>Dialogs:</b> native <code>&lt;dialog&gt;</code> with showModal() gives focus trapping, Escape and inert background; otherwise use a tested library (Radix, React Aria). Restore focus on close.</li>
<li><b>Live regions</b> for async updates: a persistent <code>&lt;div aria-live="polite"&gt;</code> that you update with "3 results", "Saved", "Item added to cart". It must exist before the text changes.</li>
<li><b>Dynamic content:</b> loading states with aria-busy, error messages linked with aria-describedby and aria-invalid, and announcements rather than colour-only feedback.</li>
<li><b>Lists and keys:</b> re-mounting items (bad keys) loses focus position for keyboard users.</li>
<li><b>Fragments</b> avoid wrapper divs that break table, list and flex semantics.</li>
<li><b>Tooling:</b> eslint-plugin-jsx-a11y, axe DevTools, @axe-core/react or vitest-axe in tests, getByRole queries, and manual testing with a keyboard and a screen reader (NVDA, VoiceOver).</li>
</ul>
<pre><code>function Field({ label, error, ...props }) {
  const id = useId();
  return (&lt;div&gt;
    &lt;label htmlFor={id}&gt;{label}&lt;/label&gt;
    &lt;input id={id} aria-invalid={!!error} aria-describedby={error ? id + '-err' : undefined} {...props} /&gt;
    {error &amp;&amp; &lt;p id={id + '-err'} role="alert"&gt;{error}&lt;/p&gt;}
  &lt;/div&gt;);
}</code></pre>`,
why:`<p>Accessibility is a legal requirement in many markets and a core quality signal. React apps add specific risks (focus lost on navigation, custom widgets built from divs, async updates nobody hears), and leads are asked how they'd make a component library or SPA accessible.</p>`,
model:`<p>Imagine using your app <b>with the lights off and only a keyboard</b>: every control must announce what it is, every change must be spoken, and you must always know where you are. React gives you the tools; you have to wire them up deliberately.</p>`,
pitfalls:[['div and span buttons','No focus, no Enter/Space handling, no role. Use <code>&lt;button&gt;</code>.'],['Lost focus after navigation or deletion','Keyboard users end up at the top of the page; move focus deliberately.'],['Live region created with the message','Screen readers only announce changes to regions that already exist.'],['aria overuse','Wrong ARIA is worse than none; prefer native elements.']],
iq:[['How do you make a React SPA accessible on route changes?',`<p>After navigation, update document.title, move focus to the new page's main heading (tabindex="-1") or a skip link target, and optionally announce the page via a live region. Frameworks like Next.js include a route announcer, but focus handling still needs care.</p>`],['How would you build an accessible custom dropdown?',`<p>Prefer a native select or a tested headless library. If custom: follow the WAI-ARIA listbox or combobox pattern (roles, aria-expanded, aria-activedescendant or roving tabindex), full keyboard support (arrows, Home/End, Enter, Escape, type-ahead), focus return on close, visible focus styles, and test with screen readers.</p>`],['How do you test accessibility in React?',`<p>Lint with eslint-plugin-jsx-a11y; use Testing Library getByRole queries (a missing role often means an a11y bug); run axe in unit tests and E2E (Playwright + axe); audit with Lighthouse or axe DevTools; and do manual keyboard and screen-reader checks for key flows.</p>`]],
take:['Native elements first; ARIA only to fill gaps.','useId for label and description links.','Manage focus on navigation, dialogs and deletions.','Use persistent live regions for async announcements.','Automate checks, then test with keyboard and screen readers.'],
check:[{q:'Clicking "Delete" removes a row and focus disappears. Best fix?',o:['Ignore it','Move focus to the next row or a sensible control','Reload the page','Add aria-label'],a:1,e:'Keyboard users need a predictable focus target.'},{q:'A "Saved" message must be announced. It should be placed in…',o:['A new div created with the message','A live region that already exists','The title attribute','console.log'],a:1,e:'Live regions must be present before their content changes.'}],
cards:[['Accessible button','Use <code>&lt;button&gt;</code>, not div onClick.'],['SSR-safe label id','useId()'],['Announce async updates','aria-live="polite" region'],['A11y lint plugin','eslint-plugin-jsx-a11y']]},

{id:'re-security',h:'Security in React apps',
body:`<ul>
<li><b>React escapes text by default:</b> <code>{userInput}</code> is rendered as text, so most XSS is prevented automatically.</li>
<li><b>dangerouslySetInnerHTML</b> bypasses that. Only use it with sanitised HTML (DOMPurify) or trusted, server-sanitised content.</li>
<li><b>URLs:</b> <code>href={userUrl}</code> can be <code>javascript:alert(1)</code>. React warns about javascript: URLs, but validate the protocol (allow http, https, mailto) yourself.</li>
<li><b>Spreading untrusted props</b> (<code>{...userProps}</code>) can inject dangerouslySetInnerHTML, event handlers or href values. Pick allowed fields explicitly.</li>
<li><b>SSR state serialisation:</b> embedding JSON in a script tag without escaping lets a <code>&lt;/script&gt;</code> inside the data break out. Use a safe serialiser (escape &lt;) or framework mechanisms.</li>
<li><b>Refs and direct DOM:</b> <code>ref.current.innerHTML = …</code>, <code>eval</code>, <code>new Function</code> and third-party widgets reintroduce XSS.</li>
<li><b>Secrets:</b> anything in the bundle is public. Only <code>NEXT_PUBLIC_</code>/<code>VITE_</code> variables should reach the client; keep API keys on the server (BFF, route handlers, Server Actions).</li>
<li><b>Auth tokens:</b> prefer httpOnly, Secure, SameSite cookies over localStorage; don't put tokens in Redux persisted state.</li>
<li><b>Server Actions and Server Components</b> are server endpoints: authenticate, authorise and validate inside them, and avoid passing sensitive fields to client components.</li>
<li><b>Dependencies:</b> lock files, npm audit or Dependabot, review new packages, and pin third-party scripts with SRI.</li>
<li><b>CSP</b> with nonces (frameworks can inject them) limits damage if XSS slips through.</li>
</ul>
<pre><code>import DOMPurify from 'dompurify';
const safeUrl = u =&gt; { try { const p = new URL(u, location.origin); return ['http:', 'https:', 'mailto:'].includes(p.protocol) ? p.href : '#'; } catch { return '#'; } };

&lt;a href={safeUrl(profile.website)} rel="noopener noreferrer" target="_blank"&gt;Website&lt;/a&gt;
&lt;div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.html) }} /&gt;</code></pre>`,
why:`<p>"Is React safe from XSS?" is a classic question with a nuanced answer. Leads must know where React's protections end (HTML injection, URLs, props spreading, SSR serialisation, secrets in bundles) and how Server Components and Actions change the attack surface.</p>`,
model:`<p>React is a <b>building with good default locks</b> (escaping text). The doors marked "dangerously" are unlocked by design, URLs are windows people can climb through, and anything you store in the lobby (the client bundle) is visible to every visitor.</p>`,
pitfalls:[['Sanitising once on input only','Sanitise at render time for the context you output to; data from other sources may not be clean.'],['Trusting markdown renderers','Some allow raw HTML by default; configure them to sanitise.'],['API keys in env files shipped to the client','Prefixed env variables are bundled and public.'],['Assuming Server Actions are private','They’re callable POST endpoints.']],
iq:[['Is React immune to XSS?',`<p>No. React escapes values rendered as text and attributes, which prevents most injection, but XSS is still possible through dangerouslySetInnerHTML, javascript: URLs in href or src, spreading untrusted props, direct DOM manipulation via refs, eval-like APIs, unsafe SSR serialisation of state, and vulnerable third-party libraries.</p>`],['How do you safely render user-generated HTML?',`<p>Sanitise it with a well-maintained library (DOMPurify) configured with an allowlist of tags and attributes, ideally on the server too; render with dangerouslySetInnerHTML only after sanitising; add a CSP; and prefer rendering structured data (markdown to React elements with raw HTML disabled) instead of HTML strings.</p>`],['Where should tokens be stored in a React app?',`<p>In httpOnly, Secure, SameSite cookies set by the server, so JavaScript (and XSS) can't read them; pair with CSRF protection. If using in-memory access tokens with refresh tokens in httpOnly cookies, never persist tokens in localStorage or Redux persistence.</p>`]],
take:['React escapes text, but dangerouslySetInnerHTML and URLs bypass it.','Sanitise HTML with DOMPurify; validate URL protocols.','Never spread untrusted props.','Everything in the client bundle is public; keep secrets on the server.','Treat Server Actions as public endpoints.'],
check:[{q:'<a href={user.site}> with site = "javascript:alert(1)". Risk?',o:['None, React escapes it','XSS when clicked unless validated','Only a warning','CORS error'],a:1,e:'Validate allowed protocols.'},{q:'Which env variable is safe to hold a secret in a Vite app?',o:['VITE_API_SECRET','A server-only variable, not prefixed','Any variable','REACT_APP_SECRET'],a:1,e:'Prefixed variables are bundled into client code.'}],
cards:[['React auto-escapes…','Text and attribute values.'],['Sanitise HTML with','DOMPurify'],['Dangerous URL scheme','javascript:'],['Client bundle secrets','Are public. Keep secrets server-side.']]},

{id:'re-machine',h:'Machine coding round: approach and practice',
body:`<p>Many Indian product companies (and plenty elsewhere) run a 60–90 minute machine coding round: build a working component or mini-app in React. You're judged on working functionality, code structure, state design, edge cases, accessibility and communication.</p>
<h3>A 60-minute plan</h3>
<div class="tbl"><table><thead><tr><th>Minutes</th><th>Do this</th></tr></thead><tbody>
<tr><td>0–5</td><td>Clarify requirements and edge cases; list the must-haves; confirm whether styling matters</td></tr>
<tr><td>5–10</td><td>Sketch the component tree and the state shape; decide what is state and what is derived</td></tr>
<tr><td>10–40</td><td>Build the core flow end-to-end with plain styling; commit to working code early</td></tr>
<tr><td>40–50</td><td>Edge cases: empty, loading, error, limits; keyboard support and ARIA</td></tr>
<tr><td>50–60</td><td>Refactor names, extract a custom hook, explain trade-offs and what you'd add next</td></tr>
</tbody></table></div>
<h3>Common questions</h3>
<ul>
<li><b>Components:</b> star rating, accordion, tabs, modal, toast notifications, tooltip, carousel, progress bar, OTP input, stepper, pagination, file explorer (recursive tree), nested comments, autocomplete with debounce, infinite scroll, data table with sort, filter and pagination.</li>
<li><b>Apps:</b> todo with filters, shopping cart, kanban with drag and drop, countdown or stopwatch, tic-tac-toe, Snake, memory game, multi-step form wizard, poll widget, traffic light, chess board, typeahead with cache.</li>
</ul>
<h3>What reviewers look for</h3>
<ul>
<li>Minimal, well-shaped state (derived values computed, not stored); immutable updates; stable keys.</li>
<li>Separation of concerns: presentational components, a custom hook for logic, utility functions for pure work.</li>
<li>Reusable APIs: props like <code>max</code>, <code>value</code>, <code>onChange</code>, <code>readOnly</code>.</li>
<li>Accessibility: buttons, labels, keyboard support, roles (radiogroup, tablist, dialog).</li>
<li>Edge cases and cleanup: timers cleared, listeners removed, requests aborted.</li>
<li>Talking through decisions while you code.</li>
</ul>`,
why:`<p>For frontend roles at many product companies, the machine coding round decides the offer more than DSA. Practising the common questions with a fixed time plan is the most efficient preparation you can do.</p>`,
model:`<p>Treat it as a <b>cooking show</b>: you have a fixed time, the judges care that the dish is complete and tasty (working core features) more than the garnish (styling), and you narrate what you're doing so they understand your choices.</p>`,
pitfalls:[['Polishing CSS first','Ship the working flow before styling.'],['Over-engineering','Redux or complex abstractions for a 60-minute task wastes time.'],['Silent coding','Interviewers can’t credit decisions you don’t explain.'],['Ignoring keyboard and edge cases','They’re often the difference between "works" and "hire".']],
iq:[['How do you approach a machine coding problem?',`<p>Clarify scope and edge cases, plan the component tree and minimal state, build the core end-to-end flow first, then handle edge cases, accessibility and polish, refactor logic into hooks or utilities, and explain trade-offs and next steps. Keep code running at every step.</p>`],['How would you design state for a nested comments or file explorer?',`<p>Either a nested tree (natural for recursive rendering) with immutable updates via recursive helper functions, or a normalised map { byId, childrenIds } which makes updates O(1) and avoids deep copying. Render recursively with a Comment or Node component; keep expand/collapse state per node id.</p>`],['Build a star rating component: what props and behaviour?',`<p>Props: value or defaultValue, onChange, max (5), readOnly, size, and optional half-stars. Behaviour: hover preview, click to set, click again to clear (optional), keyboard support with arrow keys, role="radiogroup" with each star as role="radio" and aria-checked, and a visible focus style.</p>`]],
take:['Clarify, plan state, build core, then edge cases and a11y.','Keep state minimal and derive the rest.','Extract logic into hooks; keep components presentational.','Talk through decisions as you code.','Practise the classic list under a timer.'],
check:[{q:'First 10 minutes of a machine coding round should be spent on…',o:['CSS','Clarifying and planning state','Setting up Redux','Writing tests'],a:1,e:'A clear plan saves time later.'},{q:'Best ARIA pattern for a star rating?',o:['role="slider" only','role="radiogroup" with radios','role="list"','No roles'],a:1,e:'Each star is an option in a single-choice group.'}],
cards:[['Machine coding priority','Working core flow first.'],['Nested data state options','Nested tree or normalised map.'],['Star rating ARIA','radiogroup + radio + aria-checked'],['Always clean up','Timers, listeners, requests.']],
play:{title:'Machine coding warm-up: an accessible star rating',sub:'Hover, click, or Tab to the stars and use the arrow keys. Then try extending it: half stars, a readOnly prop, or clearing on second click.'+RNOTE,h:150,tab:'js',html:RHEAD,css:`.stars{display:inline-flex;gap:4px}.star{font-size:30px;background:none;border:0;cursor:pointer;color:#c3c7d0;padding:0 2px;line-height:1}.star.on{color:#f5a400}.star:focus-visible{outline:2px solid #4f46e5;border-radius:4px}`,js:`const h = React.createElement;
function StarRating({ max = 5, value, onChange }) {
  const [hover, setHover] = React.useState(0);
  const refs = React.useRef([]);
  const shown = hover || value;
  const move = (i) => { const n = Math.min(max, Math.max(1, i)); onChange(n); refs.current[n - 1].focus(); };
  return h('div', { className: 'stars', role: 'radiogroup', 'aria-label': 'Rating', onMouseLeave: () => setHover(0) },
    Array.from({ length: max }, (_, i) => h('button', {
      key: i, ref: el => (refs.current[i] = el), className: 'star' + (i < shown ? ' on' : ''),
      role: 'radio', 'aria-checked': value === i + 1, 'aria-label': (i + 1) + ' star' + (i ? 's' : ''),
      tabIndex: (value || 1) === i + 1 ? 0 : -1,
      onMouseEnter: () => setHover(i + 1), onClick: () => onChange(i + 1),
      onKeyDown: e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); move((value || 0) + 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); move((value || 2) - 1); } }
    }, '★')));
}
function App() {
  const [rating, setRating] = React.useState(3);
  React.useEffect(() => console.log('rating changed:', rating), [rating]);
  return h('div', null, h(StarRating, { value: rating, onChange: setRating }), h('p', null, 'You rated ', h('b', null, rating), ' / 5'));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));`}}
];

const REM=M.find(m=>m.id==='react');
RNEW.forEach(s=>REM.secs.push(Object.assign({k:''},s)));
for(const id in EXTRE){const x=REM.secs.find(s=>s.id===id);if(x)Object.assign(x,EXTRE[id]);}
REM.meta='Hooks, Fiber, performance, patterns, React 19';
REM.lead='React in interview depth: the component model, render and commit, every hook and effect, refs and context, Fiber and the scheduler, performance and the Compiler, patterns and state management, concurrent features and React 19, server rendering, testing, TypeScript, accessibility, security and the machine coding round.';
REM.quiz=REM.quiz.concat([
{q:'roomId changes. Which runs first?',o:['The new effect','The previous effect’s cleanup','Both together','Neither'],a:1,e:'React cleans up the old synchronisation first.'},
{q:'Does React.memo prevent re-renders caused by a context change the component reads?',o:['Yes','No'],a:1,e:'Context updates bypass memo.'},
{q:'In React 19, how does a function component receive a ref?',o:['Only via forwardRef','As a regular ref prop','Via useRef only','It can’t'],a:1,e:'ref is now a normal prop.'},
{q:'Which update can be interrupted mid-render?',o:['A click handler update','A startTransition update','A flushSync update','A layout effect'],a:1,e:'Transitions are low priority and interruptible.'},
{q:'Two components call the same custom hook. Their state is…',o:['Shared','Independent','Shared only in Strict Mode','Global'],a:1,e:'Hooks share logic, not state.'},
{q:'Which is still an XSS risk in React?',o:['{user.name}','<a href={user.url}> without validation','className={user.theme}','key={user.id}'],a:1,e:'javascript: URLs execute on click.'},
{q:'Which tree does React build during render?',o:['Current','Work-in-progress','Shadow','Static'],a:1,e:'It swaps to current on commit.'}]);
