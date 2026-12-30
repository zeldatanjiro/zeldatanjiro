const $=document.getElementById('ui'),cv=document.getElementById('map'),cx=cv.getContext('2d');
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const old=store('traque4')||{},prof=Object.assign({name:old.name||'',look:old.look||0,hat:0,pid:uid(),room:'',tuto:0},store('planque')||{}),saveProf=()=>store('planque',prof);saveProf();
const clean=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);
const el=(t,c,x,f)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(f)e.onclick=f;return e},box=(c,...k)=>{const e=el('div',c);e.append(...k.filter(Boolean));return e};
const btn=(x,c,f)=>{const b=el('button','btn '+c,x,()=>{snd.tap();f()});b.type='button';return b};
const COLS=COL.V,HATS=['Bonnet','Casquette','Chapeau','Couronne'];
/* sons */
let ac;function tone(f,t=.1,d=0,ty='triangle',v=.09,to){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+d;o.type=ty;o.frequency.setValueAtTime(f,s);if(to)o.frequency.linearRampToValueAtTime(to,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+t)}catch(e){}}
const snd={tap:()=>tone(480,.06),go:()=>{tone(260,.07);tone(390,.09,.06)},no:()=>tone(150,.15,0,'square',.05),win:()=>{tone(660,.09);tone(990,.16,.08)},lose:()=>tone(300,.3,0,'sawtooth',.06,110),siren:()=>[0,1,2].forEach(i=>tone(620,.25,i*.25,'sawtooth',.04,900)),boom:()=>tone(130,.4,0,'square',.1,35),cash:()=>{tone(988,.08);tone(1319,.22,.08)},tick:()=>tone(900,.05,0,'square',.04),end:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.24,i*.13))};
/* état */
let ordN=Date.now()%1e8,mode=null,st=null,me=0,H=null,aim=null,all=false,sel=null,drag=null,fxs=[],lastFx=0,sim=0,sendAt=0,bots=[],pend=[],screen='',lastTick=Date.now(),flashT={};
const isHost=()=>mode==='solo'||!!st&&st.host===prof.pid,g=()=>st&&st.g,col=i=>st.players[i].c;
const colors=P=>{const used=new Set;P.forEach(p=>{let l=p.look;while(used.has(l))l=(l+1)%6;used.add(l);p.c=COLS[l];p.cl=l})}; // jamais deux fois la même couleur
const live=[],canvas=(w,h,f,css)=>{const k=el('canvas');k.width=w*2;k.height=h*2;k.style.cssText=css||`width:${w}px;height:${h}px;flex:none`;const c=k.getContext('2d');live.push({k,go:t=>{c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);f(c,t)}});return k};
const face=(p,h=60,walk=0)=>canvas(h*.86,h,(c,t)=>{const s=h/60;c.translate(h*.45,h-4*s);c.scale(s,s);const q=typeof p==='function'?p():p;hero(c,'V',q.cl??q.look,t,walk,{hat:q.hat})});
/* pages */
function page(cls,...k){H=null;screen='';$.replaceChildren(box('page '+cls,...k));return $.firstChild}
const goals=(...L)=>L.map((x,i)=>box('goal',el('i','',i+1),el('span','',x)));
const thumb=f=>canvas(360,116,f,'width:100%');
const TH={terr:(c,t)=>{c.fillStyle='#ff9a6b';c.fillRect(0,0,360,116);const G=[['#e8455f',0,170],['#3f7bf0',170,360]];const f=170+Math.sin(t*.8)*50;c.fillStyle=G[0][0];c.globalAlpha=.75;c.fillRect(0,0,f,116);c.fillStyle='#2f6fe8';c.fillRect(f,0,360,116);c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(f-2,0,4,116);for(let i=0;i<4;i++){c.save();c.translate(f-26-i*34,100-(i%2)*14);c.scale(1.25,1.25);hero(c,'V',0,t+i,1,{hat:i%4});c.restore();c.save();c.translate(f+26+i*34,100-(i%2)*14);c.scale(-1.25,1.25);hero(c,'V',5,t+i*.7,1,{hat:(i+1)%4});c.restore()}},
  traque:(c,t)=>{c.fillStyle='#232858';c.fillRect(0,0,360,116);c.fillStyle='#ffe08a';c.beginPath();c.arc(290,34,20,0,7);c.fill();c.fillStyle='#161a42';for(let i=0;i<9;i++)c.fillRect(i*42,46+(i*23%30),36,80);c.fillStyle='#ffc866';for(let i=0;i<18;i++)c.fillRect(8+i*20,60+(i*17%34),5,6);const x=(t*46)%480-60;for(const [d,r] of [[60,'V'],[0,'P']]){c.save();c.translate(x+d,106);c.scale(1.3,1.3);hero(c,r,0,t,1);c.restore()}}};
