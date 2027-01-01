"""Runs the account pages in Chromium against _site/, with a fake Google button, a fake server and a fake Razorpay window.
  bash build.sh && node gh_build.js && python3 tests/account_ui.py [part of a test's name] [folder for screenshots]"""
import json, os, re, sys, time, traceback
from playwright.sync_api import sync_playwright, expect
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import english_ui as E
from interview_ui import B
TESTS = []; SHOTS = sys.argv[2] if len(sys.argv) > 2 else ''
def test(f): TESTS.append(f); return f
RZP = "window.Razorpay=class{constructor(o){window.rz=o}on(){}open(){document.body.insertAdjacentHTML('beforeend','<div id=rz><button id=rz-pay>Pay</button><button id=rz-x>x</button></div>');const e=document.querySelector('#rz');document.querySelector('#rz-pay').onclick=()=>{e.remove();window.rz.handler({razorpay_payment_id:'pay_TEST000001',razorpay_order_id:window.rz.order_id,razorpay_signature:'s'})};document.querySelector('#rz-x').onclick=()=>{e.remove();window.rz.modal.ondismiss()}}};"
DAY = 864e5; NOW = time.time() * 1000
REV = {'scores': {'grammar': 62, 'clarity': 75, 'structure': 58, 'tone': 81}, 'summary': 'You explain your work clearly.', 'next': ['Say "for three years".', 'Finish with a result.'], 'answers': [{'id': 'intro', 'good': 'Clear start.', 'fixes': [{'said': 'I am working here since three years', 'better': 'I have been working here for three years', 'why': 'It still goes on.'}], 'better': 'I have been a developer for three years.'}]}
def mock(i, s, tp, d): return {'id': f'00000000-0000-4000-8000-{i:012d}', 'k': 'mock', 'd': NOW - d * DAY, 's': s, 'n': sum(v[0] for v in tp.values()), 'l': 'm', 'tp': tp}
SOME = [mock(1, 72, {'react': [3, 246], 'js': [3, 186]}, 1), {'id': '00000000-0000-4000-8000-000000000050', 'k': 'english', 'd': NOW - 2 * DAY, 's': 69, 'n': 5, 'w': 'e'}, mock(2, 64, {'react': [4, 300], 'js': [4, 212]}, 4), mock(3, 41, {'sql': [5, 205]}, 9), {'id': '00000000-0000-4000-8000-000000000051', 'k': 'english', 'd': NOW - 12 * DAY, 's': 55, 'n': 5, 'w': 'e'}, mock(4, 38, {'nodejs': [6, 228]}, 15)]
class T(E.T):
    def __init__(s, b, path='dashboard/', signed=True, left=1, pay=True, list_=None, **k):
        s.list = list(SOME if list_ is None else list_); s.user = {'name': 'Asha Rao', 'email': 'asha@example.com', 'goal': '', 'level': '', 'date': '', 'since': 1}; s.pay = pay; s.pays = []; s.down = False; s.kept = {}; s.admin = False; s.nodb = False; s.voice = False; s.want = False
        super().__init__(b, path=path if not signed else 'terms/', left=left, **k); s.c.route('https://checkout.razorpay.com/**', lambda r: r.fulfill(body=RZP, content_type='text/javascript'))
        if signed: s.p.evaluate("localStorage.setItem('fe-english-v1',JSON.stringify({token:'a.b',left:1}))"); s.p.goto(B + path)
    def api(s, r):
        q = r.request; path = q.url.split('/')[-1]; h = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}
        if q.method == 'OPTIONS' or path in ('english', 'score'): return super().api(r)
        d = json.loads(q.post_data or '{}'); s.calls.append((path, d, q.headers.get('authorization'))); ok = lambda j, st=200: r.fulfill(status=st, headers=h, json=j)
        if s.down: return ok({'error': 'server_error'}, 500)
        me = {'left': s.left, 'user': s.user}
        if path == 'login': return ok({**me, 'token': 'a.b'})
        if s.out: return ok({'error': 'signed_out'}, 401)
        if path == 'me': return ok({**me, 'plans': {'on': s.pay, 'packs': []}, 'admin': s.admin, 'want': s.want})
        if path == 'want': s.want = True; return ok({**me, 'want': True})
        if path == 'say': return r.fulfill(status=200, headers=h, content_type='audio/mpeg', body=open(os.path.join(E.SITE, 'voice', '102l0goas8d.mp3'), 'rb').read()) if s.voice else ok({'error': 'voice_unavailable'}, 502)
        if path == 'users':
            if not s.admin: return ok({'error': 'not_found'}, 404)
            if s.nodb: return ok({'error': 'no_database'}, 503)
            a = [{'name': n, 'email': n.split()[0].lower() + '@example.com', 'goal': g, 'level': 'm', 'date': '2027-03-01' if g else '', 'since': NOW - i * DAY, 'seen': NOW - i * DAY / 3, 'mocks': 9 - i % 9, 'english': i % 4, 'bought': 5 * (i % 3 == 0), 'left': i % 6, 'want': NOW if i % 5 == 0 else None} for i, (n, g) in enumerate([('Asha Rao', 'Java backend'), ('<b>Ravi</b> Menon', 'React frontend'), ('Meera Nair', '')] + [(f'Person {k}', 'Full-stack') for k in range(57)])]
            hit = [u for u in a if d['q'].lower() in (u['name'] + u['email']).lower()]; return ok({'stats': {'total': 60, 'fresh': 7, 'active': 21, 'mocks': 300, 'english': 88, 'want': 14, 'tried': 40, 'again': 9, 'sales': {'n': 1020, 'rs': 100980, 'month': 1980, 'people': 900}}, 'found': len(hit), 'from': d['from'], 'page': 50, 'users': hit[d['from']:d['from'] + 50], 'payments': [{'pay': 'pay_TEST000009', 'n': 5, 'rs': 99, 'at': NOW, 'back': None, 'name': 'Asha Rao', 'email': 'asha@example.com'}, {'pay': 'pay_TEST000008', 'n': 5, 'rs': 99, 'at': NOW - DAY, 'back': 1, 'name': None, 'email': None}]})
        if path == 'history': return ok({'list': s.list, 'left': s.left})
        if path == 'keep': s.kept[d['id']] = d; s.list = [{'id': d['id'], 'k': 'mock', 'd': d['d'], 's': d['a'][0].get('s', 0), 'n': 1, 'l': d['l'], 'tp': {}}] + [x for x in s.list if x['id'] != d['id']]; return ok({'ok': True})
        if path == 'interview':
            x = next((x for x in s.list if x['id'] == d['id']), None)
            if not x: return ok({'error': 'unknown_interview'}, 404)
            if x['k'] == 'english': return ok({'it': {**x, 'r': REV, 'a': [{'id': 'intro', 't': 'I am working here since three years as a developer'}]}})
            return ok({'it': s.kept.get(x['id']) or {**x, 'mins': 24, 'a': [{'m': 'js', 'h': 'js-closures', 'n': 0, 'q': 'What is a closure?', 't': 'A function that remembers <b>variables</b>\nfrom where it was made.', 's': 82, 'ai': 1, 'note': 'Give one use.', 'miss': ['It keeps the variable, not its value'], 'bad': [{'said': 'always copies', 'why': 'It keeps a reference.'}]}, {'m': 'js', 'h': 'js-closures', 'n': 1, 'q': 'What is hoisting?', 'skip': 1}]}})
        if path == 'remove': s.list = [x for x in s.list if x['id'] != d['id']]; return ok({'list': s.list})
        if path == 'profile': s.user = {**s.user, **d}; return ok(me | {'user': s.user})
        if path == 'export': return ok({'profile': s.user, 'interviews': []})
        if path == 'order': return ok({'order': 'order_TEST000001', 'key': 'rzp_test_x', 'amount': 9900, 'currency': 'INR', 'n': 5, 'name': s.user['name'], 'email': s.user['email']})
        if path == 'verify': s.left += 5; s.pays = [{'order': d['order'], 'pay': d['pay'], 'at': NOW, 'n': 5, 'rs': 99}]; return ok({'left': s.left, 'n': 5})
        if path == 'payments': return ok({'payments': s.pays, 'left': s.left})
        return ok({'ok': True})
    def shot(s, n):
        if SHOTS: s.p.wait_for_timeout(250); s.p.screenshot(path=os.path.join(SHOTS, n + '.png'), full_page=True)
    def wide(s): assert s.p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, 'the page is wider than the screen'
