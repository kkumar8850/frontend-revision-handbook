@@ br-realtime | Real-time data: WebSockets, SSE and polling
#why
Chat, live scores, notifications, dashboards and streamed AI answers all need data without a refresh. Interviewers ask which transport you'd choose, and then the harder part: what happens when the connection drops?
#model
**Polling** is calling the shop every ten minutes to ask whether the parcel has arrived. **Long polling** is staying on the line until it does. **SSE** is the shop sending you text messages. **WebSocket** is an open phone call where both sides can speak.
#body
| | Polling | Long polling | SSE | WebSocket |
|---|---|---|---|---|
| Direction | Client asks | Client asks and waits | Server to client | Both ways |
| Protocol | HTTP | HTTP | HTTP | Its own, after an HTTP upgrade |
| Reconnects by itself | Not needed | You write it | Yes, built in | No, you write it |
| Binary data | Yes | Yes | No, text only | Yes |
| Good for | Slow-changing data | A fallback | Feeds, notifications, progress | Chat, collaboration, games |

Start with the simplest option that meets the need. A dashboard that changes every minute doesn't need a socket.

### Server-Sent Events

```
const es = new EventSource('/api/notifications');
es.onmessage = e => add(JSON.parse(e.data));
es.addEventListener('price', e => update(JSON.parse(e.data)));
es.onerror = () => {};       // the browser reconnects by itself
es.close();                  // when you leave the page
```

If the server sends an `id` with each event, the browser returns the last one in a `Last-Event-ID` header when it reconnects, so the server can send what was missed. `EventSource` can't set custom headers, so use cookies for login. AI chat interfaces usually read a similar stream with `fetch`, because they need to send a POST body:

```
const res = await fetch('/api/chat', { method: 'POST', body, signal });
const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  append(value);             // chunks can split a message, so buffer until a full event arrives
}
```

With HTTP/1.1, browsers allow about six connections per site, and each open SSE tab uses one. HTTP/2 removes that problem.

### WebSockets with reconnection

```
function connect(url, onMessage) {
  let ws, tries = 0, timer, closed = false;

  function open() {
    ws = new WebSocket(url);
    ws.onopen = () => { tries = 0; };
    ws.onmessage = e => onMessage(JSON.parse(e.data));
    ws.onclose = () => {
      if (closed) return;
      const wait = Math.min(1000 * 2 ** tries++, 30000) * (0.5 + Math.random() / 2);
      timer = setTimeout(open, wait);
    };
  }
  open();
  return () => { closed = true; clearTimeout(timer); ws.close(); };
}
```

The delay **doubles** each time, has a **maximum**, and includes **random jitter**. Without jitter, every client reconnects at the same moment after an outage and knocks the server over again.

### What a production version needs

- **Heartbeat:** a ping every 20 to 30 seconds. A dead connection often never fires `close`.
- **Catching up:** after reconnecting, ask for everything after the last message id you have.
- **Ordering and duplicates:** use ids from the server, and ignore ones you've already seen.
- **Authentication:** browsers can't set headers on a WebSocket. Use a cookie (and check the Origin on the server) or a short-lived ticket. Avoid long-lived tokens in the URL, because URLs end up in logs.
- **Fast updates:** collect messages and apply them once per animation frame.
- **Sharing:** one connection for the app, not one per component.

