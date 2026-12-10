import {REFINEMENTS,refined} from './worldtree-treasure-growth.js?v=volley252';
import {speechLine} from './worldtree-speech.js?v=passage281';
import {relic} from './worldtree-journey-world.js?v=contact264';
import {fitNotice,noticeZones} from './worldtree-notice-space.js?v=passage281';
import {bowTrialStep} from './worldtree-bow-trial.js?v=utility204';
import {swordTrialStep} from './worldtree-sword-trial.js?v=ground205';
import {onSlab} from './worldtree-cave.js?v=voices189';
import {freightLift} from './worldtree-mine.js?v=contact264';
import {crownReturnReady} from './worldtree-crown-return.js?v=crown256';
import {same} from './worldtree-world.js?v=relic23';

const actions={staff:'휘두르기 · X로 불 켜기/끄기',bow:'질주',sword:'내려찍기 · 돌추 밀기 · 지팡이와 연계',rope:'밧줄 던지기 · 고정',shroud:'수의 여미기',crown:'왕관 세우기'};
const stoneRest='돌판이 멎었다. 모래가 눌린 자리에 납작한 돌이 드러났다. 내려서 걸을 수 있다.';
const freightRising='저울의 추가 내려가며 승강기의 철창을 끌어올리고 있다.';
const crownRaised='버터가 왕관의 보석을 세웠다. 방향으로 빛을 겨누고 X로 내릴 수 있다.';
const shelfArrivals=new Map([
 ['젖은 책들이 떠오른다. 위층 책장과 높이가 맞아 간다.',{high:true,body:'서가가 위층 높이에 맞춰 멎었다.'}],
 ['쇠줄이 풀리며 서가가 아래층으로 내려간다.',{high:false,body:'서가가 아래층 발판에 닿아 멎었다.'}]
]);
const shortNotes=new Map([
 ['돌추의 북쪽 면을 기둥이 막는다. 옆면에는 설 자리가 남아 있다.','북쪽은 기둥에 막혔다. 옆면에서 돌추를 밀자.'],
 ['버터가 숨을 고르고 길목에 다시 섰다. 보물과 열어 둔 길은 간직하고 있다.','길목에서 다시 시작 · 보물과 열린 길 유지'],
 ['버터가 수의의 깃을 풀었다.','수의 해제'],
 ['수의를 여미자 버터의 발소리가 안개에 묻힌다.','수의 착용'],
 [crownRaised,'반사 자세 · 방향으로 조준 / X 해제'],
 ['왕관을 바로 썼다.','반사 자세 해제'],
 ['돌판 위에 섰다. 방향을 고르고 활로 질주하면 판이 함께 밀린다.','돌판 위 · 활로 밀기 가능'],
 [stoneRest,'지나온 길은 걸을 수 있다 · 방향을 길게 눌러 내리기'],
 ['메죵이 첫 솔기를 잡았다. 다음 바늘귀는 낮은 쪽에서 빛난다.','첫 솔기 완성. 아래쪽 바늘귀로 가자.'],
 ['사리의 가위가 닫히며 엉킨 실 한 올이 떨어진다. 마지막 바늘귀엔 흰 천이 걸렸다.','둘째 솔기 완성. 위쪽 바늘귀로 가자.'],
 ['베루가 발판을 눌렀다. 실끝을 오른쪽 북받침에 걸 수 있다.','마지막 실끝을 오른쪽 북받침에 놓자.'],
 ['북이 받침에 닿았다. 마지막 올이 조여지자 베루 팔에 흰 수의가 내려앉는다.','수선 완료. 베루에게 수의를 받자.'],
 ['나무 접시에 2골드를 놓고 따끈한 우유빵을 챙겼다.','우유빵 +1 · 2골드 사용']
]);
// These describe a current stance. An attack or gear change can end it before
// the brief message expires; do not advertise controls that are no longer active.
const stanceNotes=new Map([
 ['수의를 여미자 버터의 발소리가 안개에 묻힌다.',['shroud','worn']],
 [crownRaised,['crown','focus']]
]);
const readingActions=new Set(['staffWind','swordWind','dash','shot']);
// Describe the existing short counter only when an ordinary aimed attack
// threatens this tile. Continuous window/boss reflection keeps its own wording.
function crownPulseNote(s){
 if(!s?.focus||s.equipped!=='crown'||!refined(s,'crown'))return null;
 const here=target=>target&&same(target,s.p);
 const warning=s.foes?.some(e=>e.hp>0&&e.kind==='drone'&&['wind','strike'].includes(e.phase)&&e.targets?.some(here));
 const incoming=s.pulses?.some(shot=>!shot.returned&&here(shot.to)&&shot.start+shot.duration>=s.clock);
 if(!warning&&!incoming)return null;
 const title='왕관 · 순간 반사',kind='observation';
 if(crownReturnReady(s))return {title,kind,body:'반짝이는 동안 탄을 향해 조준',detail:'왕관을 세운 순간에 탄을 되돌린다.'};
 const facet=s.events.findLast(e=>e.type==='facet');
 if(facet&&s.crownPulseFacet===facet.t)return {title,kind,body:'한 번 반사했다 · X로 내리기',detail:'다음 공격이 닿기 직전에 다시 세우기'};
 return {title,kind,body:'반사 시간 끝 · X로 내리기',detail:'탄이 닿기 직전에 다시 세우기'};
}
// Only named residents speak. Signs, papers, controls and results have no speaker.
export function fieldNotice(text,state=null){
 const spoken=speechLine(text),plain=(spoken?spoken.aside:text).trim();
 if(!plain)return null;
 if(plain===crownRaised){const counter=crownPulseNote(state);if(counter)return counter;}
 if(spoken&&/체력(?:이|을)? (?:가득|회복|찼)/.test(plain))return {body:'체력 회복',kind:'result'};
 const food=/^우유빵을 먹었다\. 체력 \+(\d+)$/.exec(plain);
 if(food)return {title:'우유빵',body:'체력 +'+food[1],icon:'bun',kind:'result'};
 if(plain.startsWith('포셔의 비상약을 받았다.'))return {title:'포셔의 비상약',body:'치명상 1회 방어 · 체력 2칸 회복',detail:'빈 병은 임시 약방의 증류기에서 다시 채울 수 있다.',icon:'flask',kind:'result'};
 if(plain.startsWith('포셔의 비상약을 마셨다.'))return {title:'비상약 사용',body:'치명상 방어 · 체력 +2',detail:'빈 병 · 임시 약방의 증류기에서 다시 채우기',icon:'flask',kind:'result'};
 if(plain.startsWith('비상약을 다시 채웠다.'))return {title:'비상약 충전',body:'치명상 1회 방어 · 체력 2칸 회복',icon:'flask',kind:'result'};
 const cache=/^(.+동전함)에서 동전을 챙겼다\. 골드 \+(\d+)$/.exec(plain);
 if(cache)return {title:cache[1],body:'골드 +'+cache[2],icon:'coin',kind:'result'};
 const freight=/운반 수당 \+(\d+)골드$/.exec(plain);
 if(freight)return {title:'광석 운반 수당',body:'골드 +'+freight[1],detail:'화물 승강기 열림',icon:'coin',kind:'result'};
 if(plain==='보온 보자기에 빵을 감쌌다. 이제 우유빵 한 개로 체력 3칸을 회복한다.')
  return {title:'보온 보자기',body:'우유빵 회복량 2 → 3칸',icon:'warmWrap',kind:'result'};
 const quote=/^([^“\n]+)“([^”]*)”([\s\S]*)$/.exec(plain);
 if(quote)return {title:quote[1].trim(),body:quote[2]+quote[3],kind:'reading'};
 if(/^[←→↑↓]\s/.test(plain))return {body:plain,kind:'reading'};
 if(plain===stoneRest&&state&&!onSlab(state))return {body:'돌판이 지나온 길은 걸을 수 있다.',kind:'observation'};
 if(plain===freightRising&&state?.scene==='cache'&&freightLift(state)>=1)
  return {body:'승강기의 철창이 열렸다. 지상 화물 수로로 올라갈 수 있다.',kind:'observation'};
 const shelf=state?.scene==='rainStacks'&&!state.ferryTrip&&shelfArrivals.get(plain);
 if(shelf&&state.archive?.high===shelf.high)return {body:shelf.body,kind:'observation'};
 return {body:shortNotes.get(plain)??plain,kind:/^골드 \+/.test(plain)?'result':'observation'};
}

