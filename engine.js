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
'db-basics':[['Data modelling',['dbf-model']],['Transactions',['dbf-acid']],['Performance',['dbf-index','dbf-plan']]],
sql:[['Combining rows',['sx-joins','sx-group']],['Advanced queries',['sx-window','sx-cte']],['Getting it right',['sx-nulls','sx-drills']]],
'relational-db':[['Concurrency',['rd-mvcc']],['Availability',['rd-repl']],['Scale and operations',['rd-partition','rd-ops']]],
nosql:[['Choosing',['nq-cap']],['Document and key-value',['nq-mongo','nq-redis']],['Wide-column and search',['nq-wide','nq-search']]],
'graph-db':[['Relationships',['gx-graph']],['Time and analytics',['gx-timeseries']],['Similarity',['gx-vector']]],
'backend-design':[['The round',['bd-approach','bd-api']],['Building blocks',['bd-cache','bd-queue','bd-limit']],['Architecture',['bd-services','bd-scale']],['Worked designs',['bd-short','bd-notify']]],
'db-design':[['Scaling',['dd-shard','dd-consist']],['Design',['dd-choose','dd-case']]],
'net-basics':[['Models and packet flow',['nb-models','nb-flow']],['Addressing',['nb-subnet','nb-ipv6']],['Network services',['nb-services']]],
switching:[['VLANs and loops',['sw-vlan','sw-stp']],['Redundancy and security',['sw-redund','sw-security']]],
routing:[['How routers decide',['rt-basics']],['Routing protocols',['rt-ospf','rt-bgp']]],
'net-security':[['Filtering and VPNs',['wn-acl','wn-vpn']],['WAN and wireless',['wn-wan','wn-wifi']]],
'net-design':[['Designs',['dn-campus','dn-dc']],['The interview',['dn-case']]],
'net-ops':[['Running the network',['op-trouble','op-auto']],['Practice',['op-drills']]],
'llm-foundations':[['How LLMs work',['ae-llm','ae-transformer']],['In practice',['ae-models']]],
'prompt-engineering':[['Prompts and context',['ae-prompt','ae-context']]],
'rag':[['Search',['ae-embed']],['Retrieval-augmented generation',['ae-rag','ae-ragadv']]],
'ai-agents':[['Single agents',['ae-agents','ae-mcp']],['Many agents',['ae-multiagent']]],
'multimodal-ai':[['Images and documents',['ae-vision']],['Voice',['ae-speech']]],
'llm-evals':[['Evaluation',['ae-evals','ae-halluc']]],
'fine-tuning':[['Fine-tuning',['ae-finetune','ae-data']]],
'llm-inference':[['Speed and cost',['ae-inference','ae-serving']]],
'ai-safety':[['Safety',['ae-safety','ae-responsible']]],
'ai-system-design':[['Case studies',['ae-sysrag','ae-sysagent']]],
aiops:[['Signals',['ao-basics','ao-anomaly']],['From alert to cause',['ao-correlate','ao-rca']],['Acting on it',['ao-auto']]],
mlops:[['Foundations',['ml-lifecycle','ml-data','ml-track']],['Delivery',['ml-cicd','ml-serve']],['Running models',['ml-monitor','ml-llmops']]],
'dsa-basics':[['Before you code',['al-approach','ir-complexity','al-complexity']],['Tools',['al-structures','al-recursion','al-backtrack','al-greedy','al-bits','ir-patterns']]],
arrays:[['Patterns',['al-hash','al-twoptr','al-window','al-prefix']],['In place and strings',['al-inplace','al-strings']]],
'search-sort':[['Searching',['al-bsearch','al-bsanswer']],['Sorting',['al-merge','al-quick','al-sorting']]],
'linked-lists':[['Pointers',['ll-basics','ll-fastslow']],['Merging and design',['ll-merge']]],
'stacks-queues':[['Stacks',['sk-stack','sk-mono']],['Queues',['sk-queue']]],
trees:[['Traversals',['bt-basics','bt-dfs','bt-bfs']],['Search trees and paths',['bt-bst','bt-paths','bt-build']],['Prefix trees',['bt-trie']]],
graphs:[['Building and walking',['gr-basics','gr-traverse','gr-shortest']],['Ordering and grouping',['gr-topo','gr-union','gr-patterns']]],
dp:[['Foundations',['dp-intro','dp-1d','dp-grid']],['Classic families',['dp-knapsack','dp-lis','dp-states']]],
html:[['Foundations',['html-head','html-parse','html-scripts']],['Accessibility',['html-a11y','html-a11yp','html-attrs']],['Images and media',['html-img','html-media']],['Forms and interactive elements',['html-forms','html-native','html-wc']],['SEO and links',['html-seo']]],
css:[['Cascade and selectors',['css-cascade','css-selectors','css-values']],['Box model and layout',['css-box','css-display','css-stack','css-layout','css-recipes']],['Type and motion',['css-type','css-anim']],['Responsive and at scale',['css-modern','css-responsive','css-arch']]],
js:[['Language core',['js-types','js-scope','js-funcs','js-this','js-objects','js-classes','js-values']],['Asynchronous JavaScript',['js-loop','js-async','js-asyncpat','js-iter']],['Robust code',['js-errors','js-modules','js-memory','js-meta']],['Patterns and interview practice',['js-patterns','js-impl','js-output']]],
browser:[['Network',['br-nav','br-net','br-realtime']],['Rendering',['br-render','br-perf']],['DOM and browser APIs',['br-events','br-dom','br-apis','br-i18n']],['Performance and tooling',['br-vitals','br-bundle','br-workers','br-devtools']]],
security:[['Injection and forgery',['sec-xss','sec-csrf']],['Origins, headers and transport',['sec-cors','sec-csp','sec-more','sec-tls']],['Third-party code',['sec-3p']],['Auth, data and checklist',['sec-auth','sec-privacy','sec-checklist']]],
storage:[['Storage APIs',['st-overview','st-cookies','st-web','st-idb']],['Privacy and partitioning',['st-privacy']],['Architecture',['st-offline','st-where','st-live']]],
caching:[['HTTP and CDN caching',['ca-layers','ca-http','ca-strategy','ca-cdn','ca-hints']],['Service workers',['ca-sw','ca-pwa']],['Application caching',['ca-app','ca-next','ca-memo']]],
react:[['Fundamentals',['re-jsx','re-phases','re-state','re-keys','re-class']],['Hooks in depth',['re-hooks','re-effects','re-refs','re-context','re-morehooks','re-customhooks']],['Rendering and performance',['re-fiber','re-rerender','re-perf','re-suspense']],['Patterns and state',['re-patterns','re-statemgmt','re-redux','re-query','re-router','re-ts']],['Async UI and React 19',['re-concurrent','re-errors','re-forms','re-data','re-react19','re-new']],['Server rendering',['re-rsc','re-next']],['Quality',['re-testing','re-a11y','re-security']],['Interview practice',['re-output','re-machine','re-solved']]],
nextjs:[['Foundations',['nx-intro','nx-routing','nx-navigation','nx-rendering']],['Server and data',['nx-rsc','nx-data','nx-cache','nx-cc']],['Mutations and the server layer',['nx-actions','nx-handlers','nx-errors','nx-auth','nx-security']],['Production',['nx-perf','nx-testing','nx-deploy','nx-upgrade','nx-pages']],['Interview practice',['nx-build','nx-case']]],
angular:[['Components and templates',['ng-basics','ng-comm','ng-directives','ng-templates','ng-styling','ng-lifecycle']],['How Angular updates',['ng-signals','ng-cd','ng-interop']],['Services and data',['ng-di','ng-rxjs','ng-http']],['Building apps',['ng-cli','ng-routing','ng-forms','ng-dynforms','ng-state','ng-cdk']],['Production and older apps',['ng-perf','ng-security','ng-testing','ng-arch','ng-upgrade']],['Interview practice',['ng-output','ng-machine']]],
vue:[['Fundamentals',['vu-basics','vu-reactivity','vu-computed','vu-forms']],['Components',['vu-comm','vu-slots','vu-lifecycle','vu-composables','vu-directives','vu-transition']],['App architecture',['vu-router','vu-pinia','vu-query','vu-async','vu-arch']],['Production and older apps',['vu-perf','vu-render','vu-nuxt','vu-security','vu-testing','vu-options']],['Interview practice',['vu-output','vu-machine']]],
nodejs:[['How Node works',['nd-arch','nd-loop','nd-modules']],['Async and scale',['nd-async','nd-streams','nd-scale']],['Building APIs',['nd-express','nd-rest','nd-auth','nd-db','nd-cache']],['Production',['nd-security','nd-testing','nd-prod']],['Interview practice',['nd-output','nd-machine']]],
python:[['Language core',['py-basics','py-collections','py-functions','py-errors']],['Going deeper',['py-oop','py-decorators','py-iter','py-typing']],['How Python runs',['py-memory','py-gil','py-async']],['Backend with Python',['py-web','py-db','py-testing','py-prod']],['Interview practice',['py-output','py-machine']]],
express:[['Express',['ex-app','ex-middleware','ex-errors','ex-security','ex-structure']],['Fastify',['fs-core']],['Interview practice',['ex-output']]],
nestjs:[['Building blocks',['ns-modules','ns-di']],['The request',['ns-pipeline','ns-validation','ns-auth','ns-interceptors']],['Data and services',['ns-data','ns-micro']],['Testing',['ns-testing']]],
django:[['Core',['dj-request','dj-models','dj-orm','dj-views','dj-auth']],['REST framework',['dj-drf','dj-drfauth']],['In production',['dj-signals','dj-testing']]],
fastapi:[['Core',['fa-params','fa-pydantic','fa-depends','fa-async']],['Real apps',['fa-auth','fa-db','fa-structure']]],
flask:[['Core',['fl-app','fl-context']],['Real apps',['fl-db','fl-testing']],['APIs and larger apps',['fl-rest','fl-auth','fl-scale']]],
pytest:[['Writing tests',['pt-basics','pt-fixtures','pt-param']],['Real projects',['pt-mock','pt-integration','pt-suite']]],
'spoken-english':[['Your answers',['en-intro','en-project','en-hr']],['Your English',['en-phrases','en-mistakes','en-speaking']]],
java:[['Language core',['jv-basics','jv-oop','jv-generics','jv-exceptions']],['Collections and streams',['jv-collections','jv-hashmap','jv-streams']],['Modern Java and the JVM',['jv-modern','jv-memory']],['Concurrency',['jv-threads','jv-concurrent','jv-virtual']],['Interview practice',['jv-testing','jv-output','jv-coding']]],
spring:[['Core',['sb-di','sb-boot']],['APIs and data',['sb-web','sb-data','sb-tx']],['Security and tests',['sb-security','sb-testing']],['Services and production',['sb-services','sb-prod']]],
golang:[['Language core',['go-basics','go-slices','go-structs','go-errors']],['Concurrency',['go-goroutines','go-channels','go-sync','go-context']],['Going deeper',['go-generics','go-runtime','go-testing']],['Interview practice',['go-output','go-coding']]],
'go-web':[['Building',['gw-http','gw-db','gw-design']],['Running',['gw-grpc','gw-prod']]],
rust:[['Ownership',['rs-ownership','rs-borrow','rs-lifetimes']],['Types and errors',['rs-types','rs-errors','rs-traits','rs-collections']],['Going deeper',['rs-smart','rs-threads','rs-async','rs-unsafe','rs-cargo']],['Interview practice',['rs-output','rs-coding']]],
'rust-web':[['Building',['rw-axum','rw-errors','rw-sqlx']],['Running and design',['rw-prod','rw-projects']]],
celery:[['Core',['cl-basics','cl-reliable']],['Workflows and schedules',['cl-canvas','cl-beat']],['In production',['cl-prod']]],
pandas:[['Foundations',['pd-numpy','pd-basics','pd-clean']],['Analysis',['pd-group','pd-merge']],['Interview practice',['pd-perf']]],
'python-rounds':[['Puzzles and tasks',['pc-output','pc-strings','pc-files']],['Design and debugging',['pc-design','pc-debug']]],
linux:[['The system',['lx-files','lx-proc','lx-disk','lx-bash']],['Networking',['lx-ssh','lx-net','lx-web']],['Interview practice',['lx-cmds','lx-trouble']]],
git:[['Core',['gt-core','gt-undo','gt-flow']],['Interview practice',['gt-cases']]],
docker:[['Core',['dk-what','dk-file','dk-run','dk-compose']],['In production',['dk-registry','dk-secure']],['Interview practice',['dk-review','dk-trouble']]],
kubernetes:[['Core',['k8-arch','k8-kubectl','k8-work','k8-net','k8-config']],['In production',['k8-health','k8-scale','k8-secure']],['Delivery and operations',['k8-helm','k8-argo','k8-ops','k8-upgrade']],['Interview practice',['k8-trouble']]],
cicd:[['Pipelines',['ci-pipeline','ci-actions','ci-jenkins','ci-gitlab']],['Releasing safely',['ci-deploy','ci-secure']],['Interview practice',['ci-trouble']]],
aws:[['Foundations',['aw-iam','aw-vpc']],['Services',['aw-compute','aw-edge','aw-storage','aw-data','aw-serverless','aw-ops']],['Interview practice',['aw-design','aw-trouble']]],
azure:[['Foundations',['az-core','az-net']],['Services and delivery',['az-compute','az-devops']],['Interview practice',['az-trouble']]],
terraform:[['Core',['tf-core','tf-state','tf-lang']],['In a team',['tf-modules','tf-build','tf-team']],['Interview practice',['tf-trouble']]],
ansible:[['Core',['an-core','an-vars']],['Larger setups',['an-roles','an-scale']]],
monitoring:[['Signals',['mo-basics','mo-prom','mo-grafana','mo-logs']],['Reliability',['mo-slo','mo-incident','mo-load']]],
devsecops:[['Building safely',['ds-shift','ds-secrets']],['Enforcing and proving',['ds-policy','ds-cloud']]],
'devops-rounds':[['Technical rounds',['dv-cases','dv-design','dv-code']],['Your experience',['dv-talk']]],
'manual-testing':[['Core',['mt-basics','mt-design','mt-cases','mt-bugs']],['In a team',['mt-agile','mt-nonfunc']],['Interview practice',['mt-practice']]],
'api-testing':[['Core',['ap-basics','ap-postman','ap-auto']],['Going deeper',['ap-adv']],['Interview practice',['ap-cases']]],
selenium:[['Core',['sl-core','sl-waits','sl-actions']],['Running tests',['sl-testng','sl-grid']],['Interview practice',['sl-trouble']]],
playwright:[['Core',['pw-core','pw-locators','pw-fixtures']],['Larger suites',['pw-network','pw-ci']],['Interview practice',['pw-move']]],
'test-frameworks':[['Design',['fw-design','fw-bdd','fw-data']],['Language and strategy',['fw-java','fw-strategy']]],
'performance-testing':[['Core',['pf-basics','pf-jmeter','pf-k6']],['Planning and analysis',['pf-workload','pf-monitor','pf-analyse']],['Interview practice',['pf-cases']]],
'security-testing':[['Basics',['st-basics','st-tools']],['What to test',['st-access','st-injection','st-config']],['APIs and situations',['st-api']]],
istqb:[['Foundations',['is-foundation','is-sdlc','is-techniques']],['Test management',['is-plan','is-manage']],['The exam',['is-exam']]],
cypress:[['Core',['cy-basics','cy-retry','cy-network']],['Larger suites',['cy-structure','cy-ci']],['Interview practice',['cy-vs']]],
'etl-testing':[['Basics',['et-basics','et-checks']],['Projects and automation',['et-migration','et-auto']],['Interview practice',['et-cases']]],
'sql-testing':[['Queries',['sq-select','sq-joins','sq-window']],['Testing data',['sq-checks','sq-change']],['Interview practice',['sq-practice']]],
'mobile-testing':[['Core',['mb-basics','mb-appium']],['Platforms',['mb-android','mb-ios']],['Beyond functions',['mb-quality']]],
'qa-rounds':[['Technical rounds',['qr-cases','qr-coding','qr-strategy']],['Your experience',['qr-talk']]],
typescript:[['Foundations',['ts-why','ts-basics','ts-objects','ts-narrowing','ts-functions']],['Generics and type-level programming',['ts-generics','ts-mapped','ts-conditional','ts-utility']],['TypeScript in real projects',['ts-boundaries','ts-config']],['Interview practice',['ts-practice']]],
testing:[['Foundations',['te-strategy','te-unit','te-doubles']],['Components and network',['te-network','te-component']],['In the browser',['te-e2e','te-visual']],['Running a suite',['te-practice']]],
tooling:[['Git',['to-git','to-gitteam']],['Dependencies and builds',['to-npm','to-bundlers','to-transpile']],['Quality and delivery',['to-lint','to-cicd','to-release']]],
scenarios:[['Start here',['sc-method']],['Technical situations',['sc-prod','sc-slow','sc-data','sc-forms','sc-react','sc-next','sc-ui']],['People and projects',['sc-team']]],
rounds:[['Trees',['ir-trees']],['Machine coding',['ir-otp','ir-explorer','ir-vanilla']],['Conversations',['ir-behaviour','ir-lead']]],
sysdesign:[['The interview',['sd-intro','sd-req']],['Designing the client',['sd-arch','sd-api','sd-state','sd-perf']],['Case studies',['sd-feed','sd-auto','sd-chat','sd-grid']],['Beyond the core design',['sd-cross','sd-scale']]]};
M.forEach(m=>{
  const g=(GROUPS[m.id]||[]).map(([n,ids])=>[n,ids.map(id=>m.secs.find(x=>x.id===id)).filter(Boolean)]);
  const used=new Set(g.flatMap(x=>x[1].map(y=>y.id)));const rest=m.secs.filter(x=>!used.has(x.id));
  if(rest.length)g.push(['More',rest]);
  m.groups=g.filter(x=>x[1].length);m.secs=m.groups.flatMap(x=>x[1]);
  m.secs.forEach((x,i)=>{x.k=m.n+'.'+(i+1);});
});
const MCOL={html:'#a56007',css:'#3a67e7',js:'#6b7702',browser:'#0d7f6d',security:'#944ed4',storage:'#008249',caching:'#d02e68',react:'#097a9f',nextjs:'#8852db',angular:'#d4312d',vue:'#08815b',sysdesign:'#886e00',typescript:'#5063e8',testing:'#497e08',tooling:'#ae5b00',rounds:'#b93ca9',scenarios:'#117d83',nodejs:'#208304',python:'#0572cd','spoken-english':'#9a4a86',java:'#b5480f',spring:'#3f7d1f',golang:'#047a8c','go-web':'#1f6fb0',rust:'#a8442a','rust-web':'#8a5a12',express:'#047b93',nestjs:'#d32d54',django:'#068064',fastapi:'#007e7e',flask:'#757508',linux:'#7f7207',docker:'#0175bc',kubernetes:'#685de6',cicd:'#cc307b',aws:'#8f6b02',terraform:'#b240b5',monitoring:'#c34a02',git:'#b75404',ansible:'#d33507',azure:'#156ce5',devsecops:'#0c7f75','devops-rounds':'#9d4acc','manual-testing':'#d42e43','api-testing':'#956909',selenium:'#058333',playwright:'#057c8b','test-frameworks':'#7858e2','performance-testing':'#c6348d','sql-testing':'#0878ad','mobile-testing':'#a845c2','qa-rounds':'#9b6607','dsa-basics':'#5b5fd6',arrays:'#a3480f','search-sort':'#0a7a63','linked-lists':'#b3411f','stacks-queues':'#6f6a00',trees:'#1f7a2e',graphs:'#3d5fd6',dp:'#a63c8a',pytest:'#5b7906',celery:'#377e0a',pandas:'#4e39c6','python-rounds':'#b83d9a',cypress:'#1e8017',istqb:'#9e39c6','security-testing':'#b0262e','etl-testing':'#1b8036','llm-foundations':'#7445cf','prompt-engineering':'#b4367a','rag':'#0d7a68','ai-agents':'#2f66d0','multimodal-ai':'#9a5b00','llm-evals':'#3d7d12','fine-tuning':'#c0392b','llm-inference':'#08708f','ai-safety':'#b04a14','ai-system-design':'#5a54d8',aiops:'#b8430a',mlops:'#08788c','net-basics':'#0a6fb0',switching:'#2b7d4f',routing:'#b35000','net-security':'#a83271','net-design':'#5c56cf','net-ops':'#6d7a00','db-basics':'#1d6fa3',sql:'#b8480b','relational-db':'#336791','nosql':'#2e7d32','graph-db':'#8e3fbf','db-design':'#a8326e','backend-design':'#9c4a1a'};const MC=id=>MCOL[id]||'var(--acc)';
const OPEN=new Set();let RENDERED=null;
const CHEV='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sideNav(cur){
  const DN=reviewedStore.read();
  // The sidebar shows the subject you're in, grouped the same way as the homepage.
  // Outside a subject it only lists the subjects.
  const T=trackOf(cur)||TRACKS.find(t=>t.id===cur),list=T?[T]:[];   // Interview English has its own link at the top
  const mod=m=>{const op=OPEN.has(m.id),c=m.id===cur,link=(id,t,n)=>`<li><a class="qz" href="${H(id)}" data-l="${id}">${t}<em>${n}</em></a></li>`;
    return `<li class="mod${c?' cur':''}" style="--mc:${MC(m.id)}"><div class="mrow"><a class="mlink" href="${H(m.id)}"${c&&!ACTIVE?' aria-current="page"':''}><span class="dot"></span><span class="rname">${esc(m.title)}</span></a><button class="tog" data-t="${m.id}" aria-expanded="${op}" aria-controls="sub-${m.id}" aria-label="${op?'Collapse':'Expand'} ${esc(m.title)} lessons">${CHEV}</button></div>
    <ul class="sub" id="sub-${m.id}"${op?'':' hidden'}>${m.groups.map(([gn,ls])=>`<li class="grp">${esc(gn)}</li>`+ls.map(x=>`<li><a href="${H(x.id)}" data-l="${x.id}"${DN.includes(x.id)?' class="done"':VIS.ids.includes(x.id)?' class="seen"':''}>${esc(x.h)}${DN.includes(x.id)?'<span class="vh"> (reviewed)</span>':VIS.ids.includes(x.id)?'<span class="vh"> (opened)</span>':''}</a></li>`).join('')).join('')}<li class="grp">Practice</li>${link('questions-'+m.id,'Interview questions',qCount(m))}${m.cards.length?link('cards-'+m.id,'Flashcards',m.cards.length):''}${link('quiz-'+m.id,'Quiz',SC[m.id]!=null?SC[m.id]+'/'+m.quiz.length:m.quiz.length)}</ul></li>`;};
  $('#route').innerHTML=`<li class="s-home"><a href="${H('home')}">Home</a>${EN_ON?`<a href="${H('dashboard')}"${cur==='dashboard'?' aria-current="page"':''} class="sh-m">${PERSON}${ENP.token?'Your dashboard':'Sign in'}</a>`:''}<a href="${H('mock-interview')}"${cur==='mock-interview'?' aria-current="page"':''} class="sh-m">${MICSVG}Mock interview</a><a href="${H(TALKT.id)}"${cur===TALKT.id?' aria-current="page"':''} class="sh-m">${TALKSVG}Interview English</a><a href="${H('practice-problems')}"${cur==='practice-problems'?' aria-current="page"':''} class="sh-m sh-c">${CODESVG}Coding problems</a><a href="${H('practice')}"${cur==='practice'?' aria-current="page"':''} class="sh-m sh-c">${CODESVG}Online compiler</a></li>`+list.map(t=>`<li class="s-sub"><a href="${H(t.id)}">${esc(t.title)}</a></li>`+t.groups.map(([g,,ids])=>`<li class="s-grp">${esc(g)}</li>`+ids.map(id=>mod(M.find(m=>m.id===id))).join('')).join('')).join('')+(!T||TRACKS.length>1?`<li class="s-other"><span>${T?'Other subjects':'Subjects'}</span>${MAINT.filter(t=>t!==T).map(t=>`<a href="${H(t.id)}">${esc(t.title)}</a>`).join('')}</li>`:'');
}
const modPage=m=>moduleHTML(homeX(),m);
function partOf(m,s){const gi=m.groups.findIndex(g=>g[1].includes(s));return [gi,m.groups[gi]];}
function lessonPage(m,s){
  const i=m.secs.indexOf(s),prev=m.secs[i-1],next=m.secs[i+1];const g=partOf(m,s)[1];
  const pv=prev?`<a href="${H(prev.id)}"><span>Previous lesson</span><b>${esc(prev.h)}</b></a>`:`<a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)} overview</b></a>`;
  const nx=next?`<a href="${H(next.id)}"><span>Next lesson</span><b>${esc(next.h)}</b></a>`:`<a href="${H('quiz-'+m.id)}"><span>Last lesson done</span><b>Take the ${esc(m.title)} quiz</b></a>`;
  const mins=Math.max(2,Math.round((lessonBody(s).replace(/<[^>]+>/g,' ').split(/\s+/).length)/220)),has=s.viz&&s.play?'Interactive visual and playground':s.play?'Live playground':s.viz?'Interactive visual':'';
  return `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(trackOf(m.id).id)}">${esc(trackOf(m.id).title)}</a><span>/</span><a href="${H(m.id)}">${esc(m.title)}</a><span>/</span><span>${esc(g[0])}</span></nav>
  <h1>${esc(s.h)}</h1><p class="lmeta"><span>Lesson ${i+1} of ${m.secs.length}</span><span>${mins} min read</span>${has?`<span>${has}</span>`:''}</p>
  <div class="lcells prog" aria-hidden="true">${(d=>m.secs.map((x,j)=>`<i class="${j===i?'now':d.includes(x.id)?'on':VIS.ids.includes(x.id)?'op':''}"></i>`).join(''))(reviewedStore.read())}</div>${onThisPage(s)}</header>
  <section class="sec" id="${s.id}" ><div class="wrap">${lessonBody(s)}${prRelHTML({H,esc},s.id)}${reviewHTML(s.id)}</div></section>
  <nav class="pnav" aria-label="Lesson navigation">${pv}${nx}</nav>`;
}
// Quiz questions are plain text. Code comes in q.c, or as a whole JavaScript snippet inside the question.
function qText({q,c}){
  if(c)return `<pre class="nocopy"><code>${esc(c)}</code></pre><p class="qp">${esc(q)}</p>`;
  const st='(?:console|const|let|var|Promise|setTimeout|user)\\b',fmt=c=>`<pre class="nocopy"><code>${esc(c.trim().replace(/;\s+/g,';\n'))}</code></pre>`;
  let m=q.match(new RegExp('^([^;]{0,80}?\\?)\\s+('+st+'.*;)$'));if(m)return `<p class="qp">${esc(m[1])}</p>${fmt(m[2])}`;
  m=q.match(new RegExp('^('+st+'[^?]*?;)\\s+([^;]+)$'));if(m)return `${fmt(m[1])}<p class="qp">${esc(m[2].replace(/^(inside|prints)/,w=>w[0].toUpperCase()+w.slice(1)))}</p>`;
  return `<p class="qp">${esc(q)}</p>`;
}
const pageHead=(m,last,h1,lead)=>`<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${H('home')}">Home</a><span>/</span><a href="${H(trackOf(m.id).id)}">${esc(trackOf(m.id).title)}</a><span>/</span><a href="${H(m.id)}">${esc(m.title)}</a><span>/</span><span>${last}</span></nav><h1>${h1}</h1><p class="lead">${lead}</p></header>`;
function quizPage(m){
  const next=trackMods(M,m).next;
  return pageHead(m,'Quiz',esc(m.title)+' quiz',m.quiz.length+' questions, with an explanation after each answer. Your best score is saved.')+`
  <section class="quiz" id="quiz-${m.id}"><div id="qbox"></div></section>
  <nav class="pnav" aria-label="Quiz navigation"><a href="${H(m.id)}"><span>Back to</span><b>${esc(m.title)}</b></a>${next?`<a href="${H(next.id)}"><span>Next topic</span><b>${esc(next.title)}</b></a>`:`<a href="${H('home')}"><span>Back to</span><b>Home</b></a>`}</nav>`;
}
// One question at a time. ANS keeps the answers while the app is open, so leaving and coming back is safe.
function quiz(m){
  const box=$('#qbox');if(!box)return;
  const st=ANS[m.id]||(ANS[m.id]={}),N=m.quiz.length,left=()=>m.quiz.findIndex((q,i)=>st[i]==null);
  let i=left();if(i<0)i=N;
  const draw=foc=>{
    const n=Object.keys(st).length,right=Object.entries(st).filter(([k,v])=>m.quiz[k].a===v).length,dots=`<div class="qdots" role="group" aria-label="Questions">${m.quiz.map((q,k)=>`<button data-j="${k}" class="${st[k]==null?'':st[k]===q.a?'ok':'no'}"${k===i?' aria-current="step"':''} aria-label="Question ${k+1}${st[k]==null?'':st[k]===q.a?', correct':', wrong'}"></button>`).join('')}</div>`;
    if(i<N){const q=m.quiz[i],ans=st[i];
      box.innerHTML=`<div class="qtop"><span>Question ${i+1} of ${N}</span><span>${n?right+' correct':''}</span></div>${dots}<div class="qcard qone">${qText(q)}<div class="qopts">${q.o.map((o,oi)=>{let c='qopt';if(ans!=null){if(oi===q.a)c+=' right';else if(oi===ans)c+=' wrong';}return `<button class="${c}" data-q="${i}" data-o="${oi}"${ans!=null?' disabled':''}>${esc(o)}</button>`}).join('')}</div><div class="qend" aria-live="polite">${ans!=null?`<p class="qex"><b>${ans===q.a?'Correct.':'Not quite.'}</b> ${esc(q.e)}</p>`:''}</div><div class="qnav">${i?'<button class="btn" data-j="'+(i-1)+'">Previous</button>':''}${ans!=null?`<button class="cta" data-next>${n===N?'See your result':'Next question'}</button>`:`<button class="btn" data-next>Skip for now</button>`}</div></div>`;
      if(foc){const f=box.querySelector(ans!=null?'.cta':'.qopt');if(f)f.focus({preventScroll:true});}
    }else{const miss=m.quiz.map((q,k)=>[q,k]).filter(([q,k])=>st[k]!==q.a);
      box.innerHTML=`${dots}<div class="qres"><h2 tabindex="-1">${right===N?'All '+N+' correct':'You got '+right+' of '+N}</h2><p>${right===N?'Nothing to revisit here. Move on to the next topic.':'Read the ones you missed below, then try the quiz again.'}${SC[m.id]!=null?` Your best score is ${SC[m.id]} of ${N}.`:''}</p><div class="hero-actions"><button class="cta" id="qretry">Try again</button><a class="cta ghost" href="${H('questions-'+m.id)}">${esc(m.title)} interview questions</a></div></div>${miss.map(([q])=>`<div class="qmiss">${qText(q)}<p class="qans">${esc(q.o[q.a])}</p><p class="qex">${esc(q.e)}</p></div>`).join('')}`;
      if(foc){const h=box.querySelector('h2');h.focus({preventScroll:true});}
    }
    if(foc){const y=box.getBoundingClientRect().top;if(y<60)window.scrollBy(0,y-80);}
  };
  const pick=o=>{st[i]=o;if(Object.keys(st).length===N){const r=m.quiz.filter((q,k)=>st[k]===q.a).length;if(SC[m.id]==null||r>SC[m.id]){SC[m.id]=r;saveSC();sideNav(m.id);}}draw(true);};
  const fwd=()=>{if(left()<0)i=N;else{let k=i;do{k=(k+1)%N;}while(st[k]!=null);i=k;}draw(true);};
  // Keys 1 to 4 pick an answer.
  const key=e=>{if(!box.isConnected){document.removeEventListener('keydown',key);return;}if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||document.querySelector('#search:not([hidden])'))return;const b=/^[1-9]$/.test(e.key)&&box.querySelectorAll('.qopt')[e.key-1];if(b&&!b.disabled)b.click();};document.addEventListener('keydown',key);
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.o)pick(+b.dataset.o);else if(b.dataset.j){i=+b.dataset.j;draw(true);}else if('next' in b.dataset)fwd();
    else if(b.id==='qretry'){for(const k in st)delete st[k];i=0;draw(true);}};
  draw();
}

