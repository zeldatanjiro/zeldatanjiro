const app=document.getElementById('app');
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
let mode=null,me=1,S=null,clis=[],room='',online=false,arm=null,shown='',G=null,prev=null,introShown='';
function store(k,v,s=localStorage){try{if(v===undefined)return JSON.parse(s.getItem(k));s.setItem(k,JSON.stringify(v))}catch(e){return null}}
const profile=Object.assign({name:'',look:0,name2:'',look2:1},store('traque-profil')||{});
const cleanName=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);

/* ---------- DOM ---------- */
function el(tag,cls,text,fn){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(fn)e.onclick=fn;return e}
const box=(cls,...c)=>{const e=el('div',cls);e.append(...c.filter(Boolean));return e};
const html=(cls,h)=>{const e=el('div',cls);e.innerHTML=h;return e};
const btn=(t,fn,cls,off)=>{const b=el('button',cls,t,()=>{SND.tap();fn()});b.disabled=!!off;return b};
function screen(...c){G=null;prev=null;const s=box('screen scroll',...c);app.replaceChildren(s);return s}

/* ---------- réseau ---------- */
const topic=()=>'latraque-mb/v3/'+room;
const pub=c=>{if(c.connected&&S)c.publish(topic(),JSON.stringify(S),{qos:1,retain:true})};
const myName=()=>profile.name;
const hello=()=>clis.forEach(c=>{if(c.connected)c.publish(topic()+'/hello',JSON.stringify({p:me,name:myName(),look:profile.look}))});
const emote=e=>{const m={p:me,e,id:Math.random()};clis.forEach(c=>{if(c.connected)c.publish(topic()+'/emo',JSON.stringify(m))})};
const newer=(a,b)=>!b||a.rev>b.rev||(a.rev===b.rev&&a.at>b.at);
const ints=(a,max=99999)=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=max);
const valid=x=>x&&x.g===3&&ints(x.loot,24)&&x.loot.every(i=>LOOT[i])&&ints(x.bar,24)&&ints(x.bel,24)&&ints(x.scores)&&ints(x.looks,3)&&Array.isArray(x.names)&&x.names.every(n=>typeof n==='string')&&['flee','hunt','end','over'].includes(x.phase)&&ints([x.h,x.f],24)&&ints([x.rev,x.turn,x.round,x.total,x.got,x.metro,x.smoke,x.decoy,x.barr,x.drone,x.sprint,x.steps,x.tramN,x.barN,x.smokeN])&&(x.fugi===1||x.fugi===2)&&typeof x.ev==='string'&&typeof x.res==='string';
function disconnect(){const o=clis;clis=[];o.forEach(c=>c.end(true));online=false}
function connect(){
  disconnect();let lastEmo=0;
  clis=BROKERS.map(url=>{
    const c=mqtt.connect(url,{reconnectPeriod:2000,connectTimeout:8000});
    const state=()=>{const o=clis.some(k=>k.connected);if(o!==online){online=o;if(mode)render()}};
    c.on('connect',()=>{c.subscribe([topic(),topic()+'/hello',topic()+'/emo'],{qos:1},()=>{pub(c);hello()});state()});
    c.on('close',()=>{if(clis.includes(c))state()});c.on('error',()=>{});
    c.on('message',(t,p)=>{let x;try{x=JSON.parse(p)}catch(e){return}if(!x)return;
      if(t===topic()+'/emo'){if(x.p!==me&&x.id!==lastEmo&&EMOS.includes(x.e)){lastEmo=x.id;showEmo(x.e,x.p)}return}
      if(t===topic()+'/hello'){
        if(S&&me===1&&x.p===2){const n=cleanName(x.name),l=[0,1,2,3].includes(x.look)?x.look:1;
          if(n&&(S.names[1]!==n||S.looks[1]!==l)){S.names[1]=n;S.looks[1]=l;save()}else clis.forEach(pub)}
        else if(S)clis.forEach(pub);
        return}
      if(!valid(x))return;
      if(newer(x,S)){S=x;arm=null;store('traque3-'+room,S);clis.forEach(k=>{if(k!==c)pub(k)});render()}
      else if(newer(S,x))pub(c);
    });
    return c;
  });
}
setInterval(()=>{if(mode==='net'&&(!S||S.names[me-1]!==profile.name))hello()},2000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='net'){if(clis.some(c=>c.connected)){clis.forEach(c=>c.connected&&c.subscribe(topic(),{qos:1}));hello()}else connect()}});
function save(){S.rev++;S.at=Date.now();if(mode==='net'){store('traque3-'+room,S);clis.forEach(pub)}render()}
function quit(){disconnect();mode=null;S=null;try{sessionStorage.removeItem('traque3')}catch(e){}home()}

