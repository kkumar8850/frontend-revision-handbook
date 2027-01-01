// Homepage content (plans, module groups, sample questions), the About and Privacy pages, and the footer.
// Used by the app (engine.js) and by the pre-rendered pages (gh_build.js).
// Subjects. Each one gets a row on the homepage, a link in the top bar and its own page at /<id>/ with its topics and plans.
// To add one: create its modules, then add an entry here. nav is an optional shorter name for the top bar. The id must not be the id of a module or a lesson ("testing" is a Frontend module).
const TRACKS=[
{id:'frontend',title:'Frontend',nd:'JavaScript, React, Angular, CSS',seo:'Frontend Interview Preparation: Topics and Study Plans',desc:'Frontend interview prep: {m} topics from HTML, CSS and JavaScript to React, Next.js and system design, {q} questions, and 3-day and 2-week plans.',lead:'From the first HTML tag to system design, in the order interviews tend to go deeper.',groups:[
['Core web','What every round starts with',['html','css','js','browser']],
['Security and data','Where senior candidates stand out',['security','storage','caching']],
['Frameworks and language','What you use every day',['typescript','react','nextjs','angular','vue']],
['Engineering and interviews','The rest of the loop',['testing','tooling','sysdesign','rounds','scenarios']]]},
{id:'backend',title:'Backend',nd:'Node.js, Python, Java, Go, Rust',seo:'Backend Interview Prep: Java, Node.js, Python, Go, Rust',desc:'Backend interview prep: {n} lessons and {q} questions on Java, Spring Boot, Node.js, Python, Go, Rust and backend system design, with study plans.',lead:'Java, Node.js, Python, Go and Rust: how each one runs your code, the frameworks teams use, and the system design round.',groups:[
['Node.js','The runtime and its frameworks',['nodejs','express','nestjs']],
['Python','The language and its frameworks',['python','django','fastapi','flask']],
['Python in practice','Testing, background jobs, data and the coding round',['pytest','celery','pandas','python-rounds']],
['Java','The language and Spring Boot',['java','spring']],
['Go','The language and building services',['golang','go-web']],
['Rust','The language and building services',['rust','rust-web']],
['System design','The design round, for any language',['backend-design']]]},
{id:'devops',title:'DevOps',nd:'Docker, Kubernetes, AWS, CI/CD',seo:'DevOps Interview Preparation: Docker, Kubernetes, AWS',desc:'Prepare for a DevOps interview with {n} lessons and {q} questions on Linux, Docker, Kubernetes, CI/CD, AWS, Azure, Terraform, Ansible and more.',lead:'How code gets to production, and how it keeps running there.',groups:[
['Foundations','Asked in every DevOps round',['linux','git','docker']],
['Delivery','From a commit to a running system',['cicd','kubernetes']],
['Cloud and infrastructure','Servers, networks and how to create them',['aws','azure','terraform','ansible']],
['Running it safely','Keeping an eye on it, and keeping attackers out',['monitoring','devsecops']],
['AI and ML in operations','Running ML models, and using AI to run systems',['mlops','aiops']],
['The interview','Scenarios, design, scripting and your stories',['devops-rounds']]]},
{id:'software-testing',title:'Testing',nd:'Manual, Selenium, Playwright, API',seo:'Software Testing Interview Preparation: Manual and QA',desc:'Prepare for a QA or SDET interview with {n} lessons and {q} questions on manual testing, ISTQB, SQL, APIs, Selenium, Playwright, Cypress, security and ETL.',lead:'From the first test case to automation that a team can trust.',groups:[
['Foundations','Asked in every testing round',['manual-testing','istqb','sql-testing','api-testing']],
['Automation','Tools, and how to build with them',['selenium','playwright','cypress','test-frameworks']],
['Special areas','Speed, phones, security and data',['performance-testing','mobile-testing','security-testing','etl-testing']],
['The interview','Situations, coding, strategy and your stories',['qa-rounds']]]},
{id:'dsa',title:'DSA',nd:'Arrays, trees, graphs, DP',seo:'DSA Interview Preparation: Patterns and Problems',desc:'Prepare for the DSA round with {n} lessons, {q} questions and problems you solve in the browser: arrays, trees, graphs, dynamic programming and more.',lead:'A coding round can come up for any role. Learn the patterns, then solve the problems in your browser.',groups:[
['Start here','What every coding round builds on',['dsa-basics']],
['Patterns','The questions that come up most',['arrays','search-sort']],
['Linear structures','Pointers, stacks and queues',['linked-lists','stacks-queues']],
['Trees and graphs','Recursion, BFS and DFS on connected data',['trees','graphs']],
['Dynamic programming','Turn a recursion into a table',['dp']]]},
{id:'ai',title:'AI Engineering',nd:'LLMs, RAG, agents, evaluation',nav:'AI',seo:'AI Engineer Interview Preparation: LLMs, RAG, Agents',desc:'Prepare for an AI engineer interview with {n} lessons and {q} questions on LLMs, prompts, embeddings, RAG, agents, MCP, evals, fine-tuning and safety.',lead:'Building real products on top of large language models, from the first prompt to a safe, tested feature in production.',groups:[
['Foundations','How LLMs work and how to instruct them',['llm-foundations','prompt-engineering']],
['Building AI features','Retrieval, agents and multimodal apps',['rag','ai-agents','multimodal-ai']],
['Quality and models','Testing, tuning and serving models',['llm-evals','fine-tuning','llm-inference']],
['Production and the interview','Safety, and designing whole systems',['ai-safety','ai-system-design']]]},
{id:'network-engineering',title:'Network Engineering',nd:'Routing, switching, security',nav:'Networking',seo:'Network Engineer Interview Preparation: CCNA to Design',desc:'Prepare for a network engineer interview with {n} lessons and {q} questions on subnetting, VLANs, STP, OSPF, BGP, firewalls, VPNs, Wi-Fi and design.',lead:'For the people who build the network itself: switching, routing, security and Wi-Fi, up to designing a campus, an airport or a data center.',groups:[
['Foundations','Models, addressing and core services',['net-basics']],
['Switching and routing','How traffic moves through the network',['switching','routing']],
['Security, WAN and wireless','Protecting and connecting sites',['net-security']],
['Design and operations','Whole networks, and keeping them running',['net-design','net-ops']]]},
{id:'databases',title:'Databases',nd:'SQL, PostgreSQL, NoSQL, design',nav:'Databases',seo:'Database Interview Preparation: SQL, NoSQL and Design',desc:'Prepare for database interview rounds with {n} lessons and {q} questions on SQL, indexes, transactions, PostgreSQL, MongoDB, Redis, Cassandra and design.',lead:'For anyone whose interview has a database round: SQL written live, how indexes and transactions work, PostgreSQL and MySQL in production, NoSQL, graph and vector stores, and designing schemas that scale.',groups:[
['Foundations','Data modelling, transactions and indexes',['db-basics']],
['SQL','The queries interviewers ask you to write',['sql']],
['Relational databases in production','PostgreSQL and MySQL internals and operations',['relational-db']],
['NoSQL and specialised databases','Document, key-value, wide-column, search, graph and vector',['nosql','graph-db']],
['Scale and design','Sharding, distributed data and the design round',['db-design']]]},
// talk: a subject with its own interview (english.js). It isn't a topic of the technical mock interview.
{id:'interview-english',title:'Interview English',nav:'English',talk:'english-mock-interview',seo:'English for Job Interviews: Lessons and Speaking Practice',desc:'English for job interviews in {n} lessons and {q} questions: introduce yourself, explain your project, answer HR questions and fix common mistakes.',lead:'You know the answer, but it’s hard to say in English? Learn how to say it in simple words, then practice it out loud.',groups:[
['Speaking in an interview','What to say, and how to say it',['spoken-english']]]}];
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
{id:'java3',track:'backend',tab:'Java in 3 days',note:'The topics that come up most in Java and Spring rounds. Cover the output of each example before you read it.',days:[
 ['The language',['jv-basics','jv-collections','jv-hashmap','jv-streams','jv-modern','jv-output']],
 ['How it runs',['jv-memory','jv-threads','jv-concurrent','jv-virtual']],
 ['Spring Boot and coding',['sb-di','sb-web','sb-data','sb-tx','sb-security','jv-coding']]]},
{id:'go3',track:'backend',tab:'Go in 3 days',note:'The topics that come up most in Go rounds. Cover the output of each example before you read it.',days:[
 ['The language',['go-basics','go-slices','go-structs','go-errors','go-output']],
 ['Concurrency',['go-goroutines','go-channels','go-sync','go-context']],
 ['Services and coding',['gw-http','gw-db','gw-prod','go-runtime','go-testing','go-coding']]]},
{id:'rust3',track:'backend',tab:'Rust in 3 days',note:'The topics that come up most in Rust rounds. For each example, decide first whether it compiles.',days:[
 ['Ownership and types',['rs-ownership','rs-borrow','rs-lifetimes','rs-types','rs-errors','rs-output']],
 ['Going deeper',['rs-traits','rs-collections','rs-smart','rs-threads','rs-async']],
 ['Services and coding',['rw-axum','rw-errors','rw-sqlx','rw-projects','rs-coding']]]},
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
PLANS.push({id:'dsa1w',track:'dsa',tab:'1 week',link:'1-week plan',note:'One pattern a day. Read the lesson, then solve its problems without looking at the solution. Each lesson lists its problems at the end.',days:[
 ['How to approach a problem',['al-approach','ir-complexity','al-complexity']],
 ['Hash maps and structures',['al-structures','al-hash']],
 ['Two pointers and windows',['ir-patterns','al-twoptr','al-window']],
 ['Prefix sums and in place',['al-prefix','al-inplace']],
 ['Strings and recursion',['al-strings','al-recursion']],
 ['Binary search',['al-bsearch','al-bsanswer']],
 ['Sorting',['al-merge','al-quick','al-sorting']]]});
