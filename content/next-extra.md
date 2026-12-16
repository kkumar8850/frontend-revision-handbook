@@ nx-cc | Cache Components and 'use cache' | viz=cachecomp
#why
This is the biggest change to Next.js since the App Router. From version 16.4 it's the recommended model, new projects have it switched on, and it becomes the default in Next.js 17. Interviewers now ask how it differs from the older implicit caching, and many candidates only know the old one.
#model
Think of a page as a **printed magazine with blank boxes**. Everything that can be printed in advance (the static shell) is ready on the shelf. The boxes (Suspense fallbacks) are filled in by hand for each reader. `'use cache'` is a stamp on a part that says: "this can be printed too, and here's how long it stays valid".
#body
### The idea in one table

| | Previous model | Cache Components |
|---|---|---|
| Default | A route is static unless something makes it dynamic | Everything runs at request time unless you cache it |
| Decision is made for | The whole route | Each component or function |
| Caching is switched on by | `fetch` options, `export const revalidate` | `'use cache'` and `cacheLife` |
| One `cookies()` call | Makes the whole route dynamic | Affects only its Suspense boundary |

Switch it on in an existing project:

```
// next.config.ts
const nextConfig = { cacheComponents: true, partialPrefetching: true };
export default nextConfig;
```

### Three kinds of content on one page

```
import { Suspense } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { cookies } from 'next/headers';

export default function ProductPage({ params }) {
  return (
    <>
      <Nav />                        {/* 1. static: part of the shell */}
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />  {/* 2. cached */}
      </Suspense>
      <Suspense fallback={<CartSkeleton />}>
        <CartSummary />              {/* 3. fresh for every request */}
      </Suspense>
    </>
  );
}

async function Product({ params }) {
  const { id } = await params;
  const p = await getProduct(id);
  return <h1>{p.name}</h1>;
}

async function getProduct(id) {
  'use cache';
  cacheLife('hours');
  cacheTag('product-' + id);
  return db.product.find(id);
}

async function CartSummary() {
  const cartId = (await cookies()).get('cart')?.value;
  return <Cart items={await getCart(cartId)} />;
}
```

The visitor gets the shell at once, and the rest streams into the same response. This is what used to be called Partial Prerendering.

### The rule you'll meet first

Data that isn't cached, and request data such as `cookies()`, `headers()` and `searchParams`, must be read **inside a Suspense boundary**. Otherwise it would hold back the whole page, and Next.js reports it. You have two fixes: cache the data, or wrap the component in Suspense.

### How 'use cache' works

- It can be placed at the top of a file, a component or an async function.
- The cache key is created from the function, its **arguments** and the outer values it uses. You don't write keys yourself.
- Arguments and results must be serialisable. `children` can be passed through without being read.
- You can't call `cookies()` or `headers()` inside. Read the value outside and pass it in as an argument.

```
const userId = await getUserId();      // reads the cookie outside
const orders = await getOrders(userId);   // 'use cache' inside: one entry per user
```

### How long, and how to refresh

`cacheLife` takes a profile (`'seconds'`, `'minutes'`, `'hours'`, `'days'`, `'weeks'`, `'max'`) or your own values: `stale` (how long the browser may reuse it), `revalidate` (when to refresh in the background) and `expire` (the longest it may be served).

| After a change | Use | What users see |
|---|---|---|
| In a Server Action, and the user must see it | `updateTag('product-42')` | The new value on the next render |
| In a webhook, or slight delay is fine | `revalidateTag('product-42', 'max')` | The old value once more, while it refreshes |
| Only uncached data should refresh | `refresh()` | Cached parts stay as they are |

### Where entries are stored

By default in the memory of the server process, so a serverless instance loses them when it stops. `'use cache: remote'` uses shared storage. `'use cache: private'` is for personal data and isn't stored in a server cache between requests.

### Other changes to expect

- `dynamic`, `revalidate` and `fetchCache` exports are errors. Remove them.
- `generateStaticParams` must return at least one entry.
- In `generateStaticParams` routes, an address that wasn't built gets the shell first and is saved as a full page afterwards.
- Pages you leave are kept with `<Activity>`, so form input and open menus are still there when you come back.
- `export const ensureStatic = 'navigation'` makes the build fail if someone adds dynamic content to a page that must stay static.
#pit
Reading cookies inside a cached function :: It isn't allowed. Read them outside and pass the value as an argument.
new Date() or Math.random() in the shell :: The value would be frozen at build time, so Next.js reports it. Cache it, or move it into a request-time component inside Suspense.
Caching per user without thinking :: One entry per user and filter fills the cache and is rarely reused. Cache what's shared.
Expecting memory storage to last :: On serverless hosting, entries disappear with the instance. Use remote storage for expensive data.
#iq
How does Cache Components differ from the earlier App Router caching? :: Nothing is cached unless you ask for it. You mark components or functions with `'use cache'` and set their lifetime, and the rest runs at request time. A single dynamic component no longer makes the whole route dynamic.
How is the cache key for 'use cache' determined? :: From the function's identity and code, its serialised arguments, and values it captures from outside. Two calls with the same arguments share an entry.
Why can't you call cookies() inside 'use cache'? :: The result would depend on the user without that being part of the key, so one person's data could be shown to another. Passing the value as an argument makes it part of the key.
updateTag vs revalidateTag? :: `updateTag` works only in Server Actions and expires the data at once, so the user sees their own change. `revalidateTag` with a profile serves stale data while refreshing in the background, and also works in route handlers.
What ends up in the static shell of a page? :: Everything that needs no request data: plain markup, results of `'use cache'` functions, and the fallbacks of Suspense boundaries. The dynamic parts are streamed into the same response later. This is how Partial Prerendering works.
You get an error about uncached data outside Suspense. What do you do? :: Decide whether the data may be reused. If yes, put it in a `'use cache'` function. If not, move it into a component wrapped in Suspense with a good skeleton, and keep the rest of the page in the shell.
How would you migrate an existing app? :: Upgrade to version 16 first, switch on the flag, replace the route segment settings, opt out routes that aren't ready with `export const instant = false`, then convert one route at a time.
#take
- Dynamic by default, cached where you say so.
- `'use cache'` with `cacheLife` and `cacheTag`.
- Request data belongs inside Suspense.
- `updateTag` for your own writes and `revalidateTag` for background refresh.
- It's the recommended model and the future default.
#check
A page has one component that reads cookies, inside Suspense. With Cache Components… || The whole page becomes dynamic || *Only that part renders at request time || The build fails || Cookies are cached :: The rest stays in the prerendered shell.
After editing their profile in a Server Action, users must see the change at once. Use… || revalidateTag(tag, 'max') || *updateTag(tag) || router.push || cacheLife('seconds') :: updateTag gives read-your-own-writes.
#cards
Turn it on :: `cacheComponents: true`
Set how long an entry lives :: `cacheLife('hours')`
Make personal data safe to cache :: Read it outside and pass it as an argument
Guarantee a page stays static :: `export const ensureStatic = 'navigation'`

