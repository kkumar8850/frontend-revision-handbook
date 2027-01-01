// The mock interview: level, time and topics, questions read aloud, answers by voice or keyboard, and feedback.
const ivLoad=ids=>Promise.resolve();
const IVKEY='fe-mock-v1';let IVP={};try{IVP=JSON.parse(localStorage.getItem(IVKEY)||'{}')||{}}catch(e){IVP={}}
const ivSave=()=>{try{localStorage.setItem(IVKEY,JSON.stringify(IVP))}catch(e){}};
const IV_LEVELS=[['j','0 to 2 years','Core ideas, definitions and simple tasks.'],['m','2 to 5 years','How things work, trade-offs and common problems.'],['s','5 years or more','Design, scale, and situations without one right answer.'],['l','Team delivery','Lead a rollout, coach engineers and resolve competing priorities.'],['a','System design','Define boundaries, manage failure and plan migrations.']];
const IV_ACCENTS=[['en-IN','English (India)'],['en-US','English (US)'],['en-GB','English (UK)'],['en-AU','English (Australia)']];
const IV_MIX={j:{j:.8,m:.2,s:0},m:{j:.2,m:.6,s:.2},s:{j:0,m:.5,s:.5},l:{l:.6,s:.4},a:{a:.6,s:.4}};
const IV_PER=3;   // minutes for one question, on average
const IV_PHONE=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform);

let ivAc=null;const ivAudio=()=>{ivAc=ivAc||new (window.AudioContext||window.webkitAudioContext)();if(ivAc.state==='suspended'&&ivAc.resume)ivAc.resume();return ivAc;};
// Recordings of the interviewer (voice/<hash>.mp3, made by tools/voice_build.py). They're fetched one question ahead.
const IV_CLIPS={};const ivGet=s=>{const k=ivClip(s);return IV_CLIPS[k]||(IV_CLIPS[k]=fetch((window.IV_VOICE_BASE||(PATHMODE?BASE:'')+'voice/')+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>ivAudio().decodeAudioData(b,ok,no))).catch(()=>{setTimeout(()=>delete IV_CLIPS[k],5000);return null;}));};
const ivPlay=(b,me)=>new Promise(res=>{try{const c=ivAudio(),n=c.createBufferSource();n.buffer=b;n.connect(c.destination);IV_IO.src=n;let off=false;const end=ok=>{if(off)return;off=true;clearTimeout(t);res(ok);};const t=setTimeout(()=>end(c.state==='running'),b.duration*1000+900);n.onended=()=>end(true);n.start();if(IV_IO.turn!==me)n.stop();}catch(e){res(false);}});
// Browser voices differ a lot. The natural ones first, the joke voices and the oldest ones never.
const IV_BADV=/albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|princess|espeak|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i;
const ivRank=(v,lang)=>{const l=v.lang.replace('_','-');return (/natural|neural/i.test(v.name)?60:/premium|siri/i.test(v.name)?50:/enhanced/i.test(v.name)?42:/google/i.test(v.name)?38:/online/i.test(v.name)?34:/samantha|karen|daniel|moira|serena|ava|allison/i.test(v.name)?14:/compact|desktop/i.test(v.name)?-6:0)+(l===lang?12:0)-(IV_BADV.test(v.name)?200:0);};
const ivVoices=lang=>{try{return speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&&!IV_BADV.test(v.name)).sort((a,b)=>ivRank(b,lang)-ivRank(a,lang));}catch(e){return[];}};
async function ivTalk(s,lang,vox,me){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;
  for(let i=0;i<8&&!speechSynthesis.getVoices().length;i++)await new Promise(r=>setTimeout(r,100));   // some browsers load their voices late
  const vs=ivVoices(lang);let v=vs.find(x=>x.name===vox)||vs[0],spare=vs.find(x=>x!==v&&x.localService);
  // Sentence by sentence, with a short breath in between, sounds less like a list being read.
  for(const t of s.split(/(?<=[.?!])\s+/)){if(IV_IO.turn!==me)return true;
    const one=()=>new Promise(res=>{let began=0;const t0=performance.now(),u=new SpeechSynthesisUtterance(t);u.lang=v?v.lang.replace('_','-'):lang;u.rate=.96;if(v)u.voice=v;let off=false;const end=ok=>{if(off)return;off=true;clearTimeout(tm);res(ok);},tm=setTimeout(()=>end(!!began),2500+t.length*110);   // some browsers never report the end
      u.onstart=u.onboundary=()=>{began=1;};u.onend=()=>end(!!began||performance.now()-t0>600);u.onerror=()=>end(false);   // a voice that doesn't work ends at once, without a start
      setTimeout(()=>{if(!began&&!off&&!speechSynthesis.speaking)end(false);},2000);setTimeout(()=>{if(IV_IO.turn!==me)return end(true);speechSynthesis.speak(u);},60);});
    let ok=await one();if(!ok&&spare&&IV_IO.turn===me){v=spare;spare=null;ok=await one();}
    if(!ok)return false;await new Promise(r=>setTimeout(r,140));}
  return true;}
// Voice in and out. A page that isn't allowed to use the microphone (the private preview) sets IV_NOMIC.
const IV_IO={
  canHear:!window.IV_NOMIC&&!!(window.SpeechRecognition||window.webkitSpeechRecognition),
  // Called from a click, so the browser lets sound play later on.
  warm(){try{ivAudio();speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}},
  hush(){IV_IO.turn=(IV_IO.turn||0)+1;if(IV_IO.src){try{IV_IO.src.stop();}catch(e){}IV_IO.src=null;}try{speechSynthesis.cancel();}catch(e){}},
  // Says the lines one after another. vox: 'rec' plays the recordings, 'off' says nothing, anything else is the name of a browser voice.
  // A line without a recording is spoken by the best voice the browser has. Resolves to false when nothing could be heard.
  async say(lines,lang,vox){
    IV_IO.hush();const me=IV_IO.turn;let ok=true;if(vox==='off')return true;
    for(const t of lines.filter(Boolean)){const s=ivSpeak(t);let done=false;
      if(!vox||vox==='rec'){const b=await ivGet(s);if(IV_IO.turn!==me)return ok;if(b)done=await ivPlay(b,me);}
      if(!done&&IV_IO.turn===me)ok=await ivTalk(s,lang,vox,me)&&ok;if(IV_IO.turn!==me)return ok;await new Promise(r=>setTimeout(r,180));}
    return ok;},
  listen({lang,onReady,onText,onFail}){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition,once=/Android/i.test(navigator.userAgent);   // Android repeats itself in continuous mode
    let done='',part='',live=true,r=null,bad=0,resolve=null;const text=()=>(done+' '+part).replace(/\s+/g,' ').trim();
    const open=()=>{r=new R();r.lang=lang;r.interimResults=true;r.continuous=!once;r.maxAlternatives=1;let mine='';
      r.onresult=e=>{let f='',p='';for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript;e.results[i].isFinal?f+=' '+t:p+=' '+t;}mine=f;part=f+' '+p;bad=0;onText(text());};
      r.onstart=()=>onReady();
      r.onerror=e=>{if(/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(e.error)){live=false;onFail(e.error);}else if(e.error==='network'&&++bad>2){live=false;onFail('network');}};
      // What was still being recognised when a session ended is kept, so no words are lost between sessions.
      r.onend=()=>{done=(done+' '+(mine.trim()&&!part.trim()?mine:part)).trim();part='';mine='';if(resolve){resolve(text());resolve=null;}else if(live)setTimeout(()=>{if(live&&!resolve)try{open();}catch(e){onFail('start');}},120);};
      r.start();};
    open();
    return{stop(){live=false;return new Promise(res=>{const t=setTimeout(()=>{resolve=null;res(text());},1800);resolve=x=>{clearTimeout(t);res(x);};try{r.stop();}catch(e){clearTimeout(t);resolve=null;res(text());}});},text};}
};
// Loudness and pitch from the microphone. Phones let only one thing use the microphone at a time, so there it stays with the speech recognition.
function ivMeter(stream,onLevel){
  const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),an=ctx.createAnalyser();an.fftSize=2048;ctx.createMediaStreamSource(stream).connect(an);
  const buf=new Float32Array(an.fftSize);let frames=[],on=false,t0=0;
  const t=setInterval(()=>{an.getFloatTimeDomainData(buf);let s=0;for(const x of buf)s+=x*x;const v=Math.sqrt(s/buf.length);if(on){const at=(performance.now()-t0)/1000;frames.push({t:at,v,f:v>.008&&frames.length%2?ivPitch(buf,ctx.sampleRate):0});}onLevel(on?v:0);},50);
  const mic=v=>stream.getTracks().forEach(x=>{x.enabled=v;});mic(false);   // silent, except during an answer
  return{start(){mic(true);frames=[];t0=performance.now();on=true;ctx.resume&&ctx.resume();},stop(){on=false;mic(false);return frames;},close(){clearInterval(t);stream.getTracks().forEach(x=>x.stop());ctx.close&&ctx.close().catch(()=>{});}};
}
const IV_SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const IV_MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function ivBeep(){try{ivAudio();const t=ivAc.currentTime;[[660,0],[880,.11]].forEach(([f,d])=>{const o=ivAc.createOscillator(),g=ivAc.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.14);o.connect(g).connect(ivAc.destination);o.start(t+d);o.stop(t+d+.16);});}catch(e){}}
const ivAny=a=>a[Math.floor(Math.random()*a.length)];

