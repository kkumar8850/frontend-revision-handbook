// The account in the browser: the sign-in button in the header, the saved interviews, the profile and the payment.
// The login itself is kept with the English interview (ENP in english.js), because that came first.
const acDay=(d,y)=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(y&&{year:'numeric'})});
const acX=()=>homeX(),acName=()=>((ENP.user&&ENP.user.name)||'').trim(),acUuid=()=>crypto.randomUUID?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
const AC_ERR='Your account can’t be reached. Check your connection and try again.';
const PERSON='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c1.2-4 4-5.5 7.500-5.500s6.300 1.500 7.500 5.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function acHead(){const b=$('#ac-btn');if(!b)return;if(!EN_ON){b.hidden=true;return;}const on=!!ENP.token,n=acName();b.href=H('dashboard');b.classList.toggle('on',on);b.setAttribute('aria-label',on?'Your dashboard':'Sign in');
  b.innerHTML=on?(n?`<b>${esc([...n][0].toUpperCase())}</b>`:PERSON):PERSON+'<span>Sign in</span>';if(PAGES[curId()]&&PAGES[curId()].acc&&curId()!=='pricing')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
function acOut(){enCall('logout').catch(()=>{});for(const k of ['token','left','user','plans','want','admin','last'])delete ENP[k];enSave();acHead();}
// Google's own button. cb gets nothing when it worked, or a message.
async function acGoogle(el,cb){
  let busy=false;const fail=()=>{if(el.isConnected){el.innerHTML='<p class="iv-note" role="alert">The Google sign-in could not load. Check your connection or your ad blocker, then <button class="lk">try again</button>.</p>';el.querySelector('button').onclick=e=>{e.stopPropagation();enGoogle=null;el.innerHTML='';acGoogle(el,cb);};}};
  const signed=async r=>{if(busy)return;busy=true;let m='';try{const j=await enCall('login',{credential:r&&r.credential});ENP.token=j.token;enSave();acHead();}catch(e){m=EN_MSG[e.message]||EN_MSG.sign_in_failed;}busy=false;cb(m);};
  try{await enLoadGoogle();}catch(e){}if(!el.isConnected)return;
  try{const g=window.google.accounts.id;g.initialize({client_id:GOOGLE_ID,callback:signed,auto_select:false});g.renderButton(el,{theme:'filled_blue',size:'large',text:'signin_with',shape:'pill',locale:'en'});}catch(e){fail();}
}

// ---- Saving a technical interview ----
// IVP.pend has the interviews that aren't in an account yet. own: the person was signed in, so they go there by themselves later.
function acPend(it,own){IVP.pend=[{...it,own},...(IVP.pend||[]).filter(x=>x.id!==it.id)].slice(0,5);ivSave();}
function acSent(id){IVP.pend=(IVP.pend||[]).filter(x=>x.id!==id);if(!IVP.pend.length)delete IVP.pend;ivSave();}
async function acKeep(it){const {own,...x}=it;if(!ENP.token){acPend(x,false);return 'out';}acPend(x,true);try{await enCall('keep',x);acSent(x.id);return 'ok';}catch(e){if(e.message==='bad_request')acSent(x.id);return 'later';}}
const acTell=(el,how)=>{if(el&&el.isConnected)el.innerHTML=how==='ok'?`Saved in your account. <a href="${H('interview-history')}">See all your interviews</a>`:how==='out'?`Saved in this browser only. <a href="${H('dashboard')}">Sign in</a> to keep it in your account and see it on every device.`:'We couldn’t reach your account. This interview is saved in this browser, and is added the next time you open your dashboard.';};