@@ nx-navigation | How navigation, prefetching and the RSC payload work
#why
"What happens when you click a Link in Next.js?" separates people who use the framework from people who understand it. It also explains slow clicks, stale pages and unexpectedly high server costs.
#model
The first visit is like **getting a printed book** (HTML). After that, each click delivers only **the changed pages** (the RSC payload), and they're slipped into the book you're already holding. Prefetching is the shop posting the next chapter before you ask.
#body
### First load and later navigation

| | First load | Clicking a Link |
|---|---|---|
| The server sends | HTML, the RSC payload and scripts | Only the RSC payload for the changed segments |
| The browser | Shows HTML, then hydrates Client Components | Merges the new tree into the current one |
| Shared layouts | Rendered | Kept, with their state |

The **RSC payload** is a compact description of the rendered Server Components: their output, where Client Components go, and the props for those. It isn't HTML or JSON you'd use directly. You can see it in the Network panel as requests with an `_rsc` parameter. Large props passed to Client Components make it bigger, so send only the fields you need.

### What a click does

1. Next.js checks the client cache for the target segments.
2. If a shell or loading state was prefetched, it shows at once.
3. It requests the missing parts and streams them in.
4. The URL, title and scroll position are updated, and layouts stay mounted.

If step 2 has nothing to show, the click feels dead until the server answers. That was the most common complaint about the App Router, and there are three fixes: a `loading.tsx`, a Suspense boundary around the slow part, or caching.

### Prefetching

| Setting | Effect |
|---|---|
| Default | Links in view fetch static content or the loading state |
| `prefetch={false}` | Nothing in advance |
| `prefetch` or `prefetch={true}` | As much of the page as can be prepared |

It works only in production builds. With `partialPrefetching` on, the default link fetches just the reusable shell of the route. Use `prefetch={false}` for hundreds of links or rarely used ones, since each prefetch can cost a server request.

### Showing that something is happening

```
'use client';
import { useLinkStatus } from 'next/link';

function Hint() {
  const { pending } = useLinkStatus();          // must be rendered inside the Link
  return <span aria-hidden className={pending ? 'spinner' : ''} />;
}
```

For changes you start yourself, wrap `router.push` in `startTransition` and use `isPending`.

### Changing the URL without a server round trip

```
const params = new URLSearchParams(searchParams);
params.set('view', 'grid');
window.history.replaceState(null, '', '?' + params);   // useSearchParams updates, the server isn't asked
```

Use this for pure interface state. If the server must render different data, use `router.replace`.

### When you see old data

`router.refresh()` asks the server for the current route again and keeps client state. After a mutation, let the Server Action call `updateTag`, `revalidateTag` or `revalidatePath`, which updates the client as well.

### Full page loads

They still happen when you use a plain `<a>`, move between two different root layouts, or when a new deployment makes the old client incompatible.
#pit
Testing prefetching in development :: It's disabled there, so clicks look slower than in production. Use a production build.
Passing whole database rows to Client Components :: Every field ends up in the payload, which is slow and may leak private data.
router.push for every keystroke :: Each one asks the server. Debounce it, or use `history.replaceState` for local state.
Reading useSearchParams high up in the tree :: Everything below may have to wait for the request. Move it into a small component inside Suspense.
#iq
What happens when you click a Link in the App Router? :: The router shows any prefetched shell immediately, requests the RSC payload for the segments that changed, streams it in and merges it with the current tree. Shared layouts stay mounted and keep their state.
What is the RSC payload? :: A serialised form of the rendered Server Component tree, with placeholders and props for Client Components. React uses it to update the page without losing client state. HTML is only needed for the first load.
Why does navigation sometimes feel slow, and how do you fix it? :: Nothing was prefetched to show, so the app waits for the server. Add a `loading.tsx` or Suspense boundaries, cache shared data, and prefetch likely targets.
router.refresh() vs window.location.reload()? :: `refresh` gets new server output for the current route and merges it, keeping client state and scroll. `reload` starts the whole page again.
When would you turn prefetching off? :: For long lists of links, rarely visited pages, or expensive dynamic routes, where the extra requests cost more than they save. You can still prefetch on hover.
How do you keep a filter in the URL? :: Read it from `searchParams` on the server if it changes the data, and update with `router.replace` inside a transition. For interface-only state, use `history.replaceState`.
#take
- First load is HTML. Later navigations send the RSC payload.
- Layouts persist between pages.
- Give every slow route something to show at once.
- Prefetching works in production and has a cost.
- Keep props for Client Components small.
#check
What is sent when you navigate between two pages with the same layout? || Full HTML || *The RSC payload of the changed segments || All JavaScript again || Nothing :: The shared layout isn't rendered again.
You test Link prefetching in next dev and see no requests. Why? || It's broken || *Prefetching only runs in production || Links must have an id || Cookies are missing :: Run a production build to see it.
#cards
Show pending state inside a Link :: `useLinkStatus`
New server data, same client state :: `router.refresh()`
Change the URL without asking the server :: `window.history.replaceState`
Biggest cause of a large RSC payload :: Too much data in Client Component props

