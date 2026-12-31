// Visuals for the Python lessons. They reuse flowViz and lanesViz (viz7.js). The one for the GIL is in viz7.js.

VIZ.pynames=el=>{
  const b=hd(el,'Animated: names and objects','Left: names. Right: objects in memory. An assignment only moves an arrow.');
  const N={a:['a',0.08,0.15],b:['b',0.08,0.85],x:['[1, 2]',0.72,0.15],y:['[1, 2, 3, 4]',0.72,0.85]},E=[['a','x'],['b','x']],A=[['a','x'],['b','y']];
  const three={x:'[1, 2, 3]'},f={a:'items',b:'result'};
  flowViz(b,{h:210,N,E,states:[
    {cur:['x'],hide:['b','y'],hot:[['a','x']],cap:'<code>a = [1, 2]</code> creates a list and ties the name <b>a</b> to it.'},
    {cur:['b'],hide:['y'],hot:[['b','x']],cap:'<code>b = a</code> copies nothing. It ties a <b>second name</b> to the same list, so <code>a is b</code> is True.'},
    {cur:['x'],hide:['y'],label:three,hot:E,tag:{x:'changed'},cap:'<code>b.append(3)</code> changes <b>the object</b>. Both names point to it, so <code>a</code> shows the 3 as well.'},
    {cur:['b','y'],label:three,edges:A,hot:[['b','y']],tag:{y:'new object'},cap:'<code>b = b + [4]</code> builds a <b>new list</b> and moves <b>b</b> to it. <code>a</code> still has three items.'},
    {ok:['a','x','b','y'],label:three,edges:A,cap:'So ask one question: does the line <b>change the object</b> or <b>move the name</b>? <code>b += [4]</code> would have changed the shared list.'},
    {cur:['x'],hide:['a','b','y'],label:{x:'[]'},tag:{x:'default of items'},cap:'The same idea explains the famous bug. <code>def add(item, items=[])</code> creates its default list <b>once</b>, when <code>def</code> runs.'},
    {cur:['a','x'],hide:['b','y'],label:{...f,x:'[1]'},hot:[['a','x']],tag:{x:'default of items'},cap:'<code>add(1)</code>: the name <b>items</b> is tied to that list, and 1 is added to it.'},
    {bad:['x'],hide:['b','y'],label:{...f,x:'[1, 2]'},hot:[['a','x']],tag:{x:'same list again'},cap:'<code>add(2)</code> gets <b>the same list</b>, with the 1 still inside. Use <code>items=None</code> and create the list in the function.'}]});
};

VIZ.pydeco=el=>{
  const b=hd(el,'Animated: what @timed does','First when the file is loaded, then when somebody calls the function.');
  const N={n:['load',0.06,0.1],t:['timed(func)',0.5,0.1],w:['wrapper',0.5,0.55],o:['original load',0.93,0.55],c:['load(5)',0.06,0.95]};
  const W=['n','w'],F=['w','o'];
  flowViz(b,{h:260,N,E:[],states:[
    {hide:['t','w','c'],cur:['o'],edges:[['n','o']],hot:[['n','o']],cap:'<code>def load(n)</code> creates a function object. The name <b>load</b> points to it.'},
    {hide:['w','c'],cur:['t'],edges:[['n','o'],['t','o']],hot:[['t','o']],tag:{t:'runs once'},cap:'<code>@timed</code> above it means <code>load = timed(load)</code>. So <b>timed</b> runs right away, with the original as <code>func</code>.'},
    {hide:['c'],cur:['w'],edges:[['n','o'],['t','w'],F],hot:[['t','w'],F],tag:{o:'func'},cap:'timed creates <b>wrapper</b> and returns it. wrapper still knows <code>func</code>, because it is a <b>closure</b>.'},
    {hide:['t','c'],cur:['n','w'],edges:[W,F],hot:[W],cap:'The name <b>load</b> now points to wrapper. Only wrapper can still reach the original.'},
    {hide:['n','t'],cur:['c','w'],edges:[['c','w'],F],hot:[['c','w']],tag:{w:'start the clock'},cap:'Later, <code>load(5)</code> really calls <b>wrapper(5)</b>. The code before the inner call runs first.'},
    {hide:['n','t'],ok:['w'],cur:['o'],edges:[['c','w'],F],hot:[F],tag:{o:'[0, 1, 2, 3, 4]'},cap:'wrapper calls <code>func(*args, **kwargs)</code>: the original does its work.'},
    {hide:['n','t'],ok:['o','w'],cur:['c'],edges:[['c','w'],F],hot:[['c','w']],tag:{w:'load: 0.000 s',c:'the list'},cap:'Back in wrapper, <code>finally</code> prints the time. Then the result goes to the caller. Forget to <b>return</b> it, and the caller gets None.'},
    {hide:['t','c'],bad:['w'],edges:[W,F],tag:{n:'"wrapper"'},cap:'Without <code>functools.wraps</code>, load has the name and docstring of wrapper. With it, they are copied from the original.'}]});
};

