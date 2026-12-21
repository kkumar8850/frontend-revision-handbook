// Coding practice: runs the reader's code in the browser and checks it against tests.
// JavaScript runs in a Web Worker, so an endless loop can be stopped. TypeScript is checked by the real compiler
// (typescript 6, loaded once in its own worker) and then runs as JavaScript. Python uses the Pyodide worker from
// engine2.js. SQL runs on SQLite (sql.js) in a worker. Nothing is sent to a server.
const CXKEY='fe-code-v1';let CXS={};try{CXS=JSON.parse(localStorage.getItem(CXKEY)||'{}')||{}}catch(e){CXS={}}
const cxSave=()=>{try{localStorage.setItem(CXKEY,JSON.stringify(CXS))}catch(e){}};
const cxDone=()=>{const d={};for(const k in CXS)if(CXS[k]&&CXS[k].s)d[k]=1;return d;};
const TSV='6.0.3',SQLV='1.17.0';

// ---- Workers. Each is written as a normal function and started from its source text. ----
function cxJsWorker(){
  const say=(t,a)=>postMessage({t,a});let lines=0,size=0;
  const insp=(v,d,seen)=>{
    if(typeof v==='string')return d?JSON.stringify(v):v;
    if(typeof v==='function')return '[Function '+(v.name||'anonymous')+']';
    if(typeof v==='bigint')return v+'n';
    if(typeof v==='symbol')return v.toString();
    if(v===null||typeof v!=='object')return Object.is(v,-0)?'-0':String(v);
    if(seen.includes(v))return '[Circular]';
    if(d>4)return Array.isArray(v)?'[Array]':'[Object]';
    const s=seen.concat([v]),f=x=>insp(x,d+1,s);
    if(v instanceof Error)return v.name+': '+v.message;
    if(v instanceof Date)return isNaN(v)?'Invalid Date':v.toISOString();
    if(Array.isArray(v))return '['+v.map(f).join(', ')+']';
    if(v instanceof Map)return 'Map('+v.size+') {'+[...v].map(([k,x])=>f(k)+' => '+f(x)).join(', ')+'}';
    if(v instanceof Set)return 'Set('+v.size+') {'+[...v].map(f).join(', ')+'}';
    if(typeof v.then==='function')return 'Promise {…}';
    const c=v.constructor&&v.constructor.name;
    return (c&&c!=='Object'?c+' ':'')+'{'+Object.keys(v).map(k=>(/^[A-Za-z_$][\w$]*$/.test(k)?k:JSON.stringify(k))+': '+f(v[k])).join(', ')+'}';
  };
  const out=t=>(...a)=>{if(lines>=1500||size>=60000){if(lines<1e9){lines=1e9;say('error','Too much output. The rest is hidden.');}return;}const s=a.map(x=>insp(x,0,[])).join(' ');lines++;size+=s.length;say(t,s);};
  console.log=console.info=console.debug=console.table=out('log');console.warn=out('warn');console.error=out('error');
  self.addEventListener('error',e=>{e.preventDefault();say('error','Uncaught '+e.message);});
  self.addEventListener('unhandledrejection',e=>{e.preventDefault();const r=e.reason;say('error','Unhandled rejection: '+(r&&r.message!==undefined?r.message:insp(r,1,[])));});
  class Fail extends Error{}
  const same=(a,b)=>{
    if(Object.is(a,b))return true;
    if(typeof a!=='object'||typeof b!=='object'||!a||!b)return false;
    if(Array.isArray(a)!==Array.isArray(b))return false;
    if(a instanceof Date||b instanceof Date)return a instanceof Date&&b instanceof Date&&a.getTime()===b.getTime();
    const ka=Object.keys(a),kb=Object.keys(b);
    return ka.length===kb.length&&ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&same(a[k],b[k]));
  };
  const T={
    eq(a,b,m){if(!same(a,b))throw new Fail((m?m+'. ':'')+'Expected '+insp(b,1,[])+', got '+insp(a,1,[]));},
    ok(c,m){if(!c)throw new Fail(m||'Expected true');},
    sleep:ms=>new Promise(r=>setTimeout(r,ms)),
    async rejects(p,part){let err,threw=false;try{await p;}catch(e){threw=true;err=e;}if(!threw)throw new Fail('Expected the promise to reject, but it resolved');const m=err&&err.message!==undefined?String(err.message):String(err);if(part&&!m.includes(part))throw new Fail('Expected the error to mention "'+part+'", got "'+m+'"');}
  };
  onmessage=async e=>{
    const {code,tests}=e.data;let fns;
    try{fns=new Function(code+'\n;return ['+tests.map(c=>'async t=>{'+c+'\n}').join(',\n')+'];')();}
    catch(err){say('crash',(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:String(err)));return;}
    for(let i=0;i<fns.length;i++){
      let r;
      try{await Promise.race([fns[i](T),new Promise((_,no)=>setTimeout(()=>no(new Fail('This test took longer than 3 seconds')),3000))]);r={i,ok:true};}
      catch(err){r={i,ok:false,m:err instanceof Fail?err.message:(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:insp(err,1,[]))};}
      say('test',r);
    }
    say('done');
  };
}
function cxTsWorker(){
  const B='https://cdn.jsdelivr.net/npm/typescript@__TSV__/lib/';const libs={},parsed={};let ready=null;
  const lib=async n=>{if(n in libs)return;libs[n]=null;const r=await fetch(B+n);if(!r.ok)throw new Error('HTTP '+r.status+' for '+n);const s=await r.text();libs[n]=s;await Promise.all([...s.matchAll(/\/\/\/\s*<reference lib="([^"]+)"/g)].map(m=>lib('lib.'+m[1].toLowerCase()+'.d.ts')));};
  const init=()=>ready||(ready=(async()=>{importScripts(B+'typescript.js');await lib('lib.es2022.d.ts');})());
  onmessage=async e=>{
    const {id,code,types,prelude}=e.data;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    const files={'/prelude.d.ts':prelude,'/main.ts':code,'/check.ts':types};
    const text=f=>files[f]!=null?files[f]:libs[f.slice(1)];
    const host={
      getSourceFile(f,lang){if(files[f]!=null)return ts.createSourceFile(f,files[f],lang);const s=libs[f.slice(1)];if(s==null)return undefined;return parsed[f]||(parsed[f]=ts.createSourceFile(f,s,lang));},
      getDefaultLibFileName:()=>'/lib.es2022.d.ts',writeFile(){},getCurrentDirectory:()=>'/',getDirectories:()=>[],
      fileExists:f=>text(f)!=null,readFile:f=>text(f),getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'};
    const prog=ts.createProgram(['/prelude.d.ts','/main.ts','/check.ts'],{target:ts.ScriptTarget.ES2022,lib:['lib.es2022.d.ts'],strict:true,noEmit:true,types:[]},host);
    const ds=ts.getPreEmitDiagnostics(prog).map(d=>{const p=d.file&&d.start!=null?d.file.getLineAndCharacterOfPosition(d.start):null;return {f:d.file?d.file.fileName:'',line:p?p.line+1:0,col:p?p.character+1:0,code:d.code,m:ts.flattenDiagnosticMessageText(d.messageText,'\n')};});
    const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
    postMessage({id,ds,js});
  };
}
function cxSqlWorker(){
  const B='https://cdn.jsdelivr.net/npm/sql.js@__SQLV__/dist/';let SQL=null,ready=null;
  const init=()=>ready||(ready=(async()=>{importScripts(B+'sql-wasm.js');SQL=await initSqlJs({locateFile:f=>B+f});})());
  onmessage=async e=>{
    const {id,setup,sql}=e.data;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    const db=new SQL.Database();
    try{
      db.exec(setup);let cols=[],rows=[];
      for(const st of db.iterateStatements(sql)){const c=st.getColumnNames(),r=[];while(st.step())r.push(st.get());if(c.length){cols=c;rows=r;}}
      postMessage({id,cols,rows});
    }catch(err){postMessage({id,err:String(err&&err.message||err)});}
    finally{db.close();}
  };
}
const CXURL={};
const cxSrc=(k,f)=>CXURL[k]||(CXURL[k]=URL.createObjectURL(new Blob(['('+f.toString().replace('__TSV__',TSV).replace('__SQLV__',SQLV)+')()'],{type:'text/javascript'})));
// A worker that answers each request by id. It stays alive between runs, because loading TypeScript or SQLite is slow.
function cxRpc(k,f){
  let w=null,n=0;const wait={};
  const start=()=>{w=new Worker(cxSrc(k,f));w.onmessage=e=>{const d=e.data,r=wait[d.id];if(r){delete wait[d.id];r.ok(d);}};w.onerror=e=>{e.preventDefault();for(const i in wait){wait[i].ok({fail:e.message||'The worker failed to start'});delete wait[i];}w=null;};};
  return{call(msg){if(!w)start();const id=++n;return new Promise(ok=>{wait[id]={ok};w.postMessage(Object.assign({id},msg));});},
    stop(){if(w){w.terminate();w=null;}for(const i in wait){wait[i].ok({stopped:true});delete wait[i];}}};
}
const CXTS=cxRpc('ts',cxTsWorker),CXSQL=cxRpc('sql',cxSqlWorker);
const CX_PRELUDE=`type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
declare var console: { log(...a: any[]): void; info(...a: any[]): void; warn(...a: any[]): void; error(...a: any[]): void; table(...a: any[]): void };
declare function setTimeout(fn: (...a: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(fn: (...a: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearInterval(id?: number): void;
declare function queueMicrotask(fn: () => void): void;
declare function structuredClone<T>(value: T): T;
`;

// Runs JavaScript (or compiled TypeScript) with the given test bodies. on(type, data) gets log, warn, error, test, crash and end.
function cxRunJs(code,tests,on){
  const w=new Worker(cxSrc('js',cxJsWorker));let over=false;
  const end=why=>{if(over)return;over=true;clearTimeout(tm);w.terminate();on('end',why);};
  const tm=setTimeout(()=>end('timeout'),Math.max(6000,tests.length*3200));
  w.onmessage=e=>{const d=e.data;if(over)return;if(d.t==='done')end('done');else if(d.t==='crash'){on('crash',d.a);end('crash');}else on(d.t,d.a);};
  w.onerror=e=>{e.preventDefault();if(!over){on('crash',e.message||'Error');end('crash');}};
  w.postMessage({code,tests});
  return()=>end('stopped');
}
// The test bodies a run uses: the examples for Run, all of them for Submit.
const cxPick=(list,all)=>(list||[]).filter(t=>all||t.ex);
// TypeScript: compile, check the type tests, then run the runtime tests.
async function cxCheckTs(p,code,all){
  const types=cxPick(p.types,all);let src='',ranges=[],line=1;
  types.forEach((t,i)=>{const n=t.c.split('\n').length;ranges.push([line,line+n-1,i]);src+=t.c+'\n';line+=n;});
  const r=await CXTS.call({code,types:src,prelude:CX_PRELUDE});
  if(r.fail||r.stopped)return r;
  const mine=r.ds.filter(d=>d.f==='/main.ts'),bad={};
  r.ds.filter(d=>d.f==='/check.ts').forEach(d=>{const g=ranges.find(x=>d.line>=x[0]&&d.line<=x[1]);if(g&&!bad[g[2]])bad[g[2]]=d.code===2578?'Expected a type error here, but the code was accepted.':d.code===2344&&/'false'.*'true'/.test(d.m)?'The types are not what this test expects.':d.m.split('\n')[0];});
  return{js:r.js,mine,types:types.map((t,i)=>({n:t.n,ok:!bad[i],m:bad[i]}))};
}
// Python: the reader's code, then each test as a function, then one line with the results.
function cxPyProgram(code,tests){
  const ind=s=>s.split('\n').map(l=>'    '+l).join('\n');
  return code+'\n\n'+`import json as _cx_json
_cx_res = []
def _cx_t(_cx_f):
    try:
        _cx_f()
        _cx_res.append([True, ""])
    except AssertionError as _cx_e:
        _cx_res.append([False, "Assertion failed" + (": " + str(_cx_e) if str(_cx_e) else "")])
    except Exception as _cx_e:
        _cx_res.append([False, type(_cx_e).__name__ + ": " + str(_cx_e)])
`+tests.map((t,i)=>`def _cx_f${i}():\n${ind(t.c)}\n_cx_t(_cx_f${i})\n`).join('')+`print("\\x01CXRES" + _cx_json.dumps(_cx_res))\n`;
}
function cxRunPy(code,tests,on){
  if(PYRUN){pyStop();PYRUN({t:'done'});}
  const p=pyWorker();let all='',over=false,timer=0;
  const end=why=>{if(over)return;over=true;clearTimeout(timer);PYRUN=null;on('end',why);};
  const go=()=>{on('status','Running…');p.w.postMessage(cxPyProgram(code,tests));timer=setTimeout(()=>{pyStop();end('timeout');},20000);};
  PYRUN=d=>{if(over)return;
    if(d.t==='ready')go();
    else if(d.t==='log'){all+=d.a;}
    else if(d.t==='error')on('error',d.a);
    else if(d.t==='done'){const i=all.indexOf('\x01CXRES');if(i>=0){if(all.slice(0,i))on('log',all.slice(0,i).replace(/\n$/,''));JSON.parse(all.slice(i+6).split('\n')[0]).forEach((r,k)=>on('test',{i:k,ok:r[0],m:r[1]}));}else{if(all)on('log',all.replace(/\n$/,''));on('crash','Your code stopped with an error before the tests ran. The error is above.');}end('done');}
    else if(d.t==='fail'){pyStop();end('fail');}};
  if(p.ready)go();else on('status','Loading Python. This happens once per visit and downloads about 6 MB.');
  return()=>{pyStop();end('stopped');};
}
const cxNorm=v=>typeof v==='number'?Math.round(v*1e6)/1e6:v;
const cxRowKey=r=>JSON.stringify(r.map(cxNorm));
function cxCompare(got,exp,ord){
  if(got.err)return'Your query failed: '+got.err;
  const gc=got.cols.map(c=>c.toLowerCase()),ec=exp.cols.map(c=>c.toLowerCase());
  if(exp.rows.length&&gc.join()!==ec.join())return`Expected the columns ${exp.cols.join(', ')}, got ${got.cols.join(', ')||'none'}.`;
  if(got.rows.length!==exp.rows.length)return`Expected ${exp.rows.length} row${exp.rows.length===1?'':'s'}, got ${got.rows.length}.`;
  let g=got.rows.map(cxRowKey),x=exp.rows.map(cxRowKey);
  if(!ord){g=g.slice().sort();x=x.slice().sort();}
  for(let i=0;i<x.length;i++)if(g[i]!==x[i])return ord&&g.slice().sort().join()===x.slice().sort().join()?'The rows are right, but in the wrong order.':`Row ${i+1} is different. Expected ${x[i]}, got ${g[i]}.`;
  return'';
}
function cxTable(r,max){
  if(r.err)return'';
  if(!r.cols.length)return'<p class="cx-note">The query returned no table.</p>';
  const rows=r.rows.slice(0,max||50);
  return`<div class="cx-tw"><table class="cx-t"><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v===null?'<i>NULL</i>':esc(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${r.cols.length}"><i>No rows</i></td></tr>`}</tbody></table></div>${r.rows.length>rows.length?`<p class="cx-note">Showing ${rows.length} of ${r.rows.length} rows.</p>`:''}`;
}

// ---- Pages ----
function codeRoute(h){if(h==='practice')return{hub:true};const p=prFind(h);return p?{p}:null;}
const codeHTML=r=>r.hub?codeHubHTML({H,esc},cxDone()):codePageHTML({H,esc},r.p,M);
const codeTitle=r=>r.hub?PR_HUB_TITLE:prTitle(r.p);
function mountCode(r){if(r.hub)mountHub();else mountProblem(r.p);}
function mountHub(){
  const f=$('.cx-f'),c=$('.cx-count');if(!f)return;
  const show=lang=>{let n=0;document.querySelectorAll('.cx-list li').forEach(li=>{const on=!lang||li.dataset.lang===lang;li.hidden=!on;if(on)n++;});document.querySelectorAll('.cx-g').forEach(g=>{g.hidden=![...g.querySelectorAll('li')].some(li=>!li.hidden);});
    const d=cxDone(),solved=PROBS.filter(p=>d[p.id]&&(!lang||p.lang===lang)).length;c.textContent=solved?`You've solved ${solved} of ${n}.`:'';};
  f.onclick=e=>{const b=e.target.closest('button');if(!b)return;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.lang);};
  show('');
}
let CXSTOP=null;
function mountProblem(p){
  const host=$('#cx-ed');if(!host)return;
  if(CXSTOP){CXSTOP();CXSTOP=null;}
  const st=CXS[p.id]||(CXS[p.id]={});
  const lock=$('.cx-sol'),lockNote=$('.cx-lock');
  // The solution opens after the first Submit. Before that, opening it shows a short note instead.
  const solb=lock&&lock.querySelector('.cx-solb');
  const gate=()=>{if(!lock)return;lockNote.hidden=!!st.a;solb.hidden=!st.a;};
  if(lock){gate();lock.addEventListener('toggle',gate);}
  const pad=p.lang==='py'?'    ':'  ';
  host.innerHTML=`<div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">${PR_EXT[p.lang]}</span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn" data-a="run">Run</button><button class="btn pri" data-a="submit">Submit</button></div>
  <textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code"></textarea></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch">Output<span class="cx-sum" role="status"></span></div><ol class="cx-res" aria-label="Test results"></ol><div class="cx-tab"></div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output">Press Run to try the examples, or Submit to run every test.${navigator.platform&&/Mac/.test(navigator.platform)?' ⌘':' Ctrl'}+Enter runs.</pre></div></div></div>`;
  const ta=host.querySelector('textarea'),log=host.querySelector('.pg-log'),res=host.querySelector('.cx-res'),sum=host.querySelector('.cx-sum'),tab=host.querySelector('.cx-tab');
  const bRun=host.querySelector('[data-a=run]'),bSub=host.querySelector('[data-a=submit]'),bReset=host.querySelector('[data-a=reset]');
  ta.value=st.c!=null?st.c:p.start;const fit=()=>{ta.rows=Math.max(12,Math.min(30,ta.value.split('\n').length+2));};fit();
  let deb=0;ta.addEventListener('input',()=>{fit();clearTimeout(deb);deb=setTimeout(()=>{st.c=ta.value;cxSave();},400);});
  let busy=null,mode='';
  const put=(t,c)=>{if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}const s=document.createElement('span');if(c)s.className='pgl '+c;s.textContent=t+'\n';log.append(s);};
  const status=t=>{log.textContent=t;log.dataset.fresh=1;};
  const row=(n,ok,m)=>{const li=document.createElement('li');li.className=ok?'pass':'fail';li.innerHTML=`<b>${ok?'Passed':'Failed'}</b> ${esc(n)}${m?`<span>${esc(m)}</span>`:''}`;res.append(li);};
  const finish=(results,crashed)=>{
    const total=results.length,ok=results.filter(r=>r.ok).length;busy=null;CXSTOP=null;bRun.textContent='Run';bSub.textContent='Submit';bRun.disabled=bSub.disabled=false;
    if(log.dataset.fresh&&log.textContent==='Running…')log.textContent='';
    if(mode==='submit'){st.a=1;gate();}
    if(!total){sum.textContent=crashed?'':'Done';}
    else if(ok===total){sum.textContent=mode==='submit'?`All ${total} tests passed`:`${ok} of ${total} examples passed`;sum.className='cx-sum good';if(mode==='submit'&&!st.s){st.s=1;}}
    else{sum.textContent=`${ok} of ${total} ${mode==='submit'?'tests':'examples'} passed`;sum.className='cx-sum bad';}
    if(mode==='submit'&&ok===total&&total)put(`Solved. ${PROBS.indexOf(p)<PROBS.length-1?'Try the next problem below, or compare your code with the solution.':'Compare your code with the solution.'}`,'');
    if(!log.textContent)log.textContent=crashed||p.lang==='sql'?'':'The code finished without printing anything.';
    st.c=ta.value;cxSave();
  };
  const run=async m=>{
    if(busy){busy();return;}
    mode=m;const all=m==='submit';res.innerHTML='';tab.innerHTML='';sum.textContent='';sum.className='cx-sum';status('Running…');
    bRun.disabled=bSub.disabled=true;(all?bSub:bRun).disabled=false;(all?bSub:bRun).textContent='Stop';
    const code=ta.value;st.c=code;cxSave();
    const results=[];let stopped=false;
    busy=()=>{stopped=true;if(CXSTOP)CXSTOP();else{CXTS.stop();CXSQL.stop();put('Stopped.','error');finish(results,true);}};
    if(p.lang==='js'||p.lang==='ts'){
      let js=code,tests=cxPick(p.tests,all);
      if(p.lang==='ts'){
        status(CXTS.loaded?'Checking types…':'Loading the TypeScript compiler. This happens once per visit and downloads about 2 MB.');
        const r=await cxCheckTs(p,code,all);if(stopped)return;CXTS.loaded=!r.fail;
        if(r.fail){status('The TypeScript compiler could not be loaded. Check your connection and try again.');console.error(r.fail);finish(results,true);return;}
        log.textContent='';delete log.dataset.fresh;
        r.mine.forEach(d=>put(`Line ${d.line}:${d.col}  ${d.m}`,'error'));
        const tc={n:'Your code compiles without type errors',ok:!r.mine.length,m:r.mine.length?r.mine.length+' type error'+(r.mine.length>1?'s':'')+', listed below':''};
        results.push(tc);row(tc.n,tc.ok,tc.m);
        r.types.forEach(t=>{results.push(t);row('Type test: '+t.n,t.ok,t.m);});
        js=r.js;
        if(!tests.length){finish(results);return;}
        status('Running…');
      }
      const base=results.length;
      CXSTOP=cxRunJs(js,tests.map(t=>t.c),(t,a)=>{
        if(!host.isConnected)return;
        if(t==='log'||t==='warn'||t==='error')put(a,t==='log'?'':t);
        else if(t==='test'){const tt=tests[a.i];results.push({ok:a.ok});row(tt.n,a.ok,a.m);}
        else if(t==='crash'){put(a,'error');tests.forEach(tt=>{results.push({ok:false});row(tt.n,false,'Your code did not run');});}
        else if(t==='end'){if(a==='timeout'){put('Stopped: the code took too long. Look for a loop that never ends.','error');}if(a==='stopped')put('Stopped.','error');for(let i=results.length-base;i<tests.length;i++){results.push({ok:false});row(tests[i].n,false,a==='done'?'':'Did not finish');}finish(results,a!=='done');}
      });
    }else if(p.lang==='py'){
      const tests=cxPick(p.tests,all);
      CXSTOP=cxRunPy(code,tests,(t,a)=>{
        if(!host.isConnected)return;
        if(t==='status')status(a);
        else if(t==='log')put(a,'');
        else if(t==='error')put(a.replace(/\n$/,''),'error');
        else if(t==='test'){results.push({ok:a.ok});row(tests[a.i].n,a.ok,a.m);}
        else if(t==='crash'){put(a,'error');}
        else if(t==='end'){if(a==='fail'){status('Python could not be loaded. Check your connection and try again.');}if(a==='timeout')put('Stopped after 20 seconds. Look for a loop that never ends.','error');if(a==='stopped')put('Stopped.','error');for(let i=results.length;i<tests.length;i++){results.push({ok:false});row(tests[i].n,false,'Did not run');}finish(results,a!=='done');}
      });
    }else{
      if(!CXSQL.loaded)status('Loading SQLite. This happens once per visit and downloads about 1 MB.');
      const sets=[['Sample data',p.db]].concat(all?[['Hidden data',p.db2]]:[]);
      const tm=setTimeout(()=>{if(busy)busy();},20000);
      for(const [n,db] of sets){
        const got=await CXSQL.call({setup:db,sql:code});if(stopped)break;
        if(got.fail){clearTimeout(tm);status('SQLite could not be loaded. Check your connection and try again.');console.error(got.fail);finish(results,true);return;}
        CXSQL.loaded=true;
        const exp=await CXSQL.call({setup:db,sql:p.sol});if(stopped)break;
        if(n==='Sample data'){log.textContent='';delete log.dataset.fresh;if(got.err)put(got.err,'error');tab.innerHTML=cxTable(got);}
        let m=cxCompare(got,exp,p.ord);if(m&&n==='Hidden data'&&!got.err)m+=' Your query works on the sample but not on other data. Check how it handles NULL values, ties and empty results.';results.push({ok:!m});row(n,!m,m);
        if(m&&!got.err&&n==='Sample data'&&all)tab.innerHTML+=`<p class="cx-note">Expected result:</p>`+cxTable(exp);
      }
      clearTimeout(tm);if(!stopped)finish(results);
    }
  };
  bRun.onclick=()=>run('run');bSub.onclick=()=>run('submit');
  let armed=0;bReset.onclick=()=>{if(ta.value===p.start)return;if(!armed){bReset.textContent='Reset? Click again';armed=setTimeout(()=>{armed=0;bReset.textContent='Reset';},3000);return;}clearTimeout(armed);armed=0;bReset.textContent='Reset';ta.value=p.start;fit();st.c=p.start;cxSave();ta.focus();};
  ta.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!busy)run(e.shiftKey?'submit':'run');}
    else if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();ta.setRangeText(pad,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'));}
    else if(e.key==='Enter'&&!e.shiftKey){const line=ta.value.slice(0,ta.selectionStart).split('\n').pop(),t=line.trimEnd(),more=p.lang==='py'?t.endsWith(':'):/[{[(]$/.test(t);const ind=line.match(/^\s*/)[0]+(more?pad:'');if(ind){e.preventDefault();ta.setRangeText('\n'+ind,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'));}}
  };
}
