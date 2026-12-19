// Compares a spoken answer with the model answer, and measures how it was spoken. Everything runs in the browser.
const IV_STOP=new Set(('a an the and or but if then else than so as at by for from in into of on off onto out over to up with without about after again against all also am any are aren be because been before being below between both can cannot could couldn did didn do does doesn doing don down during each either even ever every few further get gets getting give gives given go goes going got had has have having he her here hers him his how i ie eg etc is isn it its itself just keep keeps kept let lets like ll look lot made make makes making many may maybe me might mine more most much must my need needs needed never no nor not nothing now often one ones only other others our own part per put puts quite rather re really s said same say says see seen she should shouldn since some someone something still such t take takes taken tell than that their them themselves there these they thing things this those though three through thus time times together too two under until us use used uses useful using usually ve very via want wants was wasn way ways we well were what whatever when where whether which while who whole why will won would wouldn yes yet you your yours example means mean called good better best work works working first second new old know known while always sometimes instead able already another around enough far however').split(' '));
// Words that count as the same idea. The first one is the form used for comparing.
const IV_SYN=Object.fromEntries(`fast quick quickly speedy rapid faster quicker
slow slower lag laggy delay latency
error exception failure fail failed fault crash
function method callback
delete remove removed clear erase destroy drop
build generate produce construct
change modify update mutate alter edit
show display render visible
hidden hide invisible
start begin launch boot
return finished finishes returned
define create created defined
remember remembers alive bundled
stop end terminate kill halt
send pass deliver forward transmit
receive accept
store save persist keep stored
fetch load retrieve download read
request call
response reply answer
user customer client person people visitor
developer engineer programmer team
test check verify validate
large big huge heavy
small tiny light lightweight
safe secure security protected safely
danger risk dangerous risky vulnerable
wait block pause
parallel concurrent simultaneously concurrently
order sequence
copy duplicate clone
compare comparison
parent ancestor
child descendant nested inner
outer enclosing surrounding
run execute execution invoke
repeat retry
expire expiry timeout
allow permit let
prevent avoid stop
deploy release ship rollout
rollback revert
machine server node host
container pod
folder directory
list array
object record
variable value
unique distinct
share shared
limit maximum max
minimum min
number count amount
browser chrome
link connect connection attach
split divide separate
combine merge join
choose select pick
decide decision
cost expensive price money
cheap cheaper
problem issue bug trouble
reason cause
common frequent
simple easy
hard difficult complex
explain describe
measure metric
important critical
identity identify authentication login signin
permission authorisation authorization access
encrypt encrypted encryption
asynchronous async
synchronous sync
memory ram
database db
automatic automatically
manual manually hand
immutable unchangeable
inherit inheritance
direction dimension dimensional dimensions
target goal objective
contract agreement
penalty penalties consequences`.split('\n').flatMap(l=>{const w=l.split(' ');return w.map(x=>[x,w[0]]);}));
const ivStem=w=>{if(w.length<4||/\d/.test(w))return w;let x=w.replace(/ies$/,'y').replace(/(ss|x|ch|sh)es$/,'$1').replace(/([^su])s$/,'$1');
  if(/ing$/.test(x)&&x.length>5)x=x.slice(0,-3);else if(/ed$/.test(x)&&x.length>4)x=x.slice(0,-2);
  x=x.replace(/([bdfgklmnprt])\1$/,'$1').replace(/(ation|ition)$/,'at').replace(/(ly|ment)$/,'');return x.length>3?x.replace(/e$/,''):x;};