def store(p, k): return p.evaluate(f"JSON.parse(localStorage.getItem('{k}')||'{{}}')")
@test
def sign_in_and_out(b):
    t = T(b, signed=False); p = t.p; expect(p.locator('#ac-btn')).to_have_text('Sign in'); expect(p.locator('#acc')).to_contain_text('Sign in to see your progress'); t.shot('1-signed-out'); p.click('.gb')
    expect(p.locator('h1')).to_have_text('Hello, Asha'); expect(p.locator('#ac-btn')).to_have_text('A'); expect(p.locator('.ac-n')).to_contain_text('Average score 54%'); expect(p.locator('.ac-next')).to_contain_text('Revise Node.js'); assert p.locator('.ac-tr').count() == 2; t.shot('2-dashboard')
    p.locator('.ac-tr g').first.hover(); expect(p.locator('.ac-tip').first).to_contain_text(': 38%'); p.goto(B + 'profile/'); p.click('[data-signout]'); expect(p.locator('#acc')).to_contain_text('signed out'); expect(p.locator('#ac-btn')).to_have_text('Sign in'); assert 'token' not in store(p, 'fe-english-v1') and 'user' not in store(p, 'fe-english-v1'); t.fine()
@test
def first_visit(b):
    t = T(b, list_=[]); p = t.p; expect(p.locator('.ac-next')).to_contain_text('Do your first mock interview'); assert not p.locator('.ac-tr').count(); t.shot('3-empty'); p.click('.ac-tabs >> text=Interviews'); expect(p.locator('#acc')).to_contain_text('No interviews yet'); t.fine()
