// node tools/check_examples.js content/java.md [lesson]     Compiles and runs the code blocks of the Java, Go and Rust lessons.
// The word after the language says what has to happen. ```java run: it runs, and prints the ```out block below it. ok: it compiles.
// fail or "fail E0382": it doesn't compile, with this error. throws X: it ends with X in the error output. parse: only the syntax is
// checked, for code that needs a framework (Java, Go). A block without a word isn't checked. Needs a JDK 21 or later, Go and Cargo.
// Short blocks get a main method and the usual imports. Rust blocks can use the crates of the project in RUST_PROJECT.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'ex-')), env = { ...process.env }; delete env.JAVA_TOOL_OPTIONS; delete env._JAVA_OPTIONS;
const sh = (c, a, o = {}) => { const r = spawnSync(c, a, { encoding: 'utf8', timeout: 180000, env, ...o }); return { ok: r.status === 0, out: r.stdout || '', err: (r.stderr || '') + (r.error ? r.error.message : '') }; };
const JI = ['util', 'util.function', 'util.stream', 'util.concurrent', 'util.concurrent.atomic', 'util.concurrent.locks', 'io', 'math', 'time', 'nio.file'].map(x => `import java.${x}.*;`).join(' ');
const GP = { fmt: 'fmt', errors: 'errors', strings: 'strings', strconv: 'strconv', sort: 'sort', slices: 'slices', maps: 'maps', sync: 'sync', atomic: 'sync/atomic', time: 'time', context: 'context', os: 'os', http: 'net/http', httptest: 'net/http/httptest', json: 'encoding/json', sql: 'database/sql', slog: 'log/slog', log: 'log', io: 'io', bufio: 'bufio', bytes: 'bytes', cmp: 'cmp', runtime: 'runtime', signal: 'os/signal', syscall: 'syscall', testing: 'testing', synctest: 'testing/synctest', heap: 'container/heap', list: 'container/list', utf8: 'unicode/utf8', unsafe: 'unsafe', math: 'math', rand: 'math/rand/v2', iter: 'iter', hex: 'encoding/hex', sha256: 'crypto/sha256', hmac: 'crypto/hmac', reflect: 'reflect', regexp: 'regexp', unique: 'unique', uuid: 'uuid', filepath: 'path/filepath', errgroup: null };
let n = 0;
const lang = {
  java(code, mode) {
    const d = path.join(T, 'j' + n++); fs.mkdirSync(d); const f = path.join(d, 'Main.java');
    const imp = (code.match(/^import .*;$/gm) || []).join(' '); code = code.replace(/^import .*;$/gm, '');
    if (mode === 'parse') { fs.writeFileSync(path.join(d, 'P.java'), PARSER); let r;
      for (const c of [code, `class X {\n${code}\n}`, `class X { void m() {\n${code}\n} }`]) { fs.writeFileSync(f, c); r = sh('java', [path.join(d, 'P.java'), f]); if (r.ok) break; } return r; }
    fs.writeFileSync(f, `${JI} ${imp} public class Main { ${/void main\(/.test(code) ? code : `public static void main(String[] args) throws Exception {\n${code}\n}`} }`);
    const c = sh('javac', ['-nowarn', '-d', d, f]); return mode === 'run' && c.ok ? sh('java', ['-cp', d, 'Main']) : { ...c, compiled: c.ok };
  },
  go(code, mode) {
    const d = path.join(T, 'g' + n++); fs.mkdirSync(d); fs.writeFileSync(d + '/go.mod', 'module x\n\ngo 1.27\n');
    if (!/^package /m.test(code)) { const body = code.replace(/\/\/.*$/gm, '').replace(/"(\\.|[^"\\\n])*"/g, '""'), use = Object.keys(GP).filter(p => GP[p] && new RegExp(`(^|[^\\w.])${p}\\.[A-Z]`).test(body));
      if (!/^func main\(\)/m.test(code)) code = /^(func|type) /m.test(code) && mode !== 'run' ? code + (mode === 'test' ? '' : '\nfunc main() {}') : `func main() {\n${code}\n}`;
      code = `package main\nimport (${use.map(p => JSON.stringify(GP[p])).join(';')})\n${code}`; }
    const f = d + (mode === 'test' ? '/main_test.go' : '/main.go'); fs.writeFileSync(f, code + '\n');
    if (mode === 'parse') return sh('gofmt', ['-l', f]);
    if (mode === 'test') return sh('go', ['test', './...'], { cwd: d });
    const c = sh('go', ['build', '-o', d + '/x', '.'], { cwd: d }); return mode === 'run' && c.ok ? sh(d + '/x', []) : { ...c, compiled: c.ok };
  },
  rust(code, mode) {
    if (!/^(async )?fn main\(/m.test(code)) code = mode === 'run' || mode === 'fail' ? `fn main() {\n${code}\n}` : code + '\nfn main() {}'; code = '#![allow(unused, dead_code)]\n' + code;
    const P = process.env.RUST_PROJECT;
    if (P) { const f = P + '/src/main.rs'; fs.writeFileSync(f, code); const c = sh('cargo', [mode === 'test' ? 'test' : mode === 'run' ? 'build' : 'check', '--offline', '-q'], { cwd: P }); if (mode !== 'run' || !c.ok) return { ...c, compiled: c.ok }; return sh(P + '/target/debug/' + path.basename(P), [], { timeout: 10000 }); }
    const f = path.join(T, 'r' + n++); fs.writeFileSync(f + '.rs', code); const c = sh('rustc', ['--edition', '2024', ...(mode === 'test' ? ['--test'] : []), '-o', f, f + '.rs']); return /run|test/.test(mode) && c.ok ? sh(f, []) : { ...c, compiled: c.ok };
  } };
