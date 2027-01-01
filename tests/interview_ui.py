"""Runs the mock interview in Chromium against _site/.
  bash build.sh && node gh_build.js && python3 tests/interview_ui.py [part of a test's name]
  needs: pip install playwright && playwright install chromium
The microphone and speech recognition are faked: window.say('…') is what the user says."""
import http.server, os, re, sys, threading, traceback
from functools import partial
from playwright.sync_api import sync_playwright, expect
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '_site')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_port}/'
FAKE = """if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),o=c.createOscillator(),d=c.createMediaStreamDestination();o.connect(d);o.start();return d.stream;};
window.SpeechRecognition=class{start(){window.rec=this;setTimeout(()=>this.onstart&&this.onstart(),20)}stop(){setTimeout(()=>this.onend&&this.onend(),20)}};
window.say=t=>{const r=[{transcript:t}];r.isFinal=true;window.rec.onresult({results:[r]});};window.spoken=[];
if(window.speechSynthesis){speechSynthesis.speak=u=>{if(window.MUTE)return setTimeout(()=>u.onend&&u.onend(),1);if(u.text.trim())window.spoken.push(u.text);setTimeout(()=>{u.onstart&&u.onstart();u.onend&&u.onend()},30)};speechSynthesis.getVoices=()=>[];}"""
TESTS = []
def test(f): TESTS.append(f); return f
class T:
    def __init__(s, browser, w=1280, h=900, clock=False, mobile=False, path='mock-interview/', voices=False, ai=None):
        s.c = browser.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', permissions=['microphone'], has_touch=mobile, accept_downloads=True)
        s.c.route(re.compile('googletagmanager|google-analytics'), lambda r: r.abort())
        if not voices: s.c.route('**/voice/*.mp3', lambda r: r.fulfill(status=404))
        # never the real server: a fake one for the AI check, and off everywhere else
        s.c.route(re.compile(r'/app\.js'), lambda r: r.fulfill(body=re.sub(r"const AI_URL='[^']*'", "const AI_URL='%s'" % ('https://api.test/score' if ai else ''), open(os.path.join(SITE, 'app.js')).read()), content_type='text/javascript'))
        if ai: s.c.route('https://api.test/score', ai)
        s.c.add_init_script(FAKE); s.p = s.c.new_page(); s.err = []; s.p.on('pageerror', lambda e: s.err.append(str(e)))
        if clock: s.p.clock.install()
        s.p.goto(B + path); s.p.wait_for_function("document.querySelector('[data-lvl]')&&document.querySelector('.iv-sky')")
    def setup(s, lvl='m', mins=30, typing=True, vox='off'):
        p = s.p; p.click(f'[data-lvl={lvl}]'); p.click(f'[data-min="{mins}"]')
        p.click(f'[data-voice="{0 if typing else 1}"]'); p.select_option('#iv-vox', vox)
    def start(s): s.p.click('[data-start]'); s.p.wait_for_selector('.iv-stage'); return s
    def no(s): return int(re.match(r'Question (\d+)', s.p.inner_text('.iv-no')).group(1))
    def at(s, n, typing=True):
        s.p.wait_for_function(f"(document.querySelector('.iv-no')||{{}}).textContent?.startsWith('Question {n} ')")
        if typing: s.p.wait_for_selector('#iv-in')
    def type(s, t): s.p.fill('#iv-in', t); s.p.click('.iv-act [data-submit]')
    def done(s): s.p.wait_for_selector('.iv-big'); return s
    def big(s): return int(s.p.inner_text('.iv-sc b')[:-1])
    def scores(s): return [int(m.group(1)) if (m := re.search(r'(\d+)%', l)) else None for l in s.labels()]
    def labels(s): return [e.get_attribute('aria-label') for e in s.p.locator('[data-bar]').all()]
    def run(s, n, skip=(), text='It keeps a reference, so the value is not lost.'):
        for i in range(1, n + 1):
            s.at(i); s.p.click('[data-skip]') if i in skip else s.type(text)
        return s.done()

