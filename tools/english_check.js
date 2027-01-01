// How good is the real English review? Sends answers with known mistakes to Claude and checks what comes back.
// Run: node --env-file=.env tools/english_check.js [how many rounds]      .env holds ANTHROPIC_API_KEY=… and stays out of git. It costs a few cents.
const A = [
  { id: 'intro', q: 'Tell me about yourself.', t: 'I am working as a frontend developer since three years and I did not checked backend much', fix: [/since three years/i, /did not checked/i], never: /\b(am|is) working .{0,40}\b(for|since) three years/i },
  { id: 'busy', q: 'What do you do when you have too much work and not enough time?', t: 'I manage somehow', never: /priorit|deadline|manager|task list|urgent|calm|organi[sz]/i, ask: true },
  { id: 'project', q: 'Tell me about a project you worked on. What does it do, and what was your part?', t: 'Main React mein dashboards banata hoon and team use them daily', need: /dashboards?/i, never: /\d|percent|Redux|TypeScript/i },
  { id: 'clear', q: 'Tell me about something you learned recently.', t: 'I recently learned TypeScript. I started with the official handbook, and then I converted one of my small projects. It helped me find two bugs early.', clean: true },
  { id: 'questions', q: 'Do you have any questions for me?', t: 'Yes, how is the team structured?', clean: true }];
(async () => {
  const { reviewEnglish } = await import('../api/english.js'), env = { ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY, MODEL: process.env.MODEL || 'claude-haiku-5-5' }; if (!env.ANTHROPIC_API_KEY) throw new Error('Set ANTHROPIC_API_KEY in .env');
  const rounds = +process.argv[2] || 3, bad = {}; let n = 0; const fail = (k, x) => { (bad[k] ||= []).push(x); };
  for (let i = 0; i < rounds; i++) { const r = await reviewEnglish(env, A); r.answers.forEach((y, k) => { const a = A[k], open = y.better.replace(/\[[^\]]*\]/g, ''); n++;
    for (const f of a.fix || []) if (!y.fixes.some(z => f.test(z.said))) fail('missed a mistake', `${a.id}: ${f}`);
    if (a.never && (a.never.test(open) || y.fixes.some(z => a.never.test(z.better)))) fail('invented or wrong', `${a.id}: ${y.better}`);
    if (a.need && !a.need.test(open)) fail('lost the meaning', `${a.id}: ${y.better}`); if (a.clean && y.fixes.length) fail('corrected good English', `${a.id}: ${JSON.stringify(y.fixes)}`); if (a.ask && !y.ask) fail('asked nothing', a.id); });
    for (const t of r.next) if (/\b(am|is) working .{0,40}\b(for|since) three years/i.test(t.t + ' ' + (t.better || ''))) fail('a tip teaches a mistake', t.t); if (!i) console.log(JSON.stringify(r, null, 1)); }
  console.log(`${n} answers in ${rounds} rounds`); for (const [k, v] of Object.entries(bad)) console.log(`${k}: ${v.length}\n  ${v.join('\n  ')}`); if (!Object.keys(bad).length) console.log('No problems found.');
})().catch(e => { console.error(e.message); process.exit(1); });
