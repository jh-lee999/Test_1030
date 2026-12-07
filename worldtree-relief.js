import {maxHealth} from './worldtree-health.js?v=foundry68';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';

export const AID_ROUTE=[
 [4,10],[4,9],[5,9],[6,9],[6,8],[7,8],[8,8],[9,8],[10,8],[11,8],[12,8],[13,8],[13,9],
 [13,10],[14,10],[15,10],[16,10],[17,10],[18,10],[19,10],[19,9],[19,8],[19,7]
].map(([x,y])=>({x,y}));
const terminal=AID_ROUTE.length-1;
const west=3,east=12,stepTime=.35;
const waiting=(i,ties)=>i===west&&!ties.has('west')||i===east&&!ties.has('east');
export const delivered=s=>s.relief?.at===terminal;
export const CLINIC_STAIR={x:7,y:5};
export const CLINIC_UNBAR_SECONDS=.32;
export const clinicStairOpen=s=>delivered(s)||s.relief?.stair===true;
export const FLASK_HEAL=2;
export const flaskStatus=s=>delivered(s)&&['full','empty'].includes(s.relief.flask)?s.relief.flask:null;
export function saveWithFlask(s,at,notify){
 if(s.hp!==0||flaskStatus(s)!=='full')return false;
 s.relief.flask='empty';s.hp=Math.min(maxHealth(s),FLASK_HEAL);s.revision++;
 s.events.push({type:'flaskSave',at:{...at},t:s.clock,life:1.2});
 notify(s,'포셔의 비상약을 마셨다. 체력 +2 · 빈 병은 임시 약방의 증류기에서 다시 채울 수 있다.',4.6);return true;
}
export const inTransit=s=>s.relief?.at>=0&&s.relief.at<terminal;
export const POSHER_FAREWELL_SECONDS=4.6;
export const posherPresent=s=>s.relief.at<0||s.events.some(e=>e.type==='posherFarewell'&&s.clock-e.t<e.life);
export function reliefState(raw,witch,canUnbar=false){
 const stair=canUnbar&&raw?.stair===true?{stair:true}:{};
 if(!witch.medicine||!Number.isInteger(raw?.at)||raw.at<0)return {at:-1,u:0,...stair};
 const limit=!witch.ties.has('west')?west:!witch.ties.has('east')?east:terminal;
 const at=Math.min(raw.at,limit);
 const u=at<limit&&Number.isFinite(raw.u)&&raw.u>=0&&raw.u<1?raw.u:0;
 // Completed old deliveries do not silently award a new carried charge.
 // Posher hands over the reward when Butter actually visits the clinic.
 const flask=at===terminal&&raw.at===terminal&&['full','empty'].includes(raw.flask)?raw.flask:null;
 return {at,u,...stair,...(flask?{flask}:{})};
}
export function infirmary(scene,exit,prop){
 return scene('dispensary','벨리티엔 · 임시 약방','belitien',
  [[7,4,17,10],[5,6,9,10],[15,6,19,10],[9,10,15,11],[10,11,14,13]],
  [exit(12,13,'ashmarket',[19,8],'down','재의 골목 동쪽 둑'),exit(7,5,'refuge',[6,8],'up','피난처로 난 계단',{aid:true})],
  [prop('wardPosher',13,6,'포셔와 이야기'),prop('still',15,6,'라즈베리 증류기 살피기'),prop('sickCot',8,8,'붉은 담요 곁에서 쉬기'),
   prop('herbPress',17,8,'눌러 말린 약초'),prop('phialCrate',11,5),prop('wardBasin',6,9)],
  {spawn:{x:12,y:12}});
}
export function aidPosition(s){
 if(s.scene!=='ashmarket'||s.relief.at<0||delivered(s))return null;
 const {at,u}=s.relief,a=AID_ROUTE[at],b=AID_ROUTE[at+1];
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,face:b.x<a.x?'left':b.x>a.x?'right':b.y<a.y?'up':'down',moving:u>0};
}
const same=(a,b)=>a?.x===b.x&&a?.y===b.y;
export function aidSolid(s,p){
 if(s.scene!=='ashmarket'||s.relief.at<0||delivered(s))return false;
 return same(p,AID_ROUTE[s.relief.at])||s.relief.u>0&&same(p,AID_ROUTE[s.relief.at+1]);
}
export function aidPrompt(s){
 if(s.scene==='dispensary'&&s.owned.includes('sword')&&!s.motion&&!clinicStairOpen(s)){
  const [dx,dy]=DIRECTIONS[s.face];
  if(s.p.x+dx===CLINIC_STAIR.x&&s.p.y+dy===CLINIC_STAIR.y)
   return {kind:'clinicLatch',...CLINIC_STAIR,label:'피난처 계단 빗장 열기'};
 }
 const cart=aidPosition(s);if(!cart||s.motion)return null;
 const [dx,dy]=DIRECTIONS[s.face];
 if(Math.hypot(s.p.x+dx-cart.x,s.p.y+dy-cart.y)>.65)return null;
 return {kind:'aidCart',x:Math.round(cart.x),y:Math.round(cart.y),label:'포셔의 약수레 살피기'};
}
export function advanceRelief(s,dt,notify){
 if(s.relief.at<0||delivered(s))return;
 const rig=s.relief,onRoad=s.scene==='ashmarket';
 let remaining=dt;
 while(remaining>1e-8&&rig.at<terminal){
  const next=AID_ROUTE[rig.at+1],before=rig.u;
  if(waiting(rig.at,s.witch.ties))return;
  if(onRoad&&before===0){
   if([s.p,s.motion?.from,s.motion?.to].some(p=>same(p,next)))return;
   // Keep the near cleat free while Butter approaches from the far side.
   const bridge=rig.at===west?[7,12,8]:rig.at===east?[14,19,10]:null;
   if(bridge&&s.p.y===bridge[2]&&s.p.x>=bridge[0]&&s.p.x<=bridge[1]&&s.face==='left')return;
  }
  const used=Math.min(remaining,(1-before)*stepTime);
  rig.u=Math.min(1,before+used/stepTime);remaining-=used;
  if(rig.u>=1-1e-8){
   rig.at++;rig.u=0;s.revision++;
   if(rig.at===terminal){
    if(onRoad||s.scene==='dispensary'){
     s.events.push({type:'aidArrive',at:onRoad?{...next}:{x:13,y:6},t:s.clock,life:1.8});
     notify(s,rig.stair?'포셔가 약방 창을 밀어 올렸다. 도착한 약병을 안쪽 선반에 놓는다.':'포셔가 약방 창을 밀어 올렸다. 안쪽에서 걸어 뒀던 피난처 계단의 빗장도 풀렸다.',4.4);
    }
    return;
   }
   if(onRoad&&waiting(rig.at,s.witch.ties))s.events.push({type:'aidWait',at:{...next},t:s.clock});
  }else if(Math.floor(before*4)!==Math.floor(rig.u*4))s.revision++;
 }
}
export function aidInteract(s,o,notify){
 switch(o.kind){
 case 'clinicLatch':
  if(aidPrompt(s)?.kind!=='clinicLatch')return false;
  s.relief.stair=true;s.revision++;
  s.events.push({type:'clinicUnbar',at:{...CLINIC_STAIR},t:s.clock,life:1.2});
  notify(s,'빗장을 들어 올렸다. 계단이 입구 아래 피난처로 이어진다.',3.2);return true;
 case 'posher':
  if(!s.witch.medicine)return false;
  if(s.relief.at<0){s.relief={...s.relief,at:0,u:0};s.revision++;s.events.push({type:'loadPhials',at:{...o},t:s.clock,life:1.5});}
  {
   const farewell=s.events.findLast(e=>e.type==='posherFarewell');
   if(farewell)farewell.t=s.clock;
   else s.events.push({type:'posherFarewell',at:{...o},t:s.clock,life:POSHER_FAREWELL_SECONDS});
  }
  notify(s,'포셔　“약병은 멀쩡하네. 후후, 좋아. 기다리는 애들한테 가져가야겠어. 수레는 내가 가져올게.”',POSHER_FAREWELL_SECONDS);return true;
 case 'aidCart':{
  const stop=waiting(s.relief.at,s.witch.ties);
  notify(s,stop?'포셔　“앗, 약병끼리 부딪히잖아. 이러다 실험도 하기 전에 다 깨지겠어!”':'포셔　“버터, 잠깐만 비켜 줄래? 수레가 지나가야 하거든.”');return true;
 }
 case 'wardPosher':
  if(!delivered(s))return false;
  if(!flaskStatus(s)){
   s.relief.flask='full';s.revision++;s.events.push({type:'flaskGift',at:{...o},t:s.clock,life:1.3});
   notify(s,'포셔의 비상약을 받았다. 치명상을 한 번 막고 체력 2칸을 회복한다. 빈 병은 이 약방의 증류기에서 다시 채울 수 있다.',6);return true;
  }
  notify(s,flaskStatus(s)==='empty'?'포셔　“빈 병은 버리지 마. 옆 증류기에 약이 더 남아 있거든. 아직 쓸 수 있어.”':'포셔　“버터 몫은 따로 담아 뒀어. 후후, 네가 도와줬으니 이 정도는 해줘야지.”');return true;
 case 'sickCot':s.hp=maxHealth(s);s.revision++;s.events.push({type:'wardRest',at:{...o},t:s.clock});
  notify(s,delivered(s)?'따뜻한 약초 찜질팩을 무릎에 올렸다. 옆방에서 작은 잔을 꺼내는 소리가 난다. 체력이 찼다.':'마른 담요에 감싸 앉았다. 빈 찜질팩 옆에 낡은 약 상자가 놓여 있다. 체력이 찼다.');return true;
 case 'still':
  if(flaskStatus(s)==='empty'){
   s.relief.flask='full';s.revision++;s.events.push({type:'flaskRefill',at:{...o},t:s.clock,life:1.1});
   notify(s,'비상약을 다시 채웠다. 치명상을 한 번 막고 체력 2칸을 회복한다.',4);return true;
  }
  notify(s,flaskStatus(s)==='full'?'약병에 한 회분이 가득 찼다. 빈 병이 되면 이 증류기에서 다시 채울 수 있다.':delivered(s)?'기포 하나가 붉은 관을 타고 올라온다. 포셔가 옆에서 작은 약병을 챙긴다.':'증류기 밑불이 꺼져 있다. 창가에 빈 병을 담을 자리가 두 줄 나 있다.');return true;
 case 'herbPress':notify(s,'종이 두 장 사이에 말린 약초가 끼워져 있다. 겉장에 포셔의 글씨로 「비 오면 안으로」라고 적혀 있다.');return true;
 default:return false;
 }
}
export function aidLead(s){
 if(s.scene!=='dispensary')return null;
 if(delivered(s)&&!flaskStatus(s))return ['약방에서 포셔에게 비상약 받기','창가에 도착한 약병 가운데 작은 병을 따로 챙겨 뒀네.','북쪽 창가의 포셔 옆에서 조사하면 버터 몫의 비상약을 받을 수 있어.',13,6];
 if(flaskStatus(s)==='empty')return ['증류기에서 빈 비상약병 채우기','붉은 관 아래에 병 하나 놓을 자리가 있어.','포셔 오른쪽 증류기 옆에서 조사하면 한 회분을 다시 담을 수 있어.',15,6];
 if(delivered(s))return ['임시 약방에서 피난처로 돌아가는 계단','서쪽 차양이 걷혔어. 약방에서 곧장 대피소에 닿겠네.','서쪽 위 계단으로 올라가면 마녀 왕국 입구 바로 아래야.',7,5];
 return clinicStairOpen(s)?['열어 둔 계단으로 피난처에 돌아가기','약병을 기다리는 자리는 아직 비어 있어. 포셔는 무너진 서가에 남았나 봐.','서쪽 위 계단으로 피난처에 돌아가거나 남쪽 현관으로 재의 골목을 둘러봐.',7,5]:
 ['약방 안쪽에서 피난처 계단 빗장 열기','서쪽 위 계단에 이쪽에서 들어 올릴 빗장이 보여.','계단 바로 아래에서 조사하면 피난처로 돌아갈 지름길이 열린다.',7,5];
}
