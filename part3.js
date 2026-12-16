{id:'security',n:5,title:'Security',meta:'XSS, CSRF, CORS, CSP',lead:'The attacks a frontend can prevent or cause: script injection, forged requests, cross-origin rules, and the headers and storage choices that shut them down.',
secs:[
{id:'sec-xss',k:'5.1',h:'Cross-site scripting (XSS)',viz:'xss',body:`
<p>XSS means an attacker’s script runs inside your origin. From there it can read the DOM, call your APIs with the user’s cookies, and steal any token JavaScript can reach.</p>
<div class="tbl"><table><thead><tr><th>Type</th><th>Where the payload lives</th></tr></thead><tbody>
<tr><td>Stored</td><td>Saved in your database (a comment or profile name) and served to every viewer</td></tr>
<tr><td>Reflected</td><td>In the URL or request, echoed straight back by the server</td></tr>
<tr><td>DOM-based</td><td>Never touches the server. Client JS writes <code>location.hash</code> or a query parameter into a dangerous sink</td></tr>
</tbody></table></div>
<p><b>Dangerous sinks:</b> <code>innerHTML</code>, <code>outerHTML</code>, <code>document.write</code>, <code>eval</code>, <code>new Function</code>, <code>setTimeout(string)</code>, <code>href</code> or <code>src</code> set to <code>javascript:</code> URLs, and React’s <code>dangerouslySetInnerHTML</code>.</p>
<ul>
<li>React escapes every value rendered as text. The remaining holes are <code>dangerouslySetInnerHTML</code>, user-controlled <code>href</code> values (validate the protocol is http or https), spreading user objects into props, and SSR state serialised into a script tag without escaping <code>&lt;/script&gt;</code>.</li>
<li>If you must render user HTML (markdown, a rich-text editor), sanitise it with <b>DOMPurify</b> on the client and validate on the server too.</li>
<li><b>Trusted Types</b> combined with CSP <code>require-trusted-types-for 'script'</code> makes the browser reject raw strings passed to sinks.</li>
<li>CSP is the second line of defence: even if injection happens, the script is blocked.</li>
</ul>`},
{id:'sec-csrf',k:'5.2',h:'CSRF and SameSite cookies',viz:'csrf',body:`
<p>Cross-site request forgery works because browsers attach cookies to requests based on the <b>destination</b>, not on which site started the request. A malicious page submits a form to <code>bank.com/transfer</code>, and the user’s session cookie goes along with it.</p>
<ul>
<li><code>SameSite=Lax</code> (the default in modern browsers) sends the cookie on top-level GET navigations but not on cross-site POSTs, iframes or fetches. That blocks the classic attack.</li>
<li><code>SameSite=Strict</code> never sends it cross-site, not even when the user follows a link from email. That’s safest, but the user arrives looking logged out.</li>
<li><code>SameSite=None; Secure</code> is needed for real third-party use, such as embeds and SSO iframes, and brings the CSRF risk back.</li>
<li>Defence in depth: <b>CSRF tokens</b> (synchroniser or double-submit), checking the <code>Origin</code> header, and requiring a custom header such as <code>X-Requested-With</code>. A custom header forces a CORS preflight, which an attacker’s page can’t pass.</li>
<li>GET requests must never change state. Lax still sends cookies on top-level GETs.</li>
</ul>
<p>Site vs origin: <b>origin</b> is scheme + host + port. <b>Site</b> is scheme + registrable domain, so <code>app.example.com</code> and <code>api.example.com</code> are same-site but cross-origin.</p>`},
{id:'sec-cors',k:'5.3',h:'Same-origin policy and CORS',viz:'cors',body:`
<p>The <b>same-origin policy</b> lets a page send a request to another origin, but not <b>read the response</b>. CORS is how a server opts in to letting specific origins read it. CORS protects users' data on servers. It is not a defence for your own API against curl or Postman.</p>
<ul>
<li>A <b>simple request</b> (GET, HEAD or POST with only safelisted headers and a content type of form-urlencoded, multipart or text/plain) is sent directly. The browser then checks <code>Access-Control-Allow-Origin</code> on the response.</li>
<li>Anything else, such as PUT or DELETE, <code>Content-Type: application/json</code> or an <code>Authorization</code> header, first triggers an <b>OPTIONS preflight</b>. The server must answer with the allowed methods and headers. <code>Access-Control-Max-Age</code> caches that answer.</li>
<li>With credentials (<code>fetch(url, { credentials: 'include' })</code>), the server must echo the exact origin, not <code>*</code>, and send <code>Access-Control-Allow-Credentials: true</code>.</li>
<li>A CORS error means the request often did reach the server; the browser just refused to show you the response.</li>
<li>In development, get around CORS with a dev-server proxy, or route calls through a Next.js route handler or BFF so the browser only ever talks to its own origin.</li>
</ul>`},
{id:'sec-csp',k:'5.4',h:'CSP and security headers',viz:'csp',body:`
<div class="tbl"><table><thead><tr><th>Header</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>Content-Security-Policy</code></td><td>An allowlist of script, style, image and connect sources. Prefer a <b>strict CSP</b>: <code>script-src 'nonce-r4nd0m' 'strict-dynamic'</code> instead of host lists.</td></tr>
<tr><td><code>frame-ancestors 'none'</code></td><td>Clickjacking defence: stops other sites framing your page. It replaces <code>X-Frame-Options</code>.</td></tr>
<tr><td><code>Strict-Transport-Security</code></td><td>HTTPS only, for <code>max-age</code> seconds. Add <code>preload</code> for the browser’s built-in list.</td></tr>
<tr><td><code>X-Content-Type-Options: nosniff</code></td><td>Stops the browser guessing a script MIME type for user uploads.</td></tr>
<tr><td><code>Referrer-Policy</code></td><td><code>strict-origin-when-cross-origin</code> stops paths and tokens in URLs leaking to other sites.</td></tr>
<tr><td><code>Permissions-Policy</code></td><td>Turns off camera, geolocation and similar APIs for the page and its iframes.</td></tr>
<tr><td>COOP / COEP</td><td>Cross-origin isolation, needed for <code>SharedArrayBuffer</code>.</td></tr>
</tbody></table></div>
<p>Roll a new CSP out with <code>Content-Security-Policy-Report-Only</code> first and collect violation reports. <b>Subresource Integrity</b> (<code>integrity="sha384-…"</code>) pins the exact bytes of a CDN script.</p>`},
{id:'sec-auth',k:'5.5',h:'Tokens, auth and the supply chain',body:`
<div class="tbl"><table><thead><tr><th>Where the token lives</th><th>XSS can steal it?</th><th>CSRF risk?</th><th>Verdict</th></tr></thead><tbody>
<tr><td>localStorage</td><td>yes</td><td>no</td><td>Avoid for long-lived tokens</td></tr>
<tr><td>JS memory (variable)</td><td>yes, while the page is open</td><td>no</td><td>OK for short access tokens, lost on reload</td></tr>
<tr><td>httpOnly, Secure, SameSite cookie</td><td>no (JS can’t read it)</td><td>mitigated by SameSite and tokens</td><td>Best default for sessions and refresh tokens</td></tr>
</tbody></table></div>
<ul>
<li>A common pattern: a short-lived access token kept in memory, plus a refresh token in an httpOnly cookie that’s <b>rotated</b> on every use. Even better is a BFF that keeps tokens server-side entirely.</li>
<li>SPAs and mobile apps should use OAuth Authorization Code with <b>PKCE</b>. The implicit flow is deprecated.</li>
<li>Everything in your bundle is public. In Next.js, any <code>NEXT_PUBLIC_*</code> value ships to the browser. Never put secret keys there.</li>
<li><b>Supply chain:</b> commit lockfiles, run <code>npm audit</code> or Dependabot, pin versions, and be careful with postinstall scripts. Malicious packages are a real and recurring attack.</li>
<li>Authorise every request on the server. Hiding a button in the UI is UX, not security.</li>
</ul>`}],
quiz:[
{q:'React escapes rendered strings. Which of these is still an XSS risk?',o:['{user.name} in JSX','<a href={user.website}> with user input','className={user.theme}','useState(user.bio)'],a:1,e:'An href of javascript:alert(1) runs code when clicked. Validate that the protocol is http or https.'},
{q:'Which cookie attribute stops JavaScript from reading the cookie?',o:['Secure','SameSite=Strict','HttpOnly','Path=/'],a:2,e:'HttpOnly hides the cookie from document.cookie, so XSS can’t read it. The browser still sends it with requests.'},
{q:'fetch with Content-Type: application/json to another origin will…',o:['be sent as a simple request','trigger an OPTIONS preflight first','always fail','skip CORS'],a:1,e:'application/json isn’t a safelisted content type, so the browser sends a preflight.'},
{q:'A CORS response uses Access-Control-Allow-Origin: * and the request has credentials: include. Result?',o:['Works','The browser blocks reading the response','The server rejects it','Cookies are dropped silently but the response is readable'],a:1,e:'Credentialed requests need the exact origin echoed back, plus Allow-Credentials: true.'},
{q:'Which header stops your site being framed for clickjacking?',o:['CSP frame-ancestors','HSTS','Referrer-Policy','nosniff'],a:0,e:'frame-ancestors (or the older X-Frame-Options) controls who can embed your page.'},
{q:'app.example.com calls api.example.com. They are…',o:['same-origin and same-site','cross-origin but same-site','cross-site','same-origin, different site'],a:1,e:'The hosts differ, so it’s cross-origin. The registrable domain is the same, so it’s same-site and SameSite cookies are still sent.'}]},

