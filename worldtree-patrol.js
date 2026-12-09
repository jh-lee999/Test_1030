import {DIRECTIONS} from './worldtree-world.js?v=relic23';

export const LOCK_TIME=.46;
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const unit=q=>Math.max(0,Math.min(1,q));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const groundPixel=p=>({x:(p.x+.5)*32,y:(p.y+.88)*32});

export function firstCover(from,target,solid){
 const dx=target.x-from.x,dy=target.y-from.y,sx=Math.sign(dx),sy=Math.sign(dy);
 let x=Math.round(from.x),y=Math.round(from.y);
 const nextX=()=>sx?(x+sx*.5-from.x)/dx:Infinity,nextY=()=>sy?(y+sy*.5-from.y)/dy:Infinity;
 for(;;){
  const tx=nextX(),ty=nextY(),t=Math.min(tx,ty);
  if(t>1)return null;
  const crossX=tx<=ty+1e-9,crossY=ty<=tx+1e-9;
  // A shot skimming a closed corner still hits the nearer face of the obstacle.
  if(crossX&&crossY&&(solid({x:x+sx,y})||solid({x,y:y+sy})))return mix(from,target,Math.max(0,t-.008));
  if(crossX)x+=sx;if(crossY)y+=sy;
  if(solid({x,y}))return mix(from,target,Math.max(0,t-.008));
 }
}
export const clearAim=(from,to,solid,reach=4.65)=>gap(from,to)<=reach&&!firstCover(from,to,solid);
export function aimAt(e,p){
 e.tip={...p};e.targets=[{x:Math.round(p.x),y:Math.round(p.y)}];
 if(e.sentry&&e.hp<=e.spec.hp/2){
  const [dx,dy]=DIRECTIONS[e.face];
  e.targets=[{...p},{x:p.x-dy,y:p.y+dx},{x:p.x+dy,y:p.y-dx}];
 }
}
export function pulseOrigin(e,barrel){
 const [dx,dy]=DIRECTIONS[e.face],side=barrel?1:-1;
 return {x:e.p.x+dx*.18-dy*.15*side,y:e.p.y+dy*.18+dx*.15*side};
}
export function releasePair(s,e,t){
 const spread=e.sentry&&e.hp<=e.spec.hp/2;
 // Shared only by this actual discharge. Equal owners/timestamps from another
 // discharge still get a distinct object; nothing is saved or kept by the hero.
 const volley={owner:e.id,scene:s.scene,start:t,end:t};
 for(let barrel=0;barrel<(spread?3:2);barrel++){
  const target=spread?e.targets[barrel]:e.tip,from=pulseOrigin(e,barrel%2),distance=gap(from,target);
  const shot={owner:e.id,barrel:barrel%2,base:{...e.p},face:e.face,from,to:{...target},start:t+barrel*(spread?.18:.15),duration:.23+distance*.061,fired:false,volley};
  volley.end=Math.max(volley.end,shot.start+shot.duration);s.pulses.push(shot);
 }
}
export function pulsePoint(shot,time){return mix(shot.from,shot.to,unit((time-shot.start)/shot.duration));}
export function advancePulses(s,before,fromHero,hero,solid,hit,actions=null){
 if(!s.pulses.length)return;
 const current=s.pulses,remaining=[];
 for(const shot of current){
  if(!shot.fired){
   const source=s.foes.find(e=>e.id===shot.owner);
   if(!source?.hp||source.phase!=='strike')continue;
   if(s.clock<shot.start){remaining.push(shot);continue;}
   shot.fired=true;s.events.push({type:'dronePulse',at:shot.from,t:s.clock});
  }
  const a=pulsePoint(shot,Math.max(before,shot.start)),b=pulsePoint(shot,s.clock),cover=firstCover(a,b,solid),landing=shot.start+shot.duration;
  if(!cover&&s.clock+1e-8<landing){remaining.push(shot);continue;}
  const end=cover??shot.to;
  s.events.push({type:'pulseLand',owner:shot.owner,at:{...end},cover:!!cover,...(shot.returned?{returned:true}:{}),t:s.clock});
  if(!cover){
   if(shot.returned){actions?.returned?.(s,end,shot,landing,solid);continue;}
   const u=unit((landing-before)/(s.clock-before||1)),at=mix(fromHero,hero,u);
   if(gap(at,end)<.60){
    const reply=actions?.reflect?.(s,at,shot,landing);
    if(reply){
     // Check the small birth-frame flight too; the next tick must not skip
     // a nearby wall between reflection time and the current frame's end.
     const blocked=firstCover(reply.from,pulsePoint(reply,s.clock),solid);
     if(blocked)s.events.push({type:'pulseLand',owner:reply.owner,at:blocked,cover:true,returned:true,t:s.clock});
     else remaining.push(reply);
    }else if(!actions?.guard?.(s,at,shot,landing)&&hit(at,shot))return;
   }
  }
 }
 s.pulses=remaining;
}
export function shieldFaces(e,incoming){
 if(e.kind!=='guard'||e.phase!=='wind')return false;
 const [x,y]=DIRECTIONS[e.face],[dx,dy]=DIRECTIONS[incoming];
 return x*dx+y*dy<0;
}
