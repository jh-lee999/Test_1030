import {maxHealth} from './worldtree-health.js?v=foundry68';
import {gardenGlass,settlePrism,splitGardenRay,shinePane,travelLeaf,GLASS_RAIL,finishReflection} from './worldtree-glass.js?v=finale193';
import {DIRECTIONS,dist,same} from './worldtree-world.js?v=relic23';

const owns=(s,id)=>s.owned.includes(id);
export const QUEEN={x:12,y:5};
export const WINDOWS={
 sunPorch:{source:{x:4,y:8},direction:'right',inlay:{x:13,y:8},socket:{x:13,y:4},outward:'up',flag:'glass',period:3.6},
 palaceGarden:{source:{x:17,y:5},direction:'down',inlay:{x:17,y:10},socket:{x:22,y:10},outward:'right',flag:'procession',period:3.1}
};
const LIGHT_SPEED=4.9;
const add=(s,type,at,more={})=>s.events.push({type,t:s.clock,at:{...at},...more});
export function audience(data,owned){
 const crowned=owned.includes('crown'),glass=crowned&&data?.glass===true;
 const panes=gardenGlass(data,owned,glass);
 return {met:data?.met===true,inside:data?.inside===true||crowned,glass,procession:panes.east&&panes.north,...panes};
}
export function resetCourt(s){
 s.ray=null;s.leafRay=null;s.prismMove=null;s.nextRay=s.clock+.88;s.fontBeat=-1;s.focus=false;s.calm=0;s.reassured=false;
}
export function steadyCrown(s,notify){
 if(s.motion)return false;
 s.focus=!s.focus;s.buffer=null;
 if(s.focus)add(s,'facet',s.p,{face:s.face});
 notify(s,s.focus?'버터가 왕관의 보석을 세웠다. 방향으로 빛을 겨누고 X로 내릴 수 있다.':'왕관을 바로 썼다.',s.focus?2.8:1.35);return true;
}
export function turnFacet(s,face){
 if(!s.focus)return false;
 if(s.face!==face){s.face=face;s.revision++;add(s,'facet',s.p,{face});}
 return true;
}
function nearQueen(s){return s.scene==='throneHall'&&dist(s.p,QUEEN)===1;}
function settle(s,dt,notify){
 if(!nearQueen(s)||owns(s,'crown')){s.calm=0;s.reassured=false;return;}
 const ready=owns(s,'shroud')&&s.veil.latch&&s.worn&&!s.motion;
 s.calm=ready?Math.min(1,s.calm+dt*.95):Math.max(0,s.calm-dt*1.7);
 if(s.calm>=1&&!s.reassured){
  s.reassured=true;add(s,'quietCrown',QUEEN);notify(s,'접시 위로 어른대던 그림자가 걷혔다. 에르핀이 관자놀이에서 금띠를 풀어 든다.',3);
 }else if(s.calm<.25)s.reassured=false;
}
export function courtInteract(s,o,receive,notify){
 switch(o.kind){
  case 'erpin':
   if(owns(s,'shroud'))notify(s,'에르핀　“어? 유령들이 기운 옷이잖아? 안뜰 건너 알현실로 와 봐! 보여 줄 게 있어!”');
   else{s.court.met=true;s.revision++;notify(s,'에르핀　“케이크 배달 왔지?! …어라, 빈손이네? 그럼 내가 누구 기다렸더라?”');}
   return true;
  case 'royalErpin':{
   if(owns(s,'crown')){
    notify(s,!s.court.glass?'에르핀　“버터~ 동쪽 채광 회랑 좀 봐 줘! 오후인데도 어둡잖아. 이러면 간식 먹기도 썰렁하단 말이야!”':
     !s.court.procession?'에르핀　“우와, 회랑이 환해졌네! 안뜰의 두 유리창도 켜면 교단으로 바로 갈 수 있겠지? 그치?”':
     '에르핀　“버터! 거울에 빛이 돌아왔어! 교단 갈 땐 안뜰 동쪽 문으로 가면 돼!”');return true;
   }
   if(!owns(s,'shroud')){
    s.court.met=true;s.revision++;
    notify(s,'에르핀　“아~ 차만 몇 잔째야! 너도 배달 왔어? 따뜻할 때 얼른 놓고 가!”');return true;
   }
   if(!s.veil.latch){
    notify(s,'에르핀　“유령들이 아직 저쪽에 있잖아! 방죽 안쪽 빗장 좀 열어 줘. 다 이쪽으로 오게!”');return true;
   }
   if(!s.worn||s.calm<1){
    notify(s,s.worn?'에르핀　“어? 접시가 하나로 보이네…! 조금만 더 서 있어 봐. 아직 움직이면 안 돼!”':'에르핀　“이 왕관만 쓰면 빈 접시도 케이크로 보인다구! 네 수의 한쪽만 내 손에 올려 봐. 잠깐만!”');return true;
   }
   receive(s,'crown');s.court.inside=true;s.revision++;add(s,'recognized',QUEEN,{met:s.court.met});return true;
  }
  case 'teaTable':notify(s,owns(s,'crown')?'한 사람 몫의 작은 케이크가 남았다. 왕궁의 오후가 다시 조용하다.':'빈 접시는 한 장인데, 달콤한 냄새가 식탁 세 군데에서 번갈아 난다.');return true;
  case 'courtyardTree':notify(s,'유리창 너머로 길게 자란 나무다. 잎 사이의 볕이 동쪽 물받이에 떨어진다.');return true;
  case 'fountain':case 'kneeler':
   s.hp=maxHealth(s);s.revision++;notify(s,o.kind==='fountain'?'버터가 샘물을 한 모금 마셨다. 체력이 찼다.':'버터가 낡은 방석 위에 잠시 앉았다. 체력이 찼다.');return true;
  case 'leafCart':notify(s,s.court.procession?'바퀴의 쇠고정쇠가 내려와 있다. 양쪽 창에서 서로 다른 색의 볕이 돌아온다.':'유리잎이 두 장 벌어져 있다. 한쪽은 옆문, 다른 쪽은 북쪽을 본다. 검으로 바퀴를 가로 선로 위에서 밀 수 있다.');return true;
  case 'leafSocket':notify(s,s.court.north?'잎맥을 따라 푸른빛이 고여 있다.':'작은 유리잎에서 남쪽으로 황동 홈이 곧게 내려온다. 바닥 수레의 한쪽 날개가 이 창을 본다.');return true;
  case 'lightFont':notify(s,s.scene==='palaceGarden'&&!s.court.glass?'물받이가 비어 있다. 서쪽 회랑의 유리에서 고랑이 이쪽으로 이어진다.':'유리잎 안쪽에 볕이 맺힌다. 빛방울이 떨어지기 전에 테두리가 먼저 밝아진다.');return true;
  case 'lightSocket':if(s.scene==='palaceGarden'&&s.court.east&&!s.court.north){notify(s,'씨앗은 환하다. 북쪽의 잎 창 하나에 볕이 닿으면 옆문이 열린다.');return true;}notify(s,s.court[WINDOWS[s.scene].flag]?'보석 모양 홈에서 햇빛이 흘러나온다. 빗장은 열려 있다.':'가운데 보석이 흐리다. 바닥의 황동 이음새에서 이쪽으로 고랑이 나 있다.');return true;
  case 'altar':
   notify(s,s.court.procession?'여섯 문양에 불이 들어왔다. 계단 아래에서 재 냄새와 바람이 함께 올라온다.':'여섯 개의 문장이 닫힌 계단을 감싼다. 동쪽 창 하나에 아직 빛이 들지 않는다.');return true;
 }
 return false;
}
export function windowLive(s,window=WINDOWS[s.scene]){
 return !!window&&!s.court[window.flag]&&(s.scene==='palaceGarden'?s.court.glass:owns(s,'crown'));
}
function send(s,window){
 const [dx,dy]=DIRECTIONS[window.direction];
 s.ray={x:window.source.x+dx*.55,y:window.source.y+dy*.55,face:window.direction,turned:false,life:0};
 s.nextRay=s.clock+window.period;s.fontBeat=-1;add(s,'sunDrop',window.source);
}
function hitGlass(s,window,notify){
 s.court[window.flag]=true;s.revision++;s.ray=null;finishReflection(s);add(s,'litWindow',window.socket);
 notify(s,window.flag==='glass'?'창에 잎맥이 떠올랐다. 위쪽 빗장이 들리고 안뜰의 물받이에 볕이 흐른다.':'색유리의 씨앗에서 가지 끝까지 빛이 찼다. 교단의 옆문이 열린다.',4);
}
function travel(s,map,window,hero,dt,notify){
 const r=s.ray;r.life+=dt;const [dx,dy]=DIRECTIONS[r.face],x=r.x+dx*LIGHT_SPEED*dt,y=r.y+dy*LIGHT_SPEED*dt;
 // Each tick is shorter than a tile. Use the swept segment for a moving player
 // so high-speed approaches and low refresh rates use the same contact point.
 const along=(hero.x-r.x)*dx+(hero.y-r.y)*dy,across=Math.abs((hero.x-r.x)*dy-(hero.y-r.y)*dx);
 if(!r.turned&&s.focus&&across<=.46&&along>=-.23&&along<=LIGHT_SPEED*dt+.25){
  r.face=s.face;r.x=hero.x;r.y=hero.y;r.turned=true;
  add(s,'returnLight',hero,{face:r.face});return;
 }
 const previousX=r.x;r.x=x;r.y=y;
 splitGardenRay(s,r,previousX);
 const cell={x:Math.round(x),y:Math.round(y)},prop=map.props.find(o=>same(o,cell));
 if(r.turned&&same(cell,window.socket)){
  if(s.scene==='palaceGarden'){
   if(r.split)shinePane(s,'east',window.socket,notify);
   else add(s,'sunDust',cell);s.ray=null;
  }else hitGlass(s,window,notify);
  return;
 }
 if(map.tiles[cell.y]?.[cell.x]!=='.'||prop&&prop.kind!=='lightFont'||r.life>6){
  add(s,'sunDust',{x,y});s.ray=null;
 }
}
export function palaceTime(s,map,hero,dt,notify){
 if(s.scene==='throneHall')settle(s,dt,notify);
 if(s.scene==='palaceGarden'){settlePrism(s);travelLeaf(s,map,dt,notify);}
 const window=WINDOWS[s.scene];if(!windowLive(s,window))return;
 if(!s.ray){
  if(s.clock>=s.nextRay)send(s,window);
  else if(s.nextRay-s.clock<=.55&&s.fontBeat<0){s.fontBeat=s.clock;add(s,'sunReady',window.source);}
 }
 if(s.ray)travel(s,map,window,hero,dt,notify);
}
export function crownLead(s){
 const crown=owns(s,'crown'),cloth=owns(s,'shroud');
 if(s.scene==='palaceGarden'){
  if(s.court.procession)return ['안뜰 동쪽 옆문에서 세계수 교단에 들어가기','나뭇잎 색유리가 끝까지 빛나. 그 옆 창 아래 문이 열렸어.','안뜰 맨 동쪽의 작은 문으로 들어가.',22,9];
  if(s.court.glass&&s.court.east&&!s.court.north&&s.court.carriage!==GLASS_RAIL.leaf.x)return ['겹유리 수레를 작은 잎 창 아래로 밀기','큰 씨앗은 빛나는데 작은 잎은 어두워. 유리에서 갈라진 볕이 어디를 지나는지 봐.','검을 들고 수레 서쪽에서 동쪽으로 밀어. 작은 잎 창과 수레가 한 줄에 서면 왕관으로 볕을 보내.',s.court.carriage,10];
  if(s.court.glass)return ['안뜰 물받이에서 교단 옆문으로 볕 보내기','아까 말라 있던 연잎에 볕이 들었어. 이번에는 빛이 남쪽으로 흘러.','물받이 아래 두 홈이 만나는 자리에서 왕관으로 동쪽에 볕을 보내. 작은 창까지 볕이 들어야 옆문이 열려.',17,10];
  if(crown)return ['왕좌 오른쪽 문을 거쳐 채광 회랑으로 가기','동쪽 물받이에 볕을 보내던 회랑이야. 왕좌 옆에서 들어갈 수 있어.','북쪽 궁에 들어가 오른쪽 밝은 복도로 나가.',12,3];
  return cloth?['수의를 지니고 북쪽 알현실의 에르핀 만나기','오래된 나무 양옆으로 작은 길이 나 있어. 그 너머 붉은 계단이 보여.','안뜰의 북쪽 정문에서 알현실로 들어가.',12,3]:['안뜰 북쪽에서 요정 여왕을 미리 만나보기','나무 너머에 왕좌가 있어. 다시 광장으로 가려면 남쪽 정문을 써.','북쪽 문은 알현실, 남쪽 문은 모나티엄으로 가던 광장이야.',12,3];
 }
 if(s.scene==='throneHall'){
  if(crown)return ['에르핀이 연 채광 회랑으로 가기','왕관 가운데의 보석에 푸른 창이 비쳐.','왕좌 오른쪽 끝 문을 지나 회랑으로 가.',21,7];
  if(!cloth)return ['어지러운 에르핀을 기억하고 광장의 모험으로 돌아가기','금띠를 쓴 에르핀이 빈 접시를 자꾸 봐. 아직은 맡아 줄 수 없겠어.','남쪽으로 알현실과 안뜰을 빠져나가 기존 여정을 계속해.',12,14];
  if(!s.veil.latch)return ['유령들이 왕궁에 올 수 있게 안개 방죽의 물문 열기','재봉소의 수의가 있으면 나무눈 사이로 갈 수 있어.','안개 방죽 동쪽으로 건너 물문 빗장을 열고, 둑길을 따라 돌아와.',12,14];
  return [s.calm>=1?'에르핀에게 애도하는 희망의 왕관 받기':'수의를 여미고 왕좌 곁에서 에르핀 진정시키기','왕관이 빈 접시마다 단것을 비춰 줘. 유령들이 기워 준 천을 함께 덮어 봐.','에르핀 바로 옆에서 수의를 X로 여미고 잠시 서 있어. 빈 접시가 보이면 조사해.',12,5];
 }
 if(s.scene==='sunPorch')return s.court.glass?['채광 회랑 뒤편으로 안뜰에 돌아가기','유리잎에 맺힌 볕이 아래 안뜰로 흘러가.','북동쪽 열린 계단으로 내려가.',20,4]:['왕관으로 서쪽 채광기의 볕을 북쪽 유리에 비추기','볕이 가로지르는 바닥에 위로 갈라지는 황동 줄이 보여.','두 줄이 만나는 자리에서 X로 왕관을 세우고 위 방향을 눌러. 빛방울이 왕관에 닿을 때까지 기다려.',13,8];
 if(s.scene==='nave'){
  if(s.court.procession)return ['교단의 제단에서 세계수 뿌리로 난 계단 살피기','여섯 문양이 차례대로 밝아. 아래서 겨우살이의 목소리가 들려.','예배당 북쪽 제단에 다가가 조사해.',12,3];
  if(crown)return ['왕궁 채광 회랑의 빛을 교단 옆문으로 보내기','제단 문양에는 불이 들어오는데 창 하나가 어두워.','남쪽 문으로 광장에 돌아가 요정 왕궁 안뜰에서 꺼진 창을 찾아.',12,14];
  return ['세계수의 여섯 문장을 기억하고 에르피엔으로 돌아가기','우로스의 불은 아직 뿌리 깊은 곳에 있어. 여섯 보물을 함께 가져오자.','남쪽 정문으로 나가던 여정을 이어가.',12,14];
 }
 if(s.scene==='hub'&&crown)return s.court.procession?['세계수 교단의 제단으로 가기','왕궁 오른쪽에 높은 색유리창이 있어.','광장 북동쪽 교단의 문으로 들어가.',17,4]:['에르핀이 알려 준 왕궁 안뜰의 빛길 열기','알현실 오른쪽 회랑에서 왕관으로 볕을 받아 보자.','광장 북쪽 왕궁 정문으로 가.',12,2];
 if(s.scene==='hub'&&cloth)return s.veil.latch?['요정 왕궁에서 에르핀 만나기','왕궁 정문 위에 청록색 지붕이 보여. 에르핀에게 유령들의 수의를 보여 줘.','광장 북쪽 궁문으로 들어가 안뜰 북쪽의 알현실로 가.',12,2]:['새 수의로 안개 방죽의 물문 열기','유령 가족이 아직 방죽 반대편에 있어. 나무눈 너머의 물문을 열어 두자.','북동쪽 유령 늪으로 돌아가. 방죽 동쪽 끝에서 빗장을 조사해.',22,4];
 return null;
}
