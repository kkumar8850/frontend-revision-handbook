// Visuals for the Databases lessons. They reuse nodesViz (viz8.js) and tagsViz (viz9.js).

// ---------- B-tree lookup ----------
VIZ.dbindex=el=>{
  const P={r:[50,10,'40|80'],a:[20,90,'15|30'],b:[57,90,'60'],c:[87,90,'90'],l1:[6,180,'5..14'],l2:[20,180,'15..29'],l3:[34,180,'30..39'],l4:[50,180,'40..59'],l5:[64,180,'60..79'],l6:[80,180,'80..89'],l7:[94,180,'90..']};
  const E=[['r','a'],['r','b'],['r','c'],['a','l1'],['a','l2'],['a','l3'],['b','l4'],['b','l5'],['c','l6'],['c','l7']];
  const mk=(look,el,cap,lab)=>({n:Object.fromEntries(Object.entries(P).map(([k,v])=>[k,[v[0],v[1],v[2],look[k]||'']])),e:E.map(([a,b])=>[a,b,el[a+b]||'']),l:lab||[],cap});
  const st=[
    mk({},{},'A B-tree on <b>id</b>. Each box is a page of sorted keys. Real pages hold hundreds of keys, so three levels cover millions of rows.',[[50,250,'Find id = 33']]),
    mk({r:'cur'},{},'Start at the <b>root</b>: 33 is below 40, so follow the left pointer.',[[50,250,'Page reads: 1']]),
    mk({r:'on',a:'cur'},{ra:'cur'},'In this page 33 is at least 30, so follow the pointer for 30 and above.',[[50,250,'Page reads: 2']]),
    mk({r:'on',a:'on',l3:'ok'},{ra:'ok',al3:'ok'},'The <b>leaf page</b> holds 30 to 39 and a pointer to the row with id 33. Three page reads instead of scanning the table.',[[50,250,'Page reads: 3']]),
    mk({l3:'cur',l4:'on',l5:'on'},{},'For <b>WHERE id BETWEEN 33 AND 75</b>, the search finds 33, then walks along the linked leaf pages until it passes 75. That is why indexes make range queries and ORDER BY cheap.',[[50,250,'Range scan along the leaves']]),
    mk({},{},'Every INSERT must put its key in the right leaf, sometimes splitting a page. That work, for every index on the table, is the cost of indexes on writes.',[[50,250,'Indexes cost writes']])];
  nodesViz(el,'Animated: finding a row through a B-tree index','Root, branch, leaf: a few page reads, whatever the table size.',st,262);
};

// ---------- joins ----------
VIZ.dbjoin=el=>{
  const U=[['1 Asha'],['2 Ravi'],['3 Meera']],O=[['10 → 1'],['11 → 1'],['12 → 3'],['13 → 9']];
  const t=(rows,f)=>rows.map((r,i)=>[r[0],typeof f==='function'?f(i):f,1.6]);
  const st=[
    {rows:[{l:'users (id, name)',c:t(U,'')},{l:'orders (id → user_id)',c:t(O,'')}],cap:'Two tables. Ravi has no orders, and order 13 points at user 9, who doesn\'t exist.'},
    {rows:[{l:'users',c:t(U,i=>i===1?'dim':'on')},{l:'orders',c:t(O,i=>i===3?'dim':'on')},{l:'INNER JOIN result: 3 rows',c:[['Asha·10','ok',1.6],['Asha·11','ok',1.6],['Meera·12','ok',1.6]]}],cap:'<b>INNER JOIN</b> keeps only pairs that match. Asha matches twice, so she appears twice. Ravi and order 13 drop out.'},
    {rows:[{l:'users',c:t(U,'on')},{l:'orders',c:t(O,i=>i===3?'dim':'on')},{l:'LEFT JOIN result: 4 rows',c:[['Asha·10','ok',1.6],['Asha·11','ok',1.6],['Ravi·NULL','cur',1.6],['Meera·12','ok',1.6]]}],cap:'<b>LEFT JOIN</b> keeps every user. Ravi gets NULLs where his order would be.'},
    {rows:[{l:'users',c:t(U,i=>i===1?'cur':'dim')},{l:'LEFT JOIN … WHERE o.id IS NULL',c:[['Ravi','cur',1.6]]}],cap:'Keep only the NULL rows and you have an <b>anti join</b>: users who never ordered.'},
    {rows:[{l:'users',c:t(U,'on')},{l:'orders',c:t(O,'on')},{l:'FULL OUTER JOIN result: 5 rows',c:[['Asha·10','ok',1.3],['Asha·11','ok',1.3],['Ravi·NULL','cur',1.3],['Meera·12','ok',1.3],['NULL·13','cur',1.3]]}],cap:'<b>FULL OUTER JOIN</b> keeps unmatched rows from both sides, with NULLs on the missing side.'}];
  tagsViz(el,'Animated: inner, left, anti and full joins','Which rows survive each kind of join.',st);
};

