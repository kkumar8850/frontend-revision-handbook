// The characters' scripts for every coding problem except two sum (which is in pfilm.js).
// Each scene: a cast on the ground line (y 300), items above it, and steps of
// [caption, ms, ...actions]. Actions are listed in pkit.js.
const pfBox=(x,y,t,o)=>Object.assign({k:'box',x,y,t},o||{});
const pfChip=(x,y,t,o)=>Object.assign({k:'chip',x,y,t},o||{});
const pfText=(x,y,t,o)=>Object.assign({k:'text',x,y,t},o||{});
const pfFrame=(x,y,w,h,t,o)=>Object.assign({k:'frame',x,y,w,h,t},o||{});
const pfLine=(x,y,x2,y2,o)=>Object.assign({k:'line',x,y,x2,y2,draw:0},o||{});
const pfAdd=(id,sc)=>{PFILM[id]=pfScene(sc);};

// ---------- Frontend classics ----------
pfAdd('debounce',(()=>{
  const I={track:pfFrame(150,40,300,26,'300 ms timer'),bar:pfBox(150,40,'',{w:0,h:26,fill:'acc',size:12}),
    out:pfFrame(470,40,160,130,'save() runs'),wait:pfText(300,118,'waiting call',{anchor:'middle',col:'mute',size:13,op:0})};
  const keys=['h','he','hel','hell','hello'];keys.forEach((k,i)=>{I['k'+i]=pfChip(80,190,`"${k}"`,{op:0,size:17});});
  const press=(i,first)=>[
    [`Key ${i+1}: Tia types "${keys[i]}", which calls save("${keys[i]}").`,1000,['hop','tia'],['pick','tia','k'+i],['set','bar',{w:0}],
      ...(first?[['say','bell','Timer starts.']]:[['say','bell','clearTimeout! Start again.'],['set','k'+(i-1),{bad:1}],['hide','k'+(i-1)]])],
    ['The call waits while the timer runs.',800,['drop','tia','k'+i,300,96],['show','wait'],['set','bar',{w:100}],['hush','bell']]];
  const fire=(i,y)=>[
    ['300 ms pass with no new key. The timer fills up.',1500,['set','bar',{w:300}],['say','bell','300 ms of quiet!']],
    [`The timer fires: save("${keys[i]}") runs, with the last key only.`,1300,['move','k'+i,550,y,40],['hide','wait'],['jump','bell'],['hush','bell']]];
  return{title:'Watch Tia and Bell debounce a search box',sub:'save = debounce(save, 300). Tia types; Bell runs save only after 300 ms with no typing.',
    cast:{tia:{name:'Tia types',col:'teal',x:80},bell:{name:'Bell, the timer',col:'acc',glasses:1,x:560}},items:I,
    steps:[['Tia types in a search box. Every key calls save(), but Bell waits for 300 ms of quiet first.',2000,['say','bell','I wait for quiet.']],
      ...press(0,1),...press(1),...press(2),...fire(2,85),
      ['Tia starts typing again.',700,['set','bar',{w:0}]],...press(3,1),...press(4),...fire(4,130),
      ['5 calls, 2 runs. clearTimeout(timer) then setTimeout(…, wait) is the whole trick.',2600,['party']]]};
})());

pfAdd('throttle',(()=>{
  const I={track:pfFrame(150,40,300,26,'time since the last run (100 ms)'),bar:pfBox(150,40,'',{w:0,h:26,fill:'coral'}),
    out:pfFrame(470,40,160,130,'fn runs')};
  for(let i=0;i<6;i++)I['e'+i]=pfChip(90,190,'scroll',{op:0,size:15});
  const go=(i,y)=>[[`Event ${i+1} arrives and the gate is open.`,900,['hop','sam'],['pick','sam','e'+i],['say','gus','Open. Run it!']],
    ['fn runs now, and the gate closes for 100 ms.',1000,['give','sam','gus','e'+i],['set','bar',{w:0}]],
    ['',800,['drop','gus','e'+i,550,y],['hush','gus'],['set','bar',{w:40}]]];
  const no=(i,w)=>[[`Event ${i+1} comes too soon.`,800,['hop','sam'],['pick','sam','e'+i],['set','bar',{w}]],
    ['Gus ignores it: less than 100 ms since the last run.',900,['shake','gus'],['say','gus','Too soon!'],['set','e'+i,{bad:1}],['hide','e'+i]]];
  return{title:'Watch Sam and Gus throttle scroll events',sub:'onScroll = throttle(fn, 100). Gus lets one call through, then ignores calls for 100 ms.',
    cast:{sam:{name:'Sam scrolls',col:'teal',x:90},gus:{name:'Gus, the gate',col:'acc',glasses:1,x:380}},items:I,
    steps:[['Sam scrolls, which fires lots of events. Gus lets fn run at most once every 100 ms.',1900,['say','gus','One per 100 ms.']],
      ...go(0,85),...no(1,110),...no(2,190),...no(3,270),
      ['100 ms have passed since the last run, so the gate opens again.',1100,['set','bar',{w:300}],['say','gus','Open again.']],
      ...go(4,130),...no(5,120),
      ['6 events, 2 runs. Compare Date.now() with the last run, and skip calls inside the wait.',2400,['party'],['hush','gus']]]};
})());

pfAdd('deep-clone',(()=>{
  const xs=[20,96,172,248,316,392],ws=[64,64,64,56,64,80],ts=['{ }','n: 1','[ ]','1','{ }','x: 2'],subs=['a','n','list','list[0]','list[1]','x'];
  const I={la:pfText(20,22,'a (the original)',{col:'mute',size:13}),lb:pfText(20,112,'b (the copy)',{col:'mute',size:13}),
    seen:pfFrame(490,30,140,130,'seen (Map)'),s0:pfText(500,62,'a → b',{size:14,op:0}),s1:pfText(500,92,'list → copy',{size:14,op:0}),s2:pfText(500,122,'{x} → copy',{size:14,op:0})};
  xs.forEach((x,i)=>{I['o'+i]=pfBox(x,30,ts[i],{w:ws[i],h:40,size:16,sub:subs[i]});I['c'+i]=pfBox(x,120,ts[i],{w:ws[i],h:40,size:16,op:0});
    I['p'+i]=pfChip(x+ws[i]/2,50,ts[i],{op:0,size:15});});
  const cx=i=>xs[i]+ws[i]/2;
  const copy=(i,cap,say,seenId)=>[[cap,1100,['walk','cora',cx(i)],['set','o'+i,{hl:1}]],
    ['',800,['pick','cora','p'+i]],
    ['',800,['drop','cora','p'+i,cx(i),140],['set','o'+i,{hl:0}],...(seenId?[['show',seenId]]:[])],
    ['',300,['show','c'+i],['hide','p'+i]]];
  return{title:'Watch Cora make a deep copy',sub:'b = deepClone(a), where a = { n: 1, list: [1, { x: 2 }] }. Cora copies every level.',
    cast:{cora:{name:'Cora copies',col:'teal',x:40}},items:I,
    steps:[['Cora copies a level by level, so the copy shares nothing with the original.',1800],
      ...copy(0,'a is an object: make a new { } and note a → b in seen.','New object!','s0'),
      ...copy(1,'n is a number. Primitives are copied as they are.','1 stays 1'),
      ...copy(2,'list is an array: make a new [ ] and copy its items.','New array!','s1'),
      ...copy(3,'1 is a number: copy it as it is.','1 stays 1'),
      ...copy(4,'list[1] is an object: another new { }.','New object!','s2'),
      ...copy(5,'x is a number: copy it.','2 stays 2'),
      ['Now change the copy: b.list[1].x = 99.',1500,['set','c5',{t:'x: 99',bad:1}],['say','cora','Only the copy changes.']],
      ['The original still says x: 2, because nothing is shared.',1600,['set','o5',{ok:1}]],
      ['If an object points back to itself, seen already has its copy, so the loop stops there.',2600,['hush','cora'],['set','seen',{hl:1}]]]};
})());

pfAdd('promise-all',(()=>{
  const I={res:pfFrame(360,30,270,80,'results (by index)'),done:pfText(20,40,'done: 0 of 3',{size:16}),fin:pfText(20,72,'resolve(["A", "B", "C"])',{size:16,col:'ok',op:0})};
  [0,1,2].forEach(i=>{I['s'+i]=pfBox(375+i*85,48,'',{w:70,h:44,sub:'['+i+']',size:18});I['c'+i]=pfChip(60+i*70,190,'ABC'[i],{op:0});});
  return{title:'Watch three tasks race into Promise.all',sub:'promiseAll([taskA, taskB, taskC]). They finish in any order; the results keep the original order.',
    cast:{t0:{name:'task 0',col:'teal',x:60},t1:{name:'task 1',col:'coral',x:130},t2:{name:'task 2',col:'pink',x:200},pia:{name:'Pia collects',col:'acc',glasses:1,x:580}},items:I,
    steps:[['Three tasks start at the same time. Each one will bring back a result.',1600,['pick','t0','c0'],['pick','t1','c1'],['pick','t2','c2']],
      ['They run. Task 2 is the fastest.',1500,['walk','t2',500],['walk','t0',300],['walk','t1',240]],
      ['Task 2 finishes first. Pia puts its result in slot 2, not slot 0.',1200,['give','t2','pia','c2'],['say','pia','Yours goes in [2].']],
      ['',800,['drop','pia','c2',580,70],['set','done',{t:'done: 1 of 3'}],['walk','t2',440]],
      ['Task 0 finishes next and goes in slot 0.',1200,['walk','t0',500],['walk','t1',340],['hush','pia']],
      ['',900,['give','t0','pia','c0'],['say','pia','[0].']],
      ['',800,['drop','pia','c0',410,70],['set','done',{t:'done: 2 of 3'}],['walk','t0',360]],
      ['Task 1 finishes last and fills slot 1.',1200,['walk','t1',500],['hush','pia']],
      ['',900,['give','t1','pia','c1'],['say','pia','[1].']],
      ['',800,['drop','pia','c1',495,70],['set','done',{t:'done: 3 of 3'}]],
      ['All 3 done, so resolve. The order matches the input, not the finish order.',2000,['show','fin'],['set','res',{ok:1}],['jump','pia'],['say','pia','All done!'],['party']],
      ['If any task rejects, Promise.all rejects straight away. An empty list resolves to [].',2400,['hush','pia']]]};
})());

pfAdd('flatten',(()=>{
  const I={f1:pfFrame(20,24,340,116,''),f2:pfFrame(96,36,252,94,''),f3:pfFrame(172,48,166,72,''),f4:pfFrame(248,58,80,54,''),
    out:pfFrame(390,30,240,70,'out'),n1:pfBox(36,62,'1',{w:48,h:40}),n2:pfBox(112,62,'2',{w:48,h:40}),n3:pfBox(188,62,'3',{w:48,h:40}),n4:pfBox(264,63,'4',{w:48,h:40})};
  const take=(id,cx,k,cap)=>[[cap,1000,['walk','fay',cx]],['',900,['hop','fay'],['move',id,402+k*56,45,50]]];
  return{title:'Watch Fay unpack nested arrays',sub:'flatten([1, [2, [3, [4]]]]). Every box inside a box gets opened the same way.',
    cast:{fay:{name:'Fay unpacks',col:'teal',x:40}},items:I,
    steps:[['Fay walks through the array. Numbers go straight to out; boxes get opened.',1800],
      ...take('n1',60,0,'1 is a number: push it to out.'),
      ['An array! Fay calls flatten on it, one level deeper.',1300,['walk','fay',140],['say','fay','Open it up!'],['hide','f1']],
      ...take('n2',136,1,'2 is a number: push it.'),
      ['Another array: flatten again.',1100,['hide','f2'],['say','fay','And again!']],
      ...take('n3',212,2,'3 goes to out.'),
      ['One more array inside.',1000,['hide','f3']],
      ...take('n4',288,3,'4 goes to out.'),
      ['Done: [1, 2, 3, 4]. With depth = 1 Fay would stop after one box: [1, 2, [3, [4]]].',2600,['hide','f4'],['set','out',{ok:1}],['hush','fay'],['jump','fay'],['party']]]};
})());

pfAdd('curry',(()=>{
  const I={m:pfFrame(330,30,290,90,'add(a, b, c) needs 3 arguments'),call:pfText(20,40,'',{size:18}),res:pfText(345,160,'1 + 2 + 3 = 6',{size:22,col:'ok',bold:1,op:0})};
  ['a','b','c'].forEach((n,i)=>{I['s'+n]=pfBox(350+i*90,50,'',{w:70,h:46,sub:n});I['v'+i]=pfChip(80,190,String(i+1),{op:0});});
  const give=(i,cap,say)=>[[cap,1000,['set','call',{t:['add(1)','add(1)(2)','add(1)(2)(3)'][i]}],['hop','kim'],['pick','kim','v'+i]],
    ['',900,['drop','kim','v'+i,385+i*90,73],['say','cal',say]]];
  return{title:'Watch Kim and Cal curry a function',sub:'add = curry((a, b, c) => a + b + c). Cal collects arguments until there are 3.',
    cast:{kim:{name:'Kim calls',col:'teal',x:80},cal:{name:'Cal collects',col:'acc',glasses:1,x:270}},items:I,
    steps:[['Cal keeps collecting arguments until he has fn.length of them, which is 3.',1800,['say','cal','I need 3.']],
      ...give(0,'add(1): one argument.','1 of 3. Give me more!'),
      ['Not enough yet, so curry returns a new function that waits for more.',1500],
      ...give(1,'(2): now two.','2 of 3. One more!'),
      ...give(2,'(3): that makes three.','3 of 3. Run it!'),
      ['3 arguments, so curry calls fn(1, 2, 3).',1300,['set','m',{ok:1}],['show','res'],['jump','cal'],['party']],
      ['add(1, 2)(3) and add(1)(2, 3) give 6 too: only the count matters.',2400,['hush','cal']]]};
})());

pfAdd('memoize',(()=>{
  const I={cache:pfFrame(170,20,250,110,'cache (Map)'),e1:pfText(185,60,'"[4]" → 16',{size:16,op:0}),e2:pfText(185,95,'"[5]" → 25',{size:16,op:0}),
    q1:pfChip(70,190,'f(4)',{op:0,size:16}),q2:pfChip(70,190,'f(4)',{op:0,size:16}),q3:pfChip(70,190,'f(5)',{op:0,size:16}),
    a1:pfChip(540,190,'16',{op:0}),a2:pfChip(300,190,'16',{op:0}),a3:pfChip(540,190,'25',{op:0})};
  return{title:'Watch Mo the cache save Chef some work',sub:'fast = memoize(slowSquare). The first call is slow; the same call again comes from the cache.',
    cast:{kai:{name:'Kai calls',col:'teal',x:70},mo:{name:'Mo, the cache',col:'acc',glasses:1,x:300},chef:{name:'slowSquare',col:'coral',hat:1,x:540}},items:I,
    steps:[['Kai asks for answers. Mo keeps a cache so Chef never does the same work twice.',1800],
      ['Kai calls f(4).',900,['pick','kai','q1']],
      ['',900,['give','kai','mo','q1']],
      ['Mo makes the key "[4]" and checks the cache. It is not there.',1300,['shake','mo'],['say','mo','"[4]"? Not cached.']],
      ['So Mo calls the real function. Chef works it out slowly.',1500,['give','mo','chef','q1'],['say','chef','Thinking… 4 × 4'],['hush','mo']],
      ['Chef returns 16. Mo stores "[4]" → 16 before passing it on.',1300,['hide','q1'],['pick','chef','a1'],['hush','chef']],
      ['',900,['give','chef','mo','a1'],['show','e1']],
      ['',900,['give','mo','kai','a1']],
      ['Kai calls f(4) again.',900,['hide','a1'],['pick','kai','q2']],
      ['Mo finds "[4]" in the cache and answers at once. Chef is not called.',1500,['give','kai','mo','q2'],['set','e1',{hl:1}],['say','mo','Cached: 16!'],['say','chef','Zzz…']],
      ['',900,['hide','q2'],['pick','mo','a2'],['set','e1',{hl:0}]],
      ['',900,['give','mo','kai','a2'],['hush','mo'],['hush','chef']],
      ['f(5) is a new key, so Chef works once more and Mo saves it.',1500,['hide','a2'],['pick','kai','q3'],['say','mo','"[5]"? New.']],
      ['',1000,['give','kai','chef','q3'],['say','chef','5 × 5…'],['hush','mo']],
      ['',900,['hide','q3'],['pick','chef','a3'],['show','e2'],['hush','chef']],
      ['Same arguments, same key, no extra work. That is memoization.',2200,['give','chef','kai','a3'],['party']]]};
})());

pfAdd('once',(()=>{
  const I={done:pfBox(150,40,'done: false',{w:150,h:40,size:16}),res:pfBox(320,40,'result: —',{w:150,h:40,size:16}),
    log:pfFrame(490,30,140,90,'console'),l1:pfText(505,70,'setup',{size:16,op:0}),r1:pfChip(400,190,'42',{op:0}),r2:pfChip(400,190,'42',{op:0}),r3:pfChip(400,190,'42',{op:0})};
  return{title:'Watch Gil make sure setup runs once',sub:'init = once(setup). The first call runs setup; every later call gets the same result.',
    cast:{ola:{name:'Ola calls',col:'teal',x:70},gil:{name:'Gil guards',col:'acc',glasses:1,x:420}},items:I,
    steps:[['Gil guards setup. It may run one time only.',1600,['say','gil','Only once!']],
      ['Ola calls init() for the first time.',1100,['walk','ola',290],['hush','gil']],
      ['done is false, so Gil runs setup. It logs "setup" and returns 42.',1600,['say','gil','First time. Run it!'],['show','l1'],['set','log',{hl:1}]],
      ['Gil sets done = true and keeps result = 42.',1300,['set','done',{t:'done: true',ok:1}],['set','res',{t:'result: 42',ok:1}],['set','log',{hl:0}]],
      ['',900,['pick','gil','r1']],['',900,['give','gil','ola','r1'],['hush','gil']],
      ['Ola calls init() again.',1100,['hide','r1'],['hop','ola']],
      ['done is true, so setup does not run. Gil just hands back 42.',1600,['shake','gil'],['say','gil','Already done. Here: 42.'],['set','done',{hl:1}]],
      ['',900,['pick','gil','r2']],['',900,['give','gil','ola','r2'],['set','done',{hl:0}]],
      ['Any number of calls, one setup. The console still shows one line.',2200,['hide','r2'],['hush','gil'],['set','l1',{ok:1}],['party']]]};
})());

pfAdd('event-emitter',(()=>{
  const I={board:pfFrame(20,24,600,80,'events: "save" → [ … ]'),s1:pfBox(36,46,'logger',{w:120,h:40,size:16,op:0}),s2:pfBox(166,46,'saver',{w:120,h:40,size:16,op:0}),
    s3:pfBox(296,46,'once-er',{w:120,h:40,size:16,op:0}),ret:pfText(440,74,'',{size:16,col:'ok'})};
  return{title:'Watch Emi call her listeners',sub:'An EventEmitter keeps a list of listeners for each event and calls them in order.',
    cast:{emi:{name:'Emi emits',col:'acc',glasses:1,x:80},l1:{name:'logger',col:'teal',x:250},l2:{name:'saver',col:'coral',x:360},l3:{name:'once-er',col:'pink',bow:1,x:470}},items:I,
    steps:[['Emi keeps a list of listeners for the "save" event.',1600],
      ['on("save", logger) adds logger to the end of the list.',1200,['say','l1','Add me!'],['show','s1']],
      ['on("save", saver) adds saver after it.',1200,['hush','l1'],['say','l2','Me too!'],['show','s2']],
      ['once("save", onceEr) adds a wrapper that removes itself after one run.',1400,['hush','l2'],['say','l3','Just once!'],['show','s3']],
      ['emit("save") calls them in the order they were added.',1100,['hush','l3'],['say','emi','save!']],
      ['logger runs first…',700,['jump','l1'],['set','s1',{hl:1}]],['…then saver…',700,['jump','l2'],['set','s2',{hl:1},],['set','s1',{hl:0}]],
      ['…then once-er, which takes itself off the list.',1100,['jump','l3'],['set','s2',{hl:0}],['set','s3',{bad:1}],['hide','s3'],['set','ret',{t:'returns true'}]],
      ['off("save", saver) removes saver.',1300,['hush','emi'],['shake','l2'],['set','s2',{bad:1}],['hide','s2'],['set','ret',{t:''}]],
      ['emit("save") again: only logger is left.',1300,['say','emi','save!'],['jump','l1'],['set','ret',{t:'returns true'}]],
      ['emit("load") has no listeners, so emit returns false.',1800,['say','emi','load?'],['set','ret',{t:'returns false',bad:1}],['party']]]};
})());

