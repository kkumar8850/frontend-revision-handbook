// Coding practice: runs the reader's code in the browser and checks it against tests. Java is in java_run.js.
// JavaScript runs in a Web Worker, so an endless loop can be stopped. TypeScript is checked by the real compiler
// (typescript 6, loaded once in its own worker) and then runs as JavaScript. Python uses the Pyodide worker from
// engine2.js. SQL runs on SQLite (sql.js) in a worker. Nothing is sent to a server.
const CXKEY='fe-code-v1';let CXS={};try{CXS=JSON.parse(localStorage.getItem(CXKEY)||'{}')||{}}catch(e){CXS={}}
const cxSave=()=>{try{localStorage.setItem(CXKEY,JSON.stringify(CXS))}catch(e){}};
const cxDone=()=>{const d={};for(const k in CXS)if(CXS[k]&&CXS[k].s)d[k]=1;return d;};
const TSV='6.0.3',SQLV='1.17.0';

// ---- Workers. Each is written as a normal function and started from its source text. ----
function cxJsWorker(){
  const say=(t,a)=>postMessage({t,a});let lines=0,size=0,tabs=0,off=0;
  // The line of the reader's code an error comes from. off is what the wrapper around it adds, measured when the code starts.
  const lineOf=st=>{const m=/main\.js:(\d+)/.exec(st||'');return m?m[1]-off:0;},where=n=>{if(off&&n>0)say('line',n);};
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
  const out=t=>(...a)=>{if(lines>=1500||size>=60000){if(lines<1e9){lines=1e9;say('error','Too much output. The rest is hidden.');}return;}let s=a.map(x=>insp(x,0,[])).join(' ');if(tabs)s=s.replace(/^/gm,'  '.repeat(tabs));lines++;size+=s.length;say(t,s);};
  console.log=console.info=console.debug=console.dir=out('log');
  // console.table as a text table, and the small helpers people know from the browser console.
  console.table=v=>{if(!v||typeof v!=='object')return console.log(v);
    const rows=(v instanceof Map?[...v]:v instanceof Set?[...v].map((x,i)=>[i,x]):Object.entries(v)).slice(0,200),obj=x=>x&&typeof x==='object',cols=[...new Set(rows.flatMap(([,x])=>obj(x)?Object.keys(x):[]))].slice(0,20),val=rows.some(([,x])=>!obj(x));
    const t=[['',...cols,...(val?['value']:[])],...rows.map(([k,x])=>[String(k),...cols.map(c=>obj(x)&&c in x?insp(x[c],1,[]):''),...(val?[obj(x)?'':insp(x,1,[])]:[])])].map(l=>l.map(c=>c.length>40?c.slice(0,39)+'…':c));
    const w=t[0].map((_,i)=>Math.max(...t.map(l=>l[i].length))),line=l=>l.map((c,i)=>c.padEnd(w[i])).join(' │ ').trimEnd();
    console.log([line(t[0]),w.map(n=>'─'.repeat(n)).join('─┼─'),...t.slice(1).map(line)].join('\n'));};
  const cnt={},tms={};console.count=(k='default')=>console.log(k+': '+(cnt[k]=(cnt[k]||0)+1));console.countReset=(k='default')=>{cnt[k]=0;};
  console.time=(k='default')=>{tms[k]=performance.now();};console.timeEnd=console.timeLog=(k='default')=>{if(k in tms)console.log(k+': '+(performance.now()-tms[k]).toFixed(1)+' ms');};
  console.assert=(c,...a)=>{if(!c)console.error('Assertion failed'+(a.length?':':''),...a);};console.trace=(...a)=>console.log('Trace'+(a.length?':':''),...a);
  console.group=console.groupCollapsed=(...a)=>{console.log(...a);tabs++;};console.groupEnd=()=>{tabs=Math.max(0,tabs-1);};console.warn=out('warn');console.error=out('error');
  self.addEventListener('error',e=>{e.preventDefault();say('error',/^Uncaught/.test(e.message)?e.message:'Uncaught '+e.message);where(/main\.js/.test(e.filename)?e.lineno-off:lineOf(e.error&&e.error.stack));});
  self.addEventListener('unhandledrejection',e=>{e.preventDefault();const r=e.reason;say('error','Unhandled rejection: '+(r&&r.message!==undefined?r.message:insp(r,1,[])));where(lineOf(r&&r.stack));});
  // Count live timers, so the compiler can wait for them before it says the code has finished.
  const ST=setTimeout,CT=clearTimeout,SI=setInterval,CI=clearInterval,live=new Set();let mainDone=false,ended=false;
  // The short wait lets the browser report a rejected promise that nobody handled.
  const check=()=>{if(mainDone&&!ended&&!live.size){ended=true;ST(()=>{if(live.size)ended=false;else say('done');},25);}};
  self.setTimeout=(f,ms,...a)=>{const id=ST(()=>{live.delete(id);try{if(typeof f==='function')f(...a);}finally{ST(check,0);}},ms);live.add(id);return id;};
  self.clearTimeout=id=>{live.delete(id);CT(id);ST(check,0);};
  self.setInterval=(f,ms,...a)=>{const id=SI(f,ms,...a);live.add(id);return id;};
  self.clearInterval=id=>{live.delete(id);CI(id);ST(check,0);};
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
    if(e.data.free){
      // The online compiler: run the code as the body of an async function, so await works at the top level.
      const wrap=c=>new Function('return (async()=>{\n'+c+'\n})()\n//# sourceURL=main.js');
      try{await wrap('throw new Error()')();}catch(err){off=lineOf(err.stack)-1;}
      // prompt() reads the lines of the Input box, one for each call.
      const keys=String(e.data.stdin||'').split('\n');if(keys[keys.length-1]==='')keys.pop();
      self.prompt=(m='')=>{const v=keys.length?keys.shift():null;console.log(m+(m&&!/\s$/.test(m)?' ':'')+(v===null?'':v));if(v===null)say('noinput');return v;};
      self.alert=(m='')=>console.log(m);self.confirm=(m='')=>/^(y|yes|ok|true|1)$/i.test((self.prompt(m)||'').trim());
      let run;try{run=wrap(e.data.code);}
      catch(err){say('crash',(err&&err.name||'Error')+': '+(err&&err.message!==undefined?err.message:String(err)));return;}
      try{await run();}catch(err){say('error',err&&err.message!==undefined?'Uncaught '+(err.name||'Error')+': '+err.message:'Uncaught '+insp(err,1,[]));where(lineOf(err&&err.stack));if(/^(document|window|localStorage) is not defined/.test(err&&err.message))say('warn','There is no web page here, only JavaScript. Use console.log to show results.');}
      mainDone=true;ST(check,0);return;
    }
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
    const {id,code,types,prelude,map}=e.data;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    const files={'/prelude.d.ts':prelude,'/main.ts':code,'/check.ts':types};
    const text=f=>files[f]!=null?files[f]:libs[f.slice(1)];
    const host={
      getSourceFile(f,lang){if(files[f]!=null)return ts.createSourceFile(f,files[f],lang);const s=libs[f.slice(1)];if(s==null)return undefined;return parsed[f]||(parsed[f]=ts.createSourceFile(f,s,lang));},
      getDefaultLibFileName:()=>'/lib.es2022.d.ts',writeFile(){},getCurrentDirectory:()=>'/',getDirectories:()=>[],
      fileExists:f=>text(f)!=null,readFile:f=>text(f),getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'};
    const prog=ts.createProgram(['/prelude.d.ts','/main.ts','/check.ts'],{target:ts.ScriptTarget.ES2022,lib:['lib.es2022.d.ts'],strict:true,noEmit:true,types:[]},host);
    const ds=ts.getPreEmitDiagnostics(prog).map(d=>{const p=d.file&&d.start!=null?d.file.getLineAndCharacterOfPosition(d.start):null;return {f:d.file?d.file.fileName:'',line:p?p.line+1:0,col:p?p.character+1:0,code:d.code,m:ts.flattenDiagnosticMessageText(d.messageText,'\n')};});
    const o=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,sourceMap:!!map}}),js=o.outputText.replace(/\/\/# sourceMappingURL=.*\s*$/,'');
    // Which line of the TypeScript each line of the JavaScript comes from, read from the source map.
    const from=[];if(map&&o.sourceMapText){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let src=0;
      for(const l of JSON.parse(o.sourceMapText).mappings.split(';')){let first=0;for(const seg of l.split(',')){const v=[];let x=0,sh=0;for(const c of seg){const b=A.indexOf(c);x+=(b&31)*2**sh;if(b&32)sh+=5;else{v.push(x%2?-(x-1)/2:x/2);x=0;sh=0;}}if(v.length>3){src+=v[2];first=first||src+1;}}from.push(first);}}
    postMessage({id,ds,js,from});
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
      db.exec(setup);
    }catch(err){db.close();postMessage({id,err:'The sample data failed to load: '+String(err&&err.message||err)});return;}
    let cols=[],rows=[];const sets=[];
    try{
      for(const st of db.iterateStatements(sql)){const c=st.getColumnNames(),r=[];while(st.step())r.push(st.get());if(c.length){cols=c;rows=r;sets.push({cols:c,rows:r});}else sets.push({changes:db.getRowsModified()});}
      postMessage({id,cols,rows,sets});
    }catch(err){postMessage({id,err:String(err&&err.message||err),sets});}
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
const CXTS=cxRpc('ts',cxTsWorker),CXSQL=cxRpc('sql',cxSqlWorker),CXJV=cxRpc('java',jvCompileWorker);
const CX_PRELUDE=`type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
declare var console: { log(...a: any[]): void; info(...a: any[]): void; warn(...a: any[]): void; error(...a: any[]): void; table(...a: any[]): void; [k: string]: (...a: any[]) => any };
declare var performance: { now(): number };
declare function prompt(message?: string): string | null;
declare function alert(message?: any): void;
declare function confirm(message?: string): boolean;
declare function fetch(url: string, init?: any): Promise<any>;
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
// Browsers don't say where a syntax error is when code comes from new Function. They do for a worker's own file, so a second
// worker only reads the code: it's inside a function that is never called.
function cxSyntaxLine(code,cb){
  const u=URL.createObjectURL(new Blob(['(async()=>{\n'+code+'\n});postMessage(0)'],{type:'text/javascript'})),w=new Worker(u);let over=false;
  const end=n=>{if(over)return;over=true;clearTimeout(tm);w.terminate();URL.revokeObjectURL(u);cb(n);},tm=setTimeout(()=>end(0),1500),max=code.split('\n').length;
  w.onmessage=()=>end(0);w.onerror=e=>{e.preventDefault();end(e.lineno>1?Math.min(e.lineno-1,max):0);};
}
// The online compiler's JavaScript run. on(type, data) gets log, warn, error, crash and end.
function cxRunFree(code,stdin,on){
  const w=new Worker(cxSrc('js',cxJsWorker));let over=false;
  const end=why=>{if(over)return;over=true;clearTimeout(tm);w.terminate();on('end',why);};
  const tm=setTimeout(()=>end('timeout'),10000);
  w.onmessage=e=>{const d=e.data;if(over)return;if(d.t==='done')end('done');else if(d.t==='crash'){on('crash',d.a);cxSyntaxLine(code,n=>{if(n)on('line',n);end('crash');});}else on(d.t,d.a);};
  w.onerror=e=>{e.preventDefault();if(!over){on('crash',e.message||'Error');end('crash');}};
  w.postMessage({free:true,code,stdin});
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
def _cx_cut():
    for n in globals().get("_cx_nodes", []):
        for k in ("next", "left", "right"):
            if hasattr(n, k):
                setattr(n, k, None)
    if "_cx_nodes" in globals():
        _cx_nodes.clear()
def _cx_t(_cx_f):
    try:
        _cx_f()
        _cx_res.append([True, ""])
    except AssertionError as _cx_e:
        _cx_res.append([False, "Assertion failed" + (": " + str(_cx_e) if str(_cx_e) else "")])
    except Exception as _cx_e:
        _cx_res.append([False, type(_cx_e).__name__ + ": " + str(_cx_e)])
`+tests.map((t,i)=>`def _cx_f${i}():\n${ind(t.c)}\n_cx_t(_cx_f${i})\n`).join('')+`_cx_cut()\nprint("\\x01CXRES" + _cx_json.dumps(_cx_res))\n`;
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
function codeRoute(h){if(h==='practice')return{ide:true};if(h==='practice-problems')return{hub:true};if(h==='dsa-problem-list')return{list:true};const p=prFind(h);return p?{p}:null;}
const codeHTML=r=>r.ide?compilerHTML({H,esc}):r.hub?codeHubHTML({H,esc},cxDone()):r.list?dsaListHTML({H,esc},cxDone(),M):codePageHTML({H,esc},r.p,M);
const codeTitle=r=>r.ide?PR_IDE_TITLE:r.hub?PR_HUB_TITLE:r.list?PR_LIST_TITLE:prTitle(r.p);
function mountCode(r){if(r.ide)mountCompiler();else if(r.hub)mountHub();else if(r.list)mountList();else mountProblem(r.p);}
function mountList(){const c=$('.cx-count');if(!c)return;const d=cxDone(),ids=PR_PATTERNS.flatMap(r=>r[3]),n=ids.filter(id=>d[id]).length;c.textContent=n?`You've solved ${n} of ${ids.length}.`:'';}
const IDE_FILE={js:'main.js',ts:'main.ts',py:'main.py',java:'Main.java',sql:'query.sql'};
function mountCompiler(){
  const box=$('#ide');if(!box)return;
  if(CXSTOP){CXSTOP();CXSTOP=null;}
  const st=CXS.__ide||(CXS.__ide={lang:'js',c:{}});st.i=st.i||{};
  const want={javascript:'js',typescript:'ts',python:'py'}[new URLSearchParams(location.search).get('lang')]||new URLSearchParams(location.search).get('lang');
  let lang=IDE_EX[want]?want:IDE_EX[st.lang]?st.lang:'js';
  const mac=/Mac|iPhone|iPad/.test(navigator.platform||''),KEY=(mac?'⌘':'Ctrl')+'+Enter';
  box.querySelector('.ide-tools').innerHTML=`<label class="ide-ex"><span class="vh">Load an example</span><select></select></label><button class="btn" data-a="copy">Copy</button><button class="btn" data-a="save">Download</button><button class="btn" data-a="reset">Reset</button>`;
  box.querySelector('.ide-main').innerHTML=`<div class="pg cxg ide-g"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name"></span><span class="ide-back" role="status"></span><button class="btn pri" data-a="run">Run</button></div>
  <textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code"></textarea>
  <div class="ide-in" hidden><label for="ide-in">Input <span>One line for each time the code asks.</span></label><textarea id="ide-in" rows="3" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea></div></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch"><span>Output</span><span class="cx-sum" role="status"></span><button class="ide-cp" data-a="cout" hidden>Copy</button></div><div class="cx-tab"></div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output"></pre></div></div></div>`;
  const q=s=>box.querySelector(s),ta=q('.pg-ed>textarea'),log=q('.pg-log'),tab=q('.cx-tab'),sum=q('.cx-sum'),name=q('.pg-name'),inp=q('#ide-in'),inBox=q('.ide-in'),back=q('.ide-back'),ex=q('.ide-ex select');
  const bRun=q('[data-a=run]'),tabs=q('.ide-l'),db=q('.ide-db'),bOut=q('[data-a=cout]'),ed=codeEditor(ta,lang),start=()=>IDE_EX[lang][0][1];
  const idle=()=>{log.textContent=`Press Run, or ${KEY}, to run your code.`;log.dataset.fresh=1;tab.innerHTML='';sum.textContent='';bOut.hidden=true;};
  // The Input box appears when the code reads input, and stays while there is something in it.
  const asks=()=>{const c=ta.value.replace(lang==='py'?/#.*/g:/\/\/.*/g,'');inBox.hidden=lang==='sql'||!(inp.value||(lang==='py'?/\binput\s*\(|\bsys\.stdin\b/:lang==='java'?/\bSystem\s*\.\s*in\b/:/\b(prompt|confirm)\s*\(/).test(c));};
  const keep=()=>{st.c[lang]=ta.value;st.i[lang]=inp.value;cxSave();};
  const show=()=>{
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
    name.textContent=IDE_FILE[lang];inp.value=st.i[lang]||'';ed.lang(lang);ta.value=st.c[lang]!=null?st.c[lang]:start();ta.scrollTop=ta.scrollLeft=0;ta.setAttribute('aria-label','Your '+PR_LANG[lang]+' code');
    ex.innerHTML='<option value="">Examples</option>'+IDE_EX[lang].map(([n],i)=>`<option value="${i}">${esc(n)}</option>`).join('');back.innerHTML='';
    box.querySelectorAll('.ide-about [data-for]').forEach(e=>{e.hidden=e.dataset.for!==lang;});
    db.hidden=lang!=='sql';asks();edKeys(ta,lang,()=>{if(!busy)run();});idle();
  };
  let deb=0;const typed=()=>{asks();clearTimeout(deb);deb=setTimeout(keep,400);};ta.addEventListener('input',typed);inp.addEventListener('input',typed);
  inp.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!busy)run();}};
  // Loads other code. What was there can come back with the button, or with undo.
  const load=(code,input)=>{const old=[ta.value,inp.value],own=!IDE_EX[lang].some(e=>e[1]===old[0])&&old[0].trim();
    edReplaceAll(ta,code);inp.value=input||'';asks();keep();idle();back.innerHTML='';
    if(own){back.innerHTML='<button class="lk">Bring my code back</button>';back.firstChild.onclick=()=>{edReplaceAll(ta,old[0]);inp.value=old[1];asks();keep();back.innerHTML='';};}};
  let busy=null,bad=false,marks=[];
  const put=(t,c)=>{if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}const s=document.createElement('span');if(c)s.className='pgl '+c;s.textContent=t+'\n';log.append(s);log.scrollTop=log.scrollHeight;if(c==='error')bad=true;};
  const raw=t=>{if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}log.append(t);log.scrollTop=log.scrollHeight;};
  const status=t=>{log.textContent=t;log.dataset.fresh=1;};
  const line=n=>{if(n>0&&!marks.includes(n)){marks.push(n);put('at line '+n,'error');}};
  const finish=(note,ms)=>{busy=null;CXSTOP=null;bRun.textContent='Run';bRun.classList.remove('stop');tabs.querySelectorAll('button').forEach(b=>b.disabled=false);ex.disabled=false;
    if(log.dataset.fresh&&/^(Running|Checking)/.test(log.textContent))log.textContent='';
    if(!log.textContent&&!tab.innerHTML)status('The code finished without printing anything.');
    note=note||(bad?'Error':'');sum.textContent=note||(ms!=null?'Finished in '+(ms<1000?ms+' ms':(ms/1000).toFixed(1)+' s'):'');sum.className='cx-sum'+(note?' bad':'');
    bOut.hidden=!!log.dataset.fresh&&!tab.innerHTML;if(marks.length)ed.mark(marks);};
  const MORE='The code asked for more input than there is. Add a line to the Input box below your code.';
  const need=()=>{inBox.hidden=false;put(MORE,'warn');};
  const run=async(code=ta.value)=>{
    if(busy){busy();return;}
    keep();ed.mark([]);tab.innerHTML='';sum.textContent='';bOut.hidden=true;bad=false;marks=[];status('Running…');
    bRun.textContent='Stop';bRun.classList.add('stop');tabs.querySelectorAll('button').forEach(b=>b.disabled=true);ex.disabled=true;
    let stopped=false;const t0=performance.now(),stdin=inp.value;
    busy=()=>{stopped=true;if(CXSTOP)CXSTOP();else{CXTS.stop();CXSQL.stop();put('Stopped.','error');finish('Stopped');}};
    if(lang==='js'||lang==='ts'){
      let js=code,from=null;const tsErr=[];
      if(lang==='ts'){
        status(CXTS.loaded?'Checking types…':'Loading the TypeScript compiler. This happens once per visit and downloads about 2 MB.');
        const r=await CXTS.call({code,types:'',prelude:CX_PRELUDE,map:true});if(stopped)return;
        if(r.fail){status('The TypeScript compiler could not be loaded. Check your connection and try again.');console.error(r.fail);finish('Not run');return;}
        CXTS.loaded=true;log.textContent='';delete log.dataset.fresh;
        const ds=r.ds.filter(d=>d.f==='/main.ts'&&d.code!==1375&&d.code!==1378);
        ds.forEach(d=>{put(`Type error, line ${d.line}:${d.col}  ${d.m}`,'warn');tsErr.push(d.line);});
        if(ds.length)put(`${ds.length} type error${ds.length>1?'s':''}. The code runs anyway, as it would after tsc with errors.`,'warn');
        js=r.js;from=r.from;
      }
      const t1=performance.now();let asked=false;
      CXSTOP=cxRunFree(js,stdin,(t,a)=>{
        if(!box.isConnected)return;
        if(t==='log'||t==='warn'||t==='error')put(a,t==='log'?'':t);
        else if(t==='line')line(from?from[a-1]:a);
        else if(t==='noinput'){if(!asked){asked=true;need();}}
        else if(t==='crash')put(a,'error');
        else if(t==='end'){if(a==='timeout')put('Stopped after 10 seconds. A loop or a timer may still be running.','error');if(a==='stopped')put('Stopped.','error');marks.push(...tsErr);finish(a==='done'?(bad?'Error':tsErr.length?'Type error':''):a==='crash'?'Error':'Stopped',Math.round(performance.now()-t1));}
      });
    }else if(lang==='java'){
      let t2=0,asked=false;
      CXSTOP=jvRunFree(code,stdin,(t,a)=>{
        if(!box.isConnected)return;
        if(t==='status')status(a);
        else if(t==='go'){status('Running…');t2=performance.now();}
        else if(t==='log')raw(a);
        else if(t==='error'){if(log.textContent&&!log.dataset.fresh&&!log.textContent.endsWith('\n'))raw('\n');put(a.replace(/\n$/,''),'error');}
        else if(t==='diag'){put((a.line?'Line '+a.line+': ':'')+a.m,'error');if(a.line)marks.push(a.line);}
        else if(t==='hint')put(a,'warn');
        else if(t==='noinput'){if(!asked){asked=true;need();}}
        else if(t==='end'){if(a==='timeout')put('Stopped after 10 seconds. Look for a loop that never ends.','error');if(a==='stopped')put('Stopped.','error');
          finish(a==='done'?'':a==='fail'?'Not run':a==='compile'||a==='failed'?'Error':'Stopped',t2?Math.round(performance.now()-t2):null);}
      });
    }else if(lang==='py'){
      if(PYRUN){pyStop();PYRUN({t:'done'});}
      const p=pyWorker();let over=false,timer=0,t2=0,err='';
      const end=why=>{if(over)return;over=true;clearTimeout(timer);PYRUN=null;
        if(why==='fail')status('Python could not be loaded. Check your connection and try again.');
        if(why==='timeout')put('\nStopped after 20 seconds. Look for a loop that never ends.','error');
        if(why==='stopped')put('\nStopped.','error');
        const at=[...err.matchAll(/File "main\.py", line (\d+)/g)].pop();if(at)marks=[+at[1]];
        finish(why==='done'?'':why==='fail'?'Not run':'Stopped',why==='done'&&t2?Math.round(performance.now()-t2):null);};
      const go=()=>{status('Running…');p.w.postMessage({code,stdin});};
      PYRUN=d=>{if(over||!box.isConnected)return;
        if(d.t==='ready')go();else if(d.t==='log')raw(d.a);
        else if(d.t==='pkg')status(d.a+'…');
        else if(d.t==='go'){if(log.dataset.fresh)status('Running…');t2=performance.now();timer=setTimeout(()=>{pyStop();end('timeout');},20000);}
        else if(d.t==='error'){err+=d.a;if(log.textContent&&!log.dataset.fresh&&!log.textContent.endsWith('\n'))raw('\n');put(d.a.replace(/\n$/,''),'error');}
        else if(d.t==='noinput')need();
        else if(d.t==='done')end('done');else if(d.t==='fail'){pyStop();end('fail');}};
      CXSTOP=()=>{pyStop();end('stopped');};
      if(p.ready)go();else status('Loading Python. This happens once per visit and downloads about 6 MB.');
    }else{
      if(!CXSQL.loaded)status('Loading SQLite. This happens once per visit and downloads about 1 MB.');
      let tm=0;const slow=()=>{if(busy)busy();};tm=setTimeout(slow,CXSQL.loaded?15000:60000);
      const r=await CXSQL.call({setup:PR_SAMPLE_DB,sql:code});clearTimeout(tm);if(stopped)return;
      if(r.fail){status('SQLite could not be loaded. Check your connection and try again.');console.error(r.fail);finish('Not run');return;}
      CXSQL.loaded=true;log.textContent='';delete log.dataset.fresh;
      const sets=r.sets||[];let html='';
      sets.forEach((x,i)=>{if(x.cols){const n=x.rows.length;html+=`<p class="cx-note">${sets.length>1?'Result '+(i+1)+': ':''}${n} row${n===1?'':'s'}</p>`+cxTable(x,200);}});
      tab.innerHTML=html;
      const changed=sets.filter(x=>x.changes!=null).length;
      if(changed&&!html&&!r.err)put(`Done. ${changed} statement${changed>1?'s':''} ran without returning rows. Add a SELECT to see the data.`,'');
      // SQLite names the word it stumbled over. When that word is in the code once, its line can be shown.
      if(r.err){put(r.err,'error');const w=/near "([^"]+)"|no such (?:column|table|function): ([\w.]+)/.exec(r.err),k=w&&(w[1]||w[2]);
        if(k){const L=code.split('\n').map((l,i)=>[l.replace(/--.*/,''),i+1]).filter(([l])=>l.toLowerCase().includes(k.toLowerCase()));if(L.length===1&&code===ta.value)line(L[0][1]);}}
      if(!sets.length&&!r.err)put('There was no SQL to run.','');
      finish(r.err?'Error':'',Math.round(performance.now()-t0));
    }
  };
  bRun.onclick=()=>run();
  const said=(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(()=>{b.textContent=o;},1500);};
  const copy=async(b,t)=>{try{await navigator.clipboard.writeText(t);said(b,'Copied');}catch(e){said(b,'Not copied');}};
  q('[data-a=copy]').onclick=e=>copy(e.currentTarget,ta.value);
  bOut.onclick=e=>copy(e.currentTarget,([...tab.querySelectorAll('table')].map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.textContent).join('\t')).join('\n')).join('\n\n')+'\n'+(log.dataset.fresh?'':log.textContent)).trim());
  q('[data-a=save]').onclick=e=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ta.value],{type:'text/plain'}));a.download=IDE_FILE[lang];document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);};
  q('[data-a=reset]').onclick=()=>{if(!busy&&(ta.value!==start()||inp.value))load(start(),'');};
  ex.onchange=()=>{const e=IDE_EX[lang][ex.value];ex.value='';if(e&&!busy)load(e[1],e[2]);};
  tabs.onclick=e=>{const b=e.target.closest('button');if(!b||busy||b.dataset.lang===lang)return;clearTimeout(deb);keep();lang=b.dataset.lang;st.lang=lang;cxSave();show();};
  db.onclick=e=>{const b=e.target.closest('[data-table]');if(!b||busy)return;run('SELECT * FROM '+b.dataset.table+';');q('.pg-out').scrollIntoView({block:'nearest',behavior:RM()?'auto':'smooth'});};
  show();
}
function mountHub(){
  const f=$('.cx-f'),c=$('.cx-count');if(!f)return;
  const show=lang=>{let n=0;document.querySelectorAll('.cx-list li').forEach(li=>{const on=!lang||li.dataset.lang.split(' ').includes(lang);li.hidden=!on;if(on)n++;});document.querySelectorAll('.cx-g').forEach(g=>{g.hidden=![...g.querySelectorAll('li')].some(li=>!li.hidden);});
    const d=cxDone(),solved=PROBS.filter(p=>d[p.id]&&(!lang||prHas(p,lang))).length;c.textContent=solved?`You've solved ${solved} of ${n}.`:'';};
  f.onclick=e=>{const b=e.target.closest('button');if(!b)return;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.lang);};
  show('');
}
let CXSTOP=null;
// po is the problem as it's written. p is the same problem in the chosen language, and ck is where that language's code is saved.
function mountProblem(po){
  const host=$('#cx-ed');if(!host)return;
  if(CXSTOP){CXSTOP();CXSTOP=null;}
  const st=CXS[po.id]||(CXS[po.id]={});
  const want=st.l||(typeof CXS.__lang==='string'?CXS.__lang:''),two=!!po.alt,java=!!po.jv&&want==='java',other=two&&want===po.alt.lang,p=java?Object.assign({},po,jvLang(po)):other?Object.assign({},po,po.alt):po,ck=java?'c3':other?'c2':'c';
  document.querySelectorAll('.cx-sol [data-nojava]').forEach(e=>{e.hidden=java;});
  document.querySelectorAll('.cx-sol [data-sl]').forEach(e=>{e.hidden=e.dataset.sl!==p.lang;});
  const lock=$('.cx-sol'),lockNote=$('.cx-lock');
  // The solution opens after the first Submit. Before that, opening it shows a short note instead.
  const solb=lock&&lock.querySelector('.cx-solb');
  const gate=()=>{if(!lock)return;lockNote.hidden=!!st.a;solb.hidden=!st.a;};
  if(lock){gate();lock.addEventListener('toggle',gate);}
  host.innerHTML=`${two?`<div class="pl-tabs cx-l" role="group" aria-label="Language">${prLangs(po).map(l=>`<button data-l="${l}" aria-pressed="${l===p.lang}">${PR_LANG[l]}</button>`).join('')}</div>`:''}<div class="pg cxg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">${PR_EXT[p.lang]}</span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn" data-a="run">Run</button><button class="btn pri" data-a="submit">Submit</button></div>
  <textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code"></textarea></div>
  <div class="pg-out"><div class="pg-con"><div class="pg-ch">Output<span class="cx-sum" role="status"></span></div><ol class="cx-res" aria-label="Test results"></ol><div class="cx-tab"></div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output">Press Run to try the examples, or Submit to run every test.${navigator.platform&&/Mac/.test(navigator.platform)?' ⌘':' Ctrl'}+Enter runs.</pre></div></div></div>`;
  const ta=host.querySelector('textarea'),log=host.querySelector('.pg-log'),res=host.querySelector('.cx-res'),sum=host.querySelector('.cx-sum'),tab=host.querySelector('.cx-tab');
  const bRun=host.querySelector('[data-a=run]'),bSub=host.querySelector('[data-a=submit]'),bReset=host.querySelector('[data-a=reset]');
  const ed=codeEditor(ta,p.lang);ta.value=st[ck]!=null?st[ck]:p.start;const fit=()=>{ta.rows=Math.max(12,Math.min(30,ta.value.split('\n').length+2));};fit();
  let deb=0;ta.addEventListener('input',()=>{fit();clearTimeout(deb);deb=setTimeout(()=>{st[ck]=ta.value;cxSave();},400);});
  let busy=null,mode='';
  if(two)host.querySelector('.cx-l').onclick=e=>{const b=e.target.closest('button');if(!b||busy||b.dataset.l===p.lang)return;clearTimeout(deb);st[ck]=ta.value;st.l=CXS.__lang=b.dataset.l;cxSave();mountProblem(po);host.querySelector('.cx-l [aria-pressed=true]').focus({preventScroll:true});};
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
    if(mode==='submit'&&ok===total&&total)put(`Solved. ${PROBS.indexOf(po)<PROBS.length-1?'Try the next problem below, or compare your code with the solution.':'Compare your code with the solution.'}`,'');
    if(!log.textContent)log.textContent=crashed||p.lang==='sql'?'':'The code finished without printing anything.';
    st[ck]=ta.value;cxSave();
  };
  const run=async m=>{
    if(busy){busy();return;}
    mode=m;const all=m==='submit';res.innerHTML='';tab.innerHTML='';sum.textContent='';sum.className='cx-sum';status('Running…');
    bRun.disabled=bSub.disabled=true;(all?bSub:bRun).disabled=false;(all?bSub:bRun).textContent='Stop';
    const code=ta.value;st[ck]=code;cxSave();
    const results=[],marks=[];let stopped=false;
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
    }else if(java){
      let names=[];
      CXSTOP=jvCheck(po,code,all,(t,a)=>{
        if(!host.isConnected)return;
        if(t==='status')status(a);
        else if(t==='go')status('Running…');
        else if(t==='tests')names=a;
        else if(t==='log'){if(log.dataset.fresh){log.textContent='';delete log.dataset.fresh;}log.append(a);}
        else if(t==='error')put(a.replace(/\n$/,''),'error');
        else if(t==='diag'){put((a.line?'Line '+a.line+': ':'')+a.m,'error');if(a.line)marks.push(a.line);}
        else if(t==='hint')put(a,'warn');
        else if(t==='test'){results.push({ok:a.ok});row(names[a.i],a.ok,a.m);}
        else if(t==='end'){if(a==='timeout')put('Stopped: the code took too long. Look for a loop that never ends, or a way with fewer steps.','error');if(a==='stopped')put('Stopped.','error');
          if(a!=='fail')for(let i=results.length;i<names.length;i++){results.push({ok:false});row(names[i],false,a==='compile'?'Your code did not run':'Did not finish');}ed.mark(marks);finish(results,a!=='done');}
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
  // Loads one of the solutions, to run it, change it or see where it's too slow. Ctrl+Z brings the reader's code back.
  if(lock)lock.onclick=e=>{const b=e.target.closest('[data-way]');if(!b||busy)return;const w=po.ways[+b.dataset.way];edReplaceAll(ta,java||w.main?p.sol:w[p.lang]);host.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'});status('The solution is in the editor. Press Submit to run every test on it, or Ctrl+Z to get your code back.');};
  bReset.onclick=()=>{if(!busy&&ta.value!==p.start)edReplaceAll(ta,p.start);};   // Ctrl+Z brings the code back
  edKeys(ta,p.lang,sub=>{if(!busy)run(sub?'submit':'run');});
}

// Playing animations (pfilm.js): a film with Play/Pause and a scrubber. It starts by itself
// the first time it scrolls into view, unless the reader prefers reduced motion.
function pfMount(el,id){
  const F=PFILM[id],P=F.phases();let dur=0;P.forEach(p=>{p.s=dur;dur+=p.d;});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fmt=t=>{const s=Math.round(t/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  el.innerHTML=`<p class="viz-t">${esc(F.title)}</p><p class="viz-s">${esc(F.sub)}</p><div class="pv-stage"><svg viewBox="0 0 ${F.w} ${F.h}" role="img" aria-label="${esc(F.title)}"></svg></div><p class="step-note pv-cap"></p><div class="pf-bar"><button class="btn pri" data-a="play">Play</button><input type="range" min="0" max="${dur}" step="10" value="0" aria-label="Animation position"><span class="cnt"></span></div>${pfSteps(esc,id)}`;
  const g=d3.select(el).select('svg').append('g').attr('font-family','"JetBrains Mono",ui-monospace,monospace');
  const draw=F.build(g),cap=el.querySelector('.pv-cap'),btn=el.querySelector('[data-a=play]'),rng=el.querySelector('input'),cnt=el.querySelector('.cnt');
  let cur=0,raf=0,from=0,lastCap='';
  const at=t=>{cur=t;const S=F.init();let c=P[0].c;for(const ph of P){if(ph.s>t)break;ph.f(S,Math.min(1,(t-ph.s)/ph.d));c=ph.c;}draw(S);if(c!==lastCap){cap.textContent=c;lastCap=c;}rng.value=t;cnt.textContent=fmt(t)+' / '+fmt(dur);};
  const label=()=>{btn.textContent=raf?'Pause':cur>=dur?'Play again':'Play';};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;label();};
  const loop=now=>{if(!el.isConnected){stop();return;}const t=Math.min(dur,now-from);at(t);if(t>=dur){raf=0;label();return;}raf=requestAnimationFrame(loop);};
  const play=()=>{if(cur>=dur)cur=0;from=performance.now()-cur;raf=requestAnimationFrame(loop);label();};
  btn.onclick=()=>raf?stop():play();
  rng.oninput=()=>{stop();at(+rng.value);label();};
  at(reduce?dur:0);label();
  if(!reduce&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(!raf&&cur===0)play();}},{threshold:.5});io.observe(el.querySelector('svg'));}
}
for(const id in PFILM)VIZ['pv-'+id]=el=>pfMount(el,id);
