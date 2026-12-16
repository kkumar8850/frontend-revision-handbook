const NX=[
{id:'nx-intro',h:'What Next.js adds to React',
body:`<p>React is a UI library: it renders components. Next.js is a <b>framework</b> around React that decides how pages are routed, where they render (server, build time, edge or client), how data is fetched and cached, and how the result is bundled, optimised and deployed.</p>
<div class="tbl"><table><thead><tr><th>Concern</th><th>Plain React (Vite SPA)</th><th>Next.js App Router</th></tr></thead><tbody>
<tr><td>Routing</td><td>A library (React Router, TanStack Router)</td><td>File-system routes in <code>app/</code></td></tr>
<tr><td>Rendering</td><td>Client-side only</td><td>Server Components, SSR, static generation, streaming, client islands</td></tr>
<tr><td>Data</td><td>Fetch in effects or with TanStack Query</td><td>Async Server Components, Server Actions, a built-in cache</td></tr>
<tr><td>Backend</td><td>A separate API</td><td>Route handlers and Server Actions in the same project</td></tr>
<tr><td>SEO and first paint</td><td>Empty HTML shell until JS runs</td><td>Full HTML from the server</td></tr>
<tr><td>Optimisation</td><td>Manual</td><td><code>next/image</code>, <code>next/font</code>, <code>next/script</code>, automatic code splitting</td></tr>
</tbody></table></div>
<ul>
<li><b>App Router vs Pages Router:</b> the App Router (<code>app/</code>, since Next 13.4) is built on React Server Components, nested layouts and streaming. The Pages Router (<code>pages/</code>) uses <code>getServerSideProps</code> and <code>getStaticProps</code>. Both are supported; new projects use the App Router, but many existing codebases (and interviews) still involve Pages.</li>
<li><b>When Next.js is the right choice:</b> public pages that need SEO and fast first paint (marketing, e-commerce, content), apps where the backend-for-frontend can live alongside the UI, and teams that want conventions.</li>
<li><b>When a plain SPA may be better:</b> apps behind a login with no SEO needs, heavy client-side interactivity (editors, canvases), static hosting on a CDN with no server, or an existing separate backend team.</li>
<li><b>Project structure:</b> <code>app/</code> (routes, layouts, route handlers), <code>public/</code> (static files), <code>next.config.ts</code>, optional <code>proxy.ts</code> (called <code>middleware.ts</code> before Next 16) and <code>instrumentation.ts</code>.</li>
</ul>`,
why:`<p>Next.js is the most widely used React framework, and the React team itself recommends starting new projects with a framework. Many React job descriptions list Next.js explicitly, and interviews increasingly ask about Server Components, rendering strategies and caching, which only make sense in a framework context.</p>`,
model:`<p>If React is an <b>engine</b>, Next.js is the <b>whole car</b>: chassis (routing), transmission (rendering strategies), fuel system (data fetching and caching), and a factory that builds and ships it (bundling and deployment). You can build your own car around the engine, but you'll spend your time on plumbing instead of driving.</p>`,
pitfalls:[['Treating Next.js like a SPA','Putting <code>"use client"</code> at the top of every page throws away Server Components, SSR benefits and small bundles.'],['Mixing router mental models','<code>getServerSideProps</code> doesn’t exist in the App Router, and <code>next/router</code> is replaced by <code>next/navigation</code>.'],['Choosing Next.js for a pure dashboard','If everything is behind auth and highly interactive, a server adds hosting cost and complexity for little benefit.'],['Ignoring the version','Defaults changed significantly between Next 13, 14, 15 and 16 (caching, async params, middleware naming). Always check which version a codebase uses.']],
iq:[['What is Next.js and why would you use it over plain React?',`<p>A React framework that adds file-system routing, server rendering (SSR, static generation, streaming, Server Components), data fetching and caching, a server layer (route handlers, Server Actions), and built-in optimisations. Use it when you need SEO, fast first loads, or a backend-for-frontend in the same codebase.</p>`],['App Router vs Pages Router?',`<p>The App Router uses React Server Components by default, nested layouts that persist across navigation, streaming with Suspense and loading.tsx, Server Actions, and a fetch-based caching model. The Pages Router uses per-page data functions (getServerSideProps, getStaticProps), a single _app layout, and client components everywhere. They can coexist during migration.</p>`],['When would you not use Next.js?',`<p>An internal dashboard behind login with no SEO needs, highly interactive client-only apps, environments where you can only host static files, or teams that need a framework-agnostic frontend with an existing API. Vite plus React Router or TanStack Router is simpler there.</p>`],['What does a Next.js build produce?',`<p>Static HTML and RSC payloads for static routes, server functions for dynamic routes and route handlers, client JS chunks split per route, optimised images and fonts, and the build output that marks each route as static, dynamic or partially prerendered.</p>`]],
take:['Next.js is a React framework: routing, rendering, data, server and optimisation.','The App Router is built on Server Components, layouts and streaming.','Pages Router knowledge still matters for existing codebases.','Pick Next.js for SEO and fast first loads; an SPA can be simpler for auth-only dashboards.'],
check:[{q:`Which directory holds App Router routes?`,o:['pages/','app/','routes/','src/views/'],a:1,e:`Folders in app/ become route segments; page.tsx makes them routable.`},{q:`In the App Router, components are … by default.`,o:['Client Components','Server Components','Static HTML only','Web Components'],a:1,e:`Add "use client" only where interactivity is needed.`}],
cards:[['What does Next.js add to React?','Routing, server rendering, data fetching and caching, a server layer, optimisations.'],['App Router default component type','Server Components'],['Pages Router data functions','getServerSideProps, getStaticProps, getStaticPaths'],['When might a Vite SPA be better?','Auth-only, highly interactive apps with no SEO needs.']]},

{id:'nx-routing',h:'Routing, layouts and navigation',
body:`<div class="tbl"><table><thead><tr><th>File or folder</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>app/blog/page.tsx</code></td><td>The UI for <code>/blog</code>. Only folders with a page are publicly routable.</td></tr>
<tr><td><code>layout.tsx</code></td><td>Wraps child segments; <b>persists</b> across navigation (state and DOM kept). The root layout must render html and body.</td></tr>
<tr><td><code>template.tsx</code></td><td>Like a layout, but remounts on every navigation (useful for enter animations or resetting state).</td></tr>
<tr><td><code>loading.tsx</code></td><td>Automatic Suspense fallback for the segment, shown instantly while the page streams.</td></tr>
<tr><td><code>error.tsx</code></td><td>Error boundary for the segment (a Client Component with <code>reset()</code>). <code>global-error.tsx</code> catches root layout errors.</td></tr>
<tr><td><code>not-found.tsx</code></td><td>Rendered when <code>notFound()</code> is called or no route matches.</td></tr>
<tr><td><code>[slug]</code> / <code>[...slug]</code> / <code>[[...slug]]</code></td><td>Dynamic, catch-all and optional catch-all segments.</td></tr>
<tr><td><code>(marketing)</code></td><td>Route group: organises files and enables different layouts without affecting the URL.</td></tr>
<tr><td><code>_components</code></td><td>Private folder: opted out of routing.</td></tr>
<tr><td><code>@modal</code> + <code>(.)photo/[id]</code></td><td>Parallel routes and intercepting routes: show a photo as a modal on soft navigation, as a full page on refresh or direct link.</td></tr>
</tbody></table></div>
<pre><code>// app/products/[id]/page.tsx  (Next 15+: params and searchParams are promises)
export default async function Product({ params, searchParams }: {
  params: Promise&lt;{ id: string }&gt;; searchParams: Promise&lt;{ tab?: string }&gt;;
}) {
  const { id } = await params;
  const { tab = 'details' } = await searchParams;
  const product = await getProduct(id);
  if (!product) notFound();
  return &lt;ProductView product={product} tab={tab} /&gt;;
}</code></pre>
<ul>
<li><b>Navigation:</b> <code>&lt;Link href&gt;</code> does client-side navigation and prefetches routes in the viewport (in production). In Client Components use <code>useRouter()</code> from <code>next/navigation</code> (push, replace, back, refresh, prefetch), plus <code>usePathname()</code>, <code>useSearchParams()</code> and <code>useParams()</code>.</li>
<li><b>Server-side redirects:</b> <code>redirect('/login')</code> (307 by default; 303 inside Server Actions) and <code>permanentRedirect()</code> (308); static redirects go in <code>next.config</code>.</li>
<li><b>Soft vs hard navigation:</b> soft navigation only re-renders the segments that changed; shared layouts stay mounted. A hard navigation (full reload) happens across root layouts.</li>
<li><code>useSearchParams</code> in a Client Component should be wrapped in Suspense in statically rendered routes, or the whole route falls back to client rendering.</li>
</ul>`,
why:`<p>Routing conventions decide what stays mounted, where loading and error states appear, and how modals and dashboards with multiple panes work. Interviewers ask layout vs template, how dynamic routes receive params, intercepting routes, and why layout state persists.</p>`,
model:`<p>The <code>app/</code> folder is a <b>tree of nested picture frames</b>. Each folder is a frame (layout) that can hold a picture (page) or more frames. Navigating swaps only the innermost picture that changed; the outer frames stay on the wall, untouched.</p>`,
pitfalls:[['Expecting layouts to re-run on navigation','Layouts don’t re-render between sibling pages, so auth checks or "current page" logic in a layout can be stale. Use page-level checks, or usePathname in a client child.'],['Reading params synchronously in Next 15+','params and searchParams are promises; access them with await (or React.use in Client Components).'],['Using next/router in the App Router','Import from next/navigation; next/router is Pages Router only.'],['useSearchParams without Suspense','It opts the nearest Suspense boundary, or the whole page, into client-side rendering.']],
iq:[['What is the difference between layout.tsx and template.tsx?',`<p>Both wrap child segments. A layout persists across navigations between its children: its state, effects and DOM are preserved and it doesn't re-render. A template creates a new instance on each navigation, so state resets and effects re-run, which is useful for per-page animations or logging.</p>`],['How do loading.tsx and error.tsx work under the hood?',`<p>Next wraps the segment's page in a Suspense boundary with loading.tsx as the fallback, and in an Error Boundary with error.tsx as the fallback. Because they're nested per segment, the layouts above stay interactive while a child segment loads or fails.</p>`],['Explain parallel and intercepting routes with an example.',`<p>Parallel routes (@slot folders) render several pages in one layout at once, such as a dashboard with @analytics and @team panes, each with its own loading and error states. Intercepting routes ((.)folder) load a route within the current layout on client navigation. Combined, clicking a photo in a feed opens /photo/123 as a modal over the feed, while refreshing or sharing the URL shows the full photo page.</p>`],['How do you redirect in the App Router?',`<p>In Server Components, Server Actions and route handlers call redirect() or permanentRedirect() from next/navigation. In Client Components use router.push or router.replace. For rules known in advance, use redirects in next.config. For request-time rules (auth, locale), use middleware or proxy.</p>`]],
take:['Folders are segments; page.tsx makes them routable.','Layouts persist; templates remount.','loading.tsx and error.tsx are per-segment Suspense and error boundaries.','Next 15+ passes params and searchParams as promises.','Use next/navigation hooks in Client Components.'],
check:[{q:`Which file keeps its state when navigating between sibling pages?`,o:['template.tsx','layout.tsx','page.tsx','loading.tsx'],a:1,e:`Layouts are preserved across soft navigations.`},{q:`What does a folder named (shop) do?`,o:['Creates /shop','Groups routes without affecting the URL','Makes a private folder','Creates a parallel route'],a:1,e:`Parentheses create a route group.`}],
cards:[['layout vs template','Layout persists across navigation; template remounts.'],['Route group syntax','(folder): organises routes without changing the URL.'],['Intercepting route syntax','(.)segment: show a route inside the current layout, as a modal.'],['Navigation hooks package','next/navigation']]},

{id:'nx-rendering',h:'Rendering strategies: static, dynamic, ISR, streaming, PPR',viz:'renderrace',
body:`<div class="tbl"><table><thead><tr><th>Strategy</th><th>HTML generated</th><th>Freshness</th><th>Use for</th></tr></thead><tbody>
<tr><td>Static (SSG)</td><td>At build time</td><td>Until the next build</td><td>Marketing, docs, blogs</td></tr>
<tr><td>ISR</td><td>At build, then regenerated in the background</td><td>After the revalidate period or on-demand</td><td>Product catalogues, articles</td></tr>
<tr><td>Dynamic (SSR)</td><td>On every request</td><td>Always fresh</td><td>Personalised pages, dashboards needing cookies</td></tr>
<tr><td>Streaming</td><td>On request, sent in chunks as Suspense boundaries resolve</td><td>Fresh</td><td>Pages mixing fast and slow data</td></tr>
<tr><td>Partial Prerendering (PPR), part of Cache Components since Next 16</td><td>Static shell at build, dynamic holes streamed per request</td><td>Mixed</td><td>Mostly static pages with personalised parts</td></tr>
<tr><td>Client-side</td><td>In the browser</td><td>As fetched</td><td>Highly interactive widgets after hydration</td></tr>
</tbody></table></div>
<ul>
<li><b>How Next decides:</b> a route is static by default. It becomes dynamic when it uses request-time APIs: <code>cookies()</code>, <code>headers()</code>, <code>searchParams</code>, <code>connection()</code>, <code>draftMode()</code>, or uncached data. The build output shows each route's mode.</li>
<li><b>Which model are you on?</b> This lesson describes the classic model, where a whole route is static or dynamic. With <b>Cache Components</b> (recommended since Next 16.4 and on in new projects), everything is dynamic unless marked <code>'use cache'</code>, and the choice is made per component. See <b>Cache Components and 'use cache'</b>.</li>
<li><b>Route segment config (classic model only):</b> <code>export const revalidate = 3600</code> (ISR interval), <code>export const dynamic = 'force-dynamic' | 'force-static'</code>, <code>export const dynamicParams = false</code> (404 for params not generated). With Cache Components, <code>cacheLife</code> replaces these exports.</li>
<li><code>generateStaticParams()</code> pre-builds dynamic routes such as <code>/products/[id]</code> at build time. Params not returned are rendered on demand and cached (unless dynamicParams is false).</li>
<li><b>Streaming:</b> the server sends the shell and the Suspense fallbacks immediately, then streams each boundary's HTML when its data resolves. The first paint doesn't wait for the slowest query. With selective hydration, each streamed part becomes interactive independently.</li>
<li><b>Hydration</b> still happens for Client Components: the HTML is visible first, interactive after their JS loads and hydrates. Server Components ship no JS and need no hydration.</li>
</ul>`,
why:`<p>Choosing where and when HTML is produced is the biggest performance and cost decision in a Next.js app. It determines TTFB, LCP, server cost, caching, and whether content is fresh or personalised. "Explain SSR vs SSG vs ISR" is one of the most frequently asked Next.js interview questions.</p>`,
model:`<p>Think of a <b>restaurant</b>. Static is a buffet prepared before opening: instant, the same for everyone. ISR is the buffet refreshed every hour by the kitchen in the background. SSR is cooking each order when it arrives: fresh and personal, but you wait. Streaming is bringing the starter right away while the main course cooks. PPR is a buffet plate with a hot dish added at the table.</p>`,
pitfalls:[['Accidentally dynamic routes','One cookies() call in a shared layout makes every page under it dynamic. Read request data as low in the tree as possible.'],['ISR expectations','The first request after the revalidate period still gets the stale page; the regeneration happens in the background for the next visitor.'],['Hydration mismatches','Rendering Date.now(), Math.random() or browser-only values on the server and client produces different HTML.'],['Slow page with no Suspense','Without Suspense boundaries, the whole page waits for its slowest await before any HTML is sent.']],
iq:[['Explain SSR, SSG, ISR and CSR. When do you use each?',`<p>SSG renders HTML at build time: fastest, cacheable on a CDN, stale until a rebuild. ISR is SSG plus background regeneration after a revalidate period or on-demand revalidation: near-static speed with bounded staleness. SSR renders per request: always fresh and personalised, but slower TTFB and more server cost. CSR renders in the browser after JS loads: fine for interactive, non-SEO screens. Choose per route based on freshness, personalisation and SEO needs.</p>`],['What makes a route dynamic in the App Router?',`<p>Using request-time information: cookies(), headers(), searchParams, connection(), draftMode(), or data that isn't cached. Also forcing it with export const dynamic = "force-dynamic". Otherwise routes are prerendered statically at build time. With Cache Components enabled, this is decided per component instead: request-time parts sit inside Suspense and the rest of the route stays in the static shell.</p>`],['How does streaming improve performance?',`<p>The server sends the layout and Suspense fallbacks immediately (a fast TTFB and FCP), then streams each section's HTML as its data resolves, over the same response. Users see content progressively instead of waiting for the slowest query, and React hydrates each boundary as soon as its code and HTML are ready (selective hydration).</p>`],['What is Partial Prerendering?',`<p>A rendering model where a route's static parts are prerendered at build time into a shell served instantly from the edge, while dynamic parts (wrapped in Suspense) are rendered per request and streamed into the shell's holes. One route gets both static speed and dynamic personalisation. It was experimental before Next.js 16, where it became part of Cache Components.</p>`],['What causes hydration errors and how do you fix them?',`<p>Server and client rendering different output: time and random values, browser-only APIs (window, localStorage) used during render, locale differences, invalid HTML nesting, or browser extensions modifying the DOM. Fix them by moving browser-only logic into effects, passing stable values from the server, using suppressHydrationWarning for intentional differences such as timestamps, or rendering client-only parts with next/dynamic and ssr: false.</p>`]],
take:['Static by default; request-time APIs make a route dynamic.','ISR gives static speed with background refresh.','Streaming sends HTML progressively through Suspense boundaries.','PPR combines a static shell with dynamic holes.','Server Components need no hydration; Client Components do.'],
check:[{q:`A page reads cookies() in its layout. Its children are…`,o:['Static','Dynamic','ISR','Client-rendered'],a:1,e:`Request-time APIs opt the route into dynamic rendering.`},{q:`With ISR revalidate = 60, the first visitor after 61 seconds sees…`,o:['A fresh page, rendered for them','The stale page, while a background regeneration starts','An error','A loading spinner'],a:1,e:`Stale-while-revalidate: the next visitor gets the regenerated page.`}],
cards:[['SSG vs ISR','SSG: built once. ISR: rebuilt in the background after revalidate or on demand.'],['What triggers dynamic rendering?','cookies(), headers(), searchParams, connection(), uncached data.'],['Purpose of generateStaticParams','Prebuild dynamic routes at build time.'],['What is selective hydration?','Each Suspense boundary hydrates independently as soon as it’s ready.']]},

{id:'nx-rsc',h:'Server and Client Components in practice',
body:`<div class="tbl"><table><thead><tr><th></th><th>Server Components (default)</th><th>Client Components (<code>"use client"</code>)</th></tr></thead><tbody>
<tr><td>Runs</td><td>On the server only (at build or per request)</td><td>On the server for SSR, then in the browser</td></tr>
<tr><td>JS sent to browser</td><td>None</td><td>Component code and its imports</td></tr>
<tr><td>Can use</td><td>async/await, databases, secrets, the file system, server-only libraries</td><td>State, effects, event handlers, browser APIs, context</td></tr>
<tr><td>Can’t use</td><td>useState, useEffect, onClick, window, context consumers</td><td>Direct database or secret access</td></tr>
</tbody></table></div>
<pre><code>// app/product/[id]/page.tsx (Server Component)
import { AddToCart } from './add-to-cart';   // a Client Component
export default async function Page({ params }) {
  const { id } = await params;
  const p = await db.product.find(id);       // runs on the server only
  return (&lt;&gt;
    &lt;h1&gt;{p.name}&lt;/h1&gt;
    &lt;Description html={p.html} /&gt;           {/* server: zero JS */}
    &lt;AddToCart productId={p.id} price={p.price} /&gt;   {/* client island */}
  &lt;/&gt;);
}</code></pre>
<ul>
<li><b>"use client" marks a boundary</b>, not a single component: that file and everything it imports become client code. Put the directive on the smallest interactive leaves.</li>
<li><b>Props across the boundary must be serialisable:</b> strings, numbers, plain objects, arrays, Dates, Maps, Sets, promises, JSX, and Server Actions. Not plain functions or class instances.</li>
<li><b>Composition pattern:</b> a Client Component can't import a Server Component, but it can render one passed as <code>children</code> or another prop. That's how a client-side modal or tabs component wraps server-rendered content.</li>
<li><b>Context:</b> <code>createContext</code> and <code>useContext</code> only work in client code. The usual setup is a provider component: create a <code>providers.tsx</code> with "use client" and wrap <code>{children}</code> in the root layout; the children can still be Server Components. From React 19.3, a Server Component can also render a context exported by a "use client" file directly.</li>
<li><b>Third-party components</b> that use hooks but lack "use client" need a small re-export wrapper file with the directive.</li>
<li><code>import 'server-only'</code> at the top of a module (db access, secrets) makes the build fail if it's ever imported into client code. <code>client-only</code> does the reverse.</li>
<li>Environment variables without the <code>NEXT_PUBLIC_</code> prefix are only available on the server, and are replaced with empty strings in client bundles.</li>
</ul>`,
why:`<p>Where you put the client boundary decides bundle size, data-fetching patterns and security. It's the single most important App Router skill, and the most common source of "you're importing a component that needs useState" errors and accidental secret leaks.</p>`,
model:`<p>Server Components are the <b>kitchen</b>: they prepare the dish using ingredients customers never see (databases, secrets) and send only the finished plate (HTML and an RSC payload). Client Components are the <b>table-side extras</b>: the waiter brings the tools (JS) needed to customise at the table. Bring as few tools to the table as you can.</p>`,
pitfalls:[['"use client" at the top of pages','Turns the whole subtree into client code, increasing JS and losing server data access.'],['Passing functions as props to Client Components','Plain functions aren’t serialisable; pass a Server Action or move the handler into the client.'],['Leaking secrets','Importing a module that reads process.env.SECRET into a Client Component can bundle it or break. Guard modules with server-only.'],['Importing Server Components into Client Components','Not allowed. Pass them as children or props instead.']],
iq:[['What are React Server Components and how do they differ from SSR?',`<p>SSR renders the whole tree (including Client Components) to HTML for the first load, but all component code is still shipped and hydrated. Server Components only ever run on the server; their output is serialised (the RSC payload) and they ship no JS. They can be async and access server resources directly. SSR and RSC are complementary: Next uses both.</p>`],['Can a Client Component render a Server Component?',`<p>It can't import one, because everything imported into a client module becomes client code. But it can receive server-rendered elements through props such as children and render them where it likes. The Server Component renders on the server first, and its output is slotted in.</p>`],['What can be passed from a Server Component to a Client Component?',`<p>Serialisable values: primitives, plain objects and arrays, Dates, Maps, Sets, typed arrays, promises (to read with use()), JSX elements, and Server Actions (functions marked "use server"). Not regular functions, class instances, symbols that aren't registered, or DOM nodes.</p>`],['How do you use Context in the App Router?',`<p>Create a Client Component provider (for example providers.tsx with "use client") that holds state and renders the Context provider around {children}. Use it in the root layout. Server Components can't read context; pass data via props or fetch it where needed (React.cache deduplicates requests).</p>`],['How do you prevent server code from leaking into the client bundle?',`<p>Keep secrets in server-only modules marked with import "server-only", never prefix secrets with NEXT_PUBLIC_, do data access in Server Components, Server Actions or route handlers, and pass only the minimal, serialisable data a Client Component needs (taint APIs can mark objects that must not be passed).</p>`]],
take:['Server Components run only on the server and ship zero JS.','"use client" marks a boundary; keep it at interactive leaves.','Props crossing the boundary must be serialisable.','Pass Server Components into Client Components as children.','Protect server modules with server-only; only NEXT_PUBLIC_ variables reach the browser.'],
check:[{q:`Which can a Server Component use?`,o:['useState','onClick','await db.query()','window.localStorage'],a:2,e:`Server Components can be async and access server resources directly.`},{q:`A client Modal needs server-rendered content inside it. How?`,o:['Import the Server Component in Modal','Pass it as children from a Server Component parent','Use useEffect to fetch HTML','Impossible'],a:1,e:`Composition through props lets client wrappers hold server output.`}],
cards:[['RSC vs SSR','RSC: server-only components, no JS shipped. SSR: HTML for first load, code still hydrates.'],['Where should "use client" go?','On the smallest interactive leaf components.'],['How to guard server modules','import "server-only"'],['Client-visible env var prefix','NEXT_PUBLIC_']]},

{id:'nx-data',h:'Data fetching patterns',
body:`<ul>
<li><b>Fetch in Server Components:</b> make the component async and await data directly from a database, an ORM or <code>fetch</code>. No API round trip from the browser, no loading state in client code.</li>
<li><b>Fetch where the data is used.</b> Identical <code>fetch</code> calls in one render are deduplicated (request memoisation). Wrap non-fetch data functions in <code>React.cache()</code> to get the same per-request deduplication.</li>
<li><b>Avoid waterfalls:</b> start independent requests together.</li>
</ul>
<pre><code>// Sequential (slow): the second await waits for the first
const user = await getUser(id);
const orders = await getOrders(id);

// Parallel: both start immediately
const [user, orders] = await Promise.all([getUser(id), getOrders(id)]);

// Streaming: render the fast part now, stream the slow part
export default async function Page({ params }) {
  const { id } = await params;
  const user = await getUser(id);
  return (&lt;&gt;
    &lt;Profile user={user} /&gt;
    &lt;Suspense fallback={&lt;OrdersSkeleton /&gt;}&gt;
      &lt;Orders userId={id} /&gt;    {/* async component that awaits its own data */}
    &lt;/Suspense&gt;
  &lt;/&gt;);
}</code></pre>
<ul>
<li><b>Passing promises:</b> a Server Component can start a fetch and pass the <b>promise</b> to a Client Component, which reads it with <code>use(promise)</code> inside Suspense. Data starts loading on the server without blocking.</li>
<li><b>Preloading:</b> call a cached data function early (<code>preload(id)</code>) so its request starts before a component deeper in the tree needs it.</li>
<li><b>Client-side fetching</b> is still right for data that changes with user interaction after load (infinite scroll, live search, polling): use TanStack Query or SWR in Client Components, optionally hydrated with server-fetched initial data.</li>
<li><b>Mutations</b> go through Server Actions or route handlers, followed by revalidation (next lessons).</li>
</ul>`,
why:`<p>Data fetching is where most App Router performance is won or lost. A single sequential await chain can double your TTFB; missing Suspense boundaries block the entire page; fetching the same user in five components can mean five queries without memoisation. Interviewers ask how you'd fetch data, avoid waterfalls, and when you'd still fetch on the client.</p>`,
model:`<p>Fetching on the server is <b>ordering ingredients from the warehouse next door</b> instead of making each customer drive to it. Start all orders at once (parallel), serve dishes as they're ready (streaming), and don't order the same ingredient twice for the same meal (memoisation).</p>`,
pitfalls:[['Waterfalls through nesting','A parent awaits, then renders a child that awaits, and so on. Hoist and parallelise, or let siblings stream independently.'],['Fetching your own route handlers from Server Components','Calling /api/... from the server adds an HTTP hop. Call the data function directly.'],['One huge Suspense boundary','The slowest query blocks everything inside it. Use several granular boundaries.'],['Using useEffect for initial data in the App Router','It adds a client round trip and a loading flash. Fetch on the server and pass the data down.']],
iq:[['How do you fetch data in the App Router?',`<p>In async Server Components, directly (ORM, SDK or fetch), close to where it's used. Request memoisation deduplicates identical fetches within a render; React.cache does the same for other functions. Parallelise with Promise.all, stream slow parts with Suspense, and use client-side libraries only for interaction-driven data.</p>`],['What is a request waterfall and how do you avoid it?',`<p>Requests that run one after another because each waits for the previous: sequential awaits, or nested components that each await before rendering their children. Avoid them by starting independent requests together (Promise.all, or initiating promises early and awaiting later), preloading, moving fetches up a level, and using parallel Suspense boundaries.</p>`],['What does React.cache do?',`<p>It memoises a function's result per server request: calling getUser(1) in several Server Components during one render runs the query once. It's request-scoped, not a persistent cache, so it doesn't serve stale data across users or requests.</p>`],['When should you still fetch on the client?',`<p>Data that depends on interaction after the initial render (typeahead, filters without navigation, infinite scroll), real-time or polling data, user-specific data on otherwise static pages, and widgets that must stay interactive while refetching. TanStack Query handles caching, retries and background refresh there.</p>`]],
take:['Fetch in async Server Components, near where data is used.','Identical fetches are deduplicated per request; use React.cache for other functions.','Parallelise independent requests; stream slow ones with Suspense.','Call data functions directly on the server, not your own API routes.','Client fetching is for interaction-driven and real-time data.'],
check:[{q:`Two components call getUser(1) wrapped in React.cache during one request. Queries run:`,o:['2','1','0','Depends on revalidate'],a:1,e:`React.cache deduplicates per request.`},{q:`Best way to show a fast header while slow recommendations load?`,o:['Await both at the top','Wrap the recommendations component in Suspense','useEffect fetch','A loading.tsx for the whole app'],a:1,e:`Its own Suspense boundary lets the rest stream first.`}],
cards:[['Request memoisation','Identical fetches in one render run once.'],['Fix sequential awaits','Promise.all, or start promises early and await later.'],['Pass data lazily to a client','Pass a promise; read it with use() inside Suspense.'],['When to fetch on the client','Interaction-driven, real-time or polling data.']]},

{id:'nx-cache',h:'Caching and revalidation',
body:`<div class="tbl"><table><thead><tr><th>Layer</th><th>What and where</th><th>Lifetime</th><th>Invalidate with</th></tr></thead><tbody>
<tr><td>Request memoisation</td><td>Identical fetch / React.cache calls, server</td><td>One request</td><td>Automatic</td></tr>
<tr><td>Data Cache</td><td>fetch results or <code>"use cache"</code> functions, server, persistent</td><td>Until revalidated</td><td><code>revalidateTag</code>, <code>revalidatePath</code>, time-based revalidate</td></tr>
<tr><td>Full Route Cache</td><td>Rendered HTML and RSC payload of static routes, server</td><td>Until revalidated or redeployed</td><td>Revalidating its data</td></tr>
<tr><td>Router Cache</td><td>RSC payloads of visited and prefetched routes, browser memory</td><td>The session (configurable stale times)</td><td><code>router.refresh()</code>, Server Actions that revalidate, cookies set in actions</td></tr>
</tbody></table></div>
<pre><code>// Opting in to caching a fetch with a tag (Next 15+ fetch is uncached by default)
const products = await fetch(api + '/products', { next: { revalidate: 3600, tags: ['products'] } }).then(r =&gt; r.json());

// Caching a whole function or component with the "use cache" directive
async function getCategory(slug) {
  'use cache';
  cacheLife('hours');
  cacheTag('category-' + slug);
  return db.category.find(slug);
}

// After a mutation, in a Server Action
'use server';
export async function updateProduct(form) {
  await db.product.update(/* … */);
  updateTag('products');              // Next 16+: expire now, so the user sees the change
  revalidatePath('/products');        // or by path
}</code></pre>
<ul>
<li><b>Cache Components</b> (<code>cacheComponents: true</code>) is the recommended model since Next 16.4: nothing is cached unless you write <code>'use cache'</code>. It has its own lesson. The table above still explains where copies live.</li>
<li><b>After a write:</b> <code>updateTag(tag)</code> in a Server Action shows the new value at once. <code>revalidateTag(tag, 'max')</code> serves the old value while it refreshes, and suits webhooks. Since Next 16, calling <code>revalidateTag</code> with one argument is deprecated.</li>
<li><b>Defaults changed:</b> in Next 14, fetch was cached by default; from Next 15 it is <b>not</b>, and GET route handlers aren't cached by default either. Always check the version before reasoning about stale data.</li>
<li><b>Time-based vs on-demand:</b> time-based revalidation bounds staleness (fine for catalogues); on-demand revalidation via tags or paths gives immediate freshness after known changes (CMS webhooks, admin edits).</li>
<li><b>Tag granularity:</b> tag by entity (<code>product-42</code>) and by collection (<code>products</code>) so you can invalidate precisely.</li>
<li><b>Never cache personalised data in shared caches</b> without the user's identity in the key. Prefer dynamic rendering or client fetching for per-user data.</li>
<li><b>Debugging stale data:</b> check, in order, the browser HTTP cache, the Router Cache (try a hard refresh), the Data Cache (logging, tags), the Full Route Cache (is the route static in the build output?), and any CDN in front.</li>
</ul>`,
why:`<p>Caching is the most confusing part of the App Router and the most common source of "my data won't update" bugs. Interviewers at companies using Next.js ask how the caches interact, how to revalidate after a mutation, and how the defaults changed across versions.</p>`,
model:`<p>Picture <b>four sticky notes</b> holding a copy of the answer: one on the cashier's hand for this order only (memoisation), one on the kitchen board (Data Cache), a pre-printed menu card (Full Route Cache), and one in the customer's pocket (Router Cache). Updating the recipe means peeling off the right notes, by tag or by page, or customers keep reading old copies.</p>`,
pitfalls:[['Assuming fetch is cached','From Next 15, fetch isn’t cached by default. Opt in explicitly.'],['Revalidating the wrong thing','revalidatePath("/products") doesn’t refresh /products/[id] pages unless you target them, or use the "layout" type, or tags.'],['Stale client navigation','The Router Cache can show old payloads on back navigation; mutations should go through Server Actions that revalidate, or call router.refresh().'],['Caching per-user data','A cached function without user-specific keys can serve one user’s data to another.']],
iq:[['Explain the caching layers in the App Router.',`<p>Request memoisation (dedupes identical calls within one render), the Data Cache (persistent server cache for fetch results or "use cache" functions, revalidated by time or tags), the Full Route Cache (prerendered HTML and RSC payloads for static routes) and the client Router Cache (RSC payloads of visited and prefetched routes for instant navigation). Revalidating data also invalidates the routes built from it.</p>`],['How do you update the UI after a mutation?',`<p>Perform the mutation in a Server Action or route handler, then refresh the affected data: updateTag in a Server Action when the user must see their change at once, revalidateTag(tag, "max") when slightly old data is fine, or revalidatePath for one route. When called in a Server Action, Next returns the updated RSC payload with the response, so the UI refreshes. For optimistic UI, combine with useOptimistic. In client-only flows, invalidate your TanStack Query cache.</p>`],['Time-based vs on-demand revalidation?',`<p>Time-based (revalidate: N) refreshes in the background at most every N seconds: simple, bounded staleness, no coupling to writers. On-demand (tags or paths) refreshes immediately when you know data changed, triggered by admin actions or CMS webhooks. Many apps use a long time-based fallback plus on-demand tags.</p>`],['How did caching defaults change in Next 15?',`<p>fetch requests, GET route handlers and the client Router Cache for page segments became uncached (or zero stale time) by default; you opt in with cache: "force-cache", next.revalidate, "use cache" and stale-time configuration. The change reduced surprise staleness at the cost of explicit opt-in for performance.</p>`]],
take:['Four layers: request memoisation, Data Cache, Full Route Cache, Router Cache.','Next 15+ fetch is uncached by default; opt in deliberately.','Tag data by entity and collection; revalidate tags after mutations.','Server Actions that revalidate refresh the client too.','Never share caches of personalised data without the user in the key.'],
check:[{q:`Which invalidates all data tagged "products"?`,o:['router.refresh()','updateTag("products")','redirect("/products")','export const dynamic = "force-static"'],a:1,e:`Tags let you invalidate precisely after a mutation. Outside Server Actions, use revalidateTag("products", "max").`},{q:`Which cache lives in the browser?`,o:['Data Cache','Full Route Cache','Router Cache','Request memoisation'],a:2,e:`The Router Cache holds RSC payloads in client memory.`}],
cards:[['Four Next.js caches','Request memoisation, Data Cache, Full Route Cache, Router Cache.'],['Opt a fetch into caching','cache: "force-cache" or next: { revalidate, tags }'],['Directive to cache a function','"use cache" (with cacheLife and cacheTag)'],['Client-side refresh','router.refresh()']]},

{id:'nx-actions',h:'Server Actions and mutations',
body:`<pre><code>// app/todos/actions.ts
'use server';
import { z } from 'zod';
const Todo = z.object({ title: z.string().min(1).max(200) });

export async function addTodo(prevState, formData) {
  const session = await auth();                       // 1. authenticate
  if (!session) return { error: 'Please sign in' };
  const parsed = Todo.safeParse({ title: formData.get('title') });  // 2. validate
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.todo.create({ data: { ...parsed.data, userId: session.user.id } });  // 3. authorise by owner
  revalidatePath('/todos');                           // 4. refresh data
  return { error: null };
}

// app/todos/form.tsx
'use client';
export function AddTodo() {
  const [state, action, pending] = useActionState(addTodo, { error: null });
  return (&lt;form action={action}&gt;
    &lt;input name="title" aria-describedby="err" /&gt;
    &lt;button disabled={pending}&gt;{pending ? 'Adding…' : 'Add'}&lt;/button&gt;
    {state.error &amp;&amp; &lt;p id="err" role="alert"&gt;{state.error}&lt;/p&gt;}
  &lt;/form&gt;);
}</code></pre>
<ul>
<li>A Server Action is an async function marked <code>"use server"</code> that the client can call. Next turns each one into a <b>POST endpoint</b> with an unguessable ID.</li>
<li><b>Progressive enhancement:</b> a <code>&lt;form action={serverAction}&gt;</code> works before JavaScript loads when rendered from a Server Component.</li>
<li>Actions can also be called from event handlers and <code>startTransition</code>, and passed as props to Client Components.</li>
<li>Pair with <code>useActionState</code> (result and pending), <code>useFormStatus</code> (pending inside a submit button component) and <code>useOptimistic</code> (instant UI).</li>
<li><b>Security:</b> every action is a public endpoint. Authenticate and authorise inside it, validate input with a schema, and never trust hidden form fields. Closed-over variables are encrypted, but don't put secrets in them.</li>
<li><b>Server Actions vs route handlers:</b> actions suit mutations from your own UI (forms, buttons). Route handlers suit public APIs, webhooks, third-party callers, file streaming and non-POST methods.</li>
<li>Actions run sequentially per client and are designed for mutations, not for fetching data.</li>
</ul>`,
why:`<p>Server Actions remove a lot of boilerplate (API route, fetch call, loading state, cache invalidation), but they also add an attack surface. Interviewers ask how they work, how to make them secure, and when to use a route handler instead.</p>`,
model:`<p>A Server Action is a <b>remote control button</b> wired to a function on the server. Pressing it sends a signal (POST) with the form contents; the server does the work, updates its notes (revalidation), and sends back the refreshed screen. Anyone who finds the button's frequency can press it, so the server must check who's pressing and what they sent.</p>`,
pitfalls:[['No auth check inside the action','Hiding a button in the UI doesn’t protect the endpoint; anyone can POST to it.'],['Trusting client-sent IDs','Check that the record belongs to the signed-in user before updating or deleting it.'],['Using actions to fetch data','Actions run sequentially and aren’t cached; fetch data in Server Components instead.'],['Forgetting revalidation','The mutation succeeds but the page shows old data until it’s revalidated.']],
iq:[['What are Server Actions and how do they work?',`<p>Async functions marked "use server" that run on the server but can be invoked from the client: as a form action, from an event handler, or passed as a prop. Next compiles each into a POST endpoint referenced by an ID; calling it serialises the arguments (or FormData), runs the function, and returns the serialisable result plus any updated RSC payload from revalidation.</p>`],['How do you secure a Server Action?',`<p>Treat it as a public API endpoint: authenticate the session, authorise the specific operation (does this user own this record?), validate and sanitise input with a schema, rate-limit sensitive actions, return generic errors, and avoid closing over secrets. Next adds origin checks against CSRF and encrypts closures, but authorisation is your job.</p>`],['Server Action or route handler: how do you choose?',`<p>Server Actions for mutations triggered by your own Next.js UI: forms, buttons, optimistic updates with revalidation. Route handlers for endpoints consumed by others (mobile apps, webhooks, third parties), for GET APIs, for streaming or file responses, and for full control over HTTP methods, headers and status codes.</p>`],['How do you show pending state and errors for a form using a Server Action?',`<p>useActionState(action, initialState) returns [state, formAction, isPending]; the action returns errors in its state. useFormStatus inside a child component of the form gives pending for a submit button. useOptimistic shows the expected result immediately and reverts if the action fails.</p>`]],
take:['Server Actions are POST endpoints created from "use server" functions.','Authenticate, authorise and validate inside every action.','Forms with actions work before JS loads.','Revalidate after mutations so the UI updates.','Route handlers are for public APIs, webhooks and non-mutation endpoints.'],
check:[{q:`Is a Server Action callable by anyone who finds its ID?`,o:['No, it’s private','Yes, it’s effectively a public POST endpoint','Only from the same component','Only in development'],a:1,e:`Always authenticate and authorise inside the action.`},{q:`Which hook gives a form action’s returned state and pending flag?`,o:['useFormStatus','useActionState','useOptimistic','useTransition'],a:1,e:`useActionState returns [state, formAction, isPending].`}],
cards:[['What does "use server" do?','Marks functions callable from the client as Server Actions.'],['Three hooks around actions','useActionState, useFormStatus, useOptimistic'],['Security checklist for actions','Authenticate, authorise, validate, revalidate.'],['When to use a route handler instead','Public APIs, webhooks, GET endpoints, streaming.']]},

{id:'nx-handlers',h:'Route handlers and proxy (formerly middleware)',
body:`<pre><code>// app/api/products/route.ts
import { NextResponse } from 'next/server';
export async function GET(request) {
  const q = request.nextUrl.searchParams.get('q') ?? '';
  const items = await db.product.search(q);
  return NextResponse.json(items, { headers: { 'Cache-Control': 's-maxage=60' } });
}
export async function POST(request) {
  const body = await request.json();
  /* validate, authenticate, create */
  return NextResponse.json({ id: 1 }, { status: 201 });
}

// proxy.ts (middleware.ts before Next 16): runs before routes are matched
import { NextResponse } from 'next/server';
export function proxy(req) {              // was: export function middleware
  const session = req.cookies.get('session');
  if (!session &amp;&amp; req.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login?next=' + req.nextUrl.pathname, req.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ['/dashboard/:path*'] };</code></pre>
<ul>
<li><b>Route handlers</b> use the Web Request and Response APIs. Export a function per HTTP method. Dynamic segments work the same as pages (<code>app/api/users/[id]/route.ts</code>). A <code>route.ts</code> can't share a folder with a <code>page.tsx</code>.</li>
<li>Use them for webhooks (Stripe, CMS), public or mobile APIs, OAuth callbacks, file downloads and streaming (Server-Sent Events, AI responses), and proxying third-party APIs to hide keys.</li>
<li><b>CORS:</b> set <code>Access-Control-Allow-*</code> headers yourself and handle <code>OPTIONS</code> preflight when other origins call your handlers.</li>
<li><b>Proxy</b> (called <b>middleware</b> before Next 16) runs on the Node.js runtime before every matching request: auth redirects, locale detection and rewrites, A/B test bucketing, bot protection, adding security headers, rewriting to multi-tenant subdomains.</li>
<li>Keep it fast and lightweight: it runs on every matched request. Use <code>matcher</code> to exclude static files and images. Do <b>optimistic</b> checks there (is there a session cookie?) and real authorisation close to the data.</li>
</ul>`,
why:`<p>Most real Next.js apps need endpoints for webhooks, mobile clients or third parties, and a request-level hook for auth redirects and i18n. Interviewers ask how route handlers differ from Pages Router API routes, what middleware should and shouldn't do, and how you'd protect routes.</p>`,
model:`<p>Middleware is the <b>security guard at the building entrance</b>: quick checks on everyone (badge present? which floor?) and directions to the right lift. Route handlers are <b>service counters</b> inside the building for people who need a specific transaction. The guard shouldn't do the bank teller's job of checking account balances.</p>`,
pitfalls:[['Heavy work in middleware','Database queries or large libraries on every request add latency to every page.'],['Relying only on middleware for auth','Matchers can miss routes and Server Actions can be called directly. Check authorisation in the data layer too.'],['Forgetting to exclude assets','A broad matcher runs middleware for every image and JS chunk.'],['Unvalidated webhooks','Verify signatures (such as Stripe-Signature) before trusting webhook payloads.']],
iq:[['What are route handlers and how do they differ from API routes in the Pages Router?',`<p>Route handlers (app/**/route.ts) export functions per HTTP method and use the standard Web Request and Response APIs, with NextResponse helpers. Pages Router API routes (pages/api) use a Node-style (req, res) handler. Route handlers support streaming, Web standards, and caching through a cached helper function.</p>`],['What should and shouldn’t go in proxy (middleware)?',`<p>Should: fast request-level logic such as redirects for unauthenticated users (based on cookie presence), locale and tenant rewrites, A/B bucketing, headers, bot filtering. Shouldn't: heavy data fetching, full authorisation decisions, or anything that slows every request. It isn't a replacement for checks in Server Components, actions and handlers.</p>`],['How would you protect a dashboard section?',`<p>Layered: the proxy redirects requests without a session cookie to login (fast and optimistic); a data access layer verifies the session and permissions for every query and mutation; Server Actions and route handlers re-check authorisation; the UI hides controls the user can't use. Never rely on one layer alone.</p>`],['How do you stream a response from a route handler?',`<p>Return a Response with a ReadableStream body (and headers like Content-Type: text/event-stream for SSE). Write chunks as they're produced, for example tokens from an AI model, and close the stream when done. Clients read with EventSource or a fetch body reader.</p>`]],
take:['Route handlers: Web Request and Response, one export per HTTP method.','Use them for webhooks, public APIs, streaming and proxies.','Middleware (proxy) runs before routing; keep it fast and scoped with matcher.','Middleware auth is optimistic; real authorisation lives near the data.','Verify webhook signatures; handle CORS explicitly.'],
check:[{q:`Where is the best place to verify a user can edit order 42?`,o:['Middleware only','In the Server Action or data layer that performs the edit','In the button’s onClick','In next.config'],a:1,e:`Authorisation belongs next to the data operation.`},{q:`Can app/blog/route.ts and app/blog/page.tsx coexist?`,o:['Yes','No','Only in development','Only with a route group'],a:1,e:`A segment is either a page or a route handler.`}],
cards:[['Route handler file','route.ts exporting GET, POST, etc.'],['Middleware is renamed to…','proxy.ts in Next 16'],['Limit middleware scope with','config.matcher'],['Webhook rule','Verify the signature before trusting the payload.']]},

{id:'nx-auth',h:'Authentication and authorisation',
body:`<ul>
<li><b>Sessions:</b> store a session ID or a signed, encrypted token in an <b>httpOnly, Secure, SameSite</b> cookie. Read it on the server with <code>cookies()</code>. Libraries: Auth.js (NextAuth), Clerk, Supabase Auth, Better Auth, Lucia-style DIY with a database.</li>
<li><b>Stateless vs database sessions:</b> stateless JWT cookies avoid a lookup per request but are hard to revoke; database sessions can be revoked instantly at the cost of a query (cache it per request with React.cache).</li>
<li><b>Data Access Layer (DAL):</b> centralise auth checks in server-only functions that every data read and write goes through.</li>
</ul>
<pre><code>// lib/dal.ts
import 'server-only';
import { cache } from 'react';
export const verifySession = cache(async () =&gt; {
  const token = (await cookies()).get('session')?.value;
  const session = token ? await decrypt(token) : null;
  if (!session) redirect('/login');
  return session;                       // { userId, role }
});
export async function getInvoices() {
  const { userId } = await verifySession();
  return db.invoice.findMany({ where: { userId } });   // authorised by owner
}</code></pre>
<ul>
<li><b>Why not only in a layout?</b> Layouts don't re-render on navigation between their children, and Server Actions and route handlers can be called without rendering the layout at all. Checks must happen where data is accessed.</li>
<li><b>Role-based access:</b> check roles in the DAL and in actions; hide UI as a convenience, never as protection.</li>
<li><b>OAuth flows</b> (Google, GitHub) use the Authorization Code flow with PKCE through the auth library's route handlers; tokens stay on the server.</li>
<li><b>Logout</b> deletes the cookie, invalidates the database session, and clears client caches (Router Cache via refresh or redirect, TanStack Query cache, stores).</li>
</ul>`,
why:`<p>Authentication mistakes in Next.js are common and serious: checking auth only in middleware or layouts, leaking user data through cached pages, or unprotected Server Actions. Interviews for full-stack React roles almost always include "how would you implement auth in Next.js?"</p>`,
model:`<p>Authentication is <b>checking the ID card at the door</b>; authorisation is <b>checking the ticket at every room</b>. In Next.js there are many side doors (Server Actions, route handlers, direct navigation), so the reliable place to check tickets is the vault itself: the data access layer.</p>`,
pitfalls:[['Auth check only in middleware or layout','Server Actions and handlers can be called directly; layouts don’t re-run on child navigation.'],['Tokens in localStorage','Readable by any XSS. Use httpOnly cookies.'],['Caching authenticated pages','A static or shared-cached page can serve one user’s data to others. Personalised routes must be dynamic or fetched client-side.'],['Trusting the role sent by the client','Roles come from the server session, never from a hidden field or a URL parameter.']],
iq:[['How would you implement authentication in a Next.js App Router app?',`<p>Use an auth library or custom sessions stored in httpOnly, Secure, SameSite cookies. Middleware or proxy does an optimistic redirect when no session cookie is present. A server-only data access layer verifies the session (cached per request) and enforces ownership and roles on every query and mutation. Server Actions and route handlers call the DAL. Logout clears the session and client caches.</p>`],['Stateless JWT sessions vs database sessions?',`<p>JWT sessions (signed or encrypted cookies) need no database lookup and scale easily, but revocation before expiry needs extra machinery, and the cookie size grows with claims. Database sessions store an ID in the cookie and the session server-side: easy revocation and device lists, but a lookup per request (cache it). Many apps use short-lived JWTs with refresh, or DB sessions with caching.</p>`],['Why is checking auth in a layout not enough?',`<p>Layouts persist across navigation and don't re-render for every child route, and Server Actions and route handlers bypass layouts entirely. An attacker can call an action or handler directly. Checks must be performed in the code that reads or writes the data.</p>`],['How do you handle authorisation for different roles?',`<p>Store the role in the server session, check it in the DAL or a policy function (can(user, "invoice:delete", invoice)), enforce it in actions and handlers, and use it to hide UI elements. Test the policies separately and log denied attempts.</p>`]],
take:['Sessions in httpOnly, Secure, SameSite cookies.','Middleware checks are optimistic; the data access layer enforces.','Every Server Action and route handler authenticates and authorises.','Personalised pages must not be statically or shared-cached.','Logout clears the session and every client cache.'],
check:[{q:`Where should "user owns this invoice" be enforced?`,o:['In the UI','In middleware','In the data access layer or action that reads or writes it','In the layout'],a:2,e:`Enforce authorisation next to the data operation.`},{q:`Main drawback of stateless JWT sessions?`,o:['Slow','Hard to revoke before expiry','Can’t store a user ID','Not supported by Next.js'],a:1,e:`Revocation needs a denylist or short lifetimes with refresh.`}],
cards:[['Session cookie flags','httpOnly, Secure, SameSite'],['What is a DAL?','A server-only data access layer that checks auth for every read and write.'],['Why not auth in layouts only?','Layouts don’t re-run per child navigation; actions bypass them.'],['JWT vs DB sessions trade-off','JWT: no lookup, hard to revoke. DB: revocable, needs a lookup.']]},

{id:'nx-perf',h:'Optimisation, metadata and SEO',
body:`<div class="tbl"><table><thead><tr><th>Feature</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>next/image</code></td><td>Responsive <code>srcset</code> and <code>sizes</code>, AVIF/WebP conversion, lazy loading, width and height to prevent CLS, <code>preload</code> (named <code>priority</code> before Next 16) for the LCP image, placeholder blur</td></tr>
<tr><td><code>next/font</code></td><td>Self-hosts Google or local fonts at build time (no extra connection), adds <code>size-adjust</code> fallbacks so the swap causes no layout shift</td></tr>
<tr><td><code>next/script</code></td><td>Loading strategies for third-party scripts: <code>beforeInteractive</code>, <code>afterInteractive</code>, <code>lazyOnload</code>, <code>worker</code> (experimental)</td></tr>
<tr><td><code>next/dynamic</code></td><td>Lazy-load Client Components; <code>ssr: false</code> for browser-only widgets</td></tr>
<tr><td><code>&lt;Link&gt;</code> prefetching</td><td>Prefetches routes in the viewport for near-instant navigation</td></tr>
</tbody></table></div>
<pre><code>// Static and dynamic metadata
export const metadata = { title: { default: 'Stride', template: '%s · Stride' }, description: '…' };
export async function generateMetadata({ params }) {
  const p = await getProduct((await params).id);
  return { title: p.name, description: p.summary, alternates: { canonical: '/products/' + p.id },
           openGraph: { images: [p.image] } };
}
// app/sitemap.ts, app/robots.ts and app/opengraph-image.tsx generate those files from code</code></pre>
<ul>
<li><b>Bundle size:</b> analyse with <code>@next/bundle-analyzer</code>; keep heavy libraries in Server Components (they cost zero client JS); use <code>optimizePackageImports</code> for icon and utility libraries with barrel files.</li>
<li><b>Core Web Vitals:</b> report field data with <code>useReportWebVitals</code> or the web-vitals library. LCP: prioritise the hero image, stream, use static where possible. INP: smaller client components, transitions, fewer hydration costs. CLS: next/image and next/font.</li>
<li><b>Structured data:</b> render JSON-LD with a script tag in the page.</li>
</ul>`,
why:`<p>A main reason teams choose Next.js is performance and SEO, but those benefits only appear when the built-in optimisations are used correctly. Interviewers ask how next/image works, how to set per-page metadata, and how you'd improve Core Web Vitals in a Next app.</p>`,
model:`<p>The optimisation components are <b>pre-tuned car parts</b>: you could hand-build responsive images, font fallbacks and script loading, but Next gives you parts already tuned for Core Web Vitals. Your job is to choose the right setting for each (loading, strategy, sizes).</p>`,
pitfalls:[['Missing sizes on fill images','Without sizes, next/image assumes 100vw and over-downloads.'],['Preloading many images','Preloading everything helps nothing. Choose only the LCP image.'],['Analytics in the head','Use next/script with afterInteractive or lazyOnload; never synchronous scripts in the root layout.'],['Client-side only metadata','Titles set with useEffect aren’t seen by crawlers. Use the metadata API.']],
iq:[['How does next/image improve performance?',`<p>It generates responsive srcsets with an image optimiser (resizing and AVIF/WebP), lazy-loads by default, requires dimensions or fill with sizes to avoid CLS, lets you preload the LCP image (the preload prop, called priority before Next 16, or loading="eager" with fetchPriority="high"), and offers blur placeholders. Remote images must be allowed in next.config for security.</p>`],['How do you set SEO metadata in the App Router?',`<p>Export a static metadata object or an async generateMetadata function from layouts and pages. They merge down the tree (title templates), support Open Graph, Twitter, canonical and robots tags, and are rendered on the server. sitemap.ts, robots.ts and opengraph-image.tsx generate those files.</p>`],['How would you reduce client-side JavaScript in a Next.js app?',`<p>Keep components on the server by default and push "use client" to leaves; move heavy libraries (markdown, date, syntax highlighting) into Server Components; lazy-load rarely used client widgets with next/dynamic; analyse bundles; optimise barrel imports; replace heavy dependencies; and defer third-party scripts.</p>`],['How does next/font prevent layout shift?',`<p>It downloads and self-hosts the font at build time, serves it from your domain with preload, and generates a fallback @font-face with size-adjust and ascent/descent overrides that match the web font's metrics, so swapping fonts doesn't move content.</p>`]],
take:['next/image: responsive, modern formats, lazy, preload for LCP, sizes for fill.','next/font: self-hosted with metric-matched fallbacks, no CLS.','next/script strategies keep third parties off the critical path.','Use the metadata API for SEO; generate sitemap and robots from code.','Keep heavy work in Server Components to shrink client JS.'],
check:[{q:`Which image should be preloaded?`,o:['All above-the-fold images','Only the LCP image','None','Thumbnails'],a:1,e:`Preloading competes with other early requests, so use it sparingly.`},{q:`Best next/script strategy for a chat widget?`,o:['beforeInteractive','afterInteractive','lazyOnload','Inline in head'],a:2,e:`Load non-critical third parties during idle time.`}],
cards:[['next/image for LCP','preload (or loading="eager" with fetchPriority="high") on the hero image only.'],['Per-page dynamic metadata','export async function generateMetadata()'],['next/font CLS fix','Metric-matched fallback fonts with size-adjust.'],['Bundle analysis tool','@next/bundle-analyzer']]},

{id:'nx-deploy',h:'Deployment, runtimes and configuration',
body:`<ul>
<li><b>Runtimes:</b> the <b>Node.js runtime</b> (default) supports all Node APIs and npm packages; the <b>Edge runtime</b> runs a limited Web-standard API with fast cold starts. Next.js has since <b>deprecated the Edge runtime</b>: <code>proxy.ts</code> runs on Node.js, and Cache Components doesn't support Edge. You'll still meet <code>export const runtime = 'edge'</code> in older projects.</li>
<li><b>Hosting options:</b> Vercel (zero config, ISR and image optimisation built in); self-hosting with <code>next start</code> on a Node server; <code>output: 'standalone'</code> for small Docker images; <code>output: 'export'</code> for a fully static site (no server features); platform adapters for AWS, Cloudflare and Netlify.</li>
<li><b>Self-hosting details:</b> ISR and the Data Cache use the file system by default. With multiple instances, configure a shared cache handler (such as Redis) so instances don't serve different versions. Put a CDN in front and respect the Cache-Control headers Next sets.</li>
<li><b>Environment variables:</b> <code>.env.local</code> for secrets (never committed); <code>NEXT_PUBLIC_</code> variables are inlined at build time, so changing them needs a rebuild; server variables are read at runtime.</li>
<li><b>Observability:</b> <code>instrumentation.ts</code> registers OpenTelemetry, Sentry or Datadog at server start; <code>onRequestError</code> reports server errors; source maps are uploaded privately.</li>
<li><b>Build tooling:</b> Turbopack (Rust) is the default bundler in recent versions for dev and builds; webpack config customisations may need migrating.</li>
<li><b>Skew protection:</b> after a deploy, clients on the old version may request chunks that no longer exist. Keep previous assets available for a while, or use platform skew protection.</li>
</ul>
<pre><code># Dockerfile (standalone output)
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci &amp;&amp; npm run build
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
CMD ["node", "server.js"]</code></pre>`,
why:`<p>Leads are expected to own how the app runs in production: Docker images, CI/CD, runtime choice, environment configuration, observability and multi-instance caching. These come up in senior interviews and in real incidents ("users see different versions after deploy").</p>`,
model:`<p>Choosing where to run Next.js is like choosing <b>where to open a restaurant branch</b>: a managed food court (Vercel) handles utilities for you; your own building (self-hosted Node or Docker) gives control but you run the plumbing (shared caches, CDN, scaling); a food truck (Edge, now being retired) was quick to open but carried a limited kitchen.</p>`,
pitfalls:[['Starting new code on the Edge runtime','It’s deprecated, and fs, native modules and many SDKs never worked there. Use Node.js.'],['Changing NEXT_PUBLIC_ variables without a rebuild','They’re baked in at build time.'],['Multiple instances without a shared cache','Each instance regenerates ISR pages separately, serving inconsistent content.'],['Secrets in the repository','.env.local must be gitignored; use the platform’s secret manager.']],
iq:[['Node.js vs Edge runtime?',`<p>Node supports the full Node API and npm ecosystem with traditional cold starts; it's right for most routes, databases and heavy SDKs. Edge supports a subset of Web APIs, runs in many regions with very fast starts, and suits lightweight middleware, redirects, geolocation and simple personalisation. Data usually lives in one region, so Edge isn't automatically faster if it calls a distant database. For new code the answer is Node.js: the Edge runtime is deprecated in Next.js 16.</p>`],['How would you self-host Next.js in Docker for production?',`<p>Build with output: "standalone" in a multi-stage Dockerfile, copy the standalone server, static assets and public folder, run node server.js behind a reverse proxy or load balancer with a CDN, configure a shared cache handler for ISR across instances, set environment variables per environment, add health checks and instrumentation, and handle graceful shutdown.</p>`],['What problems appear right after a deploy and how do you handle them?',`<p>Version skew: old clients request removed chunks (ChunkLoadError) or call Server Actions whose IDs changed. Mitigate by keeping old assets for a period, platform skew protection, reloading once on chunk errors, and stable action IDs where supported. Also cache invalidation at the CDN for HTML.</p>`],['How are environment variables handled?',`<p>Server-side variables are read from process.env at runtime on the server. NEXT_PUBLIC_ variables are inlined into client bundles at build time, so they're public and need a rebuild to change. Use .env.local for local secrets, a secrets manager in CI and production, and validate configuration at startup (for example with zod).</p>`]],
take:['Use the Node.js runtime; the Edge runtime is deprecated.','Standalone output for slim Docker images.','Multi-instance self-hosting needs a shared cache handler.','NEXT_PUBLIC_ values are public and fixed at build time.','Plan for version skew after deploys.'],
check:[{q:`Which output mode removes all server features?`,o:['standalone','export','default','edge'],a:1,e:`output: "export" produces a static site only.`},{q:`When do NEXT_PUBLIC_ variable changes take effect?`,o:['Immediately','After the next build','After a server restart only','Never'],a:1,e:`They’re inlined into client bundles at build time.`}],
cards:[['Slim Docker output','output: "standalone"'],['Static-only output','output: "export"'],['Where observability is set up','instrumentation.ts'],['Self-hosted ISR across instances','Configure a shared cache handler, such as Redis.']]},

{id:'nx-pages',h:'Pages Router essentials',
body:`<p>Many production apps still run on the Pages Router, and interviews often ask about it.</p>
<div class="tbl"><table><thead><tr><th>Function</th><th>Runs</th><th>Use for</th></tr></thead><tbody>
<tr><td><code>getStaticProps</code></td><td>At build time (and on revalidation)</td><td>Static pages; return <code>revalidate: N</code> for ISR; <code>notFound</code> or <code>redirect</code></td></tr>
<tr><td><code>getStaticPaths</code></td><td>At build time</td><td>Which dynamic paths to prebuild; <code>fallback: false | true | 'blocking'</code></td></tr>
<tr><td><code>getServerSideProps</code></td><td>On every request</td><td>Per-request data, access to req, res and cookies</td></tr>
<tr><td><code>pages/api/*</code></td><td>Per request</td><td>API routes with (req, res) handlers</td></tr>
</tbody></table></div>
<pre><code>// pages/products/[id].tsx
export async function getStaticPaths() {
  const ids = await getPopularProductIds();
  return { paths: ids.map(id =&gt; ({ params: { id } })), fallback: 'blocking' };
}
export async function getStaticProps({ params }) {
  const product = await getProduct(params.id);
  if (!product) return { notFound: true };
  return { props: { product }, revalidate: 60 };   // ISR
}
export default function Product({ product }) { return &lt;h1&gt;{product.name}&lt;/h1&gt;; }</code></pre>
<ul>
<li><b>fallback modes:</b> <code>false</code> returns 404 for unlisted paths; <code>true</code> serves a fallback UI immediately (check <code>router.isFallback</code>) then fills in; <code>'blocking'</code> server-renders on first request like SSR, then caches.</li>
<li><b>_app.tsx</b> wraps every page (global layout, providers, global CSS); <b>_document.tsx</b> customises the html and body markup (server-only, no event handlers).</li>
<li><b>Client data:</b> pages are Client Components; use SWR or TanStack Query for client fetching. <code>next/router</code> provides <code>useRouter</code> with query, push and events.</li>
<li><b>Migration to the App Router</b> can be incremental: both directories can coexist, and routes move one at a time. getServerSideProps becomes an async Server Component; getStaticProps with revalidate becomes cached fetches with revalidate; _app becomes the root layout plus a providers component.</li>
</ul>`,
why:`<p>Plenty of companies maintain large Pages Router codebases, and interviewers ask getStaticProps vs getServerSideProps, fallback modes and migration strategies to see whether you can work with existing systems, not only greenfield ones.</p>`,
model:`<p>The Pages Router is a <b>per-page recipe card</b>: each page file says up front how its data is prepared (at build, on a schedule, or per order). The App Router moved that decision into each component, so preparation can happen at any level of the tree.</p>`,
pitfalls:[['Heavy getServerSideProps on every page','Turns everything into per-request rendering and slows TTFB. Prefer static generation with ISR where possible.'],['fallback: true without a fallback UI','Users see a broken page with undefined props. Check router.isFallback.'],['Large props payloads','Everything returned in props is serialised into the HTML as __NEXT_DATA__, inflating the page.'],['Event handlers in _document','_document only renders on the server; interactive logic belongs in _app or pages.']],
iq:[['getStaticProps vs getServerSideProps?',`<p>getStaticProps runs at build time (and during ISR revalidation); the output is cached HTML and JSON: fast and cheap, potentially stale. getServerSideProps runs on every request with access to cookies and headers: fresh and personalised, but slower and more expensive. Choose static with revalidate unless you need request data.</p>`],['Explain getStaticPaths fallback options.',`<p>false: only prebuilt paths exist, others are 404. true: unbuilt paths serve a fallback version of the page immediately (router.isFallback), then the data loads and the page is cached. "blocking": unbuilt paths are server-rendered on first request (no fallback UI), then cached for later visitors.</p>`],['How would you migrate a Pages Router app to the App Router?',`<p>Incrementally: create app/ alongside pages/, move the root layout and providers first, migrate low-risk routes one at a time (getServerSideProps becomes an async Server Component; getStaticProps with revalidate becomes cached fetches; API routes become route handlers), replace next/router with next/navigation, convert interactive parts to Client Components, and test caching and SEO per route.</p>`]],
take:['getStaticProps: build time (plus revalidate for ISR).','getServerSideProps: every request.','getStaticPaths fallback: false, true or "blocking".','_app wraps pages; _document customises the HTML shell.','Pages and App Routers can coexist during migration.'],
check:[{q:`Which Pages Router function runs on every request?`,o:['getStaticProps','getStaticPaths','getServerSideProps','getInitialRoute'],a:2,e:`getServerSideProps renders per request.`},{q:`fallback: "blocking" means…`,o:['404 for new paths','Server-render the new path on first request, then cache it','Show a loading UI','Disable ISR'],a:1,e:`No fallback UI; the first request waits for SSR.`}],
cards:[['ISR in the Pages Router','Return revalidate: N from getStaticProps.'],['_app vs _document','_app: wraps pages on client and server. _document: server-only HTML shell.'],['fallback: true requires','A fallback UI using router.isFallback'],['Where Pages Router props end up','Serialised in __NEXT_DATA__ in the HTML.']]}
];
M.push({id:'nextjs',n:9,title:'Next.js',meta:'Routing, RSC, Cache Components, actions, security',lead:'The React framework most teams ship, up to date with Next.js 16: routing and layouts, rendering, Server and Client Components, caching with Cache Components, Server Actions, errors, security, testing and upgrades, with a worked build and a case study.',secs:NX.map(s=>Object.assign({k:''},s)),quiz:[
{q:'In the App Router, what makes a route dynamic?',o:['Using Link','Reading cookies() or headers()','Using next/image','Having a layout'],a:1,e:'Request-time APIs opt the route into per-request rendering.'},
{q:'From Next 15, fetch in a Server Component is…',o:['Cached forever','Uncached unless you opt in','Cached for 60s','Only cached in production'],a:1,e:'Opt in with cache: "force-cache", revalidate or "use cache".'},
{q:'A Client Component needs to show server-rendered content. How?',o:['Import the Server Component','Receive it as children from a Server Component','Fetch HTML in useEffect','Use getServerSideProps'],a:1,e:'Composition via props crosses the boundary.'},
{q:'Which is true about Server Actions?',o:['They’re private functions','They’re POST endpoints that must check auth themselves','They only work with JavaScript enabled','They’re for fetching data'],a:1,e:'Every action is publicly callable; authenticate and authorise inside.'},
{q:'layout.tsx vs template.tsx: which remounts on navigation?',o:['layout','template','both','neither'],a:1,e:'Templates create a new instance per navigation.'},
{q:'ISR with revalidate 60: the first request after expiry gets…',o:['A fresh render','The stale page while regeneration runs in the background','An error','A 304'],a:1,e:'Stale-while-revalidate semantics.'},
{q:'Where should "can this user delete this invoice?" be enforced?',o:['The proxy only','The data access layer or the action that deletes','The UI','next.config'],a:1,e:'Authorisation belongs next to the data operation.'},
{q:'Which runtime supports all npm packages and Node APIs?',o:['Edge','Node.js','Browser','Both equally'],a:1,e:'Edge supported a Web API subset only, and is now deprecated.'},
{q:'next/image with fill and no sizes will likely…',o:['Download too-large images','Fail to render','Load AVIF only','Disable lazy loading'],a:0,e:'Without sizes, the browser assumes 100vw.'},
{q:'getStaticPaths fallback: false returns what for an unlisted path?',o:['SSR','A fallback UI','404','The home page'],a:2,e:'Only prebuilt paths exist.'}]});
