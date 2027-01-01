// Visuals for the DSA lessons. They all use one drawing: rows of boxes, with labels above a row and pointers below it.
// A state is {rows:[{l:label, c:[[value, look]], p:{index:'name'}}], cap}. Looks: on (in play), cur (looked at now),
// ok (finished or found), dim (ruled out), gap (an empty space between groups).
// Every state is worked out by running the real algorithm, so the picture can't disagree with the code.
function rowsViz(el,title,sub,states){
  const b=hd(el,title,sub),nr=Math.max(...states.map(s=>s.rows.length)),RH=96;
  const F={on:'color-mix(in srgb, var(--acc) 18%, var(--panel))',cur:'color-mix(in srgb, var(--c3) 20%, var(--panel))',ok:'color-mix(in srgb, var(--ok) 22%, var(--panel))'},S={on:'var(--acc)',cur:'var(--c3)',ok:'var(--ok)'};
  stepPlayer(b,{h:nr*RH+6,states,dur:350,render:(svg,s,d,W)=>{
    const n=Math.max(...states.flatMap(x=>x.rows.map(r=>r.c.reduce((t,c)=>t+(c[1]==='gap'?.35:1),0)))),w=Math.min(56,(W-10)/n);
    const boxes=[],labels=[],ptrs=[];
    s.rows.forEach((r,i)=>{const tot=r.c.reduce((t,c)=>t+(c[1]==='gap'?.35:1),0)*w;let x=(W-tot)/2;const x0=x,y=i*RH+24;
      if(r.l)labels.push({k:'l'+i,x:Math.max(4,x0),y:y-8,t:r.l});
      r.c.forEach((c,j)=>{if(c[1]==='gap'){x+=.35*w;return;}boxes.push({k:i+'-'+j,x,y,v:c[0],f:c[1]||''});if(r.p&&r.p[j]!=null)ptrs.push({k:'p'+i+'-'+j,x:x+w/2,y:y+59,t:r.p[j]});x+=w;});});
    const g=svg.selectAll('g.c').data(boxes,q=>q.k).join(e=>{const q=e.append('g').attr('class','c').attr('transform',z=>`translate(${z.x},${z.y})`);q.append('rect').attr('height',42).attr('rx',7);q.append('text').attr('y',27).attr('text-anchor','middle').attr('font-weight',700).style('font-family','JetBrains Mono,monospace');return q;});
    g.transition().duration(d).attr('transform',z=>`translate(${z.x},${z.y})`).attr('opacity',z=>z.f==='dim'?.35:1);
    g.select('rect').attr('x',2).attr('width',Math.max(4,w-4)).attr('fill',z=>F[z.f]||'var(--panel)').attr('stroke',z=>S[z.f]||'var(--line2)').attr('stroke-width',z=>z.f==='cur'?2.6:1.5);
    g.select('text').attr('x',w/2).attr('fill','var(--ink)').attr('font-size',z=>Math.min(17,w*.92/Math.max(2,String(z.v).length)*1.35)).text(z=>z.v);
    svg.selectAll('text.lb').data(labels,q=>q.k).join('text').attr('class','lb').attr('x',z=>z.x).attr('y',z=>z.y).attr('font-size',13).attr('font-weight',600).attr('fill','var(--mute)').text(z=>z.t);
    svg.selectAll('text.pt').data(ptrs,q=>q.k).join('text').attr('class','pt').attr('text-anchor','middle').attr('x',z=>z.x).attr('y',z=>z.y).attr('font-size',13).attr('font-weight',700).attr('fill','var(--acc)').text(z=>'↑ '+z.t);
  }});
}
// Joins pointer names that share an index: lo and mid on one box become "lo, mid".
const ptrAt=(o)=>{const p={};for(const k in o)if(o[k]!=null&&o[k]>=0)p[o[k]]=(p[o[k]]?p[o[k]]+', ':'')+k;return p;};

