// Homepage content (plans, module groups, sample questions), the About and Privacy pages, and the footer.
// Used by the app (engine.js) and by the pre-rendered pages (gh_build.js).
// Subjects on the homepage. To add one: create its modules, then add an entry here with its module groups.
// From the second subject on, the hero also shows a row of subject links.
const TRACKS=[
{id:'frontend',title:'Frontend',lead:'From the first HTML tag to system design, in the order interviews tend to go deeper.',groups:[
['Core web','What every round starts with',['html','css','js','browser']],
['Security and data','Where senior candidates stand out',['security','storage','caching']],
['Frameworks and language','What you use every day',['typescript','react','nextjs','angular','vue']],
['Engineering and interviews','The rest of the loop',['testing','tooling','sysdesign','rounds','scenarios']]]},
{id:'backend',title:'Backend',lead:'How servers work, in the two languages backend teams ask about most.',groups:[
['Languages and frameworks','Pick the one in your job description',['nodejs','python']]]}];
const trackOf=id=>TRACKS.find(t=>t.groups.some(g=>g[2].includes(id)));
const trackMods=(M,m)=>{const ids=trackOf(m.id).groups.flatMap(g=>g[2]),i=ids.indexOf(m.id),at=k=>M.find(x=>x.id===ids[k]);return{prev:at(i-1),next:at(i+1)};};
// A plan without a track belongs to the first subject.
const PLANS=[
{id:'3d',tab:'3 days',note:'Only the topics that come up most. Read the interview questions in each lesson, and skip what you already know.',days:[
 ['JavaScript',['js-scope','js-this','js-loop','js-async','js-values','js-impl','js-output']],
 ['React and the browser',['re-rerender','re-effects','re-hooks','re-keys','re-perf','br-nav','br-vitals']],
 ['Design, security and your stories',['sec-xss','ca-http','sd-intro','sd-auto','re-machine','ir-patterns','ir-behaviour']]]},
{id:'2w',tab:'2 weeks',note:'One theme a day, with time to practise. Finish each day with the module’s quiz or flashcards.',days:[
 ['HTML and accessibility',['html-scripts','html-a11y','html-forms','html-img']],
 ['CSS',['css-cascade','css-box','css-stack','css-layout']],
 ['JavaScript core',['js-types','js-scope','js-this','js-values']],
 ['Async JavaScript',['js-loop','js-async','js-asyncpat']],
 ['Coding practice',['js-impl','js-output','ir-complexity','ir-patterns']],
 ['Browser and performance',['br-nav','br-render','br-events','br-vitals']],
 ['TypeScript',['ts-basics','ts-narrowing','ts-generics','ts-utility']],
 ['React core',['re-keys','re-hooks','re-effects','re-rerender']],
 ['React in depth',['re-perf','re-redux','re-suspense','re-new']],
 ['Next.js',['nx-rendering','nx-rsc','nx-cc','nx-actions']],
 ['Security, storage and caching',['sec-xss','sec-cors','st-where','ca-http']],
 ['Testing and tooling',['te-strategy','te-component','to-git','to-cicd']],
 ['System design',['sd-intro','sd-arch','sd-feed','sd-auto']],
 ['Machine coding and behavioural',['re-solved','ir-otp','ir-behaviour','ir-lead']]]},
{id:'all',tab:'From the start',note:'Every module in learning order. Each one builds on those before it.',days:null},
{id:'node3',track:'backend',tab:'Node.js',note:'Three days, with the topics that come up most in Node.js rounds. Say your answers aloud before you open them.',days:[
 ['How Node works',['nd-arch','nd-loop','nd-async','nd-streams','nd-output']],
 ['APIs and data',['nd-express','nd-rest','nd-auth','nd-db','nd-cache']],
 ['Production and coding',['nd-scale','nd-security','nd-prod','nd-machine']]]},
{id:'py3',track:'backend',tab:'Python',note:'Three days, with the topics that come up most in Python rounds. Run and change the examples as you go.',days:[
 ['The language',['py-basics','py-collections','py-functions','py-decorators','py-iter','py-output']],
 ['How it runs',['py-oop','py-memory','py-gil','py-async']],
 ['Backend and coding',['py-web','py-db','py-testing','py-prod','py-machine']]]},
{id:'beall',track:'backend',tab:'Both',note:'Both languages from the first lesson. If you only need one, start with that.',days:null}];
const planTrack=p=>p.track||TRACKS[0].id;
const PUZZLES=[
{q:'What does this log?',code:"console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve()\n  .then(() => console.log('C'));\nconsole.log('D');",o:['A B C D','A D B C','A D C B','A C D B'],a:2,e:'Synchronous code runs first (A, D). Then the microtask queue is emptied, so the promise logs C. The timer is a separate task and waits until after that.',l:'js-loop',t:'the event loop'},
{q:'What does this log?',code:"for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}",o:['0 1 2','3 3 3','2 2 2','undefined, three times'],a:1,e:'var creates one variable for the whole loop. By the time the timers run, the loop has finished and i is 3. With let, each turn gets its own i.',l:'js-scope',t:'closures and scope'},
{q:'count is 0. What is it after one click?',code:"function onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}",o:['0','1','3','It depends on timing'],a:1,e:'All three calls read the same snapshot, so each one sets 0 + 1. To add three, pass a function: setCount(c => c + 1).',l:'re-state',t:'state updates and batching'},
{q:'What colour is the text?',code:"<div class=\"card\"><p class=\"note\">Hi</p></div>\n\np.note  { color: blue }\n.card p { color: red }",o:['Blue','Red','Black','Purple'],a:1,e:'Both selectors have one class and one element, so their specificity is equal. The later rule wins.',l:'css-cascade',t:'the cascade'},
{q:'What does this print in Python?',code:'def add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(1)\nprint(add(2))',o:['[2]','[1, 2]','[1]','An error'],a:1,e:'The default list is created once, when the function is defined. Both calls add to the same list.',l:'py-basics',t:'Python names and objects'},
{q:'What does this print in Node.js (CommonJS)?',code:"setTimeout(() => console.log('A'));\nPromise.resolve()\n  .then(() => console.log('B'));\nprocess.nextTick(() => console.log('C'));\nconsole.log('D');",o:['D B C A','D C B A','C D B A','D A C B'],a:1,e:'Sync code first (D). Then the nextTick queue (C), then promises (B), and timers last (A).',l:'nd-loop',t:'the Node.js event loop'}];
const PAGES={
'mock-interview':{h:'Mock interview',title:'Free Frontend Mock Interview: Practice Questions Online',desc:'Practise real frontend and backend interview questions one at a time: choose topics, answer out loud, compare with a model answer and review what you missed. Free, no sign-up.',html:`
<p>Get random interview questions one at a time. Answer out loud, compare with the model answer, and the ones you miss are saved so you can try them again.</p>`},
about:{h:'About Interview Revision',title:'About Interview Revision',desc:'What Interview Revision is, why it exists, and how its lessons are written and checked.',html:`
<p>Interview Revision is a free site for revising frontend and backend engineering before an interview, or for filling the gaps in what you already know. There’s no sign-up and there are no ads.</p>
<h3>Why it exists</h3>
<p>Revising for an interview usually means jumping between documentation, videos and long lists of questions. This site puts it in one place: each lesson explains how something works, lets you see it happen, and then asks what an interviewer would ask.</p>
<h3>How the lessons are made</h3>
<p>The lessons are written with the help of AI. The live playgrounds and the main code examples are tested by running them, and topics that change quickly are looked up before they’re published. Mistakes can still get through, so if something matters for your work, check the official docs too.</p>`},
privacy:{h:'Privacy',title:'Privacy · Interview Revision',desc:'What Interview Revision stores in your browser, what Google Analytics collects, and how to opt out.',html:`
<p>You can use this site without an account, and it never asks for your name or email. Last updated on 18 December 2026.</p>
<h3>What stays in your browser</h3>
<p>Your quiz scores, flashcard marks, theme, chosen plan, the lessons you’ve opened and the mock interview questions you want to review are saved in your browser’s local storage. They aren’t sent anywhere. Clearing the site’s data in your browser removes them.</p>
<h3>Analytics</h3>
<p>The site uses Google Analytics to see which lessons are read and what needs improving. It sets cookies and collects information such as the pages you open, your approximate location, and your device and browser type. Google processes this data under its <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">privacy policy</a>.</p>
<p>To opt out, block cookies for this site, use a content blocker, or install Google’s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out add-on</a>. Everything here still works.</p>
<h3>Other services</h3>
<p>The site is hosted on GitHub Pages, and loads fonts from Google Fonts and code libraries from cdnjs. If you run a Python example, your browser also downloads Python from jsDelivr. The code then runs on your own device. Like any web server, these services receive your IP address when your browser asks them for a file.</p>`}};

