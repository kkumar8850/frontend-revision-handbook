// Scores a mock interview answer with Claude. A Cloudflare Worker, set up as described in README.md.
// The page sends which question it was and what the person said. The question and the model answer come from the
// site's own data, so this can't be used as a free AI for something else.
import { Fail, askClaude } from './mark.js';

const LIMITS = { answer: 4000, asked: 500, body: 20000 };
const ID = /^[a-z0-9-]{1,40}$/;

const text = h => String(h || '').replace(/<\/(p|li|tr|h\d|pre)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

async function readInput(req) {
  const raw = await req.text();
  if (raw.length > LIMITS.body) throw new Fail(413, 'too_long');
  let b; try { b = JSON.parse(raw); } catch { throw new Fail(400, 'bad_request'); }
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
async function allow(env, req) {
  const ip = req.headers.get('cf-connecting-ip') || 'none', day = new Date().toISOString().slice(0, 10);
  if (!(await env.PER_MINUTE.limit({ key: ip })).success) throw new Fail(429, 'slow_down');
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + ip + env.ANTHROPIC_API_KEY)), who = [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  const r = await env.COUNTER.get(env.COUNTER.idFromName(day)).fetch('https://counter/', { method: 'POST', body: JSON.stringify({ who, perPerson: +env.DAILY_PER_PERSON, total: +env.DAILY_TOTAL }) }), j = await r.json();
  if (!j.ok) throw new Fail(429, j.code);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin'), ok = env.ORIGINS.split(',').map(s => s.trim()).includes(origin);
    const h = { 'cache-control': 'no-store', vary: 'Origin', ...(ok && { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' }) };
    if (new URL(req.url).pathname !== '/score') return Response.json({ error: 'not_found' }, { status: 404, headers: h });
    if (!ok) return Response.json({ error: 'not_allowed' }, { status: 403, headers: h });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return Response.json({ error: 'not_allowed' }, { status: 405, headers: h });
    try {
      const x = await readInput(req), q = await readQuestion(env, x);
      await allow(env, req);   // only valid requests count
      return Response.json(await askClaude(env, x, q), { headers: h });
    } catch (e) {
      if (!(e instanceof Fail)) console.error(e);
      return Response.json({ error: e instanceof Fail ? e.message : 'server_error' }, { status: e.status || 500, headers: h });
    }
  }
};
