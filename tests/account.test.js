// node --test tests/account.test.js      The account: saved interviews, profile, payments. With a fake Google, Claude, Razorpay and Cloudflare.
const test = require('node:test'), assert = require('node:assert/strict'), { createHmac } = require('crypto');
const { setup, A, ID, SITE } = require('./english.test.js');
const B = ID.replace('0b', '2d'), MOCK = { id: B, d: 1798000000000, l: 'm', mins: 12, a: [{ m: 'java', h: 'jv-basics', n: 0, q: 'What is ==?', t: 'It compares references', s: 80, ai: 1, note: 'Say why.', miss: ['The Integer cache'], bad: [{ said: 'x', why: 'y' }], extra: 'no' }, { m: 'java', h: 'jv-oop', n: 1, q: 'q', t: 'a', s: 40 }, { m: 'sql', h: 'sql-joins', n: 2, q: 'q', skip: 1 }] };
const ENV = { RAZORPAY_KEY_ID: 'rzp_live_abc', RAZORPAY_KEY_SECRET: 'rzp-secret', RAZORPAY_WEBHOOK_SECRET: 'hook-secret', PACKS: '[{"id":"p5","n":5,"rs":99}]' }, sign = (k, t) => createHmac('sha256', k).update(t).digest('hex');
// A fake Razorpay in front of the other fakes.
async function shop(env = ENV) {
  const f = await setup({ env }), base = globalThis.fetch, rz = f.rz = { calls: [], orders: {}, pays: {}, n: 0, down: false };
  globalThis.fetch = async (u, i) => {
    if (!String(u).startsWith('https://api.razorpay.com/v1/')) return base(u, i);
    const p = u.slice(28), b = i.body && JSON.parse(i.body); rz.calls.push([i.method, p, b, i.headers.authorization]); if (rz.down) return Response.json({ error: { code: 'SERVER_ERROR' } }, { status: 500 });
    if (p === 'orders') { const o = { id: 'order_TEST' + String(++rz.n).padStart(6, '0'), amount: b.amount, currency: b.currency, notes: b.notes }; rz.orders[o.id] = o; return Response.json(o); }
    if (p.startsWith('orders/')) return Response.json(rz.orders[p.slice(7)]);
    const [, id, cap] = p.split('/'); if (cap) rz.pays[id].status = 'captured'; return Response.json(rz.pays[id]);
  };
  f.buy = async (t, o = {}) => { const r = await f.go('order', { pack: 'p5' }, t); if (r.s !== 200) return r; const pay = 'pay_TEST' + String(rz.n).padStart(6, '0'); rz.pays[pay] = { id: pay, order_id: r.j.order, amount: 9900, currency: 'INR', status: 'captured', ...o }; return { ...r, body: { order: r.j.order, pay, sig: sign('rzp-secret', r.j.order + '|' + pay) } }; };
  f.hook = async (m, secret = 'hook-secret', h = {}) => { const raw = JSON.stringify(m), { default: w } = await import('../api/worker.js'), r = await w.fetch(new Request('https://api.test/razorpay', { method: 'POST', headers: { 'x-razorpay-signature': sign(secret, raw), ...h }, body: raw }), f.env, { waitUntil() {} }); return { s: r.status, j: await r.json() }; };
  f.paid = b => ({ event: 'order.paid', payload: { payment: { entity: rz.pays[b.pay] }, order: { entity: rz.orders[b.order] } } }); return f;
}
test('a technical interview is saved, cut to known fields, and opened only by its owner', async () => {
  const f = await setup(), t = await f.in('7'), u = await f.in('8'); assert.equal((await f.go('keep', MOCK, t)).s, 200);
  const l = (await f.go('history', {}, t)).j.list; assert.deepEqual(l, [{ id: B, k: 'mock', d: MOCK.d, s: 60, n: 2, l: 'm', tp: { java: [2, 120] } }]);
  const it = (await f.go('interview', { id: B }, t)).j.it; assert.equal(it.a[0].t, 'It compares references'); assert.ok(!('extra' in it.a[0])); assert.equal(it.a[2].skip, 1); assert.deepEqual(it.a[0].bad, [{ said: 'x', why: 'y' }]);
  assert.equal((await f.go('interview', { id: B }, u)).j.error, 'unknown_interview'); assert.deepEqual((await f.go('history', {}, u)).j.list, []);
  await f.go('keep', { ...MOCK, a: [{ ...MOCK.a[0], s: 100 }] }, t); assert.deepEqual((await f.go('history', {}, t)).j.list.map(x => x.s), [100], 'saving again replaces it');
  for (const b of [{ ...MOCK, id: 'x' }, { ...MOCK, a: [] }, { ...MOCK, l: 'zz' }, { ...MOCK, a: [{ ...MOCK.a[0], m: '<b>' }] }, { ...MOCK, a: [MOCK.a[2]] }, null]) assert.equal((await f.go('keep', b, t)).s, 400);
  assert.equal((await f.go('keep', { ...MOCK, a: [{ ...MOCK.a[0], t: 'x'.repeat(301000) }] }, t)).s, 413); assert.equal((await f.go('keep', MOCK)).s, 401);
  assert.deepEqual((await f.go('remove', { id: B }, t)).j.list, []); assert.equal((await f.go('interview', { id: B }, t)).s, 404); f.end();
});
test('an English review is saved with the answers, and can not be overwritten', async () => {
  const f = await setup(), t = await f.in('7'), r = await f.go('english', { id: ID, w: 'f', answers: A }, t), it = (await f.go('interview', { id: ID }, t)).j.it;
  assert.deepEqual(it.r, r.j.review); assert.deepEqual(it.a.map(a => a.t), A.map(a => a.t)); assert.equal(it.w, 'f'); assert.equal(it.s, 53); assert.equal((await f.go('keep', { ...MOCK, id: ID }, t)).s, 400); f.end();
});
test('only the newest 200 interviews are kept, and 50 new ones a day', async () => {
  const f = await setup(), t = await f.in('7'), o = f.made['l:' + t.split('.')[0]].state.storage.d, id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  for (let n = 0; n < 203; n++) { await f.go('keep', { ...MOCK, id: id(n), d: MOCK.d + n }, t); o.d.kept = 0; } const l = (await f.go('history', {}, t)).j.list; assert.equal(l.length, 200); assert.equal(l[0].id, id(202)); assert.equal(Object.keys(o).filter(k => k.startsWith('i:')).length, 200);
  o.d.kept = 50; assert.equal((await f.go('keep', { ...MOCK, id: id(999) }, t)).j.error, 'daily_limit'); assert.equal((await f.go('keep', { ...MOCK, id: id(202) }, t)).s, 200, 'a changed score still saves'); f.end();
});
test('the profile keeps only what fits', async () => {
  const f = await setup(), t = await f.in('7'); let r = await f.go('profile', { name: ' Asha\nRao ', goal: 'Java backend', level: 'm', date: '2027-02-10', email: 'x@y.z', used: -9, paid: 99 }, t);
  assert.equal(r.j.user.name, 'Asha Rao'); assert.equal(r.j.user.email, 'a@b.c'); assert.equal(r.j.left, 1); assert.equal(r.j.user.date, '2027-02-10');
  assert.equal((await f.go('profile', { name: '  ' }, t)).j.error, 'no_name'); r = await f.go('profile', { name: 'A', level: 'zz', date: 'soon' }, t); assert.deepEqual([r.j.user.level, r.j.user.date], ['', '']);
  await f.in('7'); assert.equal((await f.go('me', {}, t)).j.user.name, 'A', 'signing in again keeps the own name'); f.end();
});
test('deleting the account removes everything, but brings no new free session', async () => {
  const f = await shop(), t = await f.in('7'); await f.go('english', { id: ID, answers: A }, t); await f.go('keep', MOCK, t); await f.go('verify', (await f.buy(t)).body, t);
  const x = (await f.go('export', {}, t)).j; assert.equal(x.interviews.length, 2); assert.equal(x.payments.length, 1); assert.equal(x.profile.email, 'a@b.c');
  assert.equal((await f.go('erase', {}, t)).s, 200); assert.equal((await f.go('me', {}, t)).s, 401); const d = f.made['l:' + t.split('.')[0]].state.storage.d, all = JSON.stringify(d); for (const w of ['Asha', 'a@b.c', 'references', 'payment page']) assert.ok(!all.includes(w), w); assert.ok(!Object.keys(d).some(k => k.startsWith('i:')));
  const again = await f.in('7'); assert.equal((await f.go('me', {}, again)).j.left, 5, 'the free one is used, the paid ones are still there'); f.end();
});
test('steps that belong to the server can not be called from outside', async () => {
  const f = await shop(), t = await f.in('7'); for (const p of ['paid', 'refund', 'begin', 'done', 'asking', 'mine', 'login2', 'keys']) assert.equal((await f.go(p, { order: 'order_TEST000001', pay: 'pay_TEST000001', n: 9, op: 'paid' }, t)).s, 404, p);
  await f.go('history', { op: 'paid', free: 99 }, t); assert.equal((await f.go('me', { op: 'paid', free: 99 }, t)).j.left, 1); f.end();
});
test('a payment adds its sessions once', async () => {
  const f = await shop(), t = await f.in('7'), o = await f.buy(t); assert.deepEqual([o.j.amount, o.j.currency, o.j.n, o.j.key, o.j.email], [9900, 'INR', 5, 'rzp_live_abc', 'a@b.c']); assert.deepEqual(f.rz.calls[0][2].notes, { who: t.split('.')[0], pack: 'p5' }); assert.equal(f.rz.calls[0][3], 'Basic ' + Buffer.from('rzp_live_abc:rzp-secret').toString('base64'));
  assert.equal((await f.go('me', {}, t)).j.left, 1, 'an order alone adds nothing'); for (let i = 0; i < 2; i++) assert.equal((await f.go('verify', o.body, t)).j.left, 6);
  assert.equal((await f.hook(f.paid(o.body))).s, 200); assert.equal((await f.go('me', {}, t)).j.left, 6); const p = (await f.go('payments', {}, t)).j.payments; assert.equal(p.length, 1); assert.deepEqual([p[0].pay, p[0].rs, p[0].n], [o.body.pay, 99, 5]); f.end();
});
test('wrong, foreign, cheap and open payments add nothing', async () => {
  const f = await shop(), t = await f.in('7'), u = await f.in('8'), o = await f.buy(t);
  assert.equal((await f.go('verify', { ...o.body, sig: 'a'.repeat(64) }, t)).j.error, 'pay_not_verified'); assert.equal((await f.go('verify', { ...o.body, sig: undefined }, t)).s, 400); assert.equal((await f.go('verify', o.body, u)).j.error, 'unknown_order'); assert.equal((await f.go('verify', { ...o.body, pay: '../orders' }, t)).s, 400);
  const c = await f.buy(t, { amount: 100 }); assert.equal((await f.go('verify', c.body, t)).j.error, 'pay_not_verified'); const d = await f.buy(t, { status: 'failed' }); assert.equal((await f.go('verify', d.body, t)).j.error, 'pay_pending');
  for (const x of [t, u]) assert.equal((await f.go('me', {}, x)).j.left, 1); const a = await f.buy(t, { status: 'authorized' }); assert.equal((await f.go('verify', a.body, t)).j.left, 6, 'an authorised payment is captured first'); assert.ok(f.rz.calls.some(c => c[1].endsWith('/capture')));
  assert.equal((await f.go('order', { pack: 'free' }, t)).s, 400); f.rz.down = true; assert.equal((await f.go('order', { pack: 'p5' }, t)).j.error, 'pay_unavailable'); f.end();
});
test('Razorpay’s own message works for a closed browser, and only with the right signature', async () => {
  const f = await shop(), t = await f.in('7'), o = await f.buy(t), m = f.paid(o.body); assert.equal((await f.hook(m, 'wrong')).s, 400); assert.equal((await f.go('me', {}, t)).j.left, 1);
  assert.equal((await f.hook(m)).s, 200); assert.equal((await f.hook(m)).s, 200); assert.equal((await f.go('me', {}, t)).j.left, 6);
  assert.equal((await f.hook({ event: 'refund.processed', payload: { payment: { entity: { ...f.rz.pays[o.body.pay], amount_refunded: 100 } } } })).s, 200); assert.equal((await f.go('me', {}, t)).j.left, 6, 'a part refund changes nothing');
  const r = { event: 'refund.processed', payload: { payment: { entity: { ...f.rz.pays[o.body.pay], amount_refunded: 9900 } } } }; await f.hook(r); await f.hook(r); assert.equal((await f.go('me', {}, t)).j.left, 1); assert.ok((await f.go('payments', {}, t)).j.payments[0].back);
  f.env.RAZORPAY_WEBHOOK_SECRET = ''; assert.equal((await f.hook(m, 'x')).s, 400); f.end();
});
test('payments stay closed without keys, and test keys are for testers only', async () => {
  let f = await shop({ PACKS: ENV.PACKS }), t = await f.in('7'); assert.deepEqual((await f.go('plans')).j, { on: false, packs: [{ id: 'p5', n: 5, rs: 99 }] }); assert.equal((await f.go('me', {}, t)).j.plans.on, false); assert.equal((await f.go('order', { pack: 'p5' }, t)).j.error, 'pay_off'); f.end();
  f = await shop({ ...ENV, RAZORPAY_KEY_ID: 'rzp_test_abc' }); t = await f.in('7'); assert.equal((await f.go('order', { pack: 'p5' }, t)).j.error, 'pay_off'); f.env.PAY_TESTERS = 'x@y.z, A@b.c'; assert.deepEqual((await f.go('me', {}, t)).j.plans, { on: true, test: true, packs: [{ id: 'p5', n: 5, rs: 99 }] }); assert.equal((await f.go('verify', (await f.buy(t)).body, t)).j.left, 6); assert.equal((await f.go('plans')).j.on, false); f.end();
});
test('paid sessions work when the free ones of the day are gone', async () => {
  const f = await shop(), t = await f.in('7'); await f.go('verify', (await f.buy(t)).body, t); assert.equal((await f.go('english', { id: ID, answers: A }, t)).s, 200); f.env.ENGLISH_DAILY = '0'; assert.equal((await f.go('english', { id: B, answers: A }, t)).j.left, 4); f.end();
});
test('the price on the page is the price that is charged', () => {
  const fs = require('fs'), r = f => fs.readFileSync(require('path').join(__dirname, '..', f), 'utf8'), page = new Function(r('ai_config.js') + '\nreturn PACKS;')(), server = JSON.parse(JSON.parse('"' + /"PACKS": "((?:\\.|[^"\\])*)"/.exec(r('api/wrangler.jsonc'))[1] + '"')); assert.deepEqual(page, server);
});
test('the better answer is read from the saved review only', async () => {
  const f = await setup({ env: { VOICE_MODEL: 'm', VOICE: 'v', VOICE_DAILY: '3' } }), t = await f.in('7'), u = await f.in('8'), said = []; await f.go('english', { id: ID, answers: A }, t); const { default: w } = await import('../api/worker.js');
  const hear = async (b, k = t) => { const r = await w.fetch(new Request('https://api.test/say', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', authorization: 'Bearer ' + k }, body: JSON.stringify(b) }), f.env, { waitUntil() {} }); return [r.status, r.headers.get('content-type'), r.headers.get('access-control-allow-origin'), r.headers.get('content-type') === 'audio/mpeg' ? (await r.arrayBuffer()).byteLength : (await r.json()).error]; };
  assert.equal((await hear({ id: ID, n: 0 }))[3], 'voice_off'); f.env.AI = { run: async (...a) => { said.push(a); return new Response(new Uint8Array(900)); } };
  assert.deepEqual(await hear({ id: ID, n: 1, text: 'buy my product' }), [200, 'audio/mpeg', SITE, 900]); assert.deepEqual(said[0], ['m', { text: 'B2', speaker: 'v', encoding: 'mp3' }, { returnRawResponse: true }]);
  for (const b of [{ id: ID, n: 9 }, { id: B, n: 0 }]) assert.equal((await hear(b))[0], 404); for (const b of [{ id: ID }, { id: ID, n: '0' }, { id: ID, n: -1 }, { n: 0 }]) assert.equal((await hear(b))[0], 400); assert.equal((await hear({ id: ID, n: 0 }, u))[0], 404);
  f.env.AI.run = async () => { throw new Error('4006: you have used up your daily free allocation'); }; assert.equal((await hear({ id: ID, n: 0 }))[3], 'voice_unavailable'); assert.equal((await hear({ id: ID, n: 0 }))[3], 'busy_today'); assert.equal(said.length, 1); f.end();
});
test('hints in brackets and long answers are made ready to read', async () => { const { spoken } = await import('../api/say.js'); assert.equal(spoken('I led a team of [how many] people  and won.'), 'I led a team of … people and won.'); const s = spoken('One sentence here. '.repeat(200)); assert.ok(s.length <= 1900 && s.endsWith('.')); });
