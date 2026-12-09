import {oldHome} from './worldtree-neti.js?v=home100';
import {returnLineTaut} from './worldtree-mine.js?v=landing249b';
import {interveningSluice} from './worldtree-river.js?v=landing249b';
import {SCENES} from './worldtree-journey-world.js?v=landing249b';
import {exitLocked,localTask} from './worldtree-journey.js?v=landing249b';
import {pencilRoute} from './worldtree-atlas.js?v=landing249b';
import {aidPosition,delivered,flaskStatus,FLASK_HEAL} from './worldtree-relief.js?v=secrets194b';
import {ashBridgeGoal} from './worldtree-witch.js?v=bell243';
import {SLUICE_STONE} from './worldtree-sluice.js?v=sluice82';
import {freightTask} from './worldtree-freight-status.js?v=landing249b';
import {maxHealth} from './worldtree-health.js?v=foundry68';

const directions={up:'북쪽',right:'동쪽',down:'남쪽',left:'서쪽'};
const day=(image,title,place,goal,locals)=>({image,title,place,goal,locals});
const chapter={
 staff:day('staff','겨우살이의 지팡이','벨리티엔 탈출구','witch',['witch']),
 bow:day('bow','낯선 자의 활',oldHome,'entry',['witch','hub','southwall','freightCut','works','entry','cache','netiCave','netiHut','netiStore']),
 yard:day('bow','활로 처음 본 시간문 건너기','모나티엄 지하 유적','gallery',['netiStore','netiHut','netiCave','cache','gallery','serviceHall','entry']),
 sword:day('sword','이프리트의 검','정령산과 정령호수','falls',['works','millRace','falls','lake','gabiaHall','basaltRun','hearth']),
 rope:day('rope','놔주지 않는 권리의 밧줄','벨리티엔 마녀 왕궁','witch',['hearth','lake','witch','refuge','ashmarket','stackroom','archiveHall','rainStacks','letterpress','firstLeaf','witchCourt']),
 shroud:day('shroud','주인 될 자의 수의','유령 늪','reedgate',['witchCourt','firstLeaf','belfry','ashmarket','refuge','witch','hub','fenroad','reedgate','watchmere','dyeYard','loomhouse']),
 escape:day('shroud','수의를 두르고 방죽 건너기','유령 늪','watchmere',['loomhouse','dyeYard','watchmere']),
 crown:day('crown','애도하는 희망의 왕관','에르피엔 요정 왕궁','throneHall',['hedgepath','hub','palaceGarden','throneHall']),
 glass:day('crown','왕궁의 볕을 교단에 보내기','요정 왕궁의 채광 회랑','sunPorch',['hub','palaceGarden','throneHall','sunPorch','nave']),
 altar:day('uros','세계수의 뿌리로','세계수 교단','nave',['hub','palaceGarden','nave']),
 cellar:day('uros','뿌리 아래의 불길','세계수 교단 지하','rootCellar',['nave','rootCellar']),
 bridge:day('uros','재가 내리는 잔교','세계수 교단 지하','rootLift',['rootCellar','rootLift']),
 ash:day('uros','세계수의 방으로','세계수의 뿌리','emberway',['rootLift','emberway']),
 boss:day('uros','프론티어 우로스','세계수의 뿌리','heartwell',['emberway','heartwell']),
 bud:day('bud','세계수에 돋은 새눈','세계수의 방','heartwell',['heartwell']),
 home:day('bud','겨우살이에게 돌아가기','벨리티엔 탈출구','witch',['heartwell','nave','hub','witch']),
 ending:day('bud','버터의 귀환','엘리아스',null,[])
};
export function milestone(s){
 const n=s.owned.length;
 if(n===0)return chapter.staff;
 if(n===1){
  if(s.rig.compass)return {...chapter.bow,goal:'netiStore'};
  if(s.rig.docked)return {...chapter.bow,goal:'netiHut'};
  return s.rig.open?{...chapter.bow,goal:'cache'}:chapter.bow;
 }
 if(n===2){
  if(!s.returned)return {...chapter.yard,goal:returnLineTaut(s)?'entry':'gallery'};
  return s.water.spring?{...chapter.sword,goal:'hearth'}:chapter.sword;
 }
 if(n===3)return s.water.rubble?{...chapter.rope,goal:s.archive.clasps===3?'witchCourt':s.witch.shelf!=='right'?'stackroom':s.archive.water&&s.archive.print?'firstLeaf':'archiveHall'}:chapter.rope;
 if(n===4)return s.witch.ring?{...chapter.shroud,goal:'loomhouse'}:chapter.shroud;
 if(n===5)return s.veil.latch?chapter.crown:chapter.escape;
 if(s.root.home)return chapter.ending;
 if(s.root.ending)return chapter.home;
 if(s.root.defeated)return chapter.bud;
 if(s.root.crossed)return chapter.boss;
 if(s.witch.ties.has('rootspan'))return chapter.ash;
 if(s.root.cooled)return chapter.bridge;
 if(s.root.altar)return chapter.cellar;
 if(s.court.procession)return chapter.altar;
 return s.court.glass?{...chapter.glass,goal:'palaceGarden'}:chapter.glass;
}
function nextPassage(s,goal){
 // Room entrances are directed. A locked return stair cannot become a shortcut
 // merely because the map on its other side is known.
 const distances=new Map([[goal,0]]),queue=[goal];
 for(let n=0;n<queue.length;n++){
  const to=queue[n],next=distances.get(to)+1;
  for(const m of Object.values(SCENES)){
   if(m.id===s.scene||distances.has(m.id)||!m.exits.some(e=>e.to===to&&!exitLocked(s,e)&&!interveningSluice(s,e)))continue;
   distances.set(m.id,next);queue.push(m.id);
  }
 }
 const choices=SCENES[s.scene].exits.filter(e=>!exitLocked(s,e)&&!interveningSluice(s,e)&&distances.has(e.to));
 choices.sort((a,b)=>distances.get(a.to)-distances.get(b.to)||Number(s.seen.has(b.to))-Number(s.seen.has(a.to)));
 return choices.find(door=>pencilRoute(s,s.scene,{door,locked:false}))??null;
}
const note=(title,observe,detail,x,y)=>({title,observe,detail,x,y});
const cartReward='보상 · 비상약: 치명상 때 체력 '+FLASK_HEAL+'칸 회복 · 약방에서 다시 채우기';
const cartNote=(...args)=>({...note(...args),reward:cartReward});
function stepOutside(s,d,leg){
 const facing=directions[d.face],known=s.seen.has(d.to),name=known?SCENES[d.to].name.split(' · ').at(-1):d.label;
 return note(d.label+' · '+facing+' 출입구',facing+' 문으로 가자. 그 너머 '+name+'에서 여정을 이을 수 있어.',
  '지금 있는 방에서 '+facing+' 출입구를 찾아. '+leg.place+' 방면으로 이어지는 길이야.',d.x,d.y);
}
function landmark(s,kind,title,observe,detail){
 const p=SCENES[s.scene].props.find(p=>p.kind===kind);return note(title,observe,detail,p.x,p.y);
}
function localErrand(s,local){
 if(s.scene==='serviceHall')return local;
 if(s.scene==='bakery'&&s.hp<maxHealth(s))return landmark(s,'bakeOven','에슈르의 화덕에서 쉬기','벽돌 안쪽에 아직 불씨가 살아 있어.','화덕 옆에서 조사하면 체력이 찬다. 진열대에서는 우유빵을 살 수 있어.');
 if(s.scene==='lake'&&s.owned.includes('sword')&&s.water.lake===3&&!s.purse.caches.has('sluice-bank'))return landmark(s,'coinChest','돌수문 북쪽 동전함 살피기',
  s.cleared.has(SLUICE_STONE)?'동전함을 덮던 문양이 사라졌어.':'동전함의 문양과 동석의 돌껍질이 함께 빛나.',
  s.cleared.has(SLUICE_STONE)?'수문 위 북쪽 둑의 동전함을 열어 봐.':'발구르기를 피한 뒤 갈라진 틈을 노려. 움직이는 돌추에 닿아도 자세가 무너져. 귀환길은 열렸으니 지나쳐 가도 돼.');
 if(s.scene==='dyeYard'&&!s.purse.caches.has('dye-ledge'))return landmark(s,'coinChest','염색 마당 북쪽 선반의 동전함 살피기','낡은 동전함으로 오르는 자국이 나무눈 위쪽으로 이어져 있어.','손잡이로 젖은 천을 옮기면 그늘도 따라가. 아래쪽 길의 머곰을 피해 위로 돌거나, 지팡이로 상대하며 둘러볼 수 있어.');
 if(s.scene==='emberway'&&s.root.crossed&&!s.root.retreat&&!s.root.defeated)return landmark(s,'retreatRing','예배당으로 돌아가는 계단 열기','동쪽 둑 위에 계단이 있고 사슬이 빗장에 걸려 있어. 끝 고리에 잘린 줄이 보여.','고리를 향해 밧줄을 걸면 예배당 귀환로가 열려. 마을에서 빵을 보충하고 이 둑으로 돌아올 수 있어.');
 if(s.scene==='dispensary'&&flaskStatus(s)!=='full')return local;
 if(s.scene==='highpass'&&!s.trails.breach||s.scene==='switchyard'&&s.trails.contacts!==3)return local;
 if(s.scene==='freightCut'&&s.owned.includes('bow')&&!s.trails.wicket)return local;
 if(s.scene==='fenroad'&&!s.trails.lantern)return landmark(s,'ferryLamp','나루 등불의 유리 닦기','물살이 등 앞에서 일정하게 갈라져.','푸른 등 옆에서 유리를 덮은 진흙을 닦아 봐.');
 if(s.scene==='cache'&&s.returned){const freight=freightTask(s);if(freight)return freight;}
 if(s.scene==='stackroom'&&s.witch.medicine&&!delivered(s)){
  const task=s.relief.at<0?landmark(s,'posher','포셔에게 약병 건네기','포셔가 수레에 실 보자기를 펴고 있어.','서가 서쪽에서 포셔에게 말을 걸어 약병을 건네.')
   :note(s.owned.includes('rope')?'서쪽 둑에서 포셔의 약수레 만나기':'밧줄을 얻은 뒤 약수레 길 잇기','두 개의 작은 바퀴 소리가 재의 골목에서 들려.',s.owned.includes('rope')?'들어왔던 서쪽 문을 지나 약수레가 기다리는 둑으로 가. 밧줄로 두 다리를 고정하면 약방까지 길이 이어져.':'약수레는 움직이는 다리를 건너지 못해. 권리의 밧줄을 얻은 뒤 들어왔던 서쪽 문으로 돌아가.',3,11);
  return {...task,reward:cartReward};
 }
 if(s.scene==='stackroom'&&s.owned.includes('sword')&&!s.witch.medicine){
  return {...landmark(s,'medicine','북쪽 약장에서 포셔의 약병 챙기기','북쪽 벽의 약장에서 갈색 약병이 보여.',
   s.witch.shelf==='up'?'기울인 책장을 건너 약장 곁에서 조사해.':'서쪽 서가를 따라 북쪽 약장으로 올라갈 수 있어. 경첩 아래에서 책장을 북쪽으로 받쳐 건너가도 돼.'),reward:cartReward};
 }
 if(s.scene==='ashmarket'&&s.witch.medicine){
  if(delivered(s)&&flaskStatus(s)==='full')return null;
  if(delivered(s)||s.relief.at>=0&&s.witch.ties.has('west')&&s.witch.ties.has('east')){
   const empty=flaskStatus(s)==='empty';
   return cartNote(empty?'동쪽 약방에서 비상약 다시 채우기':'동쪽 약방에서 포셔의 비상약 받기','두 다리가 이어졌어. 동쪽 둑의 약방으로 가자.',
    empty?'약방의 증류기에서 빈 비상약병을 다시 채울 수 있어.':delivered(s)?'포셔가 약방에 도착했어. 안으로 들어가 말을 걸어 봐.':'다리 위에서 길을 비켜 주면 약수레가 따라와. 약방에서 포셔를 만나 보상을 받아.',19,7);
  }
  const cart=aidPosition(s);
  if(!cart)return cartNote('서가의 포셔에게 약병 건네기','약병을 받을 포셔가 북쪽 서가에서 기다려.','북쪽 서가에 돌아가 포셔에게 말을 걸면 약수레가 출발해.',6,4);
  if(!s.owned.includes('rope'))return cartNote('밧줄을 얻은 뒤 약수레 길 잇기','약수레는 흔들리는 다리 앞에서 기다려.','지금은 북쪽 서가를 통해 마녀 왕궁으로 가자. 권리의 밧줄을 얻으면 돌아와 두 다리를 고정할 수 있어.',Math.round(cart.x),Math.round(cart.y));
  const {deck,post}=ashBridgeGoal(s),bank=deck.id==='west'?'서쪽':'동쪽';
  return cartNote(s.tether?'잡은 밧줄을 황동 고리에 묶기':'약수레가 건널 '+bank+' 다리 고정하기','양쪽 둑에 고리가 있고 무거운 수레는 다리가 멎어야 건너.',
   s.tether?'지도에 표시한 황동 고리 위에서 다시 조사하면 밧줄이 묶여.':'표시한 둑에서 움직이는 발판의 고리를 향해 밧줄을 던져. 잡은 뒤 같은 둑의 황동 고리에 묶어.',post.x,post.y);
 }
 return null;
}
export function journalEntry(s,trial=null){
 const leg=milestone(s),local=localTask(s),side=localErrand(s,local);
 if(trial){
  const task=trial==='relief'||trial==='freight'||trial==='roads'||trial==='field'?side??local:local;
  return {leg,task,side:null};
 }
 // A room Butter has entered owns its puzzle guidance. Keep the story's
 // chapter separately, including the completed journey, until she leaves.
 if(SCENES[s.scene].secret)return {leg,task:local,side:null,local:true};
 if(!leg.goal)return {leg,task:note('모험 완료 · 되찾은 엘리아스 둘러보기','오늘은 걷고 싶은 곳으로 가자.','수첩 지도에서 지금까지 연 길을 다시 볼 수 있어.',s.p.x,s.p.y),side};
 if(s.tether||s.thread||leg.locals.includes(s.scene)&&side!==local)return {leg,task:local,side:side?.title===local.title?null:side};
 const door=nextPassage(s,leg.goal);
 return {leg,task:door?stepOutside(s,door,leg):local,side:side?.title===local.title&&!door?null:side};
}