// ---- Pages ----
function mountAccount(id){
  const box=$('#acc');if(!box)return;const x=acX(),alive=()=>box.isConnected;let list=null,note='';
  if(!EN_ON){box.innerHTML=id==='pricing'?priceHTML(x,'<p>Opens soon.</p>'):'<p>Accounts open soon.</p>';return;}
  const say=(t,bad)=>{const s=box.querySelector('.ac-note');if(s){s.textContent=t;s.classList.toggle('bad',!!bad);}};
  const noteHTML=()=>{const t=note;note='';return `<p class="ac-note" role="status">${t}</p>`;};
  const fail=()=>{if(!alive())return;box.innerHTML=`<div class="ac-p"><p role="alert">${AC_ERR}</p><button class="btn" data-again>Try again</button></div>`;};
  const tabs=()=>{const t=document.querySelector('.ac-tabs');if(t&&!ENP.admin)t.querySelector('[data-adm]')?.remove();else if(t&&!t.querySelector('[data-adm]'))t.insertAdjacentHTML('beforeend',`<a href="${H('admin')}" data-adm${id==='admin'?' aria-current="page"':''}>Users</a>`);};
  const draw=()=>{tabs();acHead();id==='pricing'?pricing():ENP.token?({dashboard:dash,'interview-history':history_,profile,admin}[id])():signIn();};
  const wait=()=>{box.innerHTML='<p class="ac-wait" role="status">Loading…</p>';};

  function signIn(){
    const n=(IVP.pend||[]).length;
    box.innerHTML=`<div class="ac-in"><section class="ac-p"><h2>Sign in to see your progress</h2><ul class="ac-ok"><li>Every mock interview, with your answers and the feedback</li><li>How your scores change, and which topics to revise next</li><li>Your English reviews, on every device</li></ul>${n?`<p>${n===1?'One interview':n+' interviews'} from this browser can be added after you sign in.</p>`:''}<div class="en-g" data-google></div>${noteHTML()}<p class="ac-small">We save your name, your email and the interviews you do. You can delete all of it on your profile page. <a href="${H('privacy')}">Privacy</a></p></section>${localHTML()}</div>`;
    acGoogle(box.querySelector('[data-google]'),m=>{if(!alive())return;note=m;draw();});
  }
  // What this browser knows without an account.
  function localHTML(){const a=reviewedStore.read().length,b=Object.keys(cxDone()).length,c=Object.keys(SC).length;
    return `<section class="ac-p ac-loc"><h2>Studied in this browser</h2><dl><div><dt>Lessons reviewed</dt><dd>${a}</dd></div><div><dt>Coding problems solved</dt><dd>${b}</dd></div><div><dt>Quizzes taken</dt><dd>${c}</dd></div></dl>${a+b+c?'':`<p class="ac-small">Nothing yet. <a href="${H('home')}">Pick a subject</a>, or <a href="${H('practice-problems')}">solve a problem</a>.</p>`}</section>`;}
  async function load(){
    const mine=(IVP.pend||[]).filter(p=>p.own);for(const p of mine)await acKeep(p);
    const [,h]=await Promise.all([enCall('me'),enCall('history')]);list=h.list;tabs();
  }
  const pendHTML=()=>{const p=(IVP.pend||[]).filter(p=>!p.own);return p.length?`<section class="ac-p ac-pend"><p><b>${p.length===1?'One interview':p.length+' interviews'} in this browser ${p.length===1?'isn’t':'aren’t'} in your account yet.</b> Add ${p.length===1?'it':'them'} only if you did ${p.length===1?'it':'them'} yourself.</p><div class="ac-row"><button class="btn pri" data-add>Add to my account</button><button class="btn" data-dropp>Delete from this browser</button></div></section>`:'';};
  const levelName=l=>({j:'0 to 2 years',m:'2 to 5 years',s:'5 years or more',l:'Team delivery',a:'System design'})[l]||'';
  const topics=it=>Object.keys(it.tp||{}).map(k=>(M.find(m=>m.id===k)||{}).title).filter(Boolean);
  const itemHTML=it=>`<li><button data-open="${it.id}"><span class="ac-sc">${it.s}</span><span class="ac-t"><b>${it.k==='english'?'English interview':esc(topics(it).slice(0,3).join(', ')+(topics(it).length>3?` and ${topics(it).length-3} more`:'')||'Mock interview')}</b><small>${it.k==='english'?'':levelName(it.l)+', '}${it.n} ${it.n===1?'answer':'answers'}, ${acDay(it.d,true)}</small></span></button></li>`;
  const mean=a=>Math.round(a.reduce((t,v)=>t+v,0)/a.length);

  async function dash(){
    wait();try{await load();}catch(e){if(!alive())return;if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else fail();return;}if(!alive())return;acHead();
    const u=ENP.user||{},mock=list.filter(i=>i.k==='mock'),eng=list.filter(i=>i.k==='english'),tp={};
    mock.forEach(i=>{for(const k in i.tp||{}){const t=tp[k]||(tp[k]=[0,0]);t[0]+=i.tp[k][0];t[1]+=i.tp[k][1];}});
    const weak=Object.entries(tp).map(([k,[n,s]])=>({m:M.find(m=>m.id===k),n,s:Math.round(s/n)})).filter(t=>t.m&&t.s<75).sort((a,b)=>a.s-b.s).slice(0,4);
    const days=u.date?Math.ceil((new Date(u.date+'T00:00')-new Date(new Date().toDateString()))/864e5):null,first=acName().split(' ')[0];
    const when=days==null||days<0?'':days===0?'Your interview is today. Good luck.':`${days} ${days===1?'day':'days'} until your interview.`;
    const h=document.querySelector('.ac-h h1');if(h&&first)h.textContent='Hello, '+first;
    const next=!mock.length?['Do your first mock interview','Answer a few questions by voice or keyboard. You see what was right and what was missing.','mock-interview','Start a mock interview']
      :weak.length&&weak[0].s<60?[`Revise ${weak[0].m.title}`,`Your answers on it score ${weak[0].s}% on average, the lowest of your topics.`,weak[0].m.id,'Open the lessons']
      :!eng.length&&ENP.left?['Try the English interview','You have a free session. AI corrects your sentences and shows a better version.','english-mock-interview','Start speaking']
      :['Do another mock interview','Scores move most when you practice a little every few days.','mock-interview','Start a mock interview'];
    box.innerHTML=`${noteHTML()}${pendHTML()}<section class="ac-next"><div><p class="ac-k">${when||'Next step'}</p><h2>${esc(next[0])}</h2><p>${esc(next[1])}</p></div><a class="cta" href="${H(next[2])}">${next[3]}</a></section>
    <dl class="ac-n"><div><dt>Technical interviews</dt><dd>${mock.length}</dd><small>${mock.length?`Average score ${mean(mock.map(i=>i.s))}%`:'None yet'}</small></div><div><dt>English interviews</dt><dd>${eng.length}</dd><small>${eng.length?`Average score ${mean(eng.map(i=>i.s))} of 100`:'None yet'}</small></div><div><dt>English sessions left</dt><dd>${ENP.left}</dd><small>${ENP.left?`<a href="${H('english-mock-interview')}">Use one now</a>`:enMore()}</small></div></dl>
    ${mock.length>1||eng.length>1?`<div class="ac-two">${mock.length>1?trend('Technical scores',mock,'%'):''}${eng.length>1?trend('English scores',eng,''):''}</div>`:''}
    <div class="ac-two"><section class="ac-p"><div class="ac-hd"><h2>Latest interviews</h2>${list.length>4?`<a href="${H('interview-history')}">See all ${list.length}</a>`:''}</div>${list.length?`<ul class="ac-l">${list.slice(0,4).map(itemHTML).join('')}</ul>`:'<p class="ac-small">Your interviews appear here after you finish them.</p>'}</section>
    ${weak.length?`<section class="ac-p"><h2>Topics to revise first</h2><ul class="ac-w">${weak.map(t=>`<li><a href="${H(t.m.id)}">${esc(t.m.title)}</a><span>${t.n} ${t.n===1?'answer':'answers'}</span><b>${t.s}%</b><i aria-hidden="true"><em style="width:${t.s}%"></em></i></li>`).join('')}</ul></section>`:''}${localHTML()}</div>`;
  }
  // One line for one kind of interview, oldest on the left. The list below it has the same numbers as text.
  function trend(t,a,unit){const p=a.slice(0,12).reverse(),W=520,T=150,L=34,px=i=>L+(W-L-44)*i/(p.length-1),py=s=>12+(T-24)*(1-s/100),last=p[p.length-1];
    return `<section class="ac-p ac-tr"><h2>${t}</h2><div class="ac-g"><svg viewBox="0 0 ${W} ${T+22}" role="img" aria-label="${t}, oldest first: ${p.map(i=>i.s+unit).join(', ')}">${[0,50,100].map(v=>`<line x1="${L}" x2="${W-10}" y1="${py(v)}" y2="${py(v)}" class="gr"/><text x="${L-8}" y="${py(v)+4}" text-anchor="end">${v}</text>`).join('')}<polyline points="${p.map((i,k)=>px(k).toFixed(1)+','+py(i.s).toFixed(1)).join(' ')}"/>${p.map((i,k)=>`<g tabindex="0" data-tip="${acDay(i.d)}: ${i.s}${unit}" data-x="${(px(k)/W*100).toFixed(1)}" data-y="${(py(i.s)/(T+22)*100).toFixed(1)}"><circle cx="${px(k).toFixed(1)}" cy="${py(i.s).toFixed(1)}" r="16" class="hit"/><circle cx="${px(k).toFixed(1)}" cy="${py(i.s).toFixed(1)}" r="4.5"/></g>`).join('')}<text class="v" x="${px(p.length-1)+10}" y="${py(last.s)+5}">${last.s}${unit}</text><text x="${L}" y="${T+18}">${acDay(p[0].d)}</text><text x="${px(p.length-1)}" y="${T+18}" text-anchor="end">${acDay(last.d)}</text></svg><span class="ac-tip" hidden></span></div></section>`;}
  const tip=e=>{const g=e.target.closest&&e.target.closest('[data-tip]');box.querySelectorAll('.ac-tip').forEach(t=>{t.hidden=true;});if(!g||e.type==='focusout')return;const t=g.closest('.ac-g').querySelector('.ac-tip');t.textContent=g.dataset.tip;t.style.left=g.dataset.x+'%';t.style.top=g.dataset.y+'%';t.hidden=false;};
  box.addEventListener('mouseover',tip);box.addEventListener('focusin',tip);box.addEventListener('focusout',tip);box.addEventListener('mouseleave',tip);

  // ---- Interviews ----
  let kind='',shown=20;
  async function history_(){
    const at=PATHMODE&&/^#i=([a-z0-9-]{20,40})$/.exec(location.hash);
    if(!list){wait();try{await load();}catch(e){if(!alive())return;if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else fail();return;}if(!alive())return;}
    if(at){open_(at[1]);return;}listing();
  }
  function listing(){
    const a=list.filter(i=>!kind||i.k===kind),cnt=k=>list.filter(i=>i.k===k).length;document.querySelector('.ac-h')?.classList.remove('ac-slim');
    box.innerHTML=`${noteHTML()}${pendHTML()}${list.length?`<div class="pl-tabs" role="group" aria-label="Kind of interview">${[['','All',list.length],['mock','Technical',cnt('mock')],['english','English',cnt('english')]].map(([k,t,n])=>`<button data-kind="${k}" aria-pressed="${k===kind}">${t} ${n}</button>`).join('')}</div><section class="ac-p ac-all">${a.length?`<ul class="ac-l">${a.slice(0,shown).map(itemHTML).join('')}</ul>${a.length>shown?'<button class="btn" data-more>Show more</button>':''}`:'<p>None of this kind yet.</p>'}</section>`
      :`<section class="ac-p"><h2>No interviews yet</h2><p>After you finish a mock interview or an English session, your answers and the feedback are saved here.</p><div class="ac-row"><a class="cta" href="${H('mock-interview')}">Technical interview</a><a class="cta ghost" href="${H('english-mock-interview')}">English interview</a></div></section>`}`;
  }
  let cur=null;
  async function open_(iid,push){
    if(id!=='interview-history'){location.href=H('interview-history')+(PATHMODE?'#i='+iid:'');return;}
    if(push&&PATHMODE)history.pushState(null,'',location.pathname+'#i='+iid);wait();
    let it;try{it=(await enCall('interview',{id:iid})).it;}catch(e){if(!alive())return;if(e.message==='unknown_interview'){note='That interview isn’t in your account any more.';back();}else if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else fail();return;}if(!alive())return;
    cur=it;document.querySelector('.ac-h')?.classList.add('ac-slim');
    const del=`<section class="ac-p ac-del"><button class="btn" data-del>Delete this interview</button></section>`,top=`<p class="ac-bk"><button class="lk" data-back>Back to all interviews</button></p>`;
    if(it.k==='english'){box.innerHTML=top+`<div class="ac-en">${enResultHTML(it.r,it.a,`English interview, ${acDay(it.d,true)}`)}</div>`+del;}
    else{const done=it.a.filter(r=>!r.skip),li=(t,a,c)=>a&&a.length?`<h4>${t}</h4><ul class="ac-pts ${c}">${a.map(p=>`<li>${p}</li>`).join('')}</ul>`:'';
      box.innerHTML=top+`<section class="ac-p ac-top"><p class="ac-big">${it.s}<small>%</small></p><div><h2>Technical interview, ${acDay(it.d,true)}</h2><p>${levelName(it.l)}. ${done.length} answered${it.a.length>done.length?`, ${it.a.length-done.length} skipped`:''}${it.mins?`, ${it.mins} ${it.mins===1?'minute':'minutes'}`:''}.</p></div></section>
      <section class="ac-p"><h2>Your answers</h2>${it.a.map((r,i)=>{const m=M.find(m=>m.id===r.m),s=m&&m.secs.find(s=>s.id===r.h);return `<details class="iq"${i?'':' open'}><summary><span><span class="ac-pc">${r.skip?'Skipped':r.s+'%'}</span>${esc(r.q||(s?s.h:''))}</span></summary><div class="ac-d">${r.skip?'':`<h4>Your answer</h4><p class="ac-y">${esc(r.t)}</p>${li('Not right',(r.bad||[]).map(b=>(b.said?`<b>${esc(b.said)}</b> `:'')+esc(b.why)),'no')}${li('What was missing',(r.miss||[]).map(esc),'')}${r.note?`<h4>Tip</h4><p>${esc(r.note)}</p>`:''}<p class="ac-small">${r.ok?'You marked this answer as right.':r.ai?'Checked by AI, which can be wrong.':'Scored automatically, by comparing it with our answer.'}</p>`}${s?`<p><a href="${H(s.id)}">Revise: ${esc(s.h)}</a></p>`:''}</div></details>`;}).join('')}</section>`+del;}
    window.scrollTo(0,0);const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  }
  function back(){cur=null;if(PATHMODE&&location.hash)history.replaceState(null,'',location.pathname);IV_IO.hush&&IV_IO.hush();listing();window.scrollTo(0,0);}
  const pop=()=>{if(!alive()){window.removeEventListener('popstate',pop);return;}if(id==='interview-history'&&ENP.token&&list)history_();};if(id==='interview-history'&&PATHMODE)window.addEventListener('popstate',pop);

  // ---- Profile ----
  async function profile(){
    if(!ENP.user)wait();try{await enCall('me');}catch(e){if(!alive())return;if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else fail();return;}if(!alive())return;acHead();const u=ENP.user;
    box.innerHTML=`<form class="ac-p ac-f" novalidate><h2>About you</h2><label><span>Name</span><input name="name" maxlength="80" autocomplete="name" value="${esc(u.name)}"></label><div class="ac-ro"><span>Email</span><p>${esc(u.email||'Sign in again to add it')}</p><small>It comes from your Google account.</small></div>
    <label><span>Role you’re preparing for</span><input name="goal" maxlength="80" list="ac-roles" placeholder="For example, Java backend" value="${esc(u.goal)}"><datalist id="ac-roles">${ROLES.map(r=>`<option value="${esc(r.title)}">`).join('')}</datalist></label>
    <label><span>Experience</span><select name="level"><option value="">Choose</option>${[['j','0 to 2 years'],['m','2 to 5 years'],['s','5 years or more']].map(([k,t])=>`<option value="${k}"${k===u.level?' selected':''}>${t}</option>`).join('')}</select></label>
    <label><span>Interview date</span><input name="date" type="date" value="${esc(u.date)}"></label><div class="ac-row"><button class="btn pri" type="submit">Save</button>${noteHTML()}</div></form>
    <section class="ac-p"><h2>Your data</h2><p>Download your profile, your interviews with all answers, and your payments as one file.</p><div class="ac-row"><button class="btn" data-export>Download my data</button><button class="btn" data-signout>Sign out</button></div></section>
    <section class="ac-p ac-zone"><h2>Delete your account</h2><p>This deletes your name, email, answers and reviews from our server. It can’t be undone. We keep only the number of sessions used, and your payment records, for our accounts.</p><div class="ac-row" data-zone><button class="btn" data-erase>Delete my account</button></div></section>`;
  }
  box.addEventListener('submit',async e=>{e.preventDefault();if(id==='admin')return;const f=e.target,b=f.querySelector('[type=submit]'),v=Object.fromEntries(new FormData(f));if(!v.name.trim()){say('Write your name first.',true);f.name.focus();return;}b.disabled=true;say('Saving…');
    try{await enCall('profile',v);acHead();say('Saved.');}catch(x){say(ENP.token?AC_ERR:EN_MSG.signed_out_short,true);}b.disabled=false;});

  // ---- The owner's list of users and sales ----
  const A={q:'',sort:'seen',from:0};
  async function admin(){
    if(!box.querySelector('.ac-ut'))wait();let j;const ask=JSON.stringify(A);
    try{j=await enCall('users',A);}catch(e){if(!alive())return;if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else if(e.message==='not_found'){box.innerHTML='<div class="ac-p"><h2>This page is for the owner of the site</h2><p>Your own interviews and sessions are on your dashboard.</p><div class="ac-row"><a class="cta" href="'+H('dashboard')+'">Open my dashboard</a></div></div>';}
      else if(e.message==='no_database')box.innerHTML='<div class="ac-p"><h2>The database isn’t connected yet</h2><p>Create it in Cloudflare and put its ID into api/wrangler.jsonc. The steps are in api/README.md, under “The list of users”.</p></div>';else fail();return;}
    if(!alive()||ask!==JSON.stringify(A))return;const s=j.stats,inr=n=>'₹'+Number(n).toLocaleString('en-IN'),had=document.activeElement&&document.activeElement.name==='q',num=n=>Number(n).toLocaleString('en-IN');
    const lv=l=>({j:'0 to 2 years',m:'2 to 5 years',s:'5 years or more'})[l]||'';
    box.innerHTML=`<dl class="ac-n ac-n4"><div><dt>Users</dt><dd>${num(s.total)}</dd><small>${num(s.fresh)} new and ${num(s.active)} active in the last 7 days</small></div><div><dt>Interviews saved</dt><dd>${num(s.mocks+s.english)}</dd><small>${num(s.mocks)} technical, ${num(s.english)} English</small></div><div><dt>Want more English sessions</dt><dd>${num(s.want)}</dd><small>${num(s.tried)} tried one, ${num(s.again)} did two or more</small></div><div><dt>Sales</dt><dd>${inr(s.sales.rs)}</dd><small>${num(s.sales.n)} ${s.sales.n===1?'pack':'packs'} from ${num(s.sales.people)} ${s.sales.people===1?'person':'people'}, ${inr(s.sales.month)} in the last 30 days</small></div></dl>
    <section class="ac-p ac-ut"><div class="ac-hd"><h2>Users</h2></div><form class="ac-uf" role="search"><label><span class="vh">Search users</span><input name="q" type="search" maxlength="80" placeholder="Name, email or role" value="${esc(A.q)}"></label><label><span class="vh">Sort by</span><select name="sort">${[['seen','Last active'],['since','Newest first'],['work','Most interviews'],['want','Wants more sessions'],['bought','Most sessions bought']].map(([k,t])=>`<option value="${k}"${k===A.sort?' selected':''}>${t}</option>`).join('')}</select></label></form>
    ${j.users.length?`<div class="ac-tw"><table><thead><tr><th>User</th><th>Preparing for</th><th>Joined</th><th>Last active</th><th class="r">Technical</th><th class="r">English</th><th class="r">Bought</th><th class="r">Left</th></tr></thead><tbody>${j.users.map(u=>`<tr><td><b>${esc(u.name||'No name')}</b><small>${esc(u.email||'')}</small></td><td>${esc(u.goal||'')}<small>${[lv(u.level),u.date?'interview '+acDay(u.date+'T00:00',true):''].filter(Boolean).join(', ')}</small></td><td>${acDay(u.since,true)}</td><td>${acDay(u.seen,true)}</td><td class="r">${u.mocks}</td><td class="r">${u.english}</td><td class="r">${u.bought}</td><td class="r">${u.left}${u.want?'<small>wants more</small>':''}</td></tr>`).join('')}</tbody></table></div><div class="ac-row"><span class="ac-small" role="status">${j.from+1} to ${j.from+j.users.length} of ${num(j.found)}</span>${j.from?'<button class="btn" data-pg="-1">Previous</button>':''}${j.from+j.users.length<j.found?'<button class="btn" data-pg="1">Next</button>':''}</div>`:`<p role="status">${A.q?'Nobody matches that search.':'Nobody is here yet. People appear the next time they sign in, or finish an interview.'}</p>`}</section>
    <section class="ac-p ac-pay"><h2>Latest payments</h2>${j.payments.length?`<div class="ac-tw"><table><thead><tr><th>Date</th><th>User</th><th>Sessions</th><th>Amount</th><th>Payment ID</th></tr></thead><tbody>${j.payments.map(p=>`<tr><td>${acDay(p.at,true)}</td><td>${esc(p.email||p.name||'Deleted account')}</td><td>${p.n}</td><td>${inr(p.rs)}${p.back?' (refunded)':''}</td><td><code>${esc(p.pay)}</code></td></tr>`).join('')}</tbody></table></div>`:'<p>No payments yet.</p>'}</section>`;
    const q=box.querySelector('[name=q]');if(had){q.focus();q.setSelectionRange(q.value.length,q.value.length);}
  }
  let admT=0;box.addEventListener('input',e=>{if(e.target.name==='q'&&id==='admin'){clearTimeout(admT);admT=setTimeout(()=>{A.q=e.target.value.trim();A.from=0;admin();},350);}});
  box.addEventListener('change',e=>{if(e.target.name==='sort'&&id==='admin'){A.sort=e.target.value;A.from=0;admin();}});

  // ---- Payment ----
  async function pricing(){
    const m=note,msg=`<p class="ac-note" role="status">${m}</p>`;note='';   // drawn twice: now, and with the newest numbers
    const act=()=>!ENP.token?`<p>Sign in first, so we know where to add your sessions.</p><div class="en-g" data-google></div>${msg}`:!ENP.plans?`<p class="ac-wait">Loading…</p>`:`<p class="ac-left">You have <b>${ENP.left}</b> ${ENP.left===1?'session':'sessions'} left.</p>${ENP.plans.on?`<button class="cta" data-buy>Pay ₹${PACK.rs}</button>${ENP.plans.test?'<p class="ac-small">Test mode: no real money moves.</p>':''}`:`<p><b>Payments open soon.</b> You can’t buy sessions yet. Tell us if you’d like more, so we know how many people are waiting.</p><p>${enMore(1)}</p>`}${msg}`;
    const show=()=>{box.innerHTML=priceHTML(x,act())+'<div data-pays></div>';const g=box.querySelector('[data-google]');if(g)acGoogle(g,m=>{if(!alive())return;note=m;draw();});};
    show();if(!ENP.token)return;
    try{await enCall('me');if(!alive())return;show();acHead();const p=(await enCall('payments')).payments;if(alive()&&p.length)box.querySelector('[data-pays]').innerHTML=`<section class="ac-p ac-pay"><h2>Your payments</h2><div class="ac-tw"><table><thead><tr><th>Date</th><th>For</th><th>Amount</th><th>Payment ID</th></tr></thead><tbody>${p.map(y=>`<tr><td>${acDay(y.at,true)}</td><td>${y.n} English sessions</td><td>₹${y.rs}${y.back?' (refunded)':''}</td><td><code>${esc(y.pay)}</code></td></tr>`).join('')}</tbody></table></div></section>`;}
    catch(e){if(!alive())return;if(!ENP.token){note=EN_MSG.signed_out_short;draw();}else{const a=box.querySelector('.ac-act');a.innerHTML=`<p role="alert">${AC_ERR}</p><button class="btn" data-again>Try again</button>`;}}
  }
  const rzpLoad=()=>new Promise((ok,no)=>{if(window.Razorpay)return ok();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('rzp'));};document.head.append(s);});
  async function buy(b){
    b.disabled=true;say('Opening the payment window…');let o;
    try{[o]=await Promise.all([enCall('order',{pack:PACK.id}),rzpLoad()]);}catch(e){if(alive()){b.disabled=false;say(e.message==='rzp'?'The payment window could not load. Check your connection or your ad blocker, then try again. Nothing was paid.':e.message==='pay_off'?'Payments aren’t open yet.':!ENP.token?EN_MSG.signed_out_short:'The payment could not start. Nothing was paid. Try again in a moment.',true);}return;}
    if(!alive())return;let paid=false;
    const r=new window.Razorpay({key:o.key,order_id:o.order,amount:o.amount,currency:o.currency,name:'Interview Revision',description:`${o.n} English sessions`,prefill:{name:o.name,email:o.email},theme:{color:'#4f46e5'},
      handler:async a=>{paid=true;say('Payment received. Adding your sessions…');const body={order:o.order,pay:a.razorpay_payment_id,sig:a.razorpay_signature};
        for(let k=0;k<4;k++){try{const j=await enCall('verify',body);if(alive()){note=`Thank you. ${j.n} sessions were added.`;ENP.left=j.left;enSave();pricing();}return;}catch(e){if(/not_verified|bad_request|signed_out/.test(e.message))break;await new Promise(z=>setTimeout(z,3000));}}
        if(alive()){b.disabled=false;say(`Your payment went through, but we couldn’t add the sessions yet. They’re usually added within a few minutes, so please don’t pay again. If they don’t arrive, write to ${MAIL} with this ID: ${a.razorpay_payment_id}`,true);b.hidden=true;}},
      modal:{ondismiss:()=>{if(!paid&&alive()){b.disabled=false;say('The payment window was closed. Nothing was added.');}}}});
    r.on&&r.on('payment.failed',()=>say('That payment didn’t go through. You can try again or choose another way to pay.',true));r.open();
  }
  box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled||!box.contains(b))return;const d=b.dataset;
    if('again'in d){list=null;draw();}else if(d.pg){A.from=Math.max(0,A.from+50*d.pg);admin();}else if(d.open){e.preventDefault();open_(d.open,true);}else if('back'in d)back();
    else if('kind'in d){kind=d.kind;shown=20;listing();box.querySelector(`[data-kind="${kind}"]`).focus();}else if('more'in d){shown+=20;listing();}
    else if('add'in d){b.disabled=true;let bad=0;for(const p of (IVP.pend||[]).filter(p=>!p.own))if(await acKeep(p)==='later')bad++;if(!alive())return;note=bad?'Some interviews could not be added yet. We try again the next time you open this page.':'Added to your account.';list=null;draw();}
    else if('dropp'in d){IVP.pend=(IVP.pend||[]).filter(p=>p.own);ivSave();b.closest('.ac-pend').remove();}
    else if('del'in d){b.parentElement.innerHTML='<p><b>Delete this interview?</b> Your answers and the feedback are gone for good.</p><div class="ac-row"><button class="btn bad" data-delyes>Delete it</button><button class="btn" data-delno>Keep it</button></div>';box.querySelector('[data-delno]').focus();}
    else if('delno'in d){b.closest('.ac-del').innerHTML='<button class="btn" data-del>Delete this interview</button>';box.querySelector('[data-del]').focus();}
    else if('delyes'in d){b.disabled=true;try{list=(await enCall('remove',{id:cur.id})).list;if(alive()){note='The interview was deleted.';back();}}catch(x){b.disabled=false;b.closest('.ac-del').insertAdjacentHTML('beforeend',`<p role="alert">${AC_ERR}</p>`);}}
    else if(d.hear!=null&&cur)enHear(b,cur,ENP.lang);
    else if('export'in d){b.disabled=true;try{const j=await enCall('export'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(j,null,2)],{type:'application/json'}));a.download='interview-revision-my-data.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}catch(x){say(AC_ERR,true);}b.disabled=false;}
    else if('signout'in d){acOut();note='You’re signed out.';draw();}
    else if('erase'in d){const z=b.parentElement;z.innerHTML=`<p><b>Delete everything?</b>${ENP.left?` You still have ${ENP.left} ${ENP.left===1?'session':'sessions'}.`:''}</p><button class="btn bad" data-eraseyes>Yes, delete my account</button><button class="btn" data-eraseno>Keep my account</button>`;z.querySelector('[data-eraseno]').focus();}
    else if('eraseno'in d){b.parentElement.innerHTML='<button class="btn" data-erase>Delete my account</button>';box.querySelector('[data-erase]').focus();}
    else if('eraseyes'in d){b.disabled=true;try{await enCall('erase');for(const k of ['token','left','user','plans','want','admin','last','draft'])delete ENP[k];enSave();delete IVP.pend;ivSave();note='Your account was deleted.';draw();}catch(x){b.disabled=false;b.parentElement.insertAdjacentHTML('beforeend',`<p role="alert">${AC_ERR}</p>`);}}
    else if('buy'in d)buy(b);});
  draw();
}