VIZ.recursion=el=>{
  const st=[],stack=[],a=[4,2,3],add=(cap,l)=>st.push({rows:[{l:'Input',c:a.map((v,i)=>[v,i<l?'on':''])},{l:'Call stack, newest on the right',c:stack.length?stack.map((x,i)=>[x[0],x[1]||(i===stack.length-1?'cur':'on')]):[['empty','dim']]}],cap});
  add('We want <code>sum([4, 2, 3])</code>. Each call handles one item and waits for the rest.',0);
  const go=i=>{stack.push(['i='+i]);if(i===a.length){add('The list is empty: the <b>base case</b>. It returns 0 without another call.',i);stack.pop();return 0;}
    add(`Call with i = ${i}. It needs the sum of the rest before it can add ${a[i]}, so it waits.`,i+1);const r=go(i+1),v=a[i]+r;stack[stack.length-1]=['='+v,'ok'];add(`The call with i = ${i} gets ${r} back and returns ${a[i]} + ${r} = <b>${v}</b>.`,i+1);stack.pop();return v;};
  const v=go(0);add(`All calls are done and the stack is empty. The answer is <b>${v}</b>. The stack was ${a.length+1} calls deep, so the space is O(n).`,a.length);
  rowsViz(el,'Animated: the call stack','Calls pile up until the base case. Then the answers come back in reverse order.',st);
};
VIZ.backtrack=el=>{
  const a=[1,2,3],path=[],out=[],st=[];
  const add=(cap,cur,look)=>st.push({rows:[{l:'nums',c:a.map((v,i)=>[v,i===cur?'cur':path.includes(v)?'on':'']),p:cur!=null?{[cur]:'i'}:{}},{l:'path',c:path.length?path.map((v,i)=>[v,look&&i===path.length-1?look:'on']):[['empty','dim']]},{l:'Saved so far',c:out.map((s,i)=>[s,i===out.length-1&&look==='ok'?'ok':''])}],cap});
  const save=()=>out.push(path.length?path.join(''):'[ ]');
  save();add('We want every subset of 1, 2 and 3. The empty path is the first one, so <b>save a copy</b>.',null,'ok');
  const go=s=>{for(let i=s;i<a.length;i++){path.push(a[i]);save();add(`<b>Choose</b> ${a[i]} and save [${path.join(', ')}]. Now explore only the items after ${a[i]}.`,i,'ok');go(i+1);
    path.pop();add(i===a.length-1?`Nothing comes after ${a[i]}. <b>Undo</b>: take ${a[i]} off and go back one level.`:`Everything that starts with [${[...path,a[i]].join(', ')}] is done. <b>Undo</b> ${a[i]}, and try the next item in its place.`,i);}};
  go(0);add(`All choices are used up. ${out.length} subsets, which is 2³: every number is either in or out.`,null);
  rowsViz(el,'Animated: choose, explore, undo','One path that grows and shrinks. A copy is saved at every step.',st);
};
VIZ.greedy=el=>{
  const st=[],add=(a,cap,i,reach,end)=>st.push({rows:[{l:'Longest jump from each index',c:a.map((v,j)=>[v,j===i?(end||'cur'):j<=reach?'on':'']),p:i!=null?{[i]:'i'}:{}},{l:'Furthest index so far',c:[[reach,end||'on']]}],cap});
  const run=a=>{let reach=0;
    for(let i=0;i<a.length;i++){
      if(i>reach){add(a,`Index ${i} is beyond the furthest index, ${reach}. No earlier position gets here, so the answer is <b>false</b>.`,i,reach);return;}
      const r=Math.max(reach,i+a[i]),up=r>reach;reach=r;
      if(i===a.length-1){add(a,`Index ${i} is the last one, and we can stand on it. The answer is <b>true</b>, after one pass: O(n) time and one number of memory.`,i,Math.min(reach,i),'ok');return;}
      add(a,up?`From index ${i} we get to ${i} + ${a[i]} = <b>${i+a[i]}</b>. That's further than before.`:`Index ${i}: ${i} + ${a[i]} = ${i+a[i]}. That's no further than ${reach}, so nothing changes.`,i,reach);}};
  const A=[2,3,1,1,4],B=[3,2,1,0,4];
  add(A,'Can we get from index 0 to the last index? We keep only one number: the <b>furthest index</b> we can reach. The coloured boxes are within reach.',null,0);run(A);
  add(B,'Now a list with a trap.',null,0);run(B);
  rowsViz(el,'Animated: jump game','One number is enough. No path is ever stored.',st);
};
VIZ.bits=el=>{
  const nums=[5,3,5,6,3],bin=n=>n.toString(2).padStart(3,'0').split(''),st=[];let x=0;
  const add=(cap,i,n,old)=>{const b=bin(x);st.push({rows:[{l:'nums',c:nums.map((v,j)=>[v,j===i?'cur':j<(i==null?(n===null?99:0):i)?'on':'']),p:i!=null?{[i]:'i'}:{}},{l:n==null?'This number in binary':`${n} in binary`,c:(n==null?['-','-','-']:bin(n)).map(v=>[v,v==='1'?'cur':n==null?'dim':''])},{l:`x = ${x}`,c:b.map((v,j)=>[v,old&&old[j]!==v?'ok':v==='1'?'on':''])}],cap});};
  add('Every number has a partner, except one. We start with x = 0 and XOR each number into it. A 1 bit works like a button: it <b>flips</b> the bit below it.',null);
  const seen={};
  nums.forEach((n,i)=>{const o=x,old=bin(x);x^=n;const again=seen[n];seen[n]=1;
    add(`${o} ^ ${n} = <b>${x}</b>. `+(again?`This is the second ${n}. It flips the same bits back, so both ${n}s are gone.`:`The 1 bits of ${n} flip the bits of x. Green bits have changed.`),i,n,old);});
  add(`All pairs have cancelled out, and the order didn't matter. The single number is <b>${x}</b>, found with one variable.`,null,null);
  rowsViz(el,'Animated: XOR removes pairs','Each 1 bit flips a switch. Flip it twice, and nothing has happened.',st);
};
VIZ.hashcount=el=>{
  const a=[8,3,5,11,6],T=9,seen=[],st=[];const row=(i,f)=>({l:'nums, target = '+T,c:a.map((v,j)=>[v,f&&f.includes(j)?'ok':j===i?'cur':j<i?'on':'']),p:i<a.length?{[i]:'i'}:{}}),map=k=>({l:'Map: value → index',c:seen.length?seen.map(([v,j])=>[v+'→'+j,v===k?'ok':'on']):[['empty','dim']]});
  st.push({rows:[row(-1),map()],cap:`Which two numbers add up to ${T}? The map remembers what we've seen.`});
  for(let i=0;i<a.length;i++){const need=T-a[i],hit=seen.find(x=>x[0]===need);
    if(hit){st.push({rows:[row(i,[hit[1],i]),map(need)],cap:`${a[i]} needs ${need}, and ${need} is in the map at index ${hit[1]}. The answer is <b>[${hit[1]}, ${i}]</b>, after one pass.`});break;}
    st.push({rows:[row(i),map()],cap:`${a[i]} needs ${T} − ${a[i]} = ${need}. That isn't in the map.`});seen.push([a[i],i]);st.push({rows:[row(i),map()],cap:`Store ${a[i]} with its index, so that a later number can find it.`});}
  rowsViz(el,'Animated: two sum with a hash map','Each number asks the map for its partner, and is then stored.',st);
};
VIZ.twoptr=el=>{
  const a=[1,3,4,6,8,11],T=10,st=[];let l=0,r=a.length-1;
  const add=(cap,f)=>st.push({rows:[{l:'Sorted array, target = '+T,c:a.map((v,i)=>[v,i<l||i>r?'dim':i===l||i===r?(f||'cur'):'']),p:ptrAt({l,r})}],cap});
  add('One pointer at each end. Their sum tells us which one has to move.');
  while(l<r){const s=a[l]+a[r];if(s===T){add(`${a[l]} + ${a[r]} = ${T}. <b>Found.</b> Each step ruled out one number, so this is O(n).`,'ok');break;}
    if(s<T){add(`${a[l]} + ${a[r]} = ${s}, too small. Even the largest number left isn't enough for ${a[l]}, so ${a[l]} is out.`);l++;}else{add(`${a[l]} + ${a[r]} = ${s}, too large. Even the smallest number left is too much for ${a[r]}, so ${a[r]} is out.`);r--;}}
  rowsViz(el,'Animated: a pair in a sorted array','Two pointers move towards each other and never go back.',st);
};
VIZ.prefix=el=>{
  const a=[3,4,-7,1,3,3],pre=[0],st=[];const A=f=>({l:'a',c:a.map((v,i)=>[v,f(i)])}),P=f=>({l:'pre: the sum of everything before this position',c:pre.map((v,i)=>[v,f(i)])});
  st.push({rows:[A(()=>''),P(()=>'on')],cap:'Start with 0: the sum of no items.'});
  a.forEach((x,i)=>{pre.push(pre[i]+x);st.push({rows:[A(j=>j===i?'cur':j<i?'on':''),P(j=>j===i+1?'cur':'on')],cap:`${pre[i]} + ${x<0?'('+x+')':x} = ${pre[i+1]}. That's the sum of the first ${i+1} items.`});});
  st.push({rows:[A(j=>j>=3&&j<=5?'ok':''),P(j=>j===3||j===6?'ok':'')],cap:`The sum from index 3 to 5 is pre[6] − pre[3] = ${pre[6]} − ${pre[3]} = <b>${pre[6]-pre[3]}</b>. One subtraction, however long the range is.`});
  rowsViz(el,'Animated: prefix sums','Built in one pass. After that, any range sum is one subtraction.',st);
};
VIZ.inplace=el=>{
  const a=[0,4,0,7,2],st=[];let w=0;const add=(r,cap,c)=>st.push({rows:[{l:'nums',c:a.map((v,i)=>[v,c==='end'?(i<w?'ok':'dim'):i<w?'ok':i===r?'cur':'']),p:ptrAt({write:w<a.length?w:null,read:r})}],cap});
  add(0,'<code>read</code> looks at every item. <code>write</code> marks the next place for a non-zero number.');
  for(let r=0;r<a.length;r++){if(a[r]===0){add(r,'It\'s a 0, so only <code>read</code> moves on.');continue;}const v=a[r];[a[w],a[r]]=[a[r],a[w]];const at=w;w++;add(r,`${v} isn't 0. Swap it to index ${at}, and move <code>write</code> on. Everything before <code>write</code> is finished.`);}
  add(null,'Done in one pass, with no second array. The zeroes ended up at the back by themselves.','end');
  rowsViz(el,'Animated: move zeroes in place','The green part is finished. That stays true after every step.',st);
};
VIZ.binsearch=el=>{
  const a=[1,3,3,3,7,9,12],x=3,st=[];let lo=0,hi=a.length,mid=null;
  const add=(cap,done)=>st.push({rows:[{l:'Find the first item >= '+x,c:a.map((v,i)=>[v,done?(i===lo?'ok':'dim'):i===mid?'cur':i>=lo&&i<hi?'on':'dim']),p:ptrAt(done?{answer:lo}:{lo,mid,hi:hi<a.length?hi:null})}],cap});
  add('The items answer the question "is it at least 3?" with no, yes, yes, yes… We want the first yes.');
  while(lo<hi){mid=(lo+hi)>>1;const y=a[mid]>=x;add(y?`a[${mid}] is ${a[mid]}: <b>yes</b>. It could be the first one, so keep it: hi = ${mid}.`:`a[${mid}] is ${a[mid]}: <b>no</b>. The answer is further right: lo = ${mid+1}.`);if(y)hi=mid;else lo=mid+1;}
  mid=null;add(`lo and hi meet at index <b>${lo}</b>. A plain search could have stopped at any of the three 3s.`,true);
  rowsViz(el,'Animated: binary search for a boundary','Half of the range disappears at every step.',st);
};
VIZ.answersearch=el=>{
  const p=[3,6,7,11],H=8,st=[],hrs=s=>p.reduce((t,x)=>t+Math.ceil(x/s),0);let lo=1,hi=11,mid=null;const known={};
  const add=(cap,done)=>st.push({rows:[{l:'Possible speeds, in pages an hour',c:Array.from({length:11},(_,i)=>i+1).map(s=>[s,done?(s===lo?'ok':'dim'):s===mid?'cur':s>=lo&&s<=hi?'on':'dim']),p:ptrAt(done?{answer:lo-1}:{lo:lo-1,mid:mid?mid-1:null,hi:hi-1})},{l:`Hours for the piles [${p}], ${H} allowed`,c:Array.from({length:11},(_,i)=>i+1).map(s=>[known[s]||'?',known[s]?(known[s]<=H?'ok':'dim'):''])}],cap});
  add('There\'s no array to search. We search the possible answers, from 1 to the largest pile.');
  while(lo<hi){mid=(lo+hi)>>1;const h=hrs(mid);known[mid]=h;add(h<=H?`At speed ${mid} it takes ${h} hours. <b>That works</b>, and so does every higher speed. Try lower: hi = ${mid}.`:`At speed ${mid} it takes ${h} hours. <b>Too slow</b>, and every lower speed is too. lo = ${mid+1}.`);if(h<=H)hi=mid;else lo=mid+1;}
  mid=null;known[lo]=hrs(lo);add(`The smallest speed that works is <b>${lo}</b>, after checking only a few of the 11 speeds.`,true);
  rowsViz(el,'Animated: binary search on the answer','Each check rules out half of the speeds.',st);
};
VIZ.mergesort=el=>{
  const L0=[5,2,8,1,9,3,7,4],st=[];const row=(gs,f,l)=>({l,c:gs.flatMap((g,i)=>(i?[['','gap']]:[]).concat(g.map(v=>[v,typeof f==='function'?f(i):f])))});
  const split=[[L0]];while(split[split.length-1][0].length>1)split.push(split[split.length-1].flatMap(g=>[g.slice(0,g.length/2),g.slice(g.length/2)]));
  split.forEach((gs,k)=>st.push({rows:[row(gs,k===split.length-1?'ok':'on',k?`Split ${k} time${k>1?'s':''}`:'The input')],cap:k===0?'Eight numbers. Halve them until nothing is left to sort.':k===split.length-1?`Single items are already sorted. Eight items took ${k} levels, which is log₂ 8.`:'Cut each part in half.'}));
  let cur=split[split.length-1];const mg=(a,b)=>{const o=[];let i=0,j=0;while(i<a.length&&j<b.length)o.push(a[i]<=b[j]?a[i++]:b[j++]);return o.concat(a.slice(i),b.slice(j));};
  while(cur.length>1){const nx=[];for(let i=0;i<cur.length;i+=2)nx.push(mg(cur[i],cur[i+1]));st.push({rows:[row(cur,'on','Sorted parts'),row(nx,'ok','After merging pairs')],cap:nx.length>1?`Merge neighbours: always take the smaller front item. This level touches all ${L0.length} numbers once.`:`One last merge, and everything is sorted. log n levels with n steps each: <b>O(n log n)</b>.`});cur=nx;}
  rowsViz(el,'Animated: merge sort','Split down to single items, then merge sorted parts.',st);
};
VIZ.partition=el=>{
  const a=[7,2,9,4,8,5],st=[],hi=a.length-1,pv=a[hi];let w=0;const add=(i,cap,done)=>st.push({rows:[{l:'Pivot: '+pv,c:a.map((v,j)=>[v,done?(j===w?'ok':''):j===hi?'ok':j===i?'cur':j<w?'on':'']),p:ptrAt(done?{pivot:w}:{write:w,i,pivot:hi})}],cap});
  add(null,`The last item, ${pv}, is the pivot here. Real code picks one at random and moves it to the end.`);
  for(let i=0;i<hi;i++){const v=a[i];if(v<pv){[a[i],a[w]]=[a[w],a[i]];const at=w;w++;add(i,`${v} is smaller than ${pv}: swap it to index ${at}, and move <code>write</code> on.`);}else add(i,`${v} isn't smaller than ${pv}. Leave it.`);}
  [a[w],a[hi]]=[a[hi],a[w]];add(null,`Put the pivot at <code>write</code>. ${pv} is now at index <b>${w}</b>, its final place: smaller numbers on the left, larger ones on the right.`,true);
  add(null,`Quick sort now repeats this on <b>both</b> sides. Quickselect only continues on the side that holds the position it wants.`,true);
  rowsViz(el,'Animated: partition around a pivot','One pass puts the pivot in its final place.',st);
};

