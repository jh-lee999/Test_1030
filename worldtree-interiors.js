// Door locations are anchored to the collision footprint on the field. Furniture
// coordinates are relative to each room, with the doorway at the south centre.
import {WIDTH,HEIGHT,point} from './worldtree-world.js?v=props3';

export const BUILDINGS={
 temple:{name:'세계수 교단 · 수양록 보관실',site:'village',exterior:[8,3,4,3,0,62],theme:'chapel',
  furniture:[[0,4,2,3,'수양록 펼치기','journal'],[1,1,1,2],[1,7,1,2],[11,1,4,2],[11,7,4,2]]},
 post:{name:'왕실 우체국 · 접수실',site:'village',exterior:[14,4,3,2,1,47],theme:'post',
  furniture:[[2,3,2,3,'우편 의뢰 확인','mail'],[3,1,1,2],[3,6,1,2],[7,7,4,2]]},
 sugar:{name:'푸딩 가게 · 주방',site:'village',exterior:[14,8,2,2,2,35],theme:'sugar',
  furniture:[[4,5,3,3,'푸딩 먹고 쉬기','rest'],[5,2,1,2,'푸딩 포장 · 3골드','buy'],[4,7,1,2],[11,1,4,2]]},
 transit:{name:'모나티엄 · 화물 관제실',site:'freight',exterior:[12,5,3,2,4,44],theme:'rail',
  furniture:[[6,5,2,3,'운행 기록 보기','note'],[6,1,1,2],[7,1,4,2]],note:'마지막 화차는 철교를 건너 북쪽 인입선에 정차했다. 정비 기록에는 붉은 제동핀을 원격으로 해제하라고 적혀 있다.'},
 assay:{name:'용족의 영역 · 감정소',site:'quarry',exterior:[8,3,3,2,5,43],theme:'mine',
  furniture:[[8,3,3,3,'광맥 지도 확인','note'],[7,6,1,2],[8,1,1,2]],note:'금가루가 묻은 지도에 권양기 북쪽 비탈이 표시됐다. 막힌 갱구에는 철망을 당길 수 있는 금속 고리가 남아 있다.'},
 apothecary:{name:'벨리티엔 · 마녀의 조제실',site:'ashturn',exterior:[10,4,3,2,6,45],theme:'glass',
  furniture:[[9,6,3,3,'마녀의 조제 기록 읽기','note'],[1,1,1,2],[9,3,1,2],[5,1,4,2]],note:'“약초밭 빗장이 걸리면 추판에 돌을 올릴 것. 달그늘 약초원 청소는 큰 화분 밑까지!”'},
 boatwright:{name:'수인 부락 · 매듭 작업실',site:'ropewalk',exterior:[11,6,3,2,7,42],theme:'coast',
  furniture:[[10,2,3,3,'뱃길 도면 보기','note'],[10,6,1,2],[7,7,4,2]],note:'도면의 두 등표와 뱃머리를 선으로 이으면 안갯속 선착장이 나타난다. 나룻배를 띄우려면 등표 두 곳을 모두 밝혀야 한다.'}
};

export function roomInterior(id){
 const spec=BUILDINGS[id],tiles=Array.from({length:HEIGHT},()=>Array(WIDTH).fill('#'));
 for(let y=5;y<=11;y++)for(let x=8;x<=16;x++)tiles[y][x]='.';
 const furnishings=spec.furniture.map(([image,col,row,width,label,action])=>{
  const x=8+col,y=5+row,left=x-Math.floor((width-1)/2);
  for(let i=0;i<width;i++)tiles[y][left+i]='#';
  return {image,x,y,width,left,label,action};
 });
 const door=point(12,12);tiles[door.y][door.x]='.';
 return {tiles,gates:[],furnishings,start:point(12,11),door,building:spec};
}
