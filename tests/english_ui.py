"""Runs the English mock interview in Chromium against _site/, with a fake Google button and a fake server.
  bash build.sh && node gh_build.js && python3 tests/english_ui.py [part of a test's name] [folder for screenshots]"""
import json, os, re, sys, traceback
from playwright.sync_api import sync_playwright, expect
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from interview_ui import B, FAKE, SITE
TESTS = []; SHOTS = sys.argv[2] if len(sys.argv) > 2 else ''
def test(f): TESTS.append(f); return f
GSI = """window.google={accounts:{id:{initialize:o=>{window.gcb=o.callback;window.gid=o.client_id;},renderButton:el=>{el.innerHTML='<button type="button" class="gb">Sign in with Google</button>';el.firstChild.onclick=()=>window.gcb({credential:'fake.jwt.x'});}}}};"""
class T:
    def __init__(s, browser, on=True, w=1280, h=900, path='english-mock-interview/', left=1):
        s.c = browser.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', permissions=['microphone'], has_touch=w < 500)
        s.left = left; s.calls = []; s.fail = None; s.out = False
        s.c.route(re.compile('googletagmanager|google-analytics'), lambda r: r.abort())
        s.c.route('**/voice/*.mp3', lambda r: r.fulfill(status=404))
        s.c.route('https://accounts.google.com/gsi/client', lambda r: r.fulfill(body=GSI, content_type='text/javascript'))
        js = open(os.path.join(SITE, 'app.js')).read(); js = re.sub(r"const AI_URL='[^']*'", "const AI_URL='https://api.test/score'", js); js = re.sub(r"const GOOGLE_ID='[^']*'", "const GOOGLE_ID='%s'" % ('cid.apps' if on else ''), js)
        s.c.route(re.compile(r'/app\.js'), lambda r: r.fulfill(body=js, content_type='text/javascript')); s.c.route('https://api.test/**', s.api)
        s.c.add_init_script(FAKE); s.p = s.c.new_page(); s.err = []; s.p.on('pageerror', lambda e: s.err.append(str(e))); s.p.goto(B + path)
        if 'english-mock' in path: s.p.wait_for_selector('.iv-sky', state='attached')
    def api(s, r):
        h = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}; q = r.request; path = q.url.split('/')[-1]
        if q.method == 'OPTIONS': return r.fulfill(status=204, headers=h)
        d = json.loads(q.post_data or '{}'); s.calls.append((path, d, q.headers.get('authorization'))); ok = lambda j, st=200: r.fulfill(status=st, headers=h, json=j)
        if path == 'login': return ok({'token': 'a.b', 'left': s.left})
        if s.out: return ok({'error': 'signed_out'}, 401)
        if path == 'english':
            if s.fail: e, s.fail = s.fail, None; return ok({'error': e}, 409 if e == 'working' else 502)
            s.left = 0; return ok({'left': 0, 'review': {'scores': {'grammar': 62, 'clarity': 75, 'structure': 58, 'tone': 81}, 'summary': 'You explain your work clearly. Work on "for" and "since" first.', 'next': [{'t': 'Use the right tense for work that still goes on.', 'said': 'I am working here since', 'better': 'I have been working here for'}, 'Finish with a result.', {'t': 'Use short sentences.'}],
                'answers': [{'id': a['id'], 'good': 'You gave a real example.', 'fixes': [{'said': a['t'][:20], 'better': 'I have been <b>working</b>', 'why': 'It still goes on.'}] if i == 0 else [], 'better': '' if i == 3 else 'I have been working here for [how many] years.', **({'ask': 'Can you give me an example?'} if i == 3 else {})} for i, a in enumerate(d['answers'])]}})
        return ok({'left': s.left})
    def shot(s, n):
        if SHOTS: s.p.screenshot(path=os.path.join(SHOTS, n + '.png'), full_page=True)
    def type(s, t): s.p.wait_for_selector('#iv-in'); s.p.fill('#iv-in', t); s.p.click('.iv-act [data-submit]')
    def at(s, n): expect(s.p.locator('.iv-no')).to_have_text(re.compile(rf'Question {n} of'))
    def fine(s): assert not s.err, s.err; s.c.close()
