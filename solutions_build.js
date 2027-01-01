// content/solutions.md -> solutions.js: more ways to solve the DSA problems, with their time and space. The format is described in that file.
const fs = require('fs'), path = require('path');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const out = {}; let id = '', cur = null, code = null;
for (const [n, l] of fs.readFileSync(path.join(__dirname, 'content/solutions.md'), 'utf8').replace(/^<!--[\s\S]*?-->\n/, '').split('\n').entries()) {
  const fail = m => { throw new Error(`solutions.md, ${id}, entry ${n}: ${m}`); };
  if (code !== null) { if (l === '```') { cur[code] = cur[code].join('\n') + '\n'; code = null; } else cur[code].push(l); continue; }
  if (l.startsWith('## ')) { id = l.slice(3).trim(); if (out[id]) fail('appears twice'); out[id] = []; cur = null; }
  else if (/^[=+] /.test(l)) { const [name, t, s, flag] = l.slice(2).split(' | ').map(x => x.trim()); if (!t || !s) fail('needs a name, time and space'); if (flag && !/^(slow|deep|rule)(-(js|py))?$/.test(flag)) fail('unknown flag ' + flag);
    cur = { n: name.replace(/^\*/, ''), t, s, ...(name[0] === '*' && { best: 1 }), ...(l[0] === '=' && { main: 1 }), ...(flag && { f: flag }) }; out[id].push(cur); }
  else if (/^```(js|py)$/.test(l)) { if (!cur || cur.main) fail('code belongs to a + entry'); code = l.slice(3); cur[code] = []; }
  else if (l.trim()) { if (!cur || cur.main || cur.w) fail('unexpected text: ' + l.slice(0, 40)); cur.w = inline(l); }
}
for (const [id, w] of Object.entries(out)) {
  if (w.filter(x => x.main).length !== 1) throw new Error('solutions.md: ' + id + ' needs one = entry');
  for (const x of w) if (!x.main && !(x.js && x.py && x.w)) throw new Error(`solutions.md: ${id}, ${x.n}: needs a text, js and py`);
  if (!w.some(x => x.best)) w.find(x => x.main).best = 1;
}
// One Java version of the recommended solution for each problem. tools/check_java.js runs them, and the editor runs Java for these problems.
const java = {}; fs.readFileSync(path.join(__dirname, 'content/solutions-java.md'), 'utf8').replace(/^<!--[\s\S]*?-->\n/, '').split(/^## /m).slice(1).forEach(b => { const i = b.indexOf('\n'), k = b.slice(0, i).trim(); if (!out[k] || java[k]) throw new Error('solutions-java.md: unknown or repeated ' + k); java[k] = b.slice(i + 1).trimEnd() + '\n'; });
fs.writeFileSync(path.join(__dirname, 'solutions.js'), '// Made from content/solutions.md by solutions_build.js.\nconst PR_WAYS=' + JSON.stringify(out) + ';\nconst PR_JAVA=' + JSON.stringify(java) + ';\nPROBS.forEach(p=>{if(PR_WAYS[p.id])p.ways=PR_WAYS[p.id];if(PR_JAVA[p.id]){p.java=PR_JAVA[p.id];p.jv=1;}});\n');
