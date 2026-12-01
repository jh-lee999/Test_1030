import {WIDTH,DIRECTIONS,same,shift} from './worldtree-world.js?v=relic23';

export const CAVES={
 gabiaHall:{
  origin:[8,7],rows:['..##..','......','......','......','.###..'],
  start:{x:8,y:9},landing:{x:14,y:9},oldTrail:['right']
 },
 basaltRun:{
  origin:[8,5],rows:['..####....','.....##...','....#.....','...##.....','..........','.....#...#','........##','......#...'],
  start:{x:8,y:11},landing:{x:18,y:6},oldTrail:['right','up','right','down']
 }
};
const key=p=>p.y*WIDTH+p.x;
export const inScree=(id,p)=>{
 const plan=CAVES[id];if(!plan)return false;
 return plan.rows[p.y-plan.origin[1]]?.[p.x-plan.origin[0]]==='.';
};
function bed(id){
 const plan=CAVES[id],spans=[];
 for(const [r,row] of plan.rows.entries()){
  for(const m of row.matchAll(/\.+/g)){
   const x=plan.origin[0]+m.index,y=plan.origin[1]+r;
   spans.push([x,y,x+m[0].length-1,y]);
  }
 }
 return spans;
}
export function caveFields(scene,exit,prop){
 return {
  gabiaHall:scene('gabiaHall','가비아의 동굴','lake',
   [[3,10,7,13],[4,12,6,14],[3,7,7,10],[14,9,14,9],[15,8,18,10],[16,6,21,9],[18,4,21,7],...bed('gabiaHall')],
   [exit(5,14,'lake',[7,4],'down','정령호수'),exit(20,4,'basaltRun',[4,12],'up','열기가 새는 돌밭')],
   [prop('gabia',5,10,'가비아와 이야기')],{spawn:{x:5,y:13}}),
  basaltRun:scene('basaltRun','가비아의 동굴 · 뜨거운 돌밭','lake',
   [[2,10,7,13],[3,6,6,11],[3,12,5,14],[7,2,11,3],[8,4,8,4],[18,6,18,6],[19,4,22,8],[20,2,22,5],...bed('basaltRun')],
   [exit(4,14,'gabiaHall',[20,5],'down','가비아가 있는 동굴'),exit(21,2,'hearth',[7,14],'up','이프리트의 보금자리'),exit(22,8,'highpass',[21,5],'right','정령산 기슭의 돌길',{needs:'sword',trail:'breach'})],
   [prop('earthSpring',10,2,'바위틈의 샘물 마시기')],{spawn:{x:4,y:12}})
 };
}
export function slideCells(id,from,face){
 const cells=[],dir=DIRECTIONS[face];if(!dir||!inScree(id,from))return cells;
 for(let p=shift(from,...dir);inScree(id,p);p=shift(p,...dir))cells.push(p);
 return cells;
}
export function geology(raw,legacyPassage){
 const earth={met:raw?.met===true};
 for(const [id,plan] of Object.entries(CAVES)){
  const old=raw?.[id],trail=new Set([key(plan.start)]);
  const at=old?.stone,valid=Number.isInteger(at?.x)&&Number.isInteger(at?.y)&&inScree(id,at);
  let stone={...(valid?at:plan.start)};
  if(Array.isArray(old?.trail)){
   for(const n of old.trail)if(Number.isInteger(n)&&inScree(id,{x:n%WIDTH,y:Math.floor(n/WIDTH)}))trail.add(n);
  }else if(legacyPassage&&!raw){
   for(const face of plan.oldTrail){const path=slideCells(id,stone,face);for(const p of path)trail.add(key(p));stone=path.at(-1)??stone;}
  }
  // Every resting slab leaves a solid footprint; returning from a different shore is safe.
  trail.add(key(stone));earth[id]={stone,trail};
 }
 return earth;
}
export function packGeology(earth){
 const packed={met:earth.met};
 for(const id of Object.keys(CAVES))packed[id]={stone:{...earth[id].stone},trail:[...earth[id].trail]};
 return packed;
}
export function looseGround(s,p){
 return inScree(s.scene,p)&&!s.earth[s.scene].trail.has(key(p));
}
export const onSlab=s=>!!CAVES[s.scene]&&same(s.p,s.earth[s.scene].stone);
export function glideStone(s,notify){
 if(!onSlab(s)||s.motion||s.glide)return false;
 const cells=slideCells(s.scene,s.p,s.face);
 if(!cells.length){
  notify(s,'돌판 끝이 바위에 닿아 있다. 다른 쪽을 향해 활을 당겨 보자.',2.2);return false;
 }
 const from={...s.p},to=cells.at(-1),duration=.23+cells.length*.112;
 s.buffer=null;s.turn=null;s.dashLeft=0;s.castAt=s.clock;s.dashReady=s.clock+duration;
 s.glide={from,to,cells,face:s.face,start:s.clock,duration};s.events.push({type:'stoneLaunch',at:from,face:s.face,t:s.clock});
 return true;
}
export function slabPosition(s){
 const trip=s.glide;if(!trip)return s.earth[s.scene].stone;
 const t=Math.max(0,Math.min(1,(s.clock-trip.start)/trip.duration));
 // Sixteen percent of the run eases in and out; the long centre travels at a steady pace.
 const ramp=.16,u=t<ramp?t*t/(2*ramp*(1-ramp)):t>1-ramp?1-(1-t)*(1-t)/(2*ramp*(1-ramp)):(t-ramp/2)/(1-ramp);
 return {x:trip.from.x+(trip.to.x-trip.from.x)*u,y:trip.from.y+(trip.to.y-trip.from.y)*u};
}
export function settleStone(s,notify){
 if(!s.glide||s.clock-s.glide.start<s.glide.duration)return;
 const {to,cells,face}=s.glide,area=s.earth[s.scene],first=area.trail.size===1;
 for(const p of cells)area.trail.add(key(p));
 area.stone={...to};s.p={...to};s.glide=null;s.slabTurnUntil=s.clock+.2;s.revision++;
 s.events.push({type:'stoneRest',at:{...to},face,t:s.clock});
 if(first)notify(s,'돌판이 멎었다. 모래가 눌린 자리에 납작한 돌이 드러났다. 내려서 걸을 수 있다.',3.5);
}
export function rockConversation(s,obj,notify){
 if(obj.kind==='earthSpring'){
  s.hp=5;s.revision++;s.events.push({type:'caveDrink',at:obj,t:s.clock});
  notify(s,'돌그릇에 찬 물이 고여 있다. 한 모금 마시니 뺨에 닿던 열기가 가셨다. 체력이 찼다.');return true;
 }
 if(obj.kind!=='gabia')return false;
 s.earth.met=true;s.revision++;
 notify(s,s.owned.includes('sword')?'가비아　“검을 받으셨군요. 바깥 호수에서 돌추를 밀어 보세요. 큰 건 제 돌판으로도 못 움직여요.”':'가비아　“저 납작한 돌 위에서 활로 한번 뛰어 보세요. 돌판도 같이 밀릴 거예요. 눌린 모래는 발이 빠지지 않아요.”',5.2);
 return true;
}
export function caveLead(s){
 const plan=CAVES[s.scene];if(!plan)return null;
 if(s.scene==='gabiaHall'){
  if(s.p.x>=14)return ['열기가 새는 북동쪽 길로 들어가기','저쪽 벽돌 사이로 더운 바람이 들어와.','동쪽 둑을 따라 올라가면 뜨거운 돌밭이야.',20,4];
  if(!s.earth.met)return ['호숫가 동굴에서 가비아 만나기','천장에 돌얼굴이 있어. 그 아래 갈색 머리의 정령이 서 있네.','서쪽 모래턱에서 가비아에게 말을 걸어.',5,10];
  return ['돌판을 타고 맞은편 모래턱 건너기','납작한 돌은 활의 발 구르는 힘을 받아. 모래가 눌린 자리엔 돌이 남아.','동쪽 돌판 위에서 오른쪽을 향하고 활을 사용해. 맞은편 둑으로 걸어 내려.',8,9];
 }
 if(s.p.x>=18)return ['붉은빛이 비치는 입구로 이프리트 찾아가기','바위틈에서 햇빛보다 뜨거운 바람이 불어.','동쪽 길을 따라 북쪽의 붉은 굴로 들어가.',21,2];
 return ['돌판으로 뜨거운 돌밭 가로지르기','돌판은 부딪혀야 멎어. 동쪽 둑 앞을 한 번 스쳐 가면 남은 자국으로 되돌아갈 수 있어.','처음 자리에서 동쪽, 북쪽 순으로 미끄러져. 높은 돌벽에서 오른쪽으로 붙어 아래로 밀면 동쪽 둑 앞을 지나가.',17,6];
}
