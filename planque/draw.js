// Tout le dessin : la ville (fond précalculé), les personnages, les effets.
const COL={V:['#e8455f','#8b5cf0','#1fa971','#f08a24','#d94fb0','#12a5b8'],stone:['#e2cfa4','#8fa5b8'],roof:['#b9533a','#a34530','#c66a45'],ink:'#1b1530',lamp:'#ffd27a'};
// tracé réel du Doubs, d'amont en aval
const RIVER=(()=>{const p=[[1500,310],[1350,300],[1180,290],[1090,285],[1030,330],[995,400],[1060,420],[1125,460],[1110,520],[1030,600],[960,690],[918,760],[895,800],[877,851],[855,886],[822,921],[787,948],[747,961],[707,956],[677,936],[657,906],[645,871],[630,826],[612,781],[595,748],[572,728],[547,716],[520,715],[495,724],[467,756],[442,788],[430,816],[428,846],[432,876],[447,893],[482,897],[522,898],[547,906],[570,926],[587,949],[592,976],[582,1006],[568,1030],[547,1049],[497,1083],[397,1099],[337,1115],[267,1149],[227,1219],[187,1299],[137,1369],[-3,1375],[-143,1369],[-300,1420]],o=[];
  p.forEach(([x,y],i)=>{if(i){const [a,b]=p[i-1],n=Math.ceil(Math.hypot(x-a,y-b)/45);for(let k=1;k<n;k++)o.push(warp(a+(x-a)*k/n,b+(y-b)*k/n))}o.push(warp(x,y))});return o})();