// A second drawing for trees, graphs, linked lists and grids: boxes placed anywhere, with lines between them.
// A state is {n:{key:[x, y, value, look]}, e:[[from, to, look]], l:[[x, y, text]], cap}. x is 0 to 100 (share of
// the width, the box centre), y is in pixels from the top (the box top). Looks are the same as rowsViz: on, cur, ok, dim.
// Lines take ok, cur or dim, plus arrow for an arrowhead at "to" (combine them: 'ok arrow'). Labels in l are small captions.
function nodesViz(el,title,sub,states,h){
  const b=hd(el,title,sub),BW=44,BH=38;
  const F={on:'color-mix(in srgb, var(--acc) 18%, var(--panel))',cur:'color-mix(in srgb, var(--c3) 20%, var(--panel))',ok:'color-mix(in srgb, var(--ok) 22%, var(--panel))'},S={on:'var(--acc)',cur:'var(--c3)',ok:'var(--ok)'};
  stepPlayer(b,{h:h||(Math.max(...states.flatMap(s=>Object.values(s.n).map(v=>v[1])))+BH+14),states,dur:350,render:(svg,s,d,W)=>{
    const w=Math.min(BW,W/12),px=x=>Math.max(w/2+2,Math.min(W-w/2-2,x/100*W));
    if(svg.select('defs').empty()){const m=svg.append('defs').append('marker').attr('id','nv-arr').attr('viewBox','0 0 10 10').attr('refX',9).attr('refY',5).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto-start-reverse');m.append('path').attr('d','M0 0 L10 5 L0 10 z').attr('fill','var(--mute)');}
    const at=k=>s.n[k]?[px(s.n[k][0]),s.n[k][1]+BH/2]:[0,0];
    const lines=(s.e||[]).map(([a,c,f])=>{const [x1,y1]=at(a),[x2,y2]=at(c),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,
      cut=(ux,uy)=>Math.min(Math.abs(ux)>1e-6?(w/2)/Math.abs(ux):1e9,Math.abs(uy)>1e-6?(BH/2)/Math.abs(uy):1e9)+2;const c1=cut(ux,uy),c2=cut(ux,uy);
      return{k:a+'>'+c,x1:x1+ux*c1,y1:y1+uy*c1,x2:x2-ux*c2,y2:y2-uy*c2,f:f||''};});
    svg.selectAll('line.e').data(lines,q=>q.k).join('line').attr('class','e').transition().duration(d)
      .attr('x1',q=>q.x1).attr('y1',q=>q.y1).attr('x2',q=>q.x2).attr('y2',q=>q.y2)
      .attr('stroke',q=>/ok/.test(q.f)?'var(--ok)':/cur/.test(q.f)?'var(--c3)':'var(--mute)').attr('stroke-width',q=>/ok|cur/.test(q.f)?2.6:1.6).attr('opacity',q=>/dim/.test(q.f)?.3:1);
    svg.selectAll('line.e').attr('marker-end',q=>/arrow/.test(q.f)?'url(#nv-arr)':null);
    const boxes=Object.entries(s.n).map(([k,v])=>({k,x:px(v[0])-w/2,y:v[1],v:v[2],f:v[3]||''}));
    const g=svg.selectAll('g.n').data(boxes,q=>q.k).join(e=>{const q=e.append('g').attr('class','n').attr('transform',z=>`translate(${z.x},${z.y})`);q.append('rect').attr('height',BH).attr('rx',9);q.append('text').attr('y',25).attr('text-anchor','middle').attr('font-weight',700).style('font-family','JetBrains Mono,monospace');return q;});
    g.transition().duration(d).attr('transform',z=>`translate(${z.x},${z.y})`).attr('opacity',z=>z.f==='dim'?.35:1);
    g.select('rect').attr('width',w).attr('fill',z=>F[z.f]||'var(--panel)').attr('stroke',z=>S[z.f]||'var(--line2)').attr('stroke-width',z=>z.f==='cur'?2.6:1.5);
    g.select('text').attr('x',w/2).attr('fill','var(--ink)').attr('font-size',z=>Math.min(17,w*.92/Math.max(2,String(z.v).length)*1.35)).text(z=>z.v);
    svg.selectAll('text.nl').data((s.l||[]).map((q,i)=>({k:i,x:px(q[0]),y:q[1],t:q[2]})),q=>q.k).join('text').attr('class','nl').attr('text-anchor','middle').attr('x',z=>z.x).attr('y',z=>z.y).attr('font-size',13).attr('font-weight',600).attr('fill','var(--mute)').text(z=>z.t);
  }});
}

// ---------- trees ----------
VIZ.treedfs=el=>{
  // A BST, so that the inorder row comes out sorted.
  const T={v:4,l:{v:2,l:{v:1},r:{v:3}},r:{v:6,l:{v:5},r:{v:7}}};
  const pos={4:[50,10],2:[25,70],6:[75,70],1:[12.5,130],3:[37.5,130],5:[62.5,130],7:[87.5,130]};
  const look={},edges=[],pre=[],ino=[],post=[],st=[];
  (function walk(n){for(const c of [n.l,n.r])if(c){edges.push([n.v,c.v]);walk(c);}})(T);
  const add=cap=>st.push({n:Object.fromEntries(Object.entries(pos).map(([v,[x,y]])=>['n'+v,[x,y,v,look[v]||'']])),
    e:edges.map(([a,b])=>['n'+a,'n'+b,look[b]==='ok'?'ok':look[b]?'cur':'']),
    l:[[50,196,'preorder:  '+pre.join(' ')],[50,216,'inorder:  '+ino.join(' ')],[50,236,'postorder:  '+post.join(' ')]],cap});
  const go=(n,parent,side)=>{
    if(parent)look[parent.v]='on';look[n.v]='cur';pre.push(n.v);
    let cap=parent?`Enter <b>${n.v}</b>: preorder writes it as soon as it arrives.`:`Start at the root, <b>${n.v}</b>. Preorder writes a node as soon as it arrives.`;
    if(!n.l){ino.push(n.v);cap+=` It has no left child, so inorder writes it too.`;}else cap+=' Next, go left.';
    add(cap);
    if(n.l)go(n.l,n,'l');
    if(n.r)go(n.r,n,'r');
    post.push(n.v);look[n.v]='ok';
    cap=n.l||n.r?`Both sides of <b>${n.v}</b> are done, so postorder writes it.`:`<b>${n.v}</b> has nothing left to visit, so postorder writes it.`;
    if(parent){look[parent.v]='cur';if(side==='l'){ino.push(parent.v);cap+=` Back at ${parent.v}: its left side is finished, so inorder writes ${parent.v}.`;}else cap+=` Back up to ${parent.v}.`;}
    else cap+=` Every node was visited once: <b>O(n)</b> time, and O(h) stack space. Inorder on this BST is sorted.`;
    add(cap);
  };
  go(T,null,null);
  nodesViz(el,'Animated: preorder, inorder and postorder','One walk, three moments: on the way in, between the children, on the way out.',st,248);
};
VIZ.trie=el=>{
  // c-a-(r,t) and d-o-g; an asterisk marks the end of a word.
  const pos={'':[50,10],c:[30,68],d:[74,68],ca:[30,126],do:[74,126],car:[14,184],cat:[46,184],dog:[74,184]};
  const have=new Set(['']),end=new Set(),st=[];
  const add=(cap,path,f)=>{const on=new Set();if(path!=null)for(let i=0;i<=path.length;i++)on.add(path.slice(0,i));
    const ks=[...have];st.push({n:Object.fromEntries(ks.map(k=>['n'+k,[...pos[k],k===''?'root':k[k.length-1]+(end.has(k)?'*':''),k===path?(f||'cur'):on.has(k)&&k!==''?'on':'']])),
      e:ks.filter(k=>k).map(k=>['n'+k.slice(0,-1),'n'+k,on.has(k)?(f==='ok'?'ok':'cur'):'']),l:[[50,252,'words: '+([...end].join(', ')||'none yet')]],cap});};
  add('An empty trie is only a root. Each step down will be one letter. We add <b>car</b>, <b>cat</b> and <b>dog</b>.',null);
  for(const w of ['car','cat','dog']){const from=[...have].filter(k=>k&&w.startsWith(k)).sort((a,b)=>b.length-a.length)[0];
    if(from)add(`Add <b>${w}</b>. The path ${from.split('').join(', ')} is already there, so we walk it and create nothing.`,from);
    for(let i=(from||'').length+1;i<=w.length;i++){const k=w.slice(0,i);have.add(k);if(i<w.length)add(`${i===1?`Add <b>${w}</b>. `:''}There's no child ${w[i-1]}, so create one.`,k);}
    end.add(w);add(`The last letter, ${w[w.length-1]}, gets a mark (*): a word <b>ends here</b>.`,w,'ok');}
  add('search("ca"): the path exists, but there is no mark at the a. So "ca" is <b>not a word</b>: false.','ca');
  add('startsWith("ca"): here it\'s enough that the path exists: <b>true</b>. Everything below this node starts with "ca".','ca','ok');
  add('search("cow"): after c there is no child o. We stop after one letter: <b>false</b>. The number of stored words never mattered.','c');
  nodesViz(el,'Animated: a trie of three words','Words with the same beginning share a path.',st,264);
};
VIZ.treebfs=el=>{
  const T={v:1,l:{v:2,l:{v:4},r:{v:5}},r:{v:3,r:{v:6}}};
  const pos={1:[50,10],2:[25,70],3:[75,70],4:[12.5,130],5:[37.5,130],6:[87.5,130]};
  const look={},edges=[],levels=[],st=[];let queue=[T],front=null;
  (function walk(n){for(const c of [n.l,n.r])if(c){edges.push([n.v,c.v]);walk(c);}})(T);
  const add=cap=>{const n=Object.fromEntries(Object.entries(pos).map(([v,[x,y]])=>['t'+v,[x,y,v,look[v]||'']]));
    if(queue.length)queue.forEach((q,i)=>{n['q'+q.v]=[35+i*10,196,q.v,i===0&&front?'cur':'on'];});else n.qe=[50,196,'empty','dim'];
    st.push({n,e:edges.map(([a,b])=>['t'+a,'t'+b,look[b]==='ok'?'ok':look[b]?'cur':'']),
      l:[[50,188,'queue, front on the left'],[50,256,'levels: '+(levels.length?levels.map(l=>'['+l.join(', ')+']').join(' '):'none yet')]],cap});};
  look[1]='on';add('Put the root in the queue. The queue gives nodes back in the order they arrived.');
  let depth=1;
  while(queue.length){
    const size=queue.length,level=[];front=1;
    add(`Level ${depth}: the queue holds <b>${size}</b> node${size>1?'s':''}. Exactly ${size>1?'those':'that one'} belong${size>1?'':'s'} to this level, so take ${size} and no more.`);
    for(let i=0;i<size;i++){
      const n=queue.shift(),kids=[n.l,n.r].filter(Boolean);level.push(n.v);
      kids.forEach(c=>{queue.push(c);look[c.v]='on';});look[n.v]='cur';front=null;
      let cap=`Take <b>${n.v}</b> from the front.`+(kids.length>1?` Its children ${kids.map(c=>c.v).join(' and ')} go to the back, for the next level.`:kids.length?` Its child ${kids[0].v} goes to the back, for the next level.`:' It has no children.');
      if(i===size-1){levels.push(level);cap+=` Level ${depth} is done: [${level.join(', ')}].`;}
      add(cap);look[n.v]='ok';
    }
    depth++;
  }
  add(`The queue is empty. Each node went in and out once: <b>O(n)</b> time, and O(w) space for the widest level.`);
  nodesViz(el,'Animated: level order with a queue','Count the queue, take that many, and their children wait for the next level.',st,266);
};

// ---------- graphs ----------
VIZ.gridbfs=el=>{
  // 4 × 6 grid: '#' is a wall, S the start, T the target. The states come from running the BFS below.
  const G=['S..#..','.#.#..','.#...#','...#.T'],R=G.length,C=G[0].length,st=[];
  const key=(r,c)=>'c'+r+'_'+c,dist=G.map(row=>[...row].map(()=>-1)),X=c=>12+c*15.2,Y=r=>26+r*46;
  let tr=0,tc=0;G.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='T'){tr=r;tc=c;}}));
  const add=(queue,front,cap)=>{const n={};
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const wall=G[r][c]==='#',d=dist[r][c],inQ=queue.some(([a,b])=>a===r&&b===c),isT=r===tr&&c===tc;
      n[key(r,c)]=[X(c),Y(r),wall?'#':d>=0?String(d):isT?'T':'',wall?'dim':front.some(([a,b])=>a===r&&b===c)?'cur':inQ?'on':d>=0?'ok':''];}
    const q=queue.slice(0,5).map(([a,b])=>`(${a},${b})`).join(' ')+(queue.length>5?' …':'');
    st.push({n,e:[],l:[[50,14,'queue: '+(queue.length?q:'empty')]],cap});};
  dist[0][0]=0;let queue=[[0,0]];
  add(queue,[],'Start at the top-left cell with distance 0. It goes into the queue and is <b>marked as visited at once</b>. Walls (#) are never entered.');
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];let level=0;
  while(queue.length){const next=[];
    for(const [r,c] of queue)for(const [dr,dc] of DIRS){const nr=r+dr,nc=c+dc;
      if(nr<0||nr>=R||nc<0||nc>=C||G[nr][nc]==='#'||dist[nr][nc]!==-1)continue;dist[nr][nc]=level+1;next.push([nr,nc]);}
    if(!next.length)break;level++;queue=next;
    const hit=next.some(([a,b])=>a===tr&&b===tc);
    add(queue,next,level===1?'Level 1: every open neighbour of the start gets distance <b>1</b> and joins the queue. The bounds check and the wall check come first.'
      :hit?`Level ${level}: the target is reached with distance <b>${level}</b>. BFS reaches cells in order of distance, so no shorter path exists.`
      :`Level ${level}: the cells taken from the queue push their unvisited neighbours, which get distance <b>${level}</b>.`);}
  add([],[],`The queue is empty: every reachable cell has its shortest distance, and the target is <b>${dist[tr][tc]}</b> steps away. Each cell entered the queue once, so it's O(rows × columns).`);
  nodesViz(el,'Animated: BFS on a grid','The search spreads one level at a time, like a ripple.',st);
};

