// Run after building the split site with jsdom installed.
const {JSDOM}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const key='ir-confidence-v1',read=f=>fs.readFileSync('_site/'+f,'utf8');
const openPage=async(path,stored,selector)=>{
  const url=new URL(path,'https://example.org/');
  const {window:w}=new JSDOM(read(url.pathname.slice(1)+'index.html'),{url,runScripts:'outside-only',pretendToBeVisual:true});
  w.fetch=async path=>({ok:true,json:async()=>JSON.parse(read(new URL(path,url).pathname.slice(1)))});
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.scrollTo=w.HTMLElement.prototype.scrollIntoView=()=>{};
  if(stored)w.localStorage.setItem(key,stored);
  w.eval(read('app.js'));
  const get=s=>w.document.querySelector(s);
  for(let i=0;i<100&&!get(selector);i++)await new Promise(r=>setTimeout(r,20));
  assert.ok(get(selector),path+' '+selector);
  return {get,w,state:()=>JSON.parse(w.localStorage.getItem(key))};
};
async function run(){
  const page=await openPage('/questions-react/','invalid','[data-rating=again]');
  const item=page.get('.iq-g details.iq');
  item.open=true;
  item.querySelector('[data-rating=again]').click();
  const state=page.state(),id=item.id;
  assert.equal(state[id].rating,'again');
  const lesson=state[id].lesson;
  state[id].due='2020-01-01';
  page.w.close();
  const home=await openPage('/',JSON.stringify(state),'#revision-queue a');
  assert.match(home.get('#revision-queue').textContent,/1 due today/);
  const link=home.get('#revision-queue a').href;
  assert.ok(link.endsWith('/'+lesson+'/#'+id));
  home.w.close();
  const detail=await openPage(link,JSON.stringify(state),'#'+id+' .confidence');
  const question=detail.get('#'+id);
  assert.equal(question.open,false);
  assert.equal(question.querySelector('[aria-pressed=true]').dataset.rating,'again');
  question.querySelector('[data-rating=known]').click();
  assert.equal(detail.state()[id].step,1);
  question.querySelector('[data-rating=known]').click();
  assert.equal(detail.state()[id].step,1);
  question.querySelector('[data-rating=review]').click();
  assert.equal(detail.state()[id].step,0);
  question.querySelector('[data-clear]').click();
  assert.deepEqual(detail.state(),{});
  detail.w.close();
  console.log('Confidence checks passed');
}
run().catch(e=>{console.error(e);process.exit(1)});
