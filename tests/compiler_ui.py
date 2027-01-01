"""Runs the online compiler and the problem editor in Chromium against _site/.
  bash build.sh && node gh_build.js && python3 tests/compiler_ui.py [part of a test's name]
Python, TypeScript and SQLite come from jsDelivr. Without that network: npm install --prefix DIR pyodide@314 typescript@6.0.3 sql.js@1.17.0
and set RUNTIMES=DIR/node_modules."""
import http.server, os, re, sys, threading, traceback
from functools import partial
from playwright.sync_api import sync_playwright, expect
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '_site'); NM = os.environ.get('RUNTIMES')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_port}/'; TESTS = []
def test(f): TESTS.append(f); return f
def cdn(r):
    u = r.request.url; p = os.path.join(NM, 'pyodide', u.split('/full/')[1]) if '/pyodide/' in u else os.path.join(NM, re.sub(r'^.*/npm/([^@/]+)@[^/]+/', r'\1/', u))
    if not os.path.exists(p): return r.fulfill(status=404)
    r.fulfill(body=open(p, 'rb').read(), content_type='application/wasm' if p.endswith('.wasm') else 'text/javascript' if p.endswith(('.js', '.mjs')) else 'application/octet-stream', headers={'access-control-allow-origin': '*'})
class T:
    def __init__(s, b, path='practice/', w=1280, h=800, **k):
        s.c = b.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'], reduced_motion='reduce', **k); s.c.route(re.compile('googletag|google-anal'), lambda r: r.abort())
        if NM: s.c.route(re.compile('cdn.jsdelivr'), cdn)
        s.p = s.c.new_page(); s.err = []; s.p.on('pageerror', lambda e: s.err.append(str(e))); s.p.goto(B + path); s.ta = s.p.locator('.ce textarea'); s.ta.wait_for()
    def lang(s, l): s.p.click(f'[data-lang={l}]')
    def run(s, code=None, inp=None):
        if code is not None: s.ta.fill(code)
        if inp is not None: s.p.fill('#ide-in', inp)
        s.p.click('[data-a=run]'); s.p.wait_for_function("document.querySelector('[data-a=run]').textContent==='Run'", timeout=90000); return s.p.inner_text('.pg-log')
    def sum(s): return s.p.inner_text('.cx-sum')
    def marks(s): return [int(x) for x in s.p.locator('.ce-n b').all_inner_texts()]
    def end(s): assert not s.err, s.err; s.c.close()
@test
def javascript(b):
    t = T(b); assert 'sorted: [1, 3, 5, 8]' in t.run(); assert t.sum().startswith('Finished in'); assert not t.marks()
    o = t.run('const a = 1;\nfunction f() {\n  return missing.x;\n}\nf();'); assert 'missing is not defined' in o and 'at line 3' in o; assert t.sum() == 'Error' and t.marks() == [3]
    t.ta.press('End'); t.ta.type(' '); assert t.marks() == [], 'the mark goes when the code changes'
    o = t.run('let x = 1;\nlet y = ;\n'); assert 'SyntaxError' in o and t.marks() == [2], (o, t.marks()); assert 'at line 1' in t.run('const a = {'), 'an unfinished block'
    t.run('setTimeout(() => {\n  null.x;\n}, 10);'); assert t.marks() == [2] and t.sum() == 'Error'
    t.run('\nPromise.reject(new Error("no"));'); assert t.marks() == [2]
    assert 'no web page' in t.run('document.title'); assert '4\n' in t.run('console.log(await Promise.resolve(4))')
    o = t.run("console.table([{a: 1, b: 'x'}, {a: 22}]);console.group('g');console.log('in');console.groupEnd();console.log('out');console.count();console.assert(false, 'why')"); assert re.search(r'\s+│ a\s+│ b', o) and '\n  in\nout' in o and 'default: 1' in o and 'Assertion failed: why' in o, o
    t.ta.fill('while (true) {}'); t.p.click('[data-a=run]'); t.p.wait_for_timeout(300); t.p.click('[data-a=run]'); expect(t.p.locator('.cx-sum')).to_have_text('Stopped'); t.end()
