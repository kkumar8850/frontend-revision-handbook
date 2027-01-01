// Builds a smaller app.js for the GitHub Pages site. Used only by gh_build.js.
// The single-file index.html is not affected.
//
// - app.js keeps the code plus a light copy of the lesson data: ids, titles, quizzes and flashcards.
// - The long lesson text (body, answers, pitfalls, playgrounds and so on) moves to data/<module>.json,
//   which the app fetches the first time a page of that module is opened.
//   A topic's interview guide (guides.js) is in the same file.
// - Search fetches every module first, because it needs all the text. The mock interview fetches the chosen topics.
// - d3 loads only when a page has a visual.
const fs = require('fs');
const crypto = require('crypto');

const DATA_FILES = ['part2.js', 'part3.js', 'part5a.js', 'part5b.js', 'merge.js', 'ext_html.js', 'ext_js1.js', 'ext_js2.js', 'ext_next.js', 'ext_sd.js', 'ext_react.js', 'ext_rest1.js', 'ext_rest2.js', 'ext_new.js', 'answers.js', 'guides.js'];
const CODE_FILES = ['seo.js', 'ai_config.js', 'pages.js', 'roles.js', 'mock_samples.js', 'mocks.js', 'english_bank.js', 'english_pages.js', 'account_pages.js', 'engine.js', 'preparation.js', 'home.js', 'engine2.js', 'levels.js', 'practice.js', 'problems.js', 'solutions.js', 'sample_db.js', 'coding_pages.js', 'pviz.js', 'pfilm.js', 'pkit.js', 'pscenes.js', 'editor.js', 'compiler_examples.js', 'java_run.js', 'coding.js', 'interview-score.js', 'interview-bank.js', 'interview.js', 'english.js', 'account.js', 'feedback.js', 'viz1.js', 'viz2.js', 'viz3.js', 'viz4.js', 'viz5.js', 'viz6.js', 'viz7.js', 'viz8.js', 'viz9.js', 'viz10.js', 'viz11.js', 'viz12.js'];
const HEAVY = ['ans', 'body', 'why', 'model', 'pitfalls', 'iq', 'take', 'check', 'play'];
const D3 = 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js';
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

// Replace one exact piece of code, and stop the build if it isn't there, so a later edit can't break this silently.
function patch(src, from, to) {
  const i = src.indexOf(from);
  if (i < 0 || src.indexOf(from, i + 1) >= 0) throw new Error('split.js: expected exactly one match for: ' + from.slice(0, 60));
  return src.slice(0, i) + to + src.slice(i + from.length);
}

