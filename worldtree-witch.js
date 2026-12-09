import {maxHealth} from './worldtree-health.js?v=foundry68';
import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {ropeRange} from './worldtree-treasure-growth.js?v=utility204';

// a and b are the actual landings. The long section between them travels
// perpendicular to the crossing. Each end carries a catch ring.
export const DECKS={
 bell:{scene:'belfry',axis:'y',a:6,b:11,lane:12,travel:1.55,period:6.4,phase:.08},
 east:{scene:'ashmarket',axis:'x',a:14,b:19,lane:10,travel:1.35,period:4.7,phase:.21},
 west:{scene:'ashmarket',axis:'x',a:7,b:12,lane:8,travel:1.52,period:5.3,phase:.64},
 reeds:{scene:'reedgate',axis:'x',a:9,b:15,lane:8,travel:1.85,period:6.1,phase:.34},
 rootspan:{scene:'rootLift',axis:'x',a:10,b:15,lane:8,travel:1.56,period:4.9,phase:.72},
 secretWest:{scene:'secretRope',axis:'x',a:7,b:13,lane:9,travel:1.1,period:5.5,phase:.15},
 secretNorth:{scene:'secretRope',axis:'y',a:3,b:9,lane:17,travel:1.15,period:5.8,phase:.45}
};
const byScene=new Map(),empty=[];
for(const [id,deck] of Object.entries(DECKS)){
 deck.id=id;
 if(!byScene.has(deck.scene))byScene.set(deck.scene,[]);
 byScene.get(deck.scene).push(deck);
}
export const movingDecks=scene=>byScene.get(scene)||empty;
export const deckPoint=(deck,long,cross)=>deck.axis==='x'?{x:long,y:cross}:{x:cross,y:long};
const along=(deck,p)=>deck.axis==='x'?p.x:p.y;
const across=(deck,p)=>deck.axis==='x'?p.y:p.x;
const bankEnd=(deck,p)=>along(deck,p)>=deck.b?'high':'low';
export const HINGE={x:10,y:8};
export const SHELF_FALL=.36;
const arms={right:[{x:11,y:8},{x:12,y:8}],up:[{x:10,y:7},{x:10,y:6}]};
const owned=(s,id)=>s.owned.includes(id);
const unit=n=>Math.min(1,Math.max(0,n));
export function rigging(raw,owned){
 const rope=owned.includes('rope'),ties=Array.isArray(raw?.ties)&&rope?raw.ties.filter(id=>Object.hasOwn(DECKS,id)&&(id!=='rootspan'||owned.includes('crown'))):[];
 return {shelf:owned.includes('sword')&&['up','right'].includes(raw?.shelf)?raw.shelf:'standing',
  ties:new Set(ties),medicine:raw?.medicine===true,ring:rope&&raw?.ring===true&&ties.includes('reeds')};
}
export const packRigging=r=>({...r,ties:[...r.ties]});
export function shelfCells(direction){return arms[direction]||[];}
export function fallingShelf(s){
 return s.scene==='stackroom'?s.events?.findLast(e=>e.type==='tip'&&s.clock>=e.t&&s.clock<e.t+SHELF_FALL):null;
}
const shelfWait='책장이 내려오고 있다. 끝이 턱에 걸리면 건널 수 있다.';
export function settleShelf(s,before,notify){
 if(s.scene!=='stackroom')return;
 const e=s.events.findLast(e=>e.type==='tip');
 if(!e||before>=e.t+SHELF_FALL||s.clock<e.t+SHELF_FALL)return;
 const [dx,dy]=DIRECTIONS[e.to];
 s.events.push({type:'shelfLand',at:shift(HINGE,dx,dy,2.5),t:s.clock,face:e.to,life:.4});
 // A landing must not replace a newer conversation or another interaction.
 if(s.message===shelfWait)notify(s,e.to==='right'?'책장 끝이 동쪽 서가에 걸렸다. 책등을 밟고 건널 수 있다.':'책장이 북쪽 약장에 닿았다. 책등을 밟고 올라갈 수 있다.');
}
export function shelfBlockedText(s,p){
 if(fallingShelf(s))return shelfWait;
 if(s.witch.shelf==='right'&&arms.up.some(q=>same(q,p)))return '북쪽 약장에는 책장이 닿지 않는다. 책장 아래쪽 홈에 칼을 받쳐 보자.';
 if(s.witch.shelf==='up'&&arms.right.some(q=>same(q,p)))return '동쪽 서가에는 책장이 닿지 않는다. 책장 왼쪽 홈에 칼을 받쳐 보자.';
 return '높은 서가 아래로 책장 경첩이 나 있다. 칼을 끼울 홈이 보인다.';
}
export function witchSolid(s,p){
 if(s.scene==='stackroom'){
  const moving=fallingShelf(s);
  if(moving&&(same(p,HINGE)||shelfCells(moving.from).some(q=>same(q,p))||shelfCells(moving.to).some(q=>same(q,p))))return true;
  for(const [orientation,tiles] of Object.entries(arms))if(tiles.some(t=>same(t,p)))return s.witch.shelf!==orientation;
  if(same(p,HINGE))return s.witch.shelf==='standing';
 }
 for(const deck of movingDecks(s.scene)){
  const u=along(deck,p),v=across(deck,p);
  if(u>deck.a&&u<deck.b&&v===deck.lane)return !s.witch.ties.has(deck.id);
 }
 return false;
}
export function tipShelf(s,notify){
 if(s.scene!=='stackroom'||!same(shift(s.p,...DIRECTIONS[s.face]),HINGE))return false;
 if(s.face!=='up'&&s.face!=='right'){
  notify(s,'책장 발에 경첩 두 개가 남았다. 받칠 홈은 왼쪽과 아래쪽에 있다.');return true;
 }
 if(fallingShelf(s)){notify(s,shelfWait);return true;}
 if(s.witch.shelf===s.face){notify(s,'책장이 건너편 턱에 걸렸다. 등을 밟고 건널 수 있다.');return true;}
 const before=s.witch.shelf;
 s.witch.shelf=s.face;s.revision++;
 s.events.push({type:'tip',at:HINGE,t:s.clock,from:before,to:s.face});
 notify(s,shelfWait);return true;
}
function hero(s){
 const m=s.motion;if(!m)return s.p;const u=unit((s.clock-m.start)/m.duration);
 return {x:m.from.x+(m.to.x-m.from.x)*u,y:m.from.y+(m.to.y-m.from.y)*u};
}
export function deckOffset(s,deck){
 if(s.witch.ties.has(deck.id))return 0;
 const tether=s.tether;
 if(tether?.id===deck.id){
  const u=unit((s.clock-tether.t)/.24),follow=across(deck,hero(s))-deck.lane;
  return tether.offset+(follow-tether.offset)*u;
 }
 return Math.sin((s.clock/deck.period+deck.phase)*Math.PI*2)*deck.travel;
}
export function cleat(deck,end){return deckPoint(deck,end==='low'?deck.a:deck.b,deck.lane);}
export function ashBridgeGoal(s){
 if(s.scene!=='ashmarket')return null;
 const {ties}=s.witch;
 if(ties.has('west')&&ties.has('east'))return null;
 const held=s.tether&&DECKS[s.tether.id];
 const deck=held?.scene===s.scene?held:DECKS[!ties.has('east')&&(s.p.x>=14||ties.has('west'))?'east':'west'];
 const end=held===deck?s.tether.end:bankEnd(deck,s.p);
 return {deck,end,post:cleat(deck,end)};
}
export function ringPoint(s,deck,end){
 return deckPoint(deck,end==='low'?deck.a+.72:deck.b-.72,deck.lane+deckOffset(s,deck));
}
export function ropeTarget(s){
 for(const deck of movingDecks(s.scene)){
  if(s.witch.ties.has(deck.id))continue;
  const u=along(deck,s.p),v=across(deck,s.p);
  const range=ropeRange(s);if(Math.abs(v-deck.lane)>range)continue;
  const low=u<=deck.a&&u>=deck.a-range,high=u>=deck.b&&u<=deck.b+range;
  const facing=deck.axis==='x'?(low?'right':'left'):(low?'down':'up');
  if((low||high)&&s.face===facing){
   const end=low?'low':'high',ring=ringPoint(s,deck,end);
   return {deck,end,ring,aligned:Math.abs(across(deck,ring)-v)<=.67};
  }
 }
 return null;
}
export function ropePrompt(s){
 if(!owned(s,'rope')||s.motion||s.tether)return null;
 const target=ropeTarget(s);if(!target)return null;
 return {kind:'deckRing',...cleat(target.deck,target.end),id:target.deck.id,end:target.end,useTool:'rope',label:target.aligned?'밧줄로 발판 고리 걸기':'고리가 반짝일 때 밧줄 걸기'};
}
export function tiePrompt(s){
 if(!s.tether)return null;
 const d=DECKS[s.tether.id],p=cleat(d,s.tether.end);
 return same(s.p,p)?{kind:'tiePost',...p,label:'황동 고리에 밧줄 묶기'}:null;
}
export function ropeUse(s,notify){
 if(s.motion)return false;
 if(s.tether){
  const {id,end}=s.tether,d=DECKS[id],post=cleat(d,end);
  if(same(s.p,post)){
   s.witch.ties.add(id);s.tether=null;s.revision++;
   s.events.push({type:'knot',t:s.clock,at:post,id,end});
   notify(s,id==='bell'?'판자가 양쪽 턱에 맞물렸다. 이제 맞은편 종각 계단까지 걸어갈 수 있다.':'매듭이 조여지며 흔들리던 판자가 멎었다. 밟아도 단단하다.');return true;
  }
  s.tether=null;notify(s,'밧줄을 거두자 발판이 다시 흔들린다.',2.1);return true;
 }
 const target=ropeTarget(s),from={...s.p},to=target?.aligned?target.ring:shift(from,...DIRECTIONS[s.face],2.6);
 s.events.push({type:'throwRope',at:from,to:{...to},t:s.clock,hit:!!target?.aligned});
 if(!target?.aligned){notify(s,target?'고리가 비껴갔다. 끝 고리가 반짝일 때 던져 보자.':'빈 올가미가 돌아왔다. 움직이는 발판 쪽을 바라보자.',2);return true;}
 const {deck,end}=target;s.tether={id:deck.id,end,t:s.clock,offset:deckOffset(s,deck)};
 notify(s,same(s.p,cleat(deck,end))?'고리를 잡았다. 발밑의 황동 고리에 밧줄을 묶자.':'고리를 잡았다. 밧줄을 당긴 채 같은 둑의 황동 고리로 걸어가자.',3.9);return true;
}
export function checkTether(s,notify){
 if(!s.tether)return;
 const {id,end}=s.tether,deck=DECKS[id],post=cleat(deck,end);
 if(Math.abs(along(deck,s.p)-along(deck,post))>ropeRange(s)||Math.abs(across(deck,s.p)-deck.lane)>ropeRange(s)){
  s.tether=null;notify(s,'거리가 멀어져 줄이 풀렸다. 둑 위에서 다시 걸 수 있다.',2);
 }
}
export const REED_BELL={x:20,y:6},BELL_TREAD={x:21,y:6};
export function onReedBellCord(s,map){
 if(s.scene!=='reedgate')return false;
 // The road mouth can be aligned to a different edge. Ring at its actual
 // inner threshold too, retaining the visible cord below the original bell.
 return same(s.p,BELL_TREAD)||map.exits.some(door=>door.witch==='ring'&&same(s.p,shift(door,...DIRECTIONS[door.face],-1)));
}
export function ringReedBell(s,notify){
 if(s.scene!=='reedgate'||!s.witch.ties.has('reeds'))return false;
 if(!s.witch.ring){s.witch.ring=true;s.revision++;s.events.push({type:'chime',at:{...REED_BELL},t:s.clock,life:1.6});}
 notify(s,'단추만 한 종이 울렸다. 둑 너머에서 가위질 소리와 세 목소리가 대답한다.');return true;
}
export function witchInteract(s,obj,receive,notify){
 switch(obj.kind){
 case 'hinge':notify(s,'책장 발치에 경첩이 두 개다. 왼쪽과 아래쪽에 칼을 받치기 좋게 홈이 패였다.');return true;
 case 'tiePost':ropeUse(s,notify);return true;
 case 'posher':notify(s,'포셔　“약병을 위 선반에 두고 왔어. 버터, 좀 가져다줄래? 기다리는 애들이 있어서 말이야.”');return true;
 case 'medicine':{
  const first=!s.witch.medicine;s.hp=maxHealth(s);s.witch.medicine=true;s.revision++;
  if(first)s.events.push({type:'takeMedicine',at:{...obj},t:s.clock,life:1.2});
  notify(s,first?'북쪽 약장에서 포셔의 라즈베리 약병을 챙겼다. 남은 한 모금을 마셨다. 아래층의 포셔에게 가져가자.':'약병에 달큰한 라즈베리 향이 남아 있다. 한 모금 마시니 체력이 찼다.');return true;
 }
 case 'belita':
  if(!owned(s,'rope'))receive(s,'rope');
  else notify(s,s.witch.ties.has('bell')?'벨리타　“종각도 잠잠해졌군. 이제 모두 걸어서 건널 수 있겠구나. 수고했다, 버터.”':'벨리타　“종각 쪽에 아직 못 건넌 아이들이 남아 있다. 그대도… 그냥 두고 갈 생각은 아니겠지?”');return true;
 case 'bellNotice':notify(s,'낡은 장부　“고리는 양쪽 끝에. 줄을 잡았으면 둑의 황동 굽쇠까지 끌고 와 묶을 것.”');return true;
 case 'ghostBell':return ringReedBell(s,notify);
 }
 return false;
}
export function witchLead(s){
 const rope=owned(s,'rope'),ties=s.witch.ties;
 if(s.tether){
  const d=DECKS[s.tether.id],q=cleat(d,s.tether.end);
  return ['줄을 당겨 둑의 황동 고리에 묶기','발판을 잡았어. 밧줄 끝과 같은 색의 황동 굽쇠가 둑에 있어.','굽쇠가 박힌 바닥 위에 서서 X나 조사 버튼으로 매듭을 지어.',q.x,q.y];
 }
 if(s.scene==='stackroom'){
  if(s.witch.shelf==='right')return ['책등 층계를 밟고 마녀 왕궁으로 가기','책등이 동쪽 윗층에 걸렸어.','동쪽으로 건너가서 서가 위의 북동쪽 문으로 가.',20,5];
  return ['넘어진 서가에 위층으로 오를 길 만들기','포셔 옆 책장 아래에 경첩이 두 방향으로 달려 있어.','책장 왼쪽에 서서 동쪽을 바라보고 검을 사용해. 아래쪽에서는 약장으로도 놓을 수 있어.',10,8];
 }
 if(s.scene==='witchCourt'){
  if(!rope)return ['마녀 왕궁 안쪽에서 벨리타 만나기','불이 닿지 않은 창 아래에 흰 머리가 보여.','복도 안쪽으로 걸어가 벨리타 곁에서 이야기해.',15,5];
  if(ties.has('bell'))return ['이어진 종각 너머 큰길로 가기','종각 발판이 멎었어. 북쪽 계단까지 걸어갈 수 있어.','동쪽 회랑으로 나가 종각을 건너면 재의 골목이야.',21,8];
  return ['벨리타 오른쪽 회랑으로 종각에 가기','창밖에서 판자 흔들리는 소리가 나.','동쪽 회랑으로 나가면 종각 아래 둑이야.',21,8];
 }
 if(s.scene==='belfry'){
  const deck=DECKS.bell,end=bankEnd(deck,s.p),north=end==='low',post=cleat(deck,end);
  if(!ties.has('bell'))return ['밧줄로 움직이는 종각 발판 붙들기','판자 양끝의 둥근 고리와 둑에 박힌 황동 굽쇠를 봐.',(north?'북쪽 둑에서 남쪽':'남쪽 둑에서 북쪽')+'을 보고 판자 고리가 앞을 지날 때 X. 잡은 채 같은 둑의 황동 굽쇠 위로 가서 다시 X야.',post.x,post.y];
  return north?['북쪽 계단으로 재의 골목에 돌아가기','묶어 둔 발판은 이제 흔들리지 않아.','지금 있는 북쪽 둑의 계단으로 내려가면 큰길 동쪽이야.',12,3]:['고정한 발판을 건너 종각 아래 골목으로 나오기','맞은편 계단으로 가면 처음 본 끊어진 큰길이야.','종각 발판을 북쪽으로 건너서 계단으로 내려가.',12,3];
 }
 if(s.scene==='ashmarket'){
  if(!rope)return ['끊긴 큰길 곁에서 서가로 돌아가는 길 찾기','판자는 흔들리는데 서쪽 등불은 아직 켜져 있어.','지금 있는 둑의 북쪽 등불 옆, 오른쪽 문으로 들어가. 무너진 서가가 왕궁까지 이어져.',7,5];
  if(ties.has('east')&&ties.has('west'))return ['다시 이어진 큰길로 피난처에 돌아가기','두 둑이 이어졌어. 처음 내려온 피난처까지 곧장이야.','서쪽 끝으로 나가서 지상으로 돌아가. 다음은 광장 북동쪽의 유령 늪이야.',2,10];
  const {deck,post:q}=ashBridgeGoal(s);
  return ['끊겨 있던 큰길의 '+(deck.id==='east'?'동쪽':'서쪽')+' 발판 고정하기','가운데 섬 양쪽에서 따로 움직여. 맞은편 고리 하나부터 잡자.','둑에서 고리를 마주 보고 X로 잡아. 같은 둑의 황동 굽쇠 위에서 한 번 더 누르면 건널 수 있어.',q.x,q.y];
 }
 if(s.scene==='reedgate'){
  if(!rope)return ['흔들리는 나무길을 기억하고 에르피엔으로 돌아가기','나무길의 고리와 둑의 굽쇠가 떨어져 있어.','이 다리는 움직이는 물건을 붙들 도구가 필요해. 서쪽 들길로 돌아가.',2,10];
  if(!ties.has('reeds'))return ['늪바람에 떠밀리는 나무길을 밧줄로 붙들기','물에 떠 있는 판자 끝에도 동그란 고리가 달렸어.','서쪽 둑에서 오른쪽 고리를 잡고 황동 굽쇠 위에서 X로 묶어.',9,8];
  return s.witch.ring?['유령 늪의 세 목소리 · 나무길의 종에 답이 왔다','건너편에서 천 자르는 소리가 들린다.','지금은 나무길에 매듭을 남겨 두었어. 왕궁과 피난처로 다시 갈 수 있어.',20,6]:['나무길을 건너 작은 종 울리기','오른쪽 둑 위에 단추만 한 종이 달렸어.','동쪽으로 건너 북쪽의 종 옆에서 조사해.',20,6];
 }
 if(s.scene==='refuge'){
  if(rope)return ['피난처의 남쪽 계단으로 지상에 돌아가기','마녀들이 따라올 길까지 이어졌어. 이제 동북쪽 늪으로 가자.','남쪽 계단으로 나가 광장 동북쪽 등불을 찾아.',12,13];
  return ['정령호수 여정 완료 · 발자국을 따라 재의 골목으로','잿가루 묻은 구두 자국이 등잔 곁을 지나 문턱까지 이어져.','북동쪽 방의 오른쪽 문으로 걸어가. 등잔에는 마녀들이 남긴 쪽지도 있어.',18,5];
 }
 if(rope&&s.scene==='witch')return ['동쪽 에르피엔에서 유령 늪 방면 찾기','광장 너머 북동쪽 나무길로 가자.','동쪽 들길로 지상의 광장에 돌아가.',23,9];
 if(rope&&s.scene==='hub')return ['북동쪽 나무길을 따라 유령 늪으로 가기','먼저 지나온 광장 북동쪽, 파란 등불 너머야.','왕궁 오른쪽 북동쪽 등불을 지나 동쪽 물길로 나가.',22,4];
 return null;
}