@test
def javascript_input(b):
    t = T(b); assert t.p.is_hidden('.ide-in'); code = "const n = prompt('Name?');\nconsole.log('hi', n, prompt());"; t.ta.fill(code); assert t.p.is_visible('.ide-in')
    assert 'Name? Asha\n30\nhi Asha 30' in t.run(code, 'Asha\n30'); o = t.run(code, 'Asha'); assert 'hi Asha null' in o and 'asked for more input' in o
    t.p.reload(); t.ta.wait_for(); assert t.p.input_value('#ide-in') == 'Asha' and t.ta.input_value() == code; t.lang('sql'); assert t.p.is_hidden('.ide-in'); t.end()
@test
def typescript(b):
    t = T(b); t.lang('ts'); assert t.run().strip() == 'Asha'; o = t.run('interface A {\n  x: number;\n}\n\nconst a: A = { x: "1" };\nconsole.log(a.x);'); assert 'Type error, line 5' in o and t.marks() == [5] and t.sum() == 'Type error', (o, t.marks())
    t.run('interface A {\n  x: number;\n}\ntype B = A;\n\nfunction f(a: A) {\n  throw new Error("boom " + a.x);\n}\nf({ x: 1 });'); assert t.marks() == [7], t.marks()
    for i in range(1, 3): t.p.select_option('.ide-ex select', str(i)); t.run(); assert t.sum().startswith('Finished'), t.p.inner_text('.pg-log')
    t.end()
@test
def python(b):
    t = T(b); t.lang('py'); assert "[('the', 3), ('and', 2)]" in t.run(); o = t.run('name = input("Name? ")\nn = int(input())\nprint("hi", name, n + 1)', 'Asha\n30'); assert 'Name? Asha\n30\nhi Asha 31' in o, o
    o = t.run('a = input("A? ")\nb = input("B? ")\nprint(a + b)', 'x\ny'); assert o.startswith('A? x\nB? y\nxy'), o
    o = t.run('a = input()\nb = input()', 'one'); assert '<exec>' not in o, o; assert 'EOFError' in o and 'asked for more input' in o and t.marks() == [2], o
    o = t.run('def f():\n    return 1 / 0\n\nf()'); assert 'ZeroDivisionError' in o and t.marks() == [2] and t.sum() == 'Error'; t.run('x = 1\nif x\n    pass'); assert t.marks() == [2]
    assert t.run('print("a", end="")\nprint("b")').strip() == 'ab'; assert t.run('import sys\nprint(sum(int(l) for l in sys.stdin))', '1\n2\n3').strip().endswith('6')
    for i in range(1, 4): t.p.select_option('.ide-ex select', str(i)); t.run(); assert t.sum().startswith('Finished'), t.p.inner_text('.pg-log')
    t.end()
@test
def sql(b):
    t = T(b, 'practice/?lang=sql'); assert t.p.is_visible('.ide-db'); t.run(); assert t.p.locator('.cx-t').count() == 1; o = t.run('SELECT *\nFROM nowhere;'); assert 'no such table' in o and t.marks() == [2]
    t.run('select 1;\nselect 2;'); assert t.p.locator('.cx-t').count() == 2; t.p.click('[data-table=employees]'); t.p.wait_for_function("document.querySelector('.cx-t tbody tr+tr')")
    for i in range(1, 3): t.p.select_option('.ide-ex select', str(i)); t.run(); assert t.sum().startswith('Finished') and t.p.locator('.cx-t').count() == 1
    t.p.click('[data-a=cout]'); assert 'title\tprice' in t.p.evaluate('navigator.clipboard.readText()'); t.end()
