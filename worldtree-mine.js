import {same,dist} from './worldtree-world.js?v=relic23';
import {WINCH,YARD,SPAN,gapAt} from './worldtree-journey-world.js?v=fieldcraft26';

export const CART_SPEED=4.8, PIN_FALL=.48, BRIDGE_TIME=.65;
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const length=path=>path.slice(1).reduce((sum,b,i)=>sum+distance(path[i],b),0);
const stemLength=length(YARD.stem);
const journey=branch=>[...YARD.stem,...YARD[branch].slice(1)];
export function rigState(data,bow){
 const prev=data.rig;
 // Old saves used the entry reveal itself to open the service hatch.
 const open=bow||(!prev&&Array.isArray(data.revealed)&&data.revealed.includes('entry'))||prev?.open===true;
 return {exposed:open||prev?.exposed===true,open,track:prev?.track==='receiving'?'receiving':'siding',docked:bow||prev?.docked===true};
}
export function grate(scene,p){return scene==='entry'&&same(p,WINCH.grate)||scene==='cache'&&same(p,YARD.grate);}
export function pit(scene,p){
 if(scene==='cache')return p.x>=7&&p.x<=18&&p.y<=9;
 if(scene==='gallery')return gapAt(p)||(p.x===SPAN.right&&p.y>=SPAN.top&&p.y<=SPAN.bottom&&p.y!==SPAN.lane);
 return false;
}
export function safeBridge(s,p){return s.latches.has('practice')&&p.y===SPAN.lane&&gapAt(p);}
export function mineBlocked(s,p,jumping=false){
 if(grate(s.scene,p)||s.scene==='entry'&&same(p,WINCH.pin))return true;
 if(!pit(s.scene,p))return false;
 return !(s.scene==='gallery'&&(safeBridge(s,p)||jumping&&s.leap));
}
export function canLeap(s,delta,tiles){
 const {x,y}=s.p,[dx,dy]=delta;
 if(s.scene!=='gallery'||dy!==0||s.latches.has('practice')||y!==SPAN.lane)return false;
 return (x===SPAN.left&&x+dx*tiles===SPAN.right)||(x===SPAN.right&&x+dx*tiles===SPAN.left);
}
export function target(s,p){
 if(s.scene==='entry'&&same(p,WINCH.pin))return 'pin';
 if(s.scene==='cache'&&same(p,YARD.brake))return 'brake';
 return null;
}
export function examineRig(s,notify){
 if(s.scene!=='entry')return false;
 if(s.rig.open){notify(s,'쇠줄이 늘어졌다. 동쪽 셔터가 열려 있다.');return true;}
 if(dist(s.p,WINCH.drum)>2){notify(s,'동쪽에서 팽팽한 쇠줄이 떨린다.');return true;}
 if(!s.rig.exposed){s.rig.exposed=true;s.revision++;}
 s.events.push({type:'trace',at:WINCH.pin,t:s.clock});
 notify(s,'기름때 밑에서 제동핀의 금이 빛난다. 쇠창살 사이로 핀이 보인다.');return true;
}
export function hitMachine(s,key,notify){
 if(key==='pin'&&!s.rig.open){
  if(!s.rig.exposed){notify(s,'돌멩이가 덮개를 스치고 떨어졌다. 옆의 권양기에 같은 무늬가 있다.');return;}
  if(s.pinAt!==null)return;
  s.pinAt=s.clock;s.events.push({type:'release',t:s.clock,at:WINCH.pin});
  notify(s,'핀이 빠졌다. 추가 내려가며 동쪽 셔터를 끌어올린다.');return;
 }
 if(key==='brake'&&!s.cart&&!s.rig.docked){
  s.cart={start:s.clock,branch:null};s.events.push({type:'roll',t:s.clock,at:YARD.brake});
  notify(s,'브레이크가 풀렸다. 광차가 분기점으로 굴러간다.');return;
 }
}
export function cartPosition(s){
 if(s.rig.docked)return {...YARD.dock};
 if(!s.cart)return {...YARD.brake};
 let run=(s.clock-s.cart.start)*CART_SPEED;
 const path=journey(s.cart.branch||s.rig.track),total=length(path);
 if(s.cart.branch==='siding'&&run>total)run=Math.max(0,total-Math.max(0,run-total-.42*CART_SPEED));
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],[bx,by]=path[i],d=distance(path[i-1],path[i]);
  if(run<=d){const f=run/d;return {x:x+(bx-x)*f,y:y+(by-y)*f};}
  run-=d;
 }
 const [x,y]=path.at(-1);return {x,y};
}
export function switchTrack(s,notify){
 s.rig.track=s.rig.track==='siding'?'receiving':'siding';s.revision++;
 s.events.push({type:'switch',t:s.clock,at:YARD.lever});
 notify(s,s.cart?.branch?'광차의 뒷바퀴까지 이미 분기점을 지났다.':s.rig.track==='receiving'?'분기날이 아래 하역장 선로에 붙었다.':'분기날이 위쪽 막다른 선로에 붙었다.');
}
export function lowerBridge(s,notify){
 if(s.latches.has('practice')){notify(s,'정비교가 양쪽 걸쇠에 단단히 걸려 있다.');return;}
 if(s.bridgeAt===null){s.bridgeAt=s.clock;s.events.push({type:'unroll',t:s.clock,at:SPAN.winch});notify(s,'철판이 펴지고 쇠줄이 팽팽해졌다. 입구에서 추가 걸리는 소리가 난다.');}
}
export function updateMine(s,notify){
 if(s.pending&&s.pending.at<=s.clock){const {key}=s.pending;s.pending=null;hitMachine(s,key,notify);}
 if(s.pinAt!==null&&s.clock-s.pinAt>=PIN_FALL){
  s.pinAt=null;s.rig.open=true;s.revealed.add('entry');s.revision++;
 }
 if(s.bridgeAt!==null&&s.clock-s.bridgeAt>=BRIDGE_TIME){
  s.bridgeAt=null;s.latches.add('practice');s.events.push({type:'latch',at:SPAN.winch,t:s.clock});s.revision++;
 }
 if(!s.cart)return;
 const run=(s.clock-s.cart.start)*CART_SPEED;
 if(!s.cart.branch&&run>=stemLength)s.cart.branch=s.rig.track;
 if(!s.cart.branch)return;
 const route=length(journey(s.cart.branch));
 if(s.cart.branch==='receiving'&&run>=route){
  s.cartRest={time:s.clock,p:YARD.dock};s.cart=null;s.rig.docked=true;s.revision++;s.events.push({type:'dock',at:YARD.dock,t:s.clock});
  notify(s,'광차가 하역대에 걸렸다. 손을 뻗으면 활이 닿는다.');
 }else if(s.cart.branch==='siding'&&run>=route*2+.42*CART_SPEED){
  s.cartRest={time:s.clock,p:YARD.brake};s.cart=null;notify(s,'막다른 선로에서 광차가 되돌아왔다. 전환기는 아래 작업로에 있다.');
 }
}