VIZ.dijkstra=el=>{
  // An undirected weighted graph. The states come from running Dijkstra with a small sorted list as the heap.
  const P={A:[8,90],B:[34,30],C:[34,150],D:[64,30],E:[64,150],F:[92,90]},W=[['A','B',4],['A','C',2],['B','C',1],['B','D',5],['C','E',10],['D','E',2],['D','F',6],['E','F',3]];
  const adj={};for(const k in P)adj[k]=[];W.forEach(([a,b,w])=>{adj[a].push([b,w]);adj[b].push([a,w]);});
  const dist={},from={},done={},st=[];for(const k in P)dist[k]=Infinity;
  const add=(cur,hot,heap,cap)=>{const n={};
    for(const k in P)n[k]=[P[k][0],P[k][1],k+':'+(dist[k]===Infinity?'∞':dist[k]),k===cur?'cur':done[k]?'ok':dist[k]<Infinity?'on':''];
    const e=W.map(([a,b])=>[a,b,hot.includes(a+b)||hot.includes(b+a)?'cur':(from[b]===a&&done[b])||(from[a]===b&&done[a])?'ok':'']);
    const l=W.map(([a,b,w])=>{const up=P[a][0]===P[b][0];return[(P[a][0]+P[b][0])/2+(up?3:0),(P[a][1]+P[b][1])/2+(up?24:12),String(w)];});
    l.push([50,14,'heap: '+(heap.length?heap.map(([d,k])=>`(${d}, ${k})`).join(' '):'empty')]);
    st.push({n,e,l,cap});};
  dist.A=0;let heap=[[0,'A']];
  add(null,[],heap,'Every box shows <b>node:best distance</b>, and the numbers by the lines are the weights. Start at A with distance 0. Everything else is ∞.');
  while(heap.length){heap.sort((x,y)=>x[0]-y[0]);const [d,u]=heap.shift();
    if(d>dist[u]||done[u]){add(u,[],heap,`Pop (${d}, ${u}). ${u} is already finished at ${dist[u]}, so this old entry is <b>skipped</b>.`);continue;}
    done[u]=true;const better=[];
    for(const [v,w] of adj[u])if(!done[v]&&d+w<dist[v]){const was=dist[v];dist[v]=d+w;from[v]=u;heap.push([d+w,v]);better.push(`${v}: ${was===Infinity?'∞':was} → ${d+w}`);}
    heap.sort((x,y)=>x[0]-y[0]);
    add(u,better.map(s=>u+s[0]),heap,`Pop (${d}, ${u}): it's the closest unfinished node, so <b>${d} is final</b>. `+(better.length?'Relax its edges: '+better.join(', ')+'.':'None of its edges improves anything.'));}
  add(null,[],[],'The heap is empty. The green lines form the shortest-path tree from A. Each node was finalised once: O((V + E) log V) with a binary heap.');
  nodesViz(el,'Animated: Dijkstra\'s algorithm','Always take the closest unfinished node. Its distance is then final.',st);
};

