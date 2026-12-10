import {same,dist} from './worldtree-world.js?v=relic23';
import {WINCH,YARD,SPAN,gapAt} from './worldtree-journey-world.js?v=release291';

export const CART_SPEED=4.8, PIN_FALL=.48, BRIDGE_TIME=.65;
export const FREIGHT_PAY=3;
export const FREIGHT_LIFT_TIME=.45;
export function freightLift(s){
 if(!s.rig.freight)return 0;
 const release=s.events.findLast(e=>e.type==='weigh');
 return release?Math.max(0,Math.min(1,(s.clock-release.t)/FREIGHT_LIFT_TIME)):1;
}
export const returningFreight=phase=>['miss','buffer','recall','empty'].includes(phase);
export function freightPhase(s){
 if(s.scene!=='cache'||!s.rig.docked||!s.owned.includes('bow')||!s.latches.has('main'))return null;
 return s.rig.freight?'done':s.cart?.phase??'ready';
}
export const returnLineTaut=s=>s.latches.has('practice')||s.owned.includes('bow')&&s.trails.oreChute;
const emptyTipper={tip:0,ore:0,lift:0}, fullTipper={tip:0,ore:1,lift:1};
function travel(age,start,duration){
 const t=Math.max(0,Math.min(1,(age-start)/duration));return t*t*(3-2*t);
}
export function excavationDrive(s){
 if(!s.rig.docked)return emptyTipper;
 const dock=s.events.findLast(e=>e.type==='dock');
 if(!dock)return fullTipper;
 const age=s.clock-dock.t;
 // The bucket tips first. Only the stone landing on the pan can pull the gate.
 return {tip:travel(age,0,.27)*(1-travel(age,.50,.36)),ore:travel(age,.19,.33),lift:travel(age,.50,.40)};
}
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const length=path=>path.slice(1).reduce((sum,b,i)=>sum+distance(path[i],b),0);
const stemLength=length(YARD.stem);
const journey=branch=>[...YARD.stem,...YARD[branch].slice(1)];
const reverse=path=>[...path].reverse();
const freightPaths={
 dispatch:reverse(YARD.receiving), collect:YARD.siding, filled:reverse(YARD.siding),
 miss:reverse(YARD.stem), recall:YARD.stem, delivery:YARD.receiving, empty:YARD.receiving
};
const freightDurations=Object.fromEntries(Object.entries(freightPaths).map(([key,path])=>[key,length(path)/CART_SPEED]));
freightDurations.loading=.76;
freightDurations.buffer=.50;
const atEnd=path=>{const [x,y]=path.at(-1);return {x,y};};
const hopper=atEnd(YARD.siding);

