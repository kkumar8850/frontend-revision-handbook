// Adds the Markdown-authored lessons, then puts the modules in learning order.
const NEWM=[
{id:'typescript',title:'TypeScript',meta:'Narrowing, generics, utility types, tsconfig',lead:'TypeScript from everyday types to interview-level type problems: narrowing and discriminated unions, generics, mapped and conditional types, safe boundaries, compiler settings and practice questions.'},
{id:'testing',title:'Testing',meta:'Strategy, Vitest, MSW, Playwright, a11y',lead:'How to test frontend code with confidence: choosing what to test, unit and component tests, mocking, the network, end-to-end tests, visual and accessibility checks, and keeping a suite fast and trusted.'},
{id:'tooling',title:'Tooling and Workflow',meta:'Git, npm, bundlers, linting, CI/CD',lead:'The tools around the code: how Git really works, dependencies and lockfiles, bundlers, transpiling and polyfills, linting, CI/CD pipelines, releases and production monitoring.'},
{id:'rounds',title:'Coding and Behavioural Rounds',meta:'Algorithms, machine coding, STAR, lead rounds',lead:'The rest of the interview loop: Big-O, the coding patterns that come up most, trees and recursion, machine coding walkthroughs, behavioural answers with STAR, and senior and lead conversations.'},
{id:'scenarios',title:'Real-World Scenarios',meta:'Incidents, slow pages, data bugs, work situations',lead:'Questions based on situations developers meet at work: a blank page after a release, a customer charged twice, a form with the wrong data, a deadline that doesn’t fit. Each one covers how to investigate, how to fix it and what to say in the interview.'}];
const reactPlay=s=>{if(s.react&&s.play)Object.assign(s.play,{html:RHEAD,sub:'Runs React from a CDN without a build step, so JSX is written as h(type, props, ...children).'});};
Object.values(NEWL).forEach(l=>l.forEach(reactPlay));
NEWM.forEach(m=>M.push(Object.assign({n:0,secs:NEWL[m.id].map(s=>Object.assign({k:''},s)),quiz:NEWQ[m.id]},m)));
NEWL.extras.forEach(s=>M.find(m=>m.id===(s.id.startsWith('br-')?'browser':'caching')).secs.push(Object.assign({k:''},s)));
// Extra lessons for the React and Next.js modules. react=1 in the Markdown loads React into the playground.
['react','nextjs'].forEach(id=>NEWL[id].forEach(s=>M.find(m=>m.id===id).secs.push(Object.assign({k:''},s))));
Object.entries(MOREQ).forEach(([id,qs])=>{const s=M.flatMap(m=>m.secs).find(s=>s.id===id);if(!s)throw new Error('content/questions: unknown lesson '+id);s.iq=(s.iq||[]).concat(qs);});
const MORDER=['html','css','js','browser','security','storage','caching','typescript','react','nextjs','testing','tooling','sysdesign','rounds','scenarios'];
M.sort((a,b)=>MORDER.indexOf(a.id)-MORDER.indexOf(b.id));
M.forEach((m,i)=>{m.n=i+1;});
// Escape tag-like text such as <HTMLInputElement> in fields that are inserted as HTML.
const TAGTXT=/<(?!\/?(?:p|code|b|i|em|strong|pre|ul|ol|li|table|thead|tbody|tr|td|th|div|h3|br|span|a|kbd|sup|sub)\b[^<>]*>)(?=[A-Za-z\/])/g;
M.forEach(m=>m.secs.forEach(s=>{const f=t=>t.replace(TAGTXT,'&lt;');
  if(s.pitfalls)s.pitfalls=s.pitfalls.map(p=>p.map(f));if(s.cards)s.cards=s.cards.map(c=>c.map(f));if(s.take)s.take=s.take.map(f);}));
