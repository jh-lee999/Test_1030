// Each non-space cell is part of the floor. Furniture is anchored at the left
// side of its front edge. Its feet occupy the same cells used for movement.
import {WIDTH,HEIGHT,point} from './worldtree-world.js?v=props3';

// Atlas cell, footprint (width/depth), drawn width/height in world units.
const furniture={
 b:[0,2,1,35,34], // lectern
 l:[1,2,1,36,38], // books
 u:[2,2,1,34,29], // desk
 i:[3,2,1,37,40], // letters
 a:[4,2,1,35,30], // display
 o:[5,3,1,47,40], // oven
 c:[6,3,1,47,35], // console
 m:[7,2,1,36,32], // map
 g:[8,2,1,36,32], // scale
 j:[9,2,1,37,35], // kettle
 t:[10,2,1,36,35], // tools
 v:[11,2,1,32,26], // bench
 e:[12,2,2,32,39], // bed
 p:[13,1,1,19,26], // plant
 d:[14,3,2,47,42], // table
 w:[15,1,1,20,24], // basin
 f:[16,2,1,29,25], // flour
 k:[17,2,1,35,29], // knead
 y:[18,2,1,31,30], // cart
 h:[19,2,1,29,21], // sacks
 z:[20,2,1,36,34], // cabinet
 n:[21,2,1,33,32], // drill
 q:[22,2,1,34,29], // crystals
 s:[23,2,1,34,28], // ore
 x:[24,2,1,35,29], // glass
 r:[25,2,1,35,32], // herbs
 S:[26,3,2,49,38], // skiff
 R:[27,2,1,29,25], // rope
};

export const BUILDINGS={
 temple:{name:'세계수 교단 · 수양록 보관실',site:'village',exterior:[8,3,4,3,0,62],art:0,
  plan:[
   '               ',
   '               ',
   ' .l......      ',
   ' ....b.K.  ... ',
   ' ........|..e. ',
   ' ............. ',
   ' v.........w.. ',
   ' p.......|...p ',
   '   ......      ',
   '      D        '
  ],
  rug:[5,4,2,4],services:{'b':['수양록 펼치기','journal'],'e':['손님 침대에서 쉬기','sleep']},
  keeper:'네르',line:'서쪽 강을 건너면 과수원이 나와요. 돌아오는 길이 헷갈리면 수양록을 펼쳐 봐요.'},
 post:{name:'왕실 우체국 · 접수실',site:'village',exterior:[14,4,3,2,1,47],art:1,
  plan:[
   '                ',
   '                ',
   ' i......  h.... ',
   ' ....K..  ..... ',
   ' .u......|...y. ',
   ' ..........y... ',
   ' ........|..... ',
   ' p......  .h... ',
   '   ....   ..... ',
   '    D           '
  ],
  rug:[3,5,2,3],services:{'u':['우편 의뢰 확인','mail'],'y':['발송표 읽기','detail']},
  keeper:'슈팡',line:'나루행 속달 도착! 버터, 우편새들 아직 안 떠났지? 접수대에 얹어 놨어.',
  detail:'짐표 세 장에 밀가루 자국이 찍혀 있다. 받는 사람은 전부 에슈르다.'},
 sugar:{name:'에슈르 베이커리 · 주방',site:'village',exterior:[14,8,2,2,2,35],art:2,
  plan:[
   '               ',
   '               ',
   ' o...f.        ',
   ' ......  ..... ',
   ' ...K...|.d... ',
   ' a............ ',
   ' ............. ',
   '  ......|w..p. ',
   '  k.....|..    ',
   '       D       '
  ],
  rug:[6,7,3,2],services:{'a':['에슈르의 진열대','buy'],'d':['식탁에서 푸딩 먹기','rest'],'k':['반죽대 살피기','detail']},
  shop:['pudding','guard'],keeper:'에슈르',line:'버터, 에르핀이 오기 전에 골라! 식탁에 낸 건 여기서 먹고 가도 돼.',
  detail:'반죽 한가운데에 작은 손자국이 두 개 남아 있다. 옆에 놓인 숟가락은 이미 깨끗하다.'},
 transit:{name:'모나티엄 · 화물 관제실',site:'freight',exterior:[12,5,3,2,4,44],art:3,
  plan:[
   '                ',
   '                ',
   '          z.... ',
   ' c.....   ...n. ',
   ' ...K.......... ',
   ' .............. ',
   ' t............. ',
   ' h...y.   ..h.. ',
   '          ....  ',
   '          D     '
  ],
  rug:[7,5,3,1],services:{'c':['운행 기록 보기','note'],'n':['정비 일지 읽기','detail']},
  keeper:'엘레나',line:'여기서 마지막으로 받은 신호가 빨간색이었어. 어느 선로였는지 관제판에 찍혀 있어.',
  note:'마지막 화차는 철교를 건너 북쪽 인입선에 정차했다. 정비 기록에는 붉은 제동핀을 원격으로 해제하라고 적혀 있다.',
  detail:'엘레나가 붉은 제동핀에 동그라미를 쳤다. 막힌 열차 뒤쪽에서도 조준할 수 있다.'},
 assay:{name:'용족의 영역 · 감정소',site:'quarry',exterior:[8,3,3,2,5,43],art:4,
  plan:[
   '               ',
   '               ',
   ' g.....        ',
   ' ...K.. ...... ',
   ' .......q...s. ',
   ' m............ ',
   ' ............. ',
   '     ......n.. ',
   '        .....  ',
   '         D     '
  ],
  rug:[6,5,3,2],services:{'m':['광맥 지도 확인','note'],'s':['광석 수레 살피기','detail']},
  shop:['edge'],keeper:'다야',line:'그 가지검, 날이 좀 무디구나. 여기 황옥으로 다듬으면 훨씬 나아질 게야.',
  note:'금가루가 묻은 지도에 권양기 북쪽 비탈이 표시됐다. 막힌 갱구에는 철망을 당길 수 있는 금속 고리가 남아 있다.',
  detail:'다야가 분필로 원석 값을 적어 두었다. 가장 작은 황옥 하나는 숫돌 크기로 깎여 있다.'},
 apothecary:{name:'벨리티엔 · 마녀의 조제실',site:'ashturn',exterior:[10,4,3,2,6,45],art:5,
  plan:[
   '               ',
   '               ',
   ' j.....   r... ',
   ' ....K.   .... ',
   ' ......   ...p ',
   ' .m.....|..... ',
   ' .........x... ',
   '  ......|..... ',
   '  p......      ',
   '     D         '
  ],
  rug:[4,6,2,2],services:{'m':['조제 기록 읽기','note'],'x':['모종 들여다보기','detail']},
  shop:['tonic'],keeper:'포셔',line:'온실 화분을 옮길 때마다 바닥에서 찬바람이 올라오더라. 어디였는지 책에 써 뒀어.',
  note:'“약초밭 빗장이 걸리면 추판에 돌을 올릴 것. 달그늘 약초원 청소는 큰 화분 밑까지!”',
  detail:'모종마다 다른 색 실이 묶였다. 밤에 빛나는 잎에는 포셔의 손글씨로 달이 그려져 있다.'},
 boatwright:{name:'수인 부락 · 매듭 작업실',site:'ropewalk',exterior:[11,6,3,2,7,42],art:6,
  plan:[
   '                ',
   '                ',
   ' m......  ..... ',
   ' ...K.h.  S.... ',
   ' .......  ..... ',
   ' R...........t. ',
   ' .............. ',
   '  .........R... ',
   '  .....   ..... ',
   '    D           '
  ],
  rug:[3,6,2,2],services:{'m':['뱃길 도면 보기','note'],'S':['배 밑창 살피기','detail']},
  keeper:'루포',line:'배 한 척 챙기려고 왔더니 앞이 통 안 보이잖아. 저 도면에 찍힌 등표 두 개, 수상하지 않아?',
  note:'도면의 두 등표와 뱃머리를 선으로 이으면 안갯속 선착장이 나타난다. 나룻배를 띄우려면 등표 두 곳을 모두 밝혀야 한다.',
  detail:'뱃바닥에 두 군데 칠을 새로 했다. 가까이 맡아 보면 바닷내보다 송진 냄새가 진하다.'}
};