SAY = ['I am working here since three years as a developer', 'It is an app for shops and I built the payment page', 'The page was slow so I added an index', 'I stay calm when something breaks', 'How does your team review code']
def run(t, voice=False):
    t.p.click('[data-start]'); 
    for i, x in enumerate(SAY):
        t.at(i + 1)
        if voice: t.p.wait_for_selector('.iv-stage[data-ph=listen]'); t.p.evaluate('x=>say(x)', x); t.p.click('.iv-act [data-submit]')
        else: t.p.click('[data-answer]') if t.p.locator('[data-answer]').count() else None; t.type(x)
    t.p.wait_for_selector('.en-c')
@test
def whole_session(b):
    t = T(b); p = t.p; t.shot('1-first'); p.click('[data-who=e]'); p.click('[data-voice="0"]'); assert not p.locator('[data-start]').count(), 'start without a sign-in'; expect(p.locator('.iv-sum')).to_contain_text('Sign in to start your free session'); t.shot('2-signin')
    p.click('.gb'); p.wait_for_selector('[data-start]'); assert t.calls[0][0] == 'login' and t.calls[0][1] == {'credential': 'fake.jwt.x'}; expect(p.locator('.iv-sum')).to_contain_text('1 session left'); t.shot('3-ready')
    run(t); t.shot('5-check'); expect(p.locator('.en-c h2')).to_have_text('Review your answers'); assert p.locator('[data-t]').count() == 5; p.fill('[data-t="0"]', SAY[0] + ' in Pune'); p.click('[data-getreview]'); p.wait_for_selector('.en-top'); t.shot('6-result')
    c = [x for x in t.calls if x[0] == 'english']; assert len(c) == 1 and c[0][2] == 'Bearer a.b'; a = c[0][1]['answers']; assert a[0] == {'id': 'intro', 't': SAY[0] + ' in Pune'} and a[-1]['id'] == 'questions' and re.match(r'^[a-z0-9-]{20,40}$', c[0][1]['id'])
    expect(p.locator('.en-n b')).to_have_text('69'); expect(p.locator('.en-x li')).to_have_count(3); expect(p.locator('.en-x li').first).to_contain_text('I have been working here for'); assert p.locator('[data-hear]').count() == 4; p.click('.iv-ans summary >> nth=3'); expect(p.locator('.en-d').nth(3)).to_contain_text('An interviewer would ask next'); p.click('.iv-ans summary >> nth=3'); expect(p.locator('.en-f ins').first).to_have_text('I have been <b>working</b>'); p.click('[data-hear="0"]'); p.wait_for_function("window.spoken.some(x=>/been working here for/.test(x))")
    p.click('[data-new]'); expect(p.locator('.iv-sum')).to_contain_text('no English sessions left'); assert p.is_disabled('[data-start]'); p.reload(); p.click('[data-last]'); p.wait_for_selector('.en-top'); t.fine()
@test
def speaking(b):
    t = T(b); p = t.p; p.click('[data-who=f]'); p.click('.gb'); p.wait_for_selector('[data-start]'); run(t, True); expect(p.locator('.en-c h2')).to_have_text('Check what we heard'); expect(p.locator('.iv-v')).to_contain_text('words a minute'); assert p.input_value('[data-t="1"]') == SAY[1]; t.fine()
@test
def failures_lose_nothing(b):
    t = T(b); p = t.p; p.click('[data-who=e]'); p.click('[data-voice="0"]'); p.click('.gb'); run(t)
    t.fail = 'ai_unavailable'; p.click('[data-getreview]'); expect(p.locator('.iv-ais')).to_contain_text('your session isn’t used'); p.reload(); p.click('[data-draft]'); assert p.input_value('[data-t="0"]') == SAY[0]; ids = [x[1]['id'] for x in t.calls if x[0] == 'english']
    t.fail = 'working'; p.click('[data-getreview]'); p.wait_for_selector('.en-top', timeout=15000); ids += [x[1]['id'] for x in t.calls if x[0] == 'english']; assert len(set(ids)) == 1, 'a retry must be the same session'; p.reload(); assert not p.locator('[data-draft]').count(); t.fine()