@@ nx-errors | Error handling in the App Router
#why
Error handling is where App Router apps often go wrong: redirects that vanish inside `try/catch`, a blank page in production, or a "digest" code no one can explain. These make good interview questions, because they can't be answered from definitions alone.
#model
Sort errors like a **hospital reception**. A cough is expected: handle it at the desk with a message. A collapse isn't: send it to emergency care (the error boundary). Treating every cough as an emergency, or a collapse as a cough, hurts people.
#body
### Expected and unexpected

| | Expected | Unexpected |
|---|---|---|
| Examples | Invalid form, wrong password, out of stock | Database down, a bug |
| In a Server Action | **Return** a value | **Throw** |
| Shown by | The form, with `useActionState` | `error.tsx` |

```
'use server';
export async function reserve(prev, formData) {
  const parsed = Schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };   // expected
  const ok = await reserveStock(parsed.data);      // throws if the database is down: unexpected
  if (!ok) return { message: 'Sorry, that item just sold out.' };
  redirect('/orders');
}
```

### The special files

| File | Catches |
|---|---|
| `error.tsx` | Errors in the page and nested segments below it |
| `global-error.tsx` | Errors in the root layout. It must render its own `html` and `body` |
| `not-found.tsx` | `notFound()` calls |

```
// app/products/error.tsx
'use client';
export default function Error({ error, reset }) {
  useEffect(() => { report(error); }, [error]);
  return (
    <div role="alert">
      <h2>We couldn't load the products</h2>
      <button onClick={reset}>Try again</button>
      <p>Reference: {error.digest}</p>
    </div>
  );
}
```

`error.tsx` doesn't catch errors from the `layout.tsx` in the **same** folder, because the boundary sits inside that layout. They go to the parent's `error.tsx`.

Version 16.3 added `catchError` from `next/error`, for an error boundary around any part of a page. You call it in a Client Component file. It doesn't interfere with `redirect` or `notFound`, and its `retry()` runs the failed Server Components again.

### What users see in production

Messages from Server Components are replaced with a general text and a **digest**, so that private details don't reach the browser. Look for the same digest in the server logs to find the real error.

### redirect and notFound throw

Both work by throwing a special error, so a `try/catch` swallows them:

```
try {
  await save(data);
  redirect('/done');          // thrown, then caught below: no redirect
} catch (e) {
  return { message: 'Could not save' };
}
```

Put them **after** the block:

```
try { await save(data); } catch { return { message: 'Could not save' }; }
redirect('/done');
```

### What boundaries don't catch

Errors in event handlers and in code after a timeout happen outside rendering. Use `try/catch` and state there. An error inside `startTransition` does reach the nearest boundary.

### The status code

Once streaming has started, the status is already sent as 200. If `notFound()` is called later, the 404 page appears but the status can't change, so Next.js adds a `noindex` tag, which keeps the page out of search results.

| Setup | First visit to an unknown item |
|---|---|
| Classic model, checked before any Suspense boundary or `loading.tsx` | 404 |
| Classic model, checked after streaming has started | 200 with `noindex` |
| Cache Components, normal page | 200 with `noindex`, because the shell is sent first |
| Cache Components, `ensureStatic = 'navigation'` | 404 |

### Logging

Export `onRequestError` from `instrumentation.ts` to report server errors with their route and type. Report browser errors from `error.tsx` and global listeners.
#pit
redirect() inside try/catch :: The catch block swallows it. Call it afterwards.
Throwing for validation errors :: The user loses the form and sees an error page. Return the errors.
Forgetting 'use client' in error.tsx :: Error boundaries run on the client, so the file must be a Client Component.
Returning error.message to the user :: It can contain queries, paths or ids. Show your own text and log the details.
#iq
How do you handle errors in a Server Action? :: Return expected problems, such as validation errors, as data and show them with `useActionState`. Let unexpected ones throw so that the error boundary and your logging handle them.
Why does my redirect not work inside try/catch? :: `redirect` throws a special error that Next.js catches later. Your catch block gets it first. Call it after the `try/catch`.
What does error.tsx catch, and what not? :: Rendering errors in its page and child segments. Not errors from the layout in the same folder, event handlers or the root layout, which needs `global-error.tsx`.
What is the digest? :: A code that links the general message shown in production to the full error in the server logs. The real message is hidden to avoid leaking information.
What's the difference between notFound() and returning null? :: `notFound()` stops rendering, shows the nearest `not-found.tsx` and sets a 404 if the response hasn't started. Returning null gives an empty page with status 200, which is bad for users and search engines.
Why can a page return 200 although it shows "not found"? :: The response was already streaming when `notFound()` was called, so the status had been sent. Next.js adds `noindex`, so search engines skip the page. If you need the real status, check before streaming starts in the classic model, or make the route fully static with `ensureStatic` under Cache Components.
#take
- Return expected errors and throw unexpected ones.
- `error.tsx` covers children, not its own layout.
- `redirect` and `notFound` throw, so keep them out of `try`.
- Production hides messages behind a digest.
- After streaming starts, a missing page is a 200 with `noindex`.
#check
layout.tsx and error.tsx are in the same folder. The layout throws. Who catches it? || That error.tsx || *The error.tsx of the parent segment || not-found.tsx || Nobody :: The boundary is rendered inside the layout.
Where should redirect() go in a Server Action with try/catch? || First in the try block || In the catch block || *After the try/catch || In finally :: It throws, so the catch would swallow it.
#cards
Validation errors in an action :: Return them, don't throw
Error in the root layout :: `global-error.tsx`
Find the real error in production :: Match the `digest` in the server logs
Report all server errors :: `onRequestError` in `instrumentation.ts`