pfAdd('deep-equal',(()=>{
  const A=[['{ }','a'],['x:1',''],['y:[ ]',''],['2','y[0]'],['3','y[1]']],B=[['{ }','b'],['x:1',''],['y:[ ]',''],['2','y[0]'],['4','y[1]']];
  const I={res:pfText(320,180,'',{anchor:'middle',size:22,bold:1})},ax=i=>16+i*60,bxp=i=>330+i*60;
  A.forEach((v,i)=>{I['a'+i]=pfBox(ax(i),40,v[0],{w:56,h:40,size:14,sub:v[1]});I['b'+i]=pfBox(bxp(i),40,B[i][0],{w:56,h:40,size:14,sub:B[i][1]});});
  const cmp=(i,cap,sd,sq,ok)=>[[cap,1100,['walk','dee',ax(i)+28],['walk','quinn',Math.min(bxp(i)+28,590)],['set','a'+i,{hl:1}],['set','b'+i,{hl:1}],['say','dee',sd],['say','quinn',sq]],
    ['',800,['set','a'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],['set','b'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],...(ok?[['nod','dee'],['nod','quinn']]:[['shake','dee'],['shake','quinn']])]];
  return{title:'Watch Dee and Quinn compare two objects',sub:'deepEqual(a, b) with a = { x: 1, y: [2, 3] } and b = { x: 1, y: [2, 4] }.',
    cast:{dee:{name:'Dee (a)',col:'teal',x:44},quinn:{name:'Quinn (b)',col:'coral',x:358}},items:I,
    steps:[['Dee walks through a while Quinn walks through b, in step.',1600],
      ...cmp(0,'Both are plain objects with the same 2 keys.','object, 2 keys','object, 2 keys',1),
      ...cmp(1,'x: 1 === 1.','1','1',1),
      ...cmp(2,'y: both are arrays of length 2, so look inside.','array of 2','array of 2',1),
      ...cmp(3,'y[0]: 2 === 2.','2','2',1),
      ...cmp(4,'y[1]: 3 is not 4.','3','4',0),
      ['One difference anywhere makes the whole answer false.',1800,['set','res',{t:'deepEqual → false',bad:1}],['hush','dee'],['hush','quinn']],
      ['Two NaN values count as equal (Object.is), and an array never equals a plain object.',2400]]};
})());

pfAdd('get-path',(()=>{
  const I={path:pfText(20,30,'path "a.b[0].c" → keys',{size:16,col:'mute'}),res:pfText(20,200,'',{size:20,bold:1})};
  ['a','b','0','c'].forEach((k,i)=>{I['k'+i]=pfChip(260+i*60,24,k,{op:0,size:16});});
  const rooms=[['obj',20],['a',140],['b',260],['[0]',380],['c: 3',500]];
  rooms.forEach(([t,x],i)=>{I['r'+i]=pfBox(x,80,t,{w:i===4?110:90,h:44,size:17});if(i)I['l'+i]=pfLine(rooms[i-1][1]+90,102,x,102,{col:'line',draw:1,sw:2});});
  const step=(i,cap)=>[[cap,1000,['walk','pat',rooms[i][1]+45],['set','k'+(i-1),{ok:1}],['set','r'+i,{hl:1}],['set','r'+(i-1),{hl:0}]]];
  return{title:'Watch Pat follow a path into an object',sub:'get(o, "a.b[0].c") with o = { a: { b: [{ c: 3 }] } }. Pat follows one key at a time.',
    cast:{pat:{name:'Pat follows the path',col:'teal',x:65}},items:I,
    steps:[['First the path string is split into keys: "a", "b", "0", "c".',1600,['show','k0'],['show','k1'],['show','k2'],['show','k3']],
      ['Pat starts at the object itself.',900,['set','r0',{hl:1}]],
      ...step(1,'Key "a": go into o.a.'),...step(2,'Key "b": go into o.a.b, an array.'),...step(3,'Key "0": take the first item.'),...step(4,'Key "c": the value is 3.'),
      ['The path ends on 3, so get returns 3.',1500,['set','r4',{ok:1}],['set','res',{t:'get(o, "a.b[0].c") → 3',ok:1}],['jump','pat']],
      ['Now get(o, "a.x.y", "none").',1200,['walk','pat',185],['set','k1',{t:'x',ok:0}],['set','k2',{t:'y',ok:0}],['hide','k3'],['set','r4',{ok:0,dim:1}],['set','r3',{dim:1,hl:0}],['set','r2',{t:'x ?',hl:0}],['set','res',{t:'',ok:0}]],
      ['o.a has no x, so the value is undefined.',1300,['walk','pat',305],['set','r2',{bad:1}],['shake','pat'],['say','pat','No x here!']],
      ['undefined part way means return the default.',2000,['set','res',{t:'get(o, "a.x.y", "none") → "none"',bad:1}],['hush','pat']]]};
})());

pfAdd('compose',(()=>({title:'Watch a value pass through composed functions',sub:'compose(f, g, h)(3) = f(g(h(3))). The value starts at the right, with h.',
  cast:{f:{name:'f: n − 1',col:'coral',x:120},g:{name:'g: n × 2',col:'pink',x:300},h:{name:'h: n + 1',col:'acc',glasses:1,x:480}},
  items:{eq:pfText(20,34,'compose(f, g, h)(3)',{size:18}),v:pfChip(600,180,'3'),res:pfText(20,74,'= f(g(h(3))) = 7',{size:18,col:'ok',bold:1,op:0})},
  steps:[['compose runs the functions from right to left, like reduceRight.',1700],
    ['3 goes to h first.',1000,['move','v',480,182,40]],
    ['h adds 1: 4.',1100,['hop','h'],['say','h','3 + 1 = 4'],['set','v',{t:'4'}]],
    ['h passes 4 on to g.',1000,['move','v',300,182,40],['hush','h']],
    ['g doubles it: 8.',1100,['hop','g'],['say','g','4 × 2 = 8'],['set','v',{t:'8'}]],
    ['g passes 8 on to f.',1000,['move','v',120,182,40],['hush','g']],
    ['f subtracts 1: 7.',1100,['hop','f'],['say','f','8 − 1 = 7'],['set','v',{t:'7'}]],
    ['The result is 7. With no functions at all, compose returns the input unchanged.',2400,['show','res'],['set','v',{ok:1}],['party'],['hush','f']]]}))());

pfAdd('lru-cache',(()=>{
  const sx=[252,372],I={cmd:pfText(20,40,'',{size:18}),shelf:pfFrame(240,30,250,76,'capacity 2: oldest ← → newest'),
    c1:pfBox(sx[0],44,'1: "a"',{w:108,h:48,size:17,op:0}),c2:pfBox(sx[1],44,'2: "b"',{w:108,h:48,size:17,op:0}),c3:pfBox(510,44,'3: "c"',{w:108,h:48,size:17,op:0})};
  return{title:'Watch Lu run an LRU cache',sub:'c = new LRUCache(2). Lu keeps the newest items and drops the one used longest ago.',
    cast:{lu:{name:'Lu keeps the shelf',col:'acc',glasses:1,x:110}},items:I,
    steps:[['Lu has room for 2 items. The left end is the oldest, the right end the newest.',1800],
      ['put(1, "a").',1100,['set','cmd',{t:'put(1, "a")'}],['show','c1']],
      ['put(2, "b") goes in as the newest.',1100,['set','cmd',{t:'put(2, "b")'}],['show','c2']],
      ['get(1) returns "a", and reading it makes key 1 the newest.',1500,['set','cmd',{t:'get(1) → "a"'}],['set','c1',{hl:1}],['say','lu','"a", and 1 is fresh now.']],
      ['',1000,['move','c1',sx[1],44,60],['move','c2',sx[0],44],['set','c1',{hl:0}]],
      ['put(3, "c") makes 3 items, one over capacity.',1300,['set','cmd',{t:'put(3, "c")'}],['show','c3'],['say','lu','Too many!']],
      ['The oldest is key 2, so Lu drops it.',1300,['set','c2',{bad:1}],['move','c2',260,190,20],['hide','c2'],['shake','lu']],
      ['',900,['move','c1',sx[0],44],['move','c3',sx[1],44],['hush','lu']],
      ['get(2) returns -1 because key 2 is gone.',1600,['set','cmd',{t:'get(2) → -1',bad:1}],['say','lu','Gone: -1']],
      ['A Map keeps insertion order, so delete + set moves a key to the newest end.',2400,['hush','lu'],['party']]]};
})());

pfAdd('retry',(()=>{
  const I={tries:pfText(20,36,'try 1 of 4',{size:18}),track:pfFrame(150,60,260,24,'wait 500 ms',{op:0}),bar:pfBox(150,60,'',{w:0,h:24,fill:'acc',op:0}),
    log:pfFrame(440,30,190,120,'log'),l1:pfText(452,64,'✗ try 1 failed',{size:15,col:'bad',op:0}),l2:pfText(452,94,'✗ try 2 failed',{size:15,col:'bad',op:0}),
    l3:pfText(452,124,'✓ try 3 worked',{size:15,col:'ok',op:0}),ok:pfChip(520,190,'"ok"',{op:0,size:17})};
  const fail=(n,l)=>[[`Try ${n}: Rae calls fn().`,1000,['set','tries',{t:`try ${n} of 4`}],['walk','rae',420],['say','rae','fn()?']],
    ['The promise rejects.',1000,['shake','srv'],['say','srv','Error!'],['show',l],['hush','rae']],
    ['Rae waits for the delay before trying again.',1500,['walk','rae',90],['hush','srv'],['show','track'],['show','bar'],['set','bar',{w:0}]],
    ['',900,['set','bar',{w:260}]]];
  return{title:'Watch Rae retry a flaky request',sub:'retry(fn, 3, 500): try, and after a failure wait 500 ms and try again, up to 3 more times.',
    cast:{rae:{name:'Rae retries',col:'teal',x:90},srv:{name:'fn (flaky)',col:'coral',hat:1,x:520}},items:I,
    steps:[['fn sometimes fails. Rae will try up to 4 times in total.',1600],...fail(1,'l1'),...fail(2,'l2'),
      ['Try 3: Rae calls fn() again.',1100,['set','tries',{t:'try 3 of 4'}],['walk','rae',420],['hide','track'],['hide','bar'],['say','rae','fn()?']],
      ['This time it resolves with "ok".',1100,['say','srv','Here you go!'],['show','l3'],['pick','srv','ok'],['hush','rae']],
      ['',900,['give','srv','rae','ok'],['hush','srv']],
      ['retry resolves with "ok". If all 4 tries had failed, it would reject with the last error.',2400,['jump','rae'],['party']]]};
})());

pfAdd('concurrency-limit',(()=>{
  const I={q:pfFrame(20,30,260,64,'tasks (queue)'),res:pfFrame(320,30,310,64,'results (same order)'),lim:pfText(20,130,'limit = 2',{size:18})};
  [0,1,2,3,4].forEach(i=>{I['t'+i]=pfChip(48+i*50,62,'T'+i,{size:16});I['r'+i]=pfBox(330+i*60,42,'',{w:52,h:40,size:16,sub:'['+i+']'});});
  const done=(w,i,cap)=>[[cap,1000,['drop',w,'t'+i,356+i*60,62],['say',w,`T${i} done!`]],['',300,['set','r'+i,{t:'R'+i,ok:1}],['hide','t'+i]]];
  const take=(w,i,cap)=>[[cap,900,['pick',w,'t'+i],['hush',w]]];
  return{title:'Watch two workers share five tasks',sub:'runWithLimit(tasks, 2): at most 2 tasks run at once, and the next starts as soon as one finishes.',
    cast:{w1:{name:'worker 1',col:'teal',x:330},w2:{name:'worker 2',col:'coral',x:460}},items:I,
    steps:[['There are 5 tasks and room for only 2 at a time.',1600],
      ...take('w1',0,'Worker 1 takes T0.'),...take('w2',1,'Worker 2 takes T1.'),
      ['Both run at the same time.',1200,['say','w1','working…'],['say','w2','working…']],
      ...done('w2',1,'T1 is quick and finishes first. Its result goes in slot 1.'),...take('w2',2,'Worker 2 takes the next task, T2, straight away.'),
      ...done('w1',0,'T0 finishes. Slot 0.'),...take('w1',3,'Worker 1 takes T3.'),
      ...done('w2',2,'T2 finishes. Slot 2.'),...take('w2',4,'Worker 2 takes the last one, T4.'),
      ...done('w1',3,'T3 finishes. Slot 3. No tasks left for worker 1.'),...done('w2',4,'T4 finishes. Slot 4.'),
      ['Never more than 2 at once, and the results are in task order.',2400,['hush','w1'],['hush','w2'],['set','res',{ok:1}],['party']]]};
})());

pfAdd('bind',(()=>{
  const I={g:pfFrame(200,22,430,64,'greet(greeting, name)'),gt:pfText(214,60,'greeting + ", " + name + this.mark',{size:15}),
    b:pfFrame(200,118,430,64,'hi = greet.myBind(…)',{op:0}),th:pfChip(120,190,'this = { mark: "!" }',{op:0,size:14}),hi:pfChip(120,190,'"Hi"',{op:0,size:16}),
    as:pfChip(120,190,'"Asha"',{op:0,size:16}),res:pfText(214,230,'"Hi, Asha!"',{size:22,col:'ok',bold:1,op:0})};
  return{title:'Watch Bea build bind herself',sub:'hi = greet.myBind({ mark: "!" }, "Hi"), then hi("Asha").',
    cast:{bea:{name:'Bea binds',col:'teal',x:120}},items:I,
    steps:[['greet uses this.mark, so it needs the right this to work.',1700],
      ['myBind saves the this value…',1000,['pick','bea','th']],
      ['…and the first argument, "Hi".',1000,['pick','bea','hi']],
      ['It returns a new function, hi, with both stored inside.',1300,['show','b'],['drop','bea','th',320,150],['drop','bea','hi',480,150]],
      ['Later, hi("Asha") is called with one more argument.',1100,['pick','bea','as']],
      ['',900,['drop','bea','as',585,150]],
      ['hi calls fn.apply(thisArg, ["Hi", "Asha"]).',1500,['set','b',{hl:1}],['set','g',{hl:1}],['say','bea','apply!']],
      ['Result: "Hi, Asha!". this.mark came from the stored this.',2200,['show','res'],['set','b',{hl:0,ok:1}],['set','g',{hl:0}],['hush','bea'],['jump','bea'],['party']]]};
})());

// ---------- Data structures and algorithms ----------
pfAdd('valid-parentheses',(()=>{
  const s='{[()]}',I={tube:pfFrame(470,60,70,200,'stack',{dash:1}),res:pfText(20,140,'',{size:20,bold:1})},cx=i=>30+i*58+24,sy=[218,170,122];
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(30+i*58,30,c,{w:48,h:46,size:22});if(i<3)I['p'+i]=pfChip(cx(i),52,c,{op:0,size:22});});
  const push=(i,cap)=>[[cap,900,['walk','sid',cx(i)],['set','c'+i,{hl:1}]],['',800,['pick','sid','p'+i]],['',900,['drop','sid','p'+i,505,sy[i]],['set','c'+i,{hl:0}],['say','stacy','push']]];
  const pop=(i,j,cap)=>[[cap,900,['walk','sid',cx(i)],['set','c'+i,{hl:1}],['hush','stacy']],
    ['',1000,['say','stacy','pop: '+s[j]+' matches!'],['set','p'+j,{ok:1}],['set','c'+i,{hl:0,ok:1}],['set','c'+j,{ok:1}]],['',500,['hide','p'+j]]];
  return{title:'Watch Sid and Stacy check brackets',sub:'isValid("{[()]}"). Openers go on a stack; each closer must match the top.',
    cast:{sid:{name:'Sid reads',col:'teal',x:40},stacy:{name:'Stacy (stack)',col:'acc',glasses:1,x:585}},items:I,
    steps:[['Sid reads one bracket at a time. Stacy keeps the open ones on a stack.',1700],
      ...push(0,'{ opens: push it.'),...push(1,'[ opens: push it.'),...push(2,'( opens: push it.'),
      ...pop(3,2,') closes. The top of the stack is (, which matches.'),...pop(4,1,'] closes. The top is [, a match.'),...pop(5,0,'} closes. The top is {, a match.'),
      ['The stack is empty at the end, so the string is valid.',1700,['set','res',{t:'isValid → true',ok:1}],['jump','sid'],['party']],
      ['In "([)]", ] would meet ( on top of the stack, so that string returns false.',2400,['hush','stacy']]]};
})());

pfAdd('longest-substring',(()=>{
  const s='abcabcbb',cx=i=>20+i*54+23,I={win:pfFrame(16,32,54,56,'window'),best:pfText(470,50,'best = 0',{size:20,bold:1}),last:pfText(470,90,'',{size:15,col:'mute'})};
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(20+i*54,40,c,{w:46,h:42,size:20,sub:String(i)});});
  const W=(l,r)=>['set','win',{x:16+l*54,w:(r-l)*54+54}];
  const at=(r,l,best,cap,say,last)=>[[cap,1200,['walk','R',cx(r)+(l===r?26:12)],['walk','L',cx(l)-(l===r?26:12)],W(l,r),['set','best',{t:'best = '+best}],['set','last',{t:last}],['say','R',say],['set','c'+r,{hl:1}]],['',300,['set','c'+r,{hl:0}]]];
  return{title:'Watch Lin and Ray slide a window',sub:'lengthOfLongestSubstring("abcabcbb"). The window between them never holds a repeated letter.',
    cast:{L:{name:'left',col:'coral',x:31},R:{name:'right',col:'teal',x:55}},items:I,
    steps:[['Right moves one letter at a time. Left jumps forward only when a letter repeats.',1800],
      ...at(0,0,1,'a: new letter. Window "a".','new!','a→0'),...at(1,0,2,'b: new. Window "ab".','new!','a→0 b→1'),...at(2,0,3,'c: new. Window "abc", length 3.','new!','a→0 b→1 c→2'),
      ...at(3,1,3,'a again! It was at 0, so left jumps to 1. Window "bca".','repeat!','a→3 b→1 c→2'),
      ...at(4,2,3,'b again: left jumps to 2. Window "cab".','repeat!','a→3 b→4 c→2'),
      ...at(5,3,3,'c again: left jumps to 3. Window "abc".','repeat!','a→3 b→4 c→5'),
      ...at(6,5,3,'b again: it was at 4, so left jumps to 5. Window "cb".','repeat!','b→6 c→5'),
      ...at(7,7,3,'b again: left jumps to 7. Window "b".','repeat!','b→7'),
      ['The best window was 3 letters long, so the answer is 3. Each letter is visited once: O(n).',2400,['hush','R'],['set','best',{ok:1}],['party']]]};
})());

pfAdd('merge-intervals',(()=>{
  const X=v=>30+v*32,inp=[[8,10],[1,3],[15,18],[2,6]],I={axis:pfLine(X(0),250,X(18),250,{col:'line',draw:1,sw:2}),res:pfText(20,30,'',{size:18,bold:1,col:'ok'})};
  [0,3,6,9,12,15,18].forEach(v=>{I['t'+v]=pfText(X(v),268,String(v),{anchor:'middle',size:12,col:'mute'});});
  inp.forEach(([a,b],i)=>{I['i'+i]=pfBox(X(a),48+i*34,`${a}–${b}`,{w:X(b)-X(a),h:26,size:14});});
  I.o1=pfBox(X(1),196,'1–3',{w:X(3)-X(1),h:30,size:14,op:0,ok:1});I.o2=pfBox(X(8),196,'8–10',{w:X(10)-X(8),h:30,size:14,op:0,ok:1});I.o3=pfBox(X(15),196,'15–18',{w:X(18)-X(15),h:30,size:14,op:0,ok:1});
  return{title:'Watch Mia merge overlapping intervals',sub:'merge([[8,10],[1,3],[15,18],[2,6]]). Sort by start, then join each interval with the last one if they overlap.',
    cast:{mia:{name:'Mia merges',col:'teal',x:40}},h:420,gy:400,items:I,
    steps:[['Here are the intervals on a number line, in the order they came.',1700],
      ['First sort them by start: 1, 2, 8, 15.',1500,['move','i1',X(1),48],['move','i3',X(2),82],['move','i0',X(8),116],['move','i2',X(15),150]],
      ['[1, 3] starts the result.',1100,['walk','mia',X(2)],['set','i1',{hl:1}],['show','o1']],
      ['[2, 6] starts at 2, before 3 ends, so they overlap. Stretch the last one to 6.',1600,['walk','mia',X(4)],['set','i1',{hl:0}],['set','i3',{hl:1}],['set','o1',{w:X(6)-X(1),t:'1–6'}],['say','mia','2 ≤ 3: overlap!']],
      ['[8, 10] starts after 6, so it is a new interval.',1400,['walk','mia',X(9)],['set','i3',{hl:0}],['set','i0',{hl:1}],['show','o2'],['say','mia','8 > 6: new one.']],
      ['[15, 18] starts after 10: another new one.',1400,['walk','mia',X(16)],['set','i0',{hl:0}],['set','i2',{hl:1}],['show','o3'],['say','mia','15 > 10: new one.']],
      ['Result: [[1, 6], [8, 10], [15, 18]]. Touching intervals like [1, 4] and [4, 5] merge too.',2400,['set','i2',{hl:0}],['set','res',{t:'[[1, 6], [8, 10], [15, 18]]'}],['hush','mia'],['party']]]};
})());