// Homepage templates, shared by the app and the pre-rendered page, so nothing moves when the app starts.
// x: {M, H (id to link), MC (module colour), esc, vis (opened lesson ids), last (lesson to continue), sc (quiz scores), plan}
const hCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const hFind=(x,id)=>{for(const m of x.M){const s=m.secs.find(y=>y.id===id);if(s)return{m,s};}return null;};
function puzzleHTML(x,p,pick){const e=x.esc;
  return `<p class="pz-q">${e(p.q)}</p><pre class="nocopy"><code>${e(p.code)}</code></pre><div class="pz-o">${p.o.map((o,k)=>`<button data-k="${k}"${pick!=null?' disabled':''} class="${pick==null?'':k===p.a?'right':k===pick?'wrong':''}">${e(o)}</button>`).join('')}</div>${pick==null?'':`<p class="pz-e"><b>${pick===p.a?'Correct.':'Not quite. The answer is '+e(p.o[p.a])+'.'}</b> ${e(p.e)}</p>`}<div class="pz-f">${pick==null?'<span>A typical interview question. Pick an answer.</span>':`<a href="${x.H(p.l)}">Read about ${e(p.t)}</a>`}<button data-next>${pick==null?'Skip':'Next question'}</button></div>`;}
function planHTML(x,p){const note=`<p class="pl-note">${p.note}</p>`;
  if(!p.days)return note+`<ol class="pl-mods">${x.M.filter(m=>trackOf(m.id).id===planTrack(p)).map(m=>{const n=m.secs.filter(s=>x.vis.includes(s.id)).length;return `<li><a href="${x.H(m.secs[0].id)}" style="--mc:${x.MC(m.id)}"><b>${x.esc(m.title)}</b><span>${n?n+' of '+m.secs.length+' opened':m.secs.length+' lessons'}</span></a></li>`}).join('')}</ol>`;
  return note+`<ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span>Day ${i+1}</span>${x.esc(t)}</h3><ul>${ids.map(id=>{const f=hFind(x,id),o=x.vis.includes(id);return f?`<li><a href="${x.H(id)}" style="--mc:${x.MC(f.m.id)}"${o?' class="seen"':''}>${x.esc(f.s.h)}${o?'<span class="vh"> (opened)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;}
function trackHTML(x,t){const ms=t.groups.flatMap(g=>g[2]).map(id=>x.M.find(m=>m.id===id)),n=ms.reduce((a,m)=>a+m.secs.length,0),q=ms.reduce((a,m)=>a+hCount(m),0),o=ms.reduce((a,m)=>a+m.secs.filter(s=>x.vis.includes(s.id)).length,0);
  return `<section class="h-sec subj" id="${t.id}"><div class="tk-h"><h2>${x.esc(t.title)}</h2><p>${x.esc(t.lead)}</p><p class="tk-n">${o?`You’ve opened <b>${o} of ${n}</b> lessons`:`${ms.length} modules, ${n} lessons, ${q.toLocaleString('en-IN')} questions`}</p></div>
  ${t.groups.map(([g,s,ids])=>`<div class="tg"><div class="tg-h"><h3>${g}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=x.M.find(y=>y.id===id);return `<li style="--mc:${x.MC(id)}"><span class="lcells" aria-hidden="true">${m.secs.map(y=>`<i${x.vis.includes(y.id)?' class="on"':''}></i>`).join('')}</span><h4><a href="${x.H(id)}">${x.esc(m.title)}</a></h4><p>${x.esc(m.meta)}</p><p class="tl"><a href="${x.H(id)}" aria-label="${x.esc(m.title)}: ${m.secs.length} lessons">${m.secs.length} lessons</a><a href="${x.H('questions-'+id)}" aria-label="${x.esc(m.title)}: ${hCount(m)} questions">${hCount(m)} questions</a>${x.sc[id]!=null?`<span>Quiz best ${x.sc[id]}/${m.quiz.length}</span>`:''}</p></li>`}).join('')}</ul></div>`).join('')}</section>`;}
