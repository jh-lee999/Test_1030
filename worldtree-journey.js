import {WALK_SECONDS,DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';
import {WINCH,YARD,SCENES,START,PROLOGUE,TRANSMISSIONS,countered} from './worldtree-journey-world.js?v=relic23';

import {rigState,examineRig,updateMine,switchTrack,lowerBridge,mineBlocked,target,canLeap} from './worldtree-mine.js?v=relic23';

export const SAVE='butter.elias-treasures.v1';
export const DOOR_SECONDS=.34, DASH_STEP=.047, DASH_TILES=4;
const floor=(map,p)=>map.tiles[p.y]?.[p.x]==='.';
const propAt=(map,p)=>map.props.find(o=>same(o,p));
const doorAt=(map,p)=>map.exits.find(e=>same(e,p));
const validFace=f=>Object.hasOwn(DIRECTIONS,f);
const known=(values,keys)=>new Set(Array.isArray(values)?values.filter(id=>keys.includes(id)):[]);
const cue=(s,text,span=3.8)=>{s.message=text;s.messageUntil=s.clock+span;s.notice++;};
function event(s,type,extra={}){s.events.push({type,t:s.clock,...extra});}
export const has=(s,id)=>s.owned.includes(id);

export function progress(s){
 return {v:1,scene:s.scene,p:{...(s.leap||s.p)},face:s.face,owned:[...s.owned],equipped:s.equipped,intro:s.intro,
  latches:[...s.latches],heard:[...s.heard],seen:[...s.seen],revealed:[...s.revealed],returned:s.returned,rig:{...s.rig}};
}
export function game(raw){
 const data=raw?.v===1?raw:{};
 const owned=Array.isArray(data.owned)&&data.owned.includes('staff')?['staff']:[];if(owned.length&&data.owned.includes('bow'))owned.push('bow');
 const latches=known(data.latches,owned.includes('bow')?['practice','main']:[]);
 if(latches.has('main'))latches.add('practice');
 let scene=owned.length&&Object.hasOwn(SCENES,data.scene)?data.scene:START.scene;
 if(scene==='gallery'&&!owned.includes('bow'))scene='cache';
 const map=SCENES[scene];
 const p=scene===data.scene&&data.p&&Number.isInteger(data.p.x)&&Number.isInteger(data.p.y)&&floor(map,data.p)&&!propAt(map,data.p)?{...data.p}:null;
 const defaultSpawn={witch:START.p,hub:{x:2,y:8},works:{x:12,y:2},entry:{x:12,y:11},cache:{x:4,y:12},gallery:{x:5,y:8}};
 const s={scene,p:p??{...defaultSpawn[scene]},face:validFace(data.face)?data.face:START.face,owned,equipped:owned.includes(data.equipped)?data.equipped:owned[0]??null,
  intro:owned.length?PROLOGUE.length:Math.max(0,Math.min(PROLOGUE.length,Number.isInteger(data.intro)?data.intro:0)),
  latches,heard:known(data.heard,Object.keys(TRANSMISSIONS)),seen:known(data.seen,Object.keys(SCENES)),revealed:known(data.revealed,Object.keys(SCENES)),
  returned:latches.has('main')&&data.returned===true,clock:0,revision:0,notice:0,message:'',messageUntil:0,doorUntil:-1,
  motion:null,dashLeft:0,dashFace:null,buffer:null,dashReady:0,shotReady:0,flashUntil:0,castAt:-5,shotAt:-5,pickupAt:-8,events:[]};
 s.rig=rigState(data,owned.includes('bow'));
 s.pending=null;s.pinAt=null;s.bridgeAt=null;s.cart=null;s.cartRest=null;s.leap=null;
 if(blocked(s,s.p)||s.scene==='entry'&&s.p.y<6&&!s.latches.has('main'))s.p={...defaultSpawn[scene]};
 s.seen.add(scene);return s;
}
export function nextIntro(s,skip=false){
 if(s.intro>=PROLOGUE.length)return;
 s.intro=skip?PROLOGUE.length:s.intro+1;s.revision++;
 if(s.intro===PROLOGUE.length)cue(s,'겨우살이　“버터, 여기야. 무너진 입구 옆으로 와 줄래?”',5);
}
export function equip(s,id){
 if(!has(s,id))return false;
 s.equipped=id;s.revision++;return true;
}
export function cycle(s){if(s.owned.length)equip(s,s.owned[(s.owned.indexOf(s.equipped)+1)%s.owned.length]);}
function receive(s,id){
 if(has(s,id))return;
 s.owned.push(id);equip(s,id);s.pickupAt=s.clock;
 event(s,'acquire',{id});cue(s,id==='staff'?'겨우살이　“마카샤의 지팡이야. 길을 못 찾겠으면 X로 비춰 봐.”':'낯선 자의 활을 얻었다.',4);
}
export function gateOpen(s,at=s.clock){
 const gate=SCENES[s.scene].gate;
 if(!gate)return false;
 if(s.latches.has(gate.id))return true;
 if(s.rig.open&&!s.latches.has('practice'))return false;
 return (!s.motion&&same(s.p,gate.plate))||at<=s.doorUntil;
}
export function exitLocked(s,door){
 if(door.trace&&!s.rig.open)return true;
 return !!((door.needs&&!has(s,door.needs))||(door.latch&&!s.latches.has(door.latch)));
}
export function blocked(s,p,arrival=s.clock,jumping=false){
 const map=SCENES[s.scene];if(!floor(map,p)||propAt(map,p)||mineBlocked(s,p,jumping))return true;
 if(map.gate&&same(map.gate.p,p)&&!gateOpen(s,arrival))return true;
 const door=doorAt(map,p);return !!door&&exitLocked(s,door);
}
function enter(s,door){
 const first=!s.seen.has(door.to);
 s.scene=door.to;s.p={...door.arrive};s.seen.add(s.scene);s.revision++;
 s.doorUntil=first&&door.to==='entry'?s.clock+DOOR_SECONDS:-1;s.flashUntil=0;s.events=[];s.dashLeft=0;s.buffer=null;
 s.sceneChanged=true;s.cart=null;s.cartRest=null;s.pending=null;s.leap=null;s.pinAt=null;s.bridgeAt=null;
 if(door.finish&&!s.returned){
  s.returned=true;cue(s,'건너편 작업구로 나왔다. 이제 이쪽에서도 시간문으로 바로 내려갈 수 있다.',5);return;
 }
 const region=SCENES[s.scene].region;
 if(TRANSMISSIONS[region]&&!s.heard.has(region)){
  s.heard.add(region);cue(s,'겨우살이　“'+TRANSMISSIONS[region]+'”',5.6);
 }else{cue(s,SCENES[s.scene].name,1.7);}
}
function lockedText(s,p){
 const door=doorAt(SCENES[s.scene],p);
 if(door?.trace)return '셔터가 케이블에 매달려 있다. 쇠줄은 서쪽 권양기에 감겨 있다.';
 if(door?.needs==='staff')return '겨우살이가 입구에서 지팡이를 건네려 한다.';
 if(door?.needs==='bow')return '활을 실은 광차가 아직 분기장 안에 있다.';
 if(door?.latch==='main')return '안쪽에서 빗장을 걸었다. 오른편 발굴구로 들어가 보자.';
 if(SCENES[s.scene].gate&&same(SCENES[s.scene].gate.p,p))return s.rig.open&&!s.latches.has('practice')?'추가 동쪽으로 내려가 쇠줄이 느슨하다. 정비교 건너편에서 감을 수 있다.':'철문이 닫혔다. 발판에 다시 올라서면 열린다.';
}
function startStep(s,face,dash=false){
 if(s.intro<PROLOGUE.length||s.motion||!validFace(face))return false;
 const map=SCENES[s.scene],next=shift(s.p,...DIRECTIONS[face]),duration=dash?DASH_STEP:WALK_SECONDS;
 if(s.face!==face){s.face=face;s.revision++;}
 if(map.gate&&same(s.p,map.gate.plate))s.doorUntil=s.clock+DOOR_SECONDS;
 if(blocked(s,next,s.clock+duration,dash)){
  const msg=lockedText(s,next);if(msg&&s.message!==msg)cue(s,msg);
  s.dashLeft=0;return false;
 }
 s.motion={from:{...s.p},to:next,face,dash,start:s.clock,duration};return true;
}
export function walk(s,face){return startStep(s,face);}
export function position(s){
 const m=s.motion;if(!m)return s.p;
 const t=Math.min(1,(s.clock-m.start)/m.duration);
 return {x:m.from.x+(m.to.x-m.from.x)*t,y:m.from.y+(m.to.y-m.from.y)*t};
}
function finishStep(s){
 const m=s.motion,map=SCENES[s.scene];s.motion=null;s.p=m.to;s.revision++;
 if(s.leap&&!mineBlocked(s,s.p,false)){s.leap=null;event(s,'land',{at:{...s.p}});}
 const gate=map.gate;
 if(gate&&same(s.p,gate.p)&&!s.latches.has(gate.id)){
  s.latches.add(gate.id);event(s,'latch',{at:gate.p});cue(s,gate.id==='main'?'문 안쪽 빗장이 풀렸다. 계단이 지상으로 이어진다.':'건넜다! 건너편 통로가 처음 본 철문 앞으로 이어진다.');
 }
 const door=doorAt(map,s.p);
 if(door){enter(s,door);return;}
 if(!m.dash&&gate&&same(s.p,gate.plate)&&!s.latches.has(gate.id))event(s,'plate',{at:s.p});
}
function dash(s){
 if(s.clock<s.dashReady)return false;
 if(canLeap(s,DIRECTIONS[s.face],DASH_TILES))s.leap={...s.p};
 s.dashReady=s.clock+.48;s.dashFace=s.face;s.dashLeft=DASH_TILES-1;
 const ok=startStep(s,s.face,true);
 if(ok)event(s,'dash',{at:{...s.p},face:s.face});
 else{s.leap=null;if(s.scene==='gallery')cue(s,'맞은편에 발 디딜 턱이 있는지 살펴보자.');}
 return ok;
}
export function use(s){
 if(s.intro<PROLOGUE.length||!s.equipped)return false;
 if(s.equipped==='bow'){
  if(s.motion){if(!s.motion.dash)s.buffer='dash';return false;}
  return dash(s);
 }
 if(s.clock<s.castAt+.3)return false;
 s.castAt=s.clock;s.flashUntil=s.clock+3;event(s,'reveal',{at:{...s.p}});
 if(examineRig(s,cue))return true;
 s.revealed.add(s.scene);s.revision++;
 const traces={witch:'바위 아래로 마녀 왕궁의 계단이 비친다.',hub:'남쪽 길바닥에 광차 바퀴 자국이 떠오른다.',works:'양쪽 작업구 아래로 같은 쇠줄이 이어진다.',cache:'광차 앞에 브레이크가 있다. 쇠창살 너머로 붉은 고리가 보인다.',gallery:'철판이 뜯겨 나간 자리다. 맞은편 턱에 남은 황동못이 빛난다.'};
 cue(s,traces[s.scene]);return true;
}
export function shoot(s){
 if(s.intro<PROLOGUE.length||s.clock<s.shotReady)return false;
 s.shotReady=s.clock+.28;s.shotAt=s.clock;
 const from={...s.p},map=SCENES[s.scene];let to=from,hit=null;
 for(let n=1;n<=5;n++){
  const p=shift(from,...DIRECTIONS[s.face],n);
  if(!floor(map,p)||propAt(map,p)||doorAt(map,p)||map.gate&&same(map.gate.p,p)&&!gateOpen(s)){
   const [dx,dy]=DIRECTIONS[s.face];to={x:p.x-dx*.45,y:p.y-dy*.45};break;
  }
  to=p;hit=target(s,p);if(hit)break;
 }
 const flight=Math.max(.045,Math.hypot(to.x-from.x,to.y-from.y)*.038);
 if(hit)s.pending={at:s.clock+flight,key:hit};
 event(s,'shot',{from,to,face:s.face,flight});return true;
}
function advanceClock(s,dt){s.clock+=dt;updateMine(s,cue);}
export function tick(s,elapsed,held=null){
 if(s.intro<PROLOGUE.length)return;
 let left=Math.max(0,Math.min(.12,elapsed));
 while(left>1e-8){
  if(!s.motion){
   if(s.buffer){s.buffer=null;dash(s);}
   if(!s.motion&&s.dashLeft){s.dashLeft--;startStep(s,s.dashFace,true);}
   if(!s.motion&&held)startStep(s,held);
   if(!s.motion){advanceClock(s,left);break;}
  }
  const m=s.motion,remaining=Math.max(0,m.start+m.duration-s.clock),dt=Math.min(remaining,left);
  advanceClock(s,dt);left-=dt;
  if(remaining-dt<1e-8){finishStep(s);if(s.sceneChanged){s.sceneChanged=false;break;}}
 }
 s.events=s.events.filter(e=>s.clock-e.t<(e.type==='acquire'?2:.85));
}
export function nearby(s){
 const map=SCENES[s.scene],front=shift(s.p,...DIRECTIONS[s.face]);
 const list=map.props.filter(p=>dist(s.p,p)<=1);return list.find(p=>same(p,front))??list[0]??null;
}
export function interact(s){
 if(s.intro<PROLOGUE.length){nextIntro(s);return;}
 const obj=nearby(s);if(!obj)return;
 switch(obj.kind){
 case 'mistletoe':if(!has(s,'staff'))receive(s,'staff');else cue(s,'겨우살이　“난 여기서 마녀들을 살필게. 지팡이를 통해 이야기하자.”');break;
 case 'drum':cue(s,s.rig.open?'권양기 추가 바닥에 닿아 있다.':s.rig.exposed?'창살 안쪽 제동핀에 가느다란 금이 나 있다.':'권양기는 팽팽하다. 덮개에 지팡이와 닮은 눈금이 있다.');break;
 case 'lever':switchTrack(s,cue);break;
 case 'dock':if(s.rig.docked&&!has(s,'bow'))receive(s,'bow');else cue(s,has(s,'bow')?'빈 광차다. 동쪽에 정비 통로가 있다.':'하역대가 비어 있다. 선로는 저쪽 광차까지 이어진다.');break;
 case 'bridgeWinch':lowerBridge(s,cue);break;
 case 'rubble':cue(s,'불탄 도서관에서 빠져나온 입구다. 버터가 밀어도 잔해는 꿈쩍하지 않는다.');break;
 case 'erpin':cue(s,countered(s.owned,'staff')?'에르핀　“버터! 처음부터 너였어? 이리 와!”':'에르핀　“심부름 왔어? 상자는 저기 두고 가!”　버터를 알아보지 못한다.');break;
 case 'palace':cue(s,'요정 왕궁. 에르핀이 정문 앞에서 바깥 소식을 기다린다.');break;
 case 'chapel':cue(s,'세계수 교단. 지하로 내려가는 문에 여섯 보물의 문장이 새겨져 있다.');break;
 case 'sign':cue(s,'남쪽은 모나티엄, 북쪽은 왕궁. 북동쪽 나무길은 유령 늪 방면이다.');break;
 case 'hoist':cue(s,'오른쪽은 발굴 유적으로 내려가는 길. 왼쪽 작업구는 안쪽에서 열게 되어 있다.');break;
 default:cue(s,obj.label+' · 다음 여정에서 이어지는 길이다.');
 }
}
export function objective(s){
 if(!has(s,'staff'))return '무너진 마녀 왕국 입구 옆에서 겨우살이에게 지팡이 받기';
 if(s.returned)return '모나티엄 귀환 완료 · 열린 작업구로 유적을 다시 방문할 수 있다';
 if(s.latches.has('main'))return '시간문 너머 계단으로 올라가 모나티엄 지상에 귀환하기';
 if(s.scene==='gallery')return s.latches.has('practice')?'북쪽 통로로 시간문에 돌아가기':'끊어진 정비교를 건너 손잡이 돌리기';
 if(s.scene==='cache')return has(s,'bow')?'동쪽 정비 통로로 가기':s.rig.docked?'하역대의 광차에서 활 회수하기':'광차에 실린 보물을 하역대로 옮기기';
 if(s.scene==='entry')return has(s,'bow')?'처음 본 시간문을 지나 지상 작업구로':s.rig.open?'열린 셔터로 내려가기':s.rig.exposed?'쇠창살 너머 제동핀 풀기':'동쪽 권양기가 셔터를 붙든 이유 찾기';
 return s.scene==='works'?'오른쪽 권양기 아래 발굴구로 내려가기':'에르피엔 외곽 남쪽 길을 따라 모나티엄 발굴장으로';
}
export function hint(s){
 const hints={witch:'무너진 문 앞의 지팡이 곁으로 가서 E를 눌러 줘.',hub:'왕궁 앞 이정표를 등지고 남쪽으로 내려가.',works:'양쪽 문 중 오른쪽이 발굴구야. 돌아올 때는 반대쪽이 될 거야.',entry:has(s,'bow')?'네 칸 앞의 철문이 닫히기 전에, 황동 발판에서 북쪽으로 질주해.':s.rig.exposed?'핀 바로 아래 창살 앞에서 북쪽을 보고 새총을 쏴 봐.':'동쪽 쇠줄을 감은 북 옆에서 지팡이를 써 봐.',cache:s.rig.docked?'남쪽 하역대에서 E로 활을 꺼내.':'아래 작업로의 전환기를 하역대 쪽으로 돌려. 광차 바로 남쪽에서 창살 너머 브레이크를 새총으로 치면 출발해.',gallery:'양쪽에 황동못이 남아 있는 한 줄만 이어져. 끊어진 턱에서 맞은편을 보고 질주한 뒤 건너편 손잡이를 돌려.'};
 return hints[s.scene];
}
