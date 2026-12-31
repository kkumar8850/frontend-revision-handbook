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
penalty penalties consequences
damage harm bad impact
soon urgent urgency quickly
event events
interval period rate steady
consumer worker reader
number counter count amount
expect expected normal
beyond above exceed
break breaks collapse
limit limits capacity
key keys names name
listener handler attached
environment environments
percent part small share few
idle quiet
condition conditions rule rules
temporary short-lived shortly
original source`.split('\n').flatMap(l=>{const w=l.split(' ');return w.map(x=>[x,w[0]]);}));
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
// ---- Scoring ----
// An answer is marked against the points of the model answer. A point counts when enough of its ideas are there: in the same words, in words that
// mean the same (the lists above), or in everyday phrases for a technical term (the list below).
// Phrases that say the same thing in more than one word. Both the model answer and the spoken answer go through this list first.
const IV_PHR=[[/\bwrap\w* (a|the|your|another) function\b|\bfunction (in|inside|with) another( function| one)?\b/g,'takes function returns new function'],[/\blinear\b|\bone straight line\b/g,'straight'],[/\breplay\w*|\brewrit\w+|\bwrit\w+ (them |it )?again\b|\bput\w* (them |it )?on top\b/g,'writes again top'],[/\bextra commit\b|\bcommit of its own\b/g,'adds merge commit'],[/\b(has ?n[’']?t|have ?n[’']?t|not|never) been used\b[^.,;]*?(longest|long time|recently|a while)?/g,'leastrecent'],[/\bleast recently( used)?\b|\boldest use\b/g,'leastrecent'],[/\b(used )?(the )?least (often|frequently)( used)?\b|\bused rarely\b|\brarely used\b/g,'leastoften'],[/\btype[- ]?check\w*|\bswitch\w* checking off\b/g,'typecheck'],[/\b(check|test|find out|know|verify) (what|which)( type| kind)?( it is| it)\b|\bnarrow\w*( first| before)?/g,'narrow'],[/\b(can ?not|can[’']?t|could ?n[’']?t|never|not) (be )?(chang|modif|alter|edit|mutat)\w*/g,'immutable'],[/\b(does|do|will|did) ?(n[’']?t| not) (chang|modif|mutat|touch)\w*/g,'unchanged'],[/\bwithout (chang|modif|mutat|touch)\w*( anything)?/g,'unchanged'],[/\bleav\w+ (the )?(\w+ )?(alone|untouched|unchanged)/g,'unchanged'],[/\bstay\w* (untouched|unchanged|the same|as they are|as it is)/g,'unchanged'],[/\b(can|could) (be )?chang\w*/g,'mutable change'],
[/\b(re-?render\w*|render\w* again|draw\w* again|new render)/g,'rerender'],[/\bcaus\w+ a render/g,'rerender'],[/\b(at|in) the same time\b|\bat once between\b|\bin parallel\b|\bside by side\b/g,'parallel'],[/\bone after (another|the other)\b|\bin sequence\b/g,'sequential'],[/\b(log|sign)(s|ged|ging|ing)?[- ](you |them |the user )?in\b/g,'login'],[/\bwho (you|they|somebody|someone|he|she|the user|a person|the person) (are|is|really is)\b|\bwho (somebody|someone|the user|a person) is\b/g,'identity'],[/\bnot (allowed|permitted)\b|\bno permission\b|\brefus\w+/g,'forbidden permission'],[/\bwhat (you|they|that person|the user|someone|he|she) (may|can|are allowed to|is allowed to) do\b/g,'permission'],[/\b(aren[’']?t|isn[’']?t|not) authenticated\b/g,'identity login'],
[/\bgo(es)?( (up|down))? (and|or) down\b|\bup (and|or) down\b/g,'updown'],[/\bonly (goes up|rises|increases|grows|goes higher)\b|\bonly ever (increases|goes up)\b/g,'onlyup'],[/\b(as soon as|the moment|if|when|once) (any |a |just )?(single )?(one|1)( of them)? (fails|rejects|breaks|errors)\b/g,'failfast'],[/\bkey ?(press|stroke)\w*/g,'typing'],[/\b(gone|go|goes|went) quiet\b|\bpauses?\b|\bhas finished\b|\bstopp?(ed|s)?\b|\bdone typing\b|\bends? up typing\b/g,'pause stop'],[/\b(steady|fixed|regular|constant) (rate|interval|pace)\b|\bat most once\b|\bno more often than\b|\bevery (n|\d+) ?(ms|milliseconds|seconds)\b|\bonce every\b|\bonce per\b/g,'interval rate'],
[/\b(one|single)[- ](dimension\w*|direction|line|axis)\b|\balong one\b/g,'onedimension'],[/\b(two|2)[- ](dimension\w*|directions)\b|\brows and columns\b|\brow and column\b/g,'twodimension row column'],[/\b(last|most recent|newest)( thing| one| item| element)?( you)?( put| added)?( in)?[ ,]*(is |comes |goes )?(the )?(first|first out)( one)?( out)?\b|\blast in\b|\blifo\b|\bnewest (item )?first\b/g,'lifo'],[/\bfirst come,? first served\b|\bfirst in,? first out\b|\bfifo\b|\boldest (one |item )?first\b/g,'fifo'],
[/\b(whole|full|entire|complete)(ly)? (object|resource|thing|record)\b/g,'whole object'],[/\boverwrit\w+|\bswap\w* out\b/g,'replace'],[/\bthrow\w* (out|away)\b|\bget\w* rid of\b|\bfilter\w* out\b/g,'filter remove'],[/\bgiv\w+ (you )?back\b|\bhand\w* (out|back)\b/g,'return'],[/\bpick\w* (it |them )?up\b/g,'pull'],[/\bpub(lish)?[- ]?(and )?[- ]?sub(scribe)?\b/g,'push subscribers'],[/\beveryone (who is )?subscribed\b/g,'all subscribers'],[/\bslow\w* down\b/g,'slow'],[/\bkeep up\b/g,'overwhelm fast'],[/\bfill\w* up\b/g,'memory grow'],[/\bfaster than\b/g,'overwhelm fast'],
[/\bclos\w+ the browser\b|\bbrowser (is )?closed\b|\brestart\w* the browser\b/g,'persist close browser'],[/\bstay\w* (there|forever|after)\b|\bpersist\w*|\bpermanent\w*|\buntil (it[’']?s |they[’']?re )?(cleared|deleted|removed)\b/g,'persist'],[/\b(per|only for one|one|single|that|only in one) tab\b/g,'singletab'],[/\b(every|all|across|between)( of the| the)? tabs?\b|\bacross all tabs\b/g,'alltabs'],[/\bvery same\b|\bexact(ly)? same\b|\bsame object\b/g,'sameobject'],[/\bunder the hood\b|\bbehind the scenes\b/g,'internally'],
[/\bon purpose\b|\bdeliberate\w*|\bintentional\w*|\bexplicitly set\b/g,'purpose'],[/\b(nothing|not|never)( has)?( been)? (yet )?(assigned|given|set)( yet)?\b|\bwithout a value\b|\bno value yet\b/g,'unassigned missing'],[/\bcomes? from the parent\b|\bpassed (in |down )?(by|from) the parent\b/g,'parent passed'],[/\bread[- ]only\b/g,'immutable'],[/\bturn\w* off\b|\bswitch\w* off\b|\bdisabl\w+/g,'disable'],[/\b(as|because) needed\b/g,'on demand']];
const ivNorm=t=>{let s=String(t).toLowerCase().replace(/’/g,"'");IV_PHR.forEach(([a,b])=>{s=s.replace(a,' '+b+' ');});return s;};
// Sentences that tell the reader what to do, not what the answer is. They're never a point to cover.
const IV_NOTE=/\b(lesson|see (above|below)|as shown|shown (above|below)|in the (visual|playground|table))\b|^(mention|name|say|show|explain|note|bonus|remember to|be ready|a good follow-up|in an interview)\b/i;
const ivSents=t=>{const o=[];ivText(t).split(/(?<=[.!?])\s+(?=[^\s])|(?<=[a-z)”"]);\s+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{if(IV_NOTE.test(x)&&!/\bsays? (that|which|how|whether)\b/i.test(x))return;const n=new Set(ivContent(x).map(ivKey)).size;if(o.length&&(n<2||/^(for example|e\.g\.|such as)\b/i.test(x)))o[o.length-1]+=' '+x;else if(n)o.push(x);});return o;};
const ivEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// "A or B" questions: the sides, as patterns that find their names in an answer.
function ivSides(q,freq){const m=/(?:difference between|choose between) (.+?)(?:,? (?:and when\b|and which\b|in (?!-)|on |for (?!\.)|when |inside ).*)?[?.]$/i.exec(ivText(q));if(!m)return null;
  let n=m[1].split(/, | and /).map(t=>t.trim().replace(/^(a|an|the) /i,'')).filter(Boolean);if(n.length<2||n.length>4)return null;
  if(n.every(x=>/^for\.\.\.(in|of)$/.test(x)))return n.map(x=>new RegExp('for[ .]*'+x.slice(-2)+'\\b','i'));
  // event.target and event.currentTarget, useRef and useState: only the part that differs is said.
  const dot=n.every(x=>/^\w+\.\w+/.test(x))&&new Set(n.map(x=>x.split('.')[0])).size===1;if(dot)n=n.map(x=>x.slice(x.indexOf('.')+1));
  const w=n.map(t=>t.replace(/\(\)$/,'').split(/[\s-]+/).filter(Boolean)),own=w.map((l,i)=>l.filter(x=>!w.some((o,j)=>j!==i&&o.some(y=>y.toLowerCase()===x.toLowerCase()))));if(own.some(l=>!l.length))return null;
  const r=own.map((l,i)=>{if(/^is$/i.test(n[i]))return /(?:^|\buse |\bthe )is\b|\bis (?=compares|checks|asks|tests|looks|only|for\b|returns|means)/i;if(/^\w+-\w+$/.test(n[i]))return new RegExp('(?<![a-z0-9])'+n[i].replace('-','[- ]?')+'(?![a-z0-9])','i');let k=l.filter(x=>!IV_STOP.has(x.toLowerCase())||l.length===1);if(k.length>1&&/^[A-Z]{2,}$/.test(k[0])&&/^[a-z]/.test(k[1]))k=k.slice(1);if(freq&&k.length>1&&k.every(y=>/^[a-z]{4,}$/.test(y))){const rare=y=>freq.df[ivKey(y)]||0;k=[...k].sort((a,b)=>rare(a)-rare(b));}const x=k[0];if(!x||x.length<3&&IV_STOP.has(x.toLowerCase()))return null;
    const u=/^use([A-Z]\w+)$/.exec(x);if(u)return new RegExp('(?<![a-z])(use ?)?'+u[1]+'s?(?![a-z])','i');
    const st=ivStem(x.toLowerCase());return new RegExp('(?<![a-z0-9])('+ivEsc(x).replace(/\\\./g,'[ .]*').replace(/_/g,'[ _]?').replace(/([a-z])(?=[A-Z])/g,'$1 ?')+(/^[A-Za-z]?[a-z]{4,}$/.test(x)?'|'+ivEsc(st.replace(/e$/,''))+'(e|es|ed|ing|s|er|y)?':'')+')s?(?![a-z0-9])','i');});
  return r.some(x=>!x)?null:r;}
// What an answer says about each side: every part of a sentence belongs to the side that was named last, and to its subject when both are named ("a rebase adds no merge commit").
function ivBySide(t,sides){const o=sides.map(()=>[]);let at=-1;String(t).split(/[.,;:!?]\s|[;!?]|\.$|\b(?:while|whereas|but|however|and)\b/i).forEach(p=>{if(!p)return;const h=sides.map((r,i)=>r.test(p)?i:-1).filter(i=>i>=0);if(h.length>1){const w=h.map(i=>[p.search(sides[i]),i]).sort((a,b)=>a[0]-b[0]);at=w[0][0]<14&&w[1][0]-w[0][0]>8&&!/^\W*(unlike|both|compared|the difference)\b|\b(than|unlike|or)\b/i.test(p)?w[0][1]:-1;}else if(h.length)at=h[0];if(at>=0)o[at].push(...ivContent(ivNorm(p.replace(sides[at],' '))));});return o;}

// x: {q: the question as it's asked, model: the model answer, pts: [[point, pattern, weight]] when a question has its own criteria}
const ivIdf=(k,freq)=>.6+Math.min(3.2,Math.log((freq.n+2)/((freq.df[k]||0)+1)));
function ivPoints(x,freq){
  if(x.pts)return x.pts.map(([t,re,w])=>({t,re:new RegExp(re,'i'),w:w||1}));
  const asked=new Set(ivContent(ivText(x.q)).map(ivKey));
  let s=ivSents(x.model);if(!s.length)s=[ivText(x.model)];if(s.length>6)s=s.slice(0,5).concat(s.slice(5).join(' '));
  return s.map((t,i)=>{const m={};ivContent(ivNorm(t)).forEach(w=>{const k=ivKey(w);if(!m[k])m[k]={k,raw:w,w:ivIdf(k,freq)*(asked.has(k)?.22:1)};});return{t,terms:Object.values(m),w:i<2?1:i<4?.55:.3};}).filter(p=>p.terms.length);
}
// ---- Reversed facts ----
// The right words can still say the opposite: "else runs when an exception happened". Each part of an answer is lined up with the part of the model
// answer about the same thing. When one says "not" and the other doesn't, or they use opposite words, the answer contradicts the model.
// It only speaks up when both parts clearly match, so an unusual right answer isn't marked down.
const IV_NOISE=/\bno matter\b[^.,;]*|\bwhether or not\b|\bor not\b|\bnot (only|just|at all)\b|\bno longer than\b|\bno (more|less|fewer) (often )?than\b|\bif not\b|\bwhy not\b|\bnot (necessarily|always)\b/g;
const IV_NEG=/^(not|never|no|nobody|neither|nor|cannot|nothing|isnt|arent|dont|doesnt|didnt|cant|wont|hardly|avoids?|avoiding)$/;
const IV_NEGW={immutable:'mutable',unchanged:'change',untouched:'change',impossible:'possible',unsafe:'safe',disallow:'allow',disallowed:'allow',unprotected:'protect',forbidden:'allow',unordered:'order'};
// Opposite words: [one side, the other side]
const IV_OPP=[['one single','many multiple several'],['once','every'],['always regardless','never sometimes'],['before','after'],['more bigger larger higher','less smaller fewer lower'],['fast faster quick quicker','slow slower'],['same identical equal','different differ'],['shared share shares','separate private isolated'],
  ['keeps keep kept preserves preserve','removes remove removed deletes delete loses lose drops drop'],['inside','outside'],['allows allow allowed accepts','blocks block blocked rejects reject'],['easy easily simple','hard difficult'],['odd','even'],['forwards forward','backwards backward'],['first','last'],['cheap cheaper','expensive']]
  .map(p=>p.map(s=>new Set(s.split(' '))));
const ivOpp=x=>IV_OPP.findIndex(p=>p[0].has(x)||p[1].has(x));
// Little words between "not" and the word it turns around.
const IV_LIGHT=/^(a|an|the|be|been|being|is|are|was|were|do|does|did|to|any|of|it|its|they|them|even|really|need|needs|have|has|had|get|gets|can|could|will|would|should|by|for|in|from|at|on|with|as|where|your|their|this|that|directly|ever|all)$/;
// Words that add nothing to what a part says: "an exception was raised" is "an exception".
const IV_FILLW=/^(happen|happens|happened|occur|occurs|occurred|raise|raises|raised|throw|throws|thrown|block|whole|completely|totally|really|simply|there|actually|answer)$/;
const IV_LINK=/(?<=[.,;:!?)])\s+|\s[–—-]\s|\b(?:and|but|while|whereas|so|because|which|though|although|since)\b/i;
// One part of a sentence: what it's about, whether it's negated, and which side of each pair of opposites it takes.
function ivClause(t,named){
  const s=String(t).toLowerCase().replace(/’/g,"'").replace(IV_NOISE,' '),w=ivWords(s),keys=new Map(),heads=[];let neg=0;const opp={};
  w.forEach((x,at)=>{if(IV_NEG.test(x)){neg++;const h=w.slice(at+1).find(y=>!IV_LIGHT.test(y));if(h)heads.push(ivOpp(h)>=0?'~'+ivOpp(h):ivKey(IV_NEGW[h]||h));return;}if(IV_NEGW[x]){neg++;x=IV_NEGW[x];heads.push(ivKey(x));}
    if(IV_FILLW.test(x))return;const i=ivOpp(x);if(i>=0){const side=IV_OPP[i][0].has(x)?1:-1;opp[i]=opp[i]&&opp[i]!==side?0:side;keys.set('~'+i,x);return;}
    if(x.length>1&&!IV_STOP.has(x)&&!/^\d+$/.test(x))keys.set(ivKey(x),x);});
  const only=/\bonly (if|when|after|for)\b|\bunless\b/.test(s)?-1:/\b(always|regardless|in any case|every time)\b/.test(String(t).toLowerCase())||/\bno matter\b/i.test(t)?1:0;
  const cost=/\bo\(([^()]*(?:\([^)]*\))?[^()]*)\)/i.exec(s);
  return{t:String(t).trim().replace(/[.,;:]+$/,''),keys,heads,neg:neg%2,soft:/\bwithout\b/.test(s),opp,only,cost:cost?cost[1].replace(/\s+/g,''):'',names:new Set(w.filter(x=>named.has(ivStem(x))).map(ivStem)),n:w.length};
}
// The parts of a text. "It runs only…" is still about what the part before named.
function ivClauses(t,named){let last=new Set();const o=[];
  // "If I assign a new object, the caller doesn't see it" is one statement, not two.
  ivText(t).split(IV_LINK).map(x=>x&&x.trim()).filter(Boolean).forEach(x=>{const l=o.length-1;if(l>=0&&/^(?:(?:if|when|once|unless)\b[^,]*|for(?: [^ ,]+){1,3}),$/i.test(o[l]))o[l]+=' '+x;else o.push(x);});
  return o.map(x=>{const c=ivClause(x,named);if(c.names.size)last=c.names;else c.names=last;return c;}).filter(c=>c.n>1&&(c.keys.size||c.cost));}
function ivConflicts(x,said,freq){
  // Words that tell the subjects of a question apart: "else" and "finally", "private" and "public".
  const q=ivText(x.q),code=(String(x.q).match(/<code>[\s\S]*?<\/code>/g)||[]).flatMap(c=>ivWords(ivText(c))),pair=/\b(\w+)(?:, (\w+))? and (\w+)\b/.exec(q);
  const named=new Set(code.concat(pair?[pair[1],pair[2],pair[3]].filter(Boolean).map(w=>w.toLowerCase()):[]).map(ivStem)),out=[];
  const A=ivClauses(said,named),sents=ivSents(x.model),P=sents.map(s=>ivClauses(s,named)),asked=new Set(ivContent(q).map(ivKey)),wt=k=>k[0]==='~'?1.5:ivIdf(k,freq)*(asked.has(k)?.5:1);
  const match=(a,m)=>{
    if(a.names.size&&m.names.size&&![...a.names].some(n=>m.names.has(n)))return null;
    let both=0,na=0,nm=0,n=0;a.keys.forEach((_,k)=>{na+=wt(k);if(m.keys.has(k)){both+=wt(k);n++;}});m.keys.forEach((_,k)=>{nm+=wt(k);});
    const fit=both/(Math.min(na,nm)||1),wide=both/(Math.max(na,nm)||1);
    if(!n||fit<.6||n<2&&!(a.keys.size===1&&m.keys.size===1||a.cost&&m.cost))return null;
    if(a.neg!==m.neg&&!(a.only&&m.only&&a.only!==m.only)){
      // "Not" has to turn around something both parts say, and the answer mustn't be about something else as well.
      const h=(a.neg?a:m).heads;if(a.soft!==m.soft||h.length&&!h.some(k=>a.keys.has(k)&&m.keys.has(k))||both/(na||1)<.7)return null;
    }
    let flips=a.neg!==m.neg?1:0;for(const i in a.opp)if(a.opp[i]&&m.opp[i]&&a.opp[i]!==m.opp[i])flips++;
    if(a.only&&m.only&&a.only!==m.only)flips=1;if(a.cost&&m.cost&&a.cost!==m.cost&&a.neg===m.neg)flips=1;
    return{fit:fit+wide,bad:flips%2===1};
  };
  A.forEach(a=>{let best=null;P.forEach((cs,i)=>cs.forEach(m=>{const r=match(a,m);if(r&&(!best||r.fit>best.fit+.01||Math.abs(r.fit-best.fit)<=.01&&!r.bad))best={...r,i,m};}));
    if(best&&best.bad)out.push({point:best.i,said:a.t,model:sents[best.i],part:best.m});});
  // Said right somewhere else in the answer: then it isn't a contradiction.
  return out.filter(c=>!A.some(a=>{const r=match(a,c.part);return r&&!r.bad;})).map(({point,said,model})=>({point,said,model}));
}
// Is it code, pseudocode or a description?
function ivCodeKind(t){const s=String(t),n=[/=>|\bfunction\b|\bdef\s+\w+\s*\(|\bclass\s+\w+|\btype\s+\w+/,/\w\s*\([^)]*\)/,/[{};]|:\s*$/m,/(^|\W)(const|let|var|return|if|for|while|infer|extends|await)\b/,/[^=]=[^=]/].filter(r=>r.test(s)).length;
  if(n>=3&&/=>|\bfunction\b\s*\w*\s*[(<]|[\w\])}>]\s*[-+*|&?]{0,2}=\s*[\w([{<`'"!-]|\bdef\s+\w+\s*\(|\bclass\s+\w+[^.]*\{|\)\s*\{/.test(s))return'code';return (s.match(/^\s*(\d+[.)]|[-*])?\s*(if|for|while|loop|return|set|store|save|call|else|repeat|create|add|remove|start|function|get|wait|when|on)\b/gim)||[]).length>=3&&s.split('\n').filter(l=>l.trim()).length>=3?'pseudo':'words';}