let ACTIVE=null;
let FIRST_DONE=false;
function route(){
  if(PATHMODE&&location.hash.length>1){const hid=location.hash.slice(1);if(hid==='home'||TRACKS.some(t=>t.id===hid)||M.some(x=>x.id===hid||'quiz-'+x.id===hid||'cards-'+x.id===hid||x.secs.some(y=>y.id===hid))){history.replaceState(null,'',H(hid));}}
  const h=curId();
  let m=M.find(x=>x.id===h),les=null,qz=false;
  if(!m){m=M.find(x=>x.secs.some(y=>y.id===h));if(m)les=m.secs.find(y=>y.id===h);}
  if(!m){m=M.find(x=>'quiz-'+x.id===h);if(m)qz=true;}
  let fc=false;if(!m){m=M.find(x=>'cards-'+x.id===h&&x.cards.length);if(m)fc=true;}
  let iqp=false;if(!m){m=M.find(x=>'questions-'+x.id===h);if(m)iqp=true;}
  const info=!m&&PAGES[h]?h:null,sub=!m&&!info&&TRACKS.find(t=>t.id===h),cx=!m&&!info&&!sub&&codeRoute(h);
  if(!m&&!info&&!sub&&!cx&&h!=='home'){if(PATHMODE){history.replaceState(null,'',H('home'));route();}else location.replace('#home');return;}
  if(RENDERED!==h){
    RENDERED=h;document.body.dataset.page=kindOf(M,h);delete document.body.dataset.iv;
    $('#main').style.setProperty('--mc',m?MC(m.id):'var(--acc)');
    $('#main').innerHTML=(info?infoPage(info):cx?codeHTML(cx):sub?subjectHTML(homeX(),sub):!m?home():les?`<div class="doc"><div class="doc-main">${lessonPage(m,les)}</div><aside class="rail" aria-label="On this page"></aside></div>`:iqp?questionsPage(m):qz?quizPage(m):fc?cardsPage(m):modPage(m))+footer(H,h);if(les)markVisit(les.id);
    if(!PATHMODE||FIRST_DONE){const S=typeof SEO==='object'?SEO:{};document.title=info?PAGES[info].title:cx?codeTitle(cx):sub?sub.seo:!m?(S.home||'Interview Revision'):les?(S[les.id]||les.h+': '+m.title+' interview questions'):iqp?qTitle(m,qCount(m)):qz?m.title+' Quiz: '+m.quiz.length+' Interview MCQs with Answers':fc?m.title+' Flashcards: '+m.cards.length+' Quick Revision Cards':(S[m.id]||m.title+' interview questions');}FIRST_DONE=true;
    document.querySelectorAll('[data-viz]').forEach(el=>{const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class="viz-s">This visual could not load.</p>';console.error(err)}});
    if(qz)quiz(m);
    if(fc)mountCards(m);
    if(les)mountLesson();if(sub)mountSubject(sub);else if(!m&&!info&&!cx)mountHome();if(cx)mountCode(cx);if(iqp)mountQuestions(m);if(info&&PAGES[info].mock)mountMock(PAGES[info].mock);if(info&&PAGES[info].talk)mountEnglish();if(info&&PAGES[info].acc)mountAccount(info);if(info==='feedback')mountFeedback();
    if(les)buildRail(les);enhanceCode();
    const r=$('#resetall');if(r)r.onclick=()=>{SC={};saveSC();RENDERED=null;route();};
    window.scrollTo(0,0);const at=PATHMODE&&location.hash.length>1&&document.getElementById(location.hash.slice(1));if(at)at.scrollIntoView();
  }
  ACTIVE=les?les.id:iqp?'questions-'+m.id:qz?'quiz-'+m.id:fc?'cards-'+m.id:null;
  if(m)OPEN.add(m.id);
  if(PATHMODE)$('.brand').href=H('home');$('.tnav').innerHTML=navHTML(H,m?trackOf(m.id).id:sub?sub.id:cx?'practice':info);
  acHead();
  sideNav(m?m.id:info||(cx?(cx.ide?'practice':'practice-problems'):'home'));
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

document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:RM()?'auto':'smooth'});});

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
