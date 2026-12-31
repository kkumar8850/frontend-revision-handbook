// node --test tests/      How answers are scored. The answers are in answers.js.
const test = require('node:test'), assert = require('node:assert/strict');
const { M, F, all, freq, find, R } = require('./load.js'), A = require('./answers.js');
const score = (x, t) => F.ivScore(x.X, t, freq), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const say = k => A.flatMap(a => { const x = find(a.q); assert.ok(x, 'no question for ' + a.q); return (a[k] || []).map(t => ({ q: a.q, t, s: score(x, t).score })); });

test('right answers in other words score high', () => {
  const g = say('good'); assert.ok(avg(g.map(x => x.s)) >= 88, 'average ' + avg(g.map(x => x.s)));
  const low = g.filter(x => x.s < 55); assert.ok(low.length <= g.length * .05, JSON.stringify(low, null, 1));
});
test('partly right answers get part of the score', () => {
  const p = say('part'); assert.ok(avg(p.map(x => x.s)) > 25 && avg(p.map(x => x.s)) < 60);
  assert.ok(p.filter(x => x.s > 0 && x.s < 85).length >= p.length * .85);
});
test('wrong answers with the right vocabulary score low', () => {
  const b = say('bad'); assert.ok(avg(b.map(x => x.s)) <= 30, 'average ' + avg(b.map(x => x.s)));
  assert.ok(b.filter(x => x.s > 55).length <= b.length * .06, JSON.stringify(b.filter(x => x.s > 55), null, 1));
});
// Reversed facts: "else runs when an exception happened". The answers are in reversed.js.
const V = require('./reversed.js'), turn = k => V.flatMap(a => { const x = find(a.q); assert.ok(x, 'no question for ' + a.q); return a[k].map(t => ({ q: a.q, t, r: score(x, t) })); });
test('answers that turn the facts around score low, and say which fact', () => {
  const b = turn('bad'), high = b.filter(x => x.r.score >= 70);
  assert.ok(high.length <= b.length * .1, high.map(x => x.q + ' ' + x.r.score).join('\n')); assert.ok(avg(b.map(x => x.r.score)) <= 35);
  const r = score(find('py-errors|What do else and finally'), V[0].bad[0]);
  assert.equal(r.score, 0); assert.equal(r.conflicts.length, 2); assert.ok(r.points.every(p => p.wrong && !p.got));
});
test('right answers with "not" in them are not taken for reversed ones', () => {
  for (const x of turn('good')) { assert.deepEqual(x.r.conflicts, [], x.q); assert.ok(x.r.score >= 70, x.q + ' ' + x.r.score); }
  for (const x of say('good').concat(say('part'))) assert.deepEqual(score(find(x.q), x.t).conflicts, [], x.q);
  const own = all.filter(x => !x.X.impl && score(x, F.ivText(x.X.model)).conflicts.length); assert.deepEqual(own.map(x => x.s.id), []);
});
test('two different right answers score about the same', () => {
  const x = find('js-async|Debounce vs throttle');
  const a = score(x, 'Debounce waits for a pause and then runs once, like a search box after typing stops. Throttle runs at most once in a fixed interval, like while scrolling.').score;
  const b = score(x, 'With debouncing the function only fires after things have been quiet for a moment, good for search. With throttling it keeps firing, but at a steady rate, say every 200 milliseconds, good for scroll.').score;
  assert.ok(a >= 80 && b >= 80 && Math.abs(a - b) <= 20, a + ' and ' + b);
});
test('swapped sides, a wrong yes and "always" are noticed and explained', () => {
  const x = find('sq-joins|INNER vs LEFT JOIN'), r = score(x, 'A left join only returns rows with a match in both tables, and an inner join returns every row with null for the missing ones.');
  assert.ok(r.score <= 40); assert.ok(r.notes.some(n => /mixed up/.test(n)));
  assert.ok(score(find('sec-csrf|Can a GET request'), 'No, a GET request can never be a risk.').score <= 20);
  assert.ok(score(find('re-keys|When is using the index'), 'Always, because the index is stable, so React can use it even when the list is reordered.').score <= 45);
});
test('the question repeated back is not an answer', () => { for (const x of all.filter((_, i) => i % 40 === 0 && !all[i].fix.pts)) { const s = score(x, x.a.text).score; assert.ok(s <= 75, x.a.text + ' ' + s); } });
test('empty and filler answers get nothing much', () => { for (const x of all.filter((_, i) => i % 25 === 0)) { assert.equal(score(x, '').score, 0); assert.ok(score(x, 'um I do not really know this one sorry').score < 40, x.a.text); } });
test('the model answer of every question gets a high score', () => {
  const low = all.map(x => [score(x, x.fix.sol || F.ivText(x.q[1])).score, x]).filter(([s]) => s < 80);
  assert.ok(low.length <= all.length * .01, low.length + ' low: ' + low.slice(0, 12).map(([s, x]) => s + ' ' + x.s.id + ' ' + x.a.text).join(' | '));
});
test('covered, partly covered and missing points are reported', () => {
  const r = score(find('br-net|PUT vs PATCH'), 'PUT replaces the whole resource, so doing it twice does no harm.');
  assert.ok(r.points.some(p => p.got) && r.points.some(p => !p.got)); assert.ok(r.points.every(p => p.s && 'got' in p && 'part' in p));
});

