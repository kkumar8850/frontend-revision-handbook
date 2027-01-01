// Payments with Razorpay: an order, the check after the payment, and the message that Razorpay sends by itself (the webhook).
// Sessions are added only when Razorpay says that the money was captured. The key secret never leaves this server.
import { Fail } from './mark.js';
import { call } from './learner.js';

const RZP = 'https://api.razorpay.com/v1/', ORDER = /^order_[A-Za-z0-9]{6,40}$/, PAY = /^pay_[A-Za-z0-9]{6,40}$/;
const packs = env => JSON.parse(env.PACKS || '[]');   // [{ id, n: sessions, rs: rupees }]
const testing = env => /^rzp_test_/.test(env.RAZORPAY_KEY_ID || '');
// With test keys a payment costs nothing, so only the people in PAY_TESTERS (a secret, emails with commas) can use them.
const open = (env, email) => !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) && (!testing(env) || !!email && (env.PAY_TESTERS || '').toLowerCase().split(',').map(s => s.trim()).includes(email.toLowerCase()));
export const plans = (env, email) => ({ on: open(env, email), ...(testing(env) && open(env, email) && { test: true }), packs: packs(env) });

async function signed(secret, text, sig) {
  if (!secret || !/^[0-9a-f]{64}$/.test(sig || '')) return false;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', k, Uint8Array.from(sig.match(/../g), h => parseInt(h, 16)), new TextEncoder().encode(text));
}
async function rzp(env, path, body) {
  let r, j; try { r = await fetch(RZP + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }), signal: AbortSignal.timeout(20000) }); j = await r.json(); }
  catch (e) { console.error('razorpay', path.split('/')[0], String(e)); throw new Fail(502, 'pay_unavailable'); }
  if (!r.ok) { console.error('razorpay', path.split('/')[0], r.status, j && j.error && j.error.code); throw new Fail(502, 'pay_unavailable'); }
  return j;
}
export async function order(env, ask, b) {
  const p = packs(env).find(y => y.id === (b && b.pack)); if (!p) throw new Fail(400, 'bad_request');
  const { user } = await ask('asking'); if (!open(env, user.email)) throw new Fail(503, 'pay_off');
  const o = await rzp(env, 'orders', { amount: p.rs * 100, currency: 'INR', receipt: 'ir-' + Date.now(), notes: { who: ask.who, pack: p.id } });
  if (!ORDER.test(o.id) || o.amount !== p.rs * 100) throw new Fail(502, 'pay_unavailable');
  await ask('order', { order: o.id, n: p.n, rs: p.rs });
  return { order: o.id, key: env.RAZORPAY_KEY_ID, amount: o.amount, currency: 'INR', n: p.n, name: user.name, email: user.email };
}
// Right after the payment. The signature proves that the payment belongs to this order, and Razorpay is asked whether the money was captured.
export async function verify(env, ask, b) {
  const { order: o, pay, sig } = b || {}; if (!ORDER.test(o) || !PAY.test(pay)) throw new Fail(400, 'bad_request');
  const { rs } = await ask('mine', { order: o }); if (!await signed(env.RAZORPAY_KEY_SECRET, o + '|' + pay, sig)) throw new Fail(400, 'pay_not_verified');
  let p = await rzp(env, 'payments/' + pay); if (p.order_id !== o || p.amount !== rs * 100 || p.currency !== 'INR') throw new Fail(400, 'pay_not_verified');
  if (p.status === 'authorized') p = await rzp(env, `payments/${pay}/capture`, { amount: p.amount, currency: 'INR' });
  if (p.status !== 'captured') throw new Fail(409, 'pay_pending');
  return call(env, ask.who, { op: 'paid', order: o, pay });
}
// For a browser that was closed too early, and for refunds made in the Razorpay dashboard. A message can come twice, which changes nothing.
export async function webhook(env, req) {
  const raw = await req.text(); if (raw.length > 100000 || !await signed(env.RAZORPAY_WEBHOOK_SECRET, raw, req.headers.get('x-razorpay-signature'))) throw new Fail(400, 'bad_signature');
  const m = JSON.parse(raw), pay = m.payload && m.payload.payment && m.payload.payment.entity, who = async o => { const w = o && o.notes && o.notes.who; return /^[0-9a-f]{40}$/.test(w || '') ? w : ''; };
  if (m.event === 'order.paid' && pay && pay.status === 'captured') {
    const o = m.payload.order.entity, w = await who(o);
    if (w && pay.order_id === o.id) try { await call(env, w, { op: 'paid', order: o.id, pay: pay.id }); } catch (e) { if (e.message !== 'unknown_order') throw e; console.error('razorpay: paid, but the order is unknown', o.id); }
  } else if (m.event === 'refund.processed' && pay && ORDER.test(pay.order_id) && pay.amount_refunded >= pay.amount) {
    const w = await who(await rzp(env, 'orders/' + pay.order_id)); if (w) await call(env, w, { op: 'refund', order: pay.order_id });
  }
  return { ok: true };
}
