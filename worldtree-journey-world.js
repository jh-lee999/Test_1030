// The campaign uses the field's existing 25 × 17 grid and four cardinal exits.
import {WIDTH,HEIGHT,point} from './worldtree-world.js?v=relic23';
export const TREASURES=[
 {id:'staff',name:'눈 감은 계몽의 지팡이',short:'지팡이',icon:'staff',use:'감춰진 흔적과 장치가 이어진 길을 비춘다.',curse:'남들 눈에 볼품없어 보임',remedy:'crown'},
 {id:'bow',name:'낯선 자의 활',short:'활',icon:'bow',use:'바라보는 쪽으로 네 칸을 질주한다.',curse:'탐욕과 흉포함',remedy:'staff'},
 {id:'sword',name:'이프리트의 검',short:'검',icon:'sword',use:'무거운 수문과 잔해를 옮긴다.',curse:'이동 둔화',remedy:'bow'},
 {id:'rope',name:'놔주지 않는 권리의 밧줄',short:'밧줄',icon:'rope',use:'움직이는 장치와 발판을 고정한다.',curse:'몸이 쇠약해짐',remedy:'sword'},
 {id:'shroud',name:'주인 될 자의 수의',short:'수의',icon:'shroud',use:'감시의 시선을 피해 접근한다.',curse:'주변 사람들이 기피함',remedy:'rope'},
 {id:'crown',name:'애도하는 희망의 왕관',short:'왕관',icon:'crown',use:'지팡이에 남은 부작용을 풀어 준다.',curse:'허기와 흐려진 판단',remedy:'shroud'}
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
 ['hub','marsh'],['hub','palace'],['hub','chapel'],['works','dig','below'],['witch','belitien','below'],
 ['belitien','witchpalace','below'],['chapel','cellar','below'],['cellar','root','below']
];
export const CHAPTERS=[
 ['벨리티엔 탈출구','겨우살이가 지상으로 가져온 마카샤의 지팡이를 받는다.'],
 ['모나티엄 지하 유적','발굴장의 시간문을 보고 우회로에서 활을 얻는다. 광차로 활을 회수하고 끊어진 정비교를 건넌 뒤 처음 본 문을 통과한다.'],
 ['정령호수','대폭포를 거쳐 나이아에게 길을 묻는다. 이프리트에게 검을 받아 수문을 옮기고 기슭으로 돌아온다.'],
 ['벨리티엔 · 마녀 왕궁','탈출했던 지상 입구를 검으로 치우고 숨어 있던 마녀들과 합류한다. 왕궁에서 받은 밧줄로 흔들리는 발판을 고정한다.'],
 ['유령 늪','밧줄로 끊긴 나무길을 잇는다. 메죵·사리·베루를 만나 수의를 되살리고 감시를 피해 나온다.'],
 ['에르피엔 왕궁','수의를 지닌 버터에게 에르핀이 왕관을 맡긴다. 그동안 남아 있던 지팡이의 부작용이 풀린다.'],
 ['세계수의 방','교단 지하에서 검으로 잔해를 옮기고 밧줄로 장치를 붙든 뒤 활로 문을 지난다. 뿌리에서 프론티어 우로스와 맞선다.']
];
export const PROLOGUE=[
 ['마녀 도서관','교주가 어디까지 할 수 있는지 보고 싶었어. 슈로를 잠깐 불러낼 생각이었지. 그런데 책장 너머에서 내 이름을 부른 건 프론티어 우로스였어.'],
 ['불타는 벨리티엔','불이 왕궁까지 번졌어. 마녀들이 숨을 때까지만 버티자. 세계수가 남긴 힘을 다 써도 좋으니까.'],
 ['지상으로 난 틈','지팡이는 챙겼어. 이 몸으로는 에르핀을 깨울 힘도 없어. 그래도 코코를 품고 버틴 아이가 하나 있지. 버터, 내 목소리 들려?']
];
const at=(x,y)=>point(x,y);
function exit(x,y,to,arrive,face,label,extra={}){
 return {...at(x,y),to,arrive:at(...arrive),face,label,...extra};
}
function prop(kind,x,y,label){return {kind,...at(x,y),label};}
function scene(id,name,region,rooms,exits,props,extra={}){
 const tiles=Array.from({length:HEIGHT},()=>Array(WIDTH).fill('#'));
 for(const [l,t,r,b] of rooms)for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)tiles[y][x]='.';
 return {id,name,region,tiles,exits,props,...extra};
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
export const SCENES={
 witch:scene('witch','마녀 왕국 입구 바깥','witch',
  [[6,3,16,8],[4,7,19,12],[10,11,14,14],[18,8,23,10]],
  [exit(23,9,'hub',[2,8],'right','에르피엔 외곽',{needs:'staff'})],
  [prop('rubble',11,3,'무너진 마녀 왕국 입구'),prop('mistletoe',11,7,'겨우살이와 이야기')]),
 hub:scene('hub','에르피엔 외곽','hub',
  [[1,7,23,9],[8,5,16,11],[10,2,14,6],[15,4,19,6],[18,3,22,7],[4,4,7,7],[11,11,13,15]],
  [exit(1,8,'witch',[22,9],'left','마녀 왕국 입구'),exit(12,15,'works',[12,2],'down','모나티엄 외곽')],
  [prop('palace',12,2,'요정 왕궁'),prop('erpin',13,4,'에르핀과 이야기'),prop('chapel',17,4,'세계수 교단'),prop('marsh',21,3,'유령 늪 방면'),prop('foot',4,4,'정령산 기슭 방면'),prop('sign',15,9,'갈림길 이정표')]),
 works:scene('works','모나티엄 외곽 · 발굴 공사장','works',
  [[10,1,14,7],[3,5,21,9],[4,9,8,13],[16,9,21,13],[1,5,4,6]],
  [exit(12,1,'hub',[12,14],'up','에르피엔 외곽'),exit(19,12,'entry',[12,11],'down','발굴 유적 입구'),exit(5,12,'entry',[12,3],'down','지상 작업구',{latch:'main'})],
  [prop('falls',1,5,'정령산 대폭포 방면'),prop('hoist',19,10,'발굴장 권양기')]),
 entry:scene('entry','지하 유적 · 시간문 앞','dig',
  [[10,10,14,15],[11,8,13,11],[12,4,12,8],[10,2,14,4],[14,11,21,13],[20,8,22,12],[4,8,11,10],[18,9,18,11]],
  [exit(12,15,'works',[19,11],'down','발굴장 입구로'),exit(21,8,'cache',[4,12],'up','권양기 아래 작업실',{trace:true}),exit(12,2,'works',[5,11],'up','지상 작업구로',{latch:'main',finish:true})],
  [prop('drum',17,11,'권양기 케이블 살펴보기')],{gate:{id:'main',p:at(12,6),plate:at(12,10),dx:0,dy:-1},returnMark:at(5,9)}),
 cache:scene('cache','지하 유적 · 광차 분기장','dig',
  [[3,10,19,13],[6,9,9,11],[7,4,18,9],[10,3,17,6],[18,6,21,12],[20,6,22,8]],
  [exit(3,12,'entry',[21,9],'left','권양기 앞으로'),exit(22,7,'gallery',[5,8],'right','정비 통로',{needs:'bow'})],
  [prop('lever',12,10,'선로 전환기'),prop('dock',17,10,'하역대 살펴보기')]),
 gallery:scene('gallery','지하 유적 · 끊어진 정비교','dig',
  [[3,6,9,11],[10,7,12,10],[13,6,21,11],[18,4,21,7]],
  [exit(3,8,'cache',[21,7],'left','광차 분기장으로'),exit(20,4,'entry',[5,9],'up','처음 본 시간문으로',{latch:'practice'})],
  [prop('bridgeWinch',15,9,'정비교 손잡이 돌리기')])

};
export const START={scene:'witch',p:at(10,8),face:'up'};
export const TRANSMISSIONS={
 hub:'교단 지붕 보이지? 남쪽으로 가. 모나티엄 발굴장에서 다른 보물의 기척이 느껴져.',
 works:'권양기 아래로 내려가 봐. 땅을 파던 엘프들이 오래된 문을 발견했대.',
 dig:'눈앞에서 닫히는 저 문, 기억해 둬. 오른쪽 권양기에 걸린 쇠줄이 옆 작업실까지 이어져 있어.'
};
