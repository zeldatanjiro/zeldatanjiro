let ac=null;
function tone(f,t=.12,delay=0,type='triangle',vol=.12,to){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.linearRampToValueAtTime(to,s+t);g.gain.setValueAtTime(vol,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+t)}catch(e){}}
const SND={step:()=>{tone(180,.07);tone(150,.07,.18)},tap:()=>tone(520,.07),
  alarm:()=>{for(let i=0;i<4;i++)tone(620,.3,i*.3,'sawtooth',.08,980)},radar:()=>{tone(1200,.5,0,'sine',.12,500);tone(900,.4,.55,'sine',.07)},
  smoke:()=>tone(300,.5,0,'sawtooth',.05,60),drone:()=>tone(220,1,0,'square',.04,330),bar:()=>{tone(90,.25,0,'square',.15)},tram:()=>{tone(880,.2);tone(660,.3,.2)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.14)),turn:()=>{tone(660,.1);tone(990,.18,.1)}};
const later=(ms,f)=>setTimeout(f,ms);
function svgEl(layer,markup){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=markup;layer.appendChild(g);return g}
function tween(ms,f,done){const t0=performance.now();(function step(t){const k=Math.min(1,Math.max(0,(t-t0)/ms));f(k<.5?2*k*k:1-2*(1-k)**2);if(k<1)requestAnimationFrame(step);else done&&done()})(t0)}
const at=(el,x,y,extra='')=>el.setAttribute('transform',`translate(${x} ${y}) ${extra}`);
function fxRadar(layer,x,y,d){
  const g=svgEl(layer,`<circle r="1" fill="#4cc9ff" fill-opacity=".12" stroke="#4cc9ff" stroke-width="4"/><path d="M0 0L130 0A130 130 0 0 1 92 92z" fill="#4cc9ff" opacity=".25"/><g><circle r="17" fill="#4cc9ff"/><text y="7" font-size="20" font-weight="800" text-anchor="middle" fill="#04213a"></text></g>`);
  at(g,x,y);const [c,sw,b]=g.children;b.querySelector('text').textContent=d;at(b,0,-62);
  tween(1500,k=>{c.setAttribute('r',20+k*(30+d*48));c.setAttribute('stroke-opacity',1-k*.7);sw.setAttribute('transform',`rotate(${k*400})`);sw.setAttribute('opacity',.3*(1-k))},()=>later(900,()=>g.remove()));
}
function fxPuff(layer,x,y,col,n=14){
  for(let i=0;i<n;i++){const g=svgEl(layer,`<circle r="${5+Math.random()*9}" fill="${col}"/>`),a=Math.random()*7,r=15+Math.random()*40;
    tween(900+Math.random()*600,k=>{at(g,x+Math.cos(a)*r*k,y-10+Math.sin(a)*r*k-k*15);g.setAttribute('opacity',.85*(1-k))},()=>g.remove())}
}
function fxSpark(layer,x,y){
  for(let i=0;i<16;i++){const g=svgEl(layer,'<path d="M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2z" fill="#ffe27a"/>'),a=i/16*6.283;
    tween(900,k=>{at(g,x+Math.cos(a)*55*k,y-14+Math.sin(a)*55*k,`scale(${1.3-k}) rotate(${k*200})`)},()=>g.remove())}
}
function fxDrone(layer,x,y){
  const g=svgEl(layer,'<path d="M0 6L-18 42H18z" fill="#4cc9ff" opacity=".25"/><rect x="-9" y="-5" width="18" height="10" rx="4" fill="#dfe6ff"/><path d="M-9 0L-17-7M9 0L17-7" stroke="#dfe6ff" stroke-width="2"/><ellipse class="spin" cx="-17" cy="-8" rx="10" ry="2" fill="#fff"/><ellipse class="spin" cx="17" cy="-8" rx="10" ry="2" fill="#fff"/><circle r="2.5" fill="#ff4d6d"/>');
  tween(1100,k=>at(g,-30+(x+30)*k,-20+(y-18)*k),()=>later(1100,()=>tween(700,k=>{at(g,x+(440-x)*k,y-38-80*k)},()=>g.remove())));
}
function fxHeli(layer,x,y,look){
  const g=svgEl(layer,`<g transform="scale(1.25)"><path d="M0 0V26" stroke="#d9b36c" stroke-width="2"/><g transform="translate(0 52) scale(.7)">${hero('f',look)}</g><path d="M-22-10Q0-26 24-12Q30 2 8 5H-12Q-24 2-22-10z" fill="#ffc54d" stroke="#0b0f1f" stroke-width="2"/><path d="M-20-8L-48-14V-6L-20 0z" fill="#ffc54d" stroke="#0b0f1f"/><path d="M6-16Q22-14 22-6H6z" fill="#8fe0ff"/><ellipse class="spin" cx="0" cy="-23" rx="36" ry="2.5" fill="#fff"/><path d="M0-19v-4" stroke="#fff" stroke-width="2"/></g>`);
  tween(1000,k=>at(g,460+(x-460)*k,y-75),()=>later(500,()=>tween(1600,k=>at(g,x-480*k,y-75-220*k),()=>g.remove())));
}
function fxTram(layer,a,b){
  const g=svgEl(layer,'<rect x="-20" y="-20" width="40" height="17" rx="6" fill="#3ee6a8" stroke="#05281b" stroke-width="2"/><path d="M-14-16h8v6h-8zM-3-16h8v6h-8zM8-16h7v6H8z" fill="#eafff7"/><circle cx="-11" cy="-2" r="3" fill="#111"/><circle cx="11" cy="-2" r="3" fill="#111"/>');
  tween(1200,k=>at(g,a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k),()=>g.remove());
}
function fxBar(layer,x,y){const g=svgEl(layer,'<text font-size="34" text-anchor="middle">🚧</text>');tween(450,k=>at(g,x,y-130*(1-k)+8),()=>{fxPuff(layer,x,y+8,'#b9a684',8);g.remove()})}
function confetti(root){for(let i=0;i<70;i++){const c=document.createElement('div');c.className='confetti';c.style.cssText=`left:${Math.random()*100}%;background:${['#ffc54d','#ff4d6d','#4cc9ff','#2fd18a','#fff'][i%5]};animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()*.6}s`;root.appendChild(c);later(4500,()=>c.remove())}}
