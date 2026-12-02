// The rock haul uncovers the dig. The buried house and its locked storeroom
// belong to the ruins Neti excavated at Frost Nova's construction site.
export const excavationMouth={x:22,y:11};
export const compassDoor={x:16,y:5};
export const bowShelf={x:13,y:7};
export function netiFields(scene,exit,prop){
 return {
  netiCave:scene('netiCave','프로스트 노바 신사옥 지하 · 오두막 유적','dig',
   [[3,9,7,11],[5,7,10,12],[7,6,17,13],[12,7,20,10],[16,5,20,9]],
   [exit(3,10,'cache',[21,11],'left','광차 하역장으로'),exit(13,7,'netiHut',[11,12],'up','낡은 오두막')],
   [prop('ruinPillar',8,7),prop('ruinPillar',18,9),prop('ruinPillar',10,12),prop('ruinPillar',19,6)],
   {spawn:{x:4,y:10},solidCells:[[12,6],[13,6],[14,6],[12,7],[14,7]]}),
  netiHut:scene('netiHut','오두막 유적 · 낡은 오두막','dig',
   [[6,7,13,11],[9,10,12,13],[12,6,17,10],[16,5,16,5]],
   [exit(11,13,'netiCave',[13,8],'down','발굴 동굴로'),
    exit(compassDoor.x,compassDoor.y,'netiStore',[10,11],'up','나침반 문 안쪽 창고',{rig:'compass'})],
   [prop('neti',15,6,'네티와 나침반 살피기'),prop('hutStove',7,7),prop('hutTable',8,9),prop('hutBed',13,7)],
   {spawn:{x:11,y:12}}),
  netiStore:scene('netiStore','낡은 오두막 · 숨겨진 창고','dig',
   [[8,6,15,11],[10,10,12,12],[15,8,18,10]],
   [exit(10,12,'netiHut',[16,6],'down','오두막 안방으로'),exit(18,9,'gallery',[8,11],'right','정비교로 난 샛길',{needs:'bow'})],
   [prop('bowShelf',bowShelf.x,bowShelf.y,'낯선 자의 활 줍기'),prop('relicCrate',8,7),prop('relicRack',15,6)],
   {spawn:{x:10,y:11}})
 };
}
export function netiLead(s,bow){
 if(s.scene==='netiCave')return ['동굴 속 낡은 오두막에 들어가기','돌기둥 사이로 초가지붕이 보여. 문 옆에 작은 등이 켜져 있어.','동굴 가운데 집의 현관으로 들어가.',13,7];
 if(s.scene==='netiHut')return s.rig.compass?
  ['안방에서 열린 창고로 들어가기','나침반 여섯 개 옆에서 바람이 나와.','열린 문턱으로 들어가면 창고야.',compassDoor.x,compassDoor.y]:
  ['네티와 여섯 나침반 살펴보기','안방 문 옆 바늘이 네티의 꼬리를 따라 흔들려.','네티 곁에서 조사하면 자철석 꼬리를 장치 가운데 댈 수 있어.',15,6];
 if(s.scene==='netiStore')return bow?
  ['동쪽 샛길로 정비교에 가기','동쪽 틈 사이로 다리의 황동못이 보여.','낮은 동쪽 통로로 나가면 아까 본 시간문으로 돌아갈 수 있어.',18,9]:
  ['창고 선반에서 낯선 자의 활 줍기','선반 위 노란 고무줄이 아직 팽팽해.','나무 선반 곁에서 고무줄총 모양 유물을 집어 봐.',bowShelf.x,bowShelf.y];
 return null;
}
export function compassOpening(s){
 if(!s.rig.compass)return 0;
 const turn=s.events.findLast(e=>e.type==='compassUnlock');
 return turn?Math.max(0,Math.min(1,(s.clock-turn.t-.48)/.34)):1;
}