@test
def levels_and_lengths(b):
    for lvl, name in (('j', 'Junior'), ('m', 'Mid-level'), ('s', 'Senior')):
        for mins, n in ((30, 10), (45, 15), (60, 20)):
            t = T(b); t.setup(lvl, mins); expect(t.p.locator('.iv-ps')).to_contain_text(f'{n} questions'); expect(t.p.locator('.iv-sum')).to_contain_text(name)
            t.start(); t.at(1); expect(t.p.locator('.iv-no')).to_have_text(f'Question 1 of {n}'); assert re.match(rf'({mins}:00|{mins-1}:5\d)$', t.p.inner_text('.iv-t')), t.p.inner_text('.iv-t'); assert t.p.locator('.iv-bar i').count() == n; assert not t.err, t.err; t.c.close()
@test
def topics(b):
    t = T(b); t.setup(); p = t.p; assert p.is_visible('[data-start]') and p.is_enabled('[data-start]')
    p.click('[data-every]'); expect(p.locator('.iv-cnt')).to_have_text(re.compile(r'\d+ selected')); total = int(p.inner_text('.iv-cnt').split()[0]); assert total > 40
    assert p.locator('[data-drop]').count() == 6; p.click('[data-more]'); assert p.locator('[data-drop]').count() == total; assert p.get_attribute('[data-more]', 'aria-expanded') == 'true'
    p.click('[data-drop=react]'); expect(p.locator('.iv-cnt')).to_have_text(f'{total-1} selected'); p.click('[data-sub=frontend]'); assert p.get_attribute('[data-m=react]', 'aria-pressed') == 'false'
    p.click('[data-sub=devops]'); expect(p.locator('.iv-seen')).to_contain_text('Showing DevOps'); expect(p.locator('.iv-cnt')).to_have_text(f'{total-1} selected')
    p.click('[data-none]'); assert p.is_disabled('[data-start]'); expect(p.locator('.iv-sum')).to_contain_text('Choose at least one topic'); p.click('[data-m=docker]'); assert p.is_enabled('[data-start]')
    t.start(); t.at(1); expect(t.p.locator('.iv-of')).to_contain_text('Docker'); assert not t.err; t.c.close()
@test
def typing_submit_skip_numbers(b):
    t = T(b); t.setup(); t.start(); t.at(1); p = t.p; expect(p.locator('.iv-big-t')).to_contain_text('Your turn to type'); assert 'speak' not in p.inner_text('.iv-you').lower()
    p.click('.iv-act [data-submit]'); expect(p.locator('.iv-over')).to_contain_text('Write an answer first'); assert t.no() == 1; p.fill('#iv-in', '   '); p.click('.iv-act [data-submit]'); assert t.no() == 1
    qs = []
    for i in range(1, 11):
        t.at(i); qs.append(p.inner_text('.iv-qp h2') + (p.inner_text('.iv-src') if p.locator('.iv-src').count() else ''))
        if i in (3, 7): p.click('[data-skip]')
        elif i == 2: p.fill('#iv-in', 'It keeps the value between renders.'); p.press('#iv-in', 'Control+Enter')
        else: t.type('It keeps the value between renders.')
    t.done(); assert len(set(qs)) == 10; l = t.labels(); assert len(l) == 10
    for i, x in enumerate(l, 1): assert x.startswith(f'Question {i},') and (('skipped' in x) == (i in (3, 7))), x
    expect(p.locator('.iv-big h2')).to_have_text('Partial interview · 8 of 10 answered')
    expect(p.locator('.iv-big')).to_contain_text('on the questions answered.')
    expect(p.locator('.iv-big')).to_contain_text('8 questions you answered'); expect(p.locator('.iv-big')).to_contain_text('2 skipped questions aren’t counted'); assert p.locator('.iv-qb .sk').count() == 2
    p.click('.iv-a[data-i="2"] summary'); expect(p.locator('.iv-a[data-i="2"]')).to_contain_text('You skipped this question'); expect(p.locator('.iv-a[data-i="2"]')).to_contain_text('Model answer'); assert not t.err, t.err; t.c.close()
