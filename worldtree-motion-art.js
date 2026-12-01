import {phase} from './worldtree-reactions.js?v=ways8';
import {REGIONAL,HANDLING} from './worldtree-scenery.js?v=ways8';
import {drawLandmark} from './worldtree-sprites.js?v=ways8';

const T=16,PI=Math.PI;
const smooth=u=>u*u*(3-2*u);
const mix=(a,b,u)=>a+(b-a)*u;
function stamp(c,x,y,w,h,ink){c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),w,h);}
function line(c,pts,ink,width=1){
 c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.stroke();
}
function piece(c,prop,name,x,y,size,dx,dy,w,h){
 c.save();c.beginPath();c.rect(x-size/2+dx,y-size+dy,w,h);c.clip();prop(c,name,x,y,size);c.restore();
}
function hinge(c,x,y,angle,draw){
 c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);draw();c.restore();
}
function motes(c,x,y,u,color){
 if(u>=1)return;
 c.save();c.globalAlpha=1-u;
 for(let i=0;i<5;i++){
  const a=i*PI*.4-.85;
  stamp(c,x+Math.cos(a)*(2+8*u),y+Math.sin(a)*(2+5*u)-4*Math.sin(PI*u)+2*u,2,1,color);
 }
 c.restore();
}
// The mailbird's resting left profile is part of the original perch sheet.
const birdFeathers={o:'#665240',c:'#f2dcac',w:'#fbebc8',s:'#c0a27d',e:'#514333',b:'#db9964'};
const birdViews={
 up:['    oooo    ','   occcco   ','   ocwwco   ','   osccso   ','  osccccso  ','  ocwccwco  ','  ocscosco  ','   osccso   ','    ossso   ','     ooo    '],
 down:['    oooo    ','   ocwwco   ','   oewweo   ','   ocbbco   ','  ocwwwwco  ','  ocwccwco  ','  osccccso  ','   osccso   ','    osso    ','     oo     ']
};
function flyingBird(c,prop,x,y,size,u){
 const a=2*PI*u,vx=12*Math.cos(a),vy=-10*Math.cos(PI*u);
 const px=size/48,bx=x+12*px,by=y-40*px;
 const wing=Math.sin(u*PI*10);
 if(Math.abs(vx)>Math.abs(vy)){
  c.save();c.translate(bx,by);if(vx>0)c.scale(-1,1);
  prop(c,'postBird',x-bx,y-by,size);
  line(c,[[2*px,2*px],[4*px,-wing*4*px],[1*px,-wing*3*px]],'#ac8c68',px*1.5);
  c.restore();return;
 }
 c.save();c.translate(bx,by);c.scale(px,px);
 const view=birdViews[vy<0?'up':'down'];
 for(let row=0;row<view.length;row++)for(let col=0;col<view[row].length;col++){
  const ink=birdFeathers[view[row][col]];if(ink){c.fillStyle=ink;c.fillRect(col-6,row-6,1,1);}
 }
 for(const sign of [-1,1]){
  line(c,[[sign*3,1],[sign*7,-wing*4],[sign*5,2]],'#836951',1.8);
  line(c,[[sign*3,0],[sign*6,-wing*3]],'#eed5a9',1.3);
 }
 c.restore();
}
export function roadsideObject(c,s,prop,o){
 const x=(o.x+o.w/2)*T,y=(o.y+o.h)*T,size=REGIONAL[o.type].size;
 const u=HANDLING[o.type]?phase(s,o,1.2):1;
 if(u===1){prop(c,o.type,x,y,size);return;}
 const wave=Math.sin(u*PI),swing=Math.sin(u*PI*4)*(1-u);
 if(o.type==='postPerch'){
  prop(c,'perchStand',x,y,size);
  const dx=Math.sin(u*2*PI)*6,dy=wave*10;
  flyingBird(c,prop,x+dx,y-dy,size,u);
 }else if(o.type==='ciderPress'){
  prop(c,'pressStand',x,y,size);prop(c,'pressScrew',x,y+3*wave,size);
  const fall=Math.max(0,(u-.25)/.75);
  if(fall>0)stamp(c,x,y-8+5*((fall*2)%1),1.5,2,'#daa14e');
 }else if(o.type==='chimeRack'){
  prop(c,'chimeStand',x,y,size);
  ['chimeShort','chimeLong','chimeMiddle'].forEach((name,i)=>{
   const px=x+[-.22,0,.2][i]*size,py=y-size*.77;
   hinge(c,px,py,Math.sin(u*PI*(4+i*.55))*(1-u)*.37,()=>prop(c,name,x,y,size));
  });
 }else{
  prop(c,'tapTrunk',x,y,size);prop(c,'sapTin',x+swing*1.4,y,size);
  if(u<.8)stamp(c,x+size*.2,y-size*.48+(u% .4)*size*.35,1.5,2,'#e3ad5b');
 }
}
export function brazier(c,s,prop,p,lit,size=20){
 const x=p.x*T+8,y=p.y*T+15,u=phase(s,p,.55);
 if(!lit||u===1){prop(c,lit?'litBrazier':'brazier',x,y,size);return;}
 const wick=size*.55,wake=.08+.92*smooth(u);
 piece(c,prop,'litBrazier',x,y,size,0,wick,size,size-wick);
 c.save();c.translate(x,y-size+wick);c.scale(1,wake);
 piece(c,prop,'litBrazier',0,size-wick,size,0,0,size,wick);
 c.restore();
}
export function cutLeaves(c,x,y,u){
 if(u>=1)return;
 for(const side of [-1,1]){
  const xx=x+side*(2+u*8),yy=y-6*Math.sin(PI*u)+2*u;
  stamp(c,xx,yy,3,1,'#648256');stamp(c,xx+side,yy-1,2,1,'#98b46b');
 }
}
function retract(c,prop,name,x,y,size,u){
 if(u<1)piece(c,prop,name,x,y+u*size,size,0,0,size,size*(1-u));
}
export function gateArt(c,s,g,theme,prop){
 const x=g.p.x*T+8,y=g.p.y*T+15;
 const u=phase(s,g,.52),v=smooth(u),cue=s.reactions.get(g);
 const draw=(name,p,size=17)=>prop(c,name,p.x*T+8,p.y*T+15,size);
 if([1,2,5,6].includes(g.kind)){
  stamp(c,x-8,y-15,16,16,theme.water);stamp(c,x-7,y-9,8,1,'#b8dfda');stamp(c,x,y-3,6,1,'#a5c7ca');
 }
 if(g.kind===0){
  if(!g.open){draw('thorn',g.p,20);return;}
  stamp(c,x-4,y-5,7,2,'#718052');
  if(u<1){
   c.save();c.globalAlpha=1-u;
   for(const side of [-1,1])piece(c,prop,'thorn',x+side*u*5,y-3*Math.sin(PI*u),20,side<0?0:10,0,10,20);
   c.restore();cutLeaves(c,x,y-5,u);
  }
 }else if(g.kind===1){
  if(!g.open){draw('bud',g.target);return;}
  const tx=g.target.x*T+8,ty=g.target.y*T+15;
  prop(c,'leaf',x,y,Math.max(1,17*v));prop(c,'leaf',tx,ty,Math.max(1,17*v));
  if(u<.38)prop(c,'bud',tx,ty,17*(1-u));else prop(c,'blossom',tx,ty-2,7+3*v);
 }else if(g.kind===2){
  for(const anchor of g.anchors)draw('anchor',anchor);
  if(cue?.from&&u<1){
   const bank=(cue.from.x-g.p.x)*g.dx+(cue.from.y-g.p.y)*g.dy;
   const post=g.anchors[bank>0?0:1];
   const ax=post.x*T+8,ay=post.y*T+7;
   line(c,[[mix(cue.from.x*T+8,ax,v),mix(cue.from.y*T+7,ay,v)+Math.sin(u*PI)*3],[ax,ay]],'#967457',1.2);
   motes(c,ax,ay,u,'#e9c885');
  }
 }else if(g.kind===3){
  const p=phase(s,g.plate,.15),old=s.reactions.get(g.plate)?.from??g.block;
  prop(c,'plate',g.plate.x*T+8,g.plate.y*T+15+(g.open?v:0),17);
  prop(c,'block',mix(old.x,g.block.x,p)*T+8,mix(old.y,g.block.y,p)*T+15,17);
  retract(c,prop,'barrier',x,y,20,g.open?v:0);
 }else if(g.kind===4){
  g.fires.forEach((p,i)=>brazier(c,s,prop,p,g.lit[i]));retract(c,prop,'barrier',x,y,20,g.open?v:0);
 }else if(g.kind===5){
  let dx=0,dy=0;
  if(cue&&u<1){
   const side=Math.sign((g.p.x-cue.from.x)*g.dx+(g.p.y-cue.from.y)*g.dy);
   const offset=u<.33?mix(-1,1,smooth(u/.33)):1-smooth((u-.33)/.67);
   dx=g.dx*side*offset*T;dy=g.dy*side*offset*T;
   stamp(c,x+dx-5,y+dy,9,1,'#c4dccc');
  }
  prop(c,'leaf',x+dx,y+dy,17);
 }else if(g.kind===6){
  const width=g.turns?v:1-v;
  if(width>0)piece(c,prop,'stoneAcross',x,y+1,16,(1-width)*8,0,width*16,16);
  draw(g.turns?'litCrystal':'crystal',g.resonator);
  if(u<1){
   const ax=g.resonator.x*T+8,ay=g.resonator.y*T+6;
   c.save();c.globalAlpha=1-u;c.strokeStyle=g.turns?'#d2f2d9':'#a796b8';c.lineWidth=1;
   c.beginPath();c.ellipse(ax,ay,2+13*u,2+7*u,0,0,2*PI);c.stroke();c.restore();
  }
 }
}
export function chestArt(c,s,prop,p){
 const x=p.x*T+8,y=p.y*T+16,open=s.gear>s.r,u=phase(s,p,.48);
 if(!open||u===1){prop(c,open?'openChest':'chest',x,y,19);return;}
 prop(c,'chest',x,y,19);piece(c,prop,'openChest',x,y,19,0,0,19,19*smooth(u));
 motes(c,x,y-13,u,'#eed18a');
}
export function relicArt(c,s,prop,name,x,y){
 const u=phase(s,s.map.end,.6);
 if(!s.broken[s.r]){prop(c,name,x,y+Math.round(Math.sin(s.clock*3)),20);return;}
 stamp(c,x-3,y+3,6,2,'#574850');
 if(u===1)return;
 c.save();c.globalAlpha=1-u;
 for(let i=0;i<4;i++){
  const side=i%2?1:-1;
  piece(c,prop,name,x+side*u*(4+i),y-5*Math.sin(u*PI)+u*u*(i+2),20,i%2*10,Math.floor(i/2)*10,10,10);
 }
 c.restore();motes(c,x,y-7,u,'#edc983');
}