PLANS.push({id:'dsa2w',track:'dsa',tab:'2 weeks',link:'2-week plan',note:'The order most coding rounds build on. Solve the problems at the end of each lesson before you look at the solutions.',days:[
 ['Approach and Big-O',['al-approach','ir-complexity','al-complexity']],
 ['Hash maps and patterns',['al-structures','al-hash','ir-patterns']],
 ['Two pointers and windows',['al-twoptr','al-window','al-prefix']],
 ['Strings, bits, recursion',['al-inplace','al-strings','al-bits','al-recursion']],
 ['Binary search and sorting',['al-bsearch','al-bsanswer','al-sorting']],
 ['Linked lists',['ll-basics','ll-fastslow','ll-merge']],
 ['Stacks and queues',['sk-stack','sk-mono','sk-queue']],
 ['Trees: traversals',['bt-basics','bt-dfs','bt-bfs']],
 ['Trees: BSTs, paths, tries',['bt-bst','bt-paths','bt-build','bt-trie']],
 ['Graphs: walking them',['gr-basics','gr-traverse','gr-shortest']],
 ['Graphs: order and groups',['gr-topo','gr-union','gr-patterns']],
 ['Backtracking, greedy, DP',['al-backtrack','al-greedy','dp-intro','dp-1d']],
 ['DP: tables',['dp-grid','dp-knapsack']],
 ['DP: subsequences and states',['dp-lis','dp-states']]]});
PLANS.push({id:'ai3d',track:'ai',tab:'3 days',link:'3-day plan',note:'The topics AI engineering rounds ask most. Say each answer aloud before you open it.',days:[
 ['LLMs, prompts and RAG',['ae-llm','ae-prompt','ae-embed','ae-rag']],
 ['Agents, evals and tuning',['ae-agents','ae-mcp','ae-evals','ae-halluc','ae-finetune']],
 ['Production and design',['ae-safety','ae-inference','ae-sysrag','ae-sysagent']]]},
{id:'ai1w',track:'ai',tab:'1 week',link:'1-week plan',note:'One theme a day. Finish each day with the topic’s quiz or flashcards.',days:[
 ['How LLMs work',['ae-llm','ae-transformer','ae-models']],
 ['Prompts and context',['ae-prompt','ae-context']],
 ['Search and RAG',['ae-embed','ae-rag','ae-ragadv']],
 ['Agents',['ae-agents','ae-mcp','ae-multiagent']],
 ['Quality and models',['ae-evals','ae-halluc','ae-finetune','ae-data']],
 ['Production',['ae-inference','ae-serving','ae-safety','ae-responsible','ae-vision','ae-speech']],
 ['System design',['ae-sysrag','ae-sysagent']]]});
