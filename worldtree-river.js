import {STONE_SECONDS,LIFT_SECONDS,weightAt} from './worldtree-weight-motion.js?v=sluice82';
import {maxHealth} from './worldtree-health.js?v=foundry68';
import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {FORD,SLUICES,lakeFloodCell} from './worldtree-journey-world.js?v=orchard263';

export function waterworks(raw={},owned=[]){
 const sword=owned.includes('sword');
 function index(key){
  const n=raw?.[key];return sword&&Number.isInteger(n)?Math.max(0,Math.min(n,SLUICES[key].groove.length-1)):0;
 }
 const rubble=sword&&raw?.rubble===true;
 return {spring:sword||owned.includes('bow')&&raw?.spring===true,hearth:index('hearth'),lake:index('lake'),rubble,letter:rubble&&raw?.letter===true};
}
export function freeWater(s,id){
 const rail=SLUICES[id];return rail?s.water[id]===rail.groove.length-1:s.water[id]===true;
}
const stoneSeconds=STONE_SECONDS,liftSeconds=LIFT_SECONDS;
const unit=v=>Math.max(0,Math.min(1,v));
const lastPush=s=>s.events.findLast(e=>e.type==='push');
export function sluiceLift(s,id=s.scene){
 if(!freeWater(s,id))return 0;
 const push=id===s.scene&&SLUICES[id]&&lastPush(s);
 return push?unit((s.clock-push.t-stoneSeconds)/liftSeconds):1;
}
export function interveningSluice(s,door){
 const id=door.viaSluice;if(!id||sluiceLift(s,id)===1)return null;
 const gate=SLUICES[id].gate,[dx,dy]=DIRECTIONS[door.face];
 // A player already on the far bank can walk out through the open doorway.
 if(s.scene===id&&s.p.x>=0&&(s.p.x-gate.x)*dx+(s.p.y-gate.y)*dy>0)return null;
 return gate;
}
export function weightPosition(s){
 const rail=SLUICES[s.scene];if(!rail)return null;
 const at=rail.groove[s.water[s.scene]],push=lastPush(s);if(!push)return at;
 return weightAt(push,s.clock);
}
export function weightApproach(s){
 const groove=SLUICES[s.scene]?.groove;if(!groove)return null;
 const index=s.water[s.scene],stone=groove[index],next=groove[index+1];if(!next)return null;
 const dx=next.x-stone.x,dy=next.y-stone.y;
 return {stone,dx,dy,stand:shift(stone,-dx,-dy),side:dx>0?'왼쪽':dx<0?'오른쪽':dy<0?'아래쪽':'위쪽'};
}
export function weightPrompt(s){
 const work=weightApproach(s);
 if(!work||!same(shift(s.p,...DIRECTIONS[s.face]),work.stone))return null;
 const groove=SLUICES[s.scene].groove,dest=shift(work.stone,...DIRECTIONS[s.face]);
 const canPush=s.owned.includes('sword')&&groove.some((p,i)=>Math.abs(i-s.water[s.scene])===1&&same(p,dest));
 return {...work.stone,kind:'weightNotch',useTool:canPush?'sword':null,label:canPush?'검으로 돌추 밀기':'돌추의 홈 살피기'};
}
export function weightHint(s){
 const work=weightApproach(s);
 if(!work)return '돌추가 받침에 걸려 있다.';
 return '돌추 '+work.side+' 바닥에 칼자국이 깊다. 거기서 검을 받치면 홈을 따라 밀 수 있다.';
}
export function weightLead(s){
 const {stand,side}=weightApproach(s);
 return [s.scene==='hearth'?'검으로 돌추를 받침에 밀어 넣기':'호숫가의 돌추를 꺾인 홈 끝까지 밀기','돌추 밑의 홈이 빈 받침까지 이어져. 칼이 닿았던 모서리가 반질반질해.','지금은 돌추 '+side+'에 서서 돌을 향해 검을 받쳐 봐.',stand.x,stand.y];
}
export function fordGap(p){return p.x>FORD.west&&p.x<FORD.east&&FORD.rows.includes(p.y);}
export function fordJump(s,[dx,dy],length){
 if(s.scene!=='falls'||dy!==0||!FORD.rows.includes(s.p.y))return false;
 return s.p.x===FORD.west&&s.p.x+dx*length===FORD.east||s.p.x===FORD.east&&s.p.x+dx*length===FORD.west;
}
export function waterSolid(s,p,jumping=false,airborne=s.leap){
 if(s.scene==='falls')return fordGap(p)&&!(jumping&&airborne);
 if(s.scene==='lake'&&lakeFloodCell(p)&&sluiceLift(s)<1)return true;
 const rail=SLUICES[s.scene];if(!rail)return false;
 if(same(p,rail.groove[s.water[s.scene]])||same(p,rail.gate)&&sluiceLift(s)<1)return true;
 const push=lastPush(s);
 return !!push&&s.clock-push.t<stoneSeconds&&same(p,push.from);
}
export function pushStone(s,notify){
 const front=shift(s.p,...DIRECTIONS[s.face]);
 if(s.scene==='witch'&&same(front,{x:11,y:3})&&!s.water.rubble){
  s.water.rubble=true;s.revision++;s.events.push({type:'clear',at:front,t:s.clock});
  notify(s,'지렛대처럼 칼을 받치자 잔해가 굴러갔다. 계단 아래서 등불이 흔들린다.');return true;
 }
 const rail=SLUICES[s.scene];if(!rail)return false;
 const index=s.water[s.scene],stone=rail.groove[index];if(!same(front,stone))return false;
 if(freeWater(s,s.scene)){notify(s,'돌추가 홈에 걸렸다. 수문 아래로 걸어갈 수 있다.');return true;}
 const dest=shift(stone,...DIRECTIONS[s.face]),next=rail.groove.findIndex(cell=>same(cell,dest));
 if(next<0||Math.abs(next-index)!==1){notify(s,weightHint(s));return true;}
 s.water[s.scene]=next;s.revision++;s.events.push({type:'push',from:stone,at:dest,seated:freeWater(s,s.scene),t:s.clock});
 if(freeWater(s,s.scene))notify(s,s.scene==='hearth'?'돌추가 받침에 걸리고 남쪽 물막이가 올라갔다. 선착장으로 바로 나갈 수 있다.':'수문이 올라가며 물이 빠졌다. 드러난 서쪽 여울길은 에르피엔으로 이어진다.');
 else notify(s,next===2?'홈이 북쪽으로 꺾여 있다. 바퀴 자국이 거기서 끝난다.':'돌추가 홈을 따라 한 칸 밀렸다.');
 return true;
}
function partMist(s){
 const first=!s.water.spring;
 s.water.spring=true;s.events=s.events.filter(e=>e.type!=='spring');
 s.events.push({type:'spring',at:{x:7,y:3},opened:first,life:7.2,t:s.clock});s.revision++;
}
export function mistPrompt(s){
 if(s.motion||s.scene!=='lake'||s.water.spring||!s.owned.includes('bow')||s.face!=='up'||s.p.x!==7||s.p.y<4||s.p.y>5)return null;
 return {x:7,y:3,kind:'caveMist',label:'안개 너머 길 살피기'};
}
export function inspectMist(s,notify){
 if(!mistPrompt(s))return false;
 partMist(s);notify(s,'물가에 다가서자 옅은 안개 너머로 발 디딜 턱이 보인다. 바위굴 안에서 물소리가 난다.');return true;
}
export function visitSpirit(s,who,receive,notify){
 if(who==='naia'){
  s.hp=maxHealth(s);s.revision++;
  const first=!s.water.spring;
  if(first||!s.owned.includes('sword'))partMist(s);
  if(first)notify(s,'나이아　“히히, 이프리트를 찾는 거야? 저 바위굴의 가비아한테 물어봐. 안개는 내가 걷어 줄게~” 체력이 찼다.');
  else notify(s,s.owned.includes('sword')?'나이아　“어라~ 벌써 돌아왔네? 물 한 모금 하고 가. 이번엔 안 놀릴 테니까, 히히.” 시원한 호숫물로 체력을 회복했다.':'나이아　“가비아는 아직 저 바위굴에 있을걸? 잠깐, 물부터 마시고 가~ 장난 안 칠게!” 시원한 호숫물로 체력을 회복했다.');
 }else if(!s.owned.includes('sword'))receive(s,'sword');
 else notify(s,'이프리트　“하핫! 검은 손에 좀 익었나? 그, 그래도 다치지는 말고!”');
}
