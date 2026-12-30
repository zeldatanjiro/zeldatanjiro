// Liaison entre téléphones. L'hôte calcule la partie ; si l'hôte disparaît, un autre téléphone prend le relais.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const Net={clis:[],room:'',pid:'',online:false,lastHost:0,seen:{},ids:new Set(),onState(){},onAction(){},onHello(){},onEmote(){},onLink(){}};
const T=x=>'laplanque-mb/traque2/'+Net.room+'/'+x;
Net.send=(k,o,retain=false)=>{const m=JSON.stringify(o);Net.clis.forEach(c=>c.connected&&c.publish(T(k),m,{qos:1,retain}))};
Net.open=(room,pid)=>{
  Net.close();Net.room=room;Net.pid=pid;Net.lastHost=Date.now();
  Net.clis=BROKERS.map(u=>{
    const c=mqtt.connect(u,{reconnectPeriod:2000,connectTimeout:8000});
    const link=()=>{const o=Net.clis.some(k=>k.connected);if(o!==Net.online){Net.online=o;if(o)Net.lastHost=Date.now();Net.onLink()}};
    c.on('connect',()=>c.subscribe(['s','a','p','e'].map(T),{qos:1},()=>{link();Net.onLink()}));
    c.on('close',link);c.on('error',()=>{});
    c.on('message',(t,p)=>{let x;try{x=JSON.parse(p)}catch(e){return}if(!x||typeof x!=='object')return;
      const k=t.slice(t.lastIndexOf('/')+1);
      if(k==='s')return Net.onState(x);
      if(x.id){if(Net.ids.has(x.id)){return}Net.ids.add(x.id)}
      if(x.pid===pid)return;
      if(typeof x.pid==='string')Net.seen[x.pid]=x.bye?0:Date.now();
      if(k==='p')Net.onHello(x);if(k==='a')Net.onAction(x);if(k==='e')Net.onEmote(x)});
    return c});
};
Net.close=()=>{const o=Net.clis;Net.clis=[];Net.online=false;Net.seen={};o.forEach(c=>c.end(true))};
Net.wake=()=>{Net.lastHost=Date.now();Net.clis.forEach(c=>{if(c.connected)c.subscribe(T('s'),{qos:1});else c.reconnect&&c.reconnect()})};
const uid=()=>Math.random().toString(36).slice(2,10);
const isInt=(x,a=-1,b=1e6)=>Number.isInteger(x)&&x>=a&&x<=b;
function validState(s){ // les données viennent d'un relais public : on vérifie tout avant de s'en servir
  try{
    if(s.v!==4||!isInt(s.epoch,0)||!isInt(s.rev,0)||!['lobby','play','recap'].includes(s.stage)||typeof s.host!=='string')return false;
    if(!Array.isArray(s.players)||s.players.length<1||s.players.length>6||!s.players.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&p.name.length<=12&&isInt(p.look,0,35)&&isInt(p.score,0)))return false;
    if(s.stage==='lobby')return true;
    const r=s.r,n=s.players.length,m=map(s.lvl),ok=x=>m.ids.includes(x),arr=(a,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
    return !!m&&isInt(s.phaseN,1)&&isInt(r.turn,1,20)&&isInt(r.max,1,20)&&['V','P'].includes(r.phase)&&arr(r.role,x=>x==='V'||x==='P')&&arr(r.pos,ok)&&arr(r.bel,a=>Array.isArray(a)&&a.every(ok))&&arr(r.heat,x=>isInt(x,-1,3))&&arr(r.moved,x=>typeof x==='boolean')&&arr(r.choix,x=>typeof x==='boolean')&&arr(r.steps,x=>isInt(x,-1,5))&&arr(r.carry,x=>isInt(x,0))&&arr(r.got,x=>isInt(x,0))&&arr(r.gain,x=>isInt(x,0))&&arr(r.out,x=>['','libre','pris','aube'].includes(x))&&arr(r.inv,x=>x&&Object.values(x).every(v=>isInt(v,0,9)))&&arr(r.spoof,x=>!x||Array.isArray(x.p)&&x.p.every(ok)&&isInt(x.k,0,9))&&[r.loot,r.seen].every(a=>Array.isArray(a)&&a.every(o=>ok(o.n)&&isInt(o.v,0,99)))&&r.bars.every(ok)&&r.traps.every(ok)&&(r.ev===''||r.ev in EVENTS)&&Array.isArray(s.fx)&&s.fx.every(f=>isInt(f.id,0)&&['n','a','b'].every(k=>f[k]===undefined||f[k]===null||ok(f[k]))&&['i','v'].every(k=>f[k]===undefined||isInt(f[k],0,99)));
  }catch(e){return false}
}
