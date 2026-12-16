const $=(s,r=document)=>r.querySelector(s);
const RMETA=document.querySelector('meta[name="route"]');const PATHMODE=!!RMETA;
const BASE=(()=>{if(!PATHMODE)return'';const r=RMETA.content;let p=location.pathname.replace(/index\.html$/,'');if(r!=='home')p=p.replace(new RegExp(r.replace(/[-]/g,'\\-')+'/?$'),'');if(!p.endsWith('/'))p+='/';return p;})();
const H=id=>PATHMODE?BASE+(id==='home'?'':id+'/'):'#'+id;
const curId=()=>{if(!PATHMODE)return location.hash.slice(1)||'home';let p=decodeURIComponent(location.pathname).replace(/index\.html$/,'');if(!p.startsWith(BASE))return'home';p=p.slice(BASE.length).replace(/\/$/,'');return p||'home';};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='fe-rev-scores-v1';
let SC={};
try{SC=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){SC={}}
const saveSC=()=>{try{localStorage.setItem(KEY,JSON.stringify(SC))}catch(e){}};
const VIZ={};
const ANS={};

const GROUPS={
html:[['Foundations',['html-head','html-parse','html-scripts']],['Accessibility',['html-a11y','html-a11yp','html-attrs']],['Images and media',['html-img','html-media']],['Forms and interactive elements',['html-forms','html-native','html-wc']],['SEO and links',['html-seo']]],
css:[['Cascade and selectors',['css-cascade','css-selectors','css-values']],['Box model and layout',['css-box','css-display','css-stack','css-layout','css-recipes']],['Type and motion',['css-type','css-anim']],['Responsive and at scale',['css-modern','css-responsive','css-arch']]],
js:[['Language core',['js-types','js-scope','js-funcs','js-this','js-objects','js-classes','js-values']],['Asynchronous JavaScript',['js-loop','js-async','js-asyncpat','js-iter']],['Robust code',['js-errors','js-modules','js-memory','js-meta']],['Patterns and interview practice',['js-patterns','js-impl','js-output']]],
browser:[['Network',['br-nav','br-net','br-realtime']],['Rendering',['br-render','br-perf']],['DOM and browser APIs',['br-events','br-dom','br-apis','br-i18n']],['Performance and tooling',['br-vitals','br-bundle','br-workers','br-devtools']]],
security:[['Injection and forgery',['sec-xss','sec-csrf']],['Origins, headers and transport',['sec-cors','sec-csp','sec-more','sec-tls']],['Third-party code',['sec-3p']],['Auth, data and checklist',['sec-auth','sec-privacy','sec-checklist']]],
storage:[['Storage APIs',['st-overview','st-cookies','st-web','st-idb']],['Privacy and partitioning',['st-privacy']],['Architecture',['st-offline','st-where','st-live']]],
caching:[['HTTP and CDN caching',['ca-layers','ca-http','ca-strategy','ca-cdn','ca-hints']],['Service workers',['ca-sw','ca-pwa']],['Application caching',['ca-app','ca-next','ca-memo']]],
react:[['Fundamentals',['re-jsx','re-phases','re-state','re-keys']],['Hooks in depth',['re-hooks','re-effects','re-refs','re-context','re-morehooks','re-customhooks']],['Rendering and performance',['re-fiber','re-rerender','re-perf']],['Patterns and state',['re-patterns','re-statemgmt','re-ts']],['Async UI and React 19',['re-concurrent','re-errors','re-forms','re-data','re-react19']],['Server rendering',['re-rsc','re-next']],['Quality',['re-testing','re-a11y','re-security']],['Interview practice',['re-machine']]],
nextjs:[['Foundations',['nx-intro','nx-routing','nx-rendering']],['Server and data',['nx-rsc','nx-data','nx-cache']],['Mutations and the server layer',['nx-actions','nx-handlers','nx-auth']],['Production',['nx-perf','nx-deploy','nx-pages']]],
typescript:[['Foundations',['ts-why','ts-basics','ts-objects','ts-narrowing','ts-functions']],['Generics and type-level programming',['ts-generics','ts-mapped','ts-conditional','ts-utility']],['TypeScript in real projects',['ts-boundaries','ts-config']],['Interview practice',['ts-practice']]],
testing:[['Foundations',['te-strategy','te-unit','te-doubles']],['Components and network',['te-network','te-component']],['In the browser',['te-e2e','te-visual']],['Running a suite',['te-practice']]],
tooling:[['Git',['to-git','to-gitteam']],['Dependencies and builds',['to-npm','to-bundlers','to-transpile']],['Quality and delivery',['to-lint','to-cicd','to-release']]],
rounds:[['Algorithms for frontend',['ir-complexity','ir-patterns','ir-trees']],['Machine coding',['ir-otp','ir-explorer','ir-vanilla']],['Conversations',['ir-behaviour','ir-lead']]],
sysdesign:[['The interview',['sd-intro','sd-req']],['Designing the client',['sd-arch','sd-api','sd-state','sd-perf']],['Case studies',['sd-feed','sd-auto','sd-chat','sd-grid']],['Beyond the core design',['sd-cross','sd-scale']]]};
M.forEach(m=>{
  const g=(GROUPS[m.id]||[]).map(([n,ids])=>[n,ids.map(id=>m.secs.find(x=>x.id===id)).filter(Boolean)]);
  const used=new Set(g.flatMap(x=>x[1].map(y=>y.id)));const rest=m.secs.filter(x=>!used.has(x.id));
  if(rest.length)g.push(['More',rest]);
  m.groups=g.filter(x=>x[1].length);m.secs=m.groups.flatMap(x=>x[1]);
  m.secs.forEach((x,i)=>{x.k=m.n+'.'+(i+1);});
});
const MCOL={html:'#e8590c',css:'#1c7ed6',js:'#e0a800',browser:'#0ca678',security:'#7048e8',storage:'#2f9e44',caching:'#d6336c',react:'#0b9dc8',nextjs:'#5c677d',sysdesign:'#b5651d',typescript:'#3178c6',testing:'#5f9e1f',tooling:'#c2410c',rounds:'#9333ea'};const MC=id=>MCOL[id]||'var(--acc)';
const OPEN=new Set();let RENDERED=null;
const CHEV='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sideNav(cur){
  const home=`<li class="mod${cur==='home'?' cur':''}"><div class="mrow"><a class="mlink" href="${H('home')}"${cur==='home'?' aria-current="page"':''}><span class="dot" style="--mc:var(--ink)">0</span><span><span class="rname">Introduction</span><span class="rmeta">Course overview</span></span></a></div></li>`;
  $('#route').innerHTML=home+M.map(m=>{const op=OPEN.has(m.id),c=m.id===cur;
    return `<li class="mod${c?' cur':''}" style="--mc:${MC(m.id)}"><div class="mrow"><a class="mlink" href="${H(m.id)}"${c&&!ACTIVE?' aria-current="page"':''}><span class="dot${SC[m.id]!=null?' done':''}">${m.n}</span><span><span class="rname">${esc(m.title)}</span><span class="rmeta">${m.secs.length} lessons${SC[m.id]!=null?' · quiz '+SC[m.id]+'/'+m.quiz.length:''}</span></span></a><button class="tog" data-t="${m.id}" aria-expanded="${op}" aria-controls="sub-${m.id}" aria-label="${op?'Collapse':'Expand'} ${esc(m.title)} lessons">${CHEV}</button></div>
    <ul class="sub" id="sub-${m.id}"${op?'':' hidden'}>${m.groups.map(([gn,ls])=>`<li class="grp">${esc(gn)}</li>`+ls.map(x=>`<li><a href="${H(x.id)}" data-l="${x.id}"><span>${x.k}</span>${esc(x.h)}</a></li>`).join('')).join('')}<li class="grp">Review</li>${m.cards.length?`<li><a class="qz" href="${H('cards-'+m.id)}" data-l="cards-${m.id}"><span>F</span>Flashcards · ${m.cards.length} cards</a></li>`:''}<li><a class="qz" href="${H('quiz-'+m.id)}" data-l="quiz-${m.id}"><span>Q</span>Quiz · ${m.quiz.length} questions</a></li></ul></li>`;}).join('');
}