PLANS.push({id:'ne1w',track:'network-engineering',tab:'1 week',link:'1-week plan',note:'One theme a day. Do the subnetting drills by hand first, then check yourself with the playground.',days:[
 ['Models and packet flow',['nb-models','nb-flow']],
 ['Subnetting and IPv6',['nb-subnet','nb-ipv6','nb-services']],
 ['VLANs and Spanning Tree',['sw-vlan','sw-stp']],
 ['Redundancy and layer 2 security',['sw-redund','sw-security']],
 ['Routing, OSPF and BGP',['rt-basics','rt-ospf','rt-bgp']],
 ['Security, WAN and Wi-Fi',['wn-acl','wn-vpn','wn-wan','wn-wifi']],
 ['Design and troubleshooting',['dn-campus','dn-dc','dn-case','op-trouble','op-drills']]]});
PLANS.push({id:'db1w',track:'databases',tab:'1 week',link:'1-week plan',note:'One theme a day. Write the SQL in the practice problems yourself before reading the answers.',days:[
 ['Modelling and transactions',['dbf-model','dbf-acid']],
 ['Indexes and query plans',['dbf-index','dbf-plan']],
 ['Joins, grouping and NULLs',['sx-joins','sx-group','sx-nulls']],
 ['Window functions, CTEs and drills',['sx-window','sx-cte','sx-drills']],
 ['PostgreSQL and MySQL in production',['rd-mvcc','rd-repl','rd-partition','rd-ops']],
 ['NoSQL',['nq-cap','nq-mongo','nq-redis','nq-wide','nq-search']],
 ['Specialised databases, scaling and design',['gx-graph','gx-timeseries','gx-vector','dd-shard','dd-consist','dd-choose','dd-case']]]});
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
'mock-interview':{h:'Mock interview',title:'Free Mock Interview with Voice: Junior to Architect',desc:'A timed mock interview in your browser: pick your level and topics, hear each question, answer by voice, and see how close you were and how you spoke.',html:`
<p>Spoken questions, spoken answers, and your results at the end: how close each answer was to ours, and how you sounded.</p>`},
about:{h:'About Interview Revision',title:'About Interview Revision',desc:'What Interview Revision is, why it exists, and how its lessons are written and checked.',html:`
<p>Interview Revision is a free site for revising frontend, backend, DevOps, software testing, DSA and AI engineering before an interview, or for filling the gaps in what you already know. There are no ads, and no sign-up for the lessons and tools. ${AI_URL&&GOOGLE_ID?'Only the AI review of the <a href="../english-mock-interview/">English mock interview</a> needs a Google sign-in.':''}</p>
<h3>Why it exists</h3>
<p>Revising for an interview usually means jumping between documentation, videos and long lists of questions. This site puts it in one place: each lesson explains how something works, lets you see it happen, and then asks what an interviewer would ask.</p>
<h3>How the lessons are made</h3>
<p>The lessons are written with the help of AI. The live playgrounds and the main code examples are tested by running them, and topics that change quickly are looked up before they’re published. Mistakes can still get through, so if something matters for your work, check the official docs too.</p>`},
feedback:{h:'Send feedback',title:'Feedback · Interview Revision',desc:'Found a mistake, a broken page or a missing topic? Tell Interview Revision in a short message. No account needed.',html:`
<p>Spotted a mistake in a lesson, a page that doesn’t work, or a topic you’d like covered? Tell us here. Every message is read.</p>
<form class="fb" id="fb" novalidate>
<div class="fb-row"><label class="fb-f"><span>Your name <i>(optional)</i></span><input name="name" type="text" maxlength="80" autocomplete="name"></label>
<label class="fb-f"><span>Your email <i>(optional, only if you’d like a reply)</i></span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label></div>
<div class="fb-row"><label class="fb-f"><span>What’s it about?</span><select name="kind"><option>A mistake in a lesson</option><option>Something isn’t working</option><option>A topic or feature idea</option><option>Something else</option></select></label>
<label class="fb-f"><span>Page or topic <i>(optional)</i></span><input name="page" type="text" maxlength="200" placeholder="For example, the event loop lesson"></label></div>
<label class="fb-f"><span>Your message</span><textarea name="message" rows="7" maxlength="3000" required placeholder="What did you notice, and what would make it better?"></textarea><small class="fb-n" aria-live="polite"></small></label>
<label class="fb-hp" aria-hidden="true">Leave this empty <input name="website" type="text" tabindex="-1" autocomplete="off"></label>
<div class="fb-go"><button class="cta" type="submit">Send feedback</button><p class="fb-st" role="status" aria-live="polite"></p></div>
<noscript><p class="fb-st err">This form needs JavaScript to send.</p></noscript>
</form>
<p class="fb-note">Your message is sent by email to the person who runs this site. Your name and email are used only to reply to you. See the <a href="../privacy/">privacy page</a>.</p>`},
privacy:{h:'Privacy',title:'Privacy · Interview Revision',desc:'What Interview Revision stores in your browser, what Google Analytics collects, and how to opt out.',html:`
<p>You can use the lessons and tools without an account.${AI_URL&&GOOGLE_ID?' You sign in with Google only to keep your interviews, to get the AI review of the English interview, or to buy sessions.':''} Last updated on 2 January 2027.</p>
<h3>What stays in your browser</h3>
<p>Your quiz scores, flashcard marks, theme, chosen plan, preparation preferences, completed tasks, the lessons you’ve opened and the mock interview questions you want to review are saved in your browser’s local storage. They aren’t sent anywhere. If you aren’t signed in, your last five mock interviews with your answers are saved there too, so you can add them to an account later. Clearing the site’s data in your browser removes them.</p>
<h3>Your voice in the mock interview</h3>
<p>The mock interview listens only while you answer, and only if you allow it. Your browser may show the microphone as in use until the interview ends. Your browser turns the speech into text. Some browsers, such as Chrome, send the audio to their own speech service to do this, under that company’s privacy policy. Your pace, pauses, tone and volume are measured on your device. This site doesn’t receive, record or keep your voice${AI_URL?', and it receives your answers only if you are signed in or ask for the AI check':' or your answers'}. Your browser saves settings, question history and results for the last ten interviews, including answer counts and automatic scores by topic and question level. The interviewer’s own voice is a set of recordings on this site. You can also type your answers and leave the microphone off.</p>
${AI_URL?`<h3>The AI check of your answers</h3>
<p>After a mock interview you can choose to have your answers checked by AI. Only when you press that button, the text of your answers goes to this site’s server at Cloudflare and from there to Anthropic, whose model Claude marks them. No name, email or voice recording is sent to Anthropic. The check itself keeps nothing. If you’re signed in, the answers and the result are saved in your account. Anthropic processes them under its <a href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener">privacy policy</a>. To limit use, the server counts checks for each visitor under a scrambled form of the IP address, which changes every day and is deleted after two days.</p>
`:''}${AI_URL&&GOOGLE_ID?`<h3>Your account</h3>
<p>You sign in with Google. Google then tells our server at Cloudflare who you are. We save your name, your email address and a scrambled form of your Google account number. We don’t save your picture, and we never see your password. Your sign-in lasts 30 days.</p>
<p>While you’re signed in, we also save your technical mock interviews and English interviews: the questions, your full answers, the scores and the feedback. If you fill in your profile, we save your role, experience and interview date. We use all of this only to show it to you and to run the service. We don’t sell it, and we don’t use it for advertising. We keep your last 200 interviews until you delete them.</p>
<p>The person who runs this site has a list of users with the name, email, profile, the number of interviews and sessions, the last day of use, the payments, and whether you asked for more sessions. Your answers and reviews aren’t in that list.</p>
<p>On your <a href="../profile/">profile page</a> you can download everything or delete your account. Deleting removes your name, email, profile and interviews straight away. We keep the scrambled account number with the number of sessions used, so nobody gets the free session twice, and your payment records, for our accounts.</p>
<h3>Payments</h3>
<p>English sessions are paid through Razorpay. Razorpay receives your name and email from us, and your payment details from you, under its <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener">privacy policy</a>. We never see your card, bank or UPI details. We save the order, the payment’s ID, the date and the amount.</p>
`:''}<h3>The English interview</h3>
<p>Until the review is ready, your answers are saved in your browser. ${AI_URL&&GOOGLE_ID?'When you press “Review my English”, the text of your answers goes to our server and from there to Anthropic, whose model Claude writes the review. The answers and the review are then saved in your account. When you press “Listen to it”, Cloudflare’s AI service turns the better version of your answer into speech.':'They aren’t sent anywhere.'}</p>
<h3>The feedback form</h3>
<p>When you send feedback, your message, the page you name and, if you add them, your name and email go by email to the person who runs this site. The form is handled by Google Apps Script, so Google processes it under its privacy policy. Your email is used only to reply to you, and messages aren’t shared with anyone else.</p>
<h3>Analytics</h3>
<p>The site uses Google Analytics to see which lessons are read and what needs improving. It sets cookies and collects information such as the pages you open, your approximate location, and your device and browser type. Google processes this data under its <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">privacy policy</a>.</p>
<p>To opt out, block cookies for this site, use a content blocker, or install Google’s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out add-on</a>. Everything here still works.</p>
<h3>Other services</h3>
<p>The site is hosted on GitHub Pages, and loads code libraries from cdnjs. If you run a Python example, your browser also downloads Python from jsDelivr. The code then runs on your own device. Like any web server, these services receive your IP address when your browser asks them for a file.</p>`}};