VIZ.pygen=el=>{
  const b=hd(el,'Animated: a chain of generators','A 50 GB file, batches of 2. Each part works only when the next one asks.');
  const N={f:['file',0.05,0.5],r:['read_errors',0.35,0.5],b:['batches',0.7,0.5],s:['loop',0.96,0.5]},E=[['f','r'],['r','b'],['b','s']];
  flowViz(b,{h:170,N,E,states:[
    {off:['f'],cap:'<code>batches(read_errors(...), 2)</code> has been called, but <b>nothing has run</b>. The file isn’t even open.'},
    {cur:['s','b'],hot:[['b','s']],tag:{b:'next()'},cap:'The loop asks for the first batch with <b>next()</b>. Now batches starts to run.'},
    {cur:['b','r'],hot:[['r','b']],tag:{r:'next()'},cap:'batches needs an item, so it asks read_errors.'},
    {cur:['r','f'],hot:[['f','r']],tag:{f:'1 line'},cap:'read_errors opens the file and reads <b>line by line</b> until one contains 500. The other lines are forgotten.'},
    {ok:['r'],cur:['b'],hot:[['r','b']],tag:{r:'paused',b:'1 of 2'},cap:'<b>yield</b> hands the line over and <b>pauses</b> read_errors. Its variables and its place in the file are kept.'},
    {ok:['f','r'],cur:['b'],hot:[['f','r'],['r','b']],tag:{r:'paused again',b:'2 of 2'},cap:'batches asks once more. read_errors continues <b>right after its yield</b> and finds the next line.'},
    {ok:['r','b'],cur:['s'],hot:[['b','s']],tag:{b:'paused',s:'2 lines'},cap:'The batch is full and goes to the loop. Everything before it is paused. Only <b>two lines</b> are in memory.'},
    {ok:['s'],off:['f','r','b'],tag:{s:'done'},cap:'At the end of the file each generator returns, which raises <b>StopIteration</b>. The loop ends. A second loop would get nothing: a generator can be used <b>once</b>.'}]});
};

VIZ.pyasync=el=>{
  const b=hd(el,'Animated: one thread, many waits','The event loop runs one task at a time. What counts is what happens while a task waits.');
  const R=(a,z)=>[a,z,'run'],I=(a,z)=>[a,z,'io'],Q=(a,z)=>[a,z,'wait'];
  lanesViz(b,[
    {rows:[['user',[R(0,.04),I(.04,.2)]],['orders',[]]],end:.2,cap:'<code>await fetch("user")</code>: the task sends its request and then waits. Nobody else has work, so the loop is idle.'},
    {rows:[['user',[R(0,.04),I(.04,.2)]],['orders',[R(.2,.24),I(.24,.5)]]],end:.5,cap:'<code>await a(); await b()</code> starts the second request <b>after</b> the first. 0.2 and 0.3 seconds add up to 0.5.'},
    {rows:[['user',[R(0,.04),I(.04,.2)]],['orders',[Q(0,.04),R(.04,.08),I(.08,.3)]]],end:.3,cap:'With a <b>TaskGroup</b>, the await in user gives control back, and the loop starts orders. The waits overlap: 0.3 seconds.'},
    {rows:[['user',[R(0,.04),I(.04,.2)]],['orders',[Q(0,.04),R(.04,.44)]]],end:.44,cap:'The trap: orders uses <code>requests.get</code> or <code>time.sleep</code>. It never awaits, so it keeps the <b>only thread</b>. The answer for user is there at 0.2, but nobody can read it.'},
    {rows:[['user',[R(0,.04),I(.04,.2)]],['orders',[Q(0,.04),R(.04,.08),I(.08,.44)]]],end:.44,cap:'<code>await asyncio.to_thread(...)</code> moves the blocking call to another thread. orders takes as long as before, but the loop is <b>free</b> for user and everybody else.'}],
    .56,.1,{run:['has the event loop','has the loop'],io:['waits, loop is free','waits, free'],wait:['ready, must queue','ready, queues']});
};
