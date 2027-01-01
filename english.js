// The English mock interview: questions read aloud, answers by voice or keyboard, and a review of the English by AI.
// The review needs a Google sign-in, because each person has one free session. While GOOGLE_ID in ai_config.js is empty, the interview
// works without a sign-in and without the review.
const EN_API=p=>AI_URL.replace(/\/score$/,'/'+p),ENKEY='fe-english-v1';
let ENP={};try{ENP=JSON.parse(localStorage.getItem(ENKEY)||'{}')||{}}catch(e){ENP={}}
const enSave=()=>{try{localStorage.setItem(ENKEY,JSON.stringify(ENP))}catch(e){}};
const EN_MSG={get no_sessions(){return 'You have no English sessions left. '+enMore();},signed_out_short:'You’ve been signed out. Please sign in again.',daily_limit:'That was a lot of tries for today. Come back tomorrow. Your answers are saved in this browser.',busy_today:'The AI review has reached its limit for today. Come back tomorrow. Your answers are saved in this browser, and your session isn’t used.',slow_down:'That was a lot at once. Wait a minute, then try again.',signed_out:'You’ve been signed out. Sign in again to get your review. Your answers are still here.',too_short:'Answer at least three questions with a full sentence to get a review.',too_long:'Your answers are too long for one review. Shorten the longest ones.',sign_in_failed:'The sign-in didn’t work. Please try again.'};
// Without payments people can only say that they'd like more sessions. The owner sees how many on the Users page.
const EN_THANKS='Thank you. We’ve noted that you want more sessions.';
const enMore=(big)=>ENP.plans&&ENP.plans.on?`<a href="${H('pricing')}">Get ${PACK.n} more for ₹${PACK.rs}</a>.`:!ENP.token?'':ENP.want?`<span>${EN_THANKS}</span>`:`<button class="${big?'cta':'lk'}" data-want>I want more sessions</button>`;
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-want]');if(!b||b.disabled)return;b.disabled=true;
  try{await enCall('want');document.querySelectorAll('[data-want]').forEach(x=>{const s=document.createElement('span');s.setAttribute('role','status');s.textContent=EN_THANKS;x.replaceWith(s);});}catch(x){b.disabled=false;b.textContent='That didn’t work. Try again';}});
const EN_FAIL='The review didn’t work this time. Your answers are saved, and your session isn’t used. Try again in a moment.';
const EN_AREAS=[['grammar','Grammar','Correct sentences'],['clarity','Clarity','Easy to follow'],['structure','Structure','A clear order and an end'],['tone','Tone','Polite and professional']];
const enWords=t=>(String(t).trim().match(/\S+/g)||[]).length;
// The intro first, the candidate's own questions last, and a mix in between that wasn't asked last time.
function enPick(who,n,seen=[],mix=shuffle){const all=EN_Q.filter(q=>q[who]),mid=mix(all.filter(q=>!q.at)).sort((a,b)=>seen.includes(a.id)-seen.includes(b.id)).slice(0,n-2),core=all.find(q=>q.id==='project');
  if(!mid.includes(core))mid[mid.length-1]=core;mid.sort((a,b)=>EN_Q.indexOf(a)-EN_Q.indexOf(b));return [all.find(q=>q.at==='first'),...mid,all.find(q=>q.at==='last')];}
async function enCall(path,body){const r=await fetch(EN_API(path),{method:'POST',headers:{'content-type':'application/json',...(ENP.token&&{authorization:'Bearer '+ENP.token})},body:JSON.stringify(body||{}),signal:AbortSignal.timeout?AbortSignal.timeout(150000):undefined}),j=await r.json().catch(()=>({}));
  if(!r.ok){if(j.error==='signed_out'){delete ENP.token;delete ENP.left;delete ENP.user;delete ENP.plans;delete ENP.want;delete ENP.admin;enSave();acHead();}throw new Error(j.error||'failed');}if(typeof j.left==='number')ENP.left=j.left;if(j.user){ENP.user=j.user;if(j.want)ENP.want=1;else delete ENP.want;}if(j.plans){ENP.plans=j.plans;if(j.admin)ENP.admin=1;else delete ENP.admin;}if(ENP.token)enSave();return j;}