@test
def interviews(b):
    t = T(b, 'interview-history/'); p = t.p; p.wait_for_selector('.ac-l'); assert p.locator('.ac-l li').count() == 6; t.shot('4-list'); p.click('[data-kind=english]'); assert p.locator('.ac-l li').count() == 2; p.click('.ac-l button >> nth=0'); p.wait_for_selector('.en-top')
    expect(p.locator('.ac-en')).to_contain_text('I have been working here for three years'); t.shot('5-english'); p.click('[data-hear="0"]'); p.wait_for_function("window.spoken.some(x=>/been a developer/.test(x))"); assert '#i=' in p.url; p.reload(); p.wait_for_selector('.en-top'); p.click('[data-back]'); p.click('.ac-l button >> nth=0'); p.wait_for_selector('.ac-top')
    expect(p.locator('.ac-y').first).to_contain_text('remembers <b>variables</b>'); expect(p.locator('.ac-d').first).to_contain_text('It keeps a reference'); t.shot('6-technical'); p.go_back(); p.wait_for_selector('.ac-l'); p.click('.ac-l button >> nth=0'); p.click('[data-del]'); p.click('[data-delno]'); p.click('[data-del]'); p.click('[data-delyes]')
    expect(p.locator('.ac-note')).to_have_text('The interview was deleted.'); assert p.locator('.ac-l li').count() == 5; t.fine()
