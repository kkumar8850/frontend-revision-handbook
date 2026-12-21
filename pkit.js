// A small kit for acting out a problem with characters, used by pscenes.js.
// A scene has a cast (characters standing on the ground line), items (boxes, number chips,
// text, frames and lines) and a script of steps. Each step has a caption, a length in ms
// and actions that run together over that time, such as walk, say, pick, drop, move or set.
// pfScene turns a scene into a film that pfMount (coding.js) plays, pauses and scrubs.
const PFCOL={ink:'#e8ecf5',mute:'#aab6cf',yel:'#fcd34d',ok:'#51cf66',bad:'#ff8787',acc:'#8f8cff',teal:'#3bc9db',coral:'#ff9f6b',pink:'#f783ac',line:'#475577',cell:'#1c2742',okbg:'#173a2a',badbg:'#3a1d24',hlbg:'#2b3354',dark:'#14183a'};
const pfClone=o=>JSON.parse(JSON.stringify(o));

function pfScene(sp){
  const W=sp.w||640,H=sp.h||330,GY=sp.gy||300;
  const head=(S,a,k)=>{const A=S.A[a];return{x:A.x,y:GY-118-A.hop-A.jump*34-k*34};};
  const itemDefault={x:0,y:0,w:56,h:44,t:'',op:1,hl:0,ok:0,bad:0,dim:0,draw:1,x2:0,y2:0,size:0};
  const num=v=>typeof v==='number';
  // Each action reads the state as the step began (the film replays from the start), so
  // "from" values are simply the current ones.
  const ACT={
    walk:(S,p,a,x)=>{const A=S.A[a],s=A.x,q=pfEase(p);A.x=pfLerp(s,x,q);A.w=Math.abs(x-s)*q/11;},
    say:(S,p,a,t)=>{const A=S.A[a],same=A.bub===t;A.bub=t;A.said=S.si;A.bop=same?Math.max(A.bop,pfSeg(p,0,.2)):pfSeg(p,0,.2);},
    hush:(S,p,a)=>{const A=S.A[a];A.bop=A.bop*(1-pfSeg(p,0,.3));},
    hop:(S,p,a)=>{S.A[a].hop=Math.sin(Math.PI*p)*22;},
    jump:(S,p,a)=>{S.A[a].jump=Math.abs(Math.sin(Math.PI*2*p))*(1-p*.3);},
    shake:(S,p,a)=>{S.A[a].shake=p;},
    nod:(S,p,a)=>{S.A[a].nod=p;},
    show:(S,p,id)=>{const it=S.I[id],s=it.op;it.op=pfLerp(s,1,pfSeg(p,0,.4));},
    hide:(S,p,id)=>{const it=S.I[id],s=it.op;it.op=pfLerp(s,0,pfSeg(p,0,.4));},
    set:(S,p,id,o)=>{const it=S.I[id],q=pfEase(p);for(const k in o){if(num(o[k])&&num(it[k]))it[k]=pfLerp(it[k],o[k],q);else if(p>0)it[k]=o[k];}},
    move:(S,p,id,x,y,arc)=>{const it=S.I[id],q=pfEase(p),sx=it.x,sy=it.y;it.x=pfLerp(sx,x,q);it.y=pfLerp(sy,y,q)-Math.sin(Math.PI*q)*(arc||0);},
    pick:(S,p,a,id)=>{const it=S.I[id],A=S.A[a],q=pfEase(p);const k=A.hold.indexOf(id)>=0?A.hold.indexOf(id):A.hold.length,h=head(S,a,k);
      if(it.held!==a){it.x=pfLerp(it.x,h.x,q);it.y=pfLerp(it.y,h.y,q)-Math.sin(Math.PI*q)*30;}it.op=Math.max(it.op,pfSeg(p,0,.2));if(p>=1&&A.hold.indexOf(id)<0){A.hold.push(id);it.held=a;}},
    drop:(S,p,a,id,x,y)=>{const it=S.I[id],A=S.A[a],q=pfEase(p);const k=Math.max(0,A.hold.indexOf(id)),h=head(S,a,k);
      if(p>0){A.hold=A.hold.filter(z=>z!==id);it.held=null;}it.x=pfLerp(h.x,x,q);it.y=pfLerp(h.y,y,q)-Math.sin(Math.PI*q)*40;},
    give:(S,p,a,b,id)=>{const it=S.I[id],A=S.A[a],B=S.A[b],q=pfEase(p);const h=head(S,a,Math.max(0,A.hold.indexOf(id))),g=head(S,b,B.hold.length);
      if(p>0){A.hold=A.hold.filter(z=>z!==id);it.held=null;}it.x=pfLerp(h.x,g.x,q);it.y=pfLerp(h.y,g.y,q)-Math.sin(Math.PI*q)*30;if(p>=1){B.hold.push(id);it.held=b;}},
    party:(S,p)=>{S.party=p;}
  };
  const F={title:sp.title,sub:sp.sub,w:W,h:H,
    init(){const I={},A={};for(const k in sp.items)I[k]=Object.assign({},itemDefault,sp.items[k],{held:null});
      for(const k in sp.cast){const c=sp.cast[k];A[k]={x:c.x,hop:0,w:0,bub:'',bop:0,jump:0,shake:0,nod:0,hold:[]};}return{I,A,party:0};},
    phases(){let last='';return sp.steps.map((st,i)=>{const[c0,d,...acts]=st;const c=c0||last;last=c;return{c,d,f:(S,p)=>{S.si=i;
      // A speech bubble fades by itself two steps after it was said.
      for(const k in S.A){const A=S.A[k];if(A.bop>0&&A.said!=null&&A.said<i-1)A.bop*=1-pfSeg(p,0,.3);}
      // Bounces and wobbles last one step only.
      for(const k in S.A){const A=S.A[k];A.hop=0;A.jump=0;A.shake=0;A.nod=0;A.w=0;}if(S.party>=1)S.party=0;
      acts.forEach(a=>{const fn=ACT[a[0]];if(!fn)throw new Error('pfScene: unknown action '+a[0]);fn(S,p,...a.slice(1));});}};});},
    build(g){
      const C=PFCOL,col=n=>C[n]||n||C.ink;
      const el=(p,tag,a)=>{const e=p.append(tag);for(const k in a)e.attr(k,a[k]);return e;};
      const mix=(a,b,p)=>p<=0?a:p>=1?b:d3.interpolateRgb(a,b)(p);
      el(g,'line',{x1:10,x2:W-10,y1:GY,y2:GY,stroke:C.line,'stroke-width':2});
      const layers={back:el(g,'g',{}),mid:el(g,'g',{}),cast:el(g,'g',{}),top:el(g,'g',{}),talk:el(g,'g',{})};
      const R={};
      for(const id in sp.items){const it=sp.items[id],k=it.k||'box';
        if(k==='frame'){const e=el(layers.back,'g',{});R[id]={k,e,r:el(e,'rect',{rx:12,fill:'none',stroke:C.line,'stroke-width':2,'stroke-dasharray':it.dash?'5 5':null}),
          l:el(e,'text',{'font-size':14,fill:C.mute,'text-anchor':'middle'})};}
        else if(k==='line'){R[id]={k,e:el(layers.back,'path',{fill:'none','stroke-width':it.sw||3,pathLength:1,'stroke-dasharray':1,'stroke-linecap':'round'})};}
        else if(k==='text'){R[id]={k,e:el(layers.mid,'text',{'text-anchor':it.anchor||'start','font-weight':it.bold?700:400})};}
        else if(k==='chip'){const e=el(layers.top,'g',{});R[id]={k,e,r:el(e,'rect',{rx:10}),t:el(e,'text',{'text-anchor':'middle','font-weight':700})};}
        else{const e=el(layers.mid,'g',{});R[id]={k:'box',e,r:el(e,'rect',{rx:8,'stroke-width':2.5}),t:el(e,'text',{'text-anchor':'middle','font-weight':600}),s:it.sub!=null?el(e,'text',{'text-anchor':'middle','font-size':13,fill:C.mute}):null};}
      }
      const person=(c)=>{const p=el(layers.cast,'g',{}),cl=col(c.col||'teal'),legs=[0,1].map(()=>el(p,'line',{stroke:cl,'stroke-width':5,'stroke-linecap':'round'})),
        arms=[0,1].map(()=>el(p,'line',{stroke:cl,'stroke-width':5,'stroke-linecap':'round'}));el(p,'ellipse',{cx:0,cy:-40,rx:17,ry:21,fill:cl});
        const hd=el(p,'g',{});el(hd,'circle',{cx:0,cy:-74,r:15,fill:cl});[-5,5].forEach(x=>el(hd,'circle',{cx:x,cy:-76,r:2.6,fill:'#0b1020'}));
        el(hd,'path',{d:'M-6 -68 Q 0 -63 6 -68',fill:'none',stroke:'#0b1020','stroke-width':2,'stroke-linecap':'round'});
        if(c.glasses)[-5,5].forEach(x=>el(hd,'circle',{cx:x,cy:-76,r:5,fill:'none',stroke:'#0b1020','stroke-width':1.5}));
        if(c.hat)el(hd,'path',{d:'M-16 -84 L16 -84 L10 -98 L-10 -98 Z',fill:'#0b1020'});
        if(c.bow)el(hd,'path',{d:'M-4 -89 L-14 -95 L-14 -83 Z M4 -89 L14 -95 L14 -83 Z',fill:C.pink});
        const name=el(p,'text',{y:18,'text-anchor':'middle','font-size':13,fill:C.mute}).text(c.name||'');
        return{p,legs,arms,hd,name};};
      const P={};for(const k in sp.cast)P[k]=person(sp.cast[k]);
      const bub={};for(const k in sp.cast){const b=el(layers.talk,'g',{});bub[k]={b,r:el(b,'rect',{y:-18,height:36,rx:12,fill:C.ink}),tail:el(b,'path',{fill:C.ink}),t:el(b,'text',{y:6,'text-anchor':'middle','font-size':15,'font-weight':600,fill:C.dark}),last:null};}
      const conf=d3.range(30).map(k=>el(layers.talk,'rect',{width:7,height:11,rx:2,fill:[C.yel,C.ok,C.teal,C.acc,C.bad,C.pink][k%6]}));
      const last={};
      return S=>{
        for(const id in R){const r=R[id],it=S.I[id],o=it.op*(1-.6*it.dim);
          if(r.k==='frame'){r.e.attr('opacity',o);r.r.attr('x',it.x).attr('y',it.y).attr('width',it.w).attr('height',it.h).attr('stroke',mix(mix(C.line,C.yel,it.hl),C.ok,it.ok));
            if(last[id+'l']!==it.t){r.l.text(it.t);last[id+'l']=it.t;}r.l.attr('x',it.x+it.w/2).attr('y',it.y-8);continue;}
          if(r.k==='line'){r.e.attr('d',`M${it.x} ${it.y} L${it.x2} ${it.y2}`).attr('stroke',col(it.col||'acc')).attr('stroke-dashoffset',1-it.draw).attr('opacity',o);continue;}
          if(r.k==='text'){if(last[id]!==it.t){r.e.text(it.t);last[id]=it.t;}r.e.attr('x',it.x).attr('y',it.y).attr('font-size',it.size||16)
            .attr('fill',it.ok?mix(col(it.col||'ink'),C.ok,it.ok):it.bad?mix(col(it.col||'ink'),C.bad,it.bad):it.hl?mix(col(it.col||'ink'),C.yel,it.hl):col(it.col||'ink')).attr('opacity',o);continue;}
          let x=it.x,y=it.y;if(it.held){const A=S.A[it.held],h=head(S,it.held,Math.max(0,A.hold.indexOf(id)));x=h.x;y=h.y;}
          if(r.k==='chip'){const sz=it.size||20,w=Math.max(40,String(it.t).length*sz*.62+20);r.e.attr('transform',`translate(${x},${y})`).attr('opacity',o);
            r.r.attr('x',-w/2).attr('y',-sz*.9).attr('width',w).attr('height',sz*1.8).attr('fill',mix(mix(col(it.col||'yel'),C.ok,it.ok),C.bad,it.bad));
            if(last[id]!==it.t){r.t.text(it.t);last[id]=it.t;}r.t.attr('y',sz*.35).attr('font-size',sz).attr('fill',C.dark);continue;}
          r.e.attr('transform',`translate(${x},${y})`).attr('opacity',o);
          r.r.attr('width',Math.max(0,it.w)).attr('height',it.h).attr('fill',it.fill?col(it.fill):mix(mix(mix(C.cell,C.hlbg,it.hl),C.okbg,it.ok),C.badbg,it.bad))
            .attr('stroke',mix(mix(mix(C.line,C.yel,it.hl),C.ok,it.ok),C.bad,it.bad));
          if(last[id]!==it.t){r.t.text(it.t);last[id]=it.t;}r.t.attr('x',it.w/2).attr('y',it.h/2+(it.size||20)*.36).attr('font-size',it.size||20).attr('fill',C.ink);
          if(r.s){if(last[id+'s']!==it.sub){r.s.text(it.sub);last[id+'s']=it.sub;}r.s.attr('x',it.w/2).attr('y',it.h+17);}
        }
        for(const k in P){const A=S.A[k],Q=P[k],sw=Math.sin(A.w)*.45,bob=-Math.abs(Math.sin(A.w))*3,up=A.hold.length>0;
          Q.p.attr('transform',`translate(${A.x},${GY-A.hop-A.jump*34+bob})`);
          Q.legs[0].attr('x1',-6).attr('y1',-22).attr('x2',-6+Math.sin(sw)*20).attr('y2',0);Q.legs[1].attr('x1',6).attr('y1',-22).attr('x2',6-Math.sin(sw)*20).attr('y2',0);
          if(up){Q.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-13).attr('y2',-94);Q.arms[1].attr('x1',14).attr('y1',-50).attr('x2',13).attr('y2',-94);}
          else{Q.arms[0].attr('x1',-14).attr('y1',-50).attr('x2',-24-Math.sin(sw)*6).attr('y2',-26);Q.arms[1].attr('x1',14).attr('y1',-50).attr('x2',24+Math.sin(sw)*6).attr('y2',-26);}
          const sh=A.shake>0&&A.shake<1?Math.sin(A.shake*Math.PI*6)*5:0,nd=A.nod>0&&A.nod<1?Math.sin(A.nod*Math.PI*4)*4:0;Q.hd.attr('transform',`translate(${sh},${nd})`);
          Q.name.attr('opacity',A.jump?0:1);
          const B=bub[k],c=sp.cast[k];if(B.last!==A.bub){B.t.text(A.bub);B.last=A.bub;B.w=Math.max(60,A.bub.length*9.2+26);B.r.attr('x',-B.w/2).attr('width',B.w);}
          const by=c.by!=null?c.by:GY-150-A.hop-A.jump*34-(A.hold.length?A.hold.length*34:0),bx=Math.max(B.w/2+4,Math.min(W-B.w/2-4,A.x+(c.bx||0)));
          const tx=Math.max(-B.w/2+14,Math.min(B.w/2-14,A.x-bx));B.tail.attr('d',`M${tx-8} 17 L${tx} 30 L${tx+8} 17 Z`).attr('opacity',c.by!=null?0:1);
          B.b.attr('transform',`translate(${bx},${by})`).attr('opacity',A.bop);}
        conf.forEach((r,k)=>{const t=S.party;if(!(t>0&&t<1)){r.attr('opacity',0);return;}const x0=60+((k*97)%(W-120)),sp2=.6+((k*37)%10)/12;
          r.attr('opacity',t>.8?(1-t)/.2:1).attr('transform',`translate(${x0+Math.sin(t*9+k)*14},${-20+t*300*sp2}) rotate(${t*540*sp2+k*40})`);});
      };
    }
  };
  return F;
}