/* ---------- accueil ---------- */
function sceneSVG(){
  let o='<svg class="scene" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice"><rect width="400" height="190" fill="#0d1535"/><circle cx="330" cy="42" r="24" fill="#ffe9ad"/><circle cx="320" cy="36" r="20" fill="#0d1535" opacity=".35"/>';
  for(let i=0;i<40;i++)o+=`<circle class="twinkle" style="animation-delay:${i*.23%3}s" cx="${i*97%400}" cy="${i*43%90}" r="${i%3?1:1.6}" fill="#fff"/>`;
  o+='<path d="M0 120L60 108L100 96L118 70L150 66L158 80L175 72L205 76L215 100L280 112L400 98V190H0z" fill="#17224a"/>';
  [[0,110,40],[42,128,34],[80,104,30],[112,134,46],[160,116,28],[190,138,44],[236,108,34],[272,130,40],[314,118,30],[346,136,54]].forEach(([x,y,w],i)=>{o+=`<path d="M${x} 190V${y}l${w/2}-14l${w/2} 14V190z" fill="${i%2?'#1f2b5c':'#26336b'}"/>`;for(let j=0;j<6;j++)if((i+j)%3)o+=`<rect x="${x+6+(j%2)*(w-18)}" y="${y+6+(j>>1)*13}" width="6" height="8" fill="#ffc54d" opacity=".7"/>`});
  o+='<rect y="166" width="400" height="24" fill="#0a0f26"/>';
  return o+`<g class="runner"><g class="walk">${hero('f',profile.look)}</g></g><g class="chaser"><g class="walk">${hero('h',profile.look)}</g></g></svg>`;
}
function lookPicker(key){
  const w=box('');w.style.cssText='display:flex;flex-direction:column;gap:6px';
  const heroes=html('heroes','');
  const paint=()=>{heroes.innerHTML=portrait('f',profile[key],82)+portrait('h',profile[key],82);[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===profile[key]))};
  const dots=box('looks',...TINT.map((c,i)=>{const d=btn('',()=>{profile[key]=i;store('traque-profil',profile);paint()},'dot');d.style.background=c;d.setAttribute('aria-label','Style '+(i+1));return d}));
  w.append(heroes,dots);paint();return w;
}
function nameInput(key,ph){const i=el('input');i.placeholder=ph;i.maxLength=12;i.value=profile[key];i.autocomplete='off';i.oninput=()=>{profile[key]=cleanName(i.value);store('traque-profil',profile)};return i}
const need=i=>{if(cleanName(i.value))return true;i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');i.focus();return false};
let total=2;
function lengthPicker(){const w=box('row');const paint=()=>w.replaceChildren(...[[2,'⚡ Courte'],[4,'🔥 Normale'],[6,'👑 Longue']].map(([n,t])=>btn(t,()=>{total=n;paint()},total===n?'go':'')));paint();return w}
function home(){
  mode=null;
  const name=nameInput('name','Ton prénom'),code=el('input');code.placeholder='CODE';code.maxLength=5;code.autocapitalize='characters';
  screen(el('div','kicker','Besançon · une nuit'),el('h1','display title','LA TRAQUE'),html('',sceneSVG()),
    box('panel',name,lookPicker('look')),
    box('panel',lengthPicker(),btn('Créer une partie',()=>{if(need(name))start('net',1,Array.from({length:5},()=>pick([...'ABCDEFGHJKMNPQRSTUVWXYZ'])).join(''))},'go'),
      box('row',code,btn('Rejoindre',()=>{const c=code.value.trim().toUpperCase();if(!need(name))return;if(!/^[A-Z]{5}$/.test(c)){code.classList.add('shake');later(500,()=>code.classList.remove('shake'));return}start('net',2,c)}))),
    box('row',btn('📱 Sur un seul téléphone',()=>{if(need(name))local()}),btn('❓ Règles',rules)));
}
function local(){
  const a=nameInput('name','Joueur qui commence'),b=nameInput('name2','Ton pote');
  screen(el('h2','display title','DUEL'),box('panel',a,lookPicker('look')),box('panel',b,lookPicker('look2')),box('panel',lengthPicker(),btn('C\'est parti !',()=>{if(need(a)&&need(b))start('local',1)},'go')),btn('Retour',home));
}
function rules(){
  const card=(k,t,lines)=>box('panel',html('heroes',portrait(k,profile.look,90)),el('h2','display',t),...lines.map(l=>el('p','',l)));
  screen(el('h2','display title','RÈGLES'),card('f','LE FUGITIF',['Invisible. Il avance d\'un lieu par tour.','Il vole 2 butins (chaque vol déclenche l\'alarme), puis s\'évade par un 🚁.','🚊 2 trajets en tram, d\'un arrêt T à un autre.','💨 1 fumigène : pas de radar ce tour.','🎭 1 leurre : le radar ment de 2.']),
    card('h','LE CHASSEUR',['Il avance d\'un lieu, puis son radar donne la distance.','Les halos rouges montrent où le fugitif peut être.','⚡ 3 sprints · 🚧 2 barrages · 🛰 1 drone.','Il gagne en tombant sur le fugitif, ou au bout de 15 tours.']),
    el('p','mute','Points : fugitif 1 par butin, +3 s\'il s\'évade. Chasseur 4 s\'il attrape ou tient jusqu\'au jour. Les rôles changent à chaque manche.'),btn('Retour',home,'go'));
}
function start(m,player,code){
  mode=m;me=player;S=null;shown='';introShown='';arm=null;tone(440,.1);
  if(m==='local'){S=newRound(1,1,[0,0]);S.names=[profile.name,profile.name2];S.looks=[profile.look,profile.look2];S.total=total;return render()}
  if(!window.mqtt){mode=null;alert('Pas de connexion internet. Recharge la page.');return home()}
  room=code;store('traque3',{room,me},sessionStorage);
  S=store('traque3-'+room);if(S&&!valid(S))S=null;
  if(!S&&me===1){S=newRound(1,1,[0,0]);S.names=[profile.name,''];S.looks=[profile.look,1];S.total=total;S.rev=1;S.at=Date.now()}
  connect();render();
}
function lobby(){
  const key='lobby'+me+online+!!S;if(app.dataset.k===key&&app.querySelector('.code'))return;app.dataset.k=key;
  const share=btn('Copier le code',()=>{navigator.clipboard?.writeText(room).then(()=>share.textContent='Copié ✔',()=>{})},'go');
  screen(el('div','kicker',me===1?'Ton code de partie':'Partie rejointe'),el('div','display code',room),
    html('heroes',portrait('f',profile.look,140)),el('h2','display',me===1?'En attente de ton pote…':'Connexion à ton pote…'),html('radar',''),
    el('p','mute',!online?'Connexion aux relais…':me===1?'🟢 Connecté. Il tape ce code puis « Rejoindre ». Garde le jeu à l\'écran.':'🟢 Connecté. Ton pote doit garder le jeu à l\'écran. Vérifie le code.'),
    me===1?share:null,btn('Annuler',quit));
}

/* ---------- écran de jeu ---------- */
const EMOS=['😂','😱','😏','👋','🔥','🐢'];
function showEmo(e,p){const d=el('div','emo',e);d.style.left=15+Math.random()*55+'%';d.append(el('small','',S?.names[p-1]||''));app.append(d);tone(700,.12,0,'sine',.1,1100);later(2100,()=>d.remove())}
function baseMap(){
  let o='<defs><radialGradient id="bg" cx="50%" cy="55%" r="75%"><stop offset="0" stop-color="#1d2852"/><stop offset="1" stop-color="#080d1f"/></radialGradient><radialGradient id="halo"><stop offset="0" stop-color="#ff4d6d" stop-opacity=".9"/><stop offset="1" stop-color="#ff4d6d" stop-opacity="0"/></radialGradient></defs><rect x="-200" y="-200" width="800" height="920" fill="url(#bg)"/>';
  o+='<g fill="#153523"><ellipse cx="395" cy="120" rx="55" ry="85"/><ellipse cx="305" cy="455" rx="95" ry="60"/><ellipse cx="15" cy="430" rx="55" ry="95"/><ellipse cx="270" cy="140" rx="32" ry="20"/></g>';
  let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  for(let i=0;i<190;i++){const x=rnd()*390|0,y=rnd()*505|0,w=7+rnd()*9|0,h=7+rnd()*9|0,lit=rnd()<.12;
    o+=`<path d="M${x} ${y+h}V${y}l${w/2}-4l${w/2} 4v${h}z" fill="${rnd()<.3?'#4a3457':'#27346a'}" opacity=".62"/>`;if(lit)o+=`<rect class="twinkle" style="animation-delay:${(i%9)*.4}s" x="${x+2}" y="${y+2}" width="3" height="3" fill="#ffd166"/>`}
  for(const [x,y] of [[385,70],[398,130],[372,100],[20,400],[30,470],[355,440],[262,470],[390,190],[8,200]])o+=`<text x="${x}" y="${y}" font-size="15" text-anchor="middle" opacity=".75">🌲</text>`;
  const river='M460 232C360 238 318 225 302 190C270 150 190 165 130 185C75 200 72 250 78 305C86 372 120 392 175 390C235 385 265 405 325 385C352 376 345 330 325 330M175 390C135 410 130 480 60 560';
  o+=`<g fill="none" stroke-linecap="round"><path d="${river}" stroke="#0a3f6e" stroke-width="26"/><path d="${river}" stroke="#1781c2" stroke-width="16"/><path class="water" d="${river}" stroke="#a5e4ff" stroke-width="1.6" stroke-dasharray="4 13"/></g>`;
  o+='<path d="M258 408l14-8 6 9 12-10 12 10 10-7 9 18-24 27-30-6z" fill="#7a603c" stroke="#d9b36c" stroke-width="2"/><path d="M270 402v-6h6v5M298 399v-7h7v9" stroke="#d9b36c" fill="#7a603c"/>';
  for(const [a,b] of E){const [,x,y]=P[a],[,X,Y]=P[b],d=`M${x} ${y}L${X} ${Y}`;o+=`<path d="${d}" stroke="#05081a" stroke-width="9" stroke-linecap="round"/><path d="${d}" stroke="#56659e" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="#cdd8ff" stroke-width=".8" stroke-dasharray="3 6" opacity=".7"/>`}
  o+=`<path d="M${[0,4,10,15].map(i=>P[i][1]+' '+P[i][2]).join('L')}M${P[0][1]} ${P[0][2]}L${P[5][1]} ${P[5][2]}" fill="none" stroke="#3ee6a8" stroke-width="2.6" stroke-dasharray="7 5"/>`;
  [1,8,17,24,30,36,40].forEach((k,i)=>{const [a,b]=E[k],[,x,y]=P[a],[,X,Y]=P[b];o+=`<circle r="2.2" fill="${i%2?'#ffef9a':'#ff6b6b'}"><animateMotion dur="${3+i%4}s" begin="${i*.6}s" repeatCount="indefinite" path="M${x} ${y}L${X} ${Y}"/></circle>`});
  o+='<text x="14" y="24" fill="#fff" opacity=".45" font-size="12" font-weight="800" letter-spacing="4">BESANÇON</text><text x="86" y="300" fill="#d5f2ff" font-size="10" font-style="italic" transform="rotate(82 86 300)">le Doubs</text>';
  P.forEach(([n,x,y],i)=>{o+=`<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="#101735" stroke="${TRAM.includes(i)?'#3ee6a8':'#c3d0ff'}" stroke-width="2.4"/>`;
    if(TRAM.includes(i))o+=`<text x="${x}" y="${y+3.5}" font-size="10" font-weight="800" fill="#3ee6a8" text-anchor="middle">T</text>`});
  return o;
}
const labels=()=>P.map(([n,x,y])=>`<text x="${x}" y="${y+20}" font-size="9.5" font-weight="800" fill="#fff" stroke="#060a17" stroke-width="3" paint-order="stroke" text-anchor="middle">${n}</text>`).join('');
function build(){
  const hud=box('hud'),wrap=box('mapwrap'),say=box('say'),net=box('net'),dock=box('dock');
  wrap.innerHTML=`<svg class="map" viewBox="-8 -12 416 530"><g>${baseMap()}</g><g></g><g>${labels()}</g><g></g><g></g></svg>`;
  wrap.append(say,net);
  const svg=wrap.firstChild,[,under,,chars,fx]=[...svg.children].filter(n=>n.tagName==='g');
  svg.addEventListener('click',e=>{const n=e.target.getAttribute('data-n');if(n!=null)act(+n)});
  const root=box('screen',hud,wrap,dock);app.replaceChildren(root);
  G={root,hud,wrap,say,net,dock,svg,under,chars,fx,tok:{}};
}
function token(kind,look){
  let t=G.tok[kind];
  if(t&&t.look===look)return t;
  if(t)t.g.remove();
  const g=svgEl(G.chars,`<g class="who3">${hero(kind,look)}</g>`);g.style.pointerEvents='none';
  return G.tok[kind]={g,look,pos:null,flip:1};
}
function place(t,x,y){t.pos=[x,y];at(t.g,x,y+4,`scale(${.82*t.flip} .82)`)}
function moveTok(t,i,walk){
  const x=P[i][1],y=P[i][2];
  if(!t.pos||!walk){t.node=i;return place(t,x,y)}
  if(t.node===i)return;t.node=i;
  const [a,b]=t.pos;t.flip=x<a?-1:1;t.g.firstChild.classList.add('walk');SND.step();
  const id=t.anim=(t.anim||0)+1;
  tween(700,k=>{if(t.anim===id)place(t,a+(x-a)*k,b+(y-b)*k)},()=>{if(t.anim===id)t.g.firstChild.classList.remove('walk')});
}
function banner(text,cls=''){G.root.querySelectorAll('.banner').forEach(n=>n.remove());const b=box('banner display '+cls);b.textContent=text;G.root.append(b);later(1800,()=>b.remove())}

/* superposition */
function overlay(kids){const o=box('over',...kids);o.dataset.o=1;app.querySelectorAll('[data-o]').forEach(n=>n.remove());app.append(o);return o}
const closeOverlay=()=>app.querySelectorAll('[data-o]').forEach(n=>n.remove());
function versus(done){
  const f=S.fugi-1,h=1-f,side=(k,i,cls,role)=>{const d=box(cls,html('heroes',portrait(k,S.looks[i],150,'walk')),el('h2','display',S.names[i]),el('div','kicker',role));return d};
  const o=overlay([el('div','kicker','Manche '+S.round+' / '+S.total),side('f',f,'fromL','le fugitif'),el('div','display title pop','VS'),side('h',h,'fromR','le chasseur'),box('row',btn('Jouer',()=>{o.remove();done&&done()},'go'))]);
  o.dataset.vs=1;
}
function recap(){
  const caught=!S.res.startsWith('🚁'),w=caught?2-S.fugi:S.fugi-1,[a,b]=S.scores,final=S.phase==='over';
  const champ=a===b?-1:a>b?0:1;
  const kids=[el('div','kicker',final?'Fin de la nuit':'Manche '+S.round+' / '+S.total),
    html('heroes pop',final&&champ<0?portrait('f',S.looks[S.fugi-1],130)+portrait('h',S.looks[2-S.fugi],130):portrait((final?champ===S.fugi-1:!caught)?'f':'h',S.looks[final?champ:w],180,'walk')),
    el('h2','display pop',final?(champ<0?'Égalité parfaite !':S.names[champ]+' gagne !'):(S.res.startsWith('🌅')?S.names[w]+' tient la ville\u00a0!':caught?S.names[w]+' a coincé '+S.names[S.fugi-1]+'\u00a0!':S.names[w]+' s\'est évadé\u00a0!')),
    el('p','',S.res),
    box('panel pop',...[0,1].map(i=>{return box('score',el('h2','display',S.names[i]),el('h2','display',String(S.scores[i])))}))];
  if(!final)kids.push(box('row',btn('Manche suivante ➜',()=>{S=nextRound(S);shown='';save()},'go')));
  else kids.push(box('row',btn('Revanche 🔁',()=>{S=rematch(S);shown='';introShown='';save()},'go')));
  kids.push(box('row',btn('Voir la carte',closeOverlay),btn('Accueil',quit)));
  overlay(kids);confetti(app);SND.win();
}

function render(){
  if(!mode)return;
  if(mode==='net'&&(!S||!S.names[0]||!S.names[1]))return lobby();
  app.dataset.k='';
  if(!G||!app.contains(G.root)){build();prev=null}
  const playing=S.phase==='flee'||S.phase==='hunt',turnP=S.phase==='flee'?S.fugi:3-S.fugi;
  if(playing&&S.turn===1&&S.phase==='flee'&&introShown!==S.round+'-'+S.fugi){introShown=S.round+'-'+S.fugi;closeOverlay();prev=null;G.tok={};G.chars.replaceChildren();return draw(),versus(()=>render())}
  if(mode==='local'&&playing){
    const key=S.round+S.phase+S.turn;
    if(shown!==key){
      const k=S.phase==='flee'?'f':'h';
      G.tok.f&&(G.tok.f.g.style.display='none');
      if(app.querySelector('[data-o] .kicker')&&app.querySelector('[data-o] .title'))return;
      overlay([el('div','kicker','Passe le téléphone à'),el('h2','display title pop',S.names[turnP-1]),html('heroes pop',portrait(k,S.looks[turnP-1],190,'walk')),el('p','',k==='f'?'Tu es en fuite. Personne d\'autre ne regarde !':S.ev||'À toi de traquer.'),box('row',btn('C\'est moi',()=>{shown=key;closeOverlay();render()},'go'))]);
      return;
    }
  }
  const vs=app.querySelector('[data-vs]');
  if(playing&&!(vs&&S.turn===1&&S.phase==='flee'))closeOverlay();
  draw();
}
function draw(){
  const playing=S.phase==='flee'||S.phase==='hunt',turnP=S.phase==='flee'?S.fugi:3-S.fugi;
  const viewer=mode==='local'?turnP:me,isF=viewer===S.fugi,mine=playing&&viewer===turnP;
  if(!mine)arm=null;
  const fresh=!prev||prev.round!==S.round||prev.turn>S.turn;
  const p=fresh?null:prev;
  const can=!mine?[]:S.phase==='flee'?fleeMoves(S,arm==='tram'):arm==='bar'?ALL.filter(x=>DIST[S.h][x]<=2&&x!==S.h&&!S.bar.includes(x)&&!EXITS.includes(x)&&!S.loot.includes(x)):S.steps?ADJ[S.h].filter(x=>!S.bar.includes(x)):[];
  // décor mobile
  let o='';
  if(playing)for(const x of S.bel)o+=`<circle class="halo" cx="${P[x][1]}" cy="${P[x][2]}" r="${isF?21:28}" fill="url(#halo)" opacity="${isF?.55:1}"/>`;
  for(const x of EXITS){const on=S.got>=NEED;o+=`<g opacity="${on?1:.5}">${on?`<circle class="can" cx="${P[x][1]}" cy="${P[x][2]}" r="19" fill="#2fd18a55"/>`:''}<text class="${on?'float':''}" x="${P[x][1]+17}" y="${P[x][2]-7}" font-size="20" text-anchor="middle">🚁</text></g>`}
  for(const x of S.loot)o+=`<g class="float"><circle cx="${P[x][1]}" cy="${P[x][2]-25}" r="14" fill="#ffc54d" stroke="#7a4d00" stroke-width="2"/><text x="${P[x][1]}" y="${P[x][2]-19}" font-size="17" text-anchor="middle">${LOOT[x][0]}</text></g>`;
  for(const x of S.bar)o+=`<text x="${P[x][1]}" y="${P[x][2]+7}" font-size="24" text-anchor="middle">🚧</text>`;
  G.under.innerHTML=o;
  // cibles (au-dessus des personnages)
  G.fx.querySelectorAll('.targets').forEach(n=>n.remove());
  const tg=svgEl(G.fx,can.map(i=>`<circle class="can" cx="${P[i][1]}" cy="${P[i][2]}" r="17" fill="#ffc54d33" stroke="#ffc54d" stroke-width="3"/><circle data-n="${i}" cx="${P[i][1]}" cy="${P[i][2]}" r="24" fill="transparent"/>`).join(''));tg.setAttribute('class','targets');
  // personnages
  const h=token('h',S.looks[2-S.fugi]),f=token('f',S.looks[S.fugi-1]);
  moveTok(h,S.h,!!p);
  const seeF=isF||!playing,tramRide=p&&S.tramN>p.tramN;
  f.g.style.display=seeF?'':'none';
  if(tramRide&&seeF){SND.tram();fxTram(G.fx,[P[p.f][1],P[p.f][2]],[P[S.f][1],P[S.f][2]]);f.g.style.display='none';later(1200,()=>f.g.style.display='')}
  moveTok(f,S.f,!!p&&seeF&&!tramRide&&p.f!==S.f);
  // effets
  if(p){
    if(S.loot.length<p.loot.length){const x=p.loot.find(i=>!S.loot.includes(i));SND.alarm();fxSpark(G.fx,P[x][1],P[x][2]);const fl=box('flash');G.root.append(fl);later(1900,()=>fl.remove());banner('ALARME · '+P[x][0],'alarm')}
    if(S.barN>p.barN){const x=S.bar[S.bar.length-1];SND.bar();fxBar(G.fx,P[x][1],P[x][2]);G.wrap.classList.remove('quake');void G.wrap.offsetWidth;G.wrap.classList.add('quake')}
    if(S.smokeN>p.smokeN){SND.smoke();banner('💨 Fumigène !');fxPuff(G.fx,208,240,'#aeb8d8',40)}
    else if(S.scan&&(!p.scan||p.phase==='hunt'&&S.phase!=='hunt')){SND.radar();fxRadar(G.fx,P[S.scan.from][1],P[S.scan.from][2],S.scan.d)}
    if(S.ping&&(!p.ping||S.ping.n>p.ping.n)){SND.drone();fxDrone(G.fx,P[S.ping.x][1],P[S.ping.x][2])}
    if(tramRide&&!seeF){SND.tram();banner('🚊 Il a pris le tram !')}
    if(S.tramN===p.tramN&&p.phase!==S.phase&&mine&&mode==='net'&&S.loot.length===p.loot.length){SND.turn();later(S.phase==='flee'?1400:0,()=>G&&banner('À toi, '+S.names[viewer-1]+' !'))}
  }
  // haut
  const card=i=>{const k=i===S.fugi-1?'f':'h',c=box('who'+(playing&&turnP===i+1?' turn':''));c.innerHTML=portrait(k,S.looks[i],38);const t=box('txt',el('b','',S.names[i]),el('small','',(k==='f'?'fugitif':'chasseur')+' · '+S.scores[i]+' pt'));c.append(t);return c};
  G.hud.replaceChildren(card(0),box('clock',el('div','display',S.turn+'/'+TURNS),el('small','','💼 '+S.got+'/'+NEED)),card(1));
  G.net.textContent=mode==='net'?(online?'🟢 ':'🔴 ')+room:'📱';
  G.say.textContent=!playing?S.res:!mine?'⏳ '+S.names[turnP-1]+' réfléchit… '+(isF?'':S.ev):isF?(arm==='tram'?'Choisis ton arrêt de tram.':S.got>=NEED?'Fonce vers un 🚁 !':S.ev&&S.ev.startsWith('📡')?S.ev:'Touche un lieu qui clignote. Encore '+(NEED-S.got)+' butin(s).'):arm==='bar'?'Où poser le barrage ?':(S.steps?(S.ev||'Déplace-toi.'):'Lance le radar !');
  // bas
  const power=(icon,label,n,fn,off,on)=>{const b=btn('',fn,on?'on':'',off);b.append(el('i','',icon),el('span','',label+' ×'+n));return b};
  const kids=[];
  if(mine&&isF)kids.push(box('row powers',
    power('🚊','Tram',S.metro,()=>{arm=arm?null:'tram';render()},!S.metro||!TRAM.includes(S.f),arm==='tram'),
    power('💨','Fumée',S.smoke,()=>{S.smoke--;S.hide=true;save()},!S.smoke||S.hide,S.hide),
    power('🎭','Leurre',S.decoy,()=>{S.decoy--;S.lie=true;save()},!S.decoy||S.lie,S.lie)));
  if(mine&&!isF)kids.push(box('row powers',
    power('⚡','Sprint',S.sprint,()=>{S.sprint--;S.steps++;tone(400,.3,0,'sawtooth',.06,1200);save()},!S.sprint),
    power('🚧','Barrage',S.barr,()=>{arm=arm?null:'bar';render()},!S.barr,arm==='bar'),
    power('🛰','Drone',S.drone,()=>{useDrone(S);save()},!S.drone)),
    btn('📡 Lancer le radar · fin du tour',()=>{endHunt(S);save()},'go'));
  if(playing&&mode==='net')kids.push(box('row emobar',...EMOS.map(e=>btn(e,()=>{emote(e);showEmo(e,me)}))));
  if(!playing)kids.push(btn('Voir le résultat',recap,'go'));
  kids.push(mine||!playing?null:el('p','mute','Envoie-lui une réaction en attendant.'));
  if(!(playing&&mode==='net'))kids.push(btn('Quitter',quit));
  G.dock.replaceChildren(...kids.filter(Boolean));
  // fin de manche
  const ended=!playing&&(!prev||prev.phase==='flee'||prev.phase==='hunt');
  if(ended){
    const caught=!S.res.startsWith('🚁');
    f.g.style.display='';
    if(S.res.startsWith('🌅')){SND.win();banner('🌅 Le jour se lève')}
    else if(caught){banner('🚔 Attrapé !','alarm');const fl=box('flash');G.root.append(fl);later(1900,()=>fl.remove());SND.alarm();fxPuff(G.fx,P[S.f][1],P[S.f][2],'#fff')}
    else{SND.win();fxHeli(G.fx,P[S.f][1],P[S.f][2],S.looks[S.fugi-1]);f.g.style.display='none'}
    const r=S.round+'-'+S.fugi;later(2800,()=>{if(S&&mode&&S.round+'-'+S.fugi===r&&(S.phase==='end'||S.phase==='over'))recap()});
  }
  prev=JSON.parse(JSON.stringify(S));
}
function act(n){
  if(S.phase==='flee'){if(flee(S,n,arm==='tram')){arm=null;save()}}
  else if(arm==='bar'){if(addBar(S,n)){arm=null;save()}}
  else if(hunt(S,n))save();
}
const saved=store('traque3',undefined,sessionStorage);
if(saved&&/^[A-Z]{5}$/.test(saved.room)&&[1,2].includes(saved.me)&&profile.name)start('net',saved.me,saved.room);else home();
