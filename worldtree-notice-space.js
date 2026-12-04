import {position,activeProp} from './worldtree-journey.js?v=quickstaff101';
import {SCENES} from './worldtree-journey-world.js?v=quickstaff101';
import {foePosition} from './worldtree-journey-combat.js?v=quickstaff101';
import {urosPosition} from './worldtree-uros.js?v=quickstaff101';
import {pressPosition} from './worldtree-archive.js?v=folio96';
import {pulsePoint} from './worldtree-patrol.js?v=foundry68';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {reflectionNoticeZones} from './worldtree-reflection-view.js?v=court99';

const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const padded=o=>{
 const gap=o.gap??8;
 if(o.ring){const outer=o.radius+o.thickness/2+gap;return {...o,outer,inner:Math.max(0,o.radius-o.thickness/2-gap),x:o.cx-outer,y:o.cy-outer,w:outer*2,h:outer*2};}
 return {x:o.x-gap,y:o.y-gap,w:o.w+2*gap,h:o.h+2*gap};
};
function touches(r,o){
 if(!o.ring)return overlaps(r,o);
 const near=Math.hypot(Math.max(r.x-o.cx,0,o.cx-r.x-r.w),Math.max(r.y-o.cy,0,o.cy-r.y-r.h));
 const far=Math.hypot(Math.max(Math.abs(r.x-o.cx),Math.abs(r.x+r.w-o.cx)),Math.max(Math.abs(r.y-o.cy),Math.abs(r.y+r.h-o.cy)));
 return near<=o.outer&&far>=o.inner;
}
const fits=(r,b)=>r.x>=b.x&&r.y>=b.y&&r.x+r.w<=b.x+b.w+.01&&r.y+r.h<=b.y+b.h+.01;
// Keep a readable card in a genuinely empty rectangle. Once placed, hold its
// position until an actor/tell reaches it; stable UI edges precede moving edges.
export function noticePosition(size,bounds,obstacles,preferred,previous=null){
 const {w,h}=size;if(w>bounds.w||h>bounds.h||!w||!h)return null;
 const occupied=obstacles.filter(o=>o.ring||o.w>0&&o.h>0).map(padded).filter(o=>overlaps(o,bounds));
 const clear=r=>fits(r,bounds)&&!occupied.some(o=>touches(r,o));
 if(previous&&previous.w===w&&previous.h===h&&clear(previous))return previous;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const x0=bounds.x,x1=bounds.x+bounds.w-w,y0=bounds.y,y1=bounds.y+bounds.h-h;
 const px=clamp(preferred.x,x0,x1),py=clamp(preferred.y,y0,y1);
 const unique=(values,lo,hi)=>[...new Set(values.map(v=>clamp(Math.round(v),lo,hi)))];
 const edges=list=>({xs:list.flatMap(o=>[o.x-w,o.x+o.w]),ys:list.flatMap(o=>[o.y-h,o.y+o.h])});
 const fixed=edges(obstacles.filter(o=>o.fixed).map(padded)),moving=edges(occupied);
 function choose(extra){
  const xs=unique([px,x0,x1,(x0+x1)/2,...fixed.xs,...extra.xs],x0,x1);
  const ys=unique([py,y0,y1,(y0+y1)/2,...fixed.ys,...extra.ys],y0,y1);
  let best=null;
  for(const x of xs)for(const y of ys){
   const r={x,y,w,h};if(!clear(r))continue;
   const score=(x-px)**2+1.2*(y-py)**2;
   if(!best||score<best.score)best={...r,score};
  }
  return best&&{x:best.x,y:best.y,w,h};
 }
 return choose({xs:[],ys:[]})??choose(moving);
}

const residents=new Set(['mistletoe','erpin','royalErpin','eshur','gabia','naia','ifrit','posher','wardPosher','belita','maison','sari','veroo']);
// World rectangles follow the same interpolated feet as the field. They only
// reserve space for the UI; they never move, reveal or change a game actor.
export function noticeZones(s){
 const p=position(s),zones=[{x:p.x-.45,y:p.y-.75,w:1.9,h:2.0,gap:10}];
 const body=(at,w=1.9,h=2.05)=>zones.push({x:at.x+.5-w/2,y:at.y+1-h,w,h});
 const ground=at=>{if(at)zones.push({x:at.x-.2,y:at.y+.35,w:1.4,h:1.05});};
 if(s.melee){const [dx,dy]=DIRECTIONS[s.melee.face];body({x:p.x+dx*.8,y:p.y+dy*.8},2,2.1);}
 if(s.events.some(e=>e.type==='acquire'&&!e.stowed&&s.clock-e.t<2))zones.push({x:p.x-.9,y:p.y-1.8,w:3,h:3});
 for(const o of SCENES[s.scene].props)if(residents.has(o.kind)&&activeProp(s,o))body(o);
 for(const e of s.foes){
  if(!e.hp)continue;body(foePosition(e,s.clock));
  if(['wind','strike'].includes(e.phase))for(const at of e.targets)ground(at);
 }
 for(const shot of s.pulses)if(shot.fired)body(pulsePoint(shot,s.clock),1.6,2.1);
 for(const bead of s.beads)body(bead.p,1.4,1.7);
 zones.push(...reflectionNoticeZones(s,p));
 if(s.compositor?.book){body(pressPosition(s),2.8,3.1);ground(s.compositor.aim);}
 const b=s.uros;
 if(b){
  body(urosPosition(s),3.4,3.9);
  if(['aim','loose'].includes(b.phase))ground(b.aim);
  for(const mark of b.marks)if(!mark.fell||s.clock-mark.fire<.3)ground(mark);
  for(const shot of b.shots)body(shot,1.6,2.1);
  if(b.pin?.at)body(b.pin.at,2.5,2.5);
  if(b.phase==='rootWave'&&b.wave)zones.push({ring:true,cx:b.wave.origin.x+.5,cy:b.wave.origin.y+.88,radius:b.wave.radius,thickness:.4});
 }
 return zones;
}
