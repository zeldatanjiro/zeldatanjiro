// Braquage : écrans et mini-jeux
let C=null,casseLv=0;const B=()=>st&&st.b,nomB=i=>i===me?'toi':st.players[i].name;
const SYM=['<path d="M20 4v32M8 6v8q0 8 12 8t12-8V6"/>','<path d="M20 20q0-4 4-4 6 0 6 6 0 9-10 9-13 0-13-13Q7 5 21 5"/>','<path d="M8 35V18a12 12 0 0124 0v17l-6-5-6 5-6-5z"/><path d="M16 18v1M24 18v1"/>','<path d="M23 3L9 22h10l-3 15 15-20H21z"/>','<path d="M3 20q17-22 34 0-17 22-34 0z"/><circle cx="20" cy="20" r="5"/>','<path d="M4 20Q6 5 20 5t16 15zM15 20v11q0 4 5 4t5-4V20"/>','<circle cx="12" cy="20" r="8"/><path d="M20 20h17v8M30 20v6"/>','<path d="M4 20q12-15 24 0-12 15-24 0zM28 20l9-8v16z"/><path d="M11 18v1"/>','<path d="M16 36V8q0-4 4-4t4 4v28zM16 24H8V14M24 20h8v-8"/>','<path d="M5 32V10l8 9 7-13 7 13 8-9v22z"/>','<circle cx="20" cy="7" r="4"/><path d="M20 11v25M10 17h20M6 24q2 12 14 12t14-12"/>','<path d="M20 3q9 9 7 23H13Q11 12 20 3zM13 20l-6 9h6M27 20l6 9h-6M17 31l3 6 3-6"/>','<path d="M9 4h22M9 36h22M11 4q0 10 9 16-9 6-9 16M29 4q0 10-9 16 9 6 9 16"/>','<path d="M12 28L28 12M12 28a5 5 0 11-6-1 5 5 0 017 6zM28 12a5 5 0 116 1 5 5 0 01-7-6z"/>','<path d="M4 20a16 16 0 0132 0zM20 20v12q0 4-4 4t-4-4M20 4V2"/>','<path d="M27 5a16 16 0 100 30A19 19 0 0127 5z"/>'];
const sym=(i,s=40)=>{const e=el('span','sym');e.innerHTML=`<svg viewBox="0 0 40 40" width="${s}" height="${s}" fill="none" stroke="#1b1530" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${SYM[i]}</svg>`;return e};
const tete=(l,h)=>canvas(h,h,(c,t)=>{const s=h/34;c.translate(h/2,h*1.62);c.scale(s,s);hero(c,'V',l%10,t+l,0,{hat:Math.floor(l/10)})});
TH.casse=(c,t)=>{c.fillStyle='#174a52';c.fillRect(0,0,360,116);c.fillStyle='#0f3840';c.fillRect(0,96,360,20);coffreArt(c,300,54,42,t*.5);for(let i=0;i<4;i++){c.save();c.translate((t*38+i*40)%330-40,104);c.scale(1.2,1.2);hero(c,'V',[0,1,2,3][i],t+i*.3,1,{hat:i});c.restore()}c.fillStyle='rgba(255,60,80,'+(.12+.12*Math.sin(t*5))+')';c.fillRect(0,0,360,116)};
function coffreArt(c,x,y,r,a){c.save();c.translate(x,y);c.lineWidth=3;c.strokeStyle=COL.ink;c.fillStyle='#8fa5b8';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.stroke();c.fillStyle='#c9d5e0';c.beginPath();c.arc(0,0,r*.78,0,7);c.fill();c.stroke();for(let i=0;i<8;i++){c.fillStyle='#5d6f86';c.beginPath();c.arc(Math.cos(i*.785)*r*.89,Math.sin(i*.785)*r*.89,2.6,0,7);c.fill()}c.rotate(a);c.lineWidth=5;for(let i=0;i<3;i++){c.rotate(2.094);line(c,[[0,0],[r*.5,0]]);c.stroke();c.fillStyle='#ffc93c';c.beginPath();c.arc(r*.5,0,4.5,0,7);c.fill()}c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,7,0,7);c.fill();c.restore()}
/* lancer */
function choixCible(go,back){page('mid',box('card',el('h2','c','Quel braquage ?'),...CIBLES.map((x,i)=>{const b=el('button','cible',null,()=>{snd.tap();go(i)});b.append(el('b','',x[0]),el('span','',x[1]),el('i','',['★','★★','★★★'][i]));return b}),btn('Retour','small',back)))}
function launchCasse(lv){st.players=st.players.slice(0,4);st.players.forEach(p=>p.off=false);delete st.g;st.b=newBraquage(st.players.length,lv);st.stage='casse';C=null;screen='';changed()}
function soloCasse(){choixCible(lv=>{mode='solo';st={v:1,ep:1,sq:1,host:prof.pid,stage:'salon',players:[mk(prof.pid,prof.name,prof.look,prof.hat)]};addBot();addBot();launchCasse(lv)},home)}
function actB(a){if(!st||st.stage!=='casse')return;if(isHost()){if(ordreB(st.b,me,a))push()}else Net.send('a',{pid:prof.pid,id:uid(),a},false,1)}
/* boucle de jeu, appelée à chaque image */
function casseTick(dt,h){
  const b=B();if(!b)return;if(h&&mode==='net')st.players.forEach(p=>{p.off=!p.bot&&p.id!==prof.pid&&Date.now()-(Net.seen[p.id]||0)>7000});
  let left=Math.min(dt,1.5);while(left>0&&b.ph!=='fin'){const s=Math.min(.05,left);stepB(b,s,h,st.players);left-=s}
  if(h){if(b.fid!==casseTick.f||b.ph!==casseTick.p||(b.guard&&b.guard.at)!==casseTick.g||b.vote.join()!==casseTick.v){if(b.ph==='fin'&&casseTick.p!=='fin'&&b.res!=='pris'){const m=Math.max(...b.part);if(m>0)st.players.forEach((p,i)=>{if(b.part[i]===m)p.wins++})}casseTick.f=b.fid;casseTick.p=b.ph;casseTick.g=b.guard&&b.guard.at;casseTick.v=b.vote.join();push()}}
  casseHud();
}
function casseUI(){
  H=null;screen='casse';const s=box('casse');C={root:s,key:'',mk:'',ik:'',lastFx:B().fid,vu:0,tick:0};
  C.al=el('i');C.pr=el('i');C.ti=el('b');C.ca=el('b','cash');const x=el('button','x','✕',()=>{const c=box('page mid',box('card c',el('h2','','Quitter le braquage ?'),btn('Quitter','go',quit),btn('Continuer','',()=>c.remove())));$.append(c)});x.setAttribute('aria-label','Quitter');
  C.head=box('chead',box('t',C.ti,C.ca,x),box('jauge al',C.al,el('span','','Alarme')),box('jauge pr',C.pr,C.pt=el('span','','')));
  C.film=canvas(390,74,film,'width:100%;height:74px;display:block;flex:none');C.mis=box('mis');C.inf=box('inf');s.append(C.head,C.film,C.mis,C.inf);$.replaceChildren(s);casseHud();
}
function film(c,t){ // l'équipe avance vers la porte
  const b=B();if(!b)return;const w=390,q=b.quota?Math.min(1,b.done/b.quota):0,al=b.al/100;c.fillStyle=['#2f6f73','#2a5670','#3b4a6b'][b.room];c.fillRect(0,0,w,74);c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<9;i++)c.fillRect(i*48+8,10,26,34);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,58,w,16);
  if(b.room===2)coffreArt(c,352,34,27,t*(b.ph==='casse'?1:0));else{c.fillStyle='#7d4a3c';c.strokeStyle=COL.ink;c.lineWidth=2.5;c.fillRect(332,8,38,51);c.strokeRect(332,8,38,51);c.fillStyle='#ffc93c';c.beginPath();c.arc(340,35,3,0,7);c.fill()}
  film.q=film.q===undefined||film.q>q+.3?q:film.q+(q-film.q)*.06;const mv=q-film.q>.01||b.ph==='porte';st.players.forEach((p,i)=>{c.save();c.translate(30+film.q*250+(st.players.length-i)*17+(b.ph==='porte'?b.pt*70:0)-12,66+(i%2)*4);c.scale(.92,.92);hero(c,'V',p.cl,t+i*.3,mv?1:0,{hat:p.hat});c.restore()});
  c.fillStyle=`rgba(255,40,70,${al*.35*(1+Math.sin(t*(4+al*8)))*.5+al*.08})`;c.fillRect(0,0,w,74)}
