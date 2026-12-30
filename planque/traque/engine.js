// Règles du jeu : aucun affichage ici. Tourne sur le téléphone de l'hôte (et dans les tests).
// Positions relevées sur OpenStreetMap (© contributeurs OpenStreetMap), puis rapprochées du centre par warp().
// [nom, x, y, niveau de carte à partir duquel le lieu existe]
const N=[['Gare Viotte',485,641,1],['Les Chaprais',586,652,1],['Fort Griffon',420,700,1],['Battant',456,737,1],['Parc Micaud',577,702,1],['Bregille',668,762,1],['Le Canot',394,850,1],['Révolution',504,756,1],['Grande Rue',513,800,1],['République',551,749,1],['Chamars',450,847,1],['Granvelle',532,840,1],['Saint-Jean',582,848,1],['Rivotte',627,866,1],['Préfecture',492,874,1],['Citadelle',633,926,1],['Tarragnoz',587,900,1],['Prés-de-Vaux',750,935,1],['La Butte',368,798,1],['Chaudanne',500,950,1],['Chapelle des Buis',657,1031,1],['La Grette',378,911,1],['La Mouillère',620,726,1],
['Saint-Claude',430,481,2],['Montrapon',340,651,2],['Palente',777,338,2],['Les Orchamps',717,420,2],['Saint-Ferjeux',144,891,2],['Rosemont',207,950,2],['Les Vaîtes',692,545,2],['Velotte',435,1052,2],['Les Cras',610,488,2],['Clairs-Soleils',843,592,2],['Morre',949,983,2],['Beure',305,1248,2],
['Planoise',-64,1042,3],['Châteaufarine',-207,1085,3],['La Bouloie',148,626,3],['Hauts-du-Chazal',-190,950,3],['Montboucons',149,467,3],['École-Valentin',69,257,3],['Chailluz',640,120,3],['Chalezeule',1048,441,3],['Thise',1085,73,3],['Montfaucon',1101,827,3],['Saône',1485,983,3],['Fontain',529,1399,3],['Avanne',-127,1345,3],['Tilleroyes',-5,771,3]];
const warp=(x,y)=>{const dx=x-540,dy=y-800,r=Math.hypot(dx,dy),R=235,a=130;if(r<=R)return [x,y];const k=(R+a*Math.log(1+(r-R)/a))/r;return [540+dx*k,800+dy*k]}; // le centre est à l'échelle, les quartiers gardent leur direction mais se rapprochent
N.forEach(p=>{[p[1],p[2]]=warp(p[1],p[2]).map(Math.round)});
[[25,13,-10],[26,-9,7],[36,-13,8],[38,-6,-4]].forEach(([i,x,y])=>{N[i][1]+=x;N[i][2]+=y}); // quelques voisins très proches, écartés pour rester faciles à toucher
const EDGES='0-1 0-2 0-3 0-4 1-4 1-22 2-3 2-18 3-7 3-6 4-9 4-22 5-22 5-13 5-17 7-9 7-8 8-9 8-11 8-10 7-10 6-10 10-14 11-14 11-12 12-13 9-13 12-15 13-15 15-16 14-16 12-16 16-19 19-21 6-21 6-18 10-21 18-21 15-20 16-20 17-20 13-17 0-23 23-24 0-24 2-24 18-24 24-27 27-28 21-28 28-30 19-30 30-34 21-30 20-34 20-33 17-33 32-33 5-32 29-32 1-29 29-31 26-29 25-26 25-32 23-31 26-31 0-31 20-30 18-27 22-29 35-36 36-38 35-38 38-48 37-48 37-39 39-40 24-37 23-39 40-41 23-40 41-43 25-41 42-43 25-42 32-42 42-44 33-44 44-45 33-45 33-46 34-46 20-46 34-47 35-47 36-47 28-35 27-35 27-48'.split(' ').map(e=>e.split('-').map(Number));
const TRAM=[0,3,4,7,10,21,26,29,35,38];
const EXITS={1:[0,20,21],2:[0,33,34,28],3:[0,45,47,43,40]};
// lieu : [butin, valeur en milliers d'euros]
const LOOTS={15:['le plan de Vauban',5],11:['la montre Leroy 01',5],12:['le trésor de la cathédrale',4],5:['les archives du fort',3],2:['le canon de Vauban',3],17:['les soies de la Rodia',3],14:['les dossiers de la préfecture',2],22:['la caisse du casino',3],19:['le trésor de Chaudanne',4],18:['le tableau volé',2],1:['la bague des Chaprais',2],6:['la barque du Canot',2],0:['la valise oubliée de la gare',3],3:['la croix de la Madeleine',3],4:['la statue du parc',2],7:['un tableau du musée',5],8:['la vitrine du bijoutier',4],9:['la caisse du cinéma',2],10:['la recette du marché',2],13:['les bijoux de Rivotte',3],16:['la cave de Tarragnoz',2],20:['la cloche de la chapelle',3],21:['le coffre de la Grette',2],
24:['la caisse de Montrapon',2],28:['le coffre de Rosemont',2],29:['le camion des Vaîtes',3],31:['le coffre des Cras',2],33:['le magot de Morre',3],34:['la villa de Beure',4],39:['la villa des Montboucons',4],40:['la recette de Valentin',3],42:['la péniche de Chalezeule',3],43:['l\'avion de Thise',5],45:['le coffre de Saône',3],47:['le moulin d\'Avanne',3],48:['le garage des Tilleroyes',2],
27:['la relique de la basilique',4],25:['la montre Lip',5],23:['la bague de Saint-Claude',3],30:['le vin de Velotte',3],32:['le diamant de Clairs-Soleils',4],26:['le coffre des Orchamps',3],
37:['la lunette de l\'Observatoire',4],41:['le cerf d\'or de Chailluz',4],44:['le trésor du château',5],36:['la recette du centre commercial',3],46:['le coffre du fort de Fontain',4],38:['le microscope de l\'hôpital',4],35:['la moto de collection',3]};
const NEED=2,TURNS={1:10,2:12,3:14},LOOTN={1:6,2:8,3:10},PHASE_MS=30000;
const BAND=d=>d<=1?0:d===2?1:d<=4?2:3,HEAT=['Brûlant','Chaud','Tiède','Froid'];
const EVENTS={orage:['Orage','Le radar est en panne ce tour.'],cameras:['Caméras','La police vient de voir où sont les voleurs !'],fourgon:['Fourgon blindé','Un butin de 8 000 € vient d\'apparaître.'],tram:['Tram gratuit','D\'un arrêt T, tout le monde peut aller à un autre arrêt T.'],renforts:['Gyrophares','Les policiers peuvent avancer de 2 lieux ce tour.'],panne:['Panne de courant','Un vol ne déclenche pas l\'alarme ce tour.']};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const MAPS={};
function map(l){
  if(MAPS[l])return MAPS[l];
  const ids=N.map((_,i)=>i).filter(i=>N[i][3]<=l),edges=EDGES.filter(e=>e.every(x=>N[x][3]<=l));
  const adj={},dist={};ids.forEach(i=>adj[i]=[]);edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});
  ids.forEach(a=>{const d=dist[a]={[a]:0},q=[a];for(const x of q)for(const y of adj[x])if(d[y]===undefined){d[y]=d[x]+1;q.push(y)}});
  return MAPS[l]={l,ids,edges,adj,dist,tram:TRAM.filter(i=>N[i][3]<=l),exits:EXITS[l]};
}
const level=n=>n<=2?1:n<=4?2:3,thievesFor=n=>n<=3?1:2,roundsFor=n=>n===2||n===4?2:3;
const KIT={V:{tram:2,leurre:2,piege:1,fumee:1},V3:{tram:2,leurre:3,piege:2,fumee:2},P:{moto:2,barrage:2,drone:1},P3:{moto:1,barrage:1,drone:1},P6:{barrage:1,drone:1}};

