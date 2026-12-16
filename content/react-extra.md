@@ re-class | Class components and lifecycle methods | viz=classlife
#why
New code uses functions and hooks, but many companies still run large class-based codebases. Interviewers use lifecycle questions to check whether you understand mounting, updating and unmounting, and whether you can migrate a class safely. Error boundaries also still need a class.
#model
A class component is an **employee with a job contract**: there's a joining day (mount), normal working days (updates) and a leaving day (unmount), with something to do on each. A function component with effects is more like a **standing instruction**: "keep this connection in step with roomId". It doesn't care which day it is.
#body
```
class Chat extends React.Component {
  state = { messages: [] };

  componentDidMount() {
    this.connect(this.props.roomId);
  }
  componentDidUpdate(prevProps) {
    if (prevProps.roomId !== this.props.roomId) {   // always compare, or you can loop forever
      this.disconnect();
      this.connect(this.props.roomId);
    }
  }
  componentWillUnmount() {
    this.disconnect();
  }
  handleSend = text => {                            // arrow field keeps `this`
    this.setState(prev => ({ messages: [...prev.messages, text] }));
  };
  render() {
    return <Messages items={this.state.messages} onSend={this.handleSend} />;
  }
}
```

### The order of calls

| Phase | Methods, in order |
|---|---|
| Mount | `constructor`, `static getDerivedStateFromProps`, `render`, `componentDidMount` |
| Update | `getDerivedStateFromProps`, `shouldComponentUpdate`, `render`, `getSnapshotBeforeUpdate`, `componentDidUpdate` |
| Unmount | `componentWillUnmount` |
| Error | `static getDerivedStateFromError`, `componentDidCatch` |

When parent and child mount together, the child's `componentDidMount` runs **before** the parent's.

### The same thing with hooks

| Class | Function |
|---|---|
| `this.state`, `setState` | `useState`, `useReducer` |
| `componentDidMount` and `componentWillUnmount` | `useEffect` with a cleanup |
| `componentDidUpdate` | `useEffect` with dependencies |
| `shouldComponentUpdate`, `PureComponent` | `React.memo` |
| `getSnapshotBeforeUpdate` | No direct equivalent; `useLayoutEffect` covers most cases |
| Instance fields | `useRef` |
| `componentDidCatch` | None: still needs a class or a library |

The mapping isn't exact. `componentDidMount` runs before the browser paints, like `useLayoutEffect`. `useEffect` normally runs after. The whole example above becomes one effect:

```
useEffect(() => {
  connect(roomId);
  return () => disconnect(roomId);
}, [roomId]);
```

Connecting and disconnecting now sit together, and a changed `roomId` is handled without a comparison. That grouping is the main reason hooks replaced lifecycle methods.

### setState compared with useState

- `this.setState` **merges** the object you pass into the state. The `useState` setter **replaces** the value.
- Both are batched, so reading `this.state` right after still gives the old value.
- `setState` takes a second argument, a callback that runs after the update. With hooks, use an effect.

### A captured-value difference

In a class, `this.props` always points to the latest props. In a function, each render keeps its own. After a 3-second delay, a class handler may therefore show the **new** user's name, while a function shows the one you clicked on.

### Legacy methods

`componentWillMount`, `componentWillReceiveProps` and `componentWillUpdate` are unsafe with concurrent rendering, because the render phase may run more than once. They have an `UNSAFE_` prefix. Move the work to `componentDidMount`, `componentDidUpdate` or a `key`.
#pit
setState in componentDidUpdate without a condition :: It updates, which calls componentDidUpdate again, forever. Compare previous props or state first.
Losing this in handlers :: `onClick={this.save}` calls the method without its object. Use an arrow field or bind in the constructor.
Thinking in lifecycles while writing effects :: "Run on mount" leads to missing dependencies. Ask what the effect keeps in step.
Rewriting every class at once :: Classes still work. Convert when you're changing a component anyway, starting with the leaves.
#iq
What are the lifecycle phases of a class component? :: Mounting (constructor, render, componentDidMount), updating (shouldComponentUpdate, render, componentDidUpdate) and unmounting (componentWillUnmount). Errors are handled by getDerivedStateFromError and componentDidCatch.
Is useEffect with an empty array the same as componentDidMount? :: Not quite. `componentDidMount` runs synchronously before paint, and `useEffect` normally after it. The effect also sees the props and state of its own render, and Strict Mode runs it twice in development.
PureComponent vs Component? :: `PureComponent` implements `shouldComponentUpdate` with a shallow comparison of props and state. It's the class version of `React.memo`, and has the same problem with new object and function references.
Why did hooks replace classes? :: Related logic stays together instead of being split across lifecycle methods, stateful logic can be shared through custom hooks without wrapper components, there's no `this`, and the React Compiler can optimise functions.
How would you migrate a class component to a function? :: Cover its behaviour with tests, turn state into `useState` or `useReducer`, group each subscription into its own effect with cleanup, replace instance fields with refs, then check places that depended on `this.props` being the latest. Keep error boundaries as classes.
In what order do componentDidMount calls run for parent and child? :: Child first, then parent. React finishes the children before completing the parent. `useEffect` follows the same order.
#take
- Mount, update, unmount, plus error handling.
- One effect with cleanup replaces three lifecycle methods.
- `setState` merges and the `useState` setter replaces.
- Always compare before calling setState in componentDidUpdate.
- Error boundaries are the remaining reason to write a class.
#check
Which runs first when a parent and child mount together? || The parent's componentDidMount || *The child's componentDidMount || Both at once || The order is random :: React completes children before their parent.
this.setState({ a: 1 }) on state { a: 0, b: 2 } gives… || { a: 1 } || *{ a: 1, b: 2 } || An error || { a: 0, b: 2 } :: Class setState merges. The useState setter would replace the object.
#cards
Class version of React.memo :: `PureComponent`
Hook equivalent of an instance field :: `useRef`
componentDidMount runs… :: Before paint, unlike `useEffect`
Still needs a class :: Error boundaries