function casseHud(){
  if(!C||screen!=='casse')return;const b=B(),now=performance.now();if(!b||me<0)return;
  C.al.style.width=Math.min(100,b.al)+'%';const go=b.ph==='casse'||b.ph==='porte'||b.ph==='plan';
  const k=[b.ph,b.room,b.done,b.cash,b.mis.map(m=>m&&m.id).join(),b.dit.map(Boolean).join(),b.vote.join(),b.guard?1:0,st.players.map(p=>p.off?1:0).join('')].join('|');
  effetsB(b);garde(b);
  if(b.al>50&&b.ph!=='fin'&&b.ph!=='partage'&&now>C.tick){C.tick=now+Math.max(260,1100-b.al*8);tone(b.al>80?880:560,.05,0,'square',.025)}
  const need=C.bulle&&b.t>C.bulle;if(k===C.key&&!need)return;C.key=k;if(need)C.bulle=0;
  C.ti.textContent=b.ph==='fuite'?'La fuite':b.ph==='partage'?'La planque':SALLES[b.room];C.ca.textContent=b.cash?b.cash+' 000 €':'0 €';C.pr.style.width=Math.min(100,b.done/b.quota*100)+'%';C.pt.textContent=b.done+' / '+b.quota+' missions';
  if(b.ph==='fin')return finB(b);
  C.root.classList.toggle('route',b.ph==='fuite');C.head.lastChild.style.display=go?'':'none';C.film.style.display=go?'block':'none';
  if(b.ph==='plan'){if(C.mk!=='plan'){C.mk='plan';C.mis.replaceChildren(box('card',el('h2','c',CIBLES[b.lv][0]),...goals('En haut : ta mission. La solution est chez un pote.','En bas : l\'info d\'un pote. Dis-la-lui à voix haute !','Quand un garde passe, crie « Planque ! » et plus personne ne touche son écran.')));C.inf.replaceChildren()}return}
  if(b.ph==='porte'){if(C.mk!=='porte'+b.room){C.mk='porte'+b.room;snd.win();C.mis.replaceChildren(box('card c',box('duo',...st.players.map(p=>face(p,64,1))),el('h1','',SALLES[b.room]),el('p','mute',b.room===2?'Le gros du butin est ici.':'La porte est ouverte.')));C.inf.replaceChildren()}return}
  if(b.ph==='fuite'){if(C.mk!=='fuite'){C.mk='fuite';volant(b)}return}
  if(b.ph==='partage')return vote(b);
  // mission
  const m=b.mis[me],src=st.players[source(b,me)],ord=!!(src.bot||src.off),mk2=m&&m.id+(ord?'o':'');if(m&&C.mk!==mk2){C.mk=mk2;C.bulle=ord?b.t+1.8:0;const d=mission(m.k,m.s,b.lv);C.dit=ord?box('bulle'):null;C.mis.replaceChildren(box('card mission',box('mt',el('h2','',TITRE[m.k]),ord?C.dit:el('span','qui','Demande à '+src.name)),JEUX[m.k](d,ok=>{actB({k:ok?'ok':'faux',m:m.id});ok?snd.win():(snd.no(),secoue(C.mis.firstChild))})));if(C.dit)C.dit.textContent=src.name+' cherche…'}
  if(m&&C.dit&&!C.bulle&&!C.dit.dataset.k){C.dit.dataset.k=1;C.dit.replaceChildren(el('span','',st.players[source(b,me)].name+' :'),INFO[m.k](mission(m.k,m.s,b.lv),22));tone(720,.06)}
  // info pour un autre
  const r=receveur(b,me),rm=b.mis[r],ik=rm?rm.id+(b.dit[r]?'d':'')+(st.players[r].off?'o':''):'';if(rm&&C.ik!==ik){const neuf=!String(C.ik).startsWith(String(rm.id));C.ik=ik;const p=st.players[r],o=p.bot||p.off,cd=box('info',box('mt',el('h2','','Dis à '+p.name),el('span','',NOTE[rm.k])),INFO[rm.k](mission(rm.k,rm.s,b.lv),46));cd.style.background=p.c;if(o)cd.append(b.dit[r]?el('p','c','C\'est dit !'):btn('Dire à '+p.name,'small',()=>actB({k:'dit'})));if(neuf)cd.classList.add('neuf');C.inf.replaceChildren(cd)}
}
const secoue=e=>{if(!e)return;e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')};
const TITRE={coffre:'Ouvre le coffre',fils:'Coupe les fils',symboles:'Tape le code',lasers:'Monte sans laser',portrait:'Trouve le complice'};
const NOTE={coffre:'Les numéros, dans l\'ordre',fils:'À couper dans l\'ordre',symboles:'Les dessins, dans l\'ordre',lasers:'Suis les numéros, depuis le point',portrait:'Décris cette tête'};
const INFO={
  coffre:(d,s)=>box('seq',...d.sol.map(x=>{const e=el('b','num',x);e.style.fontSize=s*.8+'px';return e})),
  fils:(d,s)=>box('seq',...d.sol.map(i=>{const e=el('b','fil',COULEURS[i][0]);e.style.cssText=`background:${COULEURS[i][1]};color:${[2,4].includes(i)?'#1b1530':'#fff'};font-size:${Math.max(13,s*.42)}px`;return e})),
  symboles:(d,s)=>box('seq',...d.sol.map(i=>sym(i,s*1.05))),
  portrait:(d,s)=>box('seq',tete(d.sol[0],s*1.7)),
  lasers:(d,s)=>{const g=box('laser info2');g.style.cssText=`grid-template-columns:repeat(${d.n},1fr);width:${s*d.n*.72}px`;for(let i=0;i<d.n*d.n;i++){const k=d.sol.indexOf(i),e=el('span',k>=0?'ok':'',k<0?'':k===0?'●':k);g.append(e)}return g}};
const JEUX={
  coffre(d,fin){ // molette : on tourne, puis on valide chaque numéro
    let a=0,n=0,k=0,last=null;const S=200,cv=canvas(S,S,c=>{c.translate(S/2,S/2);c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,96,0,7);c.fill();c.fillStyle='#c9d5e0';c.beginPath();c.arc(0,0,91,0,7);c.fill();c.save();c.rotate(a);for(let i=0;i<10;i++){c.save();c.rotate(i*.6283);c.fillStyle=COL.ink;c.font='25px Lilita';c.textAlign='center';c.fillText(i,0,-62);c.fillRect(-1.5,-90,3,10);c.restore()}c.fillStyle='#5d6f86';c.beginPath();c.arc(0,0,44,0,7);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=9;c.lineCap='round';line(c,[[0,-34],[0,34]]);c.stroke();line(c,[[-34,0],[34,0]]);c.stroke();c.restore();poly(c,[[-11,-99],[11,-99],[0,-78]],'#e8455f')},`width:${S}px;height:${S}px;touch-action:none`);
    const ang=e=>{const r=cv.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)},lire=()=>((Math.round(-a/.6283)%10)+10)%10;
    cv.onpointerdown=e=>{last=ang(e);cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(last===null)return;const x=ang(e);let v=x-last;if(v>Math.PI)v-=2*Math.PI;if(v<-Math.PI)v+=2*Math.PI;a+=v;last=x;const l=lire();if(l!==n){n=l;aff.textContent=n;tone(1500,.015,0,'square',.03)}};cv.onpointerup=cv.onpointercancel=()=>{last=null;a=Math.round(a/.6283)*.6283};
    const dots=box('dots',...d.sol.map(()=>el('i'))),aff=el('b','num','0');
    return box('jc',cv,box('jcd',dots,aff,btn('Valider','go',()=>{if(n===d.sol[k]){dots.children[k].className='on';if(++k===d.sol.length)fin(true);else snd.cash()}else fin(false)})))},
  fils(d,fin){let k=0;return box('fils',...d.w.map(i=>{const b=el('button','');b.setAttribute('aria-label','Fil '+COULEURS[i][0]);const w=el('i');w.style.background=COULEURS[i][1];b.append(w,el('span','',COULEURS[i][0]));b.onclick=()=>{if(b.disabled)return;if(d.sol[k]===i){b.disabled=true;b.className='cut';snd.go();if(++k===d.sol.length)fin(true)}else fin(false)};return b}))},
  symboles(d,fin){let k=0;const dots=box('dots',...d.sol.map(()=>el('i')));return box('jv',dots,box('clav',...d.w.map(i=>{const b=el('button');b.append(sym(i,40));b.onclick=()=>{if(d.sol[k]===i){dots.children[k].className='on';snd.tap();if(++k===d.sol.length)fin(true)}else{k=0;[...dots.children].forEach(x=>x.className='');fin(false)}};return b})))},
  portrait(d,fin){return box('gueules',...d.w.map(l=>{const b=el('button');b.append(tete(l,62));b.onclick=()=>{if(l===d.sol[0])fin(true);else{b.disabled=true;fin(false)}};return b}))},
  lasers(d,fin){let k=0;const g=box('laser');g.style.gridTemplateColumns=`repeat(${d.n},1fr)`;const cs=[];const mark=()=>cs.forEach((c,i)=>{const p=d.sol[k],near=Math.abs(i%d.n-p%d.n)+Math.abs((i/d.n|0)-(p/d.n|0))===1;c.className=i===p?'moi2':d.sol.slice(0,k).includes(i)?'ok':near?'near':'';c.replaceChildren(...(i===p?[tete(st.players[me].cl+10*st.players[me].hat,34)]:[]))});
    for(let i=0;i<d.n*d.n;i++){const c=el('button');c.setAttribute('aria-label','Dalle '+(i+1));c.onclick=()=>{const p=d.sol[k];if(Math.abs(i%d.n-p%d.n)+Math.abs((i/d.n|0)-(p/d.n|0))!==1||d.sol.slice(0,k).includes(i))return;if(i===d.sol[k+1]){k++;tone(500+k*50,.06);mark();if(k===d.sol.length-1)fin(true)}else{c.classList.add('zap');k=0;fin(false);setTimeout(mark,350)}};cs.push(c);g.append(c)}mark();return box('jv',g)}};
