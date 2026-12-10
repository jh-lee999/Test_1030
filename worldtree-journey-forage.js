import {maxHealth} from './worldtree-health.js?v=foundry68';
import {INSPECTOR} from './worldtree-yard.js?v=circuit142';
import {DIRECTIONS,shift,same} from './worldtree-world.js?v=relic23';
import {prizeFor} from './worldtree-journey-combat.js?v=release291';
import {SLUICE_STONE} from './worldtree-sluice.js?v=sluice82';
import {staffReach} from './worldtree-strikes.js?v=release291';

// Patches grow on the shoulder, leaving a clear route even before Butter earns the sword.
const beds={
 southwall:[[5,9],[8,5,2],[19,10]],freightCut:[[5,8],[8,12]],millRace:[[4,7],[7,12,2],[16,10]],
 fenroad:[[5,12],[8,6,2],[17,10]],
 hub:[[7,7],[8,10,1,'hub/8,8'],[9,10],[14,10],[16,5,2],[19,6]],
 falls:[[17,12],[16,11],[8,11,2],[6,12]],
 lake:[[14,13],[15,13],[18,12,2],[8,5]],
 foot:[[7,8],[9,7],[15,6],[19,11,2]],
};
const key=(scene,p)=>scene+'/'+p.x+','+p.y;
export const BREAD_COST=2,WRAP_COST=8;
export const PANTRY_COUNTER={x:11,y:8},WRAP_STAND={x:14,y:8};
export const breadHealing=s=>s.purse.wrap?3:2;
export const breadCount=s=>s.purse.bun?(s.purse.spare?2:1):0;
export const breadCapacity=s=>s.archive.stair?2:1;
export const atPantry=s=>s.scene==='bakery'&&[PANTRY_COUNTER,WRAP_STAND].some(p=>Math.abs(s.p.x-p.x)+Math.abs(s.p.y-p.y)===1);
const breadStalls={hub:{x:10,y:6},bakery:{x:9,y:8}};
export function supplyVendor(s){
 if(atPantry(s))return {name:'에슈르의 진열대',wrap:true};
 const stall=breadStalls[s.scene];
 return stall&&Math.abs(s.p.x-stall.x)+Math.abs(s.p.y-stall.y)===1?
  {name:s.scene==='hub'?'에슈르의 빵수레':'우유빵 진열대',wrap:false}:null;
}
// A patch moved off the cart road keeps its original collectible ID in v1 saves.
const patchId=(scene,[x,y,,savedId])=>savedId??key(scene,{x,y});
export const blades=scene=>(beds[scene]||[]).map((row,i)=>({kind:'grass',x:row[0],y:row[1],label:'풀숲 살펴보기',variant:i%3,id:patchId(scene,row)}));
const values=new Map();
for(const [scene,bed] of Object.entries(beds))for(const row of bed)values.set(patchId(scene,row),row[2]??1);
const caches=[
 {id:'sluice-bank',scene:'lake',x:9,y:8,gold:4,name:'돌수문의 동전함',requires:SLUICE_STONE},
 {id:'buried-side',scene:'netiCave',x:19,y:7,gold:4,name:'낡은 동전함'},
 {id:'freight-bank',scene:'freightCut',x:16,y:3,gold:3,name:'수로 위 동전함'},
 {id:'reed-alcove',scene:'reedgate',x:20,y:11,gold:4,name:'갈대 둑의 동전함'},
 {id:'crag-ledge',scene:'highpass',x:20,y:10,gold:4,name:'고갯길 동전함'},
 {id:'dye-ledge',scene:'dyeYard',x:17,y:4,gold:4,name:'염색 마당의 동전함'}
];
const cacheValues=new Map(caches.map(cache=>[cache.id,cache.gold]));
export const supplyCaches=scene=>caches.filter(cache=>cache.scene===scene).map(cache=>({...cache,kind:'coinChest',label:cache.name+' 열기'}));
const savedSet=(list,allow)=>new Set(Array.isArray(list)?list.filter(item=>allow.has(item)):[]);
export function provisions(old,cleared=new Set(),onGround=()=>true,freightPay=0,extraPocket=false){
 const cut=savedSet(old?.cut,values),gathered=savedSet(old?.gathered,cut);
 const claimed=savedSet(old?.caches,cacheValues);
 const paid=savedSet(old?.paid,cleared),drops=new Map();
 for(const record of Array.isArray(old?.drops)?old.drops:[]){
  if(!Array.isArray(record))continue;
  const [id,p]=record,prize=prizeFor(id);
  if(!prize||!cleared.has(id)||paid.has(id))continue;
  const valid=Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&onGround(prize.scene,p);
  drops.set(id,valid?{x:p.x,y:p.y}:{...prize.home});
 }
 // Some cleared-drone saves have no remaining pickup. Its battery still has to
 // be collected before either contact can be powered by hand.
 if(cleared.has(INSPECTOR)&&!paid.has(INSPECTOR)&&!drops.has(INSPECTOR))
  drops.set(INSPECTOR,{...prizeFor(INSPECTOR).home});
 const huntGold=Number.isSafeInteger(old?.huntGold)?Math.min(1000000000,Math.max(0,old.huntGold)):0;
 const earned=huntGold+freightPay+[...claimed].reduce((sum,id)=>sum+cacheValues.get(id),0)+[...gathered].reduce((sum,id)=>sum+values.get(id),0)+[...paid].reduce((sum,id)=>sum+prizeFor(id).gold,0);
 const wrap=old?.wrap===true&&earned>=WRAP_COST,available=earned-(wrap?WRAP_COST:0);
 const gold=Number.isInteger(old?.gold)?Math.min(available,Math.max(0,old.gold)):available;
 return {cut,gathered,paid,drops,caches:claimed,treats:savedSet(old?.treats,drops),gold,huntGold,wrap,bun:old?.bun===true,spare:extraPocket&&old?.bun===true&&old?.spare===true};
}
export const packProvisions=p=>({gold:p.gold,huntGold:p.huntGold,wrap:p.wrap,bun:p.bun,spare:p.spare,caches:[...p.caches],cut:[...p.cut],gathered:[...p.gathered],paid:[...p.paid],treats:[...p.treats],drops:[...p.drops].map(([id,at])=>[id,{...at}])});
export function openCache(s,obj,notify){
 const cache=caches.find(item=>item.id===obj.id&&item.scene===s.scene&&same(item,obj));
 if(!cache||Math.abs(s.p.x-cache.x)+Math.abs(s.p.y-cache.y)>1)return false;
 if(cache.requires&&!s.cleared.has(cache.requires)){notify(s,'뚜껑의 돌 문양이 수문 곁 동석의 돌껍질과 함께 빛난다. 아직 열리지 않는다.');return true;}
 if(s.purse.caches.has(cache.id)){notify(s,'뚜껑이 열린 동전함이다. 안은 비어 있다.');return true;}
 s.purse.caches.add(cache.id);s.purse.gold+=cache.gold;s.revision++;
 s.events.push({type:'cacheOpen',id:cache.id,at:{...obj},t:s.clock,life:1.1});
 notify(s,cache.name+'에서 동전을 챙겼다. 골드 +'+cache.gold,2.8);return true;
}
export function cutGrass(s,map,notify,target=null){
 const front=target??shift(s.p,...DIRECTIONS[s.face]);
 const uncut=p=>p.kind==='grass'&&!s.purse.cut.has(p.id);
 const blade=map.props.find(p=>uncut(p)&&same(p,front))??(!target&&map.props.find(p=>uncut(p)&&same(p,s.p)));if(!blade)return false;
 s.purse.cut.add(blade.id);s.revision++;s.events.push({type:'snip',t:s.clock,at:{x:blade.x,y:blade.y},face:s.face});
 if(s.purse.cut.size===1)notify(s,'풀잎 사이에서 반짝이는 게 튀어나왔다.',2.1);
 if(same(blade,s.p))pickGold(s,map,notify);
 return true;
}
export function brushGrass(s,map,origin,face,solid,contacts,scale=1){
 for(const blade of map.props){
  if(blade.kind!=='grass'||s.purse.cut.has(blade.id)||contacts.has(blade.id)||!staffReach(origin,blade,face,solid,scale))continue;
  const sound=contacts.size===0;contacts.add(blade.id);
  // A blunt staff parts the existing patch; only the sword harvests it.
  s.events.push({type:'grassBrush',id:blade.id,at:{x:blade.x,y:blade.y},face,t:s.clock,life:.34,sound});
 }
}
export function pickGold(s,map,notify,remoteId=null){
 const blade=!remoteId&&map.props.find(p=>p.kind==='grass'&&same(p,s.p));
 let n=0,battery=false,treats=0;
 if(blade&&s.purse.cut.has(blade.id)&&!s.purse.gathered.has(blade.id)){
  s.purse.gathered.add(blade.id);n+=values.get(blade.id);
 }
 for(const [id,at] of s.purse.drops){
  const prize=prizeFor(id);if(!prize||prize.scene!==map.id||(remoteId?id!==remoteId:!same(at,s.p)))continue;
  if(s.purse.treats.delete(id))treats++;
  s.purse.drops.delete(id);s.purse.paid.add(id);n+=prize.gold;if(id===INSPECTOR)battery=true;
 }
 if(!n)return;
 s.purse.gold+=n;s.revision++;
 const healed=Math.min(treats,maxHealth(s)-s.hp);s.hp+=healed;
 if(healed)s.events.push({type:'candyHeal',at:{...s.p},t:s.clock});
 const extra=battery?' · 드론의 축전지를 챙겼다.':healed?' · 사탕으로 체력 +'+healed:'';
 s.events.push({type:'coin',at:{...s.p},t:s.clock});notify(s,'골드 +'+n+extra,extra?2.8:1.15);
}
export function buyBread(s,notify){
 if(s.purse.bun&&breadCount(s)>=breadCapacity(s)){notify(s,s.purse.spare?'보자기 두 칸에 우유빵이 하나씩 들었다.':'가방에 우유빵이 하나 있다. 체력 옆 빵 버튼이나 H로 먹을 수 있다.');return;}
 if(s.purse.gold<BREAD_COST){notify(s,'에슈르의 우유빵　“한 개에 2골드. 동전은 접시에 놓아 줘!”');return;}
 s.purse.gold-=BREAD_COST;s.purse.spare=s.purse.bun;s.purse.bun=true;s.revision++;s.events.push({type:'bread',at:s.p,t:s.clock});
 notify(s,'나무 접시에 2골드를 놓고 따끈한 우유빵을 챙겼다.');
}
export function eatBread(s,notify){
 if(!s.purse.bun||s.hp>=maxHealth(s))return false;
 const healed=Math.min(breadHealing(s),maxHealth(s)-s.hp);
 s.purse.bun=s.purse.spare;s.purse.spare=false;s.hp+=healed;s.revision++;
 s.events.push({type:'eatBread',at:{...s.p},healed,t:s.clock,life:.8});
 notify(s,'우유빵을 먹었다. 체력 +'+healed,2);return true;
}
export function purchaseSupply(s,item,notify){
 const vendor=supplyVendor(s);if(!vendor)return false;
 if(item==='bread'){
  const before=s.purse.gold;buyBread(s,notify);return s.purse.gold<before;
 }
 if(item!=='wrap'||!vendor.wrap||s.purse.wrap)return false;
 if(s.purse.gold<WRAP_COST){notify(s,'보온 보자기는 8골드다. 지금 가진 동전으로는 모자란다.');return false;}
 s.purse.gold-=WRAP_COST;s.purse.wrap=true;s.revision++;
 s.events.push({type:'warmWrap',at:{...s.p},t:s.clock,life:1.2});
 notify(s,'보온 보자기에 빵을 감쌌다. 이제 우유빵 한 개로 체력 3칸을 회복한다.',3.4);return true;
}
