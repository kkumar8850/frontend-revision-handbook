// The shell for each coding problem's animation. The films themselves are in pfilm.js
// (two sum) and pscenes.js (the rest, built with the character kit in pkit.js).
// The panel is always dark (.viz), so the colours below are fixed rather than theme variables.
const PVC={cell:'#1c2742',line:'#475577',ink:'#e8ecf5',mute:'#aab6cf',acc:'#8f8cff',yel:'#fcd34d',ok:'#51cf66',bad:'#ff8787',teal:'#3bc9db',okbg:'#173a2a',badbg:'#3a1d24',accbg:'#25265a'};

// The server-rendered shell. The browser replaces it with the film and its controls.
function pvHTML(x,p){const fm=typeof PFILM==='object'&&PFILM[p.id];if(!fm)return'';
  return `<div class="viz pv" data-viz="pv-${p.id}"><p class="viz-t">${x.esc(fm.title)}</p><p class="viz-s">${x.esc(fm.sub)}</p>${pfSteps(x.esc,p.id)}</div>`;}