@test
def editing(b):
    t = T(b); ta = t.ta; k = t.p.keyboard; v = lambda: ta.input_value(); ta.fill(''); ta.click()
    k.type('hello'); k.press('Tab'); k.type('x'); assert v() == 'hello  x'; k.press('Control+z'); k.press('Control+z'); assert 'hello'.startswith(v().strip()) and 'sorted' not in v(), repr(v())
    ta.fill(''); k.type('if (a) {'); k.press('Enter'); k.type('b();'); k.press('Enter'); k.type('}'); assert v() == 'if (a) {\n  b();\n}', repr(v())
    k.press('Control+a'); k.press('Tab'); assert v() == '  if (a) {\n    b();\n  }'; k.press('Shift+Tab'); assert v() == 'if (a) {\n  b();\n}'; k.press('Control+/'); assert v() == '// if (a) {\n  // b();\n// }'; k.press('Control+/'); assert v() == 'if (a) {\n  b();\n}'
    ta.fill('{}'); k.press('End'); k.press('ArrowLeft'); k.press('Enter'); assert v() == '{\n  \n}'
    k.press('Escape'); k.press('Tab'); assert t.p.evaluate("document.activeElement.tagName!=='TEXTAREA'||document.activeElement.id==='ide-in'"), 'Escape and Tab leave the editor'
    ta.fill('my own code'); t.p.click('[data-a=reset]'); assert 'sorted' in v(); t.p.click('.ide-back button'); assert v() == 'my own code'
    t.p.select_option('.ide-ex select', '1'); assert '1: sync' in v(); ta.focus(); k.press('Control+z'); assert v() == 'my own code', repr(v()[:40])
    t.p.click('[data-a=copy]'); assert t.p.evaluate('navigator.clipboard.readText()') == 'my own code'
    with t.p.expect_download() as d: t.p.click('[data-a=save]')
    assert d.value.suggested_filename == 'main.js'; t.end()
@test
def colours_match_the_text(b):
    t = T(b)
    for l, code in {'js': "const r = /[/'\"]/g.test(`a ${b} \n`); // it's <b>\nx = a / b / c; /* open", 'py': 'f"""a\n# no"""  # it\'s\n@dec\ndef f(x): return \'open', 'sql': "SELECT 'it''s' -- <x>\nFROM \"a b\"", 'ts': 'type A<T> = T extends "x" ? 1 : never;\n\n'}.items():
        t.lang(l); t.ta.fill(code); assert t.p.evaluate("document.querySelector('.ce-h code').textContent") == code + '\n', l
        a = t.p.evaluate("(()=>{const a=getComputedStyle(document.querySelector('.ce textarea')),b=getComputedStyle(document.querySelector('.ce-h'));return ['fontSize','lineHeight','fontFamily','paddingTop','paddingLeft','letterSpacing','tabSize'].map(k=>[k,a[k],b[k]]).filter(x=>x[1]!==x[2])})()"); assert not a, a
    t.lang('js'); t.ta.fill("const r = /[/'\"]/g; const s = 1;"); assert 'const' in t.p.locator('.ce-h .k').all_inner_texts()[1:]
    t.ta.fill('\n'.join('line%d();' % i + 'x' * 200 for i in range(200))); t.ta.evaluate('e=>{e.scrollTop=900;e.scrollLeft=120}'); t.p.wait_for_timeout(100); assert 'translate(-120px, -900px)' in t.p.locator('.ce-h code').get_attribute('style'); assert '-900px' in t.p.locator('.ce-n div').get_attribute('style'); t.end()
@test
def fits_every_screen(b):
    for w, h in ((360, 700), (390, 844), (768, 1024), (901, 700), (1024, 768), (1280, 720), (1440, 900), (1920, 1080)):
        t = T(b, w=w, h=h); t.ta.fill('prompt()'); assert t.p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, w
        r = t.p.locator('.ce').bounding_box(); assert r['height'] > 150, (w, r); assert t.p.locator('[data-a=run]').bounding_box()['y'] < h, w
        if w > 1000: b1, b2 = t.p.locator('.pg-ed').bounding_box(), t.p.locator('.pg-out').bounding_box(); assert b2['y'] + b2['height'] <= h + 1 and abs(b1['height'] - b2['height']) < 2, (w, h, b1, b2)
        if w == 390: assert len({round(x.bounding_box()['y']) for x in t.p.locator('.ide-tools .btn:visible').all()}) == 1, 'the buttons fit in one row'
        t.end()