const game=(t,p,th,f)=>{const b=el('button','jeu',null,()=>{snd.tap();f()});b.append(thumb(th),box('',el('h2','',t),el('p','',p)));return b};
function home(){
  mode=null;st=null;
  const n=el('input');n.value=prof.name;n.placeholder='Ton prénom';n.maxLength=12;n.autocomplete='off';n.setAttribute('aria-label','Ton prénom');n.oninput=()=>{prof.name=clean(n.value);saveProf()};
  const need=()=>{if(prof.name)return true;n.classList.remove('shake');void n.offsetWidth;n.classList.add('shake');$.firstChild.scrollTop=0;n.focus();return false};
  const sw=(L,get,set,mk)=>{const w=box('sw',...L.map((x,i)=>{const b=el('button','',null,()=>{snd.tap();set(i);saveProf();[...w.children].forEach((z,j)=>z.classList.toggle('on',j===i))});mk(b,x,i);if(get()===i)b.classList.add('on');return b}));return w};
  const code=el('input');code.placeholder='CODE';code.maxLength=5;code.autocapitalize='characters';code.autocomplete='off';code.setAttribute('aria-label','Code du groupe');
  const h=el('h1','logo');h.append('LA ',el('span','','PLANQUE'));
  page('',h,box('card moi',face(()=>prof,118),box('',n,sw(COLS,()=>prof.look,i=>prof.look=i,(b,c,i)=>{const d=el('i');d.style.background=c;b.append(d);b.setAttribute('aria-label','Couleur '+(i+1))}),sw(HATS,()=>prof.hat,i=>prof.hat=i,(b,x,i)=>{b.setAttribute('aria-label',x);b.style.height='46px';b.append(canvas(40,38,(c,t)=>{c.translate(20,62);c.scale(1.05,1.05);hero(c,'V',prof.look,1,0,{hat:i})},'width:40px;height:38px;display:block;margin:auto'))}))),
    box('card',el('h2','','Jouer avec tes potes'),prof.room?btn('Retrouver mon groupe '+prof.room,'go',()=>need()&&join(prof.room)):null,btn('Créer un groupe',prof.room?'':'go',()=>need()&&create()),box('row',code,btn('Rejoindre','',()=>{const k=code.value.trim().toUpperCase();if(!need())return;if(/^[A-Z]{5}$/.test(k))join(k);else{code.classList.remove('shake');void code.offsetWidth;code.classList.add('shake')}}))),
    game('Territoires','Guerre de gangs en direct, 3 minutes. Touche pour jouer seul contre l\'ordi.',TH.terr,()=>need()&&soloMenu()),
    game('La Traque','Voleurs contre policiers, la nuit. Touche pour jouer contre l\'ordi ou à plusieurs sur un seul téléphone.',TH.traque,()=>{if(need())location.href='traque/'}),
    game('Braquage','Un coup en équipe : la solution est toujours chez un pote. Touche pour t\'entraîner avec deux ordis.',TH.casse,()=>need()&&soloCasse()),el('p','lead mute','Carte d\'après OpenStreetMap'));
  document.querySelector('.lead.mute').style.color='#fff';
}
function soloMenu(){page('mid',box('card',el('h2','c','Territoires contre l\'ordi'),...goals('Glisse d\'un de tes quartiers vers un autre pour attaquer.','Tes quartiers recrutent tout seuls. Il faut être plus nombreux pour prendre.','Au bout de 3 minutes, celui qui a le plus de quartiers gagne.'),btn('1 contre 1','go',()=>solo(2)),btn('À 3','',()=>solo(3)),btn('À 4','',()=>solo(4)),btn('Retour','small',home)))}
const mk=(id,name,look,hat,bot)=>({id,name,look,hat,wins:0,...(bot?{bot:true}:{})}),BOTS=['Léon','Rose','Max','Zoé'];
const addBot=()=>{const u=st.players.map(p=>p.name),n=BOTS.find(x=>!u.includes(x))||'Sam';st.players.push(mk('b'+uid(),n,(prof.look+st.players.length)%6,Math.floor(Math.random()*4),true))};
function solo(n){mode='solo';st={v:1,ep:1,sq:1,host:prof.pid,stage:'salon',players:[mk(prof.pid,prof.name,prof.look,prof.hat)]};while(st.players.length<n)addBot();launch()}
function create(){mode='net';st={v:1,ep:1,sq:1,host:prof.pid,stage:'salon',players:[mk(prof.pid,prof.name,prof.look,prof.hat)]};link(Array.from({length:5},()=>rnd([...'ABCDEFGHJKMNPQRSTUVWXYZ'])).join(''))}
let joinAt=0;
function join(r){mode='net';st=null;joinAt=Date.now();link(r)}
function link(r){if(!window.mqtt){alert('Pas de connexion internet. Recharge la page.');return home()}prof.room=r;saveProf();Net.open(r,prof.pid);render()}
function quit(){C=null;if(mode==='net'){Net.send('p',{pid:prof.pid,bye:1},false,1);setTimeout(Net.close,250)}fxs=[];home()}
/* réseau */
const newer=(a,b)=>!b||a.ep>b.ep||a.ep===b.ep&&a.sq>b.sq;
const r1=x=>Math.round(x*10)/10;
function push(){st.sq++;sendAt=Date.now()+(LIVE()?1100:4000);if(mode!=='net')return;const o={...st};if(o.b)o.b={...o.b,t:Math.round(o.b.t*100)/100,pt:r1(o.b.pt),al:r1(o.b.al)};if(o.g)o.g={...o.g,t:Math.round(o.g.t*100)/100,ev:r1(o.g.ev),n:o.g.n.map(r1),gauge:o.g.gauge.map(r1),grp:o.g.grp.map(q=>({...q,d:r1(q.d)})),raid:o.g.raid.map(r=>({n:r.n,t:r1(r.t)})),back:o.g.back.map(r1)};Net.send('s',o,!LIVE()||st.sq%4===0)}
const LIVE=()=>st&&(st.stage==='jeu'||st.stage==='casse')
function replay(){ // remet mes ordres que l'hôte n'a pas encore vus
  if(!st.g||st.stage!=='jeu')return;const now=performance.now(),i=st.players.findIndex(p=>p.id===prof.pid),ok=(st.ack||{})[prof.pid]||0;pend=pend.filter(q=>q.n>ok&&now-q.t<1800);if(i<0||isHost())return;
  for(const q of pend)if(order(st.g,i,q.a)&&q.a.k==='go')st.g.grp[st.g.grp.length-1].d=SPEED*(now-q.t)/1000}
