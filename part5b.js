ADD.browser=[
['br-nav',{id:'br-net',h:'HTTP and the network layer',body:`
<div class="tbl"><table><thead><tr><th></th><th>HTTP/1.1</th><th>HTTP/2</th><th>HTTP/3</th></tr></thead><tbody>
<tr><td>Transport</td><td>TCP</td><td>TCP + TLS</td><td>QUIC over UDP</td></tr>
<tr><td>Parallel requests</td><td>about 6 connections per host</td><td>multiplexed streams on one connection</td><td>multiplexed, no head-of-line blocking at the transport</td></tr>
<tr><td>Headers</td><td>plain text, repeated</td><td>HPACK compression</td><td>QPACK</td></tr>
<tr><td>Packet loss</td><td>stalls that connection</td><td>stalls every stream (TCP HOL)</td><td>only the affected stream</td></tr>
</tbody></table></div>
<ul>
<li><b>Methods:</b> GET, HEAD, PUT and DELETE are <b>idempotent</b> (repeating them has the same effect); POST and PATCH aren't. GET and HEAD are <b>safe</b> (no side effects). Retries should only be automatic for idempotent requests, or use an <code>Idempotency-Key</code> header.</li>
<li><b>Status codes:</b> 200 OK, 201 Created, 204 No Content, 301/308 permanent redirect, 302/307 temporary (307 and 308 keep the method), 304 Not Modified, 400 Bad Request, 401 not authenticated, 403 authenticated but not allowed, 404, 409 Conflict, 422 validation failed, 429 rate limited (read <code>Retry-After</code>), 500, 502 bad gateway, 503 unavailable, 504 gateway timeout.</li>
<li><b>Compression:</b> Brotli (<code>br</code>) beats gzip by about 15–20% on text. <code>zstd</code> is arriving. Never compress images or video again; they're already compressed.</li>
<li><b>fetch details:</b> <code>signal</code> for aborting (<code>AbortSignal.timeout(5000)</code>), <code>keepalive: true</code> so analytics requests survive page unload (or use <code>navigator.sendBeacon</code>), <code>priority: 'high'</code>, <code>cache: 'no-store'</code>, and <code>response.body</code> as a readable stream. XHR is still the only way to get upload progress events.</li>
</ul>
<div class="tbl"><table><thead><tr><th>Real-time option</th><th>Direction</th><th>Use for</th></tr></thead><tbody>
<tr><td>Polling</td><td>client asks every N seconds</td><td>Simple dashboards; wasteful</td></tr>
<tr><td>Long polling</td><td>server holds the request until there's data</td><td>Fallback where nothing else works</td></tr>
<tr><td>Server-Sent Events</td><td>server to client over HTTP, auto-reconnect</td><td>Notifications, live feeds, LLM token streams</td></tr>
<tr><td>WebSocket</td><td>both ways, persistent</td><td>Chat, multiplayer, collaborative editing, trading</td></tr>
<tr><td>WebRTC</td><td>peer to peer</td><td>Video calls, P2P file transfer</td></tr>
</tbody></table></div>`}],
['br-render',{id:'br-perf',h:'Runtime performance and the frame budget',viz:'frame',body:`
<p>At 60 Hz the browser has <b>16.7 ms per frame</b> for JS, style, layout, paint and composite, and in practice only about 10 ms for your code. Go over and frames drop (jank). Block for over 50 ms and it's a <b>long task</b> that delays input (INP). On 120 Hz screens the budget is 8.3 ms.</p>
<ul>
<li><code>requestAnimationFrame(cb)</code> runs just before the next paint. Use it for visual updates and to batch DOM writes. It pauses in background tabs.</li>
<li><code>requestIdleCallback</code> runs low-priority work (analytics, prefetching) when the browser is idle.</li>
<li><b>Yielding:</b> split big loops into chunks, calling <code>await scheduler.yield()</code> (or <code>setTimeout(0)</code>) between them so input can be handled. React's concurrent rendering does this for you.</li>
<li><b>Web Workers</b> run JS on another thread with no DOM access, communicating through <code>postMessage</code> (structured clone, or <b>transferables</b> for zero-copy ArrayBuffers). Good for parsing big CSV or JSON, image processing, search indexing and crypto. Comlink makes them feel like async functions.</li>
<li><b>Virtualise long lists:</b> only render the rows in view. TanStack Virtual and react-window take 10,000 rows down to about 30 DOM nodes. AG Grid virtualises rows and columns.</li>
<li>DOM size: Lighthouse warns above about 1,400 nodes. Every node costs memory and style-recalculation time.</li>
<li><b>Profiling:</b> in the DevTools Performance panel, record with 4–6× CPU throttling (a mid-range Android phone). Long tasks show red corners; the flame chart shows the culprit. Look for "Recalculate style" and "Layout" in purple.</li>
<li><b>Memory leaks:</b> take a heap snapshot, act, take another, and compare. Look for detached DOM nodes and growing arrays. Common causes: listeners, intervals and subscriptions never cleaned up, and closures holding big objects.</li>
</ul>`}],
['br-events',{id:'br-dom',h:'DOM APIs and observers',viz:'io',body:`
<ul>
<li><b>Live vs static collections:</b> <code>getElementsByClassName</code> and <code>children</code> return <b>live</b> HTMLCollections that update as the DOM changes, so looping while removing items skips some. <code>querySelectorAll</code> returns a <b>static</b> NodeList.</li>
<li><b>Attributes vs properties:</b> the <code>value</code> attribute is the initial value from HTML; <code>input.value</code> is the current value. <code>getAttribute('href')</code> is what was written; <code>a.href</code> is the resolved absolute URL. React sets properties.</li>
<li><b>Efficient insertion:</b> build into a <code>DocumentFragment</code> or <code>&lt;template&gt;</code> clone and insert once. <code>el.append(...nodes)</code>, <code>replaceChildren()</code>, <code>insertAdjacentHTML('beforeend', html)</code> (XSS rules still apply). <code>textContent</code> is faster and safer than <code>innerText</code>, which triggers layout because it's style-aware.</li>
<li><code>element.closest(sel)</code>, <code>matches(sel)</code>, <code>contains(node)</code> and <code>classList.toggle('open', force)</code> are the delegation toolkit.</li>
</ul>
<div class="tbl"><table><thead><tr><th>Observer</th><th>Fires when</th><th>Used for</th></tr></thead><tbody>
<tr><td>IntersectionObserver</td><td>an element enters or leaves the viewport (or a root) past a threshold</td><td>Lazy loading, infinite scroll, impression tracking, scroll-spy navigation. Replaces scroll listeners with getBoundingClientRect.</td></tr>
<tr><td>ResizeObserver</td><td>an element's size changes</td><td>Responsive components, charts that redraw, auto-sizing textareas</td></tr>
<tr><td>MutationObserver</td><td>DOM nodes or attributes change (delivered as a microtask)</td><td>Reacting to third-party DOM changes, editors, polyfills</td></tr>
<tr><td>PerformanceObserver</td><td>performance entries are recorded</td><td>Measuring LCP, CLS, long tasks and resource timing in the field</td></tr>
</tbody></table></div>
<p>Observers are asynchronous and batched, so they never force layout the way polling in a scroll handler does. Always call <code>disconnect()</code> in cleanup.</p>`}],
['br-dom',{id:'br-apis',h:'Browser APIs you will use',body:`
<div class="tbl"><table><thead><tr><th>API</th><th>Key points</th></tr></thead><tbody>
<tr><td>History</td><td><code>pushState(state, '', url)</code> changes the URL without a reload; <code>popstate</code> fires on back and forward, not on pushState. Routers build on this. The newer <b>Navigation API</b> intercepts every navigation in one place.</td></tr>
<tr><td>URL / URLSearchParams</td><td><code>new URL(path, base)</code> parses safely; <code>url.searchParams.set('page', 2)</code> handles encoding. Don't concatenate query strings by hand.</td></tr>
<tr><td>Page Visibility</td><td><code>document.visibilityState</code> and <code>visibilitychange</code>: pause polling and video when hidden. Also the most reliable last moment to send analytics; <code>unload</code> isn't reliable.</td></tr>
<tr><td>beforeunload</td><td>Warns about unsaved changes. Only add it while there really is unsaved data, because it can block the bfcache.</td></tr>
<tr><td>postMessage</td><td>Cross-window and iframe messaging. <b>Always</b> check <code>event.origin</code> and pass an explicit targetOrigin, never <code>'*'</code>, for sensitive data.</td></tr>
<tr><td>BroadcastChannel</td><td>Messages between same-origin tabs: sync logout, cart updates.</td></tr>
<tr><td>Clipboard</td><td><code>navigator.clipboard.writeText()</code> needs a secure context and a user gesture; reading needs permission.</td></tr>
<tr><td>matchMedia</td><td><code>matchMedia('(prefers-color-scheme: dark)').addEventListener('change', …)</code> lets JS react to media queries.</td></tr>
<tr><td>Notifications and Push</td><td>Ask permission only after the user does something that clearly calls for it. Push needs a service worker and VAPID keys. iOS supports it only for installed web apps.</td></tr>
<tr><td>Geolocation, camera, microphone</td><td>Permission-gated and HTTPS only. Check the <code>Permissions API</code> before prompting so you can explain first.</td></tr>
<tr><td>Web Share, File System Access, Web Locks, Wake Lock</td><td>Progressive enhancements: feature-detect, then fall back.</td></tr>
</tbody></table></div>
<p><b>Feature detection</b> (<code>if ('share' in navigator)</code>) beats user-agent sniffing. <code>@supports</code> does the same in CSS.</p>`}],
['br-vitals',{id:'br-bundle',h:'Bundling and loading performance',body:`
<ul>
<li><b>Bundlers</b> resolve imports, transform code (TypeScript, JSX), split it into chunks, minify, and add content hashes. webpack is the most configurable; Vite serves native ES modules in development (near-instant start) and, since version 8, uses Rolldown to bundle and Oxc to transform (earlier versions used esbuild and Rollup); Turbopack is the Rust-based bundler in Next.js; Rspack is a Rust webpack-compatible one.</li>
<li><b>Tree shaking</b> removes unused exports. It needs ES modules and code without side effects (<code>"sideEffects": false</code> in package.json). Importing a whole barrel (<code>import { x } from 'lib'</code>, where lib's index re-exports everything) can defeat it. Lodash: use <code>lodash-es</code> or per-method imports.</li>
<li><b>Code splitting:</b> split by route (frameworks do this), then by component with <code>React.lazy(() =&gt; import('./Chart'))</code> plus Suspense for heavy things not needed at first: charts, editors, modals, AG Grid. Dynamic <code>import()</code> works for heavy libraries too.</li>
<li><b>Measure</b> with <code>@next/bundle-analyzer</code>, <code>rollup-plugin-visualizer</code> or source-map-explorer. Set budgets in CI (size-limit). Look for duplicate packages, moment locales and full icon sets.</li>
<li><b>Targets:</b> browserslist decides how much syntax is transpiled and which polyfills are added. Modern-only bundles are smaller.</li>
<li><b>Images</b> are usually the heaviest bytes: AVIF or WebP, responsive sizes, lazy below the fold, a CDN that resizes. <code>next/image</code> automates this.</li>
<li><b>Third-party scripts</b> (analytics, chat, A/B testing, tag managers) are a top cause of poor INP. Load them after interaction or idle (<code>next/script strategy="lazyOnload"</code>), or move them to a worker with Partytown.</li>
<li>Source maps in production: generate them but upload privately to Sentry or Datadog rather than serving them publicly.</li>
</ul>`}],
['br-bundle',{id:'br-devtools',h:'Debugging with DevTools',body:`
<div class="tbl"><table><thead><tr><th>Panel</th><th>What to use it for</th></tr></thead><tbody>
<tr><td>Elements</td><td>Computed styles (find which rule won), the box model, layout badges for flex and grid, forcing :hover or :focus states, accessibility tree, event listeners</td></tr>
<tr><td>Console</td><td><code>$0</code> is the selected element, <code>copy()</code>, <code>console.table</code>, <code>monitorEvents($0)</code>, live expressions</td></tr>
<tr><td>Sources</td><td>Conditional breakpoints, <b>logpoints</b> (logging without editing code), DOM breakpoints (subtree modified), XHR/fetch breakpoints, event listener breakpoints, pause on exceptions, local overrides</td></tr>
<tr><td>Network</td><td>The waterfall, initiator chains, "Disable cache", throttling, blocking requests, Size column (memory/disk cache vs transferred), timing breakdown (queueing, DNS, TLS, TTFB, download)</td></tr>
<tr><td>Performance</td><td>Flame chart, long tasks, layout shifts, interactions (INP), CPU throttling, screenshots per frame</td></tr>
<tr><td>Memory</td><td>Heap snapshots and comparison, allocation timelines, detached nodes</td></tr>
<tr><td>Application</td><td>Cookies, storage, IndexedDB, service workers (update, bypass), cache storage, manifest, bfcache tester</td></tr>
<tr><td>Lighthouse / Coverage</td><td>Audits; unused JS and CSS per file</td></tr>
<tr><td>Rendering drawer</td><td>Paint flashing, layout shift regions, layer borders, FPS meter, emulate prefers-* and vision deficiencies</td></tr>
</tbody></table></div>
<p><b>React DevTools:</b> Components (props, state, hooks; "rendered by") and Profiler (commit timings, "why did this render", highlight updates). For production debugging: Sentry session replay or LogRocket, plus source maps.</p>`}]];
ADDQ.browser=[
{q:`At 60 fps, what is the frame budget?`,o:[`33 ms`,`16.7 ms`,`8.3 ms`,`50 ms`],a:1,e:`1000 / 60 ≈ 16.7 ms for all work in a frame. 120 Hz screens halve it.`},
{q:`Which collection is live and updates when the DOM changes?`,o:[`querySelectorAll result`,`getElementsByClassName result`,`Array.from(nodes)`,`[...el.children]`],a:1,e:`getElementsBy* and .children return live HTMLCollections. querySelectorAll returns a static NodeList.`},
{q:`Best API to lazy-load images or trigger infinite scroll?`,o:[`scroll event + getBoundingClientRect`,`IntersectionObserver`,`MutationObserver`,`setInterval`],a:1,e:`It's asynchronous and doesn't force layout on every scroll.`},
{q:`Which HTTP method is NOT idempotent?`,o:[`PUT`,`DELETE`,`POST`,`GET`],a:2,e:`Repeating a POST can create duplicates. Use idempotency keys for safe retries.`},
{q:`Best transport for streaming LLM tokens from server to browser?`,o:[`Polling`,`Server-Sent Events or fetch streaming`,`WebRTC`,`localStorage`],a:1,e:`It's one-way streaming from server to client over plain HTTP.`},
{q:`Why can import { debounce } from "lodash" bloat your bundle?`,o:[`It's slow`,`lodash is CommonJS and not tree-shakeable, so the whole library is included`,`debounce is large`,`It's deprecated`],a:1,e:`Use lodash-es or lodash/debounce.`}];

