// The code editor of the compiler and the problem pages: a textarea with colours and line numbers behind it.
// The textarea stays a real one, so typing, undo, screen readers and phone keyboards work as usual.
const ED_KW={
js:'as async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new of return set static super switch this throw try typeof var void while with yield',
ts:' abstract any boolean declare enum implements infer interface is keyof namespace never number object private protected public readonly satisfies string symbol type unknown',
java:'abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package permits private protected public record return sealed short static strictfp super switch synchronized this throw throws transient try var void volatile when while yield',
py:'and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield self',
sql:'add all alter and as asc between by case cast check constraint create cross default delete desc distinct drop else end except exists foreign from full group having if in index inner insert intersect into is join key left like limit not null offset on or order outer over partition primary recursive references right rows select set table then union unique update using values view when where window with'};
ED_KW.ts=ED_KW.js+ED_KW.ts;
const ED_LIT={js:'true false null undefined NaN Infinity',py:'True False None',java:'true false null',sql:''};ED_LIT.ts=ED_LIT.js;
const ED_RE=(()=>{const num='\\b(?:0[xXbBoO][\\da-fA-F_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)n?\\b',str='"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?',
  js=new RegExp('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))|(`(?:\\\\[\\s\\S]|[^`\\\\])*`?|'+str+'|(?<=(?:^|[=(,:[!&|?{};\\n]|return)\\s*)\\/(?![*\\/\\s])(?:\\\\.|\\[(?:\\\\.|[^\\]\\n])*\\]|[^\\/\\n\\\\[])+\\/[a-z]*)|('+num+')|([A-Za-z_$][\\w$]*)','g');
  return{js,ts:js,java:new RegExp('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))|("""[\\s\\S]*?(?:"""|$)|'+str+')|('+num+'[LlFfDd]?)|(@?[A-Za-z_$][\\w$]*)','g'),py:new RegExp('(#[^\\n]*)|((?:\\b[rRbBfFuU]{1,2})?(?:"""[\\s\\S]*?(?:"""|$)|\'\'\'[\\s\\S]*?(?:\'\'\'|$)|'+str+'))|('+num+')|(@?[A-Za-z_]\\w*)','g'),
  sql:new RegExp('(--[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))|(\'(?:\'\'|[^\'])*\'?)|('+num+')|([A-Za-z_]\\w*|"[^"\\n]*"?)','g')};})();