// Homepage templates, shared by the app and the pre-rendered page, so nothing moves when the app starts.
// x: {M, H (id to link), MC (module colour), esc, vis (opened lesson ids), last (lesson to continue), sc (quiz scores), plan}
const hCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const doneIn=(x,id)=>(x.done||[]).includes(id);   // marked as reviewed. x.vis only says that a lesson was opened
const hFind=(x,id)=>{for(const m of x.M){const s=m.secs.find(y=>y.id===id);if(s)return{m,s};}return null;};
function puzzleHTML(x,p,pick){const e=x.esc;
  return `<p class="pz-q">${e(p.q)}</p><pre class="nocopy"><code>${e(p.code)}</code></pre><div class="pz-o">${p.o.map((o,k)=>`<button data-k="${k}"${pick!=null?' disabled':''} class="${pick==null?'':k===p.a?'right':k===pick?'wrong':''}">${e(o)}</button>`).join('')}</div>${pick==null?'':`<p class="pz-e"><b>${pick===p.a?'Correct.':'Not quite. The answer is '+e(p.o[p.a])+'.'}</b> ${e(p.e)}</p>`}<div class="pz-f">${pick==null?'<span>A typical interview question. Pick an answer.</span>':`<a href="${x.H(p.l)}">Read about ${e(p.t)}</a>`}<button data-next>${pick==null?'Skip':'Next question'}</button></div>`;}
function planHTML(x,p){
  return `<p class="pl-note">${p.note}</p><ol class="pl-days${p.days.length>3?' many':''}">${p.days.map(([t,ids],i)=>`<li><h3><span><span class="vh">Day </span>${i+1}</span>${x.esc(t)}</h3><ul>${ids.map(id=>{const f=hFind(x,id),o=doneIn(x,id);return f?`<li><a href="${x.H(id)}" style="--mc:${x.MC(f.m.id)}"${o?' class="seen"':''}>${x.esc(f.s.h)}${o?'<span class="vh"> (reviewed)</span>':''}</a></li>`:''}).join('')}</ul></li>`).join('')}</ol>`;}
const trackStats=(x,t)=>{const ms=t.groups.flatMap(g=>g[2]).map(id=>x.M.find(m=>m.id===id));return{ms,n:ms.reduce((a,m)=>a+m.secs.length,0),q:ms.reduce((a,m)=>a+hCount(m),0),o:ms.reduce((a,m)=>a+m.secs.filter(s=>doneIn(x,s.id)).length,0)};};
const nf=n=>n.toLocaleString('en-IN');
// Links in the top bar. cur is the subject you're in.
// The top bar: one menu for all subjects, then the three ways to practice. English has its own link, because people look for it by name.
const TALKSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10.5h-8.5L7 20v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.3h8M8 12.3h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const MAINT=TRACKS.filter(t=>!t.talk),TALKT=TRACKS.find(t=>t.talk);
const navHTML=(H,cur)=>{const on=MAINT.some(t=>t.id===cur),en=cur===TALKT.id||cur===TALKT.talk;
  return `<details class="nv-s"${on?' data-on':''}><summary>Subjects<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><ul>${MAINT.map(t=>`<li><a href="${H(t.id)}"${t.id===cur?' aria-current="true"':''}><b>${t.title}</b><span>${t.nd}</span></a></li>`).join('')}</ul></details><a class="nv-c" href="${H('practice-problems')}"${/^practice/.test(cur)?' aria-current="page"':''}>${CODESVG}Practice</a><a class="nv-m" href="${H('mock-interview')}"${!en&&/mock-interview$/.test(cur)?' aria-current="page"':''}>${MICSVG}Mock interview</a><a class="nv-e" href="${H(TALKT.id)}"${en?' aria-current="true"':''}>${TALKSVG}Interview English</a>`;};
