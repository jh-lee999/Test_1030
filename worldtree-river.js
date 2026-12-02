import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {FORD,SLUICES} from './worldtree-journey-world.js?v=fingerpost55';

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
export function fordGap(p){return p.x>FORD.west&&p.x<FORD.east&&FORD.rows.includes(p.y);}
export function fordJump(s,[dx,dy],length){
 if(s.scene!=='falls'||dy!==0||!FORD.rows.includes(s.p.y))return false;
 return s.p.x===FORD.west&&s.p.x+dx*length===FORD.east||s.p.x===FORD.east&&s.p.x+dx*length===FORD.west;
}
export function waterSolid(s,p,jumping=false){
 if(s.scene==='falls')return fordGap(p)&&!(jumping&&s.leap);
 const rail=SLUICES[s.scene];if(!rail)return false;
 return same(p,rail.groove[s.water[s.scene]])||same(p,rail.gate)&&!freeWater(s,s.scene);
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
 if(next<0||Math.abs(next-index)!==1){notify(s,'돌추의 발이 바닥 홈에 끼어 있다. 홈이 이어진 쪽을 향해 밀자.');return true;}
 s.water[s.scene]=next;s.revision++;s.events.push({type:'push',from:stone,at:dest,t:s.clock});
 if(freeWater(s,s.scene))notify(s,s.scene==='hearth'?'돌추가 받침에 걸리고 남쪽 물막이가 올라갔다. 선착장으로 바로 나갈 수 있다.':'물이 고개 아래로 빠진다. 서쪽 수문 너머로 에르피엔에 돌아갈 수 있다.');
 else notify(s,next===2?'홈이 북쪽으로 꺾여 있다. 바퀴 자국이 거기서 끝난다.':'돌추가 홈을 따라 한 칸 밀렸다.');
 return true;
}
function partMist(s){
 const first=!s.water.spring;
 s.water.spring=true;s.events=s.events.filter(e=>e.type!=='spring');
 s.events.push({type:'spring',at:{x:7,y:3},opened:first,life:7.2,t:s.clock});s.revision++;
}
export function reflectSpring(s,notify){
 if(s.scene!=='lake'||s.water.spring||!s.owned.includes('bow')||s.face!=='up'||s.p.x!==7||s.p.y<4||s.p.y>5)return false;
 partMist(s);notify(s,'지팡이의 눈빛이 물에 닿자 안개가 양쪽으로 걷혔다. 바위굴 안에서 물소리가 난다.');return true;
}
export function visitSpirit(s,who,receive,notify){
 if(who==='naia'){
  s.hp=5;s.revision++;
  const first=!s.water.spring;
  if(first||!s.owned.includes('sword'))partMist(s);
  if(first)notify(s,'나이아　“가비아는 저 바위굴에서 쉬고 있어요. 물안개는 제가 걷을게요. 물고기들이 가는 쪽을 봐요.” 체력이 찼다.');
  else notify(s,s.owned.includes('sword')?'나이아　“돌추를 끝까지 밀면 고개 쪽 물이 빠져요.” 시원한 호숫물로 체력을 회복했다.':'나이아　“북서쪽 바위굴에서 가비아를 찾아 보세요.” 시원한 호숫물로 체력을 회복했다.');
 }else if(!s.owned.includes('sword'))receive(s,'sword');
 else notify(s,'이프리트　“검을 돌추에 받치고 한 발 밀어 봐. 이쪽 물막이부터 들어 올리자고.”');
}