pfAdd('max-subarray',(()=>{
  const N=[-2,1,-3,4,-1,2,1,-5,4],cx=i=>20+i*58+25,I={run:pfFrame(16,32,58,60,'current run'),here:pfText(20,130,'here = -2',{size:18}),best:pfText(220,130,'best = -2',{size:18,bold:1})};
  N.forEach((v,i)=>{I['c'+i]=pfBox(20+i*58,40,String(v),{w:50,h:42,size:18});});
  const R=(s,e)=>['set','run',{x:16+s*58,w:(e-s)*58+58}];
  const st=(i,s,here,best,cap,say)=>[[cap,1300,['walk','kay',cx(i)],R(s,i),['set','here',{t:'here = '+here}],['set','best',{t:'best = '+best}],['say','kay',say]]];
  return{title:'Watch Kay find the best run of numbers',sub:'maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) with Kadane’s algorithm.',
    cast:{kay:{name:'Kay keeps a running sum',col:'teal',x:45}},h:370,gy:350,items:I,
    steps:[['Kay walks once. At each number: keep adding to the run, or start a new run here?',1900,['say','kay','Start at -2.']],
      ...st(1,1,1,1,'1 beats -2 + 1, so start a new run at 1.','Start over: 1'),
      ...st(2,1,-2,1,'1 + -3 = -2 beats -3, so keep the run. Best is still 1.','Keep: -2'),
      ...st(3,3,4,4,'4 beats -2 + 4, so start fresh at 4. Best is now 4.','Start over: 4'),
      ...st(4,3,3,4,'4 + -1 = 3. Keep going.','Keep: 3'),
      ...st(5,3,5,5,'3 + 2 = 5. New best.','Keep: 5'),
      ...st(6,3,6,6,'5 + 1 = 6. New best!','Keep: 6!'),
      ...st(7,3,1,6,'6 + -5 = 1 still beats -5, so keep it. Best stays 6.','Keep: 1'),
      ...st(8,3,5,6,'1 + 4 = 5. Best stays 6.','Keep: 5'),
      ['The best run is [4, -1, 2, 1] with sum 6, found in one pass: O(n).',2400,R(3,6),['set','c3',{ok:1}],['set','c4',{ok:1}],['set','c5',{ok:1}],['set','c6',{ok:1}],['set','best',{ok:1}],['hush','kay'],['party']]]};
})());

pfAdd('binary-search',(()=>{
  const N=[1,3,5,7,9,11,13],cx=i=>30+i*82+32,I={tg:pfText(20,26,'target = 9',{size:18,bold:1}),lo:pfText(cx(0),130,'lo',{anchor:'middle',col:'coral',size:16}),hi:pfText(cx(6),130,'hi',{anchor:'middle',col:'acc',size:16})};
  N.forEach((v,i)=>{I['c'+i]=pfBox(30+i*82,40,String(v),{w:64,h:48,size:20,sub:String(i)});});
  return{title:'Watch Bo halve the search',sub:'binarySearch([1, 3, 5, 7, 9, 11, 13], 9). Bo always checks the middle and throws away half.',
    cast:{bo:{name:'Bo checks the middle',col:'teal',x:cx(3)}},items:I,
    steps:[['The array is sorted, so Bo can rule out half of it with each check.',1700],
      ['lo = 0, hi = 6, so mid = 3. nums[3] is 7.',1300,['walk','bo',cx(3)],['set','c3',{hl:1}],['say','bo','7 < 9']],
      ['7 is smaller than 9, so 9 must be on the right. lo = 4.',1400,['set','c0',{dim:1}],['set','c1',{dim:1}],['set','c2',{dim:1}],['set','c3',{dim:1,hl:0}],['move','lo',cx(4),130],['hush','bo']],
      ['mid = (4 + 6) >> 1 = 5. nums[5] is 11.',1300,['walk','bo',cx(5)],['set','c5',{hl:1}],['say','bo','11 > 9']],
      ['11 is bigger, so 9 is on the left. hi = 4.',1400,['set','c5',{dim:1,hl:0}],['set','c6',{dim:1}],['move','hi',cx(4),150],['hush','bo']],
      ['mid = 4. nums[4] is 9. Found it!',1400,['walk','bo',cx(4)],['set','c4',{ok:1}],['say','bo','9! Index 4.'],['jump','bo'],['party']],
      ['3 checks instead of 5: O(log n). If lo passes hi, the answer is -1.',2300,['hush','bo']]]};
})());

// ---------- TypeScript ----------
pfAdd('ts-pick',(()=>{
  const I={todo:pfFrame(20,30,280,140,'interface Todo'),pk:pfFrame(340,30,290,140,'MyPick<Todo, "title" | "done">'),
    kt:pfBox(34,44,'title: string',{w:250,h:32,size:15}),kd:pfBox(34,84,'done: boolean',{w:250,h:32,size:15}),kg:pfBox(34,124,'tags: string[]',{w:250,h:32,size:15}),
    nope:pfChip(80,250,'"nope"',{op:0,size:16})};
  return{title:'Watch Pip build Pick by hand',sub:'type MyPick<T, K extends keyof T> = { [P in K]: T[P] }.',
    cast:{pip:{name:'Pip picks keys',col:'teal',x:80},ts:{name:'TS checker',col:'acc',glasses:1,x:570}},h:380,gy:360,items:I,
    steps:[['K is "title" | "done". The mapped type [P in K] loops over those keys only.',1900],
      ['P = "title": copy title with its type, T["title"].',1300,['walk','pip',160],['set','kt',{hl:1}],['say','pip','title'],['move','kt',356,50,30]],
      ['P = "done": copy done: boolean.',1300,['set','kt',{hl:0,ok:1}],['set','kd',{hl:1}],['say','pip','done'],['move','kd',356,94,30]],
      ['tags is not in K, so it is left out.',1300,['set','kd',{hl:0,ok:1}],['set','kg',{dim:1}],['say','pip','Not tags.']],
      ['K extends keyof T: only real keys of Todo are allowed in K.',1300,['pick','pip','nope'],['say','pip','What about "nope"?']],
      ['"nope" is not a key of Todo, so the checker reports an error.',2000,['give','pip','ts','nope'],['set','nope',{bad:1}],['shake','ts'],['say','ts','Not a key of Todo!'],['hush','pip']],
      ['Result: { title: string; done: boolean }.',2200,['hide','nope'],['hush','ts'],['set','pk',{ok:1}],['party']]]};
})());

pfAdd('ts-deep-readonly',(()=>{
  const I={na:pfBox(30,30,'a: { … }',{w:180,h:36,size:15}),nb:pfBox(70,80,'b: number[ ]',{w:180,h:36,size:15}),nf:pfBox(320,30,'f: () => void',{w:200,h:36,size:15}),
    l1:pfLine(60,66,90,80,{col:'line',draw:1,sw:2}),wr:pfText(20,160,'',{size:16})};
  return{title:'Watch Rhea lock every level',sub:'DeepReadonly<{ a: { b: number[] }; f: () => void }>. Every property, at every depth, becomes readonly.',
    cast:{rhea:{name:'Rhea adds readonly',col:'teal',x:120}},items:I,
    steps:[['Rhea visits each property. If it is an object, she goes inside and does the same.',1800],
      ['a: add readonly. Its value is an object, so recurse into it.',1400,['walk','rhea',120],['set','na',{t:'readonly a: { … }',ok:1,w:220}],['say','rhea','readonly!']],
      ['b: add readonly, and the array becomes readonly number[] too.',1500,['walk','rhea',160],['set','nb',{t:'readonly b: readonly number[ ]',ok:1,w:290}],['say','rhea','Inside too!']],
      ['f is a function. T[K] extends Function, so it stays as it is.',1500,['walk','rhea',420],['set','nf',{t:'readonly f: () => void',hl:1,w:230}],['say','rhea','Leave functions.']],
      ['Now any write fails at compile time, even deep down.',1700,['set','wr',{t:'c.a.b.push(1) → error: readonly',bad:1}],['shake','rhea'],['say','rhea','Locked!']],
      ['Recursion makes it reach every level.',2000,['hush','rhea'],['party']]]};
})());

pfAdd('ts-group-by',(()=>{
  const I={odd:pfFrame(330,40,140,100,'"odd"'),even:pfFrame(490,40,140,100,'"even"'),ty:pfText(330,170,'Record<"odd" | "even", number[]>',{size:14,op:0})};
  [1,2,3].forEach((n,i)=>{I['n'+i]=pfChip(60+i*70,50,String(n));});
  const put=(i,cap,say,x,y)=>[[cap,1000,['walk','gus',60+i*70],['pick','gus','n'+i],['say','gus',say]],['',900,['drop','gus','n'+i,x,y],['hush','gus']]];
  return{title:'Watch Gus sort items into groups',sub:'groupBy([1, 2, 3], n => (n % 2 ? "odd" : "even")).',
    cast:{gus:{name:'Gus groups',col:'teal',x:60}},items:I,
    steps:[['For each item, the key function gives a group name. The item goes in that group.',1800],
      ...put(0,'1 % 2 is 1, so "odd".','odd',370,90),...put(1,'2 % 2 is 0, so "even".','even',530,90),...put(2,'3 is odd.','odd',430,90),
      ['K is inferred as "odd" | "even", so the type is Record<"odd" | "even", number[]>.',2200,['show','ty'],['set','odd',{ok:1}],['set','even',{ok:1}],['party']]]};
})());

pfAdd('ts-pluck',(()=>{
  const I={u1:pfBox(20,30,'{ name: "Asha", age: 30 }',{w:270,h:40,size:15}),u2:pfBox(20,80,'{ name: "Ravi", age: 25 }',{w:270,h:40,size:15}),
    out:pfFrame(330,30,300,90,'pluck(users, "name"): string[]'),a:pfChip(110,50,'"Asha"',{op:0,size:16}),r:pfChip(110,100,'"Ravi"',{op:0,size:16}),nope:pfChip(80,190,'"nope"',{op:0,size:16})};
  return{title:'Watch Pia pluck one key from each item',sub:'pluck(users, "name"). K extends keyof T, and the result type is T[K][].',
    cast:{pia:{name:'Pia plucks',col:'teal',x:80},ts:{name:'TS checker',col:'acc',glasses:1,x:570}},items:I,
    steps:[['key is "name", so T[K] is string and the result is string[].',1800],
      ['Item 1: take its name.',1000,['walk','pia',110],['set','u1',{hl:1}],['pick','pia','a']],
      ['',900,['drop','pia','a',400,75],['set','u1',{hl:0}]],
      ['Item 2: take its name.',1000,['set','u2',{hl:1}],['pick','pia','r']],
      ['',900,['drop','pia','r',500,75],['set','u2',{hl:0}],['set','out',{ok:1}]],
      ['With "age", T[K] is number, so the result would be number[].',1600,['say','pia','age → number[]']],
      ['"nope" is not a key, so the call does not compile.',2000,['hush','pia'],['pick','pia','nope']],
      ['',1700,['give','pia','ts','nope'],['set','nope',{bad:1}],['shake','ts'],['say','ts','Not a key!']],
      ['Types follow the key you pass in.',1600,['hide','nope'],['hush','ts'],['party']]]};
})());

pfAdd('ts-awaited',(()=>{
  const I={o:pfFrame(30,40,300,130,'Promise<…>'),i:pfFrame(60,66,240,90,'Promise<…>'),c:pfBox(130,90,'number',{w:100,h:40,size:17}),
    res:pfText(350,80,'',{size:15,bold:1}),b:pfChip(450,150,'boolean',{op:0,size:16})};
  return{title:'Watch Una unwrap a promise type',sub:'type MyAwaited<T> = T extends Promise<infer U> ? MyAwaited<U> : T.',
    cast:{una:{name:'Una unwraps',col:'teal',x:180}},items:I,
    steps:[['T is Promise<Promise<number>>, a gift box inside a gift box.',1800],
      ['Is T a Promise? Yes. infer U takes what is inside: Promise<number>.',1500,['say','una','Open it!'],['set','o',{hl:1}]],
      ['',800,['hide','o']],
      ['MyAwaited<U> asks again. U is a Promise too, so open it: number.',1500,['set','i',{hl:1}],['say','una','Again!']],
      ['',800,['hide','i']],
      ['number is not a Promise, so the recursion stops there.',1500,['set','c',{ok:1}],['say','una','Done: number'],['set','res',{t:'MyAwaited<…> = number',ok:1}],['jump','una']],
      ['A type that is not a promise, like boolean, stays the same.',2000,['show','b'],['set','res',{t:'MyAwaited<boolean> = boolean'}],['hush','una'],['party']]]};
})());

// ---------- Python ----------
pfAdd('py-reverse-words',(()=>{
  const W=['the','sky','is','blue'],I={src:pfText(20,36,'s = "the sky is blue"',{size:18}),sp:pfText(20,76,'s.split()',{size:14,col:'mute',op:0}),
    rv:pfText(360,76,'reversed',{size:14,col:'mute',op:0}),j:pfText(360,170,'',{size:18,col:'ok',bold:1})};
  W.forEach((w,i)=>{I['w'+i]=pfChip(50+i*72,110,w,{op:0,size:16});});
  const mv=(i,k)=>['',800,['move','w'+i,390+k*66,110,40]];
  return{title:'Watch Rex reverse the words',sub:'reverse_words("the sky is blue") returns "blue is sky the".',
    cast:{rex:{name:'Rex',col:'teal',x:300}},items:I,
    steps:[['split() with no argument cuts on any run of spaces and drops the empty bits.',1800,['show','sp'],['show','w0'],['show','w1'],['show','w2'],['show','w3']],
      ['reversed() walks the words from the end.',1400,['show','rv'],['say','rex','Last word first!']],
      mv(3,0),mv(2,1),mv(1,2),mv(0,3),
      ['" ".join puts exactly one space between them.',1800,['set','j',{t:'"blue is sky the"'}],['hush','rex'],['jump','rex'],['party']],
      ['Extra spaces at the start, end or middle disappear, because split() already dropped them.',2300]]};
})());

pfAdd('py-palindrome',(()=>{
  const s='Taco cat!',cx=i=>20+i*66+28,I={res:pfText(20,150,'',{size:20,bold:1})};
  [...s].forEach((c,i)=>{I['c'+i]=pfBox(20+i*66,40,c===' '?'␣':c,{w:56,h:46,size:20});});
  const cmp=(l,r,cap)=>[[cap,1300,['walk','L',cx(l)],['walk','R',cx(r)],['set','c'+l,{hl:1}],['set','c'+r,{hl:1}],['say','R',`${s[l].toLowerCase()} = ${s[r].toLowerCase()}`]],
    ['',600,['set','c'+l,{hl:0,ok:1}],['set','c'+r,{hl:0,ok:1}],['hush','R']]];
  return{title:'Watch two pointers check a palindrome',sub:'is_palindrome("Taco cat!"). Skip anything that is not a letter or digit, and ignore case.',
    cast:{L:{name:'left',col:'coral',x:cx(0)},R:{name:'right',col:'teal',x:cx(8)}},items:I,
    steps:[['Left starts at the front, right at the back. They walk towards each other.',1800],
      ['"!" is not a letter, so right skips it.',1300,['set','c8',{dim:1}],['walk','R',cx(7)],['say','R','skip !']],
      ...cmp(0,7,'T and t are the same letter once lowered.'),...cmp(1,6,'a and a match.'),...cmp(2,5,'c and c match.'),
      ['The space is skipped too.',1200,['set','c4',{dim:1}],['walk','L',cx(3)-26],['walk','R',cx(3)+26],['say','L','skip space']],
      ['The pointers met without a mismatch, so it is a palindrome.',1700,['set','c3',{ok:1}],['set','res',{t:'is_palindrome → True',ok:1}],['hush','L'],['jump','L'],['jump','R'],['party']],
      ['It uses O(1) extra space: no cleaned copy of the string.',2200]]};
})());

pfAdd('py-group-anagrams',(()=>{
  const W=['eat','tea','tan','ate','nat','bat'],K=['aet','aet','ant','aet','ant','abt'],B={aet:20,ant:225,abt:430},cnt={aet:0,ant:0,abt:0},I={};
  Object.keys(B).forEach(k=>{I['b'+k]=pfFrame(B[k],90,190,100,'key "'+k+'"');});W.forEach((w,i)=>{I['w'+i]=pfChip(50+i*92,40,w,{size:16});});
  const steps=[['Sort each word’s letters. Anagrams give the same sorted key.',1800]];
  W.forEach((w,i)=>{const k=K[i],n=cnt[k]++;steps.push([`"${w}" sorted is "${k}".`,1000,['walk','ana',50+i*92],['pick','ana','w'+i],['say','ana',`${w} → ${k}`]],
    ['',800,['drop','ana','w'+i,B[k]+40+n*58,140],['hush','ana']]);});
  steps.push(['groups.values(): [["eat","tea","ate"], ["tan","nat"], ["bat"]].',2400,['set','baet',{ok:1}],['set','bant',{ok:1}],['set','babt',{ok:1}],['party']]);
  return{title:'Watch Ana group anagrams',sub:'group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]) with a dict of lists.',
    cast:{ana:{name:'Ana sorts letters',col:'teal',x:50,by:250,bx:150}},items:I,steps};
})());

pfAdd('py-top-k',(()=>{
  const N=[1,1,1,2,2,3],I={res:pfFrame(470,30,160,90,'most_common(2)'),r1:pfChip(510,75,'1',{op:0}),r2:pfChip(580,75,'2',{op:0})},tx={1:40,2:180,3:320},c={1:0,2:0,3:0};
  N.forEach((v,i)=>{I['n'+i]=pfChip(40+i*60,40,String(v));});[1,2,3].forEach(v=>{I['t'+v]=pfBox(tx[v],100,`${v}: 0`,{w:120,h:44,size:17});});
  const steps=[['Counter goes through the list and counts each value.',1700]];
  N.forEach((v,i)=>{c[v]++;steps.push([`${v} → count ${c[v]}.`,800,['walk','cy',40+i*60],['move','n'+i,tx[v]+60,122,40],['set','t'+v,{t:`${v}: ${c[v]}`}]],['',200,['hide','n'+i]]);});
  steps.push(['most_common sorts by count: 1 (3 times), 2 (twice), 3 (once).',1700,['set','t1',{ok:1}],['set','t2',{ok:1}],['set','t3',{dim:1}],['say','cy','1, then 2']],
    ['Take the first 2 values: [1, 2].',2200,['show','r1'],['show','r2'],['hush','cy'],['party']]);
  return{title:'Watch Cy count and pick the top values',sub:'top_k_frequent([1, 1, 1, 2, 2, 3], 2) with collections.Counter.',
    cast:{cy:{name:'Cy counts',col:'teal',x:40}},items:I,steps};
})());

