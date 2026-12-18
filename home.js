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
  $('.pl-tabs').onclick=e=>{const b=e.target.closest('[data-plan]');if(!b)return;VIS.plan=b.dataset.plan;saveVIS();pb.innerHTML=planHTML(homeX(),PLANS.find(x=>x.id===VIS.plan));document.querySelectorAll('[data-plan]').forEach(x=>x.setAttribute('aria-pressed',x===b));};
}
const infoPage=k=>`<header class="lhead"><h1>${PAGES[k].h}</h1></header><div class="sec"><div class="prose">${PAGES[k].html}</div>${k==='mock-interview'?'<div id="mock"></div>':''}</div>`;
