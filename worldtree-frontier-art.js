import {drawActorFrame} from './worldtree-actor-ink.js?v=ground205';
import {facingColumn} from './worldtree-facing.js?v=turn11';
import {polygon,stroke,rect} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {groundPixel} from './worldtree-patrol.js?v=utility204';
import {forkPosition,hookable} from './worldtree-thorn.js?v=utility204';

const TAU=Math.PI*2,cap=n=>Math.min(1,Math.max(0,n));
const rgb={ink:'#74586b',ruby:'#a34059',red:'#c95d6b',light:'#edb3a4',milk:'#f6e6cf'};
function jewel(c,x,y,r,bright=true){
 polygon(c,[[x,y-r*1.45],[x+r*.83,y-r*.24],[x+r*.50,y+r*.55],[x-r*.12,y+r*1.18],[x-r*.78,y+r*.05]],bright?'#a23f58':'#a96e7c',rgb.ink);
 polygon(c,[[x,y-r*1.4],[x+r*.45,y-r*.28],[x-r*.1,y+r*.43],[x-r*.53,y]],bright?'#da6976':'#bc8993');
 rect(c,x-r*.10,y-r*.65,Math.max(1,r*.25),1,bright?'#f6c6aa':'#d4b49e');
}
const lifts={5:3,6:6,7:7,8:3,9:-1,10:-2,11:-5};
function hand(face,pose){
 const d=lifts[pose]??0;
 return face==='down'?[36-d*.43,51-d*.4]:face==='left'?[34-d*.85,50-d*.43]:face==='right'?[59+d*.70,49-d*.43]:[58+d*.48,50-d*.48];
}
export function thornfork(c,art,x,y,angle,width,tension=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(width/96,width/96);c.translate(-46,-64);
 const pull=[44-tension*7,39+tension*10];
 stroke(c,[[19,12],pull,[67,6]],'#aa788880',1.15);
 if(art.uros?.naturalWidth===1152)c.drawImage(art.uros,0,384,96,96,0,0,96,96);
 else{
  stroke(c,[[44,83],[46,61],[46,48],[32,34],[19,12]],'#8e7884',5);
  stroke(c,[[44,82],[46,62],[46,48],[32,34],[19,12]],'#e7d6cb',2.6);
  stroke(c,[[46,49],[57,34],[66,20],[67,6]],'#eadbcf',3.7);
 }
 if(tension>.35){jewel(c,pull[0],pull[1],2.5+tension);rect(c,pull[0]-1,pull[1]-1,2,1,'#ffe3ad');}c.restore();
}
export function frontierFrame(c,art,x,feet,size,face,pose,options={}){
 const armed=options.armed!==false,clock=options.clock??0,quiet=options.quiet??true;
 if(art.uros?.naturalWidth!==1152){
  const sx=!armed&&art.cast?.naturalWidth===256?160:face==='left'?80:0;
  if(art.uros)c.drawImage(art.uros,pose*80,facingColumn[face]*80,80,80,Math.round(x-size/2),Math.round(feet-size*.8),size,size);
  else c.drawImage(art.cast,sx,384,80,80,Math.round(x-size/2),Math.round(feet-size*.8),size,size);
  return;
 }
 const k=size/96,left=Math.round(x-size*.5),top=Math.round(feet-size*86/96),[hx,hy]=hand(face,pose);
 const back=face==='up'||face==='right',angle=face==='up'?.27:face==='right'?.34:face==='left'?-.39:-.36;
 const fork=()=>thornfork(c,art,left+hx*k,top+hy*k,angle+(options.throwing?-.46:(pose===5||pose===6?-.15:0)),size*.80,options.tension??0);
 if(options.gems!==false){
  const d=face==='left'?-1:1,time=quiet?0:clock;
  jewel(c,x+d*(30+Math.sin(time*.9)*1.8)*k,top+(25+Math.sin(time*1.3)*2)*k,3.3*k);
  jewel(c,x+d*(39+Math.sin(time*.8+.8)*1.4)*k,top+(39+Math.sin(time+1.6)*2.2)*k,2.4*k,false);
 }
 if(armed&&back)fork();
 drawActorFrame(c,art.uros,pose*96,facingColumn[face]*96,96,96,left,top,size,size,{clock,quiet});
 if(armed&&!back)fork();
}
export function eclipse(c,restored){
 const x=401,y=111,r=34;
 c.save();
 const glow=c.createRadialGradient(x,y,r*.80,x,y,r*1.8);
 glow.addColorStop(0,restored?'#d4ddb55c':'#aa5b666f');glow.addColorStop(1,'#a8888800');c.fillStyle=glow;c.fillRect(x-r*2,y-r*2,r*4,r*4);
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=restored?'#bbc2a0':'#674b63';c.fill();
 for(let i=0;i<4;i++){
  c.strokeStyle=restored?['#d2d3ad','#e4d9b1','#a8b49a','#dde3c0'][i]:['#ad6b70','#d39084','#915968','#e7b196'][i];
  c.lineWidth=i===0?2.8:1.3;c.beginPath();c.arc(x,y,r+i*.95,i*.88+.13,i*.88+3.82);c.stroke();
 }
 for(const [dx,dy,h] of [[-23,9,9],[-12,16,13],[8,19,9],[24,11,7]]){
  stroke(c,[[x+dx-5,y+dy+2],[x+dx,y+dy-1],[x+dx+4,y+dy-h]],restored?'#c7d0ab':'#79576b',1.4);
 }
 c.restore();
}
const pixel=p=>groundPixel(p);
function ring(c,p,r,col,dashed=false){
 c.save();if(dashed)c.setLineDash([3,4]);c.beginPath();c.ellipse(p.x,p.y,r,r*.49,0,0,TAU);
 c.strokeStyle=col;c.lineWidth=1.7;c.stroke();c.restore();
}
export function forkUnder(c,s,map,quiet){
 const b=s.uros,pin=b?.pin;if(!pin)return;
 const target=pixel(pin.at),age=s.clock-b.since,u=cap(age/(b.until-b.since)),t=quiet?0:s.clock;
 if(b.phase==='forkWind'||b.phase==='forkAir'){
  const r=b.phase==='forkAir'?10:18-u*6;ring(c,target,r,'#ad6376');ring(c,target,Math.max(2,r-3),'#edd1ae',true);
  for(let i=0;i<3;i++){const a=i*TAU/3+.26;stroke(c,[[target.x+Math.cos(a)*(r+4),target.y+Math.sin(a)*(r+4)*.49],[target.x+Math.cos(a)*r,target.y+Math.sin(a)*r*.49]],'#e2a49b',2);}
 }
 if(b.phase==='forkGround'||b.phase==='forkPull'){
  const p=target;stroke(c,[[p.x-12,p.y+5],[p.x-5,p.y+2],[p.x-1,p.y+4],[p.x+4,p.y-1],[p.x+11,p.y-3]],'#756370',1.7);
  if(b.phase==='forkGround'&&s.equipped==='rope'&&!pin.hooked&&hookable(s,map))ring(c,p,11,'#efc79b',true);
  if(pin.hooked)for(const post of pin.posts){
   const a=pixel(post);ring(c,a,13+Math.sin(t*3)*1.5,'#f1c996',true);stroke(c,[[a.x-5,a.y-7],[a.x-2,a.y-4],[a.x+3,a.y-5],[a.x+6,a.y-8]],'#e7ad88',2);
  }
 }
}
export function airborneFork(c,s,art,hero,quiet){
 const b=s.uros,pin=b?.pin;if(!pin||b.phase==='forkWind')return;
 const u=cap((s.clock-b.since)/(b.until-b.since)),at=forkPosition(s);if(!at)return;
 const p=pixel(at),dest=pixel(pin.at),start=pixel(pin.origin),h=quiet?0:Math.sin(Math.PI*u)*18;
 const seated=2.76,gripHeight=41,bodyWidth=83,k=bodyWidth/96;
 const [hx,hy]=hand(b.face,7),castX=(hx-48)*k,castY=(86-hy)*k;
 let lift=gripHeight,rotation=seated,dx=-2;
 if(b.phase==='forkAir'){
  lift=castY*(1-u)+gripHeight*u+h;dx=castX*(1-u)-2*u;rotation=-.36+(seated+.36)*u;
 }else if(b.phase==='forkBack'){
  lift=gripHeight*(1-u)+castY*u+h*.5;dx=-2*(1-u)+castX*u;rotation=seated-(seated+.36)*u;
 }else rotation+=(quiet?0:Math.sin(s.clock*17)*.035)*(pin.hooked?.45:1);
 if(b.phase==='forkGround'&&pin.hooked||b.phase==='forkPull'){
  const q=pin.hooked?pixel(hero):pixel(pin.post),endY=q.y-(pin.hooked?15:8);
  const grip=[dest.x-2,dest.y-gripHeight];
  const pts=[grip,[(grip[0]+q.x)/2,(grip[1]+endY)/2+(pin.hooked?2:0)],[q.x,endY]];
  stroke(c,pts,'#815468',3.4);stroke(c,pts,'#e3a18e',1.45);
  if(b.phase==='forkPull'){
   const xx=start.x+(q.x-start.x)*u,yy=start.y+(q.y-start.y)*u;stroke(c,[grip,[xx,yy-22]],'#cea4b5',1.2);
  }
 }
 ring(c,p,b.phase==='forkAir'||b.phase==='forkBack'?5:4,'#846e742f');
 thornfork(c,art,p.x+dx,p.y-lift,rotation,64,pin.hooked?.5:0);
}
export function forkBursts(c,s,quiet){
 for(const e of s.events){
  if(!['forkLands','forkCatch','forkKnot','forkSlip','forkMiss'].includes(e.type))continue;
  const age=s.clock-e.t;if(age<0||age>.55)continue;const p=pixel(e.at),u=age/.55;c.save();c.globalAlpha=1-u;
  if(e.type==='forkLands')for(let i=0;i<5;i++){const dx=(i-2)*(4+u*(quiet?4:9)),dy=Math.sin(u*Math.PI)*(quiet?3:9);
   polygon(c,[[p.x+dx-2,p.y-dy],[p.x+dx+1,p.y-dy-3],[p.x+dx+3,p.y-dy+1]],i%2?'#bb9690':'#d4b19a');}
  else if(e.type==='forkMiss'){const go={up:[0,-1],down:[0,1],right:[1,0],left:[-1,0]}[e.face];stroke(c,[[p.x,p.y-14],[p.x+go[0]*(8+u*20),p.y-13+go[1]*(8+u*20)]],'#d29283',2);}
  else ring(c,{x:p.x,y:p.y-9},3+u*10,e.type==='forkKnot'?'#ffe1a1':'#dcacb1');
  c.restore();
 }
}
