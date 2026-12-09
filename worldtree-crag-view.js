import {SCREE} from './worldtree-highpass.js?v=support240';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {CRAG_ROLLER,cragPosition} from './worldtree-crag.js?v=crag76';
import {foePosition} from './worldtree-journey-combat.js?v=landing249b';
import {encounterArrival} from './worldtree-sentry-view.js?v=landing249b';

const hero=butterBounds;
// Include the original whole body, raised health/counter marks, axe and tumble
// rotation. This is a framing envelope, never a new collision footprint.
const body=(id,p)=>({id,left:p.x-.9,right:p.x+1.9,top:p.y-1.8,bottom:p.y+1.25});
const slab=p=>({id:'crag-slab',left:p.x-.5,right:p.x+1.5,top:p.y-.8,bottom:p.y+1.2});
const impact=()=>({id:'crag-impact',left:SCREE.x-.8,right:SCREE.x+1.8,top:SCREE.y-1.5,bottom:SCREE.y+1.2});

export function cragPackComposition(s,p){
 if(s.scene!=='highpass'||p.y<=5.5||p.x>=16)return null;
 const live=[hero(p)];
 if(!s.trails.roller&&Math.hypot(p.x-CRAG_ROLLER.x,p.y-CRAG_ROLLER.y)<5)live.push(slab(CRAG_ROLLER));
 for(const e of s.foes){
  if(e.hp<=0)continue;const at=foePosition(e,s.clock);
  if(Math.hypot(at.x-p.x,at.y-p.y)>5.5)continue;
  live.push(body('crag-foe:'+e.id,at));
  if(['wind','strike'].includes(e.phase))for(const q of e.targets)
   live.push({id:'crag-aim:'+e.id,left:q.x-.2,right:q.x+1.2,top:q.y+.4,bottom:q.y+1.3});
 }
 if(live.length===1)return null;
 const landing=encounterArrival(s),landmarks=[...live];
 if(landing)landmarks.push({...hero(landing.to),id:'arrival'});
 return {id:'sentry-fight',context:'crag-pack',landmarks,liveLandmarks:live,
  dashSeconds:landing?.seconds??0,dashDistance:landing?Math.hypot(landing.to.x-p.x,landing.to.y-p.y):0};
}

export function cragRollComposition(s,p){
 if(s.scene!=='highpass')return null;
 const roll=s.events?.findLast(e=>e.type==='cragRoll');if(!roll)return null;
 const age=s.clock-roll.t,contact=roll.prep+roll.travel;
 if(age<0||age>contact+.9)return null;
 const live=[hero(p)],landmarks=[],at=cragPosition(s);
 if(at)live.push(slab(at));
 // Plan the short pan during the lifting pose, before the slab and struck
 // creature leave the usual nearby-enemy follow. Keep the destination steady.
 landmarks.push({id:'crag-path',left:Math.min(roll.at.x,roll.to.x)-.5,right:Math.max(roll.at.x,roll.to.x)+1.5,
  top:Math.min(roll.at.y,roll.to.y)-.8,bottom:Math.max(roll.at.y,roll.to.y)+1.2},impact());
 if(age>=contact-.08)live.push(impact());
 if(s.motion?.to)landmarks.push({...hero(s.motion.to),id:'arrival'});
 for(const e of s.foes){
  if(e.hp<=0&&s.clock-e.hitAt>.35)continue;
  const where=foePosition(e,s.clock),struck=roll.touched.includes(e.id);
  if(!struck&&Math.hypot(where.x-p.x,where.y-p.y)>5.5)continue;
  live.push(body('crag-foe:'+e.id,where));
  if(struck&&e.shove?.end)landmarks.push(body('crag-landing:'+e.id,e.shove.end));
  if(['wind','strike'].includes(e.phase))for(const q of e.targets)
   live.push({id:'crag-aim:'+e.id,left:q.x-.2,right:q.x+1.2,top:q.y+.4,bottom:q.y+1.3});
 }
 // Reuse the existing safe, eased combat camera. Its live envelopes prevent
 // a moving figure from sliding under a control while the planned pan settles.
 return {id:'sentry-fight',context:'crag-roll',landmarks:[...live,...landmarks],liveLandmarks:live,dashSeconds:0,dashDistance:0};
}