@@ nx-security | Security in Next.js apps
#why
With Server Components and Server Actions, frontend developers now write server code, often without noticing. Interviewers ask what can leak, what an attacker can call directly, and how you keep up with security releases.
#model
Your app used to be a **shop window**. Now it's the window **and the stockroom behind it**, with several doors in between. Server Actions and route handlers are doors that open onto the street, even if you only ever use them from inside.
#body
### Every entry point is public

| Entry point | Can be called by | You must check |
|---|---|---|
| Server Action | Anyone, with a POST request | Session, permission, input |
| Route handler | Anyone | Session or token, permission, input |
| Page with `[id]` | Anyone who changes the URL | That this user may see this record |

```
'use server';
export async function deleteInvoice(id) {
  const session = await verifySession();                              // who are you?
  const parsed = z.string().uuid().parse(id);                         // is the input valid?
  const invoice = await db.invoice.find(parsed);
  if (invoice?.ownerId !== session.userId) throw new Error('Not allowed');   // may you do this?
  await db.invoice.delete(parsed);
}
```

Hiding the button isn't protection. Neither is a check in `proxy.ts` alone: it's easy to miss a path, and past vulnerabilities allowed the old middleware to be skipped. Put the real check next to the data.

### Data that leaks through props

```
const user = await db.user.find(id);
return <Profile user={user} />;        // a Client Component: passwordHash is now in the page source
```

Everything passed to a Client Component is sent to the browser, even if it isn't shown. Return only what's needed from a **data access layer**:

```
// lib/user.ts
import 'server-only';                  // the build fails if client code imports this file
export async function getPublicUser(id) {
  const u = await db.user.find(id);
  return { id: u.id, name: u.name };   // a small object made for the interface
}
```

React's experimental taint APIs can act as an extra net, by raising an error if a marked object is passed to the client.

### Server Actions in detail

- The ids are hard to guess and unused actions are removed, but that isn't access control.
- Next.js compares the `Origin` header with the host, which blocks most CSRF. If you're behind a proxy with another domain, set `serverActions.allowedOrigins`.
- Values captured from outside an inline action are encrypted and sent to the client and back. Don't rely on that for secrets.
- The request size is limited to 1 MB by default. Keep it low.
- Add rate limits for login, sign-up and anything expensive.

### Environment variables

Only names starting with `NEXT_PUBLIC_` reach the browser, where everyone can read them. They're fixed at build time.

### Content Security Policy

With a **nonce**, create a random value per request in `proxy.ts`, send it in the header and let Next.js add it to its scripts. The price is that pages can't be fully static, because each response differs. For static pages, use hashes or a simpler policy.

### Other points

- Allow only known hosts in `images.remotePatterns`. A wildcard turns your image optimiser into a free service for others.
- Check redirect targets that come from users: only relative paths.
- Verify webhook signatures on the raw body.
- Sanitise HTML from a CMS before using `dangerouslySetInnerHTML`.

### Updates are part of security

In December 2025, CVE-2025-55182 in React Server Components let attackers run code on the server without logging in. App Router projects on unpatched versions were affected, even without any Server Actions of their own. Next.js now publishes scheduled security releases. Follow them, automate dependency updates, and be able to deploy a patch the same day.
#pit
Thinking Server Actions are private functions :: They're public endpoints. Check session, permission and input in each one.
Sending full records to Client Components :: Use small objects and `server-only` modules.
Protecting routes only in the proxy :: Treat that as a convenience. Check again where data is read.
Postponing framework patches :: Critical flaws are exploited within days.
#iq
Are Server Actions secure by default? :: They have protections: hard-to-guess ids, an origin check and encrypted captured values. But they're public endpoints, so you must authenticate, authorise and validate in each one.
How can sensitive data leak from a Server Component? :: Through props to a Client Component, since they're serialised into the page. Use a data access layer that returns only public fields, and mark it with `server-only`.
Why isn't checking authentication in middleware enough? :: Matchers can miss routes, actions and handlers can be reached in other ways, and there have been bypass vulnerabilities. Use it for quick redirects and do the real check in the data layer.
How does Next.js protect against CSRF? :: Server Actions accept only POST and compare the `Origin` with the host, and `SameSite` cookies help. Route handlers have no built-in protection, so check the origin or use a token if they rely on cookies.
How do you set up a CSP in Next.js? :: For strict policies, generate a nonce in the proxy for each request and pass it in the header. Those pages must render dynamically. Otherwise, set a static policy in `next.config` with hashes where possible.
A critical vulnerability is announced for your Next.js version. What do you do? :: Check whether you're affected, deploy the patched version the same day, use firewall rules in the meantime, search the logs for signs of abuse, change secrets if the server may have been reached, and record what would make it quicker next time.
#take
- Actions and handlers are public endpoints.
- Check permission next to the data.
- Pass small objects to the client.
- `server-only` stops accidental imports.
- Apply security releases immediately.
#check
A Server Component passes a full user record to a Client Component that shows only the name. What's sent to the browser? || Only the name || Nothing || *The full record || An encrypted record :: All props are serialised.
Best place for the final permission check? || The button || The layout || proxy.ts || *The data access layer :: Every path to the data goes through it.
#cards
Make a module server-only :: `import 'server-only'`
Server Action behind a proxy domain :: `serverActions.allowedOrigins`
Cost of a CSP nonce :: Pages must render per request
Three checks in every action :: Session, permission, input