@@ re-query | TanStack Query in depth | viz=queryflow
#why
Most "state management" problems in React apps are really about server data. TanStack Query is the most common answer, and interviewers go past "it caches" to ask about query keys, staleness, invalidation and optimistic updates.
#model
Think of it as a **newspaper stand for your API**. Each title (query key) has a copy on the shelf (cache). If today's copy is there, you get it at once. If it's yesterday's, you still get it immediately while someone fetches the new edition. Titles nobody asks for are eventually cleared away.
#body
```
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000 } },
});

function useProduct(id) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: async ({ signal }) => {
      const res = await fetch('/api/products/' + id, { signal });   // cancelled when no longer needed
      if (!res.ok) throw new Error('HTTP ' + res.status);           // fetch doesn't throw on 404 or 500
      return res.json();
    },
    enabled: !!id,
  });
}
```

### staleTime and gcTime

| | `staleTime` (default 0) | `gcTime` (default 5 minutes) |
|---|---|---|
| Question | How long is the data considered fresh? | How long is unused data kept? |
| Starts | When the data arrives | When the last component using it unmounts |
| When it ends | The next trigger refetches in the background | The data is deleted from memory |

With the default `staleTime` of 0, data is stale at once, so it refetches on mount, window focus and reconnect. Setting a sensible `staleTime` is the first thing to change in most apps.

### Query keys

Everything the query function uses belongs in the key, like an effect's dependencies. Order keys from general to specific, so you can invalidate a whole group:

```
export const productKeys = {
  all: ['products'],
  list: filters => ['products', 'list', filters],
  detail: id => ['products', 'detail', id],
};
queryClient.invalidateQueries({ queryKey: productKeys.all });   // lists and details
```

### Mutations

```
const addToCart = useMutation({
  mutationFn: item => api.post('/cart', item),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
});
```

### Optimistic updates with rollback

```
useMutation({
  mutationFn: toggleLike,
  onMutate: async id => {
    await queryClient.cancelQueries({ queryKey: ['post', id] });    // 1. stop refetches that would overwrite us
    const previous = queryClient.getQueryData(['post', id]);        // 2. remember
    queryClient.setQueryData(['post', id], p => ({ ...p, liked: !p.liked }));   // 3. update now
    return { previous };
  },
  onError: (err, id, ctx) => queryClient.setQueryData(['post', id], ctx.previous),   // 4. undo
  onSettled: (data, err, id) => queryClient.invalidateQueries({ queryKey: ['post', id] }),   // 5. confirm
});
```

### Reading the state correctly

| Flag | True when | Show |
|---|---|---|
| `isPending` | There's no data yet | A skeleton |
| `isFetching` | Any request is running | A small indicator |
| `isError` | The last attempt failed after retries | A message and retry button |

Check for `data` before `isError` if you'd rather keep showing old data when a background refresh fails.

### Other features worth knowing

- `useInfiniteQuery` with `getNextPageParam` for feeds.
- `placeholderData: keepPreviousData` keeps the old page visible while the next loads.
- `select` picks part of the data, and the component re-renders only if that part changes.
- `prefetchQuery` on hover or in a route loader.
- `useSuspenseQuery` moves loading and errors to Suspense and an error boundary.

### With server rendering

Create the `QueryClient` per request on the server, never in a module, or users will share data. Prefetch, `dehydrate` the cache, and wrap the client part in `HydrationBoundary`. If Server Components already cover your reads, you may only need it for polling, infinite lists and optimistic screens.
#pit
Leaving a variable out of the key :: Two filters share one cache entry, and users see the wrong list.
Not throwing on HTTP errors :: `fetch` resolves on a 500, so the query counts as a success. Check `res.ok`.
Copying query data into useState :: The copy goes stale. Use the query result directly, or pass `initialData` to a form once.
Showing a spinner for isFetching :: The page flashes on each background refresh. Use `isPending` for the first load.
#iq
staleTime vs gcTime? :: `staleTime` is how long data counts as fresh, so no refetch happens. `gcTime` is how long unused data stays in memory after the last component using it unmounts. Data can be stale and still be shown from the cache.
Changing a filter shows the results of the previous filter. What do you check first? :: The query key. If the filter isn't part of it, both requests share one cache entry. Every variable the request uses belongs in the key, ideally built by a key factory.
How do optimistic updates work? :: In `onMutate`, cancel running queries, save the current data and write the expected result. Restore it in `onError`, and invalidate in `onSettled` so the cache ends up matching the server.
TanStack Query or Redux? :: They solve different problems. Query manages copies of server data: caching, refetching, deduplication. Redux manages client state with complex transitions. Many apps need Query plus a small store, or no store at all.
How does it prevent duplicate requests? :: Queries with the same key share one entry. If a request is already running, new subscribers wait for it instead of starting another.
invalidateQueries vs setQueryData? :: `invalidateQueries` marks data as stale and refetches what's on screen, which is simple and always correct. `setQueryData` writes to the cache without a request, which is faster but means you must build the right value yourself.
How do you avoid refetching every time the user returns to the tab? :: Raise `staleTime`, since focus refetching only affects stale queries. Turn off `refetchOnWindowFocus` only if fresh data on return really doesn't matter.
#take
- Server state is a cache, not app state.
- Put every input of the request in the key.
- Set a sensible `staleTime`.
- Invalidate after mutations, and add optimism where speed matters.
- Throw on HTTP errors yourself.
#check
Data is stale but still cached. A component mounts. The user sees… || A spinner, then data || *Cached data at once, refreshed in the background || Nothing || An error :: Stale data is shown while it's revalidated.
What starts the gcTime countdown? || The data arriving || *The last component using the query unmounting || A failed request || Window focus :: Active queries are never garbage collected.
#cards
Default staleTime :: 0, so data is stale immediately
First step of an optimistic update :: `cancelQueries`
Keep the old page while loading the next :: `placeholderData: keepPreviousData`
No data yet vs any request running :: `isPending` vs `isFetching`

@@ re-redux | Redux Toolkit in depth | viz=reduxflow
#why
Redux is still common in large codebases, and "explain the Redux data flow" remains a standard question. Seniors are also expected to explain middleware, selectors, and when they wouldn't use Redux.
#model
Redux is a **bank with one ledger**. You can't change a balance yourself. You fill in a form (action), the clerk (reducer) follows fixed rules to write a new line in the ledger (state), and everyone watching that account is told. Middleware is the security desk every form passes on the way.
#body
### The flow