const PARSER = `import javax.tools.*;import java.nio.file.*;import java.util.*;public class P{public static void main(String[] a)throws Exception{var c=ToolProvider.getSystemJavaCompiler();var ds=new DiagnosticCollector<JavaFileObject>();var m=c.getStandardFileManager(ds,null,null);var t=(com.sun.source.util.JavacTask)c.getTask(null,m,ds,List.of("-proc:none"),null,m.getJavaFileObjects(Path.of(a[0])));t.parse();for(var d:ds.getDiagnostics())System.err.println(d);System.exit(ds.getDiagnostics().stream().anyMatch(d->d.getKind()==Diagnostic.Kind.ERROR)?1:0);}}`;
let les = '', bad = 0, good = 0, free = 0; const [, , file, only] = process.argv, L = fs.readFileSync(file, 'utf8').split('\n');
for (let i = 0; i < L.length; i++) {
  if (L[i].startsWith('@@ ')) les = L[i].slice(3).split(' | ')[0];
  const m = /^```(java|go|rust)(?: (.*))?$/.exec(L[i]); if (!m || only && only !== les) { if (L[i].startsWith('```')) while (++i < L.length && L[i] !== '```'); continue; }
  const at = i + 1, c = []; while (L[++i] !== '```') c.push(L[i]); if (!m[2]) { free++; continue; }
  let want = null; if (L[i + 1] === '```out') { i++; want = []; while (L[++i] !== '```') want.push(L[i]); }
  const [mode, ...rest] = m[2].split(' '), arg = rest.join(' '), r = lang[m[1]](c.join('\n'), mode === 'throws' ? 'run' : mode), t = s => s.split('\n').map(x => x.trimEnd()).join('\n').trim();
  const no = mode === 'fail' ? (r.compiled !== false ? 'it compiles' : arg && !r.err.includes(arg) ? 'another error: ' + r.err.slice(0, 500) : '') : mode === 'throws' ? (r.ok || !r.err.includes(arg) ? 'expected ' + arg + ', got ' + r.err.slice(0, 300) : '')
    : !r.ok ? (r.err || r.out).slice(0, 900) : mode === 'run' && want === null ? 'no ```out block. It prints:\n' + r.out : want && t(r.out) !== t(want.join('\n')) ? 'prints\n' + r.out : mode === 'parse' && m[1] === 'go' && r.err ? r.err : '';
  if (no) { bad++; console.log(`${file}:${at} ${les}: ${no}\n`); } else good++;
}
fs.rmSync(T, { recursive: true, force: true }); console.log(`${file}: ${good} checked, ${bad} wrong, ${free} not checked`); process.exit(bad ? 1 : 0);