@@ nx-upgrade | Next.js versions: what changed from 13 to 16
#why
Teams run different versions, and answers that were right for 14 are wrong for 16. Saying "that depends on the version" and then explaining how is one of the clearest signs of real experience.
#model
Next.js has moved like a **city changing its traffic rules**: first a new road system (App Router), then automatic traffic lights that surprised drivers (implicit caching), and now clear signs at every junction (explicit caching). If you learned to drive in one of those years, you have to know which rules apply today.
#body
### Timeline

| Version | Released | What to remember |
|---|---|---|
| 13 | October 2022 | `app/` directory, layouts, Server Components. Stable in 13.4 (May 2023) |
| 14 | October 2023 | Server Actions stable |
| 15 | October 2024 | React 19, `params` and `cookies()` become promises, `fetch` no longer cached by default |
| 16 | October 2025 | Turbopack by default, `proxy.ts`, Cache Components available, sync access removed |
| 16.3 | August 2026 | Instant navigations, partial prefetching, root params, `catchError` |
| 16.4 | October 2026 | Cache Components recommended and on in new apps, React 19.3, `ensureStatic` |
| 16.5 | December 2026 | Faster builds, remote cache entries reused across deployments |
| 17 | Announced | Cache Components by default |

### Caching by version

| | 14 | 15 | 16 with Cache Components |
|---|---|---|---|
| `fetch` | Cached by default | Not cached | Not cached unless inside `'use cache'` |
| `GET` route handlers | Cached by default | Not cached | Prerendered if they use no request data |
| Opt in with | (default) | `cache: 'force-cache'`, `revalidate` | `'use cache'`, `cacheLife` |
| Partial prerendering | Experimental | Experimental | Built in |

### Changes that break code

**Promises (15, enforced in 16):**

```
// before
export default function Page({ params }) { return <Post id={params.id} />; }
// after
export default async function Page({ params }) {
  const { id } = await params;
  return <Post id={id} />;
}
```

In a Client Component page, read it with `use(params)`.

**Version 16:**

| Before | Now |
|---|---|
| `middleware.ts` | `proxy.ts`, on the Node.js runtime. The old name is deprecated |
| `revalidateTag('posts')` | `revalidateTag('posts', 'max')`, or `updateTag('posts')` in an action |
| `next lint` | Run ESLint or Biome yourself. `next build` no longer lints |
| `experimental.ppr` | `cacheComponents: true` |
| Slots without `default.js` | Every parallel route slot needs one, or the build fails |
| `images.domains` | `images.remotePatterns` |
| `priority` on `next/image` | `preload`, or `loading="eager"` with `fetchPriority="high"` |
| Node.js 18 | Node.js 20.9 or newer |

The Edge runtime for pages and handlers was later deprecated. Node.js is the default, and the only choice with Cache Components.

### How to upgrade a large app

1. Upgrade **one major version at a time**, and deploy each.
2. Start from a branch with passing tests and a preview deployment.
3. Run the official codemods: `npx @next/codemod@latest upgrade`. They handle most async changes.
4. Search for what codemods miss: custom webpack settings, `middleware`, single-argument `revalidateTag`, parallel routes.
5. Check caching on purpose. Behaviour can change with no error, so compare the number of requests to your backend before and after.
6. Release gradually, and watch errors, response times and server cost.
7. Adopt Cache Components as a **separate** project, route by route.

### From another setup

From the **Pages Router**: both can run side by side, so move one route at a time. From **Vite**: start with a single catch-all route that renders the old app on the client, then move pages one by one.
#pit
Answering for the wrong version :: Ask which version they use, or say which one you mean.
Upgrading two major versions at once :: You can't tell which change broke what.
Trusting a green build :: Caching changes don't fail builds. Compare behaviour and traffic.
Mixing an upgrade with a rewrite :: Keep the version upgrade and the move to Cache Components apart.
#iq
What are the main changes in Next.js 16? :: Turbopack is the default bundler, `middleware` became `proxy`, synchronous `params` and `cookies()` were removed, `revalidateTag` takes a profile, `updateTag` and `refresh` were added, and Cache Components brought explicit caching.
How did fetch caching change between 14 and 15? :: In 14, `fetch` in Server Components was cached by default, which surprised many teams with stale data. From 15 you have to ask for caching. After an upgrade, that can mean many more requests to your backend.
Why did params become promises? :: So that rendering can start before request data is known. Static parts can be prepared in advance, and only the components that await the value have to wait.
What do you change when you move from middleware.ts to proxy.ts? :: Rename the file and the exported function, remove any `runtime` setting because it always runs on Node.js, and use the occasion to move real permission checks to the data layer.
How would you plan an upgrade for a large production app? :: One major version at a time with codemods, tests and previews, a careful comparison of caching and traffic, a gradual release with monitoring, and new features such as Cache Components as a separate step.
What is Turbopack, and what can go wrong when switching? :: The Rust bundler that replaced webpack as the default in 16. It's much faster, but custom webpack configuration and some loaders don't carry over. You can keep webpack for a while with the `--webpack` flag.
#take
- Always connect an answer to a version.
- 15: async request APIs and no default `fetch` cache.
- 16: Turbopack, proxy, explicit caching APIs.
- 16.4: Cache Components recommended.
- Upgrade one major version at a time and compare traffic.
#check
In Next.js 15, a plain fetch in a Server Component is… || Cached for ever || Cached for a minute || *Not cached || An error :: The default changed from 14.
What replaces middleware.ts in Next.js 16? || edge.ts || *proxy.ts || router.ts || instrumentation.ts :: It was renamed and runs on Node.js.
#cards
First version with async params :: 15, and required in 16
Single-argument revalidateTag in 16 :: Deprecated: pass a profile such as `'max'`
Default bundler since 16 :: Turbopack
Run the official codemods :: `npx @next/codemod@latest upgrade`

