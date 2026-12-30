// personnages originaux, dessinés en SVG (pieds en 0,0 ; hauteur ~46)
const TINT=['#ff4d6d','#a06bff','#2fd18a','#ff9f1c'];
const TINTC=['#4cc9ff','#ffc54d','#ff7ac8','#7ee05a'];
function hero(kind,look){
  const thief=kind==='f',c=(thief?TINT:TINTC)[look]||TINT[0];
  const leg=(x,cl,col)=>`<g class="${cl}" style="transform-origin:${x}px -13px"><rect x="${x-2.6}" y="-13" width="5.2" height="11" rx="2" fill="${col}"/><path d="M${x-3} -3h6q3 0 3 3h-9z" fill="#0b0f1f"/></g>`;
  let o='<ellipse cx="0" cy="0" rx="12" ry="3.5" fill="#000" opacity=".4"/>';
  if(!thief)o+='<path class="beam" d="M10 -20L52 -34L52 -4z" fill="#fff3b0" opacity=".18"/>';
  o+=leg(-4,'legL',thief?'#232b45':'#182a55')+leg(4,'legR',thief?'#232b45':'#182a55')+'<g class="torso">';
  if(thief){
    o+=`<circle cx="-11" cy="-22" r="8" fill="#a98452" stroke="#0b0f1f" stroke-width="1.2"/><path d="M-13 -30l4-2 1 4z" fill="#a98452"/><text x="-11.5" y="-19" font-size="8" font-weight="800" text-anchor="middle" fill="#3a2a10">€</text>`;
    o+='<rect x="-8.5" y="-27" width="17" height="16" rx="6" fill="#f4f4f8" stroke="#0b0f1f" stroke-width="1.2"/><path d="M-8 -22h16M-8.5 -17h17" stroke="#141a30" stroke-width="2.6"/>';
    o+='<g class="arm"><path d="M5 -23q9 2 6 9" fill="none" stroke="#141a30" stroke-width="4" stroke-linecap="round"/><circle cx="11" cy="-13" r="2.6" fill="#0b0f1f"/></g>';
    o+=`<circle cy="-35" r="9.5" fill="#ffd2a8" stroke="#0b0f1f" stroke-width="1.2"/><path d="M-9.6 -37h19.2v5.4q-9.6 3-19.2 0z" fill="#12172b"/><g class="eyes"><ellipse cx="-1" cy="-34.6" rx="2.2" ry="1.8" fill="#fff"/><ellipse cx="5.5" cy="-34.6" rx="2.2" ry="1.8" fill="#fff"/><circle cx="-.4" cy="-34.6" r=".9"/><circle cx="6.1" cy="-34.6" r=".9"/></g><path d="M0 -29q3 2 6-.5" fill="none" stroke="#5a2b14" stroke-width="1.1" stroke-linecap="round"/>`;
    o+=`<path d="M-10 -39q1-11 10-11t10 11q-10-3-20 0z" fill="${c}" stroke="#0b0f1f" stroke-width="1.2"/><circle cy="-50.5" r="2.6" fill="${c}"/><path d="M-8 -27q8 4 16 0l1 3q-9 4-18 0z" fill="${c}"/>`;
  }else{
    o+='<path d="M-9 -24q9-6 18 0l1.5 14h-21z" fill="#2756c9" stroke="#0b0f1f" stroke-width="1.2"/><path d="M0 -27v17" stroke="#163a92" stroke-width="1.4"/><circle cx="2.6" cy="-21" r="1.1" fill="#ffd45a"/><circle cx="2.6" cy="-17" r="1.1" fill="#ffd45a"/><rect x="-10" y="-14" width="20" height="3" fill="#10162b"/>';
    o+=`<path d="M-7 -23l2-3 2 3-2 3z" fill="${c}"/><g class="arm"><path d="M6 -23q6 3 5 4" fill="none" stroke="#2756c9" stroke-width="4.4" stroke-linecap="round"/><rect x="9" y="-22.5" width="8" height="4.4" rx="1.5" fill="#cfd6e8" stroke="#0b0f1f"/></g>`;
    o+='<circle cy="-34" r="9.5" fill="#f1bd91" stroke="#0b0f1f" stroke-width="1.2"/><g class="eyes"><circle cx="0" cy="-35" r="1.3"/><circle cx="5.8" cy="-35" r="1.3"/></g><path d="M-1 -30q4-2.5 4.5 0q.5-2.5 5 0q-2 3-4.8 1q-2.5 2-4.7-1z" fill="#4a2c1d"/>';
    o+=`<path d="M-11 -40q0-10 11-10t11 10z" fill="#173a8f" stroke="#0b0f1f" stroke-width="1.2"/><rect x="-11" y="-42" width="22" height="3.4" fill="${c}"/><path d="M-4 -39h18q-2 4-12 2z" fill="#0b0f1f"/><circle cy="-45.5" r="2.4" fill="#ffd45a"/>`;
  }
  return o+'</g>';
}
const portrait=(kind,look,h=110,cls='')=>`<svg class="hero ${cls}" viewBox="-28 -56 56 62" height="${h}" width="${h*56/62}">${hero(kind,look)}</svg>`;