1. The UI calls `dispatch({ type, payload })`.
2. Middleware can log, delay, change or stop the action.
3. The reducer returns the next state from the current state and the action.
4. The store saves it and tells its subscribers.
5. `useSelector` runs again, and the component renders only if its result changed.

Three principles: one store, state is read-only, and changes are made by pure functions.

### Redux Toolkit

```
import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchCart = createAsyncThunk('cart/fetch', async (userId, { rejectWithValue }) => {
  const res = await fetch('/api/cart/' + userId);
  if (!res.ok) return rejectWithValue('Could not load the cart');
  return res.json();
});

const cart = createSlice({
  name: 'cart',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    itemAdded(state, action) { state.items.push(action.payload); },   // safe: Immer makes a copy
    itemRemoved(state, action) { state.items = state.items.filter(i => i.id !== action.payload); },
  },
  extraReducers: builder => builder
    .addCase(fetchCart.pending, state => { state.status = 'loading'; })
    .addCase(fetchCart.fulfilled, (state, a) => { state.status = 'done'; state.items = a.payload; })
    .addCase(fetchCart.rejected, (state, a) => { state.status = 'failed'; state.error = a.payload; }),
});

export const { itemAdded, itemRemoved } = cart.actions;
export const store = configureStore({ reducer: { cart: cart.reducer } });
```

`configureStore` adds thunk middleware, DevTools, and development checks for accidental mutation and values that can't be serialised.

### Middleware

A middleware is three nested functions. It sits between `dispatch` and the reducer.

```
const logger = store => next => action => {
  console.log('before', store.getState());
  const result = next(action);          // pass it on; leave this out to stop the action
  console.log('after', store.getState());
  return result;
};
```

A **thunk** is a function you dispatch instead of an object. The thunk middleware notices it and calls it with `dispatch` and `getState`, so async code has somewhere to live while reducers stay pure. **Listener middleware** reacts to actions ("when an item is added, save the cart"), which covers most old uses of Saga.

### Selectors

```
const selectItems = state => state.cart.items;
const selectTotal = createSelector([selectItems], items =>
  items.reduce((sum, i) => sum + i.price * i.qty, 0));

const total = useSelector(selectTotal);
```

Returning a new array or object from a plain selector makes the component render after **every** action:

```
useSelector(s => s.cart.items.filter(i => i.inStock));   // new array each time: memoise it
```

### Shape of the state

- Keep collections normalised: `{ ids, entities }`, which `createEntityAdapter` handles.
- Don't store what you can calculate.
- Name actions after events (`cart/itemAdded`), not setters (`setItems`).
- Keep form input, hover state and server data out. Use **RTK Query** or TanStack Query for server data.

### When not to use it

A small app, mostly server data, or state used by one part of the tree. Redux pays off when many features share complex client state, when you need a clear history of what happened, or when a large team needs one pattern.
#pit
Mutating state outside createSlice :: Immer works only inside RTK reducers. In a plain reducer, a mutation means no re-render.
Both changing the draft and returning a value :: An Immer reducer must do one or the other.
Putting API data in slices by hand :: You end up rebuilding a cache. Use RTK Query.
Selecting the whole state :: `useSelector(s => s)` re-renders on every action. Select the smallest value you need.
#iq
Explain the Redux data flow. :: The UI dispatches an action, middleware may handle it, the reducer calculates new state, the store saves it and notifies subscribers, and components whose selected value changed render again. Data moves in one direction only.
What problem does middleware solve? :: It gives side effects and cross-cutting work a place outside reducers: async requests, logging, analytics, error reporting. Reducers stay pure and testable.
How can createSlice reducers mutate state? :: They don't really. Immer gives the reducer a draft, records the changes and produces a new immutable state, sharing the parts that didn't change.
Why use createSelector? :: It remembers the last result and recalculates only when its inputs change. That avoids expensive work and keeps the same reference, so components don't render needlessly.
Redux Toolkit vs classic Redux? :: RTK is the official way to write Redux. It removes action constants, action creators and spread-heavy reducers, sets up the store with good defaults, and includes RTK Query.
Thunk vs Saga? :: A thunk is a plain function with `dispatch`, simple and enough for most requests. Saga uses generators for complex flows with cancellation and long-running processes, at the cost of a steeper learning curve. Listener middleware now covers many of those cases.
#take
- One-way flow: action, middleware, reducer, store, UI.
- Reducers are pure. Async work lives in thunks or RTK Query.
- Memoise selectors that create new references.
- Normalise collections and don't store derived values.
- Don't use Redux as an API cache by hand.
#check
Where should an API call go? || In the reducer || In the selector || *In a thunk or RTK Query || In the initial state :: Reducers must be pure.
useSelector(s => s.items.filter(...)) causes… || An error || *A render after every dispatched action || A stale value || Nothing unusual :: filter returns a new array each time, so the reference always differs.
#cards
Thunk :: A function you dispatch, called with `dispatch` and `getState`
Library behind "mutations" in createSlice :: Immer
Signature of a middleware :: `store => next => action => …`
Avoid re-renders from derived arrays :: `createSelector`
#play Build Redux in 25 lines
function createStore(reducer, middleware = []) {
  let state = reducer(undefined, { type: '@@init' });
  const subs = new Set();
  const store = {
    getState: () => state,
    subscribe: fn => { subs.add(fn); return () => subs.delete(fn); },
    dispatch: action => { state = reducer(state, action); subs.forEach(fn => fn()); return action; },
  };
  // Wrap dispatch from the inside out, so the first middleware runs first
  store.dispatch = middleware
    .map(m => m({ getState: store.getState, dispatch: a => store.dispatch(a) }))
    .reduceRight((next, m) => m(next), store.dispatch);
  return store;
}

const thunk = ({ dispatch, getState }) => next => action =>
  typeof action === 'function' ? action(dispatch, getState) : next(action);
const logger = ({ getState }) => next => action => {
  const r = next(action);
  console.log(action.type, '->', JSON.stringify(getState()));
  return r;
};

const reducer = (s = { count: 0 }, a) => a.type === 'added' ? { count: s.count + a.by } : s;
const store = createStore(reducer, [thunk, logger]);

