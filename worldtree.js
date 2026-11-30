import {game,move,interact,sword,tool,tick,progress,SAVE,objective,nearby,equip,home,travel} from './worldtree-engine.js?v=dot32';
import {TOWN,ROADS,BEARINGS,SHRINES,COMPASS} from './worldtree-roads.js?v=trails1';
import {journalMap} from './worldtree-road-art.js?v=plush64';
import {REGIONS,GEAR,STORIES} from './worldtree-world.js?v=trails1';
import {prepare,renderer} from './worldtree-art.js?v=plush64';
const $=id=>document.getElementById(id);
let loaded;try{loaded=JSON.parse(localStorage.getItem(SAVE));}catch{}
const s=game(loaded),cv=$('field'),book=$('book'),ending=$('ending');
const held=new Map();let step=0,prev=0,saved=-1,ready=false,draw;
const keys={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right'};
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
function menu(){return document.querySelector('dialog[open]');}
function open(box){held.clear();box.showModal();}
function refresh(){
 const n=s.broken.filter(Boolean).length,r=REGIONS[s.r],o=nearby(s),entry=s.place==='dungeon';
 set('location',entry?r.name+' · '+(['안뜰',r.works,r.vault][s.l]):s.place==='arena'?'세계수 아래 · 심장부':ROADS.get(s.site).name);
 set('hp','♥'.repeat(s.hp)+'♡'.repeat(5-s.hp));$('hp').setAttribute('aria-label','체력 '+s.hp+' / 5');
 set('chapter',s.won?'버터 몫의 푸딩':entry?STORIES[s.r][0]:s.place==='arena'?'우로스':'땅속으로 사라진 식탁');
 set('story',s.won?'우체국 지붕에서 아침 식탁을 찾았다. 오늘의 모험은 여기에 기록된다.':entry?STORIES[s.r][s.broken[s.r]?2:1]:s.place==='arena'?'흰 뱀의 시선이 멎으면 돌진할 길이 붉게 물든다. 벽에 부딪히면 눈을 노리자.':'세계수의 기억 속, 마을의 아침 식탁이 땅속으로 꺼졌다. 우로스를 다시 일으키는 여섯 보물을 찾아 깨뜨리자.');
 const nearExit=s.map.exits?.find(e=>Math.abs(e.x-s.p.x)+Math.abs(e.y-s.p.y)<=3);
 const locked=nearExit&&(nearExit.need===7?n<6:nearExit.need>s.gear);
 set('speech',nearExit?COMPASS[nearExit.face]+'쪽 길　'+ROADS.get(nearExit.to).name+(locked?' · '+(nearExit.need===7?'여섯 보물을 깨야 뿌리가 걷힌다':GEAR[nearExit.need][0]+' 필요'):''):s.message);set('objective',objective(s));set('total','보물 파괴 '+n+' / 6');set('equipped',GEAR[s.selected][0]);set('use',s.selected?GEAR[s.selected][0]+' X':'도구 X');$('use').disabled=!s.selected;
 const verbs={rest:'쉬기',sign:'이정표',trace:'흔적 조사',region:'지역 입장',heart:'심장문',mail:'우체통',erpin:'대화',chest:'도구함 열기',next:'들어가기',back:'돌아가기',relic:s.broken[s.r]?'제단 귀환':'제단 조사'};
 set('inspect',(o?verbs[o.kind]:'조사')+' E');$('inspect').title=o?.label||'가까운 사물 조사';set('cycle',s.gear?'장비 교체 · C':'장비 · 가지검');
 $('seals').replaceChildren(...s.broken.map(b=>{const el=document.createElement('i');if(b)el.className='broken';return el;}));
 $('boss').hidden=!s.boss;if(s.boss)set('boss','우로스　'+'◆'.repeat(s.boss.hp)+'◇'.repeat(4-s.boss.hp));
 if(saved!==s.revision){saved=s.revision;try{localStorage.setItem(SAVE,JSON.stringify(progress(s)));}catch{set('saveStatus','이 브라우저에서는 저장할 수 없습니다.');}}
}
function journal(){
 journalMap($('chart'),s);set('chartPlace',ROADS.get(s.site).name+'　·　걸어온 필드 '+s.seen.size+'곳');
 $('routes').replaceChildren(...REGIONS.map((r,i)=>{
  const li=document.createElement('li'),b=document.createElement('b');b.textContent=(s.broken[i]?'✓ ':'')+(i+1)+'. '+r.name+' · '+r.relic;
  li.append(b,s.open[i]?'입구 발견 · '+ROADS.get(SHRINES[i]).name:i===s.broken.indexOf(false)?BEARINGS[i]:'입구 미발견');return li;
 }));
 $('gearList').replaceChildren(...GEAR.slice(0,s.gear+1).map(([name],i)=>{
  const btn=document.createElement('button');btn.textContent=name+(s.selected===i?' ✓':'');btn.onclick=()=>{equip(s,i);book.close();refresh();};return btn;
 }));
 $('restart').disabled=s.place==='village';$('return').disabled=s.place==='village'&&s.site===TOWN;open(book);
}
function action(a){
 if(!ready||menu())return;
 const was=s.won;
 if(a==='attack')sword(s);
 if(a==='use')tool(s);
 if(a==='inspect'&&interact(s)==='mail')open($('post'));
 if(a==='cycle')equip(s,s.gear?(s.selected%s.gear)+1:0);
 if(a==='journal')journal();
 if(!was&&s.won)open(ending);
 refresh();
}
function begin(source,face){if(!ready||menu())return;held.delete(source);held.set(source,face);move(s,face);step=.16;refresh();}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(menu()){if(e.code==='KeyM'&&menu()===book){book.close();e.preventDefault();}return;}
 if(keys[e.code]){e.preventDefault();if(!e.repeat)begin(e.code,keys[e.code]);return;}
 const a={KeyZ:'attack',Space:'attack',KeyX:'use',KeyE:'inspect',KeyC:'cycle',KeyM:'journal',Escape:'journal'}[e.code];
 if(a){if(document.activeElement?.tagName==='BUTTON'&&e.code==='Space')return;e.preventDefault();if(!e.repeat)action(a);}
 else if(/^Digit[1-6]$/.test(e.code)){equip(s,+e.code.slice(-1));refresh();}
});
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>held.clear());
document.addEventListener('visibilitychange',()=>{held.clear();prev=0;});
for(const b of document.querySelectorAll('[data-face]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);begin(e.pointerId,b.dataset.face);};
 b.onlostpointercapture=e=>held.delete(e.pointerId);
}
for(const id of ['attack','use','inspect','cycle','journal'])$(id).onclick=()=>action(id);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.onclose=()=>{cv.focus({preventScroll:true});prev=0;};
$('restart').onclick=()=>{travel(s,s.place,s.r,s.l);book.close();refresh();};
$('return').onclick=()=>{home(s);book.close();refresh();};
function loop(now){
 const dt=prev?Math.min(.1,(now-prev)/1000):0;prev=now;
 if(!menu()&&!document.hidden){
  const rev=s.revision,notice=s.notice,hp=s.hp;step-=dt;
  if(held.size&&step<=0){move(s,[...held.values()].at(-1));step=.115;refresh();}
  tick(s,dt);if(rev!==s.revision||notice!==s.notice||hp!==s.hp)refresh();
 }
 draw(s);requestAnimationFrame(loop);
}
try{const butter=await prepare();draw=renderer(cv,butter);ready=true;refresh();requestAnimationFrame(loop);}
catch{set('speech','그림을 불러오지 못했어요. 연결을 확인하고 새로고침해 주세요.');}