const beat=()=>Net.send('p',{pid:prof.pid,name:prof.name,look:prof.look,hat:prof.hat},false,1);
Net.on={
  state(s){if(mode!=='net'||!valid(s))return;if(st&&s.host===st.host&&s.ep===st.ep)Net.last=Date.now();if(!newer(s,st))return;const was=st&&st.stage,wh=isHost();st=s;Net.last=Date.now();colors(st.players);if(wh&&!isHost())bots=[];replay();if(was!==s.stage||s.stage!=='jeu')render();else hud()},
  hello(x){if(!isHost()||!st)return;let i=st.players.findIndex(p=>p.id===x.pid);
    if(x.bye){if(i>0&&!LIVE()){st.players.splice(i,1);changed()}return}
    const name=clean(x.name),look=isInt(x.look,0,5)?x.look:0,hat=isInt(x.hat,0,3)?x.hat:0;if(!name)return;
    if(i>=0){const p=st.players[i];if(p.name!==name||p.look!==look||p.hat!==hat){Object.assign(p,{name,look,hat});changed()}return}
    if(LIVE()){const b=st.players.findIndex(p=>p.bot);if(b>=0){st.players[b]=mk(x.pid,name,look,hat);changed()}return} // un pote en retard remplace un ordi
    if(st.players.length>=4){const b=st.players.findIndex(p=>p.bot);if(b<0)return push();st.players.splice(b,1)}
    st.players.push(mk(x.pid,name,look,hat));snd.win();changed()},
  order(x){if(!isHost()||!LIVE())return;const i=st.players.findIndex(p=>p.id===x.pid);if(st.stage==='casse'){if(i>=0&&ordreB(st.b,i,x.a))push();return}if(i>=0&&x.a){if(isInt(x.n,0,1e12))(st.ack=st.ack||{})[x.pid]=x.n;order(st.g,i,x.a);push()}},
  emote(x){const i=st?st.players.findIndex(p=>p.id===x.pid):-1;if(i>=0&&EMO.includes(x.e))emote(x.e,st.players[i].name)},
  link(){if(mode==='net')render()},hello2(){beat();if(isHost())push()}};
function changed(){colors(st.players);push();render()}
function launch(){st.players=st.players.slice(0,4);st.g=newGame(st.players.length);st.stage='jeu';lastFx=0;fxs=[];bots=[];changed()}
/* La Traque se joue avec le même groupe : tout le monde y part ensemble, puis revient ici */
const sess=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
let leaving=false;
function launchTraque(){st.stage='traque';st.ext=uid();delete st.g;changed()}
function goTraque(){
  if(leaving)return;leaving=true;const h=isHost(),room=Net.room+st.ext;
  sess('salon',{id:st.ext,room,...(h?{players:st.players.map(p=>({id:p.id,name:p.name,look:p.cl+10*p.hat,bot:!!p.bot}))}:{})});
  page('mid',box('card c',box('duo',face(prof,110,1)),el('h2','','La Traque commence…')));snd.siren();
  if(h){push();setTimeout(push,250)}setTimeout(()=>{location.href='traque/'},h?700:350);
}
function backFromTraque(){ // premier hôte de retour : on rouvre le salon et on compte la victoire
  const r=sess('resultat');if(r&&r.id===st.ext&&Array.isArray(r.win))st.players.forEach(p=>{if(r.win.includes(p.id))p.wins++});
  st.stage='salon';delete st.ext;changed()}
function act(a){if(st.stage!=='jeu')return;
  if(isHost()){if(order(st.g,me,a)){push();return true}return false}
  if(!order(st.g,me,a))return false;const n=++ordN;Net.send('a',{pid:prof.pid,id:uid(),a,n},false,1);pend.push({a,n,t:performance.now()});return true} // appliqué tout de suite ici, confirmé ensuite par l'hôte
