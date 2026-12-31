// Run after bash build.sh && node gh_build.js with jsdom installed.
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const read = path => fs.readFileSync('_site/'+path,'utf8');
function start(saved, hist) {
  const {window:w} = new JSDOM(read('index.html'),{url:'https://example.org/',runScripts:'outside-only'});
  w.matchMedia = () => ({matches:false,addEventListener(){}});
  w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.showModal = function(){ this.open=true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open=false; };
  w.confirm = () => true;
  w.localStorage.setItem('fe-rev-scores-v1','{"react":1}');
  if (saved) w.localStorage.setItem('ir-preparation-v1',saved);
  if (hist) w.localStorage.setItem('fe-mock-v1', JSON.stringify({hist}));
  w.eval(read('app.js'));
  return {w, get:s=>w.document.querySelector(s), all:s=>[...w.document.querySelectorAll(s)]};
}
const {w,get,all} = start('invalid JSON');
assert.ok(get('#prep').hidden);
get('.hero-actions button').click();
const form = get('#prep-editor form');
form.requestSubmit();
assert.match(get('#prep-editor [role=alert]').textContent,/at least/);
form.elements.role.value = 'own';
form.elements.role.dispatchEvent(new w.Event('change'));
form.elements.minutes.value = '30';
for(const opt of form.elements.track.options) {
  form.elements.track.value = opt.value;
  form.elements.track.dispatchEvent(new w.Event('change'));
  assert.ok(get('fieldset input'));
}
form.elements.track.value = 'frontend';
form.elements.track.dispatchEvent(new w.Event('change'));
get('input[value=react]').click();
get('input[value=typescript]').click();
form.requestSubmit();
assert.equal(all('#prep input').length,2);
assert.match(get('#prep').textContent,/Review recommended/);
assert.match(get('#prep').textContent,/Not assessed/);
for (const a of all('#prep a')) assert.ok(fs.existsSync('_site'+a.pathname+'index.html'));
get('#prep input').click();
const saved = w.localStorage.getItem('ir-preparation-v1');
const next = start(saved);
assert.equal(next.all('#prep input:checked').length,1);
next.get('[data-edit]').click();
next.get('select[name=minutes]').value='60';
next.get('#prep-editor form').requestSubmit();
assert.equal(next.all('#prep input').length,4);
assert.equal(next.all('#prep input:checked').length,1);
next.get('[data-remove]').click();
assert.ok(next.get('#prep').hidden);
assert.equal(next.w.localStorage.getItem('fe-rev-scores-v1'),'{"react":1}');
assert.equal(JSON.parse(next.w.localStorage.getItem('ir-reviewed-v1')).length,1,'removing a plan keeps the reviewed lessons');
const old = JSON.parse(saved);
old.day='2025-01-01';
const tomorrow=start(JSON.stringify(old));
assert.equal(tomorrow.all('#prep details input:checked').length,1);
assert.ok(tomorrow.all('#prep input:not(:checked)').every(i=>!old.done.includes(i.value)));
tomorrow.get('#prep details summary').click();
tomorrow.get('#prep details input').click();
assert.equal(tomorrow.all('#prep input:checked').length,0);
assert.ok(tomorrow.all('#prep input').some(i=>i.value===old.done[0]));
// Simulate a second tab writing between the first tab's render and click.
const key = 'ir-preparation-v1';
const stale = start(saved);
const other = JSON.parse(saved);
other.done.push('re-keys');
stale.w.localStorage.setItem(key,JSON.stringify(other));
stale.get('#prep input:not(:checked)').click();
const merged = JSON.parse(stale.w.localStorage.getItem(key));
assert.ok(merged.done.includes('re-keys'));
assert.equal(merged.done.length,3);
stale.w.localStorage.removeItem(key);
stale.get('#prep input').click();
assert.equal(stale.w.localStorage.getItem(key),null);
const full = start(JSON.stringify(old));
for (const item of full.all('#prep input:not(:checked)')) {
  full.get('#prep input[value="'+item.value+'"]').click();
}
assert.match(full.get('#prep [role=status]').textContent,/session is complete/);
full.get('#prep details summary').click();
full.get('#prep details input').click();
const afterUndo = start(full.w.localStorage.getItem(key));
assert.equal(afterUndo.get('#prep input:not(:checked)').value,old.done[0]);
afterUndo.get('#prep input:not(:checked)').click();
assert.match(afterUndo.get('#prep [role=status]').textContent,/session is complete/);
for (const date of ['2026-99-99','2026-02-29']) {
  assert.ok(start(JSON.stringify({...old,date})).get('#prep').hidden);
}
const editor = start(saved);
const external = {...JSON.parse(saved),minutes:120};
editor.w.localStorage.setItem(key,JSON.stringify(external));
editor.get('[data-edit]').click();
assert.equal(editor.get('select[name=minutes]').value,'120');
editor.get('select[name=level]').value='s';
external.minutes = 90;
editor.w.localStorage.setItem(key,JSON.stringify(external));
editor.get('#prep-editor form').requestSubmit();
const edited = JSON.parse(editor.w.localStorage.getItem(key));
assert.equal(edited.level,'s');
assert.equal(edited.minutes,90);
for (const level of ['l','a']) {
  const role = level === 'l' ? 'Lead' : 'Architect';
  const plan = {...old,level,topics:['react'],done:[],checked:[]};
  const view = start(JSON.stringify(plan), [
    {evidence:{['react:'+level]:{count:2,sum:150},'react:s':{count:8,sum:0}}},
    {s:100}, {evidence:{['react:'+level]:{count:1,sum:30}}}
  ]);
  assert.ok(view.get('#prep').textContent.includes(role+' mock · 60% automatic match · 3 answers'));
  const first = view.get('#prep input').value;
  assert.ok(read(first+'/index.html').includes('lv-'+level+'">'+role));
  view.get('[data-prep-mock]').click();
  const mock = JSON.parse(view.w.localStorage.getItem('fe-mock-v1'));
  assert.equal(mock.lvl,level);
  assert.deepEqual(mock.mods,['react']);
  view.w.close();
}
// A role plan, topics from two subjects, and the button on a lesson page.
const day = n => { const d = new Date(Date.now()+n*86400000); return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const r1 = start(), f1 = (r1.get('.hero-actions button').click(), r1.get('#prep-editor form'));
f1.elements.role.value='python-backend'; f1.elements.role.dispatchEvent(new r1.w.Event('change'));
assert.equal(r1.get('[data-for=pick]').hidden,false);
assert.ok(r1.all('[data-for=own]').every(e=>e.hidden));
f1.elements.pick.value='django'; f1.elements.date.value=day(7); f1.elements.minutes.value='60'; f1.requestSubmit();
assert.equal(r1.all('.prep-days > li').length,7);
assert.equal(r1.all('.prep-days .mk').length,1);
assert.match(r1.get('.prep-left summary').textContent,/Skipped to fit your time: \d+ lessons/);
assert.match(r1.get('#prep').textContent,/Python backend, Django/);
assert.match(r1.get('.hero-actions .cta:not(.ghost)').textContent,/^Next in my plan: /);
for (const a of r1.all('#prep a')) assert.ok(fs.existsSync('_site'+a.pathname+'index.html'),a.href);
r1.get('.prep-days .mk a').click();
const im = JSON.parse(r1.w.localStorage.getItem('fe-mock-v1'));
assert.deepEqual(im.mods,['python','django','sql','python-rounds','backend-design']);
const f2 = start(), g2 = (f2.get('.hero-actions button').click(), f2.get('#prep-editor form')), ch = (n,v) => { g2.elements[n].value=v; g2.elements[n].dispatchEvent(new f2.w.Event('change')); };
ch('role','own'); ch('track','backend'); f2.get('input[value=python]').click(); ch('track','databases'); f2.get('input[value=sql]').click();
assert.match(f2.get('.prep-also').textContent,/Python/);
g2.requestSubmit();
assert.deepEqual(JSON.parse(f2.w.localStorage.getItem(key)).topics,['python','sql']);
console.log('Guest preparation checks passed');
