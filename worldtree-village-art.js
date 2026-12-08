import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';
import {banks,bankRim,rect,polygon,stroke,sample} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {warmWrap} from './worldtree-pantry-art.js?v=crag76';

const T=32,TAU=2*Math.PI;
const shops={palaceGarden:[0,1.13,.76],nave:[1,.95,.95],bakery:[2,.87,.88]};
const counter=['bread','pastry','till','oven','chair','flour','rack'];
export function streetFront(c,art,index,x,y,sx,sy=sx){
 drawWorldObject(c,art.village,index*160,0,160,144,Math.round(x-80*sx),Math.round(y-130*sy),Math.round(160*sx),Math.round(144*sy));
}
function furnishing(c,art,key,x,y,scale=1){
 const i=counter.indexOf(key),h=Math.round(64*scale);
 drawWorldObject(c,art.village,i*64,144,64,64,Math.round(x-h/2),Math.round(y-57*scale),h,h);
}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();}
function pane(c,x,base,w,h){
 const top=base-h;
 rect(c,x-4,top-4,w+8,h+8,'#81785e');rect(c,x-2,top-2,w+4,h+3,'#a5a681');rect(c,x,top,w,h,'#b9d1ad');
 polygon(c,[[x+1,base-2],[x+1,top+1],[x+w*.78,top+1],[x+w*.35,base-2]],'#dce1b4');
 polygon(c,[[x+w*.47,base-1],[x+w*.86,top+1],[x+w*.97,top+1],[x+w*.58,base-1]],'#eae6bc');
 const trees=['#a5be93','#aac399','#a5b990'];
 for(let i=0;i<5;i++){
  const a=x+2+i*(w-5)/5,dy=sample(i,x)%6;
  polygon(c,[[a,base-4],[a+2,base-12-dy],[a+4,base-13-dy],[a+6,base-15-dy],[a+10,base-11-dy],[a+12,base-4]],trees[i%3]);
 }
 for(let xx=x+13;xx<x+w;xx+=15){rect(c,xx,top,3,h,'#839a7e');rect(c,xx,top,1,h,'#bbcb9e');}
 for(const yy of [top+h*.43,top+h*.73]){rect(c,x,yy,w,3,'#879b7f');rect(c,x+1,yy,w-2,1,'#c9d3a3');}
 rect(c,x-5,base,w+10,5,'#8c866d');rect(c,x-5,base,w+10,2,'#c9b991');
}
function bottles(c,x,y,n){
 for(let i=0;i<n;i++){
  const a=x+i*8,h=5+sample(i,x)%5;rect(c,a+1,y-h-4,3,5,'#89796a');
  polygon(c,[[a-1,y],[a-1,y-h+2],[a+1,y-h],[a+3,y-h],[a+5,y-h+2],[a+5,y]],['#8b9f86','#b38e76','#a68a87'][i%3],'#766e60');
  rect(c,a,y-h+3,2,2,'#d3c39a');
 }
}
function vines(c,x,y){
 const pts=[[x,y],[x+12,y+2],[x+20,y-1],[x+27,y+2],[x+40,y+1],[x+46,y+6],[x+46,y+13],[x+40,y+18]];
 stroke(c,pts,'#829575',2);
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i],v=i%2?1:-1;polygon(c,[[a,b],[a+2,b+4*v],[a+7,b+6*v],[a+6,b+2*v]],i%3?'#87a680':'#a1b28b');}
}
function kitchenShell(c,map){
 rect(c,0,0,800,544,'#615d53');
 for(let y=-4;y<544;y+=21)for(let x=-24+(y%3)*11;x<800;x+=47){
  const k=sample(x,y);polygon(c,[[x+2,y+2],[x+42,y],[x+46,y+3],[x+42,y+19],[x+5,y+18]],k%3?'#696356':'#6f6759');
 }
 const open=(x,y)=>map.tiles[y]?.[x]==='.';
 for(let y=0;y<17;y++)for(let x=0;x<25;x++){
  if(!open(x,y)||open(x,y-1))continue;
  let end=x+1;while(open(end,y)&&!open(end,y-1))end++;
  const left=x*T,base=y*T,w=(end-x)*T,h=y<7?83:39,top=base-h;
  rect(c,left-3,top-2,w+6,h+4,'#726b5a');
  rect(c,left,top,w,h,'#c6bc9c');rect(c,left,top,w,6,'#978e70');rect(c,left,top+2,w,2,'#d7cdab');
  rect(c,left,base-18,w,16,'#a89070');rect(c,left,base-18,w,2,'#c4aa81');
  for(let a=left+5;a<left+w;a+=16){rect(c,a,base-14,1,10,'#9a8167');}
  rect(c,left,base-4,w,4,'#88765f');rect(c,left,base-5,w,1,'#d1b88e');
  for(const a of [left+1,left+w-6]){rect(c,a,top+2,5,h-5,'#96866a');rect(c,a+1,top+4,1,h-10,'#c2ad84');}
  if(w>196&&y<7){
   // Windows run along the display side of Eshur's shop, as in the original bakery.
   for(const a of [left+w-134,left+w-65])pane(c,a,base-15,53,48);
   const a=left+24;
   polygon(c,[[a,base-5],[a,top+41],[a+5,top+28],[a+17,top+21],[a+28,top+18],[a+40,top+22],[a+50,top+32],[a+53,top+43],[a+53,base-4]],'#9a9d7d','#7c7d65');
   polygon(c,[[a+6,base-5],[a+6,top+43],[a+12,top+31],[a+27,top+24],[a+40,top+29],[a+47,top+40],[a+47,base-5]],'#7e896e');
   rect(c,a+12,top+46,29,2,'#bdab83');bottles(c,a+15,top+46,3);
   rect(c,a+12,top+60,29,2,'#b9a27d');bottles(c,a+14,top+60,3);
   vines(c,a+46,top+13);
  }else if(w>=50&&y<=7){
   bottles(c,left+10,base-26,Math.min(4,Math.floor(w/12)));rect(c,left+7,base-26,w-17,3,'#957857');
  }
  x=end-1;
 }
 return open;
}
function parquet(c,clip){
 c.save();c.clip(clip);rect(c,0,0,800,544,'#ba9a76');
 // Diagonal parquet boards come in staggered blocks, with a darker border at the walls.
 const planks=['#c3a27d','#bda07e','#c7a881','#c1a17b','#ba9978'];
 for(let y=116;y<452;y+=21)for(let x=165;x<649;x+=43){
  const row=Math.floor((y-116)/21),col=Math.floor((x-165)/43),k=sample(col,row),right=(row+col)%2,last=right?1:-1;
  for(let n=0;n<3;n++){
   const x0=x+n*14.3,u=x0+(right?7:-7);
   polygon(c,[[x0,y+1],[x0+13,y+1],[u+13,y+20],[u,y+20]],planks[(k+n)%5]);
   if((n+k)%3===1)stroke(c,[[x0+3,y+3],[x0+4+last,y+7],[u+5,y+16]],'#d0b58e');
  }
 }
 rect(c,334,379,133,44,'#a48e75');rect(c,337,380,127,38,'#9fa482');rect(c,340,382,121,34,'#b6b998');
 rect(c,342,384,117,30,'#a6a98a');for(let a=348;a<460;a+=8)rect(c,a,416,2,5,'#bdbaa0');
 for(const [x,w] of [[419,38],[479,36],[544,28]]){
  polygon(c,[[x,125],[x+w,125],[x+79,322],[x+23,314]],'#f6dfac40');
  polygon(c,[[x+w+2,126],[x+w+7,126],[x+93,320],[x+86,321]],'#fff0bd2a');
 }
 c.restore();
}
export function bakeryFloor(c,map){
 const open=kitchenShell(c,map),frame=banks(c,map,open,{dark:'#746756',rock:'#907962',lip:'#b89c76'},3);
 parquet(c,frame.clip);bankRim(c,frame,'#ccae86');
}
export function villageDoor(c,s,art,e){
 const x=(e.x+.5)*T,y=(e.y+.5)*T;
 if(s.scene==='hub'&&Object.hasOwn(shops,e.to)){
  const [index,sx,sy]=shops[e.to];streetFront(c,art,index,x,y+11,sx,sy);return true;
 }
 if(s.scene!=='bakery')return false;
 polygon(c,[[x-32,y+2],[x-22,y-3],[x+24,y-3],[x+32,y+3],[x+30,y+11],[x-30,y+11]],'#ac906f','#88745d');
 for(let i=0;i<3;i++){rect(c,x-17-i,y+i*3,34+i*2,3,i%2?'#b6a17c':'#d6c19b');}
 return true;
}
export function bakeryProp(c,s,art,o,x,y,face){
 if(s.scene!=='bakery')return false;
 if(o.kind==='eshur'){
  const phase=s.clock%5.4,pose=phase>5.12?1:phase>1.6&&phase<2.25?2:0;
  npcFrame(c,art,'eshur',x,y,face,pose);
  return true;
 }
 if(o.kind==='breadWrap'){
  oval(c,x,y,15,3,'#8d7d6270');rect(c,x-15,y-7,30,6,'#92785a');rect(c,x-15,y-8,30,2,'#c0a27a');
  for(const dx of [-11,9])rect(c,x+dx,y-6,3,7,'#7b6955');
  if(!s.purse.wrap)warmWrap(c,x,y-17,27);
  else{
   const purchase=s.events.findLast(e=>e.type==='warmWrap'),age=purchase?s.clock-purchase.t:Infinity;
   if(age<.55){c.save();c.globalAlpha=1-age/.55;warmWrap(c,x,y-17-age*24,27);c.restore();}
   rect(c,x-5,y-14,10,6,'#f1e4c4');stroke(c,[[x-3,y-11],[x-1,y-9],[x+3,y-13]],'#78906d',1.5);
  }
  return true;
 }
 const key={breadDisplay:'bread',pastryTable:'pastry',bakeryTill:'till',bakeOven:'oven',flourSack:'flour',bakeryRack:'rack',teaChair:'chair',teaStand:'till'}[o.kind];
 if(!key)return false;
 furnishing(c,art,key,x,y-1,key==='oven'?1.1:key==='rack'?.83:key==='chair'?.86:.8);
 if(o.kind==='teaStand'){
  for(const [dx,dy] of [[-5,-17],[6,-19]]){
   oval(c,x+dx,y+dy,4.8,1.6,'#e2d7b6');oval(c,x+dx,y+dy-2,3,2.4,'#d7ccb0');
   oval(c,x+dx,y+dy-3,2.4,.9,'#9c805e');
  }
 }
 if(o.kind==='bakeOven'){
  const warm=s.events.findLast(e=>e.type==='ovenWarm'),u=warm?Math.max(0,1-(s.clock-warm.t)/.8):0;
  for(let i=0;i<3;i++){
   const r=(Math.sin(s.clock*5+i*2)+1)*.5,a=x-5+i*4;
   polygon(c,[[a,y-9],[a-2,y-12],[a,y-12-r*(5+u*7)],[a+2,y-11]],i===1?'#f0b97a':'#dc986e');
  }
 }else if(key==='bread'){
  for(let i=0;i<2;i++){
   const r=(s.clock*.67+i*.48)%1,a=x-5+i*9+Math.sin(r*5)*1.6;
   c.save();c.globalAlpha=.38*Math.sin(r*Math.PI);stroke(c,[[a,y-18-r*10],[a+1.5,y-21-r*10],[a-1,y-24-r*10]],'#fae6c3',1.5);c.restore();
  }
 }
 return true;
}