ADD.security=[
['sec-csp',{id:'sec-more',h:'More client-side attacks',body:`
<div class="tbl"><table><thead><tr><th>Attack</th><th>How it works</th><th>Defence</th></tr></thead><tbody>
<tr><td>Clickjacking</td><td>Your page is framed invisibly and the user is tricked into clicking real buttons</td><td><code>frame-ancestors 'none'</code> or <code>'self'</code>; X-Frame-Options</td></tr>
<tr><td>Open redirect</td><td><code>/login?next=https://evil.com</code> sends users to phishing after login</td><td>Only allow relative paths or an allowlist; reject protocol-relative <code>//evil.com</code></td></tr>
<tr><td>postMessage abuse</td><td>A listener trusts any sender, or a message is sent with targetOrigin <code>*</code></td><td>Check <code>event.origin</code> and validate the message shape</td></tr>
<tr><td>Prototype pollution</td><td>A merge of user JSON with a <code>__proto__</code> key adds properties to every object</td><td>Block those keys, use <code>Object.create(null)</code> or Map, keep libraries patched</td></tr>
<tr><td>ReDoS</td><td>A crafted string makes a backtracking regex like <code>(a+)+$</code> take seconds</td><td>Avoid nested quantifiers, limit input length, use safe-regex lint rules</td></tr>
<tr><td>DOM clobbering</td><td>Injected <code>&lt;img id="config"&gt;</code> overrides the global <code>window.config</code></td><td>Don't rely on implicit globals; sanitise markup</td></tr>
<tr><td>Reverse tabnabbing</td><td>A page opened with target=_blank uses <code>window.opener</code> to redirect your tab</td><td><code>rel="noopener"</code> (now the default)</td></tr>
<tr><td>CSV/formula injection</td><td>An exported cell starting with <code>=</code> runs as a formula in Excel</td><td>Prefix risky cells with an apostrophe when exporting</td></tr>
</tbody></table></div>`}],
['sec-more',{id:'sec-tls',h:'HTTPS, TLS and secure contexts',body:`
<ul>
<li>TLS provides <b>confidentiality</b> (encryption), <b>integrity</b> (no tampering, including ISPs injecting ads) and <b>authentication</b> (the certificate proves the server owns the domain, signed by a CA the browser trusts).</li>
<li>The TLS 1.3 handshake agrees keys with ECDHE (forward secrecy: a stolen key can't decrypt past traffic) in one round trip.</li>
<li><b>HSTS</b> (<code>Strict-Transport-Security: max-age=63072000; includeSubDomains; preload</code>) makes the browser refuse plain http for the domain, which stops SSL stripping on public Wi-Fi.</li>
<li><b>Mixed content:</b> an HTTPS page loading http scripts or iframes is blocked; images are auto-upgraded. <code>upgrade-insecure-requests</code> in CSP helps migrations.</li>
<li><b>Secure context only:</b> service workers, geolocation, camera, clipboard, Web Crypto subtle, push, and Secure cookies all need HTTPS. <code>localhost</code> counts as secure in development.</li>
<li>Certificate Transparency logs make mis-issued certificates detectable. Let's Encrypt made certificates free and automatic.</li>
<li>HTTPS doesn't make a site safe. It only means the connection to whoever runs it is private. Phishing sites use HTTPS too.</li>
</ul>`}],
['sec-tls',{id:'sec-3p',h:'Third-party code and iframes',body:`
<ul>
<li>Every third-party script runs with <b>your origin's full power</b>: it can read the DOM, cookies without HttpOnly, and form fields, and send them anywhere. A compromised analytics or chat vendor means a compromised site, as in the Magecart card-skimming attacks.</li>
<li><b>Reduce the risk:</b> self-host where possible, pin versions with <b>SRI</b>, restrict hosts with CSP <code>script-src</code> and <code>connect-src</code>, audit what your tag manager lets marketing add, and keep checkout pages minimal.</li>
<li><b>Sandboxed iframes</b> isolate untrusted content. <code>sandbox</code> with nothing else blocks scripts, forms, popups and top navigation; add back only what's needed (<code>allow-scripts</code>, <code>allow-forms</code>). Never combine <code>allow-scripts</code> with <code>allow-same-origin</code> for same-origin content: the frame can remove its own sandbox.</li>
<li>Serve user-generated HTML from a <b>separate sandbox domain</b> (as googleusercontent.com does), so even an XSS there can't touch your main origin's cookies.</li>
<li><b>Payment iframes</b> such as Stripe Elements and Razorpay keep card data out of your origin entirely, which also shrinks PCI scope.</li>
<li><b>Micro-frontends:</b> Module Federation shares one origin, so there's no security isolation between teams. Iframes isolate but complicate UX.</li>
<li><b>Dependencies:</b> lockfiles, <code>npm ci</code> in CI, Renovate or Dependabot, Socket or Snyk for malicious packages, and <code>--ignore-scripts</code> where practical. Typosquatted names are common.</li>
</ul>`}],
['sec-auth',{id:'sec-privacy',h:'Data handling and privacy',body:`
<ul>
<li><b>Client-side validation is UX, not security.</b> Anyone can call your API directly. Validate and authorise everything on the server; sharing a zod schema keeps both sides consistent.</li>
<li><b>Never ship secrets:</b> API keys in the bundle, in <code>NEXT_PUBLIC_</code> variables, or in mobile apps are public. Proxy calls that need a secret through your backend, and use restricted, domain-locked keys for things like maps.</li>
<li><b>Logging and monitoring:</b> scrub PII and tokens before they reach Sentry or Datadog (<code>beforeSend</code>, data scrubbing rules). In LogRocket or session replay, mask inputs and sensitive text by default (<code>data-private</code>). Don't put emails or tokens in URLs: they end up in logs, history and Referer headers.</li>
<li><b>Sensitive screens:</b> <code>Cache-Control: no-store</code> on pages with personal data, <code>autocomplete="off"</code> only where it truly makes sense (never on login forms), and clear client state on logout, including the TanStack Query cache, Redux, IndexedDB and the service worker cache.</li>
<li><b>Consent:</b> GDPR (EU) and India's DPDP Act require consent for non-essential tracking. Load analytics and marketing tags only after the user opts in; a consent-mode setup in the tag manager handles this.</li>
<li><b>Rate limiting and abuse:</b> CAPTCHA or Turnstile on signup and OTP endpoints, and debounced inputs. The real limits must be on the server.</li>
<li><b>Error messages:</b> say "Invalid email or password", not which one was wrong, to prevent account enumeration.</li>
</ul>`}],
['sec-privacy',{id:'sec-checklist',h:'Frontend security checklist',body:`
<div class="tbl"><table><thead><tr><th>Area</th><th>Check</th></tr></thead><tbody>
<tr><td>Rendering</td><td>No <code>dangerouslySetInnerHTML</code> or <code>innerHTML</code> with unsanitised input; URL protocols validated; DOMPurify for rich text</td></tr>
<tr><td>Headers</td><td>A strict CSP with nonces, <code>frame-ancestors</code>, HSTS, <code>nosniff</code>, Referrer-Policy, Permissions-Policy</td></tr>
<tr><td>Cookies</td><td>Session cookies HttpOnly, Secure and SameSite=Lax or Strict, with a <code>__Host-</code> prefix</td></tr>
<tr><td>Auth</td><td>Tokens not in localStorage, refresh tokens rotated, OAuth with PKCE, logout clears every client cache</td></tr>
<tr><td>CSRF</td><td>SameSite plus tokens or an Origin check on state-changing requests; no state-changing GET</td></tr>
<tr><td>CORS</td><td>An explicit origin allowlist, never a reflected Origin with credentials</td></tr>
<tr><td>Secrets</td><td>None in the bundle or repo; env vars audited; source maps uploaded privately</td></tr>
<tr><td>Dependencies</td><td>Lockfile, automated updates, audit in CI, SRI for CDN scripts</td></tr>
<tr><td>Third parties</td><td>An inventory of scripts, consent-gated loading, minimal scripts on checkout</td></tr>
<tr><td>Redirects</td><td>An allowlist for <code>next</code> and <code>returnTo</code> parameters</td></tr>
<tr><td>Uploads</td><td>Type and size checked on the server, served from a separate domain with <code>Content-Disposition: attachment</code></td></tr>
<tr><td>Monitoring</td><td>CSP reports, error tracking with PII scrubbing, alerts on spikes</td></tr>
</tbody></table></div>`}]];
ADDQ.security=[
{q:`A login page redirects to ?next=//evil.com after sign-in. What is this?`,o:[`CSRF`,`Open redirect`,`XSS`,`Clickjacking`],a:1,e:`Allow only relative paths, or an allowlist of hosts. //evil.com is protocol-relative.`},
{q:`Which iframe sandbox combination is dangerous for same-origin content?`,o:[`allow-forms + allow-popups`,`allow-scripts + allow-same-origin`,`allow-scripts alone`,`sandbox with nothing`],a:1,e:`Together they let the framed page reach into its parent and remove the sandbox.`},
{q:`What does HSTS protect against?`,o:[`XSS`,`SSL stripping and downgrade to http`,`CSRF`,`SQL injection`],a:1,e:`The browser refuses plain http for the domain for max-age seconds.`},
{q:`Where should a secret third-party API key live?`,o:[`A NEXT_PUBLIC_ env var`,`On your server, with the browser calling your backend`,`localStorage`,`An obfuscated JS file`],a:1,e:`Anything shipped to the browser is public, however it's obfuscated.`},
{q:`A merge(target, JSON.parse(input)) lets an attacker add isAdmin to every object. Name?`,o:[`DOM clobbering`,`Prototype pollution`,`ReDoS`,`Tabnabbing`],a:1,e:`A __proto__ key in user JSON modifies Object.prototype.`}];

