import {BOW_TRIAL as B} from './worldtree-secret-fields.js?v=utility204';

// Physical progress through the existing timed route. No hidden solution state,
// new checkpoint, saved timer, automatic input or extension of the2.65s window.
export function bowTrialStep(s){
 if(s.scene!=='secretBow')return null;
 const p=s.p;
 const step=(id,target,points,text)=>({id,target,points,text});
 if(s.upgrades.has('bow'))return step('exit',{x:12,y:14},[],['강화한 활로 모험 계속하기','남쪽 계단은 들어왔던 성벽길로 이어진다.','밝아진 발판을 걸어 입구로 돌아가.']);
 if(s.latches.has('secretBow'))return step('reward',B.reward,[B.reward],['문 너머 받침대에서 활 강화하기','시간문이 안쪽 빗장에 걸렸다. 받침대의 고무줄 문양이 빛난다.','받침대 곁에서 조사해.']);
 const onPlate=!s.motion&&p.x===B.plate.x&&p.y===B.plate.y,live=onPlate||s.clock<=s.doorUntil;
 if(p.x>=B.bank.x-.25&&p.y<=B.bank.y+.25){
  if(live)return step('gate',B.gate,[B.gate,B.reward],['불이 꺼지기 전에 북쪽 시간문 건너기','받침의 세 불이 문과 함께 꺼지고 있다. 문 너머에 받침대가 보인다.','북쪽 철문을 지나 안쪽으로 들어가.']);
  if(p.y<B.bank.y)return step('return-bank',B.bank,[B.bank,B.corner],['동쪽 받침으로 내려와 다시 준비하기','시간문의 불이 꺼졌다. 건너온 턱은 그대로 남아 있다.','남쪽 받침에서 서쪽 틈을 건너 출발 발판으로 돌아가.']);
  return step('return-corner',B.corner,[B.corner],['서쪽 받침으로 되돌아가기','쇠줄이 꺾이는 받침 너머로 출발 발판이 이어진다.','서쪽으로 질주해.']);
 }
 if(p.y<=B.corner.y+.25){
  if(live)return step('east',B.bank,[B.bank,B.gate],['꺾인 받침에서 동쪽 틈 건너기','북쪽 턱의 쇠줄이 동쪽 받침으로 꺾인다. 불이 남아 있을 때 건너자.','동쪽을 향해 질주한 뒤 북쪽 문으로 가.']);
  return step('return-south',B.launch,[B.launch],['남쪽 발판으로 돌아가 다시 시도하기','문이 닫혔지만 들어온 틈은 되돌아 건널 수 있다.','남쪽으로 질주해 출발 발판을 다시 밟아.']);
 }
 if(live)return step('north',B.corner,[B.corner,B.bank],['북쪽 턱까지 활로 건너기','발판에서 이어진 쇠줄이 북쪽 턱에서 동쪽으로 꺾인다.','발판 위에서는 시간이 줄지 않아. 북쪽 턱과 꺾이는 쇠줄을 먼저 봐.']);
 return step('plate',B.plate,[B.plate],['황동 발판에서 시간문 열기','발판의 쇠줄이 두 틈 너머 문에 닿아 있다.','황동 발판을 밟고 이어진 쇠줄을 살펴봐.']);
}