VIZ.topo=el=>{
  // A DAG of 6 nodes. The states come from running Kahn's algorithm.
  const P={A:[12,30],B:[12,130],C:[42,30],D:[42,130],E:[74,30],F:[74,130]},E=[['A','C'],['A','D'],['B','D'],['C','E'],['D','E'],['D','F']];
  const indeg={},adj={},st=[],order=[],used=new Set();for(const k in P){indeg[k]=0;adj[k]=[];}
  E.forEach(([a,b])=>{adj[a].push(b);indeg[b]++;});
  const add=(cur,queue,cap)=>{const n={};
    for(const k in P)n[k]=[P[k][0],P[k][1],k+':'+indeg[k],k===cur?'cur':order.includes(k)?'ok':queue.includes(k)?'on':''];
    const e=E.map(([a,b])=>[a,b,(a===cur?'cur':used.has(a+b)?'dim':'')+' arrow']);
    st.push({n,e,l:[[25,14,'queue: ['+queue.join(', ')+']'],[75,14,'order: '+(order.join(' ')||'none')]],cap});};
  const queue=Object.keys(P).filter(k=>indeg[k]===0);
  add(null,queue,`Each box shows <b>node:in-degree</b>, the number of arrows still pointing in. ${queue.join(' and ')} wait for nothing, so they start in the queue.`);
  for(let h=0;h<queue.length;h++){const u=queue[h];order.push(u);const ready=[];
    for(const v of adj[u]){indeg[v]--;if(indeg[v]===0){queue.push(v);ready.push(v);}}
    add(u,queue.slice(h+1),`Take <b>${u}</b> and add it to the order. `+(adj[u].length?(adj[u].length===1?`Its arrow goes to ${adj[u][0]}, whose in-degree drops by one. `:`Its arrows go to ${adj[u].join(' and ')}, whose in-degrees drop by one. `)+(ready.length?`${ready.join(' and ')} reach${ready.length===1?'es':''} 0 and join${ready.length===1?'s':''} the queue.`:'Nothing reaches 0 yet.'):'It has no outgoing arrows.'));
    adj[u].forEach(v=>used.add(u+v));}
  add(null,[],`All ${order.length} nodes are in the order <b>${order.join(' ')}</b>, so there's no cycle. With a cycle, some in-degrees would never reach 0 and the order would come up short. O(V + E).`);
  nodesViz(el,'Animated: topological sort with Kahn\'s algorithm','Take a node that waits for nothing, then remove its arrows.',st);
};