@test
def signed_out_before_the_review(b):
    t = T(b); p = t.p; p.click('[data-who=e]'); p.click('[data-voice="0"]'); p.click('.gb'); run(t); t.out = True; p.click('[data-getreview]'); expect(p.locator('.iv-ais')).to_contain_text('signed out'); t.out = False; p.click('.gb'); p.click('[data-getreview]'); p.wait_for_selector('.en-top'); t.fine()
@test
def short_and_early(b):
    t = T(b); p = t.p; p.click('[data-who=f]'); p.click('[data-voice="0"]'); p.click('.gb'); p.click('[data-start]'); t.at(1); p.click('[data-skip]'); t.at(2); p.click('[data-answer]') if p.locator('[data-answer]').count() else None; t.type('Yes'); t.at(3); p.click('[data-end]'); p.wait_for_selector('.en-c'); assert p.is_disabled('[data-getreview]'); expect(p.locator('.iv-aic')).to_contain_text('at least three'); assert p.locator('[data-t]').count() == 1; t.fine()
@test
def without_the_review(b):
    t = T(b, on=False); p = t.p; p.click('[data-who=e]'); p.click('[data-voice="0"]'); assert not p.locator('[data-google]').count(); run(t); expect(p.locator('.en-c')).to_contain_text('opens soon'); assert not p.locator('[data-getreview]').count() and not t.calls; t.fine()
@test
def keyboard_repeat_mute(b):
    t = T(b, on=False); p = t.p; p.click('[data-who=e]'); p.click('[data-start]'); p.wait_for_selector('.iv-stage[data-ph=listen]'); p.evaluate("say('Half of it')"); p.click('[data-again]'); p.wait_for_selector('#iv-in'); assert p.input_value('#iv-in') == 'Half of it'; p.click('[data-listen]'); p.wait_for_selector('.iv-stage[data-ph=listen]'); p.evaluate("say('and the rest')"); p.click('.iv-act [data-submit]'); t.at(2)
    p.click('[data-mute]'); p.wait_for_selector('.iv-stage[data-ph=listen]'); p.click('[data-type]'); p.wait_for_selector('#iv-in'); p.fill('#iv-in', 'Typed'); p.keyboard.press('Control+Enter'); t.at(3); p.click('[data-end]'); assert p.input_value('[data-t="0"]') == 'Half of it and the rest'; t.fine()
@test
def phone(b):
    t = T(b, w=390, h=844); p = t.p; wide = lambda: p.evaluate('document.documentElement.scrollWidth-innerWidth'); assert wide() <= 0; p.click('[data-who=f]'); p.click('[data-voice="0"]'); p.click('.gb'); p.wait_for_selector('[data-start]'); assert wide() <= 0; t.shot('7-phone-setup'); p.click('[data-start]'); t.at(1); t.shot('8-phone-live'); assert wide() <= 0; p.click('[data-end]')
    p.evaluate("""a=>{const k='fe-english-v1',x=JSON.parse(localStorage[k]);x.draft={id:'0b1f7c52-9a11-4b9e-8a52-3f0f2f6c1d11',d:Date.now(),a:a.map((t,i)=>({id:['intro','project','problem','strength','questions'][i],t}))};localStorage[k]=JSON.stringify(x)}""", SAY); p.reload(); p.click('[data-draft]'); assert wide() <= 0; p.click('[data-getreview]'); p.wait_for_selector('.en-top'); assert wide() <= 0; t.shot('9-phone-result'); t.fine()
