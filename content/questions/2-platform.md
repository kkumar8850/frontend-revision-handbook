@@ sec-xss
How does React reduce XSS, and where can it still happen? :: React escapes text in JSX. The risks left are `dangerouslySetInnerHTML`, `javascript:` URLs from user data, direct DOM access through refs, and JSON placed in an inline script during server rendering without escaping.
Why isn't input filtering enough to prevent XSS? :: The danger depends on where the data is shown: HTML, an attribute, a URL or a script each need different escaping. Encode at output, sanitise HTML with a maintained library such as DOMPurify, and add a CSP as a second layer.
What can an attacker do with XSS if cookies are HttpOnly? :: They can't read the cookie, but their script runs as the user, so it can send requests, change data, read the page and log keystrokes. HttpOnly reduces the damage and doesn't remove the risk.
@@ sec-csrf
Why doesn't CORS protect against CSRF? :: CORS decides whether a script can **read** a cross-origin response. Simple requests, such as a form post, are still sent with cookies, and the damage is done when the server processes them.
How does the double-submit cookie pattern work? :: The server sets a random token in a cookie, and the page also sends it in a header or field. The server compares the two. Another site can't read the cookie, so it can't send a matching value. Signing the token and tying it to the session makes it stronger.
Can a GET request be a CSRF risk? :: Yes, if it changes something. `SameSite=Lax` cookies are sent on top-level GET navigations, so a link to `/delete?id=5` would work. Use GET only for reading.
@@ sec-cors
Why does my request work in Postman but fail in the browser? :: CORS is enforced by browsers only. Postman isn't a web page, so it has no origin to protect. The fix is for the server to send the right `Access-Control-Allow-Origin` header.
Why can't you use Access-Control-Allow-Origin: * with credentials? :: Any website could then read private responses for a logged-in user. The server must name the exact origin, send `Access-Control-Allow-Credentials: true`, and add `Vary: Origin` so caches don't mix responses.
Does mode: 'no-cors' fix CORS errors? :: No. It sends the request but gives you an opaque response that you can't read. Fix the server, or send the request through your own backend.
@@ sec-csp
Nonce vs hash in a CSP? :: A nonce is a random value created for each response and added to allowed scripts, so it needs server rendering. A hash matches the exact content of an inline script, which suits static sites, and has to be updated when the script changes.
What does frame-ancestors do? :: It lists who may embed your page in a frame, which prevents clickjacking. It replaces `X-Frame-Options` and supports several origins. It only works as a header, not in a meta tag.
Why avoid unsafe-inline and unsafe-eval? :: `unsafe-inline` allows any injected inline script, which removes most of the protection against XSS. `unsafe-eval` allows strings to run as code. Use nonces or hashes with `strict-dynamic` instead.
@@ sec-more
What is an open redirect, and why is it dangerous? :: A page that redirects to any address in a parameter, such as `/login?next=https://evil.com`. Attackers use your trusted domain for phishing or to steal tokens. Allow only relative paths or a list of known addresses.
What is tabnabbing? :: A page you opened in a new tab uses `window.opener` to change your original tab to a fake login page. Browsers now apply `noopener` to `target="_blank"` links, but add it explicitly for older ones and for `window.open`.
What is ReDoS? :: A regular expression with nested repetition, such as `(a+)+$`, can take exponential time on certain input and freeze the page or server. Avoid ambiguous patterns, limit input length and test with long strings.
@@ sec-tls
What is mixed content? :: An HTTPS page loading something over HTTP. Browsers block scripts, styles and iframes, and try to upgrade images. Use HTTPS everywhere, and the `upgrade-insecure-requests` directive while migrating.
How does the browser know a certificate is genuine? :: The certificate must match the domain, be in date, and be signed through a chain that ends at an authority the browser or system trusts. The server also proves it holds the private key during the handshake.
Does HTTPS hide the URL? :: The path, query string, headers and body are encrypted. The domain is usually still visible through DNS and the TLS handshake, unless encrypted DNS and Encrypted Client Hello are used. URLs also end up in server logs and history, so keep secrets out of them.
@@ sec-3p
What does the sandbox attribute on an iframe do? :: It removes almost every ability, such as scripts, forms and popups, and you add back what's needed. Don't combine `allow-scripts` and `allow-same-origin` for content from your own origin, because it could remove its own sandbox.
Why is a tag manager a security concern? :: Anyone with access can add scripts to your live site without code review or tests. Limit who can publish, require approval, restrict sources with a CSP, and review the tags regularly.
What is Permissions-Policy? :: A header that controls which browser features, such as camera, location or payment, the page and its iframes may use. For example, `camera=(), geolocation=(self)`.
@@ sec-auth
Authentication vs authorisation? :: Authentication confirms who you are. Authorisation decides what you may do. The frontend can hide buttons for convenience, but the server has to check permission on every request.
How do refresh tokens work, and what is rotation? :: A short-lived access token is renewed with a longer-lived refresh token, ideally in an HttpOnly cookie. With rotation, each use returns a new refresh token and cancels the old one, so reuse of an old token reveals theft.
How do you handle several requests failing with 401 at the same time? :: Share one refresh promise: the first 401 starts the refresh, the others wait for it, and then all retry once. If the refresh fails, log out. Without this, the requests invalidate each other's tokens.
@@ sec-privacy
How do you keep personal data out of logs and analytics? :: Send ids instead of names or emails, mask inputs in session replay, remove query strings from recorded URLs, and filter events before they're sent. Review what third-party scripts collect as well.
What does the Referrer-Policy header control? :: How much of your URL is sent to other sites when users follow links or load resources. `strict-origin-when-cross-origin` is the usual default and sends only the origin to others.
What is data minimisation? :: Collecting and keeping only what you need for a stated purpose. In the frontend, that means fewer form fields, no unused data in API responses, and short retention in browser storage.
@@ sec-checklist
What is defence in depth? :: Using several independent layers, so one failure isn't fatal. For XSS, that's output escaping, sanitising, a CSP, Trusted Types and HttpOnly cookies together.
How would you respond to a leaked API key in the repository? :: Revoke and replace the key first, because it must be considered stolen. Then check the logs for misuse, remove it from history, and add secret scanning so that it's caught before a push.
Is client-side validation a security measure? :: No. It improves the experience, but anyone can send requests directly. The server must validate everything again.
@@ st-overview
What happens to stored data when a disk runs low? :: Browsers may delete data for whole origins, usually the least recently used. `navigator.storage.persist()` asks for protection. Safari also deletes script-written storage after seven days without a visit, with exceptions for installed apps.
What's different in private browsing? :: Storage starts empty and is deleted when the session ends, and limits may be lower. Code should handle write errors and not assume that data will still be there.
Which storage is synchronous, and why does it matter? :: `localStorage`, `sessionStorage` and `document.cookie` block the main thread while they work. Large values read during start-up delay rendering. IndexedDB and the Cache API are asynchronous.
@@ st-cookies
What happens if you don't set Expires or Max-Age? :: It becomes a session cookie and is removed when the browser closes, although session restore can keep it longer. If both are set, `Max-Age` wins.
How do cookies affect performance? :: They're sent with every matching request, including images on the same domain. Keep them small, set a narrow `Path`, and serve static files from a domain without cookies if they're large.
Can JavaScript delete an HttpOnly cookie? :: No, it can't see it. The server removes it by sending the same cookie name, path and domain with an expiry in the past, which is why logout needs a request.
@@ st-web
What happens when localStorage is full? :: `setItem` throws a `QuotaExceededError`, at about 5 MB per origin. Wrap writes in `try/catch`, and have a fallback. It can also throw if storage is blocked by settings.
How do you store objects and handle format changes? :: Use `JSON.stringify` and parse inside `try/catch`. Include a version number, so that old data can be converted or dropped, and validate the shape after reading it.
Why does reading localStorage during server rendering fail? :: There's no `window` on the server, and using it in the first client render causes a hydration mismatch. Read it in an effect, or use `useSyncExternalStore` with a server snapshot.
@@ st-idb
How do versions and upgrades work in IndexedDB? :: You open a database with a version number. If it's higher than the stored one, `onupgradeneeded` runs, and only there can you create stores and indexes. Other open tabs must close their connection first, so handle `versionchange`.
What is an IndexedDB transaction? :: A group of operations that all succeed or all fail. It closes by itself when there are no pending requests, so awaiting a `fetch` in the middle ends it and the next operation throws.
Can you store files in IndexedDB? :: Yes, it stores `Blob`, `File`, dates, Maps and other cloneable values directly, without converting them to strings. For large files with frequent writes, the origin private file system is faster.
@@ st-privacy
First-party vs third-party cookies? :: A first-party cookie belongs to the site in the address bar. A third-party cookie belongs to another site whose content is embedded, such as an ad or widget. Safari and Firefox block or isolate these by default.
What is the Storage Access API? :: It lets an embedded frame ask for access to its own unpartitioned cookies with `document.requestStorageAccess()`, after a user action and sometimes a prompt.
What is fingerprinting? :: Identifying a browser by its combination of fonts, screen size, graphics behaviour and other details, without storing anything. Browsers reduce it by limiting precision, and privacy laws usually treat it like cookies.
@@ st-offline
How do you avoid duplicates when offline changes are sent later? :: Give each change a unique id on the device and send it with the request. The server remembers processed ids and returns the earlier result for repeats, so retries are safe.
How should the interface show offline state? :: Say what's saved only on this device, mark items as pending, and confirm when they've been sent. Don't block actions that can wait. Announce changes in a live region.
What are CRDTs, and when would you use them? :: Data structures that merge changes from several devices in any order with the same result. Libraries such as Yjs use them for collaborative editing. For simple forms, "last write wins" or asking the user is enough.
@@ st-where
When should state go into a global store? :: When distant parts of the app share it and it isn't server data, URL state or form state. Examples are a shopping cart draft or player controls. Start locally and move it up only when needed.
Why not copy server data into Redux? :: You'd have to build caching, refetching, deduplication and invalidation yourself, and copies go stale. A server-state library does that, and leaves the store for real client state.
How do you keep filters after a refresh and make them shareable? :: Put them in the query string. Parse and validate them when reading, use `replaceState` while typing, and leave out default values so that URLs stay short.
@@ st-live
How can you tell how much storage your site uses? :: `await navigator.storage.estimate()` returns approximate `usage` and `quota`. The Application panel in DevTools breaks it down by type.
Why can two tabs see different sessionStorage values? :: Each tab has its own. A tab opened by duplicating or through a link with an opener may start with a copy, and after that they're independent.
How do you debug a storage event that never fires? :: It fires only in **other** tabs of the same origin, and only if the value changed. The tab that wrote it doesn't receive it. Use `BroadcastChannel`, or update your own state directly.
@@ ca-layers
In what order are caches checked for a request? :: Roughly: the memory cache for resources already loaded by the page, the service worker if there is one, the HTTP disk cache, then the CDN and finally the origin, which may have its own caches.
Memory cache vs disk cache? :: The memory cache lasts as long as the page and is fastest. The disk cache survives restarts and follows HTTP headers. DevTools shows which one was used in the Size column.
What stops a page from using the back/forward cache? :: An `unload` listener, some open connections, and in certain browsers `Cache-Control: no-store`. The Application panel has a test that lists the reasons. Use `pageshow` with `event.persisted` to refresh data after a restore.
@@ ca-http
What is the Vary header for? :: It tells caches which request headers change the response, such as `Accept-Encoding` or `Origin`. Without it, one user could receive a version meant for another. Varying on something like `User-Agent` makes caching almost useless.
ETag vs Last-Modified? :: An ETag identifies the content exactly, and the browser sends it back in `If-None-Match`. `Last-Modified` is a date with one-second precision. If both are present, the ETag wins.
What do private, public and s-maxage mean? :: `private` allows only the user's browser to store it. `public` allows shared caches too. `s-maxage` sets a separate lifetime for shared caches such as a CDN, and overrides `max-age` there.
@@ ca-strategy
Why put hashes in file names instead of using a query string? :: A new file name is a new cache entry everywhere, and old and new versions can exist side by side during a deployment. Query strings are ignored by some caches, and the old file is overwritten.
What does immutable do? :: It tells the browser not to revalidate the file while it's fresh, even when the user reloads. It's right for hashed assets with a lifetime of one year.
How would you cache API responses? :: Personal data: `private, no-cache` with an ETag, or `no-store` if sensitive. Public data that changes slowly: `s-maxage` with `stale-while-revalidate` at the CDN. Add a client cache to avoid repeated requests.
@@ ca-cdn
What is a cache key? :: What the CDN uses to decide whether two requests are the same, normally host, path and query string. Remove tracking parameters from it, or each campaign link becomes a separate miss.
What is a cache hit ratio, and how do you raise it? :: The share of requests answered without the origin. Raise it with longer lifetimes, normalised keys, fewer `Vary` headers, no cookies on static files and an origin shield.
What else can run at the edge? :: Redirects, A/B assignment, authentication checks, header changes, image resizing and some rendering. Keep the data close too, since an edge function that calls a distant database isn't faster.
@@ ca-hints
When can preload make things worse? :: When you preload too much or the wrong files, they compete with what's really critical. A preload that isn't used within a few seconds causes a console warning. Fonts need `crossorigin`, or they download twice.
What is modulepreload? :: It fetches a JavaScript module and prepares it early, and may include its dependencies. It avoids the chain in which each import is discovered only after the previous file has loaded.
What are Early Hints? :: A `103` response sent before the real one, while the server is still working. It carries `preload` or `preconnect` links, so the browser can start fetching CSS and fonts sooner.
@@ ca-sw
What is the scope of a service worker? :: The paths it controls, by default the folder it's served from. A file at `/app/sw.js` can't control `/`. The `Service-Worker-Allowed` header can widen it.
Why isn't my page controlled on the first visit? :: The service worker registers after the page has loaded, so it only controls the next navigation. `clients.claim()` in the activate event takes control earlier.
How do you remove a broken service worker? :: Deploy a new file at the **same address** that deletes the caches, calls `registration.unregister()` and reloads open pages. If you only delete the file, existing users may keep the old worker for a while.
@@ ca-pwa
What does the display setting in a manifest change? :: `standalone` opens the app in its own window without browser controls. `minimal-ui` keeps a few, `fullscreen` hides everything, and `browser` opens a normal tab. In standalone mode, provide your own back navigation.
How do you find out whether your app is running as an installed PWA? :: Check `matchMedia('(display-mode: standalone)').matches`, and `navigator.standalone` on iOS. Use it to hide the install button and to measure usage.
@@ ca-app
What does stale-while-revalidate mean in a data library? :: Show cached data at once, refetch in the background and update the screen if something changed. Users rarely see a spinner after the first visit.
How do you update the cache after a mutation? :: Either invalidate the related queries so they refetch, or write the response straight into the cache. For instant feedback, update optimistically, keep the previous value and restore it if the request fails.
How does request deduplication work? :: While a request for a key is in progress, other components asking for the same key receive the same promise. Ten components can use one hook and cause a single request.
@@ ca-next
revalidatePath vs revalidateTag? :: `revalidatePath` refreshes a given route. `revalidateTag` refreshes every cached item carrying that tag, wherever it's used, which is better when the same data appears on several pages. In Next.js 16, `revalidateTag` also takes a `cacheLife` profile as a second argument and serves stale data while it refreshes. Use `updateTag` in a Server Action when the user must see the change at once.
Why does a Next.js page show old data after navigating back? :: The client-side router cache keeps visited segments for a time. Refresh after mutations with `router.refresh()` or revalidation in a Server Action, and adjust `staleTimes` if necessary.
How do you opt out of caching in the App Router? :: Use `cache: 'no-store'` on the fetch, read request data such as `cookies()` or `headers()`, or call `connection()`. The exact defaults depend on the version and on whether Cache Components are enabled, so check the docs for yours.
@@ ca-memo
What is the difference between LRU, LFU and TTL? :: LRU removes what hasn't been used for the longest time. LFU removes what's used least often. TTL removes entries after a set time, whatever their use. Many caches combine LRU with TTL.
What can go wrong when you memoise a function? :: The cache can grow without limit, object arguments may never match because references differ, and results go stale if the function isn't pure. Add a limit and choose a good key.
useMemo vs a cache outside the component? :: `useMemo` keeps only the latest result for one component instance, and React may drop it. A module-level cache is shared and keeps many entries, but you have to limit and clear it, and it must not mix users on the server.