// ---------- dp ----------
VIZ.dprow=el=>{
  const coins=[1,3,4],A=6,dp=[0].concat(new Array(A).fill(Infinity)),st=[];
  const show=v=>v===Infinity?'?':v;
  const add=(cap,a,src,done)=>st.push({rows:[{l:'Coins',c:coins.map(c=>[c,src&&src.coin===c?'cur':''])},
    {l:'dp[a]: the fewest coins that make amount a',c:dp.map((v,i)=>[show(v),done?(i===A?'ok':''):i===a?'cur':src&&src.from.includes(i)?'on':i>a&&a!=null?'dim':'']),p:done?{[A]:'answer'}:a!=null?{[a]:'a'}:{}}],cap});
  add('Amount 0 needs no coins, so dp[0] = 0. Every other amount starts as unknown. We fill the row from left to right.',null);
  for(let a=1;a<=A;a++){
    const tries=coins.filter(c=>c<=a).map(c=>({c,v:dp[a-c]+1}));
    let best=null;for(const t of tries)if(!best||t.v<best.v)best=t;
    dp[a]=best?best.v:Infinity;
    const txt=tries.map(t=>`coin ${t.c}: dp[${a-t.c}] + 1 = ${t.v}`).join(', ');
    add(`Amount ${a}. Try each coin as the last one: ${txt}. The smallest is <b>${dp[a]}</b>.`,a,{coin:best.c,from:tries.map(t=>a-t.c)});
  }
  add(`dp[${A}] = <b>${dp[A]}</b> (3 + 3). Taking the largest coin first gives 4 + 1 + 1, which is worse. ${A + 1} amounts × ${coins.length} coins: O(amount × coins).`,null,null,true);
  rowsViz(el,'Animated: coin change, one amount at a time','Each box reuses answers to the left of it. Nothing is worked out twice.',st);
};
VIZ.dpgrid=el=>{
  const s1='cat',s2='cut',m=s1.length,n=s2.length,st=[];
  const dp=Array.from({length:m+1},(_,i)=>new Array(n+1).fill(i===0?0:null));for(let i=0;i<=m;i++)dp[i][0]=0;
  const X=j=>34+j*13,Y=i=>24+i*44,key=(i,j)=>i+'_'+j;
  const labels=[[X(0),14,'""'],...[...s2].map((c,j)=>[X(j+1),14,c]),[20,Y(0)+25,'""'],...[...s1].map((c,i)=>[20,Y(i+1)+25,c])];
  const add=(cap,look,edges)=>{const nd={};for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const v=dp[i][j];nd[key(i,j)]=[X(j),Y(i),v==null?'':v,look[key(i,j)]||(v==null?'dim':'')];}
    st.push({n:nd,e:edges||[],l:labels,cap});};
  add(`Rows are prefixes of "${s1}", columns are prefixes of "${s2}". The extra row and column stand for the empty string, and share nothing: 0.`,{});
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
    const a=s1[i-1],b=s2[j-1],k=key(i,j);
    if(a===b){dp[i][j]=dp[i-1][j-1]+1;add(`${a} and ${b} <b>match</b>: 1 + the cell up and to the left (${dp[i-1][j-1]}) = <b>${dp[i][j]}</b>.`,{[k]:'cur',[key(i-1,j-1)]:'on'},[[key(i-1,j-1),k,'cur arrow']]);}
    else{dp[i][j]=Math.max(dp[i-1][j],dp[i][j-1]);add(`${a} and ${b} differ: drop one of them. The larger of above (${dp[i-1][j]}) and left (${dp[i][j-1]}) is <b>${dp[i][j]}</b>.`,{[k]:'cur',[key(i-1,j)]:'on',[key(i,j-1)]:'on'},[[key(i-1,j),k,'cur arrow'],[key(i,j-1),k,'cur arrow']]);}
  }
  // Walk back from the corner to rebuild the subsequence.
  let i=m,j=n;const path={},edges=[],got=[];path[key(i,j)]='ok';
  while(i>0&&j>0){let ni=i,nj=j;if(s1[i-1]===s2[j-1]){got.unshift(s1[i-1]);ni=i-1;nj=j-1;}else if(dp[i-1][j]>=dp[i][j-1])ni=i-1;else nj=j-1;
    edges.push([key(i,j),key(ni,nj),'ok arrow']);i=ni;j=nj;path[key(i,j)]=path[key(i,j)]||'ok';}
  add(`The answer is in the corner: <b>${dp[m][n]}</b>. To rebuild it, walk back: on a match go diagonally and keep the letter, otherwise move towards the larger neighbour.`,path,edges);
  add(`The diagonal steps picked up <b>"${got.join('')}"</b>. The table has (m + 1) × (n + 1) cells with O(1) work each: O(m·n) time.`,path,edges);
  nodesViz(el,'Animated: longest common subsequence of "cat" and "cut"','Each cell looks at most three neighbours: up, left and up-left.',st);
};