export function shrineMotion(c,s,art){
 const {prop,landmarks}=art,lock=s.map.secret,{mouth,marks}=lock,r=s.map.region;
 const x=mouth.x*T+8,y=mouth.y*T+14,open=s.open[r],u=open?phase(s,lock,.9):0,v=smooth(u);
 const at=(p)=>[p.x*T+8,p.y*T+13];
 if(r===0||r===2||r===5)for(const side of [-1,1])prop(c,'stone',x+side*15,y-4,17);
 if(r===1){
  // A siding climbs one tile into the solid bank, where the empty wagon parks.
  for(let i=-16;i<=24;i+=5)stamp(c,x+i,y-6-Math.max(0,i)*.67,3,7,'#756657');
  for(const off of [-6,0])line(c,[[x-18,y+off],[x,y+off],[x+25,y+off-17]],'#a7a8a0',1.3);
 }
 if(r===3){
  stamp(c,x-20,y-21,40,19,'#93a9a2');
  for(let i=-20;i<=20;i+=10)stamp(c,x+i,y-22,2,22,'#786f68');
  stamp(c,x-20,y-23,42,2,'#7b7166');
 }
 if(r===4)prop(c,'hull',x-6*(1-v),y-3*v,39);
 if(r===5)prop(c,'wellCrane',x,y,29);
 if(open){
  stamp(c,x-9,y-11,18,14,'#494c4c');
  for(let i=0;i<3;i++)stamp(c,x-8+i,y-2+i*2,16-i*2,1,'#b2a78e');
  if(r===0)drawLandmark(c,landmarks,3,x,y+2,37);
 }
 if(r===0){
  if(v<1){
   const h=24*(1-v);
   c.save();c.beginPath();c.rect(x-10,y-19,20,h);c.clip();stamp(c,x-10,y-19,20,24,'#81b5b1');
   for(let i=0;i<7;i++)stamp(c,x-9+i*3,y-19+(s.clock*13+i*3)%8,1,12,'#c1d9ca');c.restore();
   stamp(c,x-11,y-19+h,22,1,'#cee3d4');
  }
  const [a,b]=at(marks[0]);
  // Keep the side rails planted while the gate descends between them.
  piece(c,prop,'sluiceGate',a,b,23,0,0,6,23);piece(c,prop,'sluiceGate',a,b,23,17,0,6,23);
  if(v<1)piece(c,prop,'sluiceGate',a,b+v*16,23,6,0,11,23-v*16);
  if(!open)prop(c,'thorn',a,b,15);else cutLeaves(c,a,b-4,u);
 }else if(r===1){
  prop(c,'cart',x+24*v,y-16*v,25);
  const [a,b]=at(marks[0]),pin=b-16;
  prop(c,'signalPost',a,b,23);
  hinge(c,a,pin,-.96*v,()=>{
   stamp(c,a-1,pin-1,11,3,'#665746');stamp(c,a+1,pin,8,1.5,open?'#97b17c':'#d67d65');
   stamp(c,a+7,pin,2,1.5,'#f1dab2');
  });
 }else if(r===2){
  prop(c,'liftFrame',x,y-2,32);
  const loadY=y-1-v*17;
  line(c,[[x,y-27],[x,loadY-13]],'#7b6856',1);
  prop(c,'barrier',x,loadY,17);
  const [a,b]=at(marks[0]);prop(c,'anchor',a,b,17);
  if(open&&u<1)line(c,[[a,b-8],[mix(a,x,v),mix(b-8,y-27,v)]],'#b49871',1);
 }else if(r===3){
  // The pot settles against the greenhouse sill behind the opened stair.
  prop(c,'moonPot',x+11*v,y+1-16*v,21);
  if(open&&u<1)motes(c,x,y,u,'#b69776');
 }else if(r===4){
  if(v<1){
   c.save();c.globalAlpha=1-v;
   for(let i=0;i<3;i++)stamp(c,x-22+i*3+(i%2?1:-1)*15*v,y-8+i*4,38,2,'#cddfd1');
   c.restore();
  }
  marks.forEach((p,i)=>brazier(c,s,prop,p,open||!!(s.lamps&(1<<i))));
 }else{
  const by=y-4-15*v;
  line(c,[[x,y-25],[x,by-4]],'#9c815f');stamp(c,x-3,by-5,6,6,'#735b4d');
  stamp(c,x-2,by-4,4,4,'#be9b6f');
  const [a,b]=at(marks[0]);stamp(c,a-1,b-14,2,14,'#806b59');stamp(c,a-3,b-1,6,2,'#927b62');
  hinge(c,a,b-11,PI*1.5*v,()=>{
   for(let i=0;i<4;i++){
    c.save();c.translate(a,b-11);c.rotate(i*PI/2);
    stamp(c,1,-2,7,3,'#71896d');stamp(c,3,-2,4,1,'#e3d6ab');c.restore();
   }
  });
  stamp(c,a-1,b-12,2,2,'#b98a64');
 }
}