@test
def results_adjust_recheck_download(b):
    t = T(b); t.setup(); t.start(); t.run(10, skip=(2,), text='I am not sure about this one.'); p = t.p; auto = t.big(); s = [x for x in t.scores() if x is not None]; assert abs(auto - sum(s) / len(s)) <= 1
    d = p.locator('.iv-a[data-i="0"]'); p.click('.iv-a[data-i="0"] summary'); expect(d).to_contain_text('Automatic score'); expect(d).to_contain_text('What was missing'); expect(d).to_contain_text('Model answer'); assert d.locator('.iv-ln2 a').count() >= 1
    p.click('[data-ok="0"]'); assert t.scores()[0] == 100; expect(p.locator('.iv-auto')).to_contain_text(f'The automatic average is {auto}%'); expect(d.locator('.iv-adj')).to_be_visible(); s = [x for x in t.scores() if x is not None]; assert abs(t.big() - sum(s) / len(s)) <= 1
    tp = lambda: [int(x[:-1]) for x in p.locator('.iv-tp b').all_inner_texts()]; before = tp(); p.click('[data-unok="0"]'); assert t.big() == auto and tp() != before; assert p.locator('.iv-auto').count() == 0
    # The model answer, typed in as the answer, has to raise the question, the average and the topic.
    model = d.locator('.prose').inner_text(); low = tp(); p.fill('#iv-fix0', model); p.click('[data-recheck="0"]'); assert t.scores()[0] >= 80, t.scores(); assert t.big() > auto and sum(tp()) > sum(low); expect(d).to_contain_text('Checked again with your changes')
    p.fill('#iv-fix0', ' '); p.click('[data-recheck="0"]'); assert t.scores()[0] >= 80
    with p.expect_download() as f: p.click('[data-save]')
    txt = open(f.value.path(), encoding='utf8').read(); assert f.value.suggested_filename.endswith('.md') and '## 10.' in txt and 'Skipped' in txt and 'Model answer' in txt
    assert not t.err, t.err; t.c.close()
@test
def retry_and_new(b):
    t = T(b); t.setup(); t.start(); t.run(10, skip=(4,), text='No idea.'); p = t.p; assert p.locator('.iv-big .cta').first.inner_text().startswith('Try the 10 missed'); first = {x.split('. ', 1)[-1] for x in p.locator('.iv-a summary').all_inner_texts()}
    p.click('[data-retry]'); t.at(1); expect(p.locator('.iv-no')).to_have_text('Question 1 of 10'); assert any(p.inner_text('.iv-qp h2') in x for x in first)
    t.type('No idea.'); t.at(2); p.click('[data-end]'); p.click('[data-endnow]'); t.done(); assert len(t.labels()) == 1; p.click('[data-new]'); p.wait_for_selector('[data-start]'); assert p.locator('.iv-hist li').count() == 2; t.start(); t.at(1); assert not t.err, t.err; t.c.close()
@test
def end_early(b):
    t = T(b); t.setup(); t.start(); t.at(1); p = t.p; p.click('[data-end]'); d = p.locator('.iv-end'); expect(d).to_have_attribute('role', 'alertdialog'); expect(d).to_contain_text('Without an answer there are no results'); assert p.evaluate("document.activeElement.hasAttribute('data-stay')")
    p.keyboard.press('Shift+Tab'); assert p.evaluate("!!document.activeElement.closest('.iv-end')"); p.keyboard.press('Escape'); expect(d).to_have_count(0); assert t.no() == 1
    t.type('Closures keep a reference.'); t.at(2); t.type('Another answer here.'); p.click('[data-end]'); p.wait_for_timeout(1300); assert t.no() == 2, 'the next question came while the panel was open'; p.click('[data-stay]'); t.at(3)
    p.fill('#iv-in', 'A half written answer'); p.click('[data-end]'); expect(d).to_contain_text('You’ve answered 2 of 10'); p.click('[data-endnow="1"]'); t.done(); assert len(t.labels()) == 3; big = p.inner_text('.iv-big'); assert '7 questions weren’t reached' in big and 'time ran out' not in big, big
    expect(p.locator('.iv-big h2')).to_have_text('Partial interview · 3 of 10 answered')
    assert 'on the questions answered.' not in big
    t.c.close(); t = T(b); t.setup(); t.start(); t.at(1); t.p.click('[data-end]'); t.p.click('[data-endnow]'); expect(t.p.locator('.iv-none')).to_contain_text('no results'); assert t.p.is_visible('[data-start]'); assert not t.err; t.c.close()
@test
def timer_expiry(b):
    t = T(b, clock=True); p = t.p; t.setup(); t.start(); p.clock.run_for(500); t.at(1); t.type('The first answer is about references.'); p.clock.run_for(1200); t.at(2)
    p.fill('#iv-in', 'An unfinished second answer'); p.clock.fast_forward(30 * 60 * 1000); p.clock.run_for(600); expect(p.locator('.iv-over')).to_contain_text('Time’s up'); expect(p.locator('.iv-over')).to_contain_text('seconds to finish'); assert p.inner_text('.iv-t') == '0:00'; assert p.input_value('#iv-in') == 'An unfinished second answer'
    p.clock.run_for(30000); assert p.input_value('#iv-in') == 'An unfinished second answer'; p.clock.run_for(33000); t.done(); assert len(t.labels()) == 2; expect(p.locator('.iv-big')).to_contain_text('The time ran out'); expect(p.locator('.iv-big')).to_contain_text('8 questions weren’t reached'); assert not t.err, t.err; t.c.close()
