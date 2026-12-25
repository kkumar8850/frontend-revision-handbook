// Visuals for the Network Engineering lessons. They reuse nodesViz (viz8.js) for topologies and add tagsViz
// for rows of labelled boxes of any width: headers, routing-table lines and the like.

// A state is {rows:[{l:label, c:[[text, look, width]]}], cap}. width is a share (1 = normal). Looks as in rowsViz.
function tagsViz(el,title,sub,states){
  const b=hd(el,title,sub),nr=Math.max(...states.map(s=>s.rows.length)),RH=70;
  const F={on:'color-mix(in srgb, var(--acc) 18%, var(--panel))',cur:'color-mix(in srgb, var(--c3) 20%, var(--panel))',ok:'color-mix(in srgb, var(--ok) 22%, var(--panel))'},S={on:'var(--acc)',cur:'var(--c3)',ok:'var(--ok)'};
  stepPlayer(b,{h:nr*RH+8,states,dur:350,render:(svg,s,d,W)=>{
    const tot=Math.max(...states.flatMap(x=>x.rows.map(r=>r.c.reduce((t,c)=>t+(c[2]||1),0)))),u=Math.min(96,(W-12)/tot);
    const boxes=[],labels=[];
    s.rows.forEach((r,i)=>{const rw=r.c.reduce((t,c)=>t+(c[2]||1),0)*u;let x=(W-rw)/2;const y=i*RH+24;
      if(r.l)labels.push({k:'l'+i,x:Math.max(4,x),y:y-7,t:r.l});
      r.c.forEach((c,j)=>{const w=(c[2]||1)*u;boxes.push({k:i+'-'+j+'-'+c[0],x,y,w,v:c[0],f:c[1]||''});x+=w;});});
    const g=svg.selectAll('g.t').data(boxes,q=>q.k).join(e=>{const q=e.append('g').attr('class','t').attr('transform',z=>`translate(${z.x},${z.y})`).attr('opacity',0);q.append('rect').attr('height',34).attr('rx',7);q.append('text').attr('y',22).attr('text-anchor','middle').attr('font-weight',700).style('font-family','JetBrains Mono,monospace');return q;});
    g.transition().duration(d).attr('transform',z=>`translate(${z.x},${z.y})`).attr('opacity',z=>z.f==='dim'?.35:1);
    g.select('rect').attr('x',2).attr('width',z=>Math.max(4,z.w-4)).attr('fill',z=>F[z.f]||'var(--panel)').attr('stroke',z=>S[z.f]||'var(--line2)').attr('stroke-width',z=>z.f==='cur'?2.6:1.5);
    g.select('text').attr('x',z=>z.w/2).attr('fill','var(--ink)').attr('font-size',z=>Math.min(14,(z.w-8)/Math.max(2,String(z.v).length)*1.6)).text(z=>z.v);
    svg.selectAll('text.lb').data(labels,q=>q.k).join('text').attr('class','lb').attr('x',z=>z.x).attr('y',z=>z.y).attr('font-size',13).attr('font-weight',600).attr('fill','var(--mute)').text(z=>z.t);
  }});
}

// ---------- encapsulation ----------
VIZ.netencap=el=>{
  const D=['Data','on',2],T=['TCP 443','on',1.4],I=['IP 10.2.2.20','on',2],E=['Eth MAC','on',1.6],C=['FCS','on',.8];
  const look=(x,f)=>[x[0],f,x[2]];
  const st=[
    {rows:[{l:'Application',c:[look(D,'cur')]}],cap:'The application hands its data down. Nothing has been added yet.'},
    {rows:[{l:'Application',c:[look(D,'')]},{l:'Transport: segment',c:[look(T,'cur'),look(D,'')]}],cap:'TCP adds its header with the <b>ports</b> and sequence numbers. Now it is a <b>segment</b>.'},
    {rows:[{l:'Application',c:[look(D,'')]},{l:'Transport: segment',c:[look(T,''),look(D,'')]},{l:'Network: packet',c:[look(I,'cur'),look(T,''),look(D,'')]}],cap:'IP adds the source and destination <b>IP addresses</b> and a TTL. Now it is a <b>packet</b>.'},
    {rows:[{l:'Application',c:[look(D,'')]},{l:'Transport: segment',c:[look(T,''),look(D,'')]},{l:'Network: packet',c:[look(I,''),look(T,''),look(D,'')]},{l:'Data link: frame',c:[look(E,'cur'),look(I,''),look(T,''),look(D,''),look(C,'cur')]}],cap:'Ethernet adds the <b>MAC addresses</b> for this one link, and a checksum (FCS) at the end. Now it is a <b>frame</b>, sent as bits.'},
    {rows:[{l:'Frame arriving at a router',c:[look(E,'dim'),look(I,'cur'),look(T,''),look(D,''),look(C,'dim')]}],cap:'A router removes the Ethernet header, reads the <b>destination IP</b>, lowers the TTL…'},
    {rows:[{l:'Frame leaving the router',c:[['Eth new MAC','ok',1.6],look(I,''),look(T,''),look(D,''),['FCS','ok',.8]]}],cap:'…and builds a <b>new frame</b> with new MAC addresses for the next link. The IP header stays (unless NAT changes it).'},
    {rows:[{l:'At the server',c:[look(T,'dim'),look(D,'ok')]}],cap:'The server removes each header in reverse order. TCP hands the data to the application listening on port 443.'}];
  tagsViz(el,'Animated: encapsulation, layer by layer','Each layer adds its own header on the way down and removes it on the way up.',st);
};