// Homepage: one row per subject, with every topic one click away.
const tpLink=(x,id,t)=>`<li><a href="${x.H(id)}" style="--mc:${x.MC(id)}">${x.esc(t)}</a></li>`;
const ARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The spectrum: one bar per topic in colour order, as tall as the topic has lessons. Each bar is a link.
const hueOf=c=>{const [r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),a=Math.max(r,g,b),d=a-Math.min(r,g,b)||1,h=a===r?(g-b)/d:a===g?2+(b-r)/d:4+(r-g)/d;return (h*60+388)%360;};
const byHue=(x,ms)=>[...ms].sort((a,b)=>hueOf(x.MC(a.id))-hueOf(x.MC(b.id)));
function specHTML(x,ms,label){const n=ms.map(m=>m.secs.length),lo=Math.min(...n),hi=Math.max(...n);
  return `<nav class="spec${ms.length<13?' few':ms.length<20?' mid':''}" aria-label="${label}"><ul>${byHue(x,ms).map(m=>`<li style="--mc:${x.MC(m.id)};--h:${((m.secs.length-lo)/(hi-lo||1)).toFixed(2)}"><a href="${x.H(m.id)}"><b>${x.esc(m.title)}</b><span>${m.secs.length} lessons</span></a></li>`).join('')}</ul></nav>`;}
const bandHTML=x=>`<div class="mspec" aria-hidden="true">${byHue(x,x.M).map(m=>`<i style="background:${x.MC(m.id)}"></i>`).join('')}</div>`;
function rowHTML(x,t){const{ms,n,q,o}=trackStats(x,t),ps=PLANS.filter(p=>planTrack(p)===t.id);
  return `<li class="sj" id="s-${t.id}"><div class="sj-h"><h3><a href="${x.H(t.id)}">${x.esc(t.title)}</a></h3><p class="sj-n">${o?`You’ve reviewed <b>${o} of ${n}</b> lessons`:`${n} lessons, ${nf(q)} questions`}</p></div>
  <div class="sj-b"><ul class="sj-t" aria-label="${x.esc(t.title)} topics">${ms.map(m=>tpLink(x,m.id,m.title)).join('')}</ul><p class="sj-p">${ps.map(p=>`<a href="${x.H(t.id)}#plans" data-planlink="${p.id}">${p.link||p.tab}</a>`).join('')}</p></div><a class="sj-go" href="${x.H(t.id)}" aria-label="Open ${x.esc(t.title)}">${ARR}</a></li>`;}
const soonHTML=(x,t)=>`<li class="sj soon"><div class="sj-h"><h3>${x.esc(t.title)}</h3><p>${x.esc(t.lead)}</p><p class="sj-n">Planned</p></div><div class="sj-b"><ul class="sj-t">${t.topics.map(n=>`<li><span>${x.esc(n)}</span></li>`).join('')}</ul></div></li>`;
const listAnd=a=>a.join(', ').replace(/, ([^,]*)$/,' and $1');
// Homepage demo: the event loop, one step at a time.
const DEMO=[
{l:0,s:["console.log('A')"],m:[],t:[],o:'A',n:'Normal code runs at once, so A is logged first.'},
{l:1,s:['setTimeout(…)'],m:[],t:["() => log('B')"],o:'A',n:'The timer’s function has to wait in the task queue.'},
{l:2,s:['Promise.then(…)'],m:["() => log('C')"],t:["() => log('B')"],o:'A',n:'The promise’s function waits in the microtask queue.'},
{l:3,s:["console.log('D')"],m:["() => log('C')"],t:["() => log('B')"],o:'A D',n:'The last line is normal code too, so D comes before both of them.'},
{l:-1,s:["() => log('C')"],m:[],t:["() => log('B')"],o:'A D C',n:'The stack is empty. Microtasks always go before the next task.'},
{l:-1,s:["() => log('B')"],m:[],t:[],o:'A D C B',n:'The timer’s task runs last, even with a delay of 0.'}];
function demoHTML(x,i){const e=x.esc,d=DEMO[i],box=(t,a,c)=>`<div class="dm-b ${c}"><h4>${t}</h4>${a.map(y=>`<code>${e(y)}</code>`).join('')||'<span>Empty</span>'}</div>`;
  return `<pre class="nocopy dm-c"><code>${["console.log('A');","setTimeout(() => log('B'), 0);","Promise.resolve().then(() => log('C'));","console.log('D');"].map((y,k)=>`<span${k===d.l?' class="on"':''}>${e(y)}</span>`).join('')}</code></pre>
  <div class="dm-q">${box('Call stack',d.s,'st')}${box('Microtasks',d.m,'mi')}${box('Tasks',d.t,'ta')}</div><p class="dm-o">Console <b>${d.o}</b></p><p class="dm-n">${d.n}</p>
  <div class="dm-f"><button class="btn" data-dm="${i-1}"${i?'':' disabled'}>Previous</button><button class="btn pri" data-dm="${(i+1)%DEMO.length}">${i<DEMO.length-1?'Next step':'Start again'}</button><span>Step ${i+1} of ${DEMO.length}</span></div>`;}
const WAVE=[.12,.2,.34,.2,.5,.3,.66,.42,.8,.36,.92,.6,.82,.44,.3,.7,1,.74,1,.6,.78,.4,.94,.62,.74,.3,.46,.82,.5,.9,.36,.6,.26,.44,.18,.12];
const waveHTML=(x,n)=>{const c=byHue(x,x.M);return `<div class="wave" aria-hidden="true">${WAVE.map((h,i)=>`<i style="--k:${h};--mc:${x.MC(c[Math.floor(i*c.length/WAVE.length)].id)}"></i>`).join('')}</div>`;};
const MICSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
// The DSA round comes up for every role, so the homepage shows it on its own, with a few problems from each group.
const DSA_PICK=['two-sum','longest-substring','three-sum','binary-search','reverse-list','level-order','num-islands','coin-change'];
function dsaHTML(x){const ps=PROBS.filter(prIsDsa),n=ps.length;
  return `<section class="h-sec h-dsa" id="dsa-problems"><h2>There’s a DSA round too</h2><p class="hd-l">Whatever the role, many companies ask you to solve a coding problem. Learn the pattern, then write the solution in JavaScript or Python. Tests run in your browser.</p>
  <ul class="hd-p">${DSA_PICK.map(id=>ps.find(p=>p.id===id)).map(p=>`<li><a href="${x.H(prRoute(p))}">${x.esc(p.t)}</a><span class="cx-lv cx-lv-${p.lv}">${PR_LV[p.lv]}</span></li>`).join('')}</ul>
  <div class="hero-actions"><a class="cta" href="${x.H('practice-problems')}">See all ${n} DSA problems</a><a class="cta ghost" href="${x.H('dsa')}">Learn the patterns</a></div></section>`;}
