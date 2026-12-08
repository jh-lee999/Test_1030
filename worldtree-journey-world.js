import {netiFields,excavationMouth} from './worldtree-neti.js?v=home100';
import {roadsidePosts} from './worldtree-signposts.js?v=heirloom57';
import {archiveFields,ARCHIVE_STAIR} from './worldtree-archive.js?v=belitien198';
import {barriers} from './worldtree-rebound.js?v=combat201';
import {passField} from './worldtree-highpass.js?v=utility204';
import {infirmary} from './worldtree-relief.js?v=secrets194b';
import {yardField} from './worldtree-yard.js?v=circuit142';
import {caveFields} from './worldtree-cave.js?v=voices189';
// The campaign uses the field's existing 25 × 17 grid and four cardinal exits.
import {WIDTH,HEIGHT,point} from './worldtree-world.js?v=relic23';
import {trailFields} from './worldtree-journey-trails.js?v=combat201';
import {blades,supplyCaches,PANTRY_COUNTER,WRAP_STAND} from './worldtree-journey-forage.js?v=utility204';
import {isFieldRoad} from './worldtree-passages.js?v=secrets194b';
import {alignJourneyMaps} from './worldtree-map-layout.js?v=belitien198';
import {addSecretFields} from './worldtree-secret-fields.js?v=utility204';
export const TREASURES=[
 {id:'staff',name:'눈 감은 계몽의 지팡이',short:'지팡이',icon:'staff',use:'Z로 기본 공격을 휘두른다. 다른 보물을 들어도 Z 공격은 지팡이를 쓴다. X로 등불을 켜거나 끈다. 어두운 동굴과 집 안에서 버터 주변을 밝힌다. 연료나 제한 시간이 없고, 다른 보물을 들어도 켜진 불은 유지된다.',curse:'남들 눈에 볼품없어 보임',remedy:'crown'},
 {id:'bow',name:'낯선 자의 활',short:'활',icon:'bow',use:'바라보는 쪽으로 네 칸을 질주한다.',lore:'초대 인간이 장난삼아 만든 나무 고무줄총. 엘드르에게 고무줄을 쏠 때면 어린 란이 웃곤 했다. 인간이 떠난 뒤 엘드르는 그 집과 장난감을 함께 흙으로 덮어 간직했다.',curse:'탐욕과 흉포함',remedy:'staff'},
 {id:'sword',name:'이프리트의 검',short:'검',icon:'sword',use:'무거운 수문과 잔해를 옮긴다. 고갯길의 비탈 돌판을 밀어 적에게 부딪칠 수 있다.',curse:'이동 둔화',remedy:'bow'},
 {id:'rope',name:'놔주지 않는 권리의 밧줄',short:'밧줄',icon:'rope',use:'움직이는 장치와 발판을 고정한다.',curse:'몸이 쇠약해짐',remedy:'sword'},
 {id:'shroud',name:'주인 될 자의 수의',short:'수의',icon:'shroud',use:'감시의 시선을 피해 접근한다.',curse:'주변 사람들이 기피함',remedy:'rope'},
 {id:'crown',name:'애도하는 희망의 왕관',short:'왕관',icon:'crown',use:'지팡이의 부작용을 풀어 준다. X로 왕관을 세우고 방향을 고르면 다가오는 빛을 그쪽으로 되비춘다.',curse:'허기와 흐려진 판단',remedy:'shroud'}
];
export const relic=id=>TREASURES.find(t=>t.id===id);
export const countered=(owned,id)=>owned.includes(id)&&owned.includes(relic(id).remedy);