store.dispatch({ type: 'added', by: 1 });
store.dispatch(dispatch => setTimeout(() => dispatch({ type: 'added', by: 10 }), 100));   // async

@@ re-router | Routing with React Router
#why
Outside Next.js, nearly every React app uses a router, and questions about protected routes, nested layouts, loaders and URL state come up often. You may also be asked how client-side routing works underneath.
#model
A router is a **receptionist with a floor plan**. The URL says where you want to go. The receptionist sends you to the right room without making you leave the building and come back in, and the hallway (the shared layout) stays the same while you move between rooms.
#body
### How client-side routing works

A `Link` renders a real `<a>`, stops the browser's full page load, and calls `history.pushState`. The router listens for URL changes (including `popstate` for back and forward), matches the path to a route and renders it. Because the browser doesn't load a page, **you** have to take care of the title, focus and scroll position. The server must also return `index.html` for unknown paths, or a refresh on `/orders/42` gives a 404.

### Three modes

| Mode | Set up with | Adds |
|---|---|---|
| Declarative | `<BrowserRouter>` | Matching and navigation |
| Data | `createBrowserRouter` | Loaders, actions, pending states, error handling |
| Framework | A Vite plugin | Type-safe routes, code splitting, server and static rendering |

Remix became the framework mode of React Router.

### Data mode

```
import { createBrowserRouter, RouterProvider } from 'react-router';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,          // contains <Outlet />
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      {
        path: 'products/:id',
        loader: async ({ params, request }) => {
          const res = await fetch('/api/products/' + params.id, { signal: request.signal });
          if (res.status === 404) throw new Response('Not found', { status: 404 });
          return res.json();
        },
        element: <Product />,
      },
    ],
  },
]);

function Product() {
  const product = useLoaderData();
  return <h1>{product.name}</h1>;
}
```

Loaders start **before** the component renders, and for nested routes they run in parallel. That removes the usual chain of render, fetch, render child, fetch again.

### Nested routes and Outlet

A parent renders `<Outlet />` where the matching child should appear. The parent stays mounted while children change, so its state and scroll position survive.

### Protected routes

```
async function requireUser({ request }) {
  const user = await getUser();
  if (!user) {
    const to = new URL(request.url).pathname;
    throw redirect('/login?next=' + encodeURIComponent(to));
  }
  return user;
}
```

In declarative mode, use a wrapper that renders `<Navigate to="/login" replace />` or `<Outlet />`. In both cases it's a convenience. The API must check access itself.

### State in the URL

```
const [params, setParams] = useSearchParams();
const page = Number(params.get('page') ?? 1);
setParams(prev => { prev.set('page', String(page + 1)); return prev; });
```

Filters, tabs, sorting and pages belong in the URL: they survive a refresh, can be shared, and work with the back button.

### Splitting code by route

In data mode, give a route a `lazy` function. In declarative mode, use `React.lazy` with Suspense. Preload on hover or focus so the click feels instant.

### Alternatives

**TanStack Router** has fully typed routes and search parameters. In Next.js, the file system is the router.
#pit
Using <a href> for internal links :: It reloads the whole app and loses state. Use `Link`.
Navigating during render :: Calling `navigate()` in the component body is a side effect. Use `<Navigate>`, a loader redirect or an event handler.
Forgetting focus and title :: Screen reader users don't notice that the page changed. Update the title and move focus to the heading.
Trusting protected routes :: They hide screens. Anyone can call the API directly, so check there too.
#iq
How does client-side routing work? :: The router intercepts link clicks, updates the URL with the History API and renders the matching component without a page load. It also listens to `popstate` for back and forward. The server must return the app for every path.
How do you implement protected routes? :: Check the user in a parent route's loader and redirect before rendering, or use a wrapper route that renders `Navigate` or `Outlet`. Keep the requested address to return to, and enforce access on the server.
What do loaders solve compared with fetching in useEffect? :: They start before rendering and run in parallel for nested routes, so there's no waterfall. Navigation, errors, cancellation and revalidation after actions are handled by the router.
Link vs NavLink vs useNavigate? :: `Link` is for normal navigation. `NavLink` also knows whether it's active, for menus. `useNavigate` is for navigation after something else, such as a successful save.
Why does refreshing a nested URL give a 404 in production? :: The server looks for a file at that path. Configure it to serve `index.html` for paths that aren't files, or use server rendering.
BrowserRouter vs HashRouter? :: `BrowserRouter` uses normal URLs and needs the server fallback. `HashRouter` keeps the route after `#`, which is never sent to the server, so it works on static hosts but is worse for sharing, analytics and SEO.
#take
- The router changes the URL with the History API and renders a match.
- Nested routes share layouts through `Outlet`.
- Loaders fetch before rendering and in parallel.
- Keep filters and pages in the URL.
- Route guards are for convenience. Servers enforce access.
#check
Which element shows the matched child route? || <Children /> || *<Outlet /> || <Slot /> || <Route /> :: The parent layout renders Outlet where the child belongs.
A refresh on /orders/42 gives a 404 on a static host. Fix? || Use useNavigate || *Serve index.html for unknown paths || Add a key || Use an <a> tag :: The server must return the app so the router can match the path.
#cards
Where nested routes render :: `<Outlet />`
Active menu links :: `NavLink`
Redirect from a loader :: `throw redirect('/login')`
Remix today :: React Router's framework mode
#play Write a tiny router
// The core of every client-side router: match a path pattern, then render.
const match = (pattern, path) => {
  const p = pattern.split('/').filter(Boolean), s = path.split('/').filter(Boolean);
  if (p.length !== s.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(s[i]);
    else if (p[i] !== s[i]) return null;
  }
  return params;
};

const routes = [
  ['/', () => 'Home'],
  ['/products/new', () => 'New product'],      // static routes before dynamic ones
  ['/products/:id', p => 'Product ' + p.id],
];

const render = path => {
  for (const [pattern, page] of routes) {
    const params = match(pattern, path);
    if (params) return page(params);
  }
  return '404';
};

for (const path of ['/', '/products/42', '/products/new', '/cart']) console.log(path, '->', render(path));