function home(){
  const done=M.filter(m=>SC[m.id]!=null).length,total=M.reduce((t,m)=>t+m.secs.length,0),first=M[0].secs[0];
  return `<section class="landing"><h1>Frontend Interview Revision Handbook</h1>
  <p class="lead">A visual, documentation-style course for revising frontend engineering, from how the browser parses HTML to TypeScript, React, Next.js, testing and frontend system design interviews. ${total} lessons across ${M.length} modules, with animated visuals, live code playgrounds and quizzes.</p>
  <div class="hero-actions"><a class="cta" href="${H(first.id)}">Start with ${esc(first.h)}</a><button class="cta ghost" data-open-search>Search lessons <kbd>Ctrl K</kbd></button></div></section>
  <div class="mgrid">${M.map(m=>`<a class="mcard" style="--mc:${MC(m.id)}" href="${H(m.id)}"><span class="mn"><i>${m.n}</i>Module ${m.n}</span><h3>${esc(m.title)}</h3><p>${esc(m.meta)}</p><span class="mf"><span><b>${m.secs.length}</b> lessons</span><span><b>${m.groups.length}</b> parts</span><span>${SC[m.id]!=null?`Quiz best <b>${SC[m.id]}/${m.quiz.length}</b>`:`<b>${m.quiz.length}</b> quiz questions`}</span></span></a>`).join('')}</div>
  <div class="how">
  <div><h3>Read like documentation</h3><p>Every lesson is written at senior-interview depth: why it matters, a mental model, the mechanism, pitfalls and interview answers.</p></div>
  <div><h3>Operate the mechanism</h3><p>Animated D3 visuals and live playgrounds let you step through the event loop, the parser, caches and React renders.</p></div>
  <div><h3>Test your recall</h3><p>Check questions inside lessons, flashcards and a quiz per module. ${done?`You've completed ${done} of ${M.length} quizzes.`:'Your best scores are saved in this browser.'}</p>${done?'<p style="margin-top:12px"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</div>
  </div>`;
}
const oneLine=h=>{const t=String(h||'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([,.;:)])/g,'$1').trim();if(t.length<=130)return t;const c=t.slice(0,129);return c.slice(0,c.lastIndexOf(' ')).replace(/[,.;:]$/,'')+'…';};
function modPage(m){
  const i=M.indexOf(m),prev=M[i-1],next=M[i+1],first=m.secs[0];
  return `<header class="mhead band"><div class="wrap">
  <p class="mnum">Module ${m.n} of ${M.length}</p><h1>${esc(m.title)}</h1><p class="lead">${esc(m.lead)}</p>
  <div class="ctrls" style="margin-top:22px"><a class="cta" href="${H(first.id)}">Start with ${first.k} ${esc(first.h)}</a><a class="cta ghost" href="${H('quiz-'+m.id)}">Take the quiz (${m.quiz.length})</a></div>
  </div></header>
  <section class="band"><div class="wrap" style="max-width:1000px"><h2 style="font-size:clamp(24px,3vw,30px)">What this module covers</h2><p style="color:var(--mute);margin:6px 0 0">${m.secs.length} lessons in ${m.groups.length} parts. Each lesson is its own page with theory${m.secs.some(x=>x.viz)?' and, for most, a live visual':''}.</p>
  <div class="ov">${m.groups.map(([gn,ls],gi)=>`<div class="ovp"><p class="ovn">Part ${gi+1}</p><h3>${esc(gn)}</h3><ol>${ls.map(x=>`<li><a href="${H(x.id)}"><span class="mono">${x.k}</span><span>${esc(x.h)}</span>${x.viz?'<em class="badge acc">visual</em>':''}</a><p class="ovd">${esc(oneLine(x.why||x.body))}</p></li>`).join('')}</ol></div>`).join('')}
  <div class="ovp"><p class="ovn">Review</p><h3>Flashcards and quiz</h3><ol>${m.cards.length?`<li><a href="${H('cards-'+m.id)}"><span class="mono">F</span><span>${m.cards.length} flashcards</span></a></li>`:''}<li><a href="${H('quiz-'+m.id)}"><span class="mono">Q</span><span>${m.quiz.length} questions${SC[m.id]!=null?' · best '+SC[m.id]+'/'+m.quiz.length:''}</span></a></li></ol></div></div>
  </div></section>
  <nav class="pnav" aria-label="Module navigation">${prev?`<a href="${H(prev.id)}"><span>Previous module</span><b>${prev.n}. ${esc(prev.title)}</b></a>`:'<a href="'+H('home')+'"><span>Back to</span><b>Route map</b></a>'}${next?`<a href="${H(next.id)}" style="text-align:right"><span>Next module</span><b>${next.n}. ${esc(next.title)}</b></a>`:'<a href="'+H('home')+'" style="text-align:right"><span>Finished</span><b>Route map</b></a>'}</nav>`;
}
function partOf(m,s){const gi=m.groups.findIndex(g=>g[1].includes(s));return [gi,m.groups[gi]];}
function lessonPage(m,s){
  const i=m.secs.indexOf(s),prev=m.secs[i-1],next=m.secs[i+1];const [gi,g]=partOf(m,s);const pi=g[1].indexOf(s);
  const pv=prev?`<a href="${H(prev.id)}"><span>Previous lesson</span><b>${prev.k} ${esc(prev.h)}</b></a>`:`<a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)} overview</b></a>`;
  const nx=next?`<a href="${H(next.id)}" style="text-align:right"><span>Next lesson${partOf(m,next)[0]!==gi?' · Part '+(partOf(m,next)[0]+1):''}</span><b>${next.k} ${esc(next.h)}</b></a>`:`<a href="${H('quiz-'+m.id)}" style="text-align:right"><span>Module complete</span><b>Take the ${esc(m.title)} quiz</b></a>`;
  return `<header class="lhead band"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Part ${gi+1}: ${esc(g[0])}</span></nav>
  <p class="mnum">${esc(m.title)} · Lesson ${s.k}</p><h1>${esc(s.h)}</h1><div class="lmeta"><span>Part ${gi+1}: ${esc(g[0])} · ${pi+1} of ${g[1].length}</span><span>${Math.max(2,Math.round((lessonBody(s).replace(/<[^>]+>/g,' ').split(/\s+/).length)/220))} min read</span>${s.viz||s.play?`<span class="badge acc">${s.play?'Visual + playground':'Interactive visual'}</span>`:''}</div>${onThisPage(s)}
  <div class="prog" aria-label="Module progress: lesson ${i+1} of ${m.secs.length}">${m.secs.map((x,j)=>`<a href="${H(x.id)}" title="${x.k} ${esc(x.h)}" class="${j<i?'done':j===i?'now':''}"></a>`).join('')}</div>
  </div></header>
  <section class="sec" id="${s.id}" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap">${lessonBody(s)}</div></section>
  <nav class="pnav" aria-label="Lesson navigation">${pv}${nx}</nav>`;
}
function quizPage(m){
  const i=M.indexOf(m),next=M[i+1],last=m.secs[m.secs.length-1];
  return `<header class="lhead band"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(m.id)}">${m.n}. ${esc(m.title)}</a><span>/</span><span>Quiz</span></nav><p class="mnum">Module ${m.n} review</p><h1>Quiz: ${esc(m.title)}</h1><p class="lead" style="margin:12px 0 0">${m.quiz.length} questions. Pick an answer to see the explanation. Your best score is saved.</p></div></header>
  <section class="quiz" id="quiz-${m.id}" style="margin-top:0;border-top:0"><div class="wrap"><div id="qbox"></div></div></section>
  <nav class="pnav" aria-label="Quiz navigation"><a href="${H(last.id)}"><span>Previous lesson</span><b>${last.k} ${esc(last.h)}</b></a>${next?`<a href="${H(next.id)}" style="text-align:right"><span>Next module</span><b>${next.n}. ${esc(next.title)}</b></a>`:'<a href="'+H('home')+'" style="text-align:right"><span>Finished</span><b>Route map</b></a>'}</nav>`;
}

function quiz(m){
  const box=$('#qbox');if(!box)return;
  const st=ANS[m.id]||(ANS[m.id]={});
  const draw=()=>{
    const n=Object.keys(st).length,right=Object.entries(st).filter(([k,v])=>m.quiz[k].a===v).length;
    box.innerHTML=m.quiz.map((q,qi)=>{const ans=st[qi];return `<div class="qcard"><p class="qn">Question ${qi+1} of ${m.quiz.length}</p><p class="qp">${esc(q.q)}</p><div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(ans!=null){if(oi===q.a)c+=' right';else if(oi===ans)c+=' wrong';}return `<button class="${c}" data-q="${qi}" data-o="${oi}"${ans!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div>${ans!=null?`<p class="qex"><b>${ans===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div>`}).join('')+
    `<div class="qscore"><span class="big">${right}/${m.quiz.length}</span><span>${n<m.quiz.length?`${n} of ${m.quiz.length} answered`:(right===m.quiz.length?'Perfect score. On to the next module.':right>=m.quiz.length-2?'Solid. Revisit the lessons behind the ones you missed.':'Worth another pass through the lessons, then retry.')}${SC[m.id]!=null?` · Best ${SC[m.id]}/${m.quiz.length}`:''}</span><button class="btn" id="qretry">Retry quiz</button></div>`;
    if(n===m.quiz.length){if(SC[m.id]==null||right>SC[m.id]){SC[m.id]=right;saveSC();sideNav(m.id);}}
  };
  box.onclick=e=>{
    const b=e.target.closest('.qopt');
    if(b&&!b.disabled){st[b.dataset.q]=+b.dataset.o;const y=b.closest('.qcard').getBoundingClientRect().top;draw();const c=box.querySelectorAll('.qcard')[b.dataset.q];if(c)window.scrollBy(0,c.getBoundingClientRect().top-y);return;}
    if(e.target.id==='qretry'){for(const k in st)delete st[k];draw();}
  };
  draw();
}

let ACTIVE=null;
let FIRST_DONE=false;
function route(){
  if(PATHMODE&&location.hash.length>1){const hid=location.hash.slice(1);if(hid==='home'||M.some(x=>x.id===hid||'quiz-'+x.id===hid||'cards-'+x.id===hid||x.secs.some(y=>y.id===hid))){history.replaceState(null,'',H(hid));}}
  const h=curId();
  let m=M.find(x=>x.id===h),les=null,qz=false;
  if(!m){m=M.find(x=>x.secs.some(y=>y.id===h));if(m)les=m.secs.find(y=>y.id===h);}
  if(!m){m=M.find(x=>'quiz-'+x.id===h);if(m)qz=true;}
  let fc=false;if(!m){m=M.find(x=>'cards-'+x.id===h&&x.cards.length);if(m)fc=true;}
  if(!m&&h!=='home'){if(PATHMODE){history.replaceState(null,'',H('home'));route();}else location.replace('#home');return;}
  if(RENDERED!==h){
    RENDERED=h;
    $('#main').style.setProperty('--mc',m?MC(m.id):'var(--acc)');
    $('#main').innerHTML=!m?home():les?`<div class="doc"><div class="doc-main">${lessonPage(m,les)}</div><aside class="rail" aria-label="On this page"></aside></div>`:qz?quizPage(m):fc?cardsPage(m):modPage(m);
    if(!PATHMODE||FIRST_DONE){const S=typeof SEO==='object'?SEO:{};document.title=!m?(S.home||'Frontend Revision Handbook'):les?(S[les.id]||les.h+': '+m.title+' interview questions'):qz?m.title+' Quiz: '+m.quiz.length+' Interview MCQs with Answers':fc?m.title+' Flashcards: '+m.cards.length+' Quick Revision Cards':(S[m.id]||m.title+' interview questions');}FIRST_DONE=true;
    document.querySelectorAll('[data-viz]').forEach(el=>{const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class="viz-s">This visual could not load.</p>';console.error(err)}});
    if(qz)quiz(m);
    if(fc)mountCards(m);
    if(les)mountLesson();
    if(les)buildRail(les);enhanceCode();
    const r=$('#resetall');if(r)r.onclick=()=>{SC={};saveSC();RENDERED=null;route();};
    window.scrollTo(0,0);
  }
  ACTIVE=les?les.id:qz?'quiz-'+m.id:fc?'cards-'+m.id:null;
  if(m)OPEN.add(m.id);
  sideNav(m?m.id:'home');
  if(ACTIVE){const a=document.querySelector(`#route a[data-l="${ACTIVE}"]`);if(a){a.setAttribute('aria-current','page');const side=$('#side');if(window.innerWidth>900){const r=a.getBoundingClientRect(),sr=side.getBoundingClientRect();if(r.top<sr.top+70||r.bottom>sr.bottom-20)side.scrollTop+=r.top-sr.top-sr.height/2;}}}
  closeMenu();
}