{id:'storage',n:6,title:'Storage',meta:'Cookies, Web Storage, IndexedDB',lead:'Every place a browser can keep data, what each costs, who can read it, and how long it survives.',
secs:[
{id:'st-overview',k:'6.1',h:'The storage map',viz:'storechooser',body:`
<div class="tbl"><table><thead><tr><th>API</th><th>Capacity</th><th>API style</th><th>Sent to server</th><th>Lifetime</th><th>Scope</th></tr></thead><tbody>
<tr><td>Cookies</td><td>about 4 KB each</td><td>string, sync</td><td>yes, every request</td><td>session or Expires</td><td>domain + path</td></tr>
<tr><td>localStorage</td><td>about 5 MB</td><td>string, sync</td><td>no</td><td>until cleared</td><td>origin</td></tr>
<tr><td>sessionStorage</td><td>about 5 MB</td><td>string, sync</td><td>no</td><td>until the tab closes</td><td>origin + tab</td></tr>
<tr><td>IndexedDB</td><td>a share of free disk</td><td>structured, async</td><td>no</td><td>until evicted or cleared</td><td>origin</td></tr>
<tr><td>Cache API</td><td>a share of free disk</td><td>Request/Response, async</td><td>no</td><td>until evicted or cleared</td><td>origin</td></tr>
<tr><td>OPFS</td><td>a share of free disk</td><td>files, async or sync in workers</td><td>no</td><td>until evicted or cleared</td><td>origin</td></tr>
</tbody></table></div>
<p>All of these except cookies are partitioned by <b>origin</b>, so <code>http://</code> and <code>https://</code> versions of a site can’t read each other’s data. Answer the questions in the chooser below to see which fits.</p>`},
{id:'st-cookies',k:'6.2',h:'Cookies in depth',viz:'cookie',body:`
<p>The server sets a cookie with <code>Set-Cookie</code>, and the browser sends it back automatically in a <code>Cookie</code> header on matching requests. That automatic sending is why cookies suit sessions, and also why they’re the CSRF vector.</p>
<ul>
<li><code>Domain</code>: leave it out for a host-only cookie (the safest choice). <code>Domain=example.com</code> shares the cookie with every subdomain.</li>
<li><code>Path</code> narrows which URLs receive it. It is not a security boundary.</li>
<li><code>Expires</code> or <code>Max-Age</code> make it persistent; without either it’s a session cookie. Safari caps cookies written by JavaScript at 7 days.</li>
<li><code>Secure</code> sends it only over HTTPS. <code>HttpOnly</code> hides it from JS. <code>SameSite</code> controls cross-site sending.</li>
<li><code>Partitioned</code> (CHIPS) gives a third-party embed its own cookie jar per top-level site, as third-party cookies are being phased out.</li>
<li>Prefixes: <code>__Host-</code> requires Secure, Path=/ and no Domain, which locks the cookie to the exact host.</li>
<li>Every cookie travels with every matching request, images included. Keep them small and serve static assets from a cookieless domain or CDN.</li>
</ul>`},
{id:'st-web',k:'6.3',h:'localStorage and sessionStorage',body:`
<ul>
<li>A synchronous API that blocks the main thread and only stores strings. You have to <code>JSON.stringify</code> and <code>JSON.parse</code> yourself, and parse can throw on corrupt data.</li>
<li>Calls can throw: <code>QuotaExceededError</code>, storage disabled by the user, or an iframe with blocked storage. Always wrap them in <code>try/catch</code>.</li>
<li><code>sessionStorage</code> is per tab. Duplicating a tab copies it; opening a new tab starts empty.</li>
<li>The <code>storage</code> event fires in <b>other</b> tabs of the same origin when localStorage changes. You can use it to sync logout across tabs, or use <code>BroadcastChannel</code>.</li>
<li>Reading it during SSR crashes, because <code>window</code> doesn’t exist. Read it in an effect, or use <code>useSyncExternalStore</code> with a server snapshot to avoid hydration mismatches.</li>
<li>Good for: theme, UI preferences, drafts, feature-flag overrides. Bad for: tokens, large data, anything sensitive.</li>
</ul>
<pre><code>function usePersisted(key, initial) {
  const [v, setV] = useState(initial);
  useEffect(() =&gt; { try { const s = localStorage.getItem(key);
    if (s != null) setV(JSON.parse(s)); } catch {} }, [key]);
  useEffect(() =&gt; { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
}</code></pre>`},
{id:'st-idb',k:'6.4',h:'IndexedDB, Cache API, quotas',body:`
<ul>
<li><b>IndexedDB</b> is a transactional object store with indexes. It stores structured-clone values (objects, Blobs, Dates, Maps) and is asynchronous. The raw API is event-based and verbose, so use <code>idb</code> or <b>Dexie</b>. It’s the right choice for offline data, large lists and queued mutations in a PWA.</li>
<li>Schema changes happen in <code>onupgradeneeded</code>, triggered by bumping the version number. An open connection in another tab can block the upgrade, so handle <code>onblocked</code> and <code>versionchange</code>.</li>
<li>The <b>Cache API</b> stores Request and Response pairs and is mainly used by service workers. It’s covered in Module 7.</li>
<li><b>Quotas:</b> browsers share a pool of disk space across origins. <code>navigator.storage.estimate()</code> reports usage and quota. Under storage pressure, "best-effort" origins are evicted whole, least recently used first. <code>navigator.storage.persist()</code> asks for persistent storage.</li>
<li>Safari evicts all script-writable storage for sites the user hasn’t interacted with for 7 days, unless the site is an installed home-screen web app. Never treat client storage as the source of truth.</li>
</ul>`}],
quiz:[
{q:'Which storage is sent to the server automatically on every matching request?',o:['localStorage','Cookies','IndexedDB','sessionStorage'],a:1,e:'Only cookies are attached to requests automatically.'},
{q:'A user opens your app in a new tab. What does sessionStorage contain there?',o:['A copy of the other tab','Nothing, it starts empty','The same live object','Whatever localStorage has'],a:1,e:'sessionStorage is per tab. Only duplicating a tab copies it.'},
{q:'You need to store 50 MB of offline records with indexes. Best choice?',o:['localStorage','Cookies','IndexedDB','sessionStorage'],a:2,e:'IndexedDB is asynchronous, structured, indexed and limited only by the shared disk quota.'},
{q:'Which cookie prefix forces Secure, Path=/ and no Domain attribute?',o:['__Secure-','__Host-','__Same-','__Http-'],a:1,e:'__Host- locks the cookie to the exact host over HTTPS.'},
{q:'Why does reading localStorage in a component body cause a Next.js hydration warning?',o:['localStorage is async','The server renders without it, so the first client render produces different output','React forbids it','It is too slow'],a:1,e:'The server HTML was rendered without that value. Read it in an effect or with useSyncExternalStore and a server snapshot.'},
{q:'How do you sync logout across open tabs of the same origin?',o:['A cookie with SameSite','The storage event or BroadcastChannel','sessionStorage','A service worker cache'],a:1,e:'Both notify other tabs of the same origin when something changes.'}]},