// Adapt system instructions only. Written quotations and NPC speech retain
// their words; no input device changes the saved message or story state.
export function noticeControlLabels(note,labels){
 if(!note||!labels||note.kind==='reading')return note;
 const replace=text=>typeof text==='string'?text.replace(/\b[ZXVE]\b/g,key=>labels[key]??key):text;
 return {...note,body:replace(note.body),key:replace(note.key),detail:replace(note.detail)};
}

export function fieldNotices(element,drawIcon,field,blockers=[],safeArea=field,quickBowHint=()=>null,controlLabels=()=>null){
 const title=element.querySelector('[data-notice-title]'),body=element.querySelector('[data-notice-body]'),key=element.querySelector('kbd'),detail=element.querySelector('[data-notice-detail]'),picture=element.querySelector('canvas');
 let state,record,gift,seenGift,last='',pictureId,dirty=true,resetWidth=true,layout,previous=null,retry=0,activeGift=false,rebound=null,lastReturn=-Infinity;
 if(field){
  const observer=new ResizeObserver(entries=>{dirty=true;if(entries.some(e=>e.target!==element))resetWidth=true;});
  for(const target of new Set([element,field,safeArea,...blockers]))observer.observe(target);
  element.dataset.fit='false';
 }
 function show(s,text,paused){
  if(state!==s){state=s;record=null;gift=null;seenGift=null;previous=null;dirty=true;rebound=null;lastReturn=-Infinity;}
  const returned=s.events.findLast(e=>e.type==='landingReturn'||e.type==='finishInterrupted');
  if(returned&&returned.t>lastReturn){
   lastReturn=returned.t;rebound={t:returned.t,scene:s.scene,notice:s.notice,type:returned.type,reason:returned.reason};
  }
  // The motion event is brief; keep its explanation readable on the game clock.
  // New real actions/messages retire it, and older expiring events cannot revive it.
  if(rebound&&(rebound.scene!==s.scene||s.notice!==rebound.notice||s.clock-rebound.t>=1.4||
   s.events.some(e=>readingActions.has(e.type)&&e.t>=rebound.t)))rebound=null;
  const trial=bowTrialStep(s)??swordTrialStep(s);
  if(!record||record.text!==text||record.notice!==s.notice){
   const bank=s.events.findLast(e=>e.type==='bankBlocked'&&e.notice===s.notice);
   record={text,notice:s.notice,scene:s.scene,trialStep:trial&&text===trial.text[1]?trial.id:null,bank:bank?.at};previous=null;dirty=true;retry=0;
   if(fieldNotice(text,s)?.kind==='reading')record.actions=new Set(s.events.filter(e=>readingActions.has(e.type)));
  }
  // Reading stays available while walking or paused. Once Butter actually
  // commits to combat, retire this reading; rejected/queued taps do not count.
  const action=record.actions&&s.events.findLast(e=>readingActions.has(e.type));
  if(action&&!record.actions.has(action))record.outdated=true;
  // A blocked approach describes its current physical state. The same weight
  // can leave its pillar without changing target ID. Keep receipts/book hints.
  if(record.trialStep&&(record.trialStep!==trial?.id||record.text!==trial.text[1]))record.outdated=true;
  // The failed step belongs to its departure bank. Retire it once Butter
  // actually leaves, even if the first visible frame is already mid-crossing.
  if(record.bank&&(s.p.x!==record.bank.x||s.p.y!==record.bank.y))record.outdated=true;
  const event=s.events.findLast(e=>e.type==='acquire');
  if(event&&event!==seenGift){seenGift=event;gift={id:event.id,at:event.t,scene:s.scene,notice:s.notice,read:0,last:null};}
  if(gift&&(gift.scene!==s.scene||gift.notice!==s.notice||s.equipped!==gift.id||s.clock-gift.at>=(gift.read<1.4?7:4.2)))gift=null;
  let note=record.scene===s.scene&&!record.outdated?fieldNotice(text,s):null;
  const stance=stanceNotes.get(text);
  if(stance&&(s.equipped!==stance[0]||!s[stance[1]]))note=null;
  if(!note&&!text.trim())note=crownPulseNote(s);
  activeGift=false;
  if(gift&&s.clock-gift.at>=.25){
   const item=relic(gift.id),remedy=s.owned.includes(item.remedy)?relic(item.remedy):null;
   note={kind:'treasure',icon:gift.id,title:item.name+' 획득',body:actions[gift.id],key:gift.id==='staff'?'Z':'X',detail:remedy?'부작용 상쇄 · '+remedy.short:''};
   const shortcut=gift.id==='bow'&&quickBowHint();
   if(shortcut)note.key=shortcut;
   const labels=controlLabels();
   if(labels?.Z==='공격'&&s.owned.length>1)note.detail+=(note.detail?' · ':'')+labels.X+' 길게: 보물 선택';
   activeGift=true;
  }
  const upgrade=s.events.findLast(e=>e.type==='treasureUpgrade'&&s.clock-e.t<5);
  if(upgrade){note={kind:'treasure',icon:upgrade.id,title:relic(upgrade.id).short+' 강화 · '+REFINEMENTS[upgrade.id].name,body:REFINEMENTS[upgrade.id].effect};activeGift=false;}
  note=noticeControlLabels(note,controlLabels());
  const growth=s.events.findLast(e=>e.type==='vigor'&&s.clock-e.t<3);
  if(growth){
   const receipt=note?.kind==='result'&&/^골드 \+\d+$/.test(note.body)?note.body:null;
   note={kind:'result',title:'최대 체력 +1',body:receipt?receipt+' · 체력 모두 회복\n정비반 옆문 열림':'체력이 모두 회복됐다. 정비반 옆문이 열린다.'};activeGift=false;
  }
  if(!note&&(!text.trim()||record.outdated)&&rebound)note={kind:'observation',body:rebound.type==='finishInterrupted'?
   '피격으로 내려찍기가 끊겼다.':rebound.reason==='occupied'?
   '착지할 자리가 막혀 원래 둑으로 돌아왔다.':rebound.reason==='interrupted'?
   '내려찍기가 끊겨 원래 둑으로 돌아왔다.':'원래 둑으로 돌아왔다.'};
  element.hidden=!note||paused;
  if(!note)return;
  const signature=JSON.stringify(note);
  if(signature!==last){
   last=signature;dirty=true;previous=null;element.dataset.kind=note.kind;element.dataset.icon=note.icon??'';
   title.textContent=note.title??'';title.hidden=!note.title;body.textContent=note.body;
   key.textContent=note.key??'';key.hidden=!note.key;detail.textContent=note.detail??'';detail.hidden=!note.detail;
   picture.hidden=!note.icon;
   if(note.icon&&note.icon!==pictureId){drawIcon(picture,note.icon);pictureId=note.icon;}
  }
 }
 function place(s,view,speechBox){
  if(element.hidden||!view||!field)return;
  if(!dirty&&!previous&&s.clock<retry)return;
  if(dirty){
   const area=field.getBoundingClientRect();
   const safe=safeArea.getBoundingClientRect(),bounds=safeArea===field?{x:12,y:12,w:area.width-24,h:area.height-24}:{x:safe.x-area.x,y:safe.y-area.y,w:safe.width,h:safe.height};
   const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x-area.x,y:r.y-area.y,w:r.width,h:r.height,fixed:true};};
   const controls=blockers.map(rect).filter(r=>r.w&&r.h);
   const pad=blockers.find(el=>el.classList.contains('pad')),thumb=blockers.find(el=>el.classList.contains('thumb'));
   const pr=pad&&rect(pad),tr=thumb&&rect(thumb),touch=!!pr?.w,short=touch&&area.width>area.height*1.5&&area.height<=480;
   const left=short?Math.max(bounds.x,pr.x+pr.w+12):bounds.x,right=short?Math.min(bounds.x+bounds.w,tr.x-12):bounds.x+bounds.w;
   const water=!touch&&s.scene==='rootCellar'&&area.width>area.height*1.5&&area.height<=480;
   const maximum=Math.max(80,Math.min(touch?400:460,bounds.w)),ideal=Math.max(80,Math.min(touch?400:water?340:460,right-left));
   const bottom=touch&&!short?pr.y-12:area.height-(short?16:68);
   layout={maximum,ideal,bounds,controls,anchor:{x:(left+right)/2,y:bottom},sizes:new Map()};
   if(resetWidth){previous=null;resetWidth=false;}dirty=false;
  }
  const zones=noticeZones(s).map(r=>r.ring?{...r,cx:r.cx*view.tile+view.offsetX,cy:r.cy*view.tile+view.offsetY,radius:r.radius*view.tile,thickness:r.thickness*view.tile}:{x:r.x*view.tile+view.offsetX,y:r.y*view.tile+view.offsetY,w:r.w*view.tile,h:r.h*view.tile,gap:r.gap??8});
  if(speechBox)zones.push({...speechBox,fixed:false});
  const at=fitNotice({maxWidth:layout.maximum,preferredWidth:layout.ideal,bounds:layout.bounds,obstacles:[...layout.controls,...zones],anchor:layout.anchor,previous,measure:limit=>{
   if(!layout.sizes.has(limit)){
    const width=limit+'px';if(element.style.maxWidth!==width)element.style.maxWidth=width;
    layout.sizes.set(limit,{w:element.offsetWidth,h:element.offsetHeight});
   }
   return layout.sizes.get(limit);
  }});
  if(at&&element.style.maxWidth!==at.limit+'px')element.style.maxWidth=at.limit+'px';
  element.dataset.fit=String(!!at);element.dataset.placed='true';
  if(at){
   if(!previous||at.x!==previous.x||at.y!==previous.y)element.style.transform=`translate(${at.x}px,${at.y}px)`;
   previous=at;
  }else{previous=null;retry=s.clock+.12;}
  if(gift&&activeGift){
   if(at&&gift.last!==null)gift.read+=Math.min(.1,Math.max(0,s.clock-gift.last));
   gift.last=at?s.clock:null;
  }
 }
 return {show,place};
}