In React, open the connection in an effect or a small store, and return the cleanup function.
#pit
Using WebSockets for everything :: They need extra infrastructure and handling. SSE or polling is often enough.
Reconnecting immediately in a loop :: It overloads a server that's already struggling. Use backoff with jitter.
Assuming nothing was missed :: Messages sent while you were offline are gone, unless you ask for them.
One setState per message :: A hundred messages a second freezes the page. Batch them.
#iq
WebSocket vs SSE: how do you choose? :: SSE if only the server sends: it's plain HTTP, works with normal infrastructure and reconnects by itself. WebSocket if the client also sends often with low delay, as in chat or collaboration, or if you need binary data.
How do you handle reconnection? :: Exponential backoff with a maximum and random jitter, a heartbeat to notice dead connections, and a catch-up request using the last message id. Show the connection state in the interface if it matters to the user.
How do you authenticate a WebSocket? :: The browser API doesn't allow custom headers. Use the session cookie and verify the Origin header on the server, or fetch a short-lived single-use ticket over HTTPS and send it when connecting. Check permissions for each subscription too.
How do you render very frequent updates? :: Put messages in a buffer, apply them once per animation frame or every few hundred milliseconds, update only the rows that changed, virtualise long lists, and pause when the tab is hidden.
#take
- Choose the simplest transport that works.
- SSE reconnects by itself and WebSocket doesn't.
- Back off exponentially with jitter.
- Heartbeat, catch up and remove duplicates.
- Batch updates before rendering.
#check
Live sports scores, with nothing sent from the client. The best fit? || WebSocket || *Server-Sent Events || WebRTC || Polling every 100 ms :: One-way updates over plain HTTP with automatic reconnection.
Why add jitter to reconnect delays? || To hide the client || To save battery || *So clients don't all reconnect at once || To keep messages in order :: Simultaneous reconnects can bring the server down again.
#cards
SSE direction :: Server to client only
Reconnect strategy :: Exponential backoff, a maximum, and jitter
Find dead sockets :: Heartbeat ping and pong
Catch up after a disconnect :: Request messages after the last known id
#play Backoff with jitter
// How long would each client wait before reconnecting?
const wait = attempt => Math.min(1000 * 2 ** attempt, 30000);
const jitter = ms => Math.round(ms * (0.5 + Math.random() / 2));

for (let i = 0; i < 7; i++) {
  const clients = Array.from({ length: 3 }, () => jitter(wait(i)));
  console.log('attempt', i, 'base', wait(i), 'ms, three clients wait', clients.join(', '));
}
// Without jitter, all three would come back at exactly the same moment.

@@ br-i18n | Internationalisation: languages, dates, plurals and RTL
#why
If a product works in more than one country, text, dates, currency, plurals and even layout direction change. Interviewers like this topic because the naive version works in English and quietly fails everywhere else.
#model
Design the interface like a **suitcase that different travellers will pack**. German needs more room, Hindi is taller, Arabic is packed from the other side, and everybody writes the date differently. If it fits only your own clothes, it isn't a suitcase.
#body
**Internationalisation (i18n)** prepares the code so that it can be adapted. **Localisation (l10n)** does the adapting for one locale. A locale such as `en-IN` is a language plus a region, and the region changes formats even when the language stays the same.

### Let Intl do the formatting

```
new Intl.NumberFormat('en-IN').format(1234567);            // 12,34,567
new Intl.NumberFormat('de-DE').format(1234567);            // 1.234.567
new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(99999);  // ₹99,999.00

new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(date);   // 5 March 2026
new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(date);   // March 5, 2026

new Intl.RelativeTimeFormat('hi', { numeric: 'auto' }).format(-1, 'day');   // कल
new Intl.ListFormat('en', { type: 'conjunction' }).format(['HTML', 'CSS', 'JS']);  // HTML, CSS, and JS

names.sort(new Intl.Collator('sv').compare);               // correct alphabetical order
```

Creating a formatter is fairly expensive, so reuse it inside long lists.

### Plurals aren't just singular and plural

English has two forms, Arabic has six and Japanese has one. `count === 1 ? 'item' : 'items'` can't be translated. ICU messages let translators supply the forms their language needs:

```
{count, plural,
  =0 {Your cart is empty}
  one {# item in your cart}
  other {# items in your cart}
}
```

Libraries such as FormatJS (react-intl), i18next and next-intl understand this, or a similar format, and use `Intl.PluralRules` underneath.

### Write translatable strings

```
t('hello') + ' ' + name + ', ' + t('you_have') + count     // impossible to translate: word order differs
t('greeting', { name, count })                             // one full sentence with placeholders
```

Don't put text in images, don't reuse one key in two different contexts, and leave a comment for translators.

### Right-to-left languages

Set `dir="rtl"` on `html` for Arabic, Hebrew, Persian and Urdu, and use logical properties so the layout mirrors itself:

| Physical | Logical |
|---|---|
| `margin-left` | `margin-inline-start` |
| `padding-right` | `padding-inline-end` |
| `text-align: left` | `text-align: start` |
| `left: 0` | `inset-inline-start: 0` |

