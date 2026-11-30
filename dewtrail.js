import { BUTTER_ORIGINAL } from './assets/butter-original36/atlas.js';
import { T,W,H,areas,delta,tile,passable } from './dewtrail-world.js';
import { paintLand,paintSeed,paintDrop } from './dewtrail-art.js';

const $=id=>document.getElementById(id);
const field=$('field'), ctx=field.getContext('2d'), dialog=document.querySelector('dialog');
const slot='butter-dewtrail-1';
const initial={area:'glade',x:4,y:5,tiny:false,bridge:false,loose:false,carrying:false,done:false,seed:{x:5,y:5}};
function restore(){
  try{
    const s=JSON.parse(localStorage.getItem(slot));
    if(s&&Object.hasOwn(areas,s.area)&&Number.isInteger(s.x)&&Number.isInteger(s.y)&&passable(s.area,s.x,s.y,s.bridge)&&
      ['tiny','bridge','loose','carrying','done'].every(k=>typeof s[k]==='boolean')&&s.seed&&
      Number.isInteger(s.seed.x)&&Number.isInteger(s.seed.y)&&passable('hollow',s.seed.x,s.seed.y,s.bridge))return s;
  }catch{}
  return structuredClone(initial);
}
let s=restore(), look='right', face=-1, tick=0, step=null, shot=null, cooldown=0, fade=0;
let audio, sound=true;
try{sound=localStorage.getItem('butter-dewtrail-sound')!=='off';}catch{}
function unlockAudio(){
  if(!sound||!window.AudioContext)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
window.addEventListener('pointerdown',unlockAudio);
window.addEventListener('keydown',unlockAudio);
function notes(freqs,gap=.10,length=.18){
  if(!sound||audio?.state!=='running')return;
  freqs.forEach((hz,i)=>{
    const t=audio.currentTime+i*gap,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(.09,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+length);
    osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+length);
  });
}
function soundLabel(){$('sound').textContent=sound?'효과음 켜짐':'효과음 꺼짐';$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;soundLabel();unlockAudio();notes([523]);try{localStorage.setItem('butter-dewtrail-sound',sound?'on':'off');}catch{}};
soundLabel();
let held=[], ground, messageTime=0, readyToMove=0;
const art={};
for(const key of ['idle','walk','shoot']){
  const img=new Image();img.src=BUTTER_ORIGINAL.clips[key].image;
  img.decode().then(()=>art[key]=img).catch(()=>{});
}
const poster=new Image();poster.src='./assets/butter-original36/poster.png';
function store(){try{localStorage.setItem(slot,JSON.stringify(s));}catch{$('save-info').textContent='저장 공간을 사용할 수 없어 이번 플레이만 유지돼요.';}}
function hint(){
  if(s.done)return '이슬종이 울려요. 숲길을 자유롭게 산책하세요.';
  if(s.carrying)return s.area==='glade'?'그루터기에서 원래 크기로 돌아와 종을 조사하세요.':'들어온 길로 돌아가 이슬종에 종방울을 달아 주세요.';
  if(s.area==='spring')return s.loose?'물가의 반짝이는 종방울을 주우세요.':'물 위에 핀 꽃에 무언가 걸려 있어요.';
  if(s.area==='hollow')return s.bridge?'잎다리를 건너 동쪽 출구를 조사하세요.':'갈색 씨앗을 오목한 돌 위로 밀어 보세요. 막히면 도움말에서 씨앗을 되돌릴 수 있어요.';
  return s.tiny?'그루터기 오른쪽의 뿌리 구멍을 조사하세요.':'꽃 핀 그루터기 곁에서 조사해 보세요.';
}
function say(msg){$('line').textContent=msg;messageTime=4.5;}
function refresh(){
  ground=paintLand(s.area,s.bridge,s.done);
  $('region').textContent=areas[s.area].name;
  $('form').textContent=s.area!=='glade'?'풀잎 아래':s.tiny?'도토리 크기':'원래 크기';
  $('objective').textContent=s.done?'이슬종을 고쳤어요':s.carrying?'종뜰로 돌아가기':'사라진 종방울 찾기';
  $('line').textContent=hint();
}
function enter(area,x,y,msg){
  s.area=area;s.x=x;s.y=y;step=null;shot=null;held=[];fade=.38;refresh();store();say(msg);
}
function near(x,y){return Math.abs(s.x-x)+Math.abs(s.y-y)<=1;}
function resetSeed(){
  s.seed={...initial.seed};s.x=2;s.y=6;step=null;held=[];store();
  say('씨앗을 제자리로 굴렸어요.');
}
function use(){
  if(dialog.open||step||fade>.16)return;
  if(s.area==='glade'){
    if(near(9,5)){
      s.tiny=!s.tiny;notes(s.tiny?[523,784,1046]:[1046,784,523]);fade=.32;refresh();store();
      say(s.tiny?'풀잎이 지붕만큼 커졌어요. 동쪽 뿌리 구멍으로 가 보세요.':'다시 버터의 크기로 돌아왔어요.');return;
    }
    if(near(12,4)){if(s.tiny)enter('hollow',2,6,'풀뿌리 아래로 쏙! 물소리가 들려요.');else say('손가락만 한 구멍이에요. 그루터기의 꽃이 반짝여요.');return;}
    if(near(3,3)){
      if(s.carrying&&!s.tiny&&!s.done){s.done=true;s.carrying=false;notes([659,988,1319,1175,988,1319],.19,.72);refresh();store();say('딸랑! 버터가 종방울을 달자 온 숲에 이슬종이 울려요.');fade=.4;}
      else say(s.done?'딸랑, 딸랑.':s.carrying?'지금은 종이 너무 높아요. 그루터기로 돌아가세요.':'종 안이 비었어요. 가느다란 물자국이 풀뿌리로 이어져요.');
      return;
    }
  }
  if(s.area==='hollow'){
    if(near(12,3)){enter('spring',2,6,'뿌리 끝에 작은 샘이 숨어 있었어요.');return;}
    if(near(2,6)){enter('glade',12,5,'다시 종뜰로 나왔어요.');return;}
    if(near(7,3)){say(s.bridge?'씨앗의 무게로 잎다리가 펼쳐졌어요.':'가운데가 씨앗 모양으로 움푹 파였어요.');return;}
  }
  if(s.area==='spring'){
    if(near(2,6)){enter('hollow',12,4,'잎다리 건너편에서 종뜰 바람이 불어요.');return;}
    if(s.loose&&!s.carrying&&!s.done&&near(9,4)){s.carrying=true;refresh();store();say('이슬 종방울을 주웠어요! 이제 숲의 종에 돌려주세요.');return;}
  }
  say(hint());
}
function fire(){
  if(dialog.open||step||cooldown>0||fade>.16)return;
  const [dx,dy]=delta[look];
  notes([320],0,.055);
  shot={x:s.x+.5,y:s.y+.5,dx,dy,life:.65};cooldown=.4;
}
function move(dir){
  look=dir;if(dir==='left')face=1;if(dir==='right')face=-1;
  const [dx,dy]=delta[dir],x=s.x+dx,y=s.y+dy;
  if(!passable(s.area,x,y,s.bridge)){
    if(tile(s.area,x,y)==='B')say('물살이 빨라요. 물가의 둥근 돌을 살펴보세요.');
    readyToMove=.10;return;
  }
  let pushed=null;
  if(s.area==='hollow'&&x===s.seed.x&&y===s.seed.y){
    const nx=x+dx,ny=y+dy;
    if(s.bridge||!passable('hollow',nx,ny,false)||['D','O'].includes(tile('hollow',nx,ny))){readyToMove=.14;return;}
    pushed={x,y};s.seed={x:nx,y:ny};
    if(nx===7&&ny===3){s.bridge=true;notes([330,440,660]);refresh();say('찰칵! 수면 위로 잎사귀 다리가 펼쳐졌어요.');}
  }
  step={x:s.x,y:s.y,time:0,length:s.tiny&&s.area==='glade'?.115:.135,pushed};
  s.x=x;s.y=y;store();
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
function press(dir){held=held.filter(d=>d!==dir);held.push(dir);}
function release(dir){held=held.filter(d=>d!==dir);}
window.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(keys[e.key]){e.preventDefault();if(!e.repeat)press(keys[e.key]);}
  else if(e.key.toLowerCase()==='e'){e.preventDefault();if(!e.repeat)use();}
  else if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target===field)){e.preventDefault();if(!e.repeat)fire();}
});
window.addEventListener('keyup',e=>release(keys[e.key]));
window.addEventListener('blur',()=>held=[]);
for(const button of document.querySelectorAll('[data-dir]')){
  const dir=button.dataset.dir;
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);press(dir);if(!step&&fade<=.16)move(dir);};
  button.onlostpointercapture=()=>release(dir);
}
$('use').onclick=use;$('fire').onclick=fire;
$('guide').onclick=()=>{held=[];$('rewind').hidden=s.area!=='hollow'||s.bridge;dialog.showModal();};
$('close').onclick=()=>dialog.close();
$('rewind').onclick=()=>{resetSeed();dialog.close();};
dialog.onclose=()=>field.focus({preventScroll:true});
function update(dt){
  tick+=dt;cooldown=Math.max(0,cooldown-dt);fade=Math.max(0,fade-dt);readyToMove=Math.max(0,readyToMove-dt);
  if(messageTime>0){messageTime-=dt;if(messageTime<=0)$('line').textContent=hint();}
  if(step){step.time+=dt;if(step.time>=step.length)step=null;}
  if(!step&&held.length&&!readyToMove&&fade<=.16)move(held.at(-1));
  if(shot){
    shot.life-=dt;shot.x+=shot.dx*dt*10;shot.y+=shot.dy*dt*10;
    const t=tile(s.area,Math.floor(shot.x),Math.floor(shot.y));
    if(s.area==='spring'&&t==='F'&&!s.loose){s.loose=true;notes([880,660,988]);store();say('톡! 종방울이 꽃에서 떨어져 왼쪽 물가로 굴러왔어요.');shot=null;}
    else if(t==='#'||shot.life<=0)shot=null;
  }
}
function landmark(x,y,mark){
  const px=x*T+12,py=y*T+1+Math.round(Math.sin(tick*3));
  ctx.fillStyle='#394b40';ctx.fillRect(px-4,py-6,9,9);ctx.fillStyle='#fff0a4';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(mark,px,py+1);
}
function verb(){
  if(s.area==='glade'){
    if(near(9,5))return s.tiny?'커지기':'작아지기';
    if(near(12,4)&&s.tiny)return '들어가기';
    if(near(3,3)&&s.carrying&&!s.tiny)return '종 달기';
  }else{
    if(near(2,6)||(s.area==='hollow'&&near(12,3)))return '건너가기';
    if(s.area==='spring'&&s.loose&&!s.carrying&&!s.done&&near(9,4))return '줍기';
  }
  return '조사';
}
function render(){
  const action=verb();if($('verb').textContent!==action)$('verb').textContent=action;
  ctx.setTransform(field.width/W,0,0,field.height/H,0,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(ground,0,0);
  const k=step?Math.min(1,step.time/step.length):1;
  const mix=(a,b)=>a+(b-a)*k;
  if(s.area==='hollow'){
    const start=step?.pushed??s.seed;
    paintSeed(ctx,mix(start.x,s.seed.x)*T+12,mix(start.y,s.seed.y)*T+14);
    if(!s.bridge)landmark(7,3,'◇');
  }
  if(s.area==='glade'){landmark(9,5,'✦');landmark(12,4,'↓');if(!s.done)landmark(3,3,'♪');}
  if(s.area==='hollow'){landmark(2,6,'↑');landmark(12,3,'↑');}
  if(s.area==='spring'){
    landmark(2,6,'↓');
    if(!s.carrying&&!s.done)paintDrop(ctx,(s.loose?9:12)*T+12,(s.loose?4*T+14:4*T-2)+Math.sin(tick*3)*1.2);
  }
  const x=mix(step?.x??s.x,s.x)*T+12,y=mix(step?.y??s.y,s.y)*T+16;
  const scale=s.area==='glade'&&s.tiny?.115:.25;
  ctx.fillStyle='#3a4a3655';ctx.beginPath();ctx.ellipse(x,y+1,scale*30,scale*10,0,0,Math.PI*2);ctx.fill();
  const name=cooldown>.10&&art.shoot?'shoot':step&&art.walk?'walk':'idle';
  const clip=BUTTER_ORIGINAL.clips[name],img=art[name],sourceTime=name==='shoot'?(.4-cooldown)/.30*clip.duration:tick;
  const frame=Math.min(clip.frames-1,Math.floor((name==='shoot'?Math.max(0,sourceTime):sourceTime%clip.duration)/clip.duration*clip.frames));
  ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(img)ctx.drawImage(img,frame%clip.columns*clip.width,Math.floor(frame/clip.columns)*clip.height,clip.width,clip.height,-clip.origin[0],-clip.origin[1],clip.width,clip.height);
  else if(poster.complete&&poster.naturalWidth)ctx.drawImage(poster,-74,-141);
  ctx.restore();
  if(shot){ctx.fillStyle='#694f3a';ctx.fillRect(shot.x*T-2,shot.y*T-2,5,5);ctx.fillStyle='#ffdf8c';ctx.fillRect(shot.x*T-1,shot.y*T-2,3,2);}
  if(fade>0){ctx.fillStyle='rgba(245,234,189,'+Math.min(.8,fade*2)+')';ctx.fillRect(0,0,W,H);}
}
function resize(){
  field.width=Math.max(1,Math.round(field.clientWidth*devicePixelRatio));
  field.height=Math.round(field.width*H/W);render();
}
refresh();new ResizeObserver(resize).observe(field);resize();
let previous=performance.now();
function loop(now){const dt=Math.min((now-previous)/1000,.05);previous=now;if(!dialog.open){update(dt);render();}requestAnimationFrame(loop);}
requestAnimationFrame(loop);
