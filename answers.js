// Short answers shown at the top of a lesson, plus optional text added before (pre) or after (post) its body, a repeated paragraph to remove from it (drop), text to swap (rep) and extra pitfalls (pit).
// Keep each answer to two or three sentences that answer the lesson's main question directly.
const SHORT_ANS={
'js-loop':{
ans:`<p>JavaScript runs one task at a time. After each task, the browser runs every queued <b>microtask</b> (promise callbacks, the code after an <code>await</code>, <code>queueMicrotask</code>) before it renders or starts the next <b>task</b>, such as a <code>setTimeout</code> callback. That's why a resolved promise's callback always logs before a <code>setTimeout(fn, 0)</code> callback.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>Callback</th><th>Queue</th><th>When it runs</th></tr></thead><tbody>
<tr><td><code>Promise.then</code>, <code>catch</code>, <code>finally</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td>Code after <code>await</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td><code>queueMicrotask</code>, <code>MutationObserver</code></td><td>Microtask</td><td>As soon as the current task ends</td></tr>
<tr><td><code>requestAnimationFrame</code></td><td>Rendering step</td><td>Before the next paint, after microtasks</td></tr>
<tr><td><code>setTimeout</code>, <code>setInterval</code></td><td>Task</td><td>In a later task, after at least the delay</td></tr>
<tr><td>Clicks, key presses, <code>MessageChannel</code></td><td>Task</td><td>In a later task</td></tr>
</tbody></table></div>`,
post:`<p>Node.js has its own event loop, with phases plus <code>process.nextTick</code> and <code>setImmediate</code>: see <a href="../nd-loop/">The event loop, nextTick and setImmediate</a>. To practice, try <a href="../js-output/">Predict the output: interview snippets</a>.</p>`},
'nd-loop':{
post:`<p>The browser's event loop works differently, with a rendering step between tasks: see <a href="../js-loop/">The JavaScript event loop</a>.</p>`},
're-customhooks':{
drop:`<p>A custom hook is a function whose name starts with <code>use</code> and which calls other hooks. It shares <b>stateful logic</b>, not state: every component calling it gets its own independent state.</p>`,
ans:`<p>A custom hook is a function whose name starts with <code>use</code> followed by a capital letter, and which calls other hooks. It shares <b>stateful logic, not state</b>: every component that calls it gets its own independent state and effects.</p>`,
pre:`<div class="tbl"><table><thead><tr><th></th><th>Custom hook</th><th>Plain function</th><th>Component</th></tr></thead><tbody>
<tr><td>Name</td><td>Starts with <code>use</code></td><td>Any name</td><td>Starts with a capital letter</td></tr>
<tr><td>Can call hooks</td><td>Yes, at the top level</td><td>No</td><td>Yes, at the top level</td></tr>
<tr><td>Returns</td><td>Any value</td><td>Any value</td><td>JSX</td></tr>
<tr><td>Shares state between callers</td><td>No, each call has its own</td><td>Not applicable</td><td>No, each instance has its own</td></tr>
</tbody></table></div>`},
're-effects':{
ans:`<p>An effect runs after React commits a render, usually after the browser has painted. It runs again after any commit where a dependency changed, and its cleanup runs first, with the old values. The cleanup also runs once more when the component is removed.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>When</th><th>What React does</th></tr></thead><tbody>
<tr><td>Mount</td><td>Render, commit to the DOM, then run the effect</td></tr>
<tr><td>Update, a dependency changed</td><td>Render, commit, run the old cleanup, then run the effect with the new values</td></tr>
<tr><td>Update, no dependency changed</td><td>Render and commit. The effect doesn't run</td></tr>
<tr><td>Unmount</td><td>Run the cleanup one last time</td></tr>
<tr><td>Strict Mode, development only</td><td>One extra setup and cleanup before the first real setup</td></tr>
</tbody></table></div>`},
'ts-objects':{
ans:`<p>Both describe object shapes, and for most objects either works. Only an <code>interface</code> can be reopened to add fields (declaration merging), and only a <code>type</code> can name unions, tuples, mapped and conditional types. The TypeScript handbook's rule of thumb: use <code>interface</code> until you need a feature of <code>type</code>.</p>`,
post:`<p>For typing props, state, events and refs, see <a href="../re-ts/">TypeScript with React</a>.</p>`},
'te-unit':{
ans:`<p>Vitest is a test runner built on Vite, and its API is compatible with most of Jest: <code>describe</code>, <code>it</code> and <code>expect</code> work the same, and <code>vi</code> takes the place of <code>jest</code> for mocks. In an interview, you're usually asked to pick good test cases and the right matcher, and to explain how Vitest's setup differs from Jest's.</p>`,
pre:`<div class="tbl"><table><thead><tr><th></th><th>Vitest</th><th>Jest</th></tr></thead><tbody>
<tr><td>Config</td><td>Can share <code>vite.config</code> with the app</td><td>Its own <code>jest.config</code></td></tr>
<tr><td>TypeScript and ES modules</td><td>Work out of the box through Vite</td><td>TypeScript through Babel or ts-jest; ES modules support is experimental</td></tr>
<tr><td><code>describe</code>, <code>it</code>, <code>expect</code></td><td>Imported by default; <code>globals: true</code> makes them global</td><td>Global by default</td></tr>
<tr><td>Mock helpers</td><td><code>vi.fn</code>, <code>vi.mock</code>, <code>vi.spyOn</code></td><td><code>jest.fn</code>, <code>jest.mock</code>, <code>jest.spyOn</code></td></tr>
<tr><td>Default environment</td><td>Node</td><td>Node</td></tr>
<tr><td>Watch mode</td><td><code>vitest</code> watches in development and runs once in CI</td><td><code>jest --watch</code></td></tr>
</tbody></table></div>`,
post:`<h3>Vitest setup questions</h3>
<p><b>Do you have to import <code>describe</code>, <code>it</code> and <code>expect</code>?</b> By default, yes. Vitest's <code>globals</code> option is off, which favours explicit imports. Set <code>globals: true</code> in the config, or pass <code>--globals</code>, to use them without imports as in Jest. Some libraries, such as Testing Library's automatic cleanup, need globals turned on.</p>
<p><b>Why do you get "document is not defined"?</b> The default environment is Node. Install <code>jsdom</code> or <code>happy-dom</code> and set <code>environment</code> in the config, or set it for one file with a comment at the top:</p>
<pre><code>// @vitest-environment jsdom
import { it, expect } from 'vitest';

it('can use the DOM', () => {
  document.body.innerHTML = '&lt;button&gt;Save&lt;/button&gt;';
  expect(document.querySelector('button')?.textContent).toBe('Save');
});</code></pre>
<p><b><code>vitest</code> or <code>vitest run</code>?</b> <code>vitest</code> watches files and re-runs tests in development, and runs once in CI or a terminal that isn't interactive. <code>vitest run</code> always runs once and exits, which suits scripts and pre-commit hooks.</p>
<p><b>How do you run or skip a single test?</b> <code>it.only</code> runs only the marked tests in a file, <code>it.skip</code> skips one, and <code>it.todo</code> lists a test you still have to write. In CI, Vitest fails the run if it finds <code>.only</code>, so a forgotten one can't hide the rest of the suite.</p>
<p>Mocking with <code>vi.fn</code>, <code>vi.mock</code> and fake timers is in <a href="../te-doubles/">Mocks, stubs, spies and fake timers</a>. For testing Python code, see <a href="../py-testing/">pytest interview questions</a>.</p>`,
pit:[['Expecting the DOM in the default environment','Vitest and Jest both run in Node by default, so <code>document</code> is undefined. Set <code>jsdom</code> or <code>happy-dom</code> for tests that need it.']]},
'py-testing':{
ans:`<p>pytest collects functions whose names start with <code>test</code> from files named <code>test_*.py</code> or <code>*_test.py</code>, and a plain <code>assert</code> is enough because pytest shows both values when it fails. A <b>fixture</b> prepares something a test needs: the test asks for it by naming it as a parameter, and code after <code>yield</code> cleans up. Interviewers most often ask about fixture scope, <code>parametrize</code> and where to patch.</p>`,
pre:`<div class="tbl"><table><thead><tr><th>Fixture scope</th><th>Created</th><th>Cleaned up</th><th>Typical use</th></tr></thead><tbody>
<tr><td><code>function</code> (default)</td><td>For each test</td><td>At the end of that test</td><td>Fresh data for every test</td></tr>
<tr><td><code>class</code></td><td>Once per test class</td><td>After the last test in the class</td><td>Shared setup for a group</td></tr>
<tr><td><code>module</code></td><td>Once per file</td><td>After the last test in the file</td><td>An expensive client for one file</td></tr>
<tr><td><code>package</code></td><td>Once per package</td><td>After the last test in the package</td><td>Setup for a folder of tests</td></tr>
<tr><td><code>session</code></td><td>Once per run</td><td>At the end of the run</td><td>A database container</td></tr>
</tbody></table></div>`,
post:`<h3>More pytest questions</h3>
<p><b>What is <code>conftest.py</code> for?</b> Fixtures defined there can be used by every test in that folder and below it, without an import. Put shared fixtures there instead of in a helpers module.</p>
<p><b><code>skip</code> vs <code>xfail</code>?</b> A skip means the test should pass only when a condition is met, so pytest doesn't run it otherwise. An xfail means you expect the test to fail, for example because of a known bug. By default, an xfail test that passes is reported but doesn't fail the run. With <code>strict=True</code>, or <code>xfail_strict</code> in the config, it does, so you notice when the bug is fixed.</p>
<p><b><code>monkeypatch</code> vs <code>unittest.mock.patch</code>?</b> The <code>monkeypatch</code> fixture changes attributes, dictionary items and environment variables, and undoes every change when the test finishes. <code>patch</code> replaces a name with a <code>Mock</code> that you can check calls on.</p>
<pre><code>import os
import pytest

def test_payment_mode(monkeypatch):
    monkeypatch.setenv("PAYMENTS_MODE", "test")
    assert os.environ["PAYMENTS_MODE"] == "test"     # undone after the test

@pytest.mark.skipif(os.name == "nt", reason="uses a Unix path")
def test_unix_path():
    assert os.path.join("a", "b") == "a/b"

@pytest.mark.xfail(reason="2.675 is stored as 2.67499...", strict=True)
def test_round():
    assert round(2.675, 2) == 2.68</code></pre>
<p>For JavaScript unit tests, see <a href="../te-unit/">Unit tests with Vitest and Jest</a>.</p>`,
pit:[['An xfail test that starts passing','By default it doesn\u2019t fail the run, so a fixed bug can go unnoticed. Use <code>strict=True</code> or <code>xfail_strict</code>.']]},
'js-objects':{
ans:`<p>JavaScript's <b>keyed collections</b> are <code>Map</code>, <code>Set</code>, <code>WeakMap</code> and <code>WeakSet</code>. A <code>Map</code> holds key-value pairs with keys of any type, keeps insertion order and has a <code>size</code>, and a <code>Set</code> holds unique values. Use a plain object for records whose shape you know in advance, and a <code>Map</code> when the keys come from data at run time.</p>`,
rep:[[`<div class="tbl"><table><thead><tr><th></th><th>Object</th><th>Map</th></tr></thead><tbody>
<tr><td>Key types</td><td>strings and symbols</td><td>anything, including objects</td></tr>
<tr><td>Order</td><td>the rules above</td><td>insertion order</td></tr>
<tr><td>Size</td><td><code>Object.keys(o).length</code></td><td><code>map.size</code></td></tr>
<tr><td>Frequent add and delete</td><td>slower</td><td>optimised for it</td></tr>
<tr><td>JSON</td><td>native</td><td>needs conversion</td></tr>
</tbody></table></div>`,`<div class="tbl"><table><thead><tr><th></th><th>Object</th><th>Map</th><th>Set</th><th>WeakMap</th></tr></thead><tbody>
<tr><td>Holds</td><td>key-value pairs</td><td>key-value pairs</td><td>unique values</td><td>key-value pairs</td></tr>
<tr><td>Key types</td><td>strings and symbols</td><td>anything, including objects</td><td>not applicable</td><td>objects and non-registered symbols</td></tr>
<tr><td>Order</td><td>the rules above</td><td>insertion order</td><td>insertion order</td><td>not iterable</td></tr>
<tr><td>Size</td><td><code>Object.keys(o).length</code></td><td><code>map.size</code></td><td><code>set.size</code></td><td>not available</td></tr>
<tr><td>Frequent add and delete</td><td>slower</td><td>optimised for it</td><td>optimised for it</td><td>optimised for it</td></tr>
<tr><td>JSON</td><td>native</td><td>needs conversion</td><td>needs conversion</td><td>can't be converted</td></tr>
</tbody></table></div>`]],
post:`<p>To group an array, <code>Object.groupBy(items, fn)</code> returns a plain object, and <code>Map.groupBy(items, fn)</code> returns a <code>Map</code>, which keeps keys of any type.</p>`},
're-ts':{
post:`<p>For when to use <code>interface</code> or <code>type</code> in general, see <a href="../ts-objects/">Interfaces, type aliases and object types</a>.</p>`}
};
M.forEach(m=>m.secs.forEach(s=>{const a=SHORT_ANS[s.id];if(!a)return;if(a.ans)s.ans=a.ans;if(a.drop&&s.body.includes(a.drop))s.body=s.body.replace(a.drop,'');if(a.rep)a.rep.forEach(([o,n])=>{if(s.body.includes(o))s.body=s.body.replace(o,n);});if(a.pre||a.post)s.body=(a.pre||'')+s.body+(a.post||'');if(a.pit)s.pitfalls=s.pitfalls.concat(a.pit);}));
// A note shown under the heading of a module's interview questions page.
const QNOTE={
'testing':`<p>These questions cover testing JavaScript and frontend code. For Vitest setup and Vitest vs Jest, see <a href="../te-unit/">Unit tests with Vitest and Jest</a>. Testing Python code? See <a href="../py-testing/">pytest interview questions</a>.</p>`
};
M.forEach(m=>{if(QNOTE[m.id])m.qnote=QNOTE[m.id];});