function newRound(st){
  const n=st.players.length,m=map(st.lvl),nt=thievesFor(n),r={},R=st.round-1;
  const th=Array.from({length:nt},(_,j)=>(R*nt+j)%n);
  r.role=st.players.map((_,i)=>th.includes(i)?'V':'P');
  const cops=n===3?[7,10]:[7,15,4,18],spots=shuffle(Object.keys(LOOTS).map(Number).filter(i=>N[i][3]<=st.lvl&&!m.exits.includes(i)));
  r.pos=[];let c=0;r.role.forEach((x,i)=>{if(x==='P')r.pos[i]=cops[c++%4]});
  const cp=r.pos.filter(x=>x!==undefined),old=st.used||[];
  r.loot=[...spots.filter(i=>!old.includes(i)),...spots.filter(i=>old.includes(i))].filter(i=>!cp.includes(i)).slice(0,LOOTN[st.lvl]).map(i=>({n:i,v:LOOTS[i][1]}));
  r.seen=r.loot.map(o=>({...o}));st.used=r.loot.map(o=>o.n); // la manche suivante évite ces lieux
  let start=m.ids.filter(i=>cp.every(x=>m.dist[x][i]>=3)&&!m.exits.includes(i)&&!r.loot.some(o=>o.n===i));
  const s2=shuffle(start);th.forEach((i,j)=>r.pos[i]=s2[j%s2.length]);
  const each=f=>st.players.map((_,i)=>f(i));
  Object.assign(r,{turn:1,max:TURNS[st.lvl],phase:'V',moved:each(()=>false),used:each(()=>false),steps:each(()=>1),inv:each(i=>({...KIT[r.role[i]==='V'?(n>2&&n!==4?'V3':'V'):n===3?'P3':n===6?'P6':'P']})),carry:each(()=>0),got:each(()=>0),out:each(()=>''),stun:each(()=>0),choix:each(()=>false),gain:each(()=>0),
    bel:each(i=>r.role[i]==='V'?start:[]),spoof:each(()=>null),smoke:false,traps:[],bars:[],heat:each(()=>-1),ev:'',evs:shuffle(Object.keys(EVENTS)).slice(0,Math.floor(TURNS[st.lvl]/3)),sum:''});
  st.r=r;st.stage='play';st.phaseN=(st.phaseN||0)+1;
}
function fx(st,t,o={}){st.fxN=(st.fxN||0)+1;st.fx=[...(st.fx||[]).slice(-39),{id:st.fxN,t,...o}]}
const active=(r,i)=>!r.out[i];
const team=(r,k)=>r.role.map((x,i)=>i).filter(i=>r.role[i]===k&&active(r,i));
const canPlay=(st,i)=>st.stage==='play'&&st.r.role[i]===st.r.phase&&active(st.r,i)&&!st.r.moved[i];
const choix=(r,i)=>!!(r.choix&&r.choix[i]); // arrivé sur une sortie : fuir ou rester ?
const peutFuir=(st,i)=>canPlay(st,i)&&st.r.role[i]==='V'&&st.r.got[i]>=NEED&&map(st.lvl).exits.includes(st.r.pos[i]);
function moves(st,i){ // lieux où le joueur peut aller maintenant
  const r=st.r,m=map(st.lvl),p=r.pos[i],cops=team(r,'P').map(c=>r.pos[c]);
  if(choix(r,i))return [];
  let a=m.adj[p];if(r.ev==='tram'&&m.tram.includes(p))a=[...new Set([...a,...m.tram])];
  return a.filter(x=>x!==p&&!r.bars.includes(x)&&!(r.role[i]==='V'&&cops.includes(x)));
}
function targets(st,i,k,sub,first){ // lieux possibles pour un objet
  const r=st.r,m=map(st.lvl),p=r.pos[i],cops=team(r,'P').map(c=>r.pos[c]);
  if(k==='tram')return m.tram.includes(p)?m.tram.filter(x=>x!==p&&!cops.includes(x)&&!r.bars.includes(x)):[];
  if(k==='piege')return [p,...m.adj[p]].filter(x=>!cops.includes(x)&&!r.traps.includes(x));
  if(k==='barrage')return m.ids.filter(x=>m.dist[p][x]<=2&&!cops.includes(x)&&!r.bars.includes(x)&&!m.exits.includes(x)&&!r.seen.some(o=>o.n===x));
  if(k==='drone')return m.ids;
  if(k==='leurre'){
    if(sub==='alarme')return r.seen.map(o=>o.n);
    if(sub==='double'&&first!==undefined)return m.ids.filter(x=>x!==first&&m.dist[first][x]<=4&&!cops.includes(x));
    return m.ids.filter(x=>!cops.includes(x));
  }
  return [];
}
function path(m,a,b){const o=[a];while(a!==b){a=m.adj[a].find(x=>m.dist[x][b]===m.dist[a][b]-1);o.push(a)}return o}
const itemReady=(st,i,k)=>canPlay(st,i)&&!choix(st.r,i)&&!st.r.used[i]&&st.r.inv[i][k]>0&&(k==='moto'||k==='fumee'||(k==='leurre'?!st.r.spoof[i]:targets(st,i,k).length>0));