let enGoogle=null;
const enLoadGoogle=()=>enGoogle||(enGoogle=new Promise((ok,no)=>{if(window.google?.accounts?.id)return ok();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=ok;s.onerror=()=>{enGoogle=null;no(new Error('google'));};document.head.appendChild(s);}));

// Reads the better version of an answer. The voice comes from our server and is kept in this browser, so a second time costs nothing.
// Without it (an old review, no connection, the limit of the day) the browser's own voice reads.
async function enVoice(it,n){
  if(!ENP.token)return null;
  if(!it.id){const h=(await enCall('history')).list.find(x=>x.k==='english'&&Math.abs(x.d-it.d)<6e5);if(!h)return null;it.id=h.id;enSave();}   // reviews from before the account
  const key=EN_API('say')+'/'+it.id+'/'+n;let c=null;try{c=await caches.open('en-voice');const r=await c.match(key);if(r)return r.arrayBuffer();}catch(e){c=null;}
  const r=await fetch(EN_API('say'),{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+ENP.token},body:JSON.stringify({id:it.id,n}),signal:AbortSignal.timeout?AbortSignal.timeout(30000):undefined});
  if(!r.ok||!/^audio/.test(r.headers.get('content-type')||''))return null;if(c)try{await c.put(key,r.clone());}catch(e){}return r.arrayBuffer();
}
async function enHear(b,it,lang){
  const on=b.dataset.on,n=+b.dataset.hear;IV_IO.hush();document.querySelectorAll('[data-hear][data-on]').forEach(x=>{delete x.dataset.on;x.textContent='Listen to it';});if(on)return;
  const me=IV_IO.turn;let m=b.nextElementSibling;if(!m||!m.matches('.en-hm')){m=document.createElement('p');m.className='en-hm';m.setAttribute('role','status');b.after(m);}m.textContent='';
  b.dataset.on=1;b.textContent='Getting the voice…';ivAudio();try{speechSynthesis.getVoices();}catch(e){}
  let ok=false;try{const a=await enVoice(it,n);if(IV_IO.turn!==me)return;if(a){const s=await new Promise((y,no)=>ivAudio().decodeAudioData(a,y,no));if(IV_IO.turn!==me)return;b.textContent='Stop';ok=await ivPlay(s,me);}}catch(e){console.error(e);}
  if(IV_IO.turn!==me)return;
  if(!ok){b.textContent='Stop';ok=await ivTalk(it.r.answers[n].better.replace(/\s*\[[^\]]*\]/g,' …'),lang||'en-IN','',me);}
  if(IV_IO.turn!==me)return;delete b.dataset.on;b.textContent='Listen to it';if(!ok)m.textContent='The voice couldn’t be played. Check your connection and the sound of your device, then try again.';
}
// The review of one session, here and in the account (account.js).
const enQ=id=>EN_Q.find(q=>q.id===id)||{q:'',l:'en-intro'};
function enResultHTML(r,a,title,end=''){const avg=Math.round(EN_AREAS.reduce((t,[k])=>t+r.scores[k],0)/4);
  return `<div class="en-c"><section class="gl en-top"><p class="en-n"><b>${avg}</b><span>out of 100</span></p><div><h2>${title}</h2><p class="iv-sub">${esc(r.summary)}</p></div></section>
    <section class="gl"><h3>Your scores</h3><ul class="en-s">${EN_AREAS.map(([k,t,d])=>`<li><b>${t}</b><span>${d}</span><i aria-hidden="true"><em style="width:${r.scores[k]}%"></em></i><strong>${r.scores[k]}</strong></li>`).join('')}</ul></section>
    <section class="gl"><h3>Practice these next</h3><ol class="en-x">${r.next.map(t=>typeof t==='string'?`<li>${esc(t)}</li>`:`<li>${esc(t.t)}${t.better?`<p class="en-nx"><span class="vh">You said: </span><del>${esc(t.said)}</del> <span class="vh">Better: </span><ins>${esc(t.better)}</ins></p>`:''}</li>`).join('')}</ol></section>
    <section class="gl iv-ans"><h3>Answer by answer</h3>${r.answers.map((x,i)=>`<details class="iq"${i?'':' open'}><summary><span>${esc(enQ(x.id).q)}<small class="en-k">${x.fixes.length?x.fixes.length+(x.fixes.length===1?' correction':' corrections'):'No corrections'}</small></span></summary><div class="en-d">
      ${x.good?`<p class="en-ok">${esc(x.good)}</p>`:''}${x.fixes.length?`<h4>Corrections</h4><ul class="en-f">${x.fixes.map(f=>`<li><p><span class="vh">You said: </span><del>${esc(f.said)}</del></p><p><span class="vh">Better: </span><ins>${esc(f.better)}</ins></p><small>${esc(f.why)}</small></li>`).join('')}</ul>`:''}
      ${x.better?`<h4>A better version</h4><p class="en-b">${esc(x.better)}</p><button class="btn" data-hear="${i}">Listen to it</button>`:''}${x.ask?`<h4>An interviewer would ask next</h4><p class="en-b">${esc(x.ask)}</p><p class="en-y">${x.better?'Add this to your answer.':'Your answer was too short to improve. Answer this question first.'}</p>`:''}<h4>What you said</h4><p class="en-y">${esc((a.find(y=>y.id===x.id)||{}).t||'')}</p><p class="iv-ln2"><a href="${H(enQ(x.id).l)}" target="_blank" rel="noopener">See how to answer this</a></p></div></details>`).join('')}</section>
    ${end}</div>`;
}

