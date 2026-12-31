const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const source = ['pages.js','levels.js','preparation.js','interview-score.js'].map(read).join('\n');
const {prepTasks,ivResultLabel} = new Function(source + '\nreturn {prepTasks,ivResultLabel};')();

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

test('due reviews move up within their topic while completed lessons stay complete',()=>{
  const plan={minutes:30,done:['re-jsx'],level:'m',track:'frontend'};
  const modules=[{secs:['re-jsx','re-effects','re-keys'].map(id=>({id}))},{secs:[{id:'js-scope'}]}];
  const reviews=['re-jsx','re-keys'].map(lesson=>({lesson,due:'2026-12-31'}));
  const order=today=>prepTasks(plan,modules,today,reviews).session.map(t=>t.s.id);
  assert.deepEqual(order('2026-12-30'),['re-effects','js-scope']);
  assert.deepEqual(order('2026-12-31'),['re-keys','js-scope']);
});