ADD.storage=[
['st-idb',{id:'st-privacy',h:'Partitioning, third-party cookies and privacy',body:`
<ul>
<li><b>First-party vs third-party:</b> a cookie is third-party when its site differs from the site in the address bar. Typical uses: an ad network, or an embedded widget's login.</li>
<li><b>Browser status:</b> Safari (ITP) and Firefox (Total Cookie Protection) block or partition third-party cookies by default. Chrome lets users restrict them. Design as if third-party cookies don't exist.</li>
<li><b>Storage partitioning:</b> an iframe from <code>widget.com</code> embedded on <code>a.com</code> gets different localStorage, IndexedDB and cache than the same iframe on <code>b.com</code>. This stops cross-site tracking, but breaks embeds that expected shared state.</li>
<li><b>CHIPS</b> (<code>Partitioned</code> cookies) gives an embed a cookie jar per top-level site, which suits chat widgets and embedded maps.</li>
<li>The <b>Storage Access API</b> (<code>document.requestStorageAccess()</code>) lets an embed ask, after a user gesture, for its unpartitioned cookies, for example a "Log in with" button inside an iframe.</li>
<li><b>Safari ITP:</b> cookies set by JavaScript are capped at 7 days. Script-writable storage is deleted after 7 days without interaction. Bounce-tracking domains are detected. Set long-lived cookies from the server instead.</li>
<li><b>SSO across your own domains</b> (shop.com and shop.in) can't rely on shared cookies. Use redirect-based OAuth or OIDC flows.</li>
<li>Private browsing gives each session fresh storage that's cleared at the end, sometimes with smaller quotas. Code defensively.</li>
</ul>`}],
['st-privacy',{id:'st-offline',h:'Offline-first and sync patterns',body:`
<ul>
<li><b>App shell plus data:</b> a service worker caches the UI shell (Module 7); IndexedDB holds the data the user needs offline.</li>
<li><b>Outbox pattern:</b> write mutations to an IndexedDB queue and update the UI optimistically. Replay the queue when <code>online</code> fires, or through Background Sync in the service worker. Mark items pending, synced or failed in the UI.</li>
<li><b>Conflicts:</b> last-write-wins is simplest but loses data. Version numbers or ETags with <code>If-Match</code> detect conflicts so the user can resolve them. CRDTs (Yjs, Automerge) merge concurrent edits automatically, which is what collaborative editors use.</li>
<li><b>Persisting server state:</b> TanStack Query's <code>persistQueryClient</code> with an IndexedDB persister restores the cache on reload for an instant first render, then revalidates. Version the persisted key so old shapes are discarded after a deploy.</li>
<li><code>redux-persist</code> or Zustand's <code>persist</code> middleware save client state. Whitelist only what should survive, never auth tokens.</li>
<li><code>navigator.onLine</code> only means "has a network interface", not "the internet works". Treat failed requests as the real signal.</li>
<li><b>Encryption at rest:</b> anything JS can read, XSS can read too. Encrypting IndexedDB with a key held in JS mostly protects against someone with device access, not XSS. Web Crypto plus a key derived from the user's password helps for sensitive offline data.</li>
<li><b>Dexie</b> <code>liveQuery</code> or <code>useLiveQuery</code> re-render React when IndexedDB data changes, including changes from other tabs.</li>
</ul>`}],
['st-offline',{id:'st-where',h:'Where state should live',body:`
<div class="tbl"><table><thead><tr><th>State</th><th>Best home</th><th>Why</th></tr></thead><tbody>
<tr><td>Filters, sort, page, selected tab</td><td>URL search params</td><td>Shareable, bookmarkable, survives reload, back button works. Libraries such as nuqs give typed URL state.</td></tr>
<tr><td>Scroll position, temporary form progress</td><td>sessionStorage or <code>history.state</code></td><td>Per tab; restored on back navigation</td></tr>
<tr><td>Theme, language, dismissed banners</td><td>localStorage, or a cookie if SSR needs it</td><td>Persistent device preference</td></tr>
<tr><td>Session or auth</td><td>httpOnly cookie</td><td>Hidden from JS, sent automatically</td></tr>
<tr><td>Server data</td><td>The server, plus a query cache</td><td>One source of truth; the client copy is a cache</td></tr>
<tr><td>Large offline datasets, drafts</td><td>IndexedDB</td><td>Async, structured, large quota</td></tr>
<tr><td>Ephemeral UI (open menu, hover)</td><td>Component state</td><td>Shouldn't outlive the component</td></tr>
</tbody></table></div>
<p>Before you persist anything, ask: what happens when this value is stale, missing, from an older app version, or edited by the user? Always parse defensively and version your keys.</p>`}],
['st-where',{id:'st-live',h:'Try the real storage APIs',viz:'livestore',body:`
<p>The panel below calls the real browser APIs on this page. Open DevTools → Application to watch the values change. Some browsers or embedded viewers block storage, and the demo reports that as an error, which is exactly the case your code must handle.</p>`}]];
ADDQ.storage=[
{q:`Which state belongs in the URL?`,o:[`Auth token`,`Search filters and current page`,`Hover state`,`Unsaved password`],a:1,e:`It's shareable and bookmarkable, and back and forward navigation work.`},
{q:`In Safari, a cookie set with document.cookie and a 1-year expiry lasts…`,o:[`1 year`,`At most 7 days (ITP cap)`,`Until the tab closes`,`24 hours`],a:1,e:`Set long-lived cookies from the server with Set-Cookie.`},
{q:`navigator.onLine === true guarantees…`,o:[`The API is reachable`,`Only that a network interface is connected`,`Fast internet`,`The service worker is active`],a:1,e:`Treat failed requests as the real offline signal.`},
{q:`What does the Partitioned cookie attribute (CHIPS) do?`,o:[`Encrypts the cookie`,`Gives a third-party embed a separate cookie jar per top-level site`,`Splits large cookies`,`Shares cookies across subdomains`],a:1,e:`Embeds keep state per site without enabling cross-site tracking.`}];