function apply(st,i,a){
  if(!a||i<0)return false;
  if(a.t==='next')return next(st);
  if(!canPlay(st,i))return false;
  const r=st.r,m=map(st.lvl);
  if(a.t==='fuir'){if(!peutFuir(st,i))return false;r.choix[i]=false;r.moved[i]=true;r.out[i]='libre';r.gain[i]+=r.carry[i];st.players[i].score+=r.carry[i];fx(st,'fuite',{i,n:r.pos[i],v:r.carry[i]});check(st);return true}
  if(a.t==='stay'){r.choix[i]=false;r.moved[i]=true;check(st);return true}
  if(a.t==='go'){if(!moves(st,i).includes(a.to))return false;go(st,i,a.to);return true}
  if(a.t!=='item'||!itemReady(st,i,a.k))return false;
  const k=a.k,x=a.a;
  if(k!=='moto'&&k!=='fumee'&&!targets(st,i,k,a.sub).includes(x))return false;
  if(k==='leurre'&&(!['signal','double','alarme'].includes(a.sub)||(a.sub==='double'&&!targets(st,i,k,a.sub,x).includes(a.b))))return false;
  r.inv[i][k]--;r.used[i]=true;
  if(k==='moto'){r.steps[i]++;fx(st,'moto',{i})}
  if(k==='fumee'){r.smoke=true;fx(st,'fumee',{i,n:r.pos[i],to:'V'})}
  if(k==='piege'){r.traps.push(x);fx(st,'piege',{i,n:x,to:'V'})}
  if(k==='barrage'){r.bars.push(x);fx(st,'barrage',{i,n:x})}
  if(k==='leurre'){
    const p=a.sub==='signal'?[x,x]:a.sub==='alarme'?[x]:path(m,x,a.b).slice(0,4);
    r.spoof[i]={s:a.sub,p,k:0};fx(st,'leurre',{i,n:x,s:a.sub,to:'V'});
  }
  if(k==='drone'){
    const zone=[x,...m.adj[x]],found=[];
    team(r,'V').forEach(v=>{
      if(zone.includes(r.pos[v])){found.push(r.pos[v]);r.bel[v]=[r.pos[v]];r.spoof[v]=null}
      else{const s=r.spoof[v];if(s&&zone.includes(s.p[s.k])){r.spoof[v]=null;r.bel[v]=m.ids;fx(st,'perce',{n:s.p[s.k]})}
        const b=r.bel[v].filter(y=>!zone.includes(y));r.bel[v]=b.length?b:m.ids.filter(y=>!zone.includes(y))}
    });
    fx(st,'drone',{i,n:x,found});
  }
  if(k==='tram')go(st,i,x,true);
  return true;
}
function go(st,i,to,tram){
  const r=st.r,m=map(st.lvl),from=r.pos[i];r.pos[i]=to;r.steps[i]--;
  const V=r.role[i]==='V',ride=tram||!m.adj[from].includes(to);
  fx(st,'move',{i,a:from,b:to,tram:ride,to:V?'V':undefined});
  if(V){
    if(ride&&!r.spoof[i])r.tramd=[...(r.tramd||[]),i];
    r.moved[i]=true;
    const k=r.loot.findIndex(o=>o.n===to);
    if(k>=0){
      const o=r.loot[k];r.loot.splice(k,1);r.carry[i]+=o.v;r.got[i]++;
      if(r.ev==='panne')fx(st,'vol',{i,n:to,v:o.v,quiet:true,to:'V'});
      else{r.seen=r.seen.filter(s=>s.n!==to);r.spoof[i]=null;r.alarm=[...(r.alarm||[]),i];fx(st,'vol',{i,n:to,v:o.v})}
    }
    if(r.got[i]>=NEED&&m.exits.includes(to)){r.moved[i]=false;r.choix[i]=true}
  }else{
    if(r.steps[i]<=0)r.moved[i]=true;
    team(r,'V').forEach(v=>{
      if(r.pos[v]===to){r.out[v]='pris';fx(st,'pris',{i,v,n:to});
        const nc=r.role.filter(x=>x==='P').length,prize=nc>1?2+Math.floor(r.carry[v]/3):4+Math.floor(r.carry[v]/2);
        r.role.forEach((x,c)=>{if(x==='P'){const g=prize+(c===i?1:0);r.gain[c]+=g;st.players[c].score+=g}})}
      const s=r.spoof[v];if(s&&s.p[s.k]===to&&!r.out[v]){r.spoof[v]=null;r.bel[v]=m.ids.filter(x=>x!==to);fx(st,'perce',{n:to})}
    });
    if(r.traps.includes(to)){r.traps=r.traps.filter(x=>x!==to);r.stun[i]=1;r.moved[i]=true;r.steps[i]=0;fx(st,'coince',{i,n:to})}
    team(r,'V').forEach(v=>{const b=r.bel[v].filter(x=>x!==to);if(b.length)r.bel[v]=b});
  }
  check(st);
}
function check(st){
  const r=st.r;
  if(!team(r,'V').length)return finish(st);
  if(team(r,r.phase).some(i=>!r.moved[i]))return;
  r.phase==='V'?toCops(st):endTurn(st);
}
function toCops(st){
  const r=st.r,m=map(st.lvl),cops=team(r,'P').map(c=>r.pos[c]);
  team(r,'V').forEach(v=>{
    const s=r.spoof[v];
    if((r.alarm||[]).includes(v))r.bel[v]=[r.pos[v]];
    else if(s&&s.s==='alarme'&&s.k===0){r.bel[v]=[s.p[0]];const o=r.seen.find(o=>o.n===s.p[0]);r.seen=r.seen.filter(o=>o.n!==s.p[0]);fx(st,'vol',{i:v,n:s.p[0],v:o?o.v:2,to:'P'})}
    else if((r.tramd||[]).includes(v)){r.bel[v]=m.tram.filter(x=>!cops.includes(x));fx(st,'tramvu',{to:'P'})}
    else{const b=new Set(r.bel[v]);r.bel[v].forEach(x=>{m.adj[x].forEach(y=>r.bars.includes(y)||b.add(y));if(r.ev==='tram'&&m.tram.includes(x))m.tram.forEach(y=>b.add(y))});cops.forEach(x=>b.delete(x));r.bel[v]=b.size?[...b]:[r.pos[v]]}
  });
  r.alarm=[];r.tramd=[];
  r.phase='P';st.phaseN++;
  r.role.forEach((x,i)=>{r.moved[i]=false;r.used[i]=false;r.steps[i]=r.ev==='renforts'?2:1;if(x==='P'&&r.stun[i]){r.stun[i]=0;r.moved[i]=true}});
  check(st);
}
function endTurn(st){
  const r=st.r,m=map(st.lvl),cops=team(r,'P'),off=r.smoke||r.ev==='orage';
  r.heat=r.heat.map(()=>-1);
  if(off)fx(st,'aveugle',{why:r.smoke?'fumee':'orage'});
  else{
    team(r,'V').forEach(v=>{
      const s=r.spoof[v],sig=s?s.p[s.k]:r.pos[v];
      const close=x=>Math.min(...cops.map(c=>m.dist[r.pos[c]][x])),ok=x=>BAND(close(x))===BAND(close(sig))&&!cops.some(c=>r.pos[c]===x);
      const b=r.bel[v].filter(ok);r.bel[v]=b.length?b:m.ids.filter(ok);
      cops.forEach(c=>{const h=BAND(m.dist[r.pos[c]][sig]);if(r.heat[c]<0||h<r.heat[c])r.heat[c]=h});
    });
    fx(st,'radar',{heat:r.heat,pos:cops.map(c=>r.pos[c])});
  }
  team(r,'V').forEach(v=>{const s=r.spoof[v];if(s&&++s.k>=s.p.length){r.spoof[v]=null;r.lost=[...(r.lost||[]),v]}});
  r.smoke=false;
  if(r.ev==='panne')r.seen=r.seen.filter(o=>r.loot.some(l=>l.n===o.n));
  if(r.turn>=r.max){ // butin annulé : ni les voleurs ni les policiers ne le gagnent
    team(r,'V').forEach(v=>r.out[v]='aube');fx(st,'aube');return finish(st)}
  r.turn++;r.phase='V';st.phaseN++;r.ev='';
  (r.lost||[]).forEach(v=>{r.bel[v]=m.ids.filter(x=>!cops.some(c=>r.pos[c]===x))});r.lost=[]; // leurre fini : la police repart de zéro
  r.role.forEach((x,i)=>{r.moved[i]=false;r.used[i]=false;r.steps[i]=1});
  if(r.turn%3===0&&r.evs.length&&r.turn<r.max){
    r.ev=r.evs.pop();
    if(r.ev==='cameras')team(r,'V').forEach(v=>{r.bel[v]=[r.pos[v]];r.spoof[v]=null});
    let n;if(r.ev==='fourgon'){n=rnd(m.ids.filter(x=>!m.exits.includes(x)&&!r.bars.includes(x)&&!r.loot.some(o=>o.n===x)&&!r.pos.includes(x)));r.loot.push({n,v:8});r.seen=[...r.seen.filter(o=>o.n!==n),{n,v:8}]}
    fx(st,'event',{e:r.ev,n});
  }
}
function finish(st){st.stage='recap';st.phaseN++;if(st.round>=st.rounds)st.last=true}
function next(st){
  if(st.stage!=='recap')return false;
  if(st.last){st.players.forEach(p=>p.score=0);st.players.push(st.players.shift());st.round=1;st.last=false}else st.round++;
  newRound(st);return true;
}
function begin(st){st.lvl=level(st.players.length);st.rounds=roundsFor(st.players.length);st.round=1;st.last=false;st.players.forEach(p=>p.score=0);newRound(st)}
function timeout(st){const r=st.r,ph=st.phaseN;team(r,r.phase).forEach(i=>{if(st.phaseN===ph&&!r.moved[i])apply(st,i,{t:choix(r,i)?'fuir':'stay'})})}