function mountMock(page0={}){
  const box=$('#mock');if(!box)return;
  if(MOCKSET){IVP.mods=[MOCKSET];MOCKSET=null;}else if(page0.mods)IVP.mods=page0.mods;
  let lvl=IVP.lvl||'',mins=IVP.min||30,mods=new Set((IVP.mods||['js','react']).filter(id=>M.some(m=>m.id===id)&&!trackOf(id).talk)),voice=IVP.voice!==false&&IV_IO.canHear,lang=IVP.lang||(/Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'en-IN':(IV_ACCENTS.find(a=>a[0]===navigator.language)||IV_ACCENTS[1])[0]),missed=false,vox=IVP.vox||'rec',sumOpen=false;
  let S=null;   // the running interview
  // The sound wave behind the glass panels. It moves with the interviewer's voice, then with yours.
  const sky=document.createElement('div');sky.className='iv-sky';sky.innerHTML=waveHTML(homeX());$('#main').prepend(sky);
  const look=k=>{document.body.dataset.iv=k;sky.dataset.ph=k;};
  let sub=(TRACKS.find(t=>t.groups.some(g=>g[2].some(id=>mods.has(id))))||TRACKS[0]).id,test=null;   // the open subject in Topics, and the microphone test
  const endTest=()=>{if(test){clearTimeout(test.t);test.m.close();test=null;sky.style.setProperty('--v',0);sky.classList.remove('on');}};
  const page=on=>{const p=box.parentElement.querySelector('.mk-i');if(p)p.hidden=!on;document.querySelector('.lhead')?.classList.toggle('iv-on',!on);};
  const clock=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
  const focusH=()=>{const h=box.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}box.getBoundingClientRect().top<0&&box.scrollIntoView({block:'start'});};
  const need=()=>Math.round(mins/IV_PER);
  const have=()=>{const c={j:0,m:0,s:0,l:0,a:0};M.filter(m=>mods.has(m.id)).forEach(m=>{const k=lvCount(m);for(const x in c)c[x]+=k[x];});return c;};
  const saved=()=>Object.keys(QM).filter(k=>QM[k]==='again'&&M.some(m=>m.secs.some(s=>k.startsWith(s.id+':'))));

  function setup(focus){
    close();S=null;page(true);IVP.lvl=lvl;IVP.min=mins;IVP.mods=[...mods];IVP.voice=voice;IVP.lang=lang;IVP.vox=vox;ivSave();
    const c=have(),again=saved().length,hist=IVP.hist||[],mix=IV_MIX[lvl||'m'],own=lvl?c[lvl]:0,few=lvl&&!missed&&own<Math.round(need()*mix[lvl]),ready=lvl&&(missed?again:mods.size);
    endTest();look('setup');const T=TRACKS.find(t=>t.id===sub),ids=t=>t.groups.flatMap(g=>g[2]),picked=M.filter(m=>mods.has(m.id)),len=mins===60?'1 hour':mins+' minutes',canTest=voice&&!window.IV_NOMIC&&navigator.mediaDevices?.getUserMedia;
    box.innerHTML=`<div class="iv-set${lvl?'':' first'}"><div class="iv-ps">
    <section class="gl iv-lvp"><h2>${lvl?'Your level':'First, pick your level'}</h2><div class="iv-lv" role="group" aria-label="Level">${IV_LEVELS.map(([k,y,t])=>`<button data-lvl="${k}" aria-pressed="${k===lvl}"><b>${LEVELS[k]}</b><span>${y}</span><small>${t}</small></button>`).join('')}</div></section>
    ${!lvl?'':`<section class="gl"><h2>Length</h2><div class="iv-opt" role="group" aria-label="Length">${[[30,'30 min'],[45,'45 min'],[60,'1 hour']].map(([n,t])=>`<button data-min="${n}" aria-pressed="${n===mins}">${t}</button>`).join('')}</div><p class="lbl">${need()} questions, ${missed?'in random order':lvl==='l'||lvl==='a'?LEVELS[lvl]+' questions first':'easier ones first'}. It ends after the last question, or when the time is up.</p></section>
    <section class="gl"><h2>How you answer</h2><div class="iv-opt" role="group" aria-label="How to answer"><button data-voice="1" aria-pressed="${voice}"${IV_IO.canHear?'':' disabled'}>Speaking</button><button data-voice="0" aria-pressed="${!voice}">Typing</button></div>
    <p class="lbl" id="iv-test" role="status">${!IV_IO.canHear?'This browser can’t turn speech into text. Use Chrome, Edge or Safari to answer by voice. The questions are still read aloud.':voice?'Use headphones if you can.':'Voice feedback needs spoken answers.'}</p>
    <div class="iv-acr">${canTest?'<button class="btn" data-test>Test microphone</button>':''}${voice?`<label class="iv-ac">Your accent <select id="iv-lang">${IV_ACCENTS.map(([k,t])=>`<option value="${k}"${k===lang?' selected':''}>${t}</option>`).join('')}</select></label>`:''}</div>
    <div class="iv-acr iv-vx"><label class="iv-ac">Interviewer’s voice <select id="iv-vox"><option value="rec"${vox==='rec'?' selected':''}>Natural (recommended)</option>${ivVoices(lang).slice(0,8).map(v=>`<option value="${esc(v.name)}"${vox===v.name?' selected':''}>${esc(v.name.replace(/ \(.*\)$/,''))}</option>`).join('')}<option value="off"${vox==='off'?' selected':''}>No voice, I’ll read</option></select></label><button class="btn" data-sample${vox==='off'?' disabled':''}>Listen</button></div></section>
    <section class="gl iv-tps"><div class="iv-tph"><h2>Topics <span class="iv-cnt">${mods.size} selected</span></h2><span><button class="lk" data-every${mods.size===M.filter(m=>!trackOf(m.id).talk).length?' disabled':''}>Select all</button><button class="lk" data-none${mods.size?'':' disabled'}>Clear all</button></span></div>
    <p class="lbl iv-look" id="iv-look">Look through the subjects, and tick the topics you want.</p><div class="iv-subs" role="group" aria-labelledby="iv-look">${TRACKS.filter(t=>!t.talk).map(t=>{const n=ids(t).filter(id=>mods.has(id)).length;return `<button data-sub="${t.id}" aria-pressed="${t.id===sub}">${esc(t.title)}${n?`<i aria-label="${n} selected">${n}</i>`:''}</button>`;}).join('')}</div>
    <p class="iv-seen">Showing ${esc(T.title)}: ${ids(T).filter(id=>mods.has(id)).length} of ${ids(T).length} selected</p>
    <div class="mk-mods" role="group" aria-label="${esc(T.title)} topics">${ids(T).map(id=>M.find(m=>m.id===id)).map(m=>`<button data-m="${m.id}" aria-pressed="${mods.has(m.id)}" style="--mc:${MC(m.id)}">${esc(m.title)}</button>`).join('')}</div>
    ${!missed&&mods.size&&(lvl==='l'||lvl==='a')?`<p class="iv-note">We aim for ${Math.round(need()*mix[lvl])} ${LEVELS[lvl]} questions and ${need()-Math.round(need()*mix[lvl])} Senior questions.${few?` Your selection has ${own} ${LEVELS[lvl]} ${own===1?'question':'questions'}. Add topics to avoid a shorter interview or extra Senior and Mid-level questions.`:''}</p>` : few&&mods.size?`<p class="iv-note">These topics have only ${own} ${LEVELS[lvl].toLowerCase()} ${own===1?'question':'questions'}. Other levels will fill the remaining slots. Add topics for more questions at your level.</p>`:''}
    ${again||missed?`<label class="mk-again"><input type="checkbox" id="mk-missed"${missed?' checked':''}> Only questions I missed before (${again}), from any topic</label>`:''}</section>`}</div>
    ${!lvl?'':`<aside class="gl iv-sum" aria-label="Your interview"><h2>Your interview</h2><dl><div><dt>Level</dt><dd>${LEVELS[lvl]}</dd></div><div><dt>Length</dt><dd>${len}</dd></div><div><dt>Answers</dt><dd>${voice?'Spoken':'Typed'}</dd></div></dl>
    <div class="iv-sumt">${missed?`<p>${again} missed ${again===1?'question':'questions'}</p>`:picked.length?`<p class="iv-sumh"><b>${picked.length} ${picked.length===1?'topic':'topics'} selected</b>${picked.length>6?`<button class="lk" data-more aria-expanded="${sumOpen}" aria-controls="iv-chips">${sumOpen?'Show fewer':'Show all'}</button>`:''}</p><ul id="iv-chips">${(sumOpen?picked:picked.slice(0,6)).map(m=>`<li style="--mc:${MC(m.id)}">${esc(m.title)}<button data-drop="${m.id}" aria-label="Remove ${esc(m.title)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></li>`).join('')}${!sumOpen&&picked.length>6?`<li class="more">and ${picked.length-6} more</li>`:''}</ul>`:'<p>No topics selected yet</p>'}</div>
    <button class="cta" data-start${ready?'':' disabled'}>Start the ${mins===60?'1 hour':mins+' minute'} interview</button><p class="lbl"${ready?'':' role="status"'}>${ready?'You see your results at the end, as in a real interview.':missed?'You have no missed questions yet.':'Choose at least one topic.'}</p></aside>`}</div>
    ${lvl&&hist.length?`<section class="gl iv-last"><h2>Your last interviews</h2><ul class="iv-hist">${hist.slice(0,5).map(h=>`<li><b>${h.s}%</b><span>${LEVELS[h.l]}</span><span>${h.n} ${h.n===1?'answer':'answers'}</span><span>${new Date(h.d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span></li>`).join('')}</ul></section>`:''}
    ${lvl&&voice?'<p class="iv-priv"><b>About your microphone.</b> We only listen while you answer, and your browser asks you before the first time. Your browser turns your speech into text, and some browsers, such as Chrome, send the audio to their own speech service for that. This site doesn’t record or receive it.</p>':''}`;
    if(focus)box.querySelector(focus)?.focus();
  }

  async function micTest(){
    if(test){endTest();setup('[data-test]');return;}
    const b=box.querySelector('[data-test]'),say=t=>{const e=$('#iv-test');if(e&&e.textContent!==t)e.textContent=t;};let heard=false;
    try{const m=ivMeter(await navigator.mediaDevices.getUserMedia({audio:true}),x=>{if(!b.isConnected){endTest();return;}sky.style.setProperty('--v',Math.min(1,Math.sqrt(x)*2.2).toFixed(2));if(x>.03&&!heard){heard=true;say('We can hear you. Your microphone works.');}});
      if(!b.isConnected){m.close();return;}m.start();test={m,t:setTimeout(()=>{endTest();if(b.isConnected){b.textContent='Test again';if(!heard)say('We didn’t hear anything. Check which microphone your browser uses.');}},8000)};sky.classList.add('on');b.textContent='Stop the test';say('Say something. The wave moves with your voice.');}
    catch(e){say(e.name==='NotFoundError'?'No microphone was found.':'The microphone isn’t allowed. You can allow it in the address bar.');}
  }

  // Before the first spoken interview: what the microphone is for, and what the browser does with the sound.
  async function before(){
    if(!voice||IVP.mic)return start();
    try{const p=await navigator.permissions.query({name:'microphone'});if(p.state==='granted'){IVP.mic=1;ivSave();return start();}}catch(e){}
    endTest();box.innerHTML=`<section class="gl iv-ask"><h2>Before you speak</h2><ul><li><b>Your browser will ask to use the microphone.</b> Choose “Allow”. We only listen while you answer, but your browser may show the microphone as in use until the interview ends.</li><li><b>Your browser turns your speech into text.</b> Some browsers, such as Chrome, send the audio to their own speech service for that.</li><li><b>This site doesn’t record or receive your voice.</b> Your answers are marked in this browser, and only your scores are saved here.</li></ul><div class="hero-actions"><button class="cta" data-go-mic>Allow the microphone and start</button><button class="cta ghost" data-go-type>Type my answers instead</button><button class="btn" data-back>Back</button></div></section>`;focusH();
  }
  async function start(only){
    const b=box.querySelector('[data-start],[data-go-mic],[data-retry]');if(b){b.disabled=true;b.textContent='Getting your questions ready…';}
    IV_IO.warm();let meter=null,warn='';const root=box;
    if(voice&&!IV_PHONE&&!window.IV_NOMIC&&navigator.mediaDevices?.getUserMedia){
      try{meter=ivMeter(await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}}),v=>level(v));IVP.mic=1;ivSave();}
      catch(e){voice=false;warn=e.name==='NotFoundError'?'No microphone was found, so you can type your answers.':'The microphone isn’t allowed, so you can type your answers. To use your voice, allow it in the address bar and start again.';}
    }
    const keys=only?only.map(x=>x.k):missed?saved():null,ids=keys?[...new Set(keys.map(k=>M.find(m=>m.secs.some(s=>k.startsWith(s.id+':'))).id))]:[...mods];
    try{await ivLoad(ids);}catch(e){if(meter)meter.close();setup();box.insertAdjacentHTML('afterbegin','<p class="iv-note" role="alert">The questions could not load. Check your connection and try again.</p>');return;}
    if(!root.isConnected){if(meter)meter.close();return;}
    const ms=M.filter(m=>ids.includes(m.id)),freq=ivFreq(ms.flatMap(m=>m.secs.flatMap(s=>s.iq.map(q=>q[1])))),n=need();let list;const key=x=>Object.assign(x,{k:qKey(x.s,x.q)});
    if(keys){const all=ivPool(M.filter(m=>m.secs.some(s=>s.iq)),M,lvOf,ms).map(key);list=shuffle(all.filter(x=>keys.includes(x.k)));if(!only)list=list.slice(0,n);}
    else list=ivPick(ivPool(ms,M,lvOf).map(key),{n,lvl,mix:IV_MIX[lvl],freq,recent:IVP.seen||[],code:voice?2:3,mixUp:shuffle});
    if(!list.length){if(meter)meter.close();missed=false;setup();return;}
    if(!warn&&!keys&&list.length<n)warn=`These topics have ${list.length} different questions for this level, so the interview has ${list.length} and not ${n}. Add topics to get more.`;
    if(!keys){IVP.seen=[...list.map(x=>x.k),...(IVP.seen||[])].slice(0,120);ivSave();}
    // log: every question that was asked, in order. A skipped one keeps its number.
    S={list,freq,i:0,log:[],left:mins*60,total:mins*60,phase:'ask',meter,voice,warn,last:performance.now(),lang,vox,again:!!keys};
    endTest();S.tick=setInterval(tick,250);page(false);look('live');window.scrollTo(0,0);ask(true);
  }
  function tick(){
    if(!S)return;if(!box.isConnected){close();return;}
    const n=performance.now(),d=(n-S.last)/1000;S.last=n;hearing();
    S.left-=d;const el=box.querySelector('.iv-t');if(el){el.textContent=clock(S.left);el.classList.toggle('soon',S.left<300);}
    // A computer that was asleep comes back with a big jump, so the last minute only counts time that was really there.
    if(S.left<=0&&!S.over){S.over=true;S.grace=61;box.querySelector('.iv-left')?.classList.add('out');}
    // When the time is up, there's one more minute for the answer that's being given. Then it's submitted as it is.
    if(S.over&&S.phase!=='saved'&&S.phase!=='done'){S.grace-=Math.min(d,1);const o=box.querySelector('.iv-over');if(o&&S.phase!=='end'){o.hidden=false;const t=S.phase==='ask'||S.phase==='ready'?'Time’s up. Your answers are saved.':`Time’s up. You have ${Math.min(60,Math.max(0,Math.ceil(S.grace/10)*10))} seconds to finish this answer. The others are saved.`;if(o.textContent!==t)o.textContent=t;}
      if(S.phase==='ask'||S.phase==='ready'||S.grace<=0){S.cut=true;last();}}
  }
  // The time is over: keep what has been said or typed for this question, then show the results.
  async function last(){const p=S.phase;if((p==='listen'&&ivWords(S.text).length>2)||(p==='type'&&ivWords($('#iv-in')?.value||'').length>2))return submit(true);report();}
  function close(){if(!S)return;clearInterval(S.tick);IV_IO.hush();if(S.rec){S.rec.stop();S.rec=null;}if(S.meter){S.meter.close();S.meter=null;}}
  function level(v){if(!S||S.phase!=='listen')return;sky.style.setProperty('--v',Math.min(1,Math.sqrt(v)*2.2).toFixed(2));if(v>.02)S.heardAt=performance.now();}
  // Says what the interviewer notices, so it's always clear that someone is listening.
  function hearing(){if(S.phase!=='listen')return;const n=performance.now(),q=(n-(S.heardAt||S.t0))/1000,el=box.querySelector('.iv-hear'),c=box.querySelector('.iv-at');if(c)c.textContent=clock((n-S.t0)/1000);if(!el)return;
    const t=S.heardAt&&q<1.6?'I can hear you':!S.heardAt&&q>7?'I can’t hear you yet. Is the right microphone on?':S.heardAt&&q>6?'Still listening. Go on, or submit your answer.':'I’m listening';
    if(el.textContent!==t)el.textContent=t;box.querySelector('.iv-stage').classList.toggle('iv-live',t==='I can hear you');sky.classList.toggle('live',!S.meter&&t==='I can hear you');}

  const SPK=()=>S.vox==='off'?'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  const muteHTML=()=>`<button class="btn iv-mute" data-mute aria-pressed="${S.vox==='off'}"><svg viewBox="0 0 24 24" aria-hidden="true">${SPK()}</svg>${S.vox==='off'?'Unmute':'Mute'}</button>`;
  async function ask(first){
    const x=S.list[S.i],at=S.i,n=S.list.length,q=x.a;S.phase='ask';S.text='';S.pre='';S.t0=0;S.heardAt=0;S.typed=false;const s=S;
    box.innerHTML=`<section class="iv-stage${S.meter?'':' iv-nom'}${x.fix.impl?' iv-code':''}" data-ph="ask"><div class="gl iv-qp"><div class="iv-top"><span class="iv-no">Question ${S.i+1} of ${n}</span><span class="iv-of">${esc(x.m.title)} ${lvChipOf(x.l)}</span><span class="iv-left"><span class="iv-t" role="timer" aria-label="Time left">${clock(S.left)}</span> left</span></div><div class="iv-bar" aria-hidden="true">${S.list.map((_,i)=>`<i class="${i<S.i?(S.log[i]&&S.log[i].skip?'sk':'on'):i===S.i?'now':''}"></i>`).join('')}</div>
    <h2${q.text.length>90?' class="long"':''}>${q.html}</h2>${q.code?`<pre class="iv-src nocopy"><code>${esc(q.code)}</code></pre>`:''}${S.warn?`<p class="iv-note" role="status">${S.warn}</p>`:''}<p class="iv-note iv-over" role="status" hidden></p></div>
    <div class="iv-duo"><div class="gl iv-p iv-int"><span class="iv-mic" aria-hidden="true">${IV_SPK}</span><div><h3>Interviewer</h3><p class="iv-it"></p></div></div>
    <div class="gl iv-p iv-you"><div class="iv-yh"><div class="iv-mw"></div><div class="iv-turn"></div></div><div class="iv-said"></div></div></div>
    <div class="gl iv-dock"><div class="iv-act"></div><div class="iv-foot"><button class="btn" data-again>Repeat</button>${muteHTML()}<button class="btn" data-skip>Skip</button><button class="btn" data-end>End interview</button></div></div></section>`;sky.dataset.ph='ask';
    S.warn='';act();focusH();if(S.list[S.i+1]&&S.vox==='rec')ivGet(ivSpeak(S.list[S.i+1].a.say));
    const lead=first?ivAny(IV_LINES.hi):S.i===n-1&&n>2?IV_LINES.last[0]:ivAny(S.log[S.i-1]&&S.log[S.i-1].skip?IV_LINES.skip:IV_LINES.go);
    const ok=await IV_IO.say([lead,q.say,x.fix.impl&&!S.toldCode?IV_LINES.code[0]:''],S.lang,S.vox);if(x.fix.impl)S.toldCode=true;
    if(S!==s||S.i!==at||S.phase!=='ask')return;S.mute=!ok;answer();
  }
  const lvChipOf=k=>`<span class="lv lv-${k}">${LEVELS[k]}</span>`;
  const stage=ph=>{S.phase=ph;const el=box.querySelector('.iv-stage');if(el)el.dataset.ph=ph;sky.dataset.ph=ph;if(ph!=='listen'){sky.style.setProperty('--v',0);sky.classList.remove('live');}act();};
  function act(){const a=box.querySelector('.iv-act'),t=box.querySelector('.iv-turn'),h=box.querySelector('.iv-said');if(!a)return;const p=S.phase;
    box.querySelector('.iv-mw').innerHTML=p==='ready'?`<button class="iv-mic iv-tap" data-listen aria-label="Speak now">${IV_MIC}</button>`:`<span class="iv-mic" aria-hidden="true">${IV_MIC}</span>`;
    box.querySelector('.iv-it').textContent=p==='ask'?(S.vox==='off'?'Is muted. The question is on the screen':'Is asking the question'):p==='saved'?(S.i<S.list.length-1&&!S.over&&!S.fin?'Is getting the next question ready':'Is getting your results ready'):p==='type'?'Is waiting for your answer':p==='wait'?'Is waiting for your microphone':p==='ready'?'Is ready when you are':'Is listening to you';
    t.innerHTML=p==='ask'?`<p class="iv-big-t" role="status">Listen first<small>It’s your turn right after the question.</small></p>`
      :p==='ready'?`<p class="iv-big-t" role="status">Your turn to speak<small>Press the microphone, then give your answer.</small></p>`
      :p==='wait'?'<p class="iv-big-t" role="status">Getting your microphone ready<small>If your browser asks, choose “Allow”.</small></p>'
      :p==='listen'?`<p class="iv-big-t"><span role="status">Speak now</span><small><span class="iv-hear" role="status">I’m listening</span><span class="iv-at" aria-hidden="true">0:00</span></small></p>`
      :p==='type'?`<p class="iv-big-t" role="status">Your turn to type<small>${S.list[S.i].fix.impl?'Write code or pseudocode. A description alone counts up to half.':IV_PHONE?'Use your own words.':'Use your own words. Ctrl+Enter submits.'}</small></p>`:p==='saved'?'<p class="iv-big-t" role="status">Got it. Your answer is saved.</p>':'';
    if(p!=='type'&&p!=='listen')h.innerHTML='';
    a.innerHTML=p==='ask'?`<button class="cta ghost" data-answer>${S.voice?'Answer now':'Type now'}</button>`:p==='ready'||p==='wait'?'<button class="cta ghost" data-type>Type instead</button>':p==='listen'?'<button class="cta" data-submit>Submit answer</button><button class="cta ghost" data-type>Type instead</button>':p==='type'?`<button class="cta" data-submit>Submit answer</button>${S.voice&&IV_IO.canHear?'<button class="cta ghost" data-speak>Speak instead</button>':''}`:'';}
  function answer(){if(!S.voice||S.list[S.i].fix.impl)return type();listen(true);}
  // auto: started by the page and not by a click. Some browsers then refuse the microphone, and the user presses it instead.
  function listen(auto){
    const s=S;IV_IO.hush();S.heardAt=0;S.text='';S.typed=false;let on=false;stage('wait');
    const ready=()=>{if(on||S!==s||S.phase!=='wait')return;on=true;ivBeep();if(S.meter)S.meter.start();S.t0=performance.now();stage('listen');heard(S.text);};
    try{S.rec=IV_IO.listen({lang:S.lang,onReady:ready,onText:t=>{ready();if(S===s&&S.phase==='listen'){if(t!==S.text)S.heardAt=performance.now();S.text=t;heard(t);}},onFail:why=>{if(S!==s||S.phase!=='listen'&&S.phase!=='wait')return;S.rec=null;if(S.meter)S.meter.stop();if(auto&&why==='start'&&!S.text)return stage('ready');
      note(why==='network'?'Your browser’s speech service can’t be reached. You can type your answer.':why==='not-allowed'||why==='service-not-allowed'?'The microphone isn’t allowed. You can type your answer.':'Speech recognition stopped. You can type your answer.');S.voice=false;type();}});}
    catch(e){if(auto)return stage('ready');S.voice=false;note('Speech recognition didn’t start. You can type your answer.');return type();}
  }
  const note=t=>{const o=box.querySelector('.iv-over');if(o){o.hidden=false;o.textContent=t;}};
  const heard=t=>{const el=box.querySelector('.iv-said');if(el){el.innerHTML=`<p class="iv-tx">${t?esc(t):'<span>Your words appear here as you speak.</span>'}</p>`;const x=el.firstChild;x.scrollTop=x.scrollHeight;}};
  async function type(){
    const s=S;let t=S.text||'';IV_IO.hush();S.phase='type';if(S.rec){const r=S.rec;S.rec=null;if(S.meter)S.meter.stop();t=await r.stop();if(S!==s)return;}
    if(!S.t0)S.t0=performance.now();S.typed=true;stage('type');
    box.querySelector('.iv-said').innerHTML=`<label class="vh" for="iv-in">Your answer</label><textarea id="iv-in"${S.list[S.i].fix.impl?' class="iv-ed" rows="10" aria-describedby="iv-tab" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="// Code or pseudocode"':' rows="6" placeholder="Answer in your own words, as you would say it."'}></textarea>${S.list[S.i].fix.impl?'<p class="iv-tab" id="iv-tab">Tab indents. To leave the box with the keyboard, press Escape and then Tab.</p>':''}`;const i=$('#iv-in');i.value=[S.pre,t].filter(Boolean).join(' ');S.pre='';if(!box.querySelector('.iv-end'))i.focus();
  }
  async function submit(cut){
    const s=S,x=S.list[S.i];if(S.phase!=='listen'&&S.phase!=='type')return;let t='',frames=null;
    if(S.phase==='listen'){const b=box.querySelector('[data-submit]');b.disabled=true;b.textContent='Saving your answer…';if(S.meter)frames=S.meter.stop();const r=S.rec;S.rec=null;t=r?await r.stop():S.text;if(S!==s)return;if(!t)t=S.text;t=[S.pre,t].filter(Boolean).join(' ');S.pre='';
      if(!ivWords(t).length){if(cut)return report();note('I didn’t hear an answer. Check that the right microphone is on, then try again, or type it.');stage('ready');return;}}
    else{t=$('#iv-in').value.trim();if(!t){note('Write an answer first, or skip the question.');$('#iv-in').focus();return;}}
    const typed=S.phase==='type',secs=(performance.now()-S.t0)/1000,r={x,t,secs,typed,sc:ivScore(x.X,t,S.freq),v:typed?null:ivVoice(frames,t,secs)};
    S.typed=false;r.n=S.i+1;S.log.push(r);mark(r);stage('saved');setTimeout(()=>{if(S===s&&S.phase==='saved')next();},900);
  }
  const mark=r=>{if(pct(r)>=60)delete QM[r.x.k];else QM[r.x.k]='again';saveQM();};
  const voiceHTML=r=>{const n=ivVoiceNotes(r.v);return n.length?`<h3>How you sounded</h3><dl class="iv-v">${n.map(([a,b,k,t])=>`<div class="${k}"><dt>${a}</dt><dd><b>${esc(b)}</b><span>${t}</span></dd></div>`).join('')}</dl>${r.v.audio?'':`<p class="lbl">Pauses, tone and volume ${window.IV_NOMIC?'are only measured on the live site':'are measured on a computer. On a phone the microphone is needed for turning your speech into text'}.</p>`}`:'';};
  const link=x=>{const id=x.fix.link||x.s.id;for(const m of M){const y=m.secs.find(z=>z.id===id);if(y)return y;}return x.s;};
  const linksHTML=x=>{const l=link(x);return `<p class="iv-ln2"><a href="${H(l.id)}" target="_blank" rel="noopener">Read the lesson: ${esc(l.h)}</a>${x.fix.run?`<a href="${H(x.fix.run)}" target="_blank" rel="noopener">Write it and run the tests</a>`:''}</p>`;};
  const modelHTML=x=>`<h3>Model answer</h3><div class="prose">${x.fix.sol?`<pre><code>${esc(x.fix.sol)}</code></pre>`:x.q[1]}</div>`;
  const codeHTML=x=>x.a.code?`<pre class="iv-src nocopy"><code>${esc(x.a.code)}</code></pre>`:'';
  // The details of one question, shown in the results when it's opened.
  function aiDetail(r,i){const a=r.ai,x=r.x,li=(k,l,c)=>l.length?`<h3>${k}</h3><ul class="iv-pts">${l.map(p=>`<li class="${c}">${p}</li>`).join('')}</ul>`:'';
    return `${codeHTML(x)}<p class="iv-vd">${r.ok?`You marked this answer as right, so it counts as 100%. The AI gave ${a.score}%. <button class="lk" data-unok="${i}">Use the AI score</button>`:`AI score: <b>${a.score}%</b>. The automatic word match gave ${r.sc.score}%.${a.score>=100?'':` <button class="lk" data-ok="${i}">My answer was right</button>`}`}</p>
    ${a.tip?`<p class="iv-note">${esc(a.tip)}</p>`:''}${li('What isn’t right',a.wrong.map(w=>`${w.said?`You said “${esc(w.said)}”. `:''}<b>${esc(w.why)}</b>`),'bad')}${li('What you got right',a.right.map(esc),'got')}${li('What was missing',a.missing.map(esc),'')}`;}
  // The AI check, only when somebody asks for it. The server looks up the question and the model answer itself.
  const AI_MSG={daily_limit:'You’ve used all AI checks for today. Come back tomorrow.',busy_today:'The AI check has reached its limit for today. Come back tomorrow.',slow_down:'That was a lot at once. Wait a minute, then try again.'};
  const unread=()=>done().filter(r=>!r.ai&&r.t.length<=4000);
  const aiHTML=()=>{if(!AI_URL)return'';const n=unread().length,all=done().filter(r=>r.ai).length;if(!n&&!S.aiErr)return'';
    return `<section class="gl iv-aic"><h3>Check ${all?'the rest':'my answers'} with AI</h3><p class="iv-sub">AI understands what you mean, so it finds mistakes and right answers in other words that the automatic score misses. It can be wrong too. This sends the text of ${n===1?'one answer':n+' answers'} to our server and to Anthropic. <a href="${H('privacy')}" target="_blank" rel="noopener">Privacy</a></p>${n?`<button class="cta" data-ai>Check my answers with AI</button>`:''}<p class="lbl iv-ais" role="status">${esc(S.aiErr||'')}</p></section>`;};
  async function aiCheck(){const s=S,list=unread(),n=list.length;let k=0,stop='';S.aiErr='';const b=box.querySelector('[data-ai]'),st=box.querySelector('.iv-ais');b.disabled=true;
    const say=()=>{if(S===s&&st.isConnected)st.textContent=`Checking answer ${Math.min(k+1,n)} of ${n}…`;};say();
    const one=async r=>{const t=r.t,q=await fetch(AI_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mod:r.x.at[0],lesson:r.x.at[1],n:r.x.at[2],asked:r.x.a.text.slice(0,500),answer:t}),signal:AbortSignal.timeout?AbortSignal.timeout(40000):undefined}),j=await q.json().catch(()=>({}));
      if(!q.ok||typeof j.score!=='number')throw new Error(j.error||'failed');if(r.t===t){r.ai=j;mark(r);}};
    const queue=[...list],work=async()=>{while(queue.length&&!stop&&S===s){const r=queue.shift();try{await one(r);}catch(e){stop=AI_MSG[e.message]||'The AI check didn’t work for every answer. Your automatic scores are still here. Try again in a moment.';}k++;say();}};
    await Promise.all([work(),work(),work()]);if(S!==s)return;S.aiErr=stop;
    box.querySelectorAll('.iv-a').forEach(d=>{const r=S.log[+d.dataset.i],b=d.querySelector('.iv-d');if(r.ai&&b.firstChild){b.innerHTML=detail(r,+d.dataset.i);enhanceCode();}});summary();(box.querySelector('.iv-aic')||$('#iv-sum')).scrollIntoView({block:'nearest'});}
  function detail(r,i){const x=r.x;if(r.skip)return `${codeHTML(x)}<p class="iv-vd">You skipped this question, so it isn’t part of your average.</p>${modelHTML(x)}${linksHTML(x)}`;
    const t=(r.sc.conflicts||[]).length?'Part of it says the opposite of our answer':ivVerdict(r.sc.score)[1],pts=r.sc.points,li=(k,l,c)=>l.length?`<h3>${k}</h3><ul class="iv-pts">${l.map(p=>`<li class="${c}">${esc(p.s)}</li>`).join('')}</ul>`:'';
    const top=r.ai?aiDetail(r,i):`${codeHTML(x)}<p class="iv-vd">${r.ok?`You marked this answer as right, so it counts as 100%. The automatic score is ${r.sc.score}%. <button class="lk" data-unok="${i}">Use the automatic score</button>`:`Automatic score: <b>${r.sc.score}%</b>. ${t}.${r.sc.score>=100?'':` <button class="lk" data-ok="${i}">My answer was right</button>`}`}</p>
    ${r.sc.notes.map(n=>`<p class="iv-note">${esc(n)}</p>`).join('')}
    ${(r.sc.conflicts||[]).length?`<h3>Says the opposite of our answer</h3><ul class="iv-pts">${r.sc.conflicts.map(c=>`<li class="bad">You said “${esc(c.said)}”. <b>Our answer: ${esc(c.model)}</b></li>`).join('')}</ul>`:''}${li(x.fix.impl?'Requirements you met':'What you covered',pts.filter(p=>p.got),'got')}${li('Partly there',pts.filter(p=>p.part),'half')}${li('What was missing',pts.filter(p=>!p.got&&!p.part&&!p.wrong),'')}`;
    return `${top}
    ${modelHTML(x)}${r.v?voiceHTML(r):''}
    <h3>Your answer</h3><textarea id="iv-fix${i}" rows="${x.fix.impl?8:4}"${x.fix.impl?' class="iv-ed" spellcheck="false"':''} aria-label="Your answer">${esc(r.t)}</textarea><p class="iv-fx"><button class="btn" data-recheck="${i}">Check again</button><span class="lbl" role="status">${r.edit?'Checked again with your changes.':r.typed?'You can improve your answer and check it again.':'Correct any words that were heard wrongly, then check again.'}</span></p>
    ${linksHTML(x)}`;}
  function next(){if(box.querySelector('.iv-end')){S.wait=true;return;}S.wait=false;S.i++;if(S.over||S.fin||S.i>=S.list.length)report();else ask();}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,pct=r=>r.ok?100:(r.ai||r.sc).score,done=()=>S.log.filter(r=>!r.skip);
  function report(){
    close();S.phase='done';if(!done().length){const sk=S.log.length;setup();box.insertAdjacentHTML('afterbegin',`<p class="iv-note iv-none" role="status">${sk?'You skipped every question, so there are no results.':'You ended the interview before the first answer, so there are no results.'}</p>`);return;}
    S.sid=acUuid();S.used=S.total-Math.max(0,S.left);look('done');window.scrollTo(0,0);IVP.hist=[{d:Date.now(),l:lvl,s:0,n:done().length},...(IVP.hist||[])].slice(0,10);
    // Snapshot first attempts before model answers appear. Rechecks only change the report.
    if(!S.again){
      const evidence={};
      for(const {x,sc} of done()){
        const group=evidence[x.m.id+':'+x.l]||={count:0,sum:0};
        group.count++;group.sum+=sc.score;
      }
      IVP.hist[0].evidence=evidence;
    }
    if(S.vox!=='off'&&S.i>=S.list.length&&!S.over)IV_IO.say(IV_LINES.end,S.lang,S.vox);
    box.innerHTML=`<div id="iv-sum"></div><section class="gl iv-ans"><h3>Your answers</h3><p class="iv-sub">Open a question to see what you covered, what was missing and a model answer.</p>${S.log.map((r,i)=>`<details class="iq iv-a${r.skip?' iv-na':''}" data-i="${i}"><summary><span><span class="iv-pc"></span><span><span class="iv-qn">${r.n}.</span> ${r.x.a.html} <span class="iv-adj" hidden>Adjusted by you</span></span></span></summary><div class="iv-d"></div></details>`).join('')}</section>`;
    box.querySelectorAll('.iv-a').forEach(d=>{d.ontoggle=()=>{const b=d.querySelector('.iv-d');if(d.open&&!b.firstChild){b.innerHTML=detail(S.log[+d.dataset.i],+d.dataset.i);enhanceCode();}};});
    summary();focusH();
  }
  const topics=()=>[...new Set(done().map(r=>r.x.m))].map(m=>[m,Math.round(avg(done().filter(r=>r.x.m===m).map(pct))),done().filter(r=>r.x.m===m).length]).sort((a,b)=>a[1]-b[1]);
  function summary(){
    const res=done(),log=S.log,skip=log.length-res.length,left=S.list.length-log.length,score=Math.round(avg(res.map(pct))),auto=Math.round(avg(res.map(r=>r.sc.score))),adj=res.filter(r=>r.ok).length,vs=res.filter(r=>r.v&&r.v.words>=8).map(r=>r.v),pl=(n,w)=>n+' '+w+(n===1?'':'s');
    IVP.hist[0].s=score;ivSave();const r0=IVP.hist[1]&&IVP.hist[1].l===lvl?IVP.hist[1].s:null;
    const cnt={};vs.flatMap(v=>ivVoiceNotes(v)).forEach(([a,,k,t])=>{if(k==='part'){(cnt[a]=cnt[a]||{n:0,t}).n++;}});const work=Object.entries(cnt).filter(([,c])=>c.n>=Math.max(1,vs.length*.4)).sort((a,b)=>b[1].n-a[1].n).slice(0,3);
    const weak=log.filter(r=>r.skip||pct(r)<60),wpm=vs.length?Math.round(avg(vs.map(v=>v.wpm))):0,fill=vs.reduce((t,v)=>t+v.fill.n,0);S.weak=weak.map(r=>r.x);
    // Each part of the voice as a line: the green part is the good range, the dot is you.
    const au=vs.filter(v=>v.audio),per=vs.length?avg(vs.map(v=>v.fill.n/(v.span/60||1))):0,line=(t,val,x,a,b,ok,n)=>`<div class="${ok?'good':'part'}"><dt>${t}<b>${val}</b></dt><dd><span class="iv-ln" aria-hidden="true" style="--x:${Math.round(Math.max(0,Math.min(100,x)))};--a:${a};--b:${b}"><i></i><u></u></span>${n}</dd></div>`;
    const lines=!vs.length?'':line('Pace',wpm,(wpm-50)/1.8,31,67,wpm>=105&&wpm<=175,'Words a minute. Between 110 and 170 is easy to follow.')+line('Filler words',fill,per*10,0,40,per<=4,per>4?'A silent pause sounds better than “um” or “like”.':'Not distracting.')
      +(au.length?(()=>{const p=avg(au.map(v=>Math.max(0,...v.pauses))),d=avg(au.map(v=>v.db));return line('Longest pause',p.toFixed(1)+' s',p*12.5,0,32,p<=2.6,p>2.6?'Say what you’re thinking about instead of going quiet.':'Short pauses between points are fine.')+line('Volume',d<-42?'Quiet':'Clear',(d+60)*2.5,45,100,d>=-42,d<-42?'Come closer to the microphone or speak up a little.':'Loud enough to follow.');})():'');
    const how=[`The average counts the ${pl(res.length,'question')} you answered.`,skip?`${skip===1?'The skipped question isn’t':'The '+skip+' skipped questions aren’t'} counted. With ${skip===1?'it':'them'} as 0%, it would be ${Math.round(res.reduce((t,r)=>t+pct(r),0)/log.length)}%.`:'',left?`${left===1?'One question wasn’t':left+' questions weren’t'} reached.`:''].filter(Boolean).join(' ');
    const {headline,feedback} = ivResultLabel(res.length,S.list.length,score);
    $('#iv-sum').innerHTML=`<section class="gl iv-big"><p class="iv-sc"><b>${score}%</b><span>${res.every(r=>r.ai)?'average score, checked by AI':'average match with our answers'}</span></p>${adj?`<p class="iv-auto"><span class="iv-adj">Adjusted by you</span> ${pl(adj,'score')} changed by hand. The automatic average is ${auto}%.</p>`:''}<h2>${headline}</h2>${feedback ? `<p>${feedback} on the questions answered.</p>` : ''}<p class="lbl">${LEVELS[lvl]} interview, ${pl(Math.max(1,Math.round(S.used/60)),'minute')}. ${S.over?'The time ran out. ':''}${how}${r0!=null?` Last time at this level: ${r0}%.`:''}</p><div class="hero-actions" id="iv-go"></div><p class="lbl iv-keep" role="status"></p></section>
    <section class="gl iv-qs"><h3>Question by question</h3><div class="iv-qb" role="group" aria-label="Your questions">${log.map((r,i)=>r.skip?`<button data-bar="${i}" class="sk" aria-label="Question ${r.n}, ${esc(r.x.m.title)}: skipped. Open it."><span>Skipped</span><small>${r.n}</small></button>`:`<button data-bar="${i}"${r.ok?' class="ad"':''} style="--mc:${MC(r.x.m.id)};--p:${pct(r)/100}" aria-label="Question ${r.n}, ${esc(r.x.m.title)}: ${pct(r)}%${r.ok?', adjusted by you':''}. Open it."><span>${pct(r)}%${r.ok?'*':''}</span><small>${r.n}</small></button>`).join('')}</div><p class="iv-sub">${adj?'* You changed this score. ':''}Scores compare the ideas in your answer with ours, automatically. They can miss a mistake, or a right answer in unusual words. Read our answer to each question, and correct a score below if it’s wrong.</p></section>
    ${aiHTML()}${vs.length?`<section class="gl iv-vp"><h3>Your voice</h3><dl class="iv-vs">${lines}</dl>${work.length?`<ul class="iv-work">${work.map(([a,c])=>`<li><b>${a}.</b> ${c.t}</li>`).join('')}</ul>`:''}</section>`:''}
    <section class="gl iv-bt"><h3>By topic</h3><ul class="iv-tp">${topics().map(([m,s,n])=>`<li style="--mc:${MC(m.id)}"><span>${esc(m.title)} <small>${pl(n,'answer')}</small></span><b>${s}%</b><i style="--p:${s}"></i></li>`).join('')}</ul></section>`;
    $('#iv-sum').className=vs.length?'':'nov';
    box.querySelectorAll('.iv-a').forEach(d=>{const r=log[+d.dataset.i],p=d.querySelector('.iv-pc');d.querySelector('.iv-adj').hidden=!r.ok;if(r.skip){p.textContent='Skipped';p.className='iv-pc skp';return;}const s=pct(r);p.textContent=s+'%';p.className='iv-pc '+ivVerdict(s)[0];});
    $('#iv-go').innerHTML=`${weak.length?`<button class="cta" data-retry>Try the ${weak.length===1?'missed one':weak.length+' missed ones'} again</button>`:''}<button class="cta${weak.length?' ghost':''}" data-new>New interview</button><button class="btn" data-save>Download summary</button>`;
    keep();
  }
  // The whole interview goes into the account of the person who is signed in. A changed score or an AI check saves it again under the same id.
  function keep(){if(!EN_ON)return;const s=S,go=async()=>{const r=await acKeep({id:s.sid,d:IVP.hist[0].d,l:lvl,mins:Math.max(1,Math.round(s.used/60)),a:s.log.map(r=>({m:r.x.at[0],h:r.x.at[1],n:r.x.at[2],q:r.x.a.text.slice(0,600),...(r.skip?{skip:1}:{t:r.t.slice(0,8000),s:pct(r),...(r.ok&&{ok:1}),...(r.ai?{ai:1,note:r.ai.tip,miss:r.ai.missing,bad:r.ai.wrong}:{miss:r.sc.points.filter(p=>!p.got).map(p=>p.s),bad:(r.sc.conflicts||[]).map(c=>({said:c.said,why:'Our answer: '+c.model}))})})}))});if(S===s)acTell(box.querySelector('.iv-keep'),r);};
    clearTimeout(s.keepT);if(s.kept)s.keepT=setTimeout(go,900);else{s.kept=true;go();}}
  // A text file with the whole interview, made in the browser.
  function summaryText(){const res=done(),t=['# Mock interview, '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),'',`${LEVELS[lvl]} level. Average: ${Math.round(avg(res.map(pct)))}%${res.some(r=>r.ok)?` (automatic: ${Math.round(avg(res.map(r=>r.sc.score)))}%)`:''}. ${res.length} answered, ${S.log.length-res.length} skipped, ${S.list.length-S.log.length} not reached.`,'','## By topic','',...topics().map(([m,s])=>`- ${m.title}: ${s}%`),''];
    S.log.forEach(r=>{const x=r.x;t.push(`## ${r.n}. ${x.a.text}`,'');if(x.a.code)t.push('```',x.a.code,'```','');if(r.skip)t.push('Skipped','');else{t.push(`Score: ${pct(r)}%${r.ok?` (adjusted by me, automatic: ${r.sc.score}%)`:r.ai?' (checked by AI)':''}`,'','My answer:','',r.t,'');if(r.ai){if(r.ai.wrong.length)t.push('Not right:','',...r.ai.wrong.map(w=>`- ${w.said?w.said+': ':''}${w.why}`),'');if(r.ai.missing.length)t.push('Missing:','',...r.ai.missing.map(p=>'- '+p),'');t.push('Model answer:','',x.fix.sol?'```\n'+x.fix.sol+'\n```':ivText(x.q[1]),'');return;}const c=r.sc.conflicts||[];if(c.length)t.push('Says the opposite of the model answer:','',...c.map(p=>`- ${p.said}`),'');const m=r.sc.points.filter(p=>!p.got);if(m.length)t.push('Missing or incomplete:','',...m.map(p=>'- '+p.s),'');}t.push('Model answer:','',x.fix.sol?'```\n'+x.fix.sol+'\n```':ivText(x.q[1]),'');});
    return t.join('\n');}
  function save(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([summaryText()],{type:'text/markdown'}));a.download='mock-interview-'+new Date().toISOString().slice(0,10)+'.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
  const redo=i=>{const r=S.log[i];mark(r);const d=box.querySelector(`.iv-a[data-i="${i}"] .iv-d`);d.innerHTML=detail(r,i);enhanceCode();summary();};
  // End interview asks first, because one wrong click would throw the interview away.
  function endAsk(){if(box.querySelector('.iv-end'))return;const n=done().length,cur=S.phase==='type'?ivWords($('#iv-in')?.value||'').length>2:S.phase==='listen'&&ivWords(S.text).length>2,rest=S.list.length-S.log.length;
    const e=document.createElement('div');e.className='gl iv-end';e.setAttribute('role','alertdialog');e.setAttribute('aria-labelledby','iv-eh');e.setAttribute('aria-describedby','iv-ed');
    e.innerHTML=`<h3 id="iv-eh">End the interview?</h3><p id="iv-ed">You’ve answered ${n} of ${S.list.length}. ${n||cur?`You’ll see your results${rest>1?', without the questions that are left':''}.`:'Without an answer there are no results.'}</p><div class="hero-actions"><button class="cta" data-stay>Keep going</button>${cur?'<button class="cta ghost" data-endnow="1">Submit this answer and end</button>':''}<button class="cta ghost" data-endnow>${cur?'End without this answer':'End interview'}</button></div>`;
    box.querySelector('.iv-stage').append(e);e.querySelector('[data-stay]').focus();}
  const endClose=()=>{const e=box.querySelector('.iv-end');if(e){e.remove();if(S.wait)next();else box.querySelector('[data-end]')?.focus();}};
  box.onkeydown=e=>{if(e.key==='Escape'&&box.querySelector('.iv-end')){e.preventDefault();endClose();}
    else if(e.key==='Tab'&&box.querySelector('.iv-end')){const b=[...box.querySelectorAll('.iv-end button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus();}
    else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&e.target.id==='iv-in'){e.preventDefault();submit();}
    else if(e.key==='Tab'&&!e.shiftKey&&e.target.id==='iv-in'&&e.target.classList.contains('iv-ed')&&e.target.value){const t=e.target;if(t.dataset.esc)return;e.preventDefault();t.setRangeText('  ',t.selectionStart,t.selectionEnd,'end');}
    else if(e.key==='Escape'&&e.target.id==='iv-in')e.target.dataset.esc=1;};   // Escape, then Tab, leaves the code box
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,h=k=>k in d;
    if(d.lvl){const was=lvl;lvl=d.lvl;setup(`[data-lvl="${d.lvl}"]`);}
    else if(d.min){mins=+d.min;setup(`[data-min="${d.min}"]`);}
    else if(d.m){mods.has(d.m)?mods.delete(d.m):mods.add(d.m);setup(`[data-m="${d.m}"]`);}
    else if(h('every')){mods=new Set(M.filter(m=>!trackOf(m.id).talk).map(m=>m.id));setup('[data-none]');}else if(h('none')){mods=new Set();setup('[data-every]');}
    else if(h('more')){sumOpen=!sumOpen;setup('[data-more]');}else if(d.drop){mods.delete(d.drop);setup(mods.size?'[data-drop]':'[data-every]');}
    else if(h('sample')){IV_IO.warm();IV_IO.say(IV_LINES.test,lang,vox);}
    else if(h('voice')){voice=d.voice==='1';setup(`[data-voice="${d.voice}"]`);}
    else if(h('bar')){const t=box.querySelector(`.iv-a[data-i="${d.bar}"]`);t.open=true;t.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'});t.querySelector('summary').focus({preventScroll:true});}
    else if(d.sub){sub=d.sub;setup(`[data-sub="${d.sub}"]`);}else if(h('test'))micTest();
    else if(h('start'))missed?start():before();else if(h('go-mic')||'goMic' in d)start();else if('goType' in d){voice=false;start();}else if(h('back'))setup('[data-start]');else if(h('retry')){const w=S.weak;start(w);}else if(h('new'))setup('[data-lvl]');
    else if(!S)return;
    else if(h('stay'))endClose();else if(h('endnow')){box.querySelector('.iv-end').remove();if(d.endnow){S.fin=true;submit(true);}else report();}
    else if(h('mute')){S.vox=S.vox==='off'?(IVP.last||'rec'):'off';if(S.vox==='off'){IVP.last=vox==='off'?'rec':vox;}vox=S.vox;IVP.vox=vox;ivSave();b.outerHTML=muteHTML();box.querySelector('[data-mute]').focus();if(vox==='off'){const p=S.phase;IV_IO.hush();if(p==='ask')answer();}}
    else if(h('answer')){S.phase='x';IV_IO.hush();S.voice?listen():type();}else if(h('listen'))listen();else if(h('type'))type();else if(h('speak')){S.pre=($('#iv-in')?.value||'').trim();listen();}else if(h('submit'))submit();
    else if(h('ai'))aiCheck();else if(h('again')){const s=S,p=S.phase,q=S.list[S.i].a.say,v=S.vox==='off'?'rec':S.vox;if(p==='type'){IV_IO.say([q],S.lang,v);return;}if(p==='listen'||p==='wait'){S.rec&&S.rec.stop();S.rec=null;if(S.meter)S.meter.stop();}stage('ask');S.text='';const i=S.i;IV_IO.say([q],S.lang,v).then(()=>{if(S===s&&S.i===i&&S.phase==='ask')answer();});}
    else if(h('skip')){if(S.rec){S.rec.stop();S.rec=null;}if(S.meter)S.meter.stop();IV_IO.hush();S.log.push({x:S.list[S.i],n:S.i+1,skip:true});QM[S.list[S.i].k]='again';saveQM();next();}
    else if(h('end'))endAsk();else if(h('save'))save();
    else if(h('ok')){S.log[+d.ok].ok=true;redo(+d.ok);}else if(d.unok){S.log[+d.unok].ok=false;redo(+d.unok);}
    else if(h('recheck')){const i=+d.recheck,r=S.log[i],t=$('#iv-fix'+i).value.trim();if(!t){$('#iv-fix'+i).focus();return;}r.t=t;r.ok=false;r.edit=true;r.ai=null;S.aiErr='';r.sc=ivScore(r.x.X,t,S.freq);redo(i);const e=box.querySelector(`.iv-a[data-i="${i}"]`);e.scrollIntoView({block:'start'});e.querySelector('summary').focus({preventScroll:true});}
  };
  box.onchange=e=>{if(e.target.id==='mk-missed'){missed=e.target.checked;setup('#mk-missed');}else if(e.target.id==='iv-lang'){lang=e.target.value;setup('#iv-lang');}else if(e.target.id==='iv-vox'){vox=e.target.value;setup('#iv-vox');}};
  setup();
}
