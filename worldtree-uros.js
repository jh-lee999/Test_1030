import {beginFork,drawnTowardRoot,thornTime} from './worldtree-thorn.js?v=utility204';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {towards} from './worldtree-facing.js?v=turn11';
import {nearestPoint} from './worldtree-journey-combat.js?v=landing249b';
import {foeInvulnerable,markFoeHurt} from './worldtree-foe-hurt.js?v=combat201';
import {recoveringContact} from './worldtree-contact-feedback.js?v=combat201';
import {finishReflection} from './worldtree-glass.js?v=reflect247';

export const UROS_HP=8;
const perches=[{x:12,y:6},{x:9,y:7},{x:15,y:7}];
const clamp=v=>Math.min(1,Math.max(0,v));
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const event=(s,type,at,more={})=>s.events.push({type,t:s.clock,at:{...at},...more});
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const unit=(dx,dy)=>{const d=Math.hypot(dx,dy)||1;return {x:dx/d,y:dy/d};};
const mapFloor=(map,p)=>map.tiles[Math.round(p.y)]?.[Math.round(p.x)]==='.';
function phase(s,name,duration){
 const b=s.uros;b.phase=name;b.since=s.clock;b.until=s.clock+duration;
}
export function enterUros(s,savedHp){
 s.bossPellet=null;s.uros=null;
 if(s.scene!=='heartwell'||s.root.defeated)return;
 const checkpoint=s.root.marks?4:UROS_HP;
 const hp=Number.isInteger(savedHp)&&savedHp>checkpoint-4&&savedHp<=checkpoint?savedHp:checkpoint;
 s.uros={p:{...perches[0]},from:null,to:null,perch:0,face:'down',hp,phase:'rise',since:s.clock,until:s.clock+1.1,
  turn:0,pin:null,primed:false,shots:[],marks:[],wave:null,aim:null,openHits:0,lastStrike:-4,hitAt:-4,shieldAt:-5};
}
export function urosPosition(s,time=s.clock){
 const b=s.uros;if(!b)return null;
 const hauled=drawnTowardRoot(s,time);if(hauled)return hauled;
 if(b.phase!=='float'||!b.to)return b.p;
 const u=clamp((time-b.since)/(b.until-b.since));return mix(b.from,b.to,u*u*(3-2*u));
}
export function coverBetween(map,from,to){
 return map.props.some(o=>o.kind==='rootStump'&&length(nearestPoint(from,to,o),o)<.60);
}
function applyHit(s,power,notify){
 const b=s.uros,before=b.hp;b.hp=Math.max(0,b.hp-power);b.hitAt=s.clock;markFoeHurt(b,s.clock);
 event(s,'urosHit',urosPosition(s),{heavy:power>1});s.revision++;
 if(!b.hp){
  s.root.defeated=true;s.root.marks=1;s.hp=Math.max(s.hp,2);s.immuneUntil=s.clock+2;s.focus=false;
  b.shots=[];b.marks=[];b.wave=null;b.pin=null;b.primed=false;phase(s,'fall',1.38);event(s,'urosDown',b.p);
  notify(s,'우로스의 갈래 사이에서 시위가 끊겼다. 세계수 뿌리를 조이던 붉은 실이 바닥으로 떨어진다.',5.7);return;
 }
 if(before>4&&b.hp<=4){
  s.root.marks=1;b.primed=true;event(s,'urosCrack',b.p);notify(s,'우로스의 첫 고리가 갈라졌다. 붉은 빛이 뿌리 밑으로 내려간다.',3.2);
 }
}
export function urosOpening(s){
 const b=s.uros;
 return !!b?.hp&&!foeInvulnerable(b,s.clock)&&['open','stun'].includes(b.phase)&&b.openHits<2&&s.clock-b.lastStrike>=.15;
}
export function strikeUros(s,power,at,notify){
 const b=s.uros;if(!b?.hp||length(urosPosition(s),at)>.86)return false;
 if(foeInvulnerable(b,s.clock)){recoveringContact(s,b,at);return true;}
 if(!urosOpening(s)){
  if(s.clock-b.shieldAt>.29){b.shieldAt=s.clock;event(s,'urosShield',urosPosition(s));}
  return true;
 }
 const dealt=Math.min(2-b.openHits,power);b.openHits+=dealt;b.lastStrike=s.clock;applyHit(s,dealt,notify);return true;
}
function reflectedHit(s,notify){
 const b=s.uros;if(foeInvulnerable(b,s.clock))return;
 const before=b.hp;applyHit(s,s.upgrades?.has('crown')?2:1,notify);
 if(b.hp){
  finishReflection(s,{keepHeld:true});
  b.marks=[];b.wave=null;b.openHits=0;b.lastStrike=-1;phase(s,'stun',2.0);
  event(s,'urosStagger',b.p);if(before!==5)notify(s,'되돌아간 탄환이 가시 지팡이의 두 갈래 사이에서 터졌다. 붉은 고리가 풀린다.',2.1);
 }
}
function trackPellet(s,t0,notify){
 const shot=s.bossPellet,b=s.uros;if(!shot||!b.hp)return;
 const a=mix(shot.from,shot.to,clamp((t0-shot.t)/shot.flight)),z=mix(shot.from,shot.to,clamp((s.clock-shot.t)/shot.flight));
 const monster=urosPosition(s),hit=nearestPoint(a,z,monster);
 if(length(hit,monster)<.59){
  const hp=b.hp;strikeUros(s,1,monster,notify);shot.surface=b.hp<hp?'foe':'shield';shot.boss=true;
  shot.to=hit;shot.flight=Math.max(.001,length(shot.from,hit)*.038);s.bossPellet=null;
 }else if(s.clock>=shot.t+shot.flight)s.bossPellet=null;
}
function arrow(s,origin,at){
 const d=unit(at.x-origin.x,at.y-origin.y),v=5.45;
 s.uros.shots.push({x:origin.x+d.x*.52,y:origin.y+d.y*.52,vx:d.x*v,vy:d.y*v,turned:false,age:0,origin:{...origin},span:length(origin,at)});
 event(s,'urosLoose',origin);
}
function travelArrows(s,map,hero,dt,notify,injure){
 const b=s.uros;
 for(const shot of b.shots){
  const a={x:shot.x,y:shot.y},z={x:a.x+shot.vx*dt,y:a.y+shot.vy*dt};shot.age+=dt;
  const wall=!mapFloor(map,z)||coverBetween(map,a,z);
  if(wall){event(s,'arrowBark',z);shot.gone=true;continue;}
  if(shot.turned){
   const at=urosPosition(s),hit=nearestPoint(a,z,at);
   if(length(hit,at)<.73){shot.gone=true;reflectedHit(s,notify);if(!b.hp)return;continue;}
  }else if(length(nearestPoint(a,z,hero),hero)<.54){
   if(s.focus&&s.equipped==='crown'){
    const at=urosPosition(s),toward=unit(at.x-hero.x,at.y-hero.y),[dx,dy]=DIRECTIONS[s.face];
    // The faceted stone catches a fan within the aimed quadrant. A wrong
    // bearing still sends a visible arrow in that direction.
    const matches=dx*toward.x+dy*toward.y>=.67,dir=matches?toward:{x:dx,y:dy};
    shot.vx=dir.x*7.15;shot.vy=dir.y*7.15;shot.x=hero.x+dir.x*.53;shot.y=hero.y+dir.y*.53;shot.turned=true;shot.origin={...hero};shot.span=length(hero,at);
    event(s,'returnLight',hero,{face:s.face});continue;
   }
   if(!s.motion?.dash)injure(s,hero,'금빛 탄환이 스쳤다. 시위가 팽팽해지는 순간을 보고 옆으로 피할 수 있다.','arrow',shot.origin);
   if(s.uros!==b)return;shot.gone=true;continue;
  }
  shot.x=z.x;shot.y=z.y;if(shot.age>5.3)shot.gone=true;
 }
 b.shots=b.shots.filter(a=>!a.gone);
}
function shadowAim(s,map,hero){
 if(!s.worn||s.motion)return {...hero};
 const choices=[[2,0],[-2,0],[0,2],[0,-2]];
 for(const [dx,dy] of choices){const p={x:Math.round(hero.x)+dx,y:Math.round(hero.y)+dy};if(mapFloor(map,p))return p;}
 return {...hero};
}
function mark(s,map,hero){
 const b=s.uros,p=shadowAim(s,map,hero),tiles=[];
 const add=(dx,dy,delay)=>{const q={x:Math.round(p.x)+dx,y:Math.round(p.y)+dy};if(mapFloor(map,q))tiles.push({...q,fire:s.clock+1.12+delay,fell:false});};
 add(0,0,0);const cross=b.turn%2?[[1,0],[-1,0]]:[[0,1],[0,-1]];
 for(const [i,[dx,dy]] of cross.entries())add(dx,dy,.18+i*.15);
 b.marks=tiles;phase(s,'rain',1.78);event(s,'urosSign',p);
}
function nextAttack(s,map,hero){
 const b=s.uros,pattern=b.hp>4?['gold','rain']:['gold','wave','rain','fork'];
 const type=pattern[b.turn++%pattern.length];b.openHits=0;
 const target=shadowAim(s,map,hero);b.face=towards(target.x-b.p.x,target.y-b.p.y,'down');
 if(type==='gold'){
  b.aim=target;phase(s,'aim',b.hp>4?1.05:.90);event(s,'urosNock',b.p);return;
 }
 if(type==='rain'){mark(s,map,hero);return;}
 if(type==='fork'){beginFork(s,map,b.p,target);return;}
 phase(s,'rootWind',1.0);b.wave={origin:{...b.p},radius:0,last:0,hit:false};event(s,'urosRoot',b.p);
}
function openWindow(s,seconds){s.uros.openHits=0;phase(s,'open',seconds);}
function relocate(s){
 const b=s.uros;b.from={...b.p};b.perch=(b.perch+1)%perches.length;b.to={...perches[b.perch]};
 b.face=towards(b.to.x-b.p.x,b.to.y-b.p.y,b.face);phase(s,'float',.79);
}
function progressUros(s,map,hero){
 const b=s.uros;
 switch(b.phase){
  case 'rise':case 'watch':nextAttack(s,map,hero);break;
  case 'aim':arrow(s,b.p,b.aim);phase(s,'loose',1.85);break;
  case 'loose':openWindow(s,1.12);break;
  case 'rain':b.marks=[];openWindow(s,1.37);break;
  case 'rootWind':phase(s,'rootWave',1.78);event(s,'rootWave',b.p);break;
  case 'rootWave':b.wave=null;openWindow(s,1.60);break;
  case 'open':case 'stun':
  if(b.primed){b.primed=false;b.turn=0;beginFork(s,map,b.p,shadowAim(s,map,hero));}
  else relocate(s);break;
  case 'float':b.p={...b.to};b.to=null;b.from=null;phase(s,'watch',.52);break;
  case 'fall':s.uros=null;break;
 }
}
export function urosTime(s,map,hero,t0,dt,notify,injure){
 const b=s.uros;if(!b)return;
 if(!b.hp){if(s.clock>=b.until)s.uros=null;return;}
 trackPellet(s,t0,notify);if(!b.hp)return;
 travelArrows(s,map,hero,dt,notify,injure);if(!b.hp||s.uros!==b)return;
 if(thornTime(s,map,hero,notify,injure,applyHit))return;
 if(b.phase==='aim'&&s.clock-b.since<.35){
  b.aim=shadowAim(s,map,hero);b.face=towards(b.aim.x-b.p.x,b.aim.y-b.p.y,'down');
 }
 for(const m of b.marks){
  if(!m.fell&&s.clock>=m.fire){
   m.fell=true;event(s,'urosThorn',m);
   if(length(hero,m)<.76&&!s.motion?.dash)injure(s,hero,'붉은 씨앗이 떨어졌다. 꽃잎이 오므라들기 전에 자리를 옮길 수 있다.','seed');
   if(s.uros!==b)return;
  }
 }
 if(b.phase==='rootWave'){
  const wave=b.wave;wave.last=wave.radius;wave.radius=(s.clock-b.since)*5.85;
  const d=length(hero,wave.origin);
  if(!wave.hit&&d>=wave.last-.31&&d<=wave.radius+.31&&!coverBetween(map,wave.origin,hero)){
   wave.hit=true;if(!s.motion?.dash)injure(s,hero,'뿌리의 불길이 퍼졌다. 굵은 그루터기 뒤로 숨거나 활로 불턱을 건너자.','wave',wave.origin);
   if(s.uros!==b)return;
  }
 }
 if(s.clock+1e-8>=b.until)progressUros(s,map,hero);
}