function mountEnglish(){
  const box=$('#mock');if(!box)return;
  let who=ENP.who||'',n=ENP.n||5,voice=ENP.voice!==false&&IV_IO.canHear,lang=ENP.lang||IVP.lang||'en-IN',S=null,note='';
  const sky=document.createElement('div');sky.className='iv-sky';sky.innerHTML=waveHTML(homeX());$('#main').prepend(sky);
  const look=k=>{document.body.dataset.iv=k;sky.dataset.ph=k;},page=on=>{const p=box.parentElement.querySelector('.mk-i');if(p)p.hidden=!on;document.querySelector('.lhead')?.classList.toggle('iv-on',!on);};
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),alive=()=>box.isConnected;
  const focusH=()=>{const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}box.getBoundingClientRect().top<0&&box.scrollIntoView({block:'start'});};
  const close=()=>{if(!S)return;clearInterval(S.tick);IV_IO.hush();if(S.rec){S.rec.stop();S.rec=null;}if(S.meter){S.meter.close();S.meter=null;}};
  const signHTML=()=>!EN_ON?'':ENP.token?`<p class="lbl">You’re signed in. ${ENP.left===0?'':ENP.left>0?`You have ${ENP.left} ${ENP.left===1?'session':'sessions'} left. `:''}<a href="${H('dashboard')}">Your dashboard</a> <button class="lk" data-out>Sign out</button></p>`
    :`<p class="iv-sub">Sign in to start your free session. Your name, email, answers and reviews are saved in your account, and you can delete them at any time. <a href="${H('privacy')}" target="_blank" rel="noopener">Privacy</a></p><div class="en-g" data-google></div>`;
  const google=()=>{const el=box.querySelector('[data-google]');if(el)acGoogle(el,m=>{if(!alive())return;note=m;if(S&&S.at==='check')check();else if(!S||S.at==='setup')setup();});};

  function setup(focus){
    close();S={at:'setup'};page(true);look('setup');Object.assign(ENP,{who,n,voice,lang});enSave();
    if(!who){box.innerHTML=enFirst()+(ENP.draft||ENP.last?`<div class="en-old">${oldHTML()}</div>`:'');return;}
    const out=EN_ON&&ENP.token&&ENP.left===0&&!ENP.admin,ready=!EN_ON||ENP.token&&!out;
    box.innerHTML=`<div class="iv-set"><div class="iv-ps"><section class="gl iv-lvp"><h2>You are</h2><div class="iv-lv" role="group" aria-label="Your experience">${EN_WHO.map(([k,t,d])=>`<button data-who="${k}" aria-pressed="${k===who}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>
    <section class="gl"><h2>Length</h2><div class="iv-opt" role="group" aria-label="Length">${[[5,'5 questions'],[8,'8 questions']].map(([k,t])=>`<button data-n="${k}" aria-pressed="${k===n}">${t}</button>`).join('')}</div><p class="lbl">About ${n===5?'10':'15'} minutes. There’s no time limit.</p></section>
    <section class="gl"><h2>How you answer</h2><div class="iv-opt" role="group" aria-label="How to answer"><button data-voice="1" aria-pressed="${voice}"${IV_IO.canHear?'':' disabled'}>Speaking</button><button data-voice="0" aria-pressed="${!voice}">Typing</button></div><p class="lbl">${!IV_IO.canHear?'This browser can’t turn speech into text. Use Chrome, Edge or Safari to answer by voice.':voice?'Speaking is the better practice. Use headphones if you can.':'Type it the way you would say it.'}</p>
    ${voice?`<div class="iv-acr"><label class="iv-ac">Your accent <select id="iv-lang">${IV_ACCENTS.map(([k,t])=>`<option value="${k}"${k===lang?' selected':''}>${t}</option>`).join('')}</select></label></div>`:''}</section>${oldHTML()}</div>
    <aside class="gl iv-sum" aria-label="Your interview"><h2>Your interview</h2><dl><div><dt>For</dt><dd>${EN_WHO.find(w=>w[0]===who)[1]}</dd></div><div><dt>Length</dt><dd>${n} questions</dd></div><div><dt>Answers</dt><dd>${voice?'Spoken':'Typed'}</dd></div></dl>
    ${note?`<p class="iv-note" role="alert">${note}</p>`:''}${out?`<p class="iv-note">${EN_MSG.no_sessions}</p>`:''}${signHTML()}${!EN_ON||ENP.token?`<button class="cta" data-start${ready?'':' disabled'}>Start the interview</button>`:''}<p class="lbl">${EN_ON?'At the end, AI reviews your English. A session counts only when you get your review.':'You see your speed and filler words at the end. The AI review of your English opens soon.'}</p></aside></div>
    ${voice?'<p class="iv-priv"><b>About your microphone.</b> We only listen while you answer. Your browser turns your speech into text, and some browsers, such as Chrome, send the audio to their own speech service for that. This site doesn’t record or receive your voice.</p>':''}`;
    note='';google();if(focus)box.querySelector(focus)?.focus();
  }
  const oldHTML=()=>`${ENP.draft?`<section class="gl en-sv"><h2>You have answers without a review</h2><p class="iv-sub">From ${day(ENP.draft.d)}. They’re saved in this browser.</p><div class="hero-actions"><button class="cta ghost" data-draft>Open my answers</button><button class="btn" data-drop>Delete them</button></div></section>`:''}${ENP.last?`<section class="gl en-sv"><h2>Your last review</h2><p class="iv-sub">From ${day(ENP.last.d)}.</p><button class="cta ghost" data-last>Open it</button></section>`:''}`;
  const day=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long'});

  async function start(){
    const b=box.querySelector('[data-start]');if(b){b.disabled=true;b.textContent='Getting ready…';}
    IV_IO.warm();let meter=null,warn='';
    if(EN_ON)try{const j=await enCall('me');if(!j.left&&!j.admin){setup();return;}}catch(e){if(alive()){note=EN_MSG[e.message]||'The server can’t be reached. Check your connection and try again.';setup();}return;}
    if(voice&&!IV_PHONE&&!window.IV_NOMIC&&navigator.mediaDevices?.getUserMedia)
      try{meter=ivMeter(await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}}),v=>{if(S&&S.ph==='listen'){sky.style.setProperty('--v',Math.min(1,Math.sqrt(v)*2.2).toFixed(2));if(v>.02)S.heardAt=performance.now();}});}
      catch(e){warn=(e.name==='NotFoundError'?'No microphone was found':'The microphone isn’t allowed')+', so you can type your answers.';}
    if(!alive()){if(meter)meter.close();return;}
    const list=enPick(who,n,ENP.seen);ENP.seen=list.map(q=>q.id);enSave();
    S={at:'live',id:crypto.randomUUID?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join(''),list,i:0,log:[],meter,voice:voice&&!warn,warn,off:ENP.mute};
    S.tick=setInterval(()=>{if(!alive()){close();S=null;return;}hearing();},250);page(false);look('live');window.scrollTo(0,0);ask(true);
  }
  const stage=ph=>{S.ph=ph;const el=box.querySelector('.iv-stage');if(el)el.dataset.ph=ph;sky.dataset.ph=ph;if(ph!=='listen')sky.style.setProperty('--v',0);act();};
  const say=t=>{const o=box.querySelector('.iv-over');if(o){o.hidden=!t;o.textContent=t;}};
  async function ask(first){
    const q=S.list[S.i],s=S,i=S.i;Object.assign(S,{text:'',spoke:0,t0:0,heardAt:0,ph:'ask'});
    box.innerHTML=`<section class="iv-stage${S.meter?'':' iv-nom'}" data-ph="ask"><div class="gl iv-qp"><div class="iv-top"><span class="iv-no">Question ${i+1} of ${S.list.length}</span></div><div class="iv-bar" aria-hidden="true">${S.list.map((_,k)=>`<i class="${k<i?(S.log[k].t?'on':'sk'):k===i?'now':''}"></i>`).join('')}</div>
    <h2${q.q.length>90?' class="long"':''}>${esc(q.q)}</h2><details class="en-h"><summary>Need a hint?</summary><p>${esc(q.h)}</p></details>${S.warn?`<p class="iv-note" role="status">${S.warn}</p>`:''}<p class="iv-note iv-over" role="status" hidden></p></div>
    <div class="iv-duo"><div class="gl iv-p iv-int"><span class="iv-mic" aria-hidden="true">${IV_SPK}</span><div><h3>Interviewer</h3><p class="iv-it"></p></div></div><div class="gl iv-p iv-you"><div class="iv-yh"><div class="iv-mw"></div><div class="iv-turn"></div></div><div class="iv-said"></div></div></div>
    <div class="gl iv-dock"><div class="iv-act"></div><div class="iv-foot"><button class="btn" data-again>Repeat</button><button class="btn iv-mute" data-mute aria-pressed="${!!S.off}">${S.off?'Unmute':'Mute'}</button><button class="btn" data-skip>Skip</button><button class="btn" data-end>End interview</button></div></div></section>`;
    S.warn='';stage('ask');focusH();
    const ok=await IV_IO.say([first?IV_LINES.hi[0]:'',q.q],lang,S.off?'off':'rec');if(S!==s||S.i!==i||S.ph!=='ask')return;if(!ok&&!S.off)say('We couldn’t play the question. You can read it here.');answer();
  }
  function act(){const p=S.ph,a=box.querySelector('.iv-act'),h=box.querySelector('.iv-said');if(!a)return;
    box.querySelector('.iv-mw').innerHTML=p==='ready'?`<button class="iv-mic iv-tap" data-listen aria-label="Speak now">${IV_MIC}</button>`:`<span class="iv-mic" aria-hidden="true">${IV_MIC}</span>`;
    box.querySelector('.iv-it').textContent=p==='ask'?'Is asking the question':p==='saved'?'Is getting the next question ready':p==='type'?'Is waiting for your answer':'Is listening to you';
    const big=(t,s,x='')=>`<p class="iv-big-t"><span role="status">${t}</span>${s?`<small>${s}</small>`:''}</p>${x}`;
    box.querySelector('.iv-turn').innerHTML=p==='ask'?big('Listen first','It’s your turn right after the question.'):p==='ready'?big('Your turn to speak','Press the microphone, then answer.'):p==='wait'?big('Getting your microphone ready','If your browser asks, choose “Allow”.'):p==='listen'?big('Speak now','<span class="iv-hear" role="status">I’m listening</span><span class="iv-at" aria-hidden="true">0:00</span>'):p==='type'?big('Your turn to type','Write it the way you would say it.'):big('Got it. Your answer is saved.');
    if(p!=='type'&&p!=='listen')h.innerHTML='';
    a.innerHTML=p==='ask'?`<button class="cta ghost" data-answer>${S.voice?'Answer now':'Type now'}</button>`:p==='ready'||p==='wait'?'<button class="cta ghost" data-type>Type instead</button>':p==='listen'?'<button class="cta" data-submit>Submit answer</button><button class="cta ghost" data-type>Type instead</button>':p==='type'?`<button class="cta" data-submit>Submit answer</button>${S.voice?'<button class="cta ghost" data-listen>Speak instead</button>':''}`:'';}
  const answer=()=>S.voice?listen(true):type();
  const heard=t=>{const el=box.querySelector('.iv-said');if(el){el.innerHTML=`<p class="iv-tx">${t?esc(t):'<span>Your words appear here as you speak.</span>'}</p>`;el.firstChild.scrollTop=el.firstChild.scrollHeight;}};
  function hearing(){if(!S||S.ph!=='listen')return;const t=performance.now(),q=(t-(S.heardAt||S.t0))/1000,el=box.querySelector('.iv-hear'),c=box.querySelector('.iv-at');if(c)c.textContent=clock((t-S.t0)/1000);if(!el)return;
    const x=S.heardAt&&q<1.6?'I can hear you':!S.heardAt&&q>7?'I can’t hear you yet. Is the right microphone on?':S.heardAt&&q>6?'Still listening. Go on, or submit your answer.':'I’m listening';if(el.textContent!==x)el.textContent=x;}
  function listen(auto){
    const s=S,had=$('#iv-in')?.value.trim()||'';IV_IO.hush();Object.assign(S,{heardAt:0,text:'',pre:had});let on=false;stage('wait');
    const ready=()=>{if(on||S!==s||S.ph!=='wait')return;on=true;ivBeep();if(S.meter)S.meter.start();S.t0=performance.now();stage('listen');heard(S.pre);};
    try{S.rec=IV_IO.listen({lang,onReady:ready,onText:t=>{ready();if(S===s&&S.ph==='listen'){if(t!==S.text)S.heardAt=performance.now();S.text=t;heard([S.pre,t].filter(Boolean).join(' '));}},onFail:why=>{if(S!==s||S.ph!=='listen'&&S.ph!=='wait')return;S.rec=null;if(S.meter)S.meter.stop();if(auto&&why==='start'&&!S.text)return stage('ready');
      S.voice=false;type();say(/not-allowed/.test(why)?'The microphone isn’t allowed. You can type your answer.':'Speech recognition stopped. You can type your answer.');}});}
    catch(e){if(auto)return stage('ready');S.voice=false;type();}
  }
  async function type(){const s=S;let t=S.text||'';if(t)S.spoke=1;IV_IO.hush();S.ph='type';if(S.rec){const r=S.rec;S.rec=null;if(S.meter)S.meter.stop();t=await r.stop();if(S!==s)return;}
    S.t0=S.t0||performance.now();stage('type');box.querySelector('.iv-said').innerHTML='<label class="vh" for="iv-in">Your answer</label><textarea id="iv-in" rows="6" maxlength="4000" placeholder="Write it the way you would say it."></textarea>';const i=$('#iv-in');i.value=[S.pre,t].filter(Boolean).join(' ');S.pre='';i.focus();}
  async function again(){if(S.ph==='saved')return;const s=S,i=S.i,q=S.list[i].q,t=$('#iv-in')?.value||S.text;
    if(t||S.ph==='type'){if(S.ph!=='type')await type();if(S===s&&S.i===i)IV_IO.say([q],lang,'rec');return;}   // keep what was said, and go on in the text box
    if(S.rec){S.rec.stop();S.rec=null;if(S.meter)S.meter.stop();}stage('ask');await IV_IO.say([q],lang,'rec');if(S===s&&S.i===i&&S.ph==='ask')answer();}
  async function submit(){
    const s=S,q=S.list[S.i],p=S.ph;let t='',frames=null,v=null;if(p!=='listen'&&p!=='type')return;const secs=(performance.now()-S.t0)/1000;
    if(p==='listen'){const b=box.querySelector('[data-submit]');b.disabled=true;b.textContent='Saving your answer…';if(S.meter)frames=S.meter.stop();const r=S.rec;S.rec=null;t=(r?await r.stop():'')||S.text;if(S!==s)return;if(t)v=ivVoice(frames,t,secs);t=[S.pre,t].filter(Boolean).join(' ');S.pre='';
      if(!t){stage('ready');say('I didn’t hear an answer. Check that the right microphone is on, then try again, or type it.');return;}}
    else{t=$('#iv-in').value.trim();if(!t){say('Write an answer first, or skip the question.');$('#iv-in').focus();return;}}
    put({id:q.id,t:t.slice(0,4000),v,...((p==='listen'||S.spoke)&&{sp:1})});
  }
  function put(r){const s=S;S.log.push(r);IV_IO.hush();if(S.rec){S.rec.stop();S.rec=null;if(S.meter)S.meter.stop();}keep();const go=()=>{if(S!==s)return;S.i++;S.i<S.list.length?ask():check();};if(r.t){stage('saved');setTimeout(go,700);}else go();}
  // Answers stay in this browser until their review is ready, so a closed tab or a bad connection loses nothing.
  function keep(){const a=S.log.filter(r=>r.t);if(a.length)ENP.draft={id:S.id,d:ENP.draft&&ENP.draft.id===S.id?ENP.draft.d:Date.now(),a};else if(ENP.draft&&ENP.draft.id===S.id)delete ENP.draft;enSave();}
  const Q=enQ;
  function fromDraft(){close();S={at:'check',id:ENP.draft.id,log:ENP.draft.a.map(r=>({...r}))};page(false);check();}

  function check(msg){
    close();S.at='check';S.log=S.log.filter(r=>r.t);S.ph='done';look('done');page(false);if(!S.log.length){setup();return;}
    const can=S.log.filter(r=>enWords(r.t)>=5).length>=3,vs=voiceSum(),none=EN_ON&&ENP.token&&ENP.left===0&&!ENP.admin,sp=S.log.some(r=>r.sp);
    box.innerHTML=`<div class="en-c"><section class="gl"><h2>${EN_ON?sp?'Check what we heard':'Review your answers':'Well done. That was your interview'}</h2><p class="iv-sub">${EN_ON?sp?'Correct words that were heard wrongly. Leave your grammar as you said it, because that’s what gets reviewed.':'Correct typing mistakes if you like. Leave your grammar as it is, because that’s what gets reviewed.':'Read your answers again. Would you say them the same way? The AI review of your English opens soon.'}</p></section>${vs}
    ${S.log.map((r,i)=>`<section class="gl en-a"><h3><label for="en-t${i}">${esc(Q(r.id).q)}</label></h3><textarea id="en-t${i}" data-t="${i}" rows="4" maxlength="4000">${esc(r.t)}</textarea><p class="iv-ln2"><a href="${H(Q(r.id).l)}" target="_blank" rel="noopener">See how to answer this</a></p></section>`).join('')}
    <section class="gl iv-aic"><h3>${EN_ON?'Get your review':'Practice again'}</h3>${EN_ON?`<p class="iv-sub">This sends the text of your answers to our server and to Anthropic, whose AI reviews them. Your answers and the review are saved in your account. The AI can be wrong. <a href="${H('privacy')}" target="_blank" rel="noopener">Privacy</a></p>${can?'':`<p class="iv-note">${EN_MSG.too_short}</p>`}${none?`<p class="iv-note">${EN_MSG.no_sessions}</p>`:''}${ENP.token?'':signHTML()}`:''}
    <div class="hero-actions">${EN_ON&&ENP.token?`<button class="cta" data-getreview${can&&!none?'':' disabled'}>Review my English</button>`:''}<button class="cta ghost" data-new>${EN_ON?'Later':'Start again'}</button></div><p class="lbl iv-ais" role="status">${msg||note||''}</p></section></div>`;note='';google();focusH();
  }
  function voiceSum(){const v=S.log.map(r=>r.v).filter(x=>x&&x.words>=8);if(!v.length)return'';const w=Math.round(v.reduce((t,x)=>t+x.wpm,0)/v.length),c={};let f=0;v.forEach(x=>{f+=x.fill.n;x.fill.top.forEach(([k,m])=>{c[k]=(c[k]||0)+m;});});const top=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,m])=>`“${esc(k)}” ${m}×`).join(', ');
    return `<section class="gl"><h3>How you sounded</h3><dl class="iv-v"><div class="${w>=105&&w<=175?'good':'part'}"><dt>Pace</dt><dd><b>${w} words a minute</b><span>${w<105?'A bit slow.':w>175?'Fast. Pause after each idea.':'Good.'} Between 110 and 170 is easy to follow.</span></dd></div><div class="${f>v.length*2?'part':'good'}"><dt>Filler words</dt><dd><b>${f||'None heard'}</b><span>${top||'Well done.'}</span></dd></div></dl></section>`;}
  async function review(){
    const s=S,b=box.querySelector('[data-getreview]'),st=box.querySelector('.iv-ais'),body={id:S.id,w:who,answers:S.log.map(r=>({id:r.id,t:r.t}))};if(!b||b.disabled)return;b.disabled=true;box.querySelectorAll('[data-t]').forEach(t=>{t.readOnly=true;});
    const t0=performance.now();S.wait=setInterval(()=>{if(S!==s||!st.isConnected){clearInterval(s.wait);return;}const t=(performance.now()-t0)/1000;st.textContent=t<12?'Reading your answers…':t<30?'Writing your corrections…':'Almost ready. This can take a minute.';},500);st.textContent='Reading your answers…';
    let j=null,err='';for(let k=0;k<20&&!j;k++){try{j=await enCall('english',body);}catch(e){if(S!==s||!alive())return;if(e.message!=='working'){err=EN_MSG[e.message]||EN_FAIL;break;}await new Promise(r=>setTimeout(r,6000));}}   // working: an earlier try is still running
    clearInterval(s.wait);if(j&&j.review){ENP.last={id:s.id,d:Date.now(),r:j.review,a:s.log.map(r=>({id:r.id,t:r.t}))};if(ENP.draft&&ENP.draft.id===s.id)delete ENP.draft;enSave();}
    if(S!==s||!alive())return;if(j&&j.review)result();else check(err||EN_FAIL);
  }
  function result(){
    close();S={at:'result'};page(false);look('done');const {r,a}=ENP.last;
    box.innerHTML=enResultHTML(r,a,'Your English in this interview',`<section class="gl iv-aic"><p class="iv-sub">The AI can be wrong. Words in [square brackets] are for you to fill in. This review is saved in <a href="${H('interview-history')}">your account</a>.</p><div class="hero-actions"><button class="cta" data-new>${ENP.left?'Start another session':'Back to the start'}</button></div>${ENP.left?'':`<p class="lbl">${EN_MSG.no_sessions} You can read this review as often as you like.</p>`}</section>`);focusH();
  }
  box.oninput=e=>{const t=e.target.dataset.t;if(t!=null&&S&&S.at==='check'){S.log[t].t=e.target.value;ENP.draft={id:S.id,d:ENP.draft?.d||Date.now(),a:S.log.filter(r=>r.t.trim())};enSave();const b=box.querySelector('[data-getreview]');if(b)b.disabled=ENP.left===0&&!ENP.admin||S.log.filter(r=>enWords(r.t)>=5).length<3;}};
  box.onchange=e=>{if(e.target.id==='iv-lang'){lang=e.target.value;ENP.lang=lang;enSave();}};
  box.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&e.target.id==='iv-in'){e.preventDefault();submit();}};
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    if(d.who){const first=!who;who=d.who;setup(first?'':`[data-who="${who}"]`);if(first)focusH();}else if(d.n){n=+d.n;setup(`[data-n="${n}"]`);}else if(d.voice){voice=d.voice==='1';setup(`[data-voice="${d.voice}"]`);}
    else if('start'in d)start();else if('answer'in d)answer();else if('listen'in d)listen();else if('type'in d)type();else if('submit'in d)submit();
    else if('skip'in d){if(S.ph!=='saved')put({id:S.list[S.i].id,t:''});}else if('end'in d){if(S.ph!=='saved')check();}
    else if('again'in d)again();
    else if('mute'in d){S.off=!S.off;ENP.mute=S.off;enSave();b.textContent=S.off?'Unmute':'Mute';b.setAttribute('aria-pressed',S.off);if(S.off&&S.ph==='ask'){IV_IO.hush();answer();}}
    else if('getreview'in d)review();else if('new'in d)setup();else if('draft'in d)fromDraft();else if('last'in d)result();else if('drop'in d){delete ENP.draft;enSave();setup();}
    else if('hear'in d)enHear(b,ENP.last,lang);
    else if('out'in d){acOut();setup();}};
  setup();
  if(EN_ON&&ENP.token){const was=ENP.left;enCall('me').catch(()=>{}).then(()=>{if(alive()&&S&&S.at==='setup'&&(ENP.left!==was||!ENP.token))setup();});}
}