{id:'caching',n:7,title:'Caching',meta:'HTTP cache, CDN, SW, app cache',lead:'Where responses get cached between your server and the screen, the headers that control each layer, and the strategies for assets, HTML, APIs and offline use.',
secs:[
{id:'ca-layers',k:'7.1',h:'The cache layers',viz:'layers',body:`
<p>A request passes through several caches on its way to your server. Every layer that answers saves time, and every layer is somewhere a stale copy can hide.</p>
<ul>
<li><b>Memory cache:</b> the current page’s resources, such as an image already used once. It disappears when the tab closes.</li>
<li><b>Service worker:</b> your own code intercepts <code>fetch</code> and can answer from the Cache API.</li>
<li><b>HTTP disk cache:</b> obeys <code>Cache-Control</code>. It’s partitioned by top-level site, so a shared CDN copy of a library is no longer reused across sites.</li>
<li><b>CDN / edge:</b> a shared cache close to the user. It obeys <code>s-maxage</code> and supports purging.</li>
<li><b>Origin:</b> the server’s own caches (Redis, the Next.js data cache), then the database.</li>
</ul>
<p>The browser’s back/forward cache is a separate thing: a snapshot of the whole page in memory.</p>`},
{id:'ca-http',k:'7.2',h:'HTTP caching headers',viz:'httpcache',body:`
<div class="tbl"><table><thead><tr><th>Directive</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>max-age=N</code></td><td>Fresh for N seconds. Served from cache without any request.</td></tr>
<tr><td><code>s-maxage=N</code></td><td>Same, but only for shared caches such as CDNs.</td></tr>
<tr><td><code>no-cache</code></td><td>May be stored, but must be <b>revalidated</b> before every use. It doesn’t mean "don’t cache".</td></tr>
<tr><td><code>no-store</code></td><td>Never stored anywhere. Use it for sensitive data.</td></tr>
<tr><td><code>private</code> / <code>public</code></td><td>private means browser only, never a CDN. Use it for personalised responses.</td></tr>
<tr><td><code>immutable</code></td><td>Never revalidate while fresh, even when the user reloads.</td></tr>
<tr><td><code>stale-while-revalidate=N</code></td><td>Serve the stale copy for up to N more seconds while fetching a fresh one in the background.</td></tr>
</tbody></table></div>
<p><b>Revalidation:</b> the server sends a validator, either <code>ETag: "abc"</code> or <code>Last-Modified</code>. Once the copy is stale, the browser asks again with <code>If-None-Match: "abc"</code>. If nothing changed, the server replies <b>304 Not Modified</b> with no body: one round trip, almost no bytes.</p>
<p><code>Vary: Accept-Encoding</code> (or <code>Accept-Language</code>, <code>Cookie</code>) tells caches to store separate copies per value of that header. <code>Vary: Cookie</code> on a CDN effectively turns caching off.</p>
<p>Without any Cache-Control, browsers apply <b>heuristic caching</b> of about 10% of the time since Last-Modified. That’s a common source of "users see the old version" bugs.</p>`},
{id:'ca-strategy',k:'7.3',h:'A production caching recipe',body:`
<pre><code># Hashed static assets: main.3f9a1c.js, logo.8b2e.svg
Cache-Control: public, max-age=31536000, immutable

# HTML documents: always check, so new deploys show up
Cache-Control: no-cache          # with an ETag, so the answer is usually a cheap 304

# Personalised API JSON
Cache-Control: private, no-cache   # or no-store if it’s sensitive

# Public API / ISR page at the CDN
Cache-Control: public, s-maxage=60, stale-while-revalidate=300</code></pre>
<ul>
<li><b>Cache busting</b> through content hashes in filenames is the key idea. A new deploy produces new URLs, so assets can be cached forever. Only the HTML, which references them, needs revalidating.</li>
<li>Never give HTML a long max-age. Users would keep loading old HTML that points at deleted chunks, the "ChunkLoadError after deploy" bug. Handle that error by reloading once.</li>
<li>Purge the CDN, or use cache tags (Next.js <code>revalidateTag</code>), when content changes ahead of its TTL.</li>
</ul>`},
{id:'ca-sw',k:'7.4',h:'Service worker strategies',viz:'swstrat',body:`
<p>A service worker is a script that runs separately from your pages and acts as a programmable network proxy. It handles the <code>install</code>, <code>activate</code> and <code>fetch</code> events. It requires HTTPS and only controls pages within its scope.</p>
<ul>
<li><b>Lifecycle:</b> a new service worker installs, then <b>waits</b> until every tab using the old one closes. <code>skipWaiting()</code> and <code>clients.claim()</code> take over immediately, but that risks mixing old pages with new assets. Many apps show a "New version available, reload?" prompt instead.</li>
<li>Precache the app shell during install; delete old caches during activate.</li>
<li>Use <b>Workbox</b> rather than hand-writing routing. Bugs here are sticky: a broken service worker keeps serving until it’s replaced.</li>
<li>Background Sync and Push need a service worker, and are the backbone of a PWA.</li>
</ul>`},
{id:'ca-app',k:'7.5',h:'Application-level caching',viz:'rq',body:`
<p><b>TanStack Query</b> is a client-side cache for server state, keyed by <code>queryKey</code>.</p>
<ul>
<li><code>staleTime</code> (default 0): how long data counts as fresh. Fresh data is served with no refetch.</li>
<li><code>gcTime</code> (default 5 minutes, formerly cacheTime): how long an <b>unused</b> query stays in memory after its last observer unmounts.</li>
<li>Stale data is shown straight away and refetched in the background on mount, window focus or reconnect: stale-while-revalidate inside your app.</li>
<li>After a mutation, call <code>invalidateQueries</code> to mark data stale, or update the cache directly with <code>setQueryData</code> for optimistic UI.</li>
</ul>
<p><b>Next.js App Router caches:</b> the request memoisation of <code>fetch</code> within one render, the Data Cache (<code>revalidate</code>, tags), the Full Route Cache (static HTML and RSC payload), and the client Router Cache. Next 15 made fetch uncached by default. Opt in with <code>cache: 'force-cache'</code>, <code>'use cache'</code> or <code>revalidate</code>.</p>
<p><b>Memoisation</b> is caching too: <code>useMemo</code>, <code>React.cache</code> on the server, and libraries like reselect for derived Redux data.</p>`}],
quiz:[
{q:'What does Cache-Control: no-cache mean?',o:['Never store the response','Store it, but revalidate with the server before each use','Cache only in memory','Cache for 0 seconds then delete'],a:1,e:'no-store means never store. no-cache means always check first, usually getting a cheap 304.'},
{q:'Best header for main.3f9a1c.js (content-hashed)?',o:['no-cache','max-age=60','public, max-age=31536000, immutable','no-store'],a:2,e:'Its URL changes whenever its content changes, so it can be cached forever.'},
{q:'The browser sends If-None-Match and the resource is unchanged. The server responds…',o:['200 with the full body','304 Not Modified without a body','204 No Content','412 Precondition Failed'],a:1,e:'304 tells the browser to reuse its cached body and treat it as fresh again.'},
{q:'In TanStack Query, data is shown instantly from cache but refetched in the background on mount. Which setting makes it skip that refetch for 5 minutes?',o:['gcTime: 300000','staleTime: 300000','retry: 5','refetchInterval: 300000'],a:1,e:'staleTime controls freshness. gcTime only controls how long unused data stays in memory.'},
{q:'Which service worker strategy fits a news feed that should show something instantly and update soon after?',o:['Cache only','Network only','Stale-while-revalidate','Cache first, never update'],a:2,e:'Serve the cached copy now and fetch a fresh one for the next view.'},
{q:'After a deploy, some users get ChunkLoadError. Most likely cause?',o:['The CDN is down','The old HTML is cached and references chunk files that no longer exist','A service worker is missing','Too many requests'],a:1,e:'The HTML must revalidate (no-cache). Keep old chunks around for a while, or reload once on this error.'}]},