const FIT={},BOUNDS={};[1,2,3].forEach(l=>{const m=map(l).ids,X=m.map(i=>N[i][1]),Y=m.map(i=>N[i][2]),x=Math.min(...X)-42,y=Math.min(...Y)-36,w=Math.max(...X)+46-x,h=Math.max(...Y)+32-y;FIT[l]=[x,y,w,h];BOUNDS[l]=[x-150,y-150,w+300,h+300]}); // zone à montrer, surface dessinée
const line=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
function curve(c,p){c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const a=p[i],b=p[i+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.lineTo(...p[p.length-1])}
function segD(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const poly=(c,p,f)=>{line(c,p);c.closePath();c.fillStyle=f;c.fill()};
function lampGlow(c,x,y,r,col='255,200,110',a=.55){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}

function house(c,l,x,y,w,h,R){ // façade + toit vus en biais
  const wall=COL.stone[R()<.6?0:1],roof=COL.roof[R()*3|0],rh=6+R()*4;
  c.fillStyle='rgba(20,14,40,.35)';c.fillRect(x-w/2+3,y-2,w+3,5);
  c.fillStyle=wall;c.fillRect(x-w/2,y-h,w,h);c.fillStyle='rgba(30,20,60,.22)';c.fillRect(x+w/4,y-h,w/4,h);
  poly(c,[[x-w/2-1.5,y-h],[x-w/2+2.5,y-h-rh],[x+w/2-2.5,y-h-rh],[x+w/2+1.5,y-h]],roof);
  c.strokeStyle='rgba(255,220,190,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(x-w/2+2.5,y-h-rh);c.lineTo(x+w/2-2.5,y-h-rh);c.stroke();
  if(R()<.6){c.fillStyle='#7d3a2c';c.fillRect(x+w/6,y-h-rh-3,2.6,5)}
  for(let i=0;i<Math.floor(w/5);i++){const wx=x-w/2+2+i*5,wy=y-h+2.5;c.fillStyle='#4a4566';c.fillRect(wx,wy,2.4,3.4);if(R()<.45){l.fillStyle='#ffc866';l.fillRect(wx,wy,2.4,3.4);if(R()<.4)lampGlow(l,wx+1,wy+2,9,'255,190,90',.4)}}
}
function tree(c,x,y,s,R){c.fillStyle='rgba(10,20,30,.3)';c.beginPath();c.ellipse(x+2,y,s*.8,s*.3,0,0,7);c.fill();
  c.fillStyle=['#2f6b4a','#27593f','#3b7d52'][R()*3|0];c.beginPath();c.moveTo(x,y-s*2.3);c.lineTo(x+s*.85,y);c.lineTo(x-s*.85,y);c.fill();c.fillStyle='rgba(255,255,255,.09)';c.beginPath();c.moveTo(x,y-s*2.3);c.lineTo(x-s*.85,y);c.lineTo(x-s*.1,y);c.fill()}
/* monuments : [lieu, type] */
const MONU=[[0,'gare'],[2,'fort'],[3,'eglise2'],[5,'fort'],[11,'palais'],[12,'dome'],[15,'citadelle'],[19,'fort'],[20,'chapelle'],[27,'basilique'],[35,'tours'],[36,'centre'],[37,'dome'],[44,'chateau'],[46,'fort'],[25,'usine'],[24,'tours'],[17,'usine'],[14,'palais'],[45,'chapelle'],[38,'tours']];
function monument(c,l,x,y,k){
  const st=COL.stone[0],s2='#c9b486',rf=COL.roof[0],bl='#8fa5b8',win=(a,b,w=2.6,h=4)=>{c.fillStyle='#4a4566';c.fillRect(a,b,w,h);l.fillStyle='#ffcf70';l.fillRect(a,b,w,h)};
  const box=(a,b,w,h,f=st)=>{c.fillStyle=f;c.fillRect(a,b-h,w,h);c.fillStyle='rgba(30,20,60,.2)';c.fillRect(a+w*.7,b-h,w*.3,h)};
  c.fillStyle='rgba(15,10,35,.35)';c.beginPath();c.ellipse(x+3,y+1,24,5,0,0,7);c.fill();lampGlow(l,x,y-8,38,'255,190,100',.4);
  if(k==='citadelle'){poly(c,[[x-46,y+14],[x-36,y-6],[x-18,y+2],[x,y-10],[x+20,y],[x+38,y-8],[x+48,y+14],[x+10,y+26],[x-20,y+24]],'#6e8a5c');
    poly(c,[[x-38,y+8],[x-30,y-6],[x-10,y-2],[x+6,y-10],[x+28,y-4],[x+38,y+8],[x+6,y+16],[x-18,y+15]],s2);c.strokeStyle='#7f6a45';c.lineWidth=2;c.stroke();
    for(const [a,b] of [[-31,2],[31,2],[4,-4]]){box(x+a-5,y+b,10,16);poly(c,[[x+a-7,y+b-16],[x+a,y+b-26],[x+a+7,y+b-16]],rf);win(x+a-1.3,y+b-12)}
    box(x-18,y+6,30,10,bl);poly(c,[[x-20,y-4],[x-15,y-11],[x+9,y-11],[x+14,y-4]],rf);[-14,-7,0,6].forEach(a=>win(x+a,y-2))}
  else if(k==='fort'){poly(c,[[x-22,y+3],[x-15,y-9],[x+15,y-9],[x+22,y+3]],s2);box(x-13,y-6,26,9);for(let i=0;i<4;i++)c.fillRect(x-13+i*7.3,y-18,4,4);win(x-6,y-12);win(x+4,y-12)}
  else if(k==='gare'){box(x-26,y,52,11,'#9db4c4');poly(c,[[x-28,y-11],[x,y-19],[x+28,y-11]],'#5d7c90');for(let i=0;i<8;i++)win(x-23+i*6,y-9,4,6);c.fillStyle='#fff';c.beginPath();c.arc(x,y-14,3,0,7);c.fill()}
  else if(k==='eglise2'){for(const a of [-10,10]){box(x+a-4.5,y,9,24);c.fillStyle='#5d7c90';c.beginPath();c.arc(x+a,y-24,5,Math.PI,0);c.fill();win(x+a-1.3,y-19)}box(x-6,y,12,15);poly(c,[[x-7,y-15],[x,y-21],[x+7,y-15]],rf)}
  else if(k==='dome'||k==='basilique'){box(x-16,y,32,12);poly(c,[[x-18,y-12],[x-12,y-18],[x+12,y-18],[x+18,y-12]],rf);box(x-5,y-12,10,12,bl);c.fillStyle='#4f8f86';c.beginPath();c.arc(x,y-24,k==='dome'?6.5:8,Math.PI,0);c.fill();c.fillRect(x-.8,y-38,1.6,7);[-12,-5,3,9].forEach(a=>win(x+a,y-9))}
  else if(k==='palais'){box(x-20,y,40,13);poly(c,[[x-22,y-13],[x-16,y-21],[x+16,y-21],[x+22,y-13]],'#5d6f86');for(let i=0;i<6;i++)win(x-17+i*6.2,y-10,3,5)}
  else if(k==='chapelle'){box(x-9,y,18,10);poly(c,[[x-11,y-10],[x,y-17],[x+11,y-10]],rf);box(x-14,y,7,17);poly(c,[[x-15,y-17],[x-10.5,y-28],[x-6,y-17]],'#5d6f86');win(x-2,y-8)}
  else if(k==='tours')[[-20,30],[-6,38],[9,26]].forEach(([a,h])=>{box(x+a,y,12,h,'#a8b6c4');for(let i=0;i<h/6-1;i++){win(x+a+2,y-h+3+i*6);if(i%2)win(x+a+7,y-h+3+i*6)}});
  else if(k==='centre'){box(x-24,y,48,12,'#b9c6d2');c.fillStyle='#e8455f';c.fillRect(x-24,y-15,48,4);for(let i=0;i<7;i++)win(x-21+i*6.4,y-8,4,6)}
  else if(k==='usine'){box(x-20,y,40,10,'#b98b6a');for(let i=0;i<4;i++)poly(c,[[x-20+i*10,y-10],[x-20+i*10,y-17],[x-10+i*10,y-10]],'#7d4a3c');box(x+12,y-6,5,24,'#a35d45')}
  else if(k==='chateau'){box(x-14,y,20,10,s2);box(x+4,y,9,22,s2);c.fillRect(x+4,y-25,3,4);c.fillRect(x+10,y-25,3,4);win(x+7,y-17)}
}
let bgCache={};
function city(lv){ // fond : jour tombant ; lumières à part pour la nuit
  if(bgCache.l===lv)return bgCache;
  const [bx,by,bw,bh]=BOUNDS[lv],S=lv===3?1.9:2.3,mk=()=>{const k=document.createElement('canvas');k.width=bw*S;k.height=bh*S;const c=k.getContext('2d');c.scale(S,S);c.translate(-bx,-by);return [k,c]};
  const [bg,c]=mk(),[li,l]=mk(),m=map(lv);let q=11;const R=()=>(q=q*16807%2147483647)/2147483647;
  c.fillStyle='#7fa277';c.fillRect(bx,by,bw,bh);
  for(let i=0;i<bw*bh/2600;i++){c.fillStyle=R()<.5?'rgba(150,180,120,.35)':'rgba(70,110,90,.28)';c.beginPath();c.ellipse(bx+R()*bw,by+R()*bh,14+R()*34,8+R()*18,R()*3,0,7);c.fill()}
  // quartiers pavés
  for(const i of m.ids){const [,x,y]=N[i],g=c.createRadialGradient(x,y,10,x,y,58);g.addColorStop(0,'rgba(206,186,150,.95)');g.addColorStop(.7,'rgba(196,176,146,.6)');g.addColorStop(1,'rgba(196,176,146,0)');c.fillStyle=g;c.fillRect(x-60,y-60,120,120)}
  c.lineJoin=c.lineCap='round';
  curve(c,RIVER);c.strokeStyle='#d9c79c';c.lineWidth=25;c.stroke();c.strokeStyle='#35759c';c.lineWidth=20;c.stroke();c.strokeStyle='#4c97bd';c.lineWidth=12;c.stroke();
  // rues et ponts
  const seg=m.edges.map(([a,b])=>[[N[a][1],N[a][2]],[N[b][1],N[b][2]]]);
  for(const s of seg){line(c,s);c.strokeStyle='#5c4c56';c.lineWidth=12;c.stroke()}
  for(const s of seg){line(c,s);c.strokeStyle='#efdfb8';c.lineWidth=8;c.stroke()}
  c.setLineDash([3,6]);for(const s of seg){line(c,s);c.strokeStyle='rgba(120,95,80,.5)';c.lineWidth=1;c.stroke()}c.setLineDash([]);
  const rd=(x,y)=>{let d=1e9;for(let i=1;i<RIVER.length;i++)d=Math.min(d,segD(x,y,RIVER[i-1],RIVER[i]));return d};
  for(const [a,b] of seg){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let s0=null,s1;for(let t=0;t<=L;t+=2)if(rd(a[0]+ux*t,a[1]+uy*t)<11){s0??=t;s1=t}
    if(s0!==null){c.strokeStyle='#8d7753';c.lineWidth=2.4;for(const k of [-6,6]){line(c,[[a[0]+ux*s0-uy*k,a[1]+uy*s0+ux*k],[a[0]+ux*s1-uy*k,a[1]+uy*s1+ux*k]]);c.stroke()}}}
  // tram
  const tl=[[0,1],[1,4],[4,9],[9,7],[7,10],[10,21],[1,29],[26,29],[21,28],[28,35],[35,38]].filter(e=>e.every(i=>N[i][3]<=lv));
  // maisons, arbres, monuments triés par profondeur
  const things=[],mon=MONU.filter(([i])=>N[i][3]<=lv).map(([i,k])=>({x:N[i][1]+(i===15?0:0),y:N[i][2]-(i===15?16:15),k,m:1}));
  things.push(...mon);
  const free=(x,y,p)=>rd(x,y)>16+p&&seg.every(([a,b])=>segD(x,y,a,b)>10+p&&segD(x,y-8,a,b)>8)&&m.ids.every(i=>{const dx=x-N[i][1],dy=y-N[i][2];return Math.hypot(dx,dy)>22&&!(Math.abs(dx)<34&&dy>8&&dy<30)})&&mon.every(o=>Math.abs(x-o.x)>(o.k==='citadelle'?56:33)||Math.abs(y-o.y+4)>26);
  const grid=new Map(),key=(x,y)=>Math.floor(x/16)+','+Math.floor(y/16);
  const clash=(x,y,d)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of grid.get(key(x+i*16,y+j*16))||[])if(Math.abs(o.x-x)<d&&Math.abs(o.y-y)<d*.8)return true;return false};
  for(let i=0;i<bw*bh/36;i++){
    const x=bx+R()*bw,y=by+R()*bh,near=Math.min(...m.ids.map(j=>Math.hypot(x-N[j][1],y-N[j][2])));
    const wild=near>64||(Math.hypot(x-500,y-965)<62||Math.hypot(x-655,y-985)<55||Math.hypot(x-775,y-845)<70);
    if(wild&&R()<.55)continue;
    if(!free(x,y,wild?1:4)||clash(x,y,wild?10:14))continue;
    const o={x,y,h:!wild};things.push(o);const k=key(x,y);grid.has(k)?grid.get(k).push(o):grid.set(k,[o]);
  }
  things.sort((a,b)=>a.y-b.y).forEach(o=>o.m?monument(c,l,o.x,o.y,o.k):o.h?house(c,l,o.x,o.y,11+R()*6,6+R()*6,R):tree(c,o.x,o.y,5+R()*3,R));
  for(const i of m.ids)lampGlow(l,N[i][1],N[i][2],38,'255,196,110',.42);
  return bgCache={l:lv,bg,li,b:BOUNDS[lv],tl};
}