ADD.caching=[
['ca-strategy',{id:'ca-cdn',h:'CDNs in depth',body:`
<ul>
<li>A CDN caches responses at edge locations near users. The <b>cache key</b> is normally the URL, plus any headers in <code>Vary</code> and whatever the CDN is configured to include. Every extra key part, such as a cookie or a header with many values, cuts the <b>hit ratio</b>.</li>
<li><b>TTL control:</b> <code>s-maxage</code>, or CDN-specific headers such as <code>CDN-Cache-Control</code> and <code>Surrogate-Control</code>, let the edge cache longer than browsers do. Browsers can't be purged; the CDN can.</li>
<li><b>Purging:</b> by URL, by prefix, or by <b>tag</b> (surrogate keys). Tag a product page with <code>product-42</code>, then purge every page carrying that tag when the product changes. Next.js <code>revalidateTag</code> is the same idea.</li>
<li><code>stale-if-error=86400</code> serves stale content when the origin is down, a free resilience win.</li>
<li><b>Origin shield</b> and <b>request collapsing:</b> on a miss, only one request goes to the origin while other requests for the same URL wait, which prevents a thundering herd after a purge.</li>
<li><b>Never cache personalised responses publicly.</b> A <code>Set-Cookie</code> or user data cached at the edge leaks to other users. Use <code>private</code>, keep personalised data in separate API calls, or split static shell from dynamic islands.</li>
<li><b>Cache poisoning:</b> an unkeyed header (such as <code>X-Forwarded-Host</code>) that changes the response can get a malicious version cached for everyone.</li>
<li><b>Edge compute</b> (Cloudflare Workers, Vercel Edge Middleware) runs code at the edge for A/B tests, geo redirects, auth checks and header rewrites, without a trip to the origin.</li>
<li><b>Image CDNs</b> (Cloudinary, imgix, Vercel image optimisation) resize and convert to AVIF or WebP on the fly from URL parameters.</li>
</ul>`}],
['ca-cdn',{id:'ca-hints',h:'Prefetching and speculative loading',body:`
<div class="tbl"><table><thead><tr><th>Hint</th><th>Does</th><th>Use when</th></tr></thead><tbody>
<tr><td><code>dns-prefetch</code></td><td>DNS lookup only</td><td>Many third-party hosts; cheap</td></tr>
<tr><td><code>preconnect</code></td><td>DNS + TCP + TLS</td><td>2–4 critical origins (API, CDN, fonts). Too many waste sockets.</td></tr>
<tr><td><code>preload</code></td><td>High-priority fetch for the current page</td><td>Fonts, the LCP image, critical CSS or JS found late. Unused preloads trigger console warnings.</td></tr>
<tr><td><code>modulepreload</code></td><td>Fetch and parse an ES module and its dependencies</td><td>Chunks needed for the current route</td></tr>
<tr><td><code>prefetch</code></td><td>Low-priority fetch into the HTTP cache for a <b>future</b> navigation</td><td>Likely next pages and chunks</td></tr>
<tr><td>Speculation Rules: <code>prerender</code></td><td>Renders the whole next page in a hidden tab</td><td>Very likely next clicks: navigation becomes instant</td></tr>
<tr><td>103 Early Hints</td><td>The server sends preload and preconnect hints before the HTML is ready</td><td>Slow server rendering; CDNs support it</td></tr>
</tbody></table></div>
<pre><code>&lt;script type="speculationrules"&gt;
{ "prerender": [{ "where": { "href_matches": "/products/*" }, "eagerness": "moderate" }] }
&lt;/script&gt;</code></pre>
<ul>
<li>Next.js <code>&lt;Link&gt;</code> prefetches routes in the viewport (in production), so navigation feels instant. Prefetch on hover or intent for heavy routes. Respect <code>navigator.connection.saveData</code>.</li>
<li>HTTP/2 Server Push was removed from Chrome. Early Hints and preload replaced it.</li>
<li>The <b>bfcache</b> is the ultimate cache for back and forward navigation. Keep pages eligible: no <code>unload</code> handlers, no <code>no-store</code> on HTML unless necessary, and close connections on <code>pagehide</code>.</li>
</ul>`}],
['ca-app',{id:'ca-next',h:'Caching in the Next.js App Router',body:`
<div class="tbl"><table><thead><tr><th>Layer</th><th>Where</th><th>What</th><th>Invalidate with</th></tr></thead><tbody>
<tr><td>Request memoisation</td><td>Server, one render</td><td>Identical <code>fetch</code> calls (and <code>React.cache</code> functions) deduplicated within a single request</td><td>Ends with the request</td></tr>
<tr><td>Data Cache</td><td>Server, persistent</td><td>fetch results opted in with <code>cache: 'force-cache'</code> or <code>next: { revalidate: 60, tags: ['posts'] }</code></td><td><code>updateTag</code>, <code>revalidateTag</code>, <code>revalidatePath</code>, a time interval</td></tr>
<tr><td>Full Route Cache</td><td>Server, at build or ISR</td><td>Rendered HTML and RSC payload for static routes</td><td>Revalidating its data, or a redeploy</td></tr>
<tr><td>Router Cache</td><td>Client memory</td><td>RSC payloads of visited and prefetched routes, for instant back navigation</td><td><code>router.refresh()</code>, server actions that revalidate</td></tr>
</tbody></table></div>
<ul>
<li>Next 15 made <code>fetch</code> and GET route handlers <b>uncached by default</b>; you opt in. The <code>'use cache'</code> directive with <code>cacheLife</code> and <code>cacheTag</code> caches whole functions or components. It's part of Cache Components, the recommended model since Next 16.4.</li>
<li>Using <code>cookies()</code>, <code>headers()</code>, <code>searchParams</code> or <code>connection()</code> makes a route <b>dynamic</b>, rendered per request. Partial Prerendering serves a static shell plus streamed dynamic holes.</li>
<li><b>ISR:</b> <code>export const revalidate = 3600</code> serves the static page, regenerates it in the background after an hour, and serves the new version from then on: stale-while-revalidate at the page level.</li>
<li>After a mutation in a <b>server action</b>, call <code>updateTag('posts')</code> (Next 16), or <code>revalidateTag('posts', 'max')</code> if slightly old data is fine, so both the server caches and the client router cache refresh.</li>
<li>If you're debugging stale data, check each layer in order: browser HTTP cache, router cache, data cache, CDN.</li>
</ul>`}],
['ca-next',{id:'ca-memo',h:'Invalidation strategies and LRU caches',viz:'lru',body:`
<p>"There are only two hard things in computer science: cache invalidation and naming things." The common invalidation strategies:</p>
<ul>
<li><b>TTL:</b> expire after a fixed time. Simple, but stale for up to the TTL. Fine for data that changes slowly.</li>
<li><b>Event-based:</b> invalidate on writes (mutation, then <code>invalidateQueries</code> or <code>revalidateTag</code>, or a WebSocket push). Fresh, but every write path has to remember to do it.</li>
<li><b>Versioned keys:</b> put a version or hash in the key (<code>app.3f9a.js</code>, <code>['user', id, updatedAt]</code>). Old entries are never invalidated, just never asked for again.</li>
<li><b>Write-through</b> updates the cache and the store together. <b>Write-back</b> writes to the cache first and flushes later (fast, with a risk of losing data). <b>Cache-aside</b> means the app reads the cache, falls back to the store on a miss, and fills the cache.</li>
</ul>
<p><b>Eviction:</b> when a bounded cache is full, something has to go. <b>LRU</b> (least recently used) evicts whatever hasn't been touched longest. That's what browsers, CDNs and libraries like <code>lru-cache</code> use. A JS <code>Map</code> keeps insertion order, which makes LRU a classic interview question:</p>
<pre><code>class LRU {
  constructor(cap) { this.cap = cap; this.m = new Map(); }
  get(k) {
    if (!this.m.has(k)) return undefined;
    const v = this.m.get(k); this.m.delete(k); this.m.set(k, v);   // move to newest
    return v;
  }
  put(k, v) {
    this.m.delete(k); this.m.set(k, v);
    if (this.m.size &gt; this.cap) this.m.delete(this.m.keys().next().value);  // evict oldest
  }
}</code></pre>
<p>Both operations are O(1). Without Map ordering you'd use a hash map plus a doubly linked list.</p>`}]];
ADDQ.caching=[
{q:`Which hint renders the entire next page in advance?`,o:[`preconnect`,`prefetch`,`Speculation Rules prerender`,`dns-prefetch`],a:2,e:`prefetch only downloads resources; prerender fully renders the page so navigation is instant.`},
{q:`A response with Set-Cookie and user data gets cached by the CDN. Risk?`,o:[`None`,`Other users may receive that user's data and session`,`Slower responses`,`Higher bills only`],a:1,e:`Mark personalised responses private or no-store, and keep them out of shared caches.`},
{q:`In an LRU cache with capacity 2: put(a), put(b), get(a), put(c). Which key is evicted?`,o:[`a`,`b`,`c`,`none`],a:1,e:`get(a) made a the most recent, so b was least recently used.`},
{q:`In Next.js 15+, a plain fetch() inside a Server Component is…`,o:[`Cached forever by default`,`Not cached by default; opt in with force-cache, revalidate or "use cache"`,`Cached for 60 seconds`,`Only cached in development`],a:1,e:`Next 15 flipped the default to uncached.`},
{q:`stale-if-error is useful because…`,o:[`It speeds up every request`,`It serves cached content when the origin fails`,`It prevents XSS`,`It compresses responses`],a:1,e:`A cheap resilience win during outages.`}];