@@ re-suspense | Suspense and code splitting in depth
#why
Suspense now touches code splitting, data loading, streaming and navigation. Interviewers ask where you'd put boundaries, why a fallback flashes, and how to stop a page from jumping around while it loads.
#model
A Suspense boundary is a **"setting up" sign in front of one part of an exhibition**. Visitors can walk round the rest. One sign at the main entrance closes the whole museum, and a sign on every painting makes it look like a building site. Place them where people naturally expect to wait.
#body
### What suspending means

While rendering, a component can say "I'm not ready". React finds the nearest `<Suspense>` above it, shows the fallback, and tries again later. Things that can suspend are `lazy` components, `use(promise)`, and libraries and frameworks built for it. A plain `fetch` in an effect does **not** trigger Suspense.

### Lazy loading components

```
const Chart = lazy(() => import('./Chart'));        // at module level, never inside a component

<Suspense fallback={<ChartSkeleton />}>
  {showChart && <Chart data={data} />}
</Suspense>
```

Good candidates are routes, dialogs, editors, charts and anything below the fold. Don't split small components: each split costs a request. Start the import early on hover or focus to hide the delay:

```
const loadChart = () => import('./Chart');
const Chart = lazy(loadChart);
<button onPointerEnter={loadChart} onFocus={loadChart} onClick={open}>Show chart</button>
```

After a deployment, an old tab may ask for a chunk that no longer exists. Catch that error in a boundary and offer a reload.

### Where to put boundaries

```
<Header />
<Suspense fallback={<ArticleSkeleton />}>
  <Article />                       {/* the main content comes first */}
  <Suspense fallback={<CommentsSkeleton />}>
    <Comments />                    {/* may arrive later, without holding the article back */}
  </Suspense>
</Suspense>
```

- Things inside **one** boundary appear together.
- **Sibling** boundaries appear independently, in any order.
- **Nested** boundaries reveal from the outside in.

Give skeletons the same size as the content, or the layout shifts.

### Keeping old content on screen

If content that's already visible suspends again, React shows the fallback, which looks like a step backwards. Mark the update as a transition and React keeps the old screen until the new one is ready:

```
const [isPending, startTransition] = useTransition();
const select = tab => startTransition(() => setTab(tab));
<div style={{ opacity: isPending ? 0.6 : 1 }}>…</div>
```

Use a `key` if you **want** a fresh fallback, for example when opening a different user's profile.

### Reading data with use

```
function Comments({ commentsPromise }) {
  const comments = use(commentsPromise);      // suspends until it resolves
  return comments.map(c => <p key={c.id}>{c.text}</p>);
}
```

The promise must be created outside this render: in a Server Component, a loader or a cache. A new promise on each render suspends forever. `use` can be called inside conditions and loops, but not inside `try/catch`. Wrap the component in an error boundary instead.

### Suspense and errors

Suspense covers "not yet", and an error boundary covers "failed". Put the error boundary around the Suspense boundary, so that each section can fail and retry by itself.

### On the server

With streaming, the server sends the fallback in the first HTML and the real content later in the same response. Each boundary can also hydrate separately, and React starts with the part the user interacts with.
#pit
Calling lazy inside a component :: Every render creates a new component type, so it remounts and loads again.
One boundary around the whole page :: A slow widget hides everything.
Dozens of tiny boundaries :: Parts pop in one after another. Group what belongs together.
Expecting Suspense to notice fetch in useEffect :: It doesn't. Use a Suspense-enabled library or `use`.
#iq
What can trigger a Suspense fallback, and what can't? :: Lazy components, a promise read with `use`, and data libraries or frameworks that support Suspense. A request started in `useEffect` can't, because the component has already rendered by then.
How do you decide where to put boundaries? :: By what users should see together and what may come later. Main content first, secondary parts in their own boundary, skeletons with the final size, and no boundary around tiny pieces.
A tab switch shows the skeleton every time. How do you keep the old tab visible? :: Wrap the state change in `startTransition`. React keeps the current content on screen and gives you `isPending` for a subtle indicator.
What would you lazy load, and what not? :: Routes, dialogs, charts, editors and other heavy code that isn't needed at first. Not small components or anything in the first view, since that delays it and costs a request.
How do you handle a chunk that fails to load? :: Catch it in an error boundary, retry once, and offer a reload, because the usual cause is a new deployment. Keeping old assets available on the server prevents most cases.
Why does my component suspend forever with use? :: The promise is created during render, so each attempt makes a new one. Create it outside and pass it in, or cache it.
#take
- Suspense shows a fallback while something below isn't ready.
- Declare `lazy` components at module level.
- Place boundaries around meaningful sections.
- Use transitions to keep old content visible.
- Pair each boundary with error handling.
#check
Two sections sit in the same Suspense boundary. When do they appear? || Each when ready || *Together, when both are ready || The first only || After hydration :: One boundary reveals its content as a unit.
Where can use(promise) NOT be called? || Inside an if || Inside a loop || *Inside try/catch || In a Client Component :: Use an error boundary to handle the failure.
#cards
Keep old UI while new content loads :: `startTransition`
Force a new fallback :: Change the `key`
Hide the delay of a lazy chunk :: Start the import on hover or focus
Loading vs failure :: Suspense vs error boundary

@@ re-new | What's new: React 19.2 and 19.3
#why
"What's new in React?" is an easy question to prepare and a quick way to show that you keep up. It also helps to know which older workarounds these features replace.
#model
React 19.0 changed how **data and forms** work. The releases since then are about **polish**: hiding screens without losing them (Activity), moving smoothly between them (View Transitions), and small tools that remove awkward workarounds.
#body
| Version | Released | Headline |
|---|---|---|
| 19.0 | December 2024 | Actions, `use`, ref as a prop, Server Components stable |
| 19.2 | October 2025 | `<Activity>`, `useEffectEvent`, `cacheSignal`, partial pre-rendering |
| 19.3 | September 2026 | `<ViewTransition>` and Fragment refs stable, `browser()`, Trusted Types |

### Activity: hide without destroying

```
<Activity mode={tab === 'posts' ? 'visible' : 'hidden'}>
  <Posts />
</Activity>
```

