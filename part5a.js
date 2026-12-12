const ADD={};const ADDQ={};
ADD.html=[
['^',{id:'html-head',h:'Document structure and the head',body:`
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en" dir="ltr"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Pricing · Acme&lt;/title&gt;
  &lt;meta name="description" content="Plans for teams of every size."&gt;
  &lt;link rel="canonical" href="https://acme.com/pricing"&gt;
  &lt;meta property="og:title" content="Acme pricing"&gt;
  &lt;meta property="og:image" content="https://acme.com/og/pricing.png"&gt;
  &lt;link rel="icon" href="/favicon.svg" type="image/svg+xml"&gt;
  &lt;link rel="manifest" href="/manifest.webmanifest"&gt;
  &lt;meta name="theme-color" content="#0b1f4b"&gt;
&lt;/head&gt;</code></pre>
<ul>
<li><b>DOCTYPE</b> switches the browser into <b>standards mode</b>. Without it you get <b>quirks mode</b>, which emulates old IE: a different box model, different table sizing and line-height quirks. <code>document.compatMode</code> shows <code>CSS1Compat</code> in standards mode.</li>
<li><code>lang</code> sets screen reader pronunciation, hyphenation, spellcheck and translation prompts. <code>dir="rtl"</code> flips layout for Arabic and Hebrew; it pairs with logical CSS properties.</li>
<li><b>viewport meta:</b> without it, mobile browsers render at a desktop width of about 980px and zoom out. Don't add <code>user-scalable=no</code>; it's an accessibility failure.</li>
<li><code>title</code> appears in the tab, in history, in search results, and is the first thing a screen reader announces. Put the specific part first: "Pricing · Acme".</li>
<li><b>canonical</b> tells search engines the preferred URL when the same content appears at several URLs (query params, trailing slashes).</li>
<li><b>Open Graph and Twitter cards</b> control link previews in WhatsApp, Slack, LinkedIn and X. Crawlers don't run JS, so these tags must be in the server HTML. In Next.js, use the <code>metadata</code> export.</li>
<li><code>&lt;base href&gt;</code> changes how every relative URL resolves. It's rarely worth the surprise.</li>
<li>Order matters: charset first, then viewport, then render-blocking CSS, preloads and preconnects early, scripts with defer.</li>
</ul>`}],
['html-a11y',{id:'html-a11yp',h:'Accessibility in practice',viz:'focusorder',body:`
<p>The WCAG principles are <b>POUR</b>: perceivable, operable, understandable, robust. Most products aim for <b>WCAG 2.2 AA</b>. In day-to-day frontend work that means:</p>
<ul>
<li><b>Keyboard:</b> everything clickable must be reachable with Tab and work with Enter or Space. The focus order should follow the visual order. Never remove the focus outline without a replacement; use <code>:focus-visible</code> so mouse users don't see rings but keyboard users do.</li>
<li><b>tabindex:</b> <code>0</code> adds an element to the natural order. <code>-1</code> makes it focusable from script (dialog containers, skip-link targets) but not by Tab. Positive values jump ahead of everything else, which almost always breaks the order. Try it below.</li>
<li><b>Skip link:</b> the first focusable element jumps to <code>#main</code>, so keyboard users don't tab through the whole navigation on every page.</li>
<li><b>Focus management in SPAs:</b> on route change, move focus to the new page's <code>h1</code> or main region and announce the change. When a dialog opens, focus goes inside; when it closes, focus returns to the button that opened it.</li>
<li><b>Live regions:</b> <code>aria-live="polite"</code> (or <code>role="status"</code>) announces dynamic changes such as "3 results found" or a toast. Use <code>assertive</code> only for urgent errors.</li>
<li><b>Contrast:</b> 4.5:1 for body text, 3:1 for large text and for UI components such as input borders and icons. Don't rely on colour alone: add an icon or text to error states.</li>
<li><b>Composite widgets</b> such as tabs, menus and listboxes use a <b>roving tabindex</b>: one Tab stop for the group, arrow keys inside it. Radix and React Aria implement the WAI-ARIA patterns, so don't hand-roll them.</li>
<li><b>Testing:</b> axe DevTools or Lighthouse in CI (eslint-plugin-jsx-a11y, jest-axe), then a manual keyboard pass and a screen reader check: VoiceOver on Mac and iOS, NVDA on Windows, TalkBack on Android. Automated tools catch only about 30–40% of issues.</li>
</ul>`}],
['html-a11yp',{id:'html-attrs',h:'Global attributes worth knowing',body:`
<div class="tbl"><table><thead><tr><th>Attribute</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>id</code></td><td>Unique per document. Fragment links, <code>label for</code> and ARIA references use it. Also creates a global <code>window[id]</code>, which is a source of odd bugs.</td></tr>
<tr><td><code>data-*</code></td><td>Custom data, read through <code>el.dataset.userId</code> for <code>data-user-id</code>. Good for test hooks (<code>data-testid</code>) and passing values to delegated handlers.</td></tr>
<tr><td><code>hidden</code></td><td>Like <code>display:none</code>, removed from the accessibility tree too. <code>hidden="until-found"</code> stays findable with Ctrl+F.</td></tr>
<tr><td><code>inert</code></td><td>The subtree can't be focused, clicked or reached by assistive tech. Ideal for the page behind a custom modal.</td></tr>
<tr><td><code>contenteditable</code></td><td>Makes any element editable. It's the basis of rich text editors and notoriously inconsistent; use Lexical, TipTap or Slate.</td></tr>
<tr><td><code>draggable</code></td><td>Enables the HTML Drag and Drop API, which has poor touch support. dnd-kit is the usual React choice.</td></tr>
<tr><td><code>inputmode</code>, <code>enterkeyhint</code></td><td>Choose the mobile keyboard (numeric, decimal, email) and the label on its Enter key.</td></tr>
<tr><td><code>autofocus</code></td><td>Focuses on load. It disorients screen reader users when used on page load; fine inside a dialog.</td></tr>
<tr><td><code>translate="no"</code></td><td>Stops Google Translate changing brand names or code.</td></tr>
<tr><td><code>popover</code></td><td>Turns any element into a top-layer popover with light dismiss. No JS needed.</td></tr>
</tbody></table></div>
<p>Browser auto-translation replaces text nodes with <code>font</code> elements, which can crash React with "Failed to execute removeChild". Wrapping dynamic text in spans helps.</p>`}],
['html-img',{id:'html-media',h:'Media, embeds and graphics',body:`
<pre><code>&lt;video controls playsinline muted autoplay loop preload="metadata" poster="cover.jpg"&gt;
  &lt;source src="demo.webm" type="video/webm"&gt;
  &lt;source src="demo.mp4" type="video/mp4"&gt;
  &lt;track kind="captions" src="demo.en.vtt" srclang="en" label="English" default&gt;
&lt;/video&gt;</code></pre>
<ul>
<li><b>Autoplay policy:</b> browsers only autoplay video that is <code>muted</code>. iOS also needs <code>playsinline</code>, or the video goes fullscreen. <code>play()</code> returns a promise that rejects when blocked, so catch it.</li>
<li><code>preload="none"</code> or <code>"metadata"</code> saves data; <code>"auto"</code> may download the whole file.</li>
<li><b>Captions</b> (WebVTT through <code>track</code>) are required for accessibility and help everyone watching on mute.</li>
<li><b>iframe:</b> <code>loading="lazy"</code> for embeds below the fold; a <code>title</code> for screen readers; <code>sandbox</code> to restrict scripts, forms and top navigation; <code>allow</code> to grant camera or fullscreen. A heavy YouTube embed can be replaced with a lite facade that loads the iframe on click.</li>
<li><b>SVG vs canvas:</b> SVG is DOM, so it's styleable, accessible and resolution-independent, but slow with thousands of nodes. Canvas is a bitmap you draw imperatively: fast for many objects (charts with 100k points, games), invisible to assistive tech. WebGL and WebGPU are for 3D and heavy compute.</li>
<li>Inline decorative SVG icons get <code>aria-hidden="true"</code>. Meaningful ones get <code>role="img"</code> and a <code>title</code>, or an <code>aria-label</code>.</li>
<li><code>alt</code> text: describe the purpose, not the pixels. Decorative images use <code>alt=""</code>, which is different from leaving alt out: then the screen reader reads the file name.</li>
</ul>`}],
['html-forms',{id:'html-native',h:'Native interactive elements',body:`
<div class="tbl"><table><thead><tr><th>Element</th><th>Replaces</th><th>Notes</th></tr></thead><tbody>
<tr><td><code>&lt;dialog&gt;</code></td><td>Custom modal libraries</td><td><code>showModal()</code> gives the top layer, focus trap, Esc to close, <code>::backdrop</code>, and inert content behind. <code>&lt;form method="dialog"&gt;</code> closes it with a return value.</td></tr>
<tr><td><code>popover</code> attribute</td><td>Dropdowns, tooltips, toasts</td><td><code>popovertarget</code> on a button toggles it with no JS. Light dismiss and top layer. Pair with CSS anchor positioning.</td></tr>
<tr><td><code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code></td><td>Accordions</td><td>Keyboard accessible and searchable. The <code>name</code> attribute makes an exclusive accordion group.</td></tr>
<tr><td><code>&lt;datalist&gt;</code></td><td>Simple autocomplete</td><td>Suggestions for a text input, with limited styling.</td></tr>
<tr><td><code>&lt;progress&gt;</code> / <code>&lt;meter&gt;</code></td><td>Progress bars, gauges</td><td>Progress for task completion; meter for a measurement within a range, such as disk usage.</td></tr>
<tr><td><code>&lt;output&gt;</code></td><td>Calculated results</td><td>Linked to inputs with <code>for</code>, announced as a live region.</td></tr>
<tr><td><code>&lt;template&gt;</code></td><td>Hidden markup strings</td><td>Inert content cloned with <code>content.cloneNode(true)</code>. Used by web components.</td></tr>
<tr><td><code>&lt;search&gt;</code></td><td><code>div role="search"</code></td><td>A new landmark element for search forms.</td></tr>
</tbody></table></div>
<p>The <b>top layer</b> sits above every z-index on the page, which removes the stacking-context problem from Module 2 for modals and popovers.</p>
<p><b>Input types:</b> <code>email</code>, <code>tel</code>, <code>url</code>, <code>number</code> (avoid for things like card numbers or PINs: it adds spinners and strips leading zeros; use <code>inputmode="numeric"</code> instead), <code>date</code>, <code>time</code>, <code>datetime-local</code>, <code>color</code>, <code>range</code>, <code>file</code> (with <code>accept</code>, <code>multiple</code>, <code>capture</code>), <code>search</code>.</p>`}],
['html-native',{id:'html-wc',h:'Web Components',body:`
<p>Three standards together let you define reusable elements that work in any framework:</p>
<pre><code>class UserBadge extends HTMLElement {
  static observedAttributes = ['name'];
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }             // added to the DOM
  disconnectedCallback() { /* clean up listeners */ }
  attributeChangedCallback() { this.render(); }
  render() {
    this.shadowRoot.innerHTML = '&lt;style&gt;b{color:teal}&lt;/style&gt;&lt;b&gt;&lt;slot&gt;&lt;/slot&gt;&lt;/b&gt;';
  }
}
customElements.define('user-badge', UserBadge);   // the name must contain a hyphen</code></pre>
<ul>
<li><b>Custom elements:</b> lifecycle callbacks for connected, disconnected, attribute changed and adopted.</li>
<li><b>Shadow DOM:</b> an encapsulated subtree. Outside CSS doesn't get in and inside CSS doesn't leak out. Inherited properties (color, font) and custom properties <b>do</b> pass through, which is how you theme them. <code>::part()</code> exposes chosen internals for styling.</li>
<li><b>Slots:</b> light-DOM children are projected into <code>&lt;slot&gt;</code> positions; named slots use <code>slot="title"</code>.</li>
<li>Events that cross the shadow boundary are <b>retargeted</b> to the host. Custom events need <code>composed: true</code> to escape.</li>
<li>React 19 fully supports custom elements: properties versus attributes and custom events now work. Lit is the common library for authoring them.</li>
<li>They're good for design systems shared across frameworks and for micro-frontends. The drawbacks are SSR (Declarative Shadow DOM helps), form participation (<code>ElementInternals</code>) and accessibility across shadow boundaries, since ARIA id references don't cross them.</li>
</ul>`}],
['html-wc',{id:'html-seo',h:'Links, SEO and rel attributes',body:`
<ul>
<li><b>Links vs buttons:</b> a link navigates (it has an <code>href</code>, can be opened in a new tab and bookmarked); a button performs an action. <code>&lt;a onClick&gt;</code> without href is neither, and <code>&lt;div onClick&gt;</code> is worse.</li>
<li><code>target="_blank"</code> used to give the new page <code>window.opener</code> access, allowing <b>reverse tabnabbing</b> (redirecting your tab to a phishing page). Modern browsers imply <code>noopener</code>; add <code>rel="noopener noreferrer"</code> anyway for older ones and to hide the referrer.</li>
<li><code>rel="nofollow"</code>, <code>"ugc"</code> and <code>"sponsored"</code> tell search engines not to pass ranking to user-generated or paid links.</li>
<li><b>Crawlability:</b> Google renders JS, but with a delay and a budget. Other crawlers and link-preview bots don't render it at all. SSR or SSG content, real <code>a href</code> links rather than onClick navigation, and unique titles and descriptions are what matter.</li>
<li><b>Structured data:</b> JSON-LD in <code>&lt;script type="application/ld+json"&gt;</code> using schema.org types (Product, Article, FAQ, BreadcrumbList) enables rich results.</li>
<li><code>robots.txt</code> controls crawling; <code>&lt;meta name="robots" content="noindex"&gt;</code> controls indexing. A page blocked in robots.txt can still be indexed from links, without its content.</li>
<li><code>hreflang</code> alternates point search engines to language and region versions, for example en-IN and hi-IN.</li>
<li>Core Web Vitals are a ranking signal, so performance is SEO too.</li>
</ul>`}]];
ADDQ.html=[
{q:`What happens if you omit <!DOCTYPE html>?`,o:[`Nothing changes`,`The page renders in quirks mode with legacy layout rules`,`The page fails to load`,`JavaScript is disabled`],a:1,e:`Without a doctype, browsers use quirks mode, which emulates old IE behaviour including a different box model.`},
{q:`What does tabindex="-1" do?`,o:[`Removes the element from the page`,`Makes it focusable from script but skips it when tabbing`,`Puts it first in the tab order`,`Disables it`],a:1,e:`Use it for dialog containers, headings you move focus to on route change, and skip-link targets.`},
{q:`Minimum contrast for normal body text at WCAG AA?`,o:[`3:1`,`4.5:1`,`7:1`,`2:1`],a:1,e:`4.5:1 for normal text; 3:1 for large text and for UI component boundaries.`},
{q:`Why might a muted-less autoplay video not start?`,o:[`The codec is unsupported`,`Browser autoplay policies block audible autoplay`,`The poster attribute is missing`,`preload is none`],a:1,e:`Browsers only autoplay muted media without a user gesture. Handle the promise returned by play().`},
{q:`dialog.showModal() gives you which of these for free?`,o:[`Only styling`,`Top layer, focus trapping, Esc to close and an inert background`,`Animations`,`Server rendering`],a:1,e:`That's why native dialog beats most hand-rolled modals for accessibility.`},
{q:`How do you theme the inside of a Shadow DOM component from outside?`,o:[`Global class selectors`,`CSS custom properties and ::part()`,`!important`,`It is impossible`],a:1,e:`Custom properties inherit through the shadow boundary, and ::part exposes chosen internal elements.`}];

