import {DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';
import {maxHealth} from './worldtree-health.js?v=foundry68';

export const archiveRooms=new Set(['archiveHall','rainStacks','letterpress','firstLeaf']);
export const FERRY={left:10,right:12,low:10,high:6,bell:{x:12,y:5},time:1.18};
export const PRESS_DIE={x:15,y:7},CLASPS=[{x:8,y:8},{x:16,y:8}];
export const PRESS_IMPACT_RADIUS=1.05;
// The upper winch, its landing and the lower doorway describe one shortcut.
// Layout, interaction and feedback use these same physical anchors.
export const ARCHIVE_STAIR={
 firstLeaf:{ring:{x:5,y:12},door:{x:4,y:14},face:'down'},
 refuge:{ring:{x:9,y:4},door:{x:9,y:4},face:'up'}
};
export const STAIR_UNROLL_SECONDS=.42;
const station={x:12,y:6},owns=(s,id)=>s.owned.includes(id);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const tag=(s,type,at,extra={})=>s.events.push({type,t:s.clock,at:{...at},...extra});
export function archiveFields(scene,exit,prop){
 return {
  archiveHall:scene('archiveHall','마녀 도서관 · 빗물 회랑','belitien',
   [[10,9,14,14],[4,7,20,11],[3,7,6,9],[18,7,21,9],[7,5,17,9],[10,3,14,6]],
   [exit(12,14,'stackroom',[16,6],'down','무너진 서가의 윗층'),exit(3,8,'rainStacks',[20,12],'left','서쪽 · 물에 잠긴 서고'),exit(21,8,'letterpress',[12,13],'right','동쪽 · 활판 제본실'),exit(12,3,'firstLeaf',[12,13],'up','금서 열람실',{archive:'ready'})],
   [prop('rainBasin',8,6,'서쪽 빗물받이'),prop('linenRoll',16,6,'동쪽 방화포'),prop('archiveTable',12,10,'도서관의 평면 모형')],{spawn:{x:12,y:13}}),
  rainStacks:scene('rainStacks','마녀 도서관 · 수침 서고','belitien',
   [[3,9,9,12],[4,11,6,13],[4,12,21,13],[19,11,21,13],[6,5,9,10],[9,6,13,6],[9,10,12,10],[10,5,12,10],[13,4,19,7],[17,5,21,6]],
   [exit(21,12,'archiveHall',[4,8],'right','빗물 회랑 서쪽'),exit(21,5,'letterpress',[4,8],'right','배관 옆 제본실',{archive:'water'})],
   [prop('floatBell',12,5,'서가 승강종'),prop('lowPull',8,11,'아래층 호출줄'),prop('highPull',14,6,'위층 호출줄'),prop('rainCork',18,5,'빗물통의 나무쐐기')],{spawn:{x:20,y:12}}),
  letterpress:scene('letterpress','마녀 도서관 · 활판 제본실','belitien',
   [[10,10,14,14],[5,6,19,11],[8,4,18,8],[3,7,7,9],[15,5,20,8]],
   [exit(12,14,'archiveHall',[20,8],'down','빗물 회랑 동쪽'),exit(3,8,'rainStacks',[20,5],'left','수침 서고 위층',{archive:'water'})],
   [prop('typeCase',6,6,'납활자 서랍'),prop('typeCase',18,10,'활판 아래 묶였던 방화포')],{spawn:{x:12,y:13}}),
  firstLeaf:scene('firstLeaf','마녀 도서관 · 금서 열람실','belitien',
   [[10,11,14,14],[5,5,19,11],[8,3,16,6],[4,7,7,9],[17,5,20,8]],
   [exit(12,14,'archiveHall',[12,4],'down','빗물 회랑'),exit(20,6,'witchCourt',[10,7],'right','벨리타의 왕궁 뒤편',{archive:'sealed'}),exit(4,8,'refuge',[9,5],'left','피난처로 접힌 계단',{archive:'stair'})],
   [prop('bookCradle',12,4,'겨우살이가 펼쳤던 책받침'),prop('stairRing',ARCHIVE_STAIR.firstLeaf.ring.x,ARCHIVE_STAIR.firstLeaf.ring.y,'접이계단의 놋쇠 고리')],{spawn:{x:12,y:13}})
 };
}
export function archiveState(raw,oldReachedPalace,owned){
 const sword=owned.includes('sword'),legacy=raw==null&&oldReachedPalace&&sword;
 const water=legacy||sword&&raw?.water===true,print=legacy||sword&&raw?.print===true;
 const mask=water&&print?(legacy?3:(Number.isInteger(raw?.clasps)?clamp(raw.clasps,0,3):0)):0;
 return {high:sword&&(legacy||raw?.high===true),water,print,clasps:mask,stair:mask===3&&owned.includes('rope')&&raw?.stair===true};
}
export function archiveOpen(s,id){
 if(id==='sealed')return s.archive.clasps===3;
 if(id==='ready')return s.archive.water&&s.archive.print;
 return !!s.archive[id];
}
export function resetArchive(s){
 s.ferryTrip=null;s.imprint=null;
 const press=s.scene==='letterpress'&&!s.archive.print,book=s.scene==='firstLeaf'&&s.archive.clasps!==3;
 s.compositor=press||book?{book,phase:'idle',since:s.clock,until:s.clock+1.1,at:{...station},from:{...station},aim:null,rest:null,misses:0}:null;
}
export const ferryDock=s=>s.archive.high?FERRY.high:FERRY.low;
export function ferryRow(s){
 const f=s.ferryTrip;if(!f)return ferryDock(s);
 const u=clamp((s.clock-f.since)/FERRY.time,0,1),ease=u*u*(3-2*u);
 return f.from+(f.to-f.from)*ease;
}
export const ridingShelf=s=>!!s.ferryTrip?.rider;
export function archiveSolid(s,p){
 const e=s.compositor;
 if(e&&(s.scene==='firstLeaf'&&e.book||s.scene==='letterpress'&&!e.book)&&['open','ground'].includes(e.phase)&&same(e.at,p)&&!same(s.p,p))return true;
 if(s.scene!=='rainStacks'||p.x<FERRY.left||p.x>FERRY.right||p.y<FERRY.high||p.y>FERRY.low)return false;
 return !!s.ferryTrip||p.y!==ferryDock(s);
}
function ferry(s,high,notify){
 if(s.ferryTrip||s.archive.high===high)return;
 const row=ferryDock(s),p=s.motion?s.motion.from:s.p,rider=p.x>=FERRY.left&&p.x<=FERRY.right&&p.y===row;
 if(rider){s.p={...p};s.motion=null;s.turn=null;s.buffer=null;s.dashLeft=0;}
 s.ferryTrip={from:row,to:high?FERRY.high:FERRY.low,since:s.clock,rider};s.revision++;
 tag(s,'shelfBell',FERRY.bell,{life:1.35});notify(s,high?'젖은 책들이 떠오른다. 위층 책장과 높이가 맞아 간다.':'쇠줄이 풀리며 서가가 아래층으로 내려간다.',2);
}
export function shelfShot(s,notify){
 if(s.scene!=='rainStacks')return;
 ferry(s,!s.archive.high,notify);
}
export function archiveInspect(s,o,notify){
 switch(o.kind){
  case 'lowPull':case 'highPull':{
   const high=o.kind==='highPull';
   if(s.archive.high!==high&&!s.ferryTrip)ferry(s,high,notify);
   else notify(s,'서가의 바퀴가 이 층에 닿아 있다. 쇠줄 끝에 작은 종이 매달려 있다.');
   return true;
  }
  case 'floatBell':notify(s,'아래로 늘어진 끈에 둥근 돌자국이 여럿 나 있다.');return true;
  case 'rainCork':notify(s,s.archive.water?'회랑 쪽 관으로 빗물이 흐른다.':'나무쐐기가 물길을 막았다. 옆구리에 칼끝이 들어갈 홈이 있다.');return true;
  case 'archiveTable':notify(s,'서쪽의 물받이, 동쪽의 두루마리. 모형 한가운데의 문은 젖은 천 두 겹으로 덮인다.');return true;
  case 'rainBasin':notify(s,s.archive.water?'수침 서고의 물이 이곳까지 찼다.':'빈 수반 바닥에 마른 물때가 남았다. 관은 서쪽으로 이어진다.');return true;
  case 'linenRoll':notify(s,s.archive.print?'젖은 방화포가 문 위에 펼쳐졌다.':'반쯤 감긴 방화포다. 굵은 실밥이 동쪽 활판으로 이어진다.');return true;
  case 'typeCase':notify(s,s.archive.print?'활판이 찍힌 곳에서 천이 풀려나갔다.':'움직이는 글자판이 버터의 그림자를 노린다. 바닥 한 곳에만 뒤집힌 활자 자국이 있다.');return true;
  case 'bookCradle':notify(s,s.archive.clasps===3?'겨우살이의 손자국 옆에 버터의 손자국이 남았다. 책등에서 더는 재가 떨어지지 않는다.':'책받침에는 제목 대신 겨우살이 손자국만 남았다. 책장이 혼자 넘어간다.');return true;
  case 'stairRing':notify(s,s.archive.stair?'묶은 줄 아래로 피난처의 등잔이 보인다.':'고리의 잘린 줄이 남쪽 접힌 계단까지 이어진다. 그 아래로 피난처의 등잔이 보인다.');return true;
  default:return false;
 }
}
export function archiveStairRing(s){
 if(!owns(s,'rope')||s.motion||s.archive.clasps!==3)return null;
 const ring=ARCHIVE_STAIR[s.scene]?.ring;
 return ring&&same(shift(s.p,...DIRECTIONS[s.face]),ring)?ring:null;
}
export function lowerArchiveStair(s,notify){
 const ring=archiveStairRing(s);if(!ring)return false;
 const below=s.scene==='refuge';
 if(!s.archive.stair){
  s.archive.stair=true;s.purse.spare=s.purse.bun;s.purse.bun=true;s.revision++;
  tag(s,'shelfUnroll',ARCHIVE_STAIR[s.scene].door,{to:{...ring},life:1.3});
  notify(s,below?'계단이 피난처까지 내려왔다. 빵이 든 두 칸짜리 보자기를 챙겼다. 우유빵을 두 개까지 담을 수 있다.':'계단이 피난처에 닿았다. 아래에서 빵이 든 두 칸짜리 보자기를 건넨다. 우유빵을 두 개까지 담을 수 있다.',5);
 }else notify(s,below?'매듭이 단단하다. 위층 열람실로 곧장 올라갈 수 있다.':'매듭이 단단하다. 아래층 피난처까지 곧장 내려갈 수 있다.');
 return true;
}
function phase(s,name,duration){const e=s.compositor;e.phase=name;e.since=s.clock;e.until=s.clock+duration;}
const ease=t=>t*t*(3-2*t);
export function pressPosition(s){
 const e=s.compositor;if(!e)return null;
 const u=clamp((s.clock-e.since)/(e.until-e.since),0,1);
 if(e.phase==='track'||e.phase==='rise'){
  const a=e.from,b=e.phase==='rise'?station:e.aim,t=ease(u);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 }
 return e.at;
}
function reachableInk(map,q){return map.tiles[q.y]?.[q.x]==='.'&&!map.exits.some(d=>same(d,q))&&!map.props.some(o=>same(o,q));}
export function cutArchive(s,at,notify){
 if(s.scene==='rainStacks'&&same(at,{x:18,y:5})){
  if(!s.archive.water){s.archive.water=true;s.revision++;tag(s,'runoff',at,{life:2});notify(s,'쐐기가 빠졌다. 벽 안에서 우르릉, 회랑의 빈 수반이 찬다.');}
  else notify(s,'물길이 트여 있다. 제본실 쪽 옆문에서도 물소리가 난다.');
  return true;
 }
 const e=s.compositor;
 if(!e?.book||e.phase!=='open'||!same(at,e.at)||e.rest===null)return false;
 s.archive.clasps|=1<<e.rest;s.revision++;tag(s,'cutBinding',at,{life:1.2});
 if(s.archive.clasps===3){
  s.compositor=null;s.imprint=null;s.hp=Math.min(maxHealth(s),s.hp+1);
  tag(s,'bookShut',at,{life:3.2});notify(s,'버터가 마지막 책끈을 잘랐다. 툭. 표지가 덮이자 문 뒤에서 벨리타가 빗장을 걷는다.',5);
 }else{e.from={...e.at};phase(s,'rise',.82);notify(s,'끈 하나가 끊어졌다. 책등 반대쪽의 붉은 끈은 아직 팽팽하다.',2.7);}
 return true;
}
function impact(s,hero,notify,harm){
 const e=s.compositor;e.at={...e.aim};const q=e.at;
 tag(s,'pressFall',q,{life:.8});
 if(Math.hypot(hero.x-q.x,hero.y-q.y)<PRESS_IMPACT_RADIUS)harm(s,hero,'종이 먼지가 터졌다. 고정된 낙하 범위 밖으로 몸을 피하자.','ink',q);
 if(s.compositor!==e)return;
 if(!e.book&&same(q,PRESS_DIE)){
  s.archive.print=true;s.revision++;s.compositor=null;s.imprint=null;tag(s,'unspool',q,{life:2.2});
  notify(s,'활자가 틀에 맞물렸다. 동쪽 벽을 타고 방화포가 회랑으로 풀려나간다.');return;
 }
 const i=e.book?CLASPS.findIndex((p,j)=>!(s.archive.clasps&(1<<j))&&same(q,p)):-1;
 if(i<0&&++e.misses>=2){
  const spots=e.book?CLASPS.filter((_,j)=>!(s.archive.clasps&(1<<j))):[PRESS_DIE];
  const nearest=spots.reduce((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)<Math.hypot(b.x-q.x,b.y-q.y)?a:b);
  tag(s,'inkEcho',q,{to:{...nearest},book:e.book,life:2.2});
 }else if(i>=0)e.misses=0;
 e.rest=i>=0?i:null;phase(s,i>=0?'open':'ground',i>=0?3.1:.62);
 if(i>=0){tag(s,'bookSnag',q,{life:1.3});notify(s,'놋쇠 걸쇠에 표지가 걸렸다. 벌어진 책등 사이로 붉은 끈이 드러났다.',2.4);}
}
export function fanX(s){
 const e=s.compositor,t=clamp((s.clock-e.since)/(e.until-e.since),0,1);return s.archive.clasps===1?5+14*t:19-14*t;
}
export function archiveTime(s,map,hero,notify,harm){
 if(s.ferryTrip&&s.clock>=s.ferryTrip.since+FERRY.time){
  const f=s.ferryTrip;s.archive.high=f.to===FERRY.high;
  if(f.rider)s.p={x:s.p.x,y:f.to};
  s.ferryTrip=null;s.revision++;tag(s,'shelfMoor',{x:11,y:f.to});
 }
 const e=s.compositor;if(!e)return;
 if(e.phase==='fan'&&!e.swept&&hero.y>=4.6&&hero.y<11.5&&Math.abs(hero.y-e.gap)>.67){
  const edge=fanX(s);if(Math.abs(hero.x-edge)<.89){e.swept=true;harm(s,hero,'낱장이 한 줄 비워 둔 곳으로 몸을 피하자.','ink',e.at);if(s.compositor!==e)return;}
 }
 if(e.phase==='track'){
  const aim={x:Math.round(hero.x),y:Math.round(hero.y)};
  if(aim.y<=11&&reachableInk(map,aim))e.aim={...aim};
 }
 if(s.clock<e.until)return;
 switch(e.phase){
  case 'idle':{
   const q={x:Math.round(hero.x),y:Math.round(hero.y)};
   if(q.y>11||!reachableInk(map,q))return;
   e.from={...e.at};e.aim={...q};phase(s,'track',e.book&&s.archive.clasps ? .72 : .92);break;
  }
  case 'track':e.at={...e.aim};phase(s,'poise',e.book ? .72 : .92);break;
  case 'poise':impact(s,hero,notify,harm);break;
  case 'ground':case 'open':e.from={...e.at};e.rest=null;phase(s,'rise',.68);break;
  case 'rise':
   e.at={...station};
   if(e.book&&s.archive.clasps){e.gap=s.archive.clasps===1?9:7;e.swept=false;phase(s,'ruffle',.96);}
   else phase(s,'idle',1.15);
   break;
  case 'ruffle':phase(s,'fan',1.45);tag(s,'pageFan',e.at);break;
  case 'fan':phase(s,'idle',.7);break;
 }
}
export function archiveLead(s){
 const a=s.archive;
 if(s.scene==='stackroom'&&s.witch.shelf==='right'&&!archiveOpen(s,'sealed'))return ['책등 층계를 올라 불탄 도서관으로','오른쪽 윗층에서 왕궁 문까지 불씨가 타고 있어. 파란 물관은 그 앞의 낮은 문으로 들어가.','책등을 건너 윗층의 서쪽 문으로 올라가.',16,5];
 if(s.scene==='archiveHall'){
  if(archiveOpen(s,'ready'))return ['젖은 방화포 아래로 금서 열람실에 가기','가운데 문 위에서 물이 떨어져. 안에서 종이가 넘어가고 있어.','회랑 북쪽의 젖은 천 아래를 지나.',12,3];
  const west=!a.water&&(a.print||s.p.x<12||s.p.x===12&&s.face!=='right');
  return [!a.water&&!a.print?'두 날개에서 열람실의 불길 끄기':west?'서쪽 수침 서고의 물받이 채우기':'동쪽 활판에서 방화포 펼치기',!a.water&&!a.print?'파란 관과 붉은 천이 가운데 문에서 만난다. 두 방 중 먼저 눈에 들어오는 쪽부터 가 봐.':west?'천은 풀렸는데 서쪽 수반이 말랐어.':'수반은 찼는데 동쪽 천이 아직 감겨 있어.',west?'서쪽 문은 수침 서고, 북동쪽 계단은 활판 제본실이야.':'북동쪽 계단의 제본실에서 바닥 활자 틀을 살펴봐.',west?3:21,west?8:4];
 }
 if(s.scene==='rainStacks'){
  const upper=s.p.y<=7&&s.p.x>=13||a.high&&s.p.y===FERRY.high&&s.p.x>=FERRY.left;
  if(a.water)return upper?['배관 옆문으로 제본실에 가기','물이 흐르는 관 끝에서 옆문이 열렸어.','같은 층 오른쪽 끝 문으로 건너가면 제본실에서 회랑으로 돌아갈 수 있어.',21,5]:['아래층 산책로로 회랑에 돌아가기','아래층 오른쪽으로 마른 통로가 이어져.','낮은 복도를 따라 오른쪽 문으로 나가.',21,12];
  if(s.p.x>=13&&s.p.y<=7)return ['검으로 빗물통 쐐기 빼기','물통 아랫쪽에 얇은 홈이 있어.','통 옆에서 쐐기를 바라보고 검을 써.',18,5];
  if(a.high&&s.p.y>=9)return ['비어 있는 아래층 계류장에서 서가 부르기','줄이 위층으로 팽팽하게 뻗어 있어.','아래층 호출줄을 당겨. 이미 위층 왼쪽 둑에 올라갔다면 떠 있는 서가를 건너도 돼.',8,11];
  if(a.high)return ['위층의 떠 있는 서가 건너기','책장과 오른쪽 위층의 높이가 맞아.','떠 있는 책장 위를 걸어서 물통이 있는 오른쪽 둑으로 가.',13,6];
  return ['떠 있는 서가를 위층에 대기','나무판의 쇠줄이 책장 위 놋쇠 종까지 이어져.','아래층 서가 위 오른쪽 끝에서 북쪽을 보고 새총으로 종을 쏴. 위층으로 떠오르면 오른쪽 둑이야.',12,10];
 }
 if(s.scene==='letterpress')return a.print?['방화포가 펼쳐진 회랑으로','풀린 천이 남쪽 문까지 이어졌어.','남쪽 문으로 회랑에 돌아가.',12,14]:['활판을 바닥의 빈 글자 틀에 찍기','판 밑 그림자가 한 번 멈췄다가 떨어져. 마루에서 그 판과 맞는 글자를 찾아봐.','놋쇠 활자 위에 서서 그림자가 멈춘 뒤 옆으로 벗어나.',15,7];
 if(s.scene==='firstLeaf'){
  if(owns(s,'rope'))return a.stair?
   ['펼쳐진 계단으로 피난처에 돌아가기','묶은 줄 끝에서 계단 아래 등불이 보여.','남서쪽 계단으로 내려가면 도서관을 되짚지 않고 피난처에 닿아.',ARCHIVE_STAIR.firstLeaf.door.x,ARCHIVE_STAIR.firstLeaf.door.y]:
   ['밧줄로 피난처 귀환 계단 펼치기','남서쪽 계단 옆 고리에 잘린 줄이 남아 있어.','계단 옆 놋쇠 고리를 보고 밧줄을 걸어. 바로 아래 피난처까지 길이 이어져.',ARCHIVE_STAIR.firstLeaf.ring.x,ARCHIVE_STAIR.firstLeaf.ring.y];
  if(archiveOpen(s,'sealed'))return ['책이 덮였다 · 왕궁에서 벨리타 만나기','남쪽 복도에서 빗장 소리가 들려.','남동쪽 계단은 왕궁, 남서쪽 접이계단은 나중에 밧줄로 내릴 수 있어.',20,14];
  const q=CLASPS[a.clasps===1||!a.clasps&&s.p.x>12?1:0];return ['우로스가 나온 책의 붉은 책끈 끊기','표지의 놋쇠 모서리와 같은 홈이 바닥 양쪽에 있어.','걸쇠 위에서 책의 그림자가 멎을 때 옆으로 비켜. 벌어진 책등을 향해 검을 써.',q.x,q.y];
 }
 return null;
}
