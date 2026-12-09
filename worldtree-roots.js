import {maxHealth} from './worldtree-health.js?v=foundry68';
import {DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';

const tag=(s,type,at,more={})=>s.events.push({type,t:s.clock,at:{...at},...more});
export const SUMP={source:{x:5,y:8},pivot:{x:12,y:8},arch:{x:12,y:4},cup:{x:6,y:5}};
export const THROAT={west:10,east:14,row:7};
export const RETURN_RING={x:20,y:6};
export const RETURN_SECONDS=.65;
export const VENTS=[
 {tiles:[[7,7],[7,8],[7,9],[8,8],[8,9]],phase:.05,period:4.1},
 {tiles:[[9,5],[9,6],[9,7],[10,6],[10,7]],phase:.55,period:4.6},
 {tiles:[[15,6],[15,7],[15,8],[16,7],[16,8]],phase:.16,period:4.4}
];
export const ventStage=(v,clock)=>{const phase=(clock/v.period+v.phase)%1;return phase<.35?'quiet':phase<.65?'warn':phase<.84?'fire':'cool';};
export function roots(raw,owned,court,witch){
 const altar=owned.includes('crown')&&court.procession&&raw?.altar===true;
 const shown=altar&&raw?.shown===true,valve=altar&&['north','side'].includes(raw?.valve)?raw.valve:'shut';
 const cooled=shown&&raw?.cooled===true,cup=shown&&raw?.cup===true;
 if(!cooled)witch.ties.delete('rootspan');
 const crossed=cooled&&witch.ties.has('rootspan')&&raw?.crossed===true;
 const marks=crossed&&Number.isInteger(raw?.marks)?Math.max(0,Math.min(1,raw.marks)):0;
 const defeated=crossed&&raw?.defeated===true,ending=defeated&&raw?.ending===true;
 return {altar,shown,valve,cooled,cup,crossed,retreat:crossed&&raw?.retreat===true,marks:defeated?1:marks,bound:!!marks&&raw?.bound===true,defeated,ending,home:ending&&raw?.home===true};
}
export function retreatOpening(s){
 if(!s.root.retreat)return 0;
 const e=s.events.findLast(e=>e.type==='rootRetreat');
 return e?Math.min(1,Math.max(0,(s.clock-e.t)/RETURN_SECONDS)):1;
}
export function pullRootStair(s,notify){
 if(s.scene!=='emberway'||!s.root.crossed||!same(shift(s.p,...DIRECTIONS[s.face]),RETURN_RING))return false;
 if(!s.root.retreat){
  s.root.retreat=true;s.revision++;tag(s,'rootRetreat',RETURN_RING,{life:1.4});
  notify(s,'사슬을 당기자 계단의 빗장이 올라갔다. 예배당과 마을에서 준비한 뒤 이쪽 둑으로 바로 돌아올 수 있다.',5);
 }else notify(s,'고리가 단단히 묶였다. 계단은 큰 예배당의 동쪽 통로로 이어진다.');
 return true;
}
export function rootEntry(s){
 s.waterFront=null;s.nextDrip=s.clock+.3;s.lastVent=null;s.ventSafe=s.clock+1;
}
export function rootGap(p){return p.y===THROAT.row&&p.x>THROAT.west&&p.x<THROAT.east;}
export function rootJump(s,[dx,dy],length){
 if(s.scene!=='emberway'||dy||s.p.y!==THROAT.row)return false;
 return s.p.x===THROAT.west&&s.p.x+dx*length===THROAT.east||s.p.x===THROAT.east&&s.p.x+dx*length===THROAT.west;
}
export function rootsSolid(s,p,jump,airborne=s.leap){
 return s.scene==='emberway'&&rootGap(p)&&!(jump&&airborne);
}
export function rootStep(s,notify){
 if(s.scene==='emberway'&&!s.root.crossed&&s.p.x>=THROAT.east){
  s.root.crossed=true;s.checkpoint={x:15,y:7};s.revision++;tag(s,'rootLand',s.p);
  notify(s,'재가 갈라진 턱을 건넜다. 동쪽 샘 너머에서 우로스가 활시위를 당긴다.');
 }
}
function clearSpring(s,notify){
 if(s.scene!=='rootCellar'||dist(s.p,SUMP.source)>1)return false;
 if(s.root.shown){notify(s,'벽샘이 되살아났다. 물은 돌림목에 닿은 순간 나 있는 홈으로 간다.');return true;}
 s.root.shown=true;s.revealed.add(s.scene);s.revision++;tag(s,'rootSource',SUMP.source);
 notify(s,'물구멍을 막은 재를 걷어냈다. 샘물이 돌림목을 향해 흐른다.');return true;
}
export function leverRoot(s,notify){
 if(s.scene!=='rootCellar'||!same(shift(s.p,...DIRECTIONS[s.face]),SUMP.pivot))return false;
 const next=s.face==='up'?'north':s.face==='left'||s.face==='right'?'side':null;
 if(!next){notify(s,'검이 닿을 만한 홈은 돌림목의 아래와 양옆에 났다.');return true;}
 const old=s.root.valve;s.root.valve=next;s.revision++;
 if(old!==next)tag(s,'turnSump',SUMP.pivot,{old,next});
 notify(s,next==='north'?'아래에서 검으로 받치자 돌의 코가 북쪽을 향했다. 그 홈 끝에 그을린 뿌리가 있다.':'옆에서 검을 걸자 돌이 낮은 쪽으로 누웠다. 벽감으로 돌아 나가는 골이 이어진다.');return true;
}
const branches={
 north:[SUMP.pivot,{x:12,y:6},SUMP.arch],
 side:[SUMP.pivot,{x:12,y:6},{x:6,y:6},SUMP.cup]
};
function advanceWater(s,dt,notify){
 if(s.scene!=='rootCellar'||!s.root.shown)return;
 if(!s.waterFront){
  if(s.clock<s.nextDrip)return;
  s.waterFront={p:{...SUMP.source},path:[SUMP.source,SUMP.pivot],leg:1,branch:null};s.nextDrip=s.clock+2.8;
 }
 const f=s.waterFront;let left=dt*5.2;
 while(left>1e-7){
  const q=f.path[f.leg],dx=q.x-f.p.x,dy=q.y-f.p.y,d=Math.hypot(dx,dy);
  if(d>left){f.p={x:f.p.x+dx*left/d,y:f.p.y+dy*left/d};return;}
  f.p={...q};left-=d;
  if(f.leg+1<f.path.length){f.leg++;continue;}
  if(!f.branch&&s.root.valve!=='shut'){
   f.branch=s.root.valve;f.path=branches[f.branch];f.leg=1;continue;
  }
  if(f.branch==='north'&&!s.root.cooled){
   s.root.cooled=true;s.revision++;tag(s,'coolArch',SUMP.arch);
   notify(s,'샘물이 북쪽 뿌리끝에 떨어졌다. 나무가 돌문을 놓자 뒤편 잔교에서 사슬이 울린다.',4);
  }
  if(f.branch==='side'&&!s.root.cup){
   s.root.cup=true;s.revision++;tag(s,'fillCup',SUMP.cup);
   notify(s,'벽감의 마른 잔에 성수가 찼다. 북쪽 높은 물길은 돌림목 아래에서 받칠 수 있다.');
  }
  s.waterFront=null;return;
 }
}
export function emberContact(s,hero){
 if(s.scene!=='emberway'||s.root.defeated||s.clock<s.ventSafe)return null;
 const tile={x:Math.round(hero.x),y:Math.round(hero.y)},vent=VENTS.find(v=>v.tiles.some(([x,y])=>x===tile.x&&y===tile.y));
 return {vent,hot:!!vent&&ventStage(vent,s.clock)==='fire',sheltered:s.worn&&!s.motion};
}
export function rootsTime(s,hero,dt,notify,injure){
 advanceWater(s,dt,notify);
 const contact=emberContact(s,hero);if(!contact)return;
 const {vent,hot,sheltered}=contact;
 if(!hot){s.lastVent=null;return;}
 if(s.leap||s.motion?.dash||sheltered||s.lastVent===vent)return;
 s.lastVent=vent;injure(s,hero,s.worn?'움직이는 사이 수의 틈으로 불씨가 들었다. 수의를 여민 채 멈추고, 불씨가 꺼질 때 건너자.':'불씨가 옷깃에 튀었다. 검은 재가 뜨기 전에 그늘로 돌아서자.','ember');
}
export function rootsInteract(s,o,notify){
 switch(o.kind){
  case 'altar':
   if(!s.court.procession)return false;
   if(!s.root.altar){
    s.root.altar=true;s.revision++;tag(s,'openAltar',o);notify(s,'여섯 문양의 빛이 한곳에 모였다. 제단 돌이 좌우로 갈라지고 아래층 계단이 드러난다.');return true;
   }
   return false;
  case 'rootSpring':return clearSpring(s,notify);
  case 'rootValve':notify(s,'좁은 돌림목이다. 아랫홈에 검을 받치면 곧은 길, 옆홈에 걸면 굽은 길로 물이 흐른다.');return true;
  case 'rootGrip':notify(s,'뜨거운 뿌리가 돌문을 움켜쥐었다. 발치의 물받이는 말라 있다.');return true;
  case 'cellarCup':if(!s.root.cup){notify(s,'벽감의 잔이 말랐다. 굽은 물길 끝에 놓여 있다.');return true;}
   s.hp=maxHealth(s);s.revision++;notify(s,'벽감에 돌아온 성수를 마셨다. 체력이 찼다.');return true;
  case 'rootWinch':
   notify(s,s.witch.ties.has('rootspan')?'황동 굽쇠의 매듭이 잔교를 붙들고 있다. 판자가 양쪽 둑에 단단히 걸렸다.':
    s.tether?.id==='rootspan'?'밧줄이 잔교의 끝 고리를 붙들고 있다. 둑 끝에 빛나는 황동 굽쇠로 가져가 묶자.':
    '휘어진 뿌리에 매달린 사슬이다. 잔교의 끝 고리만큼은 아직 움직인다.');return true;
  case 'coolCup':case 'rootRest':s.hp=maxHealth(s);s.revision++;tag(s,'rootSip',o);notify(s,'차가운 샘물에 손을 적셨다. 체력이 찼다.');return true;
  case 'emberVent':notify(s,'재가 뜨면 불씨가 뒤따른다. 수의를 여민 채 멈추면 피할 수 있다. 불씨가 꺼질 때 움직이자.');return true;
  case 'retreatRing':notify(s,s.root.retreat?'매듭이 사슬을 붙들고 있다. 서쪽 계단에서 큰 예배당으로 올라갈 수 있다.':'사슬 끝에 잘린 줄이 남았다. 서쪽 귀환 계단의 빗장과 함께 흔들린다.');return true;
  case 'heartBud':
   if(!s.root.defeated){notify(s,'새눈을 붉은 실이 옭아매고 있다. 우로스의 활과 같은 빛이다.');return true;}
   if(!s.root.ending){
    s.root.ending=true;s.revision++;tag(s,'epilogue',o);notify(s,'겨우살이　“버터… 정말 해냈구나. 나 때문에 여기까지… 미안해. 이제 같이 돌아가자.” 새눈이 벌어지고 예배당까지 햇빛이 든다.',7);return true;
   }
   notify(s,'새로 난 잎이 방금 돋은 것처럼 보드랍다. 북쪽 틈에서 광장의 종소리가 들린다.');return true;
  case 'mistletoe':
   if(!s.root.ending)return false;
   s.root.home=true;s.revision++;
   notify(s,'겨우살이　“아… 버터, 왔구나. 이번엔 지팡이 없이도 알아봤어. 그동안… 고마웠어.” 버터가 가만히 손을 흔들었다.',7);return true;
 }
 return false;
}
export function rootsLead(s){
 const r=s.root;
 if(s.scene==='heartwell'){
  if(r.ending)return ['세계수가 회복됐다 · 북쪽 햇빛을 따라 엘리아스로 돌아가기','버터, 애들이 다들 기다려. 입구 바깥에서 만나자.','새눈 오른쪽으로 돌아서 볕이 비치는 돌계단을 올라와.',14,3];
  if(r.defeated)return ['프론티어 우로스를 물리쳤다 · 세계수의 새눈 살피기','활시위 소리가 끊겼어. 북쪽에 아주 작은 잎이 남았어.','북쪽 뿌리에서 새눈을 조사해.',12,4];
  return ['세계수의 방에서 프론티어 우로스 물리치기','금빛 탄환엔 왕관을 썼을 때와 같은 빛이 맺혀. 짙은 붉은 자국은 땅에 떨어져.','금빛 탄환은 왕관으로 우로스에게 돌려보내. 시위를 내리거나 쓰러졌을 때 다가가 지팡이로 공격해. 박힌 갈래에는 밧줄을 걸 수 있어.',12,6];
 }
 if(r.ending){
  if(r.home)return ['모험 완료 · 되찾은 엘리아스 둘러보기','이제 전음을 불러도 돼. 오늘은 그냥 같이 걷자.','여섯 보물과 열어 둔 길은 그대로야. 수첩 지도에서 가고 싶은 곳을 골라.',s.p.x,s.p.y];
  if(s.scene==='witch')return ['처음 만난 겨우살이에게 돌아와 인사하기','이쪽이야, 버터. 처음 나왔던 돌계단 옆.','겨우살이 옆에서 조사해.',11,7];
  if(s.scene==='nave'||s.scene==='hub')return ['버터의 귀환 · 마녀 왕국 입구의 겨우살이 만나기','다시 광장 서쪽으로 와 줘. 이번엔 기다릴 수 있어.','예배당 남쪽으로 나가 광장 서쪽 마녀 왕국 입구에 가.',s.scene==='nave'?12:1,s.scene==='nave'?14:8];
 }
 if(s.scene==='nave'&&s.court.procession)return [r.altar?'여섯 문양의 제단 아래로 내려가기':'교단 제단에서 세계수 뿌리의 계단 열기','세계수의 뿌리까지 이어지는 길이야. 여섯 보물이 제단에 화답해.','북쪽 제단을 조사한 뒤 열린 계단으로 걸어 들어가.',12,3];
 if(s.scene==='rootCellar'){
  if(r.cooled)return ['식은 뿌리 아래로 교단의 잔교에 가기','북쪽 돌문에 걸렸던 손가락 같은 뿌리가 물러났어.','돌림목 위의 물길을 따라 북쪽 계단으로 가.',12,3];
  if(!r.shown)return ['서쪽 벽샘을 막은 재 걷어내기','서쪽 벽의 젖은 자국을 봐. 돌림목까지 물길이 나 있었나 봐.','서쪽 벽샘 바로 옆에서 물구멍에 쌓인 재를 걷어내.',5,8];
  return ['검으로 물길을 돌려 북쪽 돌문의 뿌리 식히기','검을 걸 홈이 두 군데야. 높은 홈의 끝은 뿌리에 닿아.','돌림목 바로 아래에서 위를 향해 검을 사용해. 물방울이 갈림목을 지나 북쪽까지 도착할 때까지 보자.',12,8];
 }
 if(s.scene==='rootLift')return s.witch.ties.has('rootspan')?['잔교를 건너 재가 내리는 뿌리길로 가기','사슬의 떨림이 멎었어. 맞은편 둑 너머에 붉은 재가 날려.','다리를 건너 북동쪽 틈으로 가.',20,4]:['움직이는 잔교를 밧줄로 붙들어 뿌리길 잇기','벨리타의 종각과 같은 고리가 걸려 있어. 어긋난 판자를 둑까지 당겨 와.','서쪽 둑에서 고리와 같은 줄로 밧줄을 던지고 황동 굽쇠 위에서 다시 X로 묶어.',10,8];
 if(s.scene==='emberway')return s.p.x>=THROAT.east?['찬 샘을 지나 우로스가 있는 세계수의 방으로','여기선 활시위가 바로 옆에서 울려. 샘에 손을 적시고 가자.','오른쪽 샘에서 북쪽으로 올라가 붉은 껍질 사이 계단에 들어가.',21,4]:['재가 뜨는 뿌리길에서 흰 턱을 활로 건너기','재가 뜨면 수의를 여민 채 멈춰 봐. 흰 턱 건너엔 차가운 물이 아직 있어.','수의를 여민 채 멈추면 불씨를 피할 수 있어. 불씨가 꺼지면 서쪽 흰 턱에서 오른쪽으로 돌진해.',10,7];
 return null;
}
