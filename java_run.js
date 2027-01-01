// Java in the browser. javac and TeaVM (javac/, see javac/README.md) turn the code into WebAssembly in one worker, and a second worker
// runs it, so an endless loop can be stopped without loading the compiler again. Nothing is sent to a server.
// javac/lib.txt has small Java classes that go with the program: the Scanner and StringJoiner that TeaVM lacks, System.in, and the test kit.
const JVV='__JAVA_V__',JV_BASE=()=>new URL((PATHMODE?BASE:'')+'javac/',document.baseURI).href;
function jvCompileWorker(){
  let C=null,ready=null,diags=[],base='',v='',lib={};
  // The files stay in the browser's own cache storage, so the next visit doesn't download them again.
  const get=async n=>{const u=base+n+'?v='+v;let c=null;try{c=await caches.open('java-'+v);const h=await c.match(u);if(h)return h;}catch(e){c=null;}
    const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status+' for '+n);if(c)try{await c.put(u,r.clone());for(const k of await caches.keys())if(/^java-/.test(k)&&k!=='java-'+v)caches.delete(k);}catch(e){}return r;};
  const bytes=async n=>new Int8Array(await(await get(n)).arrayBuffer());
  const init=()=>ready||(ready=(async()=>{
    const [{load},z,sdk,run,txt]=await Promise.all([import(base+'runtime.js?v='+v),get('compiler.wasm.gz'),bytes('compile-classlib-teavm.bin'),bytes('runtime-classlib-teavm.bin'),get('lib.txt').then(r=>r.text())]);
    let w=await z.arrayBuffer();const h=new Uint8Array(w,0,2);if(h[0]===31&&h[1]===139)w=await new Response(new Blob([w]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    lib=Object.fromEntries(txt.split(/^\/\/\/\/ /m).slice(1).map(s=>{const i=s.indexOf('\n');return[s.slice(0,i).trim(),s.slice(i+1)];}));
    let t;try{t=await load(new Int8Array(w));}catch(e){throw new Error(e instanceof WebAssembly.CompileError||e instanceof WebAssembly.LinkError?'old: '+e.message:String(e&&e.message||e));}
    C=t.exports.createCompiler();C.setSdk(sdk);C.setTeaVMClasslib(run);
    C.onDiagnostic(d=>diags.push({f:d.fileName||'',line:d.lineNumber||0,sev:d.severity,m:String(d.message||'')}));})());
  onmessage=async e=>{
    const {id,files,need,main}=e.data;base=e.data.base;v=e.data.v;
    try{await init();}catch(err){ready=null;postMessage({id,fail:String(err&&err.message||err)});return;}
    diags=[];
    try{
      C.clearSourceFiles();for(const k of need)C.addSourceFile(k,lib[k]);for(const k in files)C.addSourceFile(k,files[k]);
      const ok=C.compile()&&await C.generateWebAssembly({outputName:'app',mainClass:main,assertionsRemoved:true});
      if(!ok){postMessage({id,ds:diags});return;}
      postMessage({id,ds:diags,wasm:C.getWebAssemblyOutputFile('app.wasm').slice()});
    }catch(err){ready=null;C=null;postMessage({id,ds:diags,err:err instanceof RangeError?'The code is nested too deep for the compiler.':String(err&&err.message||err)});}
  };
}
function jvRunWorker(){
  const say=(t,a)=>postMessage({t,a});let lines=0,size=0,full=false,main=false,ended=false;
  // Output comes one character at a time. Lines that start with \x01 are for the page: N asks for more input, X is an error that ended main,
  // M says main has finished, and T is a test result.
  const port=t=>{let b=[],n=0;const text=()=>{let s='';for(let i=0;i<n;i+=8192)s+=String.fromCharCode.apply(null,b.slice(i,i+8192));b=[];n=0;return s;};
    const out=s=>{if(full||!s)return;lines++;size+=s.length;if(lines>1500||size>60000){full=true;say('error','Too much output. The rest is hidden.\n');return;}say(t,s);};
    return{put(c){b[n++]=c;if(c===10||n>60000&&b[0]!==1){const s=text(),i=s.indexOf('\x01');if(i<0){if(!/^\tat java\.lang\.Throwable\$FakeClass/.test(s))out(s);return;}
        out(s.slice(0,i));const k=s[i+1],r=s.slice(i+2,-1);if(k==='M')main=true;else if(k==='N')say('noinput');else if(k==='X')say('failed');else if(k==='T')say('test',JSON.parse(r));}},
      flush(){if(n)out(text());}};};
  const O=port('log'),E=port('error');
  // A program ends when main has returned and no thread is waiting for a timer. If main hasn't returned by then, it waits for something that never comes.
  const ST=setTimeout,CT=clearTimeout,live=new Set();
  self.setTimeout=(f,ms,...a)=>{const id=ST(()=>{try{f(...a);}catch(e){stop(e);}finally{live.delete(id);check();}},ms);live.add(id);return id;};self.clearTimeout=id=>{live.delete(id);CT(id);};
  const end=()=>{if(ended)return;ended=true;O.flush();E.flush();say('done');};
  const check=()=>{if(!live.size&&!ended)ST(()=>{if(live.size||ended)return;if(!main){O.flush();E.flush();say('error','The program stopped: a thread waits for something that never happens.\n');say('failed');}end();},15);};
  const stop=e=>{if(ended)return;O.flush();E.flush();
    if(e&&/^TeaVMExitError/.test(e.name||e.constructor&&e.constructor.name||'')||/terminated with exit code/.test(e&&e.message)){const n=+(/exit code (-?\d+)/.exec(e.message)||[])[1];if(n)say('error','The program ended with exit code '+n+'.\n');main=true;end();return;}
    say('error',e instanceof RangeError?'Exception in thread "main" java.lang.StackOverflowError: the calls nest too deep. Look for recursion that never ends. The browser allows about 5,000 to 8,000 nested calls, which is fewer than Java on a computer.\n':'The program stopped: '+String(e&&e.message||e)+'\n');
    say('failed',e instanceof RangeError?'deep':'');main=true;end();};
  onmessage=async e=>{
    const {base,v,wasm,args}=e.data;
    try{const {load}=await import(base+'runtime.js?v='+v),t=await load(wasm,{installImports(i){i.teavmConsole.putcharStdout=O.put;i.teavmConsole.putcharStderr=E.put;}});
      say('go');const r=t.exports.main(args);if(r&&r.then)await r;check();}
    catch(err){stop(err);}
  };
}
// The code with every comment and text replaced by spaces, so that the searches below see only real code.
const jvMask=c=>c.replace(/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/g,m=>m.replace(/[^\n]/g,' '));
const JV_OWN={Scanner:['ir/Scanner.java','ir/InputMismatchException.java','ir/In.java'],InputMismatchException:['ir/InputMismatchException.java'],StringJoiner:['ir/StringJoiner.java']};
// Points the classes of javac/lib.txt at their own package. Line numbers stay as they are.
function jvLink(code){
  const need=new Set(['ir/In.java']);let m=jvMask(code);const edits=[];
  for(const x of m.matchAll(/\bjava\s*\.\s*util\s*\.\s*(Scanner|StringJoiner|InputMismatchException)\b/g)){edits.push([x.index,x[0].length,'ir.'+x[1]]);JV_OWN[x[1]].forEach(f=>need.add(f));}
  for(const x of m.matchAll(/\bSystem\s*\.\s*in\b/g))edits.push([x.index,x[0].length,'ir.In.in']);
  const star=/\bimport\s+java\s*\.\s*util\s*\.\s*\*\s*;/.exec(m);
  if(star){let add='';for(const k in JV_OWN)if(new RegExp('(?<![\\w.])'+k+'\\b').test(m)&&!new RegExp('\\b(class|record|interface|enum)\\s+'+k+'\\b').test(m)&&!new RegExp('import\\s+[\\w.]+\\.'+k+'\\s*;').test(m)){add+='import ir.'+k+';';JV_OWN[k].forEach(f=>need.add(f));}
    if(add)edits.push([star.index+star[0].length,0,add]);}
  edits.sort((a,b)=>b[0]-a[0]).forEach(([i,n,t])=>{code=code.slice(0,i)+t+code.slice(i+n);});
  return{code,need:[...need],m};
}
// The package, the class with main, and the name the file must have.
function jvShape(m){
  const pkg=(/^\s*package\s+([\w.]+)\s*;/.exec(m)||[])[1]||'',top=[];let depth=0,last=0;
  for(const x of m.matchAll(/[{}]|\b(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/g)){if(x[0]==='{')depth++;else if(x[0]==='}')depth--;else if(!depth)top.push({n:x[1],at:x.index,pub:/\bpublic\b/.test(m.slice(last,x.index).split(/[;}]/).pop())});if(!depth)last=x.index+x[0].length;}
  const k=/\bstatic\s+(?:final\s+)?void\s+main\s*\(\s*(?:final\s+)?String\b/.exec(m),own=k&&[...top].reverse().find(t=>t.at<k.index),pub=top.find(t=>t.pub);
  return{pkg,top,main:own&&own.n,file:(pkg?pkg.replace(/\./g,'/')+'/':'')+((pub||own||top[0]||{}).n||'Main')+'.java'};
}
const JV_MISS='This class isn’t in the browser’s Java. The common parts of java.lang, java.util, java.util.function, java.util.stream, java.time and java.math are there. Thread pools, locks, files and the network aren’t.';
// Compiles files and runs them. on(type, data) gets status, go, log, error, diag, test, noinput, failed and end.
function jvRun({files,need,main,args,user,ms},on){
  let over=false,w=null,tm=0;const end=why=>{if(over)return;over=true;clearTimeout(tm);if(w)w.terminate();on('end',why);};
  on('status',CXJV.loaded?'Compiling…':'Loading the Java compiler. The first time, this downloads about 4.5 MB.');
  const base=JV_BASE(),call={base,v:JVV};
  CXJV.call(Object.assign({files,need,main},call)).then(r=>{
    if(over)return;
    if(r.stopped){end('stopped');return;}
    if(r.fail){console.error(r.fail);on('status',/^old/.test(r.fail)?'Java needs a newer browser. Use the current version of Chrome, Edge or Firefox, or Safari 18.2 or later.':'The Java compiler could not be loaded. Check your connection and try again.');end('fail');return;}
    CXJV.loaded=true;
    if(!r.wasm){const seen=new Set(),ds=r.ds.filter(d=>d.sev==='error').filter(d=>{const k=d.line+d.m;return!seen.has(k)&&seen.add(k);});
      // Mistakes in the reader's file come first. Without any, the test code could not call it, or TeaVM lacks a method.
      const mine=ds.filter(d=>d.f.endsWith(user)),list=mine.length?mine:ds;let miss=false;
      list.slice(0,12).forEach(d=>{const t=d.m.replace(/\bir\./g,'java.util.').trim();if(/package java[\w.]* does not exist|symbol:\s+(?:class|variable) (Executor|Executors|ExecutorService|ScheduledExecutorService|Future|CompletableFuture|CountDownLatch|CyclicBarrier|Semaphore|ReentrantLock|Lock|LongAdder|\w*BlockingQueue|ConcurrentLinkedQueue|CopyOnWriteArrayList|Files?|Paths?|HttpClient)\b/.test(t))miss=true;on('diag',{line:mine.length?d.line:0,m:t,mine:!!mine.length});});
      if(r.err||!list.length)on('diag',{line:0,m:r.err||'The code could not be compiled.'});if(miss)on('hint',JV_MISS);end('compile');return;}
    w=new Worker(cxSrc('javarun',jvRunWorker));tm=setTimeout(()=>end('timeout'),30000);let bad=false;
    w.onmessage=e=>{const d=e.data;if(over)return;if(d.t==='go'){clearTimeout(tm);tm=setTimeout(()=>end('timeout'),ms||10000);on('go');}else if(d.t==='failed'){bad=true;on('failed',d.a);}else if(d.t==='done')end(bad?'failed':'done');else on(d.t,d.a);};
    w.onerror=e=>{e.preventDefault();on('error',(e.message||'Error')+'\n');end('failed');};
    w.postMessage(Object.assign({wasm:r.wasm,args},call),[r.wasm.buffer]);
  });
  // Stopping while it compiles has to end that worker too.
  return()=>{if(!w)CXJV.stop();end('stopped');};
}
// The online compiler: a whole program with a main method.
function jvRunFree(code,stdin,on){
  const s=jvShape(jvMask(code));
  if(!s.main){const t=setTimeout(()=>{on('diag',{line:0,m:/\bvoid\s+main\s*\(/.test(jvMask(code))?'main must be written as public static void main(String[] args).':'There is no main method to start. Put the code in a class with public static void main(String[] args).'});on('end','compile');},0);return()=>clearTimeout(t);}
  const l=jvLink(code),p=s.pkg?`package ${s.pkg}; `:'',at=s.pkg?s.pkg.replace(/\./g,'/')+'/':'';
  const start=`${p}public class Start__ { public static void main(String[] a) { ir.In.set(a[0]); try { ${s.main}.main(new String[0]); } catch (Throwable t) { ir.In.fail(t); } ir.In.tell("M"); } }`;
  return jvRun({files:{[s.file]:l.code,[at+'Start__.java']:start},need:l.need,main:(s.pkg?s.pkg+'.':'')+'Start__',args:[stdin||''],user:s.file},on);
}

// ---- The DSA problems in Java ----
const JV_IMPORTS='import java.util.*;import java.util.function.*;import java.util.stream.*;';
const JV_TO={int:'toInt',long:'toLong',double:'toDouble',char:'toChar','int[]':'ints','int[][]':'ints2','String[]':'strs','char[][]':'chars2','List<String>':'strList','ListNode':'list','ListNode[]':'lists','TreeNode':'tree'};
// The methods that the tests call, read from the solution: [return type, name, [[type, name]]]. A class problem also has its constructor.
function jvSig(java){
  const cls=(/^class (\w+)/.exec(java)||[])[1],out=[],pars=s=>s.trim()?s.split(/,\s*(?![^<]*>)/).map(x=>{const i=x.lastIndexOf(' ');return[x.slice(0,i),x.slice(i+1)];}):[];
  for(const m of java.matchAll(cls?/^ {4}(?!private|static|return|new)(?:public )?(?:([\w<>\[\], ]+?) )?(\w+)\(([^)]*)\) \{/gm:/^([\w<>\[\], ]+?) (\w+)\(([^)]*)\) \{/gm)){if(cls&&!m[1]&&m[2]!==cls)continue;out.push([m[1]||'',m[2],pars(m[3])]);if(!cls)break;}
  return{cls,ms:out};
}
const jvIndent=s=>s.replace(/\n$/,'').replace(/^(?=.)/gm,'    ');
const jvSol=java=>/^class /.test(java)?java:`class Solution {\n${jvIndent(java)}\n}\n`;
function jvStart(p){
  const s=jvSig(p.java),zero=t=>t==='void'||!t?'':t==='boolean'?'return false;':/^(int|long|double)$/.test(t)?'return 0;':'return null;',K=[...(p.raw.io&&p.raw.io.a||[]),p.raw.io&&p.raw.io.r];
  const one=([t,n,a])=>`    ${t?t+' ':''}${n}(${a.map(x=>x.join(' ')).join(', ')}) {\n        // your code\n${zero(t)?'        '+zero(t)+'\n':''}    }\n`;
  const ms=s.cls&&!s.ms.some(m=>!m[0])&&jvTakes(p)?[['',s.cls,[]],...s.ms]:s.ms;
  return(K.includes('tree')?'// class TreeNode { int val; TreeNode left, right; TreeNode(int val) { … } }\n':K.some(Boolean)?'// class ListNode { int val; ListNode next; ListNode(int val) { … } }\n':'')+`class ${s.cls||'Solution'} {\n${ms.map(one).join('\n')}}\n`;
}
const jvTakes=p=>p.raw.cases.some(c=>c[2]&&c[2].length&&p.raw.cmp==='class');
const jvLang=p=>({lang:'java',fn:(x=>x.cls||x.ms[0][1])(jvSig(p.java)),start:jvStart(p),sol:jvSol(p.java)});
// Test__ calls the reader's code with the values of the cases and writes each result as JSON. The page compares them.
function jvHarness(p){
  const s=jvSig(p.java),K=p.raw.io&&p.raw.io.a||[],conv=(t,x,k)=>k==='cyc'?`Kit__.cycle(${x})`:JV_TO[t]?`Kit__.${JV_TO[t]}(${x})`:`(${t}) ${x}`;
  const call=(on,[t,n,a])=>{const A=a.map(([ty],i)=>conv(ty,`a.get(${i})`,K[i]));return{A,c:`${on}.${n}(${A.join(', ')})`,v:t==='void'};};
  let body;
  if(s.cls){const ctor=s.ms.find(m=>!m[0]);body=`java.util.List<?> a = Kit__.l(t.get(0)); ${s.cls} o = new ${s.cls}(${ctor?ctor[2].map(([ty],i)=>conv(ty,`a.get(${i})`)).join(', '):''}); java.util.List<Object> r = new java.util.ArrayList<>(); for (Object x : Kit__.l(t.get(1))) { a = Kit__.l(Kit__.l(x).get(1)); switch ((String) Kit__.l(x).get(0)) { ${s.ms.filter(m=>m[0]).map(m=>{const c=call('o',m);return`case "${m[1]}" -> ${c.v?`{ ${c.c}; r.add(null); }`:`r.add(${c.c});`}`;}).join(' ')} default -> {} } } return r;`;
  }else{const c=call('new Solution()',s.ms[0]);
    body=c.v||p.raw.cmp==='inplace'?`var x = ${c.A[0]}; ${`new Solution().${s.ms[0][1]}(${['x',...c.A.slice(1)].join(', ')})`}; return x;`:`return ${c.c};`;body='java.util.List<?> a = Kit__.l(t); '+body;}
  return `public class Test__ { static Object run(java.util.List<?> t) { ${body} } public static void main(String[] v) { java.util.List<Object> all = Kit__.json(v[0]); for (int i = 0; i < all.size(); i++) { String r; long t0 = System.nanoTime(); try { Object x = run(Kit__.l(all.get(i))); long ms = (System.nanoTime() - t0) / 1000000; r = "[" + i + "," + Kit__.out(x) + ",null," + ms + "]"; } catch (Throwable e) { r = "[" + i + ",null," + Kit__.out(e.toString()) + "]"; } ir.In.tell("T" + r); } ir.In.tell("M"); } }`;
}
// 'a' as a key is 1, 'b' is 2, and so on, because the Java cache has whole numbers as keys.
const jvVal=(p,v)=>p.id==='lru-cache'?JSON.parse(JSON.stringify(v),(k,x)=>typeof x==='string'&&x.length===1&&!/^\d$/.test(x)?x.charCodeAt(0)-96:x):v;
// The tests as [name, [[input, expected]]]. The cases of problems.js come first. The larger tests are JavaScript code, so the JavaScript solution
// runs them once, and every call it gets is written down with its result.
const JV_BIG={};
function jvBig(p){
  if(JV_BIG[p.id])return JV_BIG[p.id];
  const q=p.lang==='js'?p:p.alt,names=new Set(p.raw.cases.map(c=>c[0])),tests=q.tests.filter(t=>!names.has(t.n)&&!/sort|falsy/i.test(t.n)),cls=p.raw.cmp==='class';
  const K=JSON.stringify(p.raw.io&&p.raw.io.a||[]),R=JSON.stringify(p.raw.io&&p.raw.io.r||''),inp=p.raw.cmp==='inplace';
  const rec=cls?`const __C=${q.fn};${q.fn}=function(...a){const o=new __C(...a),ops=[];__R.push([[a,ops],ops.r=[]]);return new Proxy(o,{get(t,k){const v=t[k];return typeof v!=='function'?v:(...b)=>{const r=v.apply(t,b);ops.push([k,b]);ops.r.push(r===undefined?null:r);return r;};}});};`
    :`const __f=${q.fn};let __d=0;${q.fn}=function(...a){if(__d)return __f(...a);const i=JSON.parse(JSON.stringify(a.map((x,k)=>__S(x,${K}[k]))));__d=1;try{const r=__f(...a);__R.push([i,${inp?'JSON.parse(JSON.stringify(a[0]))':`__S(r,${R})`}]);return r;}finally{__d=0;}};`;
  const code=q.sol+`\nlet __R=[];const __S=(x,k)=>{if(k==='lists')return x.map(l=>__S(l,'list'));if(k==='list'||k==='cyc'){const o=[],at=new Map();let pos=-1;for(let n=x;n;n=n.next){if(at.has(n)){pos=at.get(n);break;}at.set(n,o.length);o.push(n.val);}return k==='cyc'?[o,pos]:o;}
if(k==='tree'){const o=[],q=x?[x]:[];if(x)o.push(x.val);for(let i=0;i<q.length;i++)for(const c of [q[i].left,q[i].right]){o.push(c?c.val:null);if(c)q.push(c);}while(o.length&&o[o.length-1]===null)o.pop();return o;}return x;};\n`+rec;
  return JV_BIG[p.id]=new Promise(ok=>{const got=[];cxRunJs(code,tests.map((t,i)=>`__R=[];try{${t.c}\n}finally{postMessage({t:'rec',a:[${i},JSON.stringify(__R)]});}`),(t,a)=>{if(t==='rec')got[a[0]]=JSON.parse(a[1]);else if(t==='end')ok(tests.map((x,i)=>[x.n,got[i]||[]]).filter(x=>x[1].length));});});
}
function jvCases(p,all){
  const cls=p.raw.cmp==='class';
  return p.raw.cases.filter(c=>all||c[1]).map(c=>{const io=[];if(cls)io.push([[c[2],c[3].map(x=>[x[0],x[1]])],c[3].map(x=>x.length>2?x[2]:null)]);else for(let k=2;k<c.length;k+=2)io.push([c[k],c[k+1]]);return[c[0],jvVal(p,io)];});
}
const jvShort=v=>{const s=typeof v==='string'&&!/^"/.test(v)?v:JSON.stringify(v);return s.length>160?s.slice(0,157)+'…':s;};
function jvCompare(p,inp,want,got){
  const near=(a,b)=>a===b||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b))||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>near(x,b[i]));
  const cmp=p.raw.cmp;
  if(cmp==='class'){const i=want.findIndex((w,k)=>w!==null&&!near(w,got[k]));return i<0?'':`${inp[1][i][0]}(${inp[1][i][1].map(x=>JSON.stringify(x)).join(', ')}): expected ${jvShort(want[i])}, got ${jvShort(got[i])}`;}
  if(got===null&&Array.isArray(want)&&!want.length&&p.raw.io)got=[];
  const n=g=>!Array.isArray(g)?g:g.map(x=>cmp==='groups'&&Array.isArray(x)?[...x].sort():x).map(x=>JSON.stringify(x)).sort(),s=cmp==='groups'||cmp==='set';
  return near(s?n(want):want,s?n(got):got)?'':`Expected ${jvShort(want)}, got ${jvShort(got)}`;
}
// Runs the tests. on gets what jvRun sends, plus tests (the names) before the first result and test {i, ok, m}.
function jvCheck(p,code,all,on){
  let stop=null,dead=false;
  (async()=>{
    const tests=jvCases(p,all).concat(all?await jvBig(p):[]);if(dead)return;on('tests',tests.map(t=>t[0]));
    const flat=tests.flatMap((t,i)=>t[1].map(c=>[i,...c])),left=tests.map(t=>t[1].length),bad={};let seen=0;
    const l=jvLink(JV_IMPORTS+code),s=jvSig(p.java),own=jvShape(jvMask(code)).top;
    if(!own.some(t=>t.n===(s.cls||'Solution'))){on('diag',{line:0,m:`The tests need a class named ${s.cls||'Solution'}.`});on('end','compile');return;}
    const file=`${s.cls||'Solution'}.java`,node=own.map(t=>t.n);
    const files={[file]:l.code,'Test__.java':jvHarness(p)};
    stop=jvRun({files,need:[...l.need,'Kit__.java',...['ListNode.java','TreeNode.java'].filter(f=>!node.includes(f.slice(0,-5)))],main:'Test__',args:[JSON.stringify(flat.map(c=>c[1]))],user:file,ms:all?20000:10000},(t,a)=>{
      if(t==='test'){const [k,got,err,took]=a,[i,inp,want]=flat[k];seen=k+1;if(!bad[i]){const m=err||jvCompare(p,inp,want,got)||(took>1500?`The answer is right, but it took ${(took/1000).toFixed(1)} seconds. Look for a way with fewer steps.`:'');if(m)bad[i]=m;}if(!--left[i])on('test',{i,ok:!bad[i],m:bad[i]||''});}
      else if(t==='diag'&&!a.mine){const ms=s.ms.map(m=>`${m[0]?m[0]+' ':''}${m[1]}(${m[2].map(x=>x[0]).join(', ')})`);on('diag',{line:0,m:a.m});on('hint',`The tests call ${ms.join(', ')}. Keep the names and the types.`);}
      else if(t==='end'){if(a!=='done'&&a!=='compile'&&a!=='fail'&&seen<flat.length){const i=flat[seen][0];left[i]=0;on('test',{i,ok:false,m:a==='timeout'?'Took too long':a==='stopped'?'Stopped':bad[i]||'Your code stopped here'});}on('end',a);}
      else on(t,a);});
  })();
  return()=>{dead=true;if(stop)stop();else on('end','stopped');};
}

// ---- Java lessons: "Edit and run" under an example that runs here. content_build.js marks those with data-jv. ----
const JV_ALL='import java.util.*;import java.util.function.*;import java.util.stream.*;import java.util.concurrent.*;import java.util.concurrent.atomic.*;import java.io.*;import java.math.*;import java.time.*;';
// Lessons show only the lines that matter. The rest goes on the first line, so the line numbers stay right.
function jvSnippet(code){
  let imp='';const m=jvMask(code);if(/\bclass Main\b/.test(m))return code;
  for(const x of [...m.matchAll(/^[ \t]*import [^\n;]*;/gm)].reverse()){const s=code.slice(x.index,x.index+x[0].length);imp=s.trim()+imp;code=code.slice(0,x.index)+code.slice(x.index+s.length);}
  return`${JV_ALL}${imp}public class Main { ${/\bvoid\s+main\s*\(/.test(m)?code+'\n}':`public static void main(String[] args) throws Exception { ${code}\n}}`}`;
}
function jvLessons(root){
  root.querySelectorAll('pre[data-jv]').forEach(pre=>{
    const src=pre.textContent,b=document.createElement('button');b.className='btn jv-b';b.textContent='Edit and run';pre.after(b);
    b.onclick=()=>{
      const box=document.createElement('div');box.className='jv-run';
      box.innerHTML=`<div class="pg pyg"><div class="pg-ed"><div class="pg-tabs"><span class="pg-name">Java</span><span style="flex:1"></span><button class="btn" data-a="reset">Reset</button><button class="btn pri" data-a="run">Run</button></div><textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Java code"></textarea></div><div class="pg-out"><div class="pg-con"><div class="pg-ch">Output</div><pre class="pg-log nocopy" role="log" tabindex="0" aria-label="Output"></pre></div></div></div>`;
      const old=pre.closest('.cb')||pre;if(b.nextElementSibling&&b.nextElementSibling.matches('.out'))b.nextElementSibling.hidden=true;   // the panel shows its own output
      old.replaceWith(box);b.remove();
      const ta=box.querySelector('textarea'),log=box.querySelector('.pg-log'),btn=box.querySelector('[data-a=run]');let stop=null,note=false;ta.value=src;ta.rows=Math.min(26,src.split('\n').length+1);
      const put=(t,c)=>{if(note){log.textContent='';note=false;}const s=document.createElement('span');if(c)s.className=c;s.textContent=t;log.append(s);log.scrollTop=log.scrollHeight;};
      const run=()=>{
        if(stop){stop();return;}
        log.textContent='';btn.textContent='Stop';
        stop=jvRunFree(jvSnippet(ta.value),'',(t,a)=>{
          if(t==='status'||t==='go'){log.textContent=t==='go'?'Running…':a;note=true;}
          else if(t==='log')put(a);else if(t==='error')put(a,'pgl error');else if(t==='hint')put(a+'\n','pgl warn');
          else if(t==='diag')put((a.line?'Line '+a.line+': ':'')+a.m+'\n','pgl error');
          else if(t==='end'){stop=null;btn.textContent='Run';if(a==='fail')return;if(a==='timeout')put('Stopped after 10 seconds. Look for a loop that never ends.\n','pgl error');if(a==='stopped')put('Stopped.\n','pgl error');if(note||!log.textContent){log.textContent='';put('The program finished without printing anything.');}}
        });
      };
      btn.onclick=run;box.querySelector('[data-a=reset]').onclick=()=>{ta.value=src;ta.focus();};
      edKeys(ta,'java',run);ta.focus({preventScroll:true});run();
    };
  });
}
