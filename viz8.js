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
