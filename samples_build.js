// Picks the sample questions shown on the mock interview pages, from the lessons themselves. Writes mock_samples.js.
const fs = require('fs'), D = __dirname + '/', R = f => fs.readFileSync(D + f, 'utf8');
const DATA = ['part2.js', 'part3.js', 'part5a.js', 'part5b.js', 'merge.js', 'ext_html.js', 'ext_js1.js', 'ext_js2.js', 'ext_next.js', 'ext_sd.js', 'ext_react.js', 'ext_rest1.js', 'ext_rest2.js', 'ext_new.js'];
const tmp = require('os').tmpdir() + '/mocksamples.js';
fs.writeFileSync(tmp, DATA.map(R).join('\n') + '\nmodule.exports=M;');
delete require.cache[tmp];
const M = require(tmp);
const { LV } = new Function(R('levels.js') + '\nreturn { LV };')();
const MOCKS = new Function(R('ai_config.js') + '\n' + R('pages.js') + '\n' + R('mocks.js') + '\nreturn MOCKS;')();
const text = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
const { ivAsk } = new Function(R('interview-score.js') + '\n' + R('interview-bank.js') + '\nreturn { ivAsk };')();   // the wording the interview uses, so a question makes sense on its own
const out = {};
for (const k of MOCKS) {
  const ms = k.mods.map(id => M.find(m => m.id === id)), list = [];
  for (const l of ['j', 'm', 's', 'l', 'a']) {
    // For each topic in turn, take one good question from a lesson that isn't used yet.
    const by = ms.map(m => m.secs.flatMap(s => (s.iq || []).map((q, i) => [l, text(q[0]), s.id, (LV[s.id] || '')[i], () => ivAsk({ m, s, q })])).filter(q => q[3] === l && /\?$/.test(q[1]) && q[1].length > 22 && q[1].length < ('la'.includes(l) ? 160 : 92) && !/[{};=]|\bvs\b|^(How|What|Why) (does|is|do) (it|they|that|this)\b|^[a-z]/.test(q[1])));
    const used = new Set(list.map(q => q[2])), want = 4;
    for (let round = 0, got = 0; round < 12 && got < want; round++) {
      const a = by[round % by.length], q = a.find(y => !used.has(y[2]) && !list.some(z => z[1] === y[4]().text)) || (round > 7 && a.find(y => !list.some(z => z[1] === y[4]().text)));
      if (q) { used.add(q[2]); list.push([q[0], q[4]().text, q[2]]); got++; }
    }
  }
  if (list.length < 6) throw new Error('samples_build.js: too few sample questions for ' + k.id);
  out[k.id] = list;
}
fs.writeFileSync(D + 'mock_samples.js', 'const MOCK_Q=' + JSON.stringify(out) + ';\n');
