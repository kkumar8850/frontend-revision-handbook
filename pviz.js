// Step-by-step animations for the coding problems.
// Each entry has a title, a line under it, a list of frames (each with a caption, c) and a
// draw function. draw(g, f, T, d3) puts frame f on the SVG group g; T is the transition to use,
// so moving forward or back between frames both animate. The panel is always dark (.viz),
// so the colours below are fixed rather than theme variables.
const PVC={cell:'#1c2742',line:'#475577',ink:'#e8ecf5',mute:'#aab6cf',acc:'#8f8cff',yel:'#fcd34d',ok:'#51cf66',bad:'#ff8787',teal:'#3bc9db',okbg:'#173a2a',badbg:'#3a1d24',accbg:'#25265a'};

// Small helpers shared by the animations.
const pvTxt=(g,x,y,s,o)=>g.append('text').attr('x',x).attr('y',y).attr('fill',(o&&o.fill)||PVC.mute).attr('font-size',(o&&o.size)||16).attr('text-anchor',(o&&o.anchor)||'start').attr('font-weight',(o&&o.weight)||400).text(s);
const pvOnce=(g,cls,make)=>{let s=g.select('.'+cls);if(s.empty()){s=g.append('g').attr('class',cls);make(s);}return s;};

const PVIZ={
'two-sum':{
  title:'Watch the solution, step by step',
  sub:'nums = [5, 2, 8, 4, 7] and target = 11. The Map remembers each number and where it was.',
  w:640,h:320,
  frames:[
    {c:'The problem: find the two numbers in nums that add up to 11, and return their indexes.',i:-1,s:0},
    {c:'Checking every pair takes O(n²) time. Instead, walk the array once and keep a Map of the numbers seen so far.',i:-1,s:0,idea:1},
    {c:'i = 0: nums[0] is 5, so we need 11 − 5 = 6. The Map is empty, so 6 has not been seen.',i:0,need:6,r:'miss',s:0},
    {c:'Store 5 → 0 in the Map, so a later number can find it. Then move on.',i:0,s:1},
    {c:'i = 1: 2 needs 9. Not in the Map, so store 2 → 1.',i:1,need:9,r:'miss',s:2},
    {c:'i = 2: 8 needs 3. Not in the Map, so store 8 → 2.',i:2,need:3,r:'miss',s:3},
    {c:'i = 3: 4 needs 7. Not in the Map, so store 4 → 3.',i:3,need:7,r:'miss',s:4},
    {c:'i = 4: 7 needs 4, and the Map already has 4 at index 3. That is the pair.',i:4,need:4,r:'hit',s:4,found:4},
    {c:'Return [3, 4]. One pass over the array: O(n) time, plus O(n) space for the Map.',i:4,s:4,found:4,ans:1}
  ],
  draw(g,f,T){
    const N=[5,2,8,4,7],TG=11,cx=k=>40+k*76,MX=452,my=r=>86+r*38;
    pvOnce(g,'pv-fix',s=>{pvTxt(s,40,50,'nums');pvTxt(s,408,50,'target = '+TG,{anchor:'end',fill:PVC.ink,size:19,weight:600});pvTxt(s,MX,50,'seen (a Map)');});
    // The array.
    const cell=g.selectAll('g.pv-cell').data(N.map((v,k)=>({v,k}))).join(e=>{const c=e.append('g').attr('class','pv-cell').attr('transform',d=>`translate(${cx(d.k)},64)`);
      c.append('rect').attr('width',64).attr('height',56).attr('rx',10).attr('fill',PVC.cell).attr('stroke',PVC.line).attr('stroke-width',2);
      c.append('text').attr('x',32).attr('y',36).attr('text-anchor','middle').attr('font-size',28).attr('font-weight',600).attr('fill',PVC.ink).text(d=>d.v);
      c.append('text').attr('x',32).attr('y',80).attr('text-anchor','middle').attr('font-size',16).attr('fill',PVC.mute).text(d=>d.k);return c;});
    const inAns=d=>f.ans&&(d.k===3||d.k===4),mate=d=>f.found!=null&&!f.ans&&N.indexOf(f.found)===d.k;
    cell.select('rect').transition(T).attr('stroke',d=>inAns(d)||mate(d)?PVC.ok:d.k===f.i?PVC.yel:PVC.line).attr('fill',d=>inAns(d)?PVC.okbg:d.k===f.i?'#2b3354':PVC.cell);
    cell.transition(T).style('opacity',d=>f.ans&&!inAns(d)?.4:1);
    // The i pointer.
    const ptr=pvOnce(g,'pv-ptr',s=>{s.append('path').attr('d','M32 0 L42 14 L22 14 Z').attr('fill',PVC.yel);s.append('text').attr('x',32).attr('y',34).attr('text-anchor','middle').attr('font-size',19).attr('fill',PVC.yel).text('i');});
    ptr.transition(T).attr('transform',`translate(${cx(Math.max(f.i,0))},156)`).style('opacity',f.i<0?0:1);
    // need = target - nums[i], and what the Map says.
    const nd=pvOnce(g,'pv-need',s=>{s.append('text').attr('class','a').attr('x',40).attr('y',232).attr('font-size',22).attr('fill',PVC.ink);s.append('text').attr('class','b').attr('x',40).attr('y',260).attr('font-size',19);});
    nd.select('.a').text(f.need!=null?`need = ${TG} − ${N[f.i]} = ${f.need}`:f.idea?'Brute force: every pair, O(n²)':'');
    nd.select('.b').attr('fill',f.r==='hit'?PVC.ok:f.r==='miss'?PVC.bad:PVC.mute).text(f.r==='hit'?`${f.need} is in the Map at index 3`:f.r==='miss'?`${f.need} is not in the Map`:f.idea?'Better: one pass with a Map, O(n)':'');
    nd.interrupt().style('opacity',0).transition(T).style('opacity',1);
    // The Map: rows slide in from the array cell they came from.
    const rows=g.selectAll('g.pv-row').data(N.slice(0,f.s).map((v,k)=>({v,k})),d=>d.v).join(
      e=>{const r=e.append('g').attr('class','pv-row').attr('transform',d=>`translate(${cx(d.k)},64)`).style('opacity',0);
        r.append('rect').attr('width',156).attr('height',32).attr('rx',8).attr('fill',PVC.cell).attr('stroke',PVC.line).attr('stroke-width',1.5);
        r.append('text').attr('x',16).attr('y',22).attr('font-size',19).attr('fill',PVC.ink).text(d=>`${d.v}  →  ${d.k}`);return r;},
      u=>u,x=>x.transition(T).style('opacity',0).remove());
    rows.transition(T).attr('transform',d=>`translate(${MX},${my(d.k)})`).style('opacity',1);
    rows.select('rect').transition(T).attr('stroke',d=>d.v===f.found?PVC.ok:PVC.line).attr('fill',d=>d.v===f.found?PVC.okbg:PVC.cell);
    // The answer.
    const an=pvOnce(g,'pv-ans',s=>pvTxt(s,40,300,'return [3, 4]',{fill:PVC.ok,size:25,weight:700}));
    an.transition(T).style('opacity',f.ans?1:0);
  }
},

'debounce':{
  title:'Watch debounce on a timeline',
  sub:'save = debounce(save, 300). Someone types "hello" with a pause in the middle.',
  w:640,h:300,
  frames:(()=>{
    const c=[[0,'h'],[100,'he'],[200,'hel'],[650,'hell'],[800,'hello']];
    const T1=[[0,100,'cut'],[100,200,'cut']];
    return [
      {c:'The problem: every keystroke calls save(). Debounce should run save once, 300 ms after the last call of a burst.',now:null,k:0,tm:[],runs:[],calls:c},
      {c:'Call 1 at 0 ms with "h": start a 300 ms timer.',now:0,k:1,tm:[[0,300,'live']],runs:[],calls:c},
      {c:'Call 2 at 100 ms: clearTimeout cancels the old timer, and a new 300 ms timer starts.',now:100,k:2,tm:[[0,100,'cut'],[100,400,'live']],runs:[],calls:c},
      {c:'Call 3 at 200 ms: cancel and restart again. Every call in a burst pushes the run later.',now:200,k:3,tm:T1.concat([[200,500,'live']]),runs:[],calls:c},
      {c:'At 500 ms, 300 ms have passed with no new call. The timer fires and save("hel") runs with the last call’s argument.',now:500,k:3,tm:T1.concat([[200,500,'done']]),runs:[[500,'hel']],calls:c},
      {c:'Call 4 at 650 ms starts a new burst and a new timer.',now:650,k:4,tm:T1.concat([[200,500,'done'],[650,950,'live']]),runs:[[500,'hel']],calls:c},
      {c:'Call 5 at 800 ms cancels that timer and starts another.',now:800,k:5,tm:T1.concat([[200,500,'done'],[650,800,'cut'],[800,1100,'live']]),runs:[[500,'hel']],calls:c},
      {c:'At 1100 ms the timer fires: save("hello") runs.',now:1100,k:5,tm:T1.concat([[200,500,'done'],[650,800,'cut'],[800,1100,'done']]),runs:[[500,'hel'],[1100,'hello']],calls:c},
      {c:'5 calls, 2 runs. The trick is two lines: clearTimeout(timer), then timer = setTimeout(() => fn.apply(this, args), wait).',now:null,k:5,tm:T1.concat([[200,500,'done'],[650,800,'cut'],[800,1100,'done']]),runs:[[500,'hel'],[1100,'hello']],calls:c,end:1}
    ];
  })(),
  draw(g,f,T){
    const x=t=>136+t*(474/1200),Y={c:98,t:162,r:228};
    pvOnce(g,'pv-fix',s=>{
      pvTxt(s,16,Y.c+5,'save() call');pvTxt(s,16,Y.t+5,'timer');pvTxt(s,16,Y.r+5,'save runs');
      s.append('line').attr('x1',x(0)).attr('x2',x(1200)).attr('y1',262).attr('y2',262).attr('stroke',PVC.line);
      [0,200,400,600,800,1000,1200].forEach(t=>{s.append('line').attr('x1',x(t)).attr('x2',x(t)).attr('y1',258).attr('y2',266).attr('stroke',PVC.line);pvTxt(s,x(t),284,t+(t?'':' ms'),{anchor:'middle',size:15});});
    });
    // The "now" line.
    const nw=pvOnce(g,'pv-now',s=>{s.append('line').attr('y1',30).attr('y2',262).attr('stroke',PVC.yel).attr('stroke-dasharray','4 4');s.append('text').attr('y',22).attr('text-anchor','middle').attr('font-size',16).attr('fill',PVC.yel);});
    nw.transition(T).attr('transform',`translate(${x(f.now==null?0:f.now)},0)`).style('opacity',f.now==null?0:1);
    nw.select('text').text(f.now==null?'':f.now+' ms');
    // Calls.
    const cl=g.selectAll('g.pv-call').data(f.calls.slice(0,f.k),d=>d[0]).join(e=>{const c=e.append('g').attr('class','pv-call').attr('transform',d=>`translate(${x(d[0])},${Y.c})`).style('opacity',0);
      c.append('circle').attr('r',7).attr('fill',PVC.teal);c.append('text').attr('y',(d,k)=>k%2?-34:-14).attr('text-anchor','middle').attr('font-size',16).attr('fill',PVC.ink).text(d=>`"${d[1]}"`);return c;},u=>u,x=>x.transition(T).style('opacity',0).remove());
    cl.transition(T).style('opacity',1);
    // Timers: a live timer is a dashed bar, a cancelled one is cut short with a cross, a finished one is green.
    const tm=g.selectAll('g.pv-tm').data(f.tm,d=>d[0]).join(e=>{const t=e.append('g').attr('class','pv-tm').attr('transform',d=>`translate(${x(d[0])},${Y.t-13})`);
      t.append('rect').attr('height',26).attr('rx',6).attr('width',0).attr('stroke-width',1.5);
      t.append('text').attr('class','l').attr('x',8).attr('y',18).attr('font-size',15).attr('fill',PVC.ink);
      t.append('text').attr('class','x').attr('y',19).attr('text-anchor','middle').attr('font-size',19).attr('font-weight',700).attr('fill',PVC.bad).text('×');return t;},u=>u,x=>x.transition(T).style('opacity',0).remove());
    const wd=d=>x(d[1])-x(d[0]);
    tm.select('rect').transition(T).attr('width',wd).attr('fill',d=>d[2]==='done'?PVC.okbg:d[2]==='cut'?'#2a3350':PVC.accbg).attr('stroke',d=>d[2]==='done'?PVC.ok:d[2]==='cut'?PVC.line:PVC.acc).attr('stroke-dasharray',d=>d[2]==='live'?'5 4':null);
    tm.select('.l').text(d=>d[2]==='cut'?'':d[2]==='done'?'fired':'300 ms');
    tm.select('.x').transition(T).attr('x',wd).style('opacity',d=>d[2]==='cut'?1:0);
    // Runs.
    const rn=g.selectAll('g.pv-run').data(f.runs,d=>d[0]).join(e=>{const r=e.append('g').attr('class','pv-run').attr('transform',d=>`translate(${x(d[0])},${Y.r})`).style('opacity',0);
      r.append('circle').attr('r',9).attr('fill',PVC.ok);r.append('text').attr('y',-16).attr('text-anchor','middle').attr('font-size',16).attr('font-weight',600).attr('fill',PVC.ok).text(d=>`save("${d[1]}")`);return r;},u=>u,x=>x.transition(T).style('opacity',0).remove());
    rn.transition(T).style('opacity',1);
    const sm=pvOnce(g,'pv-sum',s=>pvTxt(s,610,22,'5 calls → 2 runs',{anchor:'end',fill:PVC.ok,size:19,weight:700}));
    sm.transition(T).style('opacity',f.end?1:0);
  }
},

'sql-no-orders':{
  title:'Watch the query, row by row',
  sub:'NOT EXISTS looks for a matching order for each customer. Customers with no match are kept.',
  w:640,h:330,
  frames:[
    {c:'The problem: list the customers who have no rows in orders, sorted by name.',cur:0,m:[],done:{}},
    {c:'NOT EXISTS checks each customer: is there any order whose customer_id equals this customer’s id?',cur:0,m:[],done:{}},
    {c:'Asha (id 1) has orders 1 and 3, so an order exists. Skip Asha.',cur:1,m:[1,3],done:{1:0},q:'any order with customer_id = 1?  yes → skip'},
    {c:'Ravi (id 2): no order has customer_id 2, so NOT EXISTS is true. Keep Ravi.',cur:2,m:[],done:{1:0,2:1},q:'any order with customer_id = 2?  no → keep'},
    {c:'Meera (id 3) has order 2. Skip Meera.',cur:3,m:[2],done:{1:0,2:1,3:0},q:'any order with customer_id = 3?  yes → skip'},
    {c:'John (id 4) has no orders. Keep John.',cur:4,m:[],done:{1:0,2:1,3:0,4:1},q:'any order with customer_id = 4?  no → keep'},
    {c:'ORDER BY name gives John, Ravi. Avoid NOT IN here: one NULL customer_id in orders makes NOT IN return no rows at all.',cur:0,m:[],done:{1:0,2:1,3:0,4:1},res:1}
  ],
  draw(g,f,T){
    const C=[[1,'Asha'],[2,'Ravi'],[3,'Meera'],[4,'John']],O=[[1,1,500],[2,3,200],[3,1,150]];
    const CX=46,OX=360,ry=r=>92+r*34,cw=[50,110],ow=[50,120,90];
    const table=(s,x0,title,cols,ws)=>{pvTxt(s,x0,40,title,{fill:PVC.ink,size:19,weight:600});let x=x0;cols.forEach((c,i)=>{pvTxt(s,x+10,70,c,{size:15});x+=ws[i];});};
    pvOnce(g,'pv-fix',s=>{table(s,CX,'customers',['id','name'],cw);table(s,OX,'orders',['id','customer_id','amount'],ow);});
    // Links from the current customer to its orders, drawn under the rows.
    const lk=pvOnce(g,'pv-links',()=>{});
    lk.selectAll('path').data(f.m.map(o=>[f.cur,o]),d=>d.join('-')).join(e=>e.append('path').attr('fill','none').attr('stroke',PVC.acc).attr('stroke-width',2).style('opacity',0)
      .attr('d',d=>{const y1=ry(d[0]-1)+15,y2=ry(d[1]-1)+15;return `M${CX+160} ${y1} C ${CX+230} ${y1}, ${OX-70} ${y2}, ${OX} ${y2}`;}),u=>u,x=>x.transition(T).style('opacity',0).remove())
      .transition(T).style('opacity',1);
    const row=(sel,data,x0,ws,cls)=>g.selectAll('g.'+cls).data(data).join(e=>{const r=e.append('g').attr('class',cls).attr('transform',(d,i)=>`translate(${x0},${ry(i)})`);
      r.append('rect').attr('width',ws.reduce((a,b)=>a+b,0)).attr('height',30).attr('rx',6).attr('fill',PVC.cell).attr('stroke',PVC.line).attr('stroke-width',1.5);
      let x=0;ws.forEach((w,i)=>{r.append('text').attr('x',x+10).attr('y',20).attr('font-size',18).attr('fill',PVC.ink).text(d=>d[i]);x+=w;});return r;});
    const cr=row(g,C,CX,cw,'pv-c'),orr=row(g,O,OX,ow,'pv-o');
    const st=d=>f.done[d[0]];
    cr.select('rect').transition(T).attr('stroke',d=>d[0]===f.cur?PVC.yel:st(d)===1?PVC.ok:PVC.line).attr('fill',d=>st(d)===1?PVC.okbg:d[0]===f.cur?'#2b3354':PVC.cell);
    cr.transition(T).style('opacity',d=>st(d)===0&&d[0]!==f.cur?.4:1);
    orr.select('rect').transition(T).attr('stroke',d=>f.m.includes(d[0])?PVC.acc:PVC.line).attr('fill',d=>f.m.includes(d[0])?PVC.accbg:PVC.cell);
    // A tick or a cross beside each customer that has been checked.
    const mk=g.selectAll('text.pv-mk').data(C).join(e=>e.append('text').attr('class','pv-mk').attr('x',CX-14).attr('y',(d,i)=>ry(i)+21).attr('text-anchor','middle').attr('font-size',21).attr('font-weight',700));
    mk.text(d=>st(d)===1?'✓':st(d)===0?'×':'').attr('fill',d=>st(d)===1?PVC.ok:PVC.bad);
    const q=pvOnce(g,'pv-q',s=>s.append('text').attr('x',CX).attr('y',250).attr('font-size',19).attr('fill',PVC.ink));
    q.select('text').text(f.q||'').attr('fill',f.q&&/keep$/.test(f.q)?PVC.ok:f.q?PVC.bad:PVC.ink);
    q.interrupt().style('opacity',0).transition(T).style('opacity',1);
    // The result.
    const rs=pvOnce(g,'pv-res',s=>{pvTxt(s,CX,300,'result',{fill:PVC.ink,size:19,weight:600});['John','Ravi'].forEach((n,i)=>{const p=s.append('g').attr('transform',`translate(${CX+80+i*100},280)`);p.append('rect').attr('width',86).attr('height',30).attr('rx',15).attr('fill',PVC.okbg).attr('stroke',PVC.ok);p.append('text').attr('x',43).attr('y',20).attr('text-anchor','middle').attr('font-size',18).attr('fill',PVC.ink).text(n);});});
    rs.transition(T).style('opacity',f.res?1:0);
  }
}
};

// The server-rendered shell. The browser replaces it with the animation and its controls.
function pvHTML(x,p){const fm=typeof PFILM==='object'&&PFILM[p.id];if(fm)return `<div class="viz pv" data-viz="pv-${p.id}"><p class="viz-t">${x.esc(fm.title)}</p><p class="viz-s">${x.esc(fm.sub)}</p>${pfSteps(x.esc,p.id)}</div>`;const v=PVIZ[p.id];if(!v)return'';
  return `<div class="viz pv" data-viz="pv-${p.id}"><p class="viz-t">${x.esc(v.title)}</p><p class="viz-s">${x.esc(v.sub)}</p>${pvSteps(x.esc,v)}</div>`;}
const pvSteps=(esc,v)=>`<details class="pv-all"><summary>Read all ${v.frames.length} steps as text</summary><ol>${v.frames.map(f=>`<li>${esc(f.c)}</li>`).join('')}</ol></details>`;