setInterval(()=>{const now=Date.now(),gap=now-lastTick;lastTick=now;if(mode!=='net')return;
  if(leaving)return;if(gap>3500){Net.wake();beat();return}
  if(now%2000<250)beat();
  if(!st){if(Net.online&&now-joinAt>7000)render();return}
  if(isHost()&&now>sendAt)push();
  if(!isHost()&&Net.online&&now-Net.last>(LIVE()?4500:11000)){const k=st.players.filter(p=>!p.bot&&p.id!==st.host&&(p.id===prof.pid||now-(Net.seen[p.id]||0)<6000)).findIndex(p=>p.id===prof.pid);if(k>=0&&now-Net.last>(LIVE()?4500:11000)+k*2500){st.host=prof.pid;st.ep++;changed()}}
},250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='net'){Net.wake();beat()}});
/* salon, fin */
function render(){
  if(!mode)return;
  if(st&&st.stage==='casse'){me=st.players.findIndex(p=>p.id===prof.pid);if(me<0)return page('mid',box('card c',el('h2','','Braquage en cours'),el('p','','Tu entres au prochain, dans 2 ou 3 minutes.'),btn('Quitter','',quit)));if(screen==='cassefin'){if(st.b.ph==='fin')return;C=null;screen=''}if(screen!=='casse'||!C||!C.root.isConnected)casseUI();return casseHud()}
  if(st&&st.stage==='traque'){if(sess('fait')!==st.ext&&st.players.some(p=>p.id===prof.pid))return goTraque();if(isHost())return backFromTraque();return waitBack()}
  if(!st||st.stage==='salon')return lobby();
  me=st.players.findIndex(p=>p.id===prof.pid);
  if(st.stage==='fin')return over();
  if(me<0)return page('mid',box('card c',el('h2','','Partie en cours'),el('p','','Tu entres dès la prochaine, dans moins de 3 minutes.'),btn('Quitter','',quit)));
  if(screen!=='jeu')arena();hud();
}
const waitBack=()=>page('mid',box('card c',box('duo',face(prof,96,1)),el('h2','','Le groupe revient de La Traque'),el('p','mute','Le salon rouvre dès que l\'hôte est de retour, ou dans une dizaine de secondes.'),btn('Quitter','small',quit)));
function lobby(){
  const inn=st&&st.players.some(p=>p.id===prof.pid),lost=!st&&Net.online&&Date.now()-joinAt>7000;
  const kids=[el('p','lead',inn&&isHost()?'Donne ce code à tes potes':'Groupe'),el('div','code',Net.room)];
  if(!inn)kids.push(box('card c',box('duo',face(prof,96,1)),el('h2','',!Net.online?'Connexion…':lost?'Personne ici pour le moment':'Recherche du groupe…'),el('p','mute',lost?'Ton pote doit avoir le jeu ouvert sur ce groupe.':'Un instant.'),lost?btn('Ouvrir ce groupe moi-même','go',()=>{const r=Net.room;st={v:1,ep:1,sq:1,host:prof.pid,stage:'salon',players:[mk(prof.pid,prof.name,prof.look,prof.hat)]};changed()}):null));
  else{const n=st.players.length,top=Math.max(...st.players.map(p=>p.wins));
    kids.push(box('card',...st.players.map((p,i)=>{const r=box('pl',face(p,52),el('b','',p.name),p.bot?el('span','tag','ordi'):null,p.wins?el('span','tag',(p.wins===top?'★ ':'')+p.wins+(p.wins>1?' victoires':' victoire')):null);if(p.bot&&isHost()){const b=btn('Retirer','small',()=>{st.players.splice(i,1);changed()});b.style.width='auto';r.append(b)}return r}),
      isHost()&&n<4?btn('Ajouter un ordi','small',()=>{addBot();changed()}):null));
    if(isHost()){if(n<2)kids.push(el('p','lead','Il faut être au moins 2 pour lancer un jeu.'));else kids.push(el('h2','lead','Choisis le jeu'),game('Territoires','Guerre de gangs en direct. 3 minutes, tout le monde joue en même temps.',TH.terr,launch),game('La Traque','Voleurs contre policiers. Butins, leurres et pièges, avec un chrono de 30 secondes.',TH.traque,launchTraque),game('Braquage','Tous ensemble. Parlez-vous vite, évitez les gardes, puis partagez… ou trahissez.',TH.casse,()=>choixCible(launchCasse,render)))}else kids.push(el('p','lead',(st.players.find(p=>p.id===st.host)||{name:'L\'hôte'}).name+' choisit le jeu'))}
  kids.push(el('p','lead',Net.online?'':'Connexion au relais…'),btn('Quitter','small',quit));page('',...kids);
}
function over(){
  const G=st.g,R=ranking(G),w=st.players[R[0]];
  page('mid',el('p','lead','Fin de la guerre'),box('card',box('duo',face(w,150,1)),el('h1','c',(R[0]===me?'Tu contrôles':w.name+' contrôle')+' Besançon\u00a0!'),...R.map((i,k)=>{const p=st.players[i],d=el('span','tag',count(G,i)+(count(G,i)>1?' quartiers':' quartier'));d.style.cssText=`background:${p.c};color:#fff`;return box('pl',el('b','',(k+1)+'. '+p.name),el('span','mute',G.taken[i]+(G.taken[i]>1?' prises':' prise')),d)})),
    isHost()?btn('Revanche','go',launch):el('p','lead',(st.players.find(p=>p.id===st.host)||{name:'L\'hôte'}).name+' peut relancer'),mode==='net'&&isHost()?btn('Retour au groupe','',()=>{st.stage='salon';delete st.g;changed()}):null,btn(mode==='net'?'Quitter':'Accueil','small',quit));
}
/* écran de jeu */
const PW={renfort:['Renforts','<circle cx="13" cy="11" r="6" fill="#ffd3ad"/><path d="M3 31q0-12 10-12t10 12z" fill="#1fa971"/><path d="M28 6v12M22 12h12"/>','Touche un de tes quartiers : +12 hommes'],piege:['Piège','<circle cx="17" cy="22" r="11" fill="#4a4566"/><path d="M24 13l4-5M28 8l5-2M28 8l4 4" stroke="#ff6a4d"/><path d="M11 20q2-5 6-5" stroke="#fff"/>','Touche un de tes quartiers : la prochaine attaque perd la moitié'],police:['Police','<rect x="3" y="16" width="30" height="11" rx="3" fill="#fff"/><path d="M8 16l4-7h11l5 7z" fill="#7ec8ff"/><rect x="14" y="4" width="8" height="5" fill="#e8455f"/><circle cx="10" cy="28" r="4" fill="#1b1530"/><circle cx="26" cy="28" r="4" fill="#1b1530"/>','Touche un quartier ennemi : rafle dans 4 secondes']};
function arena(){
  screen='jeu';aim=sel=drag=null;all=false;lastFx=st.g.fid>4?st.g.fid:0;pend=[];
  const time=el('div','time'),bar=box('bar'),names=box('names'),tip=el('div','tip'),dock=box('dock'),x=el('button','x','✕',()=>{const c=box('page mid',box('card c',el('h2','','Quitter la partie ?'),btn('Quitter','go',quit),btn('Continuer','',()=>c.remove())));$.append(c)});x.setAttribute('aria-label','Quitter');
  const pw={};const P=box('pw',...Object.keys(PW).map(k=>{const b=el('button');const f=el('div','f');b.append(f);const s=el('div');s.innerHTML=`<svg viewBox="0 0 36 36" fill="none" stroke="#1b1530" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${PW[k][1]}</svg>`;b.append(s.firstChild,el('span','',PW[k][0]));b.onclick=()=>{if(st.g.gauge[me]<GAUGE){snd.no();return}snd.tap();aim=aim===k?null:k;sel=null;hud()};pw[k]={b,f};return b}));
  const half=el('button','half','Moitié',()=>{all=!all;half.textContent=all?'Tous':'Moitié';snd.tap();hud()});P.append(half);
  dock.append(tip,P);const em=mode==='net'?box('emos',...EMO.map(e=>el('button','',e,()=>{Net.send('e',{pid:prof.pid,id:uid(),e},false,1);emote(e,'Toi')}))):null;if(em)dock.append(em);
  $.replaceChildren(box('hud',box('t',time,bar,x),names),dock);H={hud:$.firstChild,dock,time,bar,names,tip,pw,half,cd:null};
  names.replaceChildren(...st.players.map((p,i)=>{const s=el('span','',i===me?'Toi':p.name);s.style.background=p.c;return s}));H.nk=st.players.map(p=>p.name).join();
  bar.replaceChildren(...st.players.map(p=>{const i=el('i');i.style.background=p.c;return i}),el('i'));
}
function hud(){
  if(!H||!st.g)return;const G=st.g,left=Math.max(0,Math.ceil(DUR-Math.max(0,G.t))),s=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(H.time.textContent!==s){H.time.textContent=s;H.time.classList.toggle('hot',left<=RUSH);if(left<=5&&left)snd.tick();if(left===RUSH)news('Dernières 30 secondes','Tout va deux fois plus vite !','#ff6a4d')}
  if(H.nk!==st.players.map(p=>p.name).join())return arena();
  st.players.forEach((p,i)=>{const n=count(G,i),e=H.bar.children[i];e.style.flexGrow=n;e.textContent=n||''});H.bar.lastChild.style.flexGrow=G.own.filter(o=>o<0).length;
  const v=G.gauge[me]/GAUGE;for(const k in H.pw){const {b,f}=H.pw[k];f.style.height=v*100+'%';b.className=aim===k?'on':v>=1?'rdy':'no'}
  const dead=!count(G,me)&&G.t>0;
  H.tip.textContent=dead?'Ton gang se reforme…':aim?PW[aim][2]:G.t<0?'Tu es en '+['rouge','violet','vert','orange','rose','turquoise'][st.players[me].cl]:sel!=null?'Touche un quartier voisin':prof.tuto<2?'Glisse d\'un de tes quartiers vers un voisin':v>=1?'Un coup fourré est prêt !':all?'Tu envoies tout le monde':'Tu envoies la moitié';
  const c=G.t<0?String(Math.min(3,Math.ceil(-G.t))):'';if((H.cdv||'')!==c){H.cdv=c;H.cd&&H.cd.remove();H.cd=null;if(c){H.cd=box('cd');H.cd.textContent=c;$.append(H.cd);snd.tick()}else snd.end()}
}
let newsEl;function news(t,p,c){newsEl&&newsEl.remove();const n=newsEl=box('news',el('h2','',t),p?el('p','',p):null);if(c)n.style.background=c;$.append(n);setTimeout(()=>n.remove(),1900)}
const EMO=['😂','😱','😏','🤝','🔥','🐢'];
function emote(e,who){const d=el('div','emo',e);d.append(el('small','',who));d.style.left=12+Math.random()*60+'%';$.append(d);tone(700,.12,0,'sine',.1,1100);setTimeout(()=>d.remove(),2000)}
/* événements visuels */
const add=(ms,f)=>fxs.push({t0:performance.now(),ms,f}),XY=n=>[N[n][1],N[n][2]];
function effects(G){for(const f of G.fx){if(f.id<=lastFx)continue;lastFx=f.id;const p=XY(f.n),mine=f.o===me,nm=f.o>=0&&st.players[f.o]?st.players[f.o].name:'',c=f.o>=0&&st.players[f.o]?st.players[f.o].c:'#fff',pl=N[f.n][0];
  if(f.t==='pris'){add(600,(x,q)=>{ping(x,...p,12+q*42,c,1-q);puff(x,...p,q,c,7)});mine?snd.win():f.v===me&&snd.lose();if(f.v===me){add(700,(x,q)=>{x.globalAlpha=1-q;x.font='15px Lilita';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#1b1530';x.lineWidth=4;x.strokeText('Perdu !',p[0],p[1]-26-q*16);x.fillText('Perdu !',p[0],p[1]-26-q*16)})}}
  if(f.t==='choc'){add(450,(x,q)=>puff(x,...p,q,'#fff',6));mine&&snd.lose()}
  if(f.t==='boum'){snd.boom();add(700,(x,q)=>{lampGlow(x,...p,60,'255,150,40',1-q);puff(x,...p,q,'#ff9a3c',14)});if(mine)news('Piégé !','Tu perds la moitié de ta bande à '+pl+'.','#e8455f')}
  if(f.t==='renfort'){mine&&snd.cash();add(800,(x,q)=>{x.globalAlpha=1-q;x.font='18px Lilita';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#1b1530';x.lineWidth=4;x.strokeText('+12',p[0],p[1]-24-q*22);x.fillText('+12',p[0],p[1]-24-q*22)})}
  if(f.t==='piege'&&mine){snd.tap();add(500,(x,q)=>ping(x,...p,34*(1-q)+10,'#fff',1-q))}
  if(f.t==='sirene'){snd.siren();if(G.own[f.n]===me)news('Police à '+pl+' !','Vide le quartier avant la rafle.','#2d5bd0');else if(mine)news('Police appelée','Rafle à '+pl+' dans 4 secondes.','#2d5bd0')}
  if(f.t==='rafle'){snd.boom();add(900,(x,q)=>{lampGlow(x,...p,70,Math.sin(q*40)>0?'255,50,70':'70,130,255',1-q);puff(x,...p,q,'#dfe4f2',10)})}
  if(f.t==='largage'){snd.cash();news('Caisse d\'argent !','Le premier à prendre '+pl+' gagne 15 hommes.','#1fa971')}
  if(f.t==='caisse'){mine&&snd.cash();add(900,(x,q)=>{for(let i=0;i<8;i++)coin2(x,p[0]+Math.cos(i*.8)*44*q,p[1]-14+Math.sin(i*.8)*32*q+q*q*20,1-q)});if(mine)news('+15 hommes','La caisse est à toi !','#1fa971')}
  if(f.t==='retour'&&mine){snd.end();news('Ton gang est de retour','À '+pl+', avec un coup fourré prêt.',c)}}}
const coin2=(c,x,y,a)=>{c.globalAlpha=Math.max(0,a);c.fillStyle='#ffc93c';c.strokeStyle='#5d3a05';c.lineWidth=1.2;c.beginPath();c.arc(x,y,5,0,7);c.fill();c.stroke();c.globalAlpha=1};
/* zones de couleur : chaque point de la carte appartient au quartier le plus proche */
const [ZX,ZY,ZW,ZH]=(([x,y,w,h])=>[x-60,y-60,w+120,h+120])(FIT[1]),ZS=.75,zc=document.createElement('canvas');zc.width=ZW*ZS;zc.height=ZH*ZS;
const zn=new Int16Array(zc.width*zc.height).fill(-1),ze=new Float32Array(zn.length),zq=new Int16Array(zn.length);
for(let j=0,k=0;j<zc.height;j++)for(let i=0;i<zc.width;i++,k++){const x=ZX+i/ZS,y=ZY+j/ZS;let a=1e9,b=1e9,o=-1,q=-1;for(const n of M.ids){const d=Math.hypot(x-N[n][1],y-N[n][2]);if(d<a){b=a;q=o;a=d;o=n}else if(d<b){b=d;q=n}}if(a<92){zn[k]=o;zq[k]=q;ze[k]=Math.min(b-a,(92-a)*2)}}
let zkey='';function zones(G){const key=G.own.join()+st.players.map(p=>p.cl).join();if(key===zkey)return;zkey=key;const c=zc.getContext('2d'),im=c.createImageData(zc.width,zc.height),D=im.data,rgb=st.players.map(p=>[1,3,5].map(i=>parseInt(p.c.slice(i,i+2),16)));
  for(let k=0;k<zn.length;k++){const n=zn[k];if(n<0)continue;const o=G.own[n],edge=ze[k]<3&&(ze[k]>=0)&&(zq[k]<0||G.own[zq[k]]!==o),z=k*4;if(edge&&(o>=0||zq[k]>=0&&G.own[zq[k]]>=0)){D[z]=D[z+1]=D[z+2]=255;D[z+3]=225}else if(o>=0){D[z]=rgb[o][0];D[z+1]=rgb[o][1];D[z+2]=rgb[o][2];D[z+3]=ze[k]<8?165:122}}
  c.putImageData(im,0,0)}
/* caméra et doigt */
let W=0,HH=0,dpr=1,Z=1,OX=0,OY=0;function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;HH=innerHeight;cv.width=W*dpr;cv.height=HH*dpr}addEventListener('resize',size);size();
const scr=n=>[N[n][1]*Z+OX,N[n][2]*Z+OY],wld=(x,y)=>[(x-OX)/Z,(y-OY)/Z];
const nearest=(x,y,ok,r)=>{let b=null,bd=r;for(const n of M.ids){if(!ok(n))continue;const [X,Y]=scr(n),d=Math.hypot(X-x,Y-y);if(d<bd){bd=d;b=n}}return b};
const playing=()=>screen==='jeu'&&st&&st.stage==='jeu'&&st.g.t>=0&&me>=0;
const send=(a,b)=>{if(act({k:'go',a,b,all})){snd.go();if(prof.tuto<2){prof.tuto++;saveProf()}}else snd.no()};
cv.addEventListener('pointerdown',e=>{if(!playing())return;const x=e.clientX,y=e.clientY,G=st.g;
  if(aim){const mine=aim!=='police',n=nearest(x,y,n=>mine?G.own[n]===me:G.own[n]>=0&&G.own[n]!==me,48);if(n!=null){act({k:aim,n});aim=null;hud()}else snd.no();return}
  if(sel!=null){const b=nearest(x,y,n=>n!==sel&&route(G,me,sel,n),36);if(b!=null&&G.own[sel]===me){const own=nearest(x,y,()=>true,36);if(own===b){send(sel,b);sel=null;return hud()}}}
  const a=nearest(x,y,n=>G.own[n]===me,46);if(a==null){sel=null;return hud()}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}drag={id:e.pointerId,a,x,y,x0:x,y0:y,b:null};snd.tap()});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;drag.x=e.clientX;drag.y=e.clientY;const G=st&&st.g;if(!playing()||G.own[drag.a]!==me){drag=null;return}const b=nearest(drag.x,drag.y,n=>n!==drag.a&&route(G,me,drag.a,n),46);if(b!==drag.b){drag.b=b;if(b!=null)tone(620,.03,0,'sine',.05)}});
const up=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(e.type==='pointercancel'||!playing())return;if(d.b!=null&&Math.hypot(d.x-d.x0,d.y-d.y0)>14)send(d.a,d.b);else if(Math.hypot(d.x-d.x0,d.y-d.y0)<=14)sel=sel===d.a?null:d.a;else snd.no();hud()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);addEventListener('gesturestart',e=>e.preventDefault());
/* boucle */
let tp=performance.now(),hudAt=0;
function loop(now){
  requestAnimationFrame(loop);const real=(now-tp)/1000,dt=Math.min(.1,real),t=now/1000;tp=now;
  for(let i=live.length;i--;){const o=live[i];if(!o.k.isConnected){if(o.on||now-(o.b=o.b||now)>4000)live.splice(i,1)}else{o.on=1;o.go(t)}}
  if(st&&st.stage==='jeu'&&st.g){const G=st.g,h=isHost();
    let left=Math.min(real,1.5);while(left>0){const s=Math.min(.05,left);step(G,s,h);left-=s}
    if(h){st.players.forEach((p,i)=>{const away=mode==='net'&&!p.bot&&p.id!==prof.pid&&Date.now()-(Net.seen[p.id]||0)>7000;if(!p.bot&&!away||G.t<1)return;if(G.t>(bots[i]||0)){bots[i]=G.t+1.5+Math.random()*1.5;const o=bot(G,i);if(o&&order(G,i,o))push()}});
      if(G.fid!==loop.f){loop.f=G.fid;push()}
      if(G.t>=DUR){st.players[ranking(G)[0]].wins++;st.stage='fin';snd.end();changed()}}
    if(st.stage==='jeu'&&H){effects(G);if(now>hudAt){hudAt=now+150;hud()}}}
  if(st&&st.stage==='casse'&&st.b&&screen==='casse')casseTick(real,isHost());
  scene(t,now);
}
function scene(t,now){
  if(screen==='casse'&&st&&st.b&&C){if(st.b.ph==='fuite')route2(cx,t,st.b);return}
  const c=cx,B=city(1),[bx,by,bw,bh]=B.b,G=st&&st.g&&screen==='jeu'?st.g:null,F=FIT[1];
  if(H){const top=H.hud.offsetHeight-8,h=Math.max(150,HH-top-H.dock.offsetHeight-4);Z=Math.min(W/(F[2]-14),h/(F[3]-10));OX=W/2-(F[0]+F[2]/2)*Z;OY=top+h/2-(F[1]+F[3]/2)*Z}
  else{Z=Math.max(W/380,HH/600);OX=W/2-(540+Math.sin(t/9)*70)*Z;OY=HH/2-(800+Math.cos(t/11)*60)*Z}
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#5d3a5c';c.fillRect(0,0,W,HH);c.translate(OX,OY);c.scale(Z,Z);c.drawImage(B.bg,bx,by,bw,bh);
  c.save();curve(c,RIVER);c.setLineDash([7,26]);c.lineDashOffset=-t*9;c.strokeStyle='rgba(255,240,220,.55)';c.lineWidth=1.5;c.stroke();c.restore();
  c.globalCompositeOperation='multiply';c.fillStyle=G?'#ffd9c2':'#e59aa0';c.fillRect(bx,by,bw,bh);c.globalCompositeOperation='lighter';c.globalAlpha=G?.25:.6;c.drawImage(B.li,bx,by,bw,bh);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(!G)return;zones(G);c.drawImage(zc,ZX,ZY,ZW,ZH);
  const src=drag?drag.a:sel,ink=COL.ink,z=Math.max(.8,Math.min(1.2,.95/Z));
  if(src!=null&&G.own[src]===me)for(const n of M.ids)if(n!==src&&G.own[n]!==me&&route(G,me,src,n)){const q=(t*1.3)%1;c.globalAlpha=1-q;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(...XY(n),13+q*13,0,7);c.stroke();c.globalAlpha=1}
  if(aim)for(const n of M.ids)if(aim==='police'?G.own[n]>=0&&G.own[n]!==me:G.own[n]===me){c.strokeStyle='#ffc93c';c.lineWidth=4;c.beginPath();c.arc(...XY(n),17+Math.sin(t*7)*2,0,7);c.stroke()}
  if(drag&&G.own[drag.a]===me){const A=XY(drag.a),E=drag.b!=null?XY(drag.b):wld(drag.x,drag.y),p=drag.b!=null?route(G,me,drag.a,drag.b).map(XY):[A,E];c.lineCap=c.lineJoin='round';line(c,p);c.strokeStyle=ink;c.lineWidth=9;c.stroke();c.strokeStyle=drag.b!=null?'#fff':'rgba(255,255,255,.55)';c.lineWidth=5;c.stroke();if(drag.b!=null){c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(...E,20,0,7);c.fill()}}
  // quartiers
  const boss=st.players.map((_,i)=>M.ids.filter(n=>G.own[n]===i).sort((a,b)=>G.n[b]-G.n[a])[0]);loop.boss=loop.boss||[];boss.forEach((b,i)=>{const o=loop.boss[i];if(o==null||G.own[o]!==i||b!=null&&G.n[b]>G.n[o]*1.5)loop.boss[i]=b});
  c.textAlign='center';c.lineJoin='round';
  for(const n of [...M.ids].sort((a,b)=>N[a][2]-N[b][2])){const [x,y]=XY(n),o=G.own[n],C=o<0?'#8d8398':col(o),R=(11+Math.min(5,G.n[n]/9))*z,raid=G.raid.find(r=>r.n===n);
    if(raid){lampGlow(c,x,y,44,Math.sin(t*14)>0?'255,50,70':'70,130,255',.95)}
    const bi=loop.boss.indexOf(n);if(bi>=0&&o===bi&&st.players[bi]){c.save();c.translate(x-15*z,y+3);c.scale(.62,.62);hero(c,'V',st.players[bi].cl,t,0,{hat:st.players[bi].hat});c.restore()}
    if(FORTS.includes(n)){c.fillStyle='#e6ebf5';c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(x-R-4,y-R-1);c.lineTo(x,y-R-6);c.lineTo(x+R+4,y-R-1);c.lineTo(x+R+2,y+4);c.quadraticCurveTo(x+R-2,y+R+3,x,y+R+7);c.quadraticCurveTo(x-R+2,y+R+3,x-R-2,y+4);c.closePath();c.fill();c.stroke()}
    c.fillStyle=C;c.strokeStyle=ink;c.lineWidth=2.2;c.beginPath();c.arc(x,y,R,0,7);c.fill();c.stroke();if(sel===n||drag&&drag.a===n){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,R+3,0,7);c.stroke()}
    if(G.rich.includes(n)){c.fillStyle='#ffc93c';c.strokeStyle='#5d3a05';c.lineWidth=1.4;c.beginPath();c.arc(x+R*.85,y-R*.85,6.5,0,7);c.fill();c.stroke();c.fillStyle='#4d2f02';c.font='9px Lilita';c.fillText('€',x+R*.85,y-R*.85+3.2)}
    if(G.trap[n]&&o===me){c.fillStyle=ink;c.beginPath();c.arc(x-R*.85,y+R*.8,5.5,0,7);c.fill();c.strokeStyle='#ff9a3c';c.lineWidth=2;c.beginPath();c.moveTo(x-R*.85+3,y+R*.8-4);c.lineTo(x-R*.85+6,y+R*.8-8);c.stroke()}
    c.fillStyle='#fff';c.font=`${15*z}px Lilita`;c.fillText(Math.floor(G.n[n]),x,y+5.2*z);
    c.font=`800 ${9.5*z}px Nunito`;c.strokeStyle='rgba(27,21,48,.9)';c.lineWidth=3;const ly=y+R+(FORTS.includes(n)?16:10)*z;c.strokeText(N[n][0],x,ly);c.fillText(N[n][0],x,ly);
    if(raid){const s=Math.max(0,Math.ceil(raid.t-G.t));c.font='16px Lilita';c.strokeStyle=ink;c.lineWidth=4;c.strokeText('Police '+s,x,y-R-8);c.fillText('Police '+s,x,y-R-8)}
    if(G.crate===n){const Y=y-R-13+Math.sin(t*5)*3;c.save();c.translate(x,Y);lampGlow(c,0,0,30,'120,255,160',.8);c.fillStyle='#1fa971';c.strokeStyle=ink;c.lineWidth=2;rr(c,-12,-9,24,17,4);c.fill();c.stroke();c.fillStyle='#fff';c.font='13px Lilita';c.fillText('€',0,4.5);c.restore()}}
  // bandes en marche
  for(const q of G.grp){let d=q.d,i=0;while(i<q.p.length-2&&d>len(q.p[i],q.p[i+1])){d-=len(q.p[i],q.p[i+1]);i++}const A=XY(q.p[i]),E=XY(q.p[i+1]),L=len(q.p[i],q.p[i+1]),k=Math.min(1,d/L),x=A[0]+(E[0]-A[0])*k,y=A[1]+(E[1]-A[1])*k,f=E[0]<A[0]?-1:1,m=Math.min(5,1+Math.floor(q.n/4)),p=st.players[q.o];if(!p)continue;
    for(let j=m;j--;){c.save();c.translate(x-(E[0]-A[0])/L*j*7+(j%2?4:-3),y-(E[1]-A[1])/L*j*7+(j%2?4:-2));c.scale(.42*f,.42);hero(c,'V',p.cl,t+j*.13,1,{hat:p.hat});c.restore()}
    c.font='13px Lilita';c.fillStyle='#fff';c.strokeStyle=ink;c.lineWidth=3.5;c.strokeText(Math.floor(q.n),x,y-25);c.fillText(Math.floor(q.n),x,y-25)}
  fxs=fxs.filter(o=>{const q=(now-o.t0)/o.ms;if(q>=1)return false;c.save();o.f(c,Math.max(0,q));c.restore();return true});
  if(prof.tuto<2&&G.t>0&&!drag){const a=loop.boss[me];if(a!=null&&G.own[a]===me){const b=M.adj[a].filter(n=>G.own[n]!==me).sort((x,y)=>G.n[x]-G.n[y])[0];if(b!=null){const q=(t*.6)%1,A=XY(a),E=XY(b),k=Math.min(1,q*1.4),x=A[0]+(E[0]-A[0])*k,y=A[1]+(E[1]-A[1])*k;c.globalAlpha=q>.8?(1-q)*5:1;line(c,[A,[x,y]]);c.strokeStyle='#fff';c.lineWidth=5;c.setLineDash([2,9]);c.lineCap='round';c.stroke();c.setLineDash([]);c.font='26px serif';c.fillStyle='#000';c.fillText('👆',x+3,y+26);c.globalAlpha=1}}}
}
Promise.all([document.fonts.load('20px Lilita'),document.fonts.load('800 12px Nunito')]).catch(()=>{});
requestAnimationFrame(loop);
addEventListener('load',()=>{
if(sess('retour')&&prof.room&&prof.name){sess('retour',null);join(prof.room)}else home()});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
