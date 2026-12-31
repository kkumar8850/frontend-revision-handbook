// How well does the real API mark? Sends the test answers to Claude. Run: bash build.sh && node --env-file=.env tools/ai_check.js [how many questions]
// .env holds ANTHROPIC_API_KEY=… and stays out of git.
const { find, F, freq } = require('../tests/load.js');
(async () => {
  const w = await import('../api/mark.js');
  const env = { ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY, MODEL: process.env.MODEL || 'claude-haiku-5-5' }; if (!env.ANTHROPIC_API_KEY) throw new Error('Set ANTHROPIC_API_KEY in .env');
  const n = +process.argv[2] || 20, sets = [...require('../tests/reversed.js').slice(0, n), ...require('../tests/answers.js').slice(0, n)], sum = {};
  for (const a of sets) { const x = find(a.q); for (const kind of ['good', 'part', 'bad']) for (const t of a[kind] || []) {
    const r = await w.askClaude(env, { asked: x.a.text, answer: t }, { q: F.ivText(x.q[0]), model: F.ivText(x.q[1]) }), old = F.ivScore(x.X, t, freq).score, s = sum[kind] ||= { n: 0, ai: 0, old: 0 }; s.n++; s.ai += r.score; s.old += old;
    if (kind === 'good' ? r.score < 70 : kind === 'bad' ? r.score >= 40 : false) console.log(`${kind} answer got ${r.score}: ${a.q}\n  ${t}\n  ${r.tip}`); } }
  for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.n} answers, AI average ${Math.round(s.ai / s.n)}, word match ${Math.round(s.old / s.n)}`);
})().catch(e => { console.error(e.message); process.exit(1); });