pfAdd('py-flatten',(()=>{
  const I={f1:pfFrame(16,24,370,120,''),f2:pfFrame(80,34,240,100,''),f3:pfFrame(144,44,166,80,''),f4:pfFrame(210,54,90,60,''),
    out:pfFrame(410,30,220,70,'list(walk(items))'),n1:pfBox(26,62,'1',{w:44,h:40}),n2:pfBox(90,62,'2',{w:44,h:40}),n3:pfBox(154,62,'3',{w:44,h:40}),
    n4:pfBox(232,64,'4',{w:44,h:40}),n5:pfBox(332,62,'5',{w:44,h:40})};
  const y=(id,k,cx,cap)=>[[cap,900,['walk','gen',cx]],['',800,['hop','gen'],['say','gen','yield '+id.slice(1)],['move',id,418+k*42,45,40]]];
  return{title:'Watch a generator flatten nested lists',sub:'flatten([1, [2, [3, [4]], 5]]). walk yields numbers and uses yield from for inner lists.',
    cast:{gen:{name:'walk() generator',col:'teal',x:48}},items:I,
    steps:[['walk loops over the list. A number is yielded; a list is handed to walk again.',1800],
      ...y('n1',0,48,'1: yield it.'),
      ['A list: yield from walk(it).',1100,['hide','f2'],['hush','gen']],...y('n2',1,112,'2: yield it.'),
      ['Another list: yield from again.',1000,['hide','f3'],['hush','gen']],...y('n3',2,176,'3: yield it.'),
      ['One more list.',900,['hide','f4'],['hush','gen']],...y('n4',3,254,'4: yield it.'),
      ['Back in the outer list, 5 comes next.',900,['hush','gen']],...y('n5',4,354,'5: yield it.'),
      ['list() collects everything: [1, 2, 3, 4, 5].',2300,['hide','f1'],['set','out',{ok:1}],['hush','gen'],['party']]]};
})());

pfAdd('py-merge-sorted',(()=>{
  const A=[1,3,5],B=[2,4,6],ax=k=>66+k*62,I={la:pfText(20,58,'a',{col:'mute',size:16}),lb:pfText(20,138,'b',{col:'mute',size:16}),out:pfFrame(260,30,370,70,'out'),
    pi:pfText(ax(0),98,'i ↑',{anchor:'middle',col:'coral',size:15,bold:1}),pj:pfText(ax(0),178,'j ↑',{anchor:'middle',col:'teal',size:15,bold:1})};
  A.forEach((v,i)=>{I['a'+i]=pfBox(40+i*62,32,String(v),{w:52,h:42});});B.forEach((v,i)=>{I['b'+i]=pfBox(40+i*62,112,String(v),{w:52,h:42});});
  const ox=k=>272+k*58;
  const take=(id,k,cap,say,i,j)=>[[cap,1100,['say','mira',say],['set',id,{hl:1}]],
    ['',800,['move',id,ox(k),44,40],['set',id,{hl:0,ok:1}],['move','pi',ax(i),98],['move','pj',ax(j),178]]];
  return{title:'Watch Mira merge two sorted lists',sub:'merge_sorted([1, 3, 5], [2, 4, 6]). Each step takes the smaller of the two front items.',
    cast:{mira:{name:'Mira merges',col:'acc',glasses:1,x:450}},items:I,
    steps:[['i points at the front of a, j at the front of b. Mira compares the two items they point at.',1800],
      ...take('a0',0,'1 ≤ 2: take 1 from a. i moves on.','1 ≤ 2',1,0),
      ...take('b0',1,'3 > 2: take 2 from b. j moves on.','3 > 2',1,1),
      ...take('a1',2,'3 ≤ 4: take 3.','3 ≤ 4',2,1),
      ...take('b1',3,'5 > 4: take 4.','5 > 4',2,2),
      ...take('a2',4,'5 ≤ 6: take 5. a is now used up.','5 ≤ 6',3,2),
      ['a is empty, so extend out with what is left of b: 6.',1300,['hide','pi'],['say','mira','Add the rest.'],['move','b2',ox(5),44,40],['set','b2',{ok:1}],['hide','pj']],
      ['[1, 2, 3, 4, 5, 6] in O(len(a) + len(b)) without sorting.',2300,['set','out',{ok:1}],['hush','mira'],['jump','mira'],['party']]]};
})());

pfAdd('py-memoize',(()=>{
  const I={cache:pfFrame(20,24,250,150,'cache'),nm:pfText(300,40,'fib.__name__ → "fib" (functools.wraps)',{size:14,col:'mute'}),
    e1:pfText(34,56,'(1,) → 1',{size:16,op:0}),e0:pfText(34,82,'(0,) → 0',{size:16,op:0}),e2:pfText(34,108,'(2,) → 1',{size:16,op:0}),e3:pfText(34,134,'(3,) → 2',{size:16,op:0}),e4:pfText(150,56,'(4,) → 3',{size:16,op:0}),
    call:pfText(300,80,'',{size:18})};
  return{title:'Watch the wrapper cache fib',sub:'@memoize def fib(n). The wrapper checks its cache before calling the real fib.',
    cast:{w:{name:'wrapper',col:'acc',glasses:1,x:340},f:{name:'fib',col:'coral',hat:1,x:520}},items:I,
    steps:[['Every call goes through the wrapper first. Its cache is keyed by the argument tuple.',1900],
      ['fib(4) needs fib(3) and fib(2). fib(3) needs fib(2) and fib(1)…',1700,['set','call',{t:'fib(4)'}],['say','f','I need smaller ones.']],
      ['The smallest ones are worked out first and saved: (1,) and (0,).',1500,['show','e1'],['show','e0'],['say','w','Saved.'],['hush','f']],
      ['(2,) = 1 + 0 = 1. Saved.',1200,['show','e2']],
      ['(3,) = 1 + 1 = 2. Saved.',1200,['show','e3']],
      ['fib(4) needs fib(2) again. It is in the cache, so the real fib is not called.',1700,['set','e2',{hl:1}],['say','w','Cached!'],['nod','w']],
      ['(4,) = 2 + 1 = 3. Saved.',1200,['set','e2',{hl:0}],['show','e4'],['hush','w']],
      ['Calling fib(4) again returns 3 straight from the cache.',1600,['set','e4',{hl:1}],['say','w','3, instantly.'],['say','f','Zzz…']],
      ['Each n is worked out once, so fib(80) is fast. wraps keeps the name and docstring.',2400,['set','e4',{hl:0}],['hush','w'],['hush','f'],['party']]]};
})());

pfAdd('py-chunked',(()=>{
  const I={src:pfText(20,26,'range(7)',{col:'mute',size:14}),ch:pfFrame(200,120,180,58,'chunk'),yl:pfFrame(420,24,210,150,'yielded')};
  for(let i=0;i<7;i++)I['n'+i]=pfChip(40+i*48,52,String(i),{size:17});
  const slot=k=>230+k*58,row=(r,k)=>[450+k*52,60+r*40];
  const st=[['chunked reads one item at a time and fills a chunk of 3.',1800]];
  const add=(i,k)=>st.push([`Read ${i}.`,700,['move','n'+i,slot(k),149,40]]);
  const yld=(ids,r,cap)=>st.push([cap,1300,['say','pax','yield!'],['jump','pax'],['set','ch',{ok:1}],...ids.map((id,k)=>['move','n'+id,row(r,k)[0],row(r,k)[1],30])],['',300,['set','ch',{ok:0}],['hush','pax']]);
  add(0,0);add(1,1);add(2,2);yld([0,1,2],0,'The chunk is full: yield [0, 1, 2], then start a new one.');
  add(3,0);add(4,1);add(5,2);yld([3,4,5],1,'Full again: yield [3, 4, 5].');
  add(6,0);st.push(['The iterable runs out with one item in the chunk.',1200,['say','pax','No more items.']]);
  yld([6],2,'The last, shorter chunk is yielded too: [6].');
  st.push(['Only what is needed is read, so it works on an endless iterable too.',2300,['party']]);
  return{title:'Watch Pax pack items into chunks',sub:'list(chunked(range(7), 3)) gives [[0, 1, 2], [3, 4, 5], [6]].',
    cast:{pax:{name:'Pax packs',col:'teal',x:290,by:255,bx:-170}},items:I,steps:st};
})());

// ---------- SQL ----------
pfAdd('sql-second-salary',(()=>{
  const R=[['Asha',90000],['Ravi',75000],['Meera',90000],['John',60000]],I={res:pfText(20,240,'',{size:18,bold:1}),q:pfText(300,26,'',{size:15,col:'mute'})};
  R.forEach(([n,s],i)=>{I['r'+i]=pfBox(20,40+i*42,`${n} · ${s}`,{w:200,h:34,size:15});});
  [90000,75000,60000].forEach((s,i)=>{I['d'+i]=pfChip(380,60+i*46,String(s),{op:0,size:17});});I.dup=pfChip(380,60,'90000',{op:0,size:17});
  return{title:'Watch Sal find the second highest salary',sub:'SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 1.',
    cast:{sal:{name:'Sal sorts salaries',col:'teal',x:560,by:255,bx:-200}},items:I,
    steps:[['Two people earn 90000, so the second highest is not just the second row.',1900],
      ['DISTINCT keeps each salary once. The second 90000 disappears.',1700,['set','q',{t:'SELECT DISTINCT salary'}],['show','d0'],['show','d1'],['show','d2'],['show','dup'],['say','sal','One 90000 is enough.']],
      ['',900,['set','dup',{bad:1}],['hide','dup']],
      ['ORDER BY salary DESC: 90000, 75000, 60000.',1400,['set','q',{t:'ORDER BY salary DESC'}],['hush','sal']],
      ['OFFSET 1 skips the top one.',1300,['set','q',{t:'OFFSET 1'}],['set','d0',{bad:1}],['say','sal','Skip 90000.']],
      ['LIMIT 1 takes the next: 75000.',1400,['set','q',{t:'LIMIT 1'}],['set','d1',{ok:1}],['say','sal','75000!'],['jump','sal']],
      ['Wrapped in SELECT ( … ), a missing second salary gives one row with NULL, not no rows.',2400,['set','res',{t:'second_salary = 75000',ok:1}],['hush','sal'],['party']]]};
})());

pfAdd('sql-above-manager',(()=>{
  const E=[[1,'Asha',70000,3],[2,'Ravi',80000,4],[3,'Meera',60000,null],[4,'John',90000,null],[5,'Zoya',65000,3]],y=i=>24+i*36,I={res:pfText(20,240,'',{size:18,bold:1}),
    le:pfText(20,16,'e (employee)',{size:12,col:'mute'}),lm:pfText(390,16,'m (manager)',{size:12,col:'mute'})};
  E.forEach(([id,n,s,m],i)=>{I['e'+i]=pfBox(20,y(i),`${id} ${n} · ${s} · mgr ${m??'–'}`,{w:250,h:30,size:14});I['m'+i]=pfBox(390,y(i),`${id} ${n} · ${s}`,{w:180,h:30,size:14});
    if(m)I['l'+i]=pfLine(270,y(i)+15,390,y(m-1)+15,{col:'acc'});});
  const chk=(i,cap,say,ok)=>[[cap,1300,['set','e'+i,{hl:1}],['set','m'+(E[i][3]-1),{hl:1}],['set','l'+i,{draw:1}],['say','mo',say]],
    ['',800,['set','e'+i,ok?{hl:0,ok:1}:{hl:0,bad:1}],['set','m'+(E[i][3]-1),{hl:0}],['set','l'+i,{op:ok?1:.25}],...(ok?[['nod','mo']]:[['shake','mo']])]];
  return{title:'Watch Mo compare each employee with their manager',sub:'A self join: employees e JOIN employees m ON e.manager_id = m.id.',
    cast:{mo:{name:'Mo compares',col:'teal',x:575,by:255,bx:-190}},items:I,
    steps:[['The same table is used twice: once as employees, once as managers.',1800],
      ...chk(0,'Asha (70000) has manager 3, Meera (60000).','70000 > 60000 ✓',1),
      ...chk(1,'Ravi (80000) has manager 4, John (90000).','80000 < 90000 ✗',0),
      ['Meera and John have no manager, so the inner JOIN drops them.',1500,['set','e2',{dim:1}],['set','e3',{dim:1}],['say','mo','No manager: skip.']],
      ...chk(4,'Zoya (65000) has manager 3, Meera (60000).','65000 > 60000 ✓',1),
      ['WHERE e.salary > m.salary keeps Asha and Zoya. ORDER BY name.',2400,['set','res',{t:'Asha, Zoya',ok:1}],['hush','mo'],['party']]]};
})());

pfAdd('sql-dept-summary',(()=>{
  const D=[['Engineering',20],['Sales',225],['Legal',430]],E=[['Asha 90000',0],['Ravi 75000',0],['Meera 60000',1],['John 81000',0]],I={},cnt=[0,0,0];
  D.forEach(([n,x],i)=>{I['d'+i]=pfFrame(x,76,190,124,n);I['s'+i]=pfText(x+95,226,'',{size:14,anchor:'middle'});I['v'+i]=pfText(x+95,250,'',{size:14,anchor:'middle'});});
  E.forEach(([t],i)=>{I['p'+i]=pfChip(80+i*150,32,t,{size:14});});
  const st=[['LEFT JOIN puts each employee under their department, and keeps every department.',1900]];
  E.forEach(([t,d],i)=>{const k=cnt[d]++;st.push([`${t.split(' ')[0]} joins ${D[d][0]}.`,1000,['walk','dot',D[d][1]+95],['move','p'+i,D[d][1]+95,104+k*34,40]]);});
  st.push(['GROUP BY: Engineering has 3 people, average (90000 + 75000 + 81000) / 3 = 82000.',1800,['set','s0',{t:'headcount 3',ok:1}],['set','v0',{t:'avg 82000',ok:1}],['set','d0',{ok:1}]],
    ['Sales has 1 person, average 60000.',1400,['set','s1',{t:'headcount 1',ok:1}],['set','v1',{t:'avg 60000',ok:1}],['set','d1',{ok:1}]],
    ['Legal has nobody. COUNT(e.id) counts no NULLs, so 0, and AVG is NULL.',1900,['set','s2',{t:'headcount 0',hl:1}],['set','v2',{t:'avg NULL',hl:1}],['say','dot','Still listed!']],
    ['Sorted by headcount, then name: Engineering, Sales, Legal.',2300,['hush','dot'],['party']]);
  return{title:'Watch Dot count people per department',sub:'departments LEFT JOIN employees, GROUP BY department, COUNT and AVG.',
    cast:{dot:{name:'Dot counts',col:'teal',x:115,by:330,bx:150}},h:400,gy:380,items:I,steps:st};
})());

pfAdd('sql-duplicate-emails',(()=>{
  const U=['a@x.com','b@x.com','a@x.com','c@x.com','b@x.com','a@x.com'],G={'a@x.com':20,'b@x.com':225,'c@x.com':430},c={'a@x.com':0,'b@x.com':0,'c@x.com':0},I={res:pfText(20,258,'',{size:16,bold:1})};
  Object.keys(G).forEach((e,i)=>{I['g'+i]=pfFrame(G[e],80,190,120,e);I['n'+i]=pfText(G[e]+95,224,'',{anchor:'middle',size:15});});
  U.forEach((e,i)=>{I['u'+i]=pfChip(56+i*104,34,e,{size:13});});
  const st=[['GROUP BY email puts rows with the same email together.',1800]];
  U.forEach((e,i)=>{const k=c[e]++;st.push([`Row ${i+1}: ${e}.`,750,['walk','gil',G[e]+95],['move','u'+i,G[e]+95,112+k*28,40]]);});
  st.push(['COUNT(*): a@x.com 3, b@x.com 2, c@x.com 1.',1600,['set','n0',{t:'times 3'}],['set','n1',{t:'times 2'}],['set','n2',{t:'times 1'}]],
    ['HAVING COUNT(*) > 1 keeps only the groups that repeat.',1700,['set','g0',{ok:1}],['set','g1',{ok:1}],['set','g2',{dim:1}],['say','gil','c@x.com is unique.']],
    ['Result: a@x.com (3) and b@x.com (2), sorted by email.',2300,['set','res',{t:'a@x.com · 3,  b@x.com · 2',ok:1}],['hush','gil'],['party']]);
  return{title:'Watch Gil group repeated emails',sub:'SELECT email, COUNT(*) AS times FROM users GROUP BY email HAVING COUNT(*) > 1.',
    cast:{gil:{name:'Gil groups',col:'teal',x:115,by:330,bx:150}},h:420,gy:400,items:I,steps:st};
})());

pfAdd('sql-no-orders',(()=>{
  const C=[[1,'Asha'],[2,'Ravi'],[3,'Meera'],[4,'John']],O=[[1,1],[2,3],[3,1]],y=i=>30+i*40,I={res:pfText(20,240,'',{size:18,bold:1})};
  C.forEach(([id,n],i)=>{I['c'+i]=pfBox(20,y(i),`${n} (id ${id})`,{w:180,h:32,size:15});});
  O.forEach(([id,c],i)=>{I['o'+i]=pfBox(420,y(i),`order ${id} · customer ${c}`,{w:210,h:32,size:14});});
  [[0,0],[0,2],[2,1]].forEach(([ci,oi])=>{I[`l${ci}${oi}`]=pfLine(200,y(ci)+16,420,y(oi)+16,{col:'acc'});});
  const chk=(i,links,cap,say,keep)=>[[cap,1400,['set','c'+i,{hl:1}],...links.map(oi=>['set',`l${i}${oi}`,{draw:1}]),...links.map(oi=>['set','o'+oi,{hl:1}]),['say','nia',say]],
    ['',800,['set','c'+i,keep?{hl:0,ok:1}:{hl:0,bad:1,dim:1}],...links.map(oi=>['set',`l${i}${oi}`,{op:0}]),...links.map(oi=>['set','o'+oi,{hl:0}]),...(keep?[['nod','nia']]:[['shake','nia']])]];
  return{title:'Watch Nia find customers who never ordered',sub:'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id).',
    cast:{nia:{name:'Nia checks orders',col:'teal',x:310,by:255,bx:150}},items:I,
    steps:[['For each customer, Nia asks: is there any order with this customer’s id?',1800],
      ...chk(0,[0,2],'Asha (1) has orders 1 and 3. An order exists: skip.','Has orders: skip',0),
      ...chk(1,[],'Ravi (2): no order has customer 2. Keep him.','None: keep!',1),
      ...chk(2,[1],'Meera (3) has order 2. Skip.','Has orders: skip',0),
      ...chk(3,[],'John (4): no orders. Keep him.','None: keep!',1),
      ['ORDER BY name: John, Ravi.',1700,['set','res',{t:'John, Ravi',ok:1}],['hush','nia'],['party']],
      ['Avoid NOT IN here: one NULL customer_id in orders makes NOT IN return no rows at all.',2400]]};
})());

pfAdd('sql-top-earner-dept',(()=>{
  const I={eng:pfFrame(20,24,290,170,'PARTITION BY Engineering'),sal:pfFrame(330,24,300,124,'PARTITION BY Sales'),res:pfText(20,240,'',{size:16,bold:1}),
    e0:pfBox(34,44,'Ravi · 75000',{w:200,h:34,size:15}),e1:pfBox(34,90,'Asha · 90000',{w:200,h:34,size:15}),e2:pfBox(34,136,'John · 90000',{w:200,h:34,size:15}),
    s0:pfBox(344,44,'Zoya · 55000',{w:200,h:34,size:15}),s1:pfBox(344,90,'Meera · 60000',{w:200,h:34,size:15})};
  ['r1','r2','r3','q1','q2'].forEach((id,i)=>{I[id]=pfText(i<3?262:572,[67,113,159,67,113][i],'',{size:16,bold:1,anchor:'middle'});});
  return{title:'Watch Ray rank salaries in each department',sub:'RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC), then keep rank 1.',
    cast:{ray:{name:'Ray ranks',col:'teal',x:585,by:255,bx:-200}},items:I,
    steps:[['PARTITION BY splits the rows into one group per department. Each group is ranked on its own.',1900],
      ['ORDER BY salary DESC inside each group.',1500,['move','e0',34,136],['move','e1',34,44],['move','e2',34,90],['move','s0',344,90],['move','s1',344,44]],
      ['Asha and John tie at 90000, so RANK gives both 1. Ravi is 3, because RANK skips 2.',1900,['set','r1',{t:'1'}],['set','r2',{t:'1'}],['set','r3',{t:'3'}],['say','ray','A tie: both rank 1.']],
      ['In Sales, Meera is 1 and Zoya is 2.',1500,['set','q1',{t:'1'}],['set','q2',{t:'2'}],['hush','ray']],
      ['WHERE rnk = 1 keeps the top of each group, ties included.',1700,['set','e1',{ok:1}],['set','e2',{ok:1}],['set','s1',{ok:1}],['set','e0',{dim:1}],['set','s0',{dim:1}],['say','ray','Keep the 1s.']],
      ['Engineering: Asha and John. Sales: Meera. ROW_NUMBER would wrongly drop one of the tied pair.',2600,['set','res',{t:'Engineering Asha · Engineering John · Sales Meera',ok:1}],['hush','ray'],['party']]]};
})());

