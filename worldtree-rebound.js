import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';

// Both the visible tell and the projectile contact use the monster's attack clock.
const runners=new Set(['raccoon','fork','raider','pumpkin']);
export const rushes=e=>runners.has(e.kind);
const opposite={left:'right',right:'left',up:'down',down:'up'};
const clamp=u=>Math.min(1,Math.max(0,u));
const lerp=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const round=p=>({x:Math.round(p.x),y:Math.round(p.y)});
export const catchesRush=(e,t)=>e.hp>0&&!e.warden&&runners.has(e.kind)&&(
 e.phase==='wind'&&t>=e.until-.36||e.phase==='strike'&&t-e.since<=.15);
export const facesRush=(e,face,t)=>e.face===opposite[face]&&catchesRush(e,t);
export const dashOpening=(e,t,face)=>e.hp>0&&!e.warden&&!e.shove&&(
 facesRush(e,face,t)||e.kind!=='drone'&&(e.phase==='resting'||e.phase==='stun'));
export const barriers={
 southwall:{x:10,y:10,key:'orchardSpan',label:'널다리 말뚝 밀기',opened:'말뚝이 부러지고 널다리가 개울 건너편에 걸렸다.'},
 gallery:{x:21,y:8,key:'oreChute',label:'배출구의 금 간 판자 밀기',opened:'판자가 꺾이고 돌추가 굴러떨어졌다. 아래에서 시간문 톱니가 맞물린다.'}
};
export const orchardBoards=p=>p.y===barriers.southwall.y&&p.x>=barriers.southwall.x&&p.x<barriers.southwall.x+3;
export function bridgeFall(s){
 if(!s.trails.orchardSpan)return 0;
 const broken=s.events.findLast(e=>e.type==='breakBarrier'&&same(e.at,barriers.southwall));
 return broken?clamp((s.clock-broken.t)/.28):1;
}
export function breakBarrier(s,at,cause,face){
 const bar=barriers[s.scene];
 if(!bar||!at||!same(bar,at)||s.trails[bar.key])return false;
 s.trails[bar.key]=true;s.revision++;s.events.push({type:'breakBarrier',at:{x:bar.x,y:bar.y},cause,face,t:s.clock,life:1.1});return true;
}
export function rushBarrier(s,e){
 const bar=barriers[s.scene];
 if(!bar||s.trails[bar.key]||!e.tip||e.kind!=='raccoon'&&e.kind!=='raider')return;
 const next=shift(e.tip,...DIRECTIONS[e.face]);
 if(same(next,bar)&&Math.abs(bar.x-e.p.x)+Math.abs(bar.y-e.p.y)<=e.spec.reach){
  breakBarrier(s,bar,'rush',e.face);s.events.push({type:'bodyImpact',at:{...e.tip},face:e.face,t:s.clock});
 }
}
export function flyingPosition(e,t){
 const shove=e.shove;if(!shove)return null;
 const u=clamp((t-e.since)/(e.until-e.since));
 if(e.phase==='tumble')return lerp(shove.from,shove.end,u*(2-u));
 if(e.phase==='righting')return lerp(shove.end,shove.home,u);
 return e.p;
}
export function launchFoe(s,e,face,at,solid,cause){
 const [dx,dy]=DIRECTIONS[face],cell=round(at);
 let end=cell,wall=null;
 for(let i=1;i<=(cause==='weight'?2:4);i++){
  const next=shift(cell,dx,dy,i);
  if(solid(next)){wall=next;break;}
  if([s.p,s.motion?.from,s.motion?.to].some(p=>p&&Math.hypot(next.x-p.x,next.y-p.y)<.68))break;
  end=next;
 }
 // A recoil at point-blank range still has a short, readable impact pose.
 // Recover where the impact left the creature. Its regular navigation can
 // then walk around bodies and obstacles instead of sliding back through them.
 e.shove={from:{...at},end,home:{...end},face,wall,cause,touched:new Set()};
 e.phase='tumble';e.since=s.clock;e.until=s.clock+.12+.069*Math.hypot(end.x-at.x,end.y-at.y);
 e.tip=null;e.targets=[];e.connected=true;e.hitAt=s.clock;e.hitFace=face;
 s.events.push({type:'rebound',at:{...at},face,cause,t:s.clock});
}
function bodyContact(a,b,p,q){
 // Closest approach of two moving bodies over this tick, including a long frame.
 const x=a.x-p.x,y=a.y-p.y,dx=(b.x-a.x)-(q.x-p.x),dy=(b.y-a.y)-(q.y-p.y);
 const length=dx*dx+dy*dy,u=length?clamp(-(x*dx+y*dy)/length):0;
 return (x+dx*u)**2+(y+dy*u)**2<.73**2;
}
export function advanceShove(s,e,before,loc,hurt){
 const shove=e.shove;
 if(e.phase==='tumble'){
  const from=loc(e,before),to=loc(e,s.clock);
  for(const other of s.foes){
   if(other===e||!other.hp||shove.touched.has(other.id)||other.shove||!bodyContact(from,to,loc(other,before),loc(other,s.clock)))continue;
   shove.touched.add(other.id);hurt(s,other,2,shove.face,'collision');
   s.events.push({type:'bodyImpact',at:loc(other,s.clock),face:shove.face,t:s.clock});
  }
  if(s.clock<e.until)return;
  breakBarrier(s,shove.wall,'foe',shove.face);e.p={...shove.end};
  if(shove.wall)s.events.push({type:'bodyImpact',at:{...e.p},face:shove.face,t:s.clock});
  hurt(s,e,shove.wall||shove.touched.size||shove.cause==='weight'?2:1,shove.face,'collision');
  if(!e.hp){if(shove.touched.size)s.purse.treats.add(e.id);e.shove=null;return;}
  e.phase='stun';e.since=s.clock;e.until=s.clock+(e.guardian&&shove.cause==='weight'?1.8:.85);
 }else if(s.clock>=e.until){
  if(e.phase==='stun'&&!same(shove.end,shove.home)){
   e.phase='righting';e.since=s.clock;e.until=s.clock+.18*Math.hypot(shove.end.x-shove.home.x,shove.end.y-shove.home.y);
  }else{
   e.p={...shove.home};e.shove=null;e.phase='rest';e.tip=null;e.targets=[];e.since=s.clock;e.until=s.clock+.38;
  }
 }
}
