// Scores mock interview answers with Claude (/score), and reviews the English of an interview for people who signed in (/login, /me, /logout, /english). A Cloudflare Worker, set up as described in README.md.
// The page sends which question it was and what the person said. The question and the model answer come from the
// site's own data, so this can't be used as a free AI for something else.
import { Fail, askClaude } from './mark.js';
import { reviewEnglish } from './english.js';
import { login, learner, Learner } from './learner.js';
export { Learner };

const LIMITS = { answer: 4000, asked: 500, body: 20000, english: 60000, all: 16000 };
const ID = /^[a-z0-9-]{1,40}$/;

const text = h => String(h || '').replace(/<\/(p|li|tr|h\d|pre)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

async function readBody(req, max) {
  const raw = await req.text();
  if (raw.length > max) throw new Fail(413, 'too_long');
  try { return JSON.parse(raw); } catch { throw new Fail(400, 'bad_request'); }
}
async function readInput(req) {
  const b = await readBody(req, LIMITS.body);
  const { mod, lesson, n, asked = '', answer } = b || {};
  if (!ID.test(mod) || !ID.test(lesson) || !Number.isInteger(n) || n < 0 || n > 200 || typeof asked !== 'string' || typeof answer !== 'string') throw new Fail(400, 'bad_request');
  if (!answer.trim()) throw new Fail(400, 'no_answer');
  if (answer.length > LIMITS.answer || asked.length > LIMITS.asked) throw new Fail(413, 'too_long');
  return { mod, lesson, n, asked: asked.trim(), answer: answer.trim() };
}
async function readQuestion(env, { mod, lesson, n }) {
  const r = await fetch(`${env.SITE}/data/${mod}.json`, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (r.status === 404) throw new Fail(404, 'unknown_question');
  if (!r.ok) throw new Fail(502, 'site_unavailable');
  const d = await r.json(), q = Object.hasOwn(d, lesson) && d[lesson].iq && d[lesson].iq[n];
  if (!q) throw new Fail(404, 'unknown_question');
  return { q: text(q[0]), model: text(q[1]).slice(0, 8000) };
}
// The answers of an English interview. The questions come from the site, like the technical ones.
async function readEnglish(env, req) {
  const b = await readBody(req, LIMITS.english), a = b && b.answers;
  if (!b || !/^[a-z0-9-]{20,40}$/.test(b.id) || !Array.isArray(a) || a.length > 8 || a.some(x => !x || !ID.test(x.id) || typeof x.t !== 'string') || new Set(a.map(x => x.id)).size !== a.length) throw new Fail(400, 'bad_request');
  if (a.filter(x => x.t.trim().split(/\s+/).length >= 5).length < 3) throw new Fail(400, 'too_short');
  if (a.some(x => x.t.length > LIMITS.answer) || a.reduce((n, x) => n + x.t.length, 0) > LIMITS.all) throw new Fail(413, 'too_long');
  const r = await fetch(`${env.SITE}/data/english-interview.json`, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!r.ok) throw new Fail(502, 'site_unavailable');
  const qs = await r.json(), items = a.map(x => { if (!Object.hasOwn(qs, x.id)) throw new Fail(404, 'unknown_question'); return { id: x.id, q: qs[x.id], t: x.t.trim() }; }).filter(x => x.t);
  return { id: b.id, items };
}
async function english(env, req, ctx) {
  const ask = await learner(env, req), { id, items } = await readEnglish(env, req), b = await ask('begin', { id });
  if (b.review) return { review: b.review, left: b.left };
  const work = (async () => {
    try { await count(env, 'english', 'all', +env.ENGLISH_DAILY, +env.ENGLISH_DAILY); const review = await reviewEnglish(env, items); return { review, left: (await ask('done', { id, review })).left }; }
    catch (e) { await ask('failed', { id }); throw e; }
  })();
  ctx.waitUntil(work.catch(() => {}));   // finish even if the page was closed, so the review can still be fetched
  return work;
}
// Counts today's answers, in total and for each visitor. Visitors are a hash that changes every day, never an address.
export class Counter {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const { who, perPerson, total } = await req.json(), st = this.state.storage, all = (await st.get('all')) || 0, mine = (await st.get('p:' + who)) || 0;
    if (all >= total) return Response.json({ ok: false, code: 'busy_today' });
    if (mine >= perPerson) return Response.json({ ok: false, code: 'daily_limit' });
    await st.put({ all: all + 1, ['p:' + who]: mine + 1 });
    if (!all) await st.setAlarm(Date.now() + 2 * 864e5);
    return Response.json({ ok: true });
  }
  async alarm() { await this.state.storage.deleteAll(); }
}
async function count(env, what, who, perPerson, total) {
  const day = new Date().toISOString().slice(0, 10), r = await env.COUNTER.get(env.COUNTER.idFromName(what + day)).fetch('https://counter/', { method: 'POST', body: JSON.stringify({ who, perPerson, total }) }), j = await r.json();
  if (!j.ok) throw new Fail(429, j.code);
}
async function slow(env, req) { const ip = req.headers.get('cf-connecting-ip') || 'none'; if (!(await env.PER_MINUTE.limit({ key: ip })).success) throw new Fail(429, 'slow_down'); return ip; }
async function allow(env, req) {
  const ip = await slow(env, req), day = new Date().toISOString().slice(0, 10);
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + ip + env.ANTHROPIC_API_KEY)), who = [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  await count(env, '', who, +env.DAILY_PER_PERSON, +env.DAILY_TOTAL);
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('origin'), ok = env.ORIGINS.split(',').map(s => s.trim()).includes(origin);
    const h = { 'cache-control': 'no-store', vary: 'Origin', ...(ok && { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '86400' }) };
    const path = new URL(req.url).pathname;
    if (!['/score', '/login', '/me', '/logout', '/english'].includes(path)) return Response.json({ error: 'not_found' }, { status: 404, headers: h });
    if (!ok) return Response.json({ error: 'not_allowed' }, { status: 403, headers: h });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return Response.json({ error: 'not_allowed' }, { status: 405, headers: h });
    try {
      if (path !== '/score') {
        await slow(env, req);
        const j = path === '/login' ? await login(env, (await readBody(req, LIMITS.body) || {}).credential) : path === '/english' ? await english(env, req, ctx) : await (await learner(env, req))(path.slice(1));
        return Response.json(j, { headers: h });
      }
      const x = await readInput(req), q = await readQuestion(env, x);
      await allow(env, req);   // only valid requests count
      return Response.json(await askClaude(env, x, q), { headers: h });
    } catch (e) {
      if (!(e instanceof Fail)) console.error(e);
      return Response.json({ error: e instanceof Fail ? e.message : 'server_error' }, { status: e.status || 500, headers: h });
    }
  }
};