@test
def speaking(b):
    t = T(b); t.setup(typing=False, vox='rec'); p = t.p; p.click('[data-none]'); p.click('[data-sub=devops]'); p.click('[data-m=docker]'); p.click('[data-start]')
    if p.locator('[data-go-mic]').count(): expect(p.locator('.iv-ask')).to_contain_text('doesn’t record or receive'); p.click('[data-go-mic]')
    p.wait_for_selector('.iv-stage[data-ph=listen]'); assert p.evaluate('window.spoken.length') >= 1; expect(p.locator('.iv-big-t')).to_contain_text('Speak now'); expect(p.locator('.iv-it')).to_have_text('Is listening to you')
    p.evaluate("say('An image is a template and a container is a running instance')"); expect(p.locator('.iv-tx')).to_contain_text('running instance'); p.click('.iv-act [data-submit]'); t.at(2, False); p.wait_for_selector('.iv-stage[data-ph=listen]')
    p.click('[data-mute]'); expect(p.locator('[data-mute]')).to_have_text('Unmute'); n = p.evaluate('window.spoken.length'); p.evaluate("say('Layers are cached')"); p.click('.iv-act [data-submit]'); t.at(3, False); p.wait_for_selector('.iv-stage[data-ph=listen]'); assert p.evaluate('window.spoken.length') == n, 'spoke while muted'
    p.click('[data-again]'); p.wait_for_function(f'window.spoken.length>{n}'); p.wait_for_selector('.iv-stage[data-ph=listen]'); p.click('[data-mute]'); expect(p.locator('[data-mute]')).to_have_text('Mute')
    p.evaluate("say('Half of it by voice')"); p.click('[data-type]'); p.wait_for_selector('#iv-in'); assert p.input_value('#iv-in') == 'Half of it by voice'; expect(p.locator('.iv-big-t')).to_contain_text('Your turn to type'); p.click('[data-speak]'); p.wait_for_selector('.iv-stage[data-ph=listen]'); p.evaluate("say('and the rest too')"); p.click('.iv-act [data-submit]'); t.at(4, False)
    p.click('[data-end]'); p.click('[data-endnow]'); t.done(); p.click('.iv-a[data-i="2"] summary'); assert p.input_value('#iv-fix2') == 'Half of it by voice and the rest too'; assert not t.err, t.err; t.c.close()
@test
def microphone_refused(b):
    t = T(b); p = t.p; t.setup(typing=False); p.evaluate("void(navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')})"); p.click('[data-start]')
    if p.locator('[data-go-mic]').count(): p.click('[data-go-mic]')
    t.at(1); expect(p.locator('.iv-qp')).to_contain_text('microphone isn’t allowed'); t.type('Typed instead.'); t.at(2); assert not t.err; t.c.close()
@test
def recordings_play(b):
    t = T(b, voices=True); p = t.p; t.setup(vox='rec'); got = []; p.on('response', lambda r: got.append(r.status) if '/voice/' in r.url else None); t.start(); expect(p.locator('.iv-it')).to_have_text('Is asking the question'); t.at(1); assert 200 in got and 404 not in got, got; assert p.evaluate('window.spoken.length') == 0, 'the browser voice was used'; assert not t.err; t.c.close()
@test
def microphone_is_explained_first(b):
    t = T(b); t.c.clear_permissions(); p = t.p; t.setup(typing=False); p.click('[data-start]'); a = p.locator('.iv-ask'); expect(a).to_contain_text('Your browser will ask to use the microphone'); expect(a).to_contain_text('speech service'); p.click('[data-back]'); p.wait_for_selector('[data-start]'); p.click('[data-start]'); p.click('[data-go-type]'); t.at(1); t.c.close()