// ---------- window functions ----------
VIZ.dbwindow=el=>{
  const S=[['Asha','Eng',90],['Ravi','Eng',90],['Zoya','Eng',80],['Meera','Ops',70],['John','Ops',60]];
  const row=(r,extra,f)=>({c:[[r[0],f,1.2],[r[1],f,.9],[String(r[2]),f,.9]].concat(extra.map(x=>[x,'ok',1]))});
  const st=[
    {rows:S.map(r=>row(r,[],'')),cap:'Five employees in two departments. A window function adds a value to <b>each row</b> without collapsing them.'},
    {rows:S.map((r,i)=>row(r,[],i<3?'on':'cur')),cap:'<b>PARTITION BY dept</b> splits the rows into two windows, Eng and Ops. Each window is numbered on its own.'},
    {rows:S.map((r,i)=>row(r,['RN '+[1,2,3,1,2][i]],i<3?'on':'cur')),cap:'<b>ROW_NUMBER()</b> OVER (PARTITION BY dept ORDER BY salary DESC): 1, 2, 3, even for the tie at 90.'},
    {rows:S.map((r,i)=>row(r,['RANK '+[1,1,3,1,2][i]],i<3?'on':'cur')),cap:'<b>RANK()</b> gives tied salaries the same number and skips the next: 1, 1, 3.'},
    {rows:S.map((r,i)=>row(r,['DENSE '+[1,1,2,1,2][i]],i<3?'on':'cur')),cap:'<b>DENSE_RANK()</b> doesn\'t skip: 1, 1, 2. Use it for "Nth highest salary".'},
    {rows:S.map((r,i)=>row(r,['SUM '+[90,180,260,70,130][i]],i<3?'on':'cur')),cap:'<b>SUM(salary)</b> OVER (PARTITION BY dept ORDER BY salary DESC ROWS UNBOUNDED PRECEDING): a running total that restarts in each department.'}];
  tagsViz(el,'Animated: ROW_NUMBER, RANK, DENSE_RANK and running totals','Every row stays; each gets a value computed from its window.',st);
};

// ---------- MVCC ----------
VIZ.dbmvcc=el=>{
  const st=[
    {rows:[{l:'Row: account 1',c:[['v1 balance 500','ok',2.4]]}],cap:'Account 1 has one row version, committed by transaction 100.'},
    {rows:[{l:'Row: account 1',c:[['v1 balance 500','ok',2.4]]},{l:'T1 (reader) snapshot',c:[['sees v1 → 500','cur',2.4]]}],cap:'Transaction T1 starts a long report and takes a <b>snapshot</b>. It sees version 1.'},
    {rows:[{l:'Row: account 1',c:[['v1 balance 500','dim',2.4],['v2 balance 300','on',2.4]]},{l:'T1 (reader) snapshot',c:[['sees v1 → 500','cur',2.4]]},{l:'T2 (writer)',c:[['UPDATE, not committed','on',2.4]]}],cap:'T2 updates the balance. It writes a <b>new version</b> instead of overwriting. T1 isn\'t blocked and still reads 500.'},
    {rows:[{l:'Row: account 1',c:[['v1 balance 500','dim',2.4],['v2 balance 300','ok',2.4]]},{l:'T1 (reader) snapshot',c:[['still sees 500','cur',2.4]]},{l:'T3 (new reader)',c:[['sees v2 → 300','ok',2.4]]}],cap:'T2 commits. New transactions see 300. T1 keeps its snapshot (repeatable read) and keeps reading 500.'},
    {rows:[{l:'Row: account 1',c:[['v1 dead','dim',2.4],['v2 balance 300','ok',2.4]]},{l:'Cleanup',c:[['VACUUM / purge','cur',2.4]]}],cap:'When no transaction can see version 1 any more, <b>VACUUM</b> (PostgreSQL) or purge (InnoDB) removes it. A transaction left open for hours stops this cleanup.'}];
  tagsViz(el,'Animated: MVCC, readers and writers without blocking','Updates create versions; each transaction reads its snapshot.',st);
};

