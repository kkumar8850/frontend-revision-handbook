// Feedback form (/feedback/). Messages go to a Google Apps Script web app, which emails them to the site owner.
// The script and its setup steps are in tools/feedback-apps-script.gs.
// Paste the web app's URL (ends in /exec) here once it's deployed. While it's empty, the form says it can't send yet.
const FEEDBACK_URL='https://script.google.com/macros/s/AKfycbzS1qPLD_UXe-QvFiowLZ3VHKAsgFRafbN2xd5ByMvvjqKzPNAWG_VUTQxvTFwLLdxA/exec';
function mountFeedback(){
  const f=document.getElementById('fb');if(!f||f.dataset.on)return;f.dataset.on='1';
  const st=f.querySelector('.fb-st'),btn=f.querySelector('button[type=submit]'),msg=f.elements.message,n=f.querySelector('.fb-n'),t0=Date.now();
  const say=(t,c)=>{st.textContent=t;st.className='fb-st'+(c?' '+c:'');};
  // Fill in the page the reader came from, if it was a page on this site.
  try{const q=new URLSearchParams(location.search).get('page'),r=document.referrer&&new URL(document.referrer);
    const from=q||(r&&r.origin===location.origin&&!/\/feedback\/?$/.test(r.pathname)?r.pathname:'');
    if(from&&!f.elements.page.value)f.elements.page.value=from.slice(0,200);}catch(e){}
  const count=()=>{const l=msg.value.trim().length;n.textContent=l>2500?(3000-l)+' characters left':'';};
  msg.addEventListener('input',count);
  f.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const v=k=>(f.elements[k].value||'').trim(),data={name:v('name').slice(0,80),email:v('email').slice(0,120),kind:v('kind').slice(0,60),page:v('page').slice(0,200),message:v('message').slice(0,3000),website:v('website'),url:location.href.slice(0,300)};
    if(data.message.length<10){say('Please write a little more, at least 10 characters.','err');msg.focus();return;}
    if(data.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){say('That email address doesn’t look right. You can also leave it empty.','err');f.elements.email.focus();return;}
    // Spam traps: a hidden field people never fill, and a form sent within 3 seconds of opening the page.
    if(data.website||Date.now()-t0<3000){say('Thanks, your feedback was sent.','ok');f.reset();return;}
    let last=0;try{last=+localStorage.getItem('fe-fb-last')||0;}catch(e){}
    if(Date.now()-last<60000){say('You just sent a message. Please wait a minute before sending another.','err');return;}
    if(!FEEDBACK_URL){say('The feedback form isn’t switched on yet. Please try again later.','err');return;}
    btn.disabled=true;say('Sending…');
    try{
      // text/plain keeps this a "simple" request, so the browser sends no CORS preflight, which Apps Script can't answer.
      // Apps Script replies through a redirect that allows any origin, so the answer can still be read.
      const r=await fetch(FEEDBACK_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data),redirect:'follow'});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j.ok)throw new Error(j.error||'HTTP '+r.status);
      try{localStorage.setItem('fe-fb-last',String(Date.now()));}catch(e){}
      f.reset();count();say('Thanks, your feedback was sent.'+(data.email?' If a reply is needed, it will go to the email you gave.':''),'ok');
    }catch(e){
      say(String(e.message).includes('busy')?'Lots of messages are coming in right now. Please try again in a few minutes.':'Your message couldn’t be sent. Please check your connection and try again.','err');
    }finally{btn.disabled=false;}
  });
}