Mirror icons that show direction (back, next), but not logos, media controls or clocks. Wrap user-supplied text in `bdi` or use `dir="auto"` so mixed directions stay readable.

### Dates and time zones

Store and send an exact moment in UTC (`2026-03-05T09:30:00Z`), and format it in the user's zone when you display it. A birthday isn't a moment, so keep it as a plain date (`1994-03-05`). A future event in a city needs the local time **and** the zone name (`Asia/Kolkata`), because daylight saving rules can change. The newer `Temporal` API has a separate type for each of these cases. Check browser support before using it without a polyfill.

### Language in the URL

Use `/hi/pricing` or a subdomain, link the versions with `hreflang`, and set `lang` on `html`, which screen readers need to choose the right pronunciation. Suggest a language from `Accept-Language`, but let people change it and remember their choice. Language isn't the same as country, so don't use flags for languages.

### Loading and testing

Load only the current language's messages. Test with a **pseudo-locale** that turns "Save" into "[Šàvé one two]": it reveals hard-coded text and layouts that break when text grows. Allow about 30% extra length, and more for short labels.
#pit
Joining translated pieces :: Word order differs between languages. Translate complete sentences with placeholders.
Fixed-width buttons :: German and Finnish words overflow. Let the content set the size.
Parsing dates from text :: `new Date('03/04/2026')` is March in the US format and April elsewhere. Use ISO strings.
Formatting on the server in the wrong zone :: The server's time zone causes hydration mismatches. Pass the locale and zone explicitly.
#iq
i18n vs l10n? :: Internationalisation is building the product so it can support any locale: external strings, Intl formatting, flexible layout. Localisation is adding one: translations, formats and cultural details.
How do you handle plurals? :: With ICU plural messages or `Intl.PluralRules`, because languages have between one and six plural forms. Never with a condition on `count === 1` in code.
How do you support right-to-left layouts? :: Set `dir="rtl"`, use logical CSS properties, let Flexbox and Grid reverse by themselves, mirror directional icons, isolate mixed-direction text, and test with real Arabic or Hebrew content.
How should dates be stored and displayed? :: Moments in UTC as ISO 8601, formatted with `Intl.DateTimeFormat` in the user's zone. Calendar dates without a time stay as plain dates. Future local events also store the IANA time zone.
#take
- Use `Intl` for numbers, dates, lists and sorting.
- Translate whole sentences with placeholders.
- Use ICU plurals, not conditions in code.
- Logical properties make RTL mostly automatic.
- Store UTC moments and format them for the reader.
#check
How many plural forms does Arabic have? || One || Two || Three || *Six :: That's why a singular/plural condition can't be translated.
Which property mirrors itself in RTL? || margin-left || *margin-inline-start || float: left || left :: Logical properties follow the writing direction.
#cards
Format Indian numbers :: `new Intl.NumberFormat('en-IN')`
RTL-safe margin-left :: `margin-inline-start`
Pseudo-localisation finds… :: Hard-coded text and layouts that break with longer words
Language of the page for screen readers :: `lang` on the html element
#play Explore Intl
const n = 1234567.5, d = new Date('2026-03-05T09:30:00Z');

