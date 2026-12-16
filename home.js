// The interactive homepage, the About/Privacy pages and reading history.
const VKEY='fe-visited-v1';let VIS={ids:[],last:null,plan:'3d'};
try{const v=JSON.parse(localStorage.getItem(VKEY)||'{}');if(v&&Array.isArray(v.ids))VIS=Object.assign(VIS,v);}catch(e){}
const saveVIS=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VIS))}catch(e){}};
const markVisit=id=>{if(!VIS.ids.includes(id))VIS.ids.push(id);VIS.last=id;saveVIS();};
const findLesson=id=>{for(const m of M){const s=m.secs.find(x=>x.id===id);if(s)return{m,s};}return null;};
const qCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
function planHTML(p){
  if(!p.days)return `<ol class="pl-mods">${M.map(m=>{const n=m.secs.filter(s=>VIS.ids.includes(s.id)).length;return `<li><a href="${H(m.secs[0].id)}" style="--mc:${MC(m.id)}"><b>${esc(m.title)}</b><span>${n?n+' of '+m.secs.length+' opened':m.secs.length+' lessons'}</span></a></li>`}).join('')}</ol>`;
  return `<ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span>Day ${i+1}</span>${esc(t)}</h3><ul>${ids.map(id=>{const f=findLesson(id);return f?`<li><a href="${H(id)}" style="--mc:${MC(f.m.id)}"${VIS.ids.includes(id)?' class="seen"':''}>${esc(f.s.h)}${VIS.ids.includes(id)?'<span class="vh"> (opened)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;
}
function home(){
  const total=M.reduce((t,m)=>t+m.secs.length,0),qs=M.reduce((t,m)=>t+qCount(m),0),last=VIS.last&&findLesson(VIS.last);
  return `<section class="hero2"><div class="h-text"><h1>Revise frontend for your next interview</h1>
  <p class="lead">${total} visual lessons and ${qs.toLocaleString('en-IN')} interview questions with answers, from HTML to system design. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${H(last.s.id)}">Continue: ${esc(last.s.h)}</a><a class="cta ghost" href="#plans" data-go="plans">Revision plans</a>`:`<a class="cta" href="#plans" data-go="plans">Choose a revision plan</a><a class="cta ghost" href="${H('mock-interview')}">Try a mock interview</a>`}</div></div>
  <div class="pz" id="pz" aria-live="polite"></div></section>
  <section class="h-sec" id="plans"><h2>How much time do you have?</h2><div class="pl-tabs" role="group" aria-label="Revision plan">${PLANS.map(p=>`<button data-plan="${p.id}" aria-pressed="${p.id===VIS.plan}">${p.tab}</button>`).join('')}</div><div id="planbox"></div></section>
  <section class="h-sec"><h2>Practise the questions</h2><p class="pl-note">Read every question for a topic, or start a <a href="${H('mock-interview')}">mock interview</a> that asks them in random order.</p><ul class="q-links">${M.map(m=>`<li><a href="${H('questions-'+m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)} <span>${qCount(m)}</span></a></li>`).join('')}</ul></section>
  <section class="h-sec"><h2>All modules</h2>${HGROUPS.map(([t,s,ids])=>`<div class="mg"><div class="mg-h"><h3>${t}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=M.find(x=>x.id===id);return `<li><a href="${H(id)}" style="--mc:${MC(id)}"><span class="mg-t">${esc(m.title)}</span><span class="mg-m">${esc(m.meta)}</span><span class="mg-n">${m.secs.length} lessons, ${qCount(m)} questions${SC[id]!=null?`<br>Quiz best ${SC[id]}/${m.quiz.length}`:''}</span></a></li>`}).join('')}</ul></div>`).join('')}
  ${Object.keys(SC).length?'<p style="margin:20px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</section>`;
}
function mountHome(){
  const box=$('#pz'),pb=$('#planbox');if(!box)return;let i=0,pick=null;
  const draw=()=>{const p=PUZZLES[i];
    box.innerHTML=`<p class="pz-q">${esc(p.q)}</p><pre class="nocopy"><code>${esc(p.code)}</code></pre><div class="pz-o">${p.o.map((o,k)=>`<button data-k="${k}"${pick!=null?' disabled':''} class="${pick==null?'':k===p.a?'right':k===pick?'wrong':''}">${esc(o)}</button>`).join('')}</div>${pick==null?'':`<p class="pz-e"><b>${pick===p.a?'Correct.':'Not quite. The answer is '+esc(p.o[p.a])+'.'}</b> ${esc(p.e)}</p>`}<div class="pz-f">${pick==null?'<span>A typical interview question. Pick an answer.</span>':`<a href="${H(p.l)}">Read about ${esc(p.t)}</a>`}<button data-next>${pick==null?'Skip':'Next question'}</button></div>`;};
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled){pick=+b.dataset.k;draw();const n=box.querySelector('.pz-f a');if(n)n.focus({preventScroll:true});return;}
    if(e.target.closest('[data-next]')){i=(i+1)%PUZZLES.length;pick=null;draw();box.querySelector('[data-k]').focus({preventScroll:true});}};
  draw();
  const plan=()=>{const p=PLANS.find(x=>x.id===VIS.plan)||PLANS[0];pb.innerHTML=`<p class="pl-note">${p.note}</p>`+planHTML(p);document.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.plan===p.id));};
  $('.pl-tabs').onclick=e=>{const b=e.target.closest('[data-plan]');if(b){VIS.plan=b.dataset.plan;saveVIS();plan();}};
  plan();
}
const infoPage=k=>`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div>${k==='mock-interview'?'<div id="mock"></div>':''}</div>`;