@test
def problem_pages_use_the_same_editor(b):
    t = T(b, 'practice-two-sum/' if os.path.exists(os.path.join(SITE, 'practice-two-sum')) else re.search(r'href="[./]*(practice-js-two-sum|[\w-]*two-sum)/"', open(os.path.join(SITE, 'practice-problems/index.html')).read())[1] + '/')
    start = t.ta.input_value(); assert t.p.locator('.ce-n span').count() == len(start.split('\n')); t.ta.fill('function nope() {}'); t.p.click('[data-a=run]'); t.p.wait_for_function("document.querySelector('[data-a=run]').textContent==='Run'"); t.p.click('[data-a=reset]'); assert t.ta.input_value() == start; t.ta.focus(); t.p.keyboard.press('Control+z'); assert t.ta.input_value() == 'function nope() {}'
    t.p.locator('.ce').scroll_into_view_if_needed(); assert t.p.locator('.ce').bounding_box()['height'] > 200; t.end()
@test
def several_solutions(b):
    t = T(b, 'practice-js-two-sum/'); p = t.p; done = lambda: p.wait_for_function("document.querySelector('[data-a=submit]').textContent==='Submit'", timeout=60000)
    p.click('.cx-sol summary'); assert p.is_visible('.cx-lock') and p.is_hidden('.cx-ways'); t.ta.fill('function twoSum() { return [9, 9]; }'); p.click('[data-a=submit]'); done()
    assert p.is_visible('.cx-ways') and p.locator('.cx-ways tbody tr').count() == 3 and p.locator('.cx-way').count() == 3; assert p.locator('.cx-way[open]').count() == 1 and 'Hash map' in p.inner_text('.cx-way[open] summary')
    assert p.is_hidden('.cx-way[open] [data-sl=py]'); p.click('.cx-way[open] [data-way]'); assert 'new Map()' in t.ta.input_value(); p.click('[data-a=submit]'); done(); assert 'All 5 tests passed' in t.sum(), t.sum()
    t.ta.focus(); p.keyboard.press('Control+z'); assert '[9, 9]' in t.ta.input_value()
    p.click('.cx-l [data-l=py]'); assert p.is_visible('.cx-way[open] [data-sl=py]') and p.is_hidden('.cx-way[open] [data-sl=js]'); p.click('.cx-way >> nth=1'); p.click('.cx-way >> nth=1 >> [data-way]'); assert 'sorted(range' in t.ta.input_value(); p.click('[data-a=submit]'); done(); assert 'All 5 tests passed' in t.sum(), t.sum(); t.end()
    t = T(b, 'practice-js-two-sum/', w=360); assert t.p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0; t.p.click('[data-a=submit]'); t.p.wait_for_timeout(1500); t.p.click('.cx-sol summary'); assert t.p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0; t.end()
