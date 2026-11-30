import { BUTTER_ORIGINAL } from './assets/butter-original36/atlas.js';

const canvas = document.querySelector('#room');
const ctx = canvas.getContext('2d');
const tools = document.querySelector('#tools');
const status = document.querySelector('#status');
const editButton = document.querySelector('#edit');
const pauseButton = document.querySelector('#pause');
const cols = 9, rows = 4, cellW = 30, cellH = 23;
const key = 'butter-little-room-v1';
const names = {plant:'화분', pillow:'방석', ball:'공', snack:'간식 접시'};
const phrases = {plant:'꽃향기를 맡고 있어요.', pillow:'방석 곁에서 졸고 있어요.', ball:'공을 톡톡 굴려요.', snack:'간식을 오물오물 먹어요.'};
const defaults = [{type:'plant',cell:2},{type:'pillow',cell:15},{type:'ball',cell:28},{type:'snack',cell:22}];
const valid = n => Number.isInteger(n) && n >= 0 && n < cols * rows;
function restore() {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(list) && list.every(o => o && Object.hasOwn(names,o.type) && valid(o.cell)) && new Set(list.map(o=>o.cell)).size===list.length) return list;
  } catch {}
  return defaults.map(o=>({...o}));
}
let objects = restore(), editing = false, paused = false, mode = 'plant', picked = null, cursor = 0;
let position = 13, route = [], target = null, lastTarget = null, phase = 'idle', elapsed = 0, duration = 1, clock = 0;
function point(n) { return {x:40+(n%cols)*cellW,y:111+Math.floor(n/cols)*cellH}; }
if(objects.some(o=>o.cell===position)){
  position=Array.from({length:cols*rows},(_,n)=>n).find(n=>!objects.some(o=>o.cell===n)) ?? position;
}
let actor = point(position);
let facing = 1; // The original artwork faces left.
let layoutChanged = false;
function lookTowards(dx){
  if(Math.abs(dx)>.01)facing=dx>0?-1:1;
}
const sprites = {};
for (const name of ['idle','walk']) {
  const img = new Image(); img.src = BUTTER_ORIGINAL.clips[name].image;
  img.decode().then(()=>{sprites[name]=img;draw();}).catch(()=>{});
}
const poster = new Image(); poster.src='./assets/butter-original36/poster.png';
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function background() {
  const surface=document.createElement('canvas'); surface.width=320;surface.height=216;
  const c=surface.getContext('2d'), r=(x,y,w,h,color)=>rect(c,x,y,w,h,color);
  r(0,0,320,216,'#32313c');r(12,16,296,187,'#20232d');
  r(9,10,298,187,'#554754');r(13,14,290,82,'#d8bf9e');
  for(let x=16;x<302;x+=12){r(x,15,2,78,'#e4ceb0');for(let y=22;y<91;y+=14)r(x+6,y,2,2,'#bda88e');}
  r(13,89,290,9,'#876854');r(13,90,290,2,'#b68e67');
  r(13,98,290,96,'#b08869');
  for(let j=0;j<8;j++){
    const y=98+j*12;r(13,y,290,1,'#926e59');r(14,y+1,288,1,'#c6a17c');
    for(let x=27+j%3*24;x<302;x+=79){r(x,y,1,12,'#96705b');r(x+7,y+7,11,1,'#ba9370');}
  }
  // Woven rug, with a stepped two-colour selvage.
  r(85,122,148,52,'#876954');r(84,120,148,51,'#708887');r(87,123,142,45,'#a3aca0');
  r(90,126,136,39,'#819795');
  for(let x=85;x<232;x+=5){r(x,118,2,3,'#cfbf9e');r(x,171,2,3,'#cfbf9e');}
  for(let x=94;x<225;x+=10){r(x,129,3,1,'#d2ccae');r(x,161,3,1,'#d2ccae');}
  // Recessed sash window, folded linen curtains and evening rooftops.
  r(112,21,93,54,'#a88a75');r(110,19,93,54,'#665654');r(114,23,85,45,'#8ba6b3');
  r(114,42,85,26,'#ebbca6');r(166,30,9,9,'#f7dfaf');
  for(let i=0;i<8;i++){const x=114+i*11,y=52-(i*7%12);r(x,y,10,68-y,'#818796');r(x+2,y-2,6,2,'#818796');r(x+3,y+4,2,3,'#ebd2a0');}
  r(155,22,3,47,'#776659');r(114,48,85,2,'#776659');r(106,69,101,5,'#956e54');r(107,69,99,1,'#e3b98d');
  for(const x of [108,188]){r(x,19,16,12,'#eeddbc');r(x+2,31,12,12,'#e4c8a4');r(x+4,43,8,5,'#99786a');r(x+3,48,10,17,'#ecd4b3');r(x+6,21,2,19,'#d2b697');}
  // Bookcase and framed print.
  r(25,37,55,55,'#624f4b');r(28,40,49,48,'#90725c');
  for(let j=0;j<2;j++){let x=31;for(let i=0;i<6;i++){const h=8+(i*7+j*3)%11;r(x,61+j*23-h,4,h,['#829798','#cc937b','#d3b781','#86889d'][i%4]);r(x,58+j*23,4,1,'#e1c7a3');x+=7;}r(26,61+j*23,53,3,'#bf9974');}
  r(244,32,23,26,'#755c51');r(246,34,19,22,'#e3cf9f');r(250,43,11,9,'#90a08a');r(253,39,5,5,'#dba579');
  return surface;
}
const roomArt=background();
function item(c,type,x,y,t=0,active=false){
  const r=(dx,dy,w,h,color)=>rect(c,x+dx,y+dy,w,h,color);
  if(type==='plant'){
    r(-6,-8,12,4,'#a16650');r(-5,-4,10,5,'#bc7959');r(-3,-3,2,3,'#dda07a');
    const sway=active?Math.round(Math.sin(t*3)):0;
    x+=sway;r(0,-18,2,10,'#56735d');r(-6,-16,6,4,'#738d64');r(2,-19,6,4,'#829768');r(-2,-22,5,5,'#db9890');r(0,-20,2,2,'#f1d58d');
  }else if(type==='pillow'){
    r(-12,-4,24,6,'#966f77');r(-10,-7,20,8,'#cb9396');r(-8,-8,16,2,'#e0adab');r(-7,-3,14,1,'#bf858c');
  }else if(type==='ball'){
    const dx=active?Math.round(4*Math.sin(t*4)):0;
    r(dx-4,-9,8,10,'#60797b');r(dx-6,-7,12,6,'#719c98');r(dx-4,-7,8,3,'#ecd598');r(dx-2,-9,4,2,'#f3deb2');
  }else{
    r(-10,-4,20,4,'#8b8990');r(-9,-5,18,4,'#e5d5bc');r(-5,-8,6,5,'#a76b49');r(-4,-9,4,3,'#dfaa66');if(!active||Math.sin(t*3)>0)r(2,-7,5,4,'#c9915d');
    else {r(3,-5,2,2,'#c9915d');r(7,-4,1,1,'#ac7853');}
  }
}
function neighbours(n){
  return [n-cols,n+cols,...(n%cols?[n-1]:[]),...(n%cols<cols-1?[n+1]:[])].filter(valid);
}
function choose(){
  const blocked=new Set(objects.map(o=>o.cell)), parent=new Map([[position,null]]), queue=[position];
  for(const n of queue)for(const next of neighbours(n))if(!blocked.has(next)&&!parent.has(next)){parent.set(next,n);queue.push(next);}
  const options=objects.filter(o=>neighbours(o.cell).some(n=>parent.has(n)));
  const alternatives=options.filter(o=>o!==lastTarget);
  const pool=alternatives.length?alternatives:options;
  target=pool[Math.floor(Math.random()*pool.length)]||null;
  const destinations=target?neighbours(target.cell).filter(n=>parent.has(n)):queue;
  let end=destinations[Math.floor(Math.random()*destinations.length)];
  route=[];while(end!==position){route.unshift(end);end=parent.get(end);}
  phase='walk';elapsed=0;
}
function tick(dt){
  clock+=dt;elapsed+=dt;
  if(phase==='walk'){
    if(route.length){
      const p=point(route[0]),dx=p.x-actor.x,dy=p.y-actor.y,d=Math.hypot(dx,dy),step=dt*29;
      lookTowards(dx);
      if(d<=step){actor=p;position=route.shift();}
      else {actor.x+=dx/d*step;actor.y+=dy/d*step;}return;
    }
    if(target)lookTowards(point(target.cell).x-actor.x);
    phase='rest';elapsed=0;duration=target?4+Math.random()*3:2;lastTarget=target;
  }else if(elapsed>=duration)choose();
}
function message(){
  const text=editing?(mode==='move'?(picked===null?'옮길 물건을 골라 주세요.':'옮겨 놓을 빈칸을 골라 주세요.'):mode==='remove'?'치울 물건을 골라 주세요.':names[mode]+' 놓기 · 빈칸을 골라 주세요.'):paused?'잠시 쉬는 중':phase==='rest'&&target?phrases[target.type]:phase==='walk'?'방 안을 거닐어요.':'버터가 방을 둘러봐요.';
  if(status.textContent!==text)status.textContent=text;
}
function drawActor(){
  const name=phase==='walk'&&route.length?'walk':'idle',clip=BUTTER_ORIGINAL.clips[name],img=sprites[name];
  let x=actor.x, y=actor.y;
  if(phase==='rest'&&target){
    const p=point(target.cell);
    const approach=Math.min(1,elapsed/.4,Math.max(0,duration-elapsed)/.4);
    const reach=target.type==='pillow'?.84:.58;
    x+=(p.x-x)*approach*reach;
    y+=(p.y-y)*approach*reach;
  }
  rect(ctx,x-8,y-1,16,3,'#897263');
  const scale=.35, frame=Math.floor(clock/clip.duration*clip.frames)%clip.frames;
  const fallback=BUTTER_ORIGINAL.clips.idle;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(facing,1);
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  if(img)ctx.drawImage(img,(frame%clip.columns)*clip.width,Math.floor(frame/clip.columns)*clip.height,clip.width,clip.height,-clip.origin[0]*scale,-clip.origin[1]*scale,clip.width*scale,clip.height*scale);
  else if(poster.complete&&poster.naturalWidth)ctx.drawImage(poster,-fallback.origin[0]*scale,-fallback.origin[1]*scale,fallback.width*scale,fallback.height*scale);
  ctx.restore();
  if(phase==='rest'&&target){
    const glyph={pillow:'z',plant:'♪',snack:'♥',ball:'♪'}[target.type];
    ctx.fillStyle='#fff0d0';ctx.fillRect(x+11,y-54,12,11);ctx.fillRect(x+12,y-44,3,3);
    ctx.font='9px monospace';ctx.fillStyle='#805361';ctx.fillText(glyph,x+14,y-45);
  }
}
function draw(){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(roomArt,0,0);
  if(editing)for(let n=0;n<cols*rows;n++){const p=point(n);ctx.strokeStyle=n===cursor?'#fff2ce':'#ffe4be55';ctx.strokeRect(p.x-cellW/2+.5,p.y-cellH/2+.5,cellW-1,cellH-1);}
  const figures=objects.map(o=>({o,p:point(o.cell)}));figures.push({p:actor});
  figures.sort((a,b)=>a.p.y-b.p.y);
  for(const {o,p} of figures)if(o)item(ctx,o.type,p.x,p.y,clock,phase==='rest'&&o===target);else drawActor();
  message();
}
function setMode(value){
  mode=value;picked=null;
  for(const b of tools.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  draw();
}
for(const [value,label] of Object.entries({...names,move:'옮기기',remove:'치우기'})){
  const b=document.createElement('button');b.dataset.mode=value;
  if(names[value]){const icon=document.createElement('canvas');icon.width=26;icon.height=26;item(icon.getContext('2d'),value,13,24);b.append(icon);}
  b.append(label);b.onclick=()=>setMode(value);tools.append(b);
}
editButton.onclick=()=>{
  editing=!editing;tools.hidden=!editing;editButton.setAttribute('aria-expanded',String(editing));editButton.textContent=editing?'배치 완료':'가구 배치';
  if(editing){layoutChanged=false;cursor=position;}
  else if(layoutChanged){
    target=null;elapsed=0;duration=.3;
    const home=point(position);
    route=actor.x!==home.x||actor.y!==home.y?[position]:[];
    phase=route.length?'walk':'idle';
  }
  setMode('plant');
};
pauseButton.onclick=()=>{paused=!paused;pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.textContent=paused?'다시 보기':'잠시 멈춤';draw();};
function place(n){
  const existing=objects.find(o=>o.cell===n);
  if(mode==='remove'){if(!existing)return;objects=objects.filter(o=>o!==existing);}
  else if(mode==='move'&&picked===null){if(existing)picked=existing;draw();return;}
  else {if(existing||n===position||(phase==='walk'&&route[0]===n)){status.textContent='이미 사용 중인 칸이에요.';return;}
    if(mode==='move'){picked.cell=n;picked=null;}else objects.push({type:mode,cell:n});}
  layoutChanged=true;
  try{localStorage.setItem(key,JSON.stringify(objects));}catch{draw();status.textContent='이 브라우저에서는 배치를 저장할 수 없어요.';return;}
  draw();
}
canvas.onpointerdown=e=>{
  if(!editing)return;
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*320/b.width,y=(e.clientY-b.top)*216/b.height;
  const col=Math.floor((x-25)/cellW),row=Math.floor((y-99.5)/cellH);
  if(col>=0&&col<cols&&row>=0&&row<rows){cursor=row*cols+col;place(cursor);}
};
canvas.onkeydown=e=>{
  if(!editing)return;
  const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols};
  if(e.key==='Escape'){if(picked){picked=null;draw();}else editButton.click();return;}
  if(e.key in moves){e.preventDefault();const next=cursor+moves[e.key];if(neighbours(cursor).includes(next))cursor=next;draw();}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();place(cursor);}
};
let previous=0;
function loop(time){
  if(time-previous>=1000/24){
    if(!editing&&!paused)tick(Math.min((time-previous)/1000,.12));
    if(!editing&&!paused||!previous)draw();previous=time;
  }
  requestAnimationFrame(loop);
}
function resizeRoom(){
  const width=Math.max(1,Math.round(canvas.clientWidth*window.devicePixelRatio));
  const height=Math.max(1,Math.round(width*216/320));
  if(canvas.width!==width||canvas.height!==height){
    canvas.width=width;
    canvas.height=height;
  }
  ctx.setTransform(width/320,0,0,height/216,0,0);
  draw();
}
new ResizeObserver(resizeRoom).observe(canvas);
window.addEventListener('resize',resizeRoom);
resizeRoom();requestAnimationFrame(loop);