/* ---- personnages (pieds en 0,0, environ 46 de haut) ---- */
function hero(c,role,look,t,walk=0,o={}){
  if(look>9){o={hat:Math.floor(look/10),...o};look%=10} // dans La Traque, la coiffe voyage avec la couleur
  const V=role==='V',col=COL.V[look%6],sw=walk?Math.sin(t*16)*.75:0,bob=walk?Math.abs(Math.sin(t*16))*-2.4:Math.sin(t*2.6)*-.7;
  const ink=COL.ink;c.save();c.lineJoin=c.lineCap='round';
  c.fillStyle='rgba(10,6,30,.4)';c.beginPath();c.ellipse(0,0,12,3.8,0,0,7);c.fill();
  if(o.ghost)c.globalAlpha=.55;
  if(!V&&!o.nolamp){const a=Math.sin(t*1.7)*.14;c.save();c.translate(14,-15+bob);c.rotate(a);const g=c.createLinearGradient(0,0,40,0);g.addColorStop(0,'rgba(255,240,170,.6)');g.addColorStop(1,'rgba(255,240,170,0)');poly(c,[[0,-2],[42,-13],[42,13],[0,2]],g);c.restore()}
  for(const s of [-1,1]){c.save();c.translate(s*4,-11);c.rotate(sw*s);c.strokeStyle=ink;c.lineWidth=7.4;line(c,[[0,0],[0,8]]);c.stroke();c.strokeStyle=V?'#3a3560':'#22408f';c.lineWidth=5;c.stroke();c.fillStyle=ink;rr(c,-3.2,7,8,4.4,2);c.fill();c.restore()}
  c.translate(0,bob);
  if(V){c.save();c.translate(-12,-19);c.rotate(-sw*.25);c.fillStyle='#c79a5b';c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,8.4,9.4,-.2,0,7);c.fill();c.stroke();c.fillStyle='#6b4417';c.font='800 9px Nunito,sans-serif';c.textAlign='center';c.fillText('€',0,3.4);c.restore()}
  // corps
  rr(c,-9.5,-26,19,17,7);c.save();c.fillStyle=V?'#f6f0e0':'#2d5bd0';c.fill();c.clip();
  if(V){c.fillStyle='#2b2547';for(const y of [-23,-18,-13])c.fillRect(-10,y,20,2.6)}else{c.fillStyle='#1c3b96';c.fillRect(-.7,-26,1.4,18);c.fillStyle='#ffd45a';c.fillRect(-10,-13,20,2.6);c.beginPath();c.arc(4.6,-19.5,2,0,7);c.fill()}
  c.restore();c.strokeStyle=ink;c.lineWidth=1.6;rr(c,-9.5,-26,19,17,7);c.stroke();
  // bras
  c.save();c.translate(7,-22);c.rotate(V?-sw*.6:-.5);c.strokeStyle=ink;c.lineWidth=6.6;line(c,[[0,0],[4,7]]);c.stroke();c.strokeStyle=V?'#f6f0e0':'#2d5bd0';c.lineWidth=4.2;c.stroke();c.fillStyle=V?'#2b2547':'#f0c096';c.beginPath();c.arc(4.4,8,2.8,0,7);c.fill();c.restore();
  if(!V){c.fillStyle='#e6ebf5';c.strokeStyle=ink;c.lineWidth=1.2;rr(c,10,-17.5,7,4.6,1.4);c.fill();c.stroke()}
  // tête
  const skin=['#ffd3ad','#e9b186','#c98a5e','#ffd9bd','#8f5a3a','#f2c095'][look%6];
  c.fillStyle=skin;c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.arc(0,-34,11,0,7);c.fill();c.stroke();
  const blink=(t+look)%3.4<.13;
  if(V){c.save();c.beginPath();c.arc(0,-34,10.2,0,7);c.clip();c.fillStyle='#2b2547';c.fillRect(-12,-38.5,24,8);c.restore()}
  if(blink){c.strokeStyle=V?'#fff':ink;c.lineWidth=1.4;line(c,[[-2,-34.4],[1.6,-34.4]]);c.stroke();line(c,[[5,-34.4],[8.4,-34.4]]);c.stroke()}
  else{c.fillStyle='#fff';for(const x of [-.4,6.4]){c.beginPath();c.ellipse(x,-34.4,2.7,3,0,0,7);c.fill()}c.fillStyle=ink;for(const x of [.5,7.2]){c.beginPath();c.arc(x,-34.2,1.5,0,7);c.fill()}}
  c.strokeStyle=ink;c.lineWidth=1.3;c.beginPath();if(o.sad)c.arc(3.6,-25.5,2.6,Math.PI*1.15,Math.PI*1.85);else c.arc(3.6,-30.5,2.8,.25,Math.PI-.4);c.stroke();
  if(V){ // bonnet + écharpe
    const hat=o.hat||0;
    if(hat===0){c.fillStyle=col;c.beginPath();c.moveTo(-11,-38);c.quadraticCurveTo(-10,-49,0,-49);c.quadraticCurveTo(10,-49,11,-38);c.closePath();c.fill();c.stroke();rr(c,-11.6,-41,23.2,4.4,2.2);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(0,-50,3.2,0,7);c.fill();c.stroke();}
    if(hat===1){c.fillStyle=col;c.beginPath();c.arc(0,-39,11,Math.PI,0);c.closePath();c.fill();c.stroke();rr(c,2,-41,16,4,2);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(1,-45,2.6,0,7);c.fill()}
    if(hat===2){c.fillStyle=col;rr(c,-15,-42,30,4.4,2.2);c.fill();c.stroke();c.beginPath();c.moveTo(-9,-42);c.lineTo(-7.5,-51);c.quadraticCurveTo(0,-48.5,7.5,-51);c.lineTo(9,-42);c.closePath();c.fill();c.stroke();c.fillStyle=ink;c.fillRect(-8.8,-44.6,17.6,2.8)}
    if(hat===3){c.fillStyle='#ffc93c';c.beginPath();c.moveTo(-10,-39.5);c.lineTo(-11.5,-51);c.lineTo(-5,-46);c.lineTo(0,-53);c.lineTo(5,-46);c.lineTo(11.5,-51);c.lineTo(10,-39.5);c.closePath();c.fill();c.stroke();c.fillStyle=col;c.beginPath();c.arc(0,-43.4,2.2,0,7);c.fill()}
    c.fillStyle=col;rr(c,-8.6,-26.6,17.2,4.6,2.3);c.fill();c.stroke();
  }else{ // képi
    c.fillStyle='#1c3b96';c.beginPath();c.moveTo(-11,-40);c.lineTo(-9.4,-48);c.quadraticCurveTo(0,-51.5,9.4,-48);c.lineTo(11,-40);c.closePath();c.fill();c.stroke();c.fillStyle=col;c.fillRect(-10.7,-43,21.4,3);c.fillStyle=ink;rr(c,-3,-40.4,17,3.4,1.7);c.fill();c.fillStyle='#ffd45a';c.beginPath();c.arc(1,-46,2,0,7);c.fill();
  }
  c.restore();
}
/* ---- petits objets ---- */
function coin(c,x,y,v,t){const w=Math.sin(t*2+x)*2;c.save();c.translate(x,y-29+w);lampGlow(c,0,0,24,'255,205,90',.6);const R=v>=8?14:11.5;c.fillStyle='#8a5a10';c.beginPath();c.arc(0,1.8,R,0,7);c.fill();c.fillStyle=v>=8?'#ffe9a0':'#ffc93c';c.strokeStyle='#5d3a05';c.lineWidth=1.5;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.stroke();c.fillStyle='#4d2f02';c.font=`${v>=8?14:12}px Lilita,sans-serif`;c.textAlign='center';c.fillText(v+'k',0,4.3);c.restore()}
function exitSign(c,x,y,on,t){c.save();c.translate(x+17,y-15);if(on){lampGlow(c,0,0,30+Math.sin(t*5)*5,'70,255,160',.7)}c.globalAlpha=on?1:.85;c.fillStyle=on?'#12b76a':'#4d6a63';c.strokeStyle='#fff';c.lineWidth=1.8;rr(c,-10,-9,20,18,5);c.fill();c.stroke();c.strokeStyle='#fff';c.lineWidth=2.6;c.lineCap=c.lineJoin='round';const k=on?Math.sin(t*6)*1.2:0;line(c,[[-5+k,0],[5+k,0]]);c.stroke();line(c,[[1.5+k,-4],[5.5+k,0],[1.5+k,4]]);c.stroke();c.restore()}
function barrier(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=COL.ink;c.fillRect(-12,-4,3,8);c.fillRect(9,-4,3,8);rr(c,-16,-13,32,10,2.5);c.fillStyle='#fff';c.fill();c.save();c.clip();c.fillStyle='#e8455f';for(let i=-3;i<4;i++)poly(c,[[i*10-4,-3],[i*10+1,-3],[i*10+6,-13],[i*10+1,-13]],'#e8455f');c.restore();c.strokeStyle=COL.ink;c.lineWidth=1.6;rr(c,-16,-13,32,10,2.5);c.stroke();c.restore()}
function trap(c,x,y,s=1,shut=0){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=COL.ink;c.fillStyle='#aeb7c9';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,11,5.5,0,0,7);c.fill();c.stroke();for(let i=0;i<7;i++){const a=i/7*6.283,X=Math.cos(a)*9.5,Y=Math.sin(a)*4.5;poly(c,[[X-2,Y],[X+2,Y],[X*(1-shut*.6),Y-7]],'#e9edf6');c.stroke()}c.fillStyle='#e8455f';c.beginPath();c.ellipse(0,0,3.4,1.8,0,0,7);c.fill();c.restore()}
function tramCar(c,x,y,f=1){c.save();c.translate(x,y);c.scale(f,1);c.fillStyle='#35c9c0';c.strokeStyle=COL.ink;c.lineWidth=1.8;rr(c,-25,-21,50,18,7);c.fill();c.stroke();c.fillStyle='#fff4c9';for(const a of [-20,-8,4])c.fillRect(a,-17,9,7);c.fillRect(16,-17,6,7);c.fillStyle=COL.ink;for(const a of [-15,13]){c.beginPath();c.arc(a,-2.5,3.2,0,7);c.fill()}c.restore()}
function droneArt(c,x,y,t){c.save();c.translate(x,y);c.fillStyle='rgba(120,210,255,.28)';c.beginPath();c.moveTo(0,4);c.lineTo(-24,44);c.lineTo(24,44);c.fill();c.strokeStyle=COL.ink;c.lineWidth=2.6;line(c,[[-15,-6],[15,-6]]);c.stroke();c.fillStyle='#eef2fb';rr(c,-9,-9,18,11,5);c.fill();c.lineWidth=1.6;c.stroke();c.fillStyle='#e8455f';c.beginPath();c.arc(0,-3,2.6,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';for(const a of [-15,15]){c.beginPath();c.ellipse(a,-9,9*Math.abs(Math.sin(t*40))+2,1.8,0,0,7);c.fill()}c.restore()}
function ping(c,x,y,r,col,a){c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.globalAlpha=1}
function puff(c,x,y,k,col='#dfe4f2',n=10){for(let i=0;i<n;i++){const a=i*2.4,r=(6+i*2.6)*k*1.5;c.globalAlpha=Math.max(0,.85*(1-k));c.fillStyle=col;c.beginPath();c.arc(x+Math.cos(a)*r,y-8+Math.sin(a)*r*.7-k*10,5+(i%4)*2.4+k*5,0,7);c.fill()}c.globalAlpha=1}
function heli(c,x,y,t){c.save();c.translate(x,y);c.strokeStyle=COL.ink;c.lineWidth=2;c.fillStyle='#ffc93c';poly(c,[[-20,-6],[-46,-12],[-46,-5],[-20,3]],'#ffc93c');c.stroke();c.beginPath();c.ellipse(0,0,24,13,0,0,7);c.fillStyle='#ffc93c';c.fill();c.stroke();c.fillStyle='#bfeaff';c.beginPath();c.ellipse(11,-2,10,8,0,0,7);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(0,-18,38*Math.abs(Math.cos(t*30))+4,2.4,0,0,7);c.fill();c.fillRect(-1,-18,2,6);c.restore()}

/* ---- mini-animations des fiches (300x130) ---- */
function demo(c,k,t){
  const L=2.8,p=(t%L)/L,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},a=50,b=150,d=250,y=92,node=(x,T)=>{c.fillStyle='#efdfb8';c.strokeStyle='#5c4c56';c.lineWidth=3;c.beginPath();c.ellipse(x,y,17,8,0,0,7);c.fill();c.stroke();if(T){c.fillStyle='#0f9d8f';c.font='13px Lilita';c.textAlign='center';c.fillText('T',x,y+4.5)}};
  const H=(r,x,l,w,o)=>{c.save();c.translate(x,y+2);c.scale(o?.f||1,1);hero(c,r,l,t,w,o);c.restore()};
  c.fillStyle='#31476b';c.fillRect(0,0,300,130);c.fillStyle='#28395a';for(let i=0;i<9;i++)c.fillRect(i*36,34-(i*17%22),26,60);c.fillStyle='#ffc866';for(let i=0;i<14;i++)c.fillRect(8+i*21,40+(i*13%24),4,5);c.fillStyle='#4d6a63';c.fillRect(0,78,300,52);
  c.strokeStyle='#efdfb8';c.lineWidth=8;line(c,[[0,y],[300,y]]);c.stroke();[a,b,d].forEach(x=>node(x,k==='tram'&&x!==b));
  const zone=(x,al=.6)=>lampGlow(c,x,y,36,'255,60,80',al);
  if(k==='tram'){const e=ease(p*1.6-.25);if(p<.16)H('V',a,0,0);else if(p<.8)tramCar(c,a+(d-a)*e,y+2);else H('V',d,0,0)}
  if(k==='signal'){H('V',a,0,0);zone(d,.8);ping(c,d,y,40*p,'#ffe27a',1-p);H('P',b+40*ease(p*1.5-.4),1,p>.3&&p<.9)}
  if(k==='double'){const x=b+(d-b)*ease(p*1.2);H('V',a,0,0);H('V',x,0,1,{ghost:1});H('P',x-48,1,1)}
  if(k==='alarme'){H('V',a,0,0);if(p>.25){lampGlow(c,d,y-20,44,Math.sin(t*20)>0?'255,40,70':'60,120,255',.9);c.fillStyle='#fff';c.font='15px Lilita';c.textAlign='center';c.fillText('ALARME !',d-4,34)}H('P',b+50*ease(p*2-1),1,p>.5&&p<.98)}
  if(k==='piege'){const x=a+(b-a)*ease(p*2);trap(c,b,y,1.3,p>.5?1:0);H('P',x,1,p<.5,{sad:p>.5});if(p>.5){c.fillStyle='#fff';c.font='15px Lilita';c.textAlign='center';c.fillText('BLOQUÉ 1 TOUR',b,26)}H('V',d+20*ease(p),0,1)}
  if(k==='fumee'){H('P',a,1,0);H('V',d,0,0);puff(c,d,y-6,p,'#dfe4f2',16);ping(c,a,y,150*Math.min(1,p*2),'#7ec8ff',Math.max(0,.8-p*1.6));c.fillStyle='#fff';c.font='15px Lilita';c.textAlign='center';if(p>.45)c.fillText('RADAR ?',a+10,32)}
  if(k==='moto'){const x=a+(d-a)*ease(p*1.3);H('P',x,1,1);c.fillStyle='rgba(255,255,255,.5)';for(let i=1;i<4;i++)c.fillRect(x-20-i*13,y-12-i*7,10,2.5)}
  if(k==='barrage'){H('P',a,1,0);const f=ease(p*3);barrier(c,b,y-60*(1-f),1.2);H('V',d-34*ease(p*2.4-.8)+34*ease(p*4-2.8),0,p>.3,{f:p<.72?-1:1})}
  if(k==='drone'){H('P',a,1,0);const x=a+(d-a)*ease(p*1.6);droneArt(c,x,38,t);if(p>.6){H('V',d,0,0,{sad:1});ping(c,d,y-14,34,'#ffe27a',1)}}
}
if(typeof module!=='undefined')module.exports={};
