import {PLACEMENTS,REGIONAL} from './worldtree-scenery.js?v=ways8';
// Hand-placed screens on one cardinal world map. Only the listed connections exist.
import {WIDTH,HEIGHT,DIRECTIONS,point,shift,same,dist,furnishGates} from './worldtree-world.js?v=props3';
import {BUILDINGS} from './worldtree-interiors.js?v=trails6';
import {woodedBank,lanes,passes,grassBeds} from './worldtree-fields.js?v=meadow4';
export const TOWN='village', ROOT='heartwood';
export const SHRINES=['spillway','signal','shaft','glasshouse','boathouse','soundwell'];
export const REVERSE={up:'down',right:'left',down:'up',left:'right'};
export const COMPASS={up:'북',right:'동',down:'남',left:'서'};
export const ROADS=new Map();
const LANDS={meadow:'에르피엔',grove:'에르피엔',rail:'모나티엄',mine:'용족의 영역',glass:'벨리티엔',coast:'수인 부락',heights:'정령산',root:'엘드르'};
function district(biome,sites){
 for(const [id,x,y,name,landform,jx,jy] of sites){
  ROADS.set(id,{id,x,y,name:LANDS[biome]+' · '+name,biome,landform,junction:point(jx,jy),edges:{}});
 }
}
district('meadow',[
 [TOWN,0,0,'세계수 교단','village',12,10],
 ['stonebridge',-1,0,'왕궁 서쪽 다리','river',14,9],['orchard',-2,0,'오래된 과수원','orchard',10,7],
 ['heath',1,0,'설탕 상단길','field',16,10],['ridge',2,0,'왕도 갈림길','ledge',9,8],
 ['spring',0,-1,'반달 약수터','pond',14,8],['rootstairs',0,-2,'뿌리 계단','steps',9,10],
 ['pasture',0,1,'양지 목초지','field',10,6],['southford',0,2,'갈대 여울','ford',16,10]]);
district('grove',[
 ['apple',-2,-1,'들사과 비탈','orchard',16,6],['hedgewalk',-3,-1,'요정 왕궁의 옛 담장','wall',10,11],
 ['brook',-4,-1,'물총새 개울','ford',14,7],['mill',-4,-2,'왕궁의 옛 수문','mill',9,10],
 ['oldcanal',-5,-2,'이끼 낀 물길','canal',15,8],['spillway',-5,-3,'왕관 폭포','waterfall',10,10]]);
district('rail',[
 ['freight',2,-1,'자동 화물 승강장','depot',16,9],['wagons',3,-1,'폐기된 수송선','field',8,10],
 ['sleepers',3,-2,'침목 비탈','rail',14,6],['viaduct',4,-2,'화물궤도 철교','river',10,9],
 ['weighhouse',5,-2,'무인 검량소','depot',16,9],['signal',5,-3,'폐쇄된 인입선','rail',12,11],
 ['sideline',1,-1,'옛 화물 샛길','rail',9,8]]);
district('mine',[
 ['slate',-1,-2,'회색 너럭바위','ledge',10,9],['quarry',-2,-2,'금맥 채석장','pit',16,6],
 ['winch',-2,-3,'권양기 고개','hoist',8,9],['scree',-2,-4,'너덜 비탈','steps',16,7],
 ['orewash',-3,-4,'선광장 개울','ford',11,10],['moraine',-3,-5,'검은 광맥길','wall',15,9],
 ['shaft',-4,-5,'금빛 뿔 갱도','pit',10,10]]);
district('glass',[
 ['ashturn',2,1,'재바람 갈림길','field',14,7],['terrace',3,1,'마녀의 약초밭','beds',8,8],
 ['flue',4,1,'솥 연기 골목','kiln',16,9],['fern',4,2,'고사리 수로','canal',10,11],
 ['seedstore',5,2,'약초 건조대','beds',14,8],['glasshouse',5,3,'달그늘 약초원','ruin',10,8]]);
district('coast',[
 ['willows',-2,1,'수양버들 둑','canal',10,7],['ropewalk',-3,1,'수인들의 매듭 마당','field',15,10],
 ['saltsteps',-4,1,'소금 계단','steps',9,9],['mudflat',-4,2,'썰물 갯벌','inlet',13,10],
 ['slipway',-5,2,'빈 배 받침대','dock',9,6],['boathouse',-5,3,'발자국 나루','dock',13,8],
 ['reedcut',-2,2,'갈대꾼의 나루','inlet',9,8]]);
