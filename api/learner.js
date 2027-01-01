// Who may have an English review: Google sign-in, and a record for each person.
import { Fail } from './mark.js';

const MIN = 6e4, DAY = 864e5, KEEP_LOGIN = 30 * DAY, KEEP_REVIEW = DAY, WORKING = 3 * MIN, TRIES = 10;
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
  return (await sha('google:' + body.sub)).slice(0, 40);   // the name and the email are never read or kept
}

const at = (env, who) => env.LEARNER.get(env.LEARNER.idFromName(who));
const call = async (env, who, body) => { const r = await at(env, who).fetch('https://learner/', { method: 'POST', body: JSON.stringify({ free: +env.ENGLISH_FREE || 0, ...body }) }), j = await r.json(); if (j.error) throw new Fail(j.status, j.error); return j; };
export async function login(env, token) {
  const who = await googleUser(env, token), secret = hex(crypto.getRandomValues(new Uint8Array(32)));
  const j = await call(env, who, { op: 'login', key: await sha(secret) });
  return { token: who + '.' + secret, left: j.left };
}
// ask(op, more): one step for the person whose login the request carries.
export async function learner(env, req) {
  const m = /^Bearer ([0-9a-f]{40})\.([0-9a-f]{64})$/.exec(req.headers.get('authorization') || ''); if (!m) throw new Fail(401, 'signed_out');
  const key = await sha(m[2]); return (op, more) => call(env, m[1], { op, key, ...more });
}

// One object for each person: how many sessions were used, and the logins. No name, no email, no answers.
export class Learner {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const x = await req.json(), st = this.state.storage, now = Date.now(), d = (await st.get('d')) || { used: 0, paid: 0, keys: {}, busy: null, reviews: {}, day: '', tries: 0 };
    const fail = (status, error) => Response.json({ status, error }), left = () => Math.max(0, x.free + d.paid - d.used);
    const save = async () => { await st.put('d', d); const t = Object.values(d.reviews).map(r => r.at + KEEP_REVIEW); if (t.length) await st.setAlarm(Math.min(...t)); };
    for (const k in d.keys) if (d.keys[k] < now) delete d.keys[k];
    for (const k in d.reviews) if (d.reviews[k].at + KEEP_REVIEW < now) delete d.reviews[k];
    if (x.op === 'login') {
      const old = Object.keys(d.keys).sort((a, b) => d.keys[a] - d.keys[b]); while (old.length >= 5) delete d.keys[old.shift()];
      d.keys[x.key] = now + KEEP_LOGIN; await save(); return Response.json({ left: left() });
    }
    if (!d.keys[x.key]) return fail(401, 'signed_out');
    if (x.op === 'logout') { delete d.keys[x.key]; await save(); return Response.json({ ok: true }); }
    if (x.op === 'begin') {
      if (d.reviews[x.id]) return Response.json({ review: d.reviews[x.id].r, left: left() });   // the connection was lost after it was ready
      if (d.busy && d.busy.at + WORKING > now) return fail(409, 'working');
      if (!left()) return fail(402, 'no_sessions');
      const day = new Date(now).toISOString().slice(0, 10); if (d.day !== day) { d.day = day; d.tries = 0; }
      if (d.tries >= TRIES) return fail(429, 'daily_limit');
      d.tries++; d.busy = { id: x.id, at: now }; await save(); return Response.json({ go: true });
    }
    // A session counts only when its review is ready.
    if (x.op === 'done') { if (d.busy && d.busy.id === x.id) d.busy = null; if (!d.reviews[x.id]) { d.used++; d.reviews[x.id] = { at: now, r: x.review }; } await save(); return Response.json({ left: left() }); }
    if (x.op === 'failed') { if (d.busy && d.busy.id === x.id) d.busy = null; await save(); return Response.json({ left: left() }); }
    return Response.json({ left: left() });
  }
  async alarm() {
    const st = this.state.storage, d = await st.get('d'), now = Date.now(); if (!d) return;
    for (const k in d.reviews) if (d.reviews[k].at + KEEP_REVIEW <= now) delete d.reviews[k];
    await st.put('d', d); const t = Object.values(d.reviews).map(r => r.at + KEEP_REVIEW); if (t.length) await st.setAlarm(Math.min(...t));
  }
}
