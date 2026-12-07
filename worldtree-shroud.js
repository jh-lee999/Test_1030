import {CLOTH_LINE,turnLine,curtainDistance,screenAlong,eyelid} from './worldtree-drying.js?v=amberglass44';
import {same,dist} from './worldtree-world.js?v=relic23';
import {wardenPending,wardClothClosed,wardClothDistance} from './worldtree-mist-warden.js?v=warden138';

export const LOOM={
 left:10,right:17,top:6,bottom:11,start:{x:10,y:9},finish:{x:17,y:8},
 eyes:[{x:11,y:7},{x:13,y:10},{x:15,y:7}]
};
const within=p=>p.x>=LOOM.left&&p.x<=LOOM.right&&p.y>=LOOM.top&&p.y<=LOOM.bottom;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const integerPoint=p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y);
const owns=(s,id)=>s.owned.includes(id);
export const SEAMSTRESSES=['maison','sari','veroo'];
// Opening the water gate lets the three neighbours take the dry road to court.
// Derive their home from existing progress so old and resumed adventures agree.
export const seamstressHome=s=>owns(s,'shroud')&&s.veil.latch?'palaceGarden':'loomhouse';
export const lastEye=count=>count?{x:LOOM.eyes[count-1].x+1,y:LOOM.eyes[count-1].y}:LOOM.start;
// A secured length keeps the route the player actually wove, including any bends.
export function finishedSeams(data,count){
 const seams=[];
 for(let i=0;i<count;i++){
  const path=data?.[i],a=lastEye(i),b=lastEye(i+1),left=i?a.x:LOOM.left,right=b.x-1;
  const valid=Array.isArray(path)&&path.length>1&&path.length<=49&&integerPoint(path[0])&&integerPoint(path.at(-1))&&same(path[0],a)&&same(path.at(-1),b)
   &&path.slice(0,-1).every((p,n)=>integerPoint(p)&&within(p)&&p.x>=left&&p.x<=right&&dist(p,path[n+1]||{})===1);
  if(valid){seams.push(path.map(p=>({x:p.x,y:p.y})));continue;}
  const defaultPath=[{...a}];
  while(defaultPath.at(-1).y!==b.y){const p=defaultPath.at(-1);defaultPath.push({x:p.x,y:p.y+Math.sign(b.y-p.y)});}
  while(defaultPath.at(-1).x!==b.x){const p=defaultPath.at(-1);defaultPath.push({x:p.x+1,y:p.y});}
  seams.push(defaultPath);
 }
 return seams;
}
export function tailoring(raw,owned,canEnter){
 const shroud=owned.includes('shroud');
 const stitches=shroud?3:canEnter&&Number.isInteger(raw?.stitches)?clamp(raw.stitches,0,3):0;
 const hemmed=shroud||stitches===3&&raw?.hemmed===true,reached=shroud&&raw?.reached===true;
 return {stitches,hemmed,reached,latch:reached&&raw?.latch===true};
}
export function restoreThread(data,s){
 if(s.scene!=='loomhouse'||s.veil.hemmed||!Array.isArray(data)||!data.length||data.length>49)return null;
 const anchor=lastEye(s.veil.stitches);
 if(!integerPoint(data[0])||!same(data[0],anchor)||!integerPoint(data.at(-1)))return null;
 const justPicked=data.length===1&&!within(s.p)&&dist(s.p,anchor)===1;
 if(!justPicked&&!same(s.p,data.at(-1)))return null;
 const seen=new Set();
 for(let i=0;i<data.length;i++){
  const p=data[i],k=p?.x+','+p?.y;if(!integerPoint(p)||!within(p)||seen.has(k)||i&&dist(p,data[i-1])!==1)return null;
  if(s.veil.stitches<3&&p.x>LOOM.eyes[s.veil.stitches].x)return null;
  seen.add(k);
 }
 return data.map(p=>({x:p.x,y:p.y}));
}
function takeYarn(s,notify){
 const peg=lastEye(s.veil.stitches);if(dist(s.p,peg)>1||s.veil.stitches&&s.p.x<peg.x){
  notify(s,'실끝은 마지막으로 꿴 황동 북에 남아 있다.');return;
 }
 s.thread=[{...peg}];
 if(!same(s.p,peg)&&within(s.p))s.thread.push({...s.p});
 s.revision++;s.events.push({type:'threadTake',at:peg,t:s.clock});
 notify(s,s.veil.stitches?'버터가 북에서 실끝을 다시 잡았다.':'메죵이 수의 한쪽을 잡았다. 버터가 실을 당기자 베틀에 세 바늘귀가 선다.');
}
export function yarnPrompt(s){
 if(s.scene!=='loomhouse'||s.thread||s.veil.hemmed)return null;
 const p=lastEye(s.veil.stitches);
 return dist(s.p,p)<=1&&(!s.veil.stitches||s.p.x>=p.x)?{...p,kind:'shuttle',label:s.veil.stitches?'실끝 다시 잡기':'메죵과 수의 잇기'}:null;
}
export function layYarn(s,notify){
 if(!s.thread)return false;
 s.thread=null;s.revision++;notify(s,'버터가 실끝을 내려놨다. 마지막으로 꿴 바늘귀에 북이 걸렸다.',2.1);return true;
}
export function warpSnag(s,from,to){
 if(!s.thread||!within(from)||!within(to)||from.y!==to.y)return false;
 const i=LOOM.eyes.findIndex(peg=>peg.x===Math.min(from.x,to.x));
 if(i<0)return false;
 return i!==s.veil.stitches||to.x<from.x||from.y!==LOOM.eyes[i].y;
}
export function trailYarn(s,notify){
 if(!s.thread)return;
 const p=s.p,stages=s.veil.stitches;
 if(!within(p)){
  s.thread=null;s.revision++;notify(s,'버터가 느슨한 실끝을 북에 걸었다. 꿰어 둔 솔기는 그대로다.',2.8);return;
 }
 const eye=LOOM.eyes[stages];
 if(eye&&p.x===eye.x+1&&p.y===eye.y&&s.thread.at(-1)?.x===eye.x){
  s.seams.push([...s.thread,{...p}]);s.veil.stitches++;s.thread=[{...p}];s.revision++;s.events.push({type:'stitch',at:{...p},t:s.clock,index:stages});
  notify(s,['메죵이 첫 솔기를 잡았다. 다음 바늘귀는 낮은 쪽에서 빛난다.','사리의 가위가 닫히며 엉킨 실 한 올이 떨어진다. 마지막 바늘귀엔 흰 천이 걸렸다.','베루가 발판을 눌렀다. 실끝을 오른쪽 북받침에 걸 수 있다.'][stages],2.8);return;
 }
 const i=s.thread.findIndex(q=>same(q,p));if(i>=0)s.thread.length=i+1;else s.thread.push({...p});
 if(s.veil.stitches===3&&same(p,LOOM.finish)){
  s.veil.hemmed=true;s.thread=null;s.events.push({type:'hem',at:p,t:s.clock});
  notify(s,'북이 받침에 닿았다. 마지막 올이 조여지자 베루 팔에 흰 수의가 내려앉는다.');
 }
}
export const EYES={
 watchmere:[
  {x:12,y:7,base:Math.PI*.47,arc:.86,width:.41,range:4.5,period:5.7,phase:.12},
  {x:16,y:11,base:-Math.PI*.54,arc:1.05,width:.41,range:4.5,period:6.5,phase:.62},
  {x:19,y:6,base:Math.PI*.61,arc:.82,width:.38,range:4.2,period:5.9,phase:.15}
 ],
 dyeYard:[{x:12,y:8,base:-Math.PI*.5,arc:1.6,width:.40,range:4.8,period:6.4,phase:.41}]
};
export const eyeAngle=(eye,clock)=>eye.base+Math.sin((clock/eye.period+eye.phase)*Math.PI*2)*eye.arc;
const gazeCover=new Set(['watchOak','dyeScreen','dyeVat','fullReeds','clothDrum']);
const covers=new WeakMap();
export function coverAt(map,p){
 if(map.tiles[p.y]?.[p.x]!=='.')return true;
 let cells=covers.get(map);
 if(!cells){cells=new Set(map.props.filter(o=>gazeCover.has(o.kind)).map(o=>o.y*32+o.x));covers.set(map,cells);}
 return cells.has(p.y*32+p.x);
}
function canSee(map,eye,p,curtain,cloth=false){
 if(Number.isFinite(curtainDistance(eye,p,curtain)))return false;
 if(cloth&&Number.isFinite(wardClothDistance(eye,p)))return false;
 const dx=p.x-eye.x,dy=p.y-eye.y,steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*3);
 for(let i=1;i<=steps;i++){
  const q={x:Math.round(eye.x+dx*i/steps),y:Math.round(eye.y+dy*i/steps)};
  if(!same(q,eye)&&coverAt(map,q))return false;
 }
 return true;
}
function candidates(map){
 return (EYES[map.id]||[]).map(eye=>{
  const cells=[],r=Math.ceil(eye.range);
  for(let y=eye.y-r;y<=eye.y+r;y++)for(let x=eye.x-r;x<=eye.x+r;x++){
   const dx=x-eye.x,dy=y-eye.y,d=Math.hypot(dx,dy);
   if(d>eye.range||d<.1||!canSee(map,eye,{x,y}))continue;
   cells.push({x,y,bearing:Math.atan2(dy,dx),d});
  }
  return {eye,cells};
 });
}
const cones=new WeakMap();
function fanEdge(map,eye,angle,curtain,cloth){
 const arc=[];
 for(let i=0;i<=20;i++){
  const bearing=angle-eye.width+2*eye.width*i/20,dx=Math.cos(bearing),dy=Math.sin(bearing);
  let r=.2;
  for(;r<eye.range;r+=.125){
   const q={x:Math.round(eye.x+dx*r),y:Math.round(eye.y+dy*r)};
   if(!same(q,eye)&&coverAt(map,q))break;
  }
  const end={x:eye.x+dx*eye.range,y:eye.y+dy*eye.range};
  r=Math.max(.15,Math.min(eye.range,r-.065,curtainDistance(eye,end,curtain),cloth?wardClothDistance(eye,end):Infinity));arc.push({x:eye.x+dx*r,y:eye.y+dy*r});
 }
 return arc;
}
export function litCells(map,clock,column=CLOTH_LINE.west,cloth=false){
 const curtain=map.id==='dyeYard'?column:null;
 let paths=cones.get(map);if(!paths){paths=candidates(map);cones.set(map,paths);}
 return paths.map(({eye,cells})=>{
  const angle=eyeAngle(eye,clock),open=eyelid(eye,clock),lit=[];
  if(open<=.2)return {eye,angle,open,lit,edge:[]};
  for(const cell of cells){
   const diff=Math.abs(Math.atan2(Math.sin(cell.bearing-angle),Math.cos(cell.bearing-angle)));
   if(diff<=eye.width&&!Number.isFinite(curtainDistance(eye,cell,curtain))&&(!cloth||!Number.isFinite(wardClothDistance(eye,cell))))lit.push({...cell,core:diff<=eye.width*.56||cell.d<1.6});
  }
  return {eye,angle,open,lit,edge:fanEdge(map,eye,angle,curtain,cloth)};
 });
}
export function prepareWatch(s){
 s.railMove=null;s.watches=[];s.watchBeat=-1;s.eyeScreen=null;s.wardCloth=null;s.exposure=0;s.exposedBy=null;s.watchGrace=s.clock+.65;s.warnedGaze=false;
}
export function wardAt(s,p){
 return s.scene==='watchmere'&&p.x===10&&p.y>=7&&p.y<=10&&!s.veil.latch&&(!s.worn||wardenPending(s));
}
export function flipShroud(s,notify){
 if(s.motion)return false;
 s.worn=!s.worn;s.revision++;s.events.push({type:'veil',at:{...s.p},t:s.clock,on:s.worn});
 notify(s,s.worn?'수의를 여미자 버터의 발소리가 안개에 묻힌다.':'버터가 수의의 깃을 풀었다.',1.9);
 return true;
}
export function breakShroud(s){
 if(!s.worn)return;
 s.worn=false;s.revision++;s.events.push({type:'veil',at:{...s.p},t:s.clock,on:false});
}
const NEAR_EYE=1.45;
// The shroud hides a still, distant wearer. Show the same risk that the eyes
// actually accumulate, and let the warning cool down when she stops safely.
export function gazeReason(s,hero){
 if(!s.worn||!s.exposedBy)return null;
 if(Math.hypot(hero.x-s.exposedBy.x,hero.y-s.exposedBy.y)<NEAR_EYE)return 'near';
 return s.motion?'moving':null;
}
export function observe(s,map,hero,dt,notify){
 if(!Object.hasOwn(EYES,s.scene))return;
 const beat=Math.floor(s.clock*12);
 const curtain=map.id==='dyeYard'?screenAlong(s):null;
 const cloth=wardClothClosed(s);
 if(s.watchBeat!==beat||s.eyeScreen!==curtain||s.wardCloth!==cloth){s.watchBeat=beat;s.eyeScreen=curtain;s.wardCloth=cloth;s.watches=litCells(map,beat/12,curtain,cloth);}
 const tile={x:Math.round(hero.x),y:Math.round(hero.y)};
 let seen=0,source=null,reason=null;
 for(const lens of s.watches){
  const dx=hero.x-lens.eye.x,dy=hero.y-lens.eye.y,d=Math.hypot(dx,dy);
  if(lens.open<=.2||d>lens.eye.range||d<.2||!canSee(map,lens.eye,hero,curtain,cloth))continue;
  const bearing=Math.atan2(dy,dx)-lens.angle,diff=Math.abs(Math.atan2(Math.sin(bearing),Math.cos(bearing)));
  if(diff>lens.eye.width)continue;
  const light=!s.worn?1.55:d<NEAR_EYE?1.35:s.motion?(diff<=lens.eye.width*.56?1.22:.31):0;
  if(light>seen){seen=light;source=lens.eye;reason=!s.worn?'uncovered':d<NEAR_EYE?'near':'moving';}
 }
 if(seen&&s.clock>=s.watchGrace){
  s.exposure=Math.min(1,s.exposure+dt*seen);s.exposedBy=source;
 }else{s.exposure=Math.max(0,s.exposure-dt*1.75);if(!s.exposure)s.exposedBy=null;}
 if(s.exposure>=.4&&!s.warnedGaze){
  s.warnedGaze=true;s.events.push({type:'watchWarn',at:tile,t:s.clock,reason});
  if(reason==='near')notify(s,'나무눈과 너무 가깝다. 한 걸음 물러나자.',2.6);
  else if(reason==='moving')notify(s,'빛 속을 계속 걸으면 눈에 띈다. 잠깐 멈추자.',2.6);
 }
 if(s.exposure<.12)s.warnedGaze=false;
 if(s.exposure<1)return;
 s.p=s.scene==='dyeYard'?{x:6,y:4}:s.veil.reached&&tile.x>=17?{x:20,y:8}:{x:7,y:10};
 s.motion=null;s.dashLeft=0;s.leap=null;s.buffer=null;s.turn=null;s.walkEnded=-1;s.tether=null;s.exposure=0;s.exposedBy=null;s.watchGrace=s.clock+1.5;s.revision++;
 s.events.push({type:'spotted',at:tile,t:s.clock,reason});
 notify(s,reason==='near'?'나무눈이 번쩍였다. 수의를 입어도 눈 바로 앞에서는 들킨다.':
  reason==='moving'?'나무눈이 번쩍였다. 빛 속에서는 수의를 입어도 쉬어 가야 한다.':
  '나무눈이 번쩍였다. 버터가 갈대 그늘로 몸을 피했다.',2.6);
}
export function escapedGaze(s,notify){
 if(s.scene!=='watchmere'||s.veil.reached||!owns(s,'shroud')||s.p.x<19)return;
 s.veil.reached=true;s.checkpoint={x:20,y:8};s.revision++;
 notify(s,'물문으로 이어지는 오른쪽 둑에 닿았다. 북쪽 계단 옆의 나무빗장을 찾아보자.');
}
export function shroudInteract(s,obj,receive,notify){
 switch(obj.kind){
  case 'wetCloth':notify(s,'짜낸 물이 바퀴 앞에 똑똑 떨어진다. 나무눈의 볕은 젖은 천을 뚫지 못한다.');return true;
  case 'clothDrum':turnLine(s,notify);return true;
  case 'shuttle':takeYarn(s,notify);return true;
  case 'shearsBench':
   notify(s,seamstressHome(s)==='palaceGarden'?'재단대에 접힌 쪽지가 남아 있다. “왕궁 안뜰로 먼저 갈게. 버터, 거기서 보자! — 메죵·사리·베루”':'재단본에 꿰맨 작은 천 조각이 세 장 있다. 붉은 실은 위쪽, 푸른 실은 아래쪽, 마지막 흰 실은 다시 위쪽을 지난다.');return true;
  case 'maison':
   if(s.scene==='palaceGarden'){
    notify(s,s.root.defeated?'메죵　“후후~ 돌아왔네, 버터? 이번엔 옷도 안 찢고 왔잖아. 제법인데~?”':'메죵　“후후~ 왕궁은 역시 살 만하네! 네가 길 열어 둬서 천도 안 젖었어~”');return true;
   }
   if(s.veil.hemmed)notify(s,'메죵　“후훗, 됐다~ 베루, 네 것도 다 붙었잖아? 이제 투덜대지 마~”');
   else if(s.thread)notify(s,'메죵　“자꾸 손에서 빠지잖아, 정말~! 가장자리는 내가 잡아 둘게.”');
   else if(!s.veil.stitches){notify(s,'메죵　“수의가 세 폭으로 찢어졌잖아~! 버터, 보고만 있을 거야? 너도 좀 도와줘~”');}
   else notify(s,'메죵　“어머~ 벌써 이만큼 했네? 좋아, 남은 데도 마저 해보자~”');return true;
  case 'sari':
   if(s.scene==='palaceGarden'){
    notify(s,s.root.defeated?'사리　“와아~ 정말 끝까지 해냈구나! 역시 주연은 다르네. 이제 너도 좀 쉬어!”':'사리　“방죽길도 열었구나! 대단해~ 도구도 옮겼으니 여기서 실 말리면 되겠네.”');return true;
   }
   notify(s,s.veil.stitches<2?'사리　“와아, 잘하고 있어! 실밥은 내가 정리할게. 천은 아직 놓지 마!”':'사리　“우와~ 뜯어진 데가 하나도 없잖아! 역시 대단해! 베루도 한숨 돌리겠네.”');return true;
  case 'veroo':
   if(s.scene==='palaceGarden'){
    notify(s,s.root.defeated?'베루　“오~ 안 찢고 왔네? 우로스한테도 안 졌다고? 하하, 제법인데!”':'베루　“와, 습기도 없고 발판도 안 밟아도 되네! 이제 여기서 좀 놀아 볼까?”');return true;
   }
   if(owns(s,'shroud'))notify(s,'베루　“하하, 제법 잘 어울리네! 나가서 또 찢어 오면 네가 꿰매야 한다~?”');
   else if(s.veil.hemmed)receive(s,'shroud');
   else notify(s,'베루　“으으, 발판은 내가 누르고 있을게! 빨리 끝내~ 이러고 서 있는 건 재미없단 말이야!”');return true;
  case 'watchOak':notify(s,'검은 껍질의 틈이 깜박인다. 빛줄기가 가리키는 바닥을 훑고 있다.');return true;
  case 'dyeScreen':case 'dyeVat':case 'fullReeds':notify(s,'젖은 천과 갈대가 짙은 그림자를 만든다. 나무눈의 빛이 여기서 끊긴다.');return true;
  case 'sluiceBolt':
   if(s.veil.latch){notify(s,'빗장을 빼 둔 물문이다. 북쪽 둑길은 에르피엔으로 이어진다.');return true;}
   if(!s.veil.reached){notify(s,'빗장은 물문 안쪽에 달렸다.');return true;}
   s.veil.latch=true;s.revision++;s.events.push({type:'unbar',at:obj,t:s.clock});
   notify(s,'젖은 빗장이 빠졌다. 뒤쪽 둑길이 에르피엔 왕궁 정원으로 이어진다.');return true;
 }
 return false;
}
export function shroudLead(s){
 if(seamstressHome(s)==='palaceGarden'){
  if(s.scene==='loomhouse')return ['일을 마친 재봉소에서 방죽길로 나오기','재단대에 접힌 쪽지가 보여. 세 이웃은 열린 물문을 지나 왕궁 안뜰로 먼저 갔어.','남서쪽 문으로 나와 염색 마당의 북쪽 입구로 가.',5,13];
  if(s.scene==='dyeYard')return ['열어 둔 물문을 따라 에르피엔으로 돌아가기','북쪽 방죽길 끝의 물문은 열어 뒀어. 왕궁 쪽으로 나갈 수 있어.','북쪽 입구로 올라가 방죽의 열린 물문을 지나.',6,2];
  if(s.scene==='reedgate')return ['열린 물문으로 이어지는 안개 방죽에 가기','종 너머 방죽 끝에 에르피엔으로 가는 길을 열어 뒀어.','종 위에서 동쪽 갈대문으로 들어가.',22,5];
 }
 if(s.scene==='loomhouse'){
  if(owns(s,'shroud'))return ['완성한 수의를 입고 안개 방죽으로 돌아가기','천을 여미면 발소리가 묻혀. 가만히 있으면 밝은 데서도 옷자락만 보여.','아래층으로 나가 염색 마당 북쪽 길을 거슬러 가. 방죽에서 수의를 입고 눈동자 문을 지나.',5,13];
  if(s.veil.hemmed)return ['베루에게 주인 될 자의 수의 받기','발판을 밟던 아이의 팔을 봐. 세 조각이 하나가 됐어.','베틀 오른쪽 베루 곁에서 조사해.',19,8];
  if(s.thread){
   const q=LOOM.eyes[s.veil.stitches]||LOOM.finish;
   return ['수의 세 폭의 바늘귀에 실 잇기','실이 팽팽한 줄을 따라 위아래로 걸어 보자. 금속 고리가 난 곳에선 옆줄로 건너갈 수 있어.','첫 바늘귀는 위쪽, 두 번째는 아래쪽, 마지막은 다시 위쪽이야. 그다음 오른쪽 북받침까지 가.',q.x,q.y];
  }
  const q=lastEye(s.veil.stitches);
  return ['재봉소의 북에서 실끝 잡기','메죵이 옷감을 들고 있어. 둥근 북에 하얀 실이 감겨 있지?','실이 남은 북 곁에서 조사해. 날실 사이를 걸어 세 바늘귀를 통과하면 돼.',q.x,q.y];
 }
 if(s.scene==='dyeYard')return owns(s,'shroud')?['서쪽 버드나무 그늘을 지나 방죽에 돌아가기','마당 북쪽 길이 나무눈 있는 큰길로 이어져.','북쪽 입구로 올라가.',6,2]:['염색 마당을 건너 세 유령의 재봉소 찾기','빨랫줄이 돌아가는 날개 쪽으로 이어져 있어.','손잡이를 감으면 젖은 천을 옮길 수 있어. 천 뒤나 물통 곁을 지나 동쪽 풍차로 가.',21,6];
 if(s.scene==='watchmere'){
  if(wardenPending(s))return ['방죽의 호바깅을 넘어 눈동자 문 열기','호바깅이 뛰기 전에 바닥이 빛나. 두 번 뛴 뒤엔 몸을 추스르느라 잠깐 멈춰.','도약을 피하고 지팡이로 반격해. 떨어져서 수의를 여미고 멈추면 버터를 놓쳐 더 오래 비틀거려.',7,8];
  if(s.veil.latch)return ['북쪽 물문으로 빠져나와 에르피엔에 돌아가기','물문 뒤로 요정 왕궁 지붕이 보여.','북쪽 계단에서 뒤쪽 둑길을 따라가.',20,3];
  if(s.veil.reached)return ['나무눈 뒤편에서 물문의 빗장 열기','오른쪽 둑에서 북쪽 계단이 보여. 계단 옆에 나무빗장이 걸려 있어.','오른쪽 위 물문 옆의 손잡이를 조사해.',21,5];
  if(owns(s,'shroud'))return ['수의로 나무눈을 지나 안개 방죽 건너기','바닥 밝은 빛이 쓸고 지나가는 게 보여? 움직이는 천 자락은 알아채.','수의를 장착해 X로 여미고 동쪽으로 가. 불빛이 닿을 땐 멈추거나 가림막 뒤에서 기다려.',19,8];
  return ['눈동자 문을 살펴보고 남쪽 염색 마당으로 돌기','나무눈이 얇은 옷 모양 틈을 지키고 있어. 남쪽에서 천 냄새가 나.','서쪽 둑 남쪽 끝에서 염색 마당으로 내려가.',5,14];
 }
 if(s.scene==='hedgepath')return ['물길을 따라 요정 왕궁의 지붕으로 가기','파란 지붕이 있는 서쪽 정원에서 에르핀이 기다려.','남쪽 돌담길 끝에서 에르피엔으로 돌아가.',3,14];
 if(s.scene==='reedgate'&&s.witch.ring)return ['세 목소리를 따라 안개 방죽의 나무문 지나기','종이 울리자 동쪽 갈대문이 열렸어.','종 위에서 동쪽 갈대문으로 들어가.',22,5];
 if(s.scene==='hub'&&s.veil.latch)return ['수의를 지닌 버터 · 요정 왕궁의 에르핀 만나기','왕궁 앞에서 기다리던 에르핀을 기억해?','광장 북쪽 왕궁 정문으로 가자.',12,2];
 return null;
}