/* ---- robots ---- */
function bot(st,i){
  const r=st.r,m=map(st.lvl),D=m.dist,p=r.pos[i],mv=moves(st,i),J=()=>Math.random();
  if(peutFuir(st,i))return {t:'fuir'};
  if(r.role[i]==='V'){
    const cops=team(r,'P').map(c=>r.pos[c]),near=x=>Math.min(9,...cops.map(c=>D[c][x])),left=r.max-r.turn;
    const dx=x=>Math.min(...m.exits.map(e=>D[x][e]));
    const flee=r.got[i]>=NEED&&(r.got[i]>=4||left<=dx(p)+1||near(p)<=2||J()<.45||!r.loot.length);
    const sc=x=>{const goal=flee?dx(x)*1.3:Math.min(...r.loot.map(o=>D[x][o.n]-o.v*.18+(near(o.n)<=1?3:0)),...(r.loot.length?[]:[dx(x)]));return goal+(near(x)<=1?7:near(x)===2?2:0)+J()*.8};
    if(!r.used[i]){
      const sure=r.bel[i].length<=4;
      if(itemReady(st,i,'leurre')&&sure&&J()<.5){const sub=rnd(['signal','double','alarme']),far=targets(st,i,'leurre',sub).sort((a,b)=>D[p][b]-D[p][a])[Math.floor(J()*3)];
        if(far!==undefined)return {t:'item',k:'leurre',sub,a:far,b:sub==='double'?rnd(targets(st,i,'leurre',sub,far)):undefined}}
      if(itemReady(st,i,'fumee')&&sure&&near(p)<=2&&J()<.5)return {t:'item',k:'fumee'};
      if(itemReady(st,i,'piege')&&!r.traps.includes(p)&&near(p)<=2&&J()<.6)return {t:'item',k:'piege',a:p};
      if(itemReady(st,i,'tram')){const t=targets(st,i,'tram').map(x=>[sc(x)+.8,x]).sort((a,b)=>a[0]-b[0])[0],w=Math.min(...mv.map(sc),sc(p)+1);if(t&&t[0]<w)return {t:'item',k:'tram',a:t[1]}}
    }
    const o=mv.map(x=>[sc(x),x]).concat([[sc(p)+.7,-1]]).sort((a,b)=>a[0]-b[0])[0];
    return o[1]<0?{t:'stay'}:{t:'go',to:o[1]};
  }
  const vs=team(r,'V'),v=vs[i%vs.length],b=r.bel[v],near=Math.min(...b.map(x=>D[p][x]));
  if(!r.used[i]){
    if(itemReady(st,i,'moto')&&near<=2&&b.length<=5)return {t:'item',k:'moto'};
    if(itemReady(st,i,'drone')&&b.length>=3&&b.length<=9&&J()<.5)return {t:'item',k:'drone',a:[...m.ids].sort((x,y)=>[y,...m.adj[y]].filter(z=>b.includes(z)).length-[x,...m.adj[x]].filter(z=>b.includes(z)).length)[0]};
    if(itemReady(st,i,'barrage')&&b.length<=5&&J()<.3){const t=targets(st,i,'barrage').filter(x=>!b.includes(x)&&m.adj[x].some(y=>b.includes(y)));if(t.length)return {t:'item',k:'barrage',a:rnd(t)}}
  }
  const buddies=team(r,'P').filter(c=>c!==i).map(c=>r.pos[c]);
  const sc=x=>(b.includes(x)?-4/b.length:0)+b.reduce((a,y)=>a+D[x][y],0)/b.length+Math.min(...b.map(y=>D[x][y]))*.4+(buddies.includes(x)?1:0)+J()*.5;
  const o=mv.map(x=>[sc(x),x]).sort((a,c)=>a[0]-c[0])[0];
  return o?{t:'go',to:o[1]}:{t:'stay'};
}
if(typeof module!=='undefined')module.exports={N,EDGES,map,begin,apply,bot,next,timeout,canPlay,moves,targets,itemReady,team,thievesFor,TURNS};