ADD.react=[
['^',{id:'re-jsx',h:'JSX and the component model',body:`
<pre><code>// What you write
&lt;Button variant="primary" onClick={save}&gt;Save&lt;/Button&gt;
// What the compiler emits (automatic runtime)
jsx(Button, { variant: 'primary', onClick: save, children: 'Save' })
// What that returns: a plain, immutable element object
{ type: Button, props: { variant: 'primary', onClick: save, children: 'Save' }, key: null }</code></pre>
<ul>
<li><b>Elements</b> are cheap descriptions; <b>components</b> are functions that return them. Component names must be capitalised, because lowercase names are treated as DOM tags.</li>
<li><b>Props are read-only.</b> Data flows one way, from parent to child; children talk back through callbacks. This is "lifting state up": shared state lives in the closest common parent.</li>
<li><code>children</code> is just a prop. Pass elements through other props too, as named slots: <code>&lt;Layout sidebar={&lt;Nav/&gt;} /&gt;</code>. Composition replaces inheritance.</li>
<li>Fragments (<code>&lt;&gt;…&lt;/&gt;</code>) group children without extra DOM. Use <code>&lt;Fragment key&gt;</code> inside lists.</li>
<li><b>Conditional rendering:</b> use a ternary or <code>&amp;&amp;</code> with a real boolean, since <code>0 &amp;&amp;</code> renders 0. Returning <code>null</code> renders nothing, but the component still runs.</li>
<li><b>Controlled inputs:</b> <code>value</code> plus <code>onChange</code>; React state is the source of truth. <b>Uncontrolled:</b> <code>defaultValue</code> plus a ref or <code>FormData</code>; the DOM holds the value. Switching between them warns. A <code>value</code> without <code>onChange</code> makes the input read-only.</li>
<li>JSX differences from HTML: <code>className</code>, <code>htmlFor</code>, camelCase events and attributes, <code>style={{}}</code> objects, and every tag must be closed.</li>
<li><b>Never define a component inside another component.</b> A new function identity on every render means React sees a new type, so the inner component remounts and loses its state every time.</li>
</ul>`}],
['re-phases',{id:'re-state',h:'State updates and batching',viz:'batching',body:`
<ul>
<li><b>State is a snapshot.</b> Within one render, <code>count</code> is a constant. Calling the setter schedules a new render with a new value; it doesn't change the variable you're holding.</li>
<li><b>Batching:</b> all setter calls in the same event, or since React 18 the same timeout or promise callback, produce <b>one</b> re-render. <code>flushSync(() =&gt; set(x))</code> forces a synchronous update when you must measure the DOM straight after.</li>
<li><b>Updater functions</b> <code>setCount(c =&gt; c + 1)</code> queue a transformation of the latest value. Use them whenever the next state depends on the previous one. Try both in the demo below.</li>
<li><b>Immutability:</b> React compares references with <code>Object.is</code>. Mutating then setting the same object, as in <code>user.name = 'x'; setUser(user)</code>, is skipped. Create new objects: <code>setUser({ ...user, name: 'x' })</code>, <code>setItems(items.map(i =&gt; i.id === id ? { ...i, done: true } : i))</code>. Immer (<code>useImmer</code>, built into RTK) lets you write mutating code safely.</li>
<li><b>Don't mirror props in state</b> (<code>useState(props.value)</code> only reads it on the first render) and don't store derived values. Compute them during render, with <code>useMemo</code> if expensive.</li>
<li><b>Reset state</b> by changing the <code>key</code>, not with an effect that watches props.</li>
<li><b>Colocate state:</b> keep it as low in the tree as possible. Lift it only when siblings need it. Lower state means fewer components re-render.</li>
<li><code>useReducer</code> suits complex state transitions: the reducer is pure and testable, and <code>dispatch</code> is stable, so it's safe to pass down.</li>
</ul>`}],
['re-hooks',{id:'re-morehooks',h:'Hooks reference',body:`
<div class="tbl"><table><thead><tr><th>Hook</th><th>Use for</th><th>Gotcha</th></tr></thead><tbody>
<tr><td><code>useReducer</code></td><td>State with many related transitions</td><td>The reducer must be pure; return a new object</td></tr>
<tr><td><code>useContext</code> / <code>use(Ctx)</code></td><td>Reading a value without prop drilling</td><td>All consumers re-render when the value identity changes</td></tr>
<tr><td><code>useRef</code></td><td>DOM nodes; mutable values that survive renders (timer ids, previous values)</td><td>Don't read or write <code>ref.current</code> during render</td></tr>
<tr><td><code>useImperativeHandle</code></td><td>Exposing a small API (<code>focus</code>, <code>scrollTo</code>) to a parent ref</td><td>React 19: <code>ref</code> is a normal prop, so forwardRef isn't needed</td></tr>
<tr><td><code>useId</code></td><td>Stable unique ids for label and input and ARIA links, matching between SSR and client</td><td>Not for list keys</td></tr>
<tr><td><code>useSyncExternalStore</code></td><td>Subscribing to external stores (Redux, Zustand, the browser's online state, matchMedia) without tearing</td><td><code>getSnapshot</code> must return a cached value</td></tr>
<tr><td><code>useLayoutEffect</code></td><td>Measuring the DOM before paint (tooltips, positioning)</td><td>Blocks paint; warns during SSR</td></tr>
<tr><td><code>useInsertionEffect</code></td><td>CSS-in-JS libraries injecting styles</td><td>Library authors only</td></tr>
<tr><td><code>useTransition</code></td><td>Marking an update non-urgent; <code>isPending</code> for spinners</td><td>Can't wrap controlled input values</td></tr>
<tr><td><code>useDeferredValue</code></td><td>A lagging copy of a value for expensive children</td><td>Pair it with memo on the expensive child</td></tr>
<tr><td><code>useOptimistic</code></td><td>Showing the expected result while an action runs</td><td>Reverts automatically if the action fails</td></tr>
<tr><td><code>useActionState</code></td><td>Form action result and pending state</td><td>Its action receives (prevState, formData)</td></tr>
<tr><td><code>useFormStatus</code></td><td>Pending state of the parent form, for submit buttons</td><td>Must be inside the form, in a child component</td></tr>
<tr><td><code>use(promise)</code></td><td>Reading a promise (suspends) or context, even conditionally</td><td>Create the promise outside render, or cache it</td></tr>
</tbody></table></div>
<pre><code>// A custom hook: reusable stateful logic, named use*
function useDebouncedValue(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() =&gt; { const t = setTimeout(() =&gt; setV(value), ms); return () =&gt; clearTimeout(t); }, [value, ms]);
  return v;
}</code></pre>`}],
['re-morehooks',{id:'re-patterns',h:'Component patterns',body:`
<pre><code>// Compound components: shared implicit state through context
const TabsCtx = createContext(null);
function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return &lt;TabsCtx value={{ value, setValue }}&gt;{children}&lt;/TabsCtx&gt;;
}
Tabs.Trigger = function Trigger({ value, children }) {
  const ctx = use(TabsCtx);
  return &lt;button role="tab" aria-selected={ctx.value === value} onClick={() =&gt; ctx.setValue(value)}&gt;{children}&lt;/button&gt;;
};
Tabs.Panel = function Panel({ value, children }) {
  return use(TabsCtx).value === value ? &lt;div role="tabpanel"&gt;{children}&lt;/div&gt; : null;
};
// &lt;Tabs defaultValue="a"&gt;&lt;Tabs.Trigger value="a"&gt;A&lt;/Tabs.Trigger&gt;&lt;Tabs.Panel value="a"&gt;…&lt;/Tabs.Panel&gt;&lt;/Tabs&gt;</code></pre>
<div class="tbl"><table><thead><tr><th>Pattern</th><th>What it is</th><th>Today</th></tr></thead><tbody>
<tr><td>Custom hooks</td><td>Share stateful logic</td><td>The default way to reuse logic</td></tr>
<tr><td>Compound components</td><td>A parent shares state with flexible child parts (Tabs, Select, Accordion)</td><td>Radix and Shadcn use it everywhere</td></tr>
<tr><td>Controlled or uncontrolled API</td><td>Accept <code>value</code> and <code>onChange</code>, or <code>defaultValue</code>, and support both</td><td>Expected in design-system components</td></tr>
<tr><td><code>asChild</code> / Slot</td><td>Merge a component's behaviour onto the child element you pass</td><td>Radix: <code>&lt;Dialog.Trigger asChild&gt;&lt;MyButton/&gt;&lt;/Dialog.Trigger&gt;</code></td></tr>
<tr><td>Polymorphic <code>as</code> prop</td><td><code>&lt;Text as="h2"&gt;</code> renders a different element</td><td>Common; tricky to type</td></tr>
<tr><td>Render props</td><td><code>&lt;List renderItem={i =&gt; …} /&gt;</code></td><td>Still useful for virtualised lists and tables</td></tr>
<tr><td>Higher-order components</td><td><code>withAuth(Page)</code> wraps a component</td><td>Mostly replaced by hooks; still found in older code</td></tr>
<tr><td>Headless components</td><td>Logic and accessibility without styles (TanStack Table, Downshift, React Aria)</td><td>Pairs with your own design system</td></tr>
<tr><td>Container / presentational</td><td>Data fetching separated from pure UI</td><td>RSC (server fetches) plus client UI is the modern form</td></tr>
</tbody></table></div>`}],
['re-rerender',{id:'re-perf',h:'React performance toolkit',body:`
<ol>
<li><b>Measure first:</b> use the React DevTools Profiler (enable "Record why each component rendered") and Chrome Performance with CPU throttling. Optimise the slow commits, not every render.</li>
<li><b>Fix the structure:</b> move state down, lift content up as <code>children</code>, split contexts, and avoid one huge component re-rendering on every keystroke.</li>
<li><b>Memoise where it pays:</b> <code>memo</code> for expensive children with stable props, <code>useMemo</code> for expensive calculations or to keep references stable, <code>useCallback</code> for callbacks passed to memoised children or used as dependencies. The <b>React Compiler</b> automates this.</li>
<li><b>Render less:</b> virtualise long lists and tables, paginate, and use <code>content-visibility: auto</code> for long pages.</li>
<li><b>Ship less JS:</b> keep heavy UI in Server Components, use <code>React.lazy</code> and <code>next/dynamic</code> for heavy client widgets, audit dependencies, and use lighter libraries (date-fns instead of moment).</li>
<li><b>Keep input responsive:</b> <code>useTransition</code> or <code>useDeferredValue</code> for heavy updates triggered by typing, debounced search, and moving work to a worker.</li>
<li><b>Data:</b> avoid request waterfalls (parent fetch, then child fetch). Fetch in parallel, prefetch on hover, and use Suspense streaming so slow data doesn't block the whole page.</li>
<li><b>Context churn:</b> split providers, memoise <code>value</code>, or use a selector store so a cart update doesn't re-render the entire app.</li>
</ol>
<p>Anti-patterns: a context holding the whole app state, an inline object passed as context value, <code>key={Math.random()}</code>, effects chained to sync state, and huge lists rendered at once.</p>`}],
['re-concurrent',{id:'re-errors',h:'Error boundaries',body:`
<pre><code>class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }        // render fallback
  componentDidCatch(error, info) { Sentry.captureException(error, { extra: info }); }  // log it
  render() {
    if (this.state.error) return this.props.fallback({ reset: () =&gt; this.setState({ error: null }) });
    return this.props.children;
  }
}</code></pre>
<ul>
<li>They catch errors thrown <b>while rendering</b>, in lifecycle methods and in constructors below them. They don't catch errors in event handlers, async code (setTimeout, promises) or SSR, or errors thrown by the boundary itself.</li>
<li>Error boundaries still have to be class components. In practice use <code>react-error-boundary</code> (<code>&lt;ErrorBoundary FallbackComponent resetKeys={[id]}&gt;</code> plus <code>useErrorBoundary</code> to send async errors to it).</li>
<li><b>Granularity:</b> put one around the whole app (a "Something went wrong" page) and one around each independent widget, so a broken chart doesn't take down the page.</li>
<li><b>Pair them with Suspense:</b> Suspense handles loading, the boundary handles failure. TanStack Query's <code>throwOnError</code> and suspense modes feed both.</li>
<li><b>Next.js:</b> <code>error.tsx</code> per route segment (a client component with <code>reset()</code>), <code>global-error.tsx</code> for the root layout, <code>not-found.tsx</code> with <code>notFound()</code>.</li>
<li>React 19 adds <code>onCaughtError</code> and <code>onUncaughtError</code> options on <code>createRoot</code> for central logging.</li>
</ul>`}],
['re-errors',{id:'re-forms',h:'Forms in React',body:`
<ul>
<li><b>Controlled forms</b> re-render on every keystroke. That's fine for small forms; large ones get sluggish. <b>React Hook Form</b> uses uncontrolled inputs registered with refs, so only fields with errors re-render.</li>
<li><b>Schema validation:</b> a zod or valibot schema defines types and rules once. Use it on the client (RHF <code>zodResolver</code>) and again on the server, with <code>z.infer</code> for TypeScript types.</li>
<li><b>React 19 actions</b> give progressive enhancement: <code>&lt;form action={createPost}&gt;</code> works before JS loads when the action is a Next.js server action.</li>
</ul>
<pre><code>'use client';
function NewPost() {
  const [state, formAction, pending] = useActionState(createPost, { errors: {} });
  return (
    &lt;form action={formAction}&gt;
      &lt;label htmlFor="title"&gt;Title&lt;/label&gt;
      &lt;input id="title" name="title" aria-invalid={!!state.errors.title} aria-describedby="title-err" /&gt;
      {state.errors.title &amp;&amp; &lt;p id="title-err" role="alert"&gt;{state.errors.title}&lt;/p&gt;}
      &lt;button disabled={pending}&gt;{pending ? 'Saving…' : 'Publish'}&lt;/button&gt;
    &lt;/form&gt;
  );
}</code></pre>
<ul>
<li><b>Validation UX:</b> validate on blur, or on submit then on change. Don't show errors while the user is still typing for the first time. Move focus to the first invalid field on submit, link errors with <code>aria-describedby</code>, and mark invalid fields with <code>aria-invalid</code>.</li>
<li>Prevent double submits with a pending state, and make the server idempotent anyway.</li>
<li>For complex wizards, keep each step's state in a parent or a store and validate each step against part of the schema.</li>
</ul>`}],
['re-forms',{id:'re-data',h:'Data fetching patterns',body:`
<p><b>Why not just fetch in useEffect?</b> It's possible, but you have to handle race conditions (abort or an "ignore" flag), loading and error states, caching, deduplication, refetch on focus, retries, waterfalls (child effects start only after the parent renders), Strict Mode double calls, and having no SSR data.</p>
<pre><code>useEffect(() =&gt; {
  const ctrl = new AbortController();
  fetch('/api/user/' + id, { signal: ctrl.signal }).then(r =&gt; r.json()).then(setUser)
    .catch(e =&gt; { if (e.name !== 'AbortError') setError(e); });
  return () =&gt; ctrl.abort();                 // a stale response can't overwrite a newer one
}, [id]);</code></pre>
<ul>
<li><b>TanStack Query</b> handles all of the above: <code>useQuery({ queryKey: ['user', id], queryFn })</code>, <code>useMutation</code> with <code>onMutate</code> for optimistic updates and rollback on error, <code>useInfiniteQuery</code> for feeds, <code>prefetchQuery</code> on hover, and <code>useSuspenseQuery</code>.</li>
<li><b>Server Components</b> fetch on the server, close to the data, with <code>await db.query()</code> directly. Start independent requests together with <code>Promise.all</code>, or let sibling Suspense boundaries stream separately.</li>
<li><b>Waterfalls</b> are the biggest data-loading performance problem. Hoist fetches up to the route level, prefetch in loaders, or pass promises down and <code>use()</code> them in children.</li>
<li>Optimistic UI: update the cache immediately, roll back if the request fails, and invalidate once it settles. React 19 <code>useOptimistic</code> covers the same idea for actions.</li>
<li>Pagination: cursor-based (stable with live data) beats offset-based. Keep the previous page visible while the next loads (<code>placeholderData: keepPreviousData</code>).</li>
<li>Real-time: subscribe with WebSockets or SSE, then call <code>queryClient.setQueryData</code> or invalidate.</li>
</ul>`}],
['re-rsc',{id:'re-next',h:'Next.js App Router essentials',body:`
<div class="tbl"><table><thead><tr><th>File</th><th>Role</th></tr></thead><tbody>
<tr><td><code>page.tsx</code></td><td>The route's UI, which makes the segment publicly routable</td></tr>
<tr><td><code>layout.tsx</code></td><td>Wraps child segments and <b>persists</b> across navigation (state is kept)</td></tr>
<tr><td><code>template.tsx</code></td><td>Like layout but remounts on every navigation</td></tr>
<tr><td><code>loading.tsx</code></td><td>An automatic Suspense fallback for the segment</td></tr>
<tr><td><code>error.tsx</code> / <code>not-found.tsx</code></td><td>Error boundary / 404 UI</td></tr>
<tr><td><code>route.ts</code></td><td>API endpoint (GET, POST handlers) using Web Request and Response</td></tr>
<tr><td><code>proxy.ts</code></td><td>Runs before routing: auth redirects, rewrites, i18n, headers (called <code>middleware.ts</code> before Next 16)</td></tr>
<tr><td><code>[id]</code>, <code>[...slug]</code>, <code>[[...slug]]</code></td><td>Dynamic, catch-all and optional catch-all segments</td></tr>
<tr><td><code>(group)</code></td><td>A route group that organises files without affecting the URL; allows different layouts</td></tr>
<tr><td><code>@slot</code> / <code>(.)photo</code></td><td>Parallel routes / intercepting routes, used for modals with their own URL</td></tr>
</tbody></table></div>
<ul>
<li><b>Server actions</b> (<code>'use server'</code>) are async functions that run on the server, called from forms or client code. They're public POST endpoints, so always authenticate and validate inside them.</li>
<li><b>Metadata:</b> export <code>metadata</code> or <code>generateMetadata</code> for title, OG tags and canonical. <code>generateStaticParams</code> pre-builds dynamic routes.</li>
<li><b>Static vs dynamic:</b> a route is static unless it uses dynamic APIs (cookies, headers, searchParams) or uncached data. Check the build output.</li>
<li><b>Runtime:</b> Node.js. The older Edge runtime is deprecated in Next 16.</li>
<li><code>next/image</code> (responsive, lazy, AVIF/WebP), <code>next/font</code> (self-hosted, no layout shift), <code>next/script</code> (loading strategies), <code>next/link</code> (prefetching).</li>
<li>Server-only code: <code>import 'server-only'</code> fails the build if a module leaks into client bundles.</li>
</ul>`}],
['re-next',{id:'re-statemgmt',h:'State management libraries',body:`
<pre><code>// Redux Toolkit
const cart = createSlice({
  name: 'cart', initialState: { items: [] },
  reducers: { add(state, a) { state.items.push(a.payload); } },     // Immer: "mutations" are safe
});
const selectTotal = createSelector([s =&gt; s.cart.items], items =&gt; items.reduce((t, i) =&gt; t + i.price, 0));
const total = useSelector(selectTotal);    // re-renders only when the total changes

// Zustand
const useCart = create(set =&gt; ({ items: [], add: i =&gt; set(s =&gt; ({ items: [...s.items, i] })) }));
const count = useCart(s =&gt; s.items.length);  // selector subscription</code></pre>
<div class="tbl"><table><thead><tr><th>Tool</th><th>Model</th><th>Best for</th></tr></thead><tbody>
<tr><td>Context + useReducer</td><td>Built in</td><td>Low-frequency global values; small apps</td></tr>
<tr><td>Redux Toolkit</td><td>Single store, actions, reducers, middleware; DevTools time travel</td><td>Large teams and complex domains; RTK Query for server data; <code>createEntityAdapter</code> for normalised collections</td></tr>
<tr><td>Zustand</td><td>Small hook-based store with selectors</td><td>Most apps needing global client state, with minimal boilerplate</td></tr>
<tr><td>Jotai / Recoil</td><td>Atomic state; components subscribe to individual atoms</td><td>Fine-grained, interdependent state such as editors and canvases</td></tr>
<tr><td>TanStack Query / RTK Query / SWR</td><td>Server-state caches</td><td>Anything that comes from an API. Not "global state".</td></tr>
<tr><td>XState</td><td>State machines and statecharts</td><td>Complex flows: checkout, wizards, media players</td></tr>
</tbody></table></div>
<p><b>Normalise</b> relational data (<code>{ ids: [], entities: { [id]: item } }</code>) so an update happens in one place. Most "we need Redux" cases turn out to be server state, which belongs in a query cache.</p>`}],
['re-statemgmt',{id:'re-testing',h:'Testing React applications',body:`
<ul>
<li><b>The testing trophy:</b> static checks (TypeScript, ESLint) at the base, many <b>integration</b> tests (a component plus its children, with a mocked network), some unit tests for pure logic, and a few <b>end-to-end</b> tests for critical journeys.</li>
<li><b>React Testing Library principle:</b> test what the user sees, not implementation details. Query by role first: <code>getByRole('button', { name: /save/i })</code>, then label, text, and <code>getByTestId</code> as a last resort. If you can't find an element by role, it's probably an accessibility bug too.</li>
<li><code>getBy</code> throws if the element is missing, <code>queryBy</code> returns null (use it for asserting absence), and <code>findBy</code> is async and waits.</li>
<li>Use <code>@testing-library/user-event</code> (<code>await user.type(input, 'hi')</code>) instead of <code>fireEvent</code>; it simulates real event sequences.</li>
<li><b>MSW</b> (Mock Service Worker) mocks the network layer, so the same handlers work in tests, Storybook and local development. It's better than mocking fetch or axios modules directly.</li>
<li><code>renderHook</code> tests custom hooks. Wrap components that need providers (QueryClient, Router, Redux) in a custom <code>render</code>.</li>
<li><b>Vitest</b> (fast, Vite-native) or Jest for unit and integration tests. <b>Playwright</b> for E2E across browsers, with auto-waiting, traces and parallel runs. Run E2E against preview deployments in CI.</li>
<li><b>Visual regression:</b> Chromatic or Playwright screenshots. <b>Accessibility:</b> jest-axe or @axe-core/playwright.</li>
<li>Avoid testing internal state, snapshotting huge trees, and asserting on class names. Prefer behaviour such as "clicking Delete removes the row and shows Undo".</li>
</ul>`}],
['re-testing',{id:'re-ts',h:'TypeScript with React',body:`
<pre><code>type ButtonProps = React.ComponentProps&lt;'button'&gt; &amp; {      // every native button prop
  variant?: 'primary' | 'ghost';
  loading?: boolean;
};
function Button({ variant = 'primary', loading, children, ...rest }: ButtonProps) { … }

// Discriminated unions make impossible states impossible
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: User }
  | { status: 'error'; error: string };

// Generic component
function List&lt;T&gt;({ items, render }: { items: T[]; render: (item: T) =&gt; React.ReactNode }) { … }

// Events and refs
const onChange = (e: React.ChangeEvent&lt;HTMLInputElement&gt;) =&gt; setQ(e.target.value);
const inputRef = useRef&lt;HTMLInputElement&gt;(null);</code></pre>
<ul>
<li>Use <code>React.ReactNode</code> for anything renderable (children). <code>JSX.Element</code> is narrower: a single element only.</li>
<li>Utility types: <code>Partial</code>, <code>Required</code>, <code>Pick</code>, <code>Omit</code>, <code>Record</code>, <code>ReturnType</code>, <code>Awaited</code>, <code>NonNullable</code>, and <code>ComponentProps&lt;typeof Comp&gt;</code> to reuse another component's props.</li>
<li><code>as const</code> gives literal tuples and readonly objects. <code>satisfies</code> checks a value against a type without widening it, which is great for config and route maps.</li>
<li>Narrow <code>unknown</code> (from catch blocks or JSON) with type guards or zod parsing. Avoid <code>any</code>; enable <code>strict</code> and <code>noUncheckedIndexedAccess</code>.</li>
<li>Type API responses at the boundary: zod schemas, or generated types from OpenAPI or GraphQL codegen.</li>
</ul>`}]];
ADDQ.react=[
{q:`Why should you never define a component inside another component's body?`,o:[`It's a syntax error`,`It gets a new identity each render, so React remounts it and its state is lost`,`Hooks stop working`,`It can't receive props`],a:1,e:`A different function reference means a different element type to the reconciler.`},
{q:`user.name = "x"; setUser(user); What happens?`,o:[`Re-render with the new name`,`No re-render, because it's the same object reference`,`Error thrown`,`Double render`],a:1,e:`Object.is(prev, next) is true. Create a new object instead.`},
{q:`An error thrown inside an onClick handler is caught by an error boundary?`,o:[`Yes`,`No, boundaries only catch errors during rendering and lifecycles`,`Only in production`,`Only with Suspense`],a:1,e:`Use try/catch in handlers, or useErrorBoundary from react-error-boundary.`},
{q:`Which RTL query should you prefer?`,o:[`getByTestId`,`getByRole`,`container.querySelector`,`getByClassName`],a:1,e:`Role queries mirror how assistive tech and users find elements.`},
{q:`Which hook subscribes safely to an external store like Redux or matchMedia?`,o:[`useEffect + useState`,`useSyncExternalStore`,`useMemo`,`useLayoutEffect`],a:1,e:`It prevents tearing in concurrent rendering and supports server snapshots.`},
{q:`In the App Router, which file keeps its state across navigations between sibling pages?`,o:[`template.tsx`,`layout.tsx`,`page.tsx`,`loading.tsx`],a:1,e:`Layouts persist; templates remount.`},
{q:`Best TypeScript pattern for async UI state?`,o:[`Separate booleans isLoading, isError, data?`,`A discriminated union on status`,`any`,`An enum of strings plus optional fields`],a:1,e:`Each status carries exactly the fields that exist in it, so impossible combinations can't be written.`}];