@@ nx-testing | Testing and debugging Next.js apps
#why
Async Server Components don't fit the usual component tests, which makes "how do you test a Next.js app?" a real question. Teams also want to know how you find out why a page is slow or stale.
#model
Test a Next.js app like a **restaurant**: taste the sauces separately (data functions and actions), check the tables and service (Client Components), and eat a full meal as a guest (end-to-end). Interviewing the chef while he's cooking (rendering an async Server Component in jsdom) tells you little.
#body
### What to test, and how

| Part | Tool | Notes |
|---|---|---|
| Data functions, validation, permissions | Vitest | Plain functions, the easiest and most valuable |
| Server Actions | Vitest | Call them as functions, with session, database and `next/cache` mocked |
| Client Components | Vitest with Testing Library | As in any React app |
| Synchronous Server Components | The same | They're ordinary functions |
| **Async** Server Components | Playwright | Component test tools don't fully support them |
| Routing, caching, streaming, proxy | Playwright on a production build | `next dev` behaves differently |

### Testing a Server Action

```
import { vi, it, expect } from 'vitest';
vi.mock('next/cache', () => ({ updateTag: vi.fn() }));
vi.mock('@/lib/dal', () => ({ verifySession: vi.fn().mockResolvedValue({ userId: 'u1' }) }));
vi.mock('@/lib/db', () => ({ db: { todo: { create: vi.fn() } } }));

it('rejects an empty title and saves nothing', async () => {
  const form = new FormData();
  form.set('title', '');
  const result = await addTodo({ error: null }, form);
  expect(result.error).toMatch(/title/i);
  expect(db.todo.create).not.toHaveBeenCalled();
});
```

`redirect()` throws. To test it, mock `next/navigation` so that it throws an error you can recognise, as the real one does. A mock that does nothing lets code run on that would never run in the real app.

Put logic into plain functions and keep actions thin: parse, check permission, call, revalidate.

### End-to-end tests

```
// playwright.config.ts
webServer: { command: 'npm run build && npm run start', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI }
```

Playwright can intercept requests from the **browser**, but not the ones your server makes. For those, use a test database or a fake API that the server is configured to call.

Worth covering: login and redirect, a form with and without errors, a 404, the page after a mutation, and a key page with JavaScript disabled.

### Debugging slow pages

1. **Measure where:** look at time to first byte, then at what's painted late.
2. **High first byte:** something is awaited before the first Suspense boundary. Look for requests one after another, and use `Promise.all` or Suspense.
3. **Server timings:** switch on `logging: { fetches: { fullUrl: true } }` to see each `fetch`, its time and whether it came from the cache.
4. **Heavy JavaScript:** run the bundle analyser and look for `'use client'` placed too high.
5. **Slow clicks:** check that each route has something to show immediately.

### Debugging stale data

Work from the browser towards the source: hard refresh (browser and router cache), then the build output (is the route static?), then cache tags and lifetimes, then the CDN. Reproduce it with `next build && next start`, because development doesn't cache in the same way.

### Debugging hydration errors

Read the difference React prints. Usual causes are dates and random values, `window` checks in render, invalid nesting (a `div` inside a `p`), and browser extensions. Try a private window first, to rule out extensions.
#pit
End-to-end tests against next dev :: No prefetching, different caching and slow first loads. Test a production build.
Mocking redirect to do nothing :: The code after it runs, unlike in reality. Make the mock throw.
Trying to render async Server Components in jsdom :: Test their data functions directly and the page end to end.
Mocking server requests with page.route :: It only sees browser requests.
#iq
How do you test Server Components? :: Synchronous ones like ordinary components. For async ones, I test their data functions separately and cover the rendered page with Playwright, since component test tools don't fully support them.
How do you test a Server Action? :: Call it with `FormData` like any function, with session, database and cache functions mocked. Test missing login, invalid input, missing permission and the successful case.
A page has a slow time to first byte. How do you investigate? :: Find what's awaited before the first Suspense boundary, check whether requests run one after another, look at `fetch` logs and database timings, then run them in parallel, cache shared data or stream the slow part.
Why do end-to-end tests need a production build? :: Caching, prefetching, static generation and error pages behave differently in development. A test can pass there and hide a production bug.
How do you find the cause of a hydration error? :: Read the printed difference, check for time, random values, browser-only conditions and invalid HTML, and test without extensions. Then make the first client render match the server.
How do you keep Server Actions easy to test? :: Keep them thin. Validation, permission checks and business rules live in plain functions with their own unit tests, and the action only connects them.
#take
- Plain functions hold the logic and get unit tests.
- Async Server Components are tested end to end.
- Run Playwright on a production build.
- Slow first byte means work before the first boundary.
- Check caches from the browser inwards.
#check
Best way to test an async Server Component page? || Shallow rendering || A snapshot in jsdom || *An end-to-end test on a production build || It can't be tested :: Component tools don't fully support async Server Components.
page.route in Playwright can intercept… || Database queries || *Requests made by the browser || fetch calls in Server Components || Build-time requests :: Server-side requests never pass through the browser.
#cards
Log server fetches and cache hits :: `logging.fetches` in `next.config`
Mock redirect correctly :: Make it throw, like the real one
High time to first byte :: Something is awaited before the first Suspense boundary
Run end-to-end tests against :: `next build && next start`

