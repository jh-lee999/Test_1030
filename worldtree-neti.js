// Keep the excavation scene IDs and the compass flag used by existing saves.
// The Neti expedition visited Eldr and the first human's old home.
export const excavationMouth={x:22,y:11};
export const compassDoor={x:16,y:5};
export const bowShelf={x:13,y:7};
export const oldHome='엘드르와 초대 인간의 옛집';
export function netiFields(scene,exit,prop){
 return {
  netiCave:scene('netiCave','프로스트 노바 신사옥 지하 · 묻힌 옛집','dig',
   [[3,9,7,11],[5,7,10,12],[7,6,17,13],[12,7,20,10],[16,5,20,9]],
   [exit(3,10,'cache',[21,11],'left','광차 하역장으로'),exit(13,7,'netiHut',[11,12],'up',oldHome)],
   [prop('ruinPillar',8,7),prop('ruinPillar',18,9),prop('surveyPillar',10,12,'네티 일행의 발굴 기록 읽기'),prop('ruinPillar',19,6)],
   {spawn:{x:4,y:10},solidCells:[[12,6],[13,6],[14,6],[12,7],[14,7]]}),
  netiHut:scene('netiHut',oldHome,'dig',
   [[6,7,13,11],[9,10,12,13],[12,6,17,10],[16,5,16,5]],
   [exit(11,13,'netiCave',[13,8],'down','발굴 동굴로'),
    exit(compassDoor.x,compassDoor.y,'netiStore',[10,11],'up','나침반 문 안쪽 창고',{rig:'compass'})],
   [prop('hutStove',7,7),prop('hutTable',8,9,'오래된 식탁 살피기'),prop('hutBed',13,7)],
   {spawn:{x:11,y:12}}),
  netiStore:scene('netiStore','옛집 · 안방 뒤 창고','dig',
   [[8,6,15,11],[10,10,12,12],[15,8,18,10]],
   [exit(10,12,'netiHut',[16,6],'down','오두막 안방으로'),exit(18,9,'gallery',[8,11],'right','정비교로 난 샛길',{needs:'bow'})],
   [prop('bowShelf',bowShelf.x,bowShelf.y,'낯선 자의 활 줍기'),prop('relicCrate',8,7),prop('relicRack',15,6)],
   {spawn:{x:10,y:11}})
 };
}
export function netiLead(s,bow){
 if(s.scene==='netiCave')return ['엘드르와 초대 인간이 머물던 집에 들어가기','돌기둥 사이로 초가지붕이 보여.','가운데 집 현관으로 들어가. 기둥 밑에는 나중에 이곳을 조사한 네티 일행의 기록도 있어.',13,7];
 if(s.scene==='netiHut')return s.rig.compass?
  ['안방 뒤 창고로 들어가기','나침반 옆의 미닫이문이 활짝 열렸어.','북쪽 문턱을 넘어가면 창고야.',compassDoor.x,compassDoor.y]:
  ['안방의 미닫이문 밀어 보기','여섯 나침반 옆으로 문이 조금 열려 있어.','침대 너머 북쪽 문틈을 향해 걷거나 손잡이를 조사해 봐.',compassDoor.x,compassDoor.y];
 if(s.scene==='netiStore')return bow?
  ['동쪽 샛길로 정비교에 가기','동쪽 틈 사이로 다리의 황동못이 보여.','낮은 동쪽 통로로 나가면 아까 본 시간문으로 돌아갈 수 있어.',18,9]:
  ['창고 선반에서 낯선 자의 활 줍기','선반 위 노란 고무줄이 아직 팽팽해.','나무 선반 곁에서 고무줄총 모양 유물을 집어 봐.',bowShelf.x,bowShelf.y];
 return null;
}
export function compassOpening(s){
 if(!s.rig.compass)return 0;
 const push=s.events.findLast(e=>e.type==='storeDoorPush');
 return push?Math.max(0,Math.min(1,(s.clock-push.t)/.45)):1;
}
