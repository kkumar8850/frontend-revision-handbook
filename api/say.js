// Reads the better version of an answer aloud, with a natural voice from Cloudflare's own AI service (the AI binding).
// The text comes from the saved review, never from the page, so this can't be used as a free voice for something else.
import { Fail } from './mark.js';

const MAX = 1900;   // characters. A better version has at most 130 words, about 800
export const spoken = s => {
  const t = s.replace(/\s*\[[^\]]*\]/g, ' …').replace(/\s+/g, ' ').trim(); if (t.length <= MAX) return t;
  const cut = t.slice(0, MAX), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! ')); return end > 200 ? cut.slice(0, end + 1) : cut;
};
export async function say(env, text) {
  if (!env.AI) throw new Fail(503, 'voice_off');
  let r; try { r = await env.AI.run(env.VOICE_MODEL, { text: spoken(text), speaker: env.VOICE, encoding: 'mp3' }, { returnRawResponse: true }); }
  catch (e) { console.error('voice', String(e).slice(0, 300)); throw new Fail(502, 'voice_unavailable'); }   // also when the free amount of the day is used up
  if (!r.ok || !r.body) { console.error('voice', r.status, (await r.text()).slice(0, 300)); throw new Fail(502, 'voice_unavailable'); }
  const b = await r.arrayBuffer(); if (b.byteLength < 500) throw new Fail(502, 'voice_unavailable');
  return new Response(b, { headers: { 'content-type': 'audio/mpeg' } });
}