export function roomInterior(id){
 const building=BUILDINGS[id],{plan}=building,cols=plan[0].length,rows=plan.length;
 const x=Math.floor((WIDTH-cols)/2),y=13-rows;
 const tiles=Array.from({length:HEIGHT},()=>Array(WIDTH).fill('#'));
 const furnishings=[],props=[];
 let door,keeper;
 for(const [row,line] of plan.entries())for(const [col,code] of [...line].entries()){
  if(code===' ')continue;
  const wx=x+col,wy=y+row;
  tiles[wy][wx]='.';
  if(code==='|'){
   props.push({partition:true,left:wx,y:wy,width:1,depth:1,
    joinsNorth:plan[row-1]?.[col]==='|',joinsSouth:plan[row+1]?.[col]==='|'});
  }
  if(code==='D')door=point(wx,wy);
  if(code==='K')keeper=point(wx,wy);
  if(!Object.hasOwn(furniture,code))continue;
  const [cell,width,depth,drawW,drawH]=furniture[code];
  props.push({cell,left:wx,y:wy,width,depth,drawW,drawH});
  if(building.services[code]){
   const [label,action]=building.services[code];
   for(let dy=0;dy<depth;dy++)furnishings.push({left:wx,y:wy-dy,width,label,action});
  }
 }
 for(const prop of props)for(let dy=0;dy<prop.depth;dy++)for(let dx=0;dx<prop.width;dx++){
  tiles[prop.y-dy][prop.left+dx]='#';
 }
 tiles[keeper.y][keeper.x]='#';
 furnishings.push({left:keeper.x,y:keeper.y,width:1,label:building.keeper+(building.shop?' · 거래':' · 대화'),action:'talk'});
 return {tiles,gates:[],furnishings,props,start:point(door.x,door.y-1),door,keeper,building,bounds:{x,y,cols,rows}};
}