// A line on the other subjects' pages, because their interviews can have a DSA round as well.
const dsaNote=(x,t)=>t.id==='dsa'?`<p class="hd-n"><b>${PROBS.filter(prIsDsa).length} problems to solve.</b> Write them in JavaScript or Python and run the tests in your browser. <a href="${x.H('dsa-problem-list')}">See them by pattern, in order</a></p>`:`<p class="hd-n"><b>Is there a DSA round as well?</b> Many companies add one, whatever the role. <a href="${x.H('dsa')}">Prepare for the DSA round</a></p>`;
// Interview English on the homepage: what it is, what a correction looks like, and the lessons by the question they answer.
const enFixHTML=(x,n)=>`<ul class="en-f">${EN_SAMPLE.slice(0,n).map(([a,b,c])=>`<li><p><span class="vh">Instead of: </span><del>${x.esc(a)}</del></p><p><span class="vh">Say: </span><ins>${x.esc(b)}</ins></p><small>${x.esc(c)}</small></li>`).join('')}</ul>`;
const enMod=x=>x.M.find(m=>m.id==='spoken-english');
// Each lesson: the title on the homepage, and one line for the page of the subject (the lesson text itself loads later).
const EN_HOME=[['en-intro','Tell me about yourself','The first question in almost every interview. Three parts, about a minute.'],['en-project','Explain your project','What to say first, how to describe a bug, and when to say “I” or “we”.'],['en-hr','Salary, weakness, leaving a job','Honest answers to sensitive questions that still sound positive.'],['en-phrases','When you don’t understand','Ask again, get time to think, or say that you don’t know.'],['en-mistakes','Common mistakes to fix first','“Since” or “for”, “I am having”, “discuss about”, and what to say instead.'],['en-speaking','Sound clear and confident','Short sentences, fewer fillers, and a 15-minute plan for every day.']];
const enHomeHTML=x=>`<section class="h-en" id="english" aria-labelledby="h-en-t"><div class="h-en-i"><div><p class="h-en-k">${TALKSVG}Interview English</p><h2 id="h-en-t">You know the answer. Can you say it in English?</h2><p>Learn what to say in simple words. Then speak with our interviewer${EN_ON?' and get your own sentences corrected. Your first session is free.':' and hear how you sound.'}</p>
  <div class="hero-actions"><a class="cta" href="${x.H(TALKT.talk)}">${MICSVG}Practice speaking</a><a class="cta ghost" href="${x.H(TALKT.id)}">See the lessons</a></div></div>
  <div class="h-en-c"><h3>Do you say any of these?</h3>${enFixHTML(x,3)}</div></div>
  <ul class="h-en-l">${EN_HOME.map(([id,t])=>`<li><a href="${x.H(id)}"><span>${t}</span>${ARR}</a></li>`).join('')}</ul></section>`;
// The page of Interview English. It has one topic, so it shows the lessons themselves.
function talkSubjectHTML(x,t){const e=x.esc,m=enMod(x),{n,o}=trackStats(x,t),last=x.last&&hFind(x,x.last),go=last&&last.m===m?last.s:m.secs[0];
  return `<header class="sub-h en-sub"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>${e(t.title)}</span></nav><div class="sub-i"><div><h1 class="long">${e(t.title)}</h1><p class="lead">${e(t.lead)}</p>
  <div class="hero-actions"><a class="cta" href="${x.H(t.talk)}">${MICSVG}Practice speaking</a><a class="cta ghost" href="${x.H(go.id)}">${go===m.secs[0]?'Start':'Continue'} with the lessons</a></div>${EN_ON?'<p class="tk-n">The lessons are free. So is your first speaking session with a review.</p>':''}</div>
  <div class="h-en-c"><h2>Do you say any of these?</h2>${enFixHTML(x,3)}</div></div></header>
  <div class="mparts en-m" style="--mc:${x.MC(m.id)}"><div class="mp-h">${cellsHTML(x,m)}<p>${o?`${o} of ${n} lessons reviewed`:`${n} lessons, about 5 minutes each`}</p></div>${m.groups.map(([g,ls])=>partHTML(x,m,g,ls,y=>EN_HOME.find(l=>l[0]===y.id)[2])).join('')}
  <section class="mp en-w"><h2>Practice what you learned</h2><ul><li><h3><a href="${x.H(t.talk)}">English mock interview</a></h3><p>Answer 5 or 8 questions out loud${EN_ON?', and get every answer corrected':''}.</p></li><li><h3><a href="${x.H('questions-'+m.id)}">${hCount(m)} questions and answers</a></h3><p>What to say, in short model answers.</p></li><li><h3><a href="${x.H('quiz-'+m.id)}">Quiz</a></h3><p>${m.quiz.length} questions about grammar and polite phrases.</p></li><li><h3><a href="${x.H('cards-'+m.id)}">${m.cards.length} flashcards</a></h3><p>Corrected sentences and useful phrases.</p></li></ul></section></div>`;}