function closeMenu(){const sd=$('#side'),bt=$('#menu-btn');if(sd)sd.classList.remove('open');if(bt){bt.setAttribute('aria-expanded','false');bt.setAttribute('aria-label','Open contents');}const sc=$('.scrim');if(sc)sc.classList.remove('on');}
document.addEventListener('click',e=>{
  const bt=e.target.closest('#menu-btn');
  if(bt){const sd=$('#side'),o=!sd.classList.contains('open');sd.classList.toggle('open',o);bt.setAttribute('aria-expanded',o);bt.setAttribute('aria-label',o?'Close contents':'Open contents');let sc=$('.scrim');if(!sc){sc=document.createElement('div');sc.className='scrim';sc.onclick=closeMenu;document.body.appendChild(sc);}sc.classList.toggle('on',o);return;}
  const tg=e.target.closest('.tog');
  if(tg){const id=tg.dataset.t,o=tg.getAttribute('aria-expanded')!=='true';if(o)OPEN.add(id);else OPEN.delete(id);tg.setAttribute('aria-expanded',o);tg.setAttribute('aria-label',(o?'Collapse ':'Expand ')+tg.closest('.mrow').querySelector('.rname').textContent+' lessons');const u=document.getElementById('sub-'+id);if(u)u.hidden=!o;return;}
  const l=e.target.closest('#route a');
  if(l&&l.getAttribute('href')===H(curId())){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});closeMenu();}
});

