const M=[
{id:'html',n:1,title:'HTML',meta:'Parsing, a11y, images, forms',lead:'How the browser turns bytes into a DOM, why scripts block that work, and the semantics, image and form features that senior interviews dig into.',
secs:[
{id:'html-parse',k:'1.1',h:'From bytes to DOM',viz:'dom',body:`
<p>To the browser, HTML is a byte stream that has to become an object graph before anything can be painted. The HTML parser runs four stages:</p>
<ol>
<li><b>Bytes to characters.</b> Decoding uses the charset from the <code>Content-Type</code> header, a BOM, or <code>&lt;meta charset&gt;</code>. That meta tag has to appear in the first 1024 bytes.</li>
<li><b>Characters to tokens.</b> A tokenizer state machine emits StartTag, EndTag, Text, Comment and DOCTYPE tokens.</li>
<li><b>Tokens to nodes.</b> The tree builder creates <code>Element</code>, <code>Text</code> and <code>Comment</code> objects.</li>
<li><b>Nodes to tree.</b> Insertion modes decide where each node goes, including the error recovery rules.</li>
</ol>
<p>The parser never throws. It repairs bad markup instead: <code>&lt;p&gt;&lt;div&gt;&lt;/div&gt;&lt;/p&gt;</code> becomes an empty <code>p</code>, a sibling <code>div</code>, then a second empty <code>p</code>. Invalid nesting like this is a common cause of React hydration mismatch warnings, because the DOM the server described is not the DOM the browser built.</p>
<p>Parsing is <b>incremental</b>. The browser builds and can paint part of the page while bytes are still arriving, which is what makes streaming SSR worthwhile. Alongside it, a <b>preload scanner</b> reads ahead and starts fetching <code>img</code>, <code>link</code> and <code>script</code> URLs early. Resources that only JavaScript injects are invisible to it, so they are discovered late.</p>`},
{id:'html-scripts',k:'1.2',h:'Scripts and the parser',viz:'scripts',body:`
<p>When the parser reaches a classic <code>&lt;script&gt;</code>, it stops. The script might call <code>document.write()</code> or read the DOM built so far, so parsing can’t continue until the script has downloaded and run. The attributes below change that behaviour.</p>
<div class="tbl"><table><thead><tr><th>Attribute</th><th>Download</th><th>Runs</th><th>Order kept</th></tr></thead><tbody>
<tr><td>none</td><td>blocks parser</td><td>immediately</td><td>yes</td></tr>
<tr><td><code>async</code></td><td>parallel</td><td>as soon as it arrives</td><td>no</td></tr>
<tr><td><code>defer</code></td><td>parallel</td><td>after parsing, before DOMContentLoaded</td><td>yes</td></tr>
<tr><td><code>type="module"</code></td><td>parallel, plus its imports</td><td>like defer</td><td>yes</td></tr>
</tbody></table></div>
<ul>
<li><b>CSS also holds back JS.</b> A classic script waits for the stylesheets above it, because it might read computed styles. A slow CSS file therefore delays your JS too.</li>
<li>Scripts injected with <code>document.createElement('script')</code> behave like <code>async</code>.</li>
<li><b>Resource hints:</b> <code>preload</code> means "I need this now". <code>preconnect</code> warms up DNS, TCP and TLS for a host. <code>fetchpriority="high"</code> goes on the LCP image. <code>modulepreload</code> is for ESM chunks.</li>
<li><code>DOMContentLoaded</code> fires once the DOM is built and deferred scripts have run. <code>load</code> waits for every image, iframe and stylesheet.</li>
</ul>`},
{id:'html-a11y',k:'1.3',h:'Semantics and the accessibility tree',viz:'landmarks',body:`
<p>The browser builds a second tree next to the DOM: the <b>accessibility tree</b>. Screen readers and voice control read this tree, not the DOM. Each node has a <b>role</b>, a <b>name</b> and a <b>state</b>. Semantic elements supply all three. A <code>div</code> is just <code>generic</code>.</p>
<ul>
<li><code>header</code> and <code>footer</code> only become banner and contentinfo landmarks at the top level. Nested inside <code>article</code> or <code>section</code>, they are plain generic elements.</li>
<li><b>Button vs div.</b> A native <code>button</code> gives you focus, activation with Enter and Space, the button role, form submission and <code>disabled</code>. To match that, a div needs <code>role</code>, <code>tabindex="0"</code>, key handlers and <code>aria-disabled</code>.</li>
<li><b>First rule of ARIA:</b> don’t use ARIA when a native element does the job. ARIA changes semantics only, never behaviour.</li>
<li><b>Accessible name order:</b> <code>aria-labelledby</code>, then <code>aria-label</code>, then native labelling (<code>label for</code>, <code>alt</code>, <code>caption</code>), then text content, then <code>title</code> as a last resort.</li>
<li>Headings form the page outline. Use one <code>h1</code>, don’t skip levels, and style them with CSS rather than picking a level for its size.</li>
<li>For focus management in dialogs, use native <code>&lt;dialog&gt;</code> with <code>showModal()</code>. It traps focus, closes on Esc and makes the rest of the page inert.</li>
</ul>`},
{id:'html-img',k:'1.4',h:'Responsive images',viz:'srcset',body:`
<p>You give the browser a menu of image widths and tell it how wide the slot is. The browser does the arithmetic and picks one.</p>
<pre><code>&lt;img src="hero-800.jpg"
  srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1200.jpg 1200w,
          hero-1600.jpg 1600w, hero-2400.jpg 2400w"
  sizes="(max-width: 768px) 100vw, 50vw"
  width="1200" height="800" alt="Team at work" fetchpriority="high"&gt;</code></pre>
<ul>
<li><b>Why <code>sizes</code> exists:</b> the preload scanner picks the image before any CSS has loaded, so it can’t know the layout. Without <code>sizes</code> it assumes <code>100vw</code> and over-downloads on desktop.</li>
<li>Always set <code>width</code> and <code>height</code>. The browser uses them as the aspect ratio and reserves the space, which prevents CLS.</li>
<li>Use <code>loading="lazy"</code> for images below the fold, never for the LCP image.</li>
<li>Use <code>&lt;picture&gt;</code> for art direction (a different crop per breakpoint) or format fallback (AVIF, then WebP, then JPEG).</li>
<li>Browsers may pick differently from the ideal shown below, for example when a larger copy is already cached or Data Saver is on.</li>
</ul>`},
{id:'html-forms',k:'1.5',h:'Forms the platform already handles',body:`
<pre><code>&lt;form action="/signup" method="post"&gt;
  &lt;label for="email"&gt;Work email&lt;/label&gt;
  &lt;input id="email" name="email" type="email" required
         autocomplete="email" aria-describedby="email-hint"&gt;
  &lt;p id="email-hint"&gt;We’ll send a verification link.&lt;/p&gt;
  &lt;button&gt;Create account&lt;/button&gt;  &lt;!-- type defaults to submit --&gt;
&lt;/form&gt;</code></pre>
<ul>
<li><code>type</code> controls the mobile keyboard, built-in validation and autofill. Tokens such as <code>one-time-code</code>, <code>new-password</code> and <code>email</code> feed password managers and SMS code autofill.</li>
<li>The Constraint Validation API covers <code>validity</code>, <code>setCustomValidity()</code>, <code>checkValidity()</code>, <code>reportValidity()</code> and the <code>:user-invalid</code> selector.</li>
<li><b>Easy bugs:</b> a button inside a form submits by default, so give other buttons <code>type="button"</code>. Pressing Enter in a single-field form submits it. Disabled fields are left out of <code>FormData</code>; use <code>readonly</code> if the value should still be sent.</li>
<li><code>name</code> attributes plus <code>FormData</code> make forms work without client state. React 19 actions and Next.js server actions build on this for progressive enhancement.</li>
</ul>`}],
quiz:[
{q:'The server renders <p><div>Hi</div></p>. What DOM does the browser build?',o:['Exactly what was written','An empty p, then a div, then another empty p','The parser throws','A div wrapping a p'],a:1,e:'A div start tag implicitly closes an open p, and the stray </p> creates a new empty p. This causes hydration mismatches.'},
{q:'Three dependent scripts in head must run in order without blocking parsing. Which attribute?',o:['async','defer','none','loading="lazy"'],a:1,e:'defer downloads in parallel and runs scripts in document order after parsing. async runs them in whatever order they finish downloading.'},
{q:'What does adding role="button" to a div give you automatically?',o:['Keyboard focus and Enter/Space handling','Only the button role in the accessibility tree','Form submission','Everything a native button has'],a:1,e:'ARIA only changes semantics. You still have to add tabindex, key handlers and disabled handling yourself.'},
{q:'Viewport 1440px, DPR 2, sizes="(max-width:768px) 100vw, 50vw", candidates 800w, 1200w, 1600w. Which is ideal?',o:['800w','1200w','1600w','It needs CSS to decide'],a:2,e:'The slot is 50vw = 720px. 720 × 2 = 1440 pixels needed, and the smallest candidate at or above that is 1600w.'},
{q:'A "Show password" <button> inside a form has no type attribute. What does clicking it do?',o:['Nothing','Submits the form','Resets the form','Toggles the field'],a:1,e:'A button inside a form defaults to type="submit".'},
{q:'Why can lazy-loading your hero image hurt LCP?',o:['Lazy images are lower quality','The browser waits for layout to know whether the image is in view, which delays the fetch','Lazy images skip the cache','It disables srcset'],a:1,e:'loading="lazy" defers the fetch until layout confirms the image is near the viewport. The LCP image should be eager, ideally with fetchpriority="high".'}]},

{id:'css',n:2,title:'CSS',meta:'Cascade, box model, layout',lead:'How the cascade decides which declaration wins, how boxes are sized and stacked, and how Flexbox and Grid actually distribute space.',
secs:[
{id:'css-cascade',k:'2.1',h:'The cascade and specificity',viz:'specificity',body:`
<p>When several declarations target the same property on the same element, the cascade compares them in this order. The first criterion that differs decides the winner:</p>
<ol>
<li><b>Origin and importance:</b> user-agent, user, then author styles. <code>!important</code> reverses this order.</li>
<li><b>Context:</b> shadow DOM scoping.</li>
<li><b>Inline style attribute.</b></li>
<li><b>Cascade layers:</b> <code>@layer reset, base, components, utilities;</code> later layers win, and unlayered styles beat every layer. For <code>!important</code>, the layer order flips.</li>
<li><b>Specificity:</b> compared as (IDs, classes/attributes/pseudo-classes, elements/pseudo-elements), column by column, left to right.</li>
<li><b>Order of appearance:</b> the last declaration wins.</li>
</ol>
<ul>
<li><code>:where()</code> always has zero specificity. <code>:is()</code>, <code>:not()</code> and <code>:has()</code> take the specificity of their most specific argument.</li>
<li>The universal selector <code>*</code> and combinators add nothing.</li>
<li>Inheritance is separate from the cascade. Text properties such as <code>color</code> and <code>font</code> inherit; box properties don’t. An inherited value loses to any rule that targets the element directly, whatever its specificity.</li>
</ul>`},
{id:'css-box',k:'2.2',h:'Box model and formatting contexts',viz:'boxmodel',body:`
<p>Every element generates a box with content, padding, border and margin. <code>box-sizing</code> decides what <code>width</code> refers to: just the content (<code>content-box</code>, the default) or content plus padding plus border (<code>border-box</code>, the sensible default for apps).</p>
<ul>
<li><b>Margin collapse:</b> adjacent vertical margins of block boxes merge into the larger of the two. This includes a parent and its first or last child when no padding, border or BFC separates them. It never happens in flex or grid containers.</li>
<li>A <b>block formatting context</b> (BFC) is an isolated layout region. It contains floats, stops margin collapse with its children and doesn’t overlap floats. Create one with <code>display: flow-root</code> (the clean way), <code>overflow</code> other than visible, or by making the element a flex or grid item.</li>
<li><b>Inline boxes</b> ignore <code>width</code>, <code>height</code> and vertical margins. <code>inline-block</code> flows like text but sizes like a block.</li>
<li>Percentage padding and margin are calculated from the containing block’s <b>width</b>, even top and bottom. That’s how the old aspect-ratio hack worked; today use <code>aspect-ratio</code>.</li>
</ul>`},
{id:'css-stack',k:'2.3',h:'Positioning and stacking contexts',viz:'stacking',body:`
<p>Two terms: the <b>containing block</b> is what <code>top</code>, <code>left</code> and percentages resolve against. A <b>stacking context</b> is a group whose z-order is settled internally and then painted as a single unit inside its parent.</p>
<div class="tbl"><table><thead><tr><th>Position</th><th>Positioned against</th><th>In normal flow?</th></tr></thead><tbody>
<tr><td><code>relative</code></td><td>its own normal position</td><td>yes, space kept</td></tr>
<tr><td><code>absolute</code></td><td>nearest positioned ancestor</td><td>no</td></tr>
<tr><td><code>fixed</code></td><td>viewport, or an ancestor with transform/filter</td><td>no</td></tr>
<tr><td><code>sticky</code></td><td>nearest scrolling ancestor</td><td>yes until the threshold</td></tr>
</tbody></table></div>
<p><b>What creates a stacking context:</b> the root element; <code>position</code> with a <code>z-index</code> other than auto (fixed and sticky always do); <code>opacity</code> below 1; <code>transform</code>, <code>filter</code>, <code>perspective</code>, <code>clip-path</code> or <code>mask</code>; <code>isolation: isolate</code>; <code>will-change</code> naming one of those; flex and grid items with a z-index; <code>contain: paint</code>.</p>
<div class="note"><b>The z-index: 9999 trap.</b> A child can never escape its parent’s stacking context. If the parent sits at z-index 1 and a sibling at 2, the child loses to the sibling at any z-index. Fix it by portalling the overlay to <code>body</code> (React <code>createPortal</code>) or by using the native top layer (<code>dialog</code>, the <code>popover</code> attribute).</div>
<p>A sticky element that won’t stick usually has an ancestor with <code>overflow: hidden</code> or <code>auto</code>, no <code>top</code> value, or a parent no taller than the element itself.</p>`},
{id:'css-layout',k:'2.4',h:'Flexbox and Grid',viz:'flexgrid',body:`
<p>Flexbox lays out one dimension, driven by the content. Grid lays out two dimensions, driven by the container. Use flex for toolbars, rows of chips and centring; use grid for page layouts, cards and anything that needs aligned columns.</p>
<ul>
<li><code>flex: 1</code> is short for <code>1 1 0%</code>: grow, shrink, basis 0, so items share space equally. <code>flex: auto</code> is <code>1 1 auto</code>, which shares only the space left after each item’s content.</li>
<li><b>The overflow bug:</b> flex and grid items default to <code>min-width: auto</code>, so long text or a wide table pushes them past the container. The fix is <code>min-width: 0</code> on the item, or <code>minmax(0, 1fr)</code> in grid.</li>
<li><code>justify-content</code> aligns along the main axis; <code>align-items</code> along the cross axis. <code>gap</code> works in both flex and grid.</li>
<li><code>repeat(auto-fit, minmax(200px, 1fr))</code> builds a responsive grid without media queries. <code>auto-fill</code> keeps empty tracks; <code>auto-fit</code> collapses them so the items stretch.</li>
<li><code>subgrid</code> lets nested cards line up with the parent grid’s rows.</li>
</ul>`},
{id:'css-modern',k:'2.5',h:'Responsive and modern CSS',body:`
<div class="tbl"><table><thead><tr><th>Feature</th><th>What to know</th></tr></thead><tbody>
<tr><td><code>rem</code> and <code>em</code></td><td>rem is relative to the root font size and respects the user’s setting. em compounds through nesting.</td></tr>
<tr><td><code>dvh</code>, <code>svh</code>, <code>lvh</code></td><td>Mobile viewport units: dynamic, small and large. <code>100vh</code> overflows when the mobile URL bar is showing.</td></tr>
<tr><td><code>clamp(min, pref, max)</code></td><td>Fluid type and spacing without breakpoints.</td></tr>
<tr><td>Container queries</td><td><code>container-type: inline-size</code> plus <code>@container (width &gt; 400px)</code> respond to the component’s width, not the viewport.</td></tr>
<tr><td><code>:has()</code></td><td>A parent selector, e.g. <code>form:has(:user-invalid)</code>.</td></tr>
<tr><td>Custom properties</td><td>Resolved at computed-value time and inherited, so they’re good for runtime theming. Sass variables only exist at build time.</td></tr>
<tr><td>Logical properties</td><td><code>margin-inline</code> and <code>padding-block</code> work for RTL layouts.</td></tr>
<tr><td><code>content-visibility: auto</code></td><td>Skips rendering off-screen sections. Pair it with <code>contain-intrinsic-size</code>.</td></tr>
</tbody></table></div>
<p><b>CSS and performance:</b> CSS blocks rendering, because the browser won’t paint without the CSSOM. Inline the critical CSS, load the rest without blocking, and remember that CSS-in-JS runtime injection costs main-thread time on every render, which is why zero-runtime options such as Tailwind, CSS Modules and vanilla-extract have taken over.</p>`}],
quiz:[
{q:'Which selector has higher specificity: #nav a or .menu .item a.link?',o:['#nav a, because one ID beats any number of classes','.menu .item a.link, because it has more parts','They tie, so order decides','It depends on @layer'],a:0,e:'#nav a is (1,0,1) and .menu .item a.link is (0,3,1). The ID column is compared first.'},
{q:'An unlayered rule and a rule in @layer utilities both set color. Which wins (no !important)?',o:['The layered rule','The unlayered rule','Whichever is more specific','The one written last'],a:1,e:'Unlayered styles beat every layer. Layer order is checked before specificity.'},
{q:'A modal has z-index: 9999 but appears under a header with z-index: 10. Most likely cause?',o:['z-index tops out at 999','An ancestor of the modal creates a stacking context ranked below the header','The modal needs position: static','The header uses !important'],a:1,e:'A child can’t escape its parent’s stacking context. Portal the modal to body or use the top layer.'},
{q:'A long URL inside a flex item overflows the container. What’s the fix?',o:['flex: 1','min-width: 0 on the flex item','overflow: visible','display: inline-flex'],a:1,e:'Flex items default to min-width: auto, which refuses to shrink below the content width.'},
{q:'Which of these does NOT create a new stacking context?',o:['opacity: 0.99','transform: translateZ(0)','position: relative with z-index: auto','isolation: isolate'],a:2,e:'position: relative only creates a stacking context when z-index is something other than auto.'},
{q:'Container queries are better than media queries when…',o:['you target print','a component’s layout should depend on the space it’s given, not the viewport','you need dark mode','you support IE11'],a:1,e:'The same card can sit in a sidebar or a main column; container queries respond to that local width.'}]},

{id:'js',n:3,title:'JavaScript',meta:'Scope, this, event loop, async',lead:'The runtime model behind every bug you will debug: execution contexts and closures, this and prototypes, the event loop, and promises.',
secs:[
{id:'js-scope',k:'3.1',h:'Execution context, scope and closures',viz:'scope',body:`
<p>Each function call pushes an <b>execution context</b> onto the call stack. Each context has a lexical environment (its variables) and a pointer to its <b>outer</b> environment. That pointer comes from where the function was <b>written</b>, not where it is called: that’s lexical scope. Variable lookup walks the chain outward until it reaches global.</p>
<ul>
<li><b>Hoisting:</b> <code>var</code> declarations and function declarations are registered before the code runs. <code>var</code> starts as <code>undefined</code>. <code>let</code> and <code>const</code> are hoisted too, but sit in the <b>temporal dead zone</b> until their line runs, so touching them earlier throws a ReferenceError.</li>
<li><code>var</code> is function-scoped; <code>let</code> and <code>const</code> are block-scoped. In a <code>for (let i…)</code> loop each iteration gets a fresh binding, which fixes the classic setTimeout-in-a-loop bug.</li>
<li>A <b>closure</b> is a function together with the environment it was created in. The environment stays alive as long as the function is reachable.</li>
</ul>
<pre><code>function counter() {
  let count = 0;              // lives on after counter() returns
  return () =&gt; ++count;
}
const next = counter();
next(); next();               // 2</code></pre>
<div class="note"><b>The React link:</b> a stale closure is when an effect or callback captured <code>count</code> from an earlier render. It’s the same mechanism. Fix it with the right dependencies, a functional update <code>setCount(c =&gt; c + 1)</code>, or a ref.</div>`},
{id:'js-this',k:'3.2',h:'this and prototypes',viz:'proto',body:`
<p><code>this</code> is decided by <b>how a function is called</b>, except for arrow functions, which take <code>this</code> from the surrounding scope.</p>
<div class="tbl"><table><thead><tr><th>Call</th><th>this is</th></tr></thead><tbody>
<tr><td><code>new Foo()</code></td><td>the new object</td></tr>
<tr><td><code>fn.call(obj)</code>, <code>apply</code>, <code>bind</code></td><td><code>obj</code> (bind is permanent)</td></tr>
<tr><td><code>obj.method()</code></td><td><code>obj</code></td></tr>
<tr><td><code>fn()</code> plain call</td><td><code>undefined</code> in strict mode or modules, otherwise <code>globalThis</code></td></tr>
<tr><td>arrow function</td><td>inherited from the enclosing scope</td></tr>
</tbody></table></div>
<p>A common bug: <code>const m = obj.method; m()</code> loses <code>this</code>, and so does passing <code>obj.method</code> as a callback.</p>
<p><b>Prototypes:</b> every object has a hidden <code>[[Prototype]]</code> link. When a property isn’t found on the object, lookup continues up the chain until it reaches <code>null</code>. <code>class</code> is syntax over this: methods live on <code>Foo.prototype</code>, and instances link to it. <code>Object.create(proto)</code> sets the link directly. Writing a property always creates or updates an <b>own</b> property, which can shadow one higher up the chain.</p>`},
{id:'js-loop',k:'3.3',h:'The event loop',viz:'eventloop',body:`
<p>JavaScript runs one thing at a time on the main thread. The event loop decides what runs next:</p>
<ol>
<li>Run the current task, such as a script, a timer callback or an event handler, until the call stack is empty.</li>
<li>Drain the <b>microtask queue</b> completely: promise reactions, <code>queueMicrotask</code>, <code>MutationObserver</code>. Microtasks queued during this step also run now.</li>
<li>Render if a frame is due: <code>requestAnimationFrame</code> callbacks, then style, layout and paint.</li>
<li>Take the next <b>task</b> (macrotask): <code>setTimeout</code>, <code>MessageChannel</code>, I/O, UI events.</li>
</ol>
<ul>
<li><code>await x</code> splits the function. The rest of it continues as a microtask once <code>x</code> settles.</li>
<li>An infinite chain of microtasks starves rendering. An infinite chain of <code>setTimeout</code> calls doesn’t, because the browser can render between tasks.</li>
<li>Nested <code>setTimeout(fn, 0)</code> calls are clamped to about 4ms after five levels. React’s scheduler uses <code>MessageChannel</code> to avoid that clamp.</li>
<li>A task longer than 50ms is a <b>long task</b>. It blocks input and hurts INP. Break work up with <code>scheduler.yield()</code> or <code>setTimeout</code>, or move it to a Web Worker.</li>
</ul>`},
{id:'js-async',k:'3.4',h:'Promises and async/await',viz:'debounce',body:`
<p>A promise is either <b>pending</b>, or settled as <b>fulfilled</b> or <b>rejected</b>. Once settled it never changes. <code>.then()</code> always returns a new promise, which is why you can chain. Returning a value fulfils that promise; throwing rejects it.</p>
<div class="tbl"><table><thead><tr><th>Combinator</th><th>Resolves when</th><th>Rejects when</th></tr></thead><tbody>
<tr><td><code>Promise.all</code></td><td>all fulfil (in input order)</td><td>the first one rejects</td></tr>
<tr><td><code>Promise.allSettled</code></td><td>all settle, with a status for each</td><td>never</td></tr>
<tr><td><code>Promise.race</code></td><td>the first settles, either way</td><td>the first settles as rejected</td></tr>
<tr><td><code>Promise.any</code></td><td>the first fulfils</td><td>all reject (AggregateError)</td></tr>
</tbody></table></div>
<ul>
<li>Sequential awaits in a loop run one after another. For parallel work, use <code>await Promise.all(items.map(fetchItem))</code>.</li>
<li>Use <code>AbortController</code> to cancel fetches when a component unmounts or a search query changes. That’s how you avoid race conditions where an older response overwrites a newer one.</li>
<li>An unhandled rejection fires <code>unhandledrejection</code>. Report it to Sentry.</li>
</ul>
<p><b>Debounce and throttle</b> are a classic interview build. Debounce waits for a pause in events, which suits search inputs. Throttle runs at most once per interval, which suits scroll and resize handlers.</p>
<pre><code>function debounce(fn, ms) {
  let t;
  return (...args) =&gt; { clearTimeout(t); t = setTimeout(() =&gt; fn(...args), ms); };
}
function throttle(fn, ms) {
  let last = 0;
  return (...args) =&gt; { const now = Date.now();
    if (now - last &gt;= ms) { last = now; fn(...args); } };
}</code></pre>`},
{id:'js-values',k:'3.5',h:'Values, equality and modules',body:`
<ul>
<li><b>Primitives</b> (string, number, bigint, boolean, undefined, null, symbol) are compared by value. Objects are compared by <b>reference</b>, which is exactly why React needs new object references to detect a change.</li>
<li><code>===</code> doesn’t coerce types. <code>Object.is</code> differs from it only for <code>NaN</code> (equal to itself) and <code>+0</code>/<code>-0</code> (not equal). React compares state and dependencies with <code>Object.is</code>.</li>
<li>Spread and <code>Object.assign</code> make shallow copies. <code>structuredClone</code> makes deep copies and handles Maps, Dates and cycles, but not functions or DOM nodes.</li>
<li><b>ES modules</b> are static and analysable, so bundlers can tree-shake them. They’re evaluated once, use live bindings, and run in strict mode. CommonJS <code>require</code> is dynamic and synchronous. Use dynamic <code>import()</code> for code splitting.</li>
<li><b>Memory leaks</b> usually come from listeners that are never removed, intervals that are never cleared, detached DOM nodes still referenced, or caches that only grow. <code>WeakMap</code> and <code>WeakRef</code> don’t keep their keys alive.</li>
</ul>`}],
quiz:[
{q:'What does this log? console.log(1); setTimeout(()=>console.log(2)); Promise.resolve().then(()=>console.log(3)); console.log(4);',o:['1 2 3 4','1 4 3 2','1 4 2 3','1 3 4 2'],a:1,e:'Synchronous code runs first (1, 4), then the microtask queue drains (3), then the timer task runs (2).'},
{q:'Accessing a let variable before its declaration line…',o:['returns undefined','throws a ReferenceError because of the temporal dead zone','returns null','works if it is in the same block'],a:1,e:'let and const are hoisted but stay uninitialized until their declaration runs.'},
{q:'const f = obj.greet; f(); inside an ES module. What is this inside greet (a regular function)?',o:['obj','window','undefined','f'],a:2,e:'A plain call in strict mode, which modules always use, leaves this as undefined.'},
{q:'You need results from 3 independent APIs and want to show partial data even if one fails. Which combinator?',o:['Promise.all','Promise.allSettled','Promise.race','Promise.any'],a:1,e:'allSettled never rejects and gives you a status and value or reason for each promise.'},
{q:'Search-as-you-type should call the API once the user pauses typing. Use…',o:['throttle','debounce','requestAnimationFrame','setInterval'],a:1,e:'Debounce waits for a quiet period. Throttle would still fire on a fixed rhythm while the user types.'},
{q:'Why does a recursive Promise.resolve().then(loop) freeze the page while a recursive setTimeout(loop) does not?',o:['Promises are slower','The microtask queue must fully drain before rendering, so rendering never gets a turn','setTimeout runs on another thread','It does not freeze'],a:1,e:'Rendering only happens between tasks, after the microtask queue is empty.'}]},

{id:'browser',n:4,title:'Browser internals',meta:'Navigation, rendering, events',lead:'What happens from typing a URL to pixels on screen, which CSS changes are cheap or expensive, how events travel, and how Core Web Vitals measure all of it.',
secs:[
{id:'br-nav',k:'4.1',h:'From URL to first paint',viz:'navigate',body:`
<p>The most famous frontend interview question. Step through it in the visual below; these are the details worth adding to your answer:</p>
<ul>
<li><b>DNS</b> is checked in the browser cache, then the OS cache, then the resolver. <code>dns-prefetch</code> and <code>preconnect</code> move this work earlier.</li>
<li><b>Connection:</b> the TCP handshake takes one round trip, and TLS 1.3 adds one more. HTTP/3 runs over QUIC on UDP and combines both, with 0-RTT for repeat visits. HTTP/2 multiplexes many requests over one connection, which makes domain sharding and sprite sheets counter-productive.</li>
<li><b>Response:</b> HTML streams in. TTFB measures server think time plus network. Large documents arrive over several round trips, constrained by TCP slow start, which is why the critical HTML and CSS should fit early.</li>
<li><b>Parse and render:</b> the browser builds the DOM and CSSOM, runs scripts, then layout, paint and composite. The first frame is FCP, the largest element is LCP.</li>
<li>The <b>back/forward cache</b> keeps the whole page in memory so back navigation is instant. An <code>unload</code> handler or <code>Cache-Control: no-store</code> disqualifies the page.</li>
</ul>`},
{id:'br-render',k:'4.2',h:'The rendering pipeline',viz:'pipeline',body:`
<p>Each frame goes through: <b>Style</b> (match selectors, compute values), <b>Layout</b> (sizes and positions), <b>Paint</b> (record draw commands into layers), then <b>Composite</b> (the GPU combines layers). A change only reruns the pipeline from the first stage it affects.</p>
<ul>
<li>Geometry changes (<code>width</code>, <code>top</code>, <code>font-size</code>, added DOM nodes) rerun layout and everything after it. That’s the expensive path.</li>
<li>Visual-only changes (<code>color</code>, <code>background</code>, <code>box-shadow</code>) skip layout but repaint.</li>
<li><code>transform</code> and <code>opacity</code> on an element with its own layer skip layout and paint and run on the <b>compositor thread</b>. They stay smooth even while the main thread is busy. Animate these.</li>
</ul>
<div class="note"><b>Layout thrashing.</b> Reading a layout value such as <code>offsetHeight</code> or <code>getBoundingClientRect()</code> right after a style write forces a synchronous layout. Doing that in a loop means a layout per iteration. Batch all reads first, then all writes, or put the writes in <code>requestAnimationFrame</code>.</div>
<pre><code>// Bad: read, write, read, write… a forced layout on every iteration
items.forEach(el =&gt; el.style.height = el.offsetHeight * 2 + 'px');
// Good: read everything, then write everything
const hs = items.map(el =&gt; el.offsetHeight);
items.forEach((el, i) =&gt; el.style.height = hs[i] * 2 + 'px');</code></pre>
<p><b>Processes:</b> Chrome runs a browser process, a GPU process, and one renderer process per site (site isolation, a Spectre defence). Inside a renderer, the <b>main thread</b> runs JS, style, layout and paint; the compositor and raster threads handle scrolling and layers. Web Workers give you more threads, but they can’t touch the DOM.</p>`},
{id:'br-events',k:'4.3',h:'Events: capture, target, bubble',viz:'propagation',body:`
<p>A DOM event travels in three phases: <b>capture</b> from <code>window</code> down to the target’s parent, <b>target</b>, then <b>bubble</b> back up. Listeners run in the bubble phase unless you pass <code>{ capture: true }</code>.</p>
<ul>
<li><code>event.target</code> is the element that was actually clicked. <code>event.currentTarget</code> is the element whose listener is running.</li>
<li><code>stopPropagation()</code> stops the event travelling further. <code>stopImmediatePropagation()</code> also skips the remaining listeners on the same element. <code>preventDefault()</code> cancels the browser’s default action and has nothing to do with propagation.</li>
<li><b>Event delegation:</b> one listener on a parent handles many children through <code>e.target.closest('li')</code>. It uses less memory and works for items added later. React 17+ attaches its listeners at the root container.</li>
<li>Some events don’t bubble: <code>focus</code>, <code>blur</code>, <code>mouseenter</code>, <code>mouseleave</code>. Use <code>focusin</code>/<code>focusout</code> to delegate focus handling.</li>
<li><code>{ passive: true }</code> on touch and wheel listeners promises you won’t call preventDefault, so scrolling never waits for your JS.</li>
</ul>`},
{id:'br-vitals',k:'4.4',h:'Core Web Vitals',body:`
<div class="tbl"><table><thead><tr><th>Metric</th><th>Measures</th><th>Good</th><th>Main fixes</th></tr></thead><tbody>
<tr><td><b>LCP</b></td><td>When the largest content element rendered</td><td>≤ 2.5 s</td><td>Fast TTFB, preload or fetchpriority on the hero image, no lazy loading on it, critical CSS, SSR</td></tr>
<tr><td><b>INP</b></td><td>Latency of the slowest interactions, from input to the next paint</td><td>≤ 200 ms</td><td>Break up long tasks, yield to the main thread, avoid big re-renders, use useTransition, debounce</td></tr>
<tr><td><b>CLS</b></td><td>Unexpected layout shift</td><td>≤ 0.1</td><td>Set image and video dimensions, reserve space for ads and embeds, use font-display with size-adjust, animate transforms</td></tr>
</tbody></table></div>
<p>Each is assessed at the 75th percentile of real-user (field) data. Lab tools like Lighthouse can’t measure INP, so they use TBT as a stand-in. Collect field data with the <code>web-vitals</code> library or <code>PerformanceObserver</code> and send it to Datadog or Sentry. Supporting metrics are TTFB, FCP and TBT.</p>`}],
quiz:[
{q:'Which CSS property is cheapest to animate?',o:['left','width','transform','margin-top'],a:2,e:'transform runs on the compositor and skips both layout and paint.'},
{q:'Reading el.offsetHeight right after setting el.style.width forces…',o:['a repaint only','a synchronous layout (reflow)','nothing until the next frame','a network request'],a:1,e:'The browser has to bring layout up to date to give you a correct value. In a loop, that’s layout thrashing.'},
{q:'In event delegation on a <ul>, which property tells you which <li> was clicked?',o:['event.currentTarget','event.target (often with .closest)','this','event.srcList'],a:1,e:'currentTarget is the ul the listener is on. target is the actual element clicked.'},
{q:'Which metric replaced FID as a Core Web Vital?',o:['TBT','INP','TTI','FCP'],a:1,e:'INP replaced FID in March 2024. It covers every interaction, not just the first.'},
{q:'Why does HTTP/2 make domain sharding an anti-pattern?',o:['HTTP/2 forbids multiple domains','It multiplexes many requests over one connection, so extra domains just add DNS and TLS cost','Sharding breaks HTTPS','Browsers block it'],a:1,e:'Sharding worked around HTTP/1.1’s limit of about six connections per host. Multiplexing removed that limit.'},
{q:'Your page never uses the back/forward cache. A likely reason is…',o:['It uses React','An unload event listener','It uses HTTP/2','It has images'],a:1,e:'unload handlers, Cache-Control: no-store on the document, and open connections such as WebSockets disqualify a page.'}]},
