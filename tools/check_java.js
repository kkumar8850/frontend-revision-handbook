// node tools/check_java.js      Compiles the Java solutions of content/solutions-java.md and runs the test cases of problems.js. Needs a JDK 21 or later.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const D = path.join(__dirname, '..') + '/', T = fs.mkdtempSync(path.join(os.tmpdir(), 'jv-')), env = { ...process.env }; delete env.JAVA_TOOL_OPTIONS; delete env._JAVA_OPTIONS;
const hook = 'const prCases=(fn,py,cases,cmp,more,io)=>{', src = fs.readFileSync(D + 'problems.js', 'utf8'); if (!src.includes(hook)) throw new Error('prCases has changed');
const { PROBS, REC } = new Function(src.replace(hook, 'const REC=[];' + hook + 'REC.push({fn,py,cases,cmp,io});') + '\nreturn {PROBS,REC};')();
const sols = {}; fs.readFileSync(D + 'content/solutions-java.md', 'utf8').replace(/^<!--[\s\S]*?-->\n/, '').split(/^## /m).slice(1).forEach(b => { const i = b.indexOf('\n'); sols[b.slice(0, i).trim()] = b.slice(i + 1).trimEnd(); });
const dsa = PROBS.filter(p => /^dsa/.test(p.g)), bad = []; let lines = [], calls = 0;
fs.mkdirSync(T + '/c'); const files = [];
const put = (f, s) => { fs.mkdirSync(path.dirname(T + '/' + f), { recursive: true }); fs.writeFileSync(T + '/' + f, s); files.push(T + '/' + f); };
put('h/ListNode.java', 'package h; public class ListNode { public int val; public ListNode next; public ListNode(int v) { val = v; } }');
put('h/TreeNode.java', 'package h; public class TreeNode { public int val; public TreeNode left, right; public TreeNode(int v) { val = v; } }');
put('h/Run.java', fs.readFileSync(__dirname + '/JavaRun.java', 'utf8'));
for (const p of dsa) {
  const code = sols[p.id], names = [p.fn, p.alt.fn], rec = REC.find(r => names.includes(r.fn) && names.includes(r.py)) || REC.find(r => names.includes(r.fn)); if (!code) { bad.push(p.id + ': no Java solution'); continue; }
  const pkg = 'p_' + p.id.replace(/-/g, '_'), cls = /^class (\w+)/.exec(code), name = cls ? cls[1] : 'Solution';
  put(`${pkg}/${name}.java`, `package ${pkg}; import h.*; import java.util.*; import java.util.stream.*;\n${cls ? code : 'class Solution {\n' + code + '\n}'}\n`);
  const enc = v => JSON.stringify(p.id === 'lru-cache' ? JSON.parse(JSON.stringify(v), (k, x) => typeof x === 'string' && x.length === 1 ? x.charCodeAt(0) : x) : v);
  for (const c of rec.cases) { if (cls) { lines.push(['class', pkg + '.' + name, p.id, enc([c[2], c[3].map(([m, a, ...e]) => [m, a, ...e])])].join('\t')); calls++; } else for (let k = 2; k < c.length; k += 2) { lines.push([rec.cmp || 'eq', pkg + '.Solution', p.id, enc([c[k], c[k + 1], rec.io || {}])].join('\t')); calls++; } }
}
for (const id in sols) if (!dsa.some(p => p.id === id)) bad.push(id + ': unknown problem');
const c = spawnSync('javac', ['-nowarn', '-d', T + '/c', ...files], { encoding: 'utf8', env }); if (c.status) { console.log(c.stderr.slice(0, 4000)); process.exit(1); }
fs.writeFileSync(T + '/cases.tsv', lines.join('\n')); const r = spawnSync('java', ['-cp', T + '/c', 'h.Run', T + '/cases.tsv'], { encoding: 'utf8', env, timeout: 120000 });
bad.push(...r.stdout.split('\n').filter(l => l && !l.startsWith('ok '))); if (r.status) bad.push(r.stderr.slice(0, 2000));
fs.rmSync(T, { recursive: true, force: true }); console.log(bad.join('\n')); console.log(`${Object.keys(sols).length} Java solutions, ${calls} cases, ${bad.length} wrong`); process.exit(bad.length ? 1 : 0);
