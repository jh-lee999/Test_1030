// Butter holds both forks on the same side of her cheek in all four views.
// Muzzle and projectile share the same point in native 32 px world coordinates.
import {DIRECTIONS} from './worldtree-world.js?v=relic23';

const T=32,TAU=Math.PI*2,unit=n=>Math.min(1,Math.max(0,n));
const grip={
 left:{mouth:[-21,-18],hand:[-12,-8],width:5},
 right:{mouth:[21,-18],hand:[12,-8],width:5},
 up:{mouth:[18,-34],hand:[13,-14],width:5},
 down:{mouth:[-7,-2],hand:[-11,-10],width:5}
};
function block(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function thread(c,x0,y0,x1,y1,color,width=1){
 let x=Math.round(x0),y=Math.round(y0);const endX=Math.round(x1),endY=Math.round(y1);
 const dx=Math.abs(endX-x),dy=-Math.abs(endY-y),sx=x<endX?1:-1,sy=y<endY?1:-1;let error=dx+dy;
 c.fillStyle=color;
 for(;;){
  c.fillRect(x,y,width,width);if(x===endX&&y===endY)break;
  const twice=2*error;if(twice>=dy){error+=dy;x+=sx;}if(twice<=dx){error+=dx;y+=sy;}
 }
}
export function slingRecoil(age){
 return age>=0&&age<.13?Math.sin(unit(age/.055)*Math.PI/2)*(1-unit((age-.055)/.075))*2:0;
}
export function firingSling(c,x,feet,face,age){
 const [dx,dy]=DIRECTIONS[face],{mouth,hand,width}=grip[face];
 const mx=x+mouth[0],my=feet+mouth[1],hx=x+hand[0],hy=feet+hand[1];
 const travel=age<.065?1-unit(age/.065):-Math.sin(unit((age-.065)/.095)*TAU)*(1-unit((age-.065)/.095))*.27;
 const backX=mx-dx*(3+travel*9),backY=my-dy*(3+travel*9);
 const ax=mx+dy*width,ay=my-dx*width,bx=mx-dy*width,by=my+dx*width;
 const ox=(ax+hx)*.5-dx,oy=(ay+hy)*.5-dy,px=(bx+hx)*.5-dx,py=(by+hy)*.5-dy;
 thread(c,hx-dx*2,hy-dy*2,ox,oy,'#674f45',3);thread(c,ox,oy,ax,ay,'#674f45',3);
 thread(c,hx,hy,px,py,'#6b5148',3);thread(c,px,py,bx,by,'#6b5148',3);
 thread(c,hx,hy,ox+1,oy,'#d6a46c',2);thread(c,ox+1,oy,ax+1,ay,'#e5bd81',1);
 thread(c,px,py,bx,by,'#bc9267',2);
 thread(c,ax,ay,backX,backY,'#73534d');thread(c,bx,by,backX,backY,'#805c50');
 block(c,ax-1,ay,3,2,'#dca789');block(c,bx-1,by,3,2,'#e8b495');
 block(c,backX-1,backY-1,4,3,'#9d6956');block(c,backX,backY-1,2,1,'#d6a181');
 block(c,hx-2,hy-1,5,4,'#956d58');block(c,hx-2,hy-2,4,3,'#f2bd91');block(c,hx-1,hy-2,2,1,'#ffe0af');
 if(age<.078){block(c,backX-dx*2-1,backY-dy*2-1,3,3,'#edb48a');}
}
const endHeight=surface=>surface==='earth'||surface==='water'?.70:surface==='foe'||surface==='shield'?.48:.57;
export function slingFlight(c,shot,age){
 if(age<0||age>=shot.flight)return;
 const [dx,dy]=DIRECTIONS[shot.face],{mouth}=grip[shot.face],u=unit(age/shot.flight);
 const ex=(shot.to.x+.5)*T,ey=(shot.to.y+endHeight(shot.surface))*T;
 let ax=(shot.from.x+.5)*T+mouth[0],ay=(shot.from.y+.88)*T+mouth[1];
 // At arm's length the stone can't fly backwards from the end of the fork.
 if((ex-ax)*dx+(ey-ay)*dy<3){ax=ex-dx*3;ay=ey-dy*3;}
 const x=ax+(ex-ax)*u,y=ay+(ey-ay)*u-Math.sin(Math.PI*u)*2;
 if(Math.hypot(ex-ax,ey-ay)>35&&u>.16&&u<.9)block(c,x-2,y+7+Math.sin(u*Math.PI)*2,4,1,'#746e5d65');
 thread(c,x-dx*8,y-dy*8,x-dx*3,y-dy*3,'#e6cea2');
 block(c,x-2,y-2,5,4,'#725e50');block(c,x-2,y-2,3,2,'#d4ab73');block(c,x-1,y-2,2,1,'#ffe5a3');
}
function ripple(c,x,y,r,color){
 c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.ellipse(x,y,r,r*.37,0,0,TAU);c.stroke();
}
function goldGlint(c,x,y,size){
 const r=Math.round(size);
 block(c,x-r,y,2*r+1,2,'#886545');block(c,x,y-r,2,2*r+1,'#886545');
 block(c,x-r+1,y,2*r-1,1,'#ffda89');block(c,x,y-r+1,1,2*r-1,'#ffe9a3');
 block(c,x-1,y-1,3,3,'#fff3bc');
}
export function openingGlint(c,feet,face,fraction,quiet){
 const side=face==='left'?-1:1;
 const lift=quiet?0:Math.round(2*Math.sin(Math.min(1,fraction/.24)*Math.PI));
 c.save();c.globalAlpha=Math.min(1,(1-fraction)*9);
 goldGlint(c,feet.x+side*11,feet.y-24-lift,3+lift);c.restore();
}
const overhead=new Set(['drop','pumpkin','seed','ember','thorn']);
export function incomingHit(c,e,age,quiet){
 if(age<0||age>=.37)return;
 const x=(e.at.x+.5)*T,y=(e.at.y+.88)*T,u=age/.37;
 const dx=(e.from?.x??e.at.x)-e.at.x,dy=(e.from?.y??e.at.y)-e.at.y,d=Math.hypot(dx,dy);
 c.save();c.globalAlpha=Math.min(1,(1-u)*3);
 if(d>.18&&!overhead.has(e.kind)){
  const nx=dx/d,ny=dy/d,motion=quiet?0:u*4,px=x+nx*(13+motion),py=y-19+ny*(13+motion);
  for(const side of [-1,1]){
   const sx=px-ny*side*8-nx*3,sy=py+nx*side*8-ny*3;
   const bx=px-ny*side*4,by=py+nx*side*4;
   thread(c,sx,sy,bx,by,'#984d58',3);thread(c,bx,by,px,py,'#984d58',3);
   thread(c,sx,sy,bx,by,'#f3a490',2);thread(c,bx,by,px,py,'#f7bba0');
  }
  thread(c,px+nx*3,py+ny*3,px+nx*9,py+ny*9,'#984d58',3);
  thread(c,px+nx*3,py+ny*3,px+nx*8,py+ny*8,'#ffe2a7',2);
 }else{
  const r=quiet?9:6+u*8,cool=e.kind==='drop';
  ripple(c,x,y,r,cool?'#e4ecce':'#f4c49b');
  for(const side of [-1,1]){
   const sx=x+side*r,sy=y-3-(quiet?1:4*Math.sin(u*Math.PI));
   thread(c,sx,sy,sx+side*2,sy-3,cool?'#7faeaf':'#a95f64',2);
   block(c,sx,sy-1,2,2,cool?'#d9ead1':'#ffdcaa');
  }
 }
 c.restore();
}
export function slingImpact(c,e,age,quiet=false){
 const water=e.surface==='water',duration=water?.36:.23;if(age<0||age>=duration)return;
 const [dx,dy]=DIRECTIONS[e.face],x=(e.at.x+.5)*T,y=(e.at.y+endHeight(e.surface))*T,u=unit(age/duration);
 c.save();c.globalAlpha=Math.min(1,(1-u)*2.4);
 if(e.counter){
  const radius=quiet?9:5+u*10;
  goldGlint(c,x+dy*radius-dx*3,y-dx*radius-dy*3,4);
  goldGlint(c,x-dy*radius+dx*4,y+dx*radius+dy*4,3);
 }
 if(water){
  ripple(c,x,y+1,3+u*12,'#b9dace');if(u>.2)ripple(c,x,y+1,1+(u-.2)*10,'#91b5ae');
  for(const side of [-1,1]){const xx=x+side*(2+u*8),yy=y-Math.sin(u*Math.PI)*7;block(c,xx,yy,2,3,'#d7e5ca');}
 }else if(e.surface==='shield'||e.surface==='metal'){
  const shield=e.surface==='shield',light=shield?'#ffe3a6':'#fff0b3',edge=shield?'#cb8a85':'#bf9961';
  for(const side of [-1,1]){
   const v=3+u*11,sx=x-dx*v+dy*side*v*.64,sy=y-dy*v-dx*side*v*.64;
   thread(c,sx,sy,sx+dx*3-dy*side*2,sy+dy*3+dx*side*2,light,1);
   block(c,x-dx*(2+u*9)+dy*side*8,y-dy*(2+u*9)-dx*side*8,2,2,edge);
  }
  if(shield&&u<.6){
   const a=Math.atan2(-dy,-dx);c.beginPath();c.ellipse(x,y,7+u*5,7+u*5,0,a-.9,a+.9);c.strokeStyle='#ebbc9d';c.lineWidth=2;c.stroke();
  }
 }else if(e.surface==='cloth'){
  for(const side of [-1,1]){const xx=x+side*(1+u*5),yy=y+u*6;thread(c,xx,yy,xx+side*2,yy+2,side>0?'#c4aba9':'#8e7889',1);}
 }else if(e.surface==='foe'){
  for(const [i,d] of (quiet?[-1,1]:[-1,1,-1]).entries()){
   const span=3+u*(9+i*2),a=x+dx*span+dy*d*(4+i),b=y+dy*span-dx*d*(4+i);
   thread(c,a,b,a+dx*3+dy*d*2,b+dy*3-dx*d*2,i===1?'#ffe2ac':'#edb285',2);
  }
  if(u<.32){thread(c,x-3+dy,y+2-dx,x+3-dy,y-2+dx,'#fff0be',2);}
 }else{
  const wood=e.surface==='wood',stone=e.surface==='stone',n=quiet?2:wood||stone?4:2;
  for(let i=0;i<n;i++){
   const side=i%2?1:-1,v=2+(i+1)*u*2.8,xx=x-dx*v+dy*side*v,yy=y-dy*v-dx*side*v-Math.sin(u*Math.PI)*(i%3+2);
   if(wood)thread(c,xx,yy,xx+side*(2+i%2),yy-2,i%2?'#ccae80':'#a58865');
   else{block(c,xx,yy,i%2?2:3,2,stone?'#9b9e88':'#b6a582');if(i%2===0)block(c,xx,yy,2,1,stone?'#ddcfac':'#d4c199');}
  }
 }
 if(!water&&e.surface!=='cloth'&&e.surface!=='earth'&&u<.23){
  block(c,x-1,y-3,2,6,'#ffe6b0');block(c,x-3,y-1,6,2,'#ffe6b0');
 }
 c.restore();
}
