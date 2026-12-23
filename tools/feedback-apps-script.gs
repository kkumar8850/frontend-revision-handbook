/**
 * Interview Revision feedback form: Google Apps Script web app.
 *
 * It receives the form on /feedback/ and emails each message to the Google account that deploys it.
 * No email address is written in this file or on the site.
 *
 * Setup
 * 1. Open https://script.google.com while signed in to the Gmail account that should get the messages.
 * 2. New project. Name it "Interview Revision feedback". Replace everything in Code.gs with this file.
 * 3. Save, then Deploy > New deployment > Select type: Web app.
 *    Description: Feedback. Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Authorize access when Google asks (it needs permission to send email as you).
 *    If Google lists permissions with tick boxes, tick "Send email as you".
 *    If messages don't arrive, select authorize in the editor, press Run and allow it.
 *    If Google says the app isn't verified, choose Advanced, then Go to the project. It's your own script.
 * 5. Copy the Web app URL (it ends in /exec) and put it in FEEDBACK_URL at the top of feedback.js.
 * 6. To check it, open the URL in a browser: it should say "Interview Revision feedback is on."
 *
 * After editing this script, use Deploy > Manage deployments > Edit (pencil) > Version: New version,
 * so the URL stays the same.
 */

const MAX = { name: 80, email: 120, kind: 60, page: 200, message: 3000, url: 300 };
const LIMIT_PER_10_MIN = 20;   // all senders together, to stop a flood
const SUBJECT_PREFIX = 'Interview Revision feedback';

function doGet() {
  return ContentService.createTextOutput('Interview Revision feedback is on.');
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > 20000) return reply({ ok: false, error: 'too long' });
    let d;
    try { d = JSON.parse(raw); } catch (err) { d = (e && e.parameter) || {}; }

    // Honeypot: people never fill this hidden field. Answer "ok" so bots don't learn anything.
    if (clean(d.website, 200)) return reply({ ok: true });

    const f = {};
    for (const k in MAX) f[k] = clean(d[k], MAX[k]);
    if (f.message.length < 10) return reply({ ok: false, error: 'message too short' });
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) f.email = '';

    const cache = CacheService.getScriptCache();
    // Light rate limit for everyone together, in 10-minute windows.
    const slot = 'n' + Math.floor(Date.now() / 600000);
    const n = Number(cache.get(slot) || 0);
    if (n >= LIMIT_PER_10_MIN) return reply({ ok: false, error: 'busy' });
    cache.put(slot, String(n + 1), 900);
    // The same message twice within 10 minutes is sent once.
    const dup = 'm' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, f.message + f.email));
    if (cache.get(dup)) return reply({ ok: true });

    const to = Session.getEffectiveUser().getEmail();
    const body = [
      'Type: ' + (f.kind || '-'),
      'Page or topic: ' + (f.page || '-'),
      'Name: ' + (f.name || '-'),
      'Email: ' + (f.email || '-'),
      'Sent from: ' + (f.url || '-'),
      '',
      f.message
    ].join('\n');
    const mail = { to: to, subject: SUBJECT_PREFIX + ': ' + (f.kind || 'message'), body: body, name: 'Interview Revision' };
    if (f.email) mail.replyTo = f.email;
    MailApp.sendEmail(mail);
    cache.put(dup, '1', 600);   // only after a successful send, so a failed send can be retried
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });
  }
}

// Run this once from the editor (select authorize, then Run) to give the script permission to send email.
function authorize() {
  console.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
}

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