@test
def profile(b):
    t = T(b, 'profile/'); p = t.p; p.wait_for_selector('.ac-f'); p.fill('[name=name]', ''); p.click('[type=submit]'); expect(p.locator('.ac-note')).to_contain_text('Write your name'); p.fill('[name=name]', '<i>Meera</i> Nair'); p.fill('[name=goal]', 'Java backend'); p.select_option('[name=level]', 'm'); p.fill('[name=date]', time.strftime('%Y-%m-%d', time.localtime(time.time() + 12 * 86400))); p.click('[type=submit]'); expect(p.locator('.ac-note')).to_have_text('Saved.'); t.shot('7-profile')
    p.click('.ac-tabs >> text=Dashboard'); expect(p.locator('h1')).to_have_text('Hello, <i>Meera</i>'); expect(p.locator('.ac-next')).to_contain_text('12 days until your interview'); p.click('.ac-tabs >> text=Profile'); p.wait_for_selector('.ac-f')
    with p.expect_download() as d: p.click('[data-export]')
    assert json.load(open(d.value.path()))['profile']['goal'] == 'Java backend'; p.click('[data-erase]'); expect(p.locator('.ac-zone')).to_contain_text('You still have 1 session'); p.click('[data-eraseyes]'); expect(p.locator('#acc')).to_contain_text('Your account was deleted'); assert t.calls[-1][0] == 'erase' and 'token' not in store(p, 'fe-english-v1'); t.fine()
@test
def paying(b):
    t = T(b, 'pricing/', left=0); p = t.p; expect(p.locator('.ac-left')).to_contain_text('0 sessions left'); t.shot('8-pricing'); p.click('[data-buy]'); p.click('#rz-x'); expect(p.locator('.ac-note')).to_contain_text('Nothing was added'); p.click('[data-buy]'); p.click('#rz-pay'); expect(p.locator('.ac-note')).to_contain_text('5 sessions were added'); expect(p.locator('.ac-left')).to_contain_text('5 sessions left'); expect(p.locator('.ac-pay')).to_contain_text('pay_TEST000001')
    v = [c for c in t.calls if c[0] == 'verify']; assert len(v) == 1 and v[0][1] == {'order': 'order_TEST000001', 'pay': 'pay_TEST000001', 'sig': 's'}; o = p.evaluate("[rz.key,rz.amount,rz.prefill.email]"); assert o == ['rzp_test_x', 9900, 'asha@example.com']; t.shot('9-paid'); t.fine()
    t = T(b, 'pricing/', pay=False); expect(t.p.locator('.ac-act')).to_contain_text('Payments open soon'); assert not t.p.locator('[data-buy]').count(); t.shot('8b-want'); t.p.click('[data-want]'); expect(t.p.locator('.ac-act')).to_contain_text('noted that you want more'); t.left = 0; t.p.goto(B + 'dashboard/'); expect(t.p.locator('.ac-n')).to_contain_text('noted that you want more'); assert len([c for c in t.calls if c[0] == 'want']) == 1; t.fine()
    t = T(b, 'pricing/', signed=False); expect(t.p.locator('.ac-act')).to_contain_text('Sign in first'); t.p.click('.gb'); t.p.wait_for_selector('[data-buy]'); t.fine()
@test
def a_lost_confirmation_says_what_to_do(b):
    t = T(b, 'pricing/'); p = t.p; p.click('[data-buy]'); p.wait_for_selector('#rz-pay'); t.down = True; p.click('#rz-pay'); expect(p.locator('.ac-note')).to_contain_text('please don’t pay again', timeout=20000); expect(p.locator('.ac-note')).to_contain_text('pay_TEST000001'); assert p.is_hidden('[data-buy]'); t.fine()
