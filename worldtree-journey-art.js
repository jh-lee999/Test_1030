import {WIDTH,HEIGHT,DIRECTIONS,same} from './worldtree-world.js?v=relic23';
import {loadButter,drawButter,drawStaffButter,drawResident} from './worldtree-sprites.js?v=relic23';
import {towards} from './worldtree-facing.js?v=turn11';
import {position,gateOpen,exitLocked,has,DOOR_SECONDS} from './worldtree-journey.js?v=relic23';
import {SCENES,ATLAS,CONNECTIONS,TREASURES} from './worldtree-journey-world.js?v=relic23';

import {mineFloor,mineUnderlay,machineProp} from './worldtree-mine-art.js?v=relic23';
import {cartPosition} from './worldtree-mine.js?v=relic23';
const T=32,TAU=2*Math.PI,clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const colors={witch:['#625960','#ae9790','#cab5a2','#806c6c'],hub:['#637968','#b7bc94','#d6caa3','#909c7d'],works:['#546268','#a3aaa0','#c3bd9f','#798983'],dig:['#454755','#8c8d91','#b0a99e','#656772']};
const indices={stone:30,sign:16,hoist:26,doorway:41};
const emptyPoses=[3,4,2];
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function sprite(c,art,id,x,y,size){
 const i=indices[id],src=art.objects,side=src.naturalWidth/4;
 c.drawImage(src,i%4*side,Math.floor(i/4)*side,side,side,Math.round(x-size/2),Math.round(y-size),size,size);
}
function sling(c,x,y,size,flip=1){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size/16*flip,size/16);
 for(const [l,t,w,h,ink] of [[-2,-8,4,8,'#604742'],[-1,-7,2,6,'#bd875e'],[-4,-12,3,6,'#725145'],[2,-13,3,7,'#725145'],[-4,-12,2,3,'#d6a376'],[3,-13,2,4,'#d6a376'],[-4,-13,8,1,'#59464d'],[-1,-13,3,2,'#a77e81']])rect(c,l,t,w,h,ink);
 c.restore();
}
// Tight painted bounds keep long tools readable without distorting their proportions.
const bounds=[[11,4,33,57],[3,11,58,43],[5,3,52,58],[3,7,60,49],[3,6,59,53],[2,14,60,28]];
export function drawTreasure(c,art,id,x,base,extent){
 const i=TREASURES.findIndex(item=>item.id===id);if(i<0)return;
 const [l,t,w,h]=bounds[i],scale=extent/Math.max(w,h),width=Math.round(w*scale),height=Math.round(h*scale);
 c.drawImage(art.treasures,64*i+l,t,w,h,Math.round(x-width/2),Math.round(base),width,height);
}
export async function assets(){
 const load=async path=>{const img=new Image();img.src=new URL('./assets/'+path,import.meta.url);await img.decode();return img;};
 const [butter,treasures,cast,objects,uros]=await Promise.all([loadButter(),load('worldtree-elias/treasures.png?v=relic23'),load('worldtree-plush/cast-turns.webp'),load('worldtree-elias/field-objects.webp'),load('worldtree-plush/foe-turns.webp')]);
 const staff=document.createElement('canvas');staff.width=30;staff.height=54;
 const c=staff.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(treasures,...bounds[0],0,0,30,54);
 return {butter,staff,staffGripX:20,treasures,cast,objects,uros};
}
function treasureAt(c,art,id,x,feet,extent){
 const i=TREASURES.findIndex(v=>v.id===id);if(i<0)return;
 const [, ,w,h]=bounds[i];drawTreasure(c,art,id,x,feet-Math.round(extent*h/Math.max(w,h)),extent);
}
export function icon(canvas,art,id){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
 if(id==='sling'){sling(c,w/2,h-2,h-1);return;}
 const i=TREASURES.findIndex(v=>v.id===id);if(i<0)return;
 const [, ,sw,sh]=bounds[i],size=Math.min(w,h)-4;
 drawTreasure(c,art,id,w/2,(h-size*sh/Math.max(sw,sh))/2,size);
}
function backdrop(map){
 const cv=document.createElement('canvas');cv.width=WIDTH*T;cv.height=HEIGHT*T;
 const c=cv.getContext('2d'),[wall,floor,light,seam]=colors[map.region];c.fillStyle=wall;c.fillRect(0,0,cv.width,cv.height);
 if(map.region==='dig'){mineFloor(c,map);return cv;}
 const open=(x,y)=>map.tiles[y]?.[x]==='.';
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const px=x*T,py=y*T;
  if(!open(x,y))continue;
  rect(c,px,py,T,T,floor);
  if(map.region==='dig'){
   rect(c,px,py+T-1,T,1,seam);rect(c,px+((y%2)*15),py,1,T,seam);
   if((x+3*y)%7===0)rect(c,px+7,py+8,5,1,light);
  }else if((x*3+y*5)%4===0){rect(c,px+9,py+16,4,2,light);rect(c,px+15,py+14,2,1,seam);}
  if(!open(x,y-1)){rect(c,px,py,T,7,seam);rect(c,px,py,T,2,light);rect(c,px+2,py+7,25,2,'#3d374224');}
  if(!open(x-1,y))rect(c,px,py,2,T,seam);
  if(!open(x+1,y))rect(c,px+30,py,2,T,seam);
  if(!open(x,y+1))rect(c,px,py+30,T,2,light);
 }
 return cv;
}
function door(c,p,locked){
 const x=p.x*T,y=p.y*T;
 rect(c,x+2,y+2,28,28,'#4e5159');
 for(let j=0;j<4;j++){rect(c,x+4,y+4+j*6,24,3,locked?'#787680':'#b7ab92');}
 if(locked){rect(c,x+2,y+12,28,5,'#776865');rect(c,x+13,y+11,6,7,'#d99c6b');}
 else arrow(c,x+16,y+16,p.face,'#ffdc91');
}
function arrow(c,x,y,face,color){
 const rot={right:0,down:1,left:2,up:3}[face];
 c.save();c.translate(x,y);c.rotate(rot*Math.PI/2);rect(c,-4,-1,7,2,color);rect(c,2,-3,2,6,color);rect(c,4,-2,2,4,color);c.restore();
}
function mechanism(c,s,map){
 const g=map.gate;if(!g)return;
 const p=g.plate,x=g.p.x*T,y=g.p.y*T,open=gateOpen(s),latched=s.latches.has(g.id),active=latched||open;
 const hue=latched?'#a8d8b8':active?'#ffe1a0':'#c2a16d';
 for(let i=0;i<=4;i++){
  const tx=(p.x+g.dx*i+.5)*T,ty=(p.y+g.dy*i+.5)*T;
  rect(c,tx-(g.dx?14:1),ty-(g.dy?14:1),g.dx?28:2,g.dy?28:2,s.flashUntil>s.clock?'#f6ceb4':'#776f6c');
  if(i>0&&i<4)arrow(c,tx,ty,g.dx?'right':'up',active?'#f7dea5':'#aaa393');
 }
 rect(c,p.x*T+3,p.y*T+4,26,24,'#635c5b');rect(c,p.x*T+5,p.y*T+5,22,20,hue);rect(c,p.x*T+7,p.y*T+7,18,16,'#90775a');
 arrow(c,p.x*T+16,p.y*T+15,g.dx?'right':'up','#fff0c7');
 c.save();c.translate(x+16,y+16);if(g.dx)c.rotate(Math.PI/2);
 for(const side of [-1,1]){rect(c,side*14-2,-10,5,22,'#554d52');rect(c,side*14-1,-11,3,4,hue);}
 const onPlate=!s.motion&&same(s.p,p),fraction=latched||open&&onPlate?1:open?clamp((s.doorUntil-s.clock)/DOOR_SECONDS,0,1):0;
 const teeth=Math.round((1-fraction)*14);
 rect(c,-16,-13,32,5,'#4c4b4b');rect(c,-15,-13,30,2,'#9d8168');
 if(teeth){
  rect(c,-13,-9,26,Math.min(3,teeth),'#64636a');
  for(let i=-12;i<=12;i+=6){rect(c,i,-7,3,teeth,'#504f58');rect(c,i,-7,1,Math.max(1,teeth-2),'#d4c7b0');}
 }
 for(let i=0;i<3;i++)rect(c,-10+i*8,-12,4,2,fraction>(i+.4)/3?latched?'#b0d1aa':'#ffdc91':'#69615c');
 c.restore();
}
function object(c,s,art,o){
 const x=o.x*T+16,y=o.y*T+27;
 if(machineProp(c,s,o))return;
 if(o.kind==='erpin'){
  drawResident(c,art.cast,0,x,y,44,{face:towards(s.p.x-o.x,s.p.y-o.y,'down'),pose:s.clock%4>3?1:0});return;
 }
 if(o.kind==='mistletoe'){
  sprite(c,art,'stone',x,y,31);
  if(!has(s,'staff'))treasureAt(c,art,'staff',x,y,37);
 }else if(o.kind==='rubble'){sprite(c,art,'doorway',x,y,38);sprite(c,art,'stone',x-5,y,30);sprite(c,art,'stone',x+8,y+1,23);}
 else if(o.kind==='hoist'||o.kind==='sign')sprite(c,art,o.kind,x,y,35);
 else if(o.kind==='palace'||o.kind==='chapel'){sprite(c,art,'doorway',x,y,41);rect(c,x-6,y-33,12,4,o.kind==='palace'?'#d59b8d':'#a4d1bd');}
 else sprite(c,art,'sign',x,y,27);
}
function butter(c,s,art,p){
 const x=(p.x+.5)*T,y=(p.y+.88)*T-(s.leap?Math.sin(Math.PI*Math.min(1,Math.abs(p.x-s.leap.x)/4))*13:0),shooting=s.clock-s.shotAt<.22,casting=s.clock-s.castAt<.23;
 const dh=s.motion?.dash,side=s.face==='right'||s.face==='up'?1:-1;
 if(dh){const [dx,dy]=DIRECTIONS[s.face];for(let i=1;i<=3;i++)rect(c,x-dx*i*6-3,y-dy*i*6-4,6-i,2,'#d2e1d3');}
 rect(c,x-8,y-2,16,3,'#55505a49');
 const options={size:46,moving:!!s.motion,attack:shooting ? .22-(s.clock-s.shotAt) : casting ? .23-(s.clock-s.castAt) : 0,attackFrames:emptyPoses};
 if(!shooting&&s.equipped==='staff'){drawStaffButter(c,art,x,y,s.face,s.clock,options);return;}
 const handheld=()=>{
  const hx=x+side*11,hy=y-6+(s.motion?Math.round(Math.sin(s.clock*25)):0);
  if(s.equipped==='bow'&&!shooting){
   c.save();c.translate(hx,hy+2);if(s.face==='right')c.scale(-1,1);treasureAt(c,art,'bow',0,0,23);c.restore();
  }else sling(c,hx,hy+2,18,side);
 };
 if(s.face==='up')handheld();
 drawButter(c,art.butter,x,y,s.face,s.clock,options);
 if(s.face!=='up')handheld();
}
export function renderer(canvas,art){
 const c=canvas.getContext('2d'),cache=new Map();
 return s=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const m=SCENES[s.scene];if(!cache.has(m))cache.set(m,backdrop(m));
  const p=position(s),tile=Math.max(w/WIDTH,h/HEIGHT,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
  const viewW=w/tile,viewH=h/tile;
  let cx=p.x+.5,cy=p.y+.45-(s.scene==='entry'&&p.y>=8?1.5:.8);
  if(s.scene==='cache'&&(s.cart||s.cartRest&&s.clock-s.cartRest.time<.5)){
   const cart=s.cart?cartPosition(s):s.cartRest.p;
   const u=s.cart?Math.min(1,(s.clock-s.cart.start)*2):1-(s.clock-s.cartRest.time)*2;
   cx+=clamp((cart.x-p.x)*.4,-viewW*.19,viewW*.19)*u;
   cy+=clamp((cart.y-p.y)*.3,-viewH*.16,viewH*.16)*u;
  }
  const left=clamp(cx-viewW/2,0,Math.max(0,WIDTH-viewW)),top=clamp(cy-viewH/2,0,Math.max(0,HEIGHT-viewH));
  const scale=tile*dpr/T;c.setTransform(scale,0,0,scale,-Math.round(left*tile*dpr),-Math.round(top*tile*dpr));c.imageSmoothingEnabled=false;
  c.drawImage(cache.get(m),0,0);
  if(m.returnMark)arrow(c,(m.returnMark.x+.5)*T,(m.returnMark.y+.5)*T,'right','#ebcda0');
  for(const e of m.exits){
   const locked=exitLocked(s,e);
   if(e.trace&&locked){
    const x=e.x*T,y=e.y*T;rect(c,x+2,y+2,28,27,'#76777d');rect(c,x+4,y+3,24,2,'#a8a6a3');
    rect(c,x+17,y+7,2,8,'#585862');rect(c,x+14,y+14,4,2,'#585862');rect(c,x+13,y+15,2,6,'#585862');
   }else door(c,e,locked);
  }
  mineUnderlay(c,s,(ctx,id,x,y,size)=>treasureAt(ctx,art,id,x,y,size));
  mechanism(c,s,m);
  if(s.flashUntil>s.clock&&m.region!=='dig'){
   c.save();c.globalAlpha=.4+.22*Math.sin(s.clock*7);
   const marks=m.gate?[m.gate.plate,m.gate.p]:m.exits;
   for(const a of marks){const x=(a.x+.5)*T,y=(a.y+.5)*T;c.strokeStyle='#ffdeca';c.lineWidth=1.8;c.strokeRect(x-13,y-12,26,24);}
   c.restore();
  }
  const stack=m.props.map(o=>({y:o.y,paint:()=>object(c,s,art,o)}));stack.push({y:p.y,paint:()=>butter(c,s,art,p)});stack.sort((a,b)=>a.y-b.y);for(const actor of stack)actor.paint();
  for(const e of s.events){
   const age=s.clock-e.t;
   if(e.type==='shot'&&age<.26){const u=clamp(age/e.flight,0,1),x=(e.from.x+.5+(e.to.x-e.from.x)*u)*T,y=(e.from.y+.5+(e.to.y-e.from.y)*u)*T;
    if(u<1){rect(c,x-2,y-2,5,5,'#725b4d');rect(c,x-1,y-2,3,2,'#f2dba0');}
    else{const r=2+(age-e.flight)*40;rect(c,x-r,y,2,2,'#ffe1a7');rect(c,x+r,y-2,2,2,'#ffe1a7');}}
   if(e.type==='reveal'&&age<.7){c.save();c.globalAlpha=.7-age;c.strokeStyle='#f4cdcf';c.lineWidth=1.5;c.beginPath();c.ellipse((e.at.x+.5)*T,(e.at.y+.5)*T,9+age*40,6+age*26,0,0,TAU);c.stroke();c.restore();}
   if(e.type==='acquire'&&age<1.7){const x=(p.x+.5)*T,y=(p.y-.72)*T-5*Math.sin(Math.min(1,age/.32)*Math.PI/2);
    if(e.id==='bow'){treasureAt(c,art,'bow',x,y,31);c.save();c.globalAlpha=age<.48?.85:Math.max(0,1-(age-.48)*2);c.strokeStyle='#c96780';c.lineWidth=2;c.beginPath();c.ellipse(x,y-9,14+age*4,10,0,0,TAU);c.stroke();c.restore();}
    else treasureAt(c,art,'staff',x,y,30);}
  }
  c.setTransform(1,0,0,1,0,0);
 };
}
export function atlas(canvas,s){
 const c=canvas.getContext('2d'),nodes=new Map(ATLAS.map(([id,name,x,y])=>[id,{name,x:x+14,y:y+10}]));
 c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle='#f1e3bd';c.fillRect(0,0,canvas.width,canvas.height);
 const regions=new Set([...s.seen].map(id=>SCENES[id].region)),here=SCENES[s.scene].region;
 for(const [a,b,below] of CONNECTIONS){
  const u=nodes.get(a),v=nodes.get(b),past=regions.has(a)&&regions.has(b);
  const first=['witch','hub','works','dig'];const current=first.includes(a)&&first.includes(b);
  c.strokeStyle=past?'#558270':current?'#b28044':'#b2a387';c.lineWidth=current?2.5:1.3;c.setLineDash(below?[3,3]:[]);
  c.beginPath();c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.stroke();
 }
 c.setLineDash([]);c.textAlign='center';c.font='10px system-ui, sans-serif';
 for(const [id,n] of nodes){
  const ink=regions.has(id)?'#526d55':'#82745e';rect(c,n.x-2,n.y-2,5,5,id===here?'#ce754a':ink);
  const w=c.measureText(n.name).width;rect(c,n.x-w/2-1,n.y+4,Math.ceil(w+2),12,'#f1e3bd');c.fillStyle=ink;c.fillText(n.name,n.x,n.y+13);
 }
}
export function prologueArt(canvas,art,part){
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;const w=canvas.width,h=canvas.height;
 rect(c,0,0,w,h,'#393342');rect(c,0,h-24,w,24,'#584952');
 for(const left of [8,98,193]){rect(c,left,14,53,43,'#55474a');for(let i=0;i<6;i++){rect(c,left+4+i*8,20+i%3*2,5,28-i%3*2,i%2?'#856467':'#716675');}rect(c,left,47,53,3,'#9e7766');}
 const size=art.uros.naturalWidth/12;
 if(part<2)c.drawImage(art.uros,0,6*4*size,size,size,92,0,74,74);
 for(let i=0;i<(part===1?13:4);i++){const x=(i*53+14)%w,y=h-12-(i%4)*3;rect(c,x,y-7,5,12,'#bd745d');rect(c,x+2,y-11,3,10,'#e3a276');}
 if(part===2){rect(c,106,13,45,59,'#282935');c.drawImage(art.staff,123,19,18,42);}
}
