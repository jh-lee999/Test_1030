import {maxHealth} from './worldtree-health.js?v=foundry68';
import {barriers,orchardBoards,bridgeFall} from './worldtree-rebound.js?v=combat201';
import {contacts} from './worldtree-yard.js?v=circuit142';
import {same,shift,DIRECTIONS} from './worldtree-world.js?v=relic23';

export const roadKey=(a,b)=>a<b?a+'~'+b:b+'~'+a;
export const TRAILS=[
 {ends:['hub','works'],stops:['hub','southwall','freightCut','works']},
 {ends:['works','falls'],stops:['works','millRace','falls']},
 {ends:['hub','marsh'],stops:['hub','fenroad','reedgate']}
];
const lanes=new Map();
for(const path of TRAILS){
 path.steps=path.stops.slice(1).map((id,i)=>roadKey(path.stops[i],id));
 for(const key of path.steps)lanes.set(key,path);
}
const shortLane=roadKey('southwall','works');
export const freightGap=p=>p.y===5&&p.x>10&&p.x<14;
export const lostWalk=p=>p.y===9&&p.x>=10&&p.x<=14;
export const millDeck=p=>p.y===7&&p.x>=9&&p.x<=14;
export const orchardBridge=p=>p.y===8&&p.x>=9&&p.x<=13;
export const yardCrossing=p=>p.y>=11&&p.y<=12&&p.x>=10&&p.x<=14;

export const waterways={
 southwall:[[-2,2],[4,1],[10.3,3.1],[11.3,6.7],[11.6,9.5],[12.2,13.5],[15.1,17.6]],
 freightCut:[[11,-2],[12.1,3.1],[11.8,6.5],[12.4,9],[12,12.7],[12.7,18.8]],
 millRace:[[-1,5.7],[5.5,8.6],[9.2,9.1],[11.6,10.2],[13.4,10.2],[18.5,7.7],[26,5.8]]
};
export const streamWidth={southwall:94,freightCut:111,millRace:132};
export function streamDistance(id,x,y){
 const pts=waterways[id];let closest=Infinity;
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[xx,yy]=pts[i],dx=xx-a,dy=yy-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
  closest=Math.min(closest,Math.hypot(x-a-dx*t,y-b-dy*t));
 }
 return closest;
}

export function trailFields(scene,exit,prop){
 return {
  southwall:scene('southwall','에르피엔 · 남쪽 성벽길','hub',
   [[10,2,14,4],[8,4,14,6],[5,5,10,8],[4,7,8,11],[5,10,8,13],[8,10,10,12],[8,7,9,9],[9,8,13,8],
    [13,7,16,10],[13,9,19,11],[17,11,21,13],[14,4,18,5],[17,5,20,7],[18,7,21,10],[16,9,20,11],[10,10,12,10]],
   [exit(12,2,'hub',[12,14],'up','에르피엔 광장'),exit(21,12,'freightCut',[3,9],'right','모나티엄 화물 수로'),
    exit(6,13,'works',[4,8],'down','발굴장 화물 샛문',{trail:'wicket'})],
   [prop('shoveBarrier',barriers.southwall.x,barriers.southwall.y,barriers.southwall.label),prop('orchardPost',7,6,'과수원 길표'),prop('fruitCrate',18,6,'떨어진 사과 상자'),prop('fruitCrate',19,6)],
   {trail:true,spawn:{x:12,y:3}}),
  freightCut:scene('freightCut','모나티엄 · 화물 수로','works',
   [[2,8,6,10],[4,7,8,10],[6,5,9,8],[8,4,10,6],[10,5,14,5],[14,4,17,5],[15,3,17,5],
    [5,9,8,12],[7,10,10,13],[10,11,14,12],[14,9,18,13],[16,8,20,10],[17,11,21,14],[20,7,21,9]],
   [exit(4,7,'switchyard',[21,3],'up','검수 선로 연락교',{yard:true}),exit(2,9,'southwall',[20,12],'left','에르피엔 남쪽 성벽길'),exit(20,14,'works',[12,2],'down','모나티엄 발굴 공사장'),exit(21,7,'cache',[5,11],'up','지하 화물 승강기',{freight:true})],
   [prop('freightBrake',16,4,'도르래의 돌림통'),prop('railCrate',7,7),prop('railCrate',18,9),prop('workTicket',8,10,'화물차 운행표')],
   {trail:true,spawn:{x:3,y:9}}),
  millRace:scene('millRace','정령산 길목 · 물레 여울','works',
   [[18,8,22,11],[15,7,19,10],[13,6,16,9],[9,7,14,7],[5,5,9,8],[2,4,6,7],
    [4,8,7,11],[6,10,10,13],[9,12,15,13],[14,10,18,13],[17,9,20,11]],
   [exit(22,10,'works',[2,6],'right','모나티엄 발굴장'),exit(2,6,'falls',[21,10],'left','정령산 대폭포')],
   [prop('millCup',6,8,'물레의 물받이'),prop('trailCairn',17,9,'대폭포를 가리키는 돌무더기'),prop('railCrate',20,8)],
   {trail:true,spawn:{x:21,y:10}}),
  fenroad:scene('fenroad','유령 늪 외곽 · 등불 나루','hub',
   [[2,10,6,13],[5,8,9,12],[7,6,11,9],[9,6,14,7],[13,5,17,8],[16,4,21,6],[19,3,22,6],
    [6,11,11,13],[10,12,15,13],[14,10,18,12],[17,7,19,11],[18,5,20,8],[9,9,15,9],[15,8,16,10]],
   [exit(2,11,'hub',[21,4],'left','에르피엔 외곽'),exit(22,4,'reedgate',[3,10],'right','유령 늪의 나무길')],
   [prop('ferryLamp',8,8,'나루의 푸른 등'),prop('reedBoat',14,10,'풀로 엮은 나룻배'),prop('ferryRing',20,5,'끝이 닳은 뱃고리')],
   {trail:true,spawn:{x:3,y:11}})
 };
}