@test
def keyboard_and_labels(b):
    t = T(b); t.setup(); t.start(); t.at(1); p = t.p; assert p.evaluate("document.activeElement.id") == 'iv-in'; assert p.locator('label[for=iv-in]').count() == 1
    seen = []
    for _ in range(5): p.keyboard.press('Tab'); seen.append(p.evaluate("(document.activeElement.innerText||'').trim()")); assert p.evaluate("getComputedStyle(document.activeElement).outlineStyle") != 'none', seen
    for x in ('Submit answer', 'Repeat', 'Unmute', 'Skip', 'End interview'): assert x in seen, seen
    assert p.evaluate("[...document.querySelectorAll('#mock button,#mock select,#mock textarea')].filter(e=>!(e.innerText||'').trim()&&!e.getAttribute('aria-label')&&!(e.labels&&e.labels.length)).length") == 0; t.c.close()
@test
def mobile(b):
    for w, h in ((360, 640), (390, 844)):
        t = T(b, w, h, mobile=True); t.setup(); p = t.p; wide = lambda: p.evaluate('document.documentElement.scrollWidth-innerWidth'); assert wide() <= 0, ('setup', w, wide()); t.start(); t.at(1); assert wide() <= 0, ('question', w, wide())
        bx = p.locator('#iv-in').bounding_box(); assert bx['width'] > w * .75 and bx['height'] >= 110, bx
        for x in ('.iv-act [data-submit]', '[data-again]', '[data-mute]', '[data-skip]', '[data-end]'): r = p.locator(x).bounding_box(); assert r['x'] >= 0 and r['x'] + r['width'] <= w and r['height'] >= 40 and r['y'] + r['height'] <= h, (x, r)
        p.click('[data-end]'); r = p.locator('.iv-end').bounding_box(); assert r['x'] >= 0 and r['x'] + r['width'] <= w and r['y'] >= 0 and r['y'] + r['height'] <= h, r; p.click('[data-stay]'); t.run(10, skip=(2, 3)); assert wide() <= 0, ('results', w, wide()); p.click('.iv-a[data-i="0"] summary'); assert wide() <= 0; assert not t.err; t.c.close()
@test
def code_question(b):
    t = T(b); t.setup(); p = t.p
    for _ in range(8):
        t.start(); 
        for i in range(1, 11):
            t.at(i)
            if p.locator('.iv-ed').count(): break
            p.click('[data-skip]')
        if p.locator('.iv-ed').count(): break
        p.wait_for_selector('[data-start]')
    assert p.locator('.iv-ed').count(); expect(p.locator('.iv-big-t')).to_contain_text('code or pseudocode'); p.fill('#iv-in', 'if'); p.press('#iv-in', 'Tab'); assert p.input_value('#iv-in') == 'if  '; p.press('#iv-in', 'Escape'); p.press('#iv-in', 'Tab'); assert p.evaluate("document.activeElement.id") != 'iv-in'
    t.type('It would handle it with a function and return the result at the end.'); p.wait_for_function("!document.querySelector('#iv-in')"); p.click('[data-end]') if p.locator('[data-end]').count() else None
    if p.locator('[data-endnow]').count(): p.click('[data-endnow]')
    t.done(); d = p.locator('.iv-a:not(.iv-na)').first; d.locator('summary').click(); expect(d).to_contain_text('Write it and run the tests') if d.locator('.iv-ln2 a').count() > 1 else None; expect(d.locator('.prose pre')).to_have_count(1); assert not t.err, t.err; t.c.close()
@test
def search_finds_it(b):
    t = T(b, path='mock-interview/'); p = t.p
    for q in ('mock', 'mock interview', 'practice interview', 'react mock'):
        p.keyboard.press('Escape'); p.keyboard.press('Control+k'); i = p.locator('input:visible').first; i.fill(q); p.wait_for_timeout(400); r = p.evaluate("[...document.querySelectorAll('#res a,.sres a,[role=option],.sr a')].map(e=>e.innerText.trim().split('\\n')[0]).slice(0,3)"); assert r and ('React mock interview' if 'react' in q else 'Mock interview') in r[0], (q, r)
    t.c.close()
@test
def topic_pages_are_the_same_tool(b):
    for path, name in (('react-mock-interview/', 'React'), ('devops-mock-interview/', 'Linux'), ('sql-mock-interview/', 'SQL')):
        if not os.path.exists(os.path.join(SITE, path)): continue
        t = T(b, path=path); t.setup(); p = t.p; expect(p.locator('.iv-sumt')).to_contain_text(name)
        for x in ('[data-min="60"]', '#iv-vox', '[data-sample]', '[data-every]', '[data-none]', '[data-start]'): assert p.locator(x).count() == 1, (path, x)
        p.click('[data-voice="1"]'); expect(p.locator('.iv-priv')).to_contain_text('doesn’t record or receive'); assert not t.err; t.c.close()
