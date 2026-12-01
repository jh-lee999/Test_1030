// Each plan is traced against its painted room. One character is one foot tile:
// . floor, # wall or furniture, D doorstep, K keeper, A/B service counters.
import {WIDTH,HEIGHT,point} from './worldtree-world.js?v=props3';

export const BUILDINGS={
 temple:{name:'세계수 교단 · 수양록 보관실',site:'village',exterior:[8,3,4,3,0,62],art:0,
  plan:[
   '###############',
   '###############',
   '###############',
   '###############',
   '###############',
   '##....AAA.K..##',
   '##...........##',
   '##...........##',
   '##...........##',
   '#.....#.#.....#',
   '#######D#######'
  ],
  services:{A:['수양록 펼치기','journal']},
  keeper:'수양록지기',line:'서쪽 강을 건너면 과수원이 나와요. 돌아오는 길이 헷갈리면 수양록을 펼쳐 봐요.'},
 post:{name:'왕실 우체국 · 접수실',site:'village',exterior:[14,4,3,2,1,47],art:1,
  plan:[
   '###############',
   '###############',
   '###############',
   '###############',
   '###############',
   '#AAAAAAAAK#####',
   '#.............#',
   '#.............#',
   '#.....#.#.....#',
   '#######D#######'
  ],
  services:{A:['우편 의뢰 확인','mail']},
  keeper:'왕실 집배원',line:'나루행 편지는 저울 옆에 뒀어. 우편새들이 배를 놓치기 전에 보내 줘.'},
 sugar:{name:'푸딩 가게 · 주방',site:'village',exterior:[14,8,2,2,2,35],art:2,
  plan:[
   '#############',
   '#############',
   '#############',
   '#####....####',
   '#BBBBK...AAA#',
   '#........AAA#',
   '##..........#',
   '##...#.#....#',
   '######D######'
  ],
  services:{A:['푸딩 먹고 쉬기','rest'],B:['푸딩 포장 · 3골드','buy']},
  keeper:'푸딩집 주인',line:'식탁에 있는 건 여기서 먹고 가. 길에서 먹을 건 오븐 앞에서 따로 포장해 줄게.'},
 transit:{name:'모나티엄 · 화물 관제실',site:'freight',exterior:[12,5,3,2,4,44],art:3,
  plan:[
   '###############',
   '###############',
   '###############',
   '###############',
   '#......KAA#AAA#',
   '#............##',
   '##............#',
   '##............#',
   '###...#.#.....#',
   '#######D#######'
  ],
  services:{A:['운행 기록 보기','note']},
  keeper:'화물 관제사',line:'여기서 마지막으로 받은 신호가 빨간색이었어. 어느 선로였는지 관제판에 찍혀 있어.',
  note:'마지막 화차는 철교를 건너 북쪽 인입선에 정차했다. 정비 기록에는 붉은 제동핀을 원격으로 해제하라고 적혀 있다.'},
 assay:{name:'용족의 영역 · 감정소',site:'quarry',exterior:[8,3,3,2,5,43],art:4,
  plan:[
   '###############',
   '###############',
   '###############',
   '#AAAA......####',
   '##A..K........#',
   '##..........###',
   '##..........###',
   '##..........###',
   '##....#.#...###',
   '#######D#######'
  ],
  services:{A:['광맥 지도 확인','note']},
  keeper:'감정사',line:'저울 옆 지도 좀 봐. 광석을 실어 나른 길 끝에, 수레도 못 지나는 틈이 있지.',
  note:'금가루가 묻은 지도에 권양기 북쪽 비탈이 표시됐다. 막힌 갱구에는 철망을 당길 수 있는 금속 고리가 남아 있다.'},
 apothecary:{name:'벨리티엔 · 마녀의 조제실',site:'ashturn',exterior:[10,4,3,2,6,45],art:5,
  plan:[
   '#############',
   '#############',
   '#############',
   '###......AAA#',
   '###.....K..A#',
   '###.........#',
   '##.........##',
   '##.........##',
   '##...#.#...##',
   '######D######'
  ],
  services:{A:['조제 기록 읽기','note']},
  keeper:'약초 마녀',line:'온실 화분을 옮길 때마다 바닥에서 찬바람이 올라오더라. 어디였는지 책에 써 뒀어.',
  note:'“약초밭 빗장이 걸리면 추판에 돌을 올릴 것. 달그늘 약초원 청소는 큰 화분 밑까지!”'},
 boatwright:{name:'수인 부락 · 매듭 작업실',site:'ropewalk',exterior:[11,6,3,2,7,42],art:6,
  plan:[
   '###############',
   '###############',
   '###############',
   '#AAAA.....#####',
   '##A..K.....####',
   '##..........###',
   '##...........##',
   '##..........###',
   '##....#.#...###',
   '#######D#######'
  ],
  services:{A:['뱃길 도면 보기','note']},
  keeper:'뱃목수',line:'저 배는 안개가 걷혀야 띄워. 등표 자리는 저기 펼쳐 놓은 도면에 그려 뒀어.',
  note:'도면의 두 등표와 뱃머리를 선으로 이으면 안갯속 선착장이 나타난다. 나룻배를 띄우려면 등표 두 곳을 모두 밝혀야 한다.'}
};

export function roomInterior(id){
 const building=BUILDINGS[id],{plan}=building,cols=plan[0].length,rows=plan.length;
 const x=Math.floor((WIDTH-cols)/2),y=13-rows;
 const tiles=Array.from({length:HEIGHT},()=>Array(WIDTH).fill('#'));
 const furnishings=[];
 let door,keeper;
 for(const [row,line] of plan.entries()){
  const wy=y+row;
  for(const [col,code] of [...line].entries()){
   const wx=x+col;
   if(code==='.'||code==='D')tiles[wy][wx]='.';
   if(code==='D')door=point(wx,wy);
   if(code==='K')keeper=point(wx,wy);
  }
  for(const match of line.matchAll(/([AB])\1*/g)){
   const [label,action]=building.services[match[1]];
   furnishings.push({left:x+match.index,y:wy,width:match[0].length,label,action});
  }
 }
 // Start with the front face of a worktop when it spans two or more rows.
 furnishings.reverse();
 furnishings.push({left:keeper.x,y:keeper.y,width:1,label:building.keeper+' · 대화',action:'talk'});
 return {tiles,gates:[],furnishings,start:point(door.x,door.y-1),door,keeper,building,bounds:{x,y,cols,rows}};
}