function homeHTML(x){const total=x.M.reduce((t,m)=>t+m.secs.length,0),qs=x.M.reduce((t,m)=>t+hCount(m),0),last=x.last&&hFind(x,x.last);
  return `<section class="hero"><div class="hero-in"><div class="h-text"><h1>Revise for your next interview</h1>
  <p class="lead">${total} lessons and ${nf(qs)} interview questions with answers for ${listAnd(MAINT.map(t=>/^(DevOps|DSA)$/.test(t.title)?t.title:t.title.toLowerCase().replace(/^ai\b/,'AI')))}. Then practice out loud in a mock interview that listens to you. Free, with no sign-up.</p>
  <div class="hero-actions">${last?`<a class="cta" href="${x.H(last.s.id)}">Continue: ${x.esc(last.s.h)}</a>`:`<a class="cta" href="#subjects" data-go="subjects">Choose your subject</a>`}</div></div>
  <section class="hm" aria-labelledby="hm-t">${waveHTML(x)}<div class="hm-g"><h2 id="hm-t">Mock interview with your voice</h2><p class="hm-q"><span>The interviewer asks</span>Why should a container not run as root?</p><p class="hm-y"><span class="hm-m">${MICSVG}</span><span>Then it’s your turn to speak</span></p><p class="hm-l">Pick your level to start</p><div class="hm-b"><button data-ivl="j">Junior</button><button data-ivl="m">Mid-level</button><button data-ivl="s">Senior</button><button data-ivl="l">Lead</button><button data-ivl="a">Architect</button></div></div></section></div>
  ${specHTML(x,x.M,'All topics')}</section>
  ${enHomeHTML(x)}
  <section class="h-sec" id="subjects"><h2>What’s your interview about?</h2><ul class="sjs">${MAINT.map(t=>rowHTML(x,t)).join('')}${SOON.map(t=>soonHTML(x,t)).join('')}</ul></section>
  ${dsaHTML(x)}
  <section class="h-mock" id="practice">${waveHTML(x)}<a class="h-mic" href="${x.H('mock-interview')}" aria-label="Open the mock interview">${MICSVG}</a><h2>Say your answers out loud</h2><p>You know more than you can say under pressure. The mock interview asks each question aloud, listens to your answer, and tells you what to work on.</p>
  <div class="hx"><div class="gl hx-s"><p class="hx-e">Example result</p><p class="hx-n">72%</p><p>average match with our answers</p></div><div class="gl"><h3>Every answer, checked</h3><ul class="hx-p"><li>Shares the host’s kernel</li><li>Root inside can become root outside</li><li class="no">Set a user in the Dockerfile</li></ul></div><div class="gl"><h3>How you sounded</h3><dl class="hx-v"><div><dt>Pace</dt><dd>142 words a minute</dd></div><div><dt>Filler words</dt><dd>3</dd></div><div><dt>Longest pause</dt><dd>1.8 s</dd></div></dl></div></div>
  <a class="cta hx-c" href="${x.H('mock-interview')}">Start a mock interview</a><h3 class="hx-t">Or go straight to your topic</h3>${mockLinks(x)}</section>
  <section class="h-sec h-how"><h2>How a lesson works</h2><div class="hw"><ol><li><b>Why it matters</b></li><li><b>Mental model</b></li><li class="on"><b>Animated visual</b><span>Step through what really happens. This one is from the <a href="${x.H('js-loop')}">event loop lesson</a>.</span></li><li><b>Live playground</b></li><li><b>Check yourself</b></li><li><b>Interview questions</b></li></ol><div class="dm" id="dm">${demoHTML(x,0)}</div></div></section>
  <section class="h-sec"><h2>More ways to practice</h2><div class="pz-w"><div class="pz" id="pz" aria-live="polite">${puzzleHTML(x,PUZZLES[0],null)}</div><ul class="pr">
  <li><h3><a href="${x.H('scenarios')}">Real-world scenarios</a></h3><p>A blank page after a release, a customer charged twice, a deadline that doesn’t fit. Explain what you’d do.</p></li>
  <li><h3>Predict the output</h3><p>Short snippets that test what you really know, for <a href="${x.H('js-output')}">JavaScript</a>, <a href="${x.H('re-output')}">React</a>, <a href="${x.H('nd-output')}">Node.js</a> and <a href="${x.H('py-output')}">Python</a>.</p></li></ul></div>
  ${Object.keys(x.sc).length?'<p style="margin:28px 0 0"><button class="btn" id="resetall">Reset all quiz scores</button></p>':''}</section>`;}

// Subject page: topics in learning order, then the revision plans.
const planFor=(t,id)=>{const ps=PLANS.filter(p=>planTrack(p)===t.id);return ps.find(p=>p.id===id)||ps[0];};
const planTabs=(t,plan)=>PLANS.filter(p=>planTrack(p)===t.id).map(p=>`<button data-plan="${p.id}" aria-pressed="${p===plan}">${p.tab}</button>`).join('');
const cellsHTML=(x,m)=>`<span class="lcells" aria-hidden="true">${m.secs.map(y=>`<i${doneIn(x,y.id)?' class="on"':x.vis.includes(y.id)?' class="op"':''}></i>`).join('')}</span>`;
function subjectHTML(x,t){if(t.talk)return talkSubjectHTML(x,t);const e=x.esc,{ms,n,q,o}=trackStats(x,t),plan=planFor(t,x.plan),last=x.last&&hFind(x,x.last),go=last&&ms.includes(last.m)?last.s:null;
  return `<header class="sub-h"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><span>${e(t.title)}</span></nav><div class="sub-i"><h1${t.title.length>8?' class="long"':''}>${e(t.title)} <small>interview preparation</small></h1><div><p class="lead">${e(t.lead)}</p>
  <p class="tk-n">${o?`You’ve reviewed <b>${o} of ${n}</b> lessons`:`${ms.length} topic${ms.length>1?'s':''}, ${n} lessons, ${nf(q)} questions`}</p>
  <div class="hero-actions"><a class="cta" href="${x.H((go||ms[0].secs[0]).id)}">${go?'Continue: ':'Start: '}${e((go||ms[0].secs[0]).h)}</a><a class="cta ghost" href="${x.H(MOCKS.find(k=>k.track===t.id).id)}">${MICSVG}Mock interview</a>${plan?`<a class="cta ghost" href="#plans" data-go="plans">Follow a plan</a>`:''}</div></div></div>${specHTML(x,ms,t.title+' topics')}</header>
  <section class="h-sec subj" id="topics"><h2 class="vh">Topics</h2>${dsaNote(x,t)}
  ${t.groups.map(([g,s,ids])=>`<div class="tg"><div class="tg-h"><h3>${g}</h3><p>${s}</p></div><ul>${ids.map(id=>{const m=x.M.find(y=>y.id===id);return `<li style="--mc:${x.MC(id)}"><h4><a href="${x.H(id)}">${e(m.title)}</a></h4><p>${e(m.meta)}</p><div class="tl"><p><a href="${x.H(id)}" aria-label="${e(m.title)}: ${m.secs.length} lessons">${m.secs.length} lessons</a><a href="${x.H('questions-'+id)}" aria-label="${e(m.title)}: ${hCount(m)} questions">${hCount(m)} questions</a>${x.sc[id]!=null?`<span>Quiz best ${x.sc[id]}/${m.quiz.length}</span>`:''}</p>${cellsHTML(x,m)}</div></li>`}).join('')}</ul></div>`).join('')}</section>
  ${plan?`<section class="h-band" id="plans"><div class="h-sec"><div class="pl-h"><h2>Short on time? Follow a plan</h2><div class="pl-tabs" id="pltabs" role="group" aria-label="Revision plan">${planTabs(t,plan)}</div></div><div id="planbox">${planHTML(x,plan)}</div>${(rs=>rs.length?`<p class="pl-own"><b>Know your interview date?</b> Get a plan for your days, with SQL, coding and system design in it: ${rs.map(r=>`<a href="${x.H('home')}" data-prep-role="${r.id}">${e(r.title)}</a>`).join(', ')}.</p>`:'')(ROLES.filter(r=>r.track===t.id))}</div></section>`:''}`;}

