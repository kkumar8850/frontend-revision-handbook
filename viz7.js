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
// Lanes on a time axis: which piece of work runs, and which one waits. A state is {rows:[[name,[[from,to,kind]]]],end,cap}.
// kind is run, io or wait. names holds the long and the short text for the legend of each kind.
function lanesViz(b,S,max,step,names){
  const run='var(--acc)',ks=Object.keys(names),nr=Math.max(...S.map(s=>s.rows.length));
  const fill={run,io:'color-mix(in srgb, var(--ok) 30%, var(--panel))',wait:'transparent'};
  stepPlayer(b,{h:106+nr*52,states:S,render:(svg,s,d,W)=>{
    const x0=Math.max(34,16+9*Math.max(...S.flatMap(s=>s.rows.map(r=>r[0].length)))),X=t=>x0+t/max*(W-x0-12),Y=i=>26+i*52;
    svg.selectAll('text.r').data(s.rows).join('text').attr('class','r').attr('x',8).attr('y',(r,i)=>Y(i)+24).attr('font-weight',700).attr('font-size',15).attr('fill','var(--ink)').text(r=>r[0]);
    const seg=s.rows.flatMap((r,i)=>r[1].map((g,j)=>({i,j,g})));
    svg.selectAll('rect.g').data(seg,q=>q.i+'-'+q.j).join(en=>en.append('rect').attr('class','g').attr('height',36).attr('rx',5).attr('x',q=>X(q.g[0])).attr('width',0)).attr('y',q=>Y(q.i)).transition().duration(d).attr('x',q=>X(q.g[0])+1).attr('width',q=>Math.max(2,X(q.g[1])-X(q.g[0])-2)).attr('fill',q=>fill[q.g[2]]).attr('stroke',q=>q.g[2]==='run'?run:q.g[2]==='io'?'var(--ok)':'var(--line2)').attr('stroke-dasharray',q=>q.g[2]==='wait'?'4 4':null);
    const y=32+nr*52;
    svg.selectAll('line.ax').data([0]).join('line').attr('class','ax').attr('x1',x0).attr('x2',W-12).attr('y1',y).attr('y2',y).attr('stroke','var(--line2)');
    svg.selectAll('text.tk').data(d3.range(0,max,step)).join('text').attr('class','tk').attr('x',X).attr('y',y+17).attr('text-anchor',t=>t?'middle':'start').attr('font-size',12).attr('fill','var(--mute)').text(t=>+t.toFixed(1)+' s');
    svg.selectAll('line.end').data([s.end]).join('line').attr('class','end').attr('y1',18).attr('y2',y).attr('stroke','var(--ink)').attr('stroke-width',2).transition().duration(d).attr('x1',X).attr('x2',X);
    const lw=W<430?(W-12)/ks.length:150,lg=svg.selectAll('g.lg').data(ks).join(en=>{const g=en.append('g').attr('class','lg');g.append('rect').attr('width',12).attr('height',12).attr('rx',3);g.append('text').attr('x',17).attr('y',10.5).attr('font-size',W<430?11:12.5).attr('fill','var(--mute)');return g;});
    lg.attr('transform',(k,i)=>`translate(${8+i*lw},${y+36})`);lg.select('rect').attr('fill',k=>fill[k]).attr('stroke',k=>k==='run'?run:k==='io'?'var(--ok)':'var(--line2)').attr('stroke-dasharray',k=>k==='wait'?'3 2':null);lg.select('text').text(k=>names[k][W<430?1:0]);
  }});
}
VIZ.pygil=el=>{
  const b=hd(el,'Animated: who holds the GIL','Two pieces of work, A and B. Each needs 4 seconds. Where does the time go?');
  const R=(a,z)=>[a,z,'run'],W_=(a,z)=>[a,z,'io'],Q=(a,z)=>[a,z,'wait'];
  const S=[
    {rows:[['A',[R(0,4)]],['B',[Q(0,4),R(4,8)]]],end:8,cap:'<b>One thread, calculations.</b> A runs, then B. Together they take 8 seconds.'},
    {rows:[['A',[R(0,1),Q(1,2),R(2,3),Q(3,4),R(4,5),Q(5,6),R(6,7)]],['B',[Q(0,1),R(1,2),Q(2,3),R(3,4),Q(4,5),R(5,6),Q(6,7),R(7,8)]]],end:8,cap:'<b>Two threads, calculations.</b> Only the thread with the GIL runs, so they take turns. Still 8 seconds, plus a little for switching.'},
    {rows:[['A',[R(0,.4),W_(.4,3.6),R(3.6,4)]],['B',[Q(0,.4),R(.4,.8),W_(.8,4),R(4,4.4)]]],end:4.4,cap:'<b>Two threads, waiting for the network.</b> A thread gives up the GIL while it waits. Both waits overlap: about 4 seconds.'},
    {rows:[['A',[R(0,4)]],['B',[R(0,4)]]],end:4,cap:'<b>Two processes, calculations.</b> Each has its own interpreter and its own GIL. 4 seconds on two cores.'},
    {rows:[['A',[R(0,4)]],['B',[R(0,4)]]],end:4,cap:'<b>The free-threaded build.</b> There’s no GIL, so two threads calculate at the same time. Your own locks matter more than ever.'}];
  lanesViz(b,S,8.4,2,{run:['runs Python','runs'],io:['waits for I/O','waits for I/O'],wait:['waits for the GIL','waits for GIL']});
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
