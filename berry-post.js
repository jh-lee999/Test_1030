import {create,advance,move,restore,snapshot,whistle,sling} from './berry-post-engine.js';
import {T,map,cols,rows,land,dock,district} from './berry-post-world.js';
import {prepare,draw} from './berry-post-art.js?v=butter32b';
const $=id=>document.getElementById(id),field=$('harbor'),slot='butter-last-post-1';
let game=create(),stored='',audio,sound=true,art,camera,held=[],nextDir=null,frameTime=0,saveTick=0;
try{game=restore(JSON.parse(localStorage.getItem(slot)));sound=localStorage.getItem('butter-post-sound')!=='off';}catch{}
function save(){
 const text=JSON.stringify(snapshot(game));if(text===stored)return;
 try{localStorage.setItem(slot,text);stored=text;}catch{$('saveInfo').textContent='기기 저장 공간을 사용할 수 없어요.';}
}
function tone(notes){
 if(!sound||!window.AudioContext)return;
 try{
   audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
   notes.forEach(([hz,duration],i)=>{const t=audio.currentTime+i*.12,o=audio.createOscillator(),a=audio.createGain();
     o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.08,t+duration);a.gain.setValueAtTime(.001,t);
     a.gain.exponentialRampToValueAtTime(.055,t+.018);a.gain.exponentialRampToValueAtTime(.001,t+duration);
     o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+duration);
   });
 }catch{}
}
const paused=()=>$('help').open||$('chart').open;
function call(){if(!art||paused()||game.done||game.whistle>.03)return;whistle(game);tone([[880,.15],[1175,.23]]);save();ui();}
function shoot(at){if(art&&!paused()&&sling(game,at))tone([[370,.08]]);ui();}
function walk(d){if(!art||paused())return;held=held.filter(x=>x!==d);held.push(d);if(game.player.travel>0){nextDir=d;return;}nextDir=null;if(move(game,d))save();}
function up(d){held=held.filter(x=>x!==d);}
for(const b of document.querySelectorAll('[data-dir]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);walk(b.dataset.dir);};b.onlostpointercapture=()=>up(b.dataset.dir);
}
$('whistle').onclick=call;$('sling').onclick=()=>shoot();
field.onpointerdown=e=>{
 if(!camera||paused())return;
 const r=field.getBoundingClientRect();shoot({x:Math.floor(((e.clientX-r.left)/r.width*camera.w+camera.cx)/T),y:Math.floor(((e.clientY-r.top)/r.height*camera.h+camera.cy)/T)});
};
const keys={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key.toLowerCase()==='m'&&!$('help').open){e.preventDefault();if(!e.repeat){if($('chart').open)$('chart').close();else chart();}return;}
 if(paused())return;
 if(keys[e.key]){e.preventDefault();if(!e.repeat)walk(keys[e.key]);}
 else if(e.key.toLowerCase()==='e'){e.preventDefault();if(!e.repeat)call();}
 else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)shoot();}
 else if(e.key==='Escape'){e.preventDefault();if(!e.repeat)help();}
});
window.addEventListener('keyup',e=>up(keys[e.key]));
window.addEventListener('blur',()=>{held=[];nextDir=null;save();});window.addEventListener('pagehide',save);
function help(){held=[];nextDir=null;$('help').showModal();}
function chart(){
 held=[];nextDir=null;const c=$('map').getContext('2d'),u=10;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const t=map[y][x];c.fillStyle=t==='~'?'#719b9c':t==='='?'#ac8460':!land(x,y)?'#71816a':t===':'?'#dfba80':'#e7d2a1';c.fillRect(x*u,y*u,u,u);
 }
 function text(x,y,t,col){c.fillStyle=col;c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(t,x*u+5,y*u+8);}
 for(const [x,y,label] of [[3,2,'빨랫마당'],[15,8,'장터'],[27,3,'창고'],[20,16,'해안길'],[5,18,'선착장']]){
   c.font='bold 9px sans-serif';c.textAlign='center';const w=c.measureText(label).width+6;c.fillStyle='#425752';c.fillRect(x*u-w/2,y*u-7,w,12);c.fillStyle='#f4e5c8';c.fillText(label,x*u,y*u+2);
 }
 for(const b of game.birds)if(b.mood!=='aboard')text(b.x,b.y,'✉','#942f39');
 text(dock.x,dock.y,'⚑','#4a4433');text(game.player.x,game.player.y,'●','#24526a');$('chart').showModal();
}
$('helpButton').onclick=help;$('chartButton').onclick=chart;
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.onclose=()=>field.focus({preventScroll:true});
function soundLabel(){$('sound').textContent=sound?'효과음 켜짐':'효과음 꺼짐';$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;soundLabel();tone([[660,.14]]);try{localStorage.setItem('butter-post-sound',sound?'on':'off');}catch{}};
soundLabel();
$('again').onclick=()=>{if(game.done&&game.depart>=3){game=create();held=[];nextDir=null;save();ui();field.focus();}};
function status(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text;}
function ui(){
 const count=game.birds.filter(b=>b.mood==='aboard').length;
 status('delivery','편지 '+count+' / 2');status('region',district(game.player));
 status('line',game.done?'두 통 모두 도착. 버터가 지켜보는 가운데 오늘의 막배가 떠났어요.':
   game.noticeTime?game.notice:game.birds.some(b=>b.mood==='follow')?'우편새 동행 중 · 남쪽 선착장의 두 깃발 사이로 데려가세요.':
   count?'남은 우편새의 위치는 항구 지도에서 확인할 수 있어요.':'가까이 다가가 휘파람을 불어 보세요.');
 $('again').hidden=!(game.done&&game.depart>=3);
 $('sling').disabled=game.cool>0||game.done;$('whistle').disabled=game.done;
}
function resize(){
 field.style.aspectRatio=matchMedia('(max-width:530px)').matches?'235/170':'310/179';
 const width=Math.round(field.clientWidth*devicePixelRatio),height=Math.round(field.clientHeight*devicePixelRatio);
 if(width&&height&&(field.width!==width||field.height!==height)){field.width=width;field.height=height;}
 if(art)camera=draw(field,game,art);
}
function frame(t){
 const dt=Math.min((t-frameTime)/1000,.05);frameTime=t;
 if(!document.hidden&&!paused()){
   if(!game.player.travel){const d=nextDir??held.at(-1);nextDir=null;if(d&&move(game,d))save();}
   const delivered=game.birds.filter(b=>b.mood==='aboard').length;
   advance(game,dt);
   if(delivered!==game.birds.filter(b=>b.mood==='aboard').length){tone([[523,.12],[659,.17],[784,.25]]);save();}
   saveTick+=dt;if(saveTick>.4){saveTick=0;save();}
   ui();camera=draw(field,game,art);
 }
 requestAnimationFrame(frame);
}
prepare().then(result=>{art=result;resize();new ResizeObserver(resize).observe(field);ui();frameTime=performance.now();requestAnimationFrame(frame);})
.catch(()=>status('line','포구 그림을 불러오지 못했어요. 연결을 확인하고 새로고침해 주세요.'));
