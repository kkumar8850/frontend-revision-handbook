// "All interview questions" page for each module, and the mock interview.
const QKEY='fe-iq-v1';let QM={};try{QM=JSON.parse(localStorage.getItem(QKEY)||'{}')||{}}catch(e){QM={}}
const saveQM=()=>{try{localStorage.setItem(QKEY,JSON.stringify(QM))}catch(e){}};
const qKey=(s,q)=>s.id+':'+strip(q[0]).slice(0,60);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let MOCKSET=null;

function questionsPage(m){
  const n=qCount(m);
  return `<div class="doc"><div class="doc-main">${pageHead(m,'Interview questions',n+' '+esc(m.title)+' interview questions','Answer out loud first, then open each one to compare.')}
  <div class="sec iqp"><div class="iq-bar"><input type="text" id="iq-find" placeholder="Filter, for example “cache”" aria-label="Filter questions" autocomplete="off"><select id="iq-jump" aria-label="Jump to a topic"><option value="">Jump to a topic</option>${m.secs.map(s=>`<option value="q-${s.id}">${esc(s.h)} (${s.iq.length})</option>`).join('')}</select><button class="btn" id="iq-all" aria-pressed="false">Show all answers</button><button class="btn iq-mk" data-mock="${m.id}">Mock interview</button></div><p class="lbl" id="iq-count" role="status"></p>
  ${m.secs.map(s=>`<section class="iq-g" id="q-${s.id}"><h2><a href="${H(s.id)}">${esc(s.h)}</a></h2>${s.iq.map(q=>`<details class="iq"><summary><span>${q[0]}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}</section>`).join('')}</div></div>
  <aside class="rail" aria-label="Topics on this page"><p>Topics</p><ol>${m.secs.map(s=>`<li><a href="#q-${s.id}" data-go="q-${s.id}">${esc(s.h)}</a></li>`).join('')}</ol></aside></div>`;
}
function mountQuestions(m){
  const f=$('#iq-find'),all=$('#iq-all'),c=$('#iq-count'),gs=[...document.querySelectorAll('.iq-g')].map(g=>({g,t:g.querySelector('h2').textContent.toLowerCase(),d:[...g.querySelectorAll('.iq')].map(e=>({e,t:e.textContent.toLowerCase()}))}));
  const run=()=>{const w=f.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;gs.forEach(x=>{let k=0;x.d.forEach(d=>{const ok=w.every(t=>d.t.includes(t)||x.t.includes(t));d.e.hidden=!ok;if(ok)k++;});x.g.hidden=!k;n+=k;});c.textContent=!w.length?'':n?n+(n===1?' question matches':' questions match'):'No questions match. Try a shorter word.';};
  f.oninput=run;
  $('#iq-jump').onchange=e=>{const t=document.getElementById(e.target.value);if(t){if(t.hidden){f.value='';run();}t.scrollIntoView();}e.target.value='';};
  const as=[...document.querySelectorAll('.rail a')],spy=()=>{if(!gs[0].g.isConnected){window.removeEventListener('scroll',spy);return;}let k=0;gs.forEach((x,j)=>{if(!x.g.hidden&&x.g.getBoundingClientRect().top<200)k=j;});as.forEach((a,j)=>a.classList.toggle('on',j===k));};
  window.addEventListener('scroll',spy,{passive:true});spy();
  all.onclick=()=>{const o=all.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.iq-g .iq').forEach(d=>{d.open=o;});all.setAttribute('aria-pressed',o);all.textContent=o?'Hide all answers':'Show all answers';};
}

function mountMock(){
  const box=$('#mock');if(!box)return;
  let mods=new Set(MOCKSET?[MOCKSET]:['js','react']),count=10,missed=false,list=[],i=0,open=false,res=[],t0=0,tick=null;MOCKSET=null;
  const pool=()=>M.filter(m=>mods.has(m.id)).flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>({m,s,q,k:qKey(s,q)})))).filter(x=>!missed||QM[x.k]==='again');
  const stop=()=>{clearInterval(tick);tick=null;};
  const intro=on=>{const p=box.parentElement.querySelector('.prose');if(p)p.hidden=!on;};
  const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const focusH=()=>{const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'});}};
  function setup(){
    stop();intro(true);const n=pool().length,again=M.flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>qKey(s,q)))).filter(k=>QM[k]==='again').length;
    box.innerHTML=`<div class="mk-h"><h2>Choose your topics</h2><button class="lk" data-all>${mods.size===M.length?'Clear all':'Select all'}</button></div><div class="mk-mods" role="group" aria-label="Topics">${TRACKS.map(t=>(TRACKS.length>1?`<h3>${esc(t.title)}</h3>`:'')+t.groups.flatMap(g=>g[2]).map(id=>M.find(m=>m.id===id)).map(m=>`<button data-m="${m.id}" aria-pressed="${mods.has(m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)}</button>`).join('')).join('')}</div>
    <h2>How many questions?</h2><div class="pl-tabs" role="group" aria-label="Number of questions">${[5,10,20].map(c=>`<button data-c="${c}" aria-pressed="${c===count}">${c}</button>`).join('')}</div>
    ${again||missed?`<label class="mk-again"><input type="checkbox" id="mk-missed"${missed?' checked':''}> Only questions I need to review (${again} saved)</label>`:''}
    <p style="margin:26px 0 0"><button class="cta" data-start${n?'':' disabled'}>${n?`Start with ${Math.min(count,n)} ${Math.min(count,n)===1?'question':'questions'}`:'Start'}</button></p>${n?'':`<p class="lbl" role="status">${mods.size?'You have no saved questions in these topics.':'Choose at least one topic.'}</p>`}`;
  }
  function start(l){intro(false);list=l;i=0;res=[];ask();}
  function ask(){
    const x=list[i];open=false;t0=Date.now();stop();
    box.innerHTML=`<div class="mk-top"><span>Question ${i+1} of ${list.length}</span><span class="mk-t" aria-hidden="true">0:00</span></div><div class="mk-bar" aria-hidden="true"><i style="width:${i/list.length*100}%"></i></div>
    <div class="mk-card"><p class="lbl">${esc(x.m.title)}</p><h2>${x.q[0]}</h2><div id="mk-a"><p class="mk-tip">Say your answer out loud, as you would to an interviewer. Aim for one to two minutes.</p><button class="cta" data-show>Show the answer</button></div></div><p style="margin-top:18px"><button class="btn" data-end>End interview</button></p>`;
    const el=box.querySelector('.mk-t');tick=setInterval(()=>{if(!el.isConnected){stop();return;}el.textContent=clock(Math.round((Date.now()-t0)/1000));},1000);focusH();
  }
  function show(){
    stop();open=true;const x=list[i];x.sec=Math.round((Date.now()-t0)/1000);
    $('#mk-a').innerHTML=`<div class="prose mk-ans" tabindex="-1">${x.q[1]}</div><p class="lbl"><a href="${H(x.s.id)}">From the lesson: ${esc(x.s.h)}</a></p><h3>How did you do?</h3><div class="mk-rate"><button class="btn" data-r="know">Got it</button><button class="btn" data-r="part">Partly</button><button class="btn" data-r="again">Missed it</button></div>`;
    $('#mk-a .mk-ans').focus({preventScroll:true});
  }
  function rate(r){const x=list[i];res.push({x,r});if(r==='know')delete QM[x.k];else QM[x.k]='again';saveQM();i++;if(i<list.length)ask();else end();}
  function end(){
    stop();if(!res.length){setup();return;}
    const g=res.filter(r=>r.r==='know').length,w=res.filter(r=>r.r!=='know'),avg=Math.round(res.reduce((t,r)=>t+r.x.sec,0)/res.length);
    box.innerHTML=`<h2>${g===res.length?'You got all '+g+' right':'You got '+g+' of '+res.length}</h2><p class="lead" style="margin:6px 0 0">Average time before showing the answer: ${clock(avg)}.${w.length?' The questions below are saved for review.':''}</p>
    ${w.length?`<ul class="mk-list">${w.map(r=>`<li><b>${r.x.q[0]}</b><span>${r.r==='part'?'Partly':'Missed'}. Read <a href="${H(r.x.s.id)}">${esc(r.x.s.h)}</a></span></li>`).join('')}</ul>`:''}
    <div class="hero-actions">${w.length?`<button class="cta" data-retry>Try these ${w.length===1?'again':w.length+' again'}</button>`:''}<button class="cta${w.length?' ghost':''}" data-new>New interview</button></div>`;focusH();
  }
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.m){mods.has(d.m)?mods.delete(d.m):mods.add(d.m);setup();box.querySelector(`[data-m="${d.m}"]`).focus();}
    else if('all' in d){mods=mods.size===M.length?new Set():new Set(M.map(m=>m.id));setup();box.querySelector('[data-all]').focus();}
    else if(d.c){count=+d.c;setup();box.querySelector(`[data-c="${d.c}"]`).focus();}
    else if('start' in d)start(shuffle(pool()).slice(0,count));else if('show' in d)show();else if(d.r)rate(d.r);else if('end' in d)end();
    else if('retry' in d)start(shuffle(res.filter(r=>r.r!=='know').map(r=>r.x)));else if('new' in d)setup();};
  box.onchange=e=>{if(e.target.id==='mk-missed'){missed=e.target.checked;setup();$('#mk-missed')?.focus();}};
  setup();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mock]');if(b){MOCKSET=b.dataset.mock||null;goTo('mock-interview');}});