// ---------- a ping across a router ----------
VIZ.netflow=el=>{
  const P={A:[6,40],SW1:[28,40],C:[28,130],R1:[50,40],SW2:[72,40],B:[94,40]};
  const base=['A','SW1','C','R1','SW2','B'],E0=[['A','SW1'],['SW1','C'],['SW1','R1'],['R1','SW2'],['SW2','B']];
  const mk=(look,el,lab,cap)=>({n:Object.fromEntries(base.map(k=>[k,[P[k][0],P[k][1],k,look[k]||'']])),e:E0.map(([a,b])=>[a,b,(el[a+b]||'')]),l:lab,cap});
  const L=(t1,t2)=>[[50,200,t1],[50,222,t2||'']];
  const st=[
    mk({A:'cur'},{},L('A = 10.1.1.10/24, gateway 10.1.1.1','B = 10.2.2.20/24, gateway 10.2.2.1'),'A wants to ping B. It compares the addresses with its mask: 10.2.2.20 is <b>not</b> in 10.1.1.0/24, so the packet goes to the <b>gateway</b>.'),
    mk({A:'cur',SW1:'on',C:'on',R1:'on'},{ASW1:'cur',SW1C:'cur',SW1R1:'cur'},L('ARP request: who has 10.1.1.1?','Destination MAC ff:ff:ff:ff:ff:ff'),'A doesn\'t know the gateway\'s MAC, so it broadcasts an <b>ARP request</b>. The switch learns A\'s MAC and floods the broadcast to every port in the VLAN, so C sees it too.'),
    mk({A:'ok',R1:'cur'},{ASW1:'ok',SW1R1:'ok'},L('ARP reply (unicast): 10.1.1.1 is at R1\'s MAC',''),'Only R1 owns 10.1.1.1, so only R1 answers, by <b>unicast</b>. A caches the answer.'),
    mk({A:'on',SW1:'on',R1:'cur'},{ASW1:'ok arrow',SW1R1:'ok arrow'},L('Frame 1: MAC A → MAC R1','IP 10.1.1.10 → 10.2.2.20, TTL 64'),'A sends the ping in a frame addressed to <b>R1\'s MAC</b>, but with <b>B\'s IP</b>. The switch now knows both MACs and forwards it out of one port only.'),
    mk({R1:'cur',SW2:'on',B:'on'},{R1SW2:'cur',SW2B:'cur'},L('R1: TTL 64 → 63, route 10.2.2.0/24 is connected','ARP for 10.2.2.20 on the second link'),'R1 removes the frame, lowers the <b>TTL</b>, finds 10.2.2.0/24 directly connected and ARPs for B\'s MAC on that link.'),
    mk({R1:'on',SW2:'on',B:'ok'},{R1SW2:'ok arrow',SW2B:'ok arrow'},L('Frame 2: MAC R1 → MAC B','IP 10.1.1.10 → 10.2.2.20, TTL 63'),'R1 builds a <b>new frame</b>: new MAC addresses, same IP addresses. B receives the ping.'),
    mk({A:'ok',B:'ok',R1:'on'},{ASW1:'ok',SW1R1:'ok',R1SW2:'ok',SW2B:'ok'},L('The reply goes to B\'s gateway, 10.2.2.1','A wrong gateway on B breaks the reply, not the request'),'B replies the same way through <b>its</b> gateway. If B\'s gateway were wrong, A would see "request timed out" although B received every ping.')];
  nodesViz(el,'Animated: a ping across a router','ARP for the gateway, new MAC addresses at every hop, the same IP addresses end to end.',st,236);
};