for (const loc of ['en-IN', 'en-US', 'de-DE', 'hi-IN', 'ar-EG', 'ja-JP']) {
  console.log(loc.padEnd(6),
    new Intl.NumberFormat(loc).format(n), '|',
    new Intl.DateTimeFormat(loc, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(d));
}

const forms = loc => new Set([0, 1, 2, 5, 11, 100].map(x => new Intl.PluralRules(loc).select(x)));
for (const loc of ['ja', 'en', 'pl', 'ar']) console.log('plural forms in', loc, ':', [...forms(loc)].join(', '));

@@ ca-pwa | Progressive Web Apps
#why
A PWA can be installed, work offline and send notifications from a single web codebase. Interviewers ask what makes a site installable, how updates work, and when you'd choose a PWA over a native app.
#model
A PWA is a **website with a packed bag**. The manifest is its passport (name, icon, how to open). The service worker is the bag: what it needs to keep going when there's no network. Without either, it's still a website and still works.
#body
### The parts

1. **HTTPS** (localhost is allowed in development).
2. **A web app manifest** that describes the app.
3. **A service worker** for offline support and push. Chrome no longer needs one to offer installation, but the app isn't much use offline without it.

```
{
  "name": "Frontend Revision Handbook",
  "short_name": "Revision",
  "id": "/",
  "start_url": "/?source=pwa",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4f46e5",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

A maskable icon keeps its content in the central safe zone, so Android can crop it to any shape.

### Installing

```
let promptEvent;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();          // keep the prompt for a better moment
  promptEvent = e;
  installButton.hidden = false;
});
installButton.onclick = async () => {
  promptEvent.prompt();
  const { outcome } = await promptEvent.userChoice;   // 'accepted' or 'dismissed'
};
```

Only Chromium browsers fire this event. On iPhone and iPad, people install from the Share menu, so show a short instruction there. Ask after someone has found the app useful, not on the first visit.

### Offline

| Content | Strategy |
|---|---|
| App shell: HTML, CSS, JavaScript | Precache |
| Articles, catalogue | Stale-while-revalidate |
| Account balance, stock levels | Network first |
| Anything missing offline | A friendly offline page |

The lesson on service worker strategies explains each of these. For changes made offline, save them in IndexedDB and send them later. Background Sync can do this in Chromium. Elsewhere, try again when the app opens or comes back online.

### Updates

A new service worker waits until every old tab is closed. The usual solution is a message: "A new version is available. Reload". When the user agrees, tell the waiting worker to `skipWaiting()`, and reload on `controllerchange`. Activating it without asking can leave an old page running with new files.

### Push notifications

Ask for permission only after a clear action, such as "Notify me when it's back in stock". If someone blocks you, you can't ask again. iOS supports web push from version 16.4, for apps added to the home screen.

### PWA or native?

| Choose a PWA | Choose native or React Native |
|---|---|
| Reach and search traffic matter | You need deep device access |
| One team, one codebase | Heavy graphics, or a lot of background work |
| Content, shopping, internal tools | App store presence is essential |
| Updates must go out immediately | The best platform feel is a selling point |

iOS limits storage, background work and some device APIs for web apps, so check your must-have features there first.
#pit
Asking for notifications on page load :: Most people refuse, and you can't ask again.
Caching index.html forever :: Users get stuck on an old version. Plan the update flow before launch.
Calling navigator.onLine proof of a connection :: It only says there's a network. Check with a real request.
A missing maskable icon :: Android puts your logo in a white circle.
#iq
What makes a web app installable? :: HTTPS and a valid manifest with a name, icons (192 and 512 pixels), a start URL and a suitable display mode. Browsers may also look at engagement. A service worker is no longer required by Chrome for installation, but offline support needs one.
How do you ship an update to a PWA? :: The browser finds a changed service worker and installs it in the waiting state. Show an update message. When the user accepts, call `skipWaiting`, and reload once the new worker takes control. Precached files are versioned, so old caches are deleted on activate.
PWA or native app: how do you decide? :: By features, audience and cost. A PWA gives reach, instant updates and one codebase. Native gives deeper device access, background work and store presence. Check iOS limits against the must-have features.
How do you handle form submissions made offline? :: Save them in IndexedDB with a unique id, show them as pending, and send them when the connection returns, through Background Sync or on the next open. The server uses the id to ignore duplicates.
#take
- HTTPS, manifest and service worker.
- Ask for installation and notifications at a useful moment.
- Tell users about updates instead of forcing them.
- Choose a caching strategy for each kind of content.
- Check iOS limits early.
#check
Which event lets you show your own install button in Chromium? || appinstalled || *beforeinstallprompt || controllerchange || install :: Save the event and call prompt() when the user clicks.
A new service worker is installed but not active. Why? || It has an error || The cache is full || *Tabs still use the old one || HTTPS is missing :: It waits, unless you call skipWaiting.
#cards
Icon sizes a manifest should have :: 192 and 512 pixels, plus a maskable one
Update without surprises :: Show a message, then `skipWaiting` and reload
Web push on iOS needs… :: The app added to the home screen (16.4 or later)
`navigator.onLine` is true means… :: There's a network, not necessarily internet
