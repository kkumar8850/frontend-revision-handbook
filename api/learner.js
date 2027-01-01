// The people who signed in: Google sign-in, and a record for each person with the profile, the saved interviews, the sessions and the payments.
import { Fail } from './mark.js';
import { copy } from './admin.js';

const MIN = 6e4, DAY = 864e5, KEEP_LOGIN = 30 * DAY, WORKING = 3 * MIN, TRIES = 10, KEEP = 200, KEEP_ORDER = 30 * DAY;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(b64(s)));

// Checks the token that Google's button gives the page: signed by Google, made for this site, and not expired.
export async function googleUser(env, token) {
  const bad = () => new Fail(401, 'sign_in_failed'), p = String(token || '').split('.');
  if (!env.GOOGLE_CLIENT_ID) throw new Fail(503, 'sign_in_off');
  if (p.length !== 3 || token.length > 4000) throw bad();
  let head, body, sig; try { head = json(p[0]); body = json(p[1]); sig = b64(p[2]); } catch { throw bad(); }
  const now = Date.now() / 1000;
  if (head.alg !== 'RS256' || body.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(body.iss) || !(body.exp > now - 30) || !(body.iat < now + 300) || !body.sub) throw bad();
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!r.ok) throw new Fail(502, 'sign_in_unavailable');
  const jwk = (await r.json()).keys.find(k => k.kid === head.kid && k.kty === 'RSA'); if (!jwk) throw bad();
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sig, new TextEncoder().encode(p[0] + '.' + p[1]))) throw bad();
  const line = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '';
  return { who: (await sha('google:' + body.sub)).slice(0, 40), name: line(body.name, 80), email: body.email_verified === false ? '' : line(body.email, 200), sure: body.email_verified === true };
}

const at = (env, who) => env.LEARNER.get(env.LEARNER.idFromName(who));
export const call = async (env, who, body) => { const r = await at(env, who).fetch('https://learner/', { method: 'POST', body: JSON.stringify({ ...body, free: +env.ENGLISH_FREE || 0, who }) }), j = await r.json(); if (j.error) throw new Fail(j.status, j.error); return j; };
export async function login(env, token) {
  const { who, name, email, sure } = await googleUser(env, token), secret = hex(crypto.getRandomValues(new Uint8Array(32)));
  const j = await call(env, who, { op: 'login', key: await sha(secret), name, email, sure });
  return { ...j, token: who + '.' + secret };
}
// ask(op, more): one step for the person whose login the request carries.
export async function learner(env, req) {
  const m = /^Bearer ([0-9a-f]{40})\.([0-9a-f]{64})$/.exec(req.headers.get('authorization') || ''); if (!m) throw new Fail(401, 'signed_out');
  const key = await sha(m[2]); const ask = (op, more) => call(env, m[1], { ...more, op, key }); ask.who = m[1]; return ask;
}

