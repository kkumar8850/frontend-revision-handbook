@@ ts-why
What's the difference between TypeScript and JSDoc types? :: With JSDoc comments, plain JavaScript files can be checked by the TypeScript compiler without a build step. The syntax is longer and advanced types are awkward. It suits libraries and small tools that want to ship their source unchanged.
Can Node.js run TypeScript files directly? :: Recent versions can, by stripping the types. They don't check types, and syntax that generates code, such as enums and parameter properties, isn't supported by plain stripping. Run `tsc --noEmit` separately.
@@ ts-basics
What is the difference between {}, object and Record<string, unknown>? :: `{}` means any value except null and undefined, even numbers. `object` means any non-primitive. `Record<string, unknown>` is an object with string keys and unknown values, which is usually what you want.
What is the difference between an array type and a tuple? :: `string[]` has any number of strings. `[string, number]` has a fixed length with a type for each position. `useState` returns a tuple, which is why destructuring gives each part the right type.
@@ ts-objects
How do you type an object whose keys are known but whose values vary? :: Write an interface if each key has its own type. Use `Record<'a' | 'b', T>` if they share one, and `satisfies Record<Keys, T>` on a constant if you also want to keep the exact value types.
What does a readonly array protect against? :: `readonly string[]` has no `push`, `sort` or index assignment in the type. It's a good type for function parameters, because it promises callers you won't change their array. It has no runtime effect.
@@ ts-narrowing
Why doesn't filter(Boolean) always narrow the type? :: `Boolean` is typed as a function returning `boolean`, not as a type guard, so null stays in the type. Use `filter(x => x !== null)`, which TypeScript 5.5 and later narrows, or write an explicit predicate.
How do you narrow an unknown error from fetch? :: Use `instanceof`: `if (e instanceof DOMException && e.name === 'AbortError')` for cancelled requests, then `if (e instanceof Error)`, and a fallback for anything else.
@@ ts-functions
How do you type a function that accepts either a value or an updater? :: `type SetState<T> = (next: T | ((prev: T) => T)) => void`. Inside, check `typeof next === 'function'`. If T itself can be a function, the check can't tell them apart, which is also a limit of `useState`.
How do you type an async function's return value? :: As `Promise<T>`. `async` functions always return a promise, so `: User` is an error. To get T from an existing function, use `Awaited<ReturnType<typeof fn>>`.
@@ ts-generics
What are default type parameters? :: Like default arguments: `type Result<T, E = Error>`. Callers can leave them out. Parameters with defaults must come after those without.
Can you pass one type argument and let TypeScript infer the others? :: Not directly, because it's all or nothing. A common workaround is currying: `create<User>()(config)`, where the first call sets one type and the second infers the rest. Zustand's `create` uses this.
@@ ts-mapped
What does T[keyof T] give you? :: A union of all the property types. For `{ a: string; b: number }`, it's `string | number`.
How do you make a type with some keys renamed? :: Use key remapping: `{ [K in keyof T as K extends 'id' ? 'uid' : K]: T[K] }`. Each key goes through the `as` clause, and the values keep their types.
@@ ts-conditional
Write a type that gets the first parameter of a function. :: `type First<F> = F extends (a: infer A, ...rest: any[]) => any ? A : never`. The built-in way is `Parameters<F>[0]`.
Why does TypeScript say "Type instantiation is excessively deep"? :: A recursive type went past the compiler's limit, often because it never reaches its end or the input is too long. Add a stopping condition, limit the depth, or simplify the type.
@@ ts-utility
Pick vs Extract? :: `Pick` selects properties from an object type. `Extract` selects members from a union. `Omit` and `Exclude` are their opposites.
How do you make every property nullable? :: `type Nullable<T> = { [K in keyof T]: T[K] | null }`. It's a mapped type that keeps the keys and widens each value. Note that it's different from `Partial`, where keys may be missing.
@@ ts-boundaries
How do you share types between frontend and backend? :: Generate them from a schema (OpenAPI, GraphQL), infer them with tRPC in a TypeScript monorepo, or share validation schemas in a package. Copying types by hand always drifts.
How do you type localStorage safely? :: Treat the stored value as `unknown`: parse inside `try/catch`, validate with a schema, and return a default if it fails. Old versions of your own app are the most common source of bad data.
@@ ts-config
What does skipLibCheck do, and is it safe? :: It skips checking the contents of `.d.ts` files, which speeds up compilation and avoids conflicts between packages. Your own use of those types is still checked. If you publish hand-written `.d.ts` files, check them separately.
Why do I need import type? :: It marks an import as types only, so it's always removed from the output. With `verbatimModuleSyntax` or `isolatedModules`, tools that see one file at a time need that information.
@@ ts-practice
Type a useLocalStorage hook. :: `function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void]`. T is inferred from the initial value. Add `as const` or an explicit return type so that callers get a tuple and not an array, and validate what you read.
How would you type a polymorphic "as" prop? :: `type Props<E extends React.ElementType> = { as?: E } & Omit<React.ComponentPropsWithoutRef<E>, 'as'>`, with a default element. It's powerful but slows the compiler and complicates errors, so an `asChild` pattern is often simpler.
@@ re-jsx
Why should components be pure? :: React may render them more than once, pause them or throw a render away. If rendering changes outside data, results become unpredictable. Put side effects in event handlers or effects.
What does the children prop contain? :: Whatever is placed between the tags: an element, text, an array, a function or nothing. Treat it as opaque and avoid `Children.map` with `cloneElement`, which breaks easily. Use explicit props or context.
What is a Fragment for? :: It groups elements without adding a DOM node, which keeps tables, flex and grid layouts valid. Use `<Fragment key={id}>` in lists, because the short form can't take a key.
@@ re-phases
What is the Virtual DOM, really? :: A tree of plain objects describing the UI. React compares the new tree with the previous one and changes only the DOM that differs. It isn't always faster than careful manual updates, but it lets you write code that's simple and fast enough.
Does rendering a component always update the DOM? :: No. Rendering only calls the function. If the output is the same as before, the commit changes nothing. So "it re-rendered" isn't automatically a problem.
What happens if you call a state setter during render? :: React renders the component again straight away, before its children. It's allowed only for the component's own state, and must be inside a condition or it loops forever. Usually you should calculate the value instead.
@@ re-state
What does lazy initial state mean? :: Passing a function, `useState(() => expensive())`, runs it only on the first render. With `useState(expensive())`, the call runs every time and the result is ignored.
Why is copying props into state a problem? :: The state uses the prop only as its starting value, so later changes don't show. Use the prop directly, calculate from it, or reset the component by changing its `key`.
@@ re-keys
What happens if two siblings have the same key? :: React warns, and may duplicate or drop items, because it can't tell them apart. Keys must be unique among siblings, not across the app.
Why are random keys bad? :: `key={Math.random()}` changes on every render, so React destroys and recreates each item. State and focus are lost, and it's slow.
@@ re-hooks
How are hooks stored inside React? :: As a linked list on the component's Fiber, matched by call order. That's why hooks must be called in the same order each time, and why they can't be inside conditions or loops.
Which hook would you use to run something before the browser paints? :: `useLayoutEffect`, for measuring and adjusting layout without a flicker. It blocks painting, so keep it short. For injecting styles, libraries use `useInsertionEffect`.
What is useEffectEvent? :: It creates a function that always sees the latest props and state but isn't a dependency of the effect. It's useful for logging or callbacks inside an effect. Call it only from effects.
@@ re-effects
How do you cancel a request when a component unmounts? :: Create an `AbortController` in the effect, pass its signal to `fetch`, and call `abort()` in the cleanup. Ignore `AbortError` in the catch. This also prevents races when dependencies change.
Why does an object in the dependency array cause a loop? :: A new object is created on each render, so the comparison always fails. Depend on primitive values, create the object inside the effect, or memoise it.
A React chat reconnects during navigation and sometimes displays messages from the previous room. How would you redesign the subscription? :: Key the subscription by room and session, clean up the old listener and reject callbacks from obsolete connections. Resume from a server sequence number and deduplicate by message ID. Exercise rapid room switches and reconnects with delayed messages and check active listener counts.
@@ re-refs
When should you use a callback ref? :: When you need to know exactly when a node appears or disappears, for example to measure it or attach an observer. Since React 19, it can return a cleanup function.
Why shouldn't you read ref.current during render? :: Refs change without a re-render, so the output could be out of date, and it breaks purity. Read and write them in handlers and effects.
@@ re-context
What happens if there is no Provider above the component? :: `useContext` returns the default value passed to `createContext`. Many teams use `null` as the default and a custom hook that throws a clear error.
Can you nest providers of the same context? :: Yes, and the nearest one wins. That's useful for themes or form sections where one part of the tree needs different values.
How do you avoid deeply nested providers? :: Combine them in one `AppProviders` component, put each provider only around the part that needs it, and move frequently changing state to a store.
A live quote feed updates fifty times a second. How would you keep a React trading screen responsive without showing stale order prices? :: Separate display updates from order validation. Subscribe each row to its symbol, batch visual updates to animation frames and mark stale quotes using sequence numbers and timestamps. Validate the quote on the server before accepting an order. Measure update lag and dropped frames under burst traffic.
@@ re-morehooks
When does useReducer become useful? :: When several values change together, the next state depends on the previous one in complex ways, or you want to test the logic as a pure function. `dispatch` also keeps the same identity.
What does useDebugValue do? :: It shows a label for a custom hook in React DevTools. It's useful in shared libraries and unnecessary in most app code.
@@ re-customhooks
What makes a good custom hook? :: One clear purpose, a name that says what it does, a small return value, cleanup of everything it starts, and stable functions if others may use them as dependencies. If it contains no hooks, make it a normal function.
Implement useDebouncedValue. :: `function useDebouncedValue(value, ms) { const [v, setV] = useState(value); useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]); return v; }`. Each change cancels the previous timer.
Should a hook return an array or an object? :: An array suits two or three values that callers will rename, like `useState`. An object is better for more values, since order doesn't matter and new fields don't break callers.
@@ re-fiber
What is a Fiber node? :: An object for one component instance or DOM element. It holds its type, props, state, hooks, effects and links to its parent, first child and sibling. React walks these links, which lets it stop and continue.
Why can't the commit phase be interrupted? :: Users would see a half-updated page. Rendering can pause because it doesn't touch the DOM, while the commit applies all changes in one go.
@@ re-rerender
Does changing a prop cause a re-render? :: Not by itself. A component renders when its state changes, its context changes, or its parent renders. New props arrive because the parent rendered. `memo` then uses them to decide whether to skip.
Why does memo fail with inline functions and objects? :: Each render creates a new reference, so the shallow comparison finds a difference. Keep them stable with `useCallback` and `useMemo`, pass primitives, or let the React Compiler handle it.
Does setting the same state value re-render? :: React compares with `Object.is` and normally skips the update. It may still call the component once more before bailing out, without rendering its children.
@@ re-perf
How do you use the React Profiler? :: Record an interaction in React DevTools, then look at the flame graph for slow components and why they rendered. Test with a production profiling build, because development mode is much slower.
When would you virtualise a list? :: When it has hundreds of rows or more and scrolling or updates are slow. Only visible rows are in the DOM. The costs are harder accessibility, find-in-page and variable heights.
How do you keep typing smooth with an expensive result list? :: Keep the input's state urgent, and wrap the list update in `startTransition` or use `useDeferredValue`. Memoise the list, or the deferred value doesn't help.
Typing in one row of a React grid stalls all 5,000 rows. How would you isolate the cost and prove your fix works? :: Record a keystroke on a representative device. Compare React commit time with browser layout and paint. Keep draft state near the edited cell, preserve unchanged row references and virtualise offscreen rows if layout dominates. Repeat the trace and check input latency and keyboard navigation.
@@ re-patterns
What is prop drilling, and how do you solve it? :: Passing props through components that don't use them. First try composition: pass ready-made elements as children. Then use context, and a store for shared state that changes often.
What is the container and presentational pattern? :: One component handles data and another only displays it. Custom hooks have mostly replaced containers, but the separation still helps with testing and Storybook.
@@ re-statemgmt
What is a selector, and why memoise it? :: A function that reads part of the store. If it returns a new array or object each time, subscribers re-render needlessly. `createSelector` recalculates only when its inputs change.
Why must reducers be pure? :: Redux compares references to detect changes, and tools replay actions. Mutations or side effects break both. Redux Toolkit uses Immer, so you can write code that looks mutating but produces a new state.
What is the difference between client state and server state? :: Client state is owned by the browser, such as an open menu. Server state is a copy of data owned elsewhere, so it can go stale and needs fetching, caching and refreshing. Use different tools for each.
@@ re-ts
How do you type useState when it starts as null? :: `useState<User | null>(null)`. Without the type argument, TypeScript infers only `null`, and setting a user is an error. Narrow before using the value.
How do you type useReducer? :: Define a discriminated union for the actions and type the reducer's parameters. `useReducer(reducer, initial)` then infers everything, and `dispatch` accepts only valid actions.
@@ re-concurrent
Is concurrent rendering the same as multithreading? :: No. JavaScript still runs on one thread. React splits rendering into small pieces and gives control back between them, so urgent updates can go first.
Why does Suspense show a fallback again when I change a filter? :: The update wasn't a transition, so React hid the old content. Wrap it in `startTransition` to keep the old list visible, and show a subtle pending state.
What are the rules for data in Suspense? :: The component must read from a source that supports it, such as `use` with a cached promise, a framework or a library. Creating a new promise in each render suspends forever.
A React dashboard reads an external store. During concurrent rendering, two panels show different balances. How would you guarantee a consistent view? :: Publish all related fields in one immutable snapshot, with a stable reference until the store changes. Subscribe through `useSyncExternalStore` and supply a matching initial server snapshot for hydration. Simulate an update between renders and assert the panels agree in every committed view.
@@ re-errors
How do you let the user recover from an error? :: Show a fallback with a retry button that resets the boundary's state, or change its `key`. Reset any failed query too. The `react-error-boundary` package provides this.
How do you catch errors in event handlers? :: Boundaries don't see them, so use `try/catch` and set error state. To show the nearest boundary, throw the error from a state updater or during render, or use `showBoundary` from the library.
Where should error boundaries go? :: One at the top as a last resort, one per route, and one around risky widgets such as charts or third-party embeds, so that a single failure doesn't take down the page.
A React release breaks one dashboard widget for a small group of tenants. How would you contain the damage and diagnose it? :: Put an error boundary around the widget, preserve the rest of the dashboard and provide a safe fallback. Record release, component stack and feature flags without tenant data. Disable the affected rollout, reproduce with equivalent fixtures and compare error rates before enabling it again.
@@ re-forms
Why does React warn about changing from uncontrolled to controlled? :: The `value` was undefined first and then defined. Start with an empty string, or use `value={x ?? ''}`.
How do you prevent a double submit? :: Disable the button while the request is pending, ignore further submits in the handler, and make the server handle duplicates with an idempotency key. The client alone isn't enough.
How do you keep a large form fast? :: Avoid re-rendering the whole form on each key press: use uncontrolled inputs with React Hook Form, split fields into components, and subscribe only to the values you show.
Two tabs edit the same React form. How would you prevent autosave from silently losing changes? :: Keep a base revision with each draft. Send conditional writes against that revision and serialise saves per document. On conflict, fetch the current version, merge independent fields and ask the user about overlapping edits. Test late responses, offline edits and closing a tab during a save.
@@ re-data
How do you implement infinite scrolling with TanStack Query? :: `useInfiniteQuery` with `getNextPageParam` returning the next cursor. An `IntersectionObserver` near the end calls `fetchNextPage` when `hasNextPage` is true and nothing is loading. Also offer a "Load more" button.
isPending vs isFetching? :: `isPending` means there's no data yet, so show a skeleton. `isFetching` is true for any request, including background refreshes, so show only a small indicator.
What is render-as-you-fetch? :: Start the request before or while rendering, for example in a route loader, instead of after the component mounts. That removes the wait between loading code and loading data.
@@ re-react19
What is useOptimistic for? :: It shows the expected result immediately while an Action runs, and returns to the real state when it finishes or fails. Typical uses are likes and sent messages.
What does useActionState return? :: The latest state returned by the action, a wrapped action to pass to a form, and a pending flag. It replaces separate state for result, error and loading.
Which old APIs were removed in React 19? :: `ReactDOM.render` and `hydrate`, string refs, legacy context, `propTypes` checks and `defaultProps` for function components. `forwardRef` still works but is no longer needed.
@@ re-rsc
What causes a hydration mismatch? :: The server and the first client render differ: dates, random values, `window` checks, browser extensions or invalid nesting. Render the same output first, then change it in an effect. Use `suppressHydrationWarning` only for a single unavoidable text.
What does 'use client' mark? :: A boundary. That file and everything it imports goes into the client bundle. It doesn't mean "only in the browser", because client components are also rendered on the server for the first HTML.
What are the benefits of Server Components? :: Their code isn't sent to the browser, they can read data directly on the server, secrets stay there, and results can stream. They can't use state, effects or event handlers.
A server-rendered React product page needs shared descriptions and customer-specific prices. Where would you put the cache boundaries? :: Cache public descriptions by product and locale. Resolve prices under the authenticated request and keep personalised output out of shared page caches. Stream the price separately if it is slow and revalidate totals at checkout. Test two customers against the same warm cache.
@@ re-next
How do you handle a 404 in the App Router? :: Call `notFound()` when data is missing, and it renders the nearest `not-found.tsx`. A `not-found.tsx` at the root also handles unknown addresses.
How do you read search params? :: In a page, through the `searchParams` prop, which is a promise in recent versions. In a Client Component, with `useSearchParams`, wrapped in Suspense so the rest of the page can be static.
What does generateStaticParams do? :: It lists the parameters of a dynamic route to build in advance. Others can be created on first request, or return 404 if `dynamicParams` is false (a setting that Cache Components removes).
@@ re-testing
Why use userEvent instead of fireEvent? :: `userEvent` performs the full sequence a person causes, such as focus, key presses and input, and respects disabled elements. `fireEvent` sends a single event, so it can pass when the real interaction is broken.
How do you test a component that uses context? :: Render it inside the real provider with test values, using a custom render helper. Mocking the context hook ties the test to the implementation.
What does act() do? :: It makes React process all updates and effects before the assertion. Testing Library wraps its helpers in it, so a warning normally means that something updated after your test finished waiting.
A React checkout passes component tests but occasionally submits twice. What would you test at each layer? :: Simulate rapid clicks and a delayed response in the component. At the API boundary replay the same operation ID after a lost response and check for one order. Run a browser test across refresh and back navigation. Verify persisted orders and payment attempts as well as the confirmation screen.
@@ re-a11y
How do you announce a loading state? :: Put text such as "Loading results" in a live region with `role="status"`, and set `aria-busy` on the area being updated. Then announce the result, such as "12 results". A spinner alone says nothing to a screen reader.
What must a modal do to be accessible? :: Move focus inside on opening, keep it there, close on Escape, return focus to the trigger, have a label and make the background inert. The native `dialog` with `showModal()` covers most of this.
How do you label an icon-only button? :: Give the button an `aria-label` or visually hidden text, and hide the icon with `aria-hidden="true"`. A `title` alone isn't reliable for touch and keyboard users.
A virtualised React list loses keyboard focus as items scroll out of view. How would you support large lists and screen readers together? :: Track the active item by stable ID. Keep it mounted or scroll it into the rendered range before moving focus. Expose position and total size where known. Define a fallback when the active item disappears. Verify filtering, rapid keyboard movement and screen reader announcements on real browsers.
@@ re-security
Why is <a href={userUrl}> risky? :: A `javascript:` URL runs code when clicked. Parse the URL and allow only `https:`, `http:` and `mailto:`. Newer React versions block `javascript:` URLs, but validate anyway.
Can environment variables in React keep secrets? :: No. Values used in client code are written into the bundle. Only public settings belong there. Put secrets on a server.
How do you pass server data into the page safely? :: Don't insert raw `JSON.stringify` output into a script tag, because `</script>` in the data ends it. Escape `<` as `\u003c`, or use the framework's own serialisation.
@@ re-machine
Build a countdown timer: what are the traps? :: Intervals drift and slow down in background tabs, so calculate the remaining time from a fixed end time. Clear the interval on unmount, stop at zero, and handle pause by storing the time left.
Build tic-tac-toe: what state do you store? :: Only the moves (or an array of nine cells) and whose turn it is, and even the turn can be derived from the count. The winner is calculated. For undo, keep a history of boards.
How do you handle running out of time? :: Say so early, keep what works, and describe the rest: which cases are missing and how you'd add them. A finished core with clear next steps beats three half-built features.
@@ nx-intro
Is Next.js only for server-rendered sites? :: No. It can produce a static export, single-page style apps or a mix per route. Features that need a server, such as Server Actions, ISR and image optimisation, don't work with a pure static export.
What is Turbopack? :: The Rust-based bundler built into Next.js, and the default in recent versions. It caches work at a fine level, so development updates stay fast. Custom webpack settings may need changes.
@@ nx-routing
How do route groups work? :: A folder in parentheses, such as `(marketing)`, organises files without changing the URL. Each group can have its own layout, so marketing pages and the app can look completely different.
Link vs useRouter? :: Use `Link` for navigation: it renders a real anchor, prefetches and works with the keyboard and new tabs. Use `router.push` after an action, such as a successful save.
@@ nx-rendering
What is the difference between hydration and resumability? :: Hydration runs the component code again in the browser to attach behaviour. Resumability, used by Qwik, stores the state and listeners in the HTML and loads code only on interaction. Next.js uses hydration, reduced by Server Components.
How would you choose a rendering strategy for an e-commerce site? :: Static or ISR for category and product pages, streamed or client-fetched parts for price and stock, and dynamic rendering for cart, checkout and account.
@@ nx-rsc
Where should you put the 'use client' boundary? :: As low as possible, around the interactive part only. Keep the page and data fetching on the server, and pass server-rendered content into client components as children.
Why can't I pass a function to a Client Component? :: Props must be serialised to reach the browser, and ordinary functions can't be. Server Actions are the exception, since they're sent as a reference that the client can call.
@@ nx-data
How do you fetch in parallel in a Server Component? :: Start the requests first and then await them together: `const [a, b] = await Promise.all([getA(), getB()])`. Or put each in its own component inside Suspense, so that each part streams when ready.
How do you handle errors from a data fetch? :: Check `res.ok` and throw for unexpected failures, so that `error.tsx` shows. Return a normal value for expected cases, such as no results, and call `notFound()` for missing items.
@@ nx-cache
Is fetch cached by default in the App Router? :: It was in versions 13 and 14. Since 15, `fetch` isn't cached unless you ask for it with `cache: 'force-cache'`, `next.revalidate` or the newer `use cache` directive.
How do you cache a database query that doesn't use fetch? :: Use the `use cache` directive with Cache Components, or `unstable_cache` in older setups, with tags for invalidation. `React.cache` removes duplicates only within a single request.
@@ nx-actions
Do forms with Server Actions work without JavaScript? :: Yes, when the action is passed to a form's `action` in a Server Component, the browser posts it normally. With JavaScript loaded, the page updates without a reload.
Why must you validate inside a Server Action? :: It's a public HTTP endpoint that anyone can call with any data. Check the session, the permission and the input inside every action, whatever the interface allows.
@@ nx-handlers
How do you handle a webhook in a route handler? :: Read the **raw** body with `await request.text()`, verify the signature, respond quickly and do heavy work in the background. Store the event id, because providers send the same event more than once.
Why was middleware renamed to proxy in newer versions? :: In Next.js 16, `proxy.ts` replaces `middleware.ts` to make clear that it sits in front of your app for rewrites, redirects and headers. It isn't the place for heavy logic or the only authorisation check.
@@ nx-auth
Where should authorisation checks happen? :: As close to the data as possible: in a data access layer used by every page, action and route handler. A check in the proxy is good for a quick redirect, but isn't enough by itself.
How do you log a user out everywhere? :: Delete the sessions on the server. With stateless tokens you need a short lifetime plus a block list or a version number on the user, because issued tokens stay valid until they expire.
@@ nx-perf
How do you load a heavy client component only when needed? :: `dynamic(() => import('./Chart'), { loading: () => <Skeleton /> })`. Add `ssr: false`, inside a Client Component, if it needs the browser. Load it when it's opened or scrolled into view.
Which next/script strategy would you use for analytics? :: `afterInteractive`, the default, for most analytics. `lazyOnload` for chat widgets and other low-priority scripts. `beforeInteractive` only for scripts that must run first, such as consent or bot detection.
@@ nx-deploy
What is the standalone output? :: `output: 'standalone'` copies only the files and dependencies needed to run, which makes Docker images much smaller. You still have to copy `public` and `.next/static`.
What must you configure when running several instances? :: A shared cache for ISR and data, the same build id and Server Action encryption key on every instance, and a way to serve old assets during a rolling deployment.
@@ nx-pages
What are _app and _document for? :: `_app` wraps every page and keeps shared layout, providers and global CSS. `_document` customises the HTML shell, is rendered only on the server, and can't contain event handlers.
What does getServerSideProps cost? :: It runs on every request, so the page waits for it and normally can't be served from a CDN. Use it for personal or always-fresh data. Otherwise choose static generation with revalidation.
