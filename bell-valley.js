import {BUTTER_ORIGINAL} from './assets/butter-original36/atlas.js';
import {rooms,dirs,T,W as fullWidth,H as fullHeight,tile,find,flooded,open,canStep,start,seedStart} from './bell-valley-world.js';
import {paintGround,paintSeed,paintDrop,wheel,waterMotion} from './bell-valley-art.js';
const $=id=>document.getElementById(id);
const field=$('field'),ctx=field.getContext('2d'),help=$('help'),map=$('map');
const slot='butter-bell-valley-1';
let W=fullWidth,H=fullHeight;
function restore(){
  try{
    const v=JSON.parse(localStorage.getItem(slot));
    if(v&&Object.hasOwn(rooms,v.area)&&Number.isInteger(v.x)&&Number.isInteger(v.y)&&open(v,v.x,v.y)
      &&Object.keys(start).filter(k=>typeof start[k]==='boolean').every(k=>typeof v[k]==='boolean')
      &&v.seed&&Number.isInteger(v.seed.x)&&Number.isInteger(v.seed.y)&&open({...v,area:'pump'},v.seed.x,v.seed.y))return v;
  }catch{}
  return structuredClone(start);
}
let s=restore(),look='right',face=-1,time=0,delay=0,step=null,shot=null,cooldown=0,flash=0,ground,held=[],msgTime=0;
let panorama=null;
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
const art={};
for(const key of ['idle','walk','shoot']){
  const img=new Image();img.src=BUTTER_ORIGINAL.clips[key].image;
  img.decode().then(()=>art[key]=img).catch(()=>{});
}
const poster=new Image();poster.src='./assets/butter-original36/poster.png';
function save(){try{localStorage.setItem(slot,JSON.stringify(s));}catch{$('save-info').textContent='저장 공간에 접근할 수 없어 현재 플레이만 유지됩니다.';}}
function hint(){
 if(s.done)return s.pearl?'종소리가 골짜기에 돌아왔어요.':'남쪽 여울에 물이 빠지면서 작은 섬이 드러났어요.';
 if(s.carrying)return s.tiny?'동쪽 꽃그루터기에서 키를 되찾고 종각으로 가세요.':'종방울을 동쪽 종각에 걸어 주세요.';
 if(s.area==='vault')return s.fallen?'샘에 떠오른 디딤돌 너머로 푸른빛이 보여요.':'수정판 두 개가 꽃을 향한 물길을 따라 서 있어요.';
 if(s.area==='pump')return s.drained?'수문이 열렸어요. 동쪽 통풍구로 바깥 공기가 들어와요.':s.leaves?'잎다리 건너 물레 축에 붉은 쐐기가 끼어 있어요.':'물 위에 잎이 잠겨 있어요. 돌의 홈은 씨앗만 한 크기예요.';
 if(s.drained)return '낮아진 물줄기가 동남쪽 달이슬 석실로 이어져요.';
 return s.tiny?'물레방앗간 아래에 작은 뿌리 구멍이 있어요.':'강 너머에 종각이 보입니다. 길은 북서쪽 꽃그루터기로 이어져요.';
}
function say(text){$('line').textContent=text;msgTime=5;}
function refresh(){
 ground=paintGround(s);$('region').textContent=rooms[s.area].name;
 $('form').textContent=s.tiny?'도토리 크기':'원래 크기';
 $('objective').textContent=s.done?'이슬종이 울리는 골짜기':s.carrying?'종방울을 종각으로':s.drained?'드러난 샘 조사하기':'멈춘 물레방앗간 조사하기';
 $('line').textContent=hint();
}
function enter(area,ch,msg){
 const p=find(area,ch);Object.assign(s,{area,...p});step=null;shot=null;held=[];flash=.32;
 refresh();save();say(msg);
}
function nearby(ch){
 const p=find(s.area,ch);return p&&Math.abs(p.x-s.x)+Math.abs(p.y-s.y)<=1;
}
function change(ch){s[ch]=true;notes([440,660,880]);refresh();save();}
function pointOfInterest(){
 const marks=s.area==='valley'?'STDGECQL':s.area==='pump'?'DEPW':'CMK';
 return [...marks].find(nearby);
}
const verbs={D:'뿌리길',E:'통풍구',C:'석실 입구',P:'돌 홈',G:'종각',L:'다리 손잡이',W:'물레 축',M:'수정판 돌리기',K:'받침대',Q:'조개 줍기'};
function use(){
 if(panorama){finishPanorama();return;}
 if(help.open||map.open||step||flash>.17)return;
 const ch=pointOfInterest();
 if(ch==='S'||ch==='T'){
   s.tiny=!s.tiny;flash=.3;refresh();save();notes(s.tiny?[494,740,988]:[988,740,494]);say(s.tiny?'버터가 도토리만 해졌어요.':'버터가 원래 키로 돌아왔어요.');return;
 }
 if(s.area==='valley'){
   if(ch==='D'||ch==='E'){
     if(!s.tiny){say('뿌리 사이로 물레 소리가 새어 나와요. 지금은 손도 들어가지 않아요.');return;}
     if(ch==='E'&&!s.drained){say('거센 물줄기가 구멍을 막고 있어요.');return;}
     enter('pump',ch,'방앗간 바닥 아래로 들어왔어요.');return;
   }
   if(ch==='C'){
     if(!s.drained){say('돌문이 물속에 잠겨 있어요.');return;}
     if(!s.tiny){say('물이 빠진 자리에 도토리만 한 문이 드러났어요.');return;}
     enter('vault','C','잔물결에 수정판의 빛이 비칩니다.');return;
   }
   if(ch==='L'){
     if(s.shortcut){say('다리가 양쪽 기슭을 잇고 있어요.');return;}
     if(s.tiny){say('손잡이가 꿈쩍도 안 해요. 남동쪽에 꽃그루터기가 보여요.');return;}
     change('shortcut');say('밧줄을 풀었어요. 다리가 내려가 서쪽 마을과 종각이 이어졌어요.');return;
   }
   if(ch==='Q'&&s.drained&&!s.pearl){change('pearl');say('마른 여울에서 자개 조각을 찾았어요. 지도에 조개 표시가 남아요.');return;}
   if(ch==='G'){
     if(s.carrying&&!s.tiny){s.carrying=false;change('done');notes([659,988,1319,1175,988,1319],.2,.75);say('딸랑! 물레 소리 위로 이슬종이 울려 퍼져요.');}
     else if(s.done){notes(s.pearl?[659,988,1319,1568]:[659,988,1319],.2,.7);say(s.pearl?'자개 조각이 종에 화답해 한 음 높은 소리를 냅니다.':'골짜기 멀리까지 맑은 종소리가 울려요.');}
     else say(s.tiny&&s.carrying?'종이 손에 닿지 않아요. 꽃그루터기가 필요해요.':'종 안에 방울이 없어요. 샘에서 옅은 울림이 들려요.');
     return;
   }
 }
 if(s.area==='pump'){
   if(ch==='D'||ch==='E'){
     if(ch==='E'&&!s.drained){say('수문에서 흐르는 물이 출구를 덮고 있어요.');return;}
     enter('valley',ch,ch==='E'?'종각 쪽 기슭이에요. 수위가 낮아져 남쪽 돌문이 드러났어요.':'방앗간 기슭으로 돌아왔어요.');return;
   }
   if(ch==='W'){say(s.drained?'축이 부드럽게 돌아갑니다.':'붉은 쐐기가 깊이 박혔어요. 새총으로 쳐내 볼까요?');return;}
   if(ch==='P'){say(s.leaves?'씨앗 무게로 잎다리가 펼쳐졌어요.':'씨앗 모양의 둥근 홈이에요.');return;}
 }
 if(s.area==='vault'){
   if(ch==='C'){enter('valley','C','골짜기의 햇살이 보여요.');return;}
   if(ch==='M'){s.mirror=!s.mirror;refresh();save();notes([784]);say(s.mirror?'수정판이 북쪽 물길을 향해 기울었어요.':'수정판이 남쪽으로 기울었어요.');return;}
   if(ch==='K'&&s.fallen&&!s.done&&!s.carrying){change('carrying');say('샘의 받침대에서 이슬 종방울을 되찾았어요.');return;}
 }
 say(hint());
}
function shoot(){
 if(panorama||help.open||map.open||cooldown||flash>.16)return;
 const [dx,dy]=dirs[look];shot={x:s.x+.5,y:s.y+.5,dx,dy,life:1.65,last:'',trail:[]};cooldown=.34;notes([330],0,.06);
}
function fly(dt){
 if(!shot)return;
 const p=shot;p.life-=dt;const distance=dt*12;
 // Substeps keep thin reflector faces solid even after a slow frame.
 for(let n=0,steps=Math.ceil(distance/.12);n<steps&&shot;n++){
   p.x+=p.dx*distance/steps;p.y+=p.dy*distance/steps;
   const x=Math.floor(p.x),y=Math.floor(p.y),t=tile(s.area,x,y),key=x+','+y;
   if((t==='A'||t==='M')&&key!==p.last){
     const sign=t==='A'||s.mirror?-1:1;
     [p.dx,p.dy]=[sign*p.dy,sign*p.dx];p.x=x+.5;p.y=y+.5;p.last=key;notes([t==='A'?700:920],0,.1);
   }else if(t==='W'&&!s.drained&&s.leaves){change('drained');held=[];
     const surface={...s,area:'valley'};
     panorama={time:0,before:paintGround({...surface,drained:false}),after:paintGround(surface)};
     $('region').textContent='골짜기 동남쪽 · 물이 빠지는 석실';
     say('수문이 올라가고 물속에 있던 석실 문이 드러납니다.');shot=null;}
   else if(t==='F'&&!s.fallen){change('fallen');say('꽃이 열리고 샘 위로 돌길이 떠올랐어요.');shot=null;}
   else if('#hHmGW'.includes(t)||p.life<=0)shot=null;
 }
 p.trail.push([p.x,p.y]);if(p.trail.length>6)p.trail.shift();
}
function move(dir){
 look=dir;if(dir==='left')face=1;if(dir==='right')face=-1;
 const [dx,dy]=dirs[dir],x=s.x+dx,y=s.y+dy;
 if(!canStep(s,s.x,s.y,x,y)){delay=.08;return;}
 let pushed;
 if(s.area==='pump'&&x===s.seed.x&&y===s.seed.y){
   const nx=x+dx,ny=y+dy;
   if(s.leaves||!open(s,nx,ny)||'DE'.includes(tile(s.area,nx,ny))){delay=.12;return;}
   pushed=s.seed;s.seed={x:nx,y:ny};
   if(tile(s.area,nx,ny)==='P'){change('leaves');say('씨앗이 홈에 맞자 물 위로 잎다리가 펼쳐져요.');}
 }
 step={x:s.x,y:s.y,pushed,t:0};s.x=x;s.y=y;save();
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
function press(dir){if(panorama)return;held=held.filter(d=>d!==dir);held.push(dir);if(!step&&!delay&&flash<=.16)move(dir);}
function release(dir){held=held.filter(d=>d!==dir);}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||help.open)return;
 if(e.key.toLowerCase()==='m'){e.preventDefault();if(!e.repeat){if(map.open)map.close();else showMap();}return;}
 if(map.open)return;
 if(keys[e.key]){e.preventDefault();if(!e.repeat)press(keys[e.key]);}
 else if(e.key.toLowerCase()==='e'){e.preventDefault();if(!e.repeat)use();}
 else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)shoot();}
});
window.addEventListener('keyup',e=>release(keys[e.key]));
window.addEventListener('blur',()=>held=[]);
for(const b of document.querySelectorAll('[data-dir]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.dir);};
 b.onlostpointercapture=()=>release(b.dataset.dir);
}
$('use').onclick=use;$('fire').onclick=shoot;
$('guide').onclick=()=>{held=[];$('rewind').hidden=s.area!=='pump'||s.leaves;help.showModal();};
$('rewind').onclick=()=>{s.seed={...seedStart};Object.assign(s,find('pump','D'));step=null;save();help.close();say('씨앗이 입구 쪽으로 돌아왔어요.');};
$('close').onclick=()=>help.close();help.onclose=map.onclose=()=>field.focus({preventScroll:true});
function showMap(){
 held=[];const room=rooms[s.area],chart=$('chart'),c=chart.getContext('2d');
 chart.width=room.width*8;chart.height=room.height*8;
 for(let y=0;y<room.height;y++)for(let x=0;x<room.width;x++){
   const t=tile(s.area,x,y);
   c.fillStyle=t==='#'?'#536c54':flooded(s,x,y)||'~'.includes(t)||('BJzV'.includes(t)&&!open(s,x,y))?'#648f99':t===':'?'#ddbd83':'#c1c392';
   c.fillRect(x*8,y*8,8,8);
   if('GEDCSTWPMFK'.includes(t)||t==='Q'&&s.pearl){c.fillStyle='#805f44';c.fillRect(x*8+2,y*8+2,4,4);}
 }
 const labels=s.area==='valley'?
   [['방앗간',11,4],['종각',20,8],['돌문',27,15],['옛 나루',12,10]]:
   s.area==='pump'?[['돌 홈',4,3],['물레 축',16,2]]:[['수정판',9,4],['샘',14,6]];
 c.font='7px sans-serif';c.textAlign='center';
 for(const [text,x,y] of labels){
   const width=Math.ceil(c.measureText(text).width)+4;
   c.fillStyle='#3e4a3c';c.fillRect(x*8+4-width/2,y*8-9,width,9);
   c.fillStyle='#f2e6bb';c.fillText(text,x*8+4,y*8-2);
 }
 c.fillStyle='#593d32';c.fillRect(s.x*8,s.y*8,8,8);c.fillStyle='#ffdf73';c.fillRect(s.x*8+1,s.y*8+1,6,6);
 $('mapTitle').textContent=room.name;map.showModal();
}
$('mapButton').onclick=showMap;$('mapClose').onclick=()=>map.close();
function finishPanorama(){panorama=null;held=[];refresh();say('물레 뒤에서 바람이 불어와요. 동쪽 통풍구가 열렸어요.');}
function update(dt){
 if(panorama){panorama.time+=dt;if(panorama.time>2.15)finishPanorama();return;}
 time+=dt;cooldown=Math.max(0,cooldown-dt);flash=Math.max(0,flash-dt);delay=Math.max(0,delay-dt);
 if(msgTime>0){msgTime-=dt;if(msgTime<=0)$('line').textContent=hint();}
 if(step){step.t+=dt;if(step.t>=.115)step=null;}
 if(!step&&held.length&&!delay&&flash<=.16)move(held.at(-1));fly(dt);
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function render(){
 if(panorama){
   ctx.setTransform(field.width/W,0,0,field.height/H,0,0);ctx.imageSmoothingEnabled=false;
   const camX=panorama.after.width-W,camY=panorama.after.height-H;
   ctx.drawImage(panorama.before,-camX,-camY);ctx.globalAlpha=clamp((panorama.time-.4)/.75,0,1);
   ctx.drawImage(panorama.after,-camX,-camY);ctx.globalAlpha=1;$('verb').textContent='돌아가기';return;
 }
 const ch=pointOfInterest(),verb=ch==='S'||ch==='T'?(s.tiny?'커지기':'작아지기'):verbs[ch]||'조사';
 if($('verb').textContent!==verb)$('verb').textContent=verb;
 ctx.setTransform(field.width/W,0,0,field.height/H,0,0);ctx.imageSmoothingEnabled=false;
 const k=step?Math.min(1,step.t/.115):1,mix=(a,b)=>a+(b-a)*k;
 const x=mix(step?.x??s.x,s.x)*T+12,y=mix(step?.y??s.y,s.y)*T+15;
 const cx=ground.width<W?(ground.width-W)/2:clamp(x-W/2+(W<fullWidth?10:0),0,ground.width-W);
 const cy=ground.height<H?(ground.height-H)/2:clamp(y-H/2,0,ground.height-H);
 ctx.fillStyle='#273b38';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(-Math.round(cx),-Math.round(cy));ctx.drawImage(ground,0,0);
 waterMotion(ctx,s,time,cx,cy);
 if(s.area==='valley')wheel(ctx,time,s.drained);
 if(s.area==='pump'){const p=step?.pushed??s.seed;paintSeed(ctx,mix(p.x,s.seed.x)*T+12,mix(p.y,s.seed.y)*T+14);}
 if(s.area==='vault'&&!s.carrying&&!s.done){const f=find('vault',s.fallen?'K':'F');paintDrop(ctx,f.x*T+12,f.y*T+(s.fallen?14:4)+Math.sin(time*3));}
 const hop=step&&tile(s.area,step.x,step.y)==='v'?Math.sin(k*Math.PI)*5:0;
 const scale=s.area==='valley'&&s.tiny?.155:.26;
 ctx.fillStyle='#31403166';ctx.beginPath();ctx.ellipse(x,y+1,scale*29,scale*10,0,0,Math.PI*2);ctx.fill();
 const name=cooldown>.08&&art.shoot?'shoot':step&&art.walk?'walk':'idle',clip=BUTTER_ORIGINAL.clips[name];
 const f=Math.min(clip.frames-1,Math.floor((name==='shoot'?(.34-cooldown)/.26:time%clip.duration/clip.duration)*clip.frames));
 ctx.save();ctx.translate(x,y-hop);ctx.scale(face*scale,scale);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(art[name])ctx.drawImage(art[name],f%clip.columns*clip.width,Math.floor(f/clip.columns)*clip.height,clip.width,clip.height,-clip.origin[0],-clip.origin[1],clip.width,clip.height);
 else if(poster.complete&&poster.naturalWidth)ctx.drawImage(poster,-74,-141);
 ctx.restore();
 if(shot){ctx.fillStyle='#ebce8c';for(const [a,b] of shot.trail)ctx.fillRect(a*T-1,b*T-1,2,2);ctx.fillStyle='#fff5bf';ctx.fillRect(shot.x*T-2,shot.y*T-2,4,4);}
 ctx.restore();
 if(flash>0){ctx.fillStyle='rgba(237,224,172,'+Math.min(.72,flash*2)+')';ctx.fillRect(0,0,W,H);}
}
function resize(){
 const compact=field.clientWidth<500;
 W=compact?360:fullWidth;H=compact?264:fullHeight;
 field.style.aspectRatio=W+'/'+H;
 const pixels=Math.round(field.clientWidth*devicePixelRatio),height=Math.round(pixels*H/W);
 if(field.width!==pixels||field.height!==height){field.width=pixels;field.height=height;}
 render();
}
refresh();resize();new ResizeObserver(resize).observe(field);
let previous=performance.now();
function loop(now){const dt=Math.min(.05,(now-previous)/1000);previous=now;if(!help.open&&!map.open){update(dt);render();}requestAnimationFrame(loop);}
requestAnimationFrame(loop);
