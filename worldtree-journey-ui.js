import {dashRecovery,REFINEMENTS} from './worldtree-treasure-growth.js?v=volley252';
import {maxHealth} from './worldtree-health.js?v=foundry68';
import {sentryOf} from './worldtree-sentry.js?v=foundry68';
import {sluiceStone} from './worldtree-sluice.js?v=sluice82';
import {wardenOf,wardenPosture} from './worldtree-mist-warden.js?v=hop244';
import {SLING_RECOVERY} from './worldtree-strikes.js?v=release291';
import {oldHome} from './worldtree-neti.js?v=home100';
import {speechBubbles} from './worldtree-speech.js?v=release291';
import {fieldNotices} from './worldtree-field-notices.js?v=release291';
import {sumpActionLabel} from './worldtree-sump-view.js?v=lanes250';
import {freightActionLabel} from './worldtree-freight-status.js?v=release291';
import {rememberJunction} from './worldtree-waymarks.js?v=release291';
import {scoreFor} from './worldtree-score.js?v=audio232';
import {chapterMemory} from './worldtree-return.js?v=voices189';
import {notebookSeal} from './worldtree-waymark-art.js?v=release291';
import {quickGear} from './worldtree-quick-gear.js?v=release291';
import {bindTouchControls} from './worldtree-touch.js?v=travel268';
import {pantryShop} from './worldtree-pantry.js?v=release291';
import {breadHealing,breadCount,breadCapacity} from './worldtree-journey-forage.js?v=release291';
import {delivered,flaskStatus} from './worldtree-relief.js?v=secrets194b';
import {journalEntry} from './worldtree-itinerary.js?v=release291';
import {practiceIndex,chapterIllustration} from './worldtree-notebook.js?v=release291';
import {mapBook} from './worldtree-map-book.js?v=release291';
import {supplyPlaces} from './worldtree-resupply.js?v=release291';
import {SAVE,game,progress,pressDirection,tick,use,quickBowState,quickBow,interact,nearby,attack,shoot,equip,previousTreasure,nextIntro,has,snack,buySupply,exitLocked} from './worldtree-journey.js?v=release291';
import {SCENES,PROLOGUE,TREASURES,relic,countered} from './worldtree-journey-world.js?v=release291';
import {createArtLibrary,renderer,atlas,icon,illustrateTreasure,prologueArt} from './worldtree-journey-art.js?v=release291';
import {musicFrame,binderySound,unlockSound,attuneSound,toolSound,slingSound,combatSound,foeSound,ropeSound,clothSound,glassSound,rootSound,mineSound,stoneSound,patrolSound,phialSound,passSound,thornSound} from './worldtree-sound.js?v=audio232';
import {secondaryButtons} from './worldtree-secondary-press.js?v=touchflow102';
import {contactPause} from './worldtree-finisher.js?v=contact264';
import {finisherBearing} from './worldtree-finisher-art.js?v=release291';
import {foePosition} from './worldtree-journey-combat.js?v=release291';
import {bossContactPosture} from './worldtree-contact-feedback.js?v=combat201';
import {bowMovesSlab} from './worldtree-cave.js?v=slab289';
const $=id=>document.getElementById(id),cv=$('field'),book=$('book'),intro=$('intro');
const dashCaption=$('thumbDash').querySelector('span');
secondaryButtons(document.body,'.pad button,#attack,#thumbAttack,#use,#thumbUse,#thumbDash');
const speech=speechBubbles($('speech'),cv,[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')]);
const maps=mapBook($('atlas'),atlas);
const tabs=[...book.querySelectorAll('[role=tab]')],held=new Map(),firing=new Set(),captured=new Set();
let touchControls=null;
const arrows={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
let raw,sound=true,music=true;
try{raw=JSON.parse(localStorage.getItem(SAVE));sound=localStorage.getItem('worldtree-sfx')!=='off';const stored=localStorage.getItem('worldtree-music');music=stored===null?sound:stored==='on';}catch{}
const campaign=game(raw);
function trialRun(chapter){
 if(chapter==='sluice'){
  const run=game({v:1,scene:'lake',p:{x:12,y:12},face:'up',owned:['staff','bow','sword'],equipped:'sword',water:{spring:true,hearth:1},latches:['practice','main'],returned:true,seen:['lake','hearth','foot'],heard:['lake']});
  run.message='돌추가 돌수문 동석 쪽을 향해 있다. 북쪽 동전함에도 같은 문양이 보인다.';run.messageUntil=4;return run;
 }
 if(chapter==='sentry'){
  return game({v:1,scene:'serviceHall',p:{x:6,y:11},face:'up',owned:['staff','bow'],equipped:'bow',lanternOn:true,rig:{open:true,docked:true},heard:['dig'],seen:['entry','gallery','serviceHall']});
 }
 if(chapter==='chute'){
  const run=game({v:1,scene:'gallery',p:{x:18,y:8},face:'right',owned:['staff','bow'],equipped:'bow',seen:['witch','hub','works','entry','cache','netiHut','netiStore','gallery'],heard:['dig']});
  run.message='오른쪽 레일에 낡은 판자가 걸려 있다. 그 뒤로 돌추가 비친다.';run.messageUntil=3.2;return run;
 }
 if(chapter==='library'||chapter==='folio'){
  const fight=chapter==='folio',scene=fight?'firstLeaf':'archiveHall';
  return game({v:1,scene,p:{x:12,y:13},face:'up',owned:['staff','bow','sword'],equipped:fight?'staff':'sword',returned:true,latches:['main','practice'],water:{spring:true,lake:3,hearth:1,rubble:true},witch:{shelf:'right'},archive:{water:fight,print:fight,high:fight},seen:['witch','hub','stackroom','refuge','archiveHall',scene]});
 }
 if(chapter==='oldhome'){
  const run=game({v:1,scene:'netiCave',p:{x:13,y:10},face:'up',owned:['staff'],rig:{open:true,docked:true,track:'receiving'},seen:['witch','hub','works','entry','cache','netiCave'],heard:['dig']});
  run.message='엘드르와 초대 인간이 머물던 집이다. 흙 사이로 드러난 현관까지 발자국이 이어진다.';run.messageUntil=5;return run;
 }
 if(chapter==='trailhead'){
  const run=game({v:1,scene:'hub',p:{x:2,y:8},face:'right',owned:['staff'],equipped:'staff',seen:['witch','hub']});
  run.events.push({type:'roadMemory',t:run.clock,life:3});return run;
 }
 if(chapter==='staff'){
  const run=game({v:1,scene:'netiCave',p:{x:4,y:10},face:'right',owned:['staff'],equipped:'staff',lanternOn:false,rig:{open:true,docked:true,track:'receiving'},heard:['dig']});
  run.message='묻힌 옛집으로 가는 동굴 · 지팡이로 등불 켜기';run.messageUntil=3.5;return run;
 }
 if(chapter==='orchard'){
  const run=game({v:1,scene:'southwall',p:{x:5,y:10},checkpoint:{x:5,y:10},hp:4,face:'right',owned:['staff'],equipped:'staff'});
  run.message='널다리 말뚝의 금 간 부분을 밀어 보자. 가까이 온 라쿤아치의 귀 옆이 반짝이면 지팡이로 받아쳐 보자!';run.messageUntil=4.7;return run;
 }
 if(chapter==='crag'){
  return game({v:1,scene:'highpass',p:{x:6,y:8},face:'right',owned:['staff','bow','sword'],equipped:'staff',hp:5,water:{spring:true,hearth:1,lake:3},latches:['main','practice'],seen:['foot','highpass','basaltRun'],heard:['lake','foot']});
 }
 if(chapter==='pass'){
  const run=game({v:1,scene:'highpass',p:{x:13,y:8},face:'left',owned:['staff','bow','sword'],equipped:'sword',hp:4,water:{spring:true,hearth:1,lake:3},latches:['main','practice'],seen:['foot','highpass','basaltRun'],heard:['lake','foot']});
  run.message='광전사가 도끼를 고쳐 쥔다. 등 뒤 고갯돌에 하얀 금이 보인다.';run.messageUntil=4;return run;
 }
 if(chapter==='relief'){
  const run=game({v:1,scene:'stackroom',p:{x:7,y:8},face:'up',owned:['staff','bow','sword','rope'],equipped:'rope',water:{spring:true,rubble:true,letter:true},witch:{shelf:'up',medicine:true,ties:['bell']},heard:['belitien','witchpalace'],seen:['refuge','ashmarket','stackroom','belfry','witchCourt']});
  run.message='포셔가 보자기를 폈다. 북쪽 약장에서 챙긴 병을 올려 보자.';run.messageUntil=4;return run;
 }
 if(chapter==='yard'){
  const run=game({v:1,scene:'switchyard',p:{x:6,y:7},face:'up',owned:['staff','bow'],equipped:'bow',seen:['works','switchyard','freightCut']});
  run.message='검수반의 계기 두 개가 가라앉았다. 수로 위에 철교가 반쯤 접혀 있다.';run.messageUntil=4.1;return run;
 }
 if(chapter==='patrol'){
  const run=game({v:1,scene:'works',p:{x:14,y:8},face:'right',owned:['staff','bow','sword'],equipped:'bow',water:{spring:true},latches:['practice','main'],returned:true,
   cleared:['yard'],seen:['hub','works','freightCut','falls','lake']});
  run.message='동쪽 철로에서 드론의 렌즈가 켜졌다. 서쪽 적재장에선 막을레용이 방패를 들고 순찰한다.';run.messageUntil=4.7;return run;
 }
 if(chapter==='cave'){
  const run=game({v:1,scene:'gabiaHall',p:{x:5,y:11},face:'up',owned:['staff','bow'],equipped:'bow',water:{spring:true},latches:['practice','main'],returned:true,
   heard:['lake','dig'],seen:['witch','hub','works','entry','gallery','falls','lake']});
  run.message='바닥에 넓고 납작한 돌이 떠 있다. 곁에 가비아가 서 있다.';run.messageUntil=4.3;return run;
 }
 if(chapter==='freight'){
  const run=game({v:1,scene:'cache',p:{x:16,y:10},face:'right',owned:['staff','bow'],equipped:'bow',
   rig:{open:true,docked:true,track:'receiving'},latches:['practice','main'],returned:true,heard:['dig'],seen:['cache','entry','gallery','works','freightCut']});
  run.message='하역대에 빈 광차가 섰다. 위쪽 광석통과 왼쪽 승강기가 같은 저울에 물려 있다.';run.messageUntil=4.5;return run;
 }
 if(chapter==='roads'){
  const run=game({v:1,scene:'freightCut',p:{x:10,y:5},face:'right',owned:['staff','bow'],equipped:'bow',
   latches:['main','practice'],returned:true,trails:{},heard:['hub','works','dig'],seen:['hub','southwall','freightCut','works']});
  run.message='수로 맞은편에 황동 턱이 보인다. 활을 쥐고 건너면 샛문의 돌림통까지 닿는다.';run.messageUntil=4;return run;
 }
 if(chapter==='roots'||chapter==='uros'||chapter==='thorn'){
  const thorn=chapter==='thorn',boss=thorn||chapter==='uros',owned=TREASURES.map(t=>t.id);
  const run=game({v:1,scene:boss?'heartwell':'nave',p:{x:thorn?11:12,y:thorn?10:boss?12:4},face:'up',owned,equipped:thorn?'rope':'crown',battleHp:thorn?4:null,
   water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},witch:{shelf:'right',ties:['bell','west','east','reeds',...(boss?['rootspan']:[])],ring:true},
   veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true,inside:true,glass:true,procession:true},
   root:boss?{altar:true,shown:true,valve:'north',cooled:true,crossed:true,marks:thorn?1:0}:null,
   latches:['practice','main'],returned:true,heard:['hub','works','dig','lake','marsh','belitien','witchpalace','palace','chapel']});
  if(thorn)run.uros.turn=3;
  run.message=thorn?'우로스가 하얀 갈래를 들어 올렸다. 박힌 지팡이에는 권리의 밧줄을 걸 수 있다.':boss?'갈래 사이에 금빛 탄환이 걸렸다. 왕관의 보석에 같은 빛이 맺힌다.':'제단에 여섯 문양이 떠 있다. 돌 틈 아래에서 물소리가 난다.';run.messageUntil=4;return run;
 }
 if(chapter==='glass'){
  const run=game({v:1,scene:'palaceGarden',p:{x:17,y:10},face:'right',owned:TREASURES.map(t=>t.id),equipped:'crown',
   court:{met:true,inside:true,glass:true},seen:['hub','palaceGarden','throneHall','sunPorch','nave']});
  run.message='볕이 연잎 채광기에서 흘러온다. 수레에 달린 겹유리 너머로 작은 잎 창과 큰 씨앗 창이 보인다.';run.messageUntil=4;return run;
 }
 if(chapter==='palace'){
  const run=game({v:1,scene:'hub',p:{x:12,y:4},face:'up',owned:['staff','bow','sword','rope','shroud'],equipped:'shroud',veil:{stitches:3,hemmed:true,reached:true,latch:true},court:{met:true},water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},witch:{shelf:'right',ties:['bell','west','east','reeds'],ring:true},latches:['practice','main'],returned:true,heard:['hub','works','dig','falls','lake','belitien','witchpalace','marsh']});
  run.message='물문 뒤로 보이던 청록 지붕이다. 정문을 지나 에르핀을 만나러 가자.';run.messageUntil=4;return run;
 }
 if(chapter==='marsh'){
  const run=game({v:1,scene:'reedgate',p:{x:20,y:7},face:'up',owned:['staff','bow','sword','rope'],equipped:'rope',water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},witch:{shelf:'right',ties:['west','east','bell','reeds'],ring:true},latches:['practice','main'],returned:true,heard:['hub','dig','works','falls','lake','belitien','witchpalace','marsh']});
  run.message='작은 종이 그쳤다. 열린 나무문 너머로 물레 도는 소리가 난다.';run.messageUntil=4;return run;
 }
 if(chapter==='witch'){
  const run=game({v:1,scene:'refuge',p:{x:16,y:6},face:'up',owned:['staff','bow','sword'],equipped:'sword',water:{spring:true,hearth:1,lake:3,rubble:true,letter:true},latches:['practice','main'],returned:true,heard:['hub','dig','falls','works','lake','belitien']});
  run.message='등잔 오른쪽 문틈에서 마녀들의 목소리가 들린다.';run.messageUntil=4;return run;
 }
 if(chapter==='field'){
  const run=game({v:1,scene:'hub',p:{x:16,y:6},face:'up',owned:['staff','bow','sword'],equipped:'sword',hp:3,water:{spring:true,hearth:1,lake:3},latches:['practice','main'],returned:true});
  run.message='칼끝 앞에 짧은 풀이 자랐다. X로 베고 동전을 주워 보자.';run.messageUntil=4.6;return run;
 }
 if(chapter==='lake'){
  const run=game({v:1,scene:'falls',p:{x:15,y:10},face:'left',owned:['staff','bow'],equipped:'bow',latches:['practice','main'],returned:true,seen:['witch','hub','works','entry','cache','gallery','falls'],heard:['hub','works','dig','falls']});
  run.message='대폭포 여울 · 맞은편으로 건너기';run.messageUntil=4;return run;
 }
 const run=game({v:1,scene:'entry',p:{x:12,y:11},face:'up',owned:['staff'],equipped:'staff',heard:['dig']});
 run.message='발굴 유적 · 닫힌 셔터 살펴보기';run.messageUntil=4;
 return run;
}
const trialParam=new URLSearchParams(location.search).get('trial');
const requestedTrial=trialParam==='neti'?'oldhome':trialParam;
let trial=['sentry','oldhome','chute','library','folio','trailhead','mine','lake','field','witch','marsh','palace','roots','uros','roads','freight','cave','patrol','yard','relief','pass','crag','thorn','glass','orchard','staff','sluice'].includes(requestedTrial)?requestedTrial:null;
let s=trial?trialRun(trial):campaign;
if(!trial)rememberJunction(s,null);
let selectedItem,hintDepth=0,hpShown=-1,maxShown=-1,lastWound=null,flaskShown,chargeShown=-1,slingShown=-1,lastRecovery=null,lastCrownRest=null;
const art=createArtLibrary(),fieldStage=cv.parentElement,arrival=$('arrival');
const controlLabels=()=>document.body.dataset.inputDevice==='gamepad'?{Z:'A',X:'X',V:'LT',E:'B'}:document.body.dataset.inputDevice==='keyboard'?null:matchMedia('(any-pointer:coarse)').matches?{Z:'공격',X:s.equipped==='staff'?'등불':'도구',V:bowMovesSlab(s)?'돌판 밀기':'돌진',E:'조사'}:null;
const notices=fieldNotices($('fieldNotice'),(canvas,id)=>icon(canvas,art,id),cv,[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')],$('speechLayer'),()=>controlLabels()?.V??'V',controlLabels);
let requestId=0,failed=false,arrivalTimer,restoreNotebook=false;
let draw,last=0,saved=-1,equipment,lastGear,tabIndex=0,ready=false,padIndex=null,padId='',nextPadProbe=0,buttons=[],padFace=null,neutral=true;
const motionSetting=matchMedia('(prefers-reduced-motion: reduce)');
let readingTime=0,paintedStory=-1,paintedArcher=null,fieldSize='';
const storyLink=new URLSearchParams(location.search).get('story')==='opening';
let memoryPage=storyLink&&s.intro>=PROLOGUE.length?0:null,returnToBook=false;
const storyPage=()=>memoryPage??s.intro;
let linkedLeaf=({pack:2,map:1,notes:0})[new URLSearchParams(location.search).get('book')];
function openLinkedBook(){
 if(!Number.isInteger(linkedLeaf)||intro.open||pantry.isOpen()||!ready)return;
 const tab=linkedLeaf;linkedLeaf=null;
 const url=new URL(location.href);url.searchParams.delete('book');history.replaceState(null,'',url);
 if(!book.open)journal();selectTab(tab,true);
}
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
const describeControl=(element,text)=>{
 if(element.title!==text)element.title=text;
 if(element.getAttribute('aria-label')!==text)element.setAttribute('aria-label',text);
};
const inputDevice=kind=>{if(document.body.dataset.inputDevice!==kind)document.body.dataset.inputDevice=kind;};
addEventListener('pointerdown',()=>inputDevice('pointer'),true);
let acrossRoom=false;
function clear({keepHeld=false}={}){
 const pointers=new Set([...captured,...held.keys(),...firing].filter(id=>typeof id==='number'));
 const kept=touchControls?.reset({keepHeld})??new Set();
 acrossRoom=keepHeld;
 if(keepHeld){for(const id of held.keys())kept.add(id);for(const id of firing)kept.add(id);}
 else{held.clear();firing.clear();padFace=null;buttons=[];neutral=true;}
 for(const id of captured)if(!kept.has(id))captured.delete(id);
 s.buffer=null;s.turn=null;
 for(const id of pointers)if(!kept.has(id))for(const target of [pad,$('attack'),$('thumbAttack')])if(target.hasPointerCapture(id))target.releasePointerCapture(id);
}
function save(force=false){
 if(trial||!force&&saved===s.revision)return;
 try{localStorage.setItem(SAVE,JSON.stringify(progress(s)));saved=s.revision;set('saveStatus','');}
 catch{set('saveStatus','이 브라우저에서는 저장할 수 없어요.');}
}
function urosPosture(u){
 return bossContactPosture(u,s.clock);
}
const quick=quickGear({
 dialog:$('quickGear'),trigger:$('swap'),choices:$('quickChoices'),close:$('quickClose'),state:()=>s,icon:(canvas,id)=>icon(canvas,art,id),
 canOpen:()=>ready&&!book.open&&!intro.open&&!pantry.isOpen()&&!document.hidden,pause:()=>{clear();last=0;},
 resume,wear:id=>{equip(s,id);refresh();}
});
const pantry=pantryShop($('pantry'),{
 state:()=>s,buy:item=>buySupply(s,item),icon:(canvas,id)=>icon(canvas,art,id),
 canOpen:()=>ready&&!book.open&&!intro.open&&!quick.isOpen()&&!document.hidden,
 pause:()=>{clear();last=0;},resume,
 changed:(item,bought)=>{if(bought&&sound)combatSound(item==='wrap'?'chest':'coin');refresh();}
});
function refresh(){
 save();if(!ready)return;
 $('attack').disabled=$('thumbAttack').disabled=!has(s,'staff');
 const dash=quickBowState(s);
 const slab=bowMovesSlab(s),bowCaption=slab?'돌판':'돌진';
 if(dashCaption.textContent!==bowCaption)dashCaption.textContent=bowCaption;
 const finishReady=!slab&&s.foes.some(e=>e.hp===1&&finisherBearing(s,e,foePosition(e,s.clock))==='aligned');
 const canBend=s.upgrades.has('bow')&&s.motion?.dash&&!s.motion.impact&&!s.dashAirborne&&!s.dashBendUsed&&s.dashLeft>0;
 set('thumbDashHint',dash.kind==='queued'?'예약':dash.remaining?((Math.ceil(dash.remaining*10)/10).toFixed(1)+'초'):canBend?'방향 꺾기':dash.kind==='active'?'이동 중':slab?'밀기':finishReady?'내려찍기':'');
 for(const id of ['dash','thumbDash']){
  const control=$(id);control.hidden=!has(s,'bow');control.disabled=false;
  control.dataset.refined=String(s.upgrades.has('bow'));control.dataset.state=dash.kind;control.style.setProperty('--wait',Math.min(1,dash.remaining/dashRecovery(s)));
  const action=['ready','step'].includes(dash.kind)?(slab?'돌판 밀기':'총 돌진'):slab&&dash.kind==='queued'?'돌판 밀기 예약':dash.label;
  const label=(finishReady?'내려찍기 가능':action)+(dash.remaining?' · '+dash.remaining.toFixed(1)+'초':'')+(!slab&&dash.kind==='ready'&&!finishReady?' · 접촉 타격 · 마무리 표시의 적은 내려찍기':'')+(!slab&&s.upgrades.has('bow')?' · 지상 돌진 중 방향키로 한 번 꺾기':'')+' · V / LT';
  if(control.title!==label){control.title=label;control.setAttribute('aria-label',label);}
 }
 const reload=Math.max(0,Math.max(s.shotReady,s.attackReady)-s.clock),reloading=reload>0;
 $('ranged').disabled=$('thumbRanged').disabled=reloading;
 const slingLabel=reloading?'새총 준비 중':'새총 한 발 · Space / 마우스 오른쪽';
 if($('ranged').getAttribute('aria-label')!==slingLabel)$('ranged').setAttribute('aria-label',slingLabel);
 const slingFrame=Math.round(Math.min(1,reload/SLING_RECOVERY)*16);
 if(slingFrame!==slingShown){slingShown=slingFrame;$('ranged').style.setProperty('--wait',slingFrame/16);}
 const o=nearby(s),sentry=sentryOf(s),guardian=sluiceStone(s),warden=wardenOf(s),elite=sentry||guardian||warden,boss=$('bossStatus'),visible=!!(s.uros||s.compositor?.book||elite)&&!book.open&&!intro.open&&!pantry.isOpen();
 if(boss.hidden===visible)boss.hidden=!visible;
 if(visible){
  const u=s.uros;
  const name=u?'프론티어 우로스':elite?elite.spec.name:'꺼지지 않는 소환서';
  const pose=warden?wardenPosture(warden):guardian?({wind:guardian.targets.some(p=>p.x!==guardian.p.x&&p.y!==guardian.p.y)?'크게 발구르기 준비':'발구르기 준비',strike:'발구르기',resting:'돌껍질 갈라짐',stun:'돌껍질 갈라짐',tumble:'돌추에 밀림',righting:'몸을 일으키는 중'}[guardian.phase]??'돌껍질 단단함'):sentry?({rest:'장갑 닫힘',wind:sentry.locked?'조준 고정':'충전 중',strike:'사격 중',resting:'방열 · 장갑 열림'}[sentry.phase]):u?urosPosture(u):({idle:'책등을 세우는 중',track:'그림자를 쫓는 중',poise:'내리찍기 직전',open:'붉은 책끈이 드러남',ground:'바닥에 닿음',rise:'날아오르는 중',ruffle:'낱장이 일어남',fan:'낱장이 쓸고 지나감'}[s.compositor.phase]);
  const reading=name+' · '+pose;
  if(boss.getAttribute('aria-label')!==reading){
   boss.querySelector('span').textContent=name;boss.querySelector('small').textContent=pose;
   boss.setAttribute('aria-label',reading);
  }
 }
 $('inspect').hidden=!o||pantry.isOpen();
 if(o){
  let label=freightActionLabel(s,o)??sumpActionLabel(s,o);
  if(o.kind==='mistletoe'&&!has(s,'staff'))label='겨우살이에게 지팡이 받기';
  if(o.kind==='bowShelf'&&has(s,'bow'))label='빈 선반 살피기';
  if(o.kind==='veroo'&&s.veil.hemmed&&!has(s,'shroud'))label='베루에게 수의 받기';
  if(o.kind==='royalErpin'&&s.calm>=1&&!has(s,'crown'))label='에르핀에게 왕관 받기';
  if(o.kind==='wardPosher'&&delivered(s)&&!flaskStatus(s))label='포셔에게 비상약 받기';
  if(o.kind==='still'&&flaskStatus(s)==='empty')label='증류기에서 비상약 채우기';
  if(o.kind==='breadCart')label='빵수레 가격표 보기';
  if(o.kind==='breadDisplay')label='우유빵 가격표 보기';
  $('inspect').querySelector('span').textContent=label;
  $('inspect').querySelector('kbd').textContent=controlLabels()?.E??'E';
 }
 $('use').hidden=$('thumbUse').hidden=!s.equipped;
 $('swap').hidden=s.owned.length<2;$('previousGear').hidden=!s.previous;
 if(s.previous!==lastGear){
  lastGear=s.previous;icon($('previousIcon'),art,lastGear);
  if(lastGear){const name=relic(lastGear).name;$('previousGear').title='직전 보물 · '+name+' (C)';$('previousGear').setAttribute('aria-label',name+' 다시 장착');}
 }
 const flask=flaskStatus(s);
 if(flaskShown!==flask){
  flaskShown=flask;const bottle=$('flaskStatus'),health=$('hp');
  bottle.hidden=!flask;health.classList.toggle('hasFlask',!!flask);
  if(flask){
   const description=flask==='full'?'포셔의 비상약 · 치명상을 한 번 막고 체력 2칸 회복':'빈 비상약병 · 임시 약방의 증류기에서 충전';
   icon(bottle,art,'flask');bottle.dataset.full=String(flask==='full');bottle.setAttribute('aria-label',description);health.setAttribute('aria-description',description);health.title=description;
  }else{health.removeAttribute('aria-description');health.removeAttribute('title');}
 }
 const limit=maxHealth(s),wound=s.hp<limit?s.events.findLast(e=>e.type==='hurt'&&e.attacker&&s.clock-e.t<.8):null;
 if(hpShown!==s.hp||maxShown!==limit||wound!==lastWound){
  lastWound=wound;const attacker=wound?.attacker;
  hpShown=s.hp;maxShown=limit;$('hp').setAttribute('aria-valuemax',limit);$('hp').style.setProperty('--heart-step',100/limit+'%');$('hpFill').style.width=(s.hp/limit*100)+'%';$('hp').setAttribute('aria-valuenow',s.hp);
  $('hp').setAttribute('aria-valuetext',(attacker?attacker+'에게 피격. ':'')+'체력 '+limit+'칸 중 '+s.hp+'칸');
 }
 const food=$('snack'),count=breadCount(s);
 food.hidden=!count;food.disabled=s.hp>=maxHealth(s)||s.clock<s.recoveryUntil;
 food.dataset.needed=String(s.hp<=2);
 const foodLabel=s.hp>=maxHealth(s)?'체력이 가득 찼다 · 우유빵 '+count+'개':'우유빵 먹기 · 체력 +'+Math.min(breadHealing(s),maxHealth(s)-s.hp)+' · '+count+'개 (H)';
 if(food.title!==foodLabel){food.title=foodLabel;food.setAttribute('aria-label',foodLabel);}
 set('snackCount',String(count));
 const dropYarn=!!s.thread&&s.equipped!=='staff',shownTool=dropYarn?'thread':s.equipped;
 const charge=!dropYarn&&s.equipped==='bow'?Math.round(Math.max(0,(s.dashReady-s.clock)/dashRecovery(s))*16):0;
 if(charge!==chargeShown){chargeShown=charge;$('use').style.setProperty('--wait',charge/16);}
 if(art&&equipment!==shownTool){equipment=shownTool;icon($('toolIcon'),art,equipment);icon($('thumbToolIcon'),art,equipment);}
 const toggle=dropYarn?null:s.equipped==='staff'?s.lanternOn:s.equipped==='shroud'?s.worn:s.equipped==='crown'?s.focus:null;
 const isLamp=!dropYarn&&s.equipped==='staff';
 const toolDescription=dropYarn?'수선 잠시 멈추기':isLamp?'지팡이 · 등불 '+(s.lanternOn?'켜짐':'꺼짐'):s.equipped?relic(s.equipped).name:'';
 describeControl($('use'),toolDescription?toolDescription+' (X)':'보물 사용 (X)');
 for(const id of ['use','thumbUse']){
  const control=$(id);control.dataset.refined=String(s.upgrades.has(s.equipped));if(toggle===null){if(control.hasAttribute('aria-pressed'))control.removeAttribute('aria-pressed');}
  else if(control.getAttribute('aria-pressed')!==String(toggle))control.setAttribute('aria-pressed',String(toggle));
 }
 const touchTool=$('thumbUse'),canChoose=s.owned.length>1;
 const caption=touchTool.querySelector('span'),touchCaption=isLamp?'등불':'도구';
 if(caption.textContent!==touchCaption)caption.textContent=touchCaption;
 const touchLabel=isLamp?toolDescription+' · 탭해서 '+(s.lanternOn?'끄기':'켜기'):dropYarn?toolDescription:toolDescription?toolDescription+' 사용':'보물 사용';
 describeControl(touchTool,touchLabel+(canChoose?' · 길게 누르거나 위로 밀어 보물 선택':''));
 let text=s.clock<s.messageUntil?s.message:'';
 if(/^(돌진 준비 중|피격에서 회복 중|지팡이 내려찍기 준비|내려찍기 회수 중|돌진 중|돌판이 움직이는 중|다음 길로 이동 중)$/.test(text)){
  text=dash.kind==='waiting'||dash.kind==='active'?dash.label:dash.kind==='queued'?'돌진 예약':'';
 }
 const paused=book.open||intro.open||quick.isOpen()||pantry.isOpen()||!ready;
 notices.show(s,text,paused);speech.say(s,text,paused);
}
function selectTab(i,focus=false){
 tabIndex=(i+tabs.length)%tabs.length;
 tabs.forEach((button,n)=>{const active=n===tabIndex;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;$(button.getAttribute('aria-controls')).hidden=!active;});
 if(tabIndex===1)maps.show();
 if(tabs[tabIndex].getAttribute('aria-controls')==='pack'&&!art.studies){
  art.ensureStudies().then(loaded=>{if(loaded&&book.open&&!$('pack').hidden)illustrateTreasure($('study'),art,selectedItem);});
 }
 if(focus)tabs[tabIndex].focus();
}
function moveBookFocus(direction){
 const active=document.activeElement,items=[...book.querySelectorAll('button:not(:disabled),select:not(:disabled),summary,a')].filter(el=>el.offsetWidth);
 const index=items.indexOf(active);
 if(index>=0){items[(index+direction+items.length)%items.length]?.focus();return;}
 // The selected route deliberately focuses its canvas. Continue below/above
 // that position instead of restarting at the notebook's first button.
 const ordered=direction<0?[...items].reverse():items,relation=direction<0?Node.DOCUMENT_POSITION_PRECEDING:Node.DOCUMENT_POSITION_FOLLOWING;
 (ordered.find(el=>active.compareDocumentPosition(el)&relation)??ordered[0])?.focus();
}
const origins={
 staff:'벨리티엔 탈출구 · 겨우살이',bow:oldHome+' · 창고',
 sword:'정령호수 · 이프리트의 보금자리',rope:'벨리티엔 · 마녀 왕궁',
 shroud:'유령 늪 · 유령들의 베틀',crown:'에르피엔 왕궁 · 에르핀'
};
function selectItem(id,focus=false){
 selectedItem=id;
 const item=relic(id),owned=has(s,id),carried=s.equipped===id,remedy=relic(item.remedy);
 for(const cell of $('gearList').children){
  const chosen=cell.dataset.item===id;
  cell.setAttribute('aria-pressed',String(chosen));cell.tabIndex=chosen?0:-1;
  if(focus&&chosen)cell.focus({preventScroll:true});
 }
 $('itemPage').dataset.study=id;
 set('itemPlace',origins[id]);set('itemName',item.name);set('itemUse',item.use+(s.upgrades.has(id)?'\n강화 · '+REFINEMENTS[id].effect:''));
 const lore=owned&&item.lore;set('itemLore',lore||'');$('itemLore').hidden=!lore;
 set('itemState',carried?'X에 장착 중':owned?'가방에 소지 중':'아직 찾지 못했다');
 set('balances',item.curse+' · '+(owned&&countered(s.owned,id)?remedy.name+'의 힘으로 상쇄됨':'상쇄할 보물은 '+remedy.name));
 set('remedy',remedy.short+' 살펴보기');$('remedy').setAttribute('aria-label',remedy.name+' 살펴보기');
 $('wear').hidden=!owned||carried;illustrateTreasure($('study'),art,id);icon($('remedyIcon'),art,remedy.id);
}
function inventory(){
 const buttons=TREASURES.map((item,i)=>{
  const b=document.createElement('button'),cell=document.createElement('canvas'),name=document.createElement('span');
  cell.width=cell.height=64;cell.setAttribute('aria-hidden','true');icon(cell,art,item.id);
  const state=s.equipped===item.id?'장착 중':has(s,item.id)?'소지':'미획득';
  b.setAttribute('aria-label',(i+1)+' · '+item.name+' · '+state);
  b.dataset.item=item.id;b.dataset.owned=String(has(s,item.id));b.dataset.equipped=String(s.equipped===item.id);
  name.textContent=item.short+(s.upgrades.has(item.id)?' +':'');b.append(cell,name);b.onclick=()=>selectItem(item.id);return b;
 });
 $('gearList').replaceChildren(...buttons);selectItem(s.equipped||'staff');
}
$('remedy').onclick=()=>selectItem(relic(selectedItem).remedy,true);
$('gearList').onkeydown=e=>{
 const i=TREASURES.findIndex(t=>t.id===selectedItem);
 const next={ArrowLeft:(i+5)%6,ArrowRight:(i+1)%6,Home:0,End:5}[e.key];
 if(next!==undefined){e.preventDefault();e.stopPropagation();selectItem(TREASURES[next].id,true);}
};
function supplies(){
 const bag=s.purse,flask=flaskStatus(s),places=supplyPlaces(s);$('supplies').hidden=!bag.gold&&!bag.gathered.size&&!bag.paid.size&&!bag.bun&&!bag.wrap&&!flask&&!places.length;
 const count=breadCount(s),capacity=breadCapacity(s);
 set('wallet',bag.gold+'골드 · 우유빵 '+count+' / '+capacity+'개'+(s.archive.stair?' · 두 칸 보자기':'')+(bag.wrap?' · 보온 보자기':'')+(flask?' · '+(flask==='full'?'비상약 1회분':'빈 비상약병'):''));
 $('supplyMap').hidden=!places.length;
 $('flaskHelp').hidden=!flask;if(flask)set('flaskHelp',flask==='full'?'치명상을 입으면 자동으로 마셔 체력 2칸을 회복한다. 한 번 쓰면 빈 병이 남는다.':'벨리티엔 임시 약방의 증류기에서 한 회분을 다시 담을 수 있다.');
 $('eat').hidden=!bag.bun;$('eat').disabled=s.hp>=maxHealth(s);set('eat',s.hp>=maxHealth(s)?'체력이 가득 찼다':'우유빵 먹기 · 체력 +'+Math.min(breadHealing(s),maxHealth(s)-s.hp));
}
$('eat').onclick=()=>{if(snack(s)){if(sound)combatSound('heal');book.close();}supplies();refresh();};
const rehearsals=practiceIndex($,rehearse);
let entry=null;
function markTask(task,side=false){
 if(!task)return;selectTab(1,true);maps.pin(task,side);
}
$('taskMap').onclick=()=>markTask(entry.task);
$('sideMap').onclick=()=>markTask(entry.side,true);
$('supplyMap').onclick=()=>{selectTab(1,true);maps.supplies();};
function journal(){
 if(intro.open||quick.isOpen()||pantry.isOpen()||!ready)return;
 if(book.open){book.close();return;}
 musicFrame(null);clear();entry=journalEntry(s,trial);const heading=rehearsals.leaf(trial)??entry.leg;
 set('location',SCENES[s.scene].name);set('chapterPlace',heading.place);set('chapterTitle',heading.title);
 set('mission',trial?'구간 체험 중 · 원래 모험은 수첩에서 다시 이어갈 수 있다.':chapterMemory(s));
 chapterIllustration($('chapterImage'),art,heading.image);
 $('chapterSeal').hidden=!!trial&&trial!=='trailhead';if(!$('chapterSeal').hidden)notebookSeal($('chapterSeal'),s);
 set('objective',entry.task.title);set('total','소지한 보물　'+s.owned.length+' / 6');
 $('taskMap').hidden=!entry.leg.goal&&!entry.local&&!trial;set('sideMap',entry.side?.title??'');$('localSide').hidden=!entry.side;
 $('sideMap').setAttribute('aria-label',(entry.side?.title??'이곳에서 할 일')+' 지도에서 보기');
 set('sideReward',entry.side?.reward??'');$('sideReward').hidden=!entry.side?.reward;
 $('hint').hidden=!has(s,'staff');$('answer').hidden=true;
 $('readOpening').hidden=s.intro<PROLOGUE.length;hintDepth=0;$('hint').disabled=false;set('hint','겨우살이에게 전음하기');
 set('equipped',s.owned.length+' / '+TREASURES.length+' 소지');
 inventory();supplies();rehearsals.begin(SCENES[s.scene].region,trial,s.root.home);
 maps.begin(s,art);set('music',music?'음악 켜짐':'음악 꺼짐');$('music').setAttribute('aria-pressed',String(music));set('sound',sound?'효과음 켜짐':'효과음 꺼짐');$('sound').setAttribute('aria-pressed',String(sound));selectTab(0);book.showModal();book.focus();refresh();
}
function showIntro(){
 const page=storyPage();
 if(page>=PROLOGUE.length){if(intro.open)intro.close();return;}
 const [title,line]=PROLOGUE[page];set('introTitle',title);set('introLine',line);
 set('skip',memoryPage===null?'건너뛰기':'닫기');
 set('advance',page<PROLOGUE.length-1?'다음':memoryPage===null?'버터로 시작':returnToBook?'수첩으로':'모험으로');
 readingTime=0;paintedStory=-1;paintedArcher=null;art.ensureUros();paintStory();
 if(!intro.open){clear();intro.showModal();$('advance').focus();}
}
function paintStory(){
 const quiet=motionSetting.matches,frame=quiet?-2:Math.floor(readingTime*12);
 if(frame===paintedStory&&paintedArcher===art.uros)return;
 paintedStory=frame;paintedArcher=art.uros;
 prologueArt($('opening'),art,storyPage(),readingTime,quiet);
}
function advance(skip=false){
 if(sound||music)unlockSound();
 if(memoryPage===null)nextIntro(s,skip);
 else memoryPage=skip||memoryPage===PROLOGUE.length-1?null:memoryPage+1;
 if(storyLink&&storyPage()>=PROLOGUE.length){
  const url=new URL(location.href);url.searchParams.delete('story');history.replaceState(null,'',url);
 }
 showIntro();refresh();
}
$('readOpening').onclick=()=>{
 returnToBook=true;memoryPage=0;book.close();prepareView();
};
function swordSound(time,immediate){
 const impact=s.events.findLast(e=>e.t===time&&['breakBarrier','splitScree','snip','push','clear','tip','foeHit','foeDown','guardBlock','guardBreak','runoff','cutBinding','bookShut','archiveHit'].includes(e.type));
 if(impact?.type==='breakBarrier'){if(immediate)mineSound('boards');return;}
 if(impact?.type==='push'){stoneSound(impact.seated?'seat':'push');return;}
 if(impact?.type==='archiveHit'){binderySound(impact.book?'bookTap':'pressTap');return;}
 if(['runoff','cutBinding','bookShut'].includes(impact?.type)){binderySound(impact.type);}
 else if(impact?.type==='splitScree'){if(immediate)passSound('splitScree');}
 else if(impact?.type==='guardBlock'||impact?.type==='guardBreak'){if(immediate)patrolSound('block');}
 else if(impact?.type==='foeHit'||impact?.type==='foeDown'){
  // Immediate uses precede the frame's event cursor. Queued uses arrive inside
  // tick and the real foe event below owns their single contact/defeat cue.
  if(immediate)combatSound(impact.type==='foeDown'?'defeat':'hit');
 }
 else combatSound(impact?.type==='snip'?'grass':impact?'hit':'swing');
}
function act(command){
 if(!ready||book.open||intro.open||quick.isOpen()||pantry.isOpen()||command!=='dash'&&s.clock<s.recoveryUntil)return;
 if(sound||music)unlockSound();
 if(command==='inspect'&&['bakeryTill','breadWrap','breadCart','breadDisplay'].includes(nearby(s)?.kind)){pantry.open();refresh();return;}
 const oldOwned=s.owned.length,carriedThread=!!s.thread,hp=s.hp,eventStart=s.events.length;
 if(command==='attack'&&attack(s)&&sound&&s.events.slice(eventStart).some(e=>e.type==='staffWind'))combatSound('swing');
 if(command==='shoot'&&shoot(s)&&sound)slingSound('release');
 const used=command==='dash'?quickBow(s,{feedback:true}):command==='use'?use(s):false;
 if(used&&sound){
  if(s.glide)stoneSound('push');
  else if(command==='dash')toolSound(5,true);
  else if(s.equipped==='staff')toolSound(6,true);
  else if(carriedThread)clothSound('threadDrop');
  else if(s.equipped==='sword'){if(s.events.slice(eventStart).some(e=>e.type==='swordWind'))combatSound('drawSword');}
  else if(s.equipped==='rope'){
   const e=s.events.findLast(e=>e.t===s.clock&&['throwRope','knot','forkCatch','forkKnot','forkMiss','shelfUnroll','rootRetreat'].includes(e.type));
   if(e?.type==='rootRetreat')mineSound('bridgeJoin');else if(e?.type==='shelfUnroll')binderySound(e.type);else if(e)ropeSound(e.type==='knot'||e.type==='forkKnot'?'knot':e.hit||e.type==='forkCatch'?'catch':'miss');
  }else if(s.equipped==='shroud')clothSound('veil');
  else if(s.equipped==='crown')glassSound('facet');
  else toolSound(s.equipped==='bow'?5:6,true);
 }
 if(command==='inspect'){
  const previous=s.events.length;interact(s);
  if(sound)for(const e of s.events.slice(previous)){
   if(e.type==='dash')toolSound(5,true);
   else if(e.type==='stoneLaunch')stoneSound('push');
   else if(e.type==='swing')swordSound(e.t,true);
   else if(e.type==='shot')slingSound('release');
   else if(e.type==='roll'||e.type==='switch')mineSound(e.type);
   else if(e.type==='storeDoorPush')slingSound('wood');
   else if(e.type==='trace')slingSound('metal');
   else if(e.type==='cacheOpen')combatSound('chest');
   else if(e.type==='turnLine')clothSound(e.type);
   else if(['takeMedicine','loadPhials','flaskGift','flaskRefill'].includes(e.type))phialSound();
   else if(e.type==='forkCatch')ropeSound('catch');
   else if(e.type==='throwRope')ropeSound(e.hit?'catch':'miss');
   else if(e.type==='forkKnot')ropeSound('knot');
   else if(e.type==='rootRetreat'||e.type==='clinicUnbar')mineSound('bridgeJoin');
   else if(e.type==='shelfUnroll')binderySound(e.type);
   else if(e.type==='relayContact')mineSound(e.final?'bridgeJoin':'contact');
   else if(e.type==='facet')glassSound('facet');
  }
  if(sound&&carriedThread&&!s.thread)clothSound('threadDrop');
  if(sound){const e=s.events.findLast(e=>e.t===s.clock&&['knot','chime'].includes(e.type));if(e)ropeSound(e.type);}
  if(sound){const a=s.events.slice(previous).findLast(e=>['threadTake','unbar'].includes(e.type));if(a)clothSound(a.type);}
  if(sound&&s.events.some(e=>e.t===s.clock&&e.type==='unroll'))toolSound(2,true);}
 if(command==='previous')previousTreasure(s);
 if(command==='snack')snack(s);
 if(sound&&s.owned.length>oldOwned)attuneSound(s.owned.at(-1));
 if(sound&&s.events.slice(eventStart).some(e=>e.type==='sluiceSeal'))unlockSound();
 if(sound&&s.hp>hp)combatSound('heal');
 refresh();cv.focus({preventScroll:true});
}
function begin(id,face){
 if((!ready&&!acrossRoom)||document.hidden||book.open||intro.open||quick.isOpen()||pantry.isOpen()||ready&&s.clock<s.recoveryUntil||held.get(id)===face)return;
 const previous=[...held.values()].at(-1);
 held.delete(id);held.set(id,face);
 if(!ready)return;
 if(previous!==face)pressDirection(s,face,id);refresh();
}
function beginAttack(id){
 if((!ready&&!acrossRoom)||document.hidden||book.open||intro.open||quick.isOpen()||pantry.isOpen()||ready&&s.clock<s.recoveryUntil||firing.has(id))return;
 const first=firing.size===0;firing.add(id);if(ready&&first)act('attack');
}
function resume(){
 // Opening a modal already clears its old inputs. Its queued close event can
 // follow a fresh key or touch press, which must survive the return to play.
 last=0;forgetSource('pad');padFace=null;buttons=[];neutral=true;
 if(!ready)return;if(!intro.open&&!book.open&&!pantry.isOpen())cv.focus({preventScroll:true});refresh();
}
book.onclose=resume;
intro.onclose=()=>{resume();if(returnToBook){returnToBook=false;journal();$('readOpening').focus();}openLinkedBook();};
intro.oncancel=e=>{e.preventDefault();advance(true);};
$('advance').onclick=()=>advance();$('skip').onclick=()=>advance(true);
$('journal').onclick=journal;$('closeBook').onclick=()=>book.close();
$('hint').onclick=()=>{set('answer','겨우살이　“'+(hintDepth?entry.task.detail:entry.task.observe)+'”');$('answer').hidden=false;hintDepth++;set('hint',hintDepth===1?'조금 더 알려 줘':'전음 끝');$('hint').disabled=hintDepth>=2;};
$('sound').onclick=()=>{sound=!sound;try{localStorage.setItem('worldtree-sfx',sound?'on':'off');}catch{}if(sound)unlockSound();set('sound',sound?'효과음 켜짐':'효과음 꺼짐');$('sound').setAttribute('aria-pressed',String(sound));};
$('music').onclick=()=>{music=!music;try{localStorage.setItem('worldtree-music',music?'on':'off');}catch{}
 if(music)unlockSound();else musicFrame(null);set('music',music?'음악 켜짐':'음악 꺼짐');$('music').setAttribute('aria-pressed',String(music));};
function wakeFieldAudio(){if(music||sound)unlockSound();}
addEventListener('pointerdown',wakeFieldAudio,{once:true,capture:true});addEventListener('keydown',wakeFieldAudio,{once:true,capture:true});
$('wear').onclick=()=>{equip(s,selectedItem);book.close();refresh();};
function rehearse(chapter){
 if(!trial)save();
 trial=chapter;s=trial?trialRun(trial):campaign;
 if(!trial&&new URLSearchParams(location.search).has('trial')){const url=new URL(location.href);url.searchParams.delete('trial');history.replaceState(null,'',url);}
 equipment=undefined;clear();book.close();prepareView();
}
tabs.forEach((t,i)=>t.onclick=()=>selectTab(i,true));
for(const [id,cmd] of Object.entries({inspect:'inspect',previousGear:'previous',snack:'snack',ranged:'shoot'})){
 const button=$(id);button.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();act(cmd);};
 button.onclick=e=>{if(e.detail===0)act(cmd);};
}
for(const id of ['use','dash']){
 const button=$(id),command=id==='dash'?'dash':'use';
 // A second thumb may not synthesize a click while the direction pad is held.
 // Activate on contact; keep keyboard/assistive clicks without firing twice.
 button.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();act(command);};
 button.onclick=e=>{if(e.detail===0)act(command);};
}
cv.oncontextmenu=e=>{e.preventDefault();act('shoot');};
for(const id of ['attack']){
 const button=$(id);
 button.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();button.setPointerCapture(e.pointerId);captured.add(e.pointerId);beginAttack(e.pointerId);};
 button.onpointermove=e=>{
  if(!button.hasPointerCapture(e.pointerId))return;
  if(e.buttons&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))beginAttack(e.pointerId);
  else forgetSource(e.pointerId);
 };
 // Keyboard/assistive activation has no pointer press; a pointer click already fired.
 button.onclick=e=>{if(e.detail===0)act('attack');};
}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(!ready){
  if(acrossRoom&&(arrows[e.code]||e.code==='KeyZ')){
   e.preventDefault();inputDevice('keyboard');
   if(!e.repeat){if(arrows[e.code])begin(e.code,arrows[e.code]);else beginAttack(e.code);}
  }
  return;
 }
 inputDevice('keyboard');
 const code=e.code;if(quick.keyboard(e))return;
 if(intro.open){if(['KeyE','KeyZ','Space','Enter','NumpadEnter'].includes(code)){if(e.target===$('skip')&&code==='Enter')return;e.preventDefault();if(!e.repeat)advance();}return;}
 if(pantry.keyboard(e))return;
 if(book.open){
  if(['Escape','KeyM'].includes(code)||['Enter','NumpadEnter'].includes(code)&&[book,$('localChart')].includes(document.activeElement)){e.preventDefault();if(!e.repeat)book.close();}
  else if((tabs.includes(document.activeElement)||document.activeElement===book)&&['ArrowLeft','ArrowRight'].includes(code)){e.preventDefault();selectTab(tabIndex+(code==='ArrowRight'?1:-1),true);}
  return;
 }
 if(e.target instanceof HTMLButtonElement&&e.target.closest('main')&&['Enter','Space','NumpadEnter'].includes(code))return;
 if(code==='Tab'&&!e.shiftKey&&s.owned.length>1&&(e.target===cv||e.target===document.body)){e.preventDefault();if(!e.repeat)quick.open();return;}
 if(arrows[code]){e.preventDefault();if(!e.repeat)begin(code,arrows[code]);return;}
 if(['Enter','NumpadEnter','Escape','KeyM'].includes(code)){e.preventDefault();if(!e.repeat)journal();return;}
 const cmd={KeyZ:'attack',Space:'shoot',KeyE:'inspect',KeyX:'use',KeyV:'dash',KeyC:'previous',KeyH:'snack'}[code];
 if(cmd){e.preventDefault();if(!e.repeat){if(cmd==='attack')beginAttack(code);else act(cmd);}}
 const number=/^(?:Digit|Numpad)([1-6])$/.exec(code),shortcut=number?TREASURES[Number(number[1])-1].id:null;if(shortcut){e.preventDefault();if(!e.repeat&&equip(s,shortcut))refresh();}
});
addEventListener('keyup',e=>{held.delete(e.code);firing.delete(e.code);});
const pad=document.querySelector('.pad');
touchControls=bindTouchControls(pad,document.querySelector('.thumb'),{
 direction:begin,attack:beginAttack,action:act,capture:id=>captured.add(id),
 canChooseTools:()=>s.owned.length>1,
 chooseTools:(anchor,pointer)=>quick.open({anchor,pointer}),
 release:(id,cancel)=>{captured.delete(id);if(cancel)forgetSource(id);else{held.delete(id);firing.delete(id);}}
});
function forgetSource(id){held.delete(id);firing.delete(id);if(s.turn?.source===id)s.turn=null;}
addEventListener('pointerup',e=>{captured.delete(e.pointerId);held.delete(e.pointerId);firing.delete(e.pointerId);},true);
addEventListener('pointercancel',e=>{captured.delete(e.pointerId);forgetSource(e.pointerId);},true);
addEventListener('lostpointercapture',e=>{captured.delete(e.pointerId);if(held.has(e.pointerId)||firing.has(e.pointerId))forgetSource(e.pointerId);},true);
function suspendInputs(){musicFrame(null);if(quick.isOpen())quick.cancel();clear();last=0;save(s.scene==='ashmarket'&&s.relief.u>0);}
addEventListener('blur',suspendInputs);addEventListener('pagehide',suspendInputs);
document.addEventListener('visibilitychange',suspendInputs);
function bindPad(gp=null){
 forgetSource('pad');padIndex=gp?.index??null;padId=gp?.id??'';buttons=[];padFace=null;neutral=true;
}
addEventListener('gamepadconnected',e=>{if(e.gamepad.mapping==='standard'&&padIndex===null)bindPad(e.gamepad);});
addEventListener('gamepaddisconnected',e=>{if(padIndex===e.gamepad.index)bindPad();});
function stickFace(x,y,previous){
 const ax=Math.abs(x),ay=Math.abs(y);
 const horizontal=x>0?'right':'left',vertical=y>0?'down':'up';
 if(previous===horizontal&&ax>=.36&&ay<ax+.13)return previous;
 if(previous===vertical&&ay>=.36&&ax<ay+.13)return previous;
 return Math.max(ax,ay)<.55?null:ax>ay?horizontal:vertical;
}
function pollPad(time){
 if(document.hidden||!document.hasFocus()||padIndex===null&&time<nextPadProbe)return;
 let pads;try{pads=navigator.getGamepads?.()??[];}catch{pads=[];}
 let gp=padIndex===null?null:pads[padIndex];
 if(!gp||gp.connected===false||gp.mapping!=='standard'||(gp.id??'')!==padId){
  if(padIndex!==null)bindPad();
  nextPadProbe=time+800;
  gp=Array.from(pads).find(p=>p&&p.connected!==false&&p.mapping==='standard');if(!gp)return;
  bindPad(gp);
 }
 const now=gp.buttons.map(b=>b.pressed),pressed=i=>now[i]&&!buttons[i],x=gp.axes[0]||0,y=gp.axes[1]||0;
 const f=now[12]?'up':now[13]?'down':now[14]?'left':now[15]?'right':stickFace(x,y,padFace);
 if(neutral){if(!now.some(Boolean)&&!f)neutral=false;buttons=now;return;}
 if(now.some((down,i)=>down&&!buttons[i])||f&&f!==padFace)inputDevice('gamepad');
 if(!ready){
  if(acrossRoom){
   if(f!==padFace){held.delete('pad');if(f)begin('pad',f);}
   if(now[0])beginAttack('pad');else firing.delete('pad');
   padFace=f;
  }
  if(failed&&pressed(0))prepareView();buttons=now;return;
 }
 if(intro.open){if(pressed(0)||pressed(1))advance();if(pressed(9))advance(true);}
 else if(quick.isOpen()){
  if(pressed(1)||pressed(3)||pressed(9))quick.cancel();
  else if(pressed(0))quick.confirm();else if(f&&f!==padFace)quick.move(f);
 }
 else if(pantry.isOpen()){
  if(pressed(1)||pressed(9))pantry.cancel();
  else if(pressed(0))pantry.confirm();else if(f&&f!==padFace)pantry.move(f);
 }
 else if(pressed(9))journal();
 else if(book.open){
  if(pressed(1))book.close();else if(pressed(4)||pressed(5))selectTab(tabIndex+(pressed(5)?1:-1),true);
  else if(f&&f!==padFace){
   const horizontal=f==='left'||f==='right',dir=f==='left'||f==='up'?-1:1;
   if(horizontal&&$('gearList').contains(document.activeElement)){
    const i=TREASURES.findIndex(t=>t.id===selectedItem);selectItem(TREASURES[(i+dir+6)%6].id,true);
   }else if(!horizontal||!maps.turnRoom(dir)&&!rehearsals.turn(dir)){
    moveBookFocus(dir);
   }
  }
  else if(pressed(0)&&book.contains(document.activeElement)&&!maps.confirmSupply())document.activeElement.click();
 }else{
  if(f!==padFace){held.delete('pad');if(f)begin('pad',f);}
  if(now[0])beginAttack('pad');else firing.delete('pad');
  if(pressed(7))act('shoot');
  if(pressed(6))act('dash');
  if(pressed(3))quick.open();
  else if(pressed(5))act('previous');
  else if(pressed(4))act('snack');
  else ['inspect','use'].forEach((cmd,i)=>{if(pressed(i+1))act(cmd);});
 }
 buttons=now;padFace=f;
}
let impactPause=0;const pausedContacts=new WeakSet();
function loop(now){
 const elapsed=last?Math.min(.1,(now-last)/1000):0;last=now;pollPad(now);
 if(!ready){requestAnimationFrame(loop);return;}
 if(!document.hasFocus()&&(held.size||firing.size))clear();
 if(!document.hidden&&document.hasFocus()&&!intro.open&&!book.open&&!quick.isOpen()&&!pantry.isOpen()){
  const scene=s.scene,from=s.p,latches=s.latches.size,clock=s.clock,cart=s.cart,priorEvent=s.events.at(-1);
  const heldTime=Math.min(impactPause,elapsed);impactPause-=heldTime;
  tick(s,elapsed-heldTime,[...held.values()].at(-1));
  impactPause=Math.max(impactPause,contactPause(s.events,pausedContacts));
  const recovery=s.events.findLast(e=>e.type==='recover');
  if(recovery&&recovery!==lastRecovery){lastRecovery=recovery;clear();}
  const crownRest=s.events.findLast(e=>e.type==='crownRest');
  if(crownRest&&crownRest!==lastCrownRest){lastCrownRest=crownRest;if(!crownRest.keepHeld)clear();}
  if(scene!==s.scene){
   if(!trial)rememberJunction(s,scene);
   // Keep physically held input on a straight exit. A stair that redirects
   // facing still stops on arrival, rather than walking straight back out.
   const keepHeld=held.size>0&&[...held.values()].at(-1)===s.face;
   clear({keepHeld});prepareView({keepHeld});
   impactPause=0;
   if(!ready){requestAnimationFrame(loop);return;}
  }else if(from!==s.p)warmDoor(from);
  if(firing.size&&s.clock>=s.attackReady)act('attack');
  if(sound){
   if(s.latches.size>latches)combatSound('chest');
   if(s.events.some(e=>e.t>clock&&e.type==='land'))combatSound('hit');
   if(cart&&s.cart===cart&&!['loading','buffer'].includes(cart.phase)&&Math.floor((s.clock-cart.start)/.34)>Math.floor((clock-cart.start)/.34))mineSound('rail');
   // A queued action may fire at the first instant of this frame. Its sound
   // belongs to the landing, even when that time equals the previous frame.
   for(let i=s.events.lastIndexOf(priorEvent)+1;i<s.events.length;i++){
    const e=s.events[i];if(e.t<clock)continue;
    if(['shelfBell','shelfMoor','pressFall','unspool','bookSnag','pageFan'].includes(e.type))binderySound(e.type);
    else if(e.type==='archiveHit'&&e.cause!=='sword')binderySound(e.book?'bookTap':'pressTap');
    else if(e.type==='staffSurface')slingSound(e.surface);
    else if(e.type==='grassBrush'&&e.sound)combatSound('foliage');
    else if(e.type==='staffWind')combatSound('swing');
    else if(e.type==='swordWind')combatSound('drawSword');
    else if(e.type==='dash')toolSound(5,true);
    else if(e.type==='chime')ropeSound('chime');
    else if(e.type==='catchReady')slingSound('ready');
    else if(e.type==='rebound')slingSound('rebound');
    else if(e.type==='sluiceSeal')unlockSound();
    else if(e.type==='breakBarrier')mineSound('boards');
    else if(e.type==='swing')swordSound(e.t,false);
    else if(e.type==='oreSpill')mineSound(e.loaded?'oreSpill':'contact');
    else if(['roll','release','dock','weigh','oreFall'].includes(e.type))mineSound(e.type);
    else if(e.type==='cragCrash'&&!e.opened)passSound(e.type);
    else if(['splitScree','axeWall','cragRoll','raiseBead','looseBead','bindBead','stealBead','cutBead'].includes(e.type))passSound(e.type);
    else if(e.type==='aidArrive')phialSound(true);
    else if(e.type==='aidWait')phialSound();
    else if(e.type==='flaskSave'){phialSound();combatSound('heal');}
    else if(e.type==='storeDoorPush')slingSound('wood');
    else if(e.type==='stoneLaunch')stoneSound('push');
    else if(e.type==='stoneRest')stoneSound('rest');
    else if(e.type==='shelfLand')mineSound('bridgeJoin');
    else if(e.type==='relayContact')mineSound(e.final?'bridgeJoin':'contact');
    else if(e.type==='clothStop')clothSound(e.type);
    else if(e.type==='foeCover'&&e.surface==='cloth')clothSound('clothStop');
    else if(e.type==='caveDrink')combatSound('heal');
    else if(['forkRaise','forkHurl','forkLands','forkSlip'].includes(e.type))thornSound(e.type);
    else if(e.type==='urosNock')foeSound('uros');
    else if(e.type==='urosLoose')toolSound(5,true);
    else if(e.type==='urosSign'||e.type==='urosRoot')rootSound(e.type);
    else if(e.type==='glassRoll')glassSound('glassRoll');
    else if(e.type==='facet')glassSound('facet');
    else if(e.type==='rootWave'||e.type==='urosThorn')combatSound('thorn');
    else if(e.type==='urosHit')combatSound('boss');
    else if(e.type==='urosShield')combatSound('armor');
    else if(e.type==='urosDown'||e.type==='coolArch')rootSound(e.type);
    else if(['stitch','hem','snag','spotted','watchWarn','veil'].includes(e.type))clothSound(e.type,e.index);
    else if(['sunReady','returnLight','crownGuard','litWindow','quietCrown','leafGlow','splitGlass','glassSeat'].includes(e.type))glassSound(e.type);
    else if(e.type==='throwRope')ropeSound(e.hit?'catch':'miss');
    else if(e.type==='forkCatch')ropeSound('catch');
    else if(e.type==='forkKnot')ropeSound('knot');
    else if(e.type==='knot')ropeSound('knot');
    else if(e.type==='rootRetreat')mineSound('bridgeJoin');
    else if(e.type==='ferryLight')glassSound('glassSeat');
    else if(e.type==='wicket')combatSound('chest');
    else if(e.type==='millWater')combatSound('heal');
    else if(e.type==='coin')combatSound('coin');
    else if(e.type==='vigor')combatSound('heal');
    else if(e.type==='hurt')combatSound('hurt');
    else if(e.type==='finishWind')combatSound('vault');
    else if(e.type==='foeDown')combatSound(e.cause==='finisher'?'finish':'defeat');
    else if(e.type==='foeHit'&&e.cause!=='sling')combatSound('hit');
    else if(e.type==='recoverContact')combatSound('recover');
    else if(e.type==='slingImpact'&&!e.boss)slingSound(e.surface);
    else if(e.type==='droneLock')patrolSound('lock');
    else if(e.type==='wardenLock')patrolSound('lock');
    else if(e.type==='wardenLost'||e.type==='wardenFall')clothSound('unbar');
    else if(e.type==='wardenLand')patrolSound('earth');
    else if(e.type==='dronePulse')patrolSound('pulse');
    else if(e.type==='pulseLand')patrolSound('earth');
    else if(e.type==='guardBlock'||e.type==='guardBreak')patrolSound('block');
    else if(e.type==='warn'&&(e.kind==='drone'||e.kind==='guard'))patrolSound(e.kind==='drone'?'seek':'brace');
    else if(e.type==='warn'&&e.kind==='raider')passSound('readyAxe');
    else if(e.type==='warn')foeSound({fork:6,raccoon:7,stone:8,drop:11,pumpkin:9,bear:10}[e.kind]);
    else if(e.type==='foeStrike'){
     if(e.kind==='guard')patrolSound('brace');
     else if(e.kind==='fork'||e.kind==='bear')slingSound(e.kind==='fork'?'fork':'skewer');
     else toolSound({raccoon:5,stone:3,drop:4,pumpkin:2}[e.kind],true);
    }
   }
  }
  refresh();
 }
 const audible=music&&ready&&!document.hidden&&document.hasFocus()&&!intro.open&&!book.open&&!quick.isOpen()&&!pantry.isOpen();
 musicFrame(audible?scoreFor(s,SCENES[s.scene].region):null,s.clock-s.pickupAt<2);
 if(!document.hidden){
  if(intro.open&&document.hasFocus()){readingTime+=elapsed;paintStory();}
  const size=cv.clientWidth+'×'+cv.clientHeight+'@'+Math.min(devicePixelRatio||1,2);
  if(size!==fieldSize||document.hasFocus()&&!book.open&&!intro.open&&!quick.isOpen()&&!pantry.isOpen()){fieldSize=size;const view=draw(s,trial);notices.place(s,view,speech.place(s,view));}
 }
 requestAnimationFrame(loop);
}
function warmDoor(from){
 const net=navigator.connection;
 if(net?.saveData||['slow-2g','2g'].includes(net?.effectiveType))return;
 for(const door of SCENES[s.scene].exits){
  const d=Math.abs(s.p.x-door.x)+Math.abs(s.p.y-door.y);
  if(d>2||d>=Math.abs(from.x-door.x)+Math.abs(from.y-door.y)||exitLocked(s,door))continue;
  art.warm(s,door.to);return;
 }
}
function showField(){
 clearTimeout(arrivalTimer);arrival.hidden=true;failed=false;ready=true;acrossRoom=false;last=0;fieldSize='';
 fieldStage.setAttribute('aria-busy','false');
 if(!draw){draw=renderer(cv,art);icon($('slingIcon'),art,'sling');icon($('staffIcon'),art,'staff');icon($('dashIcon'),art,'bow');icon($('snackIcon'),art,'bun');}
 showIntro();refresh();
 if(!document.hidden){const view=draw(s,trial);notices.place(s,view,speech.place(s,view));}
 if(!intro.open&&!book.open&&!pantry.isOpen())cv.focus({preventScroll:true});
 if(restoreNotebook){restoreNotebook=false;journal();$('readOpening').focus();}
 openLinkedBook();
}
function prepareView({keepHeld=false}={}){
 const id=++requestId,story=storyPage()<PROLOGUE.length,loading=art.prepare(s,story);
 clearTimeout(arrivalTimer);
 if(!loading){showField();return;}
 musicFrame(null);ready=false;failed=false;last=0;clear({keepHeld});save();fieldStage.setAttribute('aria-busy','true');
 const place=story?'겨우살이의 회상':SCENES[s.scene].name;
 set('arrivalText',place+' · 불러오는 중');$('retryArt').hidden=true;$('skipArt').hidden=!story;
 // Cached rooms never show a loading card. Keep the last good frame while a new one decodes.
 if(draw){arrival.hidden=true;arrivalTimer=setTimeout(()=>{if(requestId===id&&!ready)arrival.hidden=false;},220);}
 else arrival.hidden=false;
 loading.then(()=>{
  if(requestId===id)showField();
 },()=>{
  if(requestId!==id)return;
  clear();
  clearTimeout(arrivalTimer);failed=true;arrival.hidden=false;set('arrivalText',place+' 그림을 불러오지 못했어요.');
  $('retryArt').hidden=false;$('retryArt').focus({preventScroll:true});
 });
}
$('retryArt').onclick=prepareView;
$('skipArt').onclick=()=>{
 if(storyPage()>=PROLOGUE.length)return;
 if(memoryPage===null)nextIntro(s,true);else{memoryPage=null;restoreNotebook=returnToBook;returnToBook=false;}
 const url=new URL(location.href);url.searchParams.delete('story');history.replaceState(null,'',url);
 prepareView();
};
prepareView();requestAnimationFrame(loop);