const impl = all.filter(x => x.fix.impl);
test('code questions: the model solution gets full marks', () => { assert.ok(impl.length >= 30); for (const x of impl) assert.ok(score(x, x.fix.sol).score >= 95, x.a.text + ' ' + score(x, x.fix.sol).score); });
test('code questions: a description alone never gets full marks', () => {
  for (const x of impl) assert.ok(score(x, x.fix.pts.map(p => p[0]).join('. ')).score <= 50, x.a.text);
  for (const k of ['debounce function with', 'memoize', 'EventEmitter', 'LRU cache', 'Promise.all', 'list of async tasks']) { const x = impl.find(y => y.a.text.includes(k)), s = score(x, F.ivText(x.q[1])).score; assert.ok(s > 0 && s <= 50, k + ' ' + s); }
});
test('code questions: a missing requirement costs marks', () => {
  const x = find('js-impl|Implement Promise.all') || impl.find(y => /Promise\.all/.test(y.a.text));
  const s = score(x, 'function all(ps){ return new Promise((resolve) => { const out = []; ps.forEach(p => { p.then(v => { out.push(v); resolve(out); }); }); }); }').score;
  assert.ok(s < 70, String(s));
});
test('no instructions or placeholders in the criteria', () => {
  const bad = []; for (const x of all) for (const p of score(x, 'nothing').points) if (/lesson body|\bTODO\b|see above|as shown|^(Mention|Remember to)\b/i.test(p.s)) bad.push(x.s.id + ': ' + p.s);
  assert.deepEqual(bad, []);
});

test('repeating the inputs to a numerical question earns no credit', () => {
  const x = all.find(x => x.a.text.startsWith('Calculate a three-point estimate'));
  const result = score(x, x.a.text);
  assert.equal(result.score, 0);
  assert.ok(result.points.every(p => !p.got && !p.part));
});

test('filler and small wording changes do not turn a repeated prompt into an answer', () => {
  const x = all.find(x => x.a.text.startsWith('Calculate a three-point estimate'));
  for (const text of ['Um, '+x.a.text, x.a.text+' okay', 'Calculate the three point estimate for 2, 5 and 14 days', 'Calculate three point estimate for 2, 5 and 14 days']) {
    assert.equal(score(x, text).score, 0, text);
  }
  assert.ok(score(x, x.a.text+' The estimate is 6 days.').score > 0);
  assert.ok(score(x, 'Okay, (2 + 4 × 5 + 14) ÷ 6 = 6 days.').score >= 70);
});
