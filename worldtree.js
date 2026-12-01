import {game,move,interact,sword,tool,tick,progress,SAVE,objective,nearby,equip,eatPudding,drinkTonic,GOODS,purchase,home,travel,WALK_SECONDS} from './worldtree-engine.js?v=bloom13';
import {TOWN,ROADS,BEARINGS,SHRINES} from './worldtree-roads.js?v=ways8';
import {journalMap} from './worldtree-road-art.js?v=bloom13';
import {REGIONS,GEAR,STORIES} from './worldtree-world.js?v=props3';
import {prepare,renderer} from './worldtree-art.js?v=bloom13';
import {unlockSound,combatSound,foeSound,toolSound} from './worldtree-sound.js?v=bloom13';
const $=id=>document.getElementById(id);
let loaded,soundOn=true;
try{loaded=JSON.parse(localStorage.getItem(SAVE));soundOn=localStorage.getItem('worldtree-sfx')!=='off';}catch{}
const s=game(loaded),cv=$('field'),book=$('book'),ending=$('ending');
const held=new Map(),tabs=[...book.querySelectorAll('[role=tab]')];
const keys={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right'};
const voicedCues=new WeakSet(),voicedTypes=new Set(['tool','hurt','shield','heal','chest']);
const startKeys=['Enter','NumpadEnter','Escape','KeyM'];
let nextStep=0,prev=0,saved=-1,ready=false,draw,finale=null;
let spoken=loaded?s.notice:-1,speechUntil=0,heard=null,freeze=0,lastPickup=null;
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
const menu=()=>document.querySelector('dialog[open]');
let gamepadIndex=null,lastButtons=[],padDir=null,waitForNeutral=true;
let foreground=!document.hidden;
function clearInput(){held.clear();padDir=null;waitForNeutral=true;}
function open(box){clearInput();box.showModal();}
function say(text,seconds){set('speech',text);$('speech').hidden=false;speechUntil=s.clock+seconds;}
function locationName(){
 const r=REGIONS[s.r];
 if(s.place==='interior')return s.map.building.name;
 return s.place==='dungeon'?r.name+' · '+['안뜰',r.works,r.vault][s.l]:s.place==='arena'?'세계수 아래 · 심장부':ROADS.get(s.site).name;
}
function refresh(){
 const n=s.broken.filter(Boolean).length,o=nearby(s);
 $('hpFill').style.width=(s.hp*20)+'%';$('hp').setAttribute('aria-valuenow',s.hp);
 $('inspect').hidden=!o;if(o)$('inspect').querySelector('span').textContent=o.label;
 $('use').hidden=!s.selected;$('use').title=GEAR[s.selected][0];
 $('boss').hidden=!s.boss;if(s.boss)set('boss','우로스　'+'◆'.repeat(s.boss.hp)+'◇'.repeat(4-s.boss.hp));
 set('wallet','보유 골드　'+s.gold);
 $('medicine').hidden=!s.tonic;$('medicine').disabled=s.hp>=5;
 const extras=[s.guard?'설탕 방패 · 다음 피해 방어':'',s.edge?'황옥 연마 · 가지검 피해 +1':''].filter(Boolean);
 $('perks').hidden=!extras.length;set('perks',extras.join('　'));
 $('snack').hidden=!s.pudding;$('snack').disabled=s.hp>=5;
 if(s.pickup!==lastPickup){lastPickup=s.pickup;if(lastPickup&&soundOn)combatSound('coin');}
 set('total','보물 파괴 '+n+' / 6');
 if(spoken!==s.notice){spoken=s.notice;say(s.message,Math.max(2.2,Math.min(7,s.message.length*.08)));}
 if(saved!==s.revision){
  try{localStorage.setItem(SAVE,JSON.stringify(progress(s)));saved=s.revision;set('saveStatus','');}
  catch{set('saveStatus','이 브라우저에서는 저장할 수 없어요.');}
 }
}
function showTab(tab,focus=false){
 for(const b of tabs){const active=b===tab;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;$(b.getAttribute('aria-controls')).hidden=!active;}
 if(focus)tab.focus();
}
function nextTab(delta){
 const i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true');showTab(tabs[(i+tabs.length+delta)%tabs.length],true);
}
for(const b of tabs)b.onclick=()=>showTab(b,true);
function journal(){
 const r=REGIONS[s.r],entry=s.place==='dungeon';
 set('location',locationName());set('chapter',s.won?'버터 몫의 푸딩':entry?STORIES[s.r][0]:s.boss?'우로스':'엘드르에 남은 여섯 보물');
 set('story',s.won?'엘드르를 감았던 뿌리가 풀렸다. 에르핀이 교단 앞에서 버터를 기다린다.':entry?STORIES[s.r][s.broken[s.r]?2:1]:s.boss?'돌진을 피하자. 우로스가 벽에 부딪혀 몸을 숙이면 가지검이 닿는다.':'네르가 펼친 수양록에 검은 뿌리 여섯 줄이 번졌다. 뿌리 끝에는 우로스의 의지가 깃든 보물이 하나씩 있다. 버터가 전부 깨뜨려야 우로스에게 닿을 수 있다.');
 set('objective',objective(s));set('equipped',GEAR[s.selected][0]+' · '+GEAR[s.selected][1]);
 journalMap($('chart'),s);set('chartPlace',ROADS.get(s.site).name+' · 걸어온 필드 '+s.seen.size+'곳');
 $('routes').replaceChildren(...REGIONS.map((r,i)=>{
  const li=document.createElement('li'),b=document.createElement('b');b.textContent=(s.broken[i]?'✓ ':'')+r.name+' · '+r.relic;
  li.append(b,s.open[i]?'입구 발견 · '+ROADS.get(SHRINES[i]).name:i===s.broken.indexOf(false)?BEARINGS[i]:'입구 미발견');return li;
 }));
 $('gearList').replaceChildren(...GEAR.slice(0,s.gear+1).map(([name],i)=>{
  const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(s.selected===i));b.onclick=()=>{equip(s,i);book.close();refresh();};return b;
 }));
 $('restart').disabled=s.place==='village';$('return').disabled=s.place==='village'&&s.site===TOWN;
 syncSound();showTab(tabs[0]);open(book);book.focus();
}
function shopStock(){
 const seller=s.map.building;
 set('shopWallet','보유 골드　'+s.gold);
 $('stock').replaceChildren(...seller.shop.map(id=>{
  const item=GOODS[id],row=document.createElement('div'),info=document.createElement('div');
  const title=document.createElement('strong'),effect=document.createElement('p'),button=document.createElement('button');
  row.className='offer';title.textContent=item.name;effect.textContent=item.effect;info.append(title,effect);
  button.disabled=!!s[id]||s.gold<item.price;
  button.textContent=s[id]?'보유 중':item.price+'골드'+(s.gold<item.price?' · 부족':'');
  button.setAttribute('aria-label',item.name+' 구매 · '+item.price+'골드'+(s[id]?' · 보유 중':s.gold<item.price?' · 골드 부족':''));
  button.onclick=()=>{
   if(!purchase(s,id))return;
   if(soundOn)combatSound('coin');
   set('receipt',item.name+' 구입 · '+item.price+'골드 지불');shopStock();refresh();
   ($('stock').querySelector('button:not(:disabled)')??$('shop').querySelector('[data-close]')).focus();
  };
  row.append(info,button);return row;
 }));
}
function openShop(){
 const seller=s.map.building;
 set('shopName',seller.keeper+'의 '+({sugar:'빵집',assay:'감정소',apothecary:'약방'}[s.building]));
 set('shopLine',seller.line);set('receipt','');$('merchantPortrait').style.backgroundPosition='0 -'+seller.art*64+'px';
 shopStock();open($('shop'));
 ($('stock').querySelector('button:not(:disabled)')??$('shop').querySelector('[data-close]')).focus();
}
function syncSound(){set('sound',soundOn?'효과음 켜짐':'효과음 꺼짐');$('sound').setAttribute('aria-pressed',String(soundOn));}
$('sound').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('worldtree-sfx',soundOn?'on':'off');}catch{}if(soundOn)unlockSound();syncSound();};
function action(a){
 if(!ready||menu()||finale)return;
 const place=s.place;
 if(soundOn)unlockSound();
 if(a==='attack'||(a==='use'&&!s.selected)){
  // The engine saves victory and returns home on the finishing blow. Keep the
  // arena for the brief visual coda without delaying that save or replaying AI.
  const lastStand=s.boss?.hp===1&&!s.boss.hit&&s.boss.phase==='stun'
   ?{...s,boss:{...s.boss},cues:[...s.cues]}:null;
  const hit=sword(s);
  if(hit&&soundOn)combatSound('swing');
  if(hit&&lastStand&&s.won){
   finale=lastStand;finale.strike=hit;finale.cues.push(hit);finale.finaleAt=finale.clock;
   clearInput();if(soundOn)combatSound('boss');
  }
 }else if(a==='use'){tool(s);nextStep=Math.max(nextStep,s.moved+WALK_SECONDS);}
 else if(a==='inspect'){
  const service=interact(s);
  if(service==='shop')openShop();
  if(service==='mail')open($('post'));
  if(service==='journal')journal();
 }
 else if(a==='cycle')equip(s,s.gear?(s.selected%s.gear)+1:0);
 else if(a==='journal')journal();
 if(place!==s.place)clearInput();
 refresh();
 if(finale)$('speech').hidden=true;
}
// Only live input starts a new stride. Held steps inherit the precise
// end of the previous stride, including the fraction between animation frames.
function advanceStep(face,at){
 const map=s.map,place=s.place;
 move(s,face,at);nextStep=at+WALK_SECONDS;
 if(s.map!==map)nextStep=s.clock+WALK_SECONDS;
 if(place!==s.place)clearInput();
 refresh();
}
function begin(source,face){
 if(!ready||menu()||!foreground||finale)return;
 if(soundOn)unlockSound();
 held.delete(source);held.set(source,face);
 if(s.clock>=Math.max(s.moved+WALK_SECONDS,nextStep))advanceStep(face,s.clock);
}
function release(source){held.delete(source);}
function toggleStart(){
 if(book.open)book.close();else if(!menu())action('journal');
}
addEventListener('keydown',e=>{
 if(finale)return;
 if(e.ctrlKey||e.altKey||e.metaKey){clearInput();return;}
 const box=menu();
 if(box){
  if(box===$('shop')&&['ArrowDown','ArrowUp'].includes(e.code)){
   e.preventDefault();const buttons=[...box.querySelectorAll('button:not(:disabled)')];
   const i=buttons.indexOf(document.activeElement);buttons[(i+(e.code==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();return;
  }
  if(box===book&&(e.code==='KeyM'||e.code==='Escape'||(startKeys.includes(e.code)&&document.activeElement===book))){
   e.preventDefault();if(!e.repeat)book.close();return;
  }
  if(box===book&&(document.activeElement===book||tabs.includes(document.activeElement))){
   if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();nextTab(e.code==='ArrowRight'?1:-1);}
   if(e.code==='Home'||e.code==='End'){e.preventDefault();showTab(tabs[e.code==='Home'?0:tabs.length-1],true);}
  }
  return;
 }
 if(keys[e.code]){e.preventDefault();if(!e.repeat)begin(e.code,keys[e.code]);return;}
 if(startKeys.includes(e.code)){if(e.code==='Enter'&&document.activeElement?.matches('button'))return;e.preventDefault();if(!e.repeat)toggleStart();return;}
 const a={KeyZ:'attack',Space:'attack',KeyX:'use',KeyE:'inspect',KeyC:'cycle'}[e.code];
 if(a){if(document.activeElement?.matches('button')&&e.code==='Space')return;e.preventDefault();if(!e.repeat)action(a);}
 else if(/^Digit[1-6]$/.test(e.code)){equip(s,+e.code.slice(-1));refresh();}
});
addEventListener('keyup',e=>release(e.code),true);
function suspend(){foreground=false;clearInput();prev=0;}
function resume(){foreground=!document.hidden;clearInput();prev=0;}
addEventListener('blur',suspend);
addEventListener('focus',resume);
addEventListener('pagehide',suspend);
addEventListener('pageshow',resume);
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
const pad=document.querySelector('.pad');
pad.onpointerdown=e=>{
 const face=e.target.closest('[data-face]')?.dataset.face;
 if(!face||e.button!==0)return;
 e.preventDefault();pad.setPointerCapture(e.pointerId);begin(e.pointerId,face);
};
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return;
 if(!e.buttons){release(e.pointerId);return;}
 const face=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-face]')?.dataset.face;
 if(!face)release(e.pointerId);else if(held.get(e.pointerId)!==face)begin(e.pointerId,face);
};
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 addEventListener(event,e=>release(e.pointerId),true);
}
for(const id of ['attack','use','inspect','journal','thumbAttack'])$(id).onclick=()=>action(id==='thumbAttack'?'attack':id);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.onclose=()=>{clearInput();cv.focus({preventScroll:true});prev=0;};
$('medicine').onclick=()=>{if(drinkTonic(s)){book.close();refresh();}};
$('snack').onclick=()=>{if(eatPudding(s)){book.close();refresh();}};
$('restart').onclick=()=>{travel(s,s.place,s.r,s.l);book.close();refresh();};
$('return').onclick=()=>{home(s);book.close();refresh();};
function resetPad(){release('gamepad');lastButtons=[];padDir=null;waitForNeutral=true;}
addEventListener('gamepadconnected',e=>{
 if(e.gamepad.mapping==='standard'){resetPad();gamepadIndex=e.gamepad.index;}
});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===gamepadIndex){gamepadIndex=null;resetPad();}});
function pollPad(){
 if(gamepadIndex===null)return;
 const gp=navigator.getGamepads()[gamepadIndex];
 if(!gp||gp.connected===false){resetPad();return;}
 const buttons=gp.buttons.map(b=>b.pressed),pressed=i=>buttons[i]&&!lastButtons[i];
 const x=Number.isFinite(gp.axes[0])?gp.axes[0]:0,y=Number.isFinite(gp.axes[1])?gp.axes[1]:0;
 const dir=buttons[12]?'up':buttons[13]?'down':buttons[14]?'left':buttons[15]?'right':
  Math.max(Math.abs(x),Math.abs(y))<.45?null:Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(waitForNeutral){lastButtons=buttons;if(!dir&&!buttons.some(Boolean))waitForNeutral=false;return;}
 const box=menu();
 if(pressed(9)){if(box&&box!==book)box.close();else toggleStart();}
 else if(box){
  if(pressed(1))box.close();
  else if(box===book&&(pressed(4)||pressed(5)))nextTab(pressed(5)?1:-1);
  else if(dir&&dir!==padDir){
   const items=[...box.querySelectorAll('button:not(:disabled),a[href]')].filter(b=>b.offsetWidth);
   const inc=dir==='down'||dir==='right'?1:-1;
   items[(items.indexOf(document.activeElement)+inc+items.length)%items.length]?.focus();
  }else if(pressed(0)&&box.contains(document.activeElement))document.activeElement.click();
 }else{
  if(dir!==padDir){release('gamepad');if(dir)begin('gamepad',dir);}
  for(const [i,a] of ['attack','inspect','use','cycle'].entries())if(pressed(i))action(a);
 }
 lastButtons=buttons;padDir=dir;
}
function loop(now){
 let dt=prev?Math.min(.1,(now-prev)/1000):0;prev=now;
 if(!finale&&foreground&&!document.hidden)pollPad();
 if(finale){
  if(!document.hidden&&foreground)finale.clock+=dt;
  const age=finale.clock-finale.finaleAt;
  finale.swing=Math.max(0,.23-age);
  draw(finale);
  if(age>=.9){finale=null;open(ending);}
  requestAnimationFrame(loop);return;
 }
 if(!menu()&&!document.hidden){
  const stopped=Math.min(freeze,dt);freeze-=stopped;dt-=stopped;
  const rev=s.revision,notice=s.notice,hp=s.hp,fromTime=s.clock;
  const foe=s.enemy,contact=foe?.contactAt,boss=s.boss,wall=boss?.wallAt;
  tick(s,dt);
  for(const e of s.cues){
   if(!voicedTypes.has(e.type)||voicedCues.has(e))continue;
   voicedCues.add(e);
   if(!soundOn||s.clock-e.t>.16)continue;
   if(e.type==='tool')toolSound(e.kind,e.connected);
   else combatSound(e.type);
  }
  if(soundOn){
   if(foe&&s.enemy===foe&&foe.contactAt!==contact)foeSound(foe.kind);
   if(boss&&s.boss===boss&&boss.wallAt!==wall)foeSound(6);
  }
  if(s.strike&&s.strike!==heard&&s.clock-s.strike.t>=.09){
   heard=s.strike;
   if(heard.kind!=='air'){freeze=(heard.kind==='boss'||heard.kind==='relic') ? .065 : heard.kind==='grass' ? .015 : .04;if(soundOn)combatSound(heard.kind);}
  }
  const face=[...held.values()].at(-1);
  const due=Math.max(s.moved+WALK_SECONDS,nextStep);
  if(face&&s.clock>=due)advanceStep(face,Math.max(fromTime,due));
  else if(rev!==s.revision||notice!==s.notice||hp!==s.hp)refresh();
  if(!$('speech').hidden&&s.clock>=speechUntil)$('speech').hidden=true;
 }
 draw(s);requestAnimationFrame(loop);
}
function swordIcon(){
 const rows=['              oo','             ofo','            offo','           ofnno','          ofnno','         ofnno','        ofnno','       ofnno','   oo ofnno','   ogofnno','    oggno','     oggo','    odogo','   oddooo','  oddo','  ogo','   o'];
 const c=$('swordIcon').getContext('2d'),colors={o:'#514536',f:'#fff8d7',n:'#9eb7a5',g:'#dfaa52',d:'#956545'};
 rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(colors[k]){c.fillStyle=colors[k];c.fillRect(3+x,3+y,1,1);}}));
}
swordIcon();
try{const art=await prepare();draw=renderer(cv,art);ready=true;refresh();cv.focus({preventScroll:true});requestAnimationFrame(loop);}
catch{say('그림을 불러오지 못했어요. 새로고침해 주세요.',Infinity);}
