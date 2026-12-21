// Playing animations for the coding problems: things move continuously, like a short film.
// Each film is a list of timed phases. A phase changes the scene state S as its progress p
// goes from 0 to 1. To draw any moment t, the scene starts from its first state and replays
// every phase up to t, so the film can be paused, scrubbed and replayed exactly.
// This file holds no DOM or D3 code at the top level, so the build can read the captions.
const pfEase=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const pfLerp=(a,b,p)=>a+(b-a)*p;
const pfSeg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));

const PFILM={
'two-sum':{
  title:'Watch two sum solve itself',
  sub:'nums = [5, 2, 8, 4, 7] and target = 11. Press play and follow the yellow pointer.',
  w:640,h:330,
  N:[5,2,8,4,7],T:11,
  // Positions used by both the phases and the drawing.
  cx:k=>40+k*76,MX:452,my:r=>86+r*38,
  init(){const f=this;return{cells:f.N.map(()=>({op:0,dy:-30,hl:0,ok:0})),tgt:0,head:0,ptr:{x:f.cx(0),op:0},
    tok:{op:0,x:0,y:0,s:''},eq:{op:0,s:''},scan:{op:0,y:f.my(0),ok:0},res:{op:0,s:'',ok:0},rows:f.N.slice(0,4).map(()=>({op:0,ok:0})),arc:0,ans:0};},
  phases(){
    const f=this,N=f.N,T=f.T,P=[],cc=k=>f.cx(k)+32;
    P.push({d:1400,c:'Here is the array. We want two numbers that add up to 11.',f:(S,p)=>{S.cells.forEach((c,k)=>{const q=pfEase(pfSeg(p,k*.12,k*.12+.45));c.op=q;c.dy=pfLerp(-30,0,q);});S.tgt=pfSeg(p,.6,1);}});
    P.push({d:700,c:'The Map on the right will remember every number we have already seen.',f:(S,p)=>{S.head=p;}});
    N.forEach((v,i)=>{
      const need=T-v,last=i===N.length-1;
      P.push({d:650,c:`Look at nums[${i}], which is ${v}.`,f:(S,p)=>{const q=pfEase(p);
        S.ptr.op=i?1:q;S.ptr.x=i?pfLerp(f.cx(i-1),f.cx(i),q):f.cx(0);
        S.cells.forEach((c,k)=>{c.hl=k===i?q:k===i-1?1-q:0;});S.eq.op=i?1-q:0;S.res.op=i?1-q:0;S.scan.op=0;}});
      P.push({d:900,c:`${v} needs a partner of 11 − ${v} = ${need}.`,f:(S,p)=>{const q=pfEase(p);
        S.tok={op:p<.9?1:1-pfSeg(p,.9,1),x:pfLerp(cc(i),205,q),y:pfLerp(92,224,q)-Math.sin(Math.PI*q)*20,s:String(v)};
        S.eq={op:pfSeg(p,.55,1),s:`need = 11 − ${v} = ${need}`};}});
      const rows=i,scanD=rows?Math.max(500,rows*320):450;
      P.push({d:scanD,c:rows?`Is ${need} in the Map? Check each entry.`:'The Map is still empty, so nothing can match yet.',f:(S,p)=>{
        if(!rows){S.res={op:pfSeg(p,.3,1),s:'✗ the Map is empty',ok:0};return;}
        const q=pfEase(p);S.scan.op=p<.05?p*20:1;S.scan.y=pfLerp(f.my(0),f.my(rows-1),q);
        if(last){S.scan.ok=pfSeg(p,.85,1);S.rows[3].ok=pfSeg(p,.85,1);S.res={op:pfSeg(p,.8,1),s:`✓ ${need} is in the Map at index 3`,ok:1};}
        else S.res={op:pfSeg(p,.75,1),s:`✗ ${need} is not in the Map`,ok:0};}});
      if(!last){
        P.push({d:850,c:`Not found, so remember ${v} → ${i} in the Map and move on.`,f:(S,p)=>{const q=pfEase(p);S.scan.op=1-pfSeg(p,0,.3);
          S.tok={op:p<.92?1:0,x:pfLerp(cc(i),f.MX+24,q),y:pfLerp(92,f.my(i)+16,q)-Math.sin(Math.PI*q)*110,s:String(v)};
          S.rows[i].op=pfSeg(p,.8,1);}});
      }else{
        P.push({d:1000,c:'Found it: 4 at index 3 and 7 at index 4 add up to 11.',f:(S,p)=>{S.arc=pfEase(p);S.cells[3].ok=pfSeg(p,.4,1);S.cells[4].ok=pfSeg(p,.4,1);}});
        P.push({d:2200,c:'Return [3, 4]. One pass over the array, so the time is O(n).',f:(S,p)=>{S.ans=pfEase(pfSeg(p,0,.35));S.scan.op=1-pfSeg(p,0,.3);}});
      }
    });
    return P;
  },
  build(g){
    const f=this,C=PVC;
    const el=(p,tag,a)=>{const e=p.append(tag);for(const k in a)e.attr(k,a[k]);return e;};
    const txt=(p,x,y,s,size,fill,w)=>el(p,'text',{x,y,'font-size':size||16,fill:fill||C.mute,'font-weight':w||400}).text(s);
    const head=g.append('g');txt(head,40,50,'nums');txt(head,f.MX,50,'seen (a Map)');
    const tgt=txt(g,408,26,'target = 11',19,C.ink,600).attr('text-anchor','end');
    const rowG=f.N.slice(0,4).map((v,k)=>{const r=el(g,'g',{transform:`translate(${f.MX},${f.my(k)})`});
      const b=el(r,'rect',{width:156,height:32,rx:8,fill:C.cell,stroke:C.line,'stroke-width':1.5});txt(r,16,22,`${v}  →  ${k}`,19,C.ink);return{r,b};});
    const scan=el(g,'rect',{x:f.MX-4,width:164,height:40,rx:10,fill:'none','stroke-width':3});
    const arc=el(g,'path',{d:`M${f.cx(3)+32} 62 Q ${f.cx(3)+70} 18 ${f.cx(4)+32} 62`,fill:'none',stroke:C.ok,'stroke-width':3});
    const cells=f.N.map((v,k)=>{const c=el(g,'g',{});const b=el(c,'rect',{width:64,height:56,rx:10,'stroke-width':2.5});
      el(c,'text',{x:32,y:37,'text-anchor':'middle','font-size':28,'font-weight':700,fill:C.ink}).text(v);
      el(c,'text',{x:32,y:80,'text-anchor':'middle','font-size':16,fill:C.mute}).text(k);return{c,b};});
    const ptr=el(g,'g',{});el(ptr,'path',{d:'M32 0 L43 15 L21 15 Z',fill:C.yel});el(ptr,'text',{x:32,y:36,'text-anchor':'middle','font-size':19,fill:C.yel}).text('i');
    const eq=txt(g,40,232,'',22,C.ink),res=txt(g,40,262,'',19);
    const ans=txt(g,40,308,'return [3, 4]',26,C.ok,700);
    const tok=el(g,'g',{});el(tok,'circle',{r:21,fill:C.yel});const tokT=el(tok,'text',{y:9,'text-anchor':'middle','font-size':24,'font-weight':700,fill:'#14183a'});
    const AL=arc.node().getTotalLength?arc.node().getTotalLength():120;arc.attr('stroke-dasharray',AL);
    const mix=(a,b,p)=>p<=0?a:p>=1?b:d3.interpolateRgb(a,b)(p);
    return S=>{
      head.attr('opacity',S.head);tgt.attr('opacity',S.tgt);
      S.cells.forEach((s,k)=>{cells[k].c.attr('transform',`translate(${f.cx(k)},${64+s.dy})`).attr('opacity',s.op);
        cells[k].b.attr('fill',mix(mix(C.cell,'#2b3354',s.hl),C.okbg,s.ok)).attr('stroke',mix(mix(C.line,C.yel,s.hl),C.ok,s.ok));});
      ptr.attr('transform',`translate(${S.ptr.x},152)`).attr('opacity',S.ptr.op);
      eq.text(S.eq.s).attr('opacity',S.eq.op);res.text(S.res.s).attr('opacity',S.res.op).attr('fill',S.res.ok?C.ok:C.bad);
      S.rows.forEach((s,k)=>{rowG[k].r.attr('opacity',s.op);rowG[k].b.attr('fill',mix(C.cell,C.okbg,s.ok)).attr('stroke',mix(C.line,C.ok,s.ok));});
      scan.attr('y',S.scan.y-4).attr('opacity',S.scan.op).attr('stroke',mix(C.yel,C.ok,S.scan.ok));
      arc.attr('stroke-dashoffset',AL*(1-S.arc)).attr('opacity',S.arc?1:0);
      ans.attr('opacity',S.ans).attr('transform',`translate(${40*(1-S.ans)*0},${(1-S.ans)*12})`);
      tokT.text(S.tok.s);tok.attr('transform',`translate(${S.tok.x},${S.tok.y})`).attr('opacity',S.tok.op);
    };
  }
}
};
// The captions in order, for the text version and the server-rendered page.
const pfCaps=id=>PFILM[id].phases().map(p=>p.c);
const pfSteps=(esc,id)=>`<details class="pv-all"><summary>Read what happens, as text</summary><ol>${pfCaps(id).map(c=>`<li>${esc(c)}</li>`).join('')}</ol></details>`;
