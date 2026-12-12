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
