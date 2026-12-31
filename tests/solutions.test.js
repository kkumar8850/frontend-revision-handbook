// node --test tests/solutions.test.js      Runs every solution of the DSA problems against the problem's own tests. Needs python3.
// The versions marked as slow, deep or against a rule must really fail, so this takes about two minutes.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), os = require('os'), { execFile } = require('child_process');
const D = path.join(__dirname, '..') + '/', PROBS = new Function(['problems.js', 'solutions.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + '\nreturn PROBS;')(), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sol-'));
const src = fs.readFileSync(D + 'coding.js', 'utf8'), pick = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const helpers = pick('  const insp=(v,d,seen)=>{', '  const out=t=>') + pick('  class Fail extends Error{}', '  onmessage=async e=>{');
const pyProgram = new Function(pick('function cxPyProgram', 'function cxRunPy') + '\nreturn cxPyProgram;')();
let n = 0;
const run = (lang, code, tests, ms) => new Promise(done => {
  const f = path.join(TMP, 's' + n++ + (lang === 'js' ? '.js' : '.py'));
  fs.writeFileSync(f, lang === 'js' ? `${helpers}\nconst fns=new Function(${JSON.stringify(code + '\n;return [' + tests.map(t => 'async t=>{' + t.c + '\n}').join(',\n') + '];')})();(async()=>{const r=[];for(const g of fns){try{await g(T);r.push([true,''])}catch(e){r.push([false,String(e&&e.message)])}}console.log('\\x01CXRES'+JSON.stringify(r));})();` : pyProgram(code, tests));
  execFile(lang === 'js' ? process.execPath : 'python3', [f], { timeout: ms, maxBuffer: 1e8 }, (err, out) => { const i = out.indexOf('\x01CXRES'); done(i < 0 ? { fail: err && err.killed ? 'timeout' : String(err).slice(0, 400) } : { r: JSON.parse(out.slice(i + 6).split('\n')[0]) }); });
});
const large = t => /Date\.now\(\)|time\.time\(\)/.test(t.c), dsa = PROBS.filter(p => /^dsa/.test(p.g));
test('every DSA problem has more than one solution', () => { for (const p of dsa) { assert.ok(p.ways && p.ways.length > 1, p.id); assert.equal(p.ways.filter(w => w.best).length, 1, p.id); assert.ok(!p.ways.find(w => w.best).f, p.id); } });
test('every solution passes the tests, in both languages', async () => {
  const jobs = dsa.flatMap(p => p.ways.flatMap(w => [p, Object.assign({}, p, p.alt)].map(q => ({ p, w, q })))), bad = [];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) {
    const { p, w, q } = j, code = w.main ? q.sol : w[q.lang], name = [p.id, w.n, q.lang].join(' | '), [f, only] = (w.f || '').split('-'), flag = (!only || only === q.lang) && f;
    if (!flag) { const x = await run(q.lang, code, q.tests, 20000); if (x.fail) bad.push(name + ': ' + x.fail); else x.r.forEach(([ok, m], i) => { if (!ok) bad.push(`${name}: ${q.tests[i].n}: ${m}`); }); continue; }
    // A marked version gets one process for each test. It has to fail one, for the reason it's marked with, and pass the others.
    let failed = 0; for (const t of q.tests) { const x = await run(q.lang, code, [t], 5000), no = x.fail || (!x.r[0][0] && x.r[0][1]); if (no === undefined || no === false) continue; failed++;
      if (!(flag === 'rule' ? /binary search|read about|not allowed|whole list/.test(no) : x.fail === 'timeout' || large(t) || flag === 'deep' && /call stack|recursion/i.test(no))) bad.push(`${name}: ${t.n}: ${no}`); }
    if (!failed) bad.push(name + ': marked ' + flag + ', but it passes everything'); if (failed > 2) bad.push(name + ': fails ' + failed + ' tests');
  } }));
  assert.deepEqual(bad, []);
});