// Positions are screen directions, not travel distances. Underground branches
// keep their actual point of entry instead of appearing as neighbours on land.
export const ATLAS=[
 ['hub','에르피엔 외곽',124,74],['witch','마녀 왕국 입구',78,98],
 ['works','모나티엄 외곽',126,141],['dig','발굴 유적',177,157],
 ['falls','정령산 대폭포',52,137],['lake','정령호수',25,85],['foot','정령산 기슭',64,59],
 ['marsh','유령 늪',223,31],['palace','요정 왕궁',123,27],['chapel','세계수 교단',187,79],
 ['belitien','벨리티엔',57,192],['witchpalace','마녀 왕궁',18,218],
 ['cellar','교단 지하',208,184],['root','세계수의 방',205,218]
];
export const CONNECTIONS=[
 ['witch','hub'],['hub','works'],['works','falls'],['falls','lake'],['lake','foot'],['foot','hub'],
 ['hub','marsh'],['hub','palace'],['hub','chapel'],['palace','chapel'],['works','dig','below'],['witch','belitien','below'],
 ['belitien','witchpalace','below'],['chapel','cellar','below'],['cellar','root','below'],['root','chapel','return']
];
export {roadKey} from './worldtree-journey-trails.js?v=combat201';
export const CHAPTERS=[
 ['벨리티엔 탈출구','겨우살이가 지상으로 가져온 마카샤의 지팡이를 받는다.'],
 ['프로스트 노바 신사옥 지하','엘드르와 초대 인간이 머물던 집을 찾는다. 안방 뒤 창고에서 인간이 장난삼아 만든 낯선 자의 활을 주워 정비교와 시간문을 건넌다.'],
 ['정령호수','대폭포를 거쳐 나이아에게 길을 묻는다. 가비아의 돌밭을 건너 이프리트에게 검을 받고, 수문을 옮겨 기슭으로 돌아온다.'],
 ['벨리티엔 · 마녀 왕궁','탈출했던 지상 입구를 검으로 치우고 숨어 있던 마녀들과 합류한다. 왕궁에서 받은 밧줄로 흔들리는 발판을 고정한다.'],
 ['유령 늪','밧줄로 끊긴 나무길을 잇는다. 메죵·사리·베루를 만나 수의를 되살리고 감시를 피해 나온다.'],
 ['에르피엔 왕궁','수의를 지닌 버터에게 에르핀이 왕관을 맡긴다. 그동안 남아 있던 지팡이의 부작용이 풀린다.'],
 ['세계수의 방','지하 수로에 물을 돌리고 잔교를 고정해 세계수의 뿌리로 간다. 뿌리의 방에서 프론티어 우로스와 맞선다.']
];
export const PROLOGUE=[
 ['마녀 도서관','교주가 어떻게 해내는지… 한 번만 더 보고 싶었어. 슈로 정도면 괜찮을 줄 알았는데. 왜… 프론티어 우로스가 나온 거야?'],
 ['불타는 벨리티엔','불이… 벌써 왕궁까지 왔어. 내가 버텨 볼게. 마녀들이 숨을 때까지만… 남은 힘을 다 써서라도.'],
 ['지상으로 난 틈','지팡이는 챙겼어. 그런데… 이제 에르핀을 깨울 힘도 안 남았네. 코코의 힘을 버텼던 그 아이… 버터라면. 버터, 내 말 들려?']
];
const at=(x,y)=>point(x,y);
function exit(x,y,to,arrive,face,label,extra={}){
 return {...at(x,y),to,arrive:at(...arrive),face,label,...extra};
}
function prop(kind,x,y,label){return {kind,...at(x,y),label};}
function scene(id,name,region,rooms,exits,props,extra={}){
 const tiles=Array.from({length:HEIGHT},()=>Array(WIDTH).fill('#'));
 for(const [l,t,r,b] of rooms)for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)tiles[y][x]='.';
 for(const [x,y] of extra.solidCells||[])tiles[y][x]='#';
 for(const door of exits)door.road=isFieldRoad(id,door.to);
 return {id,name,region,tiles,exits,props:[...props,...blades(id),...supplyCaches(id),...roadsidePosts(id,exits)],...extra};
}
// The same rails guide the cart, its wheels and the turnout blade.
export const WINCH={drum:at(17,11),pin:at(18,9),grate:at(18,10)};
export const YARD={
 brake:at(8,7),grate:at(8,9),lever:at(12,10),dock:at(17,10),
 stem:[[8,7],[8,6],[12,6]],
 siding:[[12,6],[13,5],[13,4],[16,4]],
 receiving:[[12,6],[13,7],[16,7],[17,8],[17,10]]
};
export const SPAN={left:9,right:13,top:7,bottom:10,lane:8,winch:at(15,9)};
export const gapAt=p=>p.x>SPAN.left&&p.x<SPAN.right&&p.y>=SPAN.top&&p.y<=SPAN.bottom;
// Water, collision, the painted notches and the sword's push all use these same cells.
export const FORD={west:11,east:15,rows:[6,10]};
// The western ford drains with the lake sluice. The old far-bank keystone
// remains dry, including for adventures saved there before the wider crossing.
export const LAKE_CHANNEL={west:4,east:5,top:10,bottom:12};
export const lakeFloodCell=p=>p.x>=LAKE_CHANNEL.west&&p.x<=LAKE_CHANNEL.east&&p.y>=LAKE_CHANNEL.top&&p.y<=LAKE_CHANNEL.bottom&&!(p.x===4&&p.y===11);
export {WEIGHT_RAILS as SLUICES} from './worldtree-weight-motion.js?v=sluice82';
export const SCENES={
 ...archiveFields(scene,exit,prop),
 ...netiFields(scene,exit,prop),
 highpass:passField(scene,exit,prop),
 dispensary:infirmary(scene,exit,prop),
 switchyard:yardField(scene,exit,prop),
 ...trailFields(scene,exit,prop),
 ...caveFields(scene,exit,prop),
 witch:scene('witch','마녀 왕국 입구 바깥','witch',
  [[6,3,16,8],[4,7,19,12],[10,11,14,14],[18,8,23,10]],
  [exit(23,9,'hub',[2,8],'right','에르피엔 외곽',{needs:'staff'}),exit(11,3,'refuge',[12,12],'up','벨리티엔 피난처',{water:'rubble'})],
  [prop('rubble',11,3,'무너진 마녀 왕국 입구'),prop('mistletoe',11,7,'겨우살이와 이야기')]),
 hub:scene('hub','에르피엔 외곽','hub',
  [[1,7,23,9],[8,5,16,11],[10,2,14,6],[15,4,19,6],[18,3,22,7],[4,4,7,7],[11,11,13,15]],
  [exit(1,8,'witch',[22,9],'left','마녀 왕국 입구'),exit(12,15,'southwall',[12,3],'down','에르피엔 남쪽 성벽길'),exit(5,4,'foot',[21,9],'up','정령산 기슭'),exit(22,4,'fenroad',[3,11],'right','등불 나루 방면'),exit(19,3,'hedgepath',[3,7],'up','왕궁 뒤의 둑길',{veil:'latch'}),
   exit(8,5,'bakery',[12,12],'up','에슈르 베이커리'),exit(12,2,'palaceGarden',[12,13],'up','요정 왕궁 안뜰'),exit(17,4,'nave',[12,13],'up','세계수 교단 예배당')],
  [prop('erpin',13,4,'에르핀과 이야기'),prop('marsh',21,3,'유령 늪 방면'),prop('foot',4,4,'정령산 기슭 방면'),prop('breadCart',10,6,'에슈르의 빵수레')],{solidCells:[[10,2],[11,2],[13,2],[14,2],[18,3],[16,4],[18,4],[7,4],[7,5],[9,5]]}),
 bakery:scene('bakery','에르피엔 · 에슈르 베이커리','hub',
  [[8,4,16,11],[6,5,10,10],[15,6,18,11],[10,10,14,13]],
  [exit(12,13,'hub',[8,6],'down','에르피엔 외곽')],
  [prop('eshur',10,6,'에슈르와 이야기'),prop('breadDisplay',9,8,'진열대의 우유빵'),prop('pastryTable',10,8,'딸기 케이크'),
   prop('bakeryTill',PANTRY_COUNTER.x,PANTRY_COUNTER.y,'에슈르의 진열품 보기'),prop('breadWrap',WRAP_STAND.x,WRAP_STAND.y,'보온 보자기 살펴보기'),prop('bakeOven',8,5,'화덕 곁에서 쉬기'),prop('flourSack',7,6),
   prop('bakeryRack',14,5),prop('bakeryRack',15,5),prop('teaChair',16,9),prop('teaChair',16,11),
   prop('teaStand',16,10,'창가의 찻잔')]),
 works:scene('works','모나티엄 · 프로스트 노바 신사옥 공사장','works',
  [[10,1,14,7],[3,5,21,9],[4,9,8,13],[16,9,21,13],[1,5,4,6]],
  [exit(12,1,'freightCut',[20,13],'up','모나티엄 화물 수로'),exit(3,8,'southwall',[6,12],'left','에르피엔 화물 샛문',{trail:'wicket'}),exit(19,12,'entry',[12,11],'down','발굴 유적 입구',{groundEntry:true,arriveFace:'up'}),exit(5,12,'entry',[12,3],'down','지상 작업구',{latch:'main'}),exit(6,13,'switchyard',[4,3],'down','남쪽 검수 선로'),exit(1,6,'millRace',[21,10],'left','정령산 물레 여울')],
  [prop('falls',1,5,'정령산 대폭포 방면'),prop('hoist',19,10,'발굴장 권양기')]),
 entry:scene('entry','지하 유적 · 시간문 앞','dig',
  [[10,10,14,15],[11,8,13,11],[12,4,12,8],[10,2,14,4],[14,11,21,13],[20,8,22,12],[4,8,11,10],[18,9,18,11]],
  [exit(12,15,'works',[19,11],'down','발굴장 입구로'),exit(21,8,'cache',[4,12],'up','권양기 아래 작업실',{trace:true}),exit(12,2,'works',[5,11],'up','지상 작업구로',{latch:'main',finish:true}),exit(4,9,'serviceHall',[20,6],'left','정비반의 옆문',{sentry:true})],
  [prop('drum',17,11,'권양기 케이블 살펴보기')],{gate:{id:'main',p:at(12,6),plate:at(12,10),dx:0,dy:-1},returnMark:at(5,9)}),
 cache:scene('cache','지하 유적 · 광차 분기장','dig',
  [[3,10,19,13],[6,9,9,11],[7,4,18,9],[10,3,17,6],[18,6,21,12],[20,6,22,8],[21,11,22,11]],
  [exit(3,12,'entry',[21,9],'left','권양기 앞으로'),exit(22,7,'gallery',[5,8],'right','정비 통로',{needs:'bow'}),exit(5,10,'freightCut',[21,8],'up','지상 화물 승강기',{freight:true}),exit(excavationMouth.x,excavationMouth.y,'netiCave',[4,10],'right','묻힌 옛집으로 난 동굴',{rig:'docked'})],
  [prop('lever',12,10,'선로 전환기'),prop('dock',17,10,'하역대 살펴보기')]),
 gallery:scene('gallery','지하 유적 · 끊어진 정비교','dig',
  [[3,6,9,11],[10,7,12,10],[13,6,21,11],[18,4,21,7],[22,8,22,8],[22,6,22,6],[8,12,8,12]],
  [exit(3,8,'cache',[21,7],'left','광차 분기장으로'),exit(8,12,'netiStore',[17,9],'down','오두막 창고로 난 샛길',{needs:'bow'}),exit(20,4,'entry',[5,9],'up','처음 본 시간문으로',{latch:'practice'}),exit(22,8,'entry',[13,10],'right','광석 배출구로 미끄러져 내려가기',{trail:'oreChute'}),exit(22,6,'serviceHall',[4,12],'right','드론이 지키는 정비실',{needs:'bow'})],
  [prop('bridgeWinch',15,9,'정비교 손잡이 돌리기'),prop('shoveBarrier',barriers.gallery.x,barriers.gallery.y,barriers.gallery.label),prop('sentryNotice',20,7,'정비반 안내판 읽기')]),
 serviceHall:scene('serviceHall','모나티엄 지하 · 봉쇄된 정비실','dig',
  [[3,10,7,13],[6,4,18,11],[18,5,21,8]],
  [exit(3,12,'gallery',[21,6],'left','정비교로 돌아가기'),exit(21,6,'entry',[5,9],'right','시간문 앞 정비반 옆문',{sentry:true})],
  [prop('railCrate',8,8),prop('railCrate',16,8)],{spawn:{x:4,y:12}}),
 falls:scene('falls','정령산 대폭포 · 두 여울','falls',
  [[15,4,20,12],[18,8,23,13],[3,3,11,11],[1,5,6,8],[5,9,9,14],[12,6,14,6],[12,10,14,10]],
  [exit(23,10,'millRace',[3,6],'right','정령산 물레 여울'),exit(1,6,'lake',[21,10],'left','정령호수')],
  [prop('fordSign',18,11,'물에 잠긴 바윗길 살피기')]),
 lake:scene('lake','정령호수 · 물안개 선착장','lake',
  [[6,9,23,13],[10,12,16,15],[19,6,22,9],[6,5,8,10],[4,3,10,6],[1,10,3,12],[4,10,5,12],[8,8,10,8]],
  [exit(23,10,'falls',[2,6],'right','정령산 대폭포'),exit(7,3,'gabiaHall',[5,13],'up','가비아의 동굴',{water:'spring'}),exit(1,11,'foot',[3,7],'left','정령산 기슭',{viaSluice:'lake'})],
  [prop('naia',19,9,'나이아와 이야기')]),
 hearth:scene('hearth','이프리트의 보금자리','lake',
  [[5,9,11,15],[6,6,9,10],[7,4,18,7],[15,6,20,10],[16,10,18,10],[17,11,17,13]],
  [exit(7,15,'basaltRun',[21,3],'down','가비아의 동굴 · 뜨거운 돌밭'),exit(17,13,'lake',[12,12],'down','호수 수문 곁으로',{viaSluice:'hearth'})],
  [prop('ifrit',16,5,'이프리트와 이야기')]),
 foot:scene('foot','정령산 기슭 · 버드나무 고개','foot',
  [[2,6,9,9],[7,4,11,8],[10,4,16,6],[14,5,17,11],[16,9,22,12]],
  [exit(2,7,'lake',[2,11],'left','정령호수 수문',{water:'lake'}),exit(22,9,'hub',[5,5],'right','에르피엔 외곽'),exit(18,12,'highpass',[5,4],'down','무너진 돌길')],[]),
 refuge:scene('refuge','벨리티엔 · 입구 아래 피난처','belitien',
  [[10,9,14,13],[5,6,18,10],[6,4,10,7],[14,4,18,7]],
  [exit(12,13,'witch',[11,4],'down','마녀 왕국 입구 바깥'),exit(18,5,'ashmarket',[3,10],'right','벨리티엔 재의 골목'),exit(5,8,'dispensary',[7,6],'left','임시 약방 뒷계단',{aid:true}),exit(ARCHIVE_STAIR.refuge.door.x,ARCHIVE_STAIR.refuge.door.y,'firstLeaf',[5,8],ARCHIVE_STAIR.refuge.face,'열람실 접이계단',{archive:'stair'})],
  [prop('cot',8,6,'담요 옆에서 쉬기'),prop('lampNote',16,5,'등불에 묶인 쪽지 읽기')]),
 ashmarket:scene('ashmarket','벨리티엔 · 재의 골목','belitien',
  [[2,8,7,12],[4,5,7,10],[5,4,7,6],[6,7,7,10],[8,8,11,8],[12,6,14,12],
   [15,10,18,10],[19,7,22,12],[20,5,22,8]],
  [exit(2,10,'refuge',[17,5],'left','마녀들의 피난처'),exit(6,4,'stackroom',[4,11],'up','무너진 서가'),
   exit(21,5,'belfry',[12,4],'up','왕궁 종각 뒤편'),exit(19,7,'dispensary',[12,12],'up','포셔의 임시 약방')],[],{solidCells:[[20,5],[20,6],[20,7]],spawn:{x:3,y:10}}),
 stackroom:scene('stackroom','마녀 도서관 · 무너진 서가','belitien',
  [[3,9,9,12],[5,6,9,10],[8,8,10,10],[10,8,13,8],[10,5,10,7],[8,3,12,5],
   [13,6,17,10],[16,5,21,8],[18,4,21,6]],
  [exit(3,11,'ashmarket',[6,5],'left','재의 골목으로'),exit(20,5,'witchCourt',[4,10],'up','마녀 왕궁의 뒷문',{archive:'sealed'}),exit(16,5,'archiveHall',[12,13],'up','불탄 도서관 · 빗물 회랑')],
  [prop('hinge',10,8,'책장 경첩 살피기'),prop('posher',7,7,'포셔와 이야기'),prop('medicine',10,4,'약장에서 쉬기')]),
 witchCourt:scene('witchCourt','마녀 왕궁 · 꺼지지 않은 등','witchpalace',
  [[3,9,9,11],[6,6,10,10],[9,6,18,9],[12,4,17,7],[17,7,21,9]],
  [exit(3,10,'stackroom',[20,6],'left','무너진 서가',{archive:'sealed'}),exit(10,6,'firstLeaf',[19,6],'up','금서 열람실',{archive:'sealed'}),exit(21,8,'belfry',[12,13],'right','왕궁 종각',{needs:'rope'})],
  [prop('belita',15,5,'벨리타와 이야기')]),
 belfry:scene('belfry','마녀 왕궁 · 흔들리는 종각','witchpalace',
  [[8,11,16,14],[10,6,14,6],[12,7,12,10],[9,4,15,5],[11,3,13,4]],
  [exit(12,14,'witchCourt',[20,8],'down','벨리타의 회랑'),exit(12,3,'ashmarket',[21,6],'up','큰길 동쪽 둑')],
  [prop('bellNotice',10,12,'종지기의 장부')],{solidCells:[[10,4],[14,4]]}),
 reedgate:scene('reedgate','유령 늪 외곽 · 떠내려온 나무길','marsh',
  [[2,9,7,12],[5,7,9,11],[7,5,9,8],[10,8,14,8],[15,6,18,10],[17,5,21,7],[18,7,22,9],[19,9,21,12]],
  [exit(2,10,'fenroad',[21,4],'left','등불 나루'),exit(21,5,'watchmere',[3,9],'up','안개 방죽',{witch:'ring'})],
  [prop('ghostBell',20,6,'나무길 끝의 작은 종')]),
 watchmere:scene('watchmere','유령 늪 · 안개 방죽','marsh',
  [[2,7,9,12],[4,4,8,8],[3,10,6,14],[7,8,20,10],[10,7,12,8],[13,10,14,12],[14,6,16,8],[15,10,17,12],[18,5,22,10],[19,3,21,6]],
  [exit(2,9,'reedgate',[21,6],'left','종이 있는 나무길'),exit(5,14,'dyeYard',[6,3],'down','염색 마당'),exit(20,3,'hedgepath',[20,10],'up','왕궁 뒤의 둑길',{veil:'latch'})],
  [prop('watchOak',12,7,'방죽의 나무눈'),prop('watchOak',16,11,'남쪽 나무눈'),prop('watchOak',19,6,'물문의 나무눈'),
   prop('dyeScreen',11,9,'그늘진 삼베'),prop('dyeScreen',14,10,'바람에 마르는 천'),prop('fullReeds',16,8,'키 큰 갈대'),prop('sluiceBolt',21,5,'물문 안쪽 빗장')]),
 dyeYard:scene('dyeYard','유령 늪 · 풍차 아래 염색 마당','marsh',
  [[4,2,8,6],[3,5,11,9],[7,7,15,12],[11,4,16,9],[15,6,21,9],[17,5,21,7],[4,10,9,13],[16,4,18,5]],
  [exit(6,2,'watchmere',[5,13],'up','안개 방죽'),exit(21,6,'loomhouse',[5,12],'up','세 유령의 재봉소')],
  [prop('watchOak',12,8,'물통 곁 나무눈'),prop('clothDrum',8,6,'서쪽 빨랫줄 감기'),prop('clothDrum',16,6,'동쪽 빨랫줄 감기'),prop('dyeScreen',13,6,'북쪽 길의 그늘진 삼베'),prop('dyeVat',10,9,'꼭두서니 염료통'),prop('dyeVat',14,9,'쪽빛 염료통'),prop('fullReeds',7,5,'염색 마당의 갈대')],{solidCells:[[19,5],[20,5],[21,5],[20,6]],spawn:{x:6,y:3}}),
 loomhouse:scene('loomhouse','유령 늪 · 세 유령의 재봉소','marsh',
  [[4,8,20,12],[4,12,6,13],[6,5,10,9],[9,5,19,11],[18,6,21,10]],
  [exit(5,13,'dyeYard',[21,7],'down','염색 마당')],
  [prop('maison',8,9,'메죵과 이야기'),prop('sari',14,5,'사리와 이야기'),prop('veroo',19,8,'베루와 이야기'),prop('selvageClamp',7,8),prop('shearsBench',16,5,'사리의 재단본 살피기'),prop('loomPedal',19,9)]),
 hedgepath:scene('hedgepath','에르피엔 · 왕궁 뒤의 둑길','marsh',
  [[2,6,8,9],[6,5,11,8],[10,5,13,9],[12,7,17,10],[16,8,21,11],[19,9,21,13]],
  [exit(2,7,'hub',[19,4],'left','요정 왕궁 정원'),exit(20,11,'watchmere',[20,4],'down','안개 방죽의 물문')],[]),
 palaceGarden:scene('palaceGarden','요정 왕궁 · 오래된 나무 안뜰','palace',
  // Pavers follow the lower-right oval curb; solidCells retain its raised turf.
  [[10,11,14,14],[6,9,20,12],[4,5,8,10],[6,4,18,6],[11,3,13,5],[15,5,19,11],[19,8,22,11],[5,6,10,9],[10,6,14,8]],
  [exit(12,14,'hub',[12,3],'down','에르피엔 광장'),exit(12,3,'throneHall',[12,13],'up','에르핀의 알현실'),
   exit(6,4,'sunPorch',[20,5],'up','채광 회랑 뒤편',{court:'glass'}),exit(22,9,'nave',[4,8],'right','교단의 옆문',{court:'procession'})],
  [prop('maison',8,11,'메죵과 이야기'),prop('sari',10,10,'사리와 이야기'),prop('veroo',9,12,'베루와 이야기'),
   prop('courtyardTree',11,7,'안뜰의 오래된 나무'),prop('lightFont',17,5,'연잎 모양 채광기'),prop('lightSocket',22,10,'교단 옆문의 색유리'),prop('leafSocket',20,8,'회랑의 작은 잎 창'),prop('fountain',7,8,'안뜰의 샘물'),
   prop('courtColumn',5,6),prop('courtColumn',18,6),prop('courtRose',8,10),prop('courtRose',15,10)],{solidCells:[[9,7],[10,7],[12,7],[13,7],[10,8],[11,8],[12,8]]}),
 throneHall:scene('throneHall','요정 왕궁 · 에르핀의 알현실','palace',
  [[10,11,14,14],[5,6,19,12],[7,4,17,7],[9,3,15,6],[17,6,21,9]],
  [exit(12,14,'palaceGarden',[12,4],'down','안뜰로'),exit(21,7,'sunPorch',[4,11],'right','채광 회랑',{needs:'crown'})],
  [prop('royalErpin',12,5,'에르핀과 이야기'),prop('teaTable',7,7,'식어 버린 찻자리'),
   prop('courtColumn',6,8),prop('courtColumn',18,8),prop('courtColumn',7,11),prop('courtColumn',17,11),prop('courtRose',9,5),prop('courtRose',15,5)]),
 sunPorch:scene('sunPorch','요정 왕궁 · 채광 회랑','palace',
  [[3,10,8,12],[3,8,20,11],[5,6,19,9],[11,4,15,7],[18,4,21,8]],
  [exit(3,11,'throneHall',[20,7],'left','알현실'),exit(20,4,'palaceGarden',[6,5],'up','안뜰의 서쪽 계단',{court:'glass'})],
  [prop('lightFont',4,8,'해를 담은 채광기'),prop('lightSocket',13,4,'계단의 색유리'),prop('courtColumn',5,10),prop('courtColumn',18,7),prop('courtRose',7,6)]),
 nave:scene('nave','세계수 교단 · 큰 예배당','chapel',
  [[10,11,14,14],[6,5,18,12],[8,4,16,6],[10,3,14,6],[3,7,6,9],[15,4,19,8],[19,5,22,7]],
  [exit(12,14,'hub',[17,5],'down','에르피엔 광장'),exit(3,8,'palaceGarden',[21,9],'left','왕궁 옆문',{court:'procession'}),exit(12,3,'rootCellar',[12,13],'up','교단 지하의 수로',{root:'altar'}),exit(22,6,'emberway',[21,5],'right','뿌리길 귀환 계단',{root:'retreat'})],
  [prop('altar',12,3,'뿌리 계단의 제단'),prop('kneeler',16,6,'방석에서 숨 고르기'),
   prop('choirBench',8,8),prop('choirBench',16,8),prop('choirBench',8,10),prop('choirBench',16,10),
   prop('courtColumn',6,6),prop('courtColumn',18,6),prop('courtColumn',6,11),prop('courtColumn',18,11)]),
 rootCellar:scene('rootCellar','교단 지하 · 막힌 수로','cellar',
  [[10,10,14,14],[5,6,18,11],[4,7,6,9],[10,3,14,7],[5,4,8,7],[16,5,20,9],[18,4,21,6]],
  [exit(12,14,'nave',[12,4],'down','큰 예배당'),exit(12,3,'rootLift',[4,10],'up','뿌리에 걸린 잔교',{root:'cooled'})],
  [prop('rootValve',12,8,'돌 수로의 돌림목'),prop('rootSpring',5,8,'막힌 벽샘'),prop('cellarCup',6,5,'벽감의 성수'),prop('rootGrip',12,4,'통로를 움켜쥔 뿌리')]),
 rootLift:scene('rootLift','교단 지하 · 뿌리에 걸린 잔교','cellar',
  [[3,9,8,12],[5,6,9,10],[8,5,10,10],[11,8,14,8],[15,6,20,10],[18,4,21,7],[16,9,19,12]],
  [exit(3,10,'rootCellar',[12,4],'left','벽샘 수로'),exit(20,4,'emberway',[4,10],'up','재가 떨어지는 뿌리길',{bridge:'rootspan'})],
  [prop('rootWinch',8,6,'잔교의 감긴 사슬'),prop('rootStump',16,7),prop('rootStump',18,9),prop('coolCup',18,11,'나무 그늘에 고인 물')]),
 emberway:scene('emberway','세계수의 뿌리 · 재가 내리는 길','root',
  [[3,8,7,12],[5,6,9,9],[7,5,10,11],[10,7,10,8],[11,7,13,7],[14,5,19,9],[17,7,21,12],[20,9,22,11],[20,4,22,7]],
  [exit(3,10,'rootLift',[20,5],'left','교단의 잔교'),exit(22,10,'heartwell',[12,13],'right','세계수의 방',{root:'crossed'}),exit(21,4,'nave',[21,6],'up','큰 예배당 귀환 계단',{root:'retreat'})],
  [prop('emberVent',7,6,'재가 새는 나무 틈'),prop('rootRest',18,9,'불씨가 닿지 않는 샘'),prop('retreatRing',20,6,'계단 사슬의 고리')]),
 heartwell:scene('heartwell','세계수의 방 · 프론티어 우로스','root',
  [[10,11,14,14],[6,5,18,12],[8,4,16,6],[9,3,15,4],[5,7,7,10],[17,7,19,10]],
  [exit(12,14,'emberway',[21,10],'down','재가 내리는 뿌리길'),exit(14,3,'nave',[12,4],'up','빛을 따라 예배당으로',{root:'ending'})],
  [prop('rootStump',8,9),prop('rootStump',16,9),prop('heartBud',12,4,'세계수의 새눈')],{solidCells:[[12,3]]})

};
addSecretFields(SCENES,scene,exit,prop);
alignJourneyMaps(SCENES);
export const START={scene:'witch',p:at(10,8),face:'up'};
export const TRANSMISSIONS={
 hub:'모나티엄 발굴장에서… 보물 기척이 나. 광장 아래 남쪽 성벽길로 가 봐. 수레바퀴 자국이 남아 있을 거야.',
 works:'프로스트 노바 신사옥을 짓던 곳이야. 그 아래에… 엘드르와 초대 인간이 살던 집이 묻혀 있어.',
 dig:'여긴 오래 묻혀 있었는데… 기계는 아직 움직이네. 버터, 발밑은 조심해 줘.',
 falls:'물소리가 크지? 건너편 흰 바위 뒤가 정령호수야. 그… 활이라면 건널 수 있을 거야.',
 lake:'저 밀짚모자… 나이아인 것 같아. 이프리트가 어디 있는지 물어봐 줄래?',
 belitien:'내가 도망쳐 나온 길이야. 마녀들은… 불이 닿지 않는 안쪽으로 갔을 거야. 등불이 남아 있을 테니까.',
 witchpalace:'저 창문, 불이 켜져 있네. 벨리타가… 아직 안에 있나 봐. 다행이야.',
 marsh:'이 늪의 유령들이 수의를 갖고 있어. 그런데… 천이 여러 갈래로 찢어진 것 같아.',
 palace:'에르핀이 있는 왕궁이야. 햇빛 드는 안뜰에서 붉은 융단 쪽으로 가 봐.',
 chapel:'제단에 보물 여섯 개가 새겨져 있어. 저 색유리 너머로… 세계수 뿌리까지 이어질 거야.',
 cellar:'여기까지 불 냄새가 나네… 예배당 아래 벽에 샘이 있어. 원래 뿌리를 식히던 곳이야.',
 root:'불이 벌써 여기까지… 우로스의 활시위 소리가 들려. 버터, 나도 끝까지 같이 있을게.'
};
