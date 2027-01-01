// node --test tests/admin.test.js      The owner's list of users, with a real SQLite in place of D1.
const test = require('node:test'), assert = require('node:assert/strict'), { DatabaseSync } = require('node:sqlite');
const { setup, A, ID } = require('./english.test.js');
function d1() {
  const db = new DatabaseSync(':memory:'), st = (sql, v = []) => ({ bind: (...x) => st(sql, x), run1() { const s = db.prepare(sql), a = /\?1/.test(sql) ? v.slice(0, 1) : v; return /^\s*SELECT/i.test(sql) ? { results: s.all(...a).map(r => ({ ...r })) } : (s.run(...a), { results: [] }); } });
  return { raw: db, down: false, prepare: s => st(s), async batch(l) { if (this.down) throw new Error('D1 is down'); return l.map(s => s.run1()); } };
}
const MOCK = n => ({ id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, l: 'm', mins: 5, a: [{ m: 'java', h: 'jv-basics', n: 0, q: 'q', t: 'my secret answer', s: 80 }] });
async function make(env = {}) { const DB = d1(), f = await setup({ env: { DB, ADMINS: 'Boss@x.com', ...env } }); f.db = DB; f.join = async (sub, name, email, x = {}) => (await f.go('login', { credential: await f.jwt({ sub, name, email, email_verified: true, ...x }) })).j.token; f.settle = () => Promise.all(f.later); return f; }
test('the owner sees people, numbers and no answers', async () => {
  const f = await make(), boss = await f.join('1', 'Boss', 'boss@x.com'), t = await f.join('2', 'Asha', 'asha@x.com'); await f.join('3', 'Ravi', 'ravi@x.com');
  await f.go('profile', { name: 'Asha Rao', goal: 'Java backend', level: 'm', date: '2027-03-01' }, t); await f.go('keep', MOCK(1), t); await f.go('keep', MOCK(2), t); await f.go('english', { id: ID, answers: A }, t); await f.settle();
  assert.equal((await f.go('me', {}, boss)).j.admin, true); assert.equal((await f.go('me', {}, t)).j.admin, false); const j = (await f.go('users', {}, boss)).j;
  assert.deepEqual([j.stats.total, j.stats.fresh, j.stats.active, j.stats.mocks, j.stats.english, j.stats.sales.rs, j.found], [3, 3, 3, 2, 1, 0, 3]); const u = (await f.go('users', { sort: 'work' }, boss)).j.users[0]; assert.deepEqual([u.name, u.email, u.goal, u.mocks, u.english, u.bought, u.left], ['Asha Rao', 'asha@x.com', 'Java backend', 2, 1, 0, 0]); assert.ok(!('who' in u));
  const all = JSON.stringify(f.db.raw.prepare('SELECT * FROM users').all()); for (const w of ['secret answer', 'payment page']) assert.ok(!all.includes(w)); f.end();
});
test('nobody else gets in', async () => {
  const f = await make(), t = await f.join('2', 'Asha', 'asha@x.com'), fake = await f.join('4', 'X', 'boss@x.com', { email_verified: false }), vague = await f.join('5', 'X', 'boss@x.com', { email_verified: undefined });
  await f.go('profile', { name: 'boss@x.com', email: 'boss@x.com', sure: true, admin: true }, t); for (const k of [t, fake, vague]) { assert.equal((await f.go('users', {}, k)).s, 404); assert.equal((await f.go('me', {}, k)).j.admin, false); } assert.equal((await f.go('users', {})).s, 401);
  const boss = await f.join('1', 'Boss', 'boss@x.com'); f.env.ADMINS = ''; assert.equal((await f.go('users', {}, boss)).s, 404); f.end();
});
test('searching is text, not SQL or a pattern', async () => {
  const f = await make(), boss = await f.join('1', 'Boss', 'boss@x.com'); await f.join('2', '100% Real', 'a@x.com'); await f.join('3', "O'Neil", 'b@x.com'); await f.settle(); const n = async b => (await f.go('users', b, boss)).j;
  assert.deepEqual((await n({ q: '%' })).users.map(u => u.name), ['100% Real']); assert.deepEqual((await n({ q: "o'n" })).users.map(u => u.name), ["O'Neil"]); assert.equal((await n({ q: "' OR 1=1 --" })).found, 0); assert.equal((await n({ sort: 'who; DROP TABLE users' })).found, 3); assert.equal((await n({ sort: 'constructor', from: -5, q: {} })).found, 3); f.end();
});
test('pages of 50', async () => { const f = await make(), boss = await f.join('1', 'Boss', 'boss@x.com'); await f.settle(); const s = f.db.raw.prepare('INSERT INTO users VALUES (?,?,?,null,null,null,?,?,0,0,0,0,1,null,null)'); for (let i = 0; i < 60; i++) s.run('w' + i, 'N' + i, i + '@x.com', 1000 + i, 1000 + i); const a = (await f.go('users', {}, boss)).j, b = (await f.go('users', { from: 50 }, boss)).j; assert.equal(a.users.length, 50); assert.equal(b.users.length, 11); assert.equal(new Set([...a.users, ...b.users].map(u => u.email)).size, 61); f.end(); });
test('a deleted account leaves the list, and its payment stays without a name', async () => {
  const f = await make(), boss = await f.join('1', 'Boss', 'boss@x.com'), t = await f.join('2', 'Asha', 'asha@x.com'), d = f.made['l:' + t.split('.')[0]].state.storage.d.d; d.orders = { order_A: { at: 1, n: 5, rs: 99, pay: 'pay_A', paidAt: Date.now() }, order_B: { at: 1, n: 5, rs: 99, pay: 'pay_B', paidAt: Date.now() - 9, back: 5 }, order_C: { at: 1, n: 5, rs: 99 } }; d.paid = 5; await f.go('profile', { name: 'Asha' }, t); await f.settle();
  let j = (await f.go('users', {}, boss)).j; assert.deepEqual(j.stats.sales, { n: 1, rs: 99, month: 99, people: 1 }); assert.deepEqual(j.payments.map(p => p.pay), ['pay_A', 'pay_B']); assert.equal(j.payments[0].email, 'asha@x.com');
  await f.go('erase', {}, t); await f.settle(); j = (await f.go('users', {}, boss)).j; assert.equal(j.stats.total, 1); assert.equal(j.stats.sales.rs, 99); assert.equal(j.payments[0].email, null); assert.ok(!JSON.stringify(f.db.raw.prepare('SELECT * FROM users').all()).includes('Asha'));
  await f.join('2', 'Asha', 'asha@x.com'); await f.settle(); assert.equal((await f.go('users', {}, boss)).j.stats.total, 2); f.end();
});
test('the site works when the database is down or missing', async () => {
  let f = await make(), t = await f.join('1', 'Boss', 'boss@x.com'); f.db.down = true; assert.equal((await f.go('keep', MOCK(1), t)).s, 200); await f.settle(); f.db.down = false; await f.go('keep', MOCK(2), t); await f.settle(); assert.equal((await f.go('users', {}, t)).j.stats.mocks, 2); f.end();
  f = await make({ DB: undefined }); t = await f.join('1', 'Boss', 'boss@x.com'); assert.equal((await f.go('keep', MOCK(1), t)).s, 200); assert.equal((await f.go('users', {}, t)).j.error, 'no_database'); f.end();
});
test('people can say that they want more sessions', async () => {
  const f = await make(), old = "CREATE TABLE users (who TEXT PRIMARY KEY, name TEXT, email TEXT, goal TEXT, level TEXT, date TEXT, since INTEGER, seen INTEGER, mocks INTEGER, english INTEGER, used INTEGER, bought INTEGER, left_ INTEGER, gone INTEGER)"; f.db.raw.exec(old); f.db.raw.exec("INSERT INTO users VALUES ('w','Old','o@x.com',null,null,null,1,1,0,0,0,0,1,null)");   // the live table from before the new column
  const boss = await f.join('1', 'Boss', 'boss@x.com'), t = await f.join('2', 'Asha', 'asha@x.com'); await f.go('english', { id: ID, answers: A }, t); assert.equal((await f.go('me', {}, t)).j.want, false); for (let i = 0; i < 2; i++) assert.equal((await f.go('want', {}, t)).j.want, true); assert.equal((await f.go('want', {})).s, 401); await f.settle();
  const j = (await f.go('users', { sort: 'want' }, boss)).j; assert.deepEqual([j.stats.total, j.stats.want, j.stats.tried, j.stats.again], [3, 1, 1, 0]); assert.equal(j.users[0].name, 'Asha'); assert.ok(j.users[0].want && !j.users[1].want);
  await f.go('erase', {}, t); await f.settle(); assert.equal((await f.go('users', {}, boss)).j.stats.want, 0); f.end();
});