@test
def old_history_and_theme_survive(b):
    t = T(b); t.p.evaluate("localStorage.setItem('fe-mock-v1',JSON.stringify({lvl:'m',min:45,mods:['css'],voice:false,hist:[{d:Date.now(),l:'m',s:72,n:9}]}))"); t.p.reload(); t.p.wait_for_selector('.iv-hist'); expect(t.p.locator('.iv-hist')).to_contain_text('72%'); expect(t.p.locator('.iv-sumt')).to_contain_text('CSS'); assert t.p.get_attribute('[data-min="45"]', 'aria-pressed') == 'true'; assert not t.err; t.c.close()
@test
def ai_check(b):
    t = T(b); t.setup(); t.start(); t.at(1); t.type('It keeps a reference.'); t.at(2); t.p.click('[data-end]'); t.p.click('[data-endnow]'); t.done(); assert t.p.locator('.iv-aic').count() == 0, 'shown without a server'; t.c.close()
    sent = []; fail = [None]; cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type'}
    def api(r):
        if r.request.method == 'OPTIONS': return r.fulfill(status=204, headers=cors)
        sent.append(r.request.post_data_json)
        if fail[0] and len(sent) > 1: return r.fulfill(status=429, headers=cors, json={'error': fail[0]})
        r.fulfill(headers=cors, json={'score': 90, 'right': ['You named <b>the lock</b>.'], 'wrong': [{'said': 'never lost', 'why': 'It can be lost.'}], 'missing': ['The reason.'], 'tip': 'Give an example.'})
    t = T(b, ai=api); t.setup(); t.start(); p = t.p
    for i in (1, 2, 3): t.at(i); t.type('It keeps a reference, so the value is not lost.')
    t.at(4); p.click('[data-end]'); p.click('[data-endnow]'); t.done(); assert not sent, 'sent before anybody asked'; assert p.locator('.iv-aic').bounding_box()['width'] > 900; expect(p.locator('.iv-aic')).to_contain_text('3 answers')
    p.click('[data-bar="0"]'); p.click('[data-ai]'); expect(p.locator('.iv-sc')).to_contain_text('checked by AI'); assert t.scores()[:3] == [90, 90, 90] and t.big() == 90; assert p.locator('.iv-aic').count() == 0
    assert len(sent) == 3 and set(sent[0]) == {'mod', 'lesson', 'n', 'asked', 'answer'}; import json
    for x in sent: assert json.load(open(os.path.join(SITE, 'data', x['mod'] + '.json')))[x['lesson']]['iq'][x['n']][1]
    d = p.locator('.iv-a[data-i="0"]'); expect(d).to_contain_text('It can be lost.'); expect(d).to_contain_text('You named <b>the lock</b>.'); expect(d.locator('.prose').last).to_be_visible()
    p.click('[data-ok="0"]'); assert t.scores()[0] == 100; p.click('[data-unok="0"]'); assert t.scores()[0] == 90
    p.fill('#iv-fix0', 'Something else.'); p.click('[data-recheck="0"]'); expect(p.locator('.iv-aic')).to_contain_text('one answer'); assert t.scores()[0] < 90
    fail[0] = 'daily_limit'; p.click('[data-ai]'); expect(p.locator('.iv-ais')).to_contain_text('all AI checks for today'); assert t.scores()[1] == 90; assert p.is_enabled('[data-ai]'); assert not t.err, t.err; t.c.close()

if __name__ == '__main__':
    want = sys.argv[1] if len(sys.argv) > 1 else ''; bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream'])
        for f in TESTS:
            if want not in f.__name__: continue
            try: f(b); print('ok  ', f.__name__, flush=True)
            except Exception as e: bad += 1; tb = traceback.extract_tb(e.__traceback__); ln = [x.lineno for x in tb if x.filename.endswith('interview_ui.py')]; print('FAIL', f.__name__, 'line', ln, type(e).__name__, str(e)[:500].replace('\n', ' '), flush=True)
            for c in b.contexts: c.close()
        b.close()
    print(f'{bad} failed' if bad else 'All passed'); sys.exit(bool(bad))