@test
def java(b):
    t = T(b); t.lang('java'); assert t.run().strip().endswith('{and=2, bird=1, cat=1, dog=1, the=3}'), t.p.inner_text('.pg-log')
    for i, want in ((1, 'is 100'), (2, 'Average: 96.25'), (3, '12.0'), (4, '2000')): t.p.select_option('.ide-ex select', str(i)); o = t.run(); assert o.strip().endswith(want) and t.sum().startswith('Finished'), o
    M = lambda c, more='': 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) throws Exception {\n' + c + '\n  }\n' + more + '}'
    o = t.run(M('int x = "a";\nfoo();')); assert 'Line 4: incompatible types' in o and t.marks() == [4, 5] and t.sum() == 'Error', o
    o = t.run(M('String s = null;\nSystem.out.println("before");\ns.length();')); assert 'before' in o and 'Exception in thread "main" java.lang.NullPointerException' in o and t.sum() == 'Error'
    assert 'no main method' in t.run('System.out.println(1);'); assert 'StackOverflowError' in t.run(M('f(1);', 'static int f(int n) { return f(n + 1) + 1; }')); assert 'Thread pools' in t.run('import java.util.concurrent.*;\n' + M('Executors.newFixedThreadPool(2);'))
    assert 'never happens' in t.run(M('Object o = new Object();\nsynchronized (o) { o.wait(); }')); o = t.run(M('new Thread(() -> { try { Thread.sleep(200); } catch (Exception e) {} System.out.println("late"); }).start();\nSystem.out.println("main");')); assert o.strip() == 'main\nlate', o
    assert 'नमस्ते 😀' in t.run(M('System.out.println("नमस्ते 😀");')); assert 'pkg' in t.run('package com.demo;\n' + M('System.out.println("pkg");')); assert 'rest is hidden' in t.run(M('for (int i = 0; i < 99999; i++) System.out.println(i);'))
    t.ta.fill(M('while (true) {}')); t.p.click('[data-a=run]'); t.p.wait_for_timeout(1000); t.p.click('[data-a=run]'); expect(t.p.locator('.cx-sum')).to_have_text('Stopped'); assert '5' in t.run(M('System.out.println(5);')); t.end()
@test
def java_input(b):
    t = T(b); t.lang('java'); assert t.p.is_hidden('.ide-in'); M = lambda c: 'import java.util.*;\nimport java.io.*;\nclass App {\n  public static void main(String[] args) throws IOException {\n' + c + '\n  }\n}'
    o = t.run(M('Scanner in = new Scanner(System.in);\nString n = in.nextLine();\nint a = in.nextInt();\ndouble d = in.nextDouble();\nSystem.out.println(n + " " + (a + d));\nwhile (in.hasNextInt()) System.out.print(in.nextInt() + ";");'), 'Asha Rao\n4 2.5\n7 8'); assert o.strip() == 'Asha Rao 6.5\n7;8;', o
    o = t.run(M('BufferedReader r = new BufferedReader(new InputStreamReader(System.in));\nString l; int n = 0;\nwhile ((l = r.readLine()) != null) n += Integer.parseInt(l);\nSystem.out.println(n);'), '1\n2\n3'); assert o.strip() == '6', o
    o = t.run(M('Scanner in = new Scanner(System.in);\nin.nextInt();\nin.nextInt();'), '1'); assert 'asked for more input' in o and 'NoSuchElementException' in o, o; t.end()
@test
def java_problems(b):
    t = T(b, 'practice-js-two-sum/'); p = t.p; done = lambda: p.wait_for_function("document.querySelector('[data-a=submit]').textContent==='Submit'&&!document.querySelector('[data-a=submit]').disabled", timeout=90000); sub = lambda c: (t.ta.fill(c), p.click('[data-a=submit]'), done())
    p.click('.cx-l [data-l=java]'); start = t.ta.input_value(); assert 'int[] twoSum(int[] nums, int target)' in start; p.click('[data-a=run]'); done(); assert '0 of 2 examples' in t.sum()
    sub(start.replace('return null;', 'return 1;')); assert 'Line 4: incompatible types' in p.inner_text('.pg-log') and t.marks() == [4] and '0 of' in t.sum()
    sub(start.replace('twoSum', 'other')); assert 'Keep the names and the types' in p.inner_text('.pg-log'); sub('class Nope {}'); assert 'class named Solution' in p.inner_text('.pg-log')
    sub('class Solution {\n  int[] twoSum(int[] nums, int target) { return nums[9] > 0 ? nums : null; }\n}'); assert 'IndexOutOfBounds' in p.inner_text('.cx-res')
    sub('class Solution {\n  int[] twoSum(int[] a, int t) { while (true) { a[0]++; } }\n}'); assert 'Took too long' in p.inner_text('.cx-res') and 'too long' in p.inner_text('.pg-log')
    p.evaluate("document.querySelector('.cx-sol').open=true"); assert p.is_visible('.cx-way[open] [data-sl=java]') and p.is_hidden('.cx-way[open] [data-sl=js]'); p.click('.cx-way[open] [data-way]'); assert 'class Solution' in t.ta.input_value() and 'HashMap' in t.ta.input_value()
    p.click('[data-a=submit]'); done(); assert t.sum().startswith('All 7'), t.sum(); p.reload(); t.ta.wait_for(); assert 'HashMap' in t.ta.input_value(), 'the language and the code are kept'; t.end()