pfAdd('sql-running-total',(()=>{
  const O=[['01-01',100],['01-01',200],['01-02',150],['01-04',50],['01-04',25]],I={h1:pfText(295,28,'day',{size:14,col:'mute',anchor:'middle'}),h2:pfText(390,28,'daily',{size:14,col:'mute',anchor:'middle'}),h3:pfText(485,28,'running',{size:14,col:'mute',anchor:'middle'})};
  O.forEach(([d,a],i)=>{I['o'+i]=pfBox(20,40+i*38,`${d} · ${a}`,{w:150,h:30,size:14});});
  ['01-01','01-02','01-04'].forEach((d,i)=>{I['d'+i]=pfBox(250,40+i*46,d,{w:90,h:36,size:15});I['s'+i]=pfBox(350,40+i*46,'',{w:80,h:36,size:16});I['r'+i]=pfBox(440,40+i*46,'',{w:90,h:36,size:16});});
  return{title:'Watch Tess build a running total',sub:'SUM(amount) per day with GROUP BY, then SUM(SUM(amount)) OVER (ORDER BY day).',
    cast:{tess:{name:'Tess adds up',col:'teal',x:572,by:255,bx:-200}},items:I,
    steps:[['First GROUP BY day adds up each day’s orders.',1700],
      ['2024-01-01: 100 + 200 = 300.',1300,['set','o0',{hl:1}],['set','o1',{hl:1}],['set','s0',{t:'300',ok:1}]],
      ['2024-01-02: 150.',1100,['set','o0',{hl:0,dim:1}],['set','o1',{hl:0,dim:1}],['set','o2',{hl:1}],['set','s1',{t:'150',ok:1}]],
      ['2024-01-04: 50 + 25 = 75.',1200,['set','o2',{hl:0,dim:1}],['set','o3',{hl:1}],['set','o4',{hl:1}],['set','s2',{t:'75',ok:1}]],
      ['Now the window function runs over the grouped rows, in day order.',1500,['set','o3',{hl:0,dim:1}],['set','o4',{hl:0,dim:1}],['say','tess','Keep adding!']],
      ['Day 1: running = 300.',1100,['set','r0',{t:'300',hl:1}]],
      ['Day 2: 300 + 150 = 450.',1200,['set','r0',{hl:0}],['set','r1',{t:'450',hl:1}]],
      ['Day 3: 450 + 75 = 525.',1200,['set','r1',{hl:0}],['set','r2',{t:'525',hl:1}],['jump','tess']],
      ['GROUP BY runs first, then the window adds the daily totals in order.',2300,['set','r2',{hl:0}],['set','r0',{ok:1}],['set','r1',{ok:1}],['set','r2',{ok:1}],['hush','tess'],['party']]]};
})());

// ---------- DSA problems with an array and one or two walkers ----------
// a: the values. cast: the names of the walkers. Each step is [caption, positions of the walkers, options].
// Options: say: [walker, text], note: the text on the right, hl/ok/dim: indexes to mark (they stay marked until the next step
// that names that look), swap: [i, j] trades two boxes, put: {index: value} changes a value, ms: length of the step.
const pfWalk=(id,o)=>pfAdd(id,(()=>{
  const n=o.a.length,w=Math.min(62,Math.floor(600/n)),x0=(640-n*w)/2,X=i=>x0+i*w+3,C=i=>x0+i*w+w/2,who=['a','b','c'],cast={},I={note:pfText(320,26,o.note||'',{anchor:'middle',size:19,bold:1})};
  const cols=['teal','coral','acc'];o.cast.forEach((nm,k)=>{cast[who[k]]={name:nm,col:cols[k],x:C(o.at?o.at[k]:0),glasses:k===2?1:0};});
  o.a.forEach((v,i)=>{I['c'+i]=pfBox(X(i),54,String(v),{w:w-6,h:46,size:Math.min(20,Math.floor((w-10)/(String(v).length*.62)))});I['i'+i]=pfText(C(i),119,String(i),{anchor:'middle',size:13,col:'mute'});});
  const box=o.a.map((v,i)=>i),look={hl:[],ok:[],dim:[]};
  const steps=[[o.intro,2000]].concat(o.steps.map(([cap,at,q],si)=>{q=q||{};const acts=[];
    // Two walkers on one spot stand side by side.
    at.forEach((p,k)=>{if(p==null)return;const same=at.filter(z=>z===p).length>1,off=same?(at.indexOf(p)===k?-20:20):0;acts.push(['walk',who[k],Math.max(20,Math.min(620,C(p)+off))]);});
    ['hl','ok','dim'].forEach(l=>{if(q[l]){look[l].filter(i=>!q[l].includes(i)).forEach(i=>acts.push(['set','c'+i,{[l]:0}]));q[l].forEach(i=>acts.push(['set','c'+i,{[l]:1}]));look[l]=q[l].slice();}});
    if(q.swap){const [i,j]=q.swap;if(i!==j){acts.push(['move','c'+box[i],X(j),54,24],['move','c'+box[j],X(i),54,-20]);[box[i],box[j]]=[box[j],box[i]];}}
    if(q.put)for(const i in q.put)acts.push(['set','c'+box[i],{t:String(q.put[i])}]);
    if(q.note!=null)acts.push(['set','note',{t:q.note}]);if(q.good)acts.push(['set','note',{ok:1}]);
    if(q.say)acts.push(['say',who[q.say[0]],q.say[1]]);if(si===o.steps.length-1)acts.push(['party'],...o.cast.map((c,k)=>['hush',who[k]]));
    return [cap,q.ms||1700,...acts];}));
  return{title:o.title,sub:o.sub,cast,items:I,steps};
})());
// Marks (hl, ok, dim) belong to boxes. In scenes with swaps they name the box by its starting index.

// pfGraph: boxes placed anywhere (tree nodes, graph nodes, list nodes, grid cells) with lines between them.
// nodes {key: [x, y, label]} (x is the centre, y the top), edges [[from, to], ...], cast and walkers as in pfWalk.
// Each step is [caption, at, q]: at names the node each walker stands under (null stays put), and q may hold
// hl, ok, dim and bad (lists of node keys, kept until changed), put {key: label}, edge {'a-b': colour or 'dim' or 'off'},
// point {'a-b': key} (the line from a now points at another node), note, good, say [walker, text] and ms.
const pfGraph=(id,o)=>pfAdd(id,(()=>{
  const W=o.w||46,Hh=o.h||36,who=['a','b','c'],cast={},cols=['teal','coral','acc'],N=o.nodes,I={note:pfText(320,o.noteY||22,o.note||'',{anchor:'middle',size:18,bold:1})};
  const X=k=>N[k][0],Y=k=>N[k][1]+Hh/2,clampX=x=>Math.max(20,Math.min(620,x));
  o.cast.forEach((nm,k)=>{cast[who[k]]={name:nm,col:cols[k],x:clampX(o.at&&o.at[k]!=null?X(o.at[k]):60+k*80),glasses:k===2?1:0};});
  (o.edges||[]).forEach(([a,b])=>{I['e:'+a+'-'+b]=pfLine(X(a),Y(a),X(b),Y(b),{draw:1,col:'line',sw:3});});
  for(const k in N){const t=String(N[k][2]);I['n:'+k]=pfBox(X(k)-W/2,N[k][1],t,{w:W,h:Hh,size:Math.min(19,Math.floor((W-8)/(Math.max(1,t.length)*.62)))});}
  const look={hl:[],ok:[],dim:[],bad:[]};
  const steps=[[o.intro,2000]].concat(o.steps.map(([cap,at,q],si)=>{q=q||{};const acts=[];
    (at||[]).forEach((k,j)=>{if(k==null)return;const same=at.filter(z=>z===k).length>1,off=same?(at.indexOf(k)===j?-20:20):0;acts.push(['walk',who[j],clampX(X(k)+off)]);});
    ['hl','ok','dim','bad'].forEach(l=>{if(q[l]){look[l].filter(k=>!q[l].includes(k)).forEach(k=>acts.push(['set','n:'+k,{[l]:0}]));q[l].forEach(k=>acts.push(['set','n:'+k,{[l]:1}]));look[l]=q[l].slice();}});
    if(q.put)for(const k in q.put)acts.push(['set','n:'+k,{t:String(q.put[k])}]);
    if(q.edge)for(const e in q.edge){const v=q.edge[e];acts.push(['set','e:'+e,v==='dim'?{dim:1}:v==='off'?{draw:0}:{col:v,dim:0,draw:1}]);}
    if(q.point)for(const e in q.point){const to=q.point[e];acts.push(['set','e:'+e,{x2:X(to),y2:Y(to),col:'yel'}]);}
    if(q.note!=null)acts.push(['set','note',{t:q.note}]);if(q.good)acts.push(['set','note',{ok:1}]);
    if(q.say)acts.push(['say',who[q.say[0]],q.say[1]]);if(si===o.steps.length-1)acts.push(['party'],...o.cast.map((c,k)=>['hush',who[k]]));
    return [cap,q.ms||1700,...acts];}));
  return{title:o.title,sub:o.sub,cast,items:I,steps};
})());

pfWalk('contains-duplicate',{title:'Watch Sam look for a repeat',sub:'nums = [4, 7, 1, 7]. The set remembers every number Sam has seen.',a:[4,7,1,7],cast:['Sam'],note:'set: { }',
  intro:'Sam walks along the array. Before saving a number, Sam asks: have I seen it?',steps:[
  ['4 is new. Add it to the set.',[0],{hl:[0],note:'set: { 4 }',say:[0,'New!']}],['7 is new. Add it.',[1],{hl:[1],note:'set: { 4, 7 }',say:[0,'New!']}],['1 is new. Add it.',[2],{hl:[2],note:'set: { 4, 7, 1 }',say:[0,'New!']}],
  ['7 is already in the set. Return true.',[3],{hl:[],ok:[1,3],note:'7 is in the set → true',good:1,say:[0,'Seen it!']}],['Each question to the set takes O(1) on average, so the whole walk is O(n).',[3],{ms:2400}]]});
pfWalk('buy-sell-stock',{title:'Watch Pia find the best trade',sub:'prices = [7, 1, 5, 3, 6, 4]. Pia remembers the lowest price so far.',a:[7,1,5,3,6,4],cast:['Pia'],note:'low = –   best = 0',
  intro:'Each day Pia asks: if I sold today, how much would I make?',steps:[
  ['Day 0: the lowest price so far is 7.',[0],{hl:[0],note:'low = 7   best = 0'}],['Day 1: 1 is a new lowest price.',[1],{hl:[1],note:'low = 1   best = 0',say:[0,'Cheaper!']}],['Day 2: selling at 5 makes 5 − 1 = 4.',[2],{note:'low = 1   best = 4',say:[0,'+4']}],
  ['Day 3: selling at 3 makes 2. The best stays 4.',[3],{say:[0,'+2']}],['Day 4: selling at 6 makes 6 − 1 = 5, a new best.',[4],{hl:[],ok:[1,4],note:'low = 1   best = 5',say:[0,'+5']}],['Day 5: selling at 4 makes 3. The best stays 5.',[5],{say:[0,'+3']}],['Return 5. One walk and two variables: O(n) time, O(1) space.',[5],{note:'return 5',good:1,ms:2400}]]});
pfWalk('move-zeroes',{title:'Watch Reed and Wren move the zeroes',sub:'nums = [0, 1, 0, 3, 12]. Reed reads every number. Wren stands where the next one goes.',a:[0,1,0,3,12],cast:['read','write'],at:[0,0],
  intro:'Everything to the left of write is finished.',steps:[
  ['nums[0] is 0. Only read moves on.',[1,0],{say:[0,'A zero.']}],['1 isn’t 0. Swap it to the write position.',[1,0],{swap:[1,0],ok:[1],say:[0,'Swap!']}],['write moves on. The next number is 0, so read skips it.',[2,1],{say:[0,'A zero.']}],
  ['3 isn’t 0. Swap it with the 0 at index 1.',[3,1],{swap:[3,1],ok:[1,3],say:[0,'Swap!']}],['12 isn’t 0. Swap it with the 0 at index 2.',[4,2],{swap:[4,2],ok:[1,3,4],say:[0,'Swap!']}],['Done: [1, 3, 12, 0, 0]. The order is kept, and no second array was needed.',[4,3],{note:'O(n) time, O(1) space',good:1,ms:2600}]]});
pfWalk('rotate-array',{title:'Watch Lin and Ray rotate an array',sub:'nums = [1, 2, 3, 4, 5], k = 2. Three reversals do it.',a:[1,2,3,4,5],cast:['left','right'],at:[0,4],note:'1. Reverse everything',
  intro:'Lin and Ray swap the outer numbers and walk towards each other.',steps:[
  ['Swap 1 and 5.',[0,4],{swap:[0,4],say:[0,'Swap!']}],['Swap 2 and 4. Now everything is reversed: 5, 4, 3, 2, 1.',[1,3],{swap:[1,3],say:[0,'Swap!']}],
  ['Next, reverse the first k = 2 numbers.',[0,1],{swap:[0,1],note:'2. Reverse the first 2',ok:[3,4],say:[0,'Swap!']}],['Then reverse the rest: 3, 2, 1 becomes 1, 2, 3.',[2,4],{swap:[2,4],note:'3. Reverse the rest',ok:[0,1,2,3,4],say:[0,'Swap!']}],
  ['The result is [4, 5, 1, 2, 3], with O(1) extra space.',[2,4],{note:'[4, 5, 1, 2, 3]',good:1,ms:2500}]]});
pfWalk('product-except-self',{title:'Watch Lea and Rob multiply around each number',sub:'nums = [1, 2, 3, 4]. The boxes show the result as it’s built.',a:[1,1,1,1],cast:['Lea →','← Rob'],at:[0,3],note:'left = 1',
  intro:'The result starts with 1s. Lea brings the product of everything on the left. Rob then brings the product of everything on the right.',steps:[
  ['Index 0: nothing is on the left, so it stays 1.',[0,3],{hl:[0],note:'left = 1'}],['Index 1: on the left is 1.',[1,3],{hl:[1],note:'left = 1'}],['Index 2: on the left is 1 × 2 = 2.',[2,3],{hl:[2],put:{2:2},note:'left = 2',say:[0,'2']}],['Index 3: on the left is 1 × 2 × 3 = 6.',[3,3],{hl:[3],put:{3:6},note:'left = 6',say:[0,'6']}],
  ['Now Rob walks back. Index 3: nothing is on the right.',[0,3],{hl:[],ok:[3],note:'right = 1'}],['Index 2: 2 × 4 = 8.',[0,2],{put:{2:8},ok:[2,3],note:'right = 4',say:[1,'× 4']}],['Index 1: 1 × 12 = 12.',[0,1],{put:{1:12},ok:[1,2,3],note:'right = 12',say:[1,'× 12']}],['Index 0: 1 × 24 = 24.',[1,0],{put:{0:24},ok:[0,1,2,3],note:'right = 24',say:[1,'× 24']}],
  ['The result is [24, 12, 8, 6]. Two walks and no division.',[1,0],{note:'O(n) time',good:1,ms:2400}]]});
pfWalk('subarray-sum-k',{title:'Watch Sue count subarrays with sum 3',sub:'nums = [1, 2, 3], k = 3. The map counts the sums seen so far.',a:[1,2,3],cast:['Sue'],note:'sum = 0   map: { 0: 1 }',
  intro:'Sue keeps a running sum. At each step she asks: did I have the sum "now − 3" before?',steps:[
  ['The sum is 1. Was there a sum of 1 − 3 = −2? No.',[0],{hl:[0],note:'sum = 1   map: { 0: 1 }',say:[0,'−2? No.']}],['Save the sum 1.',[0],{note:'sum = 1   map: { 0: 1, 1: 1 }',ms:1200}],['The sum is 3. Was there a sum of 0? Yes, once. So [1, 2] adds up to 3.',[1],{hl:[],ok:[0,1],note:'sum = 3   count = 1',say:[0,'0? Yes!']}],['Save the sum 3.',[1],{note:'map: { 0: 1, 1: 1, 3: 1 }',ms:1200}],
  ['The sum is 6. Was there a sum of 3? Yes, once. So [3] adds up to 3.',[2],{ok:[2],note:'sum = 6   count = 2',say:[0,'3? Yes!']}],['Return 2. One walk, and it works with negative numbers too.',[2],{note:'return 2',good:1,ms:2400}]]});
pfWalk('min-subarray-len',{title:'Watch Lin and Ray shrink a window',sub:'target = 7, nums = [2, 3, 1, 2, 4, 3]. The marked boxes are the window.',a:[2,3,1,2,4,3],cast:['left','right'],at:[0,0],note:'sum = 0   best = –',
  intro:'Right adds numbers. As soon as the sum reaches 7, left takes numbers away.',steps:[
  ['Add 2, 3 and 1. The sum is 6, which isn’t enough.',[0,2],{hl:[0,1,2],note:'sum = 6   best = –'}],['Add 2. The sum is 8, so the window of 4 works.',[0,3],{hl:[0,1,2,3],note:'sum = 8   best = 4',say:[1,'Enough!']}],['Take away the first 2. The sum is 6 again.',[1,3],{hl:[1,2,3],note:'sum = 6   best = 4'}],['Add 4. The sum is 10.',[1,4],{hl:[1,2,3,4],note:'sum = 10   best = 4',say:[1,'Enough!']}],
  ['Take away 3. The sum is 7, with only 3 numbers.',[2,4],{hl:[2,3,4],note:'sum = 7   best = 3',say:[0,'Shorter!']}],['Take away 1. The sum is 6.',[3,4],{hl:[3,4],note:'sum = 6   best = 3'}],['Add 3. The sum is 9.',[3,5],{hl:[3,4,5],note:'sum = 9   best = 3'}],['Take away 2. The sum is 7, with 2 numbers.',[4,5],{hl:[],ok:[4,5],note:'sum = 7   best = 2',say:[0,'Shorter!']}],
  ['Return 2. Both walkers only moved forward, so it’s O(n).',[4,5],{note:'return 2',good:1,ms:2500}]]});
pfWalk('container-water',{title:'Watch Lin and Ray choose two walls',sub:'heights = [1, 8, 6, 2, 5, 4, 8, 3, 7]. Water = distance × the shorter wall.',a:[1,8,6,2,5,4,8,3,7],cast:['left','right'],at:[0,8],note:'best = 0',
  intro:'Start with the widest pair. Then always move the walker at the shorter wall.',steps:[
  ['8 apart, shorter wall 1: 8 × 1 = 8.',[0,8],{hl:[0,8],note:'best = 8'}],['The left wall is shorter, so left moves. 7 × 7 = 49.',[1,8],{dim:[0],hl:[],ok:[1,8],note:'best = 49',say:[0,'49!']}],['Now the right wall is shorter. 6 × 3 = 18.',[1,7],{hl:[1,7],note:'18, best = 49'}],['Move right again. 5 × 8 = 40.',[1,6],{hl:[1,6],note:'40, best = 49',say:[1,'40']}],
  ['The walls are equal, so either may move. The pairs left are closer together and hold less.',[1,5],{hl:[1,5],note:'16, best = 49'}],['Return 49. Each step ruled out one wall, so it’s O(n).',[1,2],{hl:[],note:'return 49',good:1,ms:2500}]]});
pfWalk('three-sum',{title:'Watch three friends find sums of zero',sub:'Sorted: [-4, -1, -1, 0, 1, 2]. Finn stays put while Lin and Ray search the rest.',a:[-4,-1,-1,0,1,2],cast:['left','right','fixed'],at:[1,5,0],
  intro:'After sorting, fix one number and look for a pair that cancels it out.',steps:[
  ['Fix −4. The best pair is 1 + 2 = 3, which isn’t enough. No answer with −4.',[4,5,0],{hl:[0],note:'−4 + 1 + 2 = −1',ms:2200}],['Fix −1. −1 + −1 + 2 = 0.',[2,5,1],{dim:[0],hl:[],ok:[1,2,5],note:'[−1, −1, 2]',say:[0,'Zero!']}],['Both move inwards. −1 + 0 + 1 = 0.',[3,4,1],{ok:[1,3,4],note:'[−1, 0, 1]',say:[1,'Zero!']}],
  ['The next number is −1 again. Skip it, or the same answers come back.',[3,4,2],{ok:[],hl:[2],note:'skip the repeat',say:[2,'Same as before.']}],['Fix 0. 0 + 1 + 2 = 3, too large, and nothing smaller is left.',[4,5,3],{hl:[3],dim:[0,1,2],note:'0 + 1 + 2 = 3'}],['Two answers. A pair search for each number makes it O(n²).',[4,5,3],{hl:[],dim:[],note:'2 answers',good:1,ms:2500}]]});
