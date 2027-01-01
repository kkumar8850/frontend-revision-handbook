// Turns content/*.md into ext_new.js (lesson data). Format: see README, "Adding a lesson".
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'content');
const SECTS = new Set(['why', 'model', 'body', 'pit', 'iq', 'take', 'check', 'cards', 'play', 'playhtml', 'playcss', 'py']);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => s.split(/(`[^`]+`)/).map(p => p.length > 2 && p[0] === '`' && p.endsWith('`') ? `<code>${esc(p.slice(1, -1))}</code>` : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
const plain = s => s.replace(/`/g, '').trim();
const cells = r => { const out = ['']; let code = false; for (const c of r.trim().replace(/^\||\|$/g, '')) { if (c === '`') code = !code; if (c === '|' && !code) out.push(''); else out[out.length - 1] += c; } return out.map(x => x.trim()); };

function md(lines) {
  const o = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const c = []; i++; while (!lines[i].startsWith('```')) c.push(lines[i++]); i++;
      // data-jv: a Java example that also runs in the browser, which has no thread pools (java_run.js adds the button).
      const cls = l === '```out' ? ' class="out"' : l === '```java run' && !/Executor|CompletableFuture/.test(c.join()) ? ' data-jv' : '';
       o.push(`<pre${cls}><code>${esc(c.join('\n'))}</code></pre>`); continue; }
    if (l.startsWith('### ')) { o.push(`<h3>${inline(l.slice(4))}</h3>`); i++; continue; }
    if (l.startsWith('|')) { const r = []; while (i < lines.length && lines[i].startsWith('|')) r.push(cells(lines[i++])); o.push(`<div class="tbl"><table><thead><tr>${r[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${r.slice(2).map(x => `<tr>${x.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    const li = /^(-|\d+\.) /;
    if (li.test(l)) { const t = l[0] === '-' ? 'ul' : 'ol', it = []; while (i < lines.length && li.test(lines[i])) it.push(lines[i++].replace(li, '')); o.push(`<${t}>${it.map(x => `<li>${inline(x)}</li>`).join('')}</${t}>`); continue; }
    if (l.startsWith('> ')) { o.push(`<blockquote>${inline(l.slice(2))}</blockquote>`); i++; continue; }
    if (l.startsWith('?> ')) { o.push(`<details class="ans"><summary>Show the answer</summary><p>${inline(l.slice(3))}</p></details>`); i++; continue; }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(```|### |\||- |\d+\. |> )/.test(lines[i])) p.push(lines[i++]);
    o.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return o.join('\n');
}
const two = (l, w) => { const i = l.indexOf(' :: '); if (i < 0) throw new Error(`${w}: missing " :: " in: ${l}`); return [l.slice(0, i).trim(), l.slice(i + 4).trim()]; };
function question(l, w) {
  const [a, e] = two(l, w), [q, ...o] = a.split(' || ').map(s => s.trim()), c = o.findIndex(x => x[0] === '*');
  if (o.length < 2 || c < 0 || o.filter(x => x[0] === '*').length !== 1) throw new Error(`${w}: needs one *correct option: ${l}`);
  // A question can start with code: ```line 1\nline 2``` What does it print?
  const m = /^```(.+?)```\s*(.+)$/.exec(q);
  return { ...(m && { c: m[1].replace(/\\n/g, '\n') }), q: plain(m ? m[2] : q), o: o.map(x => plain(x.replace(/^\*/, ''))), a: c, e: plain(e) };
}
function lessons(file) {
  const out = []; let cur = null, sec = null, fence = false;
  for (const l of fs.readFileSync(path.join(DIR, file), 'utf8').split('\n')) {
    if (!fence && l.startsWith('@@ ')) { const [id, h, ...r] = l.slice(3).split(' | '); cur = { id: id.trim(), h: h.trim(), s: {} }; r.forEach(x => { const [k, v] = x.split('='); cur[k.trim()] = v.trim(); }); out.push(cur); sec = null; continue; }
    const m = !fence && /^#(\w+)(?: (.*))?$/.exec(l);   // Python comments have a space after #, so they don't match
    if (m && SECTS.has(m[1])) { sec = m[1]; cur.s[sec] = []; if (sec === 'play' || sec === 'py') cur.pt = m[2]; continue; }
    if (sec === 'body' && l.startsWith('```')) fence = !fence;
    if (sec) cur.s[sec].push(l);
  }
  return out.map(({ id, h, s, viz, react, vue, pt }) => {
    const L = k => (s[k] || []).filter(x => x.trim()), w = file + ' ' + id;
    for (const k of ['why', 'model', 'body', 'pit', 'iq', 'take', 'check', 'cards']) if (!L(k).length) throw new Error(`${w}: section #${k} is empty`);
    const x = { id, h, body: md(s.body), why: md(s.why), model: md(s.model),
      pitfalls: L('pit').map(l => two(l, w).map(inline)), iq: L('iq').map(l => { const [q, a] = two(l, w); return [inline(q), `<p>${inline(a)}</p>`]; }),
      take: L('take').map(l => inline(l.replace(/^- /, ''))), check: L('check').map(l => question(l, w)), cards: L('cards').map(l => two(l, w).map(inline)) };
    if (viz) x.viz = viz; if (react) x.react = 1; if (vue) x.vue = 1;
    if (s.py) x.play = { title: pt, py: s.py.join('\n').trim() };
    if (s.play) { x.play = { title: pt || 'Live playground', js: s.play.join('\n').trim(), tab: 'js' }; if (s.playhtml) x.play.html = s.playhtml.join('\n').trim(); if (s.playcss) x.play.css = s.playcss.join('\n').trim(); }
    return x;
  });
}
const quiz = {}; let k = null;
for (const l of fs.readFileSync(path.join(DIR, 'quizzes.md'), 'utf8').split('\n')) { if (l.startsWith('@@ ')) quiz[k = l.slice(3).trim()] = []; else if (l.trim()) quiz[k].push(question(l, 'quiz ' + k)); }
// content/questions/*.md: extra interview questions for any lesson, added after its own.
const moreQ = {}; let qid = null;
for (const f of fs.readdirSync(path.join(DIR, 'questions')).filter(f => f.endsWith('.md')).sort())
  for (const l of fs.readFileSync(path.join(DIR, 'questions', f), 'utf8').split('\n')) {
    if (l.startsWith('@@ ')) { qid = l.slice(3).trim(); if (moreQ[qid]) throw new Error(`${f}: ${qid} appears twice`); moreQ[qid] = []; }
    else if (l.trim()) { const [q, a] = two(l, f + ' ' + qid); moreQ[qid].push([inline(q), `<p>${inline(a)}</p>`]); }
  }
// Role scenarios extend existing lessons, in Lead then Architect order.
for (const f of ['lead.md', 'architect.md']) {
  const seen = new Set();
  let id;
  for (const line of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('@@ ')) {
      id = line.slice(3).trim();
      if (!id || seen.has(id)) throw new Error(f + ': invalid or repeated lesson ' + id);
      seen.add(id);
      moreQ[id] ||= [];
    } else {
      if (!id) throw new Error(f + ': missing lesson');
      const [q, a] = two(line, f + ' ' + id);
      moreQ[id].push([inline(q), `<p>${inline(a)}</p>`]);
    }
  }
}
const D = { typescript: lessons('typescript.md'), 'backend-design': lessons('backend-design.md'), testing: lessons('testing.md'), tooling: lessons('tooling.md'), rounds: lessons('rounds.md'), extras: lessons('extras.md'), react: lessons('react-extra.md'), nextjs: lessons('next-extra.md'), scenarios: lessons('scenarios.md'), angular: lessons('angular.md'), vue: lessons('vue.md'), nodejs: lessons('nodejs.md'), python: lessons('python.md'), express: lessons('express.md'), nestjs: lessons('nestjs.md'), django: lessons('django.md'), fastapi: lessons('fastapi.md'), flask: lessons('flask.md'), linux: lessons('linux.md'), docker: lessons('docker.md'), kubernetes: lessons('kubernetes.md'), cicd: lessons('cicd.md'), aws: lessons('aws.md'), terraform: lessons('terraform.md'), monitoring: lessons('monitoring.md'), 'git': lessons('git.md'), 'ansible': lessons('ansible.md'), 'azure': lessons('azure.md'), 'devsecops': lessons('devsecops.md'), 'devops-rounds': lessons('devops-rounds.md'), 'manual-testing': lessons('manual-testing.md'), 'api-testing': lessons('api-testing.md'), 'selenium': lessons('selenium.md'), 'playwright': lessons('playwright.md'), 'test-frameworks': lessons('test-frameworks.md'), 'performance-testing': lessons('performance-testing.md'), 'sql-testing': lessons('sql-testing.md'), 'mobile-testing': lessons('mobile-testing.md'), 'qa-rounds': lessons('qa-rounds.md'), 'dsa-basics': lessons('dsa-basics.md'), 'arrays': lessons('arrays.md'), 'search-sort': lessons('search-sort.md'), 'linked-lists': lessons('linked-lists.md'), 'stacks-queues': lessons('stacks-queues.md'), trees: lessons('trees.md'), graphs: lessons('graphs.md'), dp: lessons('dp.md'), 'llm-foundations': lessons('llm-foundations.md'), 'prompt-engineering': lessons('prompt-engineering.md'), 'rag': lessons('rag.md'), 'ai-agents': lessons('ai-agents.md'), 'multimodal-ai': lessons('multimodal-ai.md'), 'llm-evals': lessons('llm-evals.md'), 'fine-tuning': lessons('fine-tuning.md'), 'llm-inference': lessons('llm-inference.md'), 'ai-safety': lessons('ai-safety.md'), 'ai-system-design': lessons('ai-system-design.md'), aiops: lessons('aiops.md'), mlops: lessons('mlops.md') , pytest: lessons('pytest.md'), celery: lessons('celery.md'), pandas: lessons('pandas.md'), 'python-rounds': lessons('python-rounds.md'), cypress: lessons('cypress.md'), 'security-testing': lessons('security-testing.md'), istqb: lessons('istqb.md'), 'etl-testing': lessons('etl-testing.md'), 'net-basics': lessons('net-basics.md'), switching: lessons('switching.md'), routing: lessons('routing.md'), 'net-security': lessons('net-security.md'), 'net-design': lessons('net-design.md'), 'net-ops': lessons('net-ops.md'), 'db-basics': lessons('db-basics.md'), sql: lessons('sql.md'), 'relational-db': lessons('relational-db.md'), nosql: lessons('nosql.md'), 'graph-db': lessons('graph-db.md'), 'db-design': lessons('db-design.md'), java: lessons('java.md'), spring: lessons('spring.md'), golang: lessons('golang.md'), 'go-web': lessons('go-web.md'), 'spoken-english': lessons('spoken-english.md'), rust: lessons('rust.md'), 'rust-web': lessons('rust-web.md') };
fs.writeFileSync(path.join(__dirname, 'ext_new.js'), `// Generated by content_build.js from content/*.md. Do not edit.
const NEWL=${JSON.stringify(D)},NEWQ=${JSON.stringify(quiz)},MOREQ=${JSON.stringify(moreQ)};
` + fs.readFileSync(path.join(__dirname, 'modules_new.js'), 'utf8'));
console.log('content:', Object.entries(D).map(([a, b]) => a + ' ' + b.length).join(', '));
