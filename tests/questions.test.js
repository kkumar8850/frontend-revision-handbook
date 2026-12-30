// node --test tests/      The questions of the mock interview: wording, topics, levels, repeats and recordings.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs');
const { M, F, level, all, find, R, D } = require('./load.js');
const MIX = { j: { j: .8, m: .2, s: 0 }, m: { j: .2, m: .6, s: .2 }, s: { j: 0, m: .5, s: .5 }, l: { l: .6, s: .4 }, a: { a: .6, s: .4 } }, sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (ids, lvl, n, recent = []) => { const pool = F.ivPool(M.filter(m => ids.includes(m.id)), M, level); return F.ivPick(pool, { n, lvl, mix: MIX[lvl], freq: F.ivFreq(pool.map(x => x.q[1])), recent, mixUp: sh }); };

test('every question makes sense on its own', () => {
  const bad = all.filter(x => /determine this|^(How|What|Why) (does|is|do|did|would|can) (it|they|that|this|these|those)\b(?! (code|expression)\b)/i.test(x.a.text) || !/[.?!]$/.test(x.a.text));
  assert.deepEqual(bad.map(x => x.s.id + ': ' + x.a.text), []);
});
test('questions about "this code" show the code', () => { assert.deepEqual(all.filter(x => /\b(this|the following) (code|snippet|function|component|program)\b/i.test(x.a.text) && !x.a.code).map(x => x.s.id + ': ' + x.a.text), []); });
test('every rewritten question still exists in its lesson', () => { assert.deepEqual(F.IV_FIXK.filter(k => { const i = k.indexOf('|'), s = M.flatMap(m => m.secs).find(s => s.id === k.slice(0, i)); return !s || !s.iq.some(q => F.ivPlain(F.ivText(q[0])).startsWith(F.ivPlain(k.slice(i + 1)))); }), []); });
test('lesson and practice links of rewritten questions exist', () => {
  const ids = new Set(M.flatMap(m => m.secs.map(s => s.id))), probs = R('problems.js');
  for (const x of all) { if (x.fix.link) assert.ok(ids.has(x.fix.link), x.fix.link); if (x.fix.run) assert.ok(fs.existsSync(D + '_site/' + x.fix.run + '/index.html') || probs.includes(x.fix.run.replace(/^.*\//, '')), x.fix.run); }
});
test('debounce is asked as JavaScript', () => { assert.equal(find('re-solved|Debounce or throttle').m.id, 'js'); });
test('levels, lengths and topics are respected, without repeats', () => {
  for (const ids of [['js', 'react'], ['react'], ['linux', 'docker', 'kubernetes'], ['nodejs', 'python'], M.map(m => m.id)]) for (const lvl of 'jms') for (const n of [10, 15, 20]) {
    const l = pick(ids, lvl, n); assert.equal(l.length, n, ids + ' ' + lvl + ' ' + n); assert.equal(new Set(l.map(x => x.a.text.toLowerCase())).size, n);
    assert.ok(l.every(x => ids.includes(x.m.id)), 'a topic that wasn’t chosen');
    if (lvl === 'j') assert.ok(l.every(x => x.l !== 's')); if (lvl === 's') assert.ok(l.every(x => x.l !== 'j'));
    assert.ok(l.filter(x => x.l === lvl).length >= n * .4, lvl + ' ' + l.map(x => x.l).join(''));
  }
});
test('the same idea is never asked twice in one interview', () => {
  const same = [/debounc/i, /LRU/, /event delegation/i, /\bCSRF\b/, /controlled/i, /Promise\.all\b/];
  for (let k = 0; k < 60; k++) { const l = pick(['js', 'react', 'browser', 'rounds', 'security', 'caching'], 'jms'[k % 3], 20); for (const r of same) { const h = l.filter(x => r.test(x.a.text)); assert.ok(h.length <= (/CSRF|controlled/i.test(r.source) ? 2 : 1), h.map(x => x.a.text).join(' <> ')); } }
});
test('the next interview brings other questions', () => {
  const pool = F.ivPool(M.filter(m => ['js', 'react'].includes(m.id)), M, level).map((x, i) => (x.k = 'k' + i, x)), o = { n: 10, lvl: 'm', mix: MIX.m, freq: F.ivFreq(pool.map(x => x.q[1])), mixUp: sh };
  const a = F.ivPick(pool, { ...o, recent: [] }).map(x => x.k), b = F.ivPick(pool, { ...o, recent: a }).map(x => x.k); assert.ok(b.filter(k => a.includes(k)).length <= 1);
});
test('every spoken line has a recording', () => {
  const need = new Map(); for (const t of Object.values(F.IV_LINES).flat().concat(all.map(x => x.a.say), M.flatMap(m => m.secs.flatMap(s => s.iq.map(q => F.ivAsk({ m, s, q }).say))))) need.set(F.ivClip(F.ivSpeak(t)), t);
  const miss = [...need].filter(([h]) => !fs.existsSync(D + 'voice/' + h + '.mp3')); assert.equal(miss.length, 0, miss.length + ' of ' + need.size + ' missing. Run tools/voice_build.py. First: ' + miss.slice(0, 3).map(x => x[1]).join(' | '));
});

test('each question has an explicit level and repeated prompts agree across lessons', () => {
  const levels = new Function(R('levels.js') + '\nreturn LV;')();
  const seen = new Map();
  for (const m of M) for (const s of m.secs) {
    const labels = levels[s.id];
    assert.match(labels, /^[jmsla]+$/, s.id);
    assert.equal(labels.length, s.iq.length, s.id);
    s.iq.forEach(([question], i) => {
      const prompt = F.ivText(question).trim().replace(/\s+/g, ' ').toLowerCase();
      const prior = seen.get(prompt);
      if (prior) assert.equal(labels[i], prior.label, s.id + ' and ' + prior.id + ' disagree on ' + prompt);
      seen.set(prompt, {label:labels[i], id:s.id});
    });
  }
});

test('senior scenario topics can fill a one-hour mock without repeating a prompt', () => {
  const topics = ['js', 'react', 'linux', 'git', 'docker', 'azure', 'manual-testing', 'api-testing', 'selenium', 'mobile-testing'];
  for (const id of topics) {
    const pool = F.ivPool(M.filter(m => m.id === id), M, level);
    const round = F.ivPick(pool, { n: 20, lvl: 's', mix: MIX.s, freq: F.ivFreq(pool.map(x => x.q[1])) });
    assert.equal(new Set(round.map(x => x.a.text)).size, 20, id);
    assert.equal(round.filter(x => x.l === 's').length, 10, id);
    assert.equal(round.filter(x => x.l === 'm').length, 10, id);
  }
});

test('role scenarios cover every topic and lead off their own interviews', () => {
  const ids = M.map(m => m.id);
  for (const role of 'la') {
    const scenarios = all.filter(x => x.l === role);
    assert.ok(scenarios.length >= 100);
    assert.deepEqual(new Set(scenarios.map(x => x.m.id)), new Set(ids));
    const full = pick(ids, role, 10);
    assert.equal(full[0].l, role);
    assert.equal(full.filter(x => x.l === role).length, 6);
    assert.equal(full.filter(x => x.l === 's').length, 4);
    const pool = all.filter(x => x.m.id === 'react').map(x => ({...x,k:x.a.text}));
    const recent = pool.filter(x => x.l === role).map(x => x.k);
    assert.equal(F.ivPick(pool,{n:10,lvl:role,mix:MIX[role],freq:F.ivFreq(pool.map(x=>x.q[1])),recent})[0].l, role);
    const narrow = pick(['react'], role, 10);
    assert.equal(narrow.length, 10);
    assert.equal(narrow[0].l, role);
    assert.ok(narrow.every(x => [role,'s','m'].includes(x.l)));
  }
  for (const level of 'jms') assert.ok(pick(ids,level,10).every(x => 'jms'.includes(x.l)));
});

test('SQL metrics and replica scenarios keep the right model answers', () => {
  for (const [id, role, prompt, answer] of [
    ['sx-window', 'l', /monthly active users/, /qualifying events/],
    ['sx-window', 'a', /rolling retention/, /cohort/],
    ['rd-repl', 'l', /replica falls behind/, /lag/],
    ['rd-repl', 'a', /own writes/, /commit position/]
  ]) {
    const x = all.find(x => x.s.id === id && x.l === role && prompt.test(x.q[0]));
    assert.ok(x, id + ' ' + role);
    assert.match(x.q[1], answer);
  }
});
