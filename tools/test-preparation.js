// Run after bash build.sh && node gh_build.js with jsdom installed.
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const read = path => fs.readFileSync('_site/'+path,'utf8');
function start(saved) {
  const {window:w} = new JSDOM(read('index.html'),{url:'https://example.org/',runScripts:'outside-only'});
  w.matchMedia = () => ({matches:false,addEventListener(){}});
  w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.showModal = function(){ this.open=true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open=false; };
  w.confirm = () => true;
  w.localStorage.setItem('fe-rev-scores-v1','{"react":1}');
  if (saved) w.localStorage.setItem('ir-preparation-v1',saved);
  w.eval(read('app.js'));
  return {w, get:s=>w.document.querySelector(s), all:s=>[...w.document.querySelectorAll(s)]};
}
const {w,get,all} = start('invalid JSON');
assert.ok(get('#prep').hidden);
get('.hero-actions button').click();
const form = get('#prep-editor form');
form.requestSubmit();
assert.match(get('#prep-editor [role=alert]').textContent,/at least/);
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
const old = JSON.parse(saved);
old.day='2025-01-01';
const tomorrow=start(JSON.stringify(old));
assert.equal(tomorrow.all('#prep input:checked').length,0);
assert.ok(tomorrow.all('#prep input').every(i=>!old.done.includes(i.value)));
console.log('Guest preparation checks passed');