// One object for each person. 'd' has everything small, and the list of interviews. Each interview with its answers is under 'i:' and its id.
export class Learner {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(req) {
    const x = await req.json(), st = this.state.storage, now = Date.now(), d = { used: 0, paid: 0, keys: {}, busy: null, day: '', tries: 0, list: [], orders: {}, ...(await st.get('d')) };
    delete d.reviews;   // from before reviews were part of the saved interviews
    const fail = (status, error) => Response.json({ status, error }), left = () => Math.max(0, x.free + d.paid - d.used), save = () => st.put('d', d);
    // The owner's list of users (admin.js) gets the new numbers, without making anybody wait for it.
    const tell = () => { if (this.env && this.env.DB) this.state.waitUntil(copy(this.env.DB, x.who, d, x.free, now).catch(e => console.error('admin copy', String(e)))); };
    const me = () => ({ left: left(), user: { name: d.name || '', email: d.email || '', goal: d.goal || '', level: d.level || '', date: d.date || '', since: d.since || 0 }, want: !!d.want, ...(x.op === 'me' && d.sure && { sure: true }) });
    const today = (what, max) => { const day = new Date(now).toISOString().slice(0, 10); if (d.day !== day) { d.day = day; d.tries = 0; d.asked = 0; d.kept = 0; d.said = 0; } if ((d[what] || 0) >= max) return false; d[what] = (d[what] || 0) + 1; return true; };
    const put = async (it, full) => {
      d.list = [it, ...d.list.filter(y => y.id !== it.id)].sort((a, b) => b.d - a.d); await st.put('i:' + it.id, full);
      for (const y of d.list.splice(KEEP)) await st.delete('i:' + y.id);
    };
    for (const k in d.keys) if (d.keys[k] < now) delete d.keys[k];
    for (const k in d.orders) if (!d.orders[k].pay && d.orders[k].at + KEEP_ORDER < now) delete d.orders[k];
    if (x.op === 'login') {
      const old = Object.keys(d.keys).sort((a, b) => d.keys[a] - d.keys[b]); while (old.length >= 5) delete d.keys[old.shift()];
      d.keys[x.key] = now + KEEP_LOGIN; d.since ||= now; d.name ||= x.name; if (x.email) { d.email = x.email; d.sure = x.sure; } await save(); tell(); return Response.json(me());
    }
    // These two come from our own server after Razorpay's signature was checked, so they work without a login.
    if (x.op === 'paid') {
      const o = d.orders[x.order]; if (!o) return fail(404, 'unknown_order');
      if (!o.pay) { o.pay = x.pay; o.paidAt = now; d.paid += o.n; await save(); tell(); } return Response.json({ left: left(), n: o.n });
    }
    if (x.op === 'refund') {
      const o = d.orders[x.order]; if (o && o.pay && !o.back) { o.back = now; d.paid -= o.n; await save(); tell(); } return Response.json({ ok: true });
    }
    if (!d.keys[x.key]) return fail(401, 'signed_out');
    if (x.op === 'logout') { delete d.keys[x.key]; await save(); return Response.json({ ok: true }); }
    if (x.op === 'profile') { Object.assign(d, x.set); await save(); tell(); return Response.json(me()); }
    if (x.op === 'want') { if (!d.want) { d.want = now; await save(); tell(); } return Response.json(me()); }   // would like more sessions, while they can't be bought yet
    if (x.op === 'history') return Response.json({ list: d.list, left: left() });
    if (x.op === 'interview') { const it = await st.get('i:' + x.id); return it ? Response.json({ it }) : fail(404, 'unknown_interview'); }
    if (x.op === 'say') {
      const it = await st.get('i:' + x.id), a = it && it.r && it.r.answers[x.n]; if (!a || !a.better) return fail(404, 'unknown_interview');
      if (!today('said', 40)) return fail(429, 'daily_limit'); await save(); return Response.json({ text: a.better });
    }
    if (x.op === 'keep') { const had = d.list.find(y => y.id === x.it.id); if (had && had.k !== 'mock') return fail(400, 'bad_request'); if (!had && !today('kept', 50)) return fail(429, 'daily_limit'); await put(x.sum, x.it); await save(); tell(); return Response.json({ ok: true }); }
    if (x.op === 'remove') { d.list = d.list.filter(y => y.id !== x.id); await st.delete('i:' + x.id); await save(); tell(); return Response.json({ list: d.list }); }
    if (x.op === 'export') { const all = []; for (const y of d.list) all.push(await st.get('i:' + y.id)); return Response.json({ profile: me().user, sessions: { used: d.used, bought: d.paid, left: left() }, payments: pays(d), interviews: all.filter(Boolean) }); }
    // Payments stay, for the accounts, and the number of used sessions, so a new sign-in doesn't bring another free one.
    if (x.op === 'erase') { for (const y of d.list) await st.delete('i:' + y.id); const rest = { used: d.used, paid: d.paid, orders: Object.fromEntries(Object.entries(d.orders).filter(([, o]) => o.pay)) }; for (const k in d) delete d[k]; Object.assign(d, rest); await save(); d.list = []; tell(); return Response.json({ ok: true }); }
    if (x.op === 'asking') { if (!today('asked', 20)) return fail(429, 'daily_limit'); await save(); return Response.json(me()); }
    if (x.op === 'order') { d.orders[x.order] = { at: now, n: x.n, rs: x.rs }; await save(); return Response.json({ ok: true }); }
    if (x.op === 'mine') return d.orders[x.order] ? Response.json({ rs: d.orders[x.order].rs }) : fail(404, 'unknown_order');
    if (x.op === 'payments') return Response.json({ payments: pays(d), left: left() });
    if (x.op === 'begin') {
      const had = await st.get('i:' + x.id); if (had && had.r) return Response.json({ review: had.r, left: left() });   // the connection was lost after it was ready
      if (d.busy && d.busy.at + WORKING > now) return fail(409, 'working');
      if (!left() && !x.owner) return fail(402, 'no_sessions');
      if (!today('tries', x.owner ? 50 : TRIES)) return fail(429, 'daily_limit');
      d.busy = { id: x.id, at: now }; await save(); return Response.json({ go: true, bought: d.used >= x.free });
    }
    // A session counts only when its review is ready.
    if (x.op === 'done') {
      if (d.busy && d.busy.id === x.id) d.busy = null;
      if (!d.list.some(y => y.id === x.id)) { if (!x.owner) d.used++; await put({ id: x.id, k: 'english', d: now, s: x.score, n: x.answers.length, w: x.w }, { id: x.id, k: 'english', d: now, s: x.score, w: x.w, a: x.answers, r: x.review }); }
      await save(); tell(); return Response.json({ left: left() });
    }
    if (x.op === 'failed') { if (d.busy && d.busy.id === x.id) d.busy = null; await save(); return Response.json({ left: left() }); }
    return Response.json(me());
  }
  async alarm() { const d = await this.state.storage.get('d'); if (d && d.reviews) { delete d.reviews; await this.state.storage.put('d', d); } }
}
const pays = d => Object.entries(d.orders).filter(([, o]) => o.pay).map(([id, o]) => ({ order: id, pay: o.pay, at: o.paidAt, n: o.n, rs: o.rs, ...(o.back && { back: o.back }) })).sort((a, b) => b.at - a.at);