| | `{show && <Posts />}` | `<Activity mode="hidden">` |
|---|---|---|
| State and typed text | Lost | Kept |
| DOM | Removed | Kept, with `display: none` |
| Effects | Cleaned up | Cleaned up, and started again when shown |
| Rendering while hidden | None | At low priority |

It suits tabs, back navigation and preparing the next screen. Because effects are cleaned up, a hidden video player should pause in its cleanup.

### useEffectEvent: read the latest without re-running

```
function Room({ roomId, theme }) {
  const onConnected = useEffectEvent(() => showToast('Connected', theme));   // always the latest theme
  useEffect(() => {
    const c = connect(roomId);
    c.on('connected', onConnected);
    return () => c.close();
  }, [roomId]);                       // changing the theme doesn't reconnect
}
```

Call it only from effects, and don't add it to the dependencies. Don't use it just to silence the linter.

### ViewTransition: animate changes

```
import { ViewTransition, startTransition, addTransitionType } from 'react';

<ViewTransition key={index} enter={{ next: 'from-right', previous: 'from-left' }}>
  <Slide index={index} />        {/* a new key means: the old one exits, the new one enters */}
</ViewTransition>

const next = () => startTransition(() => {
  addTransitionType('next');
  setIndex(i => i + 1);
});
```

It uses the browser's View Transition API, and cross-fades by default. It handles four cases: `enter`, `exit`, `update` and `share` (the same `name` in two places, such as a thumbnail growing into a photo). It **only** animates transitions, Suspense reveals and deferred updates. A normal `setState` doesn't animate, so typing stays immediate. Respect reduced-motion settings in your CSS.

### Fragment refs

```
const ref = useRef(null);
<Fragment ref={ref}>{children}</Fragment>
ref.current.focus();                          // the first focusable element inside
ref.current.observeUsing(intersectionObserver);
```

You can observe, measure or focus a group of elements without adding a wrapper `div`.

### browser(): client-only rendering without a mismatch

```
import { use } from 'react';
import { browser } from 'react-dom';

function LocalTime() {
  use(browser());                 // suspends on the server, so the Suspense fallback is in the HTML
  return new Date().toLocaleTimeString();
}
```

It replaces the pattern of a `mounted` state set in an effect.

### Smaller things

- Server Components can render a Context imported from a `'use client'` file directly, without a wrapper provider.
- Independent transitions no longer block each other.
- Trusted Types values are passed to the DOM unchanged, so `require-trusted-types-for 'script'` works.
- `cacheSignal()` gives Server Components a signal to cancel work that's no longer needed.

### Security reminder

In December 2025, a critical flaw in React Server Components (CVE-2025-55182) allowed remote code execution on unpatched servers. Apps that only run in the browser weren't affected. It's a good example of why framework updates can't wait for the next quarter.
#pit
Expecting every state change to animate :: `<ViewTransition>` ignores urgent updates. Use `startTransition`.
Leaving media playing in a hidden Activity :: The DOM stays, so pause it in an effect cleanup.
Using useEffectEvent to hide a dependency :: If the effect should react to a value, keep it in the dependencies.
Upgrading for features and skipping patches :: Security fixes come in patch releases. Follow them closely if you use Server Components.
#iq
What is the Activity component for? :: Hiding part of the interface while keeping its state and DOM. Effects are cleaned up while it's hidden, and it renders at low priority. Tabs, back navigation and pre-rendering the next screen are typical uses.
What problem does useEffectEvent solve? :: An effect sometimes needs the latest value of something without restarting when it changes. An effect event reads the latest props and state but isn't a dependency, so the effect runs only for the values that matter.
How do View Transitions work in React? :: You wrap an element in `<ViewTransition>`. When a transition, Suspense reveal or deferred update changes it, React uses the browser's View Transition API to animate between the two states. Types added with `addTransitionType` let you vary the animation.
How do you render something only on the client without a hydration mismatch? :: In 19.3, call `use(browser())` inside a Suspense boundary: the server sends the fallback and the client renders the content. Before that, you set a `mounted` state in an effect or disabled server rendering for the component.
What changed in React 19 compared with 18? :: Actions with `useActionState`, `useFormStatus` and `useOptimistic`, the `use` API, ref as a normal prop, metadata tags in components, better hydration errors and stable Server Components. `ReactDOM.render`, string refs and `propTypes` checks were removed.
How do you keep a React app's version up to date safely? :: Apply security patches at once and minor versions regularly. Read the release notes, let automated tests and a preview deployment check the upgrade, fix deprecation warnings before a major version, and use the official codemods.
#take
- Activity hides UI and keeps its state.
- useEffectEvent reads the latest values without re-running an effect.
- ViewTransition animates transitions, not urgent updates.
- `use(browser())` replaces the mounted-state workaround.
- Patch Server Components quickly.
#check
What happens to effects inside a hidden Activity? || They keep running || *They're cleaned up, and run again when it's shown || They run twice || They're deleted for good :: State and DOM are kept, but effects are disconnected.
Which update does ViewTransition animate? || setState in a click handler || *setState inside startTransition || Typing in an input || flushSync :: Only transitions, Suspense reveals and deferred updates animate.
#cards
Keep the state of a hidden tab :: `<Activity mode="hidden">`
Label the reason for a transition :: `addTransitionType('next')`
Client-only rendering in 19.3 :: `use(browser())` inside Suspense
Ref to a group without a wrapper :: A Fragment ref

@@ re-output | Predict the output: React snippets | react=1
#why
Many rounds include a short React snippet and the question "what does this log?" or "how many times does it render?". These check batching, closures, effects and keys far better than definitions do.
#model
Read a snippet like a **referee watching a replay in slow motion**: first the render (what does each variable hold right now?), then the commit, then the effects from child to parent, and only then the next render.
#body
Work out each answer before you read it.

### 1. Three updates, one click

```
const [n, setN] = useState(0);
const onClick = () => {
  setN(n + 1);
  setN(n => n + 1);
  setN(n + 1);
  console.log(n);
};
```

Logs `0`, and then `n` becomes **1**. React goes through the queue: set to 1, add 1 (gives 2), then set to 1, because `n + 1` uses the snapshot, where `n` is 0.

### 2. Order of logs