export function trailState(old,alreadyReturned){
 const steps=new Set(Array.isArray(old?.steps)?old.steps.filter(key=>lanes.has(key)||key===shortLane):[]);
 return {steps,orchardSpan:old?.orchardSpan===true,oreChute:old?.oreChute===true,breach:old?.breach===true,roller:old?.roller===true,contacts:contacts(old?.contacts),wicket:old?.wicket===true||!old&&alreadyReturned,lantern:old?.lantern===true};
}
export const packTrails=trails=>({...trails,steps:[...trails.steps]});
export function travelTrail(s,from,to){
 const key=roadKey(from,to),path=lanes.get(key);
 if(!path&&key!==shortLane)return false;
 s.trails.steps.add(key);
 if(key===shortLane)s.roads.add(roadKey('hub','works'));
 else if(path.steps.every(step=>s.trails.steps.has(step)))s.roads.add(roadKey(...path.ends));
 return true;
}
export function trailSolid(s,p,jumping=false,airborne=s.leap){
 if(s.scene==='southwall'&&orchardBoards(p))return bridgeFall(s)*3<p.x-barriers.southwall.x+1;
 if(s.scene==='freightCut')return freightGap(p)&&!(airborne&&jumping);
 return s.scene==='fenroad'&&lostWalk(p)&&!s.trails.lantern;
}
export function trailJump(s,[dx,dy],distance){
 if(s.scene!=='freightCut'||s.p.y!==5||dy!==0)return false;
 return s.p.x===10&&s.p.x+dx*distance===14||s.p.x===14&&s.p.x+dx*distance===10;
}
const orchardClues=[
 {post:'돌다리로 돌아갈까? 아래쪽 널다리는 말뚝만 부러지면 개울 건너편까지 닿겠다.',
  observe:'돌다리 아래쪽에 널빤지 세 장이 묶여 있어. 말뚝 밑동이 갈라졌어.',
  detail:'돌다리로 건너거나 금 간 말뚝을 지팡이로 쳐서 널다리를 놓아. 몸으로 밀어도 돼. 두 길 다 오른쪽 아래 수로로 이어져.'},
 {post:'말뚝이 부러져 널빤지가 개울 쪽으로 넘어가고 있다. 맞은편 둑에 닿으면 아래쪽 길도 열린다.',
  observe:'아래쪽 널빤지가 개울 쪽으로 넘어가고 있어.',
  detail:'널빤지가 맞은편 둑에 닿으면 아래쪽 길로도 건널 수 있어. 위쪽 돌다리도 그대로야.'},
 {post:'아래쪽 널다리가 양쪽 둑을 이었다. 위쪽 돌다리와 내려온 널다리는 모두 오른쪽 아래 화물 수로로 이어진다.',
  observe:'아래쪽 널다리가 양쪽 둑을 이었어. 건널 길이 하나 더 생겼네.',
  detail:'위쪽 돌다리나 아래쪽 널다리로 개울을 건너. 두 길 다 오른쪽 아래 화물 수로로 이어져.'}
];
// Signs and the local journal describe the same ground, including its short fall.
const orchardClue=s=>orchardClues[!s.trails.orchardSpan?0:bridgeFall(s)<1?1:2];
export function trailInteract(s,o,notify){
 switch(o.kind){
 case 'freightBrake':
  if(!s.trails.wicket){s.trails.wicket=true;s.revision++;s.events.push({type:'wicket',at:o,t:s.clock});
   notify(s,'돌림통의 걸쇠를 풀자 쇠줄이 팽팽해졌다. 발굴장과 성벽 사이의 화물 샛문이 들렸다.',4.5);}
  else notify(s,'걸쇠가 위에 물렸다. 양쪽 끝의 화물 샛문이 열려 있다.');
  return true;
 case 'ferryLamp':
  if(!s.trails.lantern){
   s.trails.lantern=true;s.revision++;s.events.push({type:'ferryLight',at:o,t:s.clock});
   notify(s,'유리를 덮은 진흙을 닦았다. 푸른 등빛 아래 징검돌 다섯 개가 드러난다.',4);
  }else notify(s,'푸른 등빛이 물에 비친다. 수면 바로 아래 징검돌 다섯 개가 보인다.');
  return true;
 case 'millCup':s.hp=maxHealth(s);s.revision++;s.events.push({type:'millWater',at:o,t:s.clock});notify(s,'물레가 작은 홈통에 맑은 물을 부었다. 버터가 두 손에 받아 마셨다. 체력이 찼다.');return true;
 case 'workTicket':
  if(s.latches.has('main'))notify(s,s.rig.freight?'운행표에 도장이 찍혔다. 「동쪽 승강기 운행 중. 광석 운반 수당 지급 완료.」':'운행표 밑에 의뢰가 붙었다. 「지하 광차로 상단 광석통에서 하역장까지 한 차. 화물 승강기 재가동. 수당 3골드.」');
  else notify(s,'「↓ 발굴장 · 남쪽 중앙 철교」\n「↑ 돌림통 · 다리 끊김. 뛰어넘을 수 있는 직원만 갈 것.」');return true;
 case 'fruitCrate':notify(s,'물린 자국 두 개가 난 사과가 맨 위에 있다. 수레를 따라 나란한 발자국이 이어진다.');return true;
 case 'orchardPost':notify(s,orchardClue(s).post);return true;
 case 'trailCairn':notify(s,'흰 돌의 젖은 면이 서쪽을 향했다. 돌무더기를 지나면 물소리가 한층 커진다.');return true;
 case 'reedBoat':notify(s,'나룻배 바닥은 젖었지만 매듭은 말랐다. 뱃머리가 가리키는 쪽에 푸른 등잔이 걸려 있다.');return true;
 case 'ferryRing':notify(s,'오래된 뱃고리 너머 널빤지 하나가 물살에 떠밀려 간다. 동쪽 둑에서 다시 걸린다.');return true;
 default:return false;
 }
}
export const trailTraces={
 southwall:'돌다리와 과수원 흙길 모두 동쪽 수레 자국으로 모인다. 서쪽 샛문 위의 쇠줄은 모나티엄으로 이어진다.',
 freightCut:'북쪽 수로에 마주 보는 황동 턱이 있다. 건너편 돌림통에서 서쪽 성벽까지 쇠줄이 이어진다.',
 millRace:'물레 위쪽 잔교와 아래쪽 자갈길이 같은 돌무더기에서 만난다. 물소리는 서쪽에서 더 크다.',
 fenroad:'안개 속 물살이 같은 간격으로 갈라진다. 서쪽 나루의 푸른 등 유리에 진흙이 끼어 있다.'
};
export function trailLead(s){
 switch(s.scene){
 case 'southwall':{
  const clue=orchardClue(s);
  return ['남쪽 성벽 아래 과수원을 지나 화물 수로로',clue.observe,clue.detail,21,12];
 }
 case 'freightCut':{
  const bow=s.owned.includes('bow'),island=s.p.x>=14&&s.p.y<=5;
  if(bow&&!s.trails.wicket)return island?
   ['돌림통으로 화물 샛문 열기','돌림통에서 서쪽으로 쇠줄이 이어져.','위쪽 돌림통의 걸쇠를 풀어. 발굴장과 성벽 사이에 돌아갈 길이 열려.',16,4]:
   ['북쪽 끊긴 턱을 건너 화물 샛문 열기','북쪽 수로 양쪽 턱에 똑같은 황동판이 보여.','왼쪽 턱에서 활로 오른쪽을 향해 건너고 돌림통을 조사해. 남쪽 중앙 철교는 발굴장이야.',16,4];
  if(bow&&island)return ['황동 턱에서 왼쪽 수로 건너기','화물 샛문은 열렸어. 이 둑 아래쪽은 물로 끊겨 있네.','들어온 황동 턱으로 돌아가 왼쪽을 보고 활로 건너. 건넌 뒤 아래쪽 중앙 철교로 내려가면 발굴장이야.',14,5];
  return ['화물 수로를 따라 남쪽 발굴장으로','아래 철교에서 레일 두 줄이 이어져.','수로 아래쪽 중앙 철교로 내려가.',12,14];
 }
 case 'millRace':return ['물레를 지나 서쪽 대폭포에 가기','위쪽 잔교나 아래쪽 낮은 길, 둘 다 물레 뒤로 이어져.','물이 흘러오는 서쪽의 흰 돌길로 들어가.',2,6];
 case 'fenroad':return ['등불 나루에서 동쪽 나무길로','등불 주위에 둥근 물살이 보여. 큰길은 물가를 돌아가.','위쪽 널길이나 아래쪽 둑길을 따라 북동쪽으로 가. 푸른 등불의 유리를 닦으면 물에도 길이 보여.',22,4];
 default:return null;
 }
}
