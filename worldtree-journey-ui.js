import {SAVE,game,progress,walk,tick,use,interact,nearby,shoot,equip,cycle,nextIntro,objective,hint,has} from './worldtree-journey.js?v=journey21';
import {SCENES,PROLOGUE,CHAPTERS,relic,countered} from './worldtree-journey-world.js?v=journey21';
import {assets,renderer,atlas,icon,prologueArt} from './worldtree-journey-art.js?v=journey21';
import {unlockSound,toolSound,combatSound} from './worldtree-sound.js?v=elias16';
const $=id=>document.getElementById(id),cv=$('field'),book=$('book'),intro=$('intro');
const tabs=[...book.querySelectorAll('[role=tab]')],held=new Map();
const arrows={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
let raw,sound=true;
try{raw=JSON.parse(localStorage.getItem(SAVE));sound=localStorage.getItem('worldtree-sfx')!=='off';}catch{}
const s=game(raw);
let art,draw,last=0,saved=-1,equipment,tabIndex=0,ready=false,padIndex=null,buttons=[],padFace=null,neutral=true;
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
function clear(){held.clear();s.buffer=null;padFace=null;neutral=true;}
function save(){
 if(saved===s.revision)return;
 try{localStorage.setItem(SAVE,JSON.stringify(progress(s)));saved=s.revision;set('saveStatus','');}
 catch{set('saveStatus','이 브라우저에서는 저장할 수 없어요.');}
}
function refresh(){
 save();const o=nearby(s);
 $('inspect').hidden=!o;if(o)$('inspect').querySelector('span').textContent=o.kind==='mistletoe'&&!has(s,'staff')?'겨우살이에게 지팡이 받기':o.kind==='bow'?(has(s,'bow')?'빈 작업대 살펴보기':'낯선 자의 활 받기'):o.label;
 $('use').hidden=$('thumbUse').hidden=!s.equipped;
 if(art&&equipment!==s.equipped){equipment=s.equipped;icon($('toolIcon'),art,equipment==='bow'?'bow':equipment);$('use').title=equipment?relic(equipment).name+' (X)':'';$('use').setAttribute('aria-label',$('use').title);}
 const pickup=s.events.find(e=>e.type==='acquire'&&e.id==='bow'),age=pickup?s.clock-pickup.t:Infinity;
 let text=s.clock<s.messageUntil?s.message:'';
 if(age<.7)text='낯선 자의 활 획득 · 활시위를 쥐자 더 차지하고 싶은 마음이 치민다.';
 else if(age<2)text='손안의 지팡이가 맑게 울렸다. 탐욕과 흉포함이 가라앉는다.';
 set('speech',text);$('speech').hidden=!text||book.open||intro.open;
}
function selectTab(i,focus=false){
 tabIndex=(i+tabs.length)%tabs.length;
 tabs.forEach((button,n)=>{const active=n===tabIndex;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;$(button.getAttribute('aria-controls')).hidden=!active;});
 if(focus)tabs[tabIndex].focus();
}
function journal(){
 if(intro.open||!ready)return;
 if(book.open){book.close();return;}
 clear();set('location',SCENES[s.scene].name);set('objective',objective(s));set('total','소지한 보물　'+s.owned.length+' / 6');$('hint').hidden=!has(s,'staff');$('answer').hidden=true;
 set('equipped',s.equipped?'선택한 보물 · '+relic(s.equipped).name:'겨우살이가 버터를 기다리고 있다.');
 $('gearList').replaceChildren(...s.owned.map(id=>{const b=document.createElement('button');b.textContent=relic(id).name;b.setAttribute('aria-pressed',String(id===s.equipped));b.onclick=()=>{equip(s,id);book.close();refresh();};return b;}));
 $('balances').replaceChildren(...s.owned.map(id=>{const item=relic(id),li=document.createElement('li'),title=document.createElement('b');title.textContent=item.name;
  li.append(title,item.use,document.createElement('br'),item.curse+' · '+(countered(s.owned,id)?relic(item.remedy).short+' 소지로 상쇄':'부작용이 남아 있음'));return li;}));
 $('routes').replaceChildren(...CHAPTERS.map(([name,description],i)=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=name+(i>=2?' · 예정':'');li.append(b,description);return li;}));
 atlas($('chart'),s);set('sound',sound?'효과음 켜짐':'효과음 꺼짐');$('sound').setAttribute('aria-pressed',String(sound));selectTab(0);book.showModal();book.focus();refresh();
}
function showIntro(){
 if(s.intro>=PROLOGUE.length){if(intro.open)intro.close();return;}
 const [title,line]=PROLOGUE[s.intro];set('introTitle',title);set('introLine',line);set('advance',s.intro===PROLOGUE.length-1?'버터로 시작':'다음');
 prologueArt($('opening'),art,s.intro);if(!intro.open){clear();intro.showModal();$('advance').focus();}
}
function advance(skip=false){nextIntro(s,skip);showIntro();refresh();}
function act(command){
 if(!ready||book.open||intro.open)return;
 if(sound)unlockSound();
 const oldOwned=s.owned.length,oldPick=s.equipped;
 if(command==='attack'&&shoot(s)&&sound)toolSound(1,false);
 if(command==='use'&&use(s)&&sound){if(s.equipped==='bow')toolSound(5,true);else toolSound(6,true);}
 if(command==='inspect')interact(s);
 if(command==='cycle')cycle(s);
 if(sound&&s.owned.length>oldOwned)combatSound('chest');
 if(command==='cycle'&&s.equipped&&oldPick!==s.equipped){s.message=relic(s.equipped).name;s.messageUntil=s.clock+1;}
 refresh();cv.focus({preventScroll:true});
}
function begin(id,face){
 if(!ready||book.open||intro.open||held.get(id)===face)return;
 held.delete(id);held.set(id,face);walk(s,face);refresh();
}
function resume(){last=0;clear();cv.focus({preventScroll:true});refresh();}
book.onclose=resume;intro.onclose=resume;intro.oncancel=e=>{e.preventDefault();advance(true);};
$('advance').onclick=()=>advance();$('skip').onclick=()=>advance(true);
$('journal').onclick=journal;$('closeBook').onclick=()=>book.close();
$('hint').onclick=()=>{set('answer','겨우살이　“'+hint(s)+'”');$('answer').hidden=false;};
$('sound').onclick=()=>{sound=!sound;try{localStorage.setItem('worldtree-sfx',sound?'on':'off');}catch{}if(sound)unlockSound();set('sound',sound?'효과음 켜짐':'효과음 꺼짐');$('sound').setAttribute('aria-pressed',String(sound));};
tabs.forEach((t,i)=>t.onclick=()=>selectTab(i,true));
for(const [id,cmd] of Object.entries({attack:'attack',thumbAttack:'attack',use:'use',thumbUse:'use',inspect:'inspect'}))$(id).onclick=()=>act(cmd);
addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return;
 const code=e.code;
 if(intro.open){if(['KeyE','KeyZ','Space','Enter','NumpadEnter'].includes(code)){if(e.target===$('skip')&&code==='Enter')return;e.preventDefault();if(!e.repeat)advance();}return;}
 if(book.open){
  if(['Escape','KeyM'].includes(code)||code==='Enter'&&document.activeElement===book){e.preventDefault();if(!e.repeat)book.close();}
  else if((tabs.includes(document.activeElement)||document.activeElement===book)&&['ArrowLeft','ArrowRight'].includes(code)){e.preventDefault();selectTab(tabIndex+(code==='ArrowRight'?1:-1),true);}
  return;
 }
 if(arrows[code]){e.preventDefault();if(!e.repeat)begin(code,arrows[code]);return;}
 if(['Enter','NumpadEnter','Escape','KeyM'].includes(code)){e.preventDefault();if(!e.repeat)journal();return;}
 const cmd={KeyZ:'attack',Space:'attack',KeyE:'inspect',KeyX:'use',KeyC:'cycle'}[code];
 if(cmd){e.preventDefault();if(!e.repeat)act(cmd);}
 if(code==='Digit1'||code==='Digit2'){equip(s,code==='Digit1'?'staff':'bow');refresh();}
});
addEventListener('keyup',e=>held.delete(e.code));
const pad=document.querySelector('.pad');
pad.onpointerdown=e=>{const f=e.target.closest('[data-face]')?.dataset.face;if(!f||e.button!==0)return;e.preventDefault();pad.setPointerCapture(e.pointerId);begin(e.pointerId,f);};
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;const f=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-face]')?.dataset.face;if(e.buttons&&f)begin(e.pointerId,f);else held.delete(e.pointerId);};
for(const evt of ['pointerup','pointercancel','lostpointercapture'])addEventListener(evt,e=>held.delete(e.pointerId),true);
addEventListener('blur',()=>{clear();last=0;});addEventListener('pagehide',clear);
document.addEventListener('visibilitychange',()=>{clear();last=0;});
addEventListener('gamepadconnected',e=>{if(e.gamepad.mapping==='standard'){clear();padIndex=e.gamepad.index;buttons=[];}});
addEventListener('gamepaddisconnected',e=>{if(padIndex===e.gamepad.index){clear();padIndex=null;}});
function pollPad(){
 if(padIndex===null||!document.hasFocus())return;const gp=navigator.getGamepads()[padIndex];if(!gp)return;
 const now=gp.buttons.map(b=>b.pressed),pressed=i=>now[i]&&!buttons[i],x=gp.axes[0]||0,y=gp.axes[1]||0;
 const f=now[12]?'up':now[13]?'down':now[14]?'left':now[15]?'right':Math.max(Math.abs(x),Math.abs(y))<.45?null:Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(neutral){if(!now.some(Boolean)&&!f)neutral=false;buttons=now;return;}
 if(intro.open){if(pressed(0)||pressed(1))advance();if(pressed(9))advance(true);}
 else if(pressed(9))journal();
 else if(book.open){
  if(pressed(1))book.close();else if(pressed(4)||pressed(5))selectTab(tabIndex+(pressed(5)?1:-1),true);
  else if(f&&f!==padFace){const items=[...book.querySelectorAll('button:not(:disabled),a')].filter(el=>el.offsetWidth);items[(items.indexOf(document.activeElement)+(f==='up'||f==='left'?-1:1)+items.length)%items.length]?.focus();}
  else if(pressed(0)&&book.contains(document.activeElement))document.activeElement.click();
 }else{
  if(f!==padFace){held.delete('pad');if(f)begin('pad',f);}
  ['attack','inspect','use','cycle'].forEach((cmd,i)=>{if(pressed(i))act(cmd);});
 }
 buttons=now;padFace=f;
}
function loop(now){
 const elapsed=last?Math.min(.1,(now-last)/1000):0;last=now;pollPad();
 if(!document.hidden&&!intro.open&&!book.open){
  const scene=s.scene,latches=s.latches.size;tick(s,elapsed,[...held.values()].at(-1));if(scene!==s.scene)clear();
  if(sound&&s.latches.size>latches)combatSound('chest');refresh();
 }
 draw(s);requestAnimationFrame(loop);
}
try{art=await assets();draw=renderer(cv,art);icon($('slingIcon'),art,'sling');ready=true;showIntro();refresh();if(!intro.open)cv.focus();requestAnimationFrame(loop);}
catch{set('speech','그림을 불러오지 못했어요. 새로고침해 주세요.');$('speech').hidden=false;}