/* garde */
function garde(b){
  const g=b.guard,avant=g&&b.t<g.at,la=g&&b.t>=g.at&&b.t<g.fin,moi=g&&(g.who===me||st.players[g.who].bot||st.players[g.who].off);
  if(avant&&moi&&C.av!==g.at){C.av=g.at;snd.siren();const o=C.avis=box('avis',el('h1','',g.who===me?'Un garde arrive !':st.players[g.who].name+' : « Planque ! »'),el('p','',g.who===me?'Crie « Planque ! » aux autres':'Lâche ton écran'));C.root.append(o)}
  if(!avant&&C.avis){C.avis.remove();C.avis=null}
  if(la&&!C.noir){C.noir=box('noir',canvas(390,300,(c,t)=>{const q=B()&&B().guard?1-(B().guard.fin-B().t)/2.8:1,x=-50+q*490;c.fillStyle='rgba(255,240,160,.22)';poly(c,[[x+20,150],[x+190,70],[x+190,260]],'rgba(255,240,160,.22)');c.save();c.translate(x,240);c.scale(3,3);hero(c,'P',2,t,1);c.restore()},'width:100%;max-width:390px'),el('h1','','Ne touche plus à rien'));C.noir.onpointerdown=e=>{e.preventDefault();if(B().guard&&B().t>B().guard.at+.35&&C.vu!==B().guard.at){C.vu=B().guard.at;actB({k:'vu'});C.noir.classList.add('grille');C.noir.lastChild.textContent='Repéré !';snd.no()}};C.root.append(C.noir)}
  if(!la&&C.noir){C.noir.remove();C.noir=null}
}
function effetsB(b){for(const f of b.fx){if(f.id<=C.lastFx)continue;C.lastFx=f.id;const p=f.o!=null&&st.players[f.o];
  if(f.t==='ok'&&f.o!==me){tone(880,.07);toast(p.name+' a réussi',p.c)}if(f.t==='faux'&&f.o!==me)toast(p.name+' s\'est trompé : alarme !','#e8455f');if(f.t==='vu')toast((f.o===me?'Tu es':p.name+' est')+' repéré : alarme !','#e8455f');
  if(f.t==='choc'){snd.boom();C.choc=performance.now();toast('Choc ! Des billets s\'envolent','#e8455f')}if(f.t==='sac'){snd.cash();toast('+ un sac de billets','#1fa971')}if(f.t==='passe')tone(700,.05);if(f.t==='pouet'){tone(330,.28,0,'square',.07);tone(415,.28,0,'square',.07)}if(f.t==='nitro')tone(200,.6,0,'sawtooth',.07,900)}}