@@ nx-build | Build it: a product list with search, filters and pagination
#why
"Build a searchable product list in Next.js" is a favourite practical task, because it combines most of the framework: server rendering, URL state, streaming, mutations and SEO. It's also what you'd build on the job.
#model
Let the **URL be the remote control**. Every button (search, filter, page) only changes the URL. The server reads the URL and sends back the right picture. Nobody has to keep two copies of the state in step.
#body
### Decide before coding

| Question | Choice | Reason |
|---|---|---|
| Where do filters live? | In the URL | Shareable, works with Back, readable on the server |
| Who fetches? | A Server Component | No client request, good for SEO |
| What's interactive? | The search box, the filter menu, the cart button | Small client parts |
| What can be cached? | Products and categories | The same for everyone |
| What can't? | Stock and cart | Changes often or is personal |

### The page

```
// app/products/page.tsx
export default function Page({ searchParams }) {
  return (
    <main>
      <h1>Products</h1>
      <Suspense fallback={<SearchSkeleton />}><SearchBox /></Suspense>
      <Suspense fallback={<GridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }) {
  const { q, category, page } = parseFilters(await searchParams);    // never trust the URL
  const { items, pages } = await getProducts(q, category, page);
  if (!items.length) return <p>No products match. Try fewer filters.</p>;
  return (
    <>
      <ul className="grid">{items.map(p => <ProductCard key={p.id} product={p} />)}</ul>
      <Pagination page={page} pages={pages} />
    </>
  );
}

async function getProducts(q, category, page) {
  'use cache';
  cacheLife('minutes');
  cacheTag('products');
  return db.product.search({ q, category, page, size: 24 });
}
```

### The search box

```
'use client';
export function SearchBox() {
  const params = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [isPending, startTransition] = useTransition();
  const timer = useRef(null);

  function onChange(e) {
    const value = e.target.value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (value) next.set('q', value); else next.delete('q');
      next.delete('page');                              // a new search starts on page 1
      startTransition(() => replace(pathname + '?' + next, { scroll: false }));
    }, 300);
  }

  return (
    <form role="search" action={pathname}>
      <label htmlFor="q">Search products</label>
      <input id="q" name="q" type="search" defaultValue={params.get('q') ?? ''} onChange={onChange} />
      {isPending && <span role="status">Updating…</span>}
    </form>
  );
}
```

`replace` is used instead of `push`, so the Back button doesn't step through every letter. The transition keeps the old results on screen while new ones load. Because it's a real form, it works before JavaScript has loaded.

### Pagination with links

```
<nav aria-label="Pagination">
  <Link href={withPage(page + 1)} rel="next">Next</Link>
</nav>
```

Links can be opened in a new tab, prefetched and followed by search engines. Buttons can't.

### Add to cart

```
'use client';
export function AddToCart({ productId }) {
  const [state, action, pending] = useActionState(addToCart, { message: '' });
  return (
    <form action={action}>
      <input type="hidden" name="productId" value={productId} />
      <button disabled={pending}>{pending ? 'Adding…' : 'Add to cart'}</button>
      <p role="status">{state.message}</p>
    </form>
  );
}
```

The action checks the session, reads the **price from the database** (never from the form), checks stock and updates the cart's tag.

### SEO

- `generateMetadata` for titles such as "Running shoes, page 2".
- A canonical URL without sorting and tracking parameters.
- `noindex` for free-text searches, so endless combinations don't get indexed.
- Product structured data on the detail page.

### What else to mention

Filters as links or checkboxes in a form, skeletons with the final size, `sizes` on the images, "0 results" suggestions, cursor pagination for very large catalogues, and a dedicated search service when the database isn't enough.
#pit
Holding filters in useState as well :: Two sources of truth drift apart. Read them from the URL.
Keeping the page number on a new search :: The user lands on an empty page 7. Reset it.
Trusting searchParams :: `?page=-1` or `?page=abc` will arrive. Parse, limit and use defaults.
Taking the price from the form :: Anyone can change a hidden field. Look it up on the server.
#iq
Why keep filters in the URL instead of state? :: The page can be shared, bookmarked and refreshed, Back works, and the Server Component can read them to fetch the right data. There's one source of truth.
How do you avoid a request for every keystroke? :: Debounce the URL update, and use a transition so typing stays smooth and old results remain visible. The results are also cached by their parameters.
router.push or router.replace for search? :: `replace` while typing, so history isn't filled with partial words. `push` for deliberate steps, such as opening page 2.
How would you render this page for the best SEO and speed? :: A prerendered shell with the heading and filters, results streamed from cached data, stock and cart at request time, real links for pagination, and metadata with a canonical URL.
How do you keep the list correct after an admin edits a product? :: The action calls `updateTag('products')`, or a CMS webhook calls `revalidateTag('products', 'max')`. Tag single products as well, so one edit doesn't clear everything.
What would you change for a million products? :: A search service with facets, cursor pagination, prerendering only popular categories, caching frequent searches briefly, and limits on combinations of filters that crawlers can reach.
#take
- The URL is the state.
- Fetch on the server and keep client parts small.
- Use `replace` with a transition for typing.
- Paginate with links.
- Validate everything from the URL and forms.
#check
The user is on page 7 and types a new search. What should happen to page? || Stay at 7 || *Be removed or reset to 1 || Go to the last page || Be stored in state :: The new results may not have seven pages.
Why wrap router.replace in startTransition? || It's required || It avoids the server || *Old results stay visible and you get isPending || It debounces :: The navigation becomes a non-urgent update.
#cards
Source of truth for filters :: The URL
Update the URL while typing :: Debounced `router.replace`
Pagination controls should be :: Links
Price in a cart action comes from :: The database, never the form

