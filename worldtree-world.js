// Each digit is a room on a 3 × 3 plan. Consecutive digits form a corridor.
// A lock's direction runs from its first room to its second.
export const GEAR = [
 ['가지검','앞의 가시를 베거나 보물과 적을 때린다.'],
 ['씨앗 새총','닫힌 분홍 꽃을 일직선에서 맞히면 잎다리가 펼쳐진다.'],
 ['덩굴 갈고리','틈 너머 금빛 고리에 걸어 건너간다.'],
 ['밤송이 장갑','밀돌을 바라보고 밀어 둥근 추판에 올린다.'],
 ['반딧불 등잔','꺼진 두 화로에 가까이 가서 각각 불을 붙인다.'],
 ['민들레 부채','나루의 잎배 옆에서 물길을 바라보고 바람을 보낸다.'],
 ['울림종','푸른 수정 가까이에서 울리면 여섯 걸음 동안 길이 굳는다.']
];
export const REGIONS = [
 {name:'왕관의 신전',resident:'막을레용',relic:'애도하는 희망의 왕관',works:'왕궁 정원사의 방',vault:'물 아래 왕좌',color:'#9dbd70',ground:'#b9bd87',stone:'#628567',water:'#618f97',
  paths:[['678541','54',0,'41',1],['6301258','12',1,'30',0]], ch:7, note:'왕궁 정원의 물길은 꽃이 닫히면 끊긴다. 건너편 꽃봉오리에 씨앗을 보내 보자.'},
 {name:'활의 신전',resident:'드론 S형',relic:'낯선 자의 활',works:'엘프 정비실',vault:'폐쇄된 회차선',color:'#8dd4ce',ground:'#a3b6b7',stone:'#5b737f',water:'#547e87',
  paths:[['6301458','14',1,'58',2],['6785430','85',2,'43',1]], ch:0,note:'철길 끝의 놋쇠 고리는 무거운 화물차도 끌어당겼대.'},
 {name:'검의 신전',resident:'지원할레용',relic:'영원한 불의 의지가 담긴 검',works:'용족의 선광장',vault:'금맥의 저울방',color:'#eab46b',ground:'#b8a494',stone:'#816454',water:'#765858',
  paths:[['6785210','85',2,'10',3],['6301258','01',3,'25',2]],ch:7,note:'밀돌에 그려진 고리와 바닥 추판의 무늬가 같다. 돌 옆으로 돌아가 밀자.'},
 {name:'수의의 신전',resident:'이불령',relic:'주인 될 자의 수의',works:'마녀의 조제실',vault:'달빛 유리방',color:'#ce9de2',ground:'#b1a4b7',stone:'#766382',water:'#7c7698',
  paths:[['6301258','01',3,'58',4],['6785430','85',4,'43',1]],ch:0,note:'마녀들은 화로를 한 쌍씩 놓았다. 하나만 밝혀서는 싹이 트지 않는다.'},
 {name:'밧줄의 신전',resident:'수인 광전사',relic:'놔주지 않는 권리의 밧줄',works:'돛 수선소',vault:'거꾸로 흐르는 선거',color:'#8bc9bb',ground:'#bcb291',stone:'#678b89',water:'#568c9b',
  paths:[['6785210','85',4,'10',5],['6301458','01',5,'45',3]],ch:7,note:'작은 잎배에는 노가 없다. 물길을 따라 부채를 부치면 맞은편 나루에 닿는다.'},
 {name:'지팡이의 신전',resident:'셰이디아 열혈팬',relic:'눈 감은 계몽의 지팡이',works:'바람 정령의 방',vault:'마지막 울림층',color:'#a5b3df',ground:'#afb2bd',stone:'#707d98',water:'#667598',
  paths:[['6301458','14',5,'58',6],['6785430','85',6,'43',4]],ch:0,note:'수정은 소리가 사라지면 다시 꺼진다. 울린 뒤에는 곧장 건너자.'},
];
export const WIDTH=25, HEIGHT=17;
export const WALK_SECONDS=.15;
export const DIRECTIONS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const point=(x,y)=>({x,y});
export const same=(a,b)=>a.x===b.x && a.y===b.y;
export const center=n=>point(4+(n%3)*8,2+Math.floor(n/3)*6);
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const shift=(p,dx,dy,n=1)=>point(p.x+dx*n,p.y+dy*n);
function grid(c){return Array.from({length:HEIGHT},()=>Array(WIDTH).fill(c));}
function paint(tiles,p,w,h,c){
 for(let y=p.y-h;y<=p.y+h;y++)for(let x=p.x-w;x<=p.x+w;x++)tiles[y][x]=c;
}
function line(tiles,a,b,c){
 const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);
 for(let p=a;!same(p,b);p=shift(p,dx,dy))tiles[p.y][p.x]=c;
 tiles[b.y][b.x]=c;
}
function lock(edge,kind){
 const a=center(+edge[0]),b=center(+edge[1]),dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);
 const p=point((a.x+b.x)/2,(a.y+b.y)/2);
 // Push from within the near chamber, perpendicular to travel.
 return {kind,p,dx,dy,plate:shift(a,-dy,dx,1),block:{...a},
  fires:[shift(a,-dy,dx,1),shift(a,dy,-dx,1)],lit:[false,false],
  target:shift(p,dx,dy),open:false,turns:0};
}
// The ring posts and the resonator stand on the bank next to the crossing.
export function furnishGates(map){
 const fixtures=(map.fixtures ??= []);
 for(const g of map.gates){
  if(g.kind===2){
   g.anchors=[-1,1].map(n=>shift(shift(g.p,g.dx,g.dy,n),-g.dy,g.dx));
   fixtures.push(...g.anchors);
  }else if(g.kind===6){
   g.resonator=shift(g.p,-g.dy,g.dx);fixtures.push(g.resonator);
  }
 }
 return map;
}
// Field routes are separate landscapes. Banks, hedgerows and cliffs split them at the crossing.
const TRAILS=[
 {start:[4,13],end:[20,4],cross:[12,8],axis:[1,0],route:[[4,13],[4,10],[8,10],[8,8],[16,8],[16,5],[20,5],[20,4]],props:[[5,4,'shed'],[5,6,'beds'],[16,12,'beds'],[19,10,'beds'],[9,3,'beds']]},
 {start:[3,12],end:[19,4],cross:[13,9],axis:[0,-1],route:[[3,12],[7,12],[7,13],[13,13],[13,6],[19,6],[19,4]],props:[[4,3,'yards'],[16,12,'crate'],[8,5,'crate'],[20,12,'yards']]},
 {start:[4,13],end:[19,3],cross:[11,6],axis:[1,0],route:[[4,13],[5,13],[5,8],[8,8],[8,6],[16,6],[16,3],[19,3]],props:[[3,4,'mine'],[19,10,'ore'],[5,11,'ore'],[18,13,'crate']]},
 {start:[5,13],end:[19,3],cross:[15,8],axis:[0,-1],route:[[5,13],[11,13],[11,11],[15,11],[15,5],[19,5],[19,3]],props:[[5,4,'beds'],[9,4,'shed'],[20,11,'barrel'],[8,10,'beds']]},
 {start:[3,12],end:[21,4],cross:[10,7],axis:[1,0],route:[[3,12],[6,12],[6,7],[15,7],[15,10],[19,10],[19,4],[21,4]],props:[[4,3,'yards'],[18,13,'crate'],[17,3,'crate'],[7,10,'barrel']]},
 {start:[5,12],end:[18,3],cross:[13,8],axis:[0,-1],route:[[5,12],[7,12],[7,11],[13,11],[13,5],[18,5],[18,3]],props:[[5,4,'spire'],[18,11,'spire'],[20,6,'ore'],[9,14,'ore']]}
];
function approach(region){
 const spec=TRAILS[region],tiles=grid('#'),terrain=grid('woods'),[gx,gy]=spec.cross,[dx,dy]=spec.axis;
 for(let y=1;y<HEIGHT-1;y++)for(let x=1;x<WIDTH-1;x++){
  // Irregular coastline outside the clearing and a winding obstacle shore inside it.
  const bankOffset=Math.abs(dx?y-gy:x-gx)<3?0:Math.round(Math.sin((dx?y:x)*.8+region)*1.55);
  const depth=dx?x-gx-bankOffset:y-gy-bankOffset;
  const edge=Math.min(x,WIDTH-1-x,y,HEIGHT-1-y);
  if(Math.abs(depth)<=1){terrain[y][x]=['hedge','water','chasm','hedge','water','water'][region];continue;}
  if(edge===1||edge===2&&(x*7+y*11+region)%5<2)continue;
  tiles[y][x]='g';terrain[y][x]='grass';
 }
 const nodes=spec.route.map(([x,y])=>point(x,y));
 for(let i=1;i<nodes.length;i++)line(tiles,nodes[i-1],nodes[i],':');
 for(const [x,y,type] of spec.props){if(tiles[y][x]==='g')tiles[y][x]='#';terrain[y][x]=type;}
 const g=lock('01',region);g.p=point(gx,gy);g.dx=dx;g.dy=dy;g.target=shift(g.p,dx,dy);
 const near=shift(g.p,-dx,-dy,3);
 g.block={...near};g.plate=shift(near,-dy,dx);g.fires=[shift(near,-dy,dx,2),shift(near,dy,-dx,2)];
 if(region===4)g.fires[1]=point(5,11);
 for(const p of [near,g.plate,...g.fires])if(tiles[p.y][p.x]==='#')tiles[p.y][p.x]='g';
 return furnishGates({tiles,terrain,gates:[g],start:nodes[0],end:nodes.at(-1),region,level:0,props:spec.props,rooms:[]});
}
export function room(region,level){
 if(!level)return approach(region);
 const spec=REGIONS[region], [route,edge,kind,second,other]=spec.paths[level-1];
 const tiles=grid('#'),rooms=[...route].map(Number);
 for (const n of rooms)paint(tiles,center(n),2,2,'.');
 for(let i=1;i<rooms.length;i++)line(tiles,center(rooms[i-1]),center(rooms[i]),'.');
 const start=center(rooms[0]),end=center(rooms.at(-1));
 const gates=[lock(edge,kind)];
 if(second)gates.push(lock(second,other));
 let chest;
 if(level===1){
  chest=center(spec.ch);
  // The chest alcove branches from the first room when it is off the spine.
  if(!rooms.includes(spec.ch)){
   const near=rooms.map(center).filter(p=>p.x===chest.x||p.y===chest.y).sort((a,b)=>dist(chest,a)-dist(chest,b))[0];
   paint(tiles,chest,2,2,'.');line(tiles,near,chest,'.');
  }
  // Keep chests clear of a lock or doorway on the centerline.
  chest=shift(chest,1,1);
 }
 // The mine counterweight needs a turn. Later weights recall the same mark.
 if(level===2){
  const weight=gates.find(g=>g.kind===3);
  if(weight)weight.plate=shift(weight.block,1,1);
  const lamps=gates.find(g=>g.kind===4);
  if(lamps&&region===3)lamps.fires[1]=shift(center(6),1,-1);
  if(lamps&&region===5){
   const gallery=center(1);paint(tiles,gallery,2,2,'.');line(tiles,center(4),gallery,'.');
   rooms.push(1);lamps.fires[1]=shift(gallery,1,-1);
  }
 }
 const watch=level===2?center(+route.at(-2)):null;
 const fixtures=chest?[chest]:[end];
 const decor=[];
 for(const n of rooms){
  const p=center(n),left=shift(p,-2,-2);
  decor.push({...left,kind:['urn','crate','ore','urn','coil','bell'][region]});
  if(n%2===0)decor.push({...shift(p,2,-2),kind:region===2?'ore':'urn'});
 }
 fixtures.push(...decor);
 return furnishGates({tiles,gates,start,end,chest,watch,rooms,region,level,fixtures,decor});
}
export function arena(){
 const tiles=grid('#');for(let y=3;y<=13;y++)for(let x=3;x<=21;x++)tiles[y][x]='.';
 return {tiles,gates:[],start:point(12,12),end:point(12,13)};
}
export const STORIES=[
 ['물속에서 우는 왕관','왕관을 쓴 뒤로 아무리 먹어도 허기가 가시지 않았다는 이야기가 있다. 에르핀이 가리킨 물길 아래에서 금테 하나가 어른거린다.','금테가 갈라지자 교단을 휘감은 뿌리 하나가 풀렸다.'],
 ['먼저 날아간 화살','활을 쥐면 바람처럼 빨라진다고 한다. 버터가 철길 위에 올라서자, 주인 없는 활시위가 혼자 팽팽해졌다.','철길을 줄달음치던 시위 소리가 멎었다.'],
 ['칼에 눌린 광맥','쥔 이에게 큰 힘을 주는 검이다. 칼끝이 박힌 날부터 광산의 저울은 한쪽으로만 기울었다.','빈 칼집이 가볍게 흔들렸다. 광산의 저울이 수평으로 돌아왔다.'],
 ['빈 옷의 온기','어두운 곳에서 태어난 정령들의 옷이라고 한다. 온실 유리에는 아무도 입지 않은 옷의 그림자가 비친다.','유리창에 처음으로 버터의 얼굴이 비쳤다.'],
 ['매듭이 감긴 나루','닿은 이의 기운을 앗는 붉은 밧줄이 배들을 묶어 두었다. 오늘은 어느 배에서도 노 젓는 소리가 나지 않는다.','밧줄이 풀리자 물살에 작은 배들이 하나둘 돌아섰다.'],
 ['거꾸로 울리는 종','지팡이를 든 자의 판단이 옳아지도록 결과가 뒤틀린다. 이 종루에서는 추가 움직이기도 전에 종이 울린다.','마지막 종소리가 제때 울렸다. 마을 북쪽에서 뿌리가 갈라진다.']
];