document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:'smooth'});});

function hd(el,t,s){el.innerHTML=`<p class="viz-t">${t}</p><p class="viz-s">${s}</p>`;const b=document.createElement('div');el.appendChild(b);return b;}
function segs(parent,label,opts,cur,on){
  const d=document.createElement('div');d.className='ctrls';
  d.innerHTML=(label?`<span class="lbl">${label}</span>`:'')+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return `<button class="btn" data-v="${esc(v)}" aria-pressed="${v===cur}">${esc(t)}</button>`}).join('');
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;d.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v);};
  parent.appendChild(d);return d;
}
function stepper(body,n,draw){
  const stage=document.createElement('div');body.appendChild(stage);
  const ctl=document.createElement('div');ctl.className='step-ctl';
  ctl.innerHTML='<button class="btn" data-a="p">Previous</button><button class="btn pri" data-a="n">Next step</button><button class="btn" data-a="r">Reset</button><span class="cnt"></span>';
  body.appendChild(ctl);let i=0;
  const r=()=>{draw(i,stage);ctl.querySelector('.cnt').textContent='Step '+(i+1)+' of '+n;ctl.querySelector('[data-a=p]').disabled=i===0;ctl.querySelector('[data-a=n]').textContent=i===n-1?'Start over':'Next step';};
  ctl.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.a;if(k==='p'&&i>0)i--;else if(k==='n')i=i===n-1?0:i+1;else if(k==='r')i=0;r();};
  r();
}
function el(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;}