const ED_SET={};for(const l in ED_KW)ED_SET[l]=[new Set(ED_KW[l].trim().split(/\s+/)),new Set(ED_LIT[l].split(' '))];
const edEsc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function edColor(code,lang){
  const [kw,lit]=ED_SET[lang];let o='',at=0;
  for(const m of code.matchAll(ED_RE[lang])){
    o+=edEsc(code.slice(at,m.index));at=m.index+m[0].length;let c='';
    if(m[1]!=null)c='c';else if(m[2]!=null)c='s';else if(m[3]!=null)c='n';
    else{const w=lang==='sql'?m[4].toLowerCase():m[4];
      if(lang!=='sql'&&code[m.index-1]==='.'&&code[m.index-2]!=='.')c=/^\s*\(/.test(code.slice(at,at+9))?'f':'';
      else if(lit.has(w))c='n';else if(kw.has(w))c='k';else if(w[0]==='@'||/^\s*\(/.test(code.slice(at,at+9)))c='f';}
    o+=c?`<i class="${c}">${edEsc(m[0])}</i>`:edEsc(m[0]);
  }
  return o+edEsc(code.slice(at))+'\n';
}
// Replaces the selected text the way typing does, so Ctrl+Z can take it back. Setting the value or using setRangeText breaks undo.
function edInsert(ta,text){
  ta.focus({preventScroll:true});let ok=false;
  try{ok=text===''?(ta.selectionStart===ta.selectionEnd||document.execCommand('delete')):document.execCommand('insertText',false,text);}catch(e){}
  if(!ok){ta.setRangeText(text,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'));}
}
function edReplaceAll(ta,text){ta.focus({preventScroll:true});ta.select();edInsert(ta,text);ta.setSelectionRange(0,0);ta.scrollTop=0;}
const edLang={js:['  ','// '],ts:['  ','// '],py:['    ','# '],java:['    ','// '],sql:['  ','-- ']};
// Wraps the textarea. Returns lang(l) to change the language and mark(lines) to point at lines with an error.
function codeEditor(ta,lang){
  const box=document.createElement('div');box.className='ce';box.innerHTML='<div class="ce-n" aria-hidden="true"><div></div></div><div class="ce-w"><pre class="ce-h nocopy" aria-hidden="true"><code></code></pre></div>';
  ta.replaceWith(box);box.lastChild.append(ta);ta.wrap='off';
  const nums=box.querySelector('.ce-n div'),pre=box.querySelector('.ce-h code');let bad=[],n=0;
  const move=()=>{pre.style.transform=`translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`;nums.style.transform=`translateY(${-ta.scrollTop}px)`;};
  const gutter=()=>{let h='';for(let i=1;i<=n;i++)h+=bad.includes(i)?`<b>${i}</b>`:`<span>${i}</span>`;nums.innerHTML=h;};
  const draw=()=>{const v=ta.value,k=v.split('\n').length;if(v.length>60000)pre.textContent=v+'\n';else pre.innerHTML=edColor(v,lang);if(k!==n){n=k;gutter();}move();};
  // Code sets ta.value in several places. Each of them has to repaint.
  const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
  Object.defineProperty(ta,'value',{configurable:true,get(){return d.get.call(ta);},set(v){d.set.call(ta,v);bad=[];n=0;draw();}});
  ta.addEventListener('input',()=>{if(bad.length){bad=[];n=0;}draw();});ta.addEventListener('scroll',move);draw();
  return{lang(l){lang=l;draw();},
    mark(lines){bad=[...new Set(lines)].filter(l=>l>0&&l<=n);gutter();if(!bad.length)return;
      const cs=getComputedStyle(ta),lh=parseFloat(cs.lineHeight),y=(bad[0]-1)*lh;if(y<ta.scrollTop||y+2*lh>ta.scrollTop+ta.clientHeight)ta.scrollTop=Math.max(0,y-ta.clientHeight/3);move();}};
}
// Keys of the editor. Escape first, then Tab, moves on to the next button for people who use only the keyboard.
function edKeys(ta,lang,run){
  const [pad,com]=edLang[lang];let leave=false;
  const lines=f=>{   // changes every selected line
    const v=ta.value,a=v.lastIndexOf('\n',ta.selectionStart-1)+1;let z=ta.selectionEnd;if(z>a&&v[z-1]==='\n'&&z>ta.selectionStart)z--;const e=v.indexOf('\n',z),b=e<0?v.length:e;
    const old=v.slice(a,b),now=f(old.split('\n')).join('\n');if(now===old)return;const one=ta.selectionStart===ta.selectionEnd,at=ta.selectionStart+now.length-old.length;
    ta.setSelectionRange(a,b);edInsert(ta,now);if(one)ta.setSelectionRange(Math.max(a,at),Math.max(a,at));else ta.setSelectionRange(a,a+now.length);};
  ta.onkeydown=e=>{
    const mod=e.ctrlKey||e.metaKey,s=ta.selectionStart,sel=ta.selectionEnd>s;
    if(e.isComposing)return;
    if(e.key==='Escape'){leave=true;return;}
    if(e.key==='Enter'&&mod){e.preventDefault();run(e.shiftKey);}
    else if(e.key==='Tab'&&!mod&&!e.altKey){if(leave){leave=false;return;}e.preventDefault();
      if(e.shiftKey)lines(l=>l.map(x=>x.startsWith(pad)?x.slice(pad.length):x.replace(/^\s+/,'')));
      else if(sel&&ta.value.slice(s,ta.selectionEnd).includes('\n'))lines(l=>l.map(x=>x?pad+x:x));else edInsert(ta,pad);}
    else if(e.key==='/'&&mod){e.preventDefault();lines(l=>{const c=com.trim(),full=l.filter(x=>x.trim());return full.length&&full.every(x=>x.trimStart().startsWith(c))?l.map(x=>x.replace(new RegExp('^(\\s*)'+c.replace(/\//g,'\\/')+' ?'),'$1')):l.map(x=>x.trim()?x.replace(/^\s*/,'$&'+com):x);});}
    else if(e.key==='Enter'&&!e.shiftKey&&!e.altKey){const line=ta.value.slice(0,s).split('\n').pop(),t=line.trimEnd(),more=/[{[(]$/.test(t)||lang==='py'&&t.endsWith(':'),ind=line.match(/^\s*/)[0];
      if(!ind&&!more)return;e.preventDefault();
      if(more&&/^[}\])]/.test(ta.value.slice(ta.selectionEnd))){edInsert(ta,'\n'+ind+pad+'\n'+ind);const p=s+1+ind.length+pad.length;ta.setSelectionRange(p,p);}else edInsert(ta,'\n'+ind+(more?pad:''));}
    else if(/^[}\])]$/.test(e.key)&&!mod&&!sel){const line=ta.value.slice(0,s).split('\n').pop();if(line&&!line.trim()&&line.endsWith(pad)){e.preventDefault();ta.setSelectionRange(s-pad.length,s);edInsert(ta,e.key);}}
    leave=false;
  };
}
