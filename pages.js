// Homepage content (plans, module groups, sample questions), the About and Privacy pages, and the footer.
// Used by the app (engine.js) and by the pre-rendered pages (gh_build.js).
// Subjects. Each one gets a row on the homepage, a link in the top bar and its own page at /<id>/ with its topics and plans.
// To add one: create its modules, then add an entry here. The id must not be the id of a module or a lesson ("testing" is a Frontend module).
const TRACKS=[
{id:'frontend',title:'Frontend',seo:'Frontend Interview Preparation: Topics and Study Plans',desc:'Prepare for a frontend interview: {m} topics from HTML, CSS and JavaScript to React, Next.js and system design, {q} questions, and 3-day and 2-week plans.',lead:'From the first HTML tag to system design, in the order interviews tend to go deeper.',groups:[
['Core web','What every round starts with',['html','css','js','browser']],
['Security and data','Where senior candidates stand out',['security','storage','caching']],
['Frameworks and language','What you use every day',['typescript','react','nextjs','angular','vue']],
['Engineering and interviews','The rest of the loop',['testing','tooling','sysdesign','rounds','scenarios']]]},
{id:'backend',title:'Backend',seo:'Backend Interview Preparation: Node.js and Python',desc:'Prepare for a backend interview with {n} lessons and {q} questions on Node.js, Express, NestJS, Python, Django, FastAPI and Flask, plus 3-day revision plans.',lead:'Node.js and Python, from how they run your code to the frameworks teams use.',groups:[
['Node.js','The runtime and its frameworks',['nodejs','express','nestjs']],
['Python','The language and its frameworks',['python','django','fastapi','flask']]]},
{id:'devops',title:'DevOps',seo:'DevOps Interview Preparation: Docker, Kubernetes, AWS',desc:'Prepare for a DevOps interview with {n} lessons and {q} questions on Linux, Docker, Kubernetes, CI/CD, AWS, Azure, Terraform, Ansible and more.',lead:'How code gets to production, and how it keeps running there.',groups:[
['Foundations','Asked in every DevOps round',['linux','git','docker']],
['Delivery','From a commit to a running system',['cicd','kubernetes']],
['Cloud and infrastructure','Servers, networks and how to create them',['aws','azure','terraform','ansible']],
['Running it safely','Keeping an eye on it, and keeping attackers out',['monitoring','devsecops']],
['The interview','Scenarios, design, scripting and your stories',['devops-rounds']]]},
{id:'software-testing',title:'Testing',seo:'Software Testing Interview Preparation: Manual and QA',desc:'Prepare for a QA or SDET interview with {n} lessons and {q} questions on manual testing, SQL, API testing, Selenium, Playwright, JMeter, Appium and more.',lead:'From the first test case to automation that a team can trust.',groups:[
['Foundations','Asked in every testing round',['manual-testing','sql-testing','api-testing']],
['Automation','Tools, and how to build with them',['selenium','playwright','test-frameworks']],
['Speed and phones','For larger products and special roles',['performance-testing','mobile-testing']],
['The interview','Situations, coding, strategy and your stories',['qa-rounds']]]}];
// Subjects that aren't written yet. Only the private preview sets this, so the live site never shows an empty subject.
const SOON=typeof PREVIEW_SOON==='undefined'?[]:PREVIEW_SOON;
const trackOf=id=>TRACKS.find(t=>t.groups.some(g=>g[2].includes(id)));
const trackMods=(M,m)=>{const ids=trackOf(m.id).groups.flatMap(g=>g[2]),i=ids.indexOf(m.id),at=k=>M.find(x=>x.id===ids[k]);return{prev:at(i-1),next:at(i+1)};};
// A plan without a track belongs to the first subject.
const PLANS=[
{id:'3d',tab:'3 days',link:'3-day plan',note:'Only the topics that come up most. Read the interview questions in each lesson, and skip what you already know.',days:[
 ['JavaScript',['js-scope','js-this','js-loop','js-async','js-values','js-impl','js-output']],
 ['React and the browser',['re-rerender','re-effects','re-hooks','re-keys','re-perf','br-nav','br-vitals']],
 ['Design, security and your stories',['sec-xss','ca-http','sd-intro','sd-auto','re-machine','ir-patterns','ir-behaviour']]]},
{id:'2w',tab:'2 weeks',link:'2-week plan',note:'One theme a day, with time to practice. Finish each day with the module’s quiz or flashcards.',days:[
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
{id:'node3',track:'backend',tab:'Node.js in 3 days',note:'The topics that come up most in Node.js rounds. Say your answers aloud before you open them.',days:[
 ['How Node works',['nd-arch','nd-loop','nd-async','nd-streams','nd-output']],
 ['APIs and data',['nd-express','ex-errors','nd-rest','nd-auth','nd-db','nd-cache']],
 ['Frameworks, production and coding',['ns-pipeline','nd-scale','nd-security','nd-prod','nd-machine']]]},
{id:'py3',track:'backend',tab:'Python in 3 days',note:'The topics that come up most in Python rounds. Run and change the examples as you go.',days:[
 ['The language',['py-basics','py-collections','py-functions','py-decorators','py-iter','py-output']],
 ['How it runs',['py-oop','py-memory','py-gil','py-async']],
 ['Backend and coding',['py-web','dj-orm','fa-depends','py-db','py-testing','py-prod','py-machine']]]},
{id:'qa3',track:'software-testing',tab:'Manual in 3 days',note:'For manual testing roles. Answer each situation aloud before you open it.',days:[
 ['The basics',['mt-basics','mt-design','mt-cases','mt-bugs']],
 ['SQL and APIs',['sq-select','sq-joins','ap-basics','ap-postman']],
 ['Teams and situations',['mt-agile','mt-nonfunc','mt-practice','qr-cases','qr-talk']]]},
{id:'sdet2w',track:'software-testing',tab:'Automation in 2 weeks',note:'For SDET and automation roles. Choose Selenium or Playwright first, and type the examples yourself.',days:[
 ['Testing basics',['mt-basics','mt-design','mt-bugs']],
 ['SQL',['sq-select','sq-joins','sq-checks']],
 ['APIs',['ap-basics','ap-postman']],
 ['API automation',['ap-auto','ap-adv','ap-cases']],
 ['Language',['fw-java','qr-coding']],
 ['Selenium',['sl-core','sl-waits','sl-actions']],
 ['Selenium in a suite',['sl-testng','sl-grid','sl-trouble']],
 ['Playwright',['pw-core','pw-locators','pw-fixtures']],
 ['Playwright in a suite',['pw-network','pw-ci','pw-move']],
 ['Framework design',['fw-design','fw-bdd','fw-data']],
 ['Performance',['pf-basics','pf-jmeter','pf-k6','pf-analyse']],
 ['Mobile and the rest',['mb-basics','mb-appium','mt-nonfunc']],
 ['Strategy',['fw-strategy','qr-strategy','mt-practice']],
 ['Situations and your stories',['qr-cases','qr-talk']]]},
{id:'do3',track:'devops',tab:'3 days',link:'3-day plan',note:'The questions that come up most. Say the diagnosis in the troubleshooting lessons aloud before you open it.',days:[
 ['Linux, Docker and pipelines',['lx-proc','lx-net','lx-trouble','dk-file','dk-trouble','ci-pipeline','ci-deploy']],
 ['Kubernetes',['k8-arch','k8-work','k8-net','k8-health','k8-scale','k8-trouble']],
 ['Cloud and operations',['aw-iam','aw-vpc','aw-design','tf-core','tf-state','mo-slo','dv-cases','dv-talk']]]},
{id:'do2w',track:'devops',tab:'2 weeks',link:'2-week plan',note:'One theme a day. Finish each day with the topic’s quiz or flashcards, and try the commands on your own machine.',days:[
 ['Linux',['lx-files','lx-proc','lx-disk','lx-bash']],
 ['Networking',['lx-ssh','lx-net','lx-web','lx-cmds','lx-trouble']],
 ['Git and Docker basics',['gt-core','gt-undo','dk-what','dk-file','dk-run']],
 ['Docker in practice',['dk-compose','dk-registry','dk-secure','dk-review','dk-trouble']],
 ['Pipelines',['ci-pipeline','ci-actions','ci-jenkins','ci-gitlab']],
 ['Releasing safely',['gt-flow','ci-deploy','ci-secure','ci-trouble']],
 ['Kubernetes core',['k8-arch','k8-kubectl','k8-work','k8-net','k8-config']],
 ['Kubernetes in production',['k8-health','k8-scale','k8-secure','k8-trouble']],
 ['Kubernetes delivery',['k8-helm','k8-argo','k8-ops','k8-upgrade']],
 ['Your cloud: AWS (or Azure)',['aw-iam','aw-vpc','aw-compute','aw-edge','aw-storage']],
 ['Cloud, continued',['aw-data','aw-serverless','aw-ops','aw-design','aw-trouble']],
 ['Infrastructure as code',['tf-core','tf-state','tf-lang','tf-build','tf-trouble','an-core']],
 ['Monitoring and reliability',['mo-basics','mo-prom','mo-slo','mo-incident','mo-load']],
 ['Security and your stories',['ds-shift','ds-secrets','dv-cases','dv-design','dv-talk']]]}];
const planTrack=p=>p.track||TRACKS[0].id;
const PUZZLES=[
{q:'What does this log?',code:"console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve()\n  .then(() => console.log('C'));\nconsole.log('D');",o:['A B C D','A D B C','A D C B','A C D B'],a:2,e:'Synchronous code runs first (A, D). Then the microtask queue is emptied, so the promise logs C. The timer is a separate task and waits until after that.',l:'js-loop',t:'the event loop'},
{q:'What does this log?',code:"for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}",o:['0 1 2','3 3 3','2 2 2','undefined, three times'],a:1,e:'var creates one variable for the whole loop. By the time the timers run, the loop has finished and i is 3. With let, each turn gets its own i.',l:'js-scope',t:'closures and scope'},
{q:'count is 0. What is it after one click?',code:"function onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}",o:['0','1','3','It depends on timing'],a:1,e:'All three calls read the same snapshot, so each one sets 0 + 1. To add three, pass a function: setCount(c => c + 1).',l:'re-state',t:'state updates and batching'},
{q:'What colour is the text?',code:"<div class=\"card\"><p class=\"note\">Hi</p></div>\n\np.note  { color: blue }\n.card p { color: red }",o:['Blue','Red','Black','Purple'],a:1,e:'Both selectors have one class and one element, so their specificity is equal. The later rule wins.',l:'css-cascade',t:'the cascade'},
{q:'What does this print in Python?',code:'def add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(1)\nprint(add(2))',o:['[2]','[1, 2]','[1]','An error'],a:1,e:'The default list is created once, when the function is defined. Both calls add to the same list.',l:'py-basics',t:'Python names and objects'},
{q:'What does this print in Node.js (CommonJS)?',code:"setTimeout(() => console.log('A'));\nPromise.resolve()\n  .then(() => console.log('B'));\nprocess.nextTick(() => console.log('C'));\nconsole.log('D');",o:['D B C A','D C B A','C D B A','D A C B'],a:1,e:'Sync code first (D). Then the nextTick queue (C), then promises (B), and timers last (A).',l:'nd-loop',t:'the Node.js event loop'},
{q:'A container stops with exit code 137. What’s the most likely reason?',code:"$ docker ps -a\nNAME   STATUS\napi    Exited (137) 5 seconds ago",o:['Command not found','Out of memory','A normal stop','Wrong architecture'],a:1,e:'137 is 128 + 9, so the process was killed with SIGKILL. Usually it used more memory than its limit.',l:'dk-trouble',t:'Docker exit codes'},
{q:'A field accepts ages from 18 to 60. Which four values find the most bugs?',code:"if (age > 18 && age <= 60) {\n  accept();\n}",o:['10, 30, 50, 70','17, 18, 60, 61','18, 30, 45, 60','0, 1, 99, 100'],a:1,e:'Mistakes sit at the edges. Here 18 is refused by mistake, because of > instead of >=, and only a test with exactly 18 shows it.',l:'mt-design',t:'Test design'}];
const PAGES={
'mock-interview':{h:'Mock interview',title:'Free Mock Interview with Voice: Junior to Senior',desc:'A timed mock interview in your browser: pick your level and topics, hear each question, answer by voice, and see how close you were and how you spoke.',html:`
<p>Choose your level and a time. The interviewer asks each question aloud and you answer by voice. At the end you see how close each answer was to the model answer, and how you sounded.</p>`},
about:{h:'About Interview Revision',title:'About Interview Revision',desc:'What Interview Revision is, why it exists, and how its lessons are written and checked.',html:`
<p>Interview Revision is a free site for revising frontend, backend, DevOps and software testing before an interview, or for filling the gaps in what you already know. There’s no sign-up and there are no ads.</p>
<h3>Why it exists</h3>
<p>Revising for an interview usually means jumping between documentation, videos and long lists of questions. This site puts it in one place: each lesson explains how something works, lets you see it happen, and then asks what an interviewer would ask.</p>
<h3>How the lessons are made</h3>
<p>The lessons are written with the help of AI. The live playgrounds and the main code examples are tested by running them, and topics that change quickly are looked up before they’re published. Mistakes can still get through, so if something matters for your work, check the official docs too.</p>`},
privacy:{h:'Privacy',title:'Privacy · Interview Revision',desc:'What Interview Revision stores in your browser, what Google Analytics collects, and how to opt out.',html:`
<p>You can use this site without an account, and it never asks for your name or email. Last updated on 19 December 2026.</p>
<h3>What stays in your browser</h3>
<p>Your quiz scores, flashcard marks, theme, chosen plan, the lessons you’ve opened and the mock interview questions you want to review are saved in your browser’s local storage. They aren’t sent anywhere. Clearing the site’s data in your browser removes them.</p>
<h3>Your voice in the mock interview</h3>
<p>The mock interview uses your microphone only while you answer, and only if you allow it. Your browser turns the speech into text. Some browsers, such as Chrome, send the audio to their own speech service to do this, under that company’s privacy policy. Your pace, pauses, tone and volume are measured on your device. This site doesn’t receive, record or keep your voice or your answers, only the scores of your last interviews are saved in your browser. You can also type your answers and leave the microphone off.</p>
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
  return note+`<ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span>Day ${i+1}</span>${x.esc(t)}</h3><ul>${ids.map(id=>{const f=hFind(x,id),o=x.vis.includes(id);return f?`<li><a href="${x.H(id)}" style="--mc:${x.MC(f.m.id)}"${o?' class="seen"':''}>${x.esc(f.s.h)}${o?'<span class="vh"> (opened)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;}
const trackStats=(x,t)=>{const ms=t.groups.flatMap(g=>g[2]).map(id=>x.M.find(m=>m.id===id));return{ms,n:ms.reduce((a,m)=>a+m.secs.length,0),q:ms.reduce((a,m)=>a+hCount(m),0),o:ms.reduce((a,m)=>a+m.secs.filter(s=>x.vis.includes(s.id)).length,0)};};
const nf=n=>n.toLocaleString('en-IN');
// Links in the top bar. cur is the subject you're in.
const navHTML=(H,cur)=>TRACKS.map(t=>`<a href="${H(t.id)}"${t.id===cur?' aria-current="true"':''}>${t.title}</a>`).join('')+`<a href="${H('mock-interview')}"${cur==='mock-interview'?' aria-current="page"':''}>Mock interview</a>`;
// Homepage: one row per subject, with every topic one click away.
const tpLink=(x,id,t)=>`<li><a href="${x.H(id)}" style="--mc:${x.MC(id)}">${x.esc(t)}</a></li>`;
function rowHTML(x,t){const{ms,n,q,o}=trackStats(x,t),ps=PLANS.filter(p=>planTrack(p)===t.id);
  return `<li class="sj" id="s-${t.id}"><div class="sj-h"><h3><a href="${x.H(t.id)}">${x.esc(t.title)}</a></h3><p>${x.esc(t.lead)}</p><p class="sj-n">${o?`You’ve opened <b>${o} of ${n}</b> lessons`:`${n} lessons, ${nf(q)} questions`}</p></div>
  <div class="sj-b"><ul class="sj-t" aria-label="${x.esc(t.title)} topics">${ms.map(m=>tpLink(x,m.id,m.title)).join('')}</ul><p class="sj-p"><a class="btn" href="${x.H(t.id)}">Open ${x.esc(t.title)}</a>${ps.map(p=>`<a href="${x.H(t.id)}#plans" data-planlink="${p.id}">${p.link||p.tab}</a>`).join('')}</p></div></li>`;}
const soonHTML=(x,t)=>`<li class="sj soon"><div class="sj-h"><h3>${x.esc(t.title)}</h3><p>${x.esc(t.lead)}</p><p class="sj-n">Planned</p></div><div class="sj-b"><ul class="sj-t">${t.topics.map(n=>`<li><span>${x.esc(n)}</span></li>`).join('')}</ul></div></li>`;
const listAnd=a=>a.join(', ').replace(/, ([^,]*)$/,' and $1');
function homeHTML(x){const total=x.M.reduce((t,m)=>t+m.secs.length,0),qs=x.M.reduce((t,m)=>t+hCount(m),0),last=x.last&&hFind(x,x.last);
  return `<section class="hero3"><div class="h3-in"><div class="h-text"><h1>Revise for your next interview</h1>
  <p class="lead">${total} visual lessons and ${nf(qs)} interview questions with answers, covering ${listAnd(TRACKS.map(t=>t.title==='DevOps'?t.title:t.title.toLowerCase()))}. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${x.H(last.s.id)}">Continue: ${x.esc(last.s.h)}</a>`:`<a class="cta" href="#subjects" data-go="subjects">Choose your subject</a>`}<a class="cta ghost" href="${x.H('mock-interview')}">Try a mock interview</a></div></div>
  <div class="pz" id="pz" aria-live="polite">${puzzleHTML(x,PUZZLES[0],null)}</div></div>
  <div class="mspec" aria-hidden="true">${x.M.map(m=>`<i style="flex:${m.secs.length};background:${x.MC(m.id)}"></i>`).join('')}</div></section>
  <section class="h-sec" id="subjects"><h2>What’s your interview about?</h2>${TRACKS.length>1?`<nav class="sj-j" aria-label="Subjects">${TRACKS.map(t=>`<a href="${x.H(t.id)}">${x.esc(t.title)}</a>`).join('')}</nav>`:''}<ul class="sjs">${TRACKS.map(t=>rowHTML(x,t)).join('')}${SOON.map(t=>soonHTML(x,t)).join('')}</ul></section>
  <section class="h-band" id="practice"><div class="h-sec"><h2>Practice like it’s the real thing</h2><ul class="pr">
  <li><h3><a href="${x.H('mock-interview')}">Mock interview</a></h3><p>30, 45 or 60 minutes at your level. Questions are read aloud, you answer by voice, and you see how close you were and how you sounded.</p></li>
  <li><h3><a href="${x.H('scenarios')}">Real-world scenarios</a></h3><p>A blank page after a release, a customer charged twice, a deadline that doesn’t fit. Explain what you’d do.</p></li>
  <li><h3>Predict the output</h3><p>Short snippets that test what you really know, for <a href="${x.H('js-output')}">JavaScript</a>, <a href="${x.H('re-output')}">React</a>, <a href="${x.H('nd-output')}">Node.js</a> and <a href="${x.H('py-output')}">Python</a>.</p></li></ul>
  ${Object.keys(x.sc).length?'<p style="margin:28px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</div></section>`;}

// Subject page: topics in learning order, then the revision plans.
const planFor=(t,id)=>{const ps=PLANS.filter(p=>planTrack(p)===t.id);return ps.find(p=>p.id===id)||ps[0];};
const planTabs=(t,plan)=>PLANS.filter(p=>planTrack(p)===t.id).map(p=>`<button data-plan="${p.id}" aria-pressed="${p===plan}">${p.tab}</button>`).join('');
function subjectHTML(x,t){const e=x.esc,{ms,n,q,o}=trackStats(x,t),plan=planFor(t,x.plan),last=x.last&&hFind(x,x.last),go=last&&ms.includes(last.m)?last.s:null;
  return `<header class="sub-h"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>${e(t.title)}</span></nav><h1>${e(t.title)} interview preparation</h1><p class="lead">${e(t.lead)}</p>
  <div class="hero-actions"><a class="cta" href="${x.H((go||ms[0].secs[0]).id)}">${go?'Continue: ':'Start: '}${e((go||ms[0].secs[0]).h)}</a>${plan?`<a class="cta ghost" href="#plans" data-go="plans">Follow a revision plan</a>`:''}</div></header>
  <section class="h-sec subj" id="topics"><div class="tk-h"><h2>Topics</h2><p class="tk-n">${o?`You’ve opened <b>${o} of ${n}</b> lessons`:`${ms.length} topics, ${n} lessons, ${nf(q)} questions`}</p></div>
  ${t.groups.map(([g,s,ids])=>`<div class="tg"><div class="tg-h"><h3>${g}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=x.M.find(y=>y.id===id);return `<li style="--mc:${x.MC(id)}"><span class="lcells" aria-hidden="true">${m.secs.map(y=>`<i${x.vis.includes(y.id)?' class="on"':''}></i>`).join('')}</span><h4><a href="${x.H(id)}">${e(m.title)}</a></h4><p>${e(m.meta)}</p><p class="tl"><a href="${x.H(id)}" aria-label="${e(m.title)}: ${m.secs.length} lessons">${m.secs.length} lessons</a><a href="${x.H('questions-'+id)}" aria-label="${e(m.title)}: ${hCount(m)} questions">${hCount(m)} questions</a>${x.sc[id]!=null?`<span>Quiz best ${x.sc[id]}/${m.quiz.length}</span>`:''}</p></li>`}).join('')}</ul></div>`).join('')}</section>
  ${plan?`<section class="h-band" id="plans"><div class="h-sec"><h2>Short on time? Follow a plan</h2><div class="pl-tabs" id="pltabs" role="group" aria-label="Revision plan">${planTabs(t,plan)}</div><div id="planbox">${planHTML(x,plan)}</div></div></section>`:''}`;}

// Module overview page, shared by the app and the pre-rendered page. x is the same object the homepage uses.
const firstSentence=h=>{const t=String(h||'').replace(/<\/?(code|b|i|em|strong|span|a)[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();const m=t.match(/^.+?[.!?](?=["”)]?\s+["“A-Z\d]|["”)]?$)["”)]?/);return (m?m[0]:t).trim();};
function moduleHTML(x,m){
  const e=x.esc,T=trackOf(m.id),{prev,next}=trackMods(x.M,m),seen=m.secs.filter(s=>x.vis.includes(s.id)).length,un=s=>!x.vis.includes(s.id),lastSeen=m.secs.reduce((a,s,k)=>un(s)?a:k,-1),go=m.secs.slice(lastSeen+1).find(un)||m.secs.find(un)||m.secs[0],sc=x.sc[m.id];
  return `<header class="mhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H(T.id)}">${e(T.title)}</a><span>/</span><span>${e(m.title)}</span></nav><h1>${e(m.title)}</h1><p class="lead">${e(m.lead)}</p>
  <div class="hero-actions"><a class="cta" href="${x.H(go.id)}">${seen&&seen<m.secs.length?'Continue: ':'Start: '}${e(go.h)}</a></div>
  <ul class="mtools"><li><a href="${x.H('questions-'+m.id)}"><b>Interview questions</b><span>${hCount(m)} with answers</span></a></li>${m.cards&&m.cards.length?`<li><a href="${x.H('cards-'+m.id)}"><b>Flashcards</b><span>${m.cards.length} quick cards</span></a></li>`:''}<li><a href="${x.H('quiz-'+m.id)}"><b>Quiz</b><span>${m.quiz.length} questions${sc!=null?`, best ${sc}/${m.quiz.length}`:''}</span></a></li></ul></header>
  <div class="mparts"><div class="mp-h"><span class="lcells" aria-hidden="true">${m.secs.map(s=>`<i${x.vis.includes(s.id)?' class="on"':''}></i>`).join('')}</span><p>${seen?`${seen} of ${m.secs.length} lessons opened`:`${m.secs.length} lessons in ${m.groups.length} parts`}</p></div>
  ${m.groups.map(([g,ls])=>`<section class="mp"><h2>${e(g)}</h2><ol>${ls.map(s=>`<li${x.vis.includes(s.id)?' class="seen"':''}><a href="${x.H(s.id)}"><b>${e(s.h)}${x.vis.includes(s.id)?'<span class="vh"> (opened)</span>':''}</b><span>${e(firstSentence(s.why||s.body))}</span></a></li>`).join('')}</ol></section>`).join('')}</div>
  <nav class="pnav" aria-label="Module navigation">${prev?`<a href="${x.H(prev.id)}"><span>Previous topic</span><b>${e(prev.title)}</b></a>`:`<a href="${x.H(T.id)}"><span>Back to</span><b>${e(T.title)}</b></a>`}${next?`<a href="${x.H(next.id)}" style="text-align:right"><span>Next topic</span><b>${e(next.title)}</b></a>`:`<a href="${x.H(T.id)}" style="text-align:right"><span>Back to</span><b>${e(T.title)}</b></a>`}</nav>`;}

const footer=link=>`<footer class="foot"><p>Interview Revision. Free to use, with no sign-up.</p><nav aria-label="Site"><a href="${link('mock-interview')}">Mock interview</a><a href="${link('about')}">About</a><a href="${link('privacy')}">Privacy</a></nav></footer>`;
