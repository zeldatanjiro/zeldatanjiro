// Territoires : règles en temps réel. Tous les téléphones simulent la même chose ; l'hôte tranche.
const M=map(1),K=M.ids.length,DUR=180,CAP=30,SPEED=66,GAUGE=20,RUSH=30,FORTS=[2,15,19];
const len=(a,b)=>Math.hypot(N[a][1]-N[b][1],N[a][2]-N[b][2]),plen=p=>p.slice(1).reduce((s,x,i)=>s+len(p[i],x),0);
const STARTS={2:[18,17],3:[18,22,20],4:[18,1,17,19]};
function newGame(np){
  const own=Array(K).fill(-1),n=M.ids.map(()=>3+Math.floor(Math.random()*5)),st=shuffle(STARTS[np]);
  FORTS.forEach(f=>n[f]=9);st.forEach((x,i)=>{own[x]=i;n[x]=14});
  const rich=shuffle(M.ids.filter(x=>!st.includes(x)&&!FORTS.includes(x))).slice(0,3);
  return {t:-4,own,n,rich,trap:Array(K).fill(0),grp:[],gid:0,gauge:Array(np).fill(6),raid:[],crate:-1,ev:22,back:Array(np).fill(0),fx:[],fid:0,taken:Array(np).fill(0)};
}
const fx=(g,t,o)=>{g.fx=[...g.fx.slice(-11),{id:++g.fid,t,...o}]};
const count=(g,i)=>g.own.filter(o=>o===i).length;
function route(g,i,a,b){ // on passe par ses propres quartiers, puis on arrive sur la cible
  if(a===b||g.own[a]!==i)return null;const prev={[a]:a},q=[a];
  for(const x of q){for(const y of M.adj[x])if(prev[y]===undefined){prev[y]=x;if(y===b){const p=[b];let z=b;while(z!==a)p.unshift(z=prev[z]);return p}if(g.own[y]===i)q.push(y)}}
  return null;
}
function order(g,i,a){ // ordre d'un joueur ; true si accepté
  if(g.t<0||!a)return false;
  if(a.k==='go'){
    if(![a.a,a.b].every(x=>Number.isInteger(x)&&x>=0&&x<K))return false;
    const p=route(g,i,a.a,a.b),c=Math.floor(a.all?g.n[a.a]:g.n[a.a]/2);if(!p||c<1||g.grp.length>60)return false;
    g.n[a.a]-=c;g.grp.push({id:++g.gid,o:i,n:c,p,d:0});return true;
  }
  if(g.gauge[i]<GAUGE||!Number.isInteger(a.n)||a.n<0||a.n>=K)return false;
  const mine=g.own[a.n]===i;
  if(a.k==='renfort'&&mine){g.n[a.n]+=12;fx(g,'renfort',{n:a.n,o:i})}
  else if(a.k==='piege'&&mine&&!g.trap[a.n]){g.trap[a.n]=1;fx(g,'piege',{n:a.n,o:i})}
  else if(a.k==='police'&&!mine&&g.own[a.n]>=0&&!g.raid.some(r=>r.n===a.n)){g.raid.push({n:a.n,t:g.t+4});fx(g,'sirene',{n:a.n,o:i})}
  else return false;
  g.gauge[i]=0;return true;
}
function arrive(g,q,host){
  const x=q.p[q.p.length-1];
  if(g.own[x]===q.o)g.n[x]+=q.n;
  else{
    let a=q.n;if(g.trap[x]){a=Math.floor(a/2);g.trap[x]=0;if(host)fx(g,'boum',{n:x,o:q.o})}
    const f=FORTS.includes(x)?1.6:1.1,d=g.n[x]*f;
    if(a>d){const old=g.own[x];g.own[x]=q.o;g.n[x]=Math.max(1,a-d);g.taken[q.o]++;if(host)fx(g,'pris',{n:x,o:q.o,v:old})}
    else{g.n[x]=(d-a)/f;if(host)fx(g,'choc',{n:x,o:q.o})}
  }
  if(g.crate===x&&g.own[x]===q.o){g.crate=-1;g.n[x]+=15;if(host)fx(g,'caisse',{n:x,o:q.o})}
}
function step(g,dt,host){
  g.t+=dt;if(g.t<0)return;
  const rush=g.t>DUR-RUSH?2:1;
  for(let x=0;x<K;x++)if(g.own[x]>=0&&g.n[x]<CAP)g.n[x]=Math.min(CAP,g.n[x]+dt*.62*rush*(g.rich.includes(x)?2:1));
  for(const q of g.grp)q.d+=SPEED*dt;
  const done=g.grp.filter(q=>q.d>=plen(q.p)).sort((a,b)=>a.id-b.id);if(done.length){g.grp=g.grp.filter(q=>!done.includes(q));done.forEach(q=>arrive(g,q,host))}
  g.gauge=g.gauge.map(v=>Math.min(GAUGE,v+dt*rush));
  g.raid=g.raid.filter(r=>{if(g.t<r.t)return true;g.n[r.n]=Math.max(1,g.n[r.n]/2.5);if(host)fx(g,'rafle',{n:r.n,o:g.own[r.n]});return false});
  if(!host)return;
  g.back.forEach((b,i)=>{ // personne ne reste sur la touche : on revient en 4 secondes
    const alive=count(g,i)||g.grp.some(q=>q.o===i);
    if(alive)g.back[i]=0;else if(!b)g.back[i]=g.t+4;
    else if(g.t>=b){const c=M.ids.filter(x=>x!==g.crate).sort((x,y)=>g.n[x]*(g.own[x]<0?.4:1)-g.n[y]*(g.own[y]<0?.4:1))[0];g.own[c]=i;g.n[c]=16;g.trap[c]=0;g.back[i]=0;g.gauge[i]=GAUGE;fx(g,'retour',{n:c,o:i})}
  });
  if(g.t>=g.ev&&g.t<DUR-8){
    g.ev=g.t+17+Math.random()*6;
    const lead=g.back.map((_,i)=>i).sort((a,b)=>count(g,b)-count(g,a))[0],big=M.ids.filter(x=>g.own[x]===lead).sort((a,b)=>g.n[b]-g.n[a])[0];
    if(g.crate<0&&Math.random()<.65||big===undefined){const f=M.ids.filter(x=>g.own[x]<0),z=f.length?f:M.ids.filter(x=>g.own[x]!==lead);g.crate=rnd(z.length?z:M.ids);fx(g,'largage',{n:g.crate})}
    else if(!g.raid.length){g.raid.push({n:big,t:g.t+5});fx(g,'sirene',{n:big,o:-1})}
  }
}
const ranking=g=>g.gauge.map((_,i)=>i).sort((a,b)=>count(g,b)-count(g,a)||M.ids.reduce((s,x)=>s+(g.own[x]===b?g.n[x]:0)-(g.own[x]===a?g.n[x]:0),0));
function bot(g,i){ // un ordre raisonnable, pas parfait
  const mine=M.ids.filter(x=>g.own[x]===i);if(!mine.length)return null;
  if(g.gauge[i]>=GAUGE&&Math.random()<.5){
    const foes=M.ids.filter(x=>g.own[x]>=0&&g.own[x]!==i).sort((a,b)=>g.n[b]-g.n[a]),fr=mine.filter(x=>M.adj[x].some(y=>g.own[y]!==i)).sort((a,b)=>g.n[a]-g.n[b]);
    const k=rnd(['renfort','piege','police']);if(k==='police'&&foes.length)return {k,n:foes[0]};if(fr.length)return {k:k==='piege'&&!g.trap[fr[0]]?'piege':'renfort',n:fr[0]};
  }
  let best=null,bs=.4;
  for(const a of mine){const raid=g.raid.some(r=>r.n===a);if(g.n[a]<5)continue;
    for(const b of M.adj[a]){
      if(g.own[b]===i){if(raid||M.adj[a].every(z=>g.own[z]===i)&&g.n[a]>12){const s=(raid?6:1.2)+Math.random();if(s>bs){bs=s;best={k:'go',a,b,all:true}}}continue}
      const d=g.n[b]*(FORTS.includes(b)?1.5:1)+(g.own[b]>=0?1.5:0),inc=g.grp.filter(q=>q.o===i&&q.p[q.p.length-1]===b).reduce((s,q)=>s+q.n,0);if(inc>d)continue;
      const half=Math.floor(g.n[a]/2),all=half<=d;if((all?Math.floor(g.n[a]):half)+inc<=d+1)continue;
      const s=3-d*.12+(g.rich.includes(b)?1.5:0)+(g.crate===b?3:0)+(g.own[b]>=0?.8:0)-(all?1:0)+Math.random()*1.5;if(s>bs){bs=s;best={k:'go',a,b,all}}
    }}
  return best;
}
if(typeof module!=='undefined')module.exports={M,K,DUR,newGame,step,order,bot,count,ranking,route};