module.exports = function buildSplit(D, OUT) {
  // 1. Lesson data, exactly as the single-file app builds it, before grouping.
  const tmp = require('os').tmpdir() + '/splitdata.js';
  fs.writeFileSync(tmp, DATA_FILES.map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + '\nmodule.exports=M;');
  delete require.cache[tmp];
  const M = JSON.parse(JSON.stringify(require(tmp)));

  // 2. One data file per module with the long fields; a light copy stays in app.js.
  fs.mkdirSync(OUT + 'data', { recursive: true });
  const ver = {};
  const core = M.map(m => {
    const heavy = {};
    const secs = m.secs.map(s => {
      const light = {}, h = {};
      for (const k in s) (HEAVY.includes(k) ? h : light)[k] = s[k];
      light.iq = new Array((s.iq || []).length).fill(0);   // keeps question counts right before the data arrives
      if (s.play) light.play = 1;
      heavy[s.id] = h;
      return light;
    });
    if (m.guide) heavy.__guide = m.guide;   // shown on the topic page only
    const json = JSON.stringify(heavy);
    ver[m.id] = hash(json);
    fs.writeFileSync(OUT + 'data/' + m.id + '.json', json);
    return Object.assign({}, m, { secs, guide: undefined });
  });

  // The questions of the English interview, for the server that reviews the answers (api/worker.js).
  fs.writeFileSync(OUT + 'data/english-interview.json', JSON.stringify(Object.fromEntries(new Function(fs.readFileSync(D + 'english_bank.js', 'utf8') + '\nreturn EN_Q;')().map(q => [q.id, q.q]))));

  // 3. The code, with small patches that wait for data and load d3 on demand.
  let code = CODE_FILES.map(f => fs.readFileSync(D + f, 'utf8')).join('').replace(/<\/script/g, '<\\/script').replace(/<\/style/g, '<\\/style');
  // The single-file build must be made from the same files, or this split would drift from it.
  const esc = t => t.replace(/<\/script/g, '<\\/script').replace(/<\/style/g, '<\\/style');
  if (esc(DATA_FILES.concat(CODE_FILES).map(f => fs.readFileSync(D + f, 'utf8')).join('')) !== fs.readFileSync(D + 'all.js', 'utf8'))
    throw new Error('split.js: file list no longer matches build.sh');
  // Coding practice: app.js keeps what the hub and the lesson links need. Each problem's text, tests and solution
  // move to data/practice.json, which the app fetches the first time a problem page opens.
  const probSrc = fs.readFileSync(D + 'problems.js', 'utf8');
  const waySrc = fs.readFileSync(D + 'solutions.js', 'utf8');
  const PROBS = new Function(probSrc + '\n' + waySrc + '\nreturn PROBS;')();
  const LIGHT = ['id', 'lang', 'g', 'lv', 'les', 't', 'fn', 'ord', 'slug', 'al', 'jv'];
  const probJson = JSON.stringify(Object.fromEntries(PROBS.map(p => [p.id, Object.fromEntries(Object.entries(p).filter(([k]) => !LIGHT.includes(k)))])));
  fs.writeFileSync(OUT + 'data/practice.json', probJson);
  const probLight = PROBS.map(p => Object.fromEntries(Object.entries(p).filter(([k]) => LIGHT.includes(k))));
  code = patch(code, probSrc.slice(probSrc.indexOf('const PROBS=[')).replace(/<\/script/g, '<\\/script'), 'const PROBS=' + JSON.stringify(probLight) + ';\n');
  code = patch(code, waySrc.replace(/<\/script/g, '<\\/script'), '');   // they're part of data/practice.json
  code = patch(code, 'const h=curId();\n', 'const h=curId();if(!__ready(h))return;\n');
  code = patch(code, 'const ivLoad=ids=>Promise.resolve();', 'const ivLoad=ids=>Promise.all(ids.map(__load));');   // the mock interview loads only the chosen topics
  code = patch(code, 'function openSearch(){', 'function openSearch(){if(!__haveAll()){__loadAll().then(openSearch,__fail);return;}');
  code = patch(code,
    "document.querySelectorAll('[data-viz]').forEach(el=>{const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class=\"viz-s\">This visual could not load.</p>';console.error(err)}});",
    "const __vz=[...document.querySelectorAll('[data-viz]')];if(__vz.length)__d3().then(()=>__vz.forEach(el=>{if(!el.isConnected)return;const f=VIZ[el.dataset.viz];if(!f)return;try{f(el)}catch(err){el.innerHTML='<p class=\"viz-s\">This visual could not load.</p>';console.error(err)}}),()=>__vz.forEach(el=>{el.innerHTML='<p class=\"viz-s\">This visual could not load. Check your connection and reload the page.</p>';}));");

  code = patch(code, '__JAVA_V__', hash(fs.readdirSync(D + 'javac').sort().map(f => hash(fs.readFileSync(D + 'javac/' + f))).join()));   // a new compiler gets a new address

  const loader = `
const DV=${JSON.stringify(ver)};const __got={},__wait={};
function __load(id){if(__got[id])return Promise.resolve();if(__wait[id])return __wait[id];
  const base=PATHMODE?BASE:'';
  return __wait[id]=fetch(base+'data/'+id+'.json?v='+DV[id]).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{const m=M.find(x=>x.id===id);m.secs.forEach(s=>Object.assign(s,d[s.id]||{}));m.guide=d.__guide;__got[id]=1;SIDX=null;}).catch(e=>{delete __wait[id];throw e;});}
function __haveAll(){return M.every(m=>__got[m.id]);}
function __loadAll(){return Promise.all(M.map(m=>__load(m.id)));}
function __need(h){const m=M.find(x=>x.id===h||'quiz-'+x.id===h||'cards-'+x.id===h||'questions-'+x.id===h||x.secs.some(y=>y.id===h));return m?[m.id]:[];}
let __failed=false;
function __fail(e){console.error(e);if(__failed)return;__failed=true;const n=document.createElement('p');n.className='viz-s';n.setAttribute('role','alert');n.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:var(--bg,#fff);padding:10px 14px;border:1px solid currentColor;border-radius:8px;margin:0';n.textContent='Some lesson content could not load. Check your connection and reload the page.';document.body.appendChild(n);}
const PV='${hash(probJson)}';let __gotP=false,__waitP=null;
function __loadP(){if(__gotP)return Promise.resolve();return __waitP||(__waitP=fetch((PATHMODE?BASE:'')+'data/practice.json?v='+PV).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{PROBS.forEach(p=>Object.assign(p,d[p.id]||{}));__gotP=true;}).catch(e=>{__waitP=null;throw e;}));}
function __ready(h){if(/^practice-/.test(h)&&!__gotP){__loadP().then(()=>route(),__fail);return false;}const need=__need(h).filter(id=>!__got[id]);if(!need.length)return true;Promise.all(need.map(__load)).then(()=>route(),__fail);return false;}
let __d3p=null;
function __d3(){if(window.d3)return Promise.resolve();return __d3p||(__d3p=new Promise((ok,no)=>{const s=document.createElement('script');s.src='${D3}';s.onload=ok;s.onerror=()=>{__d3p=null;no(new Error('d3 failed to load'));};document.head.appendChild(s);}));}
`;

  const app = '{\nconst M=' + JSON.stringify(core).replace(/<\/script/g, '<\\/script') + ';\n' + loader + '\n' + code +
    "\nwindow.addEventListener('hashchange',route);route();\n}\n";
  return { app, dataBytes: Object.keys(ver).reduce((t, id) => t + fs.statSync(OUT + 'data/' + id + '.json').size, 0) };
};