function ivCodeScore(x,said){
  const kind=ivCodeKind(said),notes=[],norm=ivNorm(said),test=(p,t)=>new RegExp(p,'i').test(t);
  const pts=x.pts.map(([t,c,w,wt])=>{const a=kind!=='words'&&test(c,said),b=test(w,said)||test(w,norm);return{s:t,w:wt||1,c:kind==='code'?(a?1:b?.4:0):kind==='pseudo'?(a||b?.85:0):b?.5:0};});
  const score=Math.round(100*pts.reduce((a,p)=>a+p.w*p.c,0)/pts.reduce((a,p)=>a+p.w,0));
  if(kind==='words')notes.push('You described a solution, but this question asks for code. A description counts up to 50%. Add code or pseudocode and check again.');
  if(kind==='pseudo')notes.push('Marked as pseudocode, which counts up to 85%.');
  if(kind==='code'&&x.js){try{new Function(said);}catch(e){if(e instanceof SyntaxError)notes.push('This code doesn’t run yet: '+e.message+'. It was marked by its content.');}}
  return{score,own:true,kind,notes,points:pts.map(p=>({s:p.s,got:kind==='words'?p.c>=.5:p.c>=.85,part:p.c>0&&p.c<.85&&kind!=='words'}))};
}
// Compare spoken prompts at word level. Keep short answers and added results distinct.
function ivRepeatsQuestion(question,said){
  const tokens=t=>ivWords(t.replace(IV_FILL,' ').replace(/\b(?:ok(?:ay)?|well|so)\b/gi,' '));
  const q=tokens(ivText(question).toLowerCase()), a=tokens(said.toLowerCase());
  if(!q.length || !a.length)return false;
  if(a.join(' ')===q.join(' '))return true;
  if(q.length<6 || a.length>q.length || q.length-a.length>2)return false;
  if(a.some(w=>/^\d+$/.test(w)&&!q.includes(w)))return false;
  return ivNear(q,a,Math.min(2,Math.floor(q.length/6)));
}
function ivScore(x,said,freq){
  if(x.impl)return ivCodeScore(x,said);
  const norm=ivNorm(said),words=ivWords(said),raw=[...new Set(ivContent(said).concat(ivContent(norm)))],keys=new Set(raw.map(ivKey)),list=[...keys].filter(k=>k.length>3),glued=words.join('');
  const has=(k,w)=>keys.has(k)||w.length>5&&glued.includes(w)?1:k.length>4&&list.some(y=>y[0]===k[0]&&ivNear(y,k,k.length>8?2:1))?.9:0;
  const pts=ivPoints(x,freq).map(p=>{if(p.re)return{t:p.t,w:p.w,c:p.re.test(said)||p.re.test(norm)?1:0};const tot=p.terms.reduce((a,y)=>a+y.w,0)||1,got=p.terms.reduce((a,y)=>a+y.w*has(y.k,y.raw),0);
    // A long sentence doesn't need more ideas than a short one: about three good ones are enough.
    return{t:p.t,w:p.w,c:Math.min(1,got/Math.min(tot*.48,8))};});
  const W=pts.reduce((a,p)=>a+p.w,0)||1,own=!!x.pts,v=pts.reduce((a,p)=>a+p.w*p.c,0)/W,notes=[];
  // Nobody repeats a model answer in full, so most of the points are enough for a full score.
  let score=Math.min(1,own?v:v/.7);
  const n=raw.length;if(!own)score*=Math.min(1,(n+1.5)/Math.min(6,Math.max(3,ivContent(ivText(x.model)).length*.4)));   // two or three words can be right by chance
  const lead=/^\s*(yes|no)\b/i,ma=lead.exec(ivText(x.model)),sa=lead.exec(said);
  if(ma&&sa&&ma[1].toLowerCase()!==sa[1].toLowerCase()){score*=.3;notes.push(`The model answer starts with “${ma[1]}”, and yours with “${sa[1].toLowerCase()}”.`);}
  // "Always" or "never", when the model answer says it depends.
  const abs=/^\W*(?:(?:i (?:think|would say)|it is|it's)\W+)?(always|never)\b/i.exec(said);
  if(abs&&!new RegExp('\\b'+abs[1]+'\\b','i').test(ivText(x.model))&&/\b(when|if|only|unless|otherwise|depends)\b/i.test(ivText(x.model))){score*=.4;notes.push(`You said “${abs[1].toLowerCase()}”, but the model answer says it depends.`);}
  const sides=ivSides(x.q,freq);
  // An answer about one side of a comparison is half an answer.
  if(sides&&!own){const mt=ivText(x.model),need=sides.filter(r=>r.test(mt)),h=need.filter(r=>r.test(said)).length;if(h<need.length)score=Math.min(score,h?.55:.75);}
  if(ivRepeatsQuestion(x.q,said)){
    return {score:0,own,notes:['You repeated the question. Explain your answer in your own words.'],points:pts.map(p=>({s:p.t,got:false,part:false}))};
  }
  if(!own&&n){const qk=new Set(ivContent(ivText(x.q)).map(ivKey));if([...new Set(ivContent(said).map(ivKey))].filter(k=>!qk.has(k)).length<2&&ivContent(ivText(x.model)).filter(k=>!qk.has(ivKey(k))).length>3)score=Math.min(score,.2);}
  if(sides){const m=ivBySide(ivText(x.model),sides),s=ivBySide(said,sides),keysOf=l=>new Set(l.map(ivKey)),S=s.map(keysOf);
    const only=m.map((l,i)=>[...keysOf(l)].filter(k=>!m.some((o,j)=>j!==i&&keysOf(o).has(k)))),fit=(l,K)=>l.reduce((a,k)=>a+(K.has(k)?ivIdf(k,freq):0),0);
    if(S.filter(K=>K.size).length>1){let right=0,swap=0;only.forEach((l,i)=>{right+=fit(l,S[i]);swap+=Math.max(...S.map((K,j)=>j===i?0:fit(l,K)));});
      if(!right&&!own&&score>.4&&only.every(l=>l.length)){score=.4;notes.push('You named them, but what makes them different is missing.');}
      if(swap>right*1.25&&swap-right>1.5){score*=.3;notes.push('It looks as if you mixed up the sides. Compare who does what in the model answer.');}}}
  // A point that was turned around isn't covered, and an answer with a wrong fact in it is never close to the model answer.
  const conflicts=own?[]:ivConflicts(x,said,freq),wrong=new Set(conflicts.map(c=>c.model));
  if(wrong.size){const left=pts.reduce((a,p)=>a+(wrong.has(p.t)?0:p.w*p.c),0)/W;score=Math.min(score,left/.7,.55)*(wrong.size>1?.6:1);}
  score=words.length<1?0:Math.round(100*Math.min(1,score));
  return{score,own,notes,conflicts:conflicts.map(({said,model})=>({said,model})),points:pts.map(p=>({s:p.t,got:p.c>=.6&&!wrong.has(p.t),part:p.c>=.25&&p.c<.6&&!wrong.has(p.t),wrong:wrong.has(p.t)}))};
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

// Keep completion visible even when most of a round was answered.
function ivResultLabel(answered,total,score) {
  const assessment = score>=70?'Strong interview':score>=40?'A good base, with gaps':'More revision needed';
  if (answered === total) return {headline:assessment,feedback:''};
  return {
    headline:'Partial interview · '+answered+' of '+total+' answered',
    feedback:answered < total*.8 ? '' : score>=70?'Strong answers':assessment
  };
}