```
function App() {
  console.log('render');
  useEffect(() => { console.log('effect'); return () => console.log('cleanup'); });
  useLayoutEffect(() => console.log('layout'));
  return null;
}
```

On mount: `render`, `layout`, `effect`. On the next render: `render`, `layout`, `cleanup`, `effect`. (Strict Mode adds extra calls in development.)

### 3. Parent and child effects

```
function Child() { useEffect(() => console.log('child')); return null; }
function Parent() { useEffect(() => console.log('parent')); return <Child />; }
```

`child`, then `parent`. Effects run from the inside out.

### 4. The stuck interval

```
const [s, setS] = useState(0);
useEffect(() => {
  const t = setInterval(() => setS(s + 1), 1000);
  return () => clearInterval(t);
}, []);
```

The screen shows 1 and stays there. The callback captured `s` as 0, so it sets 1 again and again. Fix: `setS(s => s + 1)`.

### 5. Same value

```
const [user, setUser] = useState({ name: 'Asha' });
const onClick = () => { user.name = 'Ravi'; setUser(user); };
```

Nothing changes on screen. The reference is the same, so React skips the update. If something else renders the component later, "Ravi" suddenly appears.

### 6. The zero

```
const items = [];
return <div>{items.length && <List items={items} />}</div>;
```

It displays **0**. `0 && x` is 0, and React renders numbers. Use `items.length > 0 &&`.

### 7. Await in a handler

```
const onClick = async () => {
  setA(1);
  await save();
  setB(1);
  setC(1);
};
```

Two renders: one for `setA`, and one for `setB` and `setC` together. Since React 18, updates after an `await` are batched too.

### 8. New component type

```
function App() {
  const [n, setN] = useState(0);
  const Field = () => <input />;
  return <><button onClick={() => setN(n + 1)}>{n}</button><Field /></>;
}
```

Text typed into the input disappears on each click. `Field` is a new function every time, so React sees a different type and remounts it. Define it outside.

### 9. Same position, different meaning

```
{isLogin ? <input placeholder="Email" /> : <input placeholder="Phone" />}
```

Typed text **stays** when `isLogin` changes, because it's the same type in the same position. Give each a different `key` to reset it.

### 10. Memo with children

```
const Box = memo(function Box({ children }) { console.log('Box'); return <div>{children}</div>; });
<Box><span>Hi</span></Box>
```

`Box` logs every time the parent renders. `<span>` creates a new element object on each render, so the `children` prop is always different.
#pit
Answering before tracing :: Write down the value of each variable for this render, then the queue of updates.
Forgetting Strict Mode :: In development, components render twice and effects run an extra cycle. Say which mode you assume.
Mixing React 17 and 18 rules :: Before 18, updates after `await` or in timers weren't batched.
Ignoring references :: Objects, arrays, functions and elements created in render are always new.
#iq
Why does setCount(count + 1) three times add only one? :: Each call uses the same `count` from the current render, so all three set the same value. Use `setCount(c => c + 1)` to build on the previous result.
In what order do effects run for nested components? :: Children first, then parents. All layout effects run before the browser paints, and normal effects afterwards. Cleanups of the previous render run before the new effects.
How many times does a component render when you call two setters after an await? :: Once in React 18 and later, because of automatic batching. In React 17 it rendered twice, since batching only worked inside event handlers.
Why does a component log twice in development? :: Strict Mode renders components twice to reveal impure code, and runs effects, cleanup and effects again on mount. It doesn't happen in production.
Why does typed text survive when a conditional shows a different input? :: React matches by type and position. Both branches return an `input` in the same place, so the DOM node and its value are reused. Different keys make them separate.
A useEffect without a dependency array: when does it run? :: After every render of the component. With an empty array it runs after the first one, and with dependencies when one of them has changed.
#take
- State is a snapshot for each render.
- Updaters build on the queue, and plain values replace it.
- Effects run child to parent.
- Same type in the same position keeps its state.
- New references defeat memo.
#check
n is 0. A click runs setN(n => n + 1); setN(n + 5). The result? || 1 || 6 || *5 || 10 :: The updater gives 1, then the plain value 0 + 5 replaces it.
A component has useLayoutEffect and useEffect. Which logs first on mount? || useEffect || *useLayoutEffect || They run together || It depends on the order in code :: Layout effects run before paint.
#cards
Effects order :: Child before parent
Updates after await (React 18+) :: Batched into one render
Reset state in the same position :: Give it a different `key`
0 && <List /> renders :: The number 0
#play Check the answers yourself
const h = React.createElement;
const { useState, useEffect, useLayoutEffect } = React;

function Child() {
  useEffect(() => { console.log('child effect'); });
  return null;
}
function App() {
  const [n, setN] = useState(0);
  console.log('render, n =', n);
  useLayoutEffect(() => { console.log('layout effect'); });
  useEffect(() => {
    console.log('parent effect');
    return () => console.log('parent cleanup');
  });
  const onClick = () => {
    setN(n + 1);
    setN(x => x + 1);
    setN(n + 1);              // predict n before you click
    console.log('in the handler, n is still', n);
  };
  return h('div', null, h('button', { onClick }, 'n is ' + n), h(Child));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));

@@ re-solved | Solved machine coding: search, infinite scroll and modal | react=1
#why
Three features cover a large share of React machine coding rounds: a debounced search, an infinite list and an accessible modal. If you can build these calmly and explain the edge cases, most variations are easy.
#model
Each task has a **visible half and a hidden half**. The visible half is what the interviewer reads out. The hidden half (stale responses, double loading, focus, cleanup) is what they score.
#body
### 1. Debounced search with no stale results

```
function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Search() {
  const [q, setQ] = useState('');
  const query = useDebounced(q.trim());
  const [state, setState] = useState({ status: 'idle', items: [] });

  useEffect(() => {
    if (!query) { setState({ status: 'idle', items: [] }); return; }
    const ctrl = new AbortController();
    setState(s => ({ ...s, status: 'loading' }));          // keep the old items visible
    fetch('/api/search?q=' + encodeURIComponent(query), { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(items => setState({ status: 'done', items }))
      .catch(e => { if (e.name !== 'AbortError') setState({ status: 'error', items: [] }); });
    return () => ctrl.abort();                             // a slow old response can't win
  }, [query]);

  return (
    <>
      <label>Search <input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
      <p role="status">
        {state.status === 'loading' ? 'Searching…'
          : state.status === 'error' ? 'Something went wrong.'
          : state.status === 'done' ? state.items.length + ' results' : ''}
      </p>
      <ul>{state.items.map(i => <li key={i.id}>{i.name}</li>)}</ul>
    </>
  );
}
```

