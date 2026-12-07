import {drumStamp} from './worldtree-landmark-art.js?v=secrets194b';
import {foundryPiece,foundryGround,shaftWater,hopperLoad} from './worldtree-foundry-art.js?v=secrets194b';
import {craft,polygon} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {excavationMouth} from './worldtree-neti.js?v=home100';
import {WINCH,YARD,SPAN} from './worldtree-journey-world.js?v=secrets194b';
import {pit,grate,cartPosition,excavationDrive,BRIDGE_TIME,PIN_FALL} from './worldtree-mine.js?v=secrets194b';

const T=32,TAU=2*Math.PI;
const ink='#34343e',iron='#51545d',edge='#a9a198',copper='#bc8258',gold='#f1c880',mint='#a9d6b4';
const xy=p=>[(p.x+.5)*T,(p.y+.5)*T];
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function stroke(c,pts,color,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function disk(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function wheel(c,x,y,r,angle){
 disk(c,x,y+2,r+1,ink);disk(c,x,y,r,copper);disk(c,x,y,r-2,iron);
 for(let i=0;i<4;i++){const t=angle+i*Math.PI/2;stroke(c,[[x,y],[x+(r-2)*Math.cos(t),y+(r-2)*Math.sin(t)]],edge,2);}
 disk(c,x,y,2,gold);
}
function lamp(c,x,y,lit){
 box(c,x-4,y-4,8,8,ink);box(c,x-2,y-3,4,5,lit?mint:copper);box(c,x-1,y-2,2,2,lit?'#eef9ce':gold);
}
function rail(c,path){
 const pts=path.map(([x,y])=>[(x+.5)*T,(y+.5)*T]);
 stroke(c,pts.map(([x,y])=>[x+2,y+5]),'#39484d',19);
 stroke(c,pts,'#667066',18);
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],d=Math.hypot(xx-x,yy-y),dx=(xx-x)/d,dy=(yy-y)/d;
  for(let n=25;n<d;n+=45){
   const a=Math.round(x+dx*n),b=Math.round(y+dy*n);
   stroke(c,[[a-4,b+4],[a-4,b+19]],'#424e51',4);
   stroke(c,[[a-4,b+17],[a+7,b+7]],'#777264',3);
  }
  for(let n=0;n<d;n+=9){
   const a=x+dx*n,b=y+dy*n;stroke(c,[[a-dy*8,b+dx*8],[a+dy*8,b-dx*8]],'#604f50',4);
   stroke(c,[[a-dy*7,b+dx*7-1],[a+dy*7,b-dx*7-1]],'#967459',1);
  }
  for(const side of [-1,1]){
   const ax=-dy*5*side,ay=dx*5*side;
   stroke(c,[[x+ax,y+ay],[xx+ax,yy+ay]],ink,4);
   stroke(c,[[x+ax,y+ay-1],[xx+ax,yy+ay-1]],edge,2);
  }
 }
}
function grid(c,p){
 const [x,y]=xy(p);box(c,x-15,y-16,30,32,iron);
 box(c,x-13,y-13,26,26,'#30343d');
 for(let i=-11;i<=11;i+=5){box(c,x+i,y-12,2,25,'#a5a19b');box(c,x+i+2,y-12,1,25,'#575760');}
 box(c,x-15,y-12,30,3,'#837a75');box(c,x-15,y+9,30,3,edge);
}
export function mineFloor(c,map,art){
 if(map.region!=='dig')return;
 foundryGround(c,map,art);
 if(map.id==='gallery'||map.id==='cache')shaftWater(c,map,pit);
 for(const p of [WINCH.grate,YARD.grate])if(grate(map.id,p))grid(c,p);
 if(map.id==='cache'){
  rail(c,YARD.siding);rail(c,YARD.receiving);rail(c,YARD.stem);
  const [x,y]=YARD.siding.at(-1).map(n=>(n+.5)*T);
  box(c,x+4,y-11,6,23,ink);box(c,x+3,y-10,4,21,copper);
  for(let i=-8;i<10;i+=6)box(c,x+3,y+i,4,2,gold);
  stroke(c,[[x+10,y-16],[x+17,y-9]],'#cea07a',2);stroke(c,[[x+17,y-16],[x+10,y-9]],'#cea07a',2);
 }else if(map.id==='gallery'){
  for(const [col,dir] of [[SPAN.left,1],[SPAN.right,-1]]){
   const x=(col+.5)*T+dir*11,y=(SPAN.lane+.5)*T;
   box(c,x-3,y-14,6,28,iron);for(const d of [-9,8]){box(c,x-4,y+d-2,8,4,copper);box(c,x-2,y+d-2,4,2,gold);}
   for(const n of [8,15])stroke(c,[[x-dir*(n+3),y-4],[x-dir*n,y],[x-dir*(n+3),y+4]],'#e5c48b',2);
  }
 }
}
function winch(c,s,art){
 const [px,py]=xy(WINCH.pin),[gx,gy]=xy(WINCH.drum),t=s.pinAt===null?(s.rig.open?1:0):Math.min(1,(s.clock-s.pinAt)/PIN_FALL);
 // The gate pulley sits above its lintel, so the lifted cable clears the opening.
 const pulleyX=21.5*T,level=py-14,gateLevel=8.5*T-25,droop=t*10+2,cable=s.flashUntil>s.clock?'#ecc99a':s.rig.exposed?'#c5ab86':'#998e7e';
 for(const [color,width,dy] of [[ink,4,1],[cable,2,0]]){
  c.beginPath();c.moveTo(gx,gy-6);c.quadraticCurveTo(gx+droop*.4,py+13,gx,level+dy);
  c.quadraticCurveTo((gx+px)/2,level+dy+droop,px,level+dy);
  c.quadraticCurveTo((px+pulleyX)/2,level+dy+droop,pulleyX,gateLevel+dy);
  c.lineTo(pulleyX,8.55*T-Math.round(t*24));c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 for(const x of [gx,px])wheel(c,x,level,5,t*2);
 wheel(c,pulleyX,gateLevel,5,t*2);
 const lift=t*t*19;
 box(c,px-10,py-13,20,28,'#3f434c');box(c,px-8,py-12,3,26,'#807c79');
 stroke(c,[[px,level],[px,level+lift]],ink,3);
 stroke(c,[[px-1,level],[px-1,level+lift]],copper,1);
 craft(c,art,'gateMass',px,py+2+lift,.76);
 if(!s.rig.open&&s.pinAt===null){
  box(c,px-10,py+1,20,3,s.rig.exposed?gold:iron);
  disk(c,px,py+2,5,s.rig.exposed?'#bd6961':'#665b5e');disk(c,px,py+2,2,s.rig.exposed?'#ffe4a4':'#8c7870');
 }
 const [sx,sy]=[(21+.5)*T,(8+.5)*T];
 for(const side of [-15,13])box(c,sx+side,sy-16,3,32,ink);
 for(let i=0;i<5;i++){const y=sy-12+i*5-Math.round(t*24);if(y<sy-13)continue;box(c,sx-12,y,24,4,'#667079');box(c,sx-12,y,23,1,edge);}
 lamp(c,sx+18,sy-12,!!s.rig.open);
}
function excavationGate(c,x,y,lift){
 c.save();c.translate(x,y);
 polygon(c,[[-23,9],[-2,-3],[17,-12],[23,0],[7,12],[-16,18]],'#968e78','#5b5c53');
 for(const x of [-14,-7,0])stroke(c,[[x,7-x*.4],[x+5,12-x*.4]],'#b3ab8d');
 polygon(c,[[-9,10],[-9,-16],[-4,-25],[12,-34],[21,-32],[23,-27],[23,3],[13,10],[12,-23],[7,-22],[0,-16],[-1,6]],'#827e6d',ink);
 stroke(c,[[-8,-16],[-3,-24],[12,-32],[20,-30]],'#c2b89a',2);
 const opening=[[-5,-16],[14,-26],[14,3],[-5,14]];
 polygon(c,opening,'#394641');
 c.save();c.beginPath();c.moveTo(...opening[0]);for(const pt of opening.slice(1))c.lineTo(...pt);c.closePath();c.clip();
 // The bottom shoe of the shutter clears the same sill that Butter crosses.
 c.translate(0,-Math.round(lift*34));
 for(let n=0;n<6;n++){
  const yy=-19+n*6;
  polygon(c,[[-6,yy],[15,yy-12],[15,yy-6],[-6,yy+6]],n%2?'#778078':'#687570',ink);
  stroke(c,[[-5,yy+1],[14,yy-10]],'#aeb09a');
 }
 stroke(c,[[-4,10],[13,0]],'#c29868',3);c.restore();
 for(const [xx,yy] of [[-7,14],[15,2]]){
  stroke(c,[[xx,yy-31],[xx,yy]],'#535d56',3);stroke(c,[[xx-1,yy-30],[xx-1,yy-2]],'#a1a28a');
  box(c,xx-3,yy-1,6,3,'#8f826c');
 }
 lamp(c,20,-15,lift===1);c.restore();
}
function rack(c,s,art){
 const [fx,fy]=YARD.stem.at(-1).map(n=>(n+.5)*T),sign=s.rig.track==='receiving'?1:-1;
 stroke(c,[[fx-12,fy],[fx,fy],[fx+15,fy+sign*15]],'#51413d',5);
 stroke(c,[[fx-12,fy],[fx,fy],[fx+15,fy+sign*15]],gold,3);
 const [lx,ly]=xy(YARD.lever);
 stroke(c,[[lx,ly-10],[lx-8,ly-18],[lx-8,fy+10],[fx,fy]],'#775e55',2);
 // The two indicators share the lever's motion and can be read from the work platform.
 const top=s.rig.track==='siding',loaded=!!s.cart?.loaded||s.rig.freight;
 box(c,lx+8,ly-17,15,12,'#53635f');box(c,lx+9,ly-16,13,10,'#969e89');
 for(const [n,on] of [[0,top],[1,!top]]){
  const yy=ly-14+n*5;
  stroke(c,[[lx+11,yy+1],[lx+14,yy+1],[lx+17,yy-1],[lx+20,yy-1]],on?'#f1cf8e':'#697c72',2);
 }
 if(loaded){box(c,lx+11,ly-17,4,2,'#ffe0a1');box(c,lx+17,ly-17,4,2,'#ffe0a1');}
 hopperLoad(c,s,art);
 const [dockX,dockY]=xy(YARD.dock),[mouthX,mouthY]=xy(excavationMouth);
 const {tip,ore,lift}=excavationDrive(s),panX=dockX+24,panY=dockY-1+lift*12,railY=dockY-40;
 excavationGate(c,mouthX,mouthY,lift);
 for(const ax of [panX,mouthX+3]){
  box(c,ax+4,railY,4,19,'#686e62');stroke(c,[[ax+5,railY+13],[ax-3,railY+1]],'#878a75',3);
 }
 const gateY=mouthY-8-lift*34;
 const cord=[[panX,panY-16],[panX,railY],[mouthX+3,railY],[mouthX+3,gateY]];
 stroke(c,cord,ink,3);stroke(c,cord,'#ceac79',1.5);
 for(const ax of [panX,mouthX+3])wheel(c,ax,railY,4,lift*3);
 box(c,mouthX,gateY-1,7,3,copper);
 stroke(c,[[panX-10,panY],[panX,panY-16],[panX+10,panY]],'#696c61',2);
 polygon(c,[[panX-12,panY-2],[panX+12,panY-2],[panX+8,panY+3],[panX-7,panY+3]],'#9a8d74',ink);
 stroke(c,[[panX-11,panY-2],[panX+11,panY-2]],'#d5bd90',2);
 const [bx,by]=xy(YARD.brake);
 box(c,bx-12,by+8,24,5,ink);box(c,bx-5,by+8,10,4,'#bf695e');box(c,bx-3,by+8,6,1,gold);
 const p=cartPosition(s),x=(p.x+.5)*T,y=(p.y+.5)*T+(s.cart?Math.round(Math.sin(s.clock*30)*.8):0);
 const settling=s.cartRest?Math.max(0,1-(s.clock-s.cartRest.time)/.35):0,shift=Math.round(Math.sin(settling*Math.PI*2)*settling*2);
 c.save();c.translate(x+9,y+5+shift);c.rotate(tip*.47);foundryPiece(c,art,'bucket',-9,4,.57);c.restore();
 if(s.cart){for(const dx of [-11,10])wheel(c,x+dx,y+6,3,s.clock*10);}
 if(!s.rig.docked||s.cart?.loaded)foundryPiece(c,art,'ore',x,y-6+shift,.53);
 if(s.rig.docked){
  const xx=dockX+(panX-dockX)*ore+tip*(1-ore)*3;
  const yy=dockY-6+(panY-dockY+4)*ore-Math.sin(ore*Math.PI)*9;
  foundryPiece(c,art,'ore',xx,yy,.53-.15*ore);
 }
 if(s.rig.freight)foundryPiece(c,art,'ore',panX+4,panY-4,.27);
 freightBuffer(c,s);
}
// The lost load falls into the shaft below the bumper. An empty truck raises
// dust only; it must never manufacture an ore spill. No collectible or collider.
function freightBuffer(c,s){
 const e=s.events.findLast(e=>e.type==='oreSpill');if(!e)return;
 const age=s.clock-e.t;if(age<0||age>=.65)return;
 const u=age/.65,[x,y]=xy(e.at);c.save();c.globalAlpha=Math.min(1,(1-u)*3);
 if(e.loaded)for(let i=0;i<5;i++){
  const xx=x+(i-2)*(4+u*9),yy=y-8+u*u*(38+i%3*5)-Math.sin(u*Math.PI)*(3+i%2*2);
  polygon(c,[[xx-2,yy],[xx,yy-3],[xx+3,yy-1],[xx+2,yy+2]],'#d7b78a','#887a66');
 }else for(const side of [-1,1])box(c,x+side*(5+u*10),y+9-u*4,3,2,'#aba18c');
 c.restore();
}
function bridge(c,s){
 const deployed=s.latches.has('practice'),f=deployed?1:s.bridgeAt===null?0:Math.min(1,(s.clock-s.bridgeAt)/BRIDGE_TIME);
 const right=SPAN.right*T,y=SPAN.lane*T,end=right-96*f;
 const spillX=(SPAN.left+1.37)*T,lip=SPAN.top*T,flow=Math.floor(s.clock*6)%3;
 box(c,spillX-8,lip-6,16,13,'#4f6669');box(c,spillX-9,lip-7,18,4,'#a6927c');
 box(c,spillX-6,lip-1,12,9,'#87a6a0');box(c,spillX-4,lip+3,8,13,'#789a99');
 for(let k=0;k<3;k++)stroke(c,[[spillX-3+k*3,lip+3+((k+flow)%3)*2],[spillX-3+k*3,lip+12+((k+flow)%3)*2]],'#afc3ac');
 for(let k=0;k<3;k++)stroke(c,[[spillX-10+k*6,lip+16+((flow+k)%2)],[spillX-7+k*6,lip+17],[spillX-4+k*6,lip+16]],'#95b0a4');
 const drumX=right-2,drumY=y+38;
 // The accordion bridge winds around the drum below its right abutment.
 // The two visible gears make opposite turns as the actual deck unrolls.
 for(const [x,yy,r,angle] of [[drumX-2,drumY,13,f*2.4],[drumX+17,drumY+4,7,-f*4.7]]){
  disk(c,x,yy+2,r+2,'#45585c');
  for(let n=0;n<10;n++){
   const a=angle+n*TAU/10,u=Math.cos(a),v=Math.sin(a);
   stroke(c,[[x+u*(r-2),yy+v*(r-2)],[x+u*(r+2),yy+v*(r+2)]],'#b39877',4);
  }
  wheel(c,x,yy,r,angle);
 }
 stroke(c,[[drumX+16,drumY+10],[drumX+35,drumY+10],[drumX+46,drumY+3]],'#77887c',3);
 for(const dy of [3,27]){
  if(f>0){stroke(c,[[right+3,y+dy],[end,y+dy]],ink,3);stroke(c,[[right+3,y+dy-1],[end,y+dy-1]],'#c3ab85',1);}
 }
 for(let i=0;i<12;i++){
  const folded=Math.max(0,Math.min(1,f*12-i)),x=Math.round(right-i*8*folded+2*(1-folded));
  if(folded===0&&i>Math.ceil(f*12)+2)continue;
  const ww=Math.round(3+folded*5),lift=Math.round((1-folded)*6);
  box(c,x-ww,y+4-lift,ww,23+lift,ink);box(c,x-ww+1,y+5-lift,ww-1,20+lift,i%3===0?'#929b88':'#a7a995');
  box(c,x-ww+1,y+5-lift,ww-1,2,'#d1c3a0');
  if(i%3===0&&folded>.4)stroke(c,[[x-5,y+20],[x-2,y+17]],'#838a78',2);
  for(const dy of [7,24])box(c,x-2,y+dy-lift,2,2,'#8e806a');
 }
 const [x,yy]=xy(SPAN.winch);
 stroke(c,[[right+1,y+25],[right+8,y+27],[x-10,yy+4]],iron,3);
}
export function mineUnderlay(c,s,art){
 if(s.scene==='entry')winch(c,s,art);
 if(s.scene==='cache')rack(c,s,art);
 if(s.scene==='gallery')bridge(c,s);
}
export function machineProp(c,s,o,art){
 const [x,y]=xy(o);
 if(o.kind==='drum'||o.kind==='bridgeWinch'){
  foundryPiece(c,art,'brake',x,y+11,.66);
  const start=o.kind==='drum'?s.pinAt:s.bridgeAt,t=start===null?0:(s.clock-start)*6;
  const hx=x+6+Math.cos(t-.8)*7,hy=y-6+Math.sin(t-.8)*7;
  stroke(c,[[x+6,y-6],[hx,hy]],ink,3);stroke(c,[[x+6,y-7],[hx,hy-1]],gold,2);disk(c,hx,hy,2.5,'#ba7864');
  if(o.kind==='drum'&&!s.rig.open)drumStamp(c,s,x,y);return true;
 }
 if(o.kind==='lever'){
  craft(c,art,'turnoutBody',x,y+11);
  const side=s.rig.track==='receiving'?1:-1;
  const change=s.events.findLast(e=>e.type==='switch');
  const age=change?s.clock-change.t:1,tilt=side*(age<.16?Math.sin((age/.16-.5)*Math.PI):1);
  const hx=x+tilt*8,hy=y-8-Math.round((1-Math.abs(tilt))*2);
  stroke(c,[[x,y+5],[hx,hy]],ink,4);stroke(c,[[x,y+3],[hx,hy]],edge,2);
  disk(c,hx,hy,4,'#885f57');disk(c,hx-1,hy-1,2.5,'#db987b');return true;
 }

 if(o.kind==='dock'){
  // Paint the rim only; the moving cart comes to rest inside it.
  for(const dx of [-15,12]){box(c,x+dx,y-11,3,21,copper);box(c,x+dx,y-12,3,3,gold);}
  lamp(c,x-14,y+10,excavationDrive(s).lift===1);return true;
 }
 return false;
}