district('heights',[
 ['bellpath',-1,2,'풍경 달린 오솔길','wall',9,9],['windgap',-1,3,'휘파람 고개','ledge',15,6],
 ['talus',-1,4,'푸른 돌계단','steps',9,10],['bellcourt',0,4,'추를 깎던 마당','ruin',13,8],
 ['soundwell',0,5,'잠든 바람 우물','well',10,10],
 ['pebble',1,2,'빛바랜 자갈길','ford',14,6],['coldkiln',2,2,'초벽돌 가마터','kiln',8,10]]);
district('root',[
 ['rootlip',0,-3,'들린 뿌리 밑','wall',10,7],['hollow',1,-3,'텅 빈 나이테','pit',16,10],
 ['marrow',1,-4,'수액의 여울','ford',10,6],['lastbranch',1,-5,'마지막 가지','ledge',14,10],
 [ROOT,0,-5,'세계수의 심장문','well',12,9]]);
function link(a,b,need=0){
 const u=ROADS.get(a),v=ROADS.get(b);
 const dir=Object.keys(DIRECTIONS).find(k=>{const [dx,dy]=DIRECTIONS[k];return u.x+dx===v.x&&u.y+dy===v.y;});
 if(!dir||u.edges[dir]||v.edges[REVERSE[dir]])throw Error('잘못된 필드 연결 '+a+' / '+b);
 const pass=passes[a+':'+b];
 u.edges[dir]={to:b,need,pass};v.edges[REVERSE[dir]]={to:a,need,pass};
}
function trail(ids){const a=ids.split(' ');for(let i=1;i<a.length;i++)link(a[i-1],a[i]);}
trail('village stonebridge orchard apple hedgewalk brook mill oldcanal spillway');
trail('village heath ridge freight wagons sleepers viaduct weighhouse signal');
trail('village spring rootstairs slate quarry winch scree orewash moraine shaft');
trail('ridge ashturn terrace flue fern seedstore glasshouse');
trail('orchard willows ropewalk saltsteps mudflat slipway boathouse');
trail('village pasture southford bellpath windgap talus bellcourt soundwell');
trail('rootlip hollow marrow lastbranch heartwood');
link('rootstairs','rootlip',7);
trail('spring sideline');link('sideline','freight',1);
link('apple','quarry',2);trail('willows reedcut');link('reedcut','bellpath',5);
trail('southford pebble coldkiln');link('coldkiln','ashturn',4);
export const MAIL=point(15,11), ERPIN=point(12,7), HEART=point(8,5);
export const TRACKS=[
 {arrival:'반대편 절벽에서 물이 쏟아진다. 쓰러진 표지목에는 글씨가 남지 않았다.',mouth:[7,4],marks:[[9,6]],clue:'수문이 잠겼는데 낙숫물은 여전히 흐른다. 수문 손잡이를 칭칭 감은 가시가 보인다.',opened:'가시가 끊어지자 수문이 내려앉았다. 폭포가 걷힌 자리로 돌계단이 이어진다.'},
 {arrival:'마지막 침목 너머로는 자란 풀뿐이다. 빈 화차 한 대가 비탈에 서 있다.',mouth:[17,6],marks:[[14,6]],clue:'버려진 화차 밑에 바람이 통한다. 선로 끝에는 씨앗만 한 붉은 제동핀이 박혀 있다.',opened:'제동핀이 튀자 빈 화차가 굴러갔다. 침목 밑으로 오래된 문이 드러난다.'},
 {arrival:'갱도는 오래전에 폐쇄됐다. 광차 바퀴 자국이 바위 앞에서 끊긴다.',mouth:[8,4],marks:[[10,5]],clue:'바위틈에 녹슨 쇠고리가 매달렸다. 그 뒤에서 차가운 바람이 샌다.',opened:'갈고리가 철망을 끌어냈다. 막장 반대편에서 등불이 일렁인다.'},
 {arrival:'지붕 유리가 모두 깨졌다. 바닥에는 흙먼지가 얇게 깔려 있다.',mouth:[16,5],marks:[[16,5]],clue:'유난히 깨끗한 바닥 자국이 있다. 무거운 화분을 밀면 아래를 볼 수 있겠다.',opened:'화분이 밀려나자 흙 묻은 온실 계단이 드러났다.'},
 {arrival:'썰물인데도 나룻배가 보이지 않는다. 안개 속에서 나무가 삐걱거린다.',mouth:[8,4],marks:[[6,7],[12,6]],clue:'안개 속 뱃머리가 두 등표 사이를 가리킨다. 등표의 심지는 아직 젖지 않았다.',opened:'두 등불 사이로 안개가 갈라졌다. 뒤집힌 배의 선창이 뭍에 닿아 있다.'},
 {arrival:'매듭만 남은 두레박 줄이 걸려 있다. 우물 아래에서 텅 빈 소리가 돌아온다.',mouth:[17,5],marks:[[15,7]],clue:'마른 우물에 귀를 대면 쇳소리가 난다. 바람개비의 날개는 먼지에 덮였다.',opened:'날개가 돌자 우물 추가 올라왔다. 우물벽을 따라 감긴 층계가 보인다.'}
];
export const BEARINGS=['교단 서쪽 왕궁 다리 → 과수원 북쪽 → 옛 수문. 폭포 뒤를 살피자.','에르피엔 동쪽 왕도 갈림길에서 북쪽으로. 모나티엄의 화물 선로를 따라가자.','교단 북쪽 뿌리 계단에서 서쪽으로. 용족의 금맥을 따라가자.','왕도 갈림길 남쪽으로. 벨리티엔의 약초밭 너머 깨진 유리 지붕을 찾자.','과수원 남쪽 버들둑을 따라 수인 부락으로. 안개 너머의 나루를 찾자.','남쪽 갈대 여울에서 서쪽 정령산으로. 풍경 소리가 끊기는 우물을 찾자.'];
export function border(site,face){
 const [dx,dy]=DIRECTIONS[face];
 // Shared pass coordinates on either side of a seam.
 const sx=site.x+(face==='left'?-1:0),sy=site.y+(face==='up'?-1:0);
 const k=((sx*7+sy*11)%5+5)%5;
 const along=site.edges[face].pass??(dx?6+k:10+k);
 return dx?point(dx<0?0:WIDTH-1,along):point(along,dy<0?0:HEIGHT-1);
}
const grid=c=>Array.from({length:HEIGHT},()=>Array(WIDTH).fill(c));
function riverX(y,seed){return 6+Math.round(Math.sin((y+seed)*.33)*1.8);}
const WATER=new Set(['river','ford','canal','mill','waterfall','inlet','dock']);
function landscape(site,x,y,seed){
 const t=site.landform,rx=t==='waterfall'&&y<=5?7-Math.max(0,y-3):riverX(y,seed),edge=Math.min(x,y,WIDTH-1-x,HEIGHT-1-y);
 if(site.id===TOWN){
  if(x>=3+Math.round(Math.sin(y*.35))&&x<=5+Math.round(Math.sin(y*.35)))return 'water';
 }else if(WATER.has(t)){
  if(t==='inlet'||t==='dock'){if(y>9+Math.round(Math.sin(x*.32+seed)*2))return 'water';}
  else if(Math.abs(x-rx)<=(t==='mill'?2:1))return 'water';
 }else if(t==='pond'&&((x-7)/5)**2+((y-5)/3)**2<1)return 'water';
 if((t==='pit'||t==='well')&&((x-17)/5)**2+((y-11)/3)**2<1)return 'drop';
 if(['steps','ledge','wall','hoist','ruin','kiln'].includes(t)&&y===4+Math.round(Math.sin((x+seed)*.27)*1.5))return 'cliff';
 const along=Math.min(x,WIDTH-1-x)===edge?y:x;
 if(edge<2||edge===2&&Math.sin((along+seed%17)*.4)>.2)return 'wood';
 if(woodedBank(site.id,x,y))return 'wood';
 if(t==='orchard'&&(y===3||y===HEIGHT-4)&&x>3&&x<WIDTH-4)return 'wood';
 if(t==='beds'&&y%4===2&&x>4&&x<19)return 'beds';
 if(t==='rail'||t==='depot')if(y===5+(x>14?1:0))return 'rails';
 return 'grass';
}
const obstacles=new Set(['wood','water','tree','cliff','drop','beds','house']);
function floor(map,p){
 const v=map.terrain[p.y][p.x];map.terrain[p.y][p.x]=v==='water'||v==='bridge'?'bridge':v==='cliff'||v==='steps'?'steps':v==='rails'?'railpath':'path';
 map.tiles[p.y][p.x]=':';
}
function cut(map,a,b){
 let p={...a};floor(map,p);
 while(!same(p,b)){p=shift(p,Math.sign(b.x-p.x),Math.sign(b.y-p.y));floor(map,p);}
}
function route(map,a,b,horizontalFirst){
 const bend=horizontalFirst?point(b.x,a.y):point(a.x,b.y);cut(map,a,bend);cut(map,bend,b);
}
// Props have a tile footprint so a house or landmark never paints over a walkable path.
const propWidths={warehouse:3,kiln:2,hull:2,hoist:2,wagon:2,frame:2,hedge:2,logs:2,bench:2};
function prop(map,type,x,y){
 const w=REGIONAL[type]?.width??propWidths[type]??1,h=1;
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(map.tiles[yy]?.[xx]!== 'g')return false;
 map.props.push({type,x,y,w,h});
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)map.tiles[yy][xx]='#';
 return true;
}
const LANDMARK={orchard:'baskets',rail:'cart',depot:'crates',kiln:'kiln',beds:'frame',mill:'wheel',dock:'hull',inlet:'hull',hoist:'hoist',wall:'ruin',well:'ruin',ruin:'ruin',pit:'ore',steps:'cairn',ledge:'cairn',canal:'wheel',waterfall:'cairn',river:'reeds',ford:'reeds',pond:'reeds'};
// These passages partition a whole road. The item carried out of the previous
// dungeon is used in the landscape, before the concealed entrance is in sight.
export const CROSSINGS={
 brook:[0,'mill','왕궁 수문 쪽 외나무다리가 찔레 덤불에 묻혔다.'],
 viaduct:[1,'weighhouse','건너편에 분홍 꽃이 달렸다. 씨앗을 맞히면 철교 틈을 메울 수 있다.'],
 winch:[2,'scree','권양기 너머 말뚝에 놋쇠 고리가 반짝인다.'],
 terrace:[3,'flue','밀돌이 추판에서 벗어났다. 돌 뒤로 돌아가 빗장을 풀어 보자.'],
 mudflat:[4,'slipway','물이 차며 둑이 안개에 묻혔다. 양쪽 등표의 불이 길을 비춘다.'],
 windgap:[5,'talus','나루의 잎배가 바람을 기다린다. 맞은편은 푸른 돌계단이다.']
};
function crossing(map){
 const [kind,destination]=CROSSINGS[map.site.id],exit=map.exits.find(e=>e.to===destination);
 const [dx,dy]=DIRECTIONS[exit.face],p=shift(exit,-dx,-dy,4),a=shift(p,-dx,-dy,3);
 const g={kind,p,dx,dy,open:false,turns:0,block:{...a},plate:shift(a,-dy,dx),
  target:shift(p,dx,dy),fires:[shift(a,dy,-dx),shift(a,-dy,dx,2)],lit:[false,false]};
 // Keep both banks reachable from every other exit, including loop routes.
 for(const other of map.exits.filter(e=>e!==exit)){
  const [ox,oy]=DIRECTIONS[other.face],inner=shift(other,-ox,-oy,2);
  route(map,inner,a,dx!==0);
 }
 for(let off=-3;off<=3;off++){
  const q=shift(a,-dy,dx,off);
  for(let n=-1;n<=2;n++)floor(map,shift(q,dx,dy,n));
 }
 cut(map,shift(p,-dx,-dy,2),exit);
 for(let i=0;i<(dx?HEIGHT:WIDTH);i++){
  const x=dx?p.x:i,y=dy?p.y:i;
  map.tiles[y][x]='#';map.terrain[y][x]=['wood','water','drop','cliff','water','water'][kind];
 }
 map.tiles[p.y][p.x]=':';map.terrain[p.y][p.x]=kind===2?'drop':kind===0?'path':'bridge';
 map.gates=[g];
}
// Authored landmark groups. Coordinates describe occupied ground; path cuts always take precedence.
const SCENERY={
 stonebridge:[[7,3,'ruin'],[16,12,'ruin'],[18,4,'reeds']],
 orchard:[[6,4,'appletree'],[10,4,'appletree'],[14,4,'appletree'],[5,12,'appletree'],[9,12,'appletree'],[17,12,'baskets']],
 apple:[[5,4,'appletree'],[8,4,'appletree'],[8,12,'appletree'],[17,11,'cart']],
 hedgewalk:[[3,4,'hedge'],[7,4,'hedge'],[15,12,'hedge'],[17,3,'baskets']],
 brook:[[5,11,'reeds'],[18,12,'stump']],mill:[[15,5,'sluice'],[12,12,'logs']],
 oldcanal:[[4,5,'wheel'],[11,10,'ruin'],[17,4,'reeds']],spillway:[[14,4,'sluice'],[18,10,'logs']],
 heath:[[13,11,'wagon']],ridge:[[6,4,'ruin'],[16,11,'wagon']],
 freight:[[4,4,'warehouse'],[15,12,'crates'],[19,11,'crates']],wagons:[[6,4,'wagon'],[13,11,'cart'],[18,5,'cart']],
 sleepers:[[7,12,'logs'],[16,3,'logs']],viaduct:[[5,3,'hoist'],[17,12,'ruin']],
 weighhouse:[[4,5,'warehouse'],[17,10,'scales']],signal:[[4,11,'signal'],[18,3,'crates']],
 sideline:[[7,4,'signal'],[15,12,'cart']],spring:[[17,5,'bench'],[18,11,'reeds']],
 rootstairs:[[6,5,'ruin'],[17,11,'cairn']],slate:[[6,4,'cairn'],[15,11,'ore']],
 quarry:[[4,5,'hoist'],[14,12,'cart'],[17,4,'ore']],winch:[[17,6,'hoist'],[7,12,'logs']],
 scree:[[5,11,'cairn'],[17,4,'ore']],orewash:[[17,4,'scales'],[15,12,'cart']],
 moraine:[[6,11,'ore'],[16,5,'ore']],shaft:[[13,3,'hoist'],[16,11,'ore']],
 ashturn:[[15,5,'kiln'],[7,11,'ruin']],terrace:[[5,5,'frame'],[15,3,'frame'],[17,11,'baskets']],
 flue:[[3,5,'kiln'],[7,4,'kiln'],[16,12,'logs']],fern:[[12,5,'frame'],[16,11,'reeds']],
 seedstore:[[5,5,'warehouse'],[14,12,'frame'],[17,4,'baskets']],glasshouse:[[4,5,'frame'],[9,12,'frame']],
 willows:[[13,4,'tree'],[16,12,'reeds']],ropewalk:[[6,4,'rope'],[10,4,'rope'],[16,12,'hull']],
 saltsteps:[[6,4,'baskets'],[17,11,'cairn']],mudflat:[[16,5,'reeds'],[7,12,'hull']],
 slipway:[[7,4,'hull'],[15,6,'hoist']],boathouse:[[15,4,'hull'],[17,8,'rope']],
 pasture:[[18,5,'bench']],southford:[[13,4,'reeds'],[16,12,'hull']],
 bellpath:[[7,5,'ruin'],[17,11,'bench']],windgap:[[17,5,'weathercock'],[6,11,'cairn']],
 talus:[[6,4,'cairn'],[17,12,'ruin']],bellcourt:[[6,5,'bell'],[16,11,'scales']],soundwell:[[6,4,'bell'],[16,12,'ruin']],
 rootlip:[[7,5,'stump'],[17,12,'ruin']],hollow:[[5,5,'stump'],[15,5,'stump']],marrow:[[17,5,'ruin'],[15,12,'reeds']],
 lastbranch:[[5,5,'stump'],[18,11,'ruin']],heartwood:[[16,5,'ruin'],[6,11,'ruin']]
};
export const CAMP={spring:'약숫물이 차다. 버터가 한 모금 마시고 기운을 차렸다.',weighhouse:'검량소의 자판기에서 따뜻한 캔 하나가 굴러 나왔다.',bellcourt:'종지기의 벤치에 앉아 숨을 돌렸다.'};
export const FIELD_NOTES={
 orchard:'사과나무 가지에 수초가 걸렸다. 왕궁 수문은 북쪽 비탈 너머다.',
 mill:'수문 도르래는 말랐는데 서쪽 수로에서는 물이 쏟아지는 소리가 난다.',
 weighhouse:'단말기에 마지막 운행 기록이 남았다. 마지막 화차는 북쪽 인입선으로 들어갔다.',
 orewash:'체에 남은 금빛 돌에 밧줄 조각이 붙어 있다. 북쪽 광맥에서 온 돌이다.',
 seedstore:'오래된 장부에는 약초원 바닥을 닦을 때 화분을 옮기라고 적혀 있다.',
 slipway:'두 등표를 함께 켜야 짙은 안개 속에서도 뱃길을 찾을 수 있다.',
 bellcourt:'우물에 바람이 들던 날에는 종탑에 아무도 없어도 추가 올라왔다.'
};
function widenRoad(map){
 // Add a shoulder on dry land; the last three tiles funnel into the exit.
 const shoulders=[];
 for(let y=3;y<HEIGHT-3;y++)for(let x=3;x<WIDTH-3;x++){
  if(map.terrain[y][x]!=='path')continue;
  if(map.tiles[y][x+1]===':'&&map.terrain[y+1][x]==='grass')shoulders.push(point(x,y+1));
  if(map.tiles[y+1][x]===':'&&map.terrain[y][x+1]==='grass')shoulders.push(point(x+1,y));
 }
 for(const p of shoulders)floor(map,p);
}
function plantGrass(map,reserved){
 const grass=new Map();
 for(const [cx,cy] of grassBeds[map.site.id]??[]){
  for(const [dx,dy] of [[0,0],[1,0],[-1,1],[0,1],[1,1],[2,1],[0,2]]){
   const x=cx+dx,y=cy+dy,p=point(x,y);
   if(map.tiles[y]?.[x]!=='g'||map.terrain[y][x]!=='grass'||reserved.some(q=>dist(q,p)<=1))continue;
   grass.set(y*WIDTH+x,{x,y,id:map.site.id+'/'+x+'/'+y,variant:(x+2*y+map.seed)%3});
  }
 }
 return grass;
}
// The road junction is a saved arrival point; put its sign on a free verge.
function roadside(map,reserved){
 const j=map.site.junction,candidates=[];
 for(let y=j.y-5;y<=j.y+5;y++)for(let x=j.x-5;x<=j.x+5;x++){
  if(map.tiles[y]?.[x]!=='g')continue;
  const p=point(x,y);
  if(reserved.some(q=>dist(p,q)<=1))continue;
  if(!Object.values(DIRECTIONS).some(([dx,dy])=>map.tiles[y+dy]?.[x+dx]===':'))continue;
  candidates.push(p);
 }
 candidates.sort((a,b)=>dist(a,j)-dist(b,j));
 if(!candidates.length)throw Error('Missing roadside space at '+map.site.id);
 return candidates[0];
}
export function roadMap(id,encounters=[]){
 const site=ROADS.get(id),j=site.junction;
 const seed=(site.x+8)*13+(site.y+8)*17,tiles=grid('#'),terrain=grid('grass');
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=landscape(site,x,y,seed);terrain[y][x]=v;tiles[y][x]=obstacles.has(v)?'#':'g';
 }
 const map={site,seed,tiles,terrain,gates:[],props:[],doors:[],start:j,exits:[],region:SHRINES.indexOf(id)};
 for(const [face,edge] of Object.entries(site.edges)){
  const end=border(site,face),[dx,dy]=DIRECTIONS[face],inner=shift(end,-dx,-dy,4);
  let last=j;
  for(const [x,y] of lanes[id]?.[face]??[]){
   const bend=point(x,y);route(map,last,bend,true);last=bend;
  }
  route(map,last,inner,dx===0);cut(map,inner,end);
  map.exits.push({...end,face,...edge});
 }
 widenRoad(map);
 if(id==='orchard'){
  // The narrower southern track skirts the fruit trees and rejoins the main road.
  cut(map,point(10,10),point(18,10));cut(map,point(18,10),point(18,7));
 }
 if(id===TOWN){
  // The chapel faces a paved court between the royal post and the sugar stall.
  route(map,j,point(9,6),false);route(map,j,point(18,10),false);
  route(map,j,MAIL,true);route(map,j,ERPIN,true);
  map.start=point(10,6);route(map,map.start,ERPIN,true);
 }else{
  for(const [x,y,type] of SCENERY[id]||[]){
   if(type!=='tree'&&type!=='appletree')prop(map,type,x,y);
  }
  const coords=[[3,3],[17,3],[4,11],[18,12],[10,4],[9,12]];
  const type=LANDMARK[site.landform];
  for(let i=0;i<coords.length;i++){const [x,y]=coords[(i+seed)%coords.length];if(type&&prop(map,type,x,y))break;}
 }
 if(map.region>=0){
  const track=TRACKS[map.region],mouth=point(...track.mouth),marks=track.marks.map(p=>point(...p));
  map.secret={mouth,marks};const apron=shift(mouth,0,1);
  // The approach is traversable off the signed road. There is no painted route to a secret.
  const original=terrain.map(row=>row.slice());
  if(id==='spillway'){
   // Follow the dry east bank to the pool at the foot of the falls.
   const bank=point(9,apron.y);route(map,j,bank,false);cut(map,bank,apron);
  }else route(map,j,apron,true);
  for(const p of marks){
   route(map,j,shift(p,0,1),false);
   cut(map,shift(p,-1,1),shift(p,1,1));
   if(!same(p,mouth))floor(map,p);
  }
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++)if(terrain[y][x]==='path'&&original[y][x]!=='path'){
   terrain[y][x]='grass';tiles[y][x]='g';
  }
  tiles[mouth.y][mouth.x]='#';
  // The cliff, facade or hull forms a continuous bank around the concealed mouth.
  for(let x=mouth.x-2;x<=mouth.x+2;x++){
   tiles[mouth.y-1][x]='#';
   terrain[mouth.y-1][x]=id==='spillway'&&Math.abs(x-mouth.x)<=1?'water':'cliff';
  }
 }
 if(CROSSINGS[id])crossing(map);
 if(id===ROOT){route(map,j,shift(HEART,0,1),true);tiles[HEART.y][HEART.x]='#';}
 for(const [building,spec] of Object.entries(BUILDINGS)){
  if(spec.site!==id)continue;
  const [x,y,w,h]=spec.exterior,door=point(x+Math.floor(w/2),y+h-1),apron=shift(door,0,1);
  // Connect the entrance to the existing road before reserving the facade.
  route(map,j,apron,true);
  map.props=map.props.filter(o=>o.x+o.w<=x||o.x>=x+w||o.y+o.h<=y||o.y>=y+h);
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){tiles[yy][xx]='#';terrain[yy][xx]='house';}
  map.props.push({x,y,w,h,type:'building',building});
  map.doors.push({building,door,apron});
 }
 // Clear props whose footprints have since become a path through the scenery.
 map.props=map.props.filter(p=>{for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)if(tiles[y][x]!=='#')return false;return true;});
 const fixed=[...(id===TOWN?[MAIL,ERPIN]:[]),...(map.secret?.marks??[])];
 const reserved=[j,map.start,...fixed,...map.doors.map(o=>o.apron),...map.gates.flatMap(g=>[g.p,g.target,g.block,g.plate,...g.fires])];
 map.sign=roadside(map,reserved);fixed.push(map.sign);
 if(CAMP[id]){map.camp=roadside(map,[...reserved,map.sign]);fixed.push(map.camp);}
 map.fixtures=fixed;
 furnishGates(map);
 map.grass=plantGrass(map,[...reserved,...map.fixtures]);
 // A pre-existing encounter or uncollected bounty can occupy newly dressed ground.
 const records=Array.isArray(encounters)?encounters:[encounters];
 const protectedTiles=records.flatMap(r=>r?.drop?[r.drop]:r?.hp?[r.origin]:[]);
 for(const [type,x,y] of PLACEMENTS[id]){
  if(protectedTiles.some(p=>p.y===y&&p.x>=x&&p.x<x+REGIONAL[type].width))continue;
  prop(map,type,x,y);
 }
 map.landmarks=map.props.filter(o=>Object.hasOwn(REGIONAL,o.type));
 return map;
}
