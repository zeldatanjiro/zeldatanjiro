// La carte de Besançon (positions : © contributeurs OpenStreetMap)
const N=[['Gare Viotte',485,641,1],['Les Chaprais',586,652,1],['Fort Griffon',420,700,1],['Battant',456,737,1],['Parc Micaud',577,702,1],['Bregille',668,762,1],['Le Canot',394,850,1],['Révolution',504,756,1],['Grande Rue',513,800,1],['République',551,749,1],['Chamars',450,847,1],['Granvelle',532,840,1],['Saint-Jean',582,848,1],['Rivotte',627,866,1],['Préfecture',492,874,1],['Citadelle',633,926,1],['Tarragnoz',587,900,1],['Prés-de-Vaux',750,935,1],['La Butte',368,798,1],['Chaudanne',500,950,1],['Chapelle des Buis',657,1031,1],['La Grette',378,911,1],['La Mouillère',620,726,1],
['Saint-Claude',430,481,2],['Montrapon',340,651,2],['Palente',777,338,2],['Les Orchamps',717,420,2],['Saint-Ferjeux',144,891,2],['Rosemont',207,950,2],['Les Vaîtes',692,545,2],['Velotte',435,1052,2],['Les Cras',610,488,2],['Clairs-Soleils',843,592,2],['Morre',949,983,2],['Beure',305,1248,2],
['Planoise',-64,1042,3],['Châteaufarine',-207,1085,3],['La Bouloie',148,626,3],['Hauts-du-Chazal',-190,950,3],['Montboucons',149,467,3],['École-Valentin',69,257,3],['Chailluz',640,120,3],['Chalezeule',1048,441,3],['Thise',1085,73,3],['Montfaucon',1101,827,3],['Saône',1485,983,3],['Fontain',529,1399,3],['Avanne',-127,1345,3],['Tilleroyes',-5,771,3]];
const warp=(x,y)=>{const dx=x-540,dy=y-800,r=Math.hypot(dx,dy),R=235,a=130;if(r<=R)return [x,y];const k=(R+a*Math.log(1+(r-R)/a))/r;return [540+dx*k,800+dy*k]}; // le centre est à l'échelle, les quartiers gardent leur direction mais se rapprochent
N.forEach(p=>{[p[1],p[2]]=warp(p[1],p[2]).map(Math.round)});
[[25,13,-10],[26,-9,7],[36,-13,8],[38,-6,-4]].forEach(([i,x,y])=>{N[i][1]+=x;N[i][2]+=y}); // quelques voisins très proches, écartés pour rester faciles à toucher
const EDGES='0-1 0-2 0-3 0-4 1-4 1-22 2-3 2-18 3-7 3-6 4-9 4-22 5-22 5-13 5-17 7-9 7-8 8-9 8-11 8-10 7-10 6-10 10-14 11-14 11-12 12-13 9-13 12-15 13-15 15-16 14-16 12-16 16-19 19-21 6-21 6-18 10-21 18-21 15-20 16-20 17-20 13-17 0-23 23-24 0-24 2-24 18-24 24-27 27-28 21-28 28-30 19-30 30-34 21-30 20-34 20-33 17-33 32-33 5-32 29-32 1-29 29-31 26-29 25-26 25-32 23-31 26-31 0-31 20-30 18-27 22-29 35-36 36-38 35-38 38-48 37-48 37-39 39-40 24-37 23-39 40-41 23-40 41-43 25-41 42-43 25-42 32-42 42-44 33-44 44-45 33-45 33-46 34-46 20-46 34-47 35-47 36-47 28-35 27-35 27-48'.split(' ').map(e=>e.split('-').map(Number));
const TRAM=[0,3,4,7,10,21,26,29,35,38];
const EXITS={1:[0,20,21],2:[0,33,34,28],3:[0,45,47,43,40]};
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
if(typeof module!=='undefined')module.exports={N,EDGES,map,rnd,shuffle};
