import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';
import {banks,bankRim,polygon,rect,sample,stroke,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {towards} from './worldtree-facing.js?v=turn11';
import {aidPosition,delivered,flaskStatus,CLINIC_UNBAR_SECONDS} from './worldtree-relief.js?v=secrets194b';

const parts=['shop','stair','shelves','retort','cot','chest','press','basin','ruin','ash','lamp','phial','down','left','right','up','bellArch','stackDoor'];
const ink='#584554',wood='#86645e',cream='#edce99';
const xy=(x,y)=>[(x+.5)*32,(y+.72)*32];
export function pharmacyPiece(c,art,kind,x,foot,k=1){
 const i=parts.indexOf(kind),size=Math.round(96*k);
 drawWorldObject(c,art.apothecary,(i%4)*96,(i>>2)*96,96,96,Math.round(x-size/2),Math.round(foot-82*k),size,size);
}
function ellipse(c,x,y,rx,ry,color,width=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}else{c.fillStyle=color;c.fill();}
}
function dryingHerbs(c,x,y){
 stroke(c,[[x-21,y],[x-8,y+3],[x+6,y+3],[x+22,y-1]],'#967764',2);
 for(const [k,h] of [[-13,7],[-4,11],[8,8],[15,6]]){
  stroke(c,[[x+k,y+2],[x+k-1,y+h],[x+k+1,y+h+4]],'#898973',2);
  stroke(c,[[x+k-3,y+h-2],[x+k,y+h+2],[x+k+3,y+h-4]],'#a7a580',2);
 }
}
function window(c,x,y,lit){
 const glow=lit?'#f2bd73':'#977884';
 polygon(c,[[x-17,y],[x-17,y-17],[x-12,y-25],[x-3,y-29],[x+3,y-29],[x+12,y-26],[x+17,y-18],[x+17,y]],wood,ink);
 polygon(c,[[x-13,y-3],[x-13,y-16],[x-8,y-22],[x,y-25],[x+8,y-21],[x+13,y-16],[x+13,y-3]],glow,ink);
 if(lit){
  stroke(c,[[x-11,y-16],[x-5,y-20],[x-1,y-21]],'#f9dfa2',2);
  stroke(c,[[x,y-25],[x,y-3]],wood,2);
  stroke(c,[[x-12,y-14],[x+12,y-14]],wood,2);
 }else{
  for(let k=-10;k<=10;k+=7)stroke(c,[[x+k,y-18],[x+k,y-3]],'#745c66',2);
  stroke(c,[[x-12,y-4],[x+10,y-18]],'#b79082',3);
 }
 rect(c,x-19,y,38,4,'#c59e85');rect(c,x-16,y+4,32,2,'#87696a');
}
export function pharmacyFloor(c,map,art,lit){
 rect(c,0,0,800,544,'#504352');
 const land=(x,y)=>map.tiles[y]?.[x]==='.',p={dark:'#6d545b',rock:'#a4847c',lip:'#c5a387'};
 const coast=banks(c,map,land,p,9);c.save();c.clip(coast.clip);
 rect(c,0,0,800,544,'#b49479');
 for(let y=0;y<544;y+=15){
  rect(c,0,y,800,1,'#9b7e70');
  for(let x=(y%3===0?16:57)+(y%4)*13;x<800;x+=95){
   const k=sample(x,y);rect(c,x,y+1,1,14,'#a38472');
   if(k%3===0)stroke(c,[[x+9,y+9],[x+19,y+8],[x+27,y+9]],'#bd9e82');
  }
 }
 // Woven runner follows the actual front entrance and the west waiting area.
 const rug=(points,w)=>{
  c.save();c.lineJoin='round';stroke(c,points,'#997a6c',w+6);stroke(c,points,'#dbb596',w+3);stroke(c,points,'#ae7777',w);c.restore();
 };
 rug([[400,440],[400,292],[288,292]],25);
 for(const [x,y] of [[400,325],[400,375],[352,292],[313,292]]){
  polygon(c,[[x-4,y],[x,y-3],[x+4,y],[x,y+3]],'#d2a187');
 }
 c.restore();bankRim(c,coast,'#c8a890');
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(!land(x,y)||land(x,y-1))continue;
  const a=x*32,b=y*32;
  rect(c,a,b-49,32,49,'#a87f79');rect(c,a,b-46,32,4,'#ba9286');rect(c,a,b-15,32,9,'#8c6969');
  rect(c,a,b-52,32,5,wood);rect(c,a,b-51,32,2,'#d6b191');rect(c,a,b-5,32,5,'#ba9a83');
  if(x%3===0){rect(c,a+1,b-46,5,41,'#8e6d69');rect(c,a+2,b-46,1,37,'#cda18b');}
 }
 for(const x of [311,402,513])pharmacyPiece(c,art,'shelves',x,122,.91);
 window(c,365,114,lit);window(c,459,113,lit);
 dryingHerbs(c,246,151);dryingHerbs(c,558,150);
 // The circular lamp is suspended over the dispensary in the original Witch Hall.
 stroke(c,[[371,37],[381,61],[396,69],[416,60],[427,37]],wood,2);
 ellipse(c,399,65,39,9,'#775957',4);ellipse(c,399,63,39,9,'#d5aa7a',3);
 for(const x of [367,384,412,431]){rect(c,x-1,62,3,8,'#aa8364');ellipse(c,x,70,3,3,lit?'#ffe19a':'#cdab86');}
}
export function burntBank(c,art,id){
 const piles=id==='belfry'?[[109,154,.9],[206,121,.6],[575,139,.88],[684,165,.7],[604,352,.74],[174,394,.95]]:
  [[49,123,.83],[263,115,.82],[393,80,.64],[516,128,.76],[757,135,.9],[47,245,.86],[265,443,.95],[685,456,.83]];
 for(let i=0;i<piles.length;i++){
  const [x,y,k]=piles[i];
  ellipse(c,x,y,39*k,8*k,'#64555f');
  pharmacyPiece(c,art,i%3===1?'ash':'ruin',x,y,k);
  if(i%3===0)pharmacyPiece(c,art,'ash',x+28*k,y+2*k,k*.61);
 }
}
function shutter(c,x,y,lit){
 polygon(c,[[x-7,y+1],[x-7,y-5],[x-5,y-10],[x,y-12],[x+5,y-10],[x+7,y-6],[x+7,y]],lit?'#edb663':'#876d7a',ink);
 if(lit){
  stroke(c,[[x,y-10],[x,y+1]],'#876359',1.5);stroke(c,[[x-5,y-4],[x+6,y-4]],'#946d60');
  for(const k of [-1,1]){rect(c,x+k*12-2,y-9,5,12,'#a77f80');rect(c,x+k*12-1,y-8,2,10,'#c6988d');}
 }else{
  for(let k=-4;k<=4;k+=4)rect(c,x+k,y-6,1,6,'#6c5665');
  stroke(c,[[x-6,y],[x+6,y-8]],'#c39b86',2);
 }
}
function stairBar(c,x,y,lift=0){
 c.save();c.globalAlpha*=1-lift;
 stroke(c,[[x-19,y-9-lift*22],[x+10,y-15-lift*12]],ink,5);
 stroke(c,[[x-19,y-10-lift*22],[x+10,y-16-lift*12]],'#b58671',3);
 rect(c,x-3,y-16-lift*16,4,5,'#dec38e');c.restore();
}
export function pharmacyDoor(c,s,art,e,locked){
 const [x,y]=xy(e.x,e.y);
 if(s.scene==='ashmarket'&&e.to==='belfry'){pharmacyPiece(c,art,'bellArch',x,y+2,.86);return true;}
 if(s.scene==='ashmarket'&&e.to==='stackroom'){pharmacyPiece(c,art,'stackDoor',x,y+4,.89);return true;}
 if(s.scene==='ashmarket'&&e.to==='refuge'||s.scene==='refuge'&&e.to==='dispensary'){
  sideDoor(c,x,y-5,e.face,locked,{floor:'#ae8e79',stone:'#a08087',edge:'#69545c',light:'#d6b38f',shade:'#554654'});
  if(e.aid)pharmacyPiece(c,art,'phial',x-20,y-24,.35);
  return true;
 }
 if(s.scene==='ashmarket'&&e.to==='dispensary'){
  pharmacyPiece(c,art,'shop',x+12,y+2,.99);shutter(c,x+30,y-13,delivered(s));return true;
 }
 if(s.scene==='dispensary'&&e.to==='refuge'){
  sideDoor(c,x,y-5,e.face,locked,{floor:'#ae8e79',stone:'#a08087',edge:'#69545c',light:'#d6b38f',shade:'#554654'});
  if(locked)stairBar(c,x,y);
  else{
   const event=s.events.findLast(e=>e.type==='clinicUnbar'),age=event?s.clock-event.t:Infinity;
   if(age>=0&&age<CLINIC_UNBAR_SECONDS)stairBar(c,x,y,age/CLINIC_UNBAR_SECONDS);
   pharmacyPiece(c,art,'phial',x+22,y-8,.37);stroke(c,[[x-12,y+5],[x-5,y+4],[x-9,y+3]],cream);
  }
  return true;
 }
 if(s.scene==='dispensary'&&e.to==='ashmarket'){
  for(let k=0;k<3;k++){rect(c,x-16-k,y-4+k*4,32+k*2,3,'#987464');rect(c,x-14-k,y-4+k*4,28+k*2,1,'#e5c59e');}
  return true;
 }
 return false;
}
function posher(c,art,face,pose,x,y){
 npcFrame(c,art,'posher',x,y,face,pose);
}
export function reliefCart(c,s,art,quiet){
 const at=aidPosition(s);if(!at)return;
 const [x,y]=xy(at.x,at.y),[dx,dy]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[at.face];
 const push=at.moving&&!quiet,phase=push?Math.floor((s.relief.at+s.relief.u)*3)%3:0;
 const cx=x+dx*7,cy=y+dy*5,px=x-dx*10+(dx===0?-6:0),py=y-dy*9-1;
 const drawCart=()=>{
  pharmacyPiece(c,art,at.face,cx,cy+(phase===1?1:0),.70);
  if(at.moving){const a=(s.relief.at+s.relief.u)*7;const ax=cx+(dx?dx*3:10),ay=cy-7;stroke(c,[[ax-2*Math.cos(a),ay-2*Math.sin(a)],[ax+2*Math.cos(a),ay+2*Math.sin(a)]],'#ddba91');}
 };
 const drawPosher=()=>posher(c,art,at.face,2,px,py+(phase===1?1:0));
 if(at.face==='up'){drawCart();drawPosher();}
 else{drawPosher();drawCart();}
 if(!at.moving&&s.relief.at>1){
  const blink=((s.clock*.7)%3);if(blink<.45)rect(c,cx+4,cy-26,2,2,'#ffe0ad');
 }
}
const devices={sickCot:['cot',.88],phialCrate:['chest',.72],wardBasin:['basin',.74],herbPress:['press',.8],still:['retort',.9]};
export function pharmacyProp(c,s,art,o,x,y,quiet){
 if(o.kind==='wardPosher'){
  const near=Math.abs(o.x-s.p.x)+Math.abs(o.y-s.p.y)<=3,phase=s.clock%4.2;
  const face=near?towards(s.p.x-o.x,s.p.y-o.y,'down'):phase<3?'right':'down';
  posher(c,art,face,near?(phase>4?1:0):(phase>2&&phase<3?2:0),x,y);
  if(delivered(s)&&!flaskStatus(s))pharmacyPiece(c,art,'phial',x,y-40,.55);
  return true;
 }
 const item=devices[o.kind];if(!item)return false;pharmacyPiece(c,art,item[0],x,y,item[1]);
 if(o.kind==='still'&&delivered(s)){
  ellipse(c,x-6,y-13,4,2,'#e8a256');
  if(!quiet)for(let j=0;j<3;j++){
   const u=(s.clock*.64+j/3)%1,w=2+u*4,a=x+8+Math.sin(u*5+j)*3,b=y-37-u*16;
   c.save();c.globalAlpha=.56*(1-u);stroke(c,[[a-w,b+2],[a,b],[a+w,b-1]],cream,1.5);c.restore();
  }
 }
 if(o.kind==='sickCot'&&delivered(s)){
  polygon(c,[[x-16,y-14],[x-8,y-18],[x-3,y-16],[x-4,y-11],[x-13,y-9]],'#859d7e',ink);
 }
 return true;
}
export function pharmacyEffects(c,s,art){
 for(const e of s.events){
  if(!['loadPhials','takeMedicine','aidArrive','flaskGift','flaskRefill','flaskSave'].includes(e.type))continue;
  const t=s.clock-e.t;if(t<0||t>1.0)continue;
  const [x,y]=xy(e.at.x,e.at.y);
  c.save();c.globalAlpha=Math.min(1,(1-t)*2);
  if(e.type==='aidArrive'){
   for(let i=0;i<4;i++)ellipse(c,x+25+i*4,y-22-Math.sin(t*2.7+i*.8)*4,1,1,'#ffe1a2');
  }else{
   const u=t/.9,h=Math.sin(Math.min(1,u)*Math.PI)*9;
   pharmacyPiece(c,art,'phial',x+(e.type==='loadPhials'?10:-8)*u,y-20-h,.43);
  }
  c.restore();
 }
}
