import {WALK_SECONDS,DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=journey22';
import {SCENES,START,PROLOGUE,TRANSMISSIONS,relic,countered} from './worldtree-journey-world.js?v=journey22';

export const SAVE='butter.elias-treasures.v1';
export const DOOR_SECONDS=.34, DASH_STEP=.047, DASH_TILES=4;
const floor=(map,p)=>map.tiles[p.y]?.[p.x]==='.';
const propAt=(map,p)=>map.props.find(o=>same(o,p));
const doorAt=(map,p)=>map.exits.find(e=>same(e,p));
const validFace=f=>Object.hasOwn(DIRECTIONS,f);
const ids=['staff','bow'];
const known=(values,keys)=>new Set(Array.isArray(values)?values.filter(id=>keys.includes(id)):[]);
const cue=(s,text,span=3.8)=>{s.message=text;s.messageUntil=s.clock+span;s.notice++;};
function event(s,type,extra={}){s.events.push({type,t:s.clock,...extra});}
export const has=(s,id)=>s.owned.includes(id);

export function progress(s){
 return {v:1,scene:s.scene,p:{...s.p},face:s.face,owned:[...s.owned],equipped:s.equipped,intro:s.intro,
  latches:[...s.latches],heard:[...s.heard],seen:[...s.seen],revealed:[...s.revealed],returned:s.returned};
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
 return !!gate&&(s.latches.has(gate.id)||(!s.motion&&same(s.p,gate.plate))||at<=s.doorUntil);
}
export function exitLocked(s,door){
 if(door.trace&&!s.revealed.has(s.scene)&&!has(s,'bow'))return true;
 return !!((door.needs&&!has(s,door.needs))||(door.latch&&!s.latches.has(door.latch)));
}
export function blocked(s,p,arrival=s.clock){
 const map=SCENES[s.scene];if(!floor(map,p)||propAt(map,p))return true;
 if(map.gate&&same(map.gate.p,p)&&!gateOpen(s,arrival))return true;
 const door=doorAt(map,p);return !!door&&exitLocked(s,door);
}
function enter(s,door){
 const first=!s.seen.has(door.to);
 s.scene=door.to;s.p={...door.arrive};s.seen.add(s.scene);s.revision++;
 s.doorUntil=first&&door.to==='entry'?s.clock+DOOR_SECONDS:-1;s.flashUntil=0;s.events=[];s.dashLeft=0;s.buffer=null;
 s.sceneChanged=true;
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
 if(door?.trace)return '돌판에 발자국이 끊겨 있다. 지팡이로 여기까지 비춰 보자. (X)';
 if(door?.needs==='staff')return '겨우살이가 입구에서 지팡이를 건네려 한다.';
 if(door?.needs==='bow')return '작업대 쪽에 주인 없는 활이 놓여 있다.';
 if(door?.latch==='main')return '안쪽에서 빗장을 걸었다. 오른편 발굴구로 들어가 보자.';
 if(SCENES[s.scene].gate&&same(SCENES[s.scene].gate.p,p))return '철문이 닫혔다. 발판에 다시 올라서면 열린다.';
}
function startStep(s,face,dash=false){
 if(s.intro<PROLOGUE.length||s.motion||!validFace(face))return false;
 const map=SCENES[s.scene],next=shift(s.p,...DIRECTIONS[face]),duration=dash?DASH_STEP:WALK_SECONDS;
 if(s.face!==face){s.face=face;s.revision++;}
 if(map.gate&&same(s.p,map.gate.plate))s.doorUntil=s.clock+DOOR_SECONDS;
 if(blocked(s,next,s.clock+duration)){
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
 s.dashReady=s.clock+.48;s.dashFace=s.face;s.dashLeft=DASH_TILES-1;
 const ok=startStep(s,s.face,true);if(ok)event(s,'dash',{at:{...s.p},face:s.face});return ok;
}
export function use(s){
 if(s.intro<PROLOGUE.length||!s.equipped)return false;
 if(s.equipped==='bow'){
  if(s.motion){if(!s.motion.dash)s.buffer='dash';return false;}
  return dash(s);
 }
 if(s.clock<s.castAt+.3)return false;
 s.castAt=s.clock;s.flashUntil=s.clock+3;s.revealed.add(s.scene);s.revision++;
 event(s,'reveal',{at:{...s.p}});
 const traces={witch:'지팡이에 무너진 문 안쪽이 비친다. 바위 밑 계단은 마녀 왕궁 쪽으로 이어진다.',hub:'남쪽 길바닥에 광차 바퀴 자국이 떠오른다.',works:'오른쪽 발굴구의 발자국이 왼쪽 작업구 아래로 이어진다.',entry:'지팡이 빛을 따라 발자국이 떠올랐다. 동쪽 돌판 아래로 작업실 계단이 보인다.',cache:'작업대 위의 활시위에서 붉은 흔적이 비친다.',gallery:'발판 앞 네 칸에 빛이 이어진다.'};
 cue(s,traces[s.scene]);return true;
}
export function shoot(s){
 if(s.intro<PROLOGUE.length||s.clock<s.shotReady)return false;
 s.shotReady=s.clock+.28;s.shotAt=s.clock;
 const from={...s.p},map=SCENES[s.scene];let to=from;
 for(let n=1;n<=5;n++){
  const p=shift(from,...DIRECTIONS[s.face],n);
  if(blocked(s,p)||doorAt(map,p)){const [dx,dy]=DIRECTIONS[s.face];to={x:p.x-dx*.45,y:p.y-dy*.45};break;}
  to=p;
 }
 event(s,'shot',{from,to,face:s.face});return true;
}
export function tick(s,elapsed,held=null){
 if(s.intro<PROLOGUE.length)return;
 let left=Math.max(0,Math.min(.12,elapsed));
 while(left>1e-8){
  if(!s.motion){
   if(s.buffer){s.buffer=null;dash(s);}
   if(!s.motion&&s.dashLeft){s.dashLeft--;startStep(s,s.dashFace,true);}
   if(!s.motion&&held)startStep(s,held);
   if(!s.motion){s.clock+=left;break;}
  }
  const m=s.motion,remaining=Math.max(0,m.start+m.duration-s.clock),dt=Math.min(remaining,left);
  s.clock+=dt;left-=dt;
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
 case 'bow':if(!has(s,'bow'))receive(s,'bow');else cue(s,'활이 놓여 있던 자리다. 동쪽 정비 통로로 바람이 분다.');break;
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
 if(s.scene==='gallery')return s.latches.has('practice')?'북쪽 통로로 처음 본 문 앞에 돌아가기':'발판 위에서 오른쪽을 보고 활로 질주하기';
 if(s.scene==='cache')return has(s,'bow')?'동쪽 정비 통로로 가기':'작업실에서 낯선 자의 활 찾기';
 if(s.scene==='entry')return has(s,'bow')?'발판 위에서 북쪽으로 질주해 시간문 통과하기':s.revealed.has('entry')?'동쪽 옆길로 내려가기':'지팡이로 옆 작업실의 흔적 비추기 (X)';
 return s.scene==='works'?'오른쪽 권양기 아래 발굴구로 내려가기':'에르피엔 외곽 남쪽 길을 따라 모나티엄 발굴장으로';
}
export function hint(s){
 const hints={witch:'무너진 문 앞의 지팡이 곁으로 가서 E를 눌러 줘.',hub:'왕궁 앞 이정표를 등지고 남쪽으로 내려가.',works:'양쪽 문 중 오른쪽이 발굴구야. 돌아올 때는 반대쪽이 될 거야.',entry:has(s,'bow')?'켜진 발판 위에서 시간문을 바라보고 활을 써 봐.':'오른쪽 돌판을 보면 가느다란 금이 있어. 지팡이로 비춰 볼래?',cache:'작업대를 멀리 돌아도 소리가 나는 쪽에는 길이 이어져.',gallery:'호박색 발판 위에서 오른쪽을 바라봐. 활을 고르고 X를 누르면 돼.'};
 return hints[s.scene];
}