// ---------- quorum ----------
VIZ.dbquorum=el=>{
  const P={C:[50,10,'App'],A:[18,120,'R1'],B:[50,120,'R2'],D:[82,120,'R3']};
  const mk=(look,el,cap,lab)=>({n:Object.fromEntries(Object.entries(P).map(([k,v])=>[k,[v[0],v[1],v[2],look[k]||'']])),e:[['C','A',el.A||''],['C','B',el.B||''],['C','D',el.D||'']],l:lab||[],cap});
  const st=[
    mk({},{},'Three replicas (N = 3) of the key cart:42, all at version 1.',[[18,190,'v1'],[50,190,'v1'],[82,190,'v1']]),
    mk({A:'ok',B:'ok',D:'dim'},{A:'ok arrow',B:'ok arrow',D:'dim'},'A write with <b>W = 2</b> succeeds once two replicas acknowledge. R3 is slow and still has v1.',[[18,190,'v2'],[50,190,'v2'],[82,190,'v1']]),
    mk({D:'cur'},{D:'cur arrow'},'A read with <b>R = 1</b> asks one replica. If it happens to ask R3, it gets the <b>stale</b> v1.',[[18,190,'v2'],[50,190,'v2'],[82,190,'v1 (stale read)']]),
    mk({B:'ok',D:'cur'},{B:'ok arrow',D:'cur arrow'},'A read with <b>R = 2</b> asks two replicas. Since R + W = 4 > 3, at least one of them has v2, and the newest version wins.',[[18,190,'v2'],[50,190,'v2'],[82,190,'v1']]),
    mk({A:'on',B:'on',D:'ok'},{},'Read repair or anti-entropy then brings R3 up to date. With R = 1 and W = 1 reads are fastest but only <b>eventually</b> consistent.',[[18,190,'v2'],[50,190,'v2'],[82,190,'v2 (repaired)']])];
  nodesViz(el,'Animated: quorum reads and writes','With N replicas, R + W > N means every read overlaps the latest write.',st,214);
};

// ---------- consistent hashing ring ----------
VIZ.dbring=el=>{
  const pos=deg=>[50+38*Math.cos((deg-90)*Math.PI/180),110+90*Math.sin((deg-90)*Math.PI/180)];
  const S={A:0,B:90,C:180,D:270},K={k1:40,k2:130,k3:200,k4:300,k5:350};
  const own=(deg,servers)=>{const s=Object.entries(servers).sort((a,b)=>a[1]-b[1]);return (s.find(x=>x[1]>=deg)||s[0])[0];};
  const mk=(servers,look,cap,showOwner)=>{
    const n={};Object.entries(servers).forEach(([k,d])=>{const [x,y]=pos(d);n[k]=[x,y,k,look[k]||'on'];});
    Object.entries(K).forEach(([k,d])=>{const [x,y]=pos(d);n[k]=[x,y,k,look[k]||''];});
    const e=showOwner?Object.entries(K).map(([k,d])=>[k,own(d,servers),look[k]==='cur'?'cur arrow':'arrow']):[];
    return {n,e,cap};
  };
  const S5=Object.assign({},S,{E:240});
  const st=[
    mk(S,{},'Servers A to D and keys k1 to k5 are hashed onto the same ring.',false),
    mk(S,{},'Each key belongs to the <b>first server clockwise</b>: k1 → B, k2 → C, k3 → D, k4 and k5 → A.',true),
    mk(S5,{E:'cur',k3:'cur'},'Add server E between C and D. Only <b>k3</b>, which sat between C and E, moves to E. Every other key stays where it was.',true),
    mk(S5,{},'With hash(key) % N, going from 4 to 5 servers would move about 80% of the keys. On the ring only about 1/N move. Many virtual nodes per server keep the shares even.',true)];
  nodesViz(el,'Animated: consistent hashing','Adding a server moves only the keys next to it.',st,226);
};