pfWalk('first-last-position',{title:'Watch Bo find both ends',sub:'nums = [5, 7, 7, 8, 8, 10], target = 8. Two searches, one for each end.',a:[5,7,7,8,8,10],cast:['Bo'],note:'First index with a value >= 8',
  intro:'Bo opens the array in the middle and drops half of it each time.',steps:[
  ['Middle: index 3 is 8. That could be the first, so keep it and look left.',[3],{hl:[3],dim:[4,5],say:[0,'Maybe.']}],['Middle of the rest: index 1 is 7, too small. Drop the left part.',[1],{hl:[3],dim:[0,1,4,5],say:[0,'Too small.']}],['Index 2 is 7, also too small. The first 8 is at index 3.',[2],{hl:[],ok:[3],dim:[0,1,2,4,5],note:'first = 3',say:[0,'First: 3']}],
  ['Second search: the first value larger than 8.',[3],{dim:[],note:'First index with a value > 8'}],['It’s 10, at index 5. The last 8 is one place before it.',[5],{hl:[5],ok:[3,4],note:'last = 5 − 1 = 4',say:[0,'10 is larger.']}],['Return [3, 4]. Two binary searches are still O(log n).',[4],{hl:[],note:'return [3, 4]',good:1,ms:2400}]]});
pfWalk('search-rotated',{title:'Watch Bo search a rotated array',sub:'nums = [4, 5, 6, 7, 0, 1, 2], target = 0. One half is always sorted.',a:[4,5,6,7,0,1,2],cast:['Bo'],at:[3],
  intro:'The array was sorted, then rotated. Bo starts in the middle.',steps:[
  ['The middle is 7. The left half, 4 to 7, is sorted.',[3],{hl:[0,1,2,3],note:'left half is sorted'}],['0 isn’t between 4 and 7, so the left half is out.',[3],{hl:[],dim:[0,1,2,3],note:'0 isn’t in 4…7',say:[0,'Not here.']}],['The new middle is 1. The part from 0 to 1 is sorted.',[5],{hl:[4,5],note:'0…1 is sorted'}],['0 lies in 0 to 1, so go left.',[5],{hl:[4],dim:[0,1,2,3,5,6],say:[0,'It’s in here.']}],
  ['Index 4 is 0. Found.',[4],{hl:[],ok:[4],note:'return 4',good:1,say:[0,'Got it!']}],['Every step dropped half of the array: O(log n).',[4],{ms:2300}]]});
pfWalk('min-reading-speed',{title:'Watch Bo find the smallest speed',sub:'piles = [3, 6, 7, 11], 8 hours. The boxes are the possible speeds.',a:[1,2,3,4,5,6,7,8,9,10,11],cast:['Bo'],at:[5],
  intro:'If a speed is fast enough, every higher speed is too. Bo looks for the first one that works.',steps:[
  ['Speed 6 needs 1 + 1 + 2 + 2 = 6 hours. It works, so drop everything above it.',[5],{hl:[5],dim:[6,7,8,9,10],note:'speed 6 → 6 hours',say:[0,'Works!'],ms:2300}],['Speed 3 needs 1 + 2 + 3 + 4 = 10 hours. Too slow, and so is everything below.',[2],{hl:[5],dim:[0,1,2,6,7,8,9,10],note:'speed 3 → 10 hours',say:[0,'Too slow.'],ms:2300}],
  ['Speed 5 needs 1 + 2 + 2 + 3 = 8 hours. It works.',[4],{hl:[4],dim:[0,1,2,5,6,7,8,9,10],note:'speed 5 → 8 hours',say:[0,'Works!'],ms:2300}],['Speed 4 needs 1 + 2 + 2 + 3 = 8 hours. It works too.',[3],{hl:[],ok:[3],dim:[0,1,2,4,5,6,7,8,9,10],note:'speed 4 → 8 hours',say:[0,'Works!'],ms:2300}],['Return 4. Four checks instead of trying every speed.',[3],{note:'return 4',good:1,ms:2400}]]});
pfAdd('merge-sort',(()=>{
  const I={},L=[2,5],R=[1,8],bx=(k,i)=>(k?370:90)+i*64;
  [[5,2],[8,1]].forEach((g,k)=>g.forEach((v,i)=>{I['s'+k+i]=pfBox(bx(k,i),14,String(v),{w:56,h:44});}));
  [2,5].forEach((v,i)=>{I['L'+i]=pfBox(bx(0,i),14,String(v),{w:56,h:44,op:0,ok:1});});[1,8].forEach((v,i)=>{I['R'+i]=pfBox(bx(1,i),14,String(v),{w:56,h:44,op:0,ok:1});});
  I.o=pfFrame(182,70,276,56,'');const out=i=>192+i*65;
  return{title:'Watch Mia and Max merge two halves',sub:'nums = [5, 2, 8, 1]. Each half is sorted first. Then the two fronts are compared.',cast:{a:{name:'Mia, left half',col:'teal',x:120},b:{name:'Max, right half',col:'coral',x:400}},items:I,
    steps:[['The array is cut in half: [5, 2] and [8, 1].',1800],['Each half is sorted in the same way: [2, 5] and [1, 8].',1800,...[0,1].flatMap(i=>[['hide','s0'+i],['hide','s1'+i],['show','L'+i],['show','R'+i]])],
      ['Compare the fronts: 2 and 1. Max’s 1 is smaller, so it goes first.',1700,['say','b','1 is smaller.'],['move','R0',out(0),76,0]],['Compare 2 and 8. Mia’s 2 goes next.',1700,['walk','b',462],['say','a','2 is smaller.'],['move','L0',out(1),76,0]],
      ['Compare 5 and 8. Mia’s 5 goes next.',1700,['walk','a',182],['say','a','5 is smaller.'],['move','L1',out(2),76,0]],['The left half is empty, so the rest of the right half follows.',1700,['say','b','8 is left.'],['move','R1',out(3),76,0]],
      ['[1, 2, 5, 8]. Merging touches each number once, on log n levels: O(n log n).',2600,['party'],['set','o',{ok:1}],['hush','a'],['hush','b']]]};
})());
pfWalk('kth-largest',{title:'Watch Quin look for the 2nd largest',sub:'nums = [3, 2, 1, 5, 6, 4], k = 2. Quin splits around a pivot and keeps one group.',a:[3,2,1,5,6,4],cast:['Quin'],at:[5],note:'k = 2',
  intro:'Quin picks one number as the pivot and compares the others with it.',steps:[
  ['The pivot is 4. Larger numbers: 5 and 6.',[5],{hl:[5],ok:[3,4],note:'larger than 4: 5, 6',say:[0,'Pivot: 4']}],['k = 2, and two numbers are larger. So the answer is one of them, and the rest can go.',[4],{hl:[],ok:[3,4],dim:[0,1,2,5],note:'keep 5, 6',ms:2300}],['The next pivot is 5. One number is larger: 6.',[3],{hl:[3],ok:[4],note:'larger than 5: 6',say:[0,'Pivot: 5']}],
  ['6 is the 1st largest, so the pivot 5 is the 2nd.',[3],{hl:[],ok:[3],note:'return 5',good:1,say:[0,'Found it!']}],['Only one group is kept each time, so the average is O(n), without a full sort.',[3],{ms:2500}]]});
pfWalk('sort-colors',{title:'Watch three friends sort 0s, 1s and 2s',sub:'nums = [2, 0, 2, 1, 1, 0]. Zeroes go to the front, twos to the back.',a:[2,0,2,1,1,0],cast:['i','low','high'],at:[0,0,5],
  intro:'i looks at each number. low marks the next place for a 0, and high the next place for a 2.',steps:[
  ['nums[0] is 2. Swap it with the number at high.',[0,0,5],{swap:[0,5],ok:[0],say:[0,'A 2: to the back.']}],['high moves in. The 0 that arrived hasn’t been checked, so i stays. It’s already at low.',[0,0,4],{ok:[0,5],say:[0,'A 0: to the front.']}],['i and low move on. The next number is 0 again, and already in place.',[1,1,4],{ok:[0,5,1],say:[0,'A 0.']}],
  ['nums[2] is 2. Swap it with the number at high.',[2,2,4],{swap:[2,4],ok:[0,5,1,2],say:[0,'A 2: to the back.']}],['A 1 arrived. Ones stay in the middle, so only i moves.',[2,2,3],{ok:[0,5,1,2,4],say:[0,'A 1: stay.']}],['The last one is a 1 too.',[3,2,3],{ok:[0,5,1,2,4,3],say:[0,'A 1: stay.']}],['i has passed high: [0, 0, 1, 1, 2, 2], in one pass.',[4,2,3],{note:'O(n) time, O(1) space',good:1,ms:2500}]]});
pfWalk('climb-stairs',{title:'Watch Cleo count the ways up',sub:'n = 5. Each box is the number of ways to reach that step.',a:[1,1,'?','?','?','?'],cast:['Cleo'],at:[0],
  intro:'There’s one way to be at step 0 and one way to reach step 1.',steps:[
  ['Step 2 can be reached from step 1 or from step 0: 1 + 1 = 2.',[2],{hl:[0,1],put:{2:2},note:'1 + 1 = 2',say:[0,'2 ways']}],['Step 3: from step 2 or step 1. 2 + 1 = 3.',[3],{hl:[1,2],put:{3:3},note:'2 + 1 = 3',say:[0,'3 ways']}],['Step 4: 3 + 2 = 5.',[4],{hl:[2,3],put:{4:5},note:'3 + 2 = 5',say:[0,'5 ways']}],['Step 5: 5 + 3 = 8.',[5],{hl:[3,4],put:{5:8},note:'5 + 3 = 8',say:[0,'8 ways']}],
  ['Return 8. Only the last two numbers are needed, so the space is O(1).',[5],{hl:[],ok:[5],note:'return 8',good:1,ms:2500}]]});

// ---------- trees ----------
pfGraph('max-depth',{title:'Watch Dee measure the depth',sub:'root = [3, 9, 20, null, null, 15, 7]. Each node asks both children for their depth.',
  nodes:{a:[320,34,3],b:[180,70,9],c:[460,70,20],d:[390,106,15],e:[530,106,7]},edges:[['a','b'],['a','c'],['c','d'],['c','e']],cast:['Dee'],at:['a'],note:'depth(empty) = 0',
  intro:'An empty child reports 0. Every node reports 1 + the larger answer from its two children.',steps:[
  ['Dee starts at the root, 3. Before it can answer, it has to ask 9 and 20.',['a'],{hl:['a']}],
  ['9 has no children. Both report 0, so 9 reports 1 + 0 = 1.',['b'],{ok:['b'],note:'depth(9) = 1',say:[0,'1']}],
  ['Now 20 asks its children. 15 is a leaf, so it reports 1.',['d'],{hl:['a','c'],ok:['b','d'],note:'depth(15) = 1',say:[0,'1']}],
  ['7 is a leaf too, so it reports 1.',['e'],{ok:['b','d','e'],note:'depth(7) = 1',say:[0,'1']}],
  ['20 has both answers: 1 + max(1, 1) = 2.',['c'],{hl:['a'],ok:['b','c','d','e'],note:'depth(20) = 2',say:[0,'2'],edge:{'c-d':'yel'}}],
  ['Back at 3: 1 + max(1, 2) = 3. The deepest path is 3, 20, 15.',['a'],{hl:[],ok:['a','b','c','d','e'],note:'depth(3) = 3',say:[0,'3!'],edge:{'a-c':'yel'}}],
  ['Return 3. Each node was visited once: O(n) time, and O(h) space for the calls.',['a'],{note:'return 3',good:1,ms:2400}]]});

pfGraph('invert-tree',{title:'Watch Ivy mirror a tree',sub:'root = [4, 2, 7, 1, 3, 6, 9]. Every node swaps its left and right subtrees.',
  nodes:{a:[320,34,4],b:[180,70,2],c:[460,70,7],d:[110,106,1],e:[250,106,3],f:[390,106,6],g:[530,106,9]},edges:[['a','b'],['a','c'],['b','d'],['b','e'],['c','f'],['c','g']],cast:['Ivy'],at:['a'],note:'mirror every node',
  intro:'Each node first inverts both of its subtrees, then swaps them. A leaf has nothing to swap.',steps:[
  ['Leaves 1 and 3 have no children, so they stay as they are.',['d'],{hl:['a','b'],ok:['d','e']}],
  ['Node 2 swaps its two subtrees: 3 goes left and 1 goes right.',['b'],{hl:['a'],put:{d:3,e:1},ok:['b','d','e'],say:[0,'Swap!']}],
  ['Leaves 6 and 9 stay as they are.',['f'],{hl:['a','c'],ok:['b','d','e','f','g']}],
  ['Node 7 swaps its subtrees: 9 goes left and 6 goes right.',['c'],{hl:['a'],put:{f:9,g:6},ok:['b','c','d','e','f','g'],say:[0,'Swap!']}],
  ['Back at the root, Ivy swaps the whole left and right subtrees.',['a'],{hl:[],put:{b:7,d:9,e:6,c:2,f:3,g:1},ok:['a','b','c','d','e','f','g'],note:'[4, 7, 2, 9, 6, 3, 1]',say:[0,'Swap!']}],
  ['The tree is now its own mirror image. Each node was swapped once: O(n) time, O(h) space.',['a'],{good:1,ms:2500}]]});

pfGraph('level-order',{title:'Watch Quinn read a tree level by level',sub:'root = [3, 9, 20, null, null, 15, 7]. The queue holds the nodes that are waiting.',
  nodes:{a:[320,34,3],b:[180,70,9],c:[460,70,20],d:[390,106,15],e:[530,106,7]},edges:[['a','b'],['a','c'],['c','d'],['c','e']],cast:['Quinn'],at:['a'],note:'queue: 3',
  intro:'At the start of each level, Quinn counts the queue. Exactly that many nodes belong to the level.',steps:[
  ['Level 1: the queue holds 1 node. Take 3, and add its children 9 and 20.',['a'],{hl:['a'],note:'levels: [3]   queue: 9, 20',say:[0,'Size 1']}],
  ['Level 2: the queue holds 2 nodes, so take exactly 2. First 9, which has no children.',['b'],{hl:['b'],ok:['a'],note:'this level: 9   queue: 20',say:[0,'Size 2']}],
  ['Then 20. Its children 15 and 7 join the back of the queue, for the next level.',['c'],{hl:['b','c'],note:'levels: [3] [9, 20]   queue: 15, 7'}],
  ['Level 3: the queue holds 2 nodes. Take 15, which has no children.',['d'],{hl:['d'],ok:['a','b','c'],note:'this level: 15   queue: 7',say:[0,'Size 2']}],
  ['Then 7. Nothing is added, so the queue is now empty.',['e'],{hl:['d','e'],note:'levels: [3] [9, 20] [15, 7]'}],
  ['Return [[3], [9, 20], [15, 7]]. O(n) time, and O(w) space for the widest level.',['e'],{hl:[],ok:['a','b','c','d','e'],good:1,ms:2600}]]});

pfGraph('validate-bst',{title:'Watch Val check the ranges',sub:'root = [5, 4, 6, null, null, 3, 7]. Every parent and child pair looks fine. Is it a BST?',
  nodes:{a:[320,34,5],b:[180,70,4],c:[460,70,6],d:[390,106,3],e:[530,106,7]},edges:[['a','b'],['a','c'],['c','d'],['c','e']],cast:['Val'],at:['a'],note:'range: (−∞, ∞)',
  intro:'Each node must fit a range. Going left, the node becomes the upper limit. Going right, it becomes the lower limit.',steps:[
  ['5 is the root, so any value fits.',['a'],{ok:['a'],note:'5 in (−∞, ∞)? Yes',say:[0,'Fits']}],
  ['Go left: 4 must be smaller than 5. It fits.',['b'],{ok:['a','b'],note:'4 in (−∞, 5)? Yes',say:[0,'Fits']}],
  ['Go right: 6 must be larger than 5. It fits.',['c'],{ok:['a','b','c'],note:'6 in (5, ∞)? Yes',say:[0,'Fits'],edge:{'a-c':'yel'}}],
  ['Go left of 6: 3 must be between 5 and 6. It’s smaller than 5.',['d'],{bad:['d'],note:'3 in (5, 6)? No',say:[0,'Too small!'],edge:{'c-d':'yel'}}],
  ['Comparing 3 only with its parent 6 would say yes. The range from the root is what catches it.',['d'],{ms:2300}],
  ['Return false. Each node is checked once: O(n) time, O(h) space.',['d'],{note:'return false',good:1,ms:2400}]]});

pfGraph('diameter-tree',{title:'Watch Di find the longest path',sub:'root = [1, 2, 3, 4, 5]. Heights go up, and the best bend is written down.',
  nodes:{a:[320,34,1],b:[180,70,2],c:[460,70,3],d:[110,106,4],e:[250,106,5]},edges:[['a','b'],['a','c'],['b','d'],['b','e']],cast:['Di'],at:['d'],note:'best = 0',
  intro:'Each node returns its height to its parent, and records left + right: the longest path that bends at it.',steps:[
  ['Leaf 4: both children are empty. A bend here has 0 + 0 = 0 edges. Return height 1.',['d'],{ok:['d'],say:[0,'Height 1']}],
  ['Leaf 5: the same. Return height 1.',['e'],{ok:['d','e'],say:[0,'Height 1']}],
  ['Node 2: left 1, right 1. A path that bends here has 1 + 1 = 2 edges. Return height 2.',['b'],{ok:['b','d','e'],note:'best = 2',say:[0,'2 edges'],edge:{'b-d':'yel','b-e':'yel'}}],
  ['Leaf 3: return height 1.',['c'],{ok:['b','c','d','e'],say:[0,'Height 1']}],
  ['Root 1: left 2, right 1. A path that bends here has 2 + 1 = 3 edges, a new best: 4, 2, 1, 3.',['a'],{ok:['a','b','c','d','e'],note:'best = 3',say:[0,'3 edges!'],edge:{'b-e':'line','a-b':'yel','a-c':'yel'}}],
  ['Return 3. Each node was visited once: O(n) time, O(h) space.',['a'],{note:'return 3',good:1,ms:2400}]]});

pfGraph('lowest-common-ancestor',{title:'Watch Lu find where 2 and 0 meet',sub:'root = [3, 5, 1, 6, 2, 0, 8], p = 2, q = 0. Each node asks: did you find 2 or 0?',
  nodes:{a:[320,34,3],b:[180,70,5],c:[460,70,1],d:[110,106,6],e:[250,106,2],f:[390,106,0],g:[530,106,8]},edges:[['a','b'],['a','c'],['b','d'],['b','e'],['c','f'],['c','g']],cast:['Lu'],at:['a'],note:'p = 2, q = 0',
  intro:'A node that is p or q returns itself. Any other node asks both children and passes up what they found.',steps:[
  ['Start at 3. It isn’t 2 or 0, so it asks its left child, 5.',['a'],{hl:['a']}],
  ['5 isn’t either, so it asks 6. 6 has no children and returns nothing.',['d'],{hl:['a','b'],dim:['d'],say:[0,'Nothing']}],
  ['5 asks 2. That’s p, so 2 returns itself at once.',['e'],{ok:['e'],say:[0,'Found 2!']}],
  ['5 got nothing from the left and 2 from the right, so it passes 2 up.',['b'],{hl:['a'],note:'5 returns 2',edge:{'a-b':'yel','b-e':'yel'}}],
  ['Now 3 asks its right child 1, which asks 0. That’s q, so 0 returns itself.',['f'],{hl:['a','c'],ok:['e','f'],say:[0,'Found 0!']}],
  ['8 finds nothing, so 1 passes 0 up.',['c'],{hl:['a'],dim:['d','g'],note:'1 returns 0',edge:{'a-c':'yel','c-f':'yel'}}],
  ['3 got a node from both sides, so 2 and 0 meet here. The answer is 3.',['a'],{hl:[],ok:['a','e','f'],note:'return 3',say:[0,'They meet!']}],
  ['Each node was visited at most once: O(n) time, O(h) space.',['a'],{good:1,ms:2400}]]});

