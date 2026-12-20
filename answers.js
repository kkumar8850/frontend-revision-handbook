// Short answers shown at the top of a lesson, plus optional text added before (pre) or after (post) its body, and a repeated paragraph to remove from it (drop).
// Keep each answer to two or three sentences that answer the lesson's main question directly.
const ANS={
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
post:`<p>Node.js has its own event loop, with phases plus <code>process.nextTick</code> and <code>setImmediate</code>: see <a href="../nd-loop/">The event loop, nextTick and setImmediate</a>. To practise, try <a href="../js-output/">Predict the output: interview snippets</a>.</p>`},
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
're-ts':{
post:`<p>For when to use <code>interface</code> or <code>type</code> in general, see <a href="../ts-objects/">Interfaces, type aliases and object types</a>.</p>`}
};
M.forEach(m=>m.secs.forEach(s=>{const a=ANS[s.id];if(!a)return;if(a.ans)s.ans=a.ans;if(a.drop&&s.body.includes(a.drop))s.body=s.body.replace(a.drop,'');if(a.pre||a.post)s.body=(a.pre||'')+s.body+(a.post||'');}));
