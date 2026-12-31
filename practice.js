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
  const ratings=reviewState();
  gs.forEach(({g},i)=>mountConfidence(m.secs[i],g.querySelectorAll('details.iq'),ratings));
  let lv='';document.querySelectorAll('.lv-f button').forEach(b=>{b.onclick=()=>{lv=b.dataset.lv;document.querySelectorAll('.lv-f button').forEach(x=>x.setAttribute('aria-pressed',x===b));run();};});
  const run=()=>{const w=f.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;gs.forEach(x=>{let k=0;x.d.forEach(d=>{const ok=(!lv||d.l===lv)&&w.every(t=>d.t.includes(t)||x.t.includes(t));d.e.hidden=!ok;if(ok)k++;});x.g.hidden=!k;n+=k;});c.textContent=!w.length&&!lv?'':n?n+(n===1?' question matches':' questions match'):'No questions match. Try a shorter word or another level.';};
  f.oninput=run;
  $('#iq-jump').onchange=e=>{const t=document.getElementById(e.target.value);if(t){if(t.hidden){f.value='';const a=document.querySelector('.lv-f button');a?a.click():run();}t.scrollIntoView();}e.target.value='';};
  const as=[...document.querySelectorAll('.rail a')],spy=()=>{if(!gs[0].g.isConnected){window.removeEventListener('scroll',spy);return;}let k=0;gs.forEach((x,j)=>{if(!x.g.hidden&&x.g.getBoundingClientRect().top<200)k=j;});as.forEach((a,j)=>a.classList.toggle('on',j===k));};
  window.addEventListener('scroll',spy,{passive:true});spy();
  all.onclick=()=>{const o=all.getAttribute('aria-pressed')!=='true';document.querySelectorAll('.iq-g .iq').forEach(d=>{d.open=o;});all.setAttribute('aria-pressed',o);all.textContent=o?'Hide all answers':'Show all answers';};
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-mock]');if(!b||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();MOCKSET=b.dataset.mock||null;goTo(mockUrl(MOCKSET));},true);

// Confidence is self-reported. Keep it separate from mock scores and missed answers.
let pendingReview=null;
const REVIEW_KEY='ir-confidence-v1';
const REVIEW_LABELS={again:"I don’t know",review:'Need revision',known:'I know this'};
const REVIEW_DAYS=[1,3,7,14];
function reviewState(){
  try {
    const data=JSON.parse(localStorage.getItem(REVIEW_KEY)||'{}');
    return Object.fromEntries(Object.entries(data).filter(([id,r])=>
      /^rev-[a-z0-9]+$/.test(id) && r && Object.keys(REVIEW_LABELS).includes(r.rating) &&
      typeof r.prompt==='string' && typeof r.lesson==='string' &&
      Number.isInteger(r.step) && r.step>=0 && r.step<REVIEW_DAYS.length &&
      typeof r.due==='string' && /^\d{4}-\d\d-\d\d$/.test(r.due) &&
      Number.isFinite(Date.parse(r.due)) && new Date(r.due).toISOString().slice(0,10)===r.due));
  } catch {return {};}
}
function nextReview(previous,rating,today){
  // Correct answers advance only on the due date or later. Struggling resets the interval.
  if(rating==='known' && previous?.rating==='known' && previous.due>today)return previous;
  const step=rating==='known'?Math.min((previous?.step??0)+1,REVIEW_DAYS.length-1):0;
  const date=new Date(today);
  date.setUTCDate(date.getUTCDate()+REVIEW_DAYS[step]);
  return {rating,step,due:date.toISOString().slice(0,10)};
}
function mountConfidence(lesson,items,state=reviewState()){
  items.forEach((item,i)=>{
    const prompt=strip(lesson.iq[i][0]);
    const id='rev-'+ivClip(lesson.id+':'+prompt);
    item.id=id;
    if(!PATHMODE && id===pendingReview){
      pendingReview=null;
      requestAnimationFrame(()=>item.querySelector('summary').focus());
    }
    const bar=document.createElement('div');
    bar.className='confidence';
    bar.innerHTML=`<div role="group" aria-label="How confident are you?">${Object.entries(REVIEW_LABELS).map(([key,label])=>`<button type="button" data-rating="${key}">${label}</button>`).join('')}<button type="button" data-clear hidden>Clear</button></div><small role="status"></small>`;
    item.append(bar);
    const status=bar.querySelector('small');
    function show(record){
      bar.querySelectorAll('[data-rating]').forEach(b=>b.setAttribute('aria-pressed',String(record?.rating===b.dataset.rating)));
      bar.querySelector('[data-clear]').hidden=!record;
      status.textContent=!record?'Rate your recall to schedule a review.':record.due<=prepToday()?'Due for review today':'Next review on '+record.due;
    }
    show(state[id]);
    bar.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const latest=reviewState();
      if(b.hasAttribute('data-clear'))delete latest[id];
      else latest[id]={...nextReview(latest[id],b.dataset.rating,prepToday()),lesson:lesson.id,prompt};
      try {localStorage.setItem(REVIEW_KEY,JSON.stringify(latest));}
      catch {status.textContent='Could not save this rating. Check browser storage.';return;}
      show(latest[id]);
      if(b.hidden)bar.querySelector('[data-rating]').focus();
    };
  });
}

function mountRevisionQueue(){
  const today=prepToday(), records=reviewState();
  const lessons=new Map(M.flatMap(m=>m.secs.map(s=>[s.id,m])));
  const entries=Object.entries(records).filter(([,r])=>lessons.has(r.lesson));
  if(!entries.length)return;
  const rank={again:0,review:1,known:2};
  entries.sort(([,a],[,b])=>a.due.localeCompare(b.due)||rank[a.rating]-rank[b.rating]);
  const due=entries.filter(([,r])=>r.due<=today);
  const weak=new Map();
  for(const [,r] of entries)if(r.rating!=='known'){
    const m=lessons.get(r.lesson);
    weak.set(m,(weak.get(m)||0)+1);
  }
  const focus=[...weak].sort((a,b)=>b[1]-a[1]).slice(0,3);
  const row=([id,r])=>`<div class="prep-row"><a data-review-id="${id}" href="${H(r.lesson)}${PATHMODE?'#'+id:''}"><small>${esc(lessons.get(r.lesson).title)} · ${REVIEW_LABELS[r.rating]} · ${r.due}</small>${esc(r.prompt)}</a></div>`;
  const section=document.createElement('section');
  section.id='revision-queue';
  section.innerHTML=`<h2>Revision queue</h2><p>${due.length} due today or earlier · ${entries.length} rated on this device</p>
    ${focus.length?`<p>Topics you marked for practice · ${focus.map(([m,n])=>esc(m.title)+' ('+n+')').join(' · ')}</p>`:''}
    ${due.slice(0,3).map(row).join('')}
    ${due.length>3?`<details><summary>More due (${due.length-3})</summary>${due.slice(3).map(row).join('')}</details>`:''}
    ${entries.length>due.length?`<details><summary>Upcoming · next review on ${entries[due.length][1].due}</summary>${entries.slice(due.length).map(row).join('')}</details>`:''}`;
  if(!PATHMODE)section.onclick=e=>{
    const link=e.target.closest('[data-review-id]');
    if(link)pendingReview=link.dataset.reviewId;
  };
  $('#prep').after(section);
}