// ---------- spanning tree ----------
VIZ.netstp=el=>{
  const P={S1:[50,14],S2:[18,140],S3:[82,140]};
  const mk=(look,e,cap,extra)=>({n:Object.fromEntries(Object.keys(P).map(k=>[k,[P[k][0],P[k][1],k,look[k]||'']])),e,l:[[50,72,'S1 …03'],[18,200,'S2 …0A'],[82,200,'S3 …0F']].concat(extra||[]),cap});
  const st=[
    mk({},[['S1','S2'],['S1','S3'],['S2','S3']],'Three switches in a triangle, all with priority 32768. The MACs end in 03, 0A and 0F. Without STP, a broadcast would circle this loop forever.'),
    mk({S1:'cur',S2:'on',S3:'on'},[['S1','S2'],['S1','S3'],['S2','S3']],'Every switch first claims to be root in its BPDUs. They compare bridge IDs: equal priority, so the <b>lowest MAC</b> wins.'),
    mk({S1:'ok'},[['S1','S2'],['S1','S3'],['S2','S3']],'<b>S1 is the root bridge.</b> All its ports are designated ports and forward.'),
    mk({S1:'ok',S2:'on',S3:'on'},[['S2','S1','ok arrow'],['S3','S1','ok arrow'],['S2','S3']],'S2 and S3 each pick a <b>root port</b>: the cheapest path to S1, here the direct link (cost 4 at 1 Gbit/s).'),
    mk({S1:'ok',S2:'on',S3:'cur'},[['S2','S1','ok arrow'],['S3','S1','ok arrow'],['S2','S3','dim']],'On the S2–S3 link both have the same cost to the root, so the lower bridge ID wins: S2\'s port is designated, <b>S3\'s port blocks</b> (alternate). The loop is gone.',[[50,160,'blocked at S3']]),
    mk({S1:'ok',S2:'on',S3:'cur'},[['S2','S1','ok arrow'],['S3','S1','dim'],['S2','S3','cur']],'The S1–S3 link fails. With RSTP, S3\'s <b>alternate port</b> becomes its new root port in about a second, and traffic flows through S2.',[[66,90,'link down']])];
  nodesViz(el,'Animated: how Spanning Tree breaks a loop','Elect the root, pick root ports, then block one port on the remaining loop.',st,214);
};

// ---------- longest prefix match ----------
VIZ.netlpm=el=>{
  const R=[['0.0.0.0/0','static, AD 1'],['10.0.0.0/8','OSPF, AD 110'],['10.1.0.0/16','OSPF, AD 110'],['10.1.2.0/24','RIP, AD 120'],['10.1.2.0/24','OSPF, AD 110']];
  const row=(r,f)=>({c:[[r[0],f,1.7],[r[1],f,1.7]]});
  const st=[
    {rows:[{l:'Destination',c:[['10.1.2.7','cur',1.7]]}].concat(R.map(r=>row(r,''))),cap:'A packet for <b>10.1.2.7</b> arrives. The router looks at every route in its table.'},
    {rows:[{l:'Destination',c:[['10.1.2.7','cur',1.7]]}].concat(R.map(r=>row(r,'on'))),cap:'All five routes contain 10.1.2.7: the default route matches everything, and each longer prefix also covers it.'},
    {rows:[{l:'Destination',c:[['10.1.2.7','cur',1.7]]}].concat(R.map((r,i)=>row(r,i<3?'dim':'on'))),cap:'Rule 1, <b>longest prefix match</b>: only the two /24 routes are left. A lower AD on a shorter prefix doesn\'t matter.'},
    {rows:[{l:'Destination',c:[['10.1.2.7','cur',1.7]]}].concat(R.map((r,i)=>row(r,i<4?'dim':'ok'))),cap:'Rule 2, <b>administrative distance</b>, only between routes for the same prefix: OSPF (110) beats RIP (120). The OSPF /24 is installed.'},
    {rows:[{l:'Destination',c:[['10.1.9.9','cur',1.7]]}].concat(R.map((r,i)=>row(r,i===2?'ok':i<2?'on':'dim'))),cap:'For <b>10.1.9.9</b> the /24s don\'t match. The most specific match is 10.1.0.0/16, so that route wins.'},
    {rows:[{l:'Destination',c:[['8.8.8.8','cur',1.7]]}].concat(R.map((r,i)=>row(r,i===0?'ok':'dim'))),cap:'For <b>8.8.8.8</b> only the default route matches: the gateway of last resort.'}];
  tagsViz(el,'Animated: longest prefix match, then administrative distance','The most specific route wins first. AD only breaks ties between routes for the same prefix.',st);
};