function onRail(path,run){
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],[bx,by]=path[i],d=distance(path[i-1],path[i]);
  if(run<=d){const f=Math.max(0,run/d);return {x:x+(bx-x)*f,y:y+(by-y)*f};}
  run-=d;
 }
 return atEnd(path);
}
export function rigState(data,bow){
 const prev=data.rig;
 // Old saves used the entry reveal itself to open the service hatch.
 const open=bow||(!prev&&Array.isArray(data.revealed)&&data.revealed.includes('entry'))||prev?.open===true;
 const docked=bow||prev?.docked===true;
 return {exposed:open||prev?.exposed===true,open,track:prev?.track==='receiving'?'receiving':'siding',docked,compass:bow||docked&&prev?.compass===true,freight:bow&&prev?.freight===true};
}
export function grate(scene,p){return scene==='entry'&&same(p,WINCH.grate)||scene==='cache'&&same(p,YARD.grate);}
export function pit(scene,p){
 if(scene==='cache')return p.x>=7&&p.x<=18&&p.y<=9;
 if(scene==='gallery')return gapAt(p)||(p.x===SPAN.right&&p.y>=SPAN.top&&p.y<=SPAN.bottom&&p.y!==SPAN.lane);
 return false;
}
export function safeBridge(s,p){return s.latches.has('practice')&&p.y===SPAN.lane&&gapAt(p);}
export function mineBlocked(s,p,jumping=false,airborne=s.leap){
 if(grate(s.scene,p)||s.scene==='entry'&&same(p,WINCH.pin))return true;
 if(!pit(s.scene,p))return false;
 return !(s.scene==='gallery'&&(safeBridge(s,p)||jumping&&airborne));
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
export function openWinchCover(s,notify){
 if(s.scene!=='entry'||dist(s.p,WINCH.drum)>1)return false;
 if(Number.isFinite(s.pinAt)){notify(s,'제동추가 내려가며 셔터를 올리고 있다. 쇠줄이 멎을 때까지 기다리자.');return true;}
 if(s.rig.open){notify(s,'쇠줄이 늘어졌다. 동쪽 셔터가 열려 있다.');return true;}
 if(s.rig.exposed){notify(s,'덮개가 열려 있다. 창살 안쪽의 제동핀에 금이 가 있다.');return true;}
 s.rig.exposed=true;s.revision++;s.events.push({type:'trace',at:WINCH.pin,t:s.clock});
 notify(s,'덮개를 열었다. 금 간 제동핀까지 창살이 곧게 뚫려 있다.');return true;
}
export function hitMachine(s,key,notify){
 if(key==='pin'&&!s.rig.open){
  if(!s.rig.exposed){if(!s.events.some(e=>e.type==='rigTug'))s.events.push({type:'rigTug',life:2.3,t:s.clock});notify(s,'돌멩이가 덮개를 스치고 떨어졌다. 옆 권양기에 잡아 열 손잡이가 있다.');return;}
  if(s.pinAt!==null)return;
  s.pinAt=s.clock;s.revision++;s.events.push({type:'release',t:s.clock,at:WINCH.pin});
  notify(s,'핀이 빠졌다. 추가 내려가며 동쪽 셔터를 끌어올린다.');return;
 }
 if(key==='brake'&&!s.cart&&!s.rig.docked){
  s.cart={start:s.clock,branch:null};s.events.push({type:'roll',t:s.clock,at:YARD.brake});
  notify(s,'브레이크가 풀렸다. 광차가 분기점으로 굴러간다.');return;
 }
}
export function cartPosition(s){
 if(s.cart?.phase){
  const {phase,since}=s.cart;
  if(phase==='loading')return {...hopper};
  if(phase==='buffer')return {...YARD.brake};
  return onRail(freightPaths[phase],(s.clock-since)*CART_SPEED);
 }
 if(s.rig.docked)return {...YARD.dock};
 if(!s.cart)return {...YARD.brake};
 let run=(s.clock-s.cart.start)*CART_SPEED;
 const path=journey(s.cart.branch||s.rig.track),total=length(path);
 if(s.cart.branch==='siding'&&run>total)run=Math.max(0,total-Math.max(0,run-total-.42*CART_SPEED));
 return onRail(path,run);
}
export function dispatchFreight(s,notify){
 if(s.rig.freight){notify(s,'돌추가 하역판을 누르고 있다. 왼쪽 승강기로 지상 화물 수로에 갈 수 있다.');return;}
 if(!s.latches.has('main')){notify(s,'빈 광차 손잡이가 잠겼다. 지상 작업구의 전원이 들어오면 다시 움직일 수 있다.');return;}
 if(s.cart){
  if(returningFreight(s.cart.phase)){notify(s,s.cart.phase==='miss'?'광차는 이미 분기를 지났다. 완충기에서 돌아와 하역대에 멎으면 다시 보낼 수 있다.':'빈 광차가 하역대로 돌아오고 있다. 멎은 뒤 손잡이를 다시 밀 수 있다.');return;}
  const message=s.cart.phase==='delivery'?'광석 광차가 하역판에 들어오고 있다. 광석이 저울을 누르면 승강기가 열린다.':
   s.cart.loaded?s.rig.track==='receiving'?'광석을 실었다. 하역장으로 선로가 이어져 있다. 돌아오는 차를 기다리자.':'광석을 실었다. 전환기를 하역대 쪽에 붙여야 한다.':
   '빈 광차가 움직인다. 막다른 선로 위쪽에 광석통이 달려 있다.';
  notify(s,message);return;
 }
 s.cart={start:s.clock,since:s.clock,phase:'dispatch',loaded:false};
 s.events.push({type:'roll',at:YARD.dock,t:s.clock});
 notify(s,'빈 광차를 밀었다. 위쪽 광석통에 먼저 붙이고, 돌아올 땐 하역대로 돌리자.',4);
}
function advanceFreight(s,notify){
 const cart=s.cart,duration=freightDurations[cart.phase];
 if(s.clock-cart.since<duration)return;
 cart.since+=duration;
 switch(cart.phase){
 case 'dispatch':cart.phase=s.rig.track==='siding'?'collect':'miss';break;
 case 'collect':
  cart.phase='loading';cart.loaded=true;s.events.push({type:'oreFall',at:hopper,t:s.clock});
  notify(s,s.rig.track==='receiving'?'광석이 실렸다. 하역장으로 선로가 이어져 있다. 돌아오는 차를 기다리자.':'광석이 광차에 쏟아진다. 이제 아래 하역장으로 선로를 돌릴 때다.');break;
 case 'loading':cart.phase='filled';break;
 case 'filled':cart.phase=s.rig.track==='receiving'?'delivery':'miss';break;
 case 'miss':
  const payload=cart.loaded;
  cart.phase='buffer';cart.loaded=false;s.events.push({type:'oreSpill',loaded:payload,at:YARD.brake,t:s.clock});
  notify(s,'서쪽 완충기에 부딪혔다. 빈 광차는 하역대로 돌아온다.');break;
 case 'buffer':cart.phase='recall';break;
 case 'recall':cart.phase='empty';break;
 case 'empty':s.cart=null;s.cartRest={time:s.clock,p:YARD.dock};break;
 case 'delivery':
  s.cart=null;s.cartRest={time:s.clock,p:YARD.dock};s.rig.freight=true;s.purse.gold+=FREIGHT_PAY;s.revision++;
  s.events.push({type:'weigh',at:YARD.dock,t:s.clock});
  notify(s,'광석 무게로 하역판이 내려앉았다. 서쪽 승강기가 올라온다!　운반 수당 +3골드',4.2);break;
 }
}
export function switchTrack(s,notify){
 s.rig.track=s.rig.track==='siding'?'receiving':'siding';s.revision++;
 s.events.push({type:'switch',t:s.clock,at:YARD.lever});
 if(freightPhase(s)){notify(s,s.rig.track==='receiving'?'분기날이 아래 하역장 선로에 붙었다.':'분기날이 위쪽 광석통 선로에 붙었다.');return;}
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
 if(s.cart.phase){advanceFreight(s,notify);return;}
 const run=(s.clock-s.cart.start)*CART_SPEED;
 if(!s.cart.branch&&run>=stemLength)s.cart.branch=s.rig.track;
 if(!s.cart.branch)return;
 const route=length(journey(s.cart.branch));
 if(s.cart.branch==='receiving'&&run>=route){
  s.cartRest={time:s.clock,p:YARD.dock};s.cart=null;s.rig.docked=true;s.revision++;s.events.push({type:'dock',at:YARD.dock,t:s.clock,life:2.2});
  notify(s,'광차가 기울어 돌이 저울로 굴러떨어진다. 팽팽해진 쇠줄이 동쪽 갱도 문을 끌어올린다.');
 }else if(s.cart.branch==='siding'&&run>=route*2+.42*CART_SPEED){
  s.cartRest={time:s.clock,p:YARD.brake};s.cart=null;notify(s,'막다른 선로에서 광차가 되돌아왔다. 전환기는 아래 작업로에 있다.');
 }
}