@test
def subject_and_lessons(b):
    for w in (1500, 1440, 1305, 1180, 920, 390):
        t = T(b, path='', w=w); p = t.p; p.wait_for_selector('.sjs'); assert p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, w
        if w > 1000: assert p.evaluate("(()=>{const a=[...document.querySelectorAll('.tnav>*')];return new Set(a.map(x=>Math.round(x.getBoundingClientRect().top))).size})()") == 1, w
        t.shot(f'home-{w}'); t.c.close()
    for path in ['interview-english/', 'spoken-english/', 'en-intro/', 'en-project/', 'en-hr/', 'en-phrases/', 'en-mistakes/', 'en-speaking/', 'questions-spoken-english/', 'quiz-spoken-english/', 'cards-spoken-english/', 'privacy/']:
        for w in (1280, 390):
            t = T(b, path=path, w=w); p = t.p; p.wait_for_selector('.foot'); p.wait_for_timeout(250); assert p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, (path, w); 
            if path in ('interview-english/', 'en-mistakes/'): t.shot(path.strip('/') + f'-{w}')
            t.fine()
    t = T(b, path='en-intro/'); p = t.p; p.click('.say .cta'); p.wait_for_selector('#mock [data-who]'); assert p.url.endswith('/english-mock-interview/'); t.fine()
    t = T(b, path='mock-interview/'); p = t.p; p.click('[data-lvl=m]'); assert not p.locator('[data-sub=interview-english]').count(); p.click('[data-every]'); assert not p.locator('#iv-chips').get_by_text('Spoken English').count(); t.fine()
@test
def menu_and_homepage(b):
    t = T(b, path='', w=1440); p = t.p; p.wait_for_selector('.sjs'); m = p.locator('.nv-s ul'); nav = p.locator('.tnav > *'); assert nav.count() == 4; assert not m.is_visible()
    p.click('.nv-s summary'); assert m.is_visible() and m.locator('a').count() == 8; p.keyboard.press('Escape'); assert not m.is_visible(); assert p.evaluate("document.activeElement.tagName") == 'SUMMARY'
    p.keyboard.press('Enter'); assert m.is_visible(); p.mouse.click(700, 600); assert not m.is_visible(); p.click('.nv-s summary'); m.get_by_text('Backend').click(); p.wait_for_url('**/backend/'); assert not p.locator('.nv-s ul').is_visible(); assert p.locator('.nv-s[data-on]').count() == 1
    p.click('.nv-e'); p.wait_for_url('**/interview-english/'); assert p.locator('.nv-e[aria-current]').count() == 1; assert p.locator('.en-m .mp ol a').count() == 6; assert all(x.strip() for x in p.locator('.en-m .mp ol a > span').all_inner_texts()); p.click('.en-sub .cta'); p.wait_for_url('**/english-mock-interview/'); p.wait_for_selector('#mock [data-who]'); assert p.locator('.nv-m[aria-current]').count() == 0
    p.goto(B); p.click('.h-en .cta.ghost'); p.wait_for_url('**/interview-english/'); t.fine()
    for w in (1001, 1100, 1301):
        t = T(b, path='', w=w); p = t.p; p.wait_for_selector('.sjs'); r = p.evaluate("[document.querySelector('.nv-e').getBoundingClientRect().right,document.querySelector('.search-btn').getBoundingClientRect().left,document.documentElement.scrollWidth-innerWidth]"); assert r[0] <= r[1] and r[2] <= 0, (w, r); t.fine()
    t = T(b, path='', w=390, h=844); p = t.p; p.click('.menu-btn'); p.click('#side .sh-m:has-text("Interview English")'); p.wait_for_url('**/interview-english/'); t.fine()
if __name__ == '__main__':
    want = sys.argv[1] if len(sys.argv) > 1 else ''; bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream'])
        for f in TESTS:
            if want not in f.__name__: continue
            try: f(b); print('ok  ', f.__name__, flush=True)
            except Exception as e: bad += 1; ln = [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename.endswith('english_ui.py')]; print('FAIL', f.__name__, 'line', ln, type(e).__name__, str(e)[:600].replace('\n', ' '), flush=True)
            for c in b.contexts: c.close()
        b.close()
    print(f'{bad} failed' if bad else 'All passed'); sys.exit(bool(bad))
