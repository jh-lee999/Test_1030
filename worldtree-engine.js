import {REGIONS,GEAR,DIRECTIONS,GATES,HEART,MAIL,ERPIN,point,same,dist,shift,room,village,arena} from './worldtree-world.js';
export const SAVE='butter-six-relics-v1';
const LIMIT=REGIONS.length;
const bound=(n,hi)=>Number.isInteger(n)&&n>=0&&n<=hi;
const count=s=>s.broken.filter(Boolean).length;
const field=(s,p)=>s.map.tiles[p.y]?.[p.x];
const ahead=s=>shift(s.p,...DIRECTIONS[s.face]);
const tag=(s,msg)=>{s.message=msg;s.notice++;return true;};
export function progress(s){
 return {version:1,place:s.place,r:s.r,l:s.l,entry:s.entry,gear:s.gear,broken:[...s.broken],won:s.won,selected:s.selected};
}
export function game(raw){
 const valid=raw?.version===1 && bound(raw.gear,LIMIT) && Array.isArray(raw.broken)&&raw.broken.length===LIMIT;
 const gear=valid?raw.gear:0,broken=Array.from({length:LIMIT},(_,i)=>!!(valid&&i<gear&&raw.broken[i]===true));
 const s={gear,broken,won:!!(valid&&broken.every(Boolean)&&raw.won),selected:valid&&bound(raw.selected,gear)?raw.selected:gear,
  hp:5,hurt:0,clock:0,face:'left',flip:false,notice:0,revision:0,swing:0,cool:0,fx:null};
 const r=valid&&bound(raw.r,LIMIT-1)?raw.r:0,l=valid&&bound(raw.l,2)?raw.l:0;
 const place=valid&&raw.place==='dungeon'&&(r<=gear||l===0)?'dungeon':valid&&raw.place==='arena'&&broken.every(Boolean)&&!s.won?'arena':'village';
 travel(s,place,r,l,valid&&raw.entry==='end'?'end':'start');
 return s;
}
export function travel(s,place,r=s.r,l=s.l,entry='start'){
 s.place=place;s.r=r;s.l=l;s.entry=entry;s.map=place==='dungeon'?room(r,l):place==='arena'?arena():village();
 s.p={...(entry==='end'&&s.map.end?s.map.end:s.map.start)};s.from={...s.p};s.moved=-4;
 s.fx=null;s.swing=0;s.wardTime=0;s.enemy=s.map.watch?{p:{...s.map.watch},home:{...s.map.watch},hp:2,next:1,dir:1}:null;
 s.boss=place==='arena'?{p:point(12,5),hp:4,phase:'aim',time:1.2,dx:0,dy:1,hit:false,spikes:[]}:null;
 s.revision++;tag(s,place==='village'?(s.won?'식탁이 돌아왔다. 에르핀이 버터 몫의 푸딩을 남겨 두었다.':s.broken.some(Boolean)?objective(s):'서쪽 ① 새순 묘포 간판 앞으로 가서 조사(E)하자.'):
 place==='arena'?'우로스가 고개를 낮춘다. 붉은 길 밖으로 피하자.':l===0?REGIONS[r].name+' 바깥길. '+GEAR[r][1]:l===1?'금빛 도구함을 찾아 열자.':REGIONS[r].note);
}
export function home(s){
 const r=s.r;travel(s,'village');s.p=shift(GATES[r],0,1);s.from=s.p;s.hp=5;s.face='down';
 tag(s,s.broken.every(Boolean)?'여섯 불빛이 꺼졌다. 마을 북쪽 심장문이 열렸다.':'마을 우물에서 체력을 채웠다.');
}
function gateAt(s,p){return s.map.gates.find(g=>same(g.p,p));}
function solid(s,p){
 if(!field(s,p)||field(s,p)==='#')return true;
 if(s.place==='dungeon'&&s.l===2&&!s.broken[s.r]&&same(s.map.end,p))return true;
 const g=gateAt(s,p);
 if(g&&!g.open&&!g.turns)return true;
 return s.map.gates.some(g=>g.kind===3&&!g.open&&same(g.block,p));
}
function relocate(s,p){
 s.from={...s.p};s.p={...p};s.moved=s.clock;
}
export function move(s,face){
 if(!DIRECTIONS[face])return;
 s.face=face;if(face==='left'||face==='right')s.flip=face==='right';
 const p=ahead(s);
 if(solid(s,p)){
  const gate=gateAt(s,p);if(gate)tag(s,GEAR[gate.kind][0]+' · '+GEAR[gate.kind][1]);
  return;
 }
 relocate(s,p);
 for(const g of s.map.gates)if(g.turns>0&&!same(g.p,p))g.turns--;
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
 s.hp--;s.hurt=1.2;
 if(!s.hp){
  s.hp=5;travel(s,s.place,s.r,s.l);s.hurt=1.5;tag(s,'버터가 방 입구에서 일어났다. 획득한 도구와 부순 보물은 남아 있다.');
 }
}
export function sword(s){
 if(s.cool>0)return;
 s.cool=.24;s.swing=.23;const p=ahead(s);
 const g=gateAt(s,p);
 if(g?.kind===0&&!g.open){g.open=true;return tag(s,'가시가 잘렸다. 길이 열렸다.');}
 if(s.place==='dungeon'&&s.l===2&&s.gear>s.r&&same(s.map.end,p)&&!s.broken[s.r]){
  s.broken[s.r]=true;s.revision++;s.hp=5;
  return tag(s,'「'+REGIONS[s.r].relic+'」 파괴. 빈 제단을 조사하면 마을로 돌아간다.');
 }
 if(s.enemy&&(same(s.enemy.p,p)||same(s.enemy.p,s.p))){
  if(--s.enemy.hp<=0){s.enemy=null;s.hp=Math.min(5,s.hp+1);tag(s,'경비병이 물러갔다. 하트 하나 회복.');}
 }
 const b=s.boss;
 if(b && (same(p,b.p)||same(s.p,b.p))){
  if(b.phase!=='stun')return tag(s,'우로스의 비늘이 검을 튕겼다. 돌진을 피하자.');
  if(!b.hit){b.hit=true;b.hp--;tag(s,'드러난 눈에 검이 닿았다!');if(!b.hp){s.won=true;home(s);tag(s,'우로스 격파! 꺼져 가던 마을의 불이 다시 켜졌다.');}}
 }
}
export function tool(s){
 const id=s.selected;if(!id)return sword(s);
 const p=ahead(s);
 for(const g of s.map.gates){
  if(g.kind!==id||g.open)continue;
  if(id===1&&inFront(s,g.target,6,g)){
   g.open=true;s.fx={from:{...s.p},to:g.target,t:s.clock,kind:id};return tag(s,'씨앗이 꽃을 열었다. 물 위로 잎이 펼쳐진다.');
  }
  if((id===2||id===5)&&inFront(s,g.p,id===2?4:1,g)){
   const [dx,dy]=DIRECTIONS[s.face];if(dx*g.dx+dy*g.dy===0)continue;
   const to=shift(g.p,dx,dy);if(solid(s,to))continue;
   s.fx={from:{...s.p},to,t:s.clock,kind:id};relocate(s,to);
   return tag(s,id===2?'갈고리가 고리에 걸렸다!':'잎배가 맞은편 나루에 닿았다.');
  }
  if(id===3&&same(p,g.block)){
   const to=shift(p,...DIRECTIONS[s.face]);if(solid(s,to))return tag(s,'돌이 걸렸다. 옆으로 돌아가 보자.');
   g.block=to;relocate(s,p);g.open=same(g.block,g.plate);
   return tag(s,g.open?'추판이 내려가며 빗장이 풀렸다.':'밀돌이 한 칸 움직였다.');
  }
  if(id===4){
   const i=g.fires.findIndex((f,i)=>!g.lit[i]&& (same(f,p)||same(f,s.p)));
   if(i>=0){g.lit[i]=true;g.open=g.lit.every(Boolean);return tag(s,g.open?'두 불이 만났다. 뿌리문이 열린다.':'첫 불이 붙었다. 남은 화로에도 불을 옮기자.');}
  }
  if(id===6&&dist(s.p,g.p)<=3){g.turns=6;return tag(s,'수정이 울린다. 여섯 걸음 안에 건너자.');}
 }
 if(id===6&&s.boss?.phase==='warn'&&dist(s.p,s.boss.p)<=3){
  s.boss.phase='stun';s.boss.hit=false;s.boss.time=1.65;s.boss.spikes=[];return tag(s,'종소리가 우로스의 돌진을 끊었다. 눈이 드러났다!');
 }
 if(id===1){
  for(const actor of [s.enemy,s.boss])if(actor && inFront(s,actor.p,6)){
   s.fx={from:{...s.p},to:actor.p,t:s.clock,kind:id};
   if(actor===s.enemy){if(--actor.hp<=0)s.enemy=null;}return;
  }
 }
 return tag(s,GEAR[id][1]);
}
export function nearby(s){
 const near=p=>p&&dist(s.p,p)<=1;
 if(s.place==='village'){
  if(near(HEART))return {kind:'heart',label:'심장문 · '+count(s)+'/6'};
  if(near(ERPIN))return {kind:'erpin',label:'에르핀과 이야기'};
  if(near(MAIL))return {kind:'mail',label:'우편함 · 곁이야기'};
  const i=GATES.findIndex(near);if(i>=0)return {kind:'region',i,label:REGIONS[i].name+' 바깥길'};
 }
 if(s.place==='dungeon'){
  if(near(s.map.chest)&&s.gear<=s.r)return {kind:'chest',label:GEAR[s.r+1][0]+' 도구함'};
  if(near(s.map.end))return {kind:s.l===2?'relic':'next',label:s.l===2?s.broken[s.r]?'빈 제단 · 마을 귀환':REGIONS[s.r].relic+' · 검으로 파괴':s.l===0?REGIONS[s.r].works:REGIONS[s.r].vault};
  if(near(s.map.start))return {kind:'back',label:s.l===0?'마을로':'앞 구역으로'};
 }
 return null;
}
export function interact(s){
 const o=nearby(s);if(!o)return;
 if(o.kind==='erpin'){
  const next=s.broken.indexOf(false);
  return tag(s,s.won?'에르핀　“네 푸딩에는 손 거의 안 댔어. 진짜야!”':next===-1?'에르핀　“버터! 북쪽 나무 밑에서 뭔가 기어 나와!”':next===0?'에르핀　“내 왕관 소리가 서쪽 묘포에서 들려. 밥 먹을 생각밖에 안 나던 그 소리, 절대 못 잊어.”':'에르핀　“'+REGIONS[next].name+' 쪽에서 뿌리가 또 움직였어. 이번엔 내가 마을을 지킬게.”');
 }
 if(o.kind==='region')travel(s,'dungeon',o.i,0);
 if(o.kind==='heart'){
  if(s.won)return tag(s,'우로스의 의지가 사라졌다. 마을은 평온하다.');
  if(!s.broken.every(Boolean))return tag(s,'여섯 보물이 우로스를 지키고 있다. 남은 보물 '+(LIMIT-count(s))+'개.');
  travel(s,'arena');
 }
 if(o.kind==='next')travel(s,'dungeon',s.r,s.l+1);
 if(o.kind==='back'){if(s.l)travel(s,'dungeon',s.r,s.l-1,'end');else home(s);}
 if(o.kind==='chest'){s.gear=s.r+1;equip(s,s.gear);s.hp=5;return tag(s,GEAR[s.gear][0]+' 획득! '+GEAR[s.gear][1]);}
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
 s.wardTime+=dt;
 const w=ward(s);if(w?.active&&w.cells.some(p=>same(p,s.p)))harm(s);
 const e=s.enemy;
 if(e){
  e.next-=dt;if(e.next<=0){
   e.next=.6;let dest=shift(e.p,e.dir,0);if(dist(dest,e.home)>2||solid(s,dest)){e.dir*=-1;dest=shift(e.p,e.dir,0);}
   if(!solid(s,dest))e.p=dest;
  }
  if(same(e.p,s.p))harm(s);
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
  if(b.spikes.some(p=>same(p,s.p)))harm(s);
  b.phase='charge';b.time=.08;b.spikes=[];
 }else if(b.phase==='charge'){
  const p=shift(b.p,b.dx,b.dy);
  if(solid(s,p)){b.phase='stun';b.hit=false;b.time=2.6;tag(s,'우로스가 벽에 부딪혔다. 눈이 드러났다!');}
  else {b.p=p;b.time=.075;if(same(p,s.p))harm(s);}
 }else{b.phase='aim';b.time=.7;}
}
export function objective(s){
 if(s.won)return '우로스 격파 · 엘리아스의 아침';
 if(s.place==='arena')return '우로스의 돌진을 피하고 드러난 눈을 베자';
 if(s.place==='dungeon')return s.l===0?'바깥길을 건너 '+REGIONS[s.r].works+'에 들어가자':s.l===1?s.gear<=s.r?'도구함을 열어 '+GEAR[s.r+1][0]+' 얻기':'성소로 가는 계단 찾기':s.broken[s.r]?'빈 제단을 조사해 마을로':'가지검으로 '+REGIONS[s.r].relic+' 파괴';
 const n=s.broken.indexOf(false);return n===-1?'북쪽 심장문으로 가서 우로스를 쓰러뜨리자':(n+1)+'번 길 · '+REGIONS[n].name+'의 보물 파괴';
}
