
const P=[['Gare Viotte',185,48],['Les Glacis',92,80],['Les Chaprais',300,62],['Fort Griffon',50,150],['Battant',132,140],['Parc Micaud',270,128],['Bregille',362,165],['Canot',45,255],['Pont Battant',140,218],['Pont République',258,200],['Révolution',150,270],['Grande Rue',208,240],['Saint-Amour',272,252],['Pasteur',202,294],['Granvelle',254,306],['Chamars',112,335],['Préfecture',175,352],['Porte Noire',238,362],['Rivotte',340,290],['Citadelle',290,422],['Tarragnoz',192,414],['Velotte',92,458],['La Butte',42,378],['Chapelle des Buis',340,488],['Prés-de-Vaux',360,378]];
const E='0-1 0-2 0-4 1-3 1-4 2-5 2-6 3-4 3-7 4-8 4-5 5-9 5-6 7-15 7-22 8-10 8-11 9-11 9-12 6-18 10-11 10-13 10-15 11-12 11-13 12-14 12-18 13-14 13-16 14-17 15-16 16-17 16-20 17-19 18-19 18-24 19-23 19-20 20-21 21-22 23-24'.split(' ').map(e=>e.split('-').map(Number));
const ADJ=P.map((_,i)=>E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]));
const TRAM=[0,4,5,10,15],EXITS=[0,23,21],TURNS=15,NEED=2;
const LOOT={19:['⌚','la montre Lip'],14:['🖼️','le tableau du palais'],17:['📜','le manuscrit d\'Hugo'],6:['💎','le diamant de Bregille'],3:['👑','la couronne du fort'],24:['💰','le magot des Prés']};
const ALL=P.map((_,i)=>i);
function dmap(a){const d=P.map(()=>99);d[a]=0;const q=[a];for(const x of q)for(const y of ADJ[x])if(d[y]>99-1){d[y]=d[x]+1;q.push(y)}return d}
const DIST=ALL.map(dmap);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function newRound(round,fugi,scores){
  const loot=[pick([19,17]),pick([14,6]),pick([3,24])];
  return {g:3,names:['',''],looks:[0,1],total:2,ping:null,tramN:0,barN:0,smokeN:0,round,fugi,scores,phase:'flee',turn:1,h:11,f:pick([1,2,7,22].filter(x=>!loot.includes(x))),loot,got:0,bar:[],metro:2,smoke:1,decoy:1,barr:2,drone:1,sprint:3,steps:1,lie:false,hide:false,bel:[1,2,7,22],scan:null,ev:'🌙 La nuit tombe sur Besançon.',res:'',rev:0,at:0};
}
const blocked=(s,x)=>s.bar.includes(x);
function fleeMoves(s,tram){
  if(tram)return TRAM.filter(x=>x!==s.f&&x!==s.h&&!blocked(s,x));
  const m=ADJ[s.f].filter(x=>x!==s.h&&!blocked(s,x));
  return m.length?m:[s.f];
}
function finish(s,winner,why){
  const fp=winner==='f'?s.got+3:s.got, hp=winner==='h'?4:0;
  s.scores=[...s.scores];s.scores[s.fugi-1]+=fp;s.scores[2-s.fugi]+=hp;
  s.res=why+' Fugitif +'+fp+', chasseur +'+hp+'.';s.phase=s.round<s.total?'end':'over';s.ev=why;
}
function flee(s,to,tram){
  if(!fleeMoves(s,tram).includes(to))return false;
  s.ev='';s.scan=null;
  let b=new Set();
  if(tram){s.metro--;s.tramN++;TRAM.forEach(x=>b.add(x));s.ev='🚊 Le fugitif a pris le tram !';}
  else s.bel.forEach(x=>{const m=ADJ[x].filter(y=>!blocked(s,y));(m.length?m:[x]).forEach(y=>b.add(y))});
  b.delete(s.h);s.f=to;s.bel=[...b];
  if(s.loot.includes(to)){
    s.loot=s.loot.filter(x=>x!==to);s.got++;s.bel=[to];
    s.ev='🚨 ALARME ! '+LOOT[to][1]+' a disparu : '+P[to][0]+' !';
  }
  if(s.got>=NEED&&EXITS.includes(to)){finish(s,'f','🚁 Évasion réussie par '+P[to][0]+' !');return true}
  s.phase='hunt';s.steps=1;return true;
}
function hunt(s,to){
  if(s.steps<1||!ADJ[s.h].includes(to)||blocked(s,to))return false;
  s.h=to;s.steps--;
  if(to===s.f){finish(s,'h','🚔 Coincé à '+P[to][0]+' !');return true}
  s.bel=s.bel.filter(x=>x!==to);return true;
}
function endHunt(s){
  let d=DIST[s.h][s.f];
  if(s.hide){s.scan=null;s.smokeN++;s.ev='💨 Fumigène : le radar est aveugle !';}
  else{
    if(s.lie)d=d>2?d-2:d+2;
    s.scan={from:s.h,d};
    const b=s.bel.filter(x=>DIST[s.h][x]===d);
    s.bel=b.length?b:ALL.filter(x=>DIST[s.h][x]===d);
    s.ev='📡 Radar : le fugitif est à '+d+' rue'+(d>1?'s':'')+' de '+P[s.h][0]+'.';
  }
  s.lie=s.hide=false;
  if(s.turn>=TURNS)return finish(s,'h','🌅 Le jour se lève, la ville est bouclée.');
  s.turn++;s.phase='flee';
}

function nextRound(o){const n=newRound(o.round+1,3-o.fugi,o.scores);n.names=o.names;n.looks=o.looks;n.total=o.total;n.rev=o.rev;return n}
function rematch(o){const n=newRound(1,3-o.fugi,[0,0]);n.names=o.names;n.looks=o.looks;n.total=o.total;n.rev=o.rev;return n}
function addBar(s,x){if(!s.barr||s.bar.includes(x)||x===s.h||EXITS.includes(x)||s.loot.includes(x)||DIST[s.h][x]>2)return false;s.bar=[...s.bar,x];s.barr--;s.barN++;s.ev='🚧 Un barrage est posé à '+P[x][0]+'.';return true}
function useDrone(s){const b=s.f,c=pick(ALL.filter(x=>DIST[b][x]<=1));s.bel=s.bel.filter(x=>DIST[c][x]<=1);if(!s.bel.includes(b))s.bel.push(b);s.drone--;s.ping={x:c,n:(s.ping?s.ping.n:0)+1};s.ev='🛰 Drone : mouvement près de '+P[c][0]+'.'}
if(typeof module!=='undefined')module.exports={P,E,ADJ,DIST,TRAM,EXITS,TURNS,NEED,LOOT,ALL,pick,newRound,nextRound,rematch,fleeMoves,flee,hunt,endHunt,addBar,useDrone};