// ---------- graphs ----------
// Grids: rows a, b, c at y 34, 70, 106; columns 0 to 4.
pfGraph('num-islands',{title:'Watch Ivy count the islands',sub:'A 3 × 5 grid. 1 is land and 0 is water. Land joins up, down, left and right.',w:40,
  nodes:{a0:[160,34,1],a1:[240,34,1],a2:[320,34,0],a3:[400,34,0],a4:[480,34,1],b0:[160,70,1],b1:[240,70,0],b2:[320,70,0],b3:[400,70,1],b4:[480,70,1],c0:[160,106,0],c1:[240,106,0],c2:[320,106,1],c3:[400,106,0],c4:[480,106,0]},
  cast:['Ivy'],at:['a0'],note:'islands = 0',
  intro:'Ivy scans the grid row by row. Every unseen piece of land starts a new island.',steps:[
  ['Water cells are skipped. The top-left cell is land that nobody has seen yet.',['a0'],{dim:['a2','a3','b1','b2','c0','c1','c3','c4'],hl:['a0'],note:'islands = 1',say:[0,'New island!']}],
  ['Ivy walks the island with a stack: the land to the right and below joins it. All three are marked A, which sinks them.',['a1'],{hl:[],ok:['a0','a1','b0'],put:{a0:'A',a1:'A',b0:'A'}}],
  ['The scan moves on. Marked cells and water are skipped until the top-right cell.',['a4'],{hl:['a4'],note:'islands = 2',say:[0,'New island!']}],
  ['This island spreads down and then left: three cells, marked B.',['b3'],{hl:[],ok:['a0','a1','b0','a4','b4','b3'],put:{a4:'B',b4:'B',b3:'B'}}],
  ['In the last row, the middle cell is land on its own: island 3.',['c2'],{ok:['a0','a1','b0','a4','b4','b3','c2'],put:{c2:'C'},note:'islands = 3',say:[0,'New island!']}],
  ['Return 3. Every cell is handled a constant number of times: O(rows × columns).',['c2'],{note:'return 3',good:1,ms:2500}]]});

pfGraph('flood-fill',{title:'Watch Pia fill a region',sub:'image = [[1, 1, 1], [1, 1, 0], [1, 0, 1]]. Start in the middle, new colour 2.',w:40,
  nodes:{a0:[240,34,1],a1:[320,34,1],a2:[400,34,1],b0:[240,70,1],b1:[320,70,1],b2:[400,70,0],c0:[240,106,1],c1:[320,106,0],c2:[400,106,1]},
  cast:['Pia'],at:['b1'],note:'old = 1, new = 2',
  intro:'Pia remembers the starting colour. Only pixels of that colour, joined to the start, get painted.',steps:[
  ['The start is 1, which isn’t the new colour. Paint it 2 and push it.',['b1'],{hl:['b1'],put:{b1:2},say:[0,'Paint!']}],
  ['Its neighbours above and to the left are 1, so paint them and push them. The 0s are left alone.',['b0'],{hl:[],ok:['b1','a1','b0'],put:{a1:2,b0:2},dim:['b2','c1']}],
  ['From the left pixel, the pixels above and below are 1 as well.',['c0'],{ok:['b1','a1','b0','a0','c0'],put:{a0:2,c0:2}}],
  ['From the top pixel, the top-right pixel is 1. Paint it.',['a2'],{ok:['b1','a1','b0','a0','c0','a2'],put:{a2:2},say:[0,'Paint!']}],
  ['The bottom-right 1 touches the region only at a corner, so it stays 1.',['c2'],{hl:['c2'],say:[0,'Not joined.']}],
  ['Return the image. Each pixel is painted once: O(rows × columns). Had the new colour been 1, Pia would have returned at once.',['b1'],{hl:[],note:'done',good:1,ms:2600}]]});

pfGraph('rotting-oranges',{title:'Watch Rex count the minutes',sub:'2 is rotten, 1 is fresh, 0 is empty. All rotten oranges spread at the same time.',w:40,
  nodes:{a0:[240,34,2],a1:[320,34,1],a2:[400,34,1],b0:[240,70,1],b1:[320,70,1],b2:[400,70,0],c0:[240,106,0],c1:[320,106,1],c2:[400,106,1]},
  cast:['Rex'],at:['a0'],note:'minute 0',
  intro:'Every rotten orange goes into the queue at minute 0. Then the BFS runs one level per minute.',steps:[
  ['One rotten orange in the queue, and 6 fresh ones to count.',['a0'],{bad:['a0'],dim:['b2','c0'],note:'minute 0 · fresh = 6'}],
  ['Minute 1: the rot spreads right and down.',['b0'],{bad:['a0','a1','b0'],put:{a1:2,b0:2},note:'minute 1 · fresh = 4',say:[0,'Spread!']}],
  ['Minute 2: both new rotten oranges spread at once.',['b1'],{bad:['a0','a1','b0','a2','b1'],put:{a2:2,b1:2},note:'minute 2 · fresh = 2'}],
  ['Minute 3: only the orange below the middle is reached.',['c1'],{bad:['a0','a1','b0','a2','b1','c1'],put:{c1:2},note:'minute 3 · fresh = 1'}],
  ['Minute 4: the last fresh orange turns.',['c2'],{bad:['a0','a1','b0','a2','b1','c1','c2'],put:{c2:2},note:'minute 4 · fresh = 0',say:[0,'All gone!']}],
  ['No fresh orange is left, so return 4. A fresh one left over would mean -1. Each cell entered the queue once: O(rows × columns).',['c2'],{note:'return 4',good:1,ms:2700}]]});

pfGraph('course-schedule',{title:'Watch Kai plan the courses',sub:'4 courses, prerequisites [[1, 0], [2, 0], [3, 1], [3, 2]]. Each box: course : how many it still waits for.',
  nodes:{0:[140,70,'0:0'],1:[300,34,'1:1'],2:[300,106,'2:1'],3:[460,70,'3:2']},edges:[[0,1],[0,2],[1,3],[2,3]],
  cast:['Kai'],at:[0],note:'queue: [0]',
  intro:'Edges run from a prerequisite to the course that needs it. Kai starts with the courses that wait for nothing.',steps:[
  ['Only course 0 waits for nothing, so it’s the only one in the queue.',[0],{hl:[0],note:'queue: [0]   taken: 0'}],
  ['Take course 0. Courses 1 and 2 now wait for nothing, so both join the queue.',[0],{hl:[],ok:[0],put:{1:'1:0',2:'2:0'},edge:{'0-1':'dim','0-2':'dim'},note:'queue: [1, 2]   taken: 1',say:[0,'Done!']}],
  ['Take course 1. Course 3 still waits for one course.',[1],{ok:[0,1],put:{3:'3:1'},edge:{'1-3':'dim'},note:'queue: [2]   taken: 2'}],
  ['Take course 2. Course 3 now waits for nothing and joins the queue.',[2],{ok:[0,1,2],put:{3:'3:0'},edge:{'2-3':'dim'},note:'queue: [3]   taken: 3'}],
  ['Take course 3. All 4 courses are taken, so return true.',[3],{ok:[0,1,2,3],note:'taken 4 of 4 → true',say:[0,'All done!']}],
  ['Courses on a cycle would never reach 0, and the count would fall short. Kahn’s algorithm is O(V + E).',[3],{good:1,ms:2600}]]});

pfGraph('network-delay',{title:'Watch Dee time the signal',sub:'Links: 1→2 takes 4, 1→3 takes 1, 3→2 takes 2, 2→4 takes 1, 3→4 takes 5. Start at 1.',
  nodes:{1:[140,70,'1:0'],2:[320,34,'2:∞'],3:[320,106,'3:∞'],4:[500,70,'4:∞']},edges:[[1,2],[1,3],[3,2],[2,4],[3,4]],
  cast:['Dee'],at:[1],note:'heap: (0, 1)',
  intro:'Each box shows node : best time so far. Dee always continues from the closest node that isn’t finished.',steps:[
  ['Take node 1 at time 0. Node 2 can be reached in 4 and node 3 in 1.',[1],{ok:[1],put:{2:'2:4',3:'3:1'},edge:{'1-2':'yel','1-3':'yel'},note:'heap: (1, 3) (4, 2)'}],
  ['The closest is node 3. Through it, node 2 costs 1 + 2 = 3, better than 4, and node 4 costs 6.',[3],{ok:[1,3],put:{2:'2:3',4:'4:6'},edge:{'1-2':'dim','3-2':'yel','3-4':'yel'},note:'heap: (3, 2) (4, 2) (6, 4)',say:[0,'Cheaper!']}],
  ['Take node 2 at 3. Node 4 now costs 3 + 1 = 4.',[2],{ok:[1,3,2],put:{4:'4:4'},edge:{'3-4':'dim','2-4':'yel'},note:'heap: (4, 2) (4, 4) (6, 4)'}],
  ['The old entry (4, 2) comes out. Node 2 is already finished, so Dee skips it.',[2],{note:'heap: (4, 4) (6, 4)',say:[0,'Old. Skip.']}],
  ['Take node 4 at 4. Every node is finished, and the last old entry is skipped too.',[4],{ok:[1,3,2,4],note:'times: 0, 3, 1, 4'}],
  ['The last node hears the signal at time 4, so return 4. With a heap it’s O((V + E) log V).',[4],{note:'return 4',good:1,ms:2600}]]});

pfGraph('count-components',{title:'Watch Uma join the groups',sub:'n = 6, edges [[0, 1], [1, 2], [3, 4]]. Union-find links root to root.',
  nodes:{0:[100,34,0],1:[180,106,1],2:[260,34,2],3:[370,34,3],4:[450,106,4],5:[550,70,5]},edges:[[0,1],[1,2],[3,4]],
  cast:['Uma'],at:[0],note:'count = 6',
  intro:'Each node starts as its own group, with itself as the root. Every union of two different groups lowers the count.',steps:[
  ['union(0, 1): the roots are 0 and 1. Hang 1 under 0.',[1],{hl:[0,1],put:{1:'1→0'},edge:{'0-1':'ok'},note:'count = 5',say:[0,'Join!']}],
  ['union(1, 2): find(1) is 0 and find(2) is 2. Different roots, so hang 2 under 0.',[2],{hl:[],ok:[0,1,2],put:{2:'2→0'},edge:{'1-2':'ok'},note:'count = 4',say:[0,'Join!']}],
  ['union(3, 4): different roots again. Hang 4 under 3.',[4],{ok:[0,1,2,3,4],put:{4:'4→3'},edge:{'3-4':'ok'},note:'count = 3'}],
  ['Node 5 has no edges, so it stays a group of its own.',[5],{hl:[5],say:[0,'On its own.']}],
  ['Return 3. With path compression and union by size, each find and union is near O(1).',[5],{hl:[],note:'return 3',good:1,ms:2600}]]});

// ---------- dp ----------
pfWalk('house-robber',{title:'Watch Robin choose which houses to rob',sub:'nums = [2, 7, 9, 3, 1]. Two neighbours can’t both be robbed.',a:[2,7,9,3,1],cast:['Robin'],note:'best so far: ?',
  intro:'At each house Robin asks: take it and add the best from two houses back, or skip it and keep the best so far?',steps:[
  ['House 0 has 2. Take it: the best so far is 2.',[0],{hl:[0],note:'best: 2',say:[0,'Take 2.']}],
  ['House 1 has 7. Taking it means leaving house 0, and 7 beats 2.',[1],{hl:[1],note:'best: 2, 7',say:[0,'7 > 2']}],
  ['House 2: 9 + the best two houses back (2) = 11, or skip and keep 7. Take it.',[2],{hl:[0,2],note:'best: 2, 7, 11',say:[0,'11!']}],
  ['House 3: 3 + 7 = 10, or skip and keep 11. Skipping is better.',[3],{hl:[1,3],dim:[3],note:'best: 2, 7, 11, 11',say:[0,'Skip.']}],
  ['House 4: 1 + 11 = 12, or skip and keep 11. Take it.',[4],{hl:[2,4],note:'best: 2, 7, 11, 11, 12',say:[0,'12!']}],
  ['Return 12, from houses 0, 2 and 4. One pass and two variables: O(n) time, O(1) space.',[4],{hl:[],dim:[1,3],ok:[0,2,4],note:'return 12',good:1,ms:2600}]]});
pfWalk('coin-change',{title:'Watch Coco find the fewest coins',sub:'coins = [1, 3, 4], amount = 6. Box i holds the fewest coins for amount i.',a:[0,'?','?','?','?','?','?'],cast:['Coco'],note:'coins = [1, 3, 4]',
  intro:'Amount 0 needs no coins. For every other amount, Coco tries each coin as the last one.',steps:[
  ['Amount 1: only the 1 fits. dp[0] + 1 = 1.',[1],{hl:[0],put:{1:1},note:'1 → 1 coin',say:[0,'1']}],
  ['Amount 2: the 1 again. dp[1] + 1 = 2.',[2],{hl:[1],put:{2:2},note:'2 → 2 coins'}],
  ['Amount 3: the 1 gives dp[2] + 1 = 3, but the 3 gives dp[0] + 1 = 1.',[3],{hl:[0,2],put:{3:1},note:'3 → 1 coin',say:[0,'Just a 3!']}],
  ['Amount 4: the 1 and the 3 each give 2 coins, but the 4 alone gives dp[0] + 1 = 1.',[4],{hl:[0,1,3],put:{4:1},note:'4 → 1 coin'}],
  ['Amount 5: the 1 gives dp[4] + 1 = 2, the 3 gives dp[2] + 1 = 3, the 4 gives dp[1] + 1 = 2.',[5],{hl:[1,2,4],put:{5:2},note:'5 → 2 coins',ms:2300}],
  ['Amount 6: the 3 gives dp[3] + 1 = 2. Taking the largest coin first would need 4 + 1 + 1.',[6],{hl:[3],put:{6:2},note:'6 → 2 coins (3 + 3)',say:[0,'3 + 3!'],ms:2300}],
  ['Return 2. Every amount tried every coin once: O(amount × coins) time.',[6],{hl:[],ok:[6],note:'return 2',good:1,ms:2500}]]});
pfGraph('unique-paths',{title:'Watch Robo count the paths',sub:'m = 3 rows, n = 4 columns. Robo may only move right or down.',
  nodes:{a0:[200,34,'?'],a1:[280,34,'?'],a2:[360,34,'?'],a3:[440,34,'?'],b0:[200,70,'?'],b1:[280,70,'?'],b2:[360,70,'?'],b3:[440,70,'?'],c0:[200,106,'?'],c1:[280,106,'?'],c2:[360,106,'?'],c3:[440,106,'?']},
  w:60,h:30,cast:['Robo'],at:['a0'],note:'paths into each cell',
  intro:'Each box will hold the number of paths from the top-left corner to that cell.',steps:[
  ['The first row and the first column can only be reached in a straight line: 1 path each.',['a0'],{put:{a0:1,a1:1,a2:1,a3:1,b0:1,c0:1},ok:['a0','a1','a2','a3','b0','c0'],say:[0,'Straight on.']}],
  ['Row 1, column 1: from above (1) plus from the left (1) = 2.',['b1'],{hl:['a1','b0'],put:{b1:2},note:'1 + 1 = 2'}],
  ['Next cell: 1 from above + 2 from the left = 3.',['b2'],{hl:['a2','b1'],put:{b2:3},note:'1 + 2 = 3'}],
  ['Last cell of the row: 1 + 3 = 4.',['b3'],{hl:['a3','b2'],put:{b3:4},note:'1 + 3 = 4'}],
  ['Bottom row: 2 + 1 = 3.',['c1'],{hl:['b1','c0'],put:{c1:3},note:'2 + 1 = 3'}],
  ['3 from above + 3 from the left = 6.',['c2'],{hl:['b2','c1'],put:{c2:6},note:'3 + 3 = 6'}],
  ['The corner: 4 + 6 = 10.',['c3'],{hl:['b3','c2'],put:{c3:10},note:'4 + 6 = 10',say:[0,'10 ways!']}],
  ['Return 10. Each cell is filled once: O(m·n) time, and one row of memory is enough.',['c3'],{hl:[],ok:['c3'],note:'return 10',good:1,ms:2600}]]});
pfGraph('longest-common-subsequence',{title:'Watch Lex fill the LCS table',sub:'text1 = "ac" runs down the side, text2 = "abc" along the top. The columns are: empty, a, b, c.',
  nodes:{L0:[150,34,'""'],L1:[150,70,'a'],L2:[150,106,'c'],x0:[230,34,''],x1:[300,34,''],x2:[370,34,''],x3:[440,34,''],y0:[230,70,''],y1:[300,70,''],y2:[370,70,''],y3:[440,70,''],z0:[230,106,''],z1:[300,106,''],z2:[370,106,''],z3:[440,106,'']},
  w:52,h:30,cast:['Lex'],at:['x0'],note:'empty, a, b, c',
  intro:'Cell (i, j) holds the LCS of the first i letters of "ac" and the first j letters of "abc".',steps:[
  ['The empty row and the empty column: nothing is shared with an empty string, so 0.',['x0'],{put:{x0:0,x1:0,x2:0,x3:0,y0:0,z0:0},dim:['L0'],ok:['x0','x1','x2','x3','y0','z0']}],
  ['a and a match: 1 + the cell up and to the left (0) = 1.',['y1'],{hl:['x0'],put:{y1:1},note:'a = a → 0 + 1',say:[0,'A match!']}],
  ['a and b differ: the larger of above (0) and left (1) is 1.',['y2'],{hl:['x2','y1'],put:{y2:1},note:'a ≠ b → max(0, 1)'}],
  ['a and c differ: 1 again, from the left.',['y3'],{hl:['x3','y2'],put:{y3:1},note:'a ≠ c → max(0, 1)'}],
  ['c and a differ: 1, from above.',['z1'],{hl:['y1','z0'],put:{z1:1},note:'c ≠ a → max(1, 0)'}],
  ['c and b differ: 1.',['z2'],{hl:['y2','z1'],put:{z2:1},note:'c ≠ b → max(1, 1)'}],
  ['c and c match: 1 + the cell up and to the left (1) = 2.',['z3'],{hl:['y2'],put:{z3:2},note:'c = c → 1 + 1',say:[0,'Another match!']}],
  ['Return 2: "ac". Walking back along the matches from the corner rebuilds it. O(m·n) time.',['z3'],{hl:[],ok:['y1','z3'],note:'return 2',good:1,ms:2600}]]});
pfWalk('longest-increasing-subsequence',{title:'Watch Tia keep the smallest tails',sub:'nums = [10, 9, 2, 5, 3, 7, 101, 18]. tails[k] is the smallest end of an increasing run of length k + 1.',a:[10,9,2,5,3,7,101,18],cast:['Tia'],note:'tails = [ ]',
  intro:'For each number, Tia finds the first tail that is at least as large, and replaces it. If there’s none, she appends.',steps:[
  ['10 starts a run of length 1.',[0],{hl:[0],note:'tails = [10]'}],
  ['9 is smaller, so it replaces 10: a run of length 1 can now end lower.',[1],{hl:[1],note:'tails = [9]',say:[0,'Lower end.']}],
  ['2 replaces 9 in the same way.',[2],{hl:[2],note:'tails = [2]'}],
  ['5 is larger than every tail. Append: a run of length 2 exists.',[3],{hl:[3],note:'tails = [2, 5]',say:[0,'Longer!']}],
  ['3: binary search finds 5 as the first tail ≥ 3. Replace it.',[4],{hl:[4],note:'tails = [2, 3]'}],
  ['7 is larger than every tail. Append.',[5],{hl:[5],note:'tails = [2, 3, 7]',say:[0,'Longer!']}],
  ['101 is larger too. Append.',[6],{hl:[6],note:'tails = [2, 3, 7, 101]'}],
  ['18: the first tail ≥ 18 is 101. Replace it.',[7],{hl:[7],note:'tails = [2, 3, 7, 18]'}],
  ['Return 4, the length of tails. One binary search per number: O(n log n).',[7],{hl:[],ok:[2,4,5,7],note:'return 4',good:1,ms:2600}]]});