// Module overview page, shared by the app and the pre-rendered page. x is the same object the homepage uses.
const firstSentence=h=>{const t=String(h||'').replace(/<\/?(code|b|i|em|strong|span|a)[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();const m=t.match(/^.+?[.!?](?=["”)]?\s+["“A-Z\d]|["”)]?$)["”)]?/);return (m?m[0]:t).trim();};
// The interview guide under the lesson list (guides.js). The heading says "<topic> interviews", or g.name where that doesn't read well.
const guideHTML=(x,m)=>{const g=m.guide,e=x.esc;if(!g)return '';
  return `<section class="mg" aria-label="Interview guide"><h2>What to expect in ${e(g.name||m.title+' interviews')}</h2><p class="mg-a">${g.ask}</p>
  <h3>What’s expected at each level</h3><dl>${[['Junior',g.j],['Mid-level',g.m],['Senior',g.s],['Lead','Explain who owns the decision, how you would bring the team along and how you would measure the result.'],['Architect','Compare designs under explicit constraints. Describe the failure modes, migration path and cost of reversing the decision.']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <h3>Short on time? Start with these</h3><ol>${g.path.map(([id,w])=>`<li><a href="${x.H(id)}">${e(m.secs.find(s=>s.id===id).h)}</a>: ${w}.</li>`).join('')}</ol>
  <h3>A common mistake</h3><p>${g.slip}</p></section>
  `;};
const partHTML=(x,m,g,ls,about=y=>firstSentence(y.why||y.body))=>`<section class="mp"><h2>${x.esc(g)}</h2><ol start="${m.secs.indexOf(ls[0])+1}">${ls.map(s=>`<li${doneIn(x,s.id)?' class="seen"':''}><a href="${x.H(s.id)}"><i aria-hidden="true">${m.secs.indexOf(s)+1}</i><b>${x.esc(s.h)}${doneIn(x,s.id)?'<span class="vh"> (reviewed)</span>':''}</b><span>${x.esc(about(s))}</span></a></li>`).join('')}</ol></section>`;
function moduleHTML(x,m){
  const e=x.esc,T=trackOf(m.id),{prev,next}=trackMods(x.M,m),seen=m.secs.filter(s=>doneIn(x,s.id)).length,un=s=>!doneIn(x,s.id),lastSeen=m.secs.reduce((a,s,k)=>un(s)?a:k,-1),go=m.secs.slice(lastSeen+1).find(un)||m.secs.find(un)||m.secs[0],sc=x.sc[m.id];
  const w=Math.max(...m.title.split(/[\s-]/).map(y=>y.length),7);
  return `<header class="mhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${x.H('home')}">Home</a><span>/</span><a href="${x.H(T.id)}">${e(T.title)}</a><span>/</span><span>${e(m.title)}</span></nav><h1 style="--w:${w}"${/[\s-]/.test(m.title)?' class="two"':''}>${e(m.title)}</h1><p class="lead">${e(m.lead)}</p>
  <div class="mh-f"><a class="cta" href="${x.H(go.id)}">${seen&&seen<m.secs.length?'Continue: ':'Start: '}${e(go.h)}</a>
  <a class="cta ghost" href="${x.H(mockUrl(m.id))}" data-mock="${m.id}">${MICSVG}Mock interview</a>
  <ul class="mtools"><li><a href="${x.H('questions-'+m.id)}">${hCount(m)} interview questions</a></li><li><a href="${x.H('quiz-'+m.id)}">Quiz${sc!=null?`, best ${sc}/${m.quiz.length}`:''}</a></li>${m.cards&&m.cards.length?`<li><a href="${x.H('cards-'+m.id)}">${m.cards.length} flashcards</a></li>`:''}</ul></div></header>
  <div class="mparts"><div class="mp-h">${cellsHTML(x,m)}<p>${seen?`${seen} of ${m.secs.length} lessons reviewed`:`${m.secs.length} lessons in ${m.groups.length} ${m.groups.length===1?'part':'parts'}`}</p></div>
  ${m.groups.map(([g,ls])=>partHTML(x,m,g,ls)).join('')}</div>
  ${guideHTML(x,m)}<nav class="pnav" aria-label="Module navigation">${prev?`<a href="${x.H(prev.id)}"><span>Previous topic</span><b>${e(prev.title)}</b></a>`:`<a href="${x.H(T.id)}"><span>Back to</span><b>${e(T.title)}</b></a>`}${next?`<a href="${x.H(next.id)}"><span>Next topic</span><b>${e(next.title)}</b></a>`:`<a href="${x.H(T.id)}"><span>Back to</span><b>${e(T.title)}</b></a>`}</nav>`;}

// The kind of page an address shows. The design hangs on it: body[data-page].
const kindOf=(M,id)=>id==='home'?'home':(/^practice(-|$)/.test(id)||id==='dsa-problem-list')?'code':TRACKS.some(t=>t.id===id)?'subject':M.some(m=>m.id===id)?'topic':PAGES[id]&&(PAGES[id].mock||PAGES[id].talk)?'mock':PAGES[id]&&PAGES[id].acc?'acc':PAGES[id]?'info':/^questions-/.test(id)?'questions':/^(quiz|cards)-/.test(id)?'drill':'lesson';

const footer=(link,id)=>`<footer class="foot"><p><b>Interview Revision</b> Free lessons, with no sign-up.</p><nav aria-label="Site"><a href="${link('mock-interview')}">Free mock interview</a><a href="${link('practice')}">Online compiler</a><a href="${link('practice-problems')}">DSA and coding problems</a><a href="${link('pricing')}">Pricing</a><a href="${link('about')}">About</a><a href="${link('contact')}">Contact</a><a href="${link('terms')}">Terms</a><a href="${link('refunds')}">Refunds</a><a href="${link('privacy')}">Privacy</a><a href="${link('feedback')}">Feedback</a></nav></footer>`;
