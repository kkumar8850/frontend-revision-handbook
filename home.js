// The interactive homepage, the About/Privacy pages and reading history.
const VKEY='fe-visited-v1';let VIS={ids:[],last:null,plan:'3d'};
try{const v=JSON.parse(localStorage.getItem(VKEY)||'{}');if(v&&Array.isArray(v.ids))VIS=Object.assign(VIS,v);}catch(e){}
const saveVIS=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VIS))}catch(e){}};
const markVisit=id=>{if(!VIS.ids.includes(id))VIS.ids.push(id);VIS.last=id;saveVIS();};
const findLesson=id=>{for(const m of M){const s=m.secs.find(x=>x.id===id);if(s)return{m,s};}return null;};
const qCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const homeX=()=>({M,H,MC,esc,vis:VIS.ids,done:reviewedStore.read(),last:VIS.last,sc:SC,plan:VIS.plan});
const home=()=>homeHTML(homeX());
// A plan link on the homepage opens the subject page with that plan chosen.
document.addEventListener('click',e=>{const a=e.target.closest('[data-planlink]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();
  const p=PLANS.find(x=>x.id===a.dataset.planlink);VIS.plan=p.id;saveVIS();goTo(planTrack(p));setTimeout(()=>{const t=$('#plans');if(t)t.scrollIntoView();},60);},true);
document.addEventListener('click',e=>{const a=e.target.closest('[data-prep-role]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();prepWish=a.dataset.prepRole;goTo('home');if(prepStore.read()){const t=$('#prep');if(t)t.scrollIntoView();}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ivl]');if(b){IVP.lvl=b.dataset.ivl;ivSave();goTo('mock-interview');}});
// Mark a lesson as reviewed.
document.addEventListener('click', e => {
  const b = e.target.closest('[data-review]');
  if (!b) return;
  const box = b.closest('.rv'), id = box.dataset.rv, on = b.getAttribute('aria-pressed') !== 'true';
  if (!setReviewed(id, on)) { $('[role=alert]',box).textContent = 'Browser storage is unavailable. Changes could not be saved.'; return; }
  box.outerHTML = reviewHTML(id);
  $('.rv [data-review]').focus({preventScroll:true});
  const link = document.querySelector(`#route a[data-l="${id}"]`);
  if (link) {
    link.className = on ? 'done' : 'seen';
    const label = $('.vh',link);
    if (label) label.textContent = on ? ' (reviewed)' : ' (opened)';
  }
});
function mountHome(){
  mountPreparation();
  const dm=$('#dm');if(dm)dm.onclick=e=>{const b=e.target.closest('[data-dm]');if(!b||b.disabled)return;const i=+b.dataset.dm,back=b.matches(':first-child');dm.innerHTML=demoHTML(homeX(),i);(back&&i?dm.querySelector('[data-dm]'):dm.querySelector('.pri')).focus({preventScroll:true});};
  const box=$('#pz');if(!box)return;let i=0,pick=null;
  const draw=()=>{box.innerHTML=puzzleHTML(homeX(),PUZZLES[i],pick);};
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled){pick=+b.dataset.k;draw();const n=box.querySelector('.pz-f a');if(n)n.focus({preventScroll:true});return;}
    if(e.target.closest('[data-next]')){i=(i+1)%PUZZLES.length;pick=null;draw();box.querySelector('[data-k]').focus({preventScroll:true});}};
}
function mountSubject(t){
  const pt=$('#pltabs');if(!pt)return;
  pt.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=planFor(t,b.dataset.plan);VIS.plan=p.id;saveVIS();pt.innerHTML=planTabs(t,p);$('#planbox').innerHTML=planHTML(homeX(),p);pt.querySelector(`[data-plan="${p.id}"]`).focus();};
}
const infoPage=k=>PAGES[k].talk?talkPageHTML(homeX()):PAGES[k].acc?accPageHTML(homeX(),k):PAGES[k].mock?mockPageHTML(homeX(),k):`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div></div>${k==='about'?bandHTML(homeX()):''}`;

// The menu of subjects in the top bar closes like any other menu.
const navShut=e=>{const d=document.querySelector('.nv-s[open]');if(d&&!(e&&d.contains(e.target))){d.open=false;return d;}};
document.addEventListener('click',navShut);
document.addEventListener('focusin',navShut);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=navShut();if(d)d.querySelector('summary').focus();}});