@@ nx-case | Case study: choosing rendering for an online shop
#why
Senior rounds use a scenario instead of definitions: "you're building a shop for 100,000 products, how do you render each page?" You're graded on matching each part to a strategy and explaining the cost.
#model
Run the site like a **bakery**. Bread everyone buys is baked in the morning (static). Cakes are refreshed through the day (revalidated). A name on a birthday cake is written while the customer waits (dynamic). Baking everything to order makes a queue, and baking it all the day before makes it stale.
#body
### Ask these questions for each part

1. Is it the same for everyone?
2. How old may it be?
3. Must search engines see it?
4. What happens if it's slow or fails?

### The plan

| Page or part | Strategy | Why |
|---|---|---|
| Home, campaigns | Static, refreshed by the CMS | Same for all, must be fast |
| Category page | Cached for minutes, tagged | Changes with the catalogue |
| Product: name, images, description | Cached for days, refreshed by tag | Rarely changes, important for SEO |
| Product: price | Cached briefly, refreshed by tag | Must be correct at checkout |
| Product: stock | Request time, streamed | Changes every minute |
| Recommendations | Streamed, and may fail quietly | Useful but not essential |
| Reviews | Cached for hours, below the fold | Not urgent |
| Search results | Request time, short cache for popular searches | Endless combinations |
| Cart, checkout, account | Request time, never shared | Personal |

### 100,000 product pages

Building all of them makes deployments slow. Prerender the few thousand best sellers with `generateStaticParams`, and create the rest on the first visit. After that, they're served from the cache like the others.

### The product page in code

```
export async function generateStaticParams() {
  return getBestSellers(2000);                   // [{ slug }, …]: the rest are created on first visit
}

export default async function Page({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);        // 'use cache', cacheLife('days'), tagged
  if (!product) notFound();                      // shows not-found.tsx, with a noindex tag
  return (
    <>
      <Gallery images={product.images} />
      <h1>{product.name}</h1>
      <Price value={product.price} />
      <Suspense fallback={<StockSkeleton />}><Stock id={product.id} /></Suspense>
      <AddToCart productId={product.id} />
      <Suspense fallback={null}><Recommendations id={product.id} /></Suspense>
    </>
  );
}
```

### When a price changes

The shop system calls a webhook. The handler verifies the signature and calls `revalidateTag('product-42', 'max')`. At checkout, the server reads the price from the database again, so an old cached price can never be charged. If it changed, tell the customer.

### When something is down

- Recommendations fail: their own boundary shows nothing.
- Stock fails: show "Check availability at checkout" and let people continue.
- The product database fails: cached pages keep working, which is a strong argument for caching.

### Sale day

Traffic is ten times higher. Cached pages are cheap. The risk is the uncached parts: stock and cart. Cache stock for a few seconds, protect the database with a queue or limits, and prevent hundreds of servers from refreshing the same entry at once. Test the load in advance.

### What it costs

| Choice | You gain | You pay |
|---|---|---|
| More static | Speed, low cost | Staleness, longer builds |
| More dynamic | Freshness | Server cost, slower first byte |
| More client-side | Interactivity | JavaScript, weaker SEO |

### Measure the result

LCP and INP by page type, cache hit rate, time to first byte at the 75th percentile, server cost per 1,000 visits, and above all the share of visits that end in an order.
#pit
One strategy for the whole site :: Choose for each part. A product page alone needs three.
Making the page dynamic because of the cart icon :: Stream the icon or load it on the client, and keep the page cached.
Trusting a cached price at checkout :: Always read it again on the server.
Prerendering every product :: Builds take hours. Start with the popular ones.
#iq
How would you render a product page? :: Cache the description and images for a long time with a tag, stream stock at request time, show recommendations in their own boundary, and call `notFound()` for missing products so that they stay out of search results.
How do you handle 100,000 static pages? :: Prerender the most visited, generate others on first request and cache them, refresh by tag instead of rebuilding, and keep the sitemap complete so search engines find them.
A price changed but customers see the old one. What are your options? :: Refresh the product's tag from a webhook, keep a short lifetime as a safety net, and always check the price on the server at checkout. Find out which cache was stale before changing lifetimes.
How do you show a cart count without making every page dynamic? :: Put it in a small component inside Suspense that reads the cookie at request time, or fetch it in the browser. The rest of the page stays prerendered.
How do you prepare for a large sale? :: Raise the share of cached content, cache stock for a few seconds, protect the database with limits and queues, prevent simultaneous refreshes, run load tests, freeze risky releases and prepare a simple fallback page.
Would you use Next.js for the admin area too? :: Perhaps, for shared code and login. But it has no SEO needs and a lot of interaction, so mostly client-side screens with a data library are fine. Separate deployments keep admin changes from risking the shop.
#take
- Choose a strategy for each part, not for the site.
- Cache what's shared and stream what's personal.
- Prerender popular pages and create the rest on demand.
- Refresh by tag, and check prices again at checkout.
- Plan for failure and for peak days.
#check
Best strategy for live stock on a cached product page? || Make the page dynamic || *A Suspense boundary that renders at request time || Build it statically || Leave it out :: The rest of the page stays cached.
How do you handle 100,000 products at build time? || Build all of them || Render all on the client || *Prerender popular ones and generate others on first visit || Use one page with a modal :: Builds stay short and every page ends up cached.
#cards
Refresh one product everywhere :: A tag per product, such as `product-42`
Price at checkout :: Read again on the server
Optional content that may fail :: Its own Suspense and error boundary
Unknown product :: `notFound()`, which adds `noindex` if the shell was already sent