// ---------- linked-lists ----------
VIZ.llreverse=el=>{
  // A real list of nodes, reversed by the real loop. Arrows are drawn from each node's next pointer.
  const N=[1,2,3,4].map(v=>({val:v,next:null}));N.forEach((n,i)=>{n.next=N[i+1]||null;});
  const Y=34,X={L:6,R:94},key=n=>'n'+N.indexOf(n),flipped=new Set(),st=[];N.forEach((n,i)=>{X['n'+i]=22+18*i;});
  let prev=null,cur=N[0],next,changing=null;
  const add=(cap,o={})=>{
    const n={L:[X.L,Y,'null','dim'],R:[X.R,Y,'null','dim']};
    N.forEach((nd,i)=>{n['n'+i]=[X['n'+i],Y,nd.val,o.done?'ok':nd===cur?'cur':flipped.has(nd)?'ok':''];});
    const e=N.map(nd=>[key(nd),nd.next?key(nd.next):flipped.has(nd)?'L':'R',(nd===changing?'cur':flipped.has(nd)?'ok':'')+' arrow']);
    const at={},put=(name,nd,side)=>{const k=nd?key(nd):side;(at[k]=at[k]||[]).push(name);};
    if(o.done)put('head',prev,'L');else{put('prev',prev,'L');put('cur',cur,'R');if(o.next)put('next',next,'R');}
    st.push({n,e,l:Object.entries(at).map(([k,names])=>[X[k],Y+38+18,names.join(', ')]),cap});
  };
  add('<code>prev</code> starts at null and <code>cur</code> at the head. Every arrow points to the right.');
  let first=true;
  while(cur){
    next=cur.next;changing=null;
    add((first?'':`Move on: <code>prev</code> = ${prev.val}, <code>cur</code> = ${cur.val}. `)+`Save <code>next = cur.next</code> (${next?next.val:'null'}), so the rest of the list isn't lost when the arrow flips.`+(prev===N[0]?' The green part is already reversed.':''),{next:true});
    cur.next=prev;flipped.add(cur);changing=cur;
    add(`Flip it: <code>cur.next = prev</code>. ${cur.val} now points to ${prev?prev.val:'null'}.`,{next:true});
    prev=cur;cur=next;first=false;
  }
  changing=null;
  add(`<code>cur</code> is null, so the loop stops. <code>prev</code> is the new head: <b>${(()=>{const o=[];for(let x=prev;x;x=x.next)o.push(x.val);return o.join(' → ');})()}</b>. Each node was visited once with three pointers: O(n) time, O(1) space.`,{done:true});
  nodesViz(el,'Animated: reversing a linked list','prev, cur and next move along while each arrow turns round.',st);
};
VIZ.floyd=el=>{
  // 1 → 2 → … → 8, and 8 points back to 3. The loop is drawn as a rectangle, so the back edge is visible.
  const N=[1,2,3,4,5,6,7,8].map(v=>({val:v,next:null}));N.forEach((n,i)=>{n.next=N[i+1]||N[2];});
  const P=[[8,36],[24,36],[40,36],[60,36],[80,36],[80,110],[60,110],[40,110]],key=n=>'n'+N.indexOf(n),st=[];
  const add=(cap,ptr,look={})=>{
    const n={};N.forEach((nd,i)=>{n['n'+i]=[P[i][0],P[i][1],nd.val,look[i]||(i>=2&&look.loop?'ok':'')];});
    const e=N.map((nd,i)=>['n'+i,key(nd.next),(i===7?(look.loop?'ok':'cur'):i>=2&&look.loop?'ok':'')+' arrow']);
    const at={};for(const name in ptr){const i=N.indexOf(ptr[name]);(at[i]=at[i]||[]).push(name);}
    st.push({n,e,l:Object.entries(at).map(([i,names])=>[P[i][0],P[i][1]<100?P[i][1]-8:P[i][1]+38+18,names.join(', ')]),cap});
  };
  const ix=x=>N.indexOf(x),gap=(f,s)=>{let k=0;for(let x=f;x!==s&&k<N.length;x=x.next)k++;return k;};
  let slow=N[0],fast=N[0],t=0;
  add('<code>slow</code> and <code>fast</code> start at the head. Each round, slow takes one step and fast takes two. The arrow from 8 back to 3 closes the loop.',{slow,fast},{0:'cur'});
  while(fast&&fast.next){
    const lapped=ix(fast)>ix(fast.next.next);slow=slow.next;fast=fast.next.next;t++;
    const both=ix(slow)>=2&&ix(fast)>=2;
    if(slow===fast){add(`Round ${t}: slow moves to ${slow.val}, fast to ${fast.val}. <b>They meet</b>, so the list has a cycle. A list without one would have sent fast to null.`,{'slow, fast':slow},{[ix(slow)]:'ok'});break;}
    add(`Round ${t}: slow moves to ${slow.val}, fast to ${fast.val}.`+(lapped?' fast went round the loop.':'')+(both?` Both are in the loop: going forward round the loop, fast is ${gap(fast,slow)} node${gap(fast,slow)===1?'':'s'} behind slow, and it gains one every round.`:''),{slow,fast},{[ix(slow)]:'cur',[ix(fast)]:'on'});
  }
  let p=N[0];
  add('To find where the loop starts, <code>p</code> starts at the head and <code>slow</code> stays where they met. Now both take one step at a time.',{p,slow},{[ix(p)]:'on',[ix(slow)]:'cur'});
  while(p!==slow){p=p.next;slow=slow.next;
    if(p===slow)add(`p and slow meet on <b>${p.val}</b>: the first node of the cycle. The head is as far from it as the meeting point was, going forward round the loop.`,{'p, slow':p},{[ix(p)]:'ok'});
    else add(`p moves to ${p.val}, slow to ${slow.val}.`,{p,slow},{[ix(p)]:'on',[ix(slow)]:'cur'});}
  add(`Found with two pointers and no set of visited nodes: <b>O(n) time and O(1) memory</b>. The green nodes are the cycle.`,{start:p},{loop:true});
  nodesViz(el,'Animated: Floyd\'s cycle detection','slow takes one step and fast takes two. In a loop, fast always catches up.',st,172);
};

