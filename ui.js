const $=document.getElementById('ui'),cv=document.getElementById('map'),cx=cv.getContext('2d');
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const sess=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const prof=Object.assign({name:'',look:0,names:[],skip:{},pid:uid()},store('traque4')||{}),saveProf=()=>store('traque4',prof);saveProf();
const clean=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);
const el=(t,c,x,f)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(f)e.onclick=f;return e};
const box=(c,...k)=>{const e=el('div',c);e.append(...k.filter(Boolean));return e};
const btn=(x,c,f)=>{const b=el('button','btn '+c,x,()=>{snd.tap();f()});b.type='button';return b};
/* ---- sons ---- */
let ac;function tone(f,t=.1,d=0,ty='triangle',v=.1,to){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+d;o.type=ty;o.frequency.setValueAtTime(f,s);if(to)o.frequency.linearRampToValueAtTime(to,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+t)}catch(e){}}
const snd={tap:()=>tone(480,.06),step:()=>[0,.13,.26,.39].forEach(d=>tone(170,.06,d)),turn:()=>{tone(660,.1);tone(990,.2,.1)},alarm:()=>[0,1,2].forEach(i=>tone(600,.28,i*.28,'sawtooth',.07,950)),radar:()=>tone(1150,.6,0,'sine',.1,480),heat:h=>{for(let i=0;i<4-h;i++)tone(90,.13,.5+i*.17,'sine',.35)},coin:()=>{tone(988,.08);tone(1319,.25,.08)},bad:()=>tone(260,.5,0,'sawtooth',.08,70),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.24,i*.13)),tick:()=>tone(1000,.04,0,'square',.04),zip:()=>tone(300,.4,0,'triangle',.1,1100)};
/* ---- objets ---- */
const I={tram:'<rect x="6" y="6" width="24" height="22" rx="6" fill="#35c9c0"/><path d="M10 11h7v7h-7zM19 11h7v7h-7z" fill="#fff"/><path d="M12 28l-3 5M24 28l3 5M13 2l5 4 5-4"/>',leurre:'<path d="M18 4c8 0 11 6 11 12v15l-4-3-3 3-4-3-4 3-3-3-4 3V16C7 10 10 4 18 4z" fill="#c9b8ff"/><circle cx="14" cy="16" r="2" fill="#1b1530"/><circle cx="22" cy="16" r="2" fill="#1b1530"/>',piege:'<path d="M4 24l4-12 4 7 6-11 6 11 4-7 4 12z" fill="#cfd6e5"/><rect x="3" y="24" width="30" height="6" rx="3" fill="#e8455f"/>',fumee:'<path d="M10 28a7 7 0 010-14 9 9 0 0117-2 8 8 0 01-1 16z" fill="#dfe4f2"/>',moto:'<circle cx="8" cy="25" r="6" fill="#fff"/><circle cx="28" cy="25" r="6" fill="#fff"/><path d="M8 25l6-10h9l5 10M14 15l-4-3M23 15l1-7h5" fill="none"/><path d="M12 17h13l-3 6h-8z" fill="#2d5bd0"/>',barrage:'<rect x="3" y="10" width="30" height="11" rx="2" fill="#fff"/><path d="M8 10l-4 11M17 10l-6 11M26 10l-6 11M33 12l-5 9" stroke="#e8455f" stroke-width="4"/><path d="M9 21v10M27 21v10"/>',drone:'<path d="M7 9l22 0M18 9v8" /><ellipse cx="7" cy="8" rx="6" ry="2" fill="#7ec8ff"/><ellipse cx="29" cy="8" rx="6" ry="2" fill="#7ec8ff"/><rect x="10" y="13" width="16" height="10" rx="5" fill="#fff"/><circle cx="18" cy="18" r="3" fill="#e8455f"/><path d="M13 27l-4 6M23 27l4 6"/>',map:'<path d="M4 9l9-4 10 4 9-4v22l-9 4-10-4-9 4z" fill="#9bd0a0"/><path d="M13 5v22M23 9v22"/>',smile:'<circle cx="18" cy="18" r="14" fill="#ffc93c"/><circle cx="13" cy="15" r="2" fill="#1b1530"/><circle cx="23" cy="15" r="2" fill="#1b1530"/><path d="M11 21q7 7 14 0" fill="none"/>'};
const icon=k=>{const s=el('span');s.innerHTML=`<svg viewBox="0 0 36 36" fill="none" stroke="#1b1530" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;return s.firstChild};
const ITEMS={
 tram:['Tram','Saute d\'un arrêt T à n\'importe quel autre arrêt T.','La police sait que tu as pris le tram, pas où tu es descendu. À utiliser depuis un lieu marqué T. Compte comme ton déplacement.','Touche l\'arrêt où tu descends'],
 leurre:['Leurre','Envoie la police là où tu veux.','Tu choisis le type de leurre, puis sa position sur la carte. Tu peux encore te déplacer après.',''],
 piege:['Piège','Le policier qui marche dessus est bloqué 1 tour.','Pose-le sur ta place ou juste à côté. La police ne le voit pas.','Touche le lieu à piéger'],
 fumee:['Fumigène','Le radar de la police ne marche pas ce tour.','Tu peux encore te déplacer après.',''],
 moto:['Moto','Avance de 2 lieux ce tour au lieu d\'un.','Tu attrapes aussi un voleur sur le premier des deux lieux.',''],
 barrage:['Barrage','Ferme un lieu : plus personne ne peut y entrer.','À 2 lieux de toi maximum. Il reste jusqu\'à la fin de la manche.','Touche le lieu à fermer'],
 drone:['Drone','Fouille un lieu et tous ses voisins.','S\'il y a un voleur, tu vois sa place exacte. Le drone détecte aussi les leurres.','Touche le centre de la zone à fouiller']};
const LURES={signal:['Faux signal','Le radar te croit à l\'endroit choisi pendant 2 tours.','Où envoyer le faux signal ?'],double:['Faux voleur','Un double marche du départ à l\'arrivée que tu choisis. Le radar le suit.','Où apparaît ton double ?'],alarme:['Fausse alarme','L\'alarme sonne à un butin de ton choix, comme si tu l\'avais volé.','Quel butin fait sonner l\'alarme ?']};
/* ---- état ---- */
let mode=null,st=null,view=null,me=0,deadline=0,seen={V:0,P:0},queue=[],busy=false,aim=null,modal='',phaseSeen=0,passKey='',roundKey='',pend=null,botAt=0,lastTick=Date.now(),hold=0,G=null,gone=[],spect=false;
const host=()=>mode==='local'||(st&&st.host===prof.pid);
const nm=i=>st.players[i].name,V=i=>st.r.role[i]==='V';
const live=[];const canvas=(w,h,f,css)=>{const k=el('canvas');k.width=w*2;k.height=h*2;k.style.cssText=css||`width:${w}px;height:${h}px`;const c=k.getContext('2d');live.push({k,go:t=>{c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);f(c,t)}});return k};
const face=(role,look,h=60,o={},walk=0)=>canvas(h*.86,h,(c,t)=>{const s=h/58;c.translate(h*.43,h-4*s);c.scale(s,s);hero(c,role,typeof look==='function'?look():look,t,walk,{nolamp:1,...o})});
const demoCv=(k,css='')=>{const d=canvas(300,130,(c,t)=>demo(c,k,t),css||'width:100%');d.className='demo';return d};

/* ---- accueil ---- */
function page(cls,...k){$.replaceChildren(box('page '+cls,...k));G=null;return $.firstChild}
function lookRow(get,set){const w=box('');w.style.cssText='display:flex;flex-direction:column;gap:6px';const L=box('looks');const paint=()=>[...L.children].forEach((b,i)=>b.classList.toggle('on',i===get()));
  COL.V.forEach((c,i)=>{const b=el('button','',null,()=>{snd.tap();set(i);paint()});b.setAttribute('aria-label','Couleur '+(i+1));const d=el('i');d.style.background=c;b.append(d);L.append(b)});
  w.append(box('duo',face('V',get,84,{},0),face('P',get,84,{},0)),L);paint();return w}
function nameIn(v,ph,set){const i=el('input');i.value=v;i.placeholder=ph;i.maxLength=12;i.autocomplete='off';i.setAttribute('aria-label',ph);i.oninput=()=>set(clean(i.value));return i}
const need=i=>{if(clean(i.value))return true;i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');i.focus();return false};
function logo(){const h=el('h1','logo');h.append('LA ',el('span','','TRAQUE'));return h}
let fromHub=false;try{fromHub=sessionStorage.getItem('planque')==='1'}catch(e){}
function home(){
  mode=null;st=view=null;me=0;cam.lv=1;
  const n=nameIn(prof.name,'Ton prénom',v=>{prof.name=v;saveProf()}),c=el('input');c.placeholder='CODE';c.maxLength=5;c.autocapitalize='characters';c.autocomplete='off';c.setAttribute('aria-label','Code de la partie');
  page('',logo(),el('p','lead','Voleurs contre policiers dans Besançon, la nuit.'),el('div','spacer'),
    box('card',n,lookRow(()=>prof.look,v=>{prof.look=v;saveProf()}),btn('Créer une partie','go',()=>need(n)&&create()),box('row',c,btn('Rejoindre','',()=>{const k=c.value.trim().toUpperCase();if(!need(n))return;if(/^[A-Z]{5}$/.test(k))join(k);else{c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}}))),
    box('row',btn('Contre l\'ordi','small',()=>{if(need(n))soloMenu()}),btn('Un seul téléphone','small',()=>localMenu()),btn('Objets','small',guide)),fromHub?btn('Retour à La Planque','small',()=>location.href='planque/'):null,el('p','lead net','Carte d\'après OpenStreetMap'));
}
function soloMenu(){const go=n=>{const N2=['Léon','Rose','Max','Zoé','Sam'];startLocal([{name:prof.name,look:prof.look},...N2.slice(0,n-1).map((x,i)=>({name:x,look:(prof.look+i+1)%6,bot:true}))])};
  page('veil mid',box('card',el('h2','c','Contre l\'ordinateur'),el('p','mute c','Plus il y a de joueurs, plus Besançon est grande.'),btn('1 contre 1','go',()=>go(2)),btn('À 4 : 2 voleurs, 2 policiers','',()=>go(4)),btn('À 6 : 2 voleurs, 4 policiers','',()=>go(6)),btn('Retour','small',home)))}
function localMenu(){
  const L=[prof.name,...prof.names];while(L.length<2)L.push('');const list=box('');list.style.cssText='display:flex;flex-direction:column;gap:8px';
  const paint=()=>{list.replaceChildren(...L.map((v,i)=>nameIn(v,'Joueur '+(i+1),x=>L[i]=x)));add.disabled=L.length>=6;less.disabled=L.length<=2;info.textContent=plan(L.length)};
  const info=el('p','mute c'),add=btn('+ Joueur','small',()=>{L.push('');paint()}),less=btn('− Joueur','small',()=>{L.pop();paint()});paint();
  page('veil mid',box('card',el('h2','c','Un seul téléphone'),el('p','mute c','Vous vous le passez à chaque tour.'),list,box('row',less,add),info,btn('Jouer','go',()=>{if(![...list.children].every(need))return;prof.names=L.slice(1);saveProf();startLocal(L.map((x,i)=>({name:clean(x),look:(prof.look+i)%6})))}),btn('Retour','small',home)));
}
const plan=n=>{const t=thievesFor(n);return `À ${n} : ${t} voleur${t>1?'s':''}, ${n-t} policier${n-t>1?'s':''}, carte ${['','du centre','agrandie','du Grand Besançon'][level(n)]} (${map(level(n)).ids.length} lieux).`};
function guide(){
  const c=k=>box('card',el('h2','',ITEMS[k][0]),k==='leurre'?null:demoCv(k),el('p','',ITEMS[k][1]),el('p','mute',ITEMS[k][2]),...(k==='leurre'?Object.keys(LURES).map(s=>box('',demoCv(s),el('p','',LURES[s][0]+' : '+LURES[s][1]))):[]));
  const t=x=>{const h=el('h2','lead',x);h.style.fontSize='30px';return h};
  page('veil',t('Voleur'),...['tram','leurre','piege','fumee'].map(c),t('Policier'),...['moto','barrage','drone'].map(c),btn('Revoir les fiches pendant la partie','',()=>{prof.skip={};saveProf();home()}),btn('Retour','go',home));
}
/* ---- parties ---- */
const player=(id,name,look,b)=>({id,name,look,score:0,...(b?{bot:true}:{})});
function reset(){seen={V:0,P:0};queue=[];busy=false;aim=null;modal='';phaseSeen=0;passKey='';roundKey='';pend=null;view=null;gone=[];spect=false;toks={};news=[]}
function startLocal(ps){reset();mode='local';st={v:4,epoch:1,rev:1,host:prof.pid,stage:'lobby',players:ps.map((p,i)=>player('p'+i,p.name,p.look,p.bot)),fx:[]};begin(st);changed()}
function create(){reset();mode='net';const room=Array.from({length:5},()=>rnd([...'ABCDEFGHJKMNPQRSTUVWXYZ'])).join('');st={v:4,epoch:1,rev:1,host:prof.pid,stage:'lobby',players:[player(prof.pid,prof.name,prof.look)],fx:[]};link(room);render()}
function join(room){reset();mode='net';st=null;link(room);render()}
function link(room){if(!window.mqtt){alert('Pas de connexion internet. Recharge la page.');return home()}sess('traque4',{room});Net.open(room,prof.pid)}
function quit(){if(mode==='net'){Net.send('p',{pid:prof.pid,bye:true});setTimeout(Net.close,300)}sess('traque4',null);home()}
const newer=(a,b)=>!b||a.epoch>b.epoch||(a.epoch===b.epoch&&a.rev>b.rev);
Net.onState=s=>{
  if(mode!=='net'||!validState(s))return;
  if(st&&s.epoch===st.epoch&&s.host!==st.host&&s.host<st.host&&s.rev>=st.rev){}else if(!newer(s,st)){if(s.epoch===st.epoch&&s.host===st.host)Net.lastHost=Date.now();return}
  const ph=st&&st.phaseN;st=s;Net.lastHost=Date.now();if(ph!==s.phaseN||Math.abs(Date.now()+s.left-deadline)>2500)deadline=Date.now()+(isInt(s.left,-1e5)?s.left:PHASE_MS);
  if(pend&&(s.phaseN!==pend.ph||s.rev>pend.rev))pend=null;
  onState();
};
Net.onHello=x=>{
  if(!host()||!st||mode!=='net'||typeof x.pid!=='string'||x.pid.length>12)return;
  const i=st.players.findIndex(p=>p.id===x.pid);
  if(x.bye){if(st.stage==='lobby'&&i>0){st.players.splice(i,1);changed()}return}
  const name=clean(x.name),look=isInt(x.look,0,5)?x.look:0;if(!name)return;
  if(i>=0){const p=st.players[i];if(p.name!==name||p.look!==look){p.name=name;p.look=look;changed()}}
  else if(st.stage==='lobby'&&st.players.length<6){st.players.push(player(x.pid,name,look));snd.turn();changed()}
  if(x.rev!==st.rev)push();
};
Net.onAction=x=>{if(!host()||!st||x.ph!==st.phaseN)return;const i=st.players.findIndex(p=>p.id===x.pid);if(i>=0&&x.a&&apply(st,i,x.a))changed()};
Net.onEmote=x=>{const i=st?st.players.findIndex(p=>p.id===x.pid):-1;if(i>=0&&EMO.includes(x.e))emote(x.e,nm(i))};
Net.onLink=()=>{if(mode==='net'){beat();if(host())push();render()}};
const push=()=>{st.left=Math.round(deadline-Date.now());Net.send('s',st,true)};
const beat=()=>Net.send('p',{pid:prof.pid,name:prof.name,look:prof.look,rev:st?st.rev:0});
function changed(){ // l'hôte vient de modifier la partie
  st.rev++;if(st.phaseN!==hold){hold=st.phaseN;deadline=Date.now()+PHASE_MS+3200+(st.r&&st.r.turn===1&&st.r.phase==='V'?9000:0);botAt=Date.now()+2600+Math.random()*900}
  if(mode==='net')push();onState();
}
function doAct(a){
  aim=null;closeSheet();
  if(host()){if(apply(st,mode==='local'?me:st.players.findIndex(p=>p.id===prof.pid),a))changed();else render();return}
  pend={a,ph:st.phaseN,rev:st.rev,at:0,n:0};pump();render();
}
function pump(){if(!pend)return;if(Date.now()-pend.at>1600){if(pend.n++>5){pend=null;return render()}pend.at=Date.now();Net.send('a',{pid:prof.pid,id:uid(),ph:pend.ph,a:pend.a})}}
setInterval(()=>{ // horloge
  const now=Date.now(),gap=now-lastTick;lastTick=now;
  if(gap>3000&&mode==='net'){Net.wake();beat();deadline=Math.max(deadline,now+3000);botAt=now+3000;Net.lastHost=now;return}
  if(!mode||!st)return void(mode==='net'&&now%2400<250&&beat());
  if(mode==='net'){if(now%2400<250)beat();pump();
    if(!host()&&Net.online&&now-Net.lastHost>11000){const k=st.players.filter(p=>!p.bot&&p.id!==st.host&&(p.id===prof.pid||now-(Net.seen[p.id]||0)<8000)).findIndex(p=>p.id===prof.pid);if(k>=0&&now-Net.lastHost>11000+k*5000){st.host=prof.pid;st.epoch++;hold=0;changed()}}
    if(host()&&now%5000<250)push()}
  if(host()&&st.stage==='play'){
    if(mode==='local'&&(modal||busy||queue.length||sheet)){deadline+=gap;botAt+=gap}
    else{
      const r=st.r,i=r.role.findIndex((_,i)=>canPlay(st,i)&&(st.players[i].bot||(mode==='net'&&st.players[i].id!==prof.pid&&now-(Net.seen[st.players[i].id]||0)>12000)));
      if(i>=0&&now>botAt){botAt=now+900+Math.random()*700;if(apply(st,i,bot(st,i))||apply(st,i,{t:'stay'}))changed()}
      else if(now>deadline+(mode==='net'?1200:0)){timeout(st);changed()}
    }}
  tickClock();
},250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='net'){Net.wake();beat()}});

/* ---- réception d'un nouvel état ---- */
const localHumans=()=>st.players.filter(p=>!p.bot).length;
function wantMe(){ // quel joueur regarde cet écran
  if(mode==='net')return st.players.findIndex(p=>p.id===prof.pid);
  if(localHumans()===1)return st.players.findIndex(p=>!p.bot);
  const i=st.r.role.findIndex((_,i)=>canPlay(st,i)&&!st.players[i].bot);return i>=0?i:me;
}
const forMe=(f,role)=>!f.to||f.to===role;
function onState(){
  if(st.stage==='lobby'){spect=mode==='net'&&wantMe()<0;return render()}
  const rk=st.round+'/'+st.players.map(p=>p.id)+'/'+st.r.max;
  const w=wantMe();spect=w<0;
  if(rk!==roundKey){roundKey=rk;reset2();if(st.stage==='play'&&st.r.turn===1&&!spect){me=w;modal='role'}else{seen.V=seen.P=st.fxN||0;if(!spect)me=w;view=snap()}}
  if(!spect&&mode==='net')me=w;
  feed();
}
function reset2(){queue=[];busy=false;aim=null;toks={};gone=[];passKey='';modal='';bag.want=bag.now=0;news.forEach(n=>n.remove());news=[];const f=(st.fx||[]);const first=st.r.turn===1&&st.r.phase==='V'&&!st.r.moved.some(Boolean)?st.fxN||0:0;if(first)seen.V=seen.P=first;cam.user=false;cam.lv=st.lvl;cam.jump=true}
const snap=()=>JSON.parse(JSON.stringify(st));
function feed(){
  if(!spect){const role=st.r.role[me];(st.fx||[]).filter(f=>f.id>seen[role]).forEach(f=>{seen[role]=f.id;if(forMe(f,role))queue.push(f)})}
  render();run();
}
async function run(){
  if(busy||modal||!st||st.stage==='lobby')return;busy=true;const key=roundKey;
  while(queue.length&&key===roundKey&&mode){const f=queue.shift();try{await play(f)}catch(e){console.error(e)}}
  if(key!==roundKey||!mode||!st){busy=false;if(mode&&st&&st.stage!=='lobby')run();return}
  busy=false;view=snap();gone=[];bag.want=bagOf();settle();
}
function settle(){ // tout est animé : au joueur suivant
  if(mode==='local'&&st.stage==='play'){
    const w=wantMe();
    if(localHumans()>1&&canPlay(st,w)){const k=st.phaseN+'/'+w;if(passKey!==k){passKey=k;if(w!==me||st.r.turn===1){modal='pass';me=w;aim=null;return render()}}}
  }
  if(st.stage==='recap'){if(modal!=='carte')modal='recap';return render()}
  if(st.phaseN!==phaseSeen&&canPlay(st,me)&&!spect){phaseSeen=st.phaseN;cam.user=false;snd.turn()}
  render();
}
/* ---- animations d'événements ---- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));let news=[],fxs=[],toks={};
function say(t,p,cls='',ms=1700){news.forEach(n=>n.remove());const n=box('news '+cls,el('h2','',t),p?el('p','',p):null);$.append(n);news=[n];setTimeout(()=>n.remove(),ms);return wait(ms)}
const add=(ms,f)=>{const o={t0:performance.now(),ms,f};fxs.push(o);return wait(ms)};
const P2=n=>[N[n][1],N[n][2]],place=n=>N[n][0];
const look=n=>{if(st.lvl>1&&!cam.user)cam.focus={x:N[n][1],y:N[n][2],until:performance.now()+1900}};
const TR=f=>V(f.i)?'Un voleur':nm(f.i);
async function play(f){
  const mine=f.i===me,r=st.r,p=f.n!=null?P2(f.n):null;
  if(f.t==='move'){const k=toks[f.i]||(toks[f.i]={n:f.a,x:P2(f.a)[0],y:P2(f.a)[1]}),a=P2(f.a),b=P2(f.b);if(!V(f.i)||mine)look(f.b);k.walk=1;k.tram=f.tram;k.face=b[0]<a[0]?-1:1;f.tram?snd.zip():snd.step();const d=f.tram?1000:620;await add(d,(c,q)=>{q=q*q*(3-2*q);k.x=a[0]+(b[0]-a[0])*q;k.y=a[1]+(b[1]-a[1])*q});k.x=b[0];k.y=b[1];k.n=f.b;k.walk=0;k.tram=0;return}
  if(f.t==='vol'){look(f.n);gone.push(f.n);const own=V(me)&&!spect;if(mine)bag.want+=f.v;own?snd.coin():snd.alarm();add(1100,(c,q)=>{for(let i=0;i<9;i++){const a=i*.7;coinBit(c,p[0]+Math.cos(a)*50*q,p[1]-20+Math.sin(a)*36*q+q*q*30,1-q)}if(!f.quiet)lampGlow(c,p[0],p[1],80,Math.sin(q*40)>0?'255,40,70':'70,130,255',.8*(1-q))});
    const what=(LOOTS[f.n]&&f.v<8?LOOTS[f.n][0]:'le contenu du fourgon');return own?say((mine?'+':nm(f.i)+' +')+f.v+' 000 €',(what[0].toUpperCase()+what.slice(1))+(f.quiet?'. L\'alarme n\'a pas sonné !':'. L\'alarme sonne, bouge vite !'),'gold',1700):say('Alarme !','On a volé '+what+' : '+place(f.n)+'.','red',2000)}
  if(f.t==='radar'){snd.radar();const h=Math.min(...f.heat.filter(x=>x>=0));snd.heat(h);view=snap();render();add(1200,(c,q)=>f.pos.forEach(n=>{for(const o of [0,.25])if(q>o)ping(c,...P2(n),(q-o)*170,'#8fd8ff',1-q)}));return V(me)?wait(1000):say(HEAT[h]+' !',['Un voleur est juste à côté.','Un voleur est à 2 lieux.','Un voleur est à 3 ou 4 lieux.','Le voleur le plus proche est à 5 lieux ou plus.'][h],h<2?'red':'blue',1700)}
  if(f.t==='aveugle'){snd.bad();return say('Radar brouillé',f.why==='fumee'?'Un fumigène cache les voleurs ce tour.':'L\'orage coupe le radar ce tour.','',1600)}
  if(f.t==='event'){snd.zip();if(f.n!=null)look(f.n);view=snap();render();return say(EVENTS[f.e][0],EVENTS[f.e][1],'gold',2500)}
  if(f.t==='tramvu')return say('Tram !','Un voleur a pris le tram. Il est à un arrêt T.','blue',1700);
  if(f.t==='fumee'){snd.bad();return add(1000,(c,q)=>puff(c,...p,q,'#dfe4f2',16))}
  if(f.t==='piege')return snd.tick(),add(500,(c,q)=>trap(c,p[0],p[1]-(1-q)*40,1.2));
  if(f.t==='barrage'){look(f.n);snd.bad();await add(450,(c,q)=>barrier(c,p[0],p[1]-(1-q*q)*110,1.1));add(500,(c,q)=>puff(c,...p,q,'#d9c79c',8));return mine?0:say('Barrage',place(f.n)+' est fermé.','',1300)}
  if(f.t==='moto'){snd.zip();return mine?0:wait(200)}
  if(f.t==='leurre'){snd.zip();return add(800,(c,q)=>ping(c,...p,q*60,'#c9b8ff',1-q))}
  if(f.t==='perce'){look(f.n);snd.bad();add(800,(c,q)=>puff(c,...p,q,'#c9b8ff',12));return say(V(me)?'Leurre découvert':'C\'était un leurre !',place(f.n)+' est vide.','',1600)}
  if(f.t==='coince'){look(f.n);snd.bad();add(900,(c,q)=>trap(c,p[0],p[1],1.6,1));return say(mine?'Piégé !':nm(f.i)+' est piégé !','Bloqué pour le prochain tour.','red',1700)}
  if(f.t==='drone'){look(f.n);snd.zip();const z=[f.n,...map(st.lvl).adj[f.n]];await add(1300,(c,q)=>{droneArt(c,p[0]-120*(1-Math.min(1,q*2)),p[1]-54,performance.now()/1e3);if(q>.5)z.forEach(n=>ping(c,...P2(n),(q-.5)*50,'#8fd8ff',2-2*q))});const F=(f.found||[]).filter(n=>N[n]);return say(F.length?'Voleur repéré !':'Rien ici',F.length?'Il est à '+F.map(place).join(' et ')+'.':'Personne autour de '+place(f.n)+'.',F.length?'red':'blue',1800)}
  if(f.t==='pris'){look(f.n);snd.alarm();const k=toks[f.v]||(toks[f.v]={});Object.assign(k,{n:f.n,x:p[0]+15,y:p[1],show:1,sad:1});if(f.v===me)bag.want=0;add(1500,(c,q)=>{lampGlow(c,p[0],p[1],100,Math.sin(q*50)>0?'255,40,70':'70,130,255',.8*(1-q));puff(c,...p,q,'#fff',10)});return say(f.v===me&&!spect?'Attrapé !':nm(f.v)+' est attrapé !','Par '+nm(f.i)+', à '+place(f.n)+'.','blue',2300)}
  if(f.t==='fuite'){look(f.n);snd.win();const k=toks[f.i];if(k)k.hide=1;add(2200,(c,q)=>{const t=performance.now()/1e3,x=q<.4?p[0]+260*(1-q/.4):p[0]-420*(q-.4),y=p[1]-62-(q>.4?(q-.4)*260:0);c.strokeStyle='#efdfb8';c.lineWidth=2;line(c,[[x,y],[x,y+34]]);c.stroke();if(q>.35){c.save();c.translate(x,y+62);c.scale(.75,.75);hero(c,'V',st.players[f.i].look,t);c.restore()}heli(c,x,y,t)});return say(mine?'Tu t\'es échappé !':nm(f.i)+' s\'échappe !','Avec '+f.v+' 000 €.','green',2500)}
  if(f.t==='aube'){snd.win();if(V(me)&&!st.r.out[me].startsWith('l'))bag.want=0;return say('Le jour se lève','Les voleurs n\'ont pas fui à temps : ils perdent tout.','gold',2400)}
}
const coinBit=(c,x,y,a)=>{c.globalAlpha=Math.max(0,a);c.fillStyle='#ffc93c';c.strokeStyle='#5d3a05';c.beginPath();c.arc(x,y,5,0,7);c.fill();c.lineWidth=1.2;c.stroke();c.globalAlpha=1};
const money=k=>k?k+' 000 €':'0 €';
const bag={want:0,now:0,shown:''},bagOf=()=>{const r=st.r,i=me;return !V(i)?st.players[i].score:r.out[i]==='pris'||r.out[i]==='aube'?0:r.carry[i]};
function bagTick(dt){if(!G||!G.bag)return;const d=bag.want-bag.now;bag.now=Math.abs(d)<.02?bag.want:bag.now+Math.sign(d)*Math.min(Math.abs(d),dt*Math.max(3,Math.abs(d)*2.2));const t=Math.round(bag.now*1000/50)*50,s=t.toLocaleString('fr-FR')+' €';if(G.bag.textContent!==s){G.bag.textContent=s;if(d>0&&t%200===0)snd.tick()}G.bag.className='bag'+(d>.02?' up':d<-.02?' down':'')}
const EMO=['😂','😱','😏','👋','🔥','🐢'];
function emote(e,who){const d=el('div','emo',e);d.append(el('small','',who));d.style.left=12+Math.random()*60+'%';$.append(d);tone(700,.12,0,'sine',.1,1100);setTimeout(()=>d.remove(),2000)}

/* ---- écrans ---- */
let sheet=null;const closeSheet=()=>{if(sheet){sheet.forEach(n=>n.remove());sheet=null}};
function openSheet(...k){closeSheet();const s=el('div','shade','',closeSheet),c=box('card sheet',...k);$.append(s,c);sheet=[s,c]}
function render(){
  if(!mode)return;
  if(mode==='net'&&(!st||st.stage==='lobby'))return lobby();
  if(spect&&st.stage!=='lobby')return page('veil mid',box('card c',el('h2','','Partie en cours'),el('p','','Attends la fin, puis demande une nouvelle partie à tes amis.'),btn('Accueil','go',quit)));
  if(modal==='role')return roleCard();if(modal==='pass')return passCard();if(modal==='recap')return recap();
  game();
}
function lobby(){
  closeSheet();const list=st?st.players:[],n=list.length,mineIn=list.some(p=>p.id===prof.pid);
  const kids=[el('p','lead',host()?'Donne ce code à tes amis':'Partie'),el('div','code',Net.room)];
  if(!st||!mineIn)kids.push(box('card c',box('duo',face('V',prof.look,90,{},1)),el('h2','',Net.online?'Recherche de la partie…':'Connexion…'),el('p','mute',st&&n>=6?'La partie est complète (6 joueurs).':'Vérifie le code. Celui qui a créé la partie doit garder le jeu à l\'écran.')));
  else kids.push(box('card',...list.map((p,i)=>{const x=box('pl',face('V',p.look,48),el('b','',p.name),p.bot?el('span','tag','ordi'):p.id===st.host?el('span','tag','crée la partie'):null);if(p.bot&&host()){const b=btn('Retirer','small',()=>{st.players.splice(i,1);changed()});b.style.width='auto';x.append(b)}return x}),el('p','mute c',n>1?plan(n):'De 2 à 6 joueurs. Plus vous êtes nombreux, plus la carte est grande.')),
    host()?box('card',btn(n>1?'Lancer la partie':'En attente d\'un joueur…','go',()=>{if(st.players.length>1){begin(st);changed()}}),n<6?btn('Ajouter un ordi','small',()=>{const u=st.players.map(p=>p.name),nme=['Léon','Rose','Max','Zoé','Sam'].find(x=>!u.includes(x));st.players.push(player('bot'+uid(),nme,Math.floor(Math.random()*6),true));changed()}):null):box('card c',el('h2','',nmHost()+' va lancer la partie')));
  kids.push(el('p','lead net',Net.online?'Connecté':'Connexion au relais…'),btn('Quitter','small',quit));
  const p=page('veil',...kids);if(host()&&n<2)p.querySelector('.btn.go').disabled=true;
}
const nmHost=()=>(st.players.find(p=>p.id===st.host)||{name:'Quelqu\'un'}).name;
function roleCard(){
  const v=V(me),many=mode==='local'&&localHumans()>1,mates=st.players.filter((_,i)=>i!==me&&st.r.role[i]===st.r.role[me]).map(p=>p.name),g=(n,t)=>box('goal',el('i','',n),el('span','',t));
  const go=()=>{modal='';if(many){passKey='';}view=snap();render();run()};
  if(many)return page('veil mid',el('p','lead','Manche '+st.round+' sur '+st.rounds),box('card',...st.players.map((p,i)=>box('pl',face(st.r.role[i],p.look,56),el('b','',p.name),el('span','tag '+st.r.role[i],V(i)?'Voleur':'Policier')))),btn('C\'est parti','go',go));
  page('veil mid',el('p','lead','Manche '+st.round+' sur '+st.rounds),box('card',box('duo',face(v?'V':'P',st.players[me].look,130,{},1)),el('h1','c','Tu es '+(v?'voleur':'policier')),mates.length?el('p','c mute','Avec '+mates.join(', ')):null,
    ...(v?[g(1,'Vole au moins 2 butins.'),g(2,'Fuis par une sortie verte. Plus tu voles, plus tu gagnes… si tu t\'échappes.'),g(3,'La police ne te voit pas. Reste loin d\'elle.')]:[g(1,'Le voleur est caché dans une des zones rouges.'),g(2,'Après ton déplacement, le radar dit s\'il est proche et réduit les zones.'),g(3,'Va sur sa case pour l\'attraper, avant '+st.r.max+' tours.')])),btn('Jouer','go',go));
}
function passCard(){page('veil mid',el('p','lead','Passe le téléphone à'),el('h1','logo',nm(me)),box('duo',face(st.r.role[me],st.players[me].look,150,{},1)),el('p','lead',V(me)?'Tu es voleur. Les autres ne regardent pas !':'Tu es policier.'),btn('C\'est moi','go',()=>{modal='';toks={};bag.want=bag.now=bagOf();view=snap();feed()}))}
function recap(){
  closeSheet();const r=st.r,order=st.players.map((_,i)=>i).sort((a,b)=>st.players[b].score-st.players[a].score),end=st.last,top=st.players[order[0]].score,win=order.filter(i=>st.players[i].score===top);
  const free=r.out.includes('libre'),all=r.role.filter(x=>x==='V').length>1;
  const title=end?(win.length>1?'Égalité !':nm(win[0])+' gagne !'):free?(all?'Des voleurs ont fui':'Le voleur s\'est enfui'):r.out.includes('pris')?'La police gagne la manche':'Le jour s\'est levé';
  const hero2=end?win.slice(0,3).map(i=>face(r.role[i],st.players[i].look,130,{},1)):r.role.map((x,i)=>i).filter(i=>free?r.out[i]==='libre':!V(i)).slice(0,4).map(i=>face(r.role[i],st.players[i].look,110,{},1));
  page('veil mid',el('p','lead',end?'Fin de la partie':'Manche '+st.round+' sur '+st.rounds),box('card',box('duo',...hero2),el('h1','c',title),...order.map(i=>box('pl',el('b','',nm(i)),el('span','tag '+r.role[i],V(i)?{libre:'enfui',pris:'attrapé',aube:'trop tard'}[r.out[i]]||'voleur':'policier'),r.gain[i]?el('span','mute','+'+r.gain[i]+'k'):null,el('span','gain',money(st.players[i].score)))),end?null:el('p','mute c','À la prochaine manche, les rôles changent.')),
    btn(end?'Revanche':'Manche suivante','go',()=>doAct({t:'next'})),btn('Quitter','small',quit));
  if(end&&recap.k!==roundKey){recap.k=roundKey;snd.win()}
}
/* ---- jeu ---- */
function game(){
  if(!G){const hud=box('hud'),dock=box('dock');const tools=box('tools'),b1=el('button','',null,emoSheet),b2=el('button','',null,()=>{cam.user=false;cam.whole=!cam.whole}),b3=el('button','','✕',()=>openSheet(el('h2','c','Quitter la partie ?'),btn('Quitter','red',quit),btn('Continuer','',closeSheet)));b1.append(icon('smile'));b1.setAttribute('aria-label','Réagir');b2.append(icon('map'));b2.setAttribute('aria-label','Voir toute la carte');b3.setAttribute('aria-label','Quitter');tools.append(b3,...(st.lvl>1?[b2]:[]),...(mode==='net'?[b1]:[]));$.replaceChildren(hud,dock,tools);sheet=null;cam.whole=false;G={hud,dock,k:''}}
  const r=st.r,v=V(me),my=canPlay(st,me)&&!busy&&!pend,now=r.phase;
  // haut
  const ch=box('chrono',el('b'));G.ch=ch;const dawn=box('dawn',...Array.from({length:r.max},(_,i)=>el('i',i+1<r.turn?'x':i+1===r.turn?'now':'')));dawn.setAttribute('aria-label','Tour '+r.turn+' sur '+r.max);
  G.hud.replaceChildren(box('top',el('div','role '+(v?'V':'P'),v?'Voleur':'Policier'),G.bag=el('div','bag'),dawn,ch),box('squad',...st.players.map((p,i)=>box('sq '+(r.role[i]===now&&!r.out[i]&&!r.moved[i]&&st.stage==='play'?'on':'')+(r.out[i]?' off':''),st.players.length<5?face(r.role[i],p.look,32):null,box('',el('b','',i===me?'Toi':p.name),el('span','',money(p.score+(v&&V(i)&&!r.out[i]?r.carry[i]:0))))))));
  // bas
  const D=G.dock,ask=(a,b)=>box('ask',el('h2','',a),el('p','',b)),kids=[];
  if(st.stage==='recap'){kids.push(ask('Manche terminée',''))}
  else if(aim){
    const L=aim.k==='leurre'?LURES[aim.sub]:null;
    kids.push(ask(aim.first!=null?'Où va ton double ?':L?L[2]:ITEMS[aim.k][3],aim.first!=null?'Départ : '+place(aim.first)+'. 4 lieux de distance maximum.':L?L[1]:ITEMS[aim.k][1]),btn('Annuler','small',()=>{aim=null;render()}));
  }else if(my){
    const near=r.got[me]>=NEED,b=r.bel[me];
    if(v)kids.push(ask(r.bars.length&&!moves(st,me).length?'Tu es bloqué ici':near?'Fuis par une sortie verte !':r.got[me]?'Vole encore 1 butin':'Vole 2 butins',(near?'Tu portes '+r.carry[me]+' 000 €. ':'')+(r.spoof[me]?'Ton leurre trompe la police.':b.length===1?'Attention, la police sait où tu étais.':b.length<=4?'La police hésite entre '+b.length+' lieux.':'La police est perdue.')));
    else{const z=new Set(team(r,'V').flatMap(i=>r.bel[i])).size;kids.push(ask(r.steps[me]>1?'Avance de '+r.steps[me]+' lieux':r.used[me]&&r.steps[me]===1&&r.pos[me]!==view?.r.pos[me]?'Encore 1 lieu':'Avance d\'un lieu',team(r,'V').length>1?'Les 2 voleurs sont cachés dans les zones rouges et violettes.':z===1?'Le voleur est sans doute dans la zone rouge !':'Le voleur est dans une des '+z+' zones rouges.'))}
    kids.push(box('items',...(v?['tram','leurre','piege','fumee']:['moto','barrage','drone']).filter(k=>k in r.inv[me]).map(itemBtn),itemStay()));
  }else{
    const out=r.out[me],who=st.players.filter((_,i)=>r.role[i]===now&&!r.out[i]&&!r.moved[i]).map(p=>p.name);
    kids.push(ask(busy?'…':pend?'Envoi…':out?(out==='libre'?'Tu t\'es échappé':'Tu es attrapé'):now==='V'?'Les voleurs se déplacent':'La police cherche',busy||pend?'':who.length?'On attend '+who.join(', ')+'.':r.stun[me]?'Tu es bloqué par un piège.':''));
    
  }
  D.replaceChildren(...kids);tickClock();
}
function tickClock(){if(!G||!G.ch||!st||!st.r)return;const s=Math.max(0,Math.min(PHASE_MS/1000,Math.ceil((deadline-Date.now())/1000))),b=G.ch.firstChild;if(b.textContent!==String(s)){b.textContent=s;const hot=s<=5&&canPlay(st,me)&&!modal;G.ch.classList.toggle('hot',hot);G.ch.style.setProperty('--p',s*1e5/PHASE_MS+'%');if(hot&&s)snd.tick()}}
function itemBtn(k){
  const r=st.r,ok=itemReady(st,me,k),b=el('button','it '+(ok?'':'no'));b.append(icon(k),el('span','',ITEMS[k][0]),el('span','n',r.inv[me][k]));
  b.setAttribute('aria-label',ITEMS[k][0]+', reste '+r.inv[me][k]);b.onclick=()=>{snd.tap();ok&&prof.skip[k]?use(k):fiche(k)};
  const w=box('wrapit',b);if(prof.skip[k]){const q=el('button','q',null,()=>fiche(k));q.setAttribute('aria-label','Fiche '+ITEMS[k][0]);q.append(el('i','','?'));w.append(q)}return w;
}
function itemStay(){const b=el('button','it stay',null,()=>{snd.tap();doAct({t:'stay'})});b.append(el('span','','Rester ici'));return box('wrapit',b)}
function why(k){const r=st.r;return !r.inv[me][k]?'Tu n\'en as plus.':r.used[me]?'Un seul objet par tour.':k==='tram'?'Tu dois être sur un lieu marqué T.':k==='leurre'?'Ton leurre est encore actif.':'Impossible ici.'}
function fiche(k){
  const ok=itemReady(st,me,k),h=ITEMS[k];
  const ch=el('button','chk'+(prof.skip[k]?' on':''));const pt=()=>{ch.className='chk'+(prof.skip[k]?' on':'');ch.firstChild.textContent=prof.skip[k]?'✓':''};ch.append(el('i'),el('span','','Ne plus afficher cette fiche'));ch.onclick=()=>{prof.skip[k]=!prof.skip[k];saveProf();pt()};pt();
  openSheet(el('h2','',h[0]),k==='leurre'?null:demoCv(k),el('p','',h[1]),el('p','mute',h[2]),...(k==='leurre'?lurePick(ok):[]),k==='leurre'?null:btn(ok?'Utiliser':why(k),'go',()=>use(k)),k==='leurre'&&!ok?el('p','c mute',why(k)):null,ch,btn('Fermer','small',closeSheet));
  if(!ok){const g=sheet[1].querySelector('.btn.go');if(g)g.disabled=true}
}
const lurePick=ok=>Object.keys(LURES).map(s=>{const b=el('button','pick',null,()=>{if(!ok)return;snd.tap();closeSheet();aim={k:'leurre',sub:s};render()});b.append(demoCv(s,'width:118px'),box('',el('b','',LURES[s][0]),el('span','',LURES[s][1])));return b});
function use(k){if(!itemReady(st,me,k))return;closeSheet();if(k==='moto'||k==='fumee')return doAct({t:'item',k});if(k==='leurre'){openSheet(el('h2','','Quel leurre ?'),...lurePick(true),btn('Annuler','small',closeSheet));return}aim={k};render()}
function emoSheet(){openSheet(box('emos',...EMO.map(e=>el('button','',e,()=>{closeSheet();if(mode==='net')Net.send('e',{pid:prof.pid,id:uid(),e});emote(e,'Toi')}))),btn('Fermer','small',closeSheet))}
function options(){ // lieux touchables maintenant
  if(!st||st.stage!=='play'||busy||pend||modal||spect||!G||!canPlay(st,me))return [];
  return aim?targets(st,me,aim.k,aim.sub,aim.first):moves(st,me);
}
function tapNode(n){
  if(!aim)return doAct({t:'go',to:n});
  if(aim.k==='leurre'&&aim.sub==='double'&&aim.first==null){snd.tap();aim.first=n;return render()}
  aim.first!=null?doAct({t:'item',k:'leurre',sub:'double',a:aim.first,b:n}):doAct({t:'item',k:aim.k,sub:aim.sub,a:n});
}
/* ---- caméra et carte ---- */
const cam={x:540,y:800,z:.8,lv:1,user:false,jump:true};let W=0,H=0,dpr=1;
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr}addEventListener('resize',size);size();
const frame=()=>{const top=G?G.hud.offsetHeight-22:0,bot=G?G.dock.offsetHeight:0;return {top,h:Math.max(120,H-top-bot)}};
function aimCam(dt){
  const [bx,by,bw,bh]=BOUNDS[cam.lv]||BOUNDS[1],f=frame(),[ax,ay,aw,ah]=FIT[cam.lv]||FIT[1],fit=Math.min(W/aw,f.h/ah);cam.min=Math.min(fit,1)*.95;let x,y,z;
  if(!G){const t=performance.now()/9000;x=540+Math.sin(t)*70;y=800+Math.cos(t*.8)*60;z=Math.max(W/380,H/600)}
  else if(cam.user)return clampCam();
  else if(cam.focus&&cam.focus.until>performance.now()){({x,y}=cam.focus);z=Math.max(fit,W/360)}
  else if(cam.lv===1||cam.whole||aim&&['drone','leurre'].includes(aim.k)){x=ax+aw/2;y=ay+ah/2;z=fit}
  else{const k=toks[me],p=k&&k.x!=null?[k.x,k.y]:st&&st.r?P2(st.r.pos[me]):[540,800];x=p[0];y=p[1];z=Math.max(fit,W/330)}
  const e=cam.jump?1:1-Math.exp(-dt*4.5);cam.jump=false;cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;cam.z+=(z-cam.z)*e;
}
function clampCam(){const [bx,by,bw,bh]=BOUNDS[cam.lv];cam.z=Math.max(cam.min||.3,Math.min(2.4,cam.z));cam.x=Math.max(bx+40,Math.min(bx+bw-40,cam.x));cam.y=Math.max(by+40,Math.min(by+bh-40,cam.y))}
const scr=(x,y)=>{const f=frame();return [(x-cam.x)*cam.z+W/2,(y-cam.y)*cam.z+f.top+f.h/2]},wld=(X,Y)=>{const f=frame();return [(X-W/2)/cam.z+cam.x,(Y-f.top-f.h/2)/cam.z+cam.y]};
const ptr=new Map();let drag=0,pinch=0;
cv.addEventListener('pointerdown',e=>{if(!G)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)drag=0;pinch=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(ptr.size===1){drag+=Math.hypot(dx,dy);if(drag>12){cam.user=true;cam.x-=dx/cam.z;cam.y-=dy/cam.z}}
  p[0]=e.clientX;p[1]=e.clientY;
  if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){cam.user=true;drag=99;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,w=wld(mx,my);cam.z*=d/pinch;clampCam();const w2=wld(mx,my);cam.x+=w[0]-w2[0];cam.y+=w[1]-w2[1]}pinch=d}
  if(cam.user)clampCam()});
const up=e=>{const had=ptr.delete(e.pointerId);pinch=0;if(e.type==='pointerup'&&had&&!ptr.size&&drag<=12){let best,bd=40;for(const n of options()){const [x,y]=scr(...P2(n)),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<bd){bd=d;best=n}}if(best!=null)tapNode(best)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('gesturestart',e=>e.preventDefault());
let tp=performance.now(),dawnK=0;
function draw(now){
  requestAnimationFrame(draw);const dt=Math.min(.1,(now-tp)/1000),t=now/1000;tp=now;
  for(let i=live.length;i--;){const o=live[i];if(!o.k.isConnected){if(o.on||now-(o.b=o.b||now)>4000)live.splice(i,1)}else{o.on=1;o.go(t)}}
  bagTick(dt);aimCam(dt);const c=cx,f=frame(),bg=city(cam.lv),[bx,by,bw,bh]=bg.b;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#26304f';c.fillRect(0,0,W,H);
  c.translate(W/2,f.top+f.h/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  c.drawImage(bg.bg,bx,by,bw,bh);
  const s=view&&view.r&&G?view:null,r=s&&s.r;const goalK=r?(s.stage==='recap'&&r.out.includes('aube')?1:(r.turn-1)/r.max*.6):.12;dawnK+=(goalK-dawnK)*dt*1.5;
  // eau qui brille
  c.save();c.beginPath();c.rect(bx,by,bw,bh);c.clip();curve(c,RIVER);c.setLineDash([7,26]);c.lineDashOffset=-t*9;c.strokeStyle='rgba(220,245,255,.5)';c.lineWidth=1.6;c.stroke();c.translate(5,7);c.lineDashOffset=-t*9+15;c.stroke();c.restore();
  // nuit qui pâlit vers l'aube
  c.globalCompositeOperation='multiply';const mix=(a,b)=>Math.round(a+(b-a)*dawnK);c.fillStyle=`rgb(${mix(96,255)},${mix(106,205)},${mix(176,196)})`;c.fillRect(bx,by,bw,bh);
  c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,1-dawnK*1.1);c.drawImage(bg.li,bx,by,bw,bh);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  // trams de passage
  bg.tl.forEach(([a,b],i)=>{if(i%3)return;const q=(t*.09+i*.37)%2,k=q>1?2-q:q,A=P2(a),B=P2(b);c.save();c.globalAlpha=.9;c.translate(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k);c.scale(.42,.42);tramCar(c,0,0,1);c.restore()});
  if(r&&!spect)board(c,s,r,t);
  fxs=fxs.filter(o=>{const q=(now-o.t0)/o.ms;if(q<0)return true;if(q>1){o.f(c,1);return false}c.save();o.f(c,q);c.restore();return true});
  if(r&&r.ev==='orage'){c.setTransform(dpr,0,0,dpr,0,0);c.strokeStyle='rgba(190,215,255,.4)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<70;i++){const x=(i*83+t*260)%(W+60)-30,y=(i*137+t*900)%H;c.moveTo(x,y);c.lineTo(x-5,y+17)}c.stroke();if(Math.sin(t*1.3)>.995){c.fillStyle='rgba(220,230,255,.35)';c.fillRect(0,0,W,H)}}
}
function board(c,s,r,t){
  const m=map(s.lvl),v=r.role[me]==='V',opt=options(),z=Math.max(.75,Math.min(1.25,1/cam.z)),ink=COL.ink,shown=n=>!gone.includes(n);
  if(!v)r.role.forEach((x,i)=>{if(x==='V'&&!r.out[i]&&s.stage==='play')r.bel[i].forEach((n,j)=>{const [X,Y]=P2(n),q=1+Math.sin(t*3+j)*.08;lampGlow(c,X,Y,33*q,r.role.indexOf('V')!==i?'190,60,255':'255,40,70',.85)})});
  m.ids.forEach(n=>{const [X,Y]=P2(n),T=m.tram.includes(n);c.fillStyle=T?'#35c9c0':'#fff2cf';c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.ellipse(X,Y,11,8,0,0,7);c.fill();c.stroke();if(T){c.fillStyle=ink;c.font='11px Lilita,sans-serif';c.textAlign='center';c.fillText('T',X,Y+4)}});
  opt.forEach(n=>{const [X,Y]=P2(n),q=(t*1.4)%1;c.strokeStyle=aim?'#c9b8ff':'#ffd84d';c.lineWidth=3.5;c.beginPath();c.ellipse(X,Y,15*z,11*z,0,0,7);c.fillStyle=aim?'rgba(170,140,255,.45)':'rgba(255,216,77,.45)';c.fill();c.stroke();c.globalAlpha=1-q;c.lineWidth=2.5;c.beginPath();c.ellipse(X,Y,(15+q*14)*z,(11+q*10)*z,0,0,7);c.stroke();c.globalAlpha=1});
  if(aim&&aim.first!=null){const [X,Y]=P2(aim.first);c.save();c.translate(X,Y);c.scale(.8,.8);hero(c,'V',s.players[me].look,t,0,{ghost:1});c.restore()}
  m.exits.forEach(n=>exitSign(c,...P2(n),v&&r.got[me]>=NEED,t));
  r.bars.forEach(n=>barrier(c,P2(n)[0],P2(n)[1]+5));if(v)r.traps.forEach(n=>trap(c,...P2(n)));
  (v?r.loot:r.seen).forEach(o=>shown(o.n)&&coin(c,...P2(o.n),o.v,t));
  // noms
  c.textAlign='center';c.lineJoin='round';const fs=11.5*z;c.font=`800 ${fs}px Nunito,sans-serif`;const all=cam.z>.62;
  m.ids.forEach(n=>{if(!all&&!opt.includes(n)&&n!==r.pos[me])return;const [X,Y]=P2(n);c.strokeStyle='rgba(20,16,45,.92)';c.lineWidth=3.6*z;c.strokeText(N[n][0],X,Y+11+fs);c.fillStyle=opt.includes(n)?'#ffe37a':'#fff';c.fillText(N[n][0],X,Y+11+fs)});
  // personnages
  const list=[],at={};s.players.forEach((p,i)=>{const T=r.role[i]==='V',k=toks[i]||(toks[i]={n:r.pos[i],x:P2(r.pos[i])[0],y:P2(r.pos[i])[1]});
    if(!k.walk&&!k.show&&!busy&&!queue.length&&k.n!==r.pos[i]){k.n=r.pos[i];[k.x,k.y]=P2(k.n)}
    if(k.hide||(r.out[i]==='libre'))return;if(T&&!v&&!k.show&&s.stage==='play')return;
    const o=at[k.n]=(at[k.n]||0)+1;list.push({k,p,i,T,x:k.x+(k.walk||k.show?0:(o-1)*17),y:k.y})});
  if(v)r.spoof.forEach((q,i)=>{if(q&&!r.out[i]){const [x,y]=P2(q.p[Math.min(q.k,q.p.length-1)]);list.push({ghost:1,p:s.players[i],T:true,x,y,k:{}})}});
  if(!v&&s.stage==='play')r.role.forEach((x,i)=>{if(x==='V'&&!r.out[i]&&r.bel[i].length===1){const [X,Y]=P2(r.bel[i][0]);list.push({ghost:1,q:1,p:s.players[i],T:true,x:X,y:Y,k:{}})}});
  const S2=.82*Math.max(1,z*.95);
  list.sort((a,b)=>a.y-b.y).forEach(o=>{c.save();c.translate(o.x,o.y+2);if(o.k.tram)tramCar(c,0,0,o.k.face||1);else{c.save();c.scale(S2*(o.k.face||1),S2);hero(c,o.T?'V':'P',o.p.look,t,o.k.walk,{ghost:o.ghost,sad:o.k.sad});c.restore();
      const Y=-54*S2;if(o.q){c.font='20px Lilita,sans-serif';c.fillStyle='#fff';c.strokeStyle=ink;c.lineWidth=4;c.strokeText('?',0,Y+2);c.fillText('?',0,Y+2)}
      else if(!o.ghost){const h=!o.T&&r.heat[o.i]>=0&&r.phase==='P'?HEAT[r.heat[o.i]]:'',tx=o.i===me?'Toi':o.p.name;c.font=`800 ${11*z}px Nunito,sans-serif`;const lab=h?tx+' · '+h:tx,w=c.measureText(lab).width+12*z;rr(c,-w/2,Y-9*z,w,15*z,7*z);c.fillStyle=o.i===me?'#ffc93c':h&&r.heat[o.i]<2?'#e8455f':'#fff6e0';c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();c.fillStyle=h&&r.heat[o.i]<2&&o.i!==me?'#fff':ink;c.fillText(lab,0,Y+2.4*z)}
    }c.restore()});
}
Promise.all([document.fonts.load('20px Lilita'),document.fonts.load('800 12px Nunito')]).catch(()=>{});
requestAnimationFrame(draw);
const back=sess('traque4');if(back&&/^[A-Z]{5}$/.test(back.room)&&prof.name)join(back.room);else home();