@test
def interviews_are_saved(b):
    def do(t):
        p = t.p; p.click('[data-lvl=m]'); p.click('[data-min="30"]'); p.click('[data-voice="0"]'); p.select_option('#iv-vox', 'off'); p.click('[data-start]')
        for k in range(2): p.wait_for_selector('#iv-in'); p.fill('#iv-in', f'My answer number {k} about the event loop and closures'); p.click('.iv-act [data-submit]'); p.wait_for_function(f"(document.querySelector('.iv-no')||{{}}).textContent?.startsWith('Question {k + 2} ')")
        p.click('[data-end]'); p.click('[data-endnow]'); p.wait_for_selector('.iv-big')
    t = T(b, 'javascript-mock-interview/' if os.path.isdir(os.path.join(E.SITE, 'javascript-mock-interview')) else 'mock-interview/'); p = t.p; p.wait_for_selector('[data-lvl]'); do(t); expect(p.locator('.iv-keep')).to_contain_text('Saved in your account'); k = [c for c in t.calls if c[0] == 'keep']; assert len(k) == 1 and [a['t'][:18] for a in k[0][1]['a']] == ['My answer number 0', 'My answer number 1'] and re.match('^[a-z0-9-]{20,40}$', k[0][1]['id']); t.shot('10-saved')
    p.click('.iv-a summary'); p.click('[data-ok]'); p.wait_for_timeout(1500); k = [c for c in t.calls if c[0] == 'keep']; assert len(k) == 2 and k[0][1]['id'] == k[1][1]['id'] and k[1][1]['a'][0]['s'] == 100; assert 'pend' not in store(p, 'fe-mock-v1'); t.fine()
    t = T(b, 'mock-interview/', signed=False, list_=[]); p = t.p; p.wait_for_selector('[data-lvl]'); do(t); expect(p.locator('.iv-keep')).to_contain_text('Saved in this browser only'); assert not t.calls; p.goto(B + 'dashboard/'); p.click('.gb'); expect(p.locator('.ac-pend')).to_contain_text('One interview in this browser'); assert not [c for c in t.calls if c[0] == 'keep'], 'not without asking'; p.click('[data-add]'); expect(p.locator('.ac-note')).to_have_text('Added to your account.'); assert p.locator('.ac-l li').count() == 1 and not p.locator('.ac-pend').count(); t.fine()
    t = T(b, 'mock-interview/', list_=[]); p = t.p; p.wait_for_selector('[data-lvl]'); t.down = True; do(t); expect(p.locator('.iv-keep')).to_contain_text('the next time you open your dashboard'); t.down = False; p.goto(B + 'dashboard/'); p.wait_for_selector('.ac-l'); assert p.locator('.ac-l li').count() == 1; t.fine()
@test
def the_owners_list(b):
    t = T(b); p = t.p; p.wait_for_selector('.ac-n'); assert not p.locator('[data-adm]').count(); p.goto(B + 'admin/'); expect(p.locator('#acc')).to_contain_text('for the owner of the site'); t.admin = True; p.goto(B + 'dashboard/'); p.click('[data-adm]'); p.wait_for_selector('.ac-ut table'); assert p.locator('.ac-ut tbody tr').count() == 50; expect(p.locator('.ac-n')).to_contain_text('₹1,00,980'); expect(p.locator('.ac-n')).to_contain_text('40 tried one'); expect(p.locator('.ac-ut')).to_contain_text('<b>Ravi</b> Menon'); expect(p.locator('.ac-pay')).to_contain_text('Deleted account'); t.shot('11-users')
    p.click('[data-pg="1"]'); expect(p.locator('.ac-ut [role=status]')).to_have_text('51 to 60 of 60'); p.fill('[name=q]', 'meera'); expect(p.locator('.ac-ut [role=status]')).to_have_text('1 to 1 of 1'); assert p.evaluate('document.activeElement.name') == 'q'; p.keyboard.press('Enter'); p.fill('[name=q]', 'zzz'); expect(p.locator('.ac-ut')).to_contain_text('Nobody matches'); p.fill('[name=q]', ''); p.wait_for_selector('.ac-ut table'); p.select_option('[name=sort]', 'bought'); p.wait_for_timeout(300); assert [c for c in t.calls if c[0] == 'users'][-1][1] == {'q': '', 'sort': 'bought', 'from': 0}
    t.nodb = True; p.reload(); expect(p.locator('#acc')).to_contain_text('database isn’t connected'); p.goto(B + 'profile/'); p.click('[data-signout]'); p.wait_for_selector('.gb'); assert 'admin' not in store(p, 'fe-english-v1') and not p.locator('[data-adm]').count(); t.fine()
    t = T(b, 'terms/', w=360, h=740); t.admin = True; t.p.goto(B + 'admin/'); t.p.wait_for_selector('.ac-ut table'); t.wide(); t.shot('m-users'); t.fine()
