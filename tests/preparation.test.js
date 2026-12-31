const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const source = ['ai_config.js','pages.js','roles.js','levels.js','preparation.js','interview-score.js'].map(read).join('\n');
const {prepTasks,ivResultLabel,ROLES,roleLessons,roleTopics} = new Function(source + '\nreturn {prepTasks,ivResultLabel,ROLES,roleLessons,roleTopics};')();

function order(ids,track,level,date) {
  const plan = {track,level,date,minutes:120,done:[]};
  return prepTasks(plan,[{secs:ids.map(id=>({id}))}],'2026-12-30').session.map(t=>t.s.id);
}

test('prioritise lessons with at least half their questions at the chosen level',()=>{
  const ids = ['re-jsx','re-effects'];
  assert.deepEqual(order(ids,'frontend','m'),[...ids].reverse());
  assert.deepEqual(order(ids,'frontend','j'),ids);
});

for (const [track,first,later] of [
  ['dsa','al-approach','al-inplace'],
  ['databases','dbf-model','dbf-index'],
  ['network-engineering','nb-models','nb-subnet']
]) {
  test(track+' uses the shortest plan only near the interview',()=>{
    const ids = [later,first];
    const normal = order(ids,track,'m');
    assert.deepEqual(order(ids,track,'m','2027-01-03'),normal);
    assert.deepEqual(order(ids,track,'m','2026-12-29'),normal);
    assert.deepEqual(order(ids,track,'m','2027-01-01'),[first,later]);
    assert.notDeepEqual(normal,[first,later]);
  });
}

test('partial mocks keep completion separate from answer quality',()=>{
  assert.deepEqual(ivResultLabel(2,10,91),{headline:'Partial interview · 2 of 10 answered',feedback:''});
  assert.deepEqual(ivResultLabel(9,10,91),{headline:'Partial interview · 9 of 10 answered',feedback:'Strong answers'});
  assert.equal(ivResultLabel(10,10,91).headline,'Strong interview');
});

test('keep teaching order among qualifying lessons, including the 50% boundary',()=>{
  for (const ids of [['re-phases','re-keys','re-perf'],['js-scope','js-this','js-impl']]) {
    assert.deepEqual(order(ids,'frontend','m'),ids);
  }
});

// Plans by role
const role = (id, extra={}) => ({role:id,track:'backend',level:'m',date:'2027-01-07',minutes:60,done:[],topics:[],...extra});
const run = (p, today='2026-12-31') => prepTasks(p,[{secs:roleLessons(p).map(({id})=>({id}))}],today);
const ids = tasks => tasks.map(t => t.s.id);

test('a role plan fits its days, keeps the must-know lessons and says what it skips',()=>{
  for (const r of ROLES) for (const [pick] of r.choices || [['']]) for (const minutes of [30,60,120]) for (const [date,study] of [['2027-01-03',3],['2027-01-07',7],['2027-01-14',14]]) {
    const p = role(r.id,{pick,minutes,date}), all = roleLessons(p), out = run(p), name = [r.id,pick,minutes,study].join(' ');
    assert.equal(out.schedule.length,study,name);
    out.schedule.forEach((d,i) => assert.ok(d.tasks.length <= minutes/15 - (i===study-2 ? 2 : 0),name));
    assert.deepEqual(out.schedule.map(d=>d.mock),out.schedule.map((d,i)=>i===study-2),name);
    const planned = ids(out.schedule.flatMap(d=>d.tasks));
    assert.equal(new Set([...planned,...ids(out.left)]).size,all.length,name);
    assert.equal(planned.length+out.left.length,all.length,name);
    if (out.left.some(t=>t.tier===0)) assert.ok(out.schedule.every(d=>d.tasks.every(t=>t.tier===0)),name+': an extra lesson took the place of a must-know one');
  }
});
test('one hour a day for a week covers every must-know lesson',()=>{
  for (const r of ROLES) for (const [pick] of r.choices || [['']]) assert.ok(run(role(r.id,{pick})).left.every(t=>t.tier===1),r.id+' '+pick);
});
test('keeping up with a plan leaves the following days as they were',()=>{
  const p = role('python-backend',{pick:'fastapi'}), a = run(p), today = '2027-01-01';
  const b = run({...p,done:ids(a.session),day:'2026-12-31',checked:ids(a.session)},today);
  assert.deepEqual(b.schedule.map(d=>ids(d.tasks)),a.schedule.slice(1).map(d=>ids(d.tasks)));
  assert.equal(b.schedule[0].date,today);
});
test('finishing the lessons of today does not bring new ones',()=>{
  const p = role('node-backend',{pick:'nestjs'}), a = run(p), done = ids(a.session);
  const b = run({...p,done,day:'2026-12-31',checked:done});
  assert.deepEqual(ids(b.session),done);
  assert.deepEqual(b.schedule.map(d=>ids(d.tasks)),a.schedule.map(d=>ids(d.tasks)));
});
test('a missed day moves its must-know lessons to the days that are left',()=>{
  const p = role('python-backend',{pick:'django'}), late = run(p,'2027-01-02');
  assert.equal(late.schedule.length,5);
  assert.ok(ids(late.session).includes('py-basics'));
});
test('without a date a plan keeps every lesson, and on the day itself it still shows some',()=>{
  let p = role('full-stack',{date:''}), out = run(p);
  assert.equal(out.left.length,0);
  assert.equal(out.schedule.flatMap(d=>d.tasks).length,roleLessons(p).length);
  assert.equal(run({...p,date:'2026-12-31'}).session.length,4);
});
test('the framework choice changes the lessons and the readiness topics',()=>{
  const r = ROLES.find(r=>r.id==='python-backend');
  assert.ok(roleLessons(role(r.id,{pick:'django'})).some(x=>x.id==='dj-orm'));
  assert.ok(!roleLessons(role(r.id,{pick:'flask'})).some(x=>x.id==='dj-orm'));
  assert.deepEqual(roleTopics(r,'flask').slice(0,2),['python','flask']);
  assert.deepEqual(roleTopics(r,'unknown').slice(0,2),['python','fastapi']);
});
