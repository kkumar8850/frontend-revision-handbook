// Visuals for the Java, Spring, Go and Rust lessons. They use rowsViz and nodesViz from viz8.js.
VIZ.jvhash=el=>{
  // Small made-up hash values, so that the sums can be followed: bucket = hash & 7.
  const keys=[['Asha',11],['Ravi',20],['Zoya',27],['Omar',6]],B=Array.from({length:8},()=>[]),st=[];
  const add=(cap,b,look,entry)=>st.push({rows:[{l:'Buckets 0 to 7, with the number of entries',c:B.map((x,i)=>[x.length||'',i===b?(look||'cur'):x.length?'on':'']),p:Object.fromEntries(B.map((_,i)=>[i,i]))},{l:b==null?'Inside the bucket':'Inside bucket '+b,c:b==null||!B[b].length?[['empty','dim']]:B[b].map(k=>[k,k===entry?(look||'cur'):'on'])}],cap});
  add('A HashMap with 8 buckets. The hash code of a key decides which bucket it belongs to.',null);
  for(const [k,h] of keys){const b=h&7,had=B[b].length;add(`<b>put("${k}")</b>: its hash is ${h}. ${h} &amp; 7 = <b>${b}</b>, so it goes to bucket ${b}.`,b);
    if(had)add(`Bucket ${b} already holds ${B[b].join(', ')}: a <b>collision</b>. <code>equals</code> says the keys differ, so the new entry is added behind it.`,b);
    B[b].push(k);add(had?`Two entries share bucket ${b}. That's normal, and both can be found.`:`The bucket was empty. The entry is stored.`,b,'ok',k);}
  add('<b>get("Zoya")</b>: hash 27, bucket 3. Now only this bucket is searched.',3);
  add('The first entry is Asha. <code>equals</code> gives false, so go on to the next one.',3,'cur','Asha');
  add('Zoya: <code>equals</code> gives true. Found after two comparisons, no matter how many entries the map has.',3,'ok','Zoya');
  rowsViz(el,'Animated: put and get in a HashMap','hashCode picks the bucket, equals finds the key in it.',st);
};
VIZ.jvstream=el=>{
  const src=[5,12,8,20,15],out=[],st=[];
  const add=(cap,i,f,fl,m)=>st.push({rows:[{l:'source',c:src.map((v,j)=>[v,j===i?'cur':j<i?'dim':'']),p:i<src.length&&i>=0?{[i]:'now'}:{}},{l:'filter(x > 10)',c:[[f??'-',f==null?'dim':fl]]},{l:'map(x * 2)',c:[[m??'-',m==null?'dim':'on']]},{l:'limit(2), then toList()',c:out.length?out.map((v,j)=>[v,j===out.length-1&&m!=null?'ok':'on']):[['empty','dim']]}],cap});
  add('<code>filter</code>, <code>map</code> and <code>limit</code> only describe the work. Nothing has run yet.',-1);
  add('<code>toList()</code> is the terminal operation. Now it asks for the first item.',-1);
  for(let i=0;i<src.length&&out.length<2;i++){const v=src[i];if(v<=10){add(`${v} isn't greater than 10. It's dropped here and never reaches <code>map</code>.`,i,v,'dim');continue;}
    add(`${v} passes the filter.`,i,v,'ok');out.push(v*2);add(`The same item goes straight on: ${v} × 2 = <b>${v*2}</b>. One item at a time, not one step at a time.`,i,v,'ok',v*2);}
  add(`Two results are enough, so the stream stops. <b>15 was never looked at.</b>`,4);
  rowsViz(el,'Animated: a lazy stream','Each item travels through all steps before the next one starts.',st);
};
VIZ.jvgc=el=>{
  const st=[];const add=(cap,y,o)=>st.push({rows:[{l:'Young generation',c:y},{l:'Old generation',c:o}],cap});const E=['','dim'];
  add('New objects are created in the <b>young generation</b>. The number will count the collections an object has survived.',[E,E,E,E,E,E],[E,E,E]);
  add('A request creates a few objects. Most are needed only for a moment.',[['A','on'],['B','on'],['C','on'],['D','on'],['E','on'],['F','on']],[E,E,E]);
  add('The young generation is full. The collector starts at the <b>GC roots</b> and marks what can be reached: only B and E.',[['A','dim'],['B','ok'],['C','dim'],['D','dim'],['E','ok'],['F','dim']],[E,E,E]);
  add('B and E are copied together. Everything else is gone at once. The cost depends on the <b>survivors</b>, not on the garbage.',[['B 1','on'],['E 1','on'],E,E,E,E],[E,E,E]);
  add('The next round of objects arrives.',[['B 1','on'],['E 1','on'],['G','on'],['H','on'],['I','on'],['J','on']],[E,E,E]);
  add('Another young collection. Only B is still in use.',[['B 1','ok'],['E 1','dim'],['G','dim'],['H','dim'],['I','dim'],['J','dim']],[E,E,E]);
  add('B has survived several collections, for example because it sits in a cache. It moves to the <b>old generation</b>, which is checked less often.',[E,E,E,E,E,E],[['B','on'],E,E]);
  add('A static map that never removes anything fills the old generation. Everything in it can be reached, so nothing can be collected. That\'s a <b>memory leak</b>, and it ends with an OutOfMemoryError.',[E,E,E,E,E,E],[['B','cur'],['K','cur'],['L','cur']]);
  rowsViz(el,'Animated: young and old generation','Most objects die young, and the collector makes use of it.',st);
};
VIZ.sbproxy=el=>{
  const N={c:[14,70,'A'],p:[50,70,'P'],s:[86,70,'B'],d:[50,170,'DB']},st=[];
  const add=(cap,look,e,l)=>st.push({n:Object.fromEntries(Object.entries(N).map(([k,v])=>[k,[...v,look[k]||'']])),e:e||[],l:[[50,20,'What you inject is the proxy, not your object'],[14,60,'caller'],[50,60,'proxy'],[86,60,'your bean'],...(l||[])],cap});
  add('You annotate a method with <code>@Transactional</code>. Spring puts a <b>proxy</b> in front of your bean and injects the proxy everywhere.',{p:'on'});
  add('Another bean calls <code>transfer()</code>. The call arrives at the proxy.',{c:'cur',p:'cur'},[['c','p','cur arrow']]);
  add('The proxy begins a transaction.',{p:'cur',d:'on'},[['c','p','arrow'],['p','d','cur arrow']],[[50,232,'BEGIN']]);
  add('Only then does it call your real method.',{p:'on',s:'cur',d:'on'},[['c','p','arrow'],['p','d','arrow'],['p','s','cur arrow']],[[50,232,'BEGIN']]);
  add('The method returns normally, so the proxy <b>commits</b>. With a RuntimeException it would roll back.',{p:'ok',s:'on',d:'ok'},[['c','p','arrow'],['p','d','ok arrow'],['p','s','arrow']],[[50,232,'COMMIT']]);
  add('Now a method of the same bean calls <code>this.transfer()</code>. The call stays inside the bean and <b>never reaches the proxy</b>.',{s:'cur',p:'dim',d:'dim'},[],[[86,128,'this.transfer()']]);
  add('So there\'s no transaction, and no warning either. Move the method to another bean, and the call goes through a proxy again.',{s:'cur',p:'dim',d:'dim'},[],[[86,128,'no transaction']]);
  nodesViz(el,'Animated: the proxy in front of your bean','@Transactional, @Async and @Cacheable all work this way.',st,246);
};
VIZ.goslice=el=>{
  const st=[];const add=(cap,arr,a,b,arr2)=>st.push({rows:[{l:'Array 1 in memory',c:arr},{l:'a and b: start, len, cap',c:[['a','on'],[a[0],''],[a[1],''],[a[2],''],['','gap'],...(b?[['b','cur'],[b[0],''],[b[1],''],[b[2],b[3]||'']]:[['b','dim'],['-','dim'],['-','dim'],['-','dim']])]},{l:'Array 2 in memory',c:arr2||[['-','dim']]}],cap});
  const A=(v,s,f)=>v.map((x,i)=>[x,(f||{})[i]||(s&&i>=s[0]&&i<s[1]?'on':'')]);
  add('<code>a := []int{1, 2, 3, 4}</code>. A slice is a small note: where it starts, its length, its capacity.',A([1,2,3,4]),[0,4,4]);
  add('<code>b := a[1:3]</code> copies nothing. It\'s a second note for the <b>same array</b>. It may grow to the end of the array, so its capacity is 3.',A([1,2,3,4],[1,3]),[0,4,4],[1,2,3]);
  add('<code>b[0] = 9</code> changes the shared array. <code>a</code> is now [1 9 3 4].',A([1,9,3,4],[1,3],{1:'cur'}),[0,4,4],[1,2,3]);
  add('<code>b = append(b, 7)</code>: there\'s room, so it writes into the array of <code>a</code>. The 4 is <b>overwritten</b>.',A([1,9,3,7],[1,4],{3:'cur'}),[0,4,4],[1,3,3,'cur']);
  add('<code>b = append(b, 8)</code>: now b is full. Go allocates a <b>larger array</b>, copies the values and adds the 8.',A([1,9,3,7]),[0,4,4],[0,4,6,'ok'],[[9,'ok'],[3,'ok'],[7,'ok'],[8,'ok'],['','dim'],['','dim']]);
  add('<code>b[0] = 5</code> no longer touches <code>a</code>. From here on, they\'re separate. To separate them from the start, use <code>slices.Clone</code>.',A([1,9,3,7]),[0,4,4],[0,4,6],[[5,'cur'],[3,'on'],[7,'on'],[8,'on'],['','dim'],['','dim']]);
  rowsViz(el,'Animated: two slices and append','Same array as long as there is room, a new one when it’s full.',st);
};
VIZ.gochan=el=>{
  const st=[];const add=(cap,s,buf,r,closed)=>st.push({rows:[{l:'Sender',c:[s]},{l:'Channel, capacity 2'+(closed?' (closed)':''),c:buf},{l:'Receiver',c:[r]}],cap});const e=['','dim'];
  add('<code>ch := make(chan int, 2)</code>. A shelf with two places between two goroutines.',['ready',''],[e,e],['busy','dim']);
  add('The sender puts 1 on the shelf and goes on. Nobody has to be there to receive it.',['send 1','ok'],[[1,'on'],e],['busy','dim']);
  add('The second value fits as well.',['send 2','ok'],[[1,'on'],[2,'on']],['busy','dim']);
  add('The shelf is full. Sending 3 <b>waits</b>. That\'s how a slow receiver slows the sender down.',['waits','cur'],[[1,'on'],[2,'on']],['busy','dim']);
  add('The receiver takes 1. There\'s room again, so the sender wakes up and 3 goes onto the shelf.',['send 3','ok'],[[2,'on'],[3,'on']],['gets 1','ok']);
  add('The sender has nothing more and calls <code>close(ch)</code>. What\'s on the shelf stays there.',['closed','on'],[[2,'on'],[3,'on']],['ready',''],1);
  add('The receiver still gets 2 and 3, with <code>ok</code> = true.',['closed','on'],[e,e],['2, 3','ok'],1);
  add('After that, receiving returns at once: the zero value 0, and <code>ok</code> = <b>false</b>. A <code>range</code> loop ends here.',['closed','on'],[e,e],['0, false','on'],1);
  add('Sending on a closed channel <b>panics</b>. That\'s why only the sender closes it, and only once.',['panic','cur'],[e,e],['done','dim'],1);
  rowsViz(el,'Animated: a buffered channel','Full: the sender waits. Empty: the receiver waits. Closed: nobody waits.',st);
};
VIZ.gomw=el=>{
  const N=[['log','Log'],['auth','Auth'],['han','App']],X={log:26,auth:54,han:84},st=[];
  const add=(cap,look,e,l)=>st.push({n:Object.fromEntries(N.map(([k,t])=>[k,[X[k],60,t,look[k]||'']])),e:e||[],l:[[50,26,'logging(auth(app))'],[50,140,l||'']],cap});
  add('A middleware takes a handler and returns a new one. So you can wrap one around the other, like coats.',{});
  add('A request arrives. The outermost one, logging, starts a clock and calls <code>next</code>.',{log:'cur'},[['log','auth','cur arrow']],'request');
  add('Auth checks the token. It\'s valid, so it calls <code>next</code> too.',{log:'on',auth:'cur'},[['log','auth','arrow'],['auth','han','cur arrow']],'request with a valid token');
  add('The app itself is the last handler. It writes the response.',{log:'on',auth:'on',han:'ok'},[['log','auth','arrow'],['auth','han','arrow']],'200 OK');
  add('The calls return in reverse order. Logging now knows the duration and writes its line.',{log:'ok',auth:'on',han:'on'},[['han','auth','ok arrow'],['auth','log','ok arrow']],'GET /orders/1 took 3 ms');
  add('Another request, without a token. Auth answers 401 and does <b>not</b> call <code>next</code>.',{log:'on',auth:'cur',han:'dim'},[['log','auth','arrow']],'401 Unauthorized');
  add('The app never ran, and the log line is written anyway, because logging is on the outside. <b>The order of the coats matters.</b>',{log:'ok',auth:'on',han:'dim'},[['auth','log','ok arrow']],'GET /orders/1 took 0 ms, 401');
  nodesViz(el,'Animated: a request through middleware','In from the outside, and back out again.',st,156);
};
VIZ.rsown=el=>{
  const st=[];const add=(cap,a,b,heap)=>st.push({rows:[{l:'Stack',c:[['a',a],['','gap'],['b',b]]},{l:'Heap',c:heap}],cap});const H=f=>[...'rust'].map(c=>[c,f]),no=[['empty','dim']];
  add('<code>let a = String::from("rust");</code> The text is on the heap, and <b>a owns it</b>.','on','dim',H('on'));
  add('<code>let b = a;</code> Only the pointer, the length and the capacity are copied. The text stays where it is.','cur','cur',H('on'));
  add('There can be only one owner, so Rust makes <b>a invalid</b>. It\'s moved, not copied.','dim','on',H('on'));
  add('<code>println!("{a}")</code> doesn\'t compile: <b>borrow of moved value</b>. If both could free the text, it would be freed twice.','cur','on',H('on'));
  add('<code>let r = &amp;b;</code> A reference only borrows. b is still the owner and can be used afterwards.','dim','ok',H('on'));
  add('The end of the block: <b>b goes out of scope</b>, and the owner cleans up. No garbage collector, no free().','dim','cur',H('cur'));
  add('The memory is free, at a point the compiler knew from the start.','dim','dim',no);
  rowsViz(el,'Animated: who owns the string?','One owner at a time. When the owner goes, the value goes.',st);
};
VIZ.rsasync=el=>{
  const st=[],T=['A','B','C'];const add=(cap,th,q,w,done)=>st.push({rows:[{l:'One worker thread',c:[[th||'idle',th?'cur':'dim']]},{l:'Ready to run',c:q.length?q.map(x=>[x,'on']):[['empty','dim']]},{l:'Waiting for the network',c:w.length?w.map(x=>[x,'']):[['empty','dim']]},{l:'Done',c:done.length?done.map(x=>[x,'ok']):[['empty','dim']]}],cap});
  add('Three tasks, one thread. A future does nothing by itself. The <b>runtime</b> has to poll it.',null,T,[],[]);
  add('The thread polls A. A sends a request and reaches <code>.await</code>.','A',['B','C'],[],[]);
  add('There\'s no answer yet, so A returns <b>Pending</b> and leaves the thread. It costs no thread while it waits.',null,['B','C'],['A'],[]);
  add('The thread goes on with B, and then with C. All three are waiting at the same time now.',null,[],['A','B','C'],[]);
  add('The answer for B arrives. A <b>waker</b> puts B back into the queue.',null,['B'],['A','C'],[]);
  add('The thread polls B again. It continues after its <code>.await</code> and finishes.','B',[],['A','C'],[]);
  add('A and C follow in the same way. Three requests took about as long as the slowest one.',null,[],[],['B','A','C']);
  add('And if C had called <code>std::thread::sleep</code>? It would <b>keep the thread</b>, and A and B would have to wait, although their answers are there.','C',['A','B'],[],[]);
  rowsViz(el,'Animated: one thread, three tasks','A task gives the thread back at every .await.',st);
};
