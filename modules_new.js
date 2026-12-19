// Adds the Markdown-authored lessons, then puts the modules in learning order.
const NEWM=[
{id:'typescript',title:'TypeScript',meta:'Narrowing, generics, utility types, tsconfig',lead:'TypeScript from everyday types to interview-level type problems: narrowing and discriminated unions, generics, mapped and conditional types, safe boundaries, compiler settings and practice questions.'},
{id:'angular',title:'Angular',meta:'Signals, change detection, DI, RxJS, forms',lead:'Angular as teams use it today, with the older code you’ll still meet at work: signals, OnPush and zoneless change detection, dependency injection, RxJS, routing, all three kinds of forms, SSR, security, upgrades, output questions and machine coding.'},
{id:'vue',title:'Vue',meta:'Reactivity, Composition API, Pinia, Nuxt',lead:'Vue 3 from templates to production: how reactivity works, computed and watchers, components and slots, composables, Vue Router, Pinia, Nuxt and server rendering, testing, moving on from Vue 2, output questions and machine coding.'},
{id:'testing',title:'Testing',meta:'Strategy, Vitest, MSW, Playwright, a11y',lead:'How to test frontend code with confidence: choosing what to test, unit and component tests, mocking, the network, end-to-end tests, visual and accessibility checks, and keeping a suite fast and trusted.'},
{id:'tooling',title:'Tooling and Workflow',meta:'Git, npm, bundlers, linting, CI/CD',lead:'The tools around the code: how Git really works, dependencies and lockfiles, bundlers, transpiling and polyfills, linting, CI/CD pipelines, releases and production monitoring.'},
{id:'rounds',title:'Coding and Behavioural Rounds',meta:'Algorithms, machine coding, STAR, lead rounds',lead:'The rest of the interview loop: Big-O, the coding patterns that come up most, trees and recursion, machine coding walkthroughs, behavioural answers with STAR, and senior and lead conversations.'},
{id:'scenarios',title:'Real-World Scenarios',meta:'Incidents, slow pages, data bugs, work situations',lead:'Questions based on situations developers meet at work: a blank page after a release, a customer charged twice, a form with the wrong data, a deadline that doesn’t fit. Each one covers how to investigate, how to fix it and what to say in the interview.'},
{id:'nodejs',title:'Node.js',meta:'Event loop, streams, APIs, auth, production',lead:'Node.js for backend interviews: how the event loop and thread pool really work, streams, Express, REST design, authentication, databases, caching, security, testing, output questions and coding rounds.'},
{id:'python',title:'Python',meta:'Language core, decorators, GIL, asyncio',lead:'Python for backend interviews, from names and objects to decorators, generators, the GIL and asyncio, then FastAPI, Django, databases, pytest and production. Most lessons have code you can run in the page.'},
{id:'express',title:'Express and Fastify',meta:'Routing, middleware, errors, security, testing',lead:'Express 5 for interviews: routing, writing middleware, one place for errors, cookies and CORS, a structure you can test, and what Fastify does differently.'},
{id:'nestjs',title:'NestJS',meta:'Modules, DI, guards, pipes, microservices',lead:'NestJS from modules and dependency injection to the request lifecycle, validation, role guards, queues and testing. Updated for NestJS 12.'},
{id:'django',title:'Django',meta:'ORM, views, security, REST framework',lead:'Django and Django REST framework for interviews: the request cycle, models and migrations, fast queries, forms, security, serializers, permissions, signals and testing.'},
{id:'fastapi',title:'FastAPI',meta:'Pydantic, Depends, async, JWT, SQLAlchemy',lead:'FastAPI for interviews: parameters and response models, Pydantic 2, dependencies, def or async def, login with JWT, async SQLAlchemy, structure and testing.'},
{id:'flask',title:'Flask',meta:'App factory, contexts, extensions, testing',lead:'Flask for interviews: the application factory, blueprints, how request and g work, sessions, extensions, testing and deployment.'},
{id:'linux',title:'Linux and Networking',meta:'Permissions, processes, Bash, DNS, Nginx',lead:'The base of every DevOps interview: files and permissions, processes and systemd, shell scripts, IP and DNS, TLS and proxies, and finding out why a server is slow.'},
{id:'docker',title:'Docker',meta:'Images, caching, networks, Compose, security',lead:'Docker for interviews: what a container really is, a Dockerfile that builds fast, networks and volumes, Compose, small and safe images, and what exit codes tell you.'},
{id:'kubernetes',title:'Kubernetes',meta:'Workloads, networking, probes, RBAC, Helm',lead:'Kubernetes from kubectl apply to production: workloads, Services and the Gateway API, configuration, probes, scaling, security, Helm, GitOps and troubleshooting.'},
{id:'cicd',title:'CI/CD',meta:'GitHub Actions, Jenkins, releases, security',lead:'Pipelines for interviews: what a good one looks like, GitHub Actions and Jenkins, rolling, blue-green and canary releases, and keeping the pipeline safe.'},
{id:'aws',title:'AWS',meta:'IAM, VPC, compute, storage, queues, design',lead:'The AWS services that interviews ask about, and how to choose between them: IAM, networks, compute, storage, databases and queues, up to designing for failure and cost.'},
{id:'terraform',title:'Terraform',meta:'Plan, state, modules, environments, Ansible',lead:'Terraform for interviews: what plan and apply do, how to protect the state, for_each or count, modules and environments, working in a team, and where Ansible fits in.'},
{id:'monitoring',title:'Monitoring and Incidents',meta:'Prometheus, logs, traces, SLOs, on-call',lead:'How you know that a service works, and what you do when it doesn’t: metrics, PromQL, logs and traces, SLOs and error budgets, good alerts, incidents and postmortems.'}];
const reactPlay=s=>{if(s.react&&s.play)Object.assign(s.play,{html:RHEAD,sub:'Runs React from a CDN without a build step, so JSX is written as h(type, props, ...children).'});};
Object.values(NEWL).forEach(l=>l.forEach(reactPlay));
// vue=1 in the Markdown loads Vue into the playground.
const VHEAD='<script src="https://cdnjs.cloudflare.com/ajax/libs/vue/3.5.13/vue.global.min.js"></script>\n';
NEWL.vue.forEach(s=>{if(s.vue&&s.play)Object.assign(s.play,{html:VHEAD+(s.play.html||''),sub:'Runs Vue from a CDN without a build step, so components are plain objects with a setup function.'});});
NEWM.forEach(m=>M.push(Object.assign({n:0,secs:NEWL[m.id].map(s=>Object.assign({k:''},s)),quiz:NEWQ[m.id]},m)));
NEWL.extras.forEach(s=>M.find(m=>m.id===(s.id.startsWith('br-')?'browser':'caching')).secs.push(Object.assign({k:''},s)));
// Extra lessons for the React and Next.js modules. react=1 in the Markdown loads React into the playground.
['react','nextjs'].forEach(id=>NEWL[id].forEach(s=>M.find(m=>m.id===id).secs.push(Object.assign({k:''},s))));
Object.entries(MOREQ).forEach(([id,qs])=>{const s=M.flatMap(m=>m.secs).find(s=>s.id===id);if(!s)throw new Error('content/questions: unknown lesson '+id);s.iq=(s.iq||[]).concat(qs);});
const MORDER=['html','css','js','browser','security','storage','caching','typescript','react','nextjs','angular','vue','testing','tooling','sysdesign','rounds','scenarios','nodejs','express','nestjs','python','django','fastapi','flask','linux','docker','kubernetes','cicd','aws','terraform','monitoring'];
M.sort((a,b)=>MORDER.indexOf(a.id)-MORDER.indexOf(b.id));
M.forEach((m,i)=>{m.n=i+1;});
// Escape tag-like text such as <HTMLInputElement> in fields that are inserted as HTML.
const TAGTXT=/<(?!\/?(?:p|code|b|i|em|strong|pre|ul|ol|li|table|thead|tbody|tr|td|th|div|h3|br|span|a|kbd|sup|sub)\b[^<>]*>)(?=[A-Za-z\/])/g;
M.forEach(m=>m.secs.forEach(s=>{const f=t=>t.replace(TAGTXT,'&lt;');
  if(s.pitfalls)s.pitfalls=s.pitfalls.map(p=>p.map(f));if(s.cards)s.cards=s.cards.map(c=>c.map(f));if(s.take)s.take=s.take.map(f);}));
