// Coding practice pages: the HTML for the hub and each problem. Used by the app (coding.js) and by gh_build.js,
// so the pre-rendered page and the app show the same text. x = { H, esc }.
const CODESVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PR_EXT={js:'solution.js',ts:'solution.ts',py:'solution.py',java:'Solution.java',sql:'query.sql'};
const prRoute=p=>p.slug||'practice-'+(p.lang==='js'?'js-':'')+p.id;
const prFind=id=>PROBS.find(p=>prRoute(p)===id);
const prIsRoute=id=>id==='practice'||id==='practice-problems'||!!prFind(id);
// Search titles: the long form when it fits in 60 characters, otherwise a shorter one.
// A problem in two languages names both, in a fixed order.
const prHas=(p,l)=>p.lang===l||p.al===l||l==='java'&&!!p.jv;
const prLangs=p=>Object.keys(PR_LANG).filter(l=>prHas(p,l));
const prAnd=(a,w)=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' '+w+' '+a[a.length-1];
const prLangName=p=>prAnd(prLangs(p).map(l=>PR_LANG[l]),'or');
const prIsDsa=p=>/^dsa/.test(p.g);
const prTitle=p=>{if(p.al){const f=[`${p.t} in JavaScript, Python and Java`,`${p.t}: Solve It in Python, Java or JS`,`${p.t}: DSA Practice Problem`];return f.find(t=>t.length<=60)||p.t;}const L=PR_LANG[p.lang],a=`${p.t} in ${L}: Coding Interview Practice`,b=`${p.t} in ${L}: Practice Problem`,c=`${p.t} in ${L}`;return a.length<=60?a:b.length<=60?b:c.length<=60?c:p.t;};
const PR_HUB_TITLE='DSA and Coding Interview Problems: Python, Java, JS';
const prHubDesc=()=>`${PROBS.length} DSA and coding interview problems in JavaScript, Python, Java, TypeScript and SQL. Write code in your browser, run the tests, get hints. Free.`;
const PR_IDE_TITLE='Online Compiler: Java, Python, JavaScript, TypeScript, SQL';
const PR_IDE_DESC='Free online compiler for Java, Python, JavaScript, TypeScript and SQL. Run code in your browser, with a sample database for SQL. No sign-up.';
const PR_IDE_LANGS=[['js','JavaScript'],['ts','TypeScript'],['py','Python'],['java','Java'],['sql','SQL']];
// What each language can and can't do here, and lessons that go with it.
const PR_IDE_ABOUT=[
['js',['Modern JavaScript in your browser’s own engine, with <code>await</code> at the top level.','<code>console.table</code>, timers, promises and <code>fetch</code> work. <code>prompt()</code> reads the Input box.','There is no web page, so <code>document</code> and <code>window</code> don’t exist. Packages can’t be imported.','A run stops after 10 seconds.'],[['js','JavaScript lessons'],['practice-problems','JavaScript problems'],['javascript-mock-interview','JavaScript mock interview']]],
['ts',['TypeScript 6 in strict mode. Type errors are shown with their line, and then the code runs.','There is no web page, and packages can’t be imported.','A run stops after 10 seconds.'],[['typescript','TypeScript lessons'],['practice-problems','TypeScript problems']]],
['py',['Python 3.14 with the standard library.','NumPy, pandas and other common packages load when you import them.','<code>input()</code> reads the Input box, one line for each call.','Threads, processes and network sockets don’t work in a browser. A run stops after 20 seconds.'],[['python','Python lessons'],['python-rounds','Python coding round'],['python-mock-interview','Python mock interview']]],
['java',['The Java 25 language with records, sealed types, pattern matching, text blocks and streams. Compile errors are shown with their line.','<code>Scanner</code> and <code>BufferedReader</code> read <code>System.in</code> from the Input box. Threads, <code>synchronized</code> and <code>wait</code> work.','Thread pools, locks, files, reflection and the network don’t. Some error messages are shorter than on a computer, and stack traces have no line numbers.','About 5,000 to 8,000 nested calls fit. A run stops after 10 seconds.'],[['java','Java lessons'],['spring','Spring Boot lessons'],['dsa-problem-list','DSA problems in Java'],['java-mock-interview','Java mock interview']]],
['sql',['SQLite 3 with a sample database, including window functions and CTEs.','You can create your own tables. Every run starts from a fresh copy.','PostgreSQL and MySQL differ in places, such as dates and <code>ILIKE</code>.'],[['sql','SQL lessons'],['practice-problems','SQL problems'],['database-mock-interview','Database mock interview']]]];
// The blank compiler that the Practice link opens.
function compilerHTML(x){
  return `<header class="lhead lh-ide"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>Online compiler</span></nav><h1>Online compiler</h1>
  <p class="lead">Write and run JavaScript, TypeScript, Python, Java or SQL. Your code stays on your device.</p><p class="cx-go"><a class="cta ghost" href="${x.H('practice-problems')}">Solve DSA and coding problems</a></p></header>
  <div class="sec ide" id="ide"><div class="ide-bar"><div class="pl-tabs ide-l" role="group" aria-label="Language">${PR_IDE_LANGS.map(([k,n],i)=>`<button data-lang="${k}" aria-pressed="${i===0}">${n}</button>`).join('')}</div><div class="ide-tools"></div></div>
  <div class="ide-main"><div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">main.js</span></div><pre class="cx-start"><code>// The editor loads with JavaScript.</code></pre></div></div></div>
  <div class="ide-db" hidden><h2 class="lh">Sample database</h2><p class="cx-sub">Every run starts from a fresh copy, so you can insert, update or delete freely. Click a table to see its rows.</p><ul class="ide-tables">${PR_DB_TABLES.map(([t,c,d])=>`<li><button class="ide-t" data-table="${t}"><b>${t}</b><span>${x.esc(c)}</span><i>${x.esc(d)}</i></button></li>`).join('')}</ul><details class="cx-db"><summary>The SQL that creates it</summary><pre><code>${x.esc(PR_SAMPLE_DB)}</code></pre></details></div>
  <noscript><p>The compiler needs JavaScript to run code.</p></noscript>
  <section class="ide-about"><h2 class="lh">What runs here</h2>${PR_IDE_ABOUT.map(([l,t,les],i)=>`<div data-for="${l}"><h3>${PR_LANG[l]}</h3><ul>${t.map(y=>`<li>${y}</li>`).join('')}</ul><p>${les.map(([id,n])=>`<a href="${x.H(id)}">${n}</a>`).join('')}</p></div>`).join('')}
  <h3>Shortcuts</h3><dl class="ide-keys">${[['Ctrl + Enter','Run'],['Ctrl + /','Comment lines in or out'],['Tab, Shift + Tab','Indent, outdent'],['Escape, then Tab','Leave the editor with the keyboard']].map(([k,t])=>`<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join('')}</dl><p class="cx-sub">On a Mac, use Cmd instead of Ctrl. Your code is saved in this browser and is never sent to a server.</p></section></div>`;
}
const prLes=(M,id)=>{for(const m of M){const s=m.secs.find(y=>y.id===id);if(s)return s;}return null;};
// Problems that go with a lesson, for the "Practice this" box on lesson pages.
const prFor=lid=>PROBS.filter(p=>p.les.includes(lid));
function prRelHTML(x,lid){
  const ps=prFor(lid);if(!ps.length)return'';
  return `<div class="cx-rel"><h2 class="lh">Practice this</h2><ul>${ps.map(p=>`<li><a href="${x.H(prRoute(p))}">${x.esc(p.t)}</a><span>${prLangName(p)} · ${PR_LV[p.lv]}</span></li>`).join('')}</ul></div>`;
}
function prMeta(p){return `<p class="cx-meta">${prLangs(p).map(l=>`<span class="cx-lang cx-${l}">${PR_LANG[l]}</span>`).join('')}<span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span></p>`;}
// The DSA problems in the order to practice them: one pattern at a time, with its lesson, easy before hard.
const PR_PATTERNS=[
['Hash maps and sets','Have I seen it, how many, which belong together.','al-hash',['contains-duplicate','two-sum','py-group-anagrams','py-top-k']],
['Two pointers','Two indexes that move towards each other or in step.','al-twoptr',['py-palindrome','move-zeroes','container-water','three-sum']],
['Sliding window','The longest or shortest run that meets a rule.','al-window',['longest-substring','min-subarray-len','char-replacement','min-window']],
['Prefix sums and changes in place','Running totals, and rewriting an array without a copy.','al-prefix',['buy-sell-stock','max-subarray','product-except-self','subarray-sum-k','rotate-array','sort-colors']],
['Matrices','Borders, turns, and changes in place.','al-inplace',['spiral-order','rotate-image']],
['Stacks','The most recent unfinished thing comes first.','sk-stack',['valid-parentheses','min-stack','eval-rpn']],
['Monotonic stacks and deques','The next greater value, and the maximum of a moving window.','sk-mono',['next-greater-element','daily-temperatures','largest-rectangle','sliding-window-max']],
['Binary search','Halve the search space, on an array or on the answer.','al-bsearch',['binary-search','first-last-position','search-rotated','min-reading-speed']],
['Sorting and intervals','Merge, partition, and sort first to make the rest simple.','al-sorting',['py-merge-sorted','merge-intervals','insert-interval','meeting-rooms','merge-sort','kth-largest']],
['Linked lists','Dummy nodes, reversal, and fast and slow pointers.','ll-basics',['reverse-list','merge-two-lists','middle-of-list','linked-list-cycle','remove-nth-from-end','lru-cache']],
['Trees: DFS and BFS','Ask both children, or go level by level.','bt-dfs',['max-depth','invert-tree','diameter-tree','level-order']],
['Binary search trees and ancestors','Use the order of a BST, and find where two paths meet.','bt-bst',['validate-bst','lowest-common-ancestor']],
['Tries','Words that share a beginning share a path.','bt-trie',['implement-trie','word-dictionary']],
['Heaps','The smallest or largest item, again and again.','al-structures',['merge-k-lists','median-stream']],
['Graphs and grids','Visit every connected cell or node once.','gr-traverse',['flood-fill','num-islands','count-components','rotting-oranges']],
['Ordering and shortest paths','Topological sort, and Dijkstra for weighted edges.','gr-topo',['course-schedule','network-delay']],
['Greedy','One safe choice at a time, and an argument why it’s safe.','al-greedy',['jump-game','gas-station']],
['Bit manipulation','XOR, shifts and the lowest 1 bit.','al-bits',['single-number','missing-number','count-bits']],
['Backtracking','Choose, explore, undo: every subset, order or path.','al-backtrack',['subsets','permutations','combination-sum','generate-parentheses','word-search']],
['Dynamic programming: 1D','Each answer is built from the few before it.','dp-1d',['climb-stairs','house-robber','coin-change','word-break']],
['Dynamic programming: tables and subsequences','Grids, two strings, knapsack and increasing runs.','dp-grid',['unique-paths','longest-palindrome','longest-common-subsequence','edit-distance','partition-equal-subset','longest-increasing-subsequence']]];
const PR_LIST_TITLE='DSA Problems by Pattern: A Practice List in Order';
const prListN=()=>PR_PATTERNS.reduce((t,r)=>t+r[3].length,0);
const prListDesc=()=>`${prListN()} DSA interview problems in study order, grouped by pattern from hash maps to dynamic programming. Solve each in JavaScript, Python or Java in your browser.`;
function dsaListHTML(x,done,M){
  done=done||{};const les=id=>{for(const m of M){const s=m.secs.find(s=>s.id===id);if(s)return s;}return null;};
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H('dsa')}">DSA</a><span>/</span><span>Problems by pattern</span></nav><h1>DSA problems by pattern</h1>
  <p class="lead">${prListN()} problems in the order most coding rounds build on: one pattern at a time, easy before hard. Read the lesson for a pattern, then solve its problems without looking at the solutions.</p>
  <p class="cx-go"><a class="cta ghost" href="${x.H('dsa')}">All DSA topics</a><a class="cta ghost" href="${x.H('practice-problems')}">All coding problems</a></p></header>
  <div class="sec cx-hub"><p class="lbl cx-count" role="status"></p>
  ${PR_PATTERNS.map(([h,sub,lid,ids],k)=>{const l=les(lid),ps=ids.map(id=>PROBS.find(p=>p.id===id)).filter(Boolean);
    return `<section class="cx-g" id="p-${k+1}"><h2>${k+1}. ${x.esc(h)}</h2><p class="cx-sub">${x.esc(sub)}${l?` Lesson: <a href="${x.H(l.id)}">${x.esc(l.h)}</a>`:''}</p><ol class="cx-list">${ps.map(p=>`<li data-lang="${prLangs(p).join(' ')}"><a href="${x.H(prRoute(p))}"><b>${x.esc(p.t)}</b>${prLangs(p).map(l=>`<span class="cx-lang cx-${l}">${PR_LANG[l]}</span>`).join('')}<span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span>${done[p.id]?'<span class="cx-ok">Solved</span>':''}</a></li>`).join('')}</ol></section>`;}).join('')}
  </div>`;
}
function codeHubHTML(x,done){
  done=done||{};
  const n=PROBS.length,cnt=k=>PROBS.filter(p=>prHas(p,k)).length;
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>Coding problems</span></nav><h1>DSA and coding problems</h1>
  <p class="lead">${n} interview problems to solve in your browser. Write your code, run it, and check it against tests. Hints are there when you're stuck.</p>
  <p class="cx-go"><a class="cta ghost" href="${x.H('dsa-problem-list')}">DSA problems by pattern</a><a class="cta ghost" href="${x.H('dsa')}">Learn the DSA patterns first</a><a class="cta ghost" href="${x.H('practice')}">${CODESVG}Open the online compiler</a></p></header>
  <div class="sec cx-hub"><div class="pl-tabs cx-f" role="group" aria-label="Language"><button data-lang="" aria-pressed="true">All <i>${n}</i></button>${Object.keys(PR_LANG).map(k=>`<button data-lang="${k}" aria-pressed="false">${PR_LANG[k]} <i>${cnt(k)}</i></button>`).join('')}</div>
  <p class="lbl cx-count" role="status"></p>
  ${PR_GROUPS.map(([g,h,sub])=>{const ps=PROBS.filter(p=>p.g===g);return ps.length?`<section class="cx-g" id="g-${g}" data-g="${g}"><h2>${x.esc(h)}</h2><p class="cx-sub">${x.esc(sub)}</p><ol class="cx-list">${ps.map(p=>`<li data-lang="${prLangs(p).join(' ')}"><a href="${x.H(prRoute(p))}"><b>${x.esc(p.t)}</b>${prLangs(p).map(l=>`<span class="cx-lang cx-${l}">${PR_LANG[l]}</span>`).join('')}<span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span>${done[p.id]?'<span class="cx-ok">Solved</span>':''}</a></li>`).join('')}</ol></section>`:'';}).join('')}
  <div class="cx-how prose"><h2>How it works</h2><ul><li>Your code runs in your own browser. Nothing is sent to a server, and there's no account to make.</li><li><b>Run</b> checks your code against the examples and shows what it prints. <b>Submit</b> runs every test, including hidden ones.</li><li>TypeScript is checked by the real TypeScript compiler, Python runs on Pyodide, Java is compiled by javac and TeaVM, and SQL runs on SQLite. Each one downloads once, the first time you use it.</li><li>Your code and your solved problems are saved in this browser.</li></ul><p>To write anything you like, open the <a href="${x.H('practice')}">online compiler</a>.</p></div></div>`;
}
// Every way to solve a problem: a table to compare time and space, then the code of each one. The best one is open.
const PR_FLAG={slow:'Too slow for the large test.',deep:'Fails the large test: the calls nest too deep for the call stack.',rule:'Gives the right answers, but one test rejects it because it isn’t what the problem asks for.'};
function waysHTML(x,p){
  const of=(w,l)=>l==='java'?(w.best?p.java:''):w.main?(p.lang===l?p.sol:p.alt.sol):w[l];
  return `<div class="cx-tw2"><table class="cx-ways"><thead><tr><th>Approach</th><th>Time</th><th>Space</th></tr></thead><tbody>${p.ways.map(w=>`<tr${w.best?' class="best"':''}><th scope="row">${x.esc(w.n)}${w.best?' <span>Aim for this</span>':''}</th><td>${x.esc(w.t)}</td><td>${x.esc(w.s)}</td></tr>`).join('')}</tbody></table></div>
  ${p.ways.map((w,i)=>`<details class="cx-way"${w.best?' open':''}><summary>${i+1}. ${x.esc(w.n)}</summary><p class="cx-cost">Time ${x.esc(w.t)}, space ${x.esc(w.s)}.${w.f?` <b>${w.f.includes('-')?'In '+PR_LANG[w.f.split('-')[1]]+': ':''}${PR_FLAG[w.f.split('-')[0]]}</b>`:''}</p><div class="prose">${w.main?p.why:`<p>${w.w}</p>`}</div>${prLangs(p).map(l=>{const c=of(w,l);return`<div data-sl="${l}">${c?`<h3>${PR_LANG[l]}</h3><pre><code>${x.esc(c)}</code></pre>`:`<p class="cx-cost">The code of this way is there in JavaScript and Python. Choose one of them above the editor to see it.</p>`}</div>`;}).join('')}<button class="btn" data-way="${i}"${w.best?'':' data-nojava'}>Put this in the editor</button></details>`).join('')}`;
}
function codePageHTML(x,p,M){
  const i=PROBS.indexOf(p),prev=PROBS[i-1],next=PROBS[i+1],grp=PR_GROUPS.find(g=>g[0]===p.g);
  const les=(p.les||[]).map(id=>prLes(M,id)).filter(Boolean);
  const ex=(p.tests||[]).filter(t=>t.ex).concat((p.types||[]).filter(t=>t.ex));
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H('practice-problems')}">Coding problems</a><span>/</span><span>${x.esc(grp[1])}</span></nav><h1>${x.esc(p.t)}</h1>${prMeta(p)}</header>
  <div class="cx" data-pr="${p.id}"><div class="cx-q"><div class="prose">${p.q}${p.alt?`<p class="cx-two">Solve it in ${prAnd([p,p.alt,...(p.jv?[jvLang(p)]:[])].map(v=>`${PR_LANG[v.lang]} (<code>${v.fn}</code>)`),'or')}. Choose the language above the editor.</p>`:''}</div>
  ${pvHTML(x,p)}
  ${p.lang==='sql'?`<details class="cx-db"><summary>Tables and sample data</summary><pre><code>${x.esc(p.db)}</code></pre></details>`:''}
  ${ex.length?`<h2 class="lh">Example tests</h2><ul class="cx-ex">${ex.map(t=>`<li>${x.esc(t.n)}</li>`).join('')}</ul>`:''}</div>
  <div class="cx-help"><h2 class="lh">Hints</h2><div class="cx-hints">${p.hints.map((h,k)=>`<details class="cx-hint"><summary>Hint ${k+1}</summary><p>${x.esc(h)}</p></details>`).join('')}</div>
  <h2 class="lh">${p.ways?'Solutions':'Solution'}</h2><details class="cx-sol"><summary>Show ${p.ways?p.ways.length+' ways to solve it':'the solution'}</summary><p class="cx-lock" hidden>Submit your code once to open the solution. You learn more from a try that fails than from reading the answer first.</p><div class="cx-solb">${p.ways?waysHTML(x,p):p.alt?[p,p.alt].map(v=>`<div data-sl="${v.lang}"><h3>${PR_LANG[v.lang]}</h3><pre><code>${x.esc(v.sol)}</code></pre></div>`).join(''):`<pre><code>${x.esc(p.sol)}</code></pre>`}${p.ways?'':`<div class="prose">${p.why}</div>`}</div></details>
  ${les.length?`<p class="cx-les">Revise the idea: ${les.map(s=>`<a href="${x.H(s.id)}">${x.esc(s.h)}</a>`).join(', ')}</p>`:''}</div>
  <div class="cx-ed" id="cx-ed"><div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">${PR_EXT[p.lang]}</span></div><pre class="cx-start"><code>${x.esc(p.start)}</code></pre></div><p class="viz-s">The code editor and tests load with JavaScript.</p></div></div></div>
  <nav class="pnav" aria-label="Problem navigation">${prev?`<a href="${x.H(prRoute(prev))}"><span>Previous problem</span><b>${x.esc(prev.t)}</b></a>`:`<a href="${x.H('practice-problems')}"><span>Back to</span><b>All coding problems</b></a>`}${next?`<a href="${x.H(prRoute(next))}"><span>Next problem</span><b>${x.esc(next.t)}</b></a>`:`<a href="${x.H('practice-problems')}"><span>Back to</span><b>All coding problems</b></a>`}</nav>`;
}