let toastEl;function toast(x,c){toastEl&&toastEl.remove();const t=toastEl=el('div','toast',x);t.style.background=c;$.append(t);setTimeout(()=>t.remove(),1500)}
/* fuite */
const BI=['M26 8L10 20l16 12M10 20h22','M14 8l16 12-16 12M30 20H8','M5 15h8L25 6v28L13 25H5zM30 13q5 7 0 14','M23 3L9 22h10l-3 15 15-20H21z'];
function volant(b){const mes=boutons(NP(b),me);C.mis.replaceChildren();C.inf.replaceChildren(box('vol',...mes.map(k=>{const x=el('button','b'+k);x.innerHTML=`<svg viewBox="0 0 40 40" width="46" height="46" fill="none" stroke="#1b1530" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${BI[k]}"/></svg>`;x.append(el('span','',BOUT[k]));x.onpointerdown=e=>{e.preventDefault();x.classList.add('p');setTimeout(()=>x.classList.remove('p'),120);actB({k:'car',b:k})};return x})),el('p','c',mes.length>3?'':'Les autres ont les autres commandes. Guidez-vous !'));news('Fuyez !','Klaxon pour les bouchons, Nitro pour les barrages.','#e8455f')}
function route2(c,t,b){ // vue de dessus, dessinée sur le grand canevas
  const w=W,h=HH,top=110,bas=h-262,L=Math.min(118,w*.27),x0=w/2-L*1.5,car=b.car,pxs=170,shake=performance.now()-(C.choc||-1e9)<350?Math.sin(t*90)*6:0;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#41684f';c.fillRect(0,0,w,h);c.translate(shake,0);const off=(car.d+3)*pxs;
  for(let i=-1;i<h/70+1;i++){const n=Math.floor(off/70)+i,R=seedR(n*31+7),y=bas-(i*70-off%70);for(const s of [0,1]){const bw=Math.max(26,x0-26),bx=s?x0+L*3+18:x0-18-bw;c.fillStyle='rgba(20,10,40,.3)';c.fillRect(bx+5,y-52,bw,56);c.fillStyle=COL.roof[Math.floor(R()*3)];c.fillRect(bx,y-56,bw,54);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(bx,y-30,bw,28);c.strokeStyle='rgba(255,220,190,.4)';c.lineWidth=2;c.beginPath();c.moveTo(bx,y-30);c.lineTo(bx+bw,y-30);c.stroke()}}
  c.fillStyle='#efdfb8';c.fillRect(x0-13,0,L*3+26,h);c.fillStyle='#4a4566';c.fillRect(x0-4,0,L*3+8,h);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=4;c.setLineDash([26,24]);c.lineDashOffset=-off;for(const k of [1,2]){c.beginPath();c.moveTo(x0+L*k,0);c.lineTo(x0+L*k,h);c.stroke()}c.setLineDash([]);
  const cy=bas-46,lx=k=>x0+L*(k+.5);route2.x=route2.x===undefined?car.l:route2.x+(car.l-route2.x)*.22;
  const auto=(x,y,col,s=1,cop)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(0,0,0,.3)';rr(c,-24,-38,52,84,12);c.fill();c.fillStyle=col;c.strokeStyle=COL.ink;c.lineWidth=3;rr(c,-25,-42,50,84,12);c.fill();c.stroke();c.fillStyle='#bfeaff';rr(c,-18,-24,36,15,4);c.fill();c.stroke();rr(c,-18,22,36,11,4);c.fill();c.stroke();if(cop){c.fillStyle=Math.sin(t*16)>0?'#e8455f':'#fff';c.fillRect(-16,-3,16,9);c.fillStyle=Math.sin(t*16)>0?'#fff':'#3f7bf0';c.fillRect(0,-3,16,9)}c.restore()};
  rows(b).forEach((r,i)=>{const e=r.d-car.d,y=cy-e*pxs*1.15;if(y<-80||y>h+60)return;if(i<car.i-1)return;
    if(r.t==='v'){r.m.forEach((m,k)=>m&&auto(lx(k),y,['#d9c79c','#8fa5b8','#c9a0dc'][(i+k)%3],1));if(i>=car.i){c.save();c.translate(lx(r.free),y);c.fillStyle='#c79a5b';c.strokeStyle=COL.ink;c.lineWidth=3;c.beginPath();c.arc(0,0,19,0,7);c.fill();c.stroke();c.fillStyle='#4d2f02';c.font='22px Lilita';c.textAlign='center';c.fillText('€',0,8);c.restore()}}
    else if(r.t==='k'){const go=i<car.i||i===car.i&&car.kl;for(let k=0;k<3;k++)auto(lx(k)+(go?(k-1||(i%2?1:-1))*L*1.4:0),y,['#7ee05a','#ffc93c','#ff9a6b'][k]);if(!go){c.fillStyle='#fff';c.strokeStyle=COL.ink;c.lineWidth=6;c.font='30px Lilita';c.textAlign='center';c.strokeText('KLAXON !',w/2,y-54);c.fillText('KLAXON !',w/2,y-54)}}
    else{for(let k=0;k<3;k++)barrier(c,lx(k),y+10,2.9);if(i>=car.i){c.fillStyle='#fff';c.strokeStyle=COL.ink;c.lineWidth=6;c.font='30px Lilita';c.textAlign='center';c.strokeText('NITRO !',w/2,y-46);c.fillText('NITRO !',w/2,y-46)}}});
  auto(lx(.4+Math.sin(t*.9)*.3),cy+132,'#f4f7ff',.95,1);auto(lx(1.7+Math.sin(t*.7)*.3),cy+146,'#f4f7ff',.95,1);
  const up=car.air>0?Math.sin(Math.min(1,car.air/1.15)*Math.PI):0,X=lx(route2.x);if(car.air>0){poly(c,[[X-13,cy+42],[X+13,cy+42],[X,cy+84+Math.sin(t*60)*14]],'#ffb02e');poly(c,[[X-7,cy+42],[X+7,cy+42],[X,cy+64+Math.sin(t*50)*8]],'#fff3b0')}
  auto(X,cy-up*18,'#e8455f',1+up*.32);const n=st.players.length;st.players.forEach((p,i)=>{c.save();c.translate(X+(i%2?11:-11),cy-up*18+(i<2?14:36));c.scale(.5,.5);c.beginPath();c.rect(-20,-56,40,34);c.clip();hero(c,'V',p.cl,t+i,0,{hat:p.hat});c.restore()});
  c.fillStyle='rgba(27,21,48,.85)';rr(c,w/2-90,104,180,12,6);c.fill();c.fillStyle='#ffc93c';const T=rows(b);rr(c,w/2-88,106,Math.max(8,176*Math.min(1,Math.max(0,car.d)/T[T.length-1].d)),8,4);c.fill();
}
/* partage du butin */
function vote(b){const k='vote'+(b.vote[me]?1:0)+b.vote.filter(Boolean).length;if(C.mk===k)return;C.mk=k;const n=NP(b);
  C.inf.replaceChildren();C.mis.replaceChildren(box('card',el('h1','c','Le partage'),el('p','c','Vous avez '+b.cash+' 000 €. Choisis en secret.'),...(b.vote[me]?[el('h2','c','Choix fait'),el('p','mute c',b.vote.filter(Boolean).length+' sur '+n+' ont choisi. Ne dis rien…')]:[
    btn('Partager','go',()=>{actB({k:'vote',v:1})}),btn('Trahir','rouge',()=>{actB({k:'vote',v:2})}),el('p','mute','Tout le monde partage : parts égales.'),el('p','mute','Un seul traître : il prend 80 %.'),el('p','mute','Plusieurs traîtres : ils n\'ont rien, les autres gardent tout.')])))}
