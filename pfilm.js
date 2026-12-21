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
  title:'Watch Scout and Keeper solve two sum',
  sub:'nums = [5, 2, 8, 4, 7] and target = 11. Scout walks the array. Keeper guards the Map of numbers already seen.',
  w:640,h:330,
  N:[5,2,8,4,7],T:11,
  cx:k=>30+k*66,KX:375,KPX:432,dy:k=>122+k*40,
  init(){const f=this;return{
    cells:f.N.map(()=>({op:0,dy:-24,hl:0,ok:0})),tgt:0,
    sc:{x:-40,hop:0,w:0,carry:'',cx:0,cy:0,cfree:0,bub:'',bop:0,jump:0},
    kp:{shake:0,nod:0,jump:0,say:'',sop:0,op:0},
    dr:f.N.slice(0,4).map(()=>({op:0,glow:0,out:0})),cab:0,
    glass:{op:0,y:f.dy(0)},arc:0,ans:0,conf:0};},
  phases(){
    const f=this,N=f.N,T=f.T,P=[],home=k=>f.cx(k)+28;
    const walk=(S,a,b,p)=>{const q=pfEase(p);S.sc.x=pfLerp(a,b,q);S.sc.w=Math.abs(b-a)*q/11;};
    P.push({d:1600,c:'Meet Scout, who walks the array, and Keeper, who guards the Map.',f:(S,p)=>{
      S.cells.forEach((c,k)=>{const q=pfEase(pfSeg(p,k*.1,k*.1+.4));c.op=q;c.dy=pfLerp(-24,0,q);});S.tgt=pfSeg(p,.5,.8);
      S.cab=pfSeg(p,.3,.7);S.kp.op=pfSeg(p,.4,.8);walk(S,-40,home(0)-90,pfSeg(p,.2,1));}});
    let from=home(0)-90;
    N.forEach((v,i)=>{
      const need=T-v,last=i===N.length-1,rows=i,a=from,b=home(i);
      P.push({d:400+Math.abs(b-a)*3.2,c:`Scout walks to nums[${i}], which is ${v}.`,f:(S,p)=>{walk(S,a,b,p);S.kp.sop=1-pfSeg(p,0,.3);
        S.cells.forEach((c,k)=>{c.hl=k===i?pfSeg(p,.6,1):0;});}});
      P.push({d:1300,c:`Scout picks up ${v}. Its partner must be 11 − ${v} = ${need}.`,f:(S,p)=>{S.sc.x=b;
        S.sc.hop=Math.sin(Math.PI*pfSeg(p,0,.5))*22;const q=pfEase(pfSeg(p,0,.5));
        S.sc.carry=String(v);S.sc.cfree=1-q;S.sc.cx=pfLerp(f.cx(i)+28,b,q);S.sc.cy=pfLerp(64,300-118,q);
        S.sc.bub=`11 − ${v} = ${need}. I need a ${need}!`;S.sc.bop=pfSeg(p,.45,.7);S.cells[i].hl=1;}});
      P.push({d:400+Math.abs(f.KX-b)*3.2,c:'Scout carries it to Keeper and asks for the partner.',f:(S,p)=>{walk(S,b,f.KX,p);S.sc.bop=1;S.cells[i].hl=1-pfSeg(p,0,.4);}});
      const chk=rows?Math.max(900,rows*420):800;
      P.push({d:chk,c:rows?`Keeper looks through the Map for a ${need}.`:'Keeper’s Map is still empty.',f:(S,p)=>{S.sc.x=f.KX;S.sc.bop=1-pfSeg(p,0,.2);
        if(rows){S.glass.op=p<.08?p/.08:last?1:1-pfSeg(p,.85,1);const q=last?pfEase(pfSeg(p,0,.75)):pfEase(pfSeg(p,0,.8));S.glass.y=pfLerp(f.dy(0),f.dy(rows-1),q);}
        if(last){const g=pfSeg(p,.75,1);S.dr[3].glow=g;S.dr[3].out=g;S.kp.say='Yes! 4 is at index 3.';S.kp.sop=g;}
        else{S.kp.shake=pfSeg(p,.65,1);S.kp.say=rows?`No ${need} in here.`:'Nothing in here yet.';S.kp.sop=pfSeg(p,.6,.8);}}});
      if(!last){
        P.push({d:1200,c:`Keeper files ${v} → ${i} in the Map, so a later number can find it.`,f:(S,p)=>{S.sc.x=f.KX;S.glass.op=0;S.kp.shake=0;
          const q=pfEase(pfSeg(p,0,.75));S.sc.cfree=q;S.sc.cx=pfLerp(f.KX,f.cx(0)>0?540:540,q);S.sc.cy=pfLerp(300-118,f.dy(i)+16,q)-Math.sin(Math.PI*q)*40;
          if(p>.75){S.sc.carry='';}S.dr[i].op=pfSeg(p,.7,.9);S.kp.nod=pfSeg(p,.6,1);S.kp.say='Got it, saved.';S.kp.sop=pfSeg(p,.3,.5);}});
        from=f.KX;
      }else{
        P.push({d:2000,c:'They found the pair: 4 at index 3 and 7 at index 4 add up to 11.',f:(S,p)=>{S.sc.x=f.KX;S.glass.op=1-pfSeg(p,0,.2);S.dr[3].glow=1;S.dr[3].out=1;S.kp.sop=1-pfSeg(p,.1,.25);
          S.sc.jump=Math.abs(Math.sin(Math.PI*2*p))*(1-p*.3);S.kp.jump=Math.abs(Math.sin(Math.PI*2*p+.6))*(1-p*.3);S.conf=p;S.arc=pfEase(pfSeg(p,.1,.6));
          S.cells[3].ok=pfSeg(p,.1,.4);S.cells[4].ok=pfSeg(p,.1,.4);}});
        P.push({d:2400,c:'Return [3, 4]. Scout walked the array once, so the time is O(n).',f:(S,p)=>{S.sc.x=f.KX;S.dr[3].glow=1;S.dr[3].out=1;S.kp.sop=0;S.arc=1;S.cells[3].ok=1;S.cells[4].ok=1;S.conf=1+p;S.ans=pfEase(pfSeg(p,0,.3));}});
      }
    });
    return P;
  },
  build(g){
    const f=this,C=PVC,GY=300;
    const el=(p,tag,a)=>{const e=p.append(tag);for(const k in a)e.attr(k,a[k]);return e;};
    const txt=(p,x,y,s,size,fill,w)=>el(p,'text',{x,y,'font-size':size||16,fill:fill||C.mute,'font-weight':w||400}).text(s);
    const mix=(a,b,p)=>p<=0?a:p>=1?b:d3.interpolateRgb(a,b)(p);
    el(g,'line',{x1:10,x2:630,y1:GY,y2:GY,stroke:C.line,'stroke-width':2});
    const tgt=txt(g,30,24,'target = 11',18,C.ink,600);
    // The array.
    const cells=f.N.map((v,k)=>{const c=el(g,'g',{});const b=el(c,'rect',{width:56,height:48,rx:9,'stroke-width':2.5});
      el(c,'text',{x:28,y:33,'text-anchor':'middle','font-size':24,'font-weight':700,fill:C.ink}).text(v);
      el(c,'text',{x:28,y:66,'text-anchor':'middle','font-size':14,fill:C.mute}).text(k);return{c,b};});
    const arc=el(g,'path',{d:`M${f.cx(3)+28} 38 Q ${f.cx(3)+61} 4 ${f.cx(4)+28} 38`,fill:'none',stroke:C.ok,'stroke-width':3});
    const AL=arc.node().getTotalLength?arc.node().getTotalLength():90;arc.attr('stroke-dasharray',AL);
    const ans=txt(g,30,146,'return [3, 4]',24,C.ok,700);
    // The Map, drawn as Keeper's cabinet of drawers.
    const cab=el(g,'g',{});el(cab,'rect',{x:470,y:96,width:156,height:GY-96,rx:10,fill:'#141c33',stroke:C.line,'stroke-width':2});
    txt(cab,548,90,'Map',15,C.mute).attr('text-anchor','middle');
    const dr=f.N.slice(0,4).map((v,k)=>{const d=el(cab,'g',{});const slot=el(cab,'rect',{x:480,y:f.dy(k),width:136,height:32,rx:6,fill:'none',stroke:C.line,'stroke-dasharray':'4 4'});
      const b=el(d,'rect',{x:480,y:f.dy(k),width:136,height:32,rx:6,'stroke-width':2});el(d,'circle',{cx:600,cy:f.dy(k)+16,r:3,fill:C.mute});
      txt(d,494,f.dy(k)+22,`${v}  →  ${k}`,17,C.ink,600);return{d,b,slot};});
    const glass=el(g,'g',{});el(glass,'circle',{cx:0,cy:0,r:13,fill:'none',stroke:C.yel,'stroke-width':3});el(glass,'line',{x1:9,y1:9,x2:20,y2:20,stroke:C.yel,'stroke-width':4,'stroke-linecap':'round'});
    // A character: feet at (0,0), drawn upward.
    const person=(col,glasses)=>{const p=el(g,'g',{}),legs=[0,1].map(()=>el(p,'line',{stroke:col,'stroke-width':5,'stroke-linecap':'round'})),
      arms=[0,1].map(()=>el(p,'line',{stroke:col,'stroke-width':5,'stroke-linecap':'round'})),body=el(p,'ellipse',{cx:0,cy:-40,rx:17,ry:21,fill:col}),
      head=el(p,'g',{});el(head,'circle',{cx:0,cy:-74,r:15,fill:col});[-5,5].forEach(x=>el(head,'circle',{cx:x,cy:-76,r:2.6,fill:'#0b1020'}));
      el(head,'path',{d:'M-6 -68 Q 0 -63 6 -68',fill:'none',stroke:'#0b1020','stroke-width':2,'stroke-linecap':'round'});
      if(glasses)[-5,5].forEach(x=>el(head,'circle',{cx:x,cy:-76,r:5,fill:'none',stroke:'#0b1020','stroke-width':1.5}));
      return{p,legs,arms,head};};
    const sc=person(C.teal),kp=person(C.acc,1);
    const card=el(g,'g',{});el(card,'rect',{x:-22,y:-17,width:44,height:34,rx:7,fill:C.yel});const cardT=el(card,'text',{y:8,'text-anchor':'middle','font-size':22,'font-weight':700,fill:'#14183a'});
    const bubble=(w)=>{const b=el(g,'g',{});const r=el(b,'rect',{x:-w/2,y:-18,width:w,height:36,rx:12,fill:C.ink});el(b,'path',{d:'M-8 17 L0 30 L8 17 Z',fill:C.ink});
      const t=el(b,'text',{y:6,'text-anchor':'middle','font-size':15,'font-weight':600,fill:'#14183a'});return{b,r,t};};
    const sb=bubble(250),kb=bubble(210);
    const conf=d3.range(28).map(k=>el(g,'rect',{width:7,height:11,rx:2,fill:[C.yel,C.ok,C.teal,C.acc,C.bad][k%5]}));
    const pose=(P,x,y,w,armsUp,extra)=>{const sw=Math.sin(w)*.45,bob=-Math.abs(Math.sin(w))*3;
      P.p.attr('transform',`translate(${x},${GY-y+bob})`);
      P.legs[0].attr('x1',-6).attr('y1',-22).attr('x2',-6+Math.sin(sw)*20).attr('y2',0);P.legs[1].attr('x1',6).attr('y1',-22).attr('x2',6-Math.sin(sw)*20).attr('y2',0);
      if(armsUp){P.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-13).attr('y2',-94);P.arms[1].attr('x1',14).attr('y1',-50).attr('x2',13).attr('y2',-94);}
      else{P.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-24-Math.sin(sw)*6).attr('y2',-26);P.arms[1].attr('x1',14).attr('y1',-50).attr('x2',24+Math.sin(sw)*6).attr('y2',-26);}
      P.head.attr('transform',extra||'');};
    return S=>{
      tgt.attr('opacity',S.tgt);
      S.cells.forEach((s,k)=>{cells[k].c.attr('transform',`translate(${f.cx(k)},${40+s.dy})`).attr('opacity',s.op);
        cells[k].b.attr('fill',mix(mix(C.cell,'#2b3354',s.hl),C.okbg,s.ok)).attr('stroke',mix(mix(C.line,C.yel,s.hl),C.ok,s.ok));});
      arc.attr('stroke-dashoffset',AL*(1-S.arc)).attr('opacity',S.arc?1:0);ans.attr('opacity',S.ans);
      cab.attr('opacity',S.cab);
      S.dr.forEach((s,k)=>{dr[k].d.attr('opacity',s.op).attr('transform',`translate(${-26*s.out},0)`);dr[k].b.attr('fill',mix(C.cell,C.okbg,s.glow)).attr('stroke',mix(C.line,C.ok,s.glow));});
      glass.attr('transform',`translate(${470-4},${S.glass.y+16})`).attr('opacity',S.glass.op);
      const sJ=S.sc.jump*34,kJ=S.kp.jump*34,carrying=!!S.sc.carry&&S.sc.cfree===0;
      pose(sc,S.sc.x,S.sc.hop+sJ,S.sc.w,carrying);
      const shake=Math.sin(S.kp.shake*Math.PI*6)*5*(S.kp.shake<1?1:0),nod=Math.sin(S.kp.nod*Math.PI*4)*4*(S.kp.nod<1?1:0);
      pose(kp,f.KPX,kJ,0,false,`translate(${shake},${nod})`);kp.p.attr('opacity',S.kp.op);
      // The card rides above Scout's head, or flies on its own path.
      const cx=S.sc.cfree>0?S.sc.cx:S.sc.x,cy=S.sc.cfree>0?S.sc.cy:GY-118-S.sc.hop-sJ;
      card.attr('transform',`translate(${cx},${cy})`).attr('opacity',S.sc.carry?1:0);cardT.text(S.sc.carry);
      const bx=Math.max(130,Math.min(500,S.sc.x));sb.b.attr('transform',`translate(${bx},${GY-170-S.sc.hop})`).attr('opacity',S.sc.bop);sb.t.text(S.sc.bub);
      kb.b.attr('transform',`translate(${f.KPX-80},${GY-155-kJ})`).attr('opacity',S.kp.sop);kb.t.text(S.kp.say);
      conf.forEach((r,k)=>{const t=S.conf,ok=t>0&&t<2;if(!ok){r.attr('opacity',0);return;}const x0=300+((k*97)%300)-80,sp=.5+((k*37)%10)/10;
        r.attr('opacity',t>1.6?(2-t)/.4:1).attr('transform',`translate(${x0+Math.sin(t*6+k)*14},${-20+t*170*sp}) rotate(${t*360*sp+k*40})`);});
    };
  }
}
};
// The captions in order, for the text version and the server-rendered page.
const pfCaps=id=>PFILM[id].phases().map(p=>p.c).filter((c,i,a)=>c&&c!==a[i-1]);
const pfSteps=(esc,id)=>`<details class="pv-all"><summary>Read what happens, as text</summary><ol>${pfCaps(id).map(c=>`<li>${esc(c)}</li>`).join('')}</ol></details>`;