@test
def the_better_answer_is_read_aloud(b):
    t = T(b, 'interview-history/#i=' + SOME[1]['id']); p = t.p; t.voice = True; h = p.locator('[data-hear="0"]'); h.wait_for(); p.evaluate("window.src=0;const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.src=this.buffer.duration;return s.apply(this,a)};0"); says = lambda: [c for c in t.calls if c[0] == 'say']
    h.click(); expect(h).to_have_text('Stop'); assert p.evaluate('window.src') > .5 and p.evaluate('spoken.length') == 0; assert says()[0][1] == {'id': SOME[1]['id'], 'n': 0} and says()[0][2] == 'Bearer a.b'; h.click(); expect(h).to_have_text('Listen to it')
    h.click(); expect(h).to_have_text('Stop'); expect(h).to_have_text('Listen to it', timeout=20000); assert p.locator('.en-hm').inner_text() == ''; assert len(says()) == 1, 'the second time comes from the browser'
    p.evaluate("caches.delete('en-voice')"); t.voice = False; h.click(); p.wait_for_function("window.spoken.some(x=>/been a developer/.test(x))"); expect(h).to_have_text('Listen to it'); p.evaluate('window.MUTE=1'); h.click(); expect(p.locator('.en-hm')).to_contain_text('couldn’t be played'); expect(h).to_have_text('Listen to it'); t.fine()
    t = T(b, 'terms/'); p = t.p; t.voice = True; p.evaluate("r=>{const a=JSON.parse(localStorage.getItem('fe-english-v1'));a.last=r;a.who='e';localStorage.setItem('fe-english-v1',JSON.stringify(a))}", {'d': NOW - 2 * DAY + 4000, 'r': REV, 'a': []}); p.goto(B + 'english-mock-interview/'); p.click('[data-last]'); p.click('[data-hear="0"]'); expect(p.locator('[data-hear="0"]')).to_have_text('Stop'); assert says()[0][1]['id'] == SOME[1]['id'], 'a review from before the account is found by its time'; t.fine()
@test
def problems_with_the_connection(b):
    t = T(b); p = t.p; p.wait_for_selector('.ac-n'); t.down = True; p.reload(); expect(p.locator('#acc')).to_contain_text('can’t be reached'); t.down = False; p.click('[data-again]'); p.wait_for_selector('.ac-n'); t.out = True; p.reload(); expect(p.locator('#acc')).to_contain_text('signed out'); p.wait_for_selector('.gb'); t.fine()
@test
def every_screen(b):
    for w, h in ((360, 740), (768, 1024), (1024, 768), (1280, 800)):
        for path in ('dashboard/', 'interview-history/', 'profile/', 'pricing/', 'terms/', 'refunds/', 'contact/', 'privacy/'):
            t = T(b, path, w=w, h=h); t.p.wait_for_timeout(350); t.wide(); x = t.p.locator('#ac-btn').bounding_box(); assert x and x['x'] + x['width'] <= w and x['y'] < 72, (w, x)
            if w == 360: t.shot('m-' + path[:-1])
            t.fine()
    t = T(b, signed=False, w=360, h=740); t.p.wait_for_selector('.gb'); t.wide(); t.p.click('#menu-btn'); t.p.click('.th-t'); assert t.p.evaluate("document.documentElement.dataset.ui") in ('light', 'dark'); t.fine()
if __name__ == '__main__':
    want = sys.argv[1] if len(sys.argv) > 1 else ''; bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for f in TESTS:
            if want not in f.__name__: continue
            try: f(b); print('ok  ', f.__name__, flush=True)
            except Exception as e: bad += 1; print('FAIL', f.__name__, 'line', [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename.endswith('account_ui.py')], type(e).__name__, str(e)[:700], flush=True)
            for c in b.contexts: c.close()
        b.close()
    print(f'{bad} failed' if bad else 'All passed'); sys.exit(bool(bad))
