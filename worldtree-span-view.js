import {foePosition} from './worldtree-journey-combat.js?v=secrets194b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {fitLandmarks} from './worldtree-reflection-view.js?v=secrets194b';

// The crossing reveals this room's far-bank patrol before its first shot.
// Keep whole, committed actor steps in view rather than chasing idle bobbing.
const body=(id,p)=>({id,left:p.x-.55,right:p.x+1.55,top:p.y-.95,bottom:p.y+1.15});
const union=boxes=>({left:Math.min(...boxes.map(b=>b.left)),right:Math.max(...boxes.map(b=>b.right)),top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom))});
export function spanComposition(s,p){
 if(s.scene!=='rootLift'||!s.witch.ties.has('rootspan')||p.x<11||p.x>17.5||p.y<5.5||p.y>10.5)return null;
 const foes=s.foes.filter(e=>e.hp>0&&Math.hypot(foePosition(e,s.clock).x-p.x,foePosition(e,s.clock).y-p.y)<=6.5);
 if(!foes.length)return null;
 const landmarks=[butterBounds(p)];
 for(const e of foes){
  const points=[foePosition(e,s.clock),...(e.phase==='step'?[e.p,e.to]:[])].filter(Boolean);
  landmarks.push({id:e.id,...union(points.map(q=>body(e.id,q)))});
 }
 // Landing and a step already under way stay visible with the actors.
 if(s.motion?.to)landmarks.push({id:'arrival',left:s.motion.to.x-.55,right:s.motion.to.x+1.55,top:s.motion.to.y-.9,bottom:s.motion.to.y+1.2});
 return {id:'root-span',landmarks};
}
export function fitSpan(base,space,composition){return fitLandmarks(base,space,composition,{margin:12,gap:8,minRatio:.74,centerPortrait:false});}