const IV_CANON={};for(const k in IV_SYN)IV_CANON[ivStem(k)]=ivStem(IV_SYN[k]);
const ivKey=w=>{const s=ivStem(w);return IV_CANON[s]||s;};
const ivWords=t=>String(t).toLowerCase().replace(/n[’']t\b/g,' not').replace(/[’'](s|re|ve|ll|d|m)\b/g,'').replace(/[’']/g,'').split(/[^a-z0-9+#]+/).filter(Boolean);
const ivText=h=>String(h||'').replace(/<pre[\s\S]*?<\/pre>/g,' ').replace(/([.!?:;])\s*<\/(p|li|tr|h\d)>/g,'$1 ').replace(/<\/(p|li|tr|h\d)>/g,'. ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const ivContent=t=>ivWords(t).filter(w=>w.length>1&&!IV_STOP.has(w)&&!/^\d+$/.test(w));
// How many answers use each idea: rare ideas say more about a question than common ones.
function ivFreq(answers){const df={};answers.forEach(a=>{new Set(ivContent(ivText(a)).map(ivKey)).forEach(k=>{df[k]=(df[k]||0)+1;});});return{df,n:answers.length};}
// Speech recognition often gets one or two letters of a technical word wrong.
function ivNear(a,b,max){if(Math.abs(a.length-b.length)>max)return false;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<lo)lo=c[j];}if(lo>max)return false;p=c;}return p[b.length]<=max;}
// lesson: the rest of the lesson's text. It gives credit for a right idea in other words than the model answer's.
function ivScore(question,modelHtml,said,freq,lesson){
  const model=ivText(modelHtml),asked=new Set(ivContent(ivText(question)).map(ivKey)),words=ivWords(said),keys=new Set(words.filter(w=>!IV_STOP.has(w)).map(ivKey)),list=[...keys].filter(k=>k.length>3),glued=words.join('');
  const weight=k=>(.7+Math.min(3,Math.log((freq.n+2)/((freq.df[k]||0)+1))))*(asked.has(k)?.2:1);
  // The first sentences of a model answer hold the definition, and the later ones examples and details.
  const sents=model.split(/(?<=[.!?;:])\s+(?=[^\s])/).map(s=>s.trim()).filter(Boolean),early=i=>i<2?1:i<4?.7:.45;
  const hitCache={};const hit=(k,raw)=>hitCache[k]??(hitCache[k]=keys.has(k)||raw.length>4&&glued.includes(raw)||k.length>4&&list.some(x=>x[0]===k[0]&&ivNear(x,k,k.length>8?2:1)));
  const terms={};sents.forEach((x,i)=>ivContent(x).forEach(w=>{const k=ivKey(w);if(!terms[k])terms[k]={k,raw:w,w:weight(k)*early(i)};}));
  const all=Object.values(terms).sort((a,b)=>b.w-a.w),top=all.slice(0,Math.min(16,Math.max(5,Math.round(all.length*.7))));
  const total=top.reduce((t,x)=>t+x.w,0)||1,cover=top.reduce((t,x)=>t+(hit(x.k,x.raw)?x.w:0),0)/total;
  const points=sents.filter(s=>new Set(ivContent(s).map(ivKey)).size>1).map(s=>{const t=[...new Map(ivContent(s).map(w=>[ivKey(w),w]))].map(([k,raw])=>({w:weight(k),h:hit(k,raw)})),sum=t.reduce((a,x)=>a+x.w,0)||1;return{s,got:t.reduce((a,x)=>a+(x.h?x.w:0),0)/sum>=.34};});
  const pts=points.length?points.reduce((t,p,i)=>t+(p.got?early(i):0),0)/points.reduce((t,p,i)=>t+early(i),0):cover;
  const L=lesson&&(lesson.ivk||(lesson.ivk=new Set(ivContent(ivText([lesson.why,lesson.model,lesson.body,(lesson.take||[]).join('. '),(lesson.iq||[]).map(q=>q[1]).join(' ')].join(' '))).map(ivKey)))),idf=k=>Math.log((freq.n+2)/((freq.df[k]||0)+1)),mine=[...keys].filter(k=>!asked.has(k)&&k.length>2),
    about=L&&mine.length?mine.filter(k=>L.has(k)).length/mine.length:0,rich=L?mine.filter(k=>L.has(k)&&idf(k)>1).length:0,near=Math.max(0,(about-.45)/.4)*Math.min(1,rich/7);
  // Nobody repeats a model answer word for word, so covering a bit more than half of its ideas counts as complete.
  const score=words.length<3?0:Math.round(100*Math.min(1,Math.min(1,.65*Math.min(1,cover/.52)+.35*Math.min(1,pts/.8)+.35*Math.min(1,near))*Math.min(1,words.length/Math.min(10,ivWords(model).length*.6))));
  const nice=x=>!asked.has(x.k)&&x.raw.length>2;
  return{score,points,said:top.filter(x=>nice(x)&&hit(x.k,x.raw)).map(x=>x.raw).slice(0,8),missed:top.filter(x=>nice(x)&&!hit(x.k,x.raw)).map(x=>x.raw).slice(0,6)};
}
const ivVerdict=s=>s>=70?['good','Close to the model answer']:s>=40?['part','Part of the answer is there']:['low','Most of the answer is missing'];

