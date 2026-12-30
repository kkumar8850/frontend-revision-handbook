// Run with jsdom after bash build.sh && node gh_build.js.
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = f => fs.readFileSync('_site/'+f,'utf8');
const {window:w} = new JSDOM(read('mock-interview/index.html'), {
  url:'https://example.org/mock-interview/', runScripts:'outside-only', pretendToBeVisual:true
});
w.fetch = async url => ({ok:true,json:async()=>JSON.parse(read(new URL(url,w.location).pathname.slice(1)))});
w.matchMedia = () => ({matches:false,addEventListener(){}});
w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
w.eval(read('app.js'));
const get = s => w.document.querySelector(s);
const history = () => JSON.parse(w.localStorage.getItem('fe-mock-v1')).hist;
async function wait(s) {
  for (let i=0; i<150; i++) {
    if (get(s)) return get(s);
    await new Promise(r => setTimeout(r,40));
  }
  throw Error('Missing '+s);
}
async function submitAndEnd() {
  const input = await wait('#iv-in');
  input.value = 'I do not know.';
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  get('[data-end]').click();
  get('[data-endnow="1"]').click();
  await wait('.iv-big h2');
}
async function check() {
  for (const [level,order] of [['m','easier ones first'],['l','Lead questions first'],['a','Architect questions first']]) {
    (await wait('[data-lvl='+level+']')).click();
    assert.ok(get('#mock').textContent.includes(order),order);
  }
  get('[data-voice="0"]').click();
  get('#iv-vox').value = 'off';
  get('#iv-vox').dispatchEvent(new w.Event('change',{bubbles:true}));
  get('[data-start]').click();
  await submitAndEnd();
  const first = history()[0];
  assert.equal(Object.values(first.evidence)[0].count,1);
  get('.iv-a summary').click();
  const edit = await wait('#iv-fix0');
  edit.value = get('.iv-a .prose').textContent;
  get('[data-recheck="0"]').click();
  assert.ok(history()[0].s > first.s);
  assert.deepEqual(history()[0].evidence,first.evidence);
  get('#iv-fix0').value = 'I do not know.';
  get('[data-recheck="0"]').click();
  get('[data-retry]').click();
  await submitAndEnd();
  assert.equal(history().length,2);
  assert.equal(history()[0].evidence,undefined);
  assert.deepEqual(history()[1].evidence,first.evidence);
  console.log('Interview readiness checks passed');
}
check().finally(()=>w.close());
