@@ html-head
What does the viewport meta tag do? :: Without it, phones lay the page out at a desktop-like width (about 980px) and shrink it. `width=device-width, initial-scale=1` makes the layout match the screen, so media queries work as expected. Avoid `user-scalable=no`, because it blocks people who need to zoom.
Where should the charset declaration go, and why? :: `<meta charset="utf-8">` must be within the first 1024 bytes. The browser needs the encoding to decode the rest. If it finds it late, it may guess wrong or restart parsing.
What is a canonical link? :: `<link rel="canonical">` names the preferred address when the same content is reachable at several URLs, for example with tracking parameters. Search engines treat it as a strong hint and combine ranking signals on that URL.
@@ html-parse
Is HTML parsing strict? What happens with invalid markup? :: No. The HTML specification defines how to recover from every error, so browsers close tags, move misplaced elements and carry on. The DOM may therefore differ from your source. XML, by contrast, stops at the first error.
What is the difference between the HTML source and the DOM? :: The source is the text the server sent. The DOM is the live object tree built from it, after error correction and any JavaScript changes. "View source" shows the first and the Elements panel shows the second.
Why does the browser insert a tbody in my table? :: The parser requires rows to be inside a table section, so it creates `tbody` when you leave it out. A selector such as `table > tr` then matches nothing, and frameworks may report a hydration mismatch.
@@ html-scripts
How do module scripts load by default? :: `type="module"` scripts are deferred: they download in parallel, run after parsing and keep document order. Adding `async` makes them run as soon as they and their imports are ready. They also run in strict mode and need CORS for other origins.
Do scripts added with document.createElement run in order? :: They behave as `async` by default, so order isn't guaranteed. Set `script.async = false` before inserting them to run them in insertion order.
Why does a script wait for a stylesheet above it? :: The script might read computed styles, so the browser finishes the pending CSS first. A slow stylesheet can therefore delay a classic script, and with it HTML parsing.
DOMContentLoaded vs load? :: `DOMContentLoaded` fires when the HTML is parsed and deferred scripts have run. `load` fires after images, stylesheets and iframes have finished too. Most setup code only needs the first.
@@ html-a11y
Button or link: how do you choose? :: A link goes somewhere (it has a URL), and a button does something. Links support opening in a new tab and are activated with Enter. Buttons also respond to Space. Using the right one gives users the behaviour they expect.
How should headings be structured? :: Use one main `h1`, and don't skip levels going down, so the headings read like a table of contents. Many screen reader users move around by headings. Choose the level by structure, and set the size with CSS.
section, article or div? :: `article` is content that makes sense on its own, such as a post or product card. `section` is a themed group that normally has a heading. `div` has no meaning and is right for pure layout.
@@ html-a11yp
What contrast ratios does WCAG AA require? :: 4.5:1 for normal text, and 3:1 for large text (about 24px, or 18.7px bold), interface controls and meaningful graphics. Level AAA asks for 7:1 for normal text.
How do you write good alt text? :: Describe what the image means in that context, not every detail. Use `alt=""` for decoration so it's skipped. If the image is a link, describe where it goes. Leaving `alt` out makes some screen readers read the file name.
Why is a positive tabindex a bad idea? :: Values above 0 jump ahead of everything else in the tab order, which quickly becomes confusing and hard to maintain. Use `0` to make something focusable in its natural place, and `-1` for focus from code only.
@@ html-attrs
What does the lang attribute affect? :: Screen reader pronunciation, hyphenation, quotation marks, spell checking, translation prompts and some font choices. Set it on `html`, and on any part of the page written in another language.
What does contenteditable do, and why is it hard to use? :: It makes any element editable. Browsers differ in the HTML they create, pasted content brings unwanted styles, and caret handling is difficult. Use an editor library such as Lexical, ProseMirror or Tiptap for real editing.
id vs class? :: An `id` must be unique in the page, works as a link target and connects labels and ARIA attributes. A `class` can be reused and is better for styling, since id selectors have high specificity.
@@ html-img
Why set width and height on images? :: The browser works out the aspect ratio from them and reserves the space before the image loads, which prevents layout shift. With `height: auto` in CSS, the image still scales.
When should you not use loading="lazy"? :: On images visible when the page opens, especially the LCP image. Lazy loading delays them, because the browser has to do layout before it knows they're needed.
JPEG, PNG, WebP, AVIF or SVG? :: AVIF or WebP for photos, with JPEG as a fallback. SVG for logos and icons. PNG for screenshots or transparency when newer formats aren't possible. AVIF usually gives the smallest files but takes longer to encode.
@@ html-media
What are the rules for autoplaying video? :: Browsers generally allow autoplay only when the video is `muted`. Add `playsinline` so that iPhones don't open it full screen. Provide a way to pause, and respect reduced-motion settings.
How do you make video accessible? :: Add captions with a `track` element, provide a transcript, use controls that work with the keyboard, and don't play sound automatically. Important visual information needs an audio description.
How do you load a video without hurting performance? :: Use `preload="none"` or `"metadata"`, show a `poster` image, and offer modern formats in `source` elements. For long videos, use adaptive streaming (HLS or DASH). Replace embedded players with a click-to-load preview.
Inline SVG vs an SVG in an img tag? :: Inline SVG can be styled with CSS, animated and made accessible, but adds to the HTML and isn't cached separately. An `img` is cacheable and simple, but you can't style its inside from the page.
@@ html-forms
What is the difference between readonly and disabled? :: `readonly` fields can be focused, and their value is submitted. `disabled` fields can't be focused, are skipped by the form data, and are often hard to read. `readonly` works only on text-like inputs.
Why must a button inside a form have a type? :: The default is `submit`, so a "Show password" button without a type submits the form. Use `type="button"` for anything that isn't a submit.
How do you associate an error message with an input? :: Point `aria-describedby` at the message's id and set `aria-invalid="true"`. On submit, move focus to the first invalid field or to an error summary. Don't rely on colour alone.
@@ html-native
How do details and summary work? :: `details` shows and hides its content when `summary` is clicked, with keyboard support and no JavaScript. Elements sharing the same `name` act as an accordion where only one is open.
How do you return a value from a dialog? :: Put a `form method="dialog"` inside. Submitting it closes the dialog and sets `dialog.returnValue` to the value of the button used. Listen for the `close` event to read it.
progress vs meter? :: `progress` shows how far a task has got, and can be indeterminate. `meter` shows a measurement in a known range, such as disk space used.
What does datalist do, and what are its limits? :: It suggests options for a text input while still allowing any value. You can't style it much, behaviour differs between browsers, and it can't load results smoothly, so rich autocompletes need a custom combobox.
@@ html-wc
What are the lifecycle callbacks of a custom element? :: `connectedCallback` runs when it's added to the page, `disconnectedCallback` when it's removed, `attributeChangedCallback` when an attribute listed in `observedAttributes` changes, and `adoptedCallback` when it moves to another document.
What is a slot? :: A placeholder in the shadow DOM where the element's own children are shown. The children stay in the page's normal DOM, so page styles still apply to them. Style them from inside with `::slotted()`.
Open vs closed shadow root? :: With `open`, `element.shadowRoot` gives access from outside. With `closed` it returns null. Closed isn't a security boundary, and it makes testing harder, so open is the usual choice.
@@ html-seo
noindex vs robots.txt? :: `robots.txt` asks crawlers not to fetch a URL, but the URL can still appear in results if others link to it. `noindex` keeps a page out of results, and the crawler has to be able to fetch the page to see it. So don't combine them.
What does rel="noopener" do? :: It stops the opened page from reaching yours through `window.opener`. Browsers now apply it by default for `target="_blank"`. `noreferrer` does that and also hides the referrer.
301 vs 302 redirects for SEO? :: 301 (or 308) says the move is permanent, so search engines transfer signals to the new address. 302 (or 307) is temporary and the old address stays indexed. Avoid chains of redirects.
@@ css-cascade
What does !important do, and when is it acceptable? :: It moves a declaration into a separate, stronger group in the cascade. It's reasonable in utility classes or when overriding third-party inline styles. In normal code it starts a specificity war, so cascade layers are a better tool.
Do important declarations follow the same layer order? :: No, the order is reversed. For normal rules, later layers win and unlayered styles beat them all. With `!important`, earlier layers win and unlayered important styles are weakest. That lets a reset layer protect what it truly needs.
Where do inline styles fit in? :: They beat any normal rule from a stylesheet, whatever its specificity or layer. Only `!important`, running transitions and important styles from users or the browser override them.
@@ css-selectors
:is() vs :where()? :: Both match any selector in a list and forgive invalid ones. `:is()` takes the specificity of its strongest argument. `:where()` always has zero specificity, which makes it ideal for defaults that are easy to override.
:first-child vs :first-of-type? :: `:first-child` matches only if the element is the first of all its siblings. `:first-of-type` matches the first element of that tag name, even if other tags come before it.
:focus vs :focus-visible vs :focus-within? :: `:focus` applies whenever the element has focus. `:focus-visible` applies when the browser decides a ring is useful, mainly for keyboard users. `:focus-within` matches a parent when anything inside has focus.
@@ css-values
How do percentages work for height, padding and transform? :: Percentage height needs a parent with a definite height. Percentage padding and margin, including top and bottom, use the container's **width**. In `translate`, a percentage refers to the element's own size.
vh vs dvh vs svh vs lvh? :: On phones, the browser's toolbar changes the visible height. `svh` is the height with toolbars shown, `lvh` with them hidden, and `dvh` follows the current state. `100vh` behaves like the large one on mobile, which hides the bottom of full-height layouts.
How do CSS custom properties differ from Sass variables? :: Custom properties exist at runtime: they cascade, inherit, change in media queries and can be read and set from JavaScript. Sass variables are replaced at build time and can't change afterwards.
@@ css-box
What does margin: auto do? :: Horizontally, it shares the free space, so a block with a width is centred. In a flex or grid container it absorbs space in any direction, so `margin-left: auto` pushes an item to the far end.
outline vs border? :: An outline takes no space, so it never shifts layout, and is drawn outside the border. That makes it right for focus rings. A border is part of the box and changes its size unless you reserve the space.
Why is there a small gap under my image? :: Images are inline by default and sit on the text baseline, which leaves room for letters such as "g". Use `display: block` or `vertical-align: middle`.
@@ css-display
inline vs block vs inline-block? :: Block elements start on a new line and fill the width. Inline elements flow with text and ignore width, height and vertical margins. Inline-block flows with text but accepts width, height and all margins.
overflow: hidden vs overflow: clip? :: `hidden` creates a scroll container that can still be scrolled by code, and forms a block formatting context. `clip` forbids all scrolling and doesn't create either, so it doesn't break `position: sticky` inside.
How do you truncate text to one line or several? :: One line: `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`. Several lines: `display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden`. Make sure the full text is available somewhere.
@@ css-stack
Why does position: sticky stop working? :: Usually an ancestor has `overflow` set to hidden, auto or scroll, so it sticks inside that element instead. Other causes are a missing `top` value, or a parent that's no taller than the sticky element.
What is the containing block of an absolutely positioned element? :: The padding box of the nearest ancestor whose position isn't static, or one with a transform, filter or similar property. If there is none, the initial containing block at the top of the page.
Can a child with z-index 9999 appear under an element with z-index 2? :: Yes, if the child is inside a stacking context whose own z-index is lower than 2. Its 9999 only counts inside that context.
@@ css-layout
Why does a flex item refuse to shrink, and how do you fix it? :: Flex items have `min-width: auto`, so they don't go below their content's minimum size. Long words or wide tables overflow. Set `min-width: 0` on the item, and add `overflow` handling if needed.
justify-content vs align-items vs align-content? :: `justify-content` distributes items along the main axis. `align-items` aligns them on the cross axis within a line. `align-content` distributes the lines themselves, so it only matters when there's more than one.
auto-fit vs auto-fill? :: Both create as many columns as fit. With few items, `auto-fill` keeps the empty columns, while `auto-fit` collapses them so that items stretch over the full width.
What is subgrid for? :: A nested grid can use its parent's tracks with `grid-template-columns: subgrid`. It lines up parts of separate cards, such as titles and buttons, across a whole row.
@@ css-recipes
How do you build a layout with a fixed sidebar and flexible content? :: `display: grid; grid-template-columns: 260px minmax(0, 1fr)`. The `minmax(0, 1fr)` lets wide content shrink instead of overflowing. On small screens, switch to one column.
How do you keep a video or image at 16:9? :: Use `aspect-ratio: 16 / 9` with `width: 100%`, and `object-fit: cover` for images. Before that property existed, people used `padding-top: 56.25%` on a wrapper.
How do you make a full-width section inside a centred container? :: Use a grid with named lines, where normal content sits in the middle column and full-bleed items span all of them. The older `margin-inline: calc(50% - 50vw)` trick can cause horizontal scrolling because of the scrollbar.
@@ css-type
What is FOUT and FOIT? :: FOUT is a flash of unstyled text: the fallback font shows and then swaps. FOIT is a flash of invisible text while the font loads. `font-display: swap` gives the first and `block` the second, for up to about 3 seconds.
What is a variable font? :: One file that contains a continuous range of weights, widths or other axes. It replaces several files if you use many styles. Set values with `font-weight: 650` or `font-variation-settings`.
How does clamp() help with typography? :: `font-size: clamp(1rem, 0.8rem + 1vw, 1.5rem)` scales smoothly with the screen between a minimum and a maximum. Keep a `rem` part in the middle value so that text still grows when people zoom.
@@ css-anim
Why can't you transition to display: none, and what are the options? :: `display` has no in-between values, so it switches at once. You can now use `transition-behavior: allow-discrete` with `@starting-style` in modern browsers. Otherwise animate opacity and hide the element when the transition ends.
What does will-change do, and what's the risk? :: It tells the browser to prepare, usually by giving the element its own layer. Each layer uses memory, so applying it widely makes things slower. Add it shortly before an animation and remove it afterwards.
How do you animate an element to height: auto? :: A common method is a grid wrapper that moves from `grid-template-rows: 0fr` to `1fr`. Newer browsers support `interpolate-size: allow-keywords`. Both run layout on each frame, so keep them small.
@@ css-modern
What does CSS nesting look like, and how does it differ from Sass? :: You can write child rules inside a parent rule, with `&` for the parent selector. Unlike Sass, you can't build class names with `&__title`, because `&` stands for a selector and not for text.
What is @supports used for? :: It applies styles only if the browser understands a feature, such as `@supports (display: grid)` or `@supports selector(:has(a))`. Write the basic version first and improve it inside the block.
What do color-mix() and light-dark() do? :: `color-mix(in oklab, blue 20%, white)` mixes colours in the browser, so you can derive tints from one variable. `light-dark(a, b)` picks a value according to the active `color-scheme`.
@@ css-responsive
How do you choose breakpoints? :: By where the content starts to look wrong, not by device names. Many layouts need only two or three, and fewer with Grid, `clamp()` and container queries.
How do you avoid a flash of the wrong theme on load? :: Set the theme before the first paint with a tiny inline script in the head that reads the saved choice, or store it in a cookie and render it on the server. Also set `color-scheme` so form controls and scrollbars match.
How do you support touch and mouse users differently? :: Use `@media (hover: hover) and (pointer: fine)` for hover effects, so they don't get stuck on touch screens. Make touch targets at least 24px, and preferably about 44px, and never hide essential actions behind hover.
@@ css-arch
What is BEM, and is it still useful? :: A naming system of block, element and modifier: `card__title--large`. It keeps specificity flat and shows structure. With CSS Modules or Tailwind, scoping is solved in other ways, but it's still helpful in plain CSS.
What are the arguments for and against utility-first CSS? :: For: no naming, styles next to markup, CSS that stops growing, and consistent values. Against: long class lists, a learning curve, and repetition unless you extract components.
What is the runtime cost of CSS-in-JS? :: Libraries such as styled-components create styles in the browser during render, which adds JavaScript and work, and they don't run in Server Components. Zero-runtime options such as vanilla-extract or Linaria extract the CSS at build time.
@@ js-types
What are the falsy values in JavaScript? :: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN`. Everything else is truthy, including `'0'`, `'false'`, `[]` and `{}`.
null vs undefined? :: `undefined` means a value was never given: missing arguments, missing properties, variables not yet assigned. `null` is set on purpose to mean "nothing". `null == undefined` is true, and `===` is false. `JSON.stringify` drops undefined properties but keeps null.
@@ js-scope
What is an IIFE, and do we still need it? :: A function that runs as soon as it's defined: `(() => { … })()`. It used to keep variables out of the global scope. Modules and block scope do that now, though it's still handy for top-level async code in scripts.
Do closures copy variables? :: No, they keep a reference to the variable itself. If it changes later, the closure sees the new value. That's why a `var` loop with `setTimeout` prints the final number each time.
A JavaScript SDK keeps callbacks from old tenants after an account switch. How would you isolate tenant state and verify cleanup? :: Give each session its own closure and disposal function. Unsubscribe listeners, abort pending work and invalidate the session generation so late callbacks cannot publish. Avoid module-wide caches of tenant objects. Switch accounts repeatedly with delayed responses and verify both displayed data and retained references.
@@ js-funcs
What is the difference between a parameter and the arguments object? :: Parameters are named variables. `arguments` is an array-like object with everything passed in. Arrow functions don't have their own. Use rest parameters, which give you a real array.
What is function composition? :: Combining small functions so that the output of one feeds the next: `const compose = (...fns) => x => fns.reduceRight((v, f) => f(v), x)`. Redux middleware and utility libraries rely on it.
@@ js-this
Why does this get lost when you pass a method as a callback? :: `this` depends on how a function is called. In `setTimeout(user.greet)`, it's called without an object, so `this` is undefined in strict mode. Use an arrow wrapper, `bind`, or a class field arrow function.
What does instanceof check? :: Whether the constructor's `prototype` is somewhere in the object's prototype chain. It can fail for objects from another iframe, which have their own `Array`, so use `Array.isArray`.
@@ js-objects
slice vs splice? :: `slice(start, end)` returns a copy and leaves the array alone. `splice(start, count, ...items)` changes the array in place and returns what was removed. `toSpliced` is the version that doesn't mutate.
How do you remove duplicates from an array? :: For primitives, `[...new Set(arr)]`. For objects, use a Map by key: `[...new Map(arr.map(o => [o.id, o])).values()]`, which keeps the last of each id.
@@ js-classes
What are static members? :: Properties and methods that belong to the class and not to its instances, such as `User.fromJSON()`. They suit factories and constants. Inside a static method, `this` is the class.
What happens if a subclass constructor doesn't call super()? :: Using `this`, or returning normally, throws a ReferenceError, because the parent constructor creates the object. If you leave the constructor out altogether, JavaScript adds one that passes every argument to `super`.
@@ js-values
What is the difference between a shallow and a deep copy? :: A shallow copy (`{...obj}`, `slice`) duplicates only the first level, so nested objects are shared. A deep copy duplicates everything. `structuredClone` does that for most data, but not for functions or DOM nodes.
Why is JSON.parse(JSON.stringify(x)) a poor deep clone? :: It drops functions and `undefined`, turns dates into strings, turns `Map` and `Set` into empty objects and `NaN` into null, and throws on cycles. Use `structuredClone`.
A browser worker processes large binary files, but copying buffers freezes the UI. How would you move data safely and recover from a worker crash? :: Transfer ownership of each ArrayBuffer and treat the sender’s buffer as detached. Limit chunks in flight and acknowledge completed offsets. Retain the original file or another replayable source so a replacement worker can resume. Compare peak memory, main-thread pauses and output checksums.
@@ js-loop
Can microtasks block rendering? :: Yes. The browser empties the whole microtask queue before it can render or take the next task. A promise that keeps scheduling another freezes the page, just like an endless loop.
Why isn't setTimeout(fn, 0) immediate? :: It only queues a task. The current code, all microtasks and possibly rendering go first. After several nested timers, browsers also enforce a minimum of 4ms, and background tabs are slowed down much more.
A live JavaScript dashboard receives events faster than it can paint. Which events can you drop and how would you bound memory? :: Coalesce replaceable snapshots by key and render at most once per frame. Preserve ordered transactions separately with a bounded queue and upstream flow control. If it overflows, resume from a checkpoint or reload a snapshot. Measure queue depth and event age during bursts and background tab recovery.
@@ js-async
What happens if you forget to await a promise? :: The code carries on immediately, the variable holds a promise instead of a value, and an error becomes an unhandled rejection that your `try/catch` doesn't see. The `no-floating-promises` lint rule catches it.
Why is await inside a for loop sometimes slow? :: Each request waits for the one before. If they don't depend on each other, start them together with `Promise.all(items.map(load))`, or use a concurrency limit for long lists.
Several requests share one in-flight JavaScript promise. One caller cancels. When should the underlying request stop? :: Separate each caller’s cancellation from the shared request. Track active consumers and abort the underlying fetch only when none remain. Remove failed entries and guard cleanup by request identity so a late completion cannot remove a replacement. Test cancellation by one consumer and then by all consumers.
@@ js-asyncpat
Implement retry with exponential backoff. :: `async function retry(fn, n = 3, ms = 300) { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i >= n) throw e; await new Promise(r => setTimeout(r, ms * 2 ** i)); } } }`. Add jitter, and retry only errors that may pass, such as 503 or a network failure.
How do you poll an endpoint correctly? :: Schedule the next request after the previous one finishes, not with `setInterval`, so slow responses don't overlap. Stop on unmount with an `AbortController`, pause when the tab is hidden, and back off after errors.
A batch of 10,000 JavaScript requests overwhelms a downstream service. How would you control concurrency, retries and cancellation? :: Pull work from a queue with a fixed number of workers. Respect rate limits and retry delays, add jitter and cap total retry time. Retry only safe operations. Propagate an abort signal through requests and backoff, stop scheduling on cancellation and report partial results by input ID.
@@ js-iter
How do you make an object work with for...of? :: Give it a `[Symbol.iterator]` method that returns an iterator. A generator is the short way: `*[Symbol.iterator]() { for (const x of this.items) yield x; }`. Spread and destructuring then work too.
What is the benefit of lazy evaluation with generators? :: Values are produced only when asked for, so you can describe endless sequences or large data without building an array. Taking the first 10 results does 10 steps of work.
An async iterator reads a large export faster than the destination can write. How would you enforce backpressure and release resources on failure? :: Request another chunk only when the writer has capacity. Await writes or drain signals and cap any prefetch buffer. Propagate cancellation and close the source cursor and destination in cleanup paths. Test a slow sink, a rejected write and a consumer that stops early while monitoring memory.
@@ js-errors
What does finally do, and what if it returns? :: It runs whether or not an error occurred, which suits cleanup such as hiding a spinner. A `return` inside `finally` replaces the earlier result and swallows any error, so avoid it.
What is Error.cause? :: An option for keeping the original error when you throw a clearer one: `throw new Error('Could not load profile', { cause: err })`. Logging tools can then show both.
One failed JavaScript request produces five alerts from different layers. How would you preserve diagnostic detail without counting the failure five times? :: Give the operation a correlation ID. Add context as the error propagates and preserve the original cause. Report once at the boundary that handles the final failure. Count retries separately, redact sensitive fields and verify the design with a retry that succeeds and one that exhausts its budget.
@@ js-modules
What happens with circular imports? :: ES modules link first and run later, so it can work if the values are used after both modules have run. Reading a `const` too early throws a ReferenceError. The best fix is to move the shared part into a third module.
Default vs named exports: which do you prefer? :: Named exports give consistent names, better autocompletion and safer renames, and work well with tree shaking. Default exports are needed by some tools, such as `React.lazy` and Next.js pages.
After a deployment, long-lived browser tabs fail to import a JavaScript chunk. How would you recover without losing unsaved work? :: Publish versioned assets before the HTML and retain previous chunks for active sessions. Detect a build mismatch, persist the draft and offer a single controlled reload. Handle offline errors separately. Track failures by build ID and test a tab opened before deployment.
@@ js-memory
Can forgotten timers and listeners leak memory? :: Yes. An active interval or a listener on `window` keeps its callback alive, and with it everything the callback refers to. Clear timers and remove listeners, for example with one `AbortController` signal for all of them.
What is a detached DOM node? :: An element removed from the page but still referenced by JavaScript, so it can't be freed, along with its whole subtree. Heap snapshots in DevTools list them under "Detached".
A single-page app grows by 20 MB after each navigation. How would you distinguish a leak from intentional caching? :: Repeat a fixed navigation cycle and compare retained heap after collection. Follow retaining paths from detached nodes and old route objects to subscriptions or caches. Disable one suspected owner at a time. Verify that memory plateaus after warm-up and that active listener counts return to baseline.
@@ js-meta
What does Reflect add when you use a Proxy? :: Its methods match the proxy traps and perform the default behaviour: `get: (t, k, r) => Reflect.get(t, k, r)`. Passing the receiver keeps getters working with the right `this`.
Optional chaining: what does a?.b.c do when a is null? :: The whole chain stops and returns undefined, so `.c` isn't evaluated. It protects only against `a` being null or undefined, so `a?.b.c` still throws if `a` exists and `b` doesn't.
@@ js-patterns
What is the factory pattern, and when would you use it? :: A function that creates and returns objects, hiding which kind is built. It's useful when creation depends on configuration, or when you want to avoid `new` and `this`. `document.createElement` is one.
What is the module pattern? :: Using a closure to keep some values private and return only a public API. ES modules now do this with files, but the idea lives on in functions such as `createStore`.
Two versions of a JavaScript client must consume the same evolving event stream. How would you introduce a breaking schema change? :: Version the event envelope and validate at the boundary. Deploy readers that accept both formats before switching writers. Translate to one internal representation, isolate unknown versions and monitor decoding failures. Replay historical fixtures and retain the old decoder through the rollback window.
@@ js-impl
Implement throttle. :: `function throttle(fn, ms) { let last = 0, t; return (...a) => { const left = ms - (Date.now() - last); clearTimeout(t); if (left <= 0) { last = Date.now(); fn(...a); } else t = setTimeout(() => { last = Date.now(); fn(...a); }, left); }; }`. It runs at once, then at most once per interval, with a final call for the last event.
Implement Array.prototype.reduce. :: Loop over the array carrying an accumulator. If no initial value is passed, use the first existing element and start from the second, and throw a TypeError for an empty array. Pass `(acc, value, index, array)` to the callback and skip holes.
@@ js-output
What does console.log([1, 2, 3] + [4]) print? :: `"1,2,34"`. The `+` operator converts both arrays to strings (`"1,2,3"` and `"4"`) and joins them.
What does this print? console.log(typeof typeof 1) :: `"string"`. The inner `typeof 1` is the string `"number"`, and `typeof` of any string is `"string"`.
What does this print? const a = {}; a[{x: 1}] = 'p'; a[{y: 2}] = 'q'; console.log(a[{x: 1}]) :: `"q"`. Object keys are converted to strings, so both become `"[object Object]"` and the second write replaces the first. A `Map` would keep them apart.
What does this print? Promise.resolve(1).then(2).then(console.log) :: `1`. `then` ignores an argument that isn't a function, so the value passes straight through.
What does this print? (function () { var a = b = 3; })(); console.log(typeof a, typeof b) :: `undefined number`. Only `a` is declared. `b = 3` creates a global variable in sloppy mode. In strict mode it throws a ReferenceError.
What does [10, 9, 1].sort() return? :: `[1, 10, 9]`. Without a comparison function, elements are compared as strings. Use `sort((a, b) => a - b)` for numbers.
@@ br-nav
What happens during DNS lookup? :: The browser checks its own cache, then the operating system, then a resolver, which asks the root, the top-level domain and the authoritative server in turn. The answer is cached for its TTL. `dns-prefetch` or `preconnect` does this early for other origins.
What is Time to First Byte, and how do you improve it? :: The time until the first byte of the response arrives, including redirects, DNS, connection and server work. Improve it with a CDN, caching, fewer redirects, faster server code and streaming. Under 0.8 seconds is considered good.
Why do modern browsers use several processes? :: Each site gets its own renderer process, so a crash or a security problem in one can't easily affect another. The browser, GPU and network run separately too. The price is more memory.
@@ br-net
401 vs 403? :: 401 means you aren't authenticated, so log in or refresh the session. 403 means the server knows who you are and refuses, so logging in again doesn't help.
PUT vs PATCH vs POST? :: `POST` creates something or starts an action, and repeating it may create duplicates. `PUT` replaces the whole resource, so repeating it is harmless. `PATCH` changes part of it.
What does multiplexing in HTTP/2 change for bundling? :: Many files can share one connection, so you no longer have to merge everything into one file. Moderate chunks cache better. Hundreds of tiny files still cost more, because they compress less well and each has overhead.
@@ br-realtime
What is backpressure in a real-time UI? :: Data arriving faster than you can process it, so queues and memory grow. Drop old updates and keep the latest, batch them per frame, or ask the server to send less.
How do you scale WebSockets across several servers? :: Each server holds only its own connections, so a message must reach the others through a broker such as Redis pub/sub. The load balancer must support upgrades and long connections.
@@ br-render
Which CSS properties cause layout, paint or only compositing? :: Geometry such as width, top and font-size triggers layout, then paint and compositing. Colours, shadows and backgrounds trigger paint and compositing. `transform` and `opacity` can be handled by the compositor alone.
What is the difference between the DOM and the render tree? :: The render tree contains only what's drawn, with computed styles. `display: none` elements and `head` aren't in it, while `visibility: hidden` elements are. Pseudo-elements appear in it but not in the DOM.
What is layer promotion, and can it go wrong? :: The browser may give an element its own GPU layer, for example during a transform animation, so it moves without repainting. Too many layers use a lot of memory and make compositing slower.
@@ br-perf
Why does scrolling stutter with a touch or wheel listener? :: The browser has to wait to see whether you call `preventDefault()`. Register it with `{ passive: true }` so that scrolling can start at once. Browsers do this by default for some listeners on the window and document.
What does scheduler.yield() do? :: It pauses a long task so the browser can handle input and paint, then continues ahead of other queued work. Where it isn't supported, `setTimeout` is a fallback, though your work goes to the back of the queue.
What is frame rate, and how much time do you have per frame? :: At 60Hz a frame lasts 16.7ms, and at 120Hz 8.3ms. The browser needs part of it, so aim to keep your own work under about 10ms at 60Hz.
@@ br-events
Which events don't bubble? :: `focus`, `blur`, `mouseenter`, `mouseleave`, `load` and `scroll` on elements, among others. For delegation, use `focusin`, `focusout` and `mouseover`, or listen in the capture phase.
event.target vs event.currentTarget? :: `target` is the element where the event started, such as an icon. `currentTarget` is the element whose listener is running, such as the button. `currentTarget` becomes null after the handler ends.
How do React's events differ from native ones? :: React attaches its listeners to the root container and passes a synthetic event that wraps the native one. So a native `stopPropagation()` on an element inside can stop React handlers from running, and `onChange` behaves like the native `input` event.
@@ br-dom
innerHTML vs textContent vs innerText? :: `innerHTML` parses HTML and is an XSS risk with user data. `textContent` reads or writes plain text, including hidden text. `innerText` returns only visible text and forces layout, so it's slower.
What is a DocumentFragment? :: A lightweight container that isn't part of the page. You can build many nodes in it and insert them in one step. `append(...nodes)` gives a similar result.
How would you implement lazy loading with IntersectionObserver? :: Observe each placeholder with a `rootMargin` such as `200px`, so loading starts slightly early. When `isIntersecting` is true, set the real source and call `unobserve`. For images, native `loading="lazy"` is simpler.
@@ br-apis
pushState vs replaceState? :: Both change the URL without reloading. `pushState` adds a history entry, so Back returns to the previous state. `replaceState` changes the current entry, which suits filters that update while typing.
How do you copy text to the clipboard? :: `await navigator.clipboard.writeText(text)`. It needs HTTPS and normally a user action, so handle the rejection and tell the user. Confirm success with a message that screen readers announce.
How do you send analytics reliably when the user leaves? :: Listen for `visibilitychange` to hidden, and use `navigator.sendBeacon` or `fetch` with `keepalive: true`. `unload` is unreliable on mobile and can disable the back/forward cache.
@@ br-i18n
How do you test a UI for translation problems before translations exist? :: Use a pseudo-locale that adds accents and about 30% extra length. It shows hard-coded text, cut-off labels and joined strings. Add a right-to-left pseudo-locale to check mirroring.
How do you choose a user's language? :: In order: an explicit choice saved in the account or a cookie, the URL, then `Accept-Language`. Don't decide by IP address, and always let people switch.
@@ br-vitals
Lab data vs field data? :: Lab data (Lighthouse) comes from one controlled run and is good for debugging. Field data (CrUX, RUM) comes from real users and is what Google uses. They often differ, and INP needs real interactions to measure.
What causes layout shift, and how do you fix it? :: Images without dimensions, ads and embeds without reserved space, content inserted above what the user is reading, and fonts that change text size. Reserve space, insert below, and match fallback font metrics.
What replaced FID, and why? :: INP, in March 2024. FID measured only the delay before the first interaction. INP looks at the full delay until the next paint, across all interactions on the page.
@@ br-bundle
What is a vendor chunk, and is it a good idea? :: A separate file for libraries that change rarely, so it stays cached when your app code changes. One giant vendor chunk is bad, though, because any update invalidates it and every page downloads all of it.
Why might tree shaking fail with a barrel file? :: If any re-exported module has side effects, or the package doesn't declare `sideEffects: false`, the bundler must keep it. Import from the specific path, or let the framework optimise known packages.
How do you find out why a package is in your bundle? :: Open the bundle analyser, then follow the import chain with the bundler's reasons output or `npm explain`. Often one utility import pulls in an entire library.
@@ br-workers
What can't a Web Worker do? :: It can't touch the DOM, `window` or `document`. It can use `fetch`, IndexedDB, timers, WebSockets and `OffscreenCanvas`. It communicates with the page through messages.
When is a worker not worth it? :: When the work takes only a few milliseconds, or the data is so large that copying it costs more than the calculation. Measure first. For many small steps, splitting the task on the main thread may be enough.
What is SharedArrayBuffer, and what does it require? :: Memory that the page and its workers can both read and write without copying, coordinated with `Atomics`. The page must be cross-origin isolated, with the COOP and COEP headers set.
@@ br-devtools
How do you debug code that only fails in production? :: Use source maps, add conditional breakpoints or logpoints, and use local overrides to try a fix against the live site. Reproduce with the same data, flags and throttling.
What is a logpoint? :: A breakpoint that prints a message without pausing, set in the Sources panel. You can add logging to a running page, even in production, without changing code.
How do you find unused CSS and JavaScript? :: The Coverage panel shows the share of each file used so far. Interact with the page before judging, because some code runs only later. Then split or remove what's really unused.
