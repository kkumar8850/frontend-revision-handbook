// The interactive homepage, the About/Privacy pages and reading history.
const VKEY='fe-visited-v1';let VIS={ids:[],last:null,plan:'3d'};
try{const v=JSON.parse(localStorage.getItem(VKEY)||'{}');if(v&&Array.isArray(v.ids))VIS=Object.assign(VIS,v);}catch(e){}
const saveVIS=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VIS))}catch(e){}};
const markVisit=id=>{if(!VIS.ids.includes(id))VIS.ids.push(id);VIS.last=id;saveVIS();};
const findLesson=id=>{for(const m of M){const s=m.secs.find(x=>x.id===id);if(s)return{m,s};}return null;};
const qCount=m=>m.secs.reduce((t,s)=>t+(s.iq||[]).length,0);
const homeX=()=>({M,H,MC,esc,vis:VIS.ids,last:VIS.last,sc:SC,plan:VIS.plan});
const home=()=>homeHTML(homeX());
function mountHome(){
  const box=$('#pz'),pb=$('#planbox');if(!box)return;let i=0,pick=null;
  const draw=()=>{box.innerHTML=puzzleHTML(homeX(),PUZZLES[i],pick);};
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled){pick=+b.dataset.k;draw();const n=box.querySelector('.pz-f a');if(n)n.focus({preventScroll:true});return;}
    if(e.target.closest('[data-next]')){i=(i+1)%PUZZLES.length;pick=null;draw();box.querySelector('[data-k]').focus({preventScroll:true});}};
  const pt=$('#pltabs');pt.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=b.dataset.ptrack?PLANS.find(x=>planTrack(x)===b.dataset.ptrack):PLANS.find(x=>x.id===b.dataset.plan);
    VIS.plan=p.id;saveVIS();pt.innerHTML=planTabs(p);pb.innerHTML=planHTML(homeX(),p);pt.querySelector(b.dataset.ptrack?`[data-ptrack="${b.dataset.ptrack}"]`:`[data-plan="${p.id}"]`).focus();};
}
const infoPage=k=>`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div>${k==='mock-interview'?'<div id="mock"></div>':''}</div>`;