// Subject first, then how much time. The subject row appears once there's more than one.
const planTabs=plan=>(TRACKS.length>1?`<div class="pl-subj" role="group" aria-label="Subject">${TRACKS.map(t=>`<button data-ptrack="${t.id}" aria-pressed="${t.id===planTrack(plan)}">${t.title}</button>`).join('')}</div>`:'')+`<div class="pl-tabs" role="group" aria-label="Revision plan">${PLANS.filter(p=>planTrack(p)===planTrack(plan)).map(p=>`<button data-plan="${p.id}" aria-pressed="${p===plan}">${p.tab}</button>`).join('')}</div>`;
function homeHTML(x){const total=x.M.reduce((t,m)=>t+m.secs.length,0),qs=x.M.reduce((t,m)=>t+hCount(m),0),last=x.last&&hFind(x,x.last),plan=PLANS.find(p=>p.id===x.plan)||PLANS[0];
  return `<section class="hero3"><div class="h3-in"><div class="h-text"><h1>Revise for your next interview</h1>
  <p class="lead">${total} visual lessons and ${qs.toLocaleString('en-IN')} interview questions with answers, covering ${TRACKS.length>1?TRACKS.map(t=>t.title.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' and $1'):'frontend from HTML to system design'}. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${x.H(last.s.id)}">Continue: ${x.esc(last.s.h)}</a>`:`<a class="cta" href="#plans" data-go="plans">Choose a revision plan</a>`}<a class="cta ghost" href="${x.H('mock-interview')}">Try a mock interview</a></div>
  ${TRACKS.length>1?`<nav class="tk-nav" aria-label="Subjects">${TRACKS.map(t=>`<a href="#${t.id}" data-go="${t.id}">${x.esc(t.title)}</a>`).join('')}</nav>`:''}</div>
  <div class="pz" id="pz" aria-live="polite">${puzzleHTML(x,PUZZLES[0],null)}</div></div>
  <div class="mspec" aria-hidden="true">${x.M.map(m=>`<i style="flex:${m.secs.length};background:${x.MC(m.id)}"></i>`).join('')}</div></section>
  ${TRACKS.map(t=>trackHTML(x,t)).join('')}
  <section class="h-band" id="plans"><div class="h-sec"><h2>How much time do you have?</h2><div id="pltabs">${planTabs(plan)}</div><div id="planbox">${planHTML(x,plan)}</div></div></section>
  <section class="h-sec" id="practise"><h2>Practise like it’s the real thing</h2><ul class="pr">
  <li><h3><a href="${x.H('mock-interview')}">Mock interview</a></h3><p>Random questions, one at a time. Answer out loud, compare with a model answer, and repeat the ones you missed.</p></li>
  <li><h3><a href="${x.H('scenarios')}">Real-world scenarios</a></h3><p>A blank page after a release, a customer charged twice, a deadline that doesn’t fit. Explain what you’d do.</p></li>
  <li><h3><a href="${x.H('js-output')}">Predict the output</a></h3><p>Short snippets that test what you really know, for <a href="${x.H('js-output')}">JavaScript</a> and <a href="${x.H('re-output')}">React</a>.</p></li></ul>
  ${Object.keys(x.sc).length?'<p style="margin:28px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</section>`;}

// Module overview page, shared by the app and the pre-rendered page. x is the same object the homepage uses.
const firstSentence=h=>{const t=String(h||'').replace(/<\/?(code|b|i|em|strong|span|a)[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();const m=t.match(/^.+?[.!?](?=["”)]?\s+["“A-Z\d]|["”)]?$)["”)]?/);return (m?m[0]:t).trim();};
function moduleHTML(x,m){
  const e=x.esc,{prev,next}=trackMods(x.M,m),seen=m.secs.filter(s=>x.vis.includes(s.id)).length,un=s=>!x.vis.includes(s.id),lastSeen=m.secs.reduce((a,s,k)=>un(s)?a:k,-1),go=m.secs.slice(lastSeen+1).find(un)||m.secs.find(un)||m.secs[0],sc=x.sc[m.id];
  return `<header class="mhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>${e(m.title)}</span></nav><h1>${e(m.title)}</h1><p class="lead">${e(m.lead)}</p>
  <div class="hero-actions"><a class="cta" href="${x.H(go.id)}">${seen&&seen<m.secs.length?'Continue: ':'Start: '}${e(go.h)}</a></div>
  <ul class="mtools"><li><a href="${x.H('questions-'+m.id)}"><b>Interview questions</b><span>${hCount(m)} with answers</span></a></li>${m.cards&&m.cards.length?`<li><a href="${x.H('cards-'+m.id)}"><b>Flashcards</b><span>${m.cards.length} quick cards</span></a></li>`:''}<li><a href="${x.H('quiz-'+m.id)}"><b>Quiz</b><span>${m.quiz.length} questions${sc!=null?`, best ${sc}/${m.quiz.length}`:''}</span></a></li></ul></header>
  <div class="mparts"><div class="mp-h"><span class="lcells" aria-hidden="true">${m.secs.map(s=>`<i${x.vis.includes(s.id)?' class="on"':''}></i>`).join('')}</span><p>${seen?`${seen} of ${m.secs.length} lessons opened`:`${m.secs.length} lessons in ${m.groups.length} parts`}</p></div>
  ${m.groups.map(([g,ls])=>`<section class="mp"><h2>${e(g)}</h2><ol>${ls.map(s=>`<li${x.vis.includes(s.id)?' class="seen"':''}><a href="${x.H(s.id)}"><b>${e(s.h)}${x.vis.includes(s.id)?'<span class="vh"> (opened)</span>':''}</b><span>${e(firstSentence(s.why||s.body))}</span></a></li>`).join('')}</ol></section>`).join('')}</div>
  <nav class="pnav" aria-label="Module navigation">${prev?`<a href="${x.H(prev.id)}"><span>Previous topic</span><b>${e(prev.title)}</b></a>`:`<a href="${x.H('home')}"><span>Back to</span><b>Home</b></a>`}${next?`<a href="${x.H(next.id)}" style="text-align:right"><span>Next topic</span><b>${e(next.title)}</b></a>`:`<a href="${x.H('home')}" style="text-align:right"><span>Back to</span><b>Home</b></a>`}</nav>`;}

const footer=link=>`<footer class="foot"><p>Interview Revision. Free to use, with no sign-up.</p><nav aria-label="Site"><a href="${link('mock-interview')}">Mock interview</a><a href="${link('about')}">About</a><a href="${link('privacy')}">Privacy</a></nav></footer>`;