// ---------- campus ----------
VIZ.netcampus=el=>{
  const P={C1:[38,10],C2:[62,10],D1:[30,100],D2:[70,100],A1:[10,190],A2:[37,190],A3:[63,190],A4:[90,190]};
  const acc=['A1','A2','A3','A4'];
  const edges=(f)=>[['C1','C2',f.cc||''],['C1','D1',f.cd||''],['C1','D2',f.cd||''],['C2','D1',f.cd||''],['C2','D2',f.cd||''],['D1','D2',f.dd||'']].concat(acc.flatMap(a=>[[a,'D1',f.d1||''],[a,'D2',f.d2||'']]));
  const mk=(look,f,cap,lab)=>({n:Object.fromEntries(Object.keys(P).map(k=>[k,[P[k][0],P[k][1],k,look[k]||'']])),e:edges(f),l:lab||[],cap});
  const all=o=>Object.fromEntries(Object.keys(P).map(k=>[k,o]));
  const st=[
    mk({},{},'A campus for one building: two <b>core</b> switches, two <b>distribution</b> switches and four <b>access</b> switches, one per wiring closet.'),
    mk(Object.fromEntries(acc.map(a=>[a,'cur'])),{},'<b>Access</b> connects users, phones, cameras and Wi-Fi access points: PoE, VLANs, 802.1X, port security.',[[50,262,'access: one per IDF']]),
    mk({D1:'cur',D2:'cur'},{d1:'on',d2:'on'},'<b>Distribution</b> aggregates the closets. It is the layer 2/3 boundary: SVIs, HSRP or VRRP, ACLs and route summaries. Every access switch has <b>two uplinks</b>.'),
    mk({C1:'cur',C2:'cur'},{cd:'on',cc:'on'},'The <b>core</b> only moves traffic fast between distribution blocks, the data center and the internet edge. No policy here.'),
    mk(Object.assign(all(''),{D1:'dim'}),{d1:'dim',d2:'ok',cd:''},'Distribution switch D1 fails. Every access switch still has its uplink to D2, and the gateway moves to D2 in seconds. Users see a short pause.'),
    mk(all(''),{d1:'ok',d2:'ok',cd:'ok'},'With routed access or MLAG, both uplinks forward all the time instead of one being blocked by Spanning Tree.')];
  nodesViz(el,'Animated: a three-tier campus','Access, distribution and core, with two of everything that matters.',st,270);
};

// ---------- leaf-spine ----------
VIZ.netleaf=el=>{
  const S=['S1','S2','S3','S4'],L=['L1','L2','L3','L4'],P={};
  S.forEach((k,i)=>P[k]=[14+i*24,14]);L.forEach((k,i)=>P[k]=[14+i*24,150]);
  const mk=(look,ef,cap,lab)=>({n:Object.fromEntries(Object.keys(P).map(k=>[k,[P[k][0],P[k][1],k,look[k]||'']])),e:L.flatMap(l=>S.map(s=>[l,s,ef(l,s)])),l:lab||[],cap});
  const st=[
    mk({},()=>'','Four spines and four leaves. <b>Every leaf connects to every spine</b>; leaves never connect to leaves, spines never to spines.'),
    mk({L1:'cur',L4:'cur'},(l,s)=>l==='L1'||l==='L4'?'on':'dim','A server on L1 talks to a server on L4. Any path is <b>leaf → spine → leaf</b>: always two hops, whichever spine is used.',[[50,222,'server on L1 → server on L4']]),
    mk({L1:'cur',L4:'cur',S1:'on',S2:'on',S3:'on',S4:'on'},(l,s)=>l==='L1'||l==='L4'?'ok':'dim','The links are routed (eBGP or OSPF), so all four paths have the same cost. <b>ECMP</b> hashes each flow onto one of them, spreading the load across all spines.'),
    mk({L1:'cur',L4:'cur',S2:'dim'},(l,s)=>s==='S2'?'dim':(l==='L1'||l==='L4'?'ok':'dim'),'Spine S2 fails. Traffic shifts to the other three spines; the fabric keeps <b>three quarters</b> of its bandwidth and no path changes length.'),
    mk({L3:'cur'},(l,s)=>l==='L3'?'cur':'',' Need more server ports? Add a leaf and connect it to every spine. Need more bandwidth between leaves? Add a spine. The overlay (VXLAN with EVPN) runs on top.')];
  nodesViz(el,'Animated: a leaf-spine fabric','Equal paths between any two leaves, and all of them in use.',st,236);
};