@test
def java_solutions(b):
    """Every Java solution, in the browser, against every test, the large ones too."""
    import glob, html
    t = T(b, 'practice-js-two-sum/'); n = total = 0
    for f in sorted(glob.glob(os.path.join(SITE, 'practice-*/index.html'))):
        if 'data-sl="java"' not in open(f).read(): continue
        p = t.p; p.goto(B + os.path.basename(os.path.dirname(f)) + '/'); p.click('.cx-l [data-l=java]'); p.evaluate("document.querySelector('.cx-sol').open=true"); p.evaluate("document.querySelector('.cx-way[open] [data-way]').click()"); p.click('[data-a=submit]')
        p.wait_for_function("document.querySelector('[data-a=submit]').textContent==='Submit'", timeout=60000); m = re.match(r'All (\d+) tests', t.sum()); assert m, (f, t.sum(), p.inner_text('.cx-res'), p.inner_text('.pg-log')); n += 1; total += int(m[1])
    print(f'     {n} solutions, {total} tests'); assert n == 79; t.end()
@test
def java_lessons(b):
    """Edit and run prints what the lesson says."""
    import glob
    c = b.new_context(); c.route(re.compile('googletag|google-anal|cdnjs'), lambda r: r.abort()); p = c.new_page(); n = 0; clean = lambda s: '\n'.join(l.rstrip() for l in s.strip().split('\n'))
    for d in sorted(glob.glob(os.path.join(SITE, 'jv-*'))):
        if 'data-jv' not in open(os.path.join(d, 'index.html')).read(): continue
        p.goto(B + os.path.basename(d) + '/'); p.locator('.jv-b').first.wait_for()
        for _ in range(p.locator('.jv-b').count()): p.locator('.jv-b').first.click(); p.wait_for_function("[...document.querySelectorAll('.jv-run [data-a=run]')].every(b=>b.textContent==='Run')", timeout=60000)
        for got, want in p.evaluate("[...document.querySelectorAll('.jv-run')].map(x=>[x.querySelector('.pg-log').textContent,x.nextElementSibling.querySelector('code').textContent])"): n += 1; assert clean(got) == clean(want), (d, got, want)
    print(f'     {n} examples'); assert n >= 30; c.close()
@test
def long_lists_in_python(b):
    # Freeing a very long list used to crash Python in the browser, and right answers got 0 of 9.
    for path, way in (('practice-dsa-linked-list-cycle/', 1), ('practice-dsa-merge-two-lists/', 1), ('practice-dsa-remove-nth-from-end/', 2)):
        t = T(b, path); p = t.p; p.click('.cx-l [data-l=py]'); p.evaluate("document.querySelector('.cx-sol').open=true")
        for _ in range(2):
            p.evaluate(f"document.querySelector('[data-way=\"{way}\"]').click()"); p.click('[data-a=submit]'); p.wait_for_function("document.querySelector('[data-a=submit]').textContent==='Submit'", timeout=60000); assert t.sum().startswith('All'), (path, t.sum(), p.inner_text('.pg-log'))
        t.end()

if __name__ == '__main__':
    want = sys.argv[1] if len(sys.argv) > 1 else ''; bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for f in TESTS:
            if want not in f.__name__: continue
            try: f(b); print('ok  ', f.__name__, flush=True)
            except Exception as e: bad += 1; tb = traceback.extract_tb(e.__traceback__); print('FAIL', f.__name__, 'line', [x.lineno for x in tb if x.filename.endswith('compiler_ui.py')], type(e).__name__, str(e)[:600], flush=True)
            for c in b.contexts: c.close()
        b.close()
    print(f'{bad} failed' if bad else 'All passed'); sys.exit(bool(bad))