{id:'react',n:8,title:'React',meta:'Hooks, rendering, state, Suspense, React 19.3',lead:'How React decides what to re-render, how hooks really work, and how to use state libraries, routing, data fetching, Suspense and Server Components. Covers class components through React 19.3, with output questions and solved machine coding.',
secs:[
{id:'re-phases',k:'8.1',h:'Render and commit',viz:'phases',body:`
<p>The core idea is <code>UI = f(state)</code>. An update goes through distinct phases:</p>
<ol>
<li><b>Trigger:</b> the initial <code>createRoot().render()</code>, or a state setter. Updates are <b>batched</b>; since React 18 that includes timeouts and promises.</li>
<li><b>Render:</b> React calls your components to get new elements, which are plain objects. This phase must be <b>pure</b>: no DOM writes, subscriptions or fetches. In concurrent mode it can be interrupted, paused or thrown away.</li>
<li><b>Reconcile:</b> diff the new tree against the current Fiber tree and work out the minimal set of DOM operations.</li>
<li><b>Commit:</b> apply those mutations synchronously, attach refs, then run <code>useLayoutEffect</code> before the browser paints.</li>
<li><b>Passive effects:</b> <code>useEffect</code> runs after paint.</li>
</ol>
<p>"Rendering" means calling your function, not touching the DOM. A component can re-render with zero DOM changes. A re-render isn’t a problem in itself; <b>slow</b> re-renders are.</p>
<p><b>Fiber</b> is React’s internal unit of work, one per element. It holds type, props, state, the hooks linked list and effect flags. React keeps two trees, current and work-in-progress (double buffering), and swaps them at commit.</p>`},
{id:'re-keys',k:'8.2',h:'Reconciliation and keys',viz:'keys',body:`
<p>A full tree diff would cost O(n³). React uses two heuristics to make it O(n):</p>
<ul>
<li><b>Different element type at the same position:</b> destroy the whole subtree, including its state, and build a new one. Swapping <code>&lt;div&gt;</code> for <code>&lt;section&gt;</code>, or defining a component inside another component, remounts everything beneath.</li>
<li><b>Same type:</b> keep the instance and its state, update the props, and recurse into the children.</li>
<li><b>Lists:</b> children are matched by <code>key</code>, not by position. A stable, unique ID lets React move items instead of re-creating them.</li>
</ul>
<div class="note"><b>Index as key</b> breaks when a list is reordered, filtered or has items inserted. State stays with the position, so the text typed in row 1's input moves to whichever item lands in row 1. The demo below shows this.</div>
<p>Changing a key on purpose is a reset button: <code>&lt;Profile key={userId} /&gt;</code> remounts the component and clears its state when the user changes.</p>`},
{id:'re-rerender',k:'8.3',h:'Why components re-render',viz:'rerender',body:`
<p>A component re-renders when (1) its own state changes, (2) its <b>parent re-renders</b>, or (3) a context it reads changes. Props changing isn’t a separate trigger. Children re-render because their parent did, whether or not their props changed.</p>
<ul>
<li><code>React.memo(Comp)</code> skips the re-render when every prop is <code>Object.is</code>-equal to the previous one. An inline object, array or arrow function prop is new on every render and defeats it. That’s what <code>useMemo</code> and <code>useCallback</code> are for.</li>
<li>Context: every consumer re-renders when the provider’s <code>value</code> changes identity. Memoise the value, split contexts by how often they change, or use a store with selectors (Zustand, Redux <code>useSelector</code>, <code>useSyncExternalStore</code>).</li>
<li>Restructuring is often better than memoising: <b>move state down</b> into the component that needs it, or <b>pass children as props</b>. A <code>children</code> element was created by the parent, so it doesn’t re-render when the wrapper’s state changes.</li>
<li>The <b>React Compiler</b> memoises components and values automatically at build time, which makes most manual <code>useMemo</code> and <code>useCallback</code> unnecessary in new code.</li>
<li>Measure with the React DevTools Profiler ("why did this render?") before you optimise.</li>
</ul>`},
{id:'re-hooks',k:'8.4',h:'Hooks under the hood',viz:'effects',body:`
<p>Hooks are stored as a <b>linked list</b> on the component’s Fiber and are matched up by <b>call order</b>. That’s the whole reason for the rules of hooks: no hooks in conditions or loops, and only at the top level of components or custom hooks.</p>
<ul>
<li><code>useState</code>: a setter call schedules a re-render. The state variable in the current closure doesn’t change. When the next value depends on the previous one, use <code>setX(prev =&gt; …)</code>. Setting the same value (by <code>Object.is</code>) bails out.</li>
<li><code>useEffect(fn, deps)</code>: runs after paint whenever a dependency changed. The <b>cleanup</b> runs before the next effect and on unmount. Leaving dependencies out causes stale closures. An object dependency that is recreated each render causes the effect to fire every time.</li>
<li>In development, <b>Strict Mode</b> deliberately mounts, unmounts and remounts every component to expose missing cleanups.</li>
<li><code>useLayoutEffect</code> runs synchronously after DOM mutation and before paint. Use it to measure the DOM and avoid flicker. It warns during SSR.</li>
<li><code>useRef</code> is a mutable box that survives renders. Writing to it doesn’t trigger a render.</li>
<li><b>You might not need an effect:</b> derive values during render, handle user actions in event handlers, and fetch with TanStack Query or a framework loader instead of useEffect.</li>
</ul>`},
{id:'re-concurrent',k:'8.5',h:'Concurrent React and Suspense',body:`
<ul>
<li><b>Concurrent rendering</b> means render work can be interrupted. React gives up the main thread every few milliseconds so urgent updates such as typing get through.</li>
<li><code>startTransition</code> / <code>useTransition</code> mark an update as non-urgent, such as filtering a big list. Typing stays responsive and the old UI stays on screen while the new one renders. This directly helps INP.</li>
<li><code>useDeferredValue(value)</code> gives you a version of the value that lags behind, so an expensive child can render it later.</li>
<li><b>Suspense:</b> a component that isn’t ready (lazy code, or data through <code>use(promise)</code>) suspends, and the nearest boundary shows its fallback. With streaming SSR, each boundary streams in as it resolves and hydrates on its own (selective hydration).</li>
<li><b>React 19:</b> Actions with <code>useActionState</code>, <code>useFormStatus</code>, <code>useOptimistic</code>, the <code>use()</code> hook, <code>ref</code> as a regular prop, and document metadata tags in components.</li>
</ul>`},
{id:'re-rsc',k:'8.6',h:'SSR, hydration and Server Components',viz:'rsc',body:`
<div class="tbl"><table><thead><tr><th>Mode</th><th>HTML built</th><th>Good for</th></tr></thead><tbody>
<tr><td>CSR</td><td>in the browser</td><td>Dashboards behind a login</td></tr>
<tr><td>SSR</td><td>per request, on the server</td><td>Personalised pages that need SEO</td></tr>
<tr><td>SSG</td><td>at build time</td><td>Docs, marketing</td></tr>
<tr><td>ISR</td><td>at build time, then revalidated</td><td>Catalogues, blogs</td></tr>
<tr><td>RSC + streaming</td><td>on the server, per component</td><td>App Router default: little JS, data next to the UI</td></tr>
</tbody></table></div>
<ul>
<li><b>Hydration</b> attaches event handlers to server-rendered HTML. The first client render must produce exactly the server’s output. Typical mismatches come from <code>Date.now()</code>, <code>Math.random()</code>, <code>window</code> checks during render, browser extensions and invalid HTML nesting.</li>
<li><b>Server Components</b> run only on the server. They can be async and read the database directly, and they ship <b>zero JS</b>. They can’t use state, effects or browser APIs.</li>
<li><code>'use client'</code> marks a <b>boundary</b>: that module and everything it imports becomes client code. Keep the boundary at the leaves, such as an interactive button, not at the top of the layout.</li>
<li>Server Components can pass serialisable props to Client Components, and can be passed <b>as children</b> into Client Components.</li>
</ul>
<h3>Choosing state</h3>
<div class="tbl"><table><thead><tr><th>Kind of state</th><th>Where it goes</th></tr></thead><tbody>
<tr><td>Local UI (open, input value)</td><td>useState / useReducer</td></tr>
<tr><td>Shared by a few siblings</td><td>Lift it to the common parent</td></tr>
<tr><td>App-wide, rarely changes (theme, user)</td><td>Context</td></tr>
<tr><td>App-wide, changes often</td><td>Zustand, Redux Toolkit (with selectors)</td></tr>
<tr><td>Server data</td><td>TanStack Query, RTK Query, RSC</td></tr>
<tr><td>Shareable or bookmarkable (filters, tabs)</td><td>URL search params</td></tr>
<tr><td>Forms</td><td>React Hook Form, or uncontrolled inputs with actions</td></tr>
</tbody></table></div>`}],
quiz:[
{q:'A parent re-renders. Its child receives the same props and is not memoized. Does the child re-render?',o:['No, props are the same','Yes, children re-render when their parent does','Only if it uses context','Only in Strict Mode'],a:1,e:'Without React.memo, a parent render always re-renders its children. Props equality isn’t checked.'},
{q:'React.memo(Child) is used, but the parent passes onClick={() => save()}. Result?',o:['Child skips re-render','Child still re-renders because the function is new each time','React throws','The function is cached automatically without the compiler'],a:1,e:'A new function reference fails the Object.is check. Wrap it in useCallback, or use the React Compiler.'},
{q:'You use array index as key and delete the first item of a list of inputs. What happens to typed text?',o:['It stays with the right item','It shifts to the wrong items','All inputs clear','React throws a key error'],a:1,e:'State follows the key. With index keys, every item after the deletion now has the previous item’s key.'},
{q:'Which runs before the browser paints?',o:['useEffect','useLayoutEffect','both','neither'],a:1,e:'useLayoutEffect runs synchronously after DOM mutation and before paint. useEffect runs after paint.'},
{q:'setCount(count + 1) is called three times in one click handler. With count = 0, the next render shows…',o:['3','1','0','2'],a:1,e:'All three calls read the same count from the closure. Use setCount(c => c + 1) to get 3.'},
{q:'What does "use client" at the top of a file do?',o:['Makes only that component render on the client, without SSR','Marks a client boundary: that module and its imports ship to the browser, and are still SSR-rendered','Disables Server Components app-wide','Enables hooks in Server Components'],a:1,e:'Client Components are still server-rendered to HTML. The directive decides which code ships as JS and hydrates.'}]}
];