ADD.css=[
['css-cascade',{id:'css-selectors',h:'Selectors and pseudo-classes',viz:'nthchild',body:`
<div class="tbl"><table><thead><tr><th>Selector</th><th>Matches</th></tr></thead><tbody>
<tr><td><code>A B</code> / <code>A &gt; B</code></td><td>Descendant / direct child</td></tr>
<tr><td><code>A + B</code> / <code>A ~ B</code></td><td>Next sibling / any later sibling</td></tr>
<tr><td><code>[href^="https"]</code>, <code>[href$=".pdf"]</code>, <code>[class*="btn"]</code></td><td>Starts with, ends with, contains. Add <code>i</code> before the closing bracket for case-insensitive matching.</td></tr>
<tr><td><code>:nth-child(2n+1 of .item)</code></td><td>Odd matches, counting only .item elements</td></tr>
<tr><td><code>:nth-of-type</code></td><td>Counts siblings of the same tag only</td></tr>
<tr><td><code>:focus-visible</code> / <code>:focus-within</code></td><td>Keyboard-style focus / an element containing focus</td></tr>
<tr><td><code>:has(&gt; img)</code></td><td>The parent selector. Also handy for quantity queries: <code>ul:has(&gt; li:nth-child(6))</code></td></tr>
<tr><td><code>:is()</code> / <code>:where()</code></td><td>Group selectors. :where has zero specificity, which suits resets and libraries.</td></tr>
<tr><td><code>:not(.a, .b)</code></td><td>Negation with a selector list</td></tr>
<tr><td><code>:empty</code>, <code>:target</code>, <code>:checked</code>, <code>:disabled</code>, <code>:placeholder-shown</code>, <code>:user-invalid</code></td><td>State-based styling with no JS</td></tr>
<tr><td><code>::before</code>, <code>::after</code></td><td>Generated content; needs <code>content</code>. Not available on replaced elements such as img and input.</td></tr>
<tr><td><code>::marker</code>, <code>::selection</code>, <code>::placeholder</code>, <code>::backdrop</code>, <code>::file-selector-button</code></td><td>Style parts the browser draws</td></tr>
</tbody></table></div>
<p><b>Selector performance:</b> browsers match selectors right to left, so <code>.nav a</code> first finds every <code>a</code>, then checks its ancestors. In practice this rarely matters. Huge DOMs and frequent style invalidation do.</p>`}],
['css-selectors',{id:'css-values',h:'Values, inheritance and units',body:`
<ul>
<li><b>Value stages:</b> declared, then cascaded (the winner), then specified (the inherited or initial value if nothing won), then <b>computed</b> (relative units resolved where possible; what <code>getComputedStyle</code> mostly returns), then <b>used</b> (after layout, such as percentage widths in pixels), then actual (rounded to device pixels).</li>
<li><b>Global keywords:</b> <code>initial</code> (the spec's initial value, so <code>display: initial</code> is <code>inline</code>), <code>inherit</code>, <code>unset</code> (inherit if the property normally inherits, otherwise initial), <code>revert</code> (back to the user-agent style), <code>revert-layer</code> (back to the previous cascade layer). <code>all: unset</code> resets an element.</li>
<li><code>currentColor</code> is the element's current <code>color</code>. It makes SVG icons and borders follow text colour automatically.</li>
</ul>
<div class="tbl"><table><thead><tr><th>Percentage on</th><th>Relative to</th></tr></thead><tbody>
<tr><td>width, padding, margin (all four sides)</td><td>Containing block's width</td></tr>
<tr><td>height</td><td>Containing block's height, but only if that height is definite; otherwise it behaves as auto</td></tr>
<tr><td>transform: translate</td><td>The element's own size</td></tr>
<tr><td>font-size</td><td>The parent's font size</td></tr>
<tr><td>line-height</td><td>The element's font size, computed once and then inherited as a fixed length (use unitless instead)</td></tr>
</tbody></table></div>
<ul>
<li><b>Unitless line-height</b> (<code>1.5</code>) inherits as a ratio, so each child recomputes it from its own font size. <code>1.5em</code> or <code>150%</code> inherits a fixed pixel value, which overflows on larger headings.</li>
<li><code>calc()</code> mixes units; <code>min()</code>, <code>max()</code> and <code>clamp()</code> make values responsive. <code>var(--gap, 8px)</code> takes a fallback.</li>
<li><code>@property --angle { syntax: '&lt;angle&gt;'; inherits: false; initial-value: 0deg; }</code> gives a custom property a type, so it can be animated, for example a gradient angle.</li>
<li>Viewport units: <code>vw</code>/<code>vh</code>, the mobile-aware <code>dvh</code>/<code>svh</code>/<code>lvh</code>, and container units <code>cqw</code>/<code>cqi</code>.</li>
</ul>`}],
['css-box',{id:'css-display',h:'Display, visibility and overflow',body:`
<div class="tbl"><table><thead><tr><th>Technique</th><th>Takes space</th><th>Screen readers</th><th>Clickable</th><th>Animatable</th></tr></thead><tbody>
<tr><td><code>display: none</code></td><td>no</td><td>hidden</td><td>no</td><td>with <code>transition-behavior: allow-discrete</code></td></tr>
<tr><td><code>visibility: hidden</code></td><td>yes</td><td>hidden</td><td>no</td><td>yes (discrete)</td></tr>
<tr><td><code>opacity: 0</code></td><td>yes</td><td>still read</td><td>yes, which catches people out</td><td>yes</td></tr>
<tr><td>.sr-only clip pattern</td><td>no (1px)</td><td>read</td><td>no</td><td>n/a</td></tr>
</tbody></table></div>
<pre><code>.sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px;
  overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }</code></pre>
<ul>
<li><code>display</code> has two parts: the <b>outer</b> type (block or inline: how the box joins its parent's flow) and the <b>inner</b> type (flow, flex, grid: how it lays out its children). <code>inline-flex</code> means inline outside, flex inside.</li>
<li><code>display: contents</code> removes the element's box so its children join the parent's flex or grid. Historically it also dropped the element's semantics; that's fixed in modern browsers, but test it.</li>
<li><code>overflow: hidden</code> clips and creates a BFC. <code>overflow: clip</code> clips without making a scroll container, so <code>position: sticky</code> inside still works.</li>
<li><code>overscroll-behavior: contain</code> stops scroll chaining from a modal or sidebar to the page behind. <code>scrollbar-gutter: stable</code> stops layout jumping when a scrollbar appears.</li>
<li>Floats are legacy for layout, but still the right tool for wrapping text around an image (with <code>shape-outside</code>).</li>
</ul>`}],
['css-layout',{id:'css-recipes',h:'Layout recipes',body:`
<pre><code>/* Centre anything */
.center { display: grid; place-items: center; }

/* Sticky footer: content pushes the footer down, short pages still fill the screen */
body { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }

/* Holy grail: header, nav, main, aside, footer */
.page { display: grid; grid-template: "head head head" auto
                                      "nav  main aside" 1fr
                                      "foot foot foot" auto / 220px 1fr 260px; }
@media (max-width: 800px) { .page { grid-template: "head" "main" "nav" "aside" "foot" / 1fr; } }

/* Full-bleed band inside a centred column */
.content { display: grid; grid-template-columns: 1fr min(70ch, 100% - 2rem) 1fr; }
.content &gt; * { grid-column: 2; }
.content &gt; .bleed { grid-column: 1 / -1; }

/* Push the last item of a flex row to the right */
.toolbar { display: flex; gap: 8px; } .toolbar .spacer { margin-left: auto; }

/* Truncate */
.one-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.three-lines { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }</code></pre>
<ul>
<li><code>margin: auto</code> in a flex container absorbs all the free space on that side, which is the cleanest way to push items apart.</li>
<li>Equal-height cards come for free: grid and flex items stretch by default.</li>
<li><code>aspect-ratio: 16 / 9</code> together with <code>object-fit: cover</code> on images gives uniform thumbnails.</li>
<li>For masonry, use columns (<code>column-count</code>) for simple cases, or JS. Native grid masonry is still being standardised.</li>
</ul>`}],
['css-recipes',{id:'css-type',h:'Fonts and typography',body:`
<ul>
<li><b>Loading:</b> the browser only downloads a font once it knows text needs it, after the CSS is parsed and the render tree is built. That's late. <code>&lt;link rel="preload" as="font" type="font/woff2" crossorigin&gt;</code> fetches it early; <code>crossorigin</code> is required even for same-origin fonts.</li>
<li><b><code>font-display</code>:</b> <code>block</code> hides text for up to 3s (FOIT, flash of invisible text). <code>swap</code> shows a fallback immediately and swaps when the font arrives (FOUT, and a possible layout shift). <code>optional</code> uses the web font only if it's already cached or arrives within about 100ms: no shift, the best choice for CLS.</li>
<li><b>Fixing the swap shift:</b> adjust the fallback font's metrics to match with <code>size-adjust</code>, <code>ascent-override</code> and <code>descent-override</code> on a local font face. <code>next/font</code> does this automatically, and self-hosts the font so there's no extra connection.</li>
<li>Subset fonts with <code>unicode-range</code>, for example separate Latin and Devanagari files, so users only download the glyphs they need. Use WOFF2.</li>
<li><b>Variable fonts:</b> one file covers every weight and width, set with <code>font-weight: 350</code> or <code>font-variation-settings</code>. Fewer requests than several static files.</li>
<li><b>Readability:</b> 16px or more for body text, unitless line-height around 1.5, line length 45–75 characters (<code>max-width: 65ch</code>), and <code>rem</code> for sizes so user settings are respected.</li>
<li><code>text-wrap: balance</code> for headings and <code>pretty</code> for paragraphs (avoids a single word on the last line). <code>hyphens: auto</code> needs a <code>lang</code> attribute.</li>
<li><code>font-variant-numeric: tabular-nums</code> gives equal-width digits for tables and timers, so numbers don't jiggle as they change.</li>
</ul>`}],
['css-type',{id:'css-anim',h:'Transitions and animations',viz:'easing',body:`
<ul>
<li><b>Transitions</b> animate between two states when a property changes: <code>transition: transform 200ms ease-out</code>. <b>Keyframe animations</b> run on their own, loop, and can have many steps.</li>
<li>Animate <code>transform</code> and <code>opacity</code> where you can; they run on the compositor (Module 4). Animating <code>width</code>, <code>height</code> or <code>top</code> causes layout on every frame. For height-auto accordions, use <code>grid-template-rows: 0fr → 1fr</code> or <code>interpolate-size: allow-keywords</code>.</li>
<li><b>Easing:</b> <code>ease-out</code> for things entering (fast start, gentle stop), <code>ease-in</code> for things leaving, and <code>linear</code> only for continuous motion such as spinners. Compare them below.</li>
<li><b>Duration:</b> 150–300ms for UI feedback. Anything over 500ms feels slow. Exits are usually faster than entrances.</li>
<li><b>Reduced motion:</b> <code>@media (prefers-reduced-motion: reduce)</code> should remove large movement, parallax and auto-playing animation. Vestibular disorders are real. Fade instead of sliding.</li>
<li><b>FLIP</b> (First, Last, Invert, Play): measure the start, apply the final layout, invert the difference with a transform, then animate the transform back to zero. That's how Framer Motion layout animations stay smooth.</li>
<li><b>View Transitions API:</b> <code>document.startViewTransition(() =&gt; update())</code> snapshots the old and new states and cross-fades or morphs between them. Cross-document view transitions work for multi-page apps too.</li>
<li><b>Scroll-driven animations:</b> <code>animation-timeline: scroll()</code> or <code>view()</code> link progress to scroll position with no JS, running off the main thread.</li>
<li><code>will-change: transform</code> promotes an element to its own layer ahead of time. Use it sparingly: every layer costs GPU memory.</li>
</ul>`}],
['css-modern',{id:'css-responsive',h:'Responsive design and theming',body:`
<ul>
<li><b>Mobile-first:</b> write the base styles for small screens, then add <code>@media (min-width: …)</code> enhancements. Base styles end up simpler and phones download less override CSS.</li>
<li>Choose breakpoints where the <b>content</b> breaks, not by device names. Range syntax reads better: <code>@media (600px &lt;= width &lt; 900px)</code>.</li>
<li><b>Media features beyond width:</b> <code>(hover: hover)</code> and <code>(pointer: coarse)</code> for touch versus mouse (don't hide information behind hover on touch), <code>prefers-color-scheme</code>, <code>prefers-reduced-motion</code>, <code>prefers-contrast</code>, <code>forced-colors</code> (Windows high contrast), <code>orientation</code>, <code>print</code>.</li>
<li><b>Dark mode:</b> define semantic tokens (<code>--bg</code>, <code>--text</code>) and swap them under <code>prefers-color-scheme</code> or a <code>[data-theme="dark"]</code> class. Set <code>color-scheme: light dark</code> so scrollbars and form controls match. <code>light-dark(#fff, #111)</code> picks a value inline.</li>
<li><b>Avoiding a theme flash with SSR:</b> the server can't know a theme stored in localStorage. Put a tiny blocking inline script in head that sets the class before paint, or store the theme in a cookie the server can read. next-themes does the former.</li>
<li><b>Safe areas:</b> <code>viewport-fit=cover</code> with <code>padding: env(safe-area-inset-bottom)</code> for iPhone notches and home indicators.</li>
<li>Touch targets should be at least 44×44px (Apple) or 48dp (Material). WCAG 2.2 sets a minimum of 24px.</li>
<li>Responsive tables: horizontal scroll inside a wrapper, or stack cells into cards on small screens.</li>
</ul>`}],
['css-responsive',{id:'css-arch',h:'CSS architecture at scale',body:`
<div class="tbl"><table><thead><tr><th>Approach</th><th>How</th><th>Trade-offs</th></tr></thead><tbody>
<tr><td>BEM</td><td>Naming convention: <code>.card__title--active</code></td><td>No tooling; scoping depends on discipline</td></tr>
<tr><td>CSS Modules</td><td>Class names hashed at build time</td><td>True local scope, zero runtime; theming via custom properties</td></tr>
<tr><td>Tailwind</td><td>Utility classes, JIT-generated</td><td>Tiny final CSS, fast iteration, consistent tokens; noisy markup, so use cva/clsx for variants</td></tr>
<tr><td>Runtime CSS-in-JS (styled-components, Emotion)</td><td>Styles injected while rendering</td><td>Dynamic props, colocation; runtime cost, SSR complexity, poor fit with Server Components</td></tr>
<tr><td>Zero-runtime CSS-in-JS (vanilla-extract, Panda, StyleX)</td><td>Extracted to static CSS at build</td><td>Type-safe and fast; needs build integration</td></tr>
</tbody></table></div>
<ul>
<li><b>Design tokens:</b> raw values (<code>--blue-600</code>) map to semantic ones (<code>--color-primary</code>), which map to component values (<code>--button-bg</code>). Components only use the semantic layer, so a theme change only touches the mapping.</li>
<li><b>The Shadcn pattern:</b> copy component source into your repo (you own it), built on Radix primitives for behaviour and accessibility, with Tailwind for styles. <code>cva</code> defines variants; <code>tailwind-merge</code> resolves conflicting classes such as <code>p-2 p-4</code>.</li>
<li>Manage specificity with <code>@layer reset, base, components, utilities</code> instead of escalating selectors or using <code>!important</code>.</li>
<li>Use <b>Stylelint</b>, remove unused CSS (Tailwind does this automatically), and inline critical CSS for the first paint.</li>
<li>Component libraries should avoid styling their own outer margin. The parent controls spacing through <code>gap</code>, which keeps components reusable.</li>
</ul>`}]];
ADDQ.css=[
{q:`ul li:nth-child(3n+1) selects which items?`,o:[`3, 6, 9`,`1, 4, 7, 10`,`Every third starting at 3`,`Only the first`],a:1,e:`n = 0, 1, 2… gives 1, 4, 7, 10.`},
{q:`Why prefer unitless line-height: 1.5 over 1.5em?`,o:[`It's faster`,`Children recompute it from their own font size instead of inheriting a fixed pixel value`,`em is deprecated`,`No difference`],a:1,e:`1.5em is computed once on the parent and inherited as pixels, so larger child text gets cramped lines.`},
{q:`Which hides an element visually but keeps it readable by screen readers?`,o:[`display: none`,`visibility: hidden`,`The .sr-only clip pattern`,`hidden attribute`],a:2,e:`display:none, visibility:hidden and hidden all remove the element from the accessibility tree.`},
{q:`font-display value that never causes a layout shift from font swapping?`,o:[`swap`,`block`,`optional`,`fallback`],a:2,e:`optional only uses the web font if it's available almost immediately, so it never swaps late.`},
{q:`Best easing for an element entering the screen?`,o:[`ease-in`,`ease-out`,`linear`,`steps(4)`],a:1,e:`ease-out starts fast and settles gently, which feels responsive.`},
{q:`How do you avoid a dark-mode flash with SSR when the theme is in localStorage?`,o:[`useEffect to set the class`,`A small blocking inline script in head that sets the class before paint`,`CSS transitions`,`Lazy-load the CSS`],a:1,e:`useEffect runs after paint, too late. A tiny inline script, or a cookie the server reads, prevents the flash.`}];

