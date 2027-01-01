// Study plans by role. Each theme is [title, must-know lessons, more lessons], most important first.
// A list can also be an object with one list per framework: the visitor chooses one (see choices).
// topics are the ones shown under "Readiness" and used for the plan's mock interview. FW stands for the chosen framework.
const RP_JS=['JavaScript',['js-scope','js-loop','js-async','js-this'],['js-values','js-types','js-output','js-impl']];
const RP_REACT=['React',['re-rerender','re-effects','re-hooks','re-keys'],['re-perf','re-state','re-refs','re-context','re-output','re-react19']];
const RP_SQL=['SQL and databases',['sx-joins','dbf-index','dbf-acid'],['sx-window','sx-group','dbf-plan','nq-redis','dd-case']];
const RP_DESIGN=['System design',['bd-approach','bd-cache','bd-api'],['bd-queue','bd-short','bd-limit','bd-services','bd-scale','bd-notify']];
const ROLES=[
{id:'python-backend',title:'Python backend',track:'backend',choices:[['fastapi','FastAPI'],['django','Django'],['flask','Flask']],topics:['python','FW','sql','python-rounds','backend-design'],themes:[
 ['Python core',['py-basics','py-collections','py-functions','py-decorators','py-iter'],['py-oop','py-errors','py-output']],
 ['How Python runs',['py-gil','py-async'],['py-memory','py-typing']],
 ['Your framework',{fastapi:['fa-depends','fa-async','fa-pydantic'],django:['dj-orm','dj-request','dj-drf'],flask:['fl-context','fl-app','fl-rest']},{fastapi:['fa-auth','fa-db','fa-params','fa-structure'],django:['dj-auth','dj-models','dj-drfauth','dj-testing'],flask:['fl-auth','fl-db','fl-testing','fl-scale']}],
 RP_SQL,
 ['Coding round',['ir-patterns','al-hash','pc-files'],['al-approach','al-twoptr','al-window','pc-strings','pc-debug']],
 RP_DESIGN,
 ['Testing and your stories',['py-testing','ir-behaviour'],['py-prod','cl-reliable']]]},
{id:'node-backend',title:'Node.js backend',track:'backend',choices:[['express','Express'],['nestjs','NestJS']],topics:['nodejs','FW','sql','arrays','backend-design'],themes:[
 ['How Node works',['nd-loop','nd-arch','nd-async'],['nd-streams','nd-output','nd-modules']],
 ['JavaScript',['js-scope','js-async'],['js-this','js-values','ts-basics','ts-narrowing']],
 ['Your framework',{express:['ex-middleware','ex-errors'],nestjs:['ns-pipeline','ns-di']},{express:['ex-app','ex-security','ex-structure','fs-core'],nestjs:['ns-modules','ns-validation','ns-auth','ns-data']}],
 ['APIs and data',['nd-rest','nd-auth','nd-db'],['nd-cache','nd-security']],
 RP_SQL,
 ['Coding round',['ir-patterns','al-hash','nd-machine'],['al-approach','al-twoptr','al-window']],
 RP_DESIGN,
 ['Production and your stories',['ir-behaviour'],['nd-prod','nd-testing','nd-scale']]]},
{id:'java-backend',title:'Java backend',track:'backend',topics:['java','spring','sql','arrays','backend-design'],themes:[
 ['Java core',['jv-basics','jv-collections','jv-hashmap','jv-streams'],['jv-oop','jv-generics','jv-exceptions','jv-modern','jv-output']],
 ['How Java runs',['jv-memory','jv-threads'],['jv-concurrent','jv-virtual']],
 ['Spring Boot',['sb-di','sb-web','sb-data','sb-tx'],['sb-boot','sb-security']],
 RP_SQL,
 ['Coding round',['ir-patterns','al-hash','jv-coding'],['al-approach','al-twoptr','al-window']],
 RP_DESIGN,
 ['Services, tests and your stories',['sb-services','ir-behaviour'],['jv-testing','sb-testing','sb-prod']]]},
{id:'go-backend',title:'Go backend',track:'backend',topics:['golang','go-web','sql','arrays','backend-design'],themes:[
 ['Go core',['go-slices','go-structs','go-errors'],['go-basics','go-generics','go-output']],
 ['Concurrency',['go-goroutines','go-channels','go-context'],['go-sync','go-runtime']],
 ['Services',['gw-http','gw-db'],['gw-design','gw-grpc','gw-prod']],
 RP_SQL,
 ['Coding round',['ir-patterns','al-hash','go-coding'],['al-approach','al-twoptr','al-window']],
 RP_DESIGN,
 ['Testing and your stories',['go-testing','ir-behaviour'],[]]]},
{id:'rust-backend',title:'Rust backend',track:'backend',topics:['rust','rust-web','sql','arrays','backend-design'],themes:[
 ['Ownership',['rs-ownership','rs-borrow','rs-lifetimes'],['rs-smart','rs-output']],
 ['Types and errors',['rs-types','rs-errors','rs-traits'],['rs-collections']],
 ['Concurrency and async',['rs-threads','rs-async'],['rs-unsafe']],
 ['Services',['rw-axum','rw-errors'],['rw-sqlx','rw-prod','rw-projects']],
 RP_SQL,
 ['Coding round',['ir-patterns','al-hash','rs-coding'],['al-approach','al-twoptr','al-window']],
 RP_DESIGN,
 ['Testing and your stories',['rs-cargo','ir-behaviour'],[]]]},
{id:'react-frontend',title:'React frontend',track:'frontend',choices:[['react','React only'],['nextjs','React and Next.js']],topics:['js','react','FW','typescript','browser','css','sysdesign'],themes:[
 RP_JS,RP_REACT,
 ['Next.js',{react:[],nextjs:['nx-rsc','nx-rendering']},{react:[],nextjs:['nx-cache','nx-actions','nx-routing']}],
 ['TypeScript',['ts-basics','ts-narrowing'],['ts-generics','ts-utility','re-ts']],
 ['Browser, CSS and security',['br-nav','css-layout','sec-xss','ca-http'],['br-vitals','html-a11y','css-cascade','sec-cors','br-events']],
 ['Coding round',['re-machine','ir-patterns'],['re-solved','js-asyncpat','te-component','al-hash']],
 ['Design and your stories',['sd-intro','ir-behaviour'],['sd-auto','sd-feed','sd-state']]]},
{id:'full-stack',title:'Full-stack: React and Node.js',track:'frontend',topics:['js','react','nodejs','sql','arrays','backend-design'],themes:[
 RP_JS,RP_REACT,
 ['Node.js and APIs',['nd-loop','nd-rest','nd-auth','nd-db'],['nd-express','nd-async','nd-cache','nd-security']],
 RP_SQL,
 ['Browser and security',['sec-xss','br-nav'],['ca-http','sec-cors','br-vitals','ts-basics']],
 ['Coding round',['ir-patterns','al-hash'],['re-machine','al-twoptr','al-window','nd-machine']],
 RP_DESIGN,
 ['Your stories',['ir-behaviour'],['ir-lead']]]}];
const roleOf=p=>ROLES.find(r=>r.id===p?.role);
const rolePick=(r,pick)=>r.choices?(r.choices.some(c=>c[0]===pick)?pick:r.choices[0][0]):'';
// The lessons of a plan's role: {id, theme, title, tier 0 must-know or 1 more, rank within the theme}. A lesson counts once.
function roleLessons(p){
  const r=roleOf(p);if(!r)return[];const pick=rolePick(r,p.pick),of=l=>Array.isArray(l)?l:l[pick]||[],seen=new Set(),out=[];
  r.themes.forEach(([title,must,more],theme)=>[of(must),of(more)].forEach((ids,tier)=>ids.forEach((id,rank)=>{if(!seen.has(id)){seen.add(id);out.push({id,theme,title,tier,rank});}})));
  return out;
}
const roleTopics=(r,pick)=>[...new Set(r.topics.map(t=>t==='FW'?rolePick(r,pick):t))];
