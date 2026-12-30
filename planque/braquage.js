// Braquage : règles. Chacun a une mission, et la solution est affichée chez un autre joueur.
const CIBLES=[['La bijouterie','Facile, pour apprendre',.34,2],['Le casino','Il faut aller vite',.46,3],['La banque','Pour une équipe qui se parle bien',.6,5]]; // nom, note, alarme par seconde, gain par mission (k€)
const SALLES=['L\'entrée','Les couloirs','La salle des coffres'],QUOTA=[2,2,3],GAIN=[1,2,4],KINDS=['coffre','fils','symboles','lasers','portrait'];
const COULEURS=[['rouge','#e8455f'],['bleu','#3f7bf0'],['jaune','#ffc93c'],['vert','#1fa971'],['blanc','#ffffff'],['violet','#8b5cf0'],['orange','#f08a24'],['noir','#1b1530']];
const seedR=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function mission(k,s,lv){ // même graine = même mission sur tous les téléphones
  const R=seedR(s),int=n=>Math.floor(R()*n),mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  if(k==='coffre'){const sol=[int(10)];while(sol.length<(lv?3:2)){const x=int(10);if(Math.abs(x-sol[sol.length-1])>1)sol.push(x)}return {sol}}
  if(k==='fils'){const w=mix(COULEURS.map((_,i)=>i)).slice(0,lv>1?7:lv?6:5);return {w,sol:mix(w).slice(0,lv?3:2)}}
  if(k==='symboles'){const w=mix(Array.from({length:16},(_,i)=>i)).slice(0,9);return {w,sol:mix(w).slice(0,lv>1?4:3)}}
  if(k==='portrait'){const all=[];for(let c=0;c<6;c++)for(let h=0;h<4;h++)all.push(c+10*h);const w=[all[int(24)]],c0=w[0]%10,h0=Math.floor(w[0]/10);const near=mix(all.filter(x=>x!==w[0]&&(x%10===c0||Math.floor(x/10)===h0))),far=mix(all.filter(x=>x%10!==c0&&Math.floor(x/10)!==h0));const n=lv>1?9:lv?8:6;w.push(...near.slice(0,n-3),...far.slice(0,2));const t=w[0];return {w:mix(w),sol:[t]}}
  const n=lv>1?5:4;let x=int(n),y=n-1,last=0;const sol=[y*n+x];while(y>0||sol.length<n+1){const o=[];if(y>0)o.push([0,-1],[0,-1]);if(x>0&&last!==1)o.push([-1,0]);if(x<n-1&&last!==-1)o.push([1,0]);const [a,b]=o[int(o.length)];x+=a;y+=b;last=a;sol.push(y*n+x);if(y===0)break}
  return {n,sol};
}
const bfx=(b,t,o={})=>{b.fx=[...b.fx.slice(-9),{id:++b.fid,t,...o}]};
const newBraquage=(np,lv)=>({t:0,lv,ph:'plan',pt:0,room:0,done:0,quota:QUOTA[0]*np,al:0,cash:0,off:1,mid:0,mis:Array(np).fill(null),mt:Array(np).fill(0),dit:Array(np).fill(0),ok:Array(np).fill(0),err:Array(np).fill(0),guard:null,gn:17,car:null,vote:Array(np).fill(0),part:Array(np).fill(0),res:'',fx:[],fid:0});
const NP=b=>b.mis.length,source=(b,i)=>(i+b.off)%NP(b); // celui qui a la solution de i
const receveur=(b,j)=>(j-b.off+NP(b))%NP(b);
function donne(b,i){const old=b.mis[i]&&b.mis[i].k,others=b.mis.map(m=>m&&m.k),L=KINDS.filter(k=>k!==old),F=L.filter(k=>!others.includes(k)),k=rnd(F.length?F:L);b.mis[i]={id:++b.mid,k,s:Math.floor(Math.random()*1e9)};b.mt[i]=b.t;b.dit[i]=0}
/* fuite en voiture : 3 voies, un bouton ou deux par joueur */
const BOUT=['Gauche','Droite','Klaxon','Nitro'],boutons=(np,i)=>[0,1,2,3].filter(k=>np===3&&k===3?i===2:k%np===i);
function route3(s,lv){const R=seedR(s),L=[];let d=3.4;for(let i=0;i<(lv>1?15:lv?13:11);i++){const q=R();let r;if(i>1&&q<.2)r={t:'k'};else if(i>1&&q<.42)r={t:'b'};else{const free=Math.floor(R()*3),two=R()<.65;r={t:'v',m:[0,1,2].map(x=>x===free?0:two||x===(free+1)%3?1:0),free}}r.d=d;L.push(r);d+=Math.max(1.45,2.35-i*.07-lv*.1)}return L}
const CACHE={},rows=b=>CACHE[b.car.s]||(CACHE[b.car.s]=route3(b.car.s,b.lv));
const phase=(b,p)=>{b.ph=p;b.pt=0};
function stepB(b,dt,host,P){
  b.t+=dt;b.pt+=dt;
  if(b.ph==='plan'&&b.pt>5.5&&host){phase(b,'casse');b.mis.forEach((_,i)=>donne(b,i));b.gn=b.t+15}
  if(b.ph==='porte'&&b.pt>2.6&&host){phase(b,'casse');b.mis.forEach((_,i)=>donne(b,i));b.gn=Math.max(b.gn,b.t+7)}
  if(b.ph==='casse'){
    b.al+=dt*CIBLES[b.lv][2];
    if(host){
      if(!b.guard&&b.t>b.gn){b.guard={at:b.t+3.2,fin:b.t+6,who:Math.floor(Math.random()*NP(b)),vu:[]}}
      if(b.guard&&b.t>b.guard.fin){b.guard=null;b.gn=b.t+17+Math.random()*9}
      P.forEach((p,i)=>{const m=b.mis[i];if(!m||!(p.bot||p.off)||b.guard&&b.t>b.guard.at-.3)return;const g=P[source(b,i)],hum=!(g.bot||g.off),age=b.t-b.mt[i],need=7+m.id*7%6;
        if(hum?(b.dit[i]&&b.t-b.dit[i]>2.5||age>22):age>need)ordreB(b,i,{k:Math.random()<.06?'faux':'ok',m:m.id})});
      if(b.al>=100)fini(b,'pris');
    }}
  if(b.ph==='fuite'){const c=b.car;c.d+=dt;c.air=Math.max(0,c.air-dt);c.cool=Math.max(0,c.cool-dt);
    if(host){const L=rows(b);
      P.forEach((p,i)=>{if(!(p.bot||p.off))return;const r=L[c.i];if(!r)return;const e=r.d-c.d;for(const k of boutons(NP(b),i)){ // un ordi conduit correctement, avec un peu de retard
        if(r.t==='v'&&e<1.5&&c.l!==r.free&&k===(r.free<c.l?0:1)&&b.t>(c.b||0)){c.b=b.t+.35;ordreB(b,i,{k:'car',b:k})}
        if(r.t==='k'&&e<1.5&&!c.kl&&k===2)ordreB(b,i,{k:'car',b:2});if(r.t==='b'&&e<.6&&!c.air&&k===3)ordreB(b,i,{k:'car',b:3})}});
      while(L[c.i]&&c.d>=L[c.i].d){const r=L[c.i],bad=r.t==='v'?r.m[c.l]&&!c.air:r.t==='k'?!c.kl:!c.air;if(r.t==='k')c.kl=0;
        if(bad){b.al+=9;b.cash=Math.round(b.cash*.9);c.hit=b.t;bfx(b,'choc')}else if(r.t==='v'&&c.l===r.free&&!c.air){b.cash+=GAIN[1]*CIBLES[b.lv][3];bfx(b,'sac')}else bfx(b,'passe');c.i++}
      if(b.al>=100)fini(b,'pris');else if(c.i>=L.length&&c.d>L[L.length-1].d+1.4){phase(b,'partage');b.vote.fill(0)}}}
  if(b.ph==='partage'&&host){P.forEach((p,i)=>{if((p.bot||p.off)&&!b.vote[i]&&b.pt>2+i)b.vote[i]=Math.random()<.27?2:1});if(b.pt>14||b.vote.every(Boolean)&&b.pt>3)partage(b)}
}
function partage(b){
  const n=NP(b),v=b.vote.map(x=>x||1),tr=v.map((x,i)=>x===2?i:-1).filter(i=>i>=0),C=b.cash;b.vote=v;b.part.fill(0);
  if(!tr.length)b.part=v.map(()=>Math.round(C/n));
  else if(tr.length===1){b.part=v.map((x,i)=>i===tr[0]?Math.round(C*.8):Math.round(C*.2/(n-1)))}
  else if(tr.length<n)b.part=v.map(x=>x===2?0:Math.round(C/(n-tr.length)));
  fini(b,tr.length?tr.length===1?'traitre':'traitres':'partage');
}
function fini(b,r){if(r==='pris'){b.cash=0;b.al=100}b.res=r;b.guard=null;b.mis.fill(null);phase(b,'fin')}
function ordreB(b,i,a){
  if(!a||i<0||i>=NP(b))return false;
  if(a.k==='vu'&&b.guard&&b.t>b.guard.at-.4&&!b.guard.vu.includes(i)){b.guard.vu.push(i);b.al+=9;bfx(b,'vu',{o:i});return true}
  if(b.ph==='casse'){const m=b.mis[i];
    if(a.k==='dit'){const r=receveur(b,i);if(b.dit[r])return false;b.dit[r]=b.t;return true}
    if(!m||a.m!==m.id)return false;
    if(a.k==='faux'){b.al+=5;b.err[i]++;bfx(b,'faux',{o:i});return true}
    if(a.k==='ok'){const g=CIBLES[b.lv][3]*GAIN[b.room];b.cash+=g;b.ok[i]++;b.done++;bfx(b,'ok',{o:i,g});
      if(b.done>=b.quota){b.mis.fill(null);b.guard=null;b.room++;b.done=0;
        if(b.room>=SALLES.length){b.room=2;b.done=b.quota;phase(b,'fuite');b.car={s:Math.floor(Math.random()*1e9),d:-2.5,l:1,i:0,air:0,cool:0,kl:0,hit:-9}}
        else{b.quota=QUOTA[b.room]*NP(b);b.off=NP(b)>2?1+b.room%(NP(b)-1):1;phase(b,'porte')}}
      else donne(b,i);return true}
    return false}
  if(b.ph==='fuite'&&a.k==='car'&&boutons(NP(b),i).includes(a.b)){const c=b.car;
    if(a.b<2){const l=c.l+(a.b?1:-1);if(l<0||l>2)return false;c.l=l}
    else if(a.b===2){const r=rows(b)[c.i];bfx(b,'pouet');if(r&&r.t==='k'&&r.d-c.d<2.6)c.kl=1}
    else{if(c.cool>0)return false;c.air=1.15;c.cool=1.5;bfx(b,'nitro')}
    return true}
  if(b.ph==='partage'&&a.k==='vote'&&(a.v===1||a.v===2)&&!b.vote[i]){b.vote[i]=a.v;return true}
  return false;
}
function validB(b,n){const nb=(x,a=0,z=1e6)=>typeof x==='number'&&x>=a&&x<=z,it=(x,a=0,z=1e9)=>Number.isInteger(x)&&x>=a&&x<=z,ar=(a,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
  return nb(b.t)&&it(b.lv,0,2)&&['plan','casse','porte','fuite','partage','fin'].includes(b.ph)&&nb(b.pt)&&it(b.room,0,2)&&it(b.done,0,99)&&it(b.quota,1,99)&&nb(b.al,0,200)&&nb(b.cash)&&it(b.off,0,3)&&it(b.mid)&&ar(b.mis,m=>m===null||it(m.id)&&KINDS.includes(m.k)&&it(m.s))&&ar(b.mt,x=>nb(x))&&ar(b.dit,x=>nb(x))&&ar(b.ok,x=>it(x))&&ar(b.err,x=>it(x))&&ar(b.vote,x=>it(x,0,2))&&ar(b.part,x=>nb(x))&&nb(b.gn)&&it(b.fid)
    &&(b.guard===null||nb(b.guard.at)&&nb(b.guard.fin)&&it(b.guard.who,0,n-1)&&Array.isArray(b.guard.vu)&&b.guard.vu.every(x=>it(x,0,3)))&&(b.car===null||it(b.car.s)&&nb(b.car.d,-9,200)&&it(b.car.l,0,2)&&it(b.car.i,0,40)&&nb(b.car.air)&&nb(b.car.cool)&&nb(b.car.hit,-10))&&(b.ph!=='fuite'||!!b.car)&&['','pris','partage','traitre','traitres'].includes(b.res)&&Array.isArray(b.fx)&&b.fx.every(f=>it(f.id)&&typeof f.t==='string'&&(f.o===undefined||it(f.o,0,n-1)))}
