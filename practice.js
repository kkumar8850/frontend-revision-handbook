// "All interview questions" page for each module. The mock interview is in interview.js.
const QKEY='fe-iq-v1';let QM={};try{QM=JSON.parse(localStorage.getItem(QKEY)||'{}')||{}}catch(e){QM={}}
const saveQM=()=>{try{localStorage.setItem(QKEY,JSON.stringify(QM))}catch(e){}};
const qKey=(s,q)=>s.id+':'+strip(q[0]).slice(0,60);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let MOCKSET=null;

function questionsPage(m){
  const n=qCount(m);
  return `<div class="doc"><div class="doc-main">${pageHead(m,'Interview questions',n+' '+esc(m.title)+' interview questions','Answer out loud first, then open each one to compare.')}${m.qnote?`<div class="sec prose qnote">${m.qnote}</div>`:''}
  <div class="sec iqp"><div class="iq-bar"><input type="text" id="iq-find" placeholder="Filter, for example “cache”" aria-label="Filter questions" autocomplete="off"><select id="iq-jump" aria-label="Jump to a topic"><option value="">Jump to a topic</option>${m.secs.map(s=>`<option value="q-${s.id}">${esc(s.h)} (${s.iq.length})</option>`).join('')}</select><button class="btn" id="iq-all" aria-pressed="false">Show all answers</button><button class="btn iq-mk" data-mock="${m.id}">Mock interview</button></div>${lvFilter(m)}<p class="lbl" id="iq-count" role="status"></p>
  ${m.secs.map(s=>`<section class="iq-g" id="q-${s.id}"><h2><a href="${H(s.id)}">${esc(s.h)}</a></h2>${s.iq.map((q,i)=>`<details class="iq" data-lv="${lvOf(s.id,i)}"><summary><span>${q[0]}${lvChip(s.id,i)}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}</section>`).join('')}</div></div>
  <aside class="rail" aria-label="Topics on this page"><p>Topics</p><ol>${m.secs.map(s=>`<li><a href="#q-${s.id}" data-go="q-${s.id}">${esc(s.h)}</a></li>`).join('')}</ol></aside></div>`;
}
function mountQuestions(m){
  const f=$('#iq-find'),all=$('#iq-all'),c=$('#iq-count'),gs=[...document.querySelectorAll('.iq-g')].map(g=>({g,t:g.querySelector('h2').textContent.toLowerCase(),d:[...g.querySelectorAll('.iq')].map(e=>({e,l:e.dataset.lv,t:e.textContent.toLowerCase()}))}));
  let lv='';document.querySelectorAll('.lv-f button').forEach(b=>{b.onclick=()=>{lv=b.dataset.lv;document.querySelectorAll('.lv-f button').forEach(x=>x.setAttribute('aria-pressed',x===b));run();};});
  const run=()=>{const w=f.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;gs.forEach(x=>{let k=0;x.d.forEach(d=>{const ok=(!lv||d.l===lv)&&w.every(t=>d.t.includes(t)||x.t.includes(t));d.e.hidden=!ok;if(ok)k++;});x.g.hidden=!k;n+=k;});c.textContent=!w.length&&!lv?'':n?n+(n===1?' question matches':' questions match'):'No questions match. Try a shorter word or another level.';};
  f.oninput=run;
  $('#iq-jump').onchange=e=>{const t=document.getElementById(e.target.value);if(t){if(t.hidden){f.value='';const a=document.querySelector('.lv-f button');a?a.click():run();}t.scrollIntoView();}e.target.value='';};
  const as=[...document.querySelectorAll('.rail a')],spy=()=>{if(!gs[0].g.isConnected){window.removeEventListener('scroll',spy);return;}let k=0;gs.forEach((x,j)=>{if(!x.g.hidden&&x.g.getBoundingClientRect().top<200)k=j;});as.forEach((a,j)=>a.classList.toggle('on',j===k));};
  window.addEventListener('scroll',spy,{passive:true});spy();
  all.onclick=()=>{const o=all.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.iq-g .iq').forEach(d=>{d.open=o;});all.setAttribute('aria-pressed',o);all.textContent=o?'Hide all answers':'Show all answers';};
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-mock]');if(!b||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();MOCKSET=b.dataset.mock||null;goTo(mockUrl(MOCKSET));},true);