pfWalk('partition-equal-subset',{title:'Watch Pat look for half the total',sub:'nums = [1, 5, 11, 5]. The total is 22, so one group must add up to 11. Box s: can some numbers make s?',a:['✓','·','·','·','·','·','·','·','·','·','·','·'],cast:['Pat'],note:'total = 22, half = 11',
  intro:'Before any number is used, only the sum 0 can be made.',steps:[
  ['Number 1: from 0, the sum 1 can be made.',[1],{ok:[0,1],put:{1:'✓'},note:'x = 1',say:[0,'0 + 1']}],
  ['Number 5: Pat goes from 11 down to 5. From 1, reach 6. From 0, reach 5.',[5],{ok:[0,1,5,6],put:{5:'✓',6:'✓'},note:'x = 5',say:[0,'5 and 6']}],
  ['Why downwards? Going up, 5 would mark 5 and then 10 from that same 5, using one number twice.',[10],{hl:[10],note:'each number once',ms:2600}],
  ['Number 11: from 0, reach 11. That’s half the total.',[11],{hl:[],ok:[0,1,5,6,11],put:{11:'✓'},note:'11 can be made',say:[0,'Half!']}],
  ['Return true: [11] and [1, 5, 5]. O(n × sum) time, with one row of booleans.',[11],{note:'return true',good:1,ms:2600}]]});
pfWalk('word-break',{title:'Watch Wes cut a string into words',sub:'s = "catsanddog", words = cat, cats, and, sand, dog. A cut position is good if the letters before it split into words.',a:['c','a','t','s','a','n','d','d','o','g'],cast:['Wes'],note:'good positions: 0',
  intro:'Position 0, before any letter, is good: the empty prefix needs no words.',steps:[
  ['"cat" starts at a good position (0), so position 3 is good.',[2],{hl:[0,1,2],note:'good positions: 0, 3',say:[0,'cat']}],
  ['"cats" works too: position 4 is good.',[3],{hl:[0,1,2,3],note:'good positions: 0, 3, 4',say:[0,'cats']}],
  ['Positions 5 and 6: no word from the list ends there and starts at a good position.',[5],{hl:[],note:'good positions: 0, 3, 4',say:[0,'Nothing.']}],
  ['Position 7: "sand" starts at 3 and "and" starts at 4. One is enough.',[6],{hl:[3,4,5,6],note:'good positions: 0, 3, 4, 7',say:[0,'sand, and']}],
  ['Positions 8 and 9: nothing again.',[8],{hl:[]}],
  ['Position 10: "dog" starts at 7, a good position. The whole string can be cut.',[9],{hl:[7,8,9],note:'good positions: 0, 3, 4, 7, 10',say:[0,'dog']}],
  ['Return true. n positions, each trying a few word lengths: O(n · L²) for words of up to L letters.',[9],{hl:[],ok:[0,1,2,3,4,5,6,7,8,9],note:'return true',good:1,ms:2600}]]});

// ---------- linked-lists ----------
pfGraph('reverse-list',{title:'Watch three friends turn the arrows round',sub:'head = 1 → 2 → 3 → 4. Yellow lines are arrows that already point backwards.',cast:['prev','cur','next'],at:['P','a','b'],note:'1 → 2 → 3 → 4 → null',
  nodes:{P:[70,70,'null'],a:[170,70,1],b:[270,70,2],c:[370,70,3],d:[470,70,4],Z:[570,70,'null']},edges:[['a','b'],['b','c'],['c','d'],['d','Z']],
  intro:'prev starts at null and cur at the head. next will hold on to the rest of the list.',steps:[
  ['Save next = cur.next, so the rest of the list isn’t lost.',['P','a','b'],{hl:['a'],say:[2,'Holding 2.']}],
  ['Flip the arrow: 1 now points to null.',['P','a','b'],{point:{'a-b':'P'},say:[1,'Flip!']}],
  ['Move on: prev = 1, cur = 2. Save next = 3, then point 2 back at 1.',['a','b','c'],{hl:['b'],ok:['a'],point:{'b-c':'a'},say:[1,'Flip!']}],
  ['prev = 2, cur = 3. Save next = 4, then point 3 back at 2.',['b','c','d'],{hl:['c'],ok:['a','b'],point:{'c-d':'b'},say:[1,'Flip!']}],
  ['prev = 3, cur = 4. next is null. Point 4 back at 3.',['c','d','Z'],{hl:['d'],ok:['a','b','c'],point:{'d-Z':'c'},say:[1,'Flip!']}],
  ['cur moves to null, so the loop stops. prev stands on 4, the new head.',['d','Z',null],{hl:[],ok:['a','b','c','d'],dim:['Z'],note:'4 → 3 → 2 → 1 → null',say:[0,'New head!']}],
  ['Return prev. Each node was visited once with three pointers: O(n) time, O(1) space.',[null,null,null],{good:1,ms:2500}]]});

pfGraph('merge-two-lists',{title:'Watch three friends merge two sorted lists',sub:'list1 = [1, 2, 4] on top, list2 = [1, 3, 4] below. Yellow lines are the merged links.',cast:['list1','list2','tail'],at:['a1','b1','a1'],note:'merged: (empty)',
  nodes:{a1:[100,34,1],a2:[220,34,2],a3:[340,34,4],nA:[460,34,'null'],b1:[160,106,1],b2:[280,106,3],b3:[400,106,4],nB:[520,106,'null']},
  edges:[['a1','a2'],['a2','a3'],['a3','nA'],['b1','b2'],['b2','b3'],['b3','nB']],
  intro:'tail starts on a dummy node. At each step the two front nodes are compared, and the smaller one is linked after tail.',steps:[
  ['Both fronts are 1. On a tie take from list1, so the merge stays stable. tail moves to it.',['a2','b1','a1'],{ok:['a1'],hl:['a2','b1'],note:'merged: 1',say:[2,'Take the top 1.']}],
  ['2 against 1: list2’s 1 is smaller. Point the top 1 at it.',['a2','b2','b1'],{ok:['a1','b1'],hl:['a2','b2'],point:{'a1-a2':'b1'},note:'merged: 1, 1'}],
  ['2 against 3: take the 2.',['a3','b2','a2'],{ok:['a1','b1','a2'],hl:['a3','b2'],point:{'b1-b2':'a2'},note:'merged: 1, 1, 2'}],
  ['4 against 3: take the 3.',['a3','b3','b2'],{ok:['a1','b1','a2','b2'],hl:['a3','b3'],point:{'a2-a3':'b2'},note:'merged: 1, 1, 2, 3'}],
  ['4 against 4: a tie, so take list1’s 4. list1 is now used up.',['nA','b3','a3'],{ok:['a1','b1','a2','b2','a3'],hl:['b3'],point:{'b2-b3':'a3'},note:'merged: 1, 1, 2, 3, 4',say:[0,'Empty!']}],
  ['Attach the rest of list2 in one step: the top 4 now points to the bottom 4.',['nA','b3','b3'],{ok:['a1','b1','a2','b2','a3','b3'],hl:[],dim:['nA'],point:{'a3-nA':'b3'},note:'merged: 1, 1, 2, 3, 4, 4',say:[2,'The rest!']}],
  ['Return dummy.next. No new nodes were made: O(n + m) time, O(1) space.',[null,null,null],{good:1,ms:2500}]]});

pfGraph('linked-list-cycle',{title:'Watch Sol and Fay run round a loop',sub:'3 → 2 → 0 → −4, and −4 points back to 2. Sol takes one step, Fay takes two.',cast:['slow','fast'],at:['a','a'],note:'slow = 3   fast = 3',
  nodes:{a:[150,70,3],b:[270,70,2],c:[400,34,0],d:[400,106,-4]},edges:[['a','b'],['b','c'],['c','d'],['d','b']],
  intro:'If the list ends, fast gets there first and the answer is false. If there’s a loop, fast laps slow.',steps:[
  ['Both start at the head, 3.',['a','a'],{hl:['a']}],
  ['slow moves to 2. fast jumps two nodes, to 0.',['b','c'],{hl:['b','c'],note:'slow = 2   fast = 0'}],
  ['slow moves to 0. fast goes to −4 and back round to 2.',['c','b'],{hl:['c','b'],edge:{'d-b':'coral'},note:'slow = 0   fast = 2',say:[1,'Round again!']}],
  ['Both are inside the loop now. fast is one node behind slow, and gains one node every step.',['c','b'],{note:'gap = 1',ms:2200}],
  ['slow moves to −4. fast moves 0, then −4. They stand on the same node.',['d','d'],{hl:[],ok:['d'],edge:{'b-c':'ok','c-d':'ok','d-b':'ok'},note:'slow === fast → true',say:[0,'Caught!']}],
  ['Return true. Two pointers and no set: O(n) time, O(1) memory.',[null,null],{good:1,ms:2500}]]});

pfGraph('remove-nth-from-end',{title:'Watch Sid and Fin remove the 2nd node from the end',sub:'head = [1, 2, 3, 4, 5], n = 2. D is a dummy node in front of the head.',cast:['slow','fast'],at:['D','D'],note:'n = 2',
  nodes:{D:[70,70,'D'],a:[170,70,1],b:[270,70,2],c:[370,70,3],d:[470,70,4],e:[570,70,5]},edges:[['D','a'],['a','b'],['b','c'],['c','d'],['d','e']],
  intro:'Both start at the dummy. fast first walks n nodes ahead, so the gap between them is n.',steps:[
  ['fast walks 2 nodes alone. Now there are exactly 2 nodes between them.',['D','b'],{hl:['b'],say:[1,'Head start!']}],
  ['Both move one node: slow 1, fast 3.',['a','c'],{hl:['c']}],
  ['slow 2, fast 4.',['b','d'],{hl:['d']}],
  ['slow 3, fast 5. fast is on the last node, so stop.',['c','e'],{hl:['e'],say:[1,'Last node!']}],
  ['slow is just before the target, 4. Skip it: slow.next = slow.next.next.',['c','e'],{hl:[],bad:['d'],point:{'c-d':'e'},say:[0,'Skip 4.']}],
  ['Return dummy.next: [1, 2, 3, 5]. With n = 5, slow would stay on D and the head itself would go.',['c','e'],{bad:[],dim:['d'],edge:{'d-e':'dim'},ok:['a','b','c','e'],note:'[1, 2, 3, 5]',ms:2400}],
  ['One pass with a gap of n: O(n) time, O(1) space.',[null,null],{good:1,ms:2300}]]});

pfGraph('middle-of-list',{title:'Watch Sol and Fay find the middle',sub:'head = [1, 2, 3, 4, 5, 6]. Sol takes one step, Fay takes two.',cast:['slow','fast'],at:['a','a'],note:'slow = 1   fast = 1',
  nodes:{a:[70,70,1],b:[170,70,2],c:[270,70,3],d:[370,70,4],e:[470,70,5],f:[570,70,6]},edges:[['a','b'],['b','c'],['c','d'],['d','e'],['e','f']],
  intro:'When fast reaches the end, slow has gone half as far: the middle.',steps:[
  ['Both start at the head.',['a','a'],{hl:['a']}],
  ['slow moves to 2, fast to 3.',['b','c'],{hl:['b','c'],note:'slow = 2   fast = 3'}],
  ['slow moves to 3, fast to 5.',['c','e'],{hl:['c','e'],note:'slow = 3   fast = 5'}],
  ['fast.next is 6, so one more round: slow moves to 4, and fast jumps past 6 to null.',['d','f'],{hl:['d'],dim:['a','b','c'],note:'slow = 4   fast = null',say:[1,'Off the end!']}],
  ['fast is null, so stop. Six nodes have two middles, 3 and 4, and slow is on the second.',['d',null],{ok:['d','e','f'],hl:[],note:'return 4 → 5 → 6',say:[0,'Middle!']}],
  ['One pass and two pointers: O(n) time, O(1) space. With 5 nodes, slow would stop on 3.',[null,null],{good:1,ms:2500}]]});

// ---------- stacks-queues ----------
pfGraph('next-greater-element',{title:'Watch Nia find the next greater value',sub:'nums = [2, 1, 2, 4, 3]. The top row is nums, the bottom row the answers.',
  nodes:{v0:[160,40,2],v1:[240,40,1],v2:[320,40,2],v3:[400,40,4],v4:[480,40,3],r0:[160,100,'?'],r1:[240,100,'?'],r2:[320,100,'?'],r3:[400,100,'?'],r4:[480,100,'?']},
  cast:['Nia'],at:['v0'],note:'stack: [ ]',
  intro:'Nia walks left to right. The stack holds the items still waiting for a greater value.',steps:[
  ['The stack is empty, so 2 just waits.',['v0'],{hl:['v0'],note:'stack: [2]'}],
  ['1 isn’t greater than 2. It waits on top.',['v1'],{hl:['v0','v1'],note:'stack: [2, 1]'}],
  ['2 is greater than the 1 on top: that 1 gets its answer. The other 2 is only equal, so it keeps waiting.',['v2'],{hl:['v0','v2'],ok:['r1'],put:{r1:2},note:'stack: [2, 2]',say:[0,'1 → 2']}],
  ['4 is greater than both 2s. Pop them, and both get 4.',['v3'],{hl:['v3'],ok:['r0','r1','r2'],put:{r0:4,r2:4},note:'stack: [4]',say:[0,'Pop, pop!']}],
  ['3 isn’t greater than 4. It waits.',['v4'],{hl:['v3','v4'],note:'stack: [4, 3]'}],
  ['The end. Nobody greater came for 4 and 3, so they get −1.',['v4'],{hl:[],ok:['r0','r1','r2','r3','r4'],put:{r3:-1,r4:-1},note:'[4, 2, 4, −1, −1]',say:[0,'Done!']}],
  ['Each index was pushed once and popped at most once: O(n) time, O(n) space.',['v4'],{good:1,ms:2400}]]});

pfGraph('daily-temperatures',{title:'Watch Tia wait for warmer days',sub:'temperatures = [73, 74, 75, 71, 69, 72, 76]. The bottom row counts the days waited.',
  nodes:{t0:[80,40,73],t1:[160,40,74],t2:[240,40,75],t3:[320,40,71],t4:[400,40,69],t5:[480,40,72],t6:[560,40,76],a0:[80,100,'?'],a1:[160,100,'?'],a2:[240,100,'?'],a3:[320,100,'?'],a4:[400,100,'?'],a5:[480,100,'?'],a6:[560,100,'?']},
  cast:['Tia'],at:['t0'],note:'stack: [ ]',
  intro:'The stack keeps the days still waiting for a warmer one. They get colder towards the top.',steps:[
  ['Day 0 (73) waits.',['t0'],{hl:['t0'],note:'stack: [73]'}],
  ['74 is warmer than 73. Day 0 waited 1 − 0 = 1 day.',['t1'],{hl:['t1'],ok:['a0'],put:{a0:1},note:'stack: [74]',say:[0,'Warmer!']}],
  ['75 is warmer than 74: day 1 waited 1 day.',['t2'],{hl:['t2'],ok:['a0','a1'],put:{a1:1},note:'stack: [75]',say:[0,'Warmer!']}],
  ['71 and then 69 are colder. Both wait on top.',['t4'],{hl:['t2','t3','t4'],note:'stack: [75, 71, 69]',ms:2000}],
  ['72 pops 69 (waited 1) and 71 (waited 2). 75 is warmer, so it stays.',['t5'],{hl:['t2','t5'],ok:['a0','a1','a3','a4'],put:{a4:1,a3:2},note:'stack: [75, 72]',say:[0,'Pop, pop!'],ms:2200}],
  ['76 pops 72 (waited 1) and 75 (waited 6 − 2 = 4).',['t6'],{hl:['t6'],ok:['a0','a1','a2','a3','a4','a5'],put:{a5:1,a2:4},note:'stack: [76]',say:[0,'Pop, pop!'],ms:2200}],
  ['No warmer day comes for 76, so it gets 0.',['t6'],{hl:[],ok:['a0','a1','a2','a3','a4','a5','a6'],put:{a6:0},note:'[1, 1, 4, 2, 1, 1, 0]'}],
  ['Every day was pushed once and popped at most once: O(n).',['t6'],{good:1,ms:2400}]]});

pfWalk('eval-rpn',{title:'Watch Rex work out reverse Polish notation',sub:'tokens = ["4", "13", "5", "/", "+"]. Numbers go on the stack, operators take two off.',a:['4','13','5','/','+'],cast:['Rex'],note:'stack: [ ]',
  intro:'Rex reads the tokens from left to right.',steps:[
  ['4 is a number. Push it.',[0],{hl:[0],note:'stack: [4]'}],
  ['13 is a number. Push it.',[1],{hl:[1],note:'stack: [4, 13]'}],
  ['5 is a number. Push it.',[2],{hl:[2],note:'stack: [4, 13, 5]'}],
  ['/ pops 5 first: that’s the right operand. Then 13. 13 / 5 = 2.6, truncated toward zero to 2.',[3],{hl:[3],note:'stack: [4, 2]',say:[0,'13 / 5 → 2'],ms:2400}],
  ['+ pops 2 and 4. 4 + 2 = 6.',[4],{hl:[4],note:'stack: [6]',say:[0,'4 + 2']}],
  ['One number is left: the answer is 6. Each token was handled once: O(n).',[4],{hl:[],ok:[0,1,2,3,4],note:'return 6',good:1,ms:2400}]]});

pfWalk('largest-rectangle',{title:'Watch Hal find the largest rectangle',sub:'heights = [2, 1, 5, 6, 2, 3]. The last box, 0, is the sentinel that empties the stack.',a:[2,1,5,6,2,3,0],cast:['Hal'],note:'stack: [ ]   best = 0',
  intro:'The stack keeps bars in increasing height. A lower bar pops the taller ones and measures them.',steps:[
  ['2 goes on the stack.',[0],{hl:[0],note:'stack: [2]   best = 0'}],
  ['1 is lower, so 2 is popped. Nothing is left below it, so its width is 1: area 2.',[1],{hl:[1],note:'stack: [1]   best = 2',say:[0,'2 × 1']}],
  ['5 and 6 are higher. Both are pushed.',[3],{hl:[1,2,3],note:'stack: [1, 5, 6]   best = 2'}],
  ['2 is lower than 6. Pop 6: the bars on both sides are lower, so its width is 1: area 6.',[4],{hl:[1,2,4],note:'stack: [1, 5]   best = 6',say:[0,'6 × 1']}],
  ['2 is lower than 5 too. Pop 5: it covers the 5 and the 6, width 2: area 10.',[4],{hl:[1,4],ok:[2,3],note:'stack: [1, 2]   best = 10',say:[0,'5 × 2 = 10'],ms:2200}],
  ['3 is higher than 2. Push it.',[5],{hl:[1,4,5],note:'stack: [1, 2, 3]   best = 10'}],
  ['The sentinel 0 pops the rest: 3 × 1, 2 × 4 and 1 × 6. None beats 10.',[6],{hl:[6],note:'stack: [0]   best = 10',say:[0,'3, 8, 6'],ms:2400}],
  ['Return 10. Each bar was pushed and popped once: O(n).',[6],{hl:[],ok:[2,3],note:'return 10',good:1,ms:2400}]]});

pfWalk('sliding-window-max',{title:'Watch Lin and Ray slide a window',sub:'nums = [1, 3, −1, −3, 5, 3, 6, 7], k = 3. The marked boxes are the window.',a:[1,3,-1,-3,5,3,6,7],cast:['left','right'],at:[0,0],note:'deque: [ ]',
  intro:'The deque keeps values that could still be a maximum, largest at the front.',steps:[
  ['First window: 3 pushes out 1 from the back, then −1 joins. The front, 3, is the maximum.',[0,2],{hl:[0,1,2],note:'deque: [3, −1]   out: [3]',say:[1,'Max 3'],ms:2300}],
  ['−3 joins at the back. The front is still 3.',[1,3],{hl:[1,2,3],note:'deque: [3, −1, −3]   out: [3, 3]'}],
  ['3 has left the window, so it goes from the front. 5 pops −3 and −1 from the back.',[2,4],{hl:[2,3,4],note:'deque: [5]   out: [3, 3, 5]',say:[1,'Max 5'],ms:2300}],
  ['3 is smaller than 5, so it waits behind it.',[3,5],{hl:[3,4,5],note:'deque: [5, 3]   out: [3, 3, 5, 5]'}],
  ['6 pops 3 and 5 from the back.',[4,6],{hl:[4,5,6],note:'deque: [6]   out: [3, 3, 5, 5, 6]',say:[1,'Max 6']}],
  ['7 pops 6.',[5,7],{hl:[5,6,7],note:'deque: [7]   out: [3, 3, 5, 5, 6, 7]',say:[1,'Max 7']}],
  ['Return [3, 3, 5, 5, 6, 7]. Each index entered and left the deque once: O(n).',[5,7],{hl:[],ok:[1,4,6,7],good:1,ms:2500}]]});