// Voice. frames: {t: seconds, v: loudness 0 to 1, f: pitch in Hz or 0}, one about every 50 ms.
const IV_FILL=/\b(um+|uh+|uhm|er+m?|hmm+|you know|i mean|basically|actually|literally|kind of|sort of)\b/g;
function ivFillers(said){const t=' '+String(said).toLowerCase().replace(/[^a-z' ]+/g,' ').replace(/\s+/g,' ')+' ',c={};(t.match(IV_FILL)||[]).forEach(w=>{const k=/^u/.test(w)?'um':/^(er|h)/.test(w)?'er':w;c[k]=(c[k]||0)+1;});
  const like=(t.match(/\b(?:was|and|its|it's|just|so|then) like (?!a\b|an\b|the\b|this\b|that\b)/g)||[]).length;if(like)c.like=like;return{n:Object.values(c).reduce((a,b)=>a+b,0),top:Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3)};}
function ivPitch(buf,rate){const n=buf.length;let e=0;for(let i=0;i<n;i++)e+=buf[i]*buf[i];if(e/n<1e-5)return 0;
  const lo=Math.floor(rate/400),hi=Math.min(Math.floor(rate/70),n>>1);let best=0,at=0;const c=new Float32Array(hi+2);
  for(let l=lo;l<=hi;l++){let s=0,a=0,b=0;for(let i=0;i<n-l;i+=2){s+=buf[i]*buf[i+l];a+=buf[i]*buf[i];b+=buf[i+l]*buf[i+l];}c[l]=s/(Math.sqrt(a*b)||1);if(c[l]>best){best=c[l];at=l;}}
  if(best<.6)return 0;for(let l=lo+1;l<at;l++)if(c[l]>best*.92&&c[l]>=c[l-1]&&c[l]>=c[l+1]){at=l;break;}return rate/at;}
function ivVoice(frames,said,secs){
  const n=ivWords(said).length,fill=ivFillers(said),r={words:n,secs,fill,audio:false};
  if(frames&&frames.length>20){
    const vs=frames.map(f=>f.v).sort((a,b)=>a-b),floor=vs[Math.floor(vs.length*.1)],peak=vs[Math.floor(vs.length*.95)],th=Math.max(.006,Math.min(floor*3,peak*.35)),on=frames.filter(f=>f.v>th);
    if(on.length>10){
      r.audio=true;r.start=Math.max(0,on[0].t-frames[0].t);const end=on[on.length-1].t;r.span=Math.max(1,end-on[0].t);
      r.pauses=[];for(let i=1;i<on.length;i++){const g=on[i].t-on[i-1].t;if(g>1)r.pauses.push(g);}
      const db=on.map(f=>20*Math.log10(f.v)),avg=db.reduce((a,b)=>a+b,0)/db.length;r.db=avg;
      // A voice that stays loud enough to the end: compare the last third with the first third.
      const k=Math.floor(db.length/3),m=a=>a.reduce((x,y)=>x+y,0)/a.length;r.fade=k>15?m(db.slice(0,k))-m(db.slice(-k)):0;
      const f=on.map(x=>x.f).filter(x=>x>0);if(f.length>20){const med=[...f].sort((a,b)=>a-b)[f.length>>1],st=f.map(x=>12*Math.log2(x/med)).filter(x=>Math.abs(x)<9),mu=m(st);r.tone=Math.sqrt(st.reduce((a,x)=>a+(x-mu)**2,0)/st.length);}
    }}
  if(!r.span)r.span=Math.max(1,secs);
  r.wpm=Math.round(n/(r.span/60));return r;}
// Each line: [label, value, 'good' | 'part', advice]
function ivVoiceNotes(r){const o=[];
  if(r.words>=8)o.push(['Pace',r.wpm+' words a minute',r.wpm>=105&&r.wpm<=175?'good':'part',r.wpm<105?'A bit slow. Between 110 and 170 is easy to follow.':r.wpm>175?'Fast. Slow down at technical terms, and stop briefly after each point.':'Easy to follow.']);
  if(r.audio){const l=r.pauses.filter(x=>x>2.5);
    o.push(['Pauses',l.length?`${l.length} long, up to ${Math.max(...l).toFixed(0)} s`:'None too long',l.length>1?'part':'good',l.length>1?'Say what you’re thinking about instead of going quiet, or give the short answer first.':'Short pauses between points are fine.']);}
  if(r.words>=8){const per=r.fill.n/(r.span/60);o.push(['Filler words',r.fill.n?r.fill.n+' ('+r.fill.top.map(x=>`“${x[0]}” ${x[1]}×`).join(', ')+')':'None heard',per>4&&r.fill.n>2?'part':'good',per>4&&r.fill.n>2?'A silent pause sounds better than a filler.':'Not distracting.']);}
  if(r.audio){
    if(r.tone!=null)o.push(['Tone',r.tone<1.3?'Rather flat':r.tone<2?'Some variation':'Lively',r.tone<1.3?'part':'good',r.tone<1.3?'Stress the most important word of each sentence, so the key points stand out.':'Your voice moves enough to keep attention.']);
    o.push(['Volume',r.db<-42?'Quiet':r.fade>6?'Gets quieter':'Clear and steady',r.db<-42||r.fade>6?'part':'good',r.db<-42?'Come closer to the microphone or speak up a little.':r.fade>6?'You get quieter towards the end. Finish your last sentence as clearly as the first.':'Loud enough from start to end.']);
    o.push(['First words after',r.start.toFixed(1)+' s',r.start>8?'part':'good',r.start>8?'Repeat the question in your own words while you think.':'A moment to think is fine.']);}
  return o;}