**Say aloud:** debounce reduces requests, and aborting prevents the race. You need both.

### 2. Infinite scroll

```
function Feed() {
  const [pages, setPages] = useState([]);
  const [status, setStatus] = useState('idle');    // idle, loading, error or done
  const cursor = useRef('');                       // '' is the first page, null means the end
  const busy = useRef(false);
  const sentinel = useRef(null);

  const loadMore = useCallback(async () => {
    if (busy.current || cursor.current === null) return;   // no double loading
    busy.current = true;
    setStatus('loading');
    try {
      const { items, next } = await getPosts(cursor.current);
      cursor.current = next;                       // changes at once, before the next render
      setPages(p => [...p, items]);
      setStatus(next === null ? 'done' : 'idle');
    } catch { setStatus('error'); }
    busy.current = false;
  }, []);

  useEffect(() => {
    if (status === 'error' || status === 'done') return;   // wait for the retry button, or stop
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadMore(); }, { rootMargin: '300px' });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [loadMore, status]);

  return (
    <>
      {pages.flat().map(p => <article key={p.id}>{p.title}</article>)}
      <div ref={sentinel} />
      {status === 'error' && <button onClick={loadMore}>Try again</button>}
      {status === 'done' && <p>You've reached the end.</p>}
    </>
  );
}
```

The cursor and the busy flag are **refs** on purpose. The observer can fire between the response and the next render, when state still has its old value, and would then load the same page twice.

**Say aloud:** cursor pagination avoids duplicates when new posts arrive. For thousands of rows, add virtualisation. Offer a "Load more" button for keyboard users, because endless content makes the footer unreachable.

### 3. Accessible modal

```
function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}                        // every way of closing ends up here, including Escape
      onClick={e => { if (e.target === ref.current) ref.current.close(); }}   // a click on the backdrop
    >
      <div className="modal-body">
        <h2 id={id}>{title}</h2>
        {children}
        <button onClick={() => ref.current.close()}>Close</button>
      </div>
    </dialog>
  );
}
```

**Say aloud:** the native `dialog` handles the focus trap, Escape, the inert background and the top layer, and returns focus when it closes. Put the padding on the inner element, so that clicks inside aren't mistaken for the backdrop.

### Likely follow-ups

| Task | They'll ask |
|---|---|
| Search | Cache results by query, highlight matches, arrow-key navigation |
| Infinite scroll | Restore the scroll position, pull to refresh, virtualisation |
| Modal | Nested modals, animation on close, opening it from the URL |
#pit
Debounce without cancelling :: A slow first response can still replace a newer one.
Scroll listeners for infinite loading :: They fire constantly and force layout. Use `IntersectionObserver`.
Guarding double loads with state only :: State updates later, so two calls can pass the check. Use a ref.
Hand-made focus traps :: They're hard to get right. Start with `dialog`.
#iq
Debounce or throttle for search input? :: Debounce, because only the final text matters. Throttle suits continuous events, such as scrolling or resizing, where you want regular updates while they happen.
How do you prevent an old response from replacing a new one? :: Abort the previous request in the effect's cleanup, or ignore its result with a flag or request id. Debouncing alone makes the race less likely but doesn't remove it.
How do you stop infinite scroll from loading the same page twice? :: Keep a busy flag and the next cursor in refs, and check them before starting. State isn't enough, because the observer can fire before the next render and still see the old cursor. Keys by id also prevent duplicates on screen.
How would you test the search component? :: Use fake timers or a short delay, mock responses with different speeds, type two queries and assert that only the second result is shown. Also test empty, error and no-result states.
Why use the native dialog element? :: `showModal()` gives you focus handling, Escape, an inert background and the top layer without a library, so z-index and focus bugs mostly disappear.
How would you build a debounced input that also works when the user presses Enter? :: Keep the typed value and the submitted query separately. The debounce updates the query after a pause, and submitting the form updates it immediately and cancels the timer.
#take
- Debounce and cancel: you need both.
- Guard against double loading with a ref.
- Use IntersectionObserver, not scroll events.
- Start modals from `dialog`.
- Handle empty, loading, error and end states.
#check
Why is a ref used for the busy flag? || Refs are faster to write || *State changes only take effect on the next render || Refs trigger a render || To please the linter :: Two observer callbacks could both see the old state value.
Which part prevents stale search results? || The debounce || *Aborting in the effect's cleanup || The key on list items || role="status" :: The old request is cancelled when the query changes.
#cards
Two parts of a correct live search :: Debounce and cancel the old request
Trigger for infinite loading :: `IntersectionObserver` on a sentinel element
Native modal API :: `dialog.showModal()`
Where to put modal padding :: On an inner element, so backdrop clicks can be detected
#play Live search with a race you can see
const h = React.createElement;
const { useState, useEffect } = React;
const DATA = ['React', 'Redux', 'Remix', 'Relay', 'Recoil', 'Reducer', 'Ref', 'Render props'];

// A fake API: short queries are slower, so old responses arrive late
function search(q, signal) {
  return new Promise((ok, no) => {
    const t = setTimeout(() => ok(DATA.filter(d => d.toLowerCase().startsWith(q.toLowerCase()))), q.length < 3 ? 900 : 200);
    signal.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('cancelled', 'AbortError')); });
  });
}

function App() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!q) { setItems([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      console.log('request:', q);
      search(q, ctrl.signal)
        .then(r => { console.log('response:', q, r.length); setItems(r); })
        .catch(e => console.warn(q, e.message));
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };   // try removing ctrl.abort()
  }, [q]);
  return h('div', null,
    h('label', null, 'Search ', h('input', { value: q, onChange: e => setQ(e.target.value), placeholder: 're, red…' })),
    h('ul', null, items.map(i => h('li', { key: i }, i))));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