function finB(b){
  if(C.mk==='fin')return;C.mk='fin';C.avis=C.noir=null;const bad=b.res==='pris',hote=(st.players.find(p=>p.id===st.host)||{name:'L\'hôte'}).name,tr=b.vote.map((v,i)=>v===2?st.players[i].name:0).filter(Boolean);
  const titre=bad?'Tout le monde en prison':b.res==='partage'?'Braquage parfait':b.res==='traitre'?tr[0]+' vous a trahis !':'Trop de traîtres !',txt=bad?'L\'alarme a atteint 100 %. Parlez-vous plus vite !':b.res==='partage'?'Personne n\'a trahi. Chacun a sa part.':b.res==='traitre'?'80 % du butin pour une seule personne.':b.part.some(Boolean)?'Les traîtres n\'ont rien. Les autres gardent tout.':'Vous avez tous trahi : la police récupère tout.';
  const lignes=st.players.map((p,i)=>{const t=el('span','tag',bad?'':b.vote[i]===2?'a trahi':'a partagé');if(!bad)t.style.cssText='background:'+(b.vote[i]===2?'#e8455f':'#1fa971')+';color:#fff';const r=box('pl',face(p,50),el('b','',p.name),el('span','mute',b.ok[i]+(b.ok[i]>1?' missions':' mission')),bad?null:t,bad?null:el('b','gain',b.part[i]?b.part[i]+' 000 €':'0 €'));if(!bad)r.style.animation=`arrive .4s ${.5+i*.6}s backwards`;return r});
  const s=page('mid',box('card',box('duo',...(bad?st.players.map(p=>canvas(70,86,(c,t)=>{c.translate(35,78);c.scale(1.25,1.25);hero(c,'V',p.cl,t,0,{hat:p.hat,sad:1});c.setTransform(2,0,0,2,0,0);c.fillStyle=COL.ink;for(let i=0;i<5;i++)c.fillRect(4+i*15,0,4,86)})):st.players.map((p,i)=>({p,i})).filter(o=>b.part[o.i]===Math.max(...b.part)).map(o=>face(o.p,100,1)))),el('h1','c',titre),el('p','c mute',txt),...lignes),
    isHost()?btn('Refaire un braquage','go',()=>choixCible(launchCasse,()=>{C=null;screen='';render()})):el('p','lead',hote+' peut relancer'),mode==='net'&&isHost()?btn('Retour au groupe','',()=>{st.stage='salon';delete st.b;changed()}):null,btn(mode==='net'?'Quitter':'Accueil','small',quit));
  screen='cassefin';bad?(snd.siren(),snd.boom()):snd.end();
}
