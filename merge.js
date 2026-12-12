M.forEach(m=>{
  (ADD[m.id]||[]).forEach(([after,s])=>{
    if(after==='^'){m.secs.unshift(s);return;}
    const i=m.secs.findIndex(x=>x.id===after);
    m.secs.splice(i<0?m.secs.length:i+1,0,s);
  });
  m.secs.forEach((s,i)=>{s.k=m.n+'.'+(i+1);});
  m.quiz=m.quiz.concat(ADDQ[m.id]||[]);
});