ADD.js=[
['^',{id:'js-types',h:'Types and coercion',viz:'coercion',body:`
<p>There are seven primitive types (string, number, bigint, boolean, undefined, null, symbol) plus <b>object</b>, which covers arrays, functions, dates and everything else.</p>
<ul>
<li><b>typeof quirks:</b> <code>typeof null === 'object'</code> (a historic bug), <code>typeof function(){} === 'function'</code>, <code>typeof []</code> is <code>'object'</code>, so use <code>Array.isArray</code>. <code>typeof undeclaredVar</code> returns <code>'undefined'</code> instead of throwing.</li>
<li><b>Falsy values:</b> <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Everything else is truthy, including <code>"0"</code>, <code>[]</code>, <code>{}</code> and <code>"false"</code>.</li>
<li><b>The JSX trap:</b> <code>{items.length &amp;&amp; &lt;List/&gt;}</code> renders <code>0</code> when the list is empty. Use <code>items.length &gt; 0 &amp;&amp;</code> or a ternary.</li>
<li><b>Loose equality (==)</b> coerces: null equals undefined (and nothing else); with a number involved, the other side converts to a number; booleans convert to numbers first; objects convert to primitives with <code>valueOf</code> or <code>toString</code>. That's why <code>[] == false</code> is true while <code>[]</code> itself is truthy. Use <code>===</code>, except <code>x == null</code> as a deliberate null-or-undefined check.</li>
<li><b>+ operator:</b> if either side is a string after conversion to primitives, it concatenates: <code>1 + '2' = '12'</code>, <code>[] + {} = '[object Object]'</code>. Other arithmetic operators convert to numbers: <code>'6' / '2' = 3</code>.</li>
<li><b>Numbers</b> are IEEE-754 doubles: <code>0.1 + 0.2 !== 0.3</code>. Compare with <code>Math.abs(a - b) &lt; Number.EPSILON</code>, and handle money in integer paise or cents (or with a decimal library). Integers are exact only up to <code>Number.MAX_SAFE_INTEGER</code> (2^53 − 1); use <code>BigInt</code> beyond, for example for 64-bit IDs from APIs.</li>
<li><code>NaN</code> is the only value not equal to itself. Use <code>Number.isNaN</code>, not the global <code>isNaN</code>, which coerces first.</li>
<li><code>??</code> only falls back on null or undefined; <code>||</code> also falls back on 0 and "". <code>count ?? 10</code> keeps a 0.</li>
</ul>`}],
['js-scope',{id:'js-funcs',h:'Functions in depth',body:`
<div class="tbl"><table><thead><tr><th>Feature</th><th>Function declaration / expression</th><th>Arrow function</th></tr></thead><tbody>
<tr><td>Own <code>this</code></td><td>yes, set by the call</td><td>no, inherited lexically</td></tr>
<tr><td><code>arguments</code></td><td>yes</td><td>no (use <code>...args</code>)</td></tr>
<tr><td>Usable with <code>new</code></td><td>yes</td><td>no</td></tr>
<tr><td>Hoisted</td><td>declarations fully; expressions follow var/let rules</td><td>follows var/let rules</td></tr>
<tr><td>Good as object methods</td><td>yes</td><td>no (this won't be the object)</td></tr>
</tbody></table></div>
<ul>
<li>Functions are <b>first-class</b>: values you can pass, return and store. <b>Higher-order functions</b> take or return functions: map, filter, debounce, middleware, HOCs.</li>
<li><b>Pure functions</b> give the same output for the same input with no side effects. Reducers, selectors and React render functions should be pure.</li>
<li><b>Currying</b> turns <code>f(a, b, c)</code> into <code>f(a)(b)(c)</code>; <b>partial application</b> fixes some arguments up front. <b>Composition:</b> <code>compose(f, g)(x) = f(g(x))</code>.</li>
<li>Default parameters are evaluated at call time and can refer to earlier parameters: <code>(a, b = a * 2) =&gt; …</code>.</li>
<li>An <b>IIFE</b> <code>(() =&gt; { … })()</code> creates a private scope. It was the module pattern before ES modules.</li>
<li><code>call(thisArg, a, b)</code> and <code>apply(thisArg, [a, b])</code> invoke the function immediately; <code>bind</code> returns a new function with <code>this</code> and optional arguments fixed permanently. A bound function can't be re-bound.</li>
<li>Recursion has a stack limit (around 10k frames). Deep recursion over trees can overflow, so convert to an iterative version with an explicit stack.</li>
</ul>`}],
['js-this',{id:'js-objects',h:'Objects, arrays and collections',body:`
<ul>
<li><b>Property descriptors:</b> each property has <code>value</code>, <code>writable</code>, <code>enumerable</code> and <code>configurable</code> flags, or <code>get</code>/<code>set</code> accessors. Set them with <code>Object.defineProperty</code>.</li>
<li><code>Object.freeze</code> stops all changes; <code>seal</code> stops adding and removing properties but allows edits; <code>preventExtensions</code> only stops adding. All of them are <b>shallow</b>: nested objects can still change.</li>
<li><b>Property order:</b> integer-like keys come first in ascending order, then string keys in insertion order, then symbols.</li>
<li><code>for...in</code> walks enumerable string keys, <b>including inherited ones</b>. <code>Object.keys</code>, <code>values</code> and <code>entries</code> return own keys only.</li>
</ul>
<div class="tbl"><table><thead><tr><th></th><th>Object</th><th>Map</th></tr></thead><tbody>
<tr><td>Key types</td><td>strings and symbols</td><td>anything, including objects</td></tr>
<tr><td>Order</td><td>the rules above</td><td>insertion order</td></tr>
<tr><td>Size</td><td><code>Object.keys(o).length</code></td><td><code>map.size</code></td></tr>
<tr><td>Frequent add and delete</td><td>slower</td><td>optimised for it</td></tr>
<tr><td>JSON</td><td>native</td><td>needs conversion</td></tr>
</tbody></table></div>
<ul>
<li><code>Set</code> holds unique values: <code>[...new Set(arr)]</code> dedupes. Newer set methods include <code>union</code>, <code>intersection</code> and <code>difference</code>.</li>
<li><code>WeakMap</code> and <code>WeakSet</code> keys must be objects and are held weakly. They're not iterable. Use them for metadata about DOM nodes or objects without causing leaks.</li>
<li><b>Mutating array methods:</b> <code>push</code>, <code>pop</code>, <code>shift</code>, <code>unshift</code>, <code>splice</code>, <code>sort</code>, <code>reverse</code>, <code>fill</code>. In React state, use the non-mutating versions: <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>, <code>with(i, v)</code>, or spread, map and filter.</li>
<li><code>sort()</code> with no comparator compares <b>strings</b>: <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>. Use <code>(a, b) =&gt; a - b</code>. Sort is stable since ES2019.</li>
<li>Also useful: <code>reduce</code>, <code>flatMap</code>, <code>find</code>/<code>findLast</code>, <code>some</code>/<code>every</code>, <code>at(-1)</code>, <code>Array.from({length: n}, (_, i) =&gt; i)</code>, <code>Object.groupBy(items, x =&gt; x.type)</code>.</li>
<li>Destructuring with defaults and renaming: <code>const { data: user = null, ...rest } = res;</code>. Optional chaining: <code>user?.address?.city</code>, <code>fn?.()</code>, <code>arr?.[0]</code>.</li>
</ul>`}],
['js-objects',{id:'js-classes',h:'Classes and OOP',body:`
<pre><code>class Account {
  static count = 0;                 // on the class itself
  #balance = 0;                     // truly private (a hard private field)
  owner;                            // public instance field
  constructor(owner) { this.owner = owner; Account.count++; }
  get balance() { return this.#balance; }
  deposit(n) { if (n &lt;= 0) throw new RangeError('Positive only'); this.#balance += n; return this; }
  static isAccount(x) { return #balance in x; }   // brand check
}
class Savings extends Account {
  constructor(owner, rate) { super(owner); this.rate = rate; }  // call super before using this
  deposit(n) { super.deposit(n); return this; }
}</code></pre>
<ul>
<li>Classes are syntax over prototypes: methods go on <code>Account.prototype</code>. Class bodies always run in strict mode and aren't hoisted the way function declarations are (they're in the TDZ).</li>
<li><code>#private</code> fields are enforced by the language. A <code>_private</code> naming convention isn't.</li>
<li>A class field arrow function, <code>handleClick = () =&gt; {…}</code>, binds <code>this</code> per instance. That's how React class components avoided calling bind, at the cost of a new function per instance.</li>
<li><code>instanceof</code> checks the prototype chain, so it fails across realms such as iframes. <code>Array.isArray</code> works everywhere.</li>
<li><b>Composition over inheritance:</b> deep class hierarchies are brittle. Prefer small functions and objects combined together, which is also React's model: components compose and hooks share logic.</li>
<li><b>SOLID</b> still applies in frontend: single-responsibility components, open for extension through props and slots, depending on interfaces (pass a fetcher in rather than importing it).</li>
</ul>`}],
['js-async',{id:'js-iter',h:'Iterators and generators',body:`
<ul>
<li><b>Iteration protocol:</b> an object is iterable if it has a <code>[Symbol.iterator]()</code> method that returns an iterator with <code>next()</code> → <code>{ value, done }</code>. Arrays, strings, Maps, Sets, NodeLists and <code>arguments</code> are iterable; plain objects aren't.</li>
<li><code>for...of</code>, spread, destructuring, <code>Array.from</code> and <code>Promise.all</code> all consume iterables.</li>
<li><b>Generators</b> (<code>function*</code>) are functions you can pause: <code>yield</code> hands back a value and the function resumes on the next <code>next()</code>. They give lazy, possibly infinite sequences.</li>
</ul>
<pre><code>function* ids() { let i = 1; while (true) yield i++; }
const gen = ids(); gen.next().value; // 1
function* take(it, n) { for (const x of it) { if (n-- &lt;= 0) return; yield x; } }
[...take(ids(), 3)]                  // [1, 2, 3]

// Async iteration: paginated API
async function* pages(url) {
  while (url) { const r = await fetch(url).then(r =&gt; r.json()); yield r.items; url = r.next; }
}
for await (const items of pages('/api/orders')) render(items);</code></pre>
<ul>
<li>Redux-Saga uses generators to describe async flows. Iterator helpers (<code>.map</code>, <code>.filter</code> and <code>.take</code> on iterators) are arriving in browsers.</li>
<li>Readable streams (<code>response.body</code>) are async iterable. That's how you stream LLM tokens or large files: <code>for await (const chunk of res.body)</code> with a <code>TextDecoder</code>.</li>
</ul>`}],
['js-iter',{id:'js-errors',h:'Error handling',body:`
<ul>
<li>Built-in error types: <code>Error</code>, <code>TypeError</code> (wrong type, calling undefined), <code>ReferenceError</code> (undeclared variable, TDZ), <code>RangeError</code>, <code>SyntaxError</code> (JSON.parse), <code>AggregateError</code> (Promise.any), and <code>DOMException</code> (AbortError, QuotaExceededError).</li>
<li><code>finally</code> always runs. A <code>return</code> inside finally overrides the return value of try and catch, so avoid it.</li>
<li><b>Custom errors</b> with a cause keep the chain of what went wrong:</li>
</ul>
<pre><code>class ApiError extends Error {
  constructor(message, { status, cause } = {}) { super(message, { cause }); this.name = 'ApiError'; this.status = status; }
}
try { await fetchOrders(); }
catch (err) {
  if (err.name === 'AbortError') return;                 // user navigated away
  if (err instanceof ApiError &amp;&amp; err.status === 401) return redirectToLogin();
  throw new Error('Failed to load orders', { cause: err });
}</code></pre>
<ul>
<li><code>fetch</code> only rejects on network failure. A 404 or 500 <b>resolves</b>, so check <code>res.ok</code> and throw yourself. Axios rejects on non-2xx responses.</li>
<li>A try/catch around a promise you don't <code>await</code> catches nothing. Errors inside a setTimeout callback escape any try around the setTimeout call.</li>
<li><b>Global handlers:</b> <code>window.addEventListener('error')</code> for uncaught errors (and resource load failures in the capture phase) and <code>'unhandledrejection'</code> for promises. Sentry and Datadog RUM hook into these. Upload source maps privately so stack traces are readable.</li>
<li>In React, error boundaries catch errors thrown while rendering, but not errors in event handlers or async code. Handle those with try/catch and state, or an error toast.</li>
<li>Show users something actionable (Retry), log the details, and never show raw stack traces.</li>
</ul>`}],
['js-errors',{id:'js-meta',h:'Proxy, Symbols and modern syntax',body:`
<ul>
<li><b>Proxy</b> wraps an object and intercepts operations (get, set, has, deleteProperty, apply). <b>Reflect</b> carries out the default behaviour. Vue 3 reactivity, MobX, Immer drafts and Valtio are all built on it.</li>
</ul>
<pre><code>const watched = new Proxy(state, {
  set(target, key, value, receiver) { console.log(key, '→', value); return Reflect.set(target, key, value, receiver); }
});</code></pre>
<ul>
<li><b>Symbols</b> are unique keys that don't collide with string properties. Well-known symbols customise language behaviour: <code>Symbol.iterator</code>, <code>Symbol.asyncIterator</code>, <code>Symbol.toPrimitive</code>, <code>Symbol.hasInstance</code>.</li>
<li><b>Tagged templates:</b> <code>css&#96;…&#96;</code> and <code>gql&#96;…&#96;</code> receive the string parts and values separately, which is how styled-components and GraphQL tags work.</li>
<li>Logical assignment: <code>a ||= b</code>, <code>a &amp;&amp;= b</code>, <code>a ??= b</code>. Numeric separators: <code>1_000_000</code>.</li>
<li>Top-level <code>await</code> in modules (it blocks modules that import this one). <code>import.meta.url</code> and <code>import.meta.env</code> (Vite).</li>
<li><code>structuredClone</code>, <code>Array.prototype.at</code>, <code>Object.hasOwn</code>, <code>Promise.withResolvers()</code>, <code>Array.fromAsync</code>.</li>
<li><code>Intl</code> handles locale-aware formatting with no libraries: <code>new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })</code> gives ₹1,23,456.00 with lakh grouping. Also <code>DateTimeFormat</code>, <code>RelativeTimeFormat</code> ("3 days ago"), <code>PluralRules</code> and <code>ListFormat</code>.</li>
<li><b>Temporal</b> is the replacement for Date, with immutable values, time zones and a calendar API. It's shipping in browsers; until then use date-fns or Day.js.</li>
</ul>`}],
['js-values',{id:'js-impl',h:'Classic implementations',body:`
<p>These come up again and again in frontend interviews. Know why each line is there.</p>
<pre><code>// Promise.all
function all(promises) {
  return new Promise((resolve, reject) =&gt; {
    const out = []; let left = promises.length;
    if (!left) return resolve(out);
    promises.forEach((p, i) =&gt; Promise.resolve(p).then(v =&gt; {
      out[i] = v; if (--left === 0) resolve(out);      // keep input order
    }, reject));                                       // first rejection wins
  });
}

// Function.prototype.bind
Function.prototype.myBind = function (ctx, ...pre) {
  const fn = this;
  return function (...args) { return fn.apply(ctx, [...pre, ...args]); };
};

// Deep clone (with cycles)
function clone(v, seen = new WeakMap()) {
  if (v === null || typeof v !== 'object') return v;
  if (seen.has(v)) return seen.get(v);
  const out = Array.isArray(v) ? [] : Object.create(Object.getPrototypeOf(v));
  seen.set(v, out);
  for (const k of Reflect.ownKeys(v)) out[k] = clone(v[k], seen);
  return out;
}

// Flatten to a given depth
const flat = (arr, d = 1) =&gt; d &gt; 0
  ? arr.reduce((a, x) =&gt; a.concat(Array.isArray(x) ? flat(x, d - 1) : x), []) : arr.slice();

// Memoize
const memo = fn =&gt; { const c = new Map();
  return arg =&gt; c.has(arg) ? c.get(arg) : (c.set(arg, fn(arg)), c.get(arg)); };

// Event emitter
class Emitter {
  #m = new Map();
  on(e, f) { (this.#m.get(e) ?? this.#m.set(e, new Set()).get(e)).add(f); return () =&gt; this.off(e, f); }
  off(e, f) { this.#m.get(e)?.delete(f); }
  emit(e, ...a) { this.#m.get(e)?.forEach(f =&gt; f(...a)); }
}

// Retry with exponential backoff
async function retry(fn, n = 3, base = 300) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) { if (i &gt;= n - 1) throw e; await new Promise(r =&gt; setTimeout(r, base * 2 ** i)); }
  }
}

// Curry
const curry = fn =&gt; function c(...a) { return a.length &gt;= fn.length ? fn(...a) : (...b) =&gt; c(...a, ...b); };</code></pre>`}]];
ADDQ.js=[
{q:`What is typeof null?`,o:[`"null"`,`"object"`,`"undefined"`,`"none"`],a:1,e:`A legacy bug kept for compatibility. Check null with === null.`},
{q:`[10, 9, 1].sort() returns…`,o:[`[1, 9, 10]`,`[1, 10, 9]`,`[10, 9, 1]`,`[9, 10, 1]`],a:1,e:`The default sort compares string forms: "1" < "10" < "9". Pass (a, b) => a - b.`},
{q:`const n = 0; n || 10 and n ?? 10 give…`,o:[`10 and 10`,`10 and 0`,`0 and 10`,`0 and 0`],a:1,e:`|| falls back on any falsy value; ?? only on null or undefined.`},
{q:`fetch("/api") returns 500. What happens?`,o:[`The promise rejects`,`The promise resolves; res.ok is false`,`An exception is thrown synchronously`,`The browser retries`],a:1,e:`fetch only rejects on network errors. Check res.ok and throw yourself.`},
{q:`Which can't be used with new?`,o:[`Function declaration`,`Class`,`Arrow function`,`Function expression`],a:2,e:`Arrow functions have no [[Construct]], prototype or own this.`},
{q:`What does Object.freeze(obj) do to obj.nested.value?`,o:[`Freezes it too`,`Nothing, freeze is shallow`,`Deletes it`,`Throws`],a:1,e:`Nested objects stay mutable. Deep-freeze recursively if needed.`}];