// ---------- stacks-queues ----------
VIZ.monostack=el=>{
  const t=[73,74,75,71,69,72,76,73],ans=t.map(()=>'?'),stack=[],st=[];
  const add=(cap,i,popped,end)=>st.push({rows:[
    {l:'Temperatures',c:t.map((v,j)=>[v,j===i?'cur':popped.includes(j)?'ok':stack.includes(j)?'on':'']),p:i!=null?{[i]:'i'}:{}},
    {l:'Stack: days still waiting, top on the right',c:stack.length?stack.map((j,k)=>[t[j],k===stack.length-1?'cur':'on']):[['empty','dim']]},
    {l:'Answer: days until a warmer one',c:ans.map((v,j)=>[v,popped.includes(j)?'ok':end?'on':v==='?'?'':'on'])}],cap});
  add('For each day, how long until a warmer one? The stack keeps the days that are still waiting, coldest on top.',null,[]);
  for(let i=0;i<t.length;i++){const popped=[];
    while(stack.length&&t[stack[stack.length-1]]<t[i]){const j=stack.pop();ans[j]=i-j;popped.push(j);}
    const top=stack.length?t[stack[stack.length-1]]:null;stack.push(i);
    const said=popped.map(j=>`day ${j} (${t[j]}) waited ${ans[j]}`).join(', ');
    add(popped.length?`${t[i]} is warmer than ${popped.length>1?'the days':'the day'} on top. Pop and answer: ${said}.${top!=null?` ${top} isn't colder, so the popping stops.`:''} Then day ${i} waits.`
      :top==null?`The stack is empty. Day ${i} (${t[i]}) waits on the stack.`:`${t[i]} isn't warmer than ${top} on top. Nothing is popped, and day ${i} waits too.`,i,popped);}
  const left=stack.slice();stack.forEach(j=>{ans[j]=0;});stack.length=0;
  add(`The days left on the stack (${left.map(j=>t[j]).join(', ')}) never got warmer, so they get 0. Each day was pushed once and popped at most once: <b>O(n)</b>.`,null,left,true);
  rowsViz(el,'Animated: a monotonic stack for daily temperatures','The stack only gets colder towards the top. A warmer day pops everything colder.',st);
};
VIZ.deque=el=>{
  const a=[1,3,-1,-3,5,3,6,7],k=3,dq=[],out=[],st=[];
  const add=(cap,i,end)=>{const lo=i==null?-1:i-k+1;st.push({rows:[
    {l:`nums, window size ${k}`,c:a.map((v,j)=>[v,i==null?(end?'':''):j===i?'cur':j>=lo&&j<i?'on':j<lo?'dim':'']),p:i==null?{}:ptrAt({i,start:lo>=0&&lo<i?lo:null})},
    {l:'Deque of indexes, shown as values: front on the left',c:dq.length?dq.map((j,x)=>[a[j],x===0?'ok':'on']):[['empty','dim']]},
    {l:'Maximum of each window',c:out.length?out.map((v,x)=>[v,x===out.length-1&&!end?'ok':'on']):[['none yet','dim']]}],cap});};
  add('The front of the deque is always the largest value in the window. The values fall from front to back.',null);
  for(let i=0;i<a.length;i++){const notes=[];
    if(dq.length&&dq[0]<=i-k){notes.push(`${a[dq[0]]} has left the window, so it goes from the front.`);dq.shift();}
    const gone=[];while(dq.length&&a[dq[dq.length-1]]<=a[i])gone.push(a[dq.pop()]);
    if(gone.length)notes.push(`${gone.join(' and ')} ${gone.length>1?'are':'is'} not larger than ${a[i]} and can never be a maximum again: pop from the back.`);
    dq.push(i);notes.push(`Add ${a[i]} at the back.`);
    if(i>=k-1){out.push(a[dq[0]]);notes.push(`The window is full, so the front, <b>${a[dq[0]]}</b>, is its maximum.`);}
    add(notes.join(' '),i);}
  add(`Done: <b>[${out.join(', ')}]</b>. Each index entered the deque once and left at most once, so it's <b>O(n)</b> instead of O(n·k).`,null,true);
  rowsViz(el,'Animated: sliding window maximum with a deque','Old indexes leave from the front, smaller values leave from the back.',st);
};
