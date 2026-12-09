import {OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {FIELD_SIZE,MONSTER_SCALE} from './worldtree-monster-style.js?v=actors183';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';
import {packTell,packBody} from './worldtree-highpass-art.js?v=support240';
import {patrolTell,patrolBody} from './worldtree-patrol-art.js?v=support240';
import {lakePiece,lakeDepth,lakeBeyond,lakeBotanics,school,wetArch,lakeLock,lakeChannel} from './worldtree-lakeside-art.js?v=support240';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {roadRuns,inRoadMouth} from './worldtree-passages.js?v=secrets194b';
import {craft,banks,bankRim,localDetails,refugeHouse} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {FORD,SLUICES,LAKE_CHANNEL} from './worldtree-journey-world.js?v=support240';
import {fordGap,freeWater,sluiceLift,weightPosition,weightApproach} from './worldtree-river.js?v=support240';
import {rootedScenery,sceneryVariant,twinkle} from './worldtree-journey-scenery.js?v=suspension231';
import {foePosition} from './worldtree-journey-combat.js?v=support240';
import {drawMonsterFrame} from './worldtree-monster-frame.js?v=ground205';
import {facingColumn} from './worldtree-facing.js?v=turn11';
import {stoneArmoured} from './worldtree-sluice.js?v=sluice82';
import {foeHitAlpha,foeHitRecoil} from './worldtree-foe-hurt.js?v=combat201';
import {wardenArmoured,wardenOpen} from './worldtree-mist-warden.js?v=warden138';

const T=32,TAU=Math.PI*2;
const colors={
 falls:{water:'#68a3ac',deep:'#4c8195',glint:'#a4d1c5',rock:'#768c83',dark:'#576c68',lip:'#bac3a0',land:'#adc099',grass:'#8daa88',sand:'#d1c49a'},
 lake:{water:'#77b6b1',deep:'#5793a0',glint:'#add4c7',rock:'#81968a',dark:'#626e6c',lip:'#c9c7a3',land:'#a6c19a',grass:'#8da886',sand:'#d9cc9c'},
 hearth:{water:'#69545a',deep:'#483e48',glint:'#876462',rock:'#8c736a',dark:'#584c52',lip:'#c09b7d',land:'#b89a83',grass:'#a48477',sand:'#ceac8a'},
 foot:{water:'#779682',deep:'#607e72',glint:'#93ac8c',rock:'#8d9d84',dark:'#606f63',lip:'#c2c49b',land:'#b3c18e',grass:'#96aa7d',sand:'#d5c5a0'},
 refuge:{water:'#524850',deep:'#433b44',glint:'#665760',rock:'#88737b',dark:'#574b55',lip:'#ba9f91',land:'#a79589',grass:'#97857f',sand:'#bdab93'}
};
export const riverScene=id=>Object.hasOwn(colors,id);
export {lakeBeyond};
const pixel=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
const unit=v=>Math.max(0,Math.min(1,v));
function poly(c,pts,col,edge){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.strokeStyle=edge;c.stroke();}}
function line(c,pts,col,width=1){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.lineJoin='round';c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function oval(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function n(x,y){const a=Math.imul(x+1789,374761393)+Math.imul(y+819,668265263);return Math.imul(a^(a>>>13),1274126177)>>>0;}
const px=p=>[(p.x+.5)*T,(p.y+.5)*T];
export const paths={falls:[[[23,10],[18,10],[15,10]],[[19,10],[17,8],[15,6]],[[11,10],[8,10],[5,8],[2,6]],[[11,6],[6,6],[1,6]]],lake:[[[23,10],[20,10],[18,11],[11,12],[7,11],[1,11]],[[8,11],[7,9],[7,5],[7,3]]],hearth:[[[7,15],[7,11],[8,6],[13,6],[16,6],[17,8],[17,13]]],foot:[[[22,5],[17,5],[16,7],[16,10],[21,10],[22,9]],[[16,10],[17.4,10.25],[18,11],[18,12]]]};
paths.lake.push([[11,9],[10,9],[10,8]]);
function cliff(c,x,y,w,h,col){
 poly(c,[[x,y+6],[x+6,y],[x+w-9,y-3],[x+w,y+3],[x+w-2,y+h-4],[x+w*.73,y+h+2],[x+9,y+h],[x-2,y+h-5]],col.rock,col.dark);
 poly(c,[[x,y+4],[x+6,y-1],[x+w-9,y-4],[x+w,y+2],[x+w-8,y+6],[x+11,y+8]],col.lip);
 line(c,[[x+9,y+12],[x+w*.43,y+9],[x+w*.7,y+10],[x+w-6,y+7]],col.dark);
}
function cascade(c,x,y,w,h,far=false){
 const p=colors.falls;cliff(c,x-13,y-7,w+26,24,p);
 poly(c,[[x,y],[x+w,y-2],[x+w-1,y+h*.6],[x+w+7,y+h-2],[x+w-2,y+h+2],[x+5,y+h+3],[x-5,y+h-1],[x+1,y+h*.63]],far?'#82aea8':'#9ac5ba','#6b979a');
 for(let i=3;i<w-2;i+=5){const shift=n(i,4)%11;line(c,[[x+i,y+2],[x+i+1,y+h*.4],[x+i-2,y+h-4-shift]],i%2?'#c5dbc5':'#7baab0',i%3?2:3);}
 for(let i=-2;i<=w+2;i+=7)oval(c,x+i,y+h,7,2+(i+7)%3,'#c5d9c4');
}
function island(c,x,y,w,col){
 oval(c,x,y+4,w+3,8,'#8bb2a5');
 const pts=[[-w,0],[-w+5,-5],[-8,-8],[7,-10],[w-4,-6],[w,0],[w-6,4],[3,7],[-w+9,6]];
 poly(c,pts.map(([a,b])=>[x+a,y+b+2]),col.rock,col.dark);poly(c,pts.map(([a,b])=>[x+a,y+b-2]),col.land);
 for(const k of [-1,1])line(c,[[x+k*w*.6,y+2],[x+k*w*.65,y-3],[x+k*w*.7,y-5]],col.grass,2);
}
function boards(c,x,y,w,h){
 poly(c,[[x,y+3],[x+w,y+3],[x+w-2,y+h+5],[x+2,y+h+5]],'#756756','#615b51');
 for(let i=0;i<h;i+=7){
  pixel(c,x,y+i,w,6,i%3?'#b9a27c':'#c5ad83');pixel(c,x+2,y+i,w-4,1,'#d7c398');
  if(i%2)line(c,[[x+w*.34,y+i+4],[x+w*.51,y+i+3],[x+w*.69,y+i+3]],'#9a886b');
 }
 for(const dx of [3,w-5])for(const dy of [0,h-6]){pixel(c,x+dx-2,y+dy-3,5,9,'#7c705c');oval(c,x+dx,y+dy-3,3,2,'#debc86');}
}
function ledge(c,x,y,w,h){
 poly(c,[[x,y],[x+w*.3,y-7],[x+w*.61,y-6],[x+w*.83,y-10],[x+w,y-5],[x+w-5,y+h],[x+w*.7,y+h+3],[x+w*.32,y+h-2],[x+4,y+h+2]],'#76636a','#544c59');
 line(c,[[x+1,y],[x+w*.3,y-7],[x+w*.61,y-6],[x+w*.83,y-10],[x+w-2,y-5]],'#aa8b81',3);
 for(let i=14;i<w-6;i+=19){line(c,[[x+i,y+3],[x+i-3,y+8],[x+i-1,y+h-1]],'#5e545c',2);}
}
function background(c,id,col){
 const w=c.canvas.width,h=c.canvas.height,water=id==='falls'||id==='lake';
 if(water)lakeDepth(c,id);else pixel(c,0,0,w,h,col.water);
 if(!water)for(let y=0;y<h;y+=14)for(let x=0;x<w;x+=25){
  const k=n(x,y);if(k%4===0)continue;const xx=x+k%13,yy=y+(k>>>6)%11;
  if(k%3===0)line(c,[[xx,yy+2],[xx+3,yy-2],[xx+5,yy-3],[xx+9,yy-3]],col.glint,1);
 }
 if(id==='falls'){
  for(let i=0;i<5;i++)cliff(c,248+48*i,29+(i%2)*5,55,52,col);
  cascade(c,376,48,48,73);cascade(c,428,51,26,58,true);
  cliff(c,375,224,109,22,col);cascade(c,387,224,43,43);cascade(c,436,222,32,36,true);
 }else if(id==='lake'){
  for(const [x,y] of [[109,200],[384,161],[521,242],[598,158],[267,69],[687,437]]){
   oval(c,x,y,7,3,'#80a98e');oval(c,x+10,y-4,5,2,'#8fb39b');pixel(c,x+7,y-7,3,2,'#f3d2b4');
  }
  for(let i=0;i<4;i++)cliff(c,127+i*48,78+3*(i%2),57,27,col);
 }else if(id==='hearth'){
  for(const [x,y,w] of [[276,109,131],[474,87,127],[484,349,137],[136,225,48]]){
   const pts=[[x,y],[x+17,y-8],[x+w*.66,y-5],[x+w,y+3],[x+w-19,y+13],[x+13,y+10]];
   poly(c,pts,'#c88264','#926b5d');line(c,[[x+9,y+2],[x+28,y-2],[x+w*.65,y+2],[x+w-12,y+3]],'#e6ae78',3);
  }
  ledge(c,274,116,170,28);ledge(c,453,99,167,29);ledge(c,365,273,115,39);ledge(c,627,226,82,29);
  for(const [x,y] of [[462,106],[488,112],[556,106],[602,102],[412,279]]){
   poly(c,[[x-7,y],[x-8,y-12],[x-4,y-21],[x+2,y-26],[x+7,y-20],[x+7,y-4],[x+4,y]],'#97737a','#634f5d');line(c,[[x-4,y-17],[x+1,y-22],[x,y-6]],'#c09086',2);
  }
 }else if(id==='foot'){
  for(const [x,y,w,h] of [[9,66,137,27],[124,59,111,39],[223,78,140,25],[338,63,116,36],[435,62,165,26],[580,80,119,28],[684,64,101,38]])cliff(c,x,y,w,h,col);

 }
}
function landmarks(c,id){
 if(id==='lake'){
  boards(c,592,270,89,71);boards(c,631,207,28,68);
  // The outflow remains in water beyond the ford, never across its dry path.
  for(const [y,w] of [[304,18],[314,22],[420,19],[431,16],[442,15],[452,21],[464,23]]){
   poly(c,[[176-w,y],[176+w,y-1],[178+w,y+11],[175-w,y+11]],'#90b1a4');line(c,[[171-w,y+4],[177-w,y+3],[180-w,y+4]],'#c0cfc0');
  }
 }else if(id==='hearth'){
  const x=16.5*T,y=5.7*T;oval(c,x,y,47,20,'#9c8275');oval(c,x,y-2,43,18,'#c0a48a');oval(c,x,y-2,36,14,'#ad8b75');
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;line(c,[[x+Math.cos(a)*35,y-2+Math.sin(a)*13],[x+Math.cos(a)*30,y-2+Math.sin(a)*10]],'#e6bc86',2);
  }
 }else if(id==='foot'){
  for(let i=0;i<5;i++){const x=466+i*3,y=252+i*8;line(c,[[x-8,y+1],[x-3,y-1],[x+15,y-1],[x+19,y]],'#a39e80',3);line(c,[[x-5,y-1],[x+11,y-2]],'#e0cda2');}
 }
}
export function groove(c,rail){
 const points=rail.groove.map(px),socket=points.at(-1);
 for(const d of [-5,5]){
  const pts=points.map(([x,y])=>[x+d,y+d]);line(c,pts,'#81746a',3);line(c,pts,'#c3ad8d');
 }
 const [x,y]=socket;oval(c,x,y,12,7,'#766d63');oval(c,x,y,9,5,'#958775');
 for(const sign of [-1,1]){pixel(c,x+sign*10-1,y-3,3,6,'#d5ad73');pixel(c,x+sign*10,y-3,1,2,'#f2d298');}
 const [gx,gy]=px(rail.gate);
 const cableY=rail===SLUICES.lake?LAKE_CHANNEL.top*T-14:gy-10;
 line(c,[[x,y-5],[x,cableY],[gx,cableY]],'#85796e',2);
 for(const [xx,yy] of [[x,cableY],[gx,cableY]]){
  oval(c,xx,yy,3.5,3,'#776b60');oval(c,xx,yy-1,2,1.5,'#d6bd8c');
 }
}
export function riverFloor(c,map,art){
 const id=map.id,col=colors[id],water=id==='falls'||id==='lake';
 if(id==='refuge'){refugeHouse(c,map,art);return;}
 background(c,id,col);
 const land=(x,y)=>map.tiles[y]?.[x]==='.'&&!(id==='falls'&&fordGap({x,y}));
 const passages=map.exits.filter(e=>e.road);
 const shore=banks(c,map,land,{...col,foam:water?col.glint:null},water?7:11,passages);
 c.save();c.clip(shore.clip);pixel(c,0,0,800,544,col.land);
 const pathsHere=[...paths[id],...roadRuns(map)];
 const lines=pathsHere.map(points=>points.map(([x,y])=>[(x+.5)*T,(y+.5)*T]));
 c.lineCap='round';
 for(const pts of lines)line(c,pts,water?'#b7b594':'#b9b68f',43);
 for(const pts of lines)line(c,pts,col.sand,41);
 c.lineCap='butt';
 for(let y=0;y<544;y+=12)for(let x=0;x<800;x+=17){
  const k=n(x,y),xx=x+k%12,yy=y+(k>>>5)%11;if(k%5>2)continue;
  if(k%4===0){line(c,[[xx-3,yy],[xx,yy-2],[xx+5,yy-2]],col.grass);if(k%3===0)pixel(c,xx+6,yy-2,2,1,col.lip);}
  else if(k%4===1&&(id==='foot'||id==='falls'||id==='lake'))line(c,[[xx-2,yy],[xx-3,yy-3],[xx,yy-1],[xx+2,yy-4]],col.grass);
  else pixel(c,xx,yy,2,1,col.lip);
 }
 landmarks(c,id);if(SLUICES[id])groove(c,SLUICES[id]);c.restore();bankRim(c,shore,col.lip);
 if(id==='falls')for(const row of FORD.rows){
  for(let x=FORD.west;x<=FORD.east;x++){
   const [xx,yy]=px({x,y:row});const bank=x===FORD.west||x===FORD.east;
   poly(c,[[xx-13,yy+2],[xx-9,yy-4],[xx+5,yy-6],[xx+12,yy-1],[xx+10,yy+4],[xx-5,yy+7]],bank?'#cbd0b3':'#76a3a0','#6e8e8b');
   line(c,[[xx-10,yy],[xx-5,yy-3],[xx+2,yy-3]],bank?'#eee8cd':'#a9c3b2',2);
  }
 }
 // Roots sit beyond the walkable bank; the water channel and both crossing lines stay open.
 const groves={falls:[[3,2],[5,2],[8,2],[1,8],[3,12],[6,14],[9,14],[21,5],[23,7],[17,14],[20,14]],lake:[[3,4],[3,6],[9,3],[11,5],[2,9],[13,7],[18,8],[23,6],[19,14],[8,14]],hearth:[[5,5],[9,3],[12,3],[15,3],[18,3],[19,5],[14,8],[11,9],[19,11],[4,12]],foot:[[3,4],[6,4],[8,2],[10,2],[12,3],[18,4],[19,6],[13,8],[12,10],[10,11],[6,10],[21,7],[18,13],[22,13]]};
 for(const [i,[x,y]] of groves[id].entries())if(!land(x,y)&&!inRoadMouth(map,x,y)){
  const xx=(x+.5)*T,yy=(y+.93)*T;
  if(id==='lake'||id==='falls'||id==='foot'){
   const index=i%4===0?2:(id==='foot'||id==='lake')&&i%4===1?1:0;
   lakePiece(c,art,index,xx,yy,.75+(i%3)*.09);
  }else{
   const kind=i%4===0?'limestone':i%3===0?'fir':'oak';
   if(water)island(c,xx,yy,kind==='limestone'?20:29,col);
   rootedScenery(c,art,sceneryVariant(kind,x,y),xx,yy,.78+(i%3)*.1);
  }
 }
 lakeBotanics(c,map,art);localDetails(c,map,art);
}
function spray(c,s,x,y,w){
 for(let i=0;i<8;i++){
  const xx=x+i*w/8,phase=(s.clock*.65+i*.27)%1;
  line(c,[[xx,y+phase*12],[xx+2,y+phase*12+3]],'#bad6c7',1);pixel(c,xx+1,y+14,3,1,'#e0e5c9');
 }
}
function railGate(c,s){
 const id=s.scene,rail=SLUICES[id];if(!rail)return;
 const [x,y]=px(rail.gate),horiz=id==='hearth',open=freeWater(s,id);
 c.save();c.translate(x,y);if(!horiz)c.rotate(Math.PI/2);
 pixel(c,-16,-10,32,21,open?'#b6b596':'#79a6a4');
 for(const dx of [-12,11]){pixel(c,dx-2,-13,5,28,'#6c655d');pixel(c,dx-1,-14,4,3,'#ddc095');}
 const lifted=sluiceLift(s);
 for(let i=0;i<3;i++){const yy=-8+i*6-lifted*18;pixel(c,-11,yy,23,5,'#87786b');pixel(c,-10,yy,20,2,'#bc9d7a');}
 if(!open)for(let i=-8;i<9;i+=6)pixel(c,i,8+Math.round(Math.sin(s.clock*5+i)*2),4,1,'#d3dec4');
 else {pixel(c,-8,2,5,2,'#e0caa2');pixel(c,2,5,5,2,'#e0caa2');}c.restore();
}
export function riverUnder(c,s,art,quiet){
 if(s.scene==='falls'){
  spray(c,s,375,113,50);spray(c,s,385,259,63);for(const y of FORD.rows)spray(c,s,12*T,y*T+17,84);
  const bank=s.leap??s.p;
  if(s.owned.includes('bow')&&FORD.rows.includes(bank.y)){
   const east=bank.x>=FORD.east,start=east?FORD.east:FORD.west,dx=east?-1:1;
   if(Math.abs(bank.x-start)<=1){
    // Foam briefly catches on each submerged lip in the direction of travel.
    const beat=quiet?0:s.clock*2.6;
    for(let i=0;i<=FORD.east-FORD.west;i++){
     const [x,y]=px({x:start+dx*i,y:bank.y});
     const u=quiet ? .55 : Math.max(0,1-Math.abs((beat-i*.30+3)%1.8-.9)*2);
     c.save();c.globalAlpha=.3+.56*u;
     line(c,[[x-dx*8,y+3],[x-dx*5,y+5],[x+dx*3,y+4]],'#f2f0d5',2);
     if(i===0||i===FORD.east-FORD.west)line(c,[[x-6,y-4],[x-3,y-6],[x+3,y-6]],'#fff2ca',2);c.restore();
    }
   }
  }
 }else if(s.scene==='lake'){
  const lift=sluiceLift(s);lakeChannel(c,s,lift,quiet);school(c,s,quiet);lakeLock(c,s,art,SLUICES.lake,lift);return;
 }else if(s.scene==='hearth'){
  for(let i=0;i<6;i++){const p=(s.clock*.45+i*.19)%1;pixel(c,470+i*14+Math.sin(p*5)*2,95-p*14,2,2,p<.5?'#e4af75':'#b58770');}
 }
 railGate(c,s);
}
export function riverDoor(c,s,art,door,locked,quiet){
 const id=s.scene;
 if(id==='witch'&&door.to==='refuge'){
  const [x,y]=px(door);craft(c,art,'witchGate',x,y+12,1.18);
  if(s.water.rubble){
   const e=s.events.findLast(e=>e.type==='clear'),u=e?unit((s.clock-e.t)/.24):1;
   for(const side of [-1,1])craft(c,art,'fallenLintel',x+side*(4+u*23),y+12-4*Math.sin(u*Math.PI),.35);
  }
  return true;
 }
 if(id==='lake'&&door.to==='gabiaHall'){wetArch(c,s,art,door,locked,quiet);return true;}
 if(!riverScene(id))return false;
 const [x,y]=px(door);c.save();c.translate(x,y);
 if(id==='refuge'){
  poly(c,[[-19,4],[-15,-8],[11,-8],[19,-2],[19,12],[15,16],[-16,16]],'#755e5c','#544b54');
  poly(c,[[-14,7],[-10,-4],[10,-4],[14,0],[14,13],[-14,13]],'#504650');
  for(let i=0;i<4;i++){pixel(c,-9-i,-3+i*4,19+i*2,3,['#786465','#957b70','#ac907a','#cfac8a'][i]);}
  for(const side of [-1,1]){pixel(c,side*16-2,-8,4,23,'#8f715d');pixel(c,side*16-1,-7,1,20,'#dbb88a');}
 }else if(door.to==='gabiaHall'||id==='hearth'&&(door.to==='lake'||door.to==='basaltRun')){
  cliff(c,-19,-21,38,24,colors[id]);oval(c,0,-8,12,12,'#4d5151');
  for(let i=0;i<3;i++)pixel(c,-7-i,-4+i*4,14+i*2,3,['#6c7269','#9b9e88','#c5b59b'][i]);
  if(locked)for(let i=0;i<6;i++){
   const q=(s.clock*.4+i/6)%1;oval(c,-12+i*5+Math.sin(q*5)*2,4-q*16,5,3,'#a3b7b1');
  }
 }else{
  const horizontal=door.face==='left'||door.face==='right';if(!horizontal)c.rotate(Math.PI/2);
  for(const d of [-1,1]){const yy=d*13;poly(c,[[-7,yy+2],[-4,yy-2],[1,yy-4],[5,yy],[4,yy+3]],'#909881','#727d72');line(c,[[-3,yy-2],[1,yy-3],[4,yy]],'#d8c9a4');}
  if(locked){pixel(c,-2,-13,5,27,'#86745d');pixel(c,-1,-12,2,24,'#d6b389');}
 }
 c.restore();return true;
}
export const stonePosition=weightPosition;
export function stoneArt(c,s,art,p){
 const [x,y]=px(p);craft(c,art,'sluiceWeight',x,y+9,.9);
 const work=weightApproach(s),push=s.events.findLast(e=>e.type==='push'),age=push?s.clock-push.t:Infinity;
 if(age<.26){
  const dx=push.at.x-push.from.x,dy=push.at.y-push.from.y,u=unit(age/.26);
  for(const side of [-1,1]){
   const xx=x-dx*(9+u*7)+dy*side*7,yy=y+5-dy*(7+u*5)-dx*side*6;
   line(c,[[xx,yy],[xx-dx*(3-u*2),yy-dy*(3-u*2)]],'#dfc6a0',2);
  }
 }
 if(work&&age>=.18){
  const {dx,dy}=work,xx=x-dx*13,yy=y+2-dy*10;
  for(const side of [-1,1]){
   const a=xx+dy*side*3,b=yy-dx*side*3;
   line(c,[[a-dx*5,b-dy*5],[a,b],[a+dx*2,b+dy*2-2]],'#765e4f',2);
   pixel(c,a,b-2,2,2,'#e9c88d');
  }
 }else if(!work&&sluiceLift(s)>0)pixel(c,x-4,y-4,4,3,'#bed8ae');
 if(s.flashUntil>s.clock)twinkle(c,x+3,y-10,3,'#ffe3b1');
}
export function riverProp(c,s,art,o,x,y,face,heldRelic){
 if(o.kind==='naia'||o.kind==='ifrit'){
  const fire=o.kind==='ifrit',cycle=s.clock%4.6;
  const action=s.events.findLast(e=>fire?e.type==='acquire'&&e.id==='sword':e.type==='spring'),gesturing=action&&s.clock-action.t<(fire?1.3:1.55);
  const pose=gesturing?2:cycle>4.42?1:cycle>2.5&&cycle<3.3?2:0;
  const blade=fire&&!s.owned.includes('sword'),behind=face==='up'||face==='right';
  const hand=()=>{const dx=face==='left'?-10:face==='up'?-12:12;
   c.save();c.translate(x+dx,y-9);c.rotate(face==='left'?-.36:face==='up'?-.22:.12);heldRelic(c,art,'sword',0,1,28);c.restore();};
  if(blade&&behind)hand();
  npcFrame(c,art,o.kind,x,y,face,pose);
  if(blade&&!behind)hand();
  return true;
 }
 if(o.kind==='lampNote'){
  const unseal=s.events.findLast(e=>e.type==='unseal');
  const age=unseal?s.clock-unseal.t:Infinity;
  const letter=!s.water.letter||age<.08?'nightdesk':age<.34?'letterFold':'letterOpen';
  craft(c,art,letter,x,y);
  if(Math.sin(s.clock*5)>.25)pixel(c,x-13,y-29,2,3,'#fff0b8');
  return true;
 }
 return false;
}
export function warnTiles(c,s,e,quiet=false){
 if(packTell(c,s,e,quiet)||patrolTell(c,s,e,quiet))return;
 if(e.phase!=='wind'&&e.phase!=='strike')return;
 const wind=e.phase==='wind',u=unit((s.clock-e.since)/(e.until-e.since));
 if(e.warden){
  const points=[e.p,...e.targets].map(p=>{const [x,y]=px(p);return [x,y+3];});
  c.save();c.globalAlpha=e.locked?1:.6;c.setLineDash([3,4]);
  line(c,points,e.fooled?'#c8dbd0':e.locked?'#edbe96':'#a77c76',1);c.restore();
 }
 for(const p of e.targets){const [x,y]=px(p),r=wind?13-Math.round(u*4):10;
  c.save();c.globalAlpha=wind?.7:.9;oval(c,x,y+3,r,r*.48,wind?'#874e585c':'#f1c19b9c');
  c.strokeStyle=e.warden&&e.fooled?'#c8dbd0':wind?'#a65d52':'#ffe1ae';c.lineWidth=e.warden&&e.locked?3:2;c.beginPath();c.ellipse(x,y+3,r,r*.48,0,0,TAU);c.stroke();
  if(e.kind==='fork'){
   for(const dx of [-4,0,4])line(c,[[x+dx-1,y+4],[x+dx-1,y+1],[x+dx+1,y-1]],'#ffe0a7');
  }else if(e.kind==='bear'){
   const index=e.targets.indexOf(p),front=(index+.5)/e.targets.length;
   const lit=!wind&&Math.abs(u-front)<.15;
   line(c,[[x-5,y+3],[x-2,y],[x+3,y-1],[x+5,y-3]],lit?'#fff2c7':'#f0ba8c',2);
  }else if(e.kind==='pumpkin'){
   const n=e.targets.indexOf(p)+1;for(let i=0;i<n;i++)pixel(c,x-(n-1)*2+i*4-1,y+1,2,3,'#ffe3ad');
  }else if(e.kind==='stone'){line(c,[[x-5,y+4],[x-1,y+2],[x+2,y+4],[x+5,y+1]],'#f3d59f');}
  else if(e.kind==='drop'){pixel(c,x-1,y-4,2,5,'#ffdfad');pixel(c,x-1,y+3,2,2,'#ffdfad');}
  else{const dx=e.face==='left'?-1:e.face==='right'?1:0,dy=dx?0:e.face==='up'?-1:1;line(c,[[x-dx*4+dy*3,y+2-dy*4-dx*3],[x+dx*2,y+2+dy*2],[x-dx*4-dy*3,y+2-dy*4+dx*3]],'#f9dcab',2);}
  c.restore();
 }
 if(e.kind==='drop'){
  const [x,y]=px(e.tip);
  if(wind&&u>.45){
   const [fromX,fromY]=px(e.p),q=(u-.45)/.55;
   const bx=fromX+(x-fromX)*q,by=fromY-12+(y+12-fromY)*q-23*Math.sin(q*Math.PI);
   oval(c,bx,by,4,5,'#59919d');oval(c,bx,by-1,3,4,'#b8dad0');pixel(c,bx-1,by-3,2,2,'#f3ead4');
  }else if(!wind){
   for(const dx of [-1,1])line(c,[[x+dx*3,y+3],[x+dx*(5+u*9),y-3-5*Math.sin(u*Math.PI)]],'#bfdfd0',2);
  }
 }else if(e.kind==='bear'&&!wind){
  const [x,y]=px(e.p),face={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[e.face];
  const sweep=face-.9+u*1.8;
  c.save();c.strokeStyle='#f4c78f';c.lineWidth=2;c.beginPath();c.ellipse(x,y,25,19,0,sweep-.31,sweep+.06);c.stroke();c.restore();
 }else if(!wind&&e.kind==='fork'&&u>.65){
  const [x,y]=px(e.tip);for(const d of [-1,1])line(c,[[x+d*4,y+2],[x+d*(6+u*5),y-3]],'#ebc89a',2);
 }else if(!wind&&e.kind==='stone'){
  for(const tile of e.targets){const [x,y]=px(tile);for(const dx of [-1,1])pixel(c,x+dx*(3+u*9),y-6*Math.sin(u*Math.PI),3,2,'#dec5a1');}
 }
}
const fieldSize=FIELD_SIZE;
export function fieldFoe(c,s,art,e,quiet=false){
 if(e.spec.sheet==='companions')return packBody(c,s,art,e,quiet);
 if(e.spec.sheet==='patrols')return patrolBody(c,s,art,e,quiet);
 const {x,y}=foePosition(e,s.clock),age=s.clock-e.hitAt,u=unit((s.clock-e.since)/(e.until-e.since));
 if(!e.hp&&age>.27)return;
 const phases={wind:u<.33?5:6,strike:u<.27?7:8,resting:u<.4?9:5,stun:10,tumble:10,righting:3,gone:11};
 const frame=age<.14?10:e.warden&&e.phase==='resting'?wardenOpen(e)?quiet?9:9+Math.floor(s.clock*4)%2:5:e.phase==='step'?2+Math.min(2,Math.floor(u*3)):phases[e.phase]??(s.clock%2.6>.8?1:0);
 let lift=e.kind==='drop'?2+Math.sin(s.clock*4):e.phase==='step'?Math.sin(u*Math.PI)*2:0;
 if(e.kind==='pumpkin'&&e.phase==='strike')lift=Math.abs(Math.sin(u*2*Math.PI))*14;
 if(e.kind==='pumpkin'&&e.phase==='resting'&&!e.warden)lift=Math.sin(unit((u-.35)/.6)*Math.PI)*5;
 if(e.kind==='fork'&&e.phase==='strike')lift=Math.sin(unit(u/.73)*Math.PI)*20;
 if(e.kind==='fork'&&e.phase==='resting')lift=Math.sin(unit((u-.34)/.53)*Math.PI)*6;
 const recoil=foeHitRecoil(e,s.clock,quiet);
 const xx=(x+.5)*T+recoil.x,feet=(y+.85)*T+recoil.y,side=fieldSize[e.kind];
 c.save();c.globalAlpha*=e.hp?foeHitAlpha(e,s.clock,quiet):1-unit(age/.27);oval(c,xx,feet-1,8*MONSTER_SCALE,3,'#48454f55');
 if(e.warden){
  const landing=s.events.findLast(a=>a.type==='wardenLand'),dust=landing?unit((s.clock-landing.t)/.45):1;
  if(dust<1){
   c.save();c.globalAlpha*=quiet?.35:1-dust;
   for(let i=0;i<5;i++){const angle=i*TAU/5;oval(c,xx+Math.cos(angle)*(8+(quiet?4:dust*9)),feet+Math.sin(angle)*3-(quiet?0:Math.sin(dust*Math.PI)*3),2,1,'#d4d1ba');}c.restore();
  }
 }
 if(e.guardian&&e.hp){
  const shut=stoneArmoured(e),rise=(shut?9:1)*MONSTER_SCALE;
  for(const sign of [-1,1]){
   const px=xx+sign*(shut?14:19)*MONSTER_SCALE,py=feet-rise;
   poly(c,[[px-5,py],[px-4,py-7],[px+1,py-10],[px+5,py-5],[px+4,py+1]],shut?'#82978b':'#9caa91','#5d756f');
   line(c,[[px-3,py-5],[px,py-7],[px+2,py-4]],shut?'#c1c7a3':'#e2d19e');
  }
 }
 if(e.warden&&e.hp){
  const shut=wardenArmoured(e),r=(shut?18:23)*MONSTER_SCALE,cy=feet-12*MONSTER_SCALE-lift;
  // The same cord/knot is visibly tied across the cloth ward. It parts in
  // recovery; the approved character cell beneath it is drawn whole.
  c.save();c.globalAlpha*=shut?.85:.35;
  c.strokeStyle=shut?'#a4b8ad':'#d3dfc5';c.lineWidth=2;
  for(const sign of [-1,1]){
   c.beginPath();c.ellipse(xx+sign*4,cy,r,12,sign*.15,sign<0?Math.PI*.6:-Math.PI*.4,sign<0?Math.PI*1.4:Math.PI*.4);c.stroke();
  }
  line(c,[[xx+15,cy-2],[xx+11,cy-5],[xx+11,cy],[xx+17,cy-3],[xx+22,cy-6],[xx+22,cy],[xx+15,cy-2]],'#e7c48a',2);c.restore();
  if(e.fooled&&e.phase==='wind'){
   pixel(c,xx-1,cy-28,3,2,'#efe6ce');pixel(c,xx+1,cy-26,2,3,'#efe6ce');pixel(c,xx-1,cy-23,2,2,'#efe6ce');pixel(c,xx-1,cy-19,2,2,'#efe6ce');
  }
 }
 const top=Math.round(feet-side*67/80-lift);
 drawMonsterFrame(c,art.small,12,frame,e.spec.row*4+facingColumn[e.face],Math.round(xx-side/2),top,side,side,{clock:s.clock,quiet,phase:e.hp?e.phase:'gone',u,face:e.face,kind:e.kind});c.restore();return top;
}
