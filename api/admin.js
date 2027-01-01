// The list of users and sales for the owner. It's a copy of the numbers in each person's record, in one D1 database, because the records
// can't be searched together. Answers and reviews never go there. Without the DB binding nothing is copied, and the page says so.
import { Fail } from './mark.js';

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS users (who TEXT PRIMARY KEY, name TEXT, email TEXT, goal TEXT, level TEXT, date TEXT, since INTEGER, seen INTEGER, mocks INTEGER, english INTEGER, used INTEGER, bought INTEGER, left_ INTEGER, gone INTEGER, want INTEGER)',
  'CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, who TEXT, pay TEXT, n INTEGER, rs INTEGER, at INTEGER, back INTEGER)',
  'CREATE INDEX IF NOT EXISTS users_since ON users (since)', 'CREATE INDEX IF NOT EXISTS users_seen ON users (seen)', 'CREATE INDEX IF NOT EXISTS payments_at ON payments (at)'];
let ready = null;
const tables = db => ready && ready.db === db ? ready.p : (ready = { db, p: db.batch(SCHEMA.map(s => db.prepare(s))).then(() => db.batch([db.prepare('ALTER TABLE users ADD COLUMN want INTEGER')]).catch(e => { if (!/duplicate column/i.test(String(e))) throw e; }))   // for a table from before this column
    .catch(e => { ready = null; throw e; }) }).p;

// Called after each change of a record (learner.js). d is the record. When it fails, the next change brings the row up to date.
export async function copy(db, who, d, free, now) {
  await tables(db); const n = k => d.list.filter(y => y.k === k).length, pays = Object.entries(d.orders).filter(([, o]) => o.pay);
  const v = [who, d.name || null, d.email || null, d.goal || null, d.level || null, d.date || null, d.since || null, now, n('mock'), n('english'), d.used, d.paid, Math.max(0, free + d.paid - d.used), d.since ? null : now, d.want || null];
  await db.batch([db.prepare(`INSERT OR REPLACE INTO users (who, name, email, goal, level, date, since, seen, mocks, english, used, bought, left_, gone, want) VALUES (${v.map(() => '?').join()})`).bind(...v), ...pays.map(([id, o]) => db.prepare('INSERT OR REPLACE INTO payments VALUES (?,?,?,?,?,?,?)').bind(id, who, o.pay, o.n, o.rs, o.paidAt, o.back || null))]);
}

// ADMINS is a secret: emails with commas. Google must have confirmed the address.
export const isAdmin = (env, user) => !!(user.sure && user.email) && (env.ADMINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(user.email.toLowerCase());

const SORT = { seen: 'seen DESC', since: 'since DESC', bought: 'bought DESC, seen DESC', work: 'mocks + english DESC, seen DESC', want: 'want IS NULL, want DESC, seen DESC' }, PAGE = 50, DAY = 864e5;
export async function users(env, b) {
  const db = env.DB; if (!db) throw new Fail(503, 'no_database'); await tables(db);
  const q = typeof (b && b.q) === 'string' ? b.q.trim().slice(0, 80) : '', sort = SORT[Object.hasOwn(SORT, b && b.sort) ? b.sort : 'seen'], from = Number.isInteger(b && b.from) && b.from > 0 ? Math.min(b.from, 1e6) : 0, now = Date.now();
  const like = '%' + q.replace(/[\\%_]/g, '\\$&') + '%', where = `gone IS NULL${q ? " AND (name LIKE ?1 ESCAPE '\\' OR email LIKE ?1 ESCAPE '\\' OR goal LIKE ?1 ESCAPE '\\')" : ''}`, on = s => q ? db.prepare(s).bind(like) : db.prepare(s);
  const [t, p, c, l, pays] = await db.batch([
    db.prepare('SELECT COUNT(*) total, COALESCE(SUM(since > ?1), 0) fresh, COALESCE(SUM(seen > ?1), 0) active, COALESCE(SUM(mocks), 0) mocks, COALESCE(SUM(english), 0) english, COUNT(want) want, COALESCE(SUM(english > 0), 0) tried, COALESCE(SUM(english > 1), 0) again FROM users WHERE gone IS NULL').bind(now - 7 * DAY),
    db.prepare('SELECT COUNT(*) n, COALESCE(SUM(rs), 0) rs, COALESCE(SUM(CASE WHEN at > ?1 THEN rs ELSE 0 END), 0) month, COUNT(DISTINCT who) people FROM payments WHERE back IS NULL').bind(now - 30 * DAY),
    on(`SELECT COUNT(*) n FROM users WHERE ${where}`),
    on(`SELECT name, email, goal, level, date, since, seen, mocks, english, bought, left_ AS "left", want FROM users WHERE ${where} ORDER BY ${sort}, who LIMIT ${PAGE} OFFSET ${from}`),
    db.prepare('SELECT p.pay, p.n, p.rs, p.at, p.back, u.name, u.email FROM payments p LEFT JOIN users u ON u.who = p.who ORDER BY p.at DESC LIMIT 50')]);
  return { stats: { ...t.results[0], sales: p.results[0] }, found: c.results[0].n, from, page: PAGE, users: l.results, payments: pays.results };
}
