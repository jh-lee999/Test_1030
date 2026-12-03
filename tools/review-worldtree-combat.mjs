import {game,tick,attack} from '../worldtree-journey.js';
import {staffCounterCue} from '../worldtree-strikes.js';

// Deterministic, source-informed model policies. These read enemy clocks, use
// authored starting positions and do not measure human difficulty or fun.
const rows=[];
const starts=[['southwall',{x:6,y:10},'right'],['highpass',{x:11,y:8},'left'],['gallery',{x:17,y:8},'right']];
function run(scene,p,face,dt,offset,cued=false){
 const s=game({v:1,scene,p,face,owned:['staff','bow'],equipped:'bow',latches:['practice']});
 const initial=s.foes.map(e=>e.id),events=new Set();let attacks=0;
 for(let n=0;n<Math.ceil(30/dt);n++){
  if(s.clock>=offset&&(!cued||s.foes.some(e=>e.id==='orchard-run'&&staffCounterCue(e,s.clock)))&&attack(s))attacks++;
  tick(s,dt);for(const event of s.events)events.add(event);
  if([...events].some(e=>e.type==='recover')||cued&&s.cleared.has('orchard-run'))break;
 }
 return {scene,p,face,dt,offset,policy:cued?'read-counter-cue':'hold-staff',seconds:+s.clock.toFixed(4),hp:s.hp,attacks,
  hits:[...events].filter(e=>e.type==='hurt').length,counters:[...events].filter(e=>e.type==='rebound'&&e.cause==='staff').length,
  recovered:[...events].some(e=>e.type==='recover'),cleared:initial.filter(id=>s.cleared.has(id)),orchardSpan:s.trails.orchardSpan};
}
for(const dt of [1/120,1/30,.1]){
 for(const [scene,p,face] of starts)for(const offset of [0,.1,.2,.3,.4,.5])rows.push(run(scene,p,face,dt,offset));
 rows.push(run('southwall',{x:6,y:10},'right',dt,0,true));
}
process.stdout.write(JSON.stringify({kind:'source-informed-model-policies',humanPlaytest:false,rows},null,2)+'\n');
