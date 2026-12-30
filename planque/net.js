// Liaison entre téléphones par trois relais publics à la fois : le plus rapide gagne, les doublons sont jetés.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const Net={clis:[],room:'',pid:'',online:false,last:0,seen:{},ids:new Set(),on:{}};
const T=x=>'laplanque-mb/v3/'+Net.room+'/'+x,uid=()=>Math.random().toString(36).slice(2,10);
Net.send=(k,o,keep=false,qos=0)=>{const m=JSON.stringify(o);Net.clis.forEach(c=>c.connected&&c.publish(T(k),m,{qos,retain:keep}))};
Net.open=(room,pid)=>{
  Net.close();Net.room=room;Net.pid=pid;Net.last=Date.now();
  Net.clis=BROKERS.map(u=>{
    const c=mqtt.connect(u,{reconnectPeriod:1500,connectTimeout:8000});
    const link=()=>{const o=Net.clis.some(k=>k.connected);if(o!==Net.online){Net.online=o;Net.last=Date.now();Net.on.link()}};
    c.on('connect',()=>c.subscribe(['s','a','p','e'].map(T),{qos:1},()=>{link();Net.on.hello2()}));c.on('close',link);c.on('error',()=>{});
    c.on('message',(t,p)=>{let x;try{x=JSON.parse(p)}catch(e){return}if(!x||typeof x!=='object')return;const k=t.slice(t.lastIndexOf('/')+1);
      if(k==='s')return Net.on.state(x);
      if(x.id){if(Net.ids.has(x.id))return;Net.ids.add(x.id);if(Net.ids.size>800)Net.ids=new Set([...Net.ids].slice(-300))}
      if(x.pid===pid||typeof x.pid!=='string'||x.pid.length>12)return;Net.seen[x.pid]=x.bye?0:Date.now();
      ({p:Net.on.hello,a:Net.on.order,e:Net.on.emote}[k]||(()=>{}))(x)});
    return c});
};
Net.close=()=>{const o=Net.clis;Net.clis=[];Net.online=false;Net.seen={};o.forEach(c=>c.end(true))};
Net.wake=()=>{Net.last=Date.now();Net.clis.forEach(c=>{if(c.connected)c.subscribe(T('s'),{qos:1});else c.reconnect&&c.reconnect()})};
const isInt=(x,a=0,b=1e6)=>Number.isInteger(x)&&x>=a&&x<=b,num=(x,a=-10,b=1e5)=>typeof x==='number'&&x>=a&&x<=b;
function valid(s){ // relais public : on vérifie tout ce qui arrive
  try{
    if(s.v!==1||!isInt(s.ep)||!isInt(s.sq,0,1e9)||typeof s.host!=='string'||!['salon','jeu','fin','traque','casse'].includes(s.stage))return false;
    const P=s.players;if(!Array.isArray(P)||P.length<1||P.length>4||!P.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&p.name.length<=12&&isInt(p.look,0,5)&&isInt(p.hat,0,3)&&isInt(p.wins,0,9999)))return false;
    if(s.ack!==undefined&&(!s.ack||typeof s.ack!=='object'||!Object.values(s.ack).every(x=>isInt(x,0,1e12))))return false;if(s.stage==='traque')return typeof s.ext==='string'&&/^[a-z0-9]{1,8}$/.test(s.ext);if(s.stage==='salon')return true;if(s.stage==='casse')return P.length>1&&validB(s.b,P.length);const g=s.g,nd=x=>isInt(x,0,K-1),pl=x=>isInt(x,0,P.length-1),ar=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
    return num(g.t,-10,DUR+20)&&ar(g.own,K,x=>x===-1||pl(x))&&ar(g.n,K,x=>num(x,0))&&ar(g.trap,K,x=>x===0||x===1)&&g.rich.every(nd)&&ar(g.gauge,P.length,x=>num(x,0,99))&&ar(g.back,P.length,x=>num(x,0))&&ar(g.taken,P.length,x=>isInt(x))&&(g.crate===-1||nd(g.crate))&&num(g.ev)&&isInt(g.gid)&&isInt(g.fid)
      &&Array.isArray(g.grp)&&g.grp.length<90&&g.grp.every(q=>isInt(q.id)&&pl(q.o)&&num(q.n,0)&&num(q.d,0)&&Array.isArray(q.p)&&q.p.length>1&&q.p.length<=K&&q.p.every(nd))&&Array.isArray(g.raid)&&g.raid.every(r=>nd(r.n)&&num(r.t))&&Array.isArray(g.fx)&&g.fx.every(f=>isInt(f.id)&&nd(f.n)&&typeof f.t==='string'&&(f.o===undefined||f.o===-1||pl(f.o)));
  }catch(e){return false}
}
