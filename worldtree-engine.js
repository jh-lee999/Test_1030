import {HANDLING} from './worldtree-scenery.js?v=ways8';
import {react,cue} from './worldtree-reactions.js?v=mobs14';
import {WIDTH,HEIGHT,WALK_SECONDS,REGIONS,GEAR,DIRECTIONS,point,same,dist,shift,room,arena} from './worldtree-world.js?v=journey21';
import {TOWN,ROOT,ROADS,SHRINES,REVERSE,TRACKS,BEARINGS,CROSSINGS,FIELD_NOTES,CAMP,MAIL,ERPIN,HEART,roadMap,border} from './worldtree-roads.js?v=pack15';
import {BUILDINGS,roomInterior} from './worldtree-interiors.js?v=trails6';
import {trailRecords,restoreEncounters,enterEncounter,fieldBeat,damageEnemy,releaseFoeAttack} from './worldtree-encounters.js?v=elias16';
export const SAVE='butter-six-relics-v1';
export {WALK_SECONDS};
const LIMIT=REGIONS.length;
const bound=(n,hi)=>Number.isInteger(n)&&n>=0&&n<=hi;
const count=s=>s.broken.filter(Boolean).length;
const field=(s,p)=>s.map.tiles[p.y]?.[p.x];
const ahead=s=>shift(s.p,...DIRECTIONS[s.face]);
const tag=(s,msg)=>{s.message=msg;s.notice++;return true;};
export function progress(s){
 return {version:1,place:s.place,building:s.building,face:s.face,r:s.r,l:s.l,entry:s.entry,gear:s.gear,broken:[...s.broken],won:s.won,selected:s.selected,site:s.site,arrival:s.arrival,seen:[...s.seen],open:[...s.open],lamps:s.lamps,passages:[...s.passages],harvest:[...s.harvest],gold:s.gold,pudding:s.pudding,guard:s.guard,edge:s.edge,tonic:s.tonic,hp:s.hp,journey:s.journey,bestiary:Array.from(s.bestiary,([key,r])=>[key,{...r,origin:{...r.origin},drop:r.drop?{...r.drop}:null}])};
}
export function game(raw){
 const valid=raw?.version===1 && bound(raw.gear,LIMIT) && Array.isArray(raw.broken)&&raw.broken.length===LIMIT;
 const gear=valid?raw.gear:0,broken=Array.from({length:LIMIT},(_,i)=>!!(valid&&i<gear&&raw.broken[i]===true));
 const s={gear,broken,won:!!(valid&&broken.every(Boolean)&&raw.won),selected:valid&&bound(raw.selected,gear)?raw.selected:gear,
  site:valid&&ROADS.has(raw.site)?raw.site:TOWN,arrival:valid&&Object.hasOwn(DIRECTIONS,raw.arrival)?raw.arrival:null,
  bestiary:restoreEncounters(valid?raw.bestiary:null),journey:valid&&Number.isSafeInteger(raw.journey)&&raw.journey>=0?raw.journey:0,
  guard:valid&&raw.guard===true,edge:valid&&raw.edge===true,tonic:valid&&raw.tonic===true,
  harvest:new Map(),gold:valid&&Number.isSafeInteger(raw.gold)&&raw.gold>=0?raw.gold:0,pudding:!!(valid&&raw.pudding===true),
  seen:new Set(valid&&Array.isArray(raw.seen)?raw.seen.filter(id=>ROADS.has(id)):[]),
  passages:new Set(valid&&Array.isArray(raw.passages)?raw.passages.filter(id=>CROSSINGS[id]):[]),
  open:Array.from({length:LIMIT},(_,i)=>broken[i]||!!(valid&&Array.isArray(raw.open)&&raw.open[i]===true)),
  lamps:valid&&bound(raw.lamps,3)?raw.lamps:0,hp:valid&&bound(raw.hp,5)&&raw.hp>0?raw.hp:5,hurt:0,clock:0,face:valid&&Object.hasOwn(DIRECTIONS,raw.face)?raw.face:'down',notice:0,revision:0,swing:0,cool:0,fx:null};
 if(valid&&Array.isArray(raw.harvest))for(const row of raw.harvest){
  if(!Array.isArray(row)||typeof row[0]!=='string'||!['drop','picked'].includes(row[1]))continue;
  const [id,x,y]=row[0].split('/');
  if(ROADS.has(id)&&bound(Number(x),WIDTH-1)&&bound(Number(y),HEIGHT-1))s.harvest.set(row[0],row[1]);
 }
 const r=valid&&bound(raw.r,LIMIT-1)?raw.r:0,l=valid&&bound(raw.l,2)?raw.l:0;
 const house=valid&&Object.hasOwn(BUILDINGS,raw.building)&&BUILDINGS[raw.building].site===s.site;
 s.building=house?raw.building:null;
 const place=house&&raw.place==='interior'?'interior':valid&&raw.place==='dungeon'&&(r<=gear||l===0)?'dungeon':valid&&raw.place==='arena'&&broken.every(Boolean)&&!s.won?'arena':'village';
 // Old dungeon checkpoints already represent a discovery on this save slot.
 if(place==='dungeon'){s.site=SHRINES[r];s.open[r]=true;s.seen.add(s.site);}
 if(place==='arena'){s.site=ROOT;s.seen.add(ROOT);}
 s.seen.add(TOWN);
 if(place==='village'&&s.site===TOWN&&!raw?.arrival)s.arrival=null;
 travel(s,place,r,l,valid&&raw.entry==='end'?'end':'start');
 return s;
}
export function travel(s,place,r=s.r,l=s.l,entry='start'){
 s.reactions=new Map();s.cues=[];
 s.place=place;s.r=r;s.l=l;s.entry=entry;s.map=place==='interior'?roomInterior(s.building):place==='dungeon'?room(r,l):place==='arena'?arena():roadMap(s.site,trailRecords(s.bestiary,s.site));
 s.p={...(entry==='end'&&s.map.end?s.map.end:s.map.start)};if(place==='village'){
  s.seen.add(s.site);
  if(s.passages.has(s.site)&&s.map.gates.length){
   const gate=s.map.gates[0];gate.open=true;
   if(gate.kind===3)gate.block={...gate.plate};
   if(gate.kind===4)gate.lit.fill(true);
  }
  const threshold=s.map.doors.find(o=>o.building===s.building);
  if(threshold)s.p={...threshold.apron};
  else if(s.arrival&&s.map.site.edges[s.arrival])s.p=shift(border(s.map.site,s.arrival),...DIRECTIONS[REVERSE[s.arrival]]);
 }
 if(place==='dungeon'&&l===2&&entry==='end')s.p=shift(s.map.end,0,1);
 s.from={...s.p};s.moved=-4;s.pickup=null;s.greeting=-4;
 s.fx=null;s.swing=0;s.strike=null;s.wardTime=0;enterEncounter(s,solid);
 s.boss=place==='arena'?{p:point(12,5),hp:4,phase:'aim',time:1.2,dx:0,dy:1,hit:false,spikes:[]}:null;
 s.revision++;
 if(place==='village'){
  const secret=s.map.region;
  const text=s.site===TOWN?(s.won?'에르핀이 버터 몫의 푸딩을 남겨 두었다.':s.broken.some(Boolean)?objective(s):'에르핀　“버터, 서쪽 다리로 가 봐! 폭포 안에서 왕관이 울고 있어.”'):
    s.map.secret?(s.open[secret]?REGIONS[secret].name+'으로 내려가는 입구가 열려 있다.':TRACKS[secret].arrival):CROSSINGS[s.site]?CROSSINGS[s.site][2]:FIELD_NOTES[s.site]?FIELD_NOTES[s.site]:s.site===ROOT?'뿌리가 감싸 쥔 문틈으로 붉은 빛이 샌다.':directions(s);
  tag(s,text);
 }else if(place==='interior')tag(s,BUILDINGS[s.building].name);
 else tag(s,place==='arena'?'우로스가 고개를 낮춘다. 붉은 길 밖으로 피하자.':l===0?REGIONS[r].name+' 안뜰. '+GEAR[r][1]:l===1?'금빛 도구함을 찾아 열자.':REGIONS[r].note);
}
export function directions(s){
 return s.map.exits.map(e=>({left:'←',right:'→',up:'↑',down:'↓'}[e.face]+' '+ROADS.get(e.to).name)).join('　');
}
function overworld(s,id,arrival=null){
 if(s.site!==id)s.journey++;
 s.building=null;s.site=id;s.arrival=arrival;travel(s,'village');
}
export function home(s){
 overworld(s,TOWN);s.hp=5;s.face='down';
 tag(s,s.won?'버터가 세계수 교단으로 돌아왔다.':s.broken.every(Boolean)?'북쪽 뿌리 계단 너머에서 떨림이 전해진다.':'세계수 교단에서 체력을 채웠다.');
}
function enterBuilding(s,id){
 s.building=id;s.arrival=null;travel(s,'interior');s.face='up';
}
function exitBuilding(s){
 travel(s,'village');s.face='down';tag(s,s.map.site.name);
}
function leaveTrail(s,exit){
 if(exit.need===7&&!s.broken.every(Boolean))return tag(s,'세계수 뿌리가 길을 틀어막았다. 남은 보물 '+(LIMIT-count(s))+'개.');
 if(exit.need>0&&exit.need<7&&s.gear<exit.need)return tag(s,'샛길이 끊어졌다. '+GEAR[exit.need][0]+'이 있으면 이쪽으로 건널 수 있겠다.');
 overworld(s,exit.to,REVERSE[exit.face]);
}
function toolCue(s,id,to,connected=true){
 s.fx=cue(s,'tool',{kind:id,from:s.p,to,face:s.face,connected});
}
function uncover(s,id){
 const lock=s.map.secret;
 if(!lock||s.open[s.map.region]||s.map.region!==id)return false;
 const i=lock.marks.findIndex(p=>id===1||id===2?inFront(s,p,id===1?5:4):same(ahead(s),p));
 if(i<0)return false;
 if(id!==4||!(s.lamps&(1<<i))){react(s,lock.marks[i],s.p);if(id)toolCue(s,id,lock.marks[i]);}
 if(id===4){s.lamps|=(1<<i);s.revision++;if(s.lamps!==3)return tag(s,'첫 등표에 불이 붙었다. 안개 너머 맞은편에도 등표가 있다.');}
 react(s,lock,s.p);s.open[id]=true;s.revision++;
 return tag(s,TRACKS[id].opened);
}
function opened(s,g){
 g.open=true;react(s,g);
 if(s.place==='village'){s.passages.add(s.site);s.revision++;}
}
function gateAt(s,p){return s.map.gates.find(g=>same(g.p,p));}
function tuftAt(s,p){return s.map.grass?.get(p.y*WIDTH+p.x);}
function land(s,p,at){
 relocate(s,p,at);
 let amount=0;
 const tuft=tuftAt(s,p);
 if(tuft&&s.harvest.get(tuft.id)==='drop'){s.harvest.set(tuft.id,'picked');amount++;}
 for(const r of s.encounters)if(r.drop&&same(r.drop,p)){amount+=r.reward;r.drop=null;r.clearedAt=s.journey;}
 if(amount){s.gold+=amount;s.revision++;s.pickup=cue(s,'coin',{at:p,amount});}
}
export function solid(s,p){
 if(s.enemies.some(e=>e.field&&same(e.p,p)))return true;
 if(!field(s,p)||field(s,p)==='#'||s.map.fixtures?.some(q=>same(q,p)))return true;
 const tuft=tuftAt(s,p);if(tuft&&!s.harvest.has(tuft.id))return true;
 for(const g of s.map.gates){
  if(same(g.p,p)&&!g.open&&!g.turns)return true;
  if(g.kind===3&&same(g.block,p))return true;
  if(g.kind===4&&g.fires.some(f=>same(f,p)))return true;
  if(g.kind===1&&!g.open&&same(g.target,p))return true;
 }
 return false;
}
export function actorPosition(actor,clock,duration){
 if(!actor.from)return actor.p;
 const u=Math.max(0,Math.min(1,(clock-actor.moved)/duration));
 return {x:actor.from.x+(actor.p.x-actor.from.x)*u,y:actor.from.y+(actor.p.y-actor.from.y)*u};
}
function relocate(actor,p,at=actor.clock){
 actor.from=actor.p;actor.p={...p};actor.moved=at;
}
export function move(s,face,at=s.clock){
 if(!DIRECTIONS[face])return;
 s.face=face;
 const p=ahead(s);
 if(s.place==='village'&&face==='up'){
  const threshold=s.map.doors.find(o=>same(o.door,p));
  if(threshold){enterBuilding(s,threshold.building);return;}
  if(s.map.secret&&s.open[s.map.region]&&same(p,s.map.secret.mouth)){travel(s,'dungeon',s.map.region,0);return;}
 }
 if(s.place==='interior'&&face==='down'&&same(p,s.map.door)){exitBuilding(s);return;}
 if(solid(s,p)){
  const gate=gateAt(s,p);if(gate)tag(s,GEAR[gate.kind][0]+' · '+GEAR[gate.kind][1]);
  return;
 }
 if(s.place==='village'){
  const exit=s.map.exits.find(e=>same(p,e)&&face===e.face);
  if(exit){leaveTrail(s,exit);return;}
 }
 if(s.place==='village'&&s.building){s.building=null;s.revision++;}
 const surface=s.map.terrain?.[s.p.y]?.[s.p.x];
 if((p.x+p.y)%2===0&&['grass','path','steps','railpath'].includes(surface))cue(s,'step',{at:s.p,face,surface,t:at});
 land(s,p,at);
 for(const g of s.map.gates)if(g.turns>0&&!same(g.p,p)&&--g.turns===0)react(s,g);
}
export function equip(s,n){
 if(!bound(n,s.gear))return false;
 s.selected=n;s.revision++;return tag(s,GEAR[n][0]+' · '+GEAR[n][1]);
}
function inFront(s,p,range,gate){
 const [dx,dy]=DIRECTIONS[s.face],d=dist(s.p,p);
 if(!d||d>range||!same(shift(s.p,dx,dy,d),p))return false;
 for(let i=1;i<d;i++){
  const at=shift(s.p,dx,dy,i);
  if(field(s,at)==='#'||(solid(s,at)&&!(gate&&same(at,gate.p))))return false;
 }
 return true;
}
function harm(s){
 if(s.hurt>0)return;
 s.hurt=1.2;s.revision++;
 if(s.guard){cue(s,'shield',{at:s.p});s.guard=false;tag(s,'설탕 방패가 깨지며 공격을 막았다.');return;}
 cue(s,'hurt',{at:s.p});s.hp--;
 if(!s.hp){
  s.hp=5;travel(s,s.place,s.r,s.l);s.hurt=1.5;tag(s,'버터가 방 입구에서 일어났다. 획득한 도구와 부순 보물은 남아 있다.');
 }
}
export function sword(s){
 if(s.cool>0)return;
 const p=ahead(s),strike=cue(s,'sword',{kind:'air',at:p,face:s.face});
 s.strike=strike;s.cool=.24;s.swing=.23;
 const tuft=tuftAt(s,p);
 if(tuft&&!s.harvest.has(tuft.id)){react(s,tuft);s.harvest.set(tuft.id,'drop');s.revision++;strike.kind='grass';return strike;}
 if(uncover(s,0)){strike.kind='thorn';return strike;}
 const g=gateAt(s,p);
 if(g?.kind===0&&!g.open){opened(s,g);tag(s,'가시가 잘렸다. 길이 열렸다.');strike.kind='thorn';return strike;}
 if(s.place==='dungeon'&&s.l===2&&s.gear>s.r&&same(s.map.end,p)&&!s.broken[s.r]){
  react(s,s.map.end);s.broken[s.r]=true;s.revision++;s.hp=5;strike.kind='relic';
  tag(s,'「'+REGIONS[s.r].relic+'」 파괴. 빈 제단을 조사하면 마을로 돌아간다.');return strike;
 }
 const foe=s.enemies.find(e=>same(e.p,p)||same(e.p,s.p));
 if(foe){
  strike.kind='body';strike.at={...foe.p};
  damageEnemy(s,foe,s.edge?2:1,true);
 }
 const b=s.boss;
 if(b&&(same(p,b.p)||same(s.p,b.p))){
  strike.at={...b.p};
  if(b.phase==='stun'&&!b.hit){
   strike.kind='boss';b.hit=true;b.hitAt=s.clock;b.knock=DIRECTIONS[s.face];b.hp--;tag(s,'가지검이 우로스에게 닿았다!');
   if(!b.hp){s.won=true;home(s);tag(s,'우로스 격파! 엘드르를 옥죄던 마지막 뿌리가 풀렸다.');}
  }else{
   strike.kind='armor';
   if(b.phase!=='stun')tag(s,'아직 빈틈이 없다. 우로스의 돌진을 피하자.');
  }
 }
 return strike;
}
export function tool(s){
 const id=s.selected;if(!id)return sword(s);if(uncover(s,id))return;
 const p=ahead(s);
 for(const g of s.map.gates){
  if(g.kind!==id||g.open)continue;
  if(id===1&&inFront(s,g.target,6,g)){
   opened(s,g);toolCue(s,id,g.target);return tag(s,'씨앗이 꽃을 열었다. 물 위로 잎이 펼쳐진다.');
  }
  if((id===2||id===5)&&inFront(s,g.p,id===2?4:1,g)){
   const [dx,dy]=DIRECTIONS[s.face];if(dx*g.dx+dy*g.dy===0)continue;
   const to=shift(g.p,dx,dy);if(solid(s,to))continue;
   react(s,g,s.p);
   const bank=(s.p.x-g.p.x)*g.dx+(s.p.y-g.p.y)*g.dy;
   toolCue(s,id,id===2?g.anchors[bank>0?0:1]:to);land(s,to);
   return tag(s,id===2?'갈고리가 고리에 걸렸다!':'잎배가 맞은편 나루에 닿았다.');
  }
  if(id===3&&same(p,g.block)){
   const to=shift(p,...DIRECTIONS[s.face]);if(solid(s,to))return tag(s,'돌이 걸렸다. 옆으로 돌아가 보자.');
   toolCue(s,id,to);react(s,g.plate,g.block);g.block=to;land(s,p);if(same(g.block,g.plate))opened(s,g);
   return tag(s,g.open?'추판이 내려가며 빗장이 풀렸다.':'밀돌이 한 칸 움직였다.');
  }
  if(id===4){
   const i=g.fires.findIndex((f,i)=>!g.lit[i]&&same(f,p));
   if(i>=0){toolCue(s,id,g.fires[i]);react(s,g.fires[i]);g.lit[i]=true;if(g.lit.every(Boolean))opened(s,g);return tag(s,g.open?'두 불이 만났다. 뿌리문이 열린다.':'첫 불이 붙었다. 남은 화로에도 불을 옮기자.');}
  }
  if(id===6&&dist(s.p,g.p)<=3){toolCue(s,id,g.resonator);react(s,g);g.turns=6;return tag(s,'수정이 울린다. 여섯 걸음 안에 건너자.');}
 }
 if(id===6&&s.boss?.phase==='warn'&&dist(s.p,s.boss.p)<=3){
  toolCue(s,id,s.boss.p);s.boss.phase='stun';s.boss.hit=false;s.boss.time=1.65;s.boss.spikes=[];s.boss.wallAt=null;return tag(s,'종소리에 우로스의 활이 내려앉았다. 지금 베자!');
 }
 if(id===1){
  for(const actor of [...s.enemies,s.boss])if(actor && inFront(s,actor.p,6)){
   toolCue(s,id,actor.p,actor!==s.boss);
   if(actor!==s.boss)damageEnemy(s,actor,1,false);return;
  }
 }
 // An untargeted use gives a short casting gesture. Only successful uses
 // show a latch, ignition, or impact at a device.
 let end=s.p;
 const reach=id===1?6:id===2?3:1;
 for(let n=1;n<=reach;n++){
  const next=shift(s.p,...DIRECTIONS[s.face],n);
  if(solid(s,next))break;
  end=next;
 }
 toolCue(s,id,end,false);
 return tag(s,GEAR[id][1]);
}
export function nearby(s){
 const near=p=>p&&dist(s.p,p)<=1;
 if(s.place==='interior'){
  if(same(s.p,s.map.start)&&s.face==='down')return {kind:'outside',label:'밖으로'};
  const nearItems=s.map.furnishings.filter(o=>{
   const closestX=Math.max(o.left,Math.min(s.p.x,o.left+o.width-1));
   return near(point(closestX,o.y));
  });
  const front=ahead(s);
  const item=nearItems.find(o=>o.y===front.y&&front.x>=o.left&&front.x<o.left+o.width)??nearItems[0];
  return item?{kind:'service',item,label:item.label}:null;
 }
 if(s.place==='village'){
  const options=[];
  const add=(p,kind,label,data={})=>{if(near(p))options.push({p,kind,label,...data});};
  const threshold=s.map.doors.find(o=>same(o.apron,s.p));
  if(threshold)add(threshold.door,'house',BUILDINGS[threshold.building].name+' 들어가기',{id:threshold.building});
  if(s.site===ROOT)add(HEART,'heart','심장문 · '+count(s)+'/6');
  if(s.site===TOWN){
   add(ERPIN,'erpin','에르핀과 이야기');
   add(MAIL,'mail','우편함 · 곁이야기');
  }
  if(s.map.secret){
   const {mouth,marks}=s.map.secret,i=s.map.region;
   if(s.open[i])add(mouth,'region',REGIONS[i].name+' 입구',{i});
   else add(mouth,'trace','흔적 살피기',{i});
   for(const p of marks)add(p,'trace','흔적 살피기',{i});
  }
  add(s.map.camp,'rest','여행자 쉼터');
  add(s.map.sign,'sign','이정표 읽기');
  for(const o of s.map.landmarks){
   if(!HANDLING[o.type])continue;
   const x=Math.max(o.x,Math.min(o.x+o.w-1,s.p.x));
   add(point(x,o.y),'landmark',HANDLING[o.type][0],{object:o});
  }
  return options.find(o=>same(o.p,ahead(s)))??options[0]??null;
 }
 if(s.place==='dungeon'){
  if(near(s.map.chest)&&s.gear<=s.r)return {kind:'chest',label:GEAR[s.r+1][0]+' 도구함'};
  if(near(s.map.end))return {kind:s.l===2?'relic':'next',label:s.l===2?s.broken[s.r]?'빈 제단 · 마을 귀환':REGIONS[s.r].relic+' · 검으로 파괴':s.l===0?REGIONS[s.r].works:REGIONS[s.r].vault};
  if(near(s.map.start))return {kind:'back',label:s.l===0?'바깥 들길로':'앞 구역으로'};
 }
 return null;
}
export function interact(s){
 const o=nearby(s);if(!o)return;
 if(o.kind==='house'){enterBuilding(s,o.id);return o.kind;}
 if(o.kind==='outside'){exitBuilding(s);return o.kind;}
 if(o.kind==='service'){
  const action=o.item.action;
  if(action==='mail')return 'mail';
  if(action==='buy'){s.greeting=s.clock;return 'shop';}
  if(action==='detail')return tag(s,s.map.building.detail);
  if(action==='sleep'){if(s.hp<5)cue(s,'heal',{at:s.p});s.hp=5;s.revision++;return tag(s,'손님방에서 한숨 잤다. 버터의 체력이 모두 찼다.');}
  if(action==='rest'){if(s.hp<5)cue(s,'heal',{at:s.p});s.hp=5;s.revision++;return tag(s,'따끈한 푸딩을 먹었다. 버터의 체력이 모두 찼다.');}
  if(action==='talk'){s.greeting=s.clock;tag(s,s.map.building.keeper+'　“'+s.map.building.line+'”');return s.map.building.shop?'shop':true;}
  if(action==='journal'){tag(s,'수양록의 다음 장 · '+objective(s));return 'journal';}
  return tag(s,s.map.building.note);
 }
 if(o.kind==='erpin'){
  s.greeting=s.clock;
  const next=s.broken.indexOf(false);
  return tag(s,s.won?'에르핀　“네 푸딩에는 손 거의 안 댔어. 진짜야!”':next===-1?'에르핀　“버터! 북쪽 뿌리 계단이 들렸어. 저 아래서 뭔가 움직여!”':next===0?'에르핀　“서쪽 다리 건너 과수원 알지? 거기서 북쪽으로 가 봐. 네르가 본 왕관이 그 폭포 안에 있대.”':'에르핀　“'+REGIONS[next].name+' 쪽에서 뿌리가 또 움직였어. 이번엔 내가 마을을 지킬게.”');
 }
 if(o.kind==='landmark'){react(s,o.object);return tag(s,HANDLING[o.object.type][1]);}
 if(o.kind==='rest'){if(s.hp<5)cue(s,'heal',{at:s.p});s.hp=5;s.revision++;return tag(s,CAMP[s.site]);}
 if(o.kind==='trace')return tag(s,TRACKS[o.i].clue);
 if(o.kind==='sign')return tag(s,[directions(s),FIELD_NOTES[s.site]].filter(Boolean).join('　'));
 if(o.kind==='region')travel(s,'dungeon',o.i,0);
 if(o.kind==='heart'){
  if(s.won)return tag(s,'우로스의 의지가 사라졌다. 마을은 평온하다.');
  if(!s.broken.every(Boolean))return tag(s,'여섯 보물이 우로스를 지키고 있다. 남은 보물 '+(LIMIT-count(s))+'개.');
  travel(s,'arena');
 }
 if(o.kind==='next')travel(s,'dungeon',s.r,s.l+1);
 if(o.kind==='back'){if(s.l)travel(s,'dungeon',s.r,s.l-1,'end');else{
  overworld(s,SHRINES[s.r]);s.p=shift(s.map.secret.mouth,0,1);s.from={...s.p};
 }}
 if(o.kind==='chest'){cue(s,'chest',{at:s.map.chest});react(s,s.map.chest);s.gear=s.r+1;equip(s,s.gear);s.hp=5;return tag(s,GEAR[s.gear][0]+' 획득! '+GEAR[s.gear][1]);}
 if(o.kind==='relic'){
  if(s.broken[s.r])home(s);else tag(s,'보물을 바라보고 가지검을 휘두르자.');
 }
 return o.kind;
}
// Each relic leaks a different shape of curse across its pedestal room. The runes
// warn for a full beat before they deal damage, and go quiet when the relic breaks.
export function ward(s){
 if(s.place!=='dungeon'||s.l!==2||s.broken[s.r])return null;
 const at=s.map.end,beat=Math.floor(s.wardTime/3.2)%4,phase=s.wardTime%3.2;
 if(phase<1.35||phase>2.85)return null;
 const rows=[
  [[-1,-1],[1,-1],[-1,1],[1,1]],
  [[-2,0],[-1,0],[0,0],[1,0],[2,0]],
  [[0,-2],[0,-1],[0,0],[0,1],[0,2]],
  [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0]],
  [[-2,-1],[-1,-1],[0,0],[1,1],[2,1]],
  [[0,-2],[1,-1],[2,0],[1,1],[0,2],[-1,1],[-2,0],[-1,-1]]
 ][s.r];
 const cells=rows.map(([x,y])=>beat%2?shift(at,y,-x):shift(at,x,y));
 return {cells,active:phase>=2.45};
}
export function tick(s,dt){
 dt=Math.min(.12,Math.max(0,dt));s.clock+=dt;s.hurt=Math.max(0,s.hurt-dt);s.cool=Math.max(0,s.cool-dt);s.swing=Math.max(0,s.swing-dt);
 while(s.cues.length&&s.clock-s.cues[0].t>1.2)s.cues.shift();
 s.wardTime+=dt;
 const w=ward(s);if(w?.active&&w.cells.some(p=>same(p,s.p)))harm(s);
 while(s.fallen.length&&s.clock-s.fallen[0].fellAt>=.55)s.fallen.shift();
 const active=s.enemies;
 for(const e of active){
  if(active!==s.enemies)break; // A lethal hit can reload the map during this beat.
  if(e.field){fieldBeat(s,e,dt,solid,relocate,harm);continue;}
  e.next-=dt;
  if(e.next<=.28){
   let dir=e.dir,dest=shift(e.p,dir,0);
   if(dist(dest,e.home)>2||solid(s,dest)){dir=-dir;dest=shift(e.p,dir,0);}
   if(same(dest,s.p)&&!solid(s,dest))e.aim=dir;
   if(e.next<=0){
    e.next=.6;e.dir=dir;
    if(!solid(s,dest)){
     e.face=dir<0?'left':'right';
     if(e.aim===dir)releaseFoeAttack(s,e,e.p,dest);
     relocate(e,dest,s.clock);
    }
    e.aim=0;
   }
  }
  if(same(e.p,s.p)){
   if(!s.hurt&&e.struckAt!==s.clock)releaseFoeAttack(s,e,e.p,e.p);
   harm(s);
  }
 }
 const b=s.boss;if(!b)return;
 b.time-=dt;
 if(b.phase==='charge'&&same(b.p,s.p))harm(s);
 if(b.time>0)return;
 if(b.phase==='aim'){
  const dx=s.p.x-b.p.x,dy=s.p.y-b.p.y;
  b.dx=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0;b.dy=b.dx?0:Math.sign(dy)||1;
  b.phase='warn';b.time=.85;b.spikes=b.hp<=2?[{...s.p},shift(s.p,1,0),shift(s.p,-1,0)]:[];
 }else if(b.phase==='warn'){
  if(b.spikes.length)cue(s,'spikes',{cells:b.spikes});
  if(b.spikes.some(p=>same(p,s.p)))harm(s);
  b.phase='charge';b.chargeFrom=b.p;b.time=.08;b.spikes=[];
 }else if(b.phase==='charge'){
  const p=shift(b.p,b.dx,b.dy);
  if(solid(s,p)){b.phase='stun';b.hit=false;b.time=2.6;b.wallAt=s.clock;tag(s,'우로스가 벽에 부딪혀 자세가 무너졌다. 지금 베자!');}
  else {relocate(b,p,s.clock);b.time=.075;if(same(p,s.p))harm(s);}
 }else{b.phase='aim';b.time=.7;}
}
export const GOODS={
 pudding:{name:'포장 푸딩',price:3,effect:'먹으면 체력이 두 칸 찬다.'},
 guard:{name:'설탕 방패과자',price:5,effect:'구입하면 다음 공격을 한 번 막고 부서진다.'},
 tonic:{name:'농축 회복약',price:6,effect:'마시면 체력이 모두 찬다.'},
 edge:{name:'황옥 숫돌',price:12,effect:'가지검을 벼려 일반 적에게 주는 피해가 1 늘어난다.'}
};
export function purchase(s,id){
 const item=GOODS[id],action=nearby(s)?.item?.action;
 if(s.place!=='interior'||!s.map.building.shop?.includes(id)||!['talk','buy'].includes(action))return false;
 if(s[id]||s.gold<item.price)return false;
 s.gold-=item.price;s[id]=true;s.revision++;return true;
}
export function drinkTonic(s){
 if(!s.tonic||s.hp>=5)return false;
 cue(s,'heal',{at:s.p});s.tonic=false;s.hp=5;s.revision++;return tag(s,'회복약을 마시자 체력이 모두 찼다.');
}
export function eatPudding(s){
 if(!s.pudding||s.hp>=5)return false;
 cue(s,'heal',{at:s.p});s.hp=Math.min(5,s.hp+2);s.pudding=false;s.revision++;return tag(s,'챙겨 온 푸딩을 먹었다.');
}
export function objective(s){
 if(s.won)return '우로스 격파 · 세계수 교단으로 귀환';
 if(s.place==='arena')return '돌진을 피하고 우로스가 휘청일 때 가지검으로 베자';
 if(s.place==='dungeon')return s.l===0?'안뜰을 건너 '+REGIONS[s.r].works+'에 들어가자':s.l===1?s.gear<=s.r?'도구함을 열어 '+GEAR[s.r+1][0]+' 얻기':'성소로 가는 계단 찾기':s.broken[s.r]?'빈 제단을 조사해 마을로':'가지검으로 '+REGIONS[s.r].relic+' 파괴';
 const n=s.broken.indexOf(false);return n===-1?'북쪽 뿌리 계단을 넘어 세계수 심장부로':s.map.secret&&s.map.region===n?(s.open[n]?REGIONS[n].name+'의 열린 입구 찾기':ROADS.get(s.site).name+'에서 보물의 흔적 찾기'):BEARINGS[n];
}
