import {towards,facingColumn} from './worldtree-facing.js?v=turn11';
import {WINDUP,RECOVERY} from './worldtree-encounters.js?v=turn11';
import {actorPosition} from './worldtree-engine.js?v=turn11';

const T=16,PI=Math.PI,rest=0,listen=1,left=2,passing=3,right=4,brace=5,wind=6,release=7,strike=8,settle=9,flinch=10,openEye=11;
export const FALL_TIME=.30;
const profiles=[
 // Travel, suspension, step height, grounded attack reach, attack lift.
 {travel:.32,float:0,step:2.4,lunge:7,lift:.6},
 {travel:.47,float:3.1,step:1,lunge:-2.2,lift:1.3},
 {travel:.43,float:0,step:1.3,lunge:2,lift:.7},
 {travel:.51,float:1.6,step:2.4,lunge:5.8,lift:5.1},
 {travel:.35,float:0,step:2.1,lunge:7.4,lift:1.3},
 {travel:.39,float:0,step:2.8,lunge:2.7,lift:3.6}
];
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
function along(m,dx,dy,amount){m.x+=dx*amount/T;m.y+=dy*amount/T;}
function motion(p,face,frame=rest){
 return {x:p.x,y:p.y,face,frame,lift:0,sx:1,sy:1,alpha:1};
}
// The feet (x,y) stay in map coordinates for sorting. Lift only affects the
// puppet, so its shadow still lands on the walked tile during a hop or recoil.
export function enemyMotion(s,e,reduced=false){
 const t=s.clock,spec=profiles[e.kind],duration=spec.travel;
 const step=clamp((t-(e.moved??-10))/duration);
 const at=actorPosition(e,t,duration),m=motion(at,e.face??'down');
 const beat=t+(e.home?.x??0)*.13+(e.home?.y??0)*.09;
 const wave=Math.sin(beat*(e.kind===1?6:3.8));
 m.lift=spec.float*(1+(reduced?0:wave*.24));
 m.frame=wave>.43?listen:rest;
 if(step<1){
  const descending=step>=.5;
  const leadingRight=(e.p.x+e.p.y)%2===0;
  const foot=leadingRight?right:left,other=leadingRight?left:right;
  m.frame=step<.29?foot:step<.52?passing:step<.85?other:listen;
  const arc=e.kind===5?Math.abs(Math.sin(2*PI*step)):Math.sin(PI*step);
  m.lift+=spec.step*arc;
  if(!spec.float&&descending)m.sx+=.04*Math.sin((step-.5)*2*PI);
 }
 const mark=e.targets?.[0];
 if(!e.field&&step===1&&!e.aim&&Math.abs(s.p.x-e.p.x)+Math.abs(s.p.y-e.p.y)<=2){
  m.face=towards(s.p.x-e.p.x,s.p.y-e.p.y,m.face);
 }
 if(mark&&(e.phase==='warn'||e.phase==='recover')){
  const dx=mark.x-e.p.x,dy=mark.y-e.p.y;
  m.face=towards(dx,dy,m.face);
  if(e.phase==='warn'){
   const u=clamp(1-e.next/WINDUP),swing=smooth(clamp((u-.81)/.19));
   const pull=smooth(clamp(u/.74))*(1-swing);
   m.frame=u<.35?brace:u<.84?wind:u<.975?release:strike;
   along(m,dx,dy,-2.3*pull+spec.lunge*swing);m.sy=1-.08*pull;
   m.lift+=(e.kind===1?1.8*pull:-Math.min(m.lift,1.1*pull))+spec.lift*swing;
  }else{
   const u=clamp((RECOVERY-e.next)/RECOVERY);
   const drive=u<.16?1-.22*smooth(u/.16):.78*(1-smooth(clamp((u-.16)/.5)));
   m.frame=u<.23?strike:u<.52?settle:u<.77?brace:rest;
   along(m,dx,dy,spec.lunge*drive);m.lift+=spec.lift*drive;
  }
 }else if(!e.field&&t-(e.contactAt??-10)<.28){
  m.frame=t-e.contactAt<.13?strike:settle;
 }else if(!e.field&&e.aim){
  const u=clamp(1-e.next/.28);
  m.face=e.aim<0?'left':'right';m.frame=u<.33?brace:u<.84?wind:release;
  along(m,e.aim,0,-1.5*Math.sin(u*PI));m.sy-=.06*Math.sin(u*PI);
 }else if(!e.field&&e.next<.15){
  m.frame=brace;
 }
 const hurt=t-e.hitAt;
 if(hurt>=0&&hurt<(s.fallen===e?FALL_TIME:.23)&&e.knock){
  const u=clamp(hurt/(s.fallen===e?FALL_TIME:.23));
  // The first knock is visible immediately, including during Butter's hit stop.
  const force=(1-u)*(.56+.44*Math.sin(clamp(u/.37)*PI/2));
  m.frame=flinch;along(m,...e.knock,3.7*force);
  m.lift+=2.4*Math.sin(u*PI);m.sx=1+.06*force;m.sy=1-.06*force;
  if(s.fallen===e){m.alpha=1-smooth(clamp((u-.32)/.68));m.sy-=.20*u;}
 }
 return m;
}
export function bossMotion(s,reduced=false){
 const b=s.boss,t=s.clock;
 const face=b.phase==='aim'?towards(s.p.x-b.p.x,s.p.y-b.p.y):towards(b.dx,b.dy);
 const m=motion(actorPosition(b,t,.075),face);
 if(b.phase==='warn'){
  const u=clamp(1-b.time/.85),pull=smooth(clamp(u/.8));
  m.frame=u<.36?brace:u<.94?wind:release;
  along(m,b.dx,b.dy,-3*pull);m.sx+=.10*pull;m.sy-=.11*pull;
 }else if(b.phase==='charge'){
  m.frame=strike;along(m,b.dx,b.dy,1.8);m.lift=1;
 }else if(b.phase==='stun'){
  m.frame=openEye;
  const u=b.wallAt==null?1:clamp((t-b.wallAt)/.32);
  const rebound=Math.sin(u*PI)*(1-u);
  along(m,b.dx,b.dy,-5*rebound);m.sx+=.15*(1-u);m.sy-=.13*(1-u);
  if(b.knock){
   const kick=1-clamp((t-b.hitAt)/.21);
   along(m,...b.knock,2.6*kick);m.sy-=.06*kick;
  }
 }else{
  const wave=Math.sin(t*3.8);
  m.frame=wave>.1?listen:rest;m.lift=reduced?0:(1+wave)*.42;
 }
 return m;
}
export function drawFoe(c,art,m,row,x,feet,size){
 const side=size*80/64,col=facingColumn[m.face];
 c.save();c.translate(Math.round(x),Math.round(feet));c.scale(m.sx,m.sy);
 c.globalAlpha*=m.alpha;c.imageSmoothingEnabled=false;
 if(art.foes){
  c.drawImage(art.foes,m.frame*80,(row*4+col)*80,80,80,-side/2,-side*67/80,side,side);
 }else{
  const base=row===6&&m.frame===openEye?15:8+row;
  c.drawImage(art.cast,col*64,base*64,64,64,-size/2,-size*59/64,size,size);
 }
 if(row===6&&m.frame===openEye&&m.face==='up'){
  // The forehead is hidden from behind. Two glints above the ears still signal the opening.
  const px=size/64;c.fillStyle='#f6cb77';
  for(const sign of [-1,1]){
   c.fillRect(sign*14*px-2*px,-48*px,4*px,2*px);c.fillRect(sign*14*px-px,-49*px,2*px,4*px);
  }
 }
 c.restore();
}
export function foeShadow(c,m,boss){
 const x=m.x*T+8,y=m.y*T+13;
 const radius=(boss?11:5.6)-Math.min(2,m.lift*.22);
 c.save();c.globalAlpha=.22*m.alpha;c.fillStyle='#3d3841';c.beginPath();
 c.ellipse(x,y,radius,boss?3:1.8,0,0,PI*2);c.fill();c.restore();
}
function line(c,points,color,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.stroke();
}
function oval(c,x,y,rx,ry,color){
 c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.stroke();
}
// Paint in the committed attack direction. All reach and impact locations come
// from the engine's locked target list, even when Butter has already dodged.
export function attackArt(c,e,reduced){
 if(!e.field||!e.targets.length)return;
 const first=e.targets[0],last=e.targets.at(-1),dx=first.x-e.p.x,dy=first.y-e.p.y;
 const range=(Math.abs(last.x-e.p.x)+Math.abs(last.y-e.p.y))*T;
 const angle=Math.atan2(dy,dx);
 c.save();c.translate(e.p.x*T+8,e.p.y*T+8);c.rotate(angle);
 if(e.phase==='warn'){
  const u=clamp(1-e.next/WINDUP);
  c.globalAlpha=.6+.4*u;
  for(let i=1;i<=e.targets.length;i++){
   const x=i*T,d=6-2*smooth(u);
   line(c,[[x-d,-3],[x-d,3]],'#ebbf83');
   line(c,[[x+d,-3],[x+d,3]],'#ebbf83');
  }
  if(e.kind===1||e.kind===5)oval(c,7,0,1.2+u,1.2+u,e.kind===1?'#b6f0df':'#e1c4e7');
 }else if(e.phase==='recover'){
  const u=clamp((RECOVERY-e.next)/.26);
  if(u<1){
   const flash=1-u;c.globalAlpha=flash;
   if(e.kind===1){
    line(c,[[6,0],[range+2,0]],'#4e817f',3);
    line(c,[[7,0],[range+2,0]],'#cefff0',1.4);
    line(c,[[range,-3],[range+3,0],[range,3]],'#ebffdb');
   }else if(e.kind===2||e.kind===3){
    const reach=3+4*u;
    oval(c,range,0,reach,e.kind===2?reach*.7:2.2+u,e.kind===2?'#eed392':'#cdb4db');
    if(e.kind===2&&!reduced)line(c,[[range-2,0],[range,-3],[range+2,0],[range,3],[range-2,0]],'#f8e6af');
   }else if(e.kind===4){
    const x=range-3+3*u;
    c.strokeStyle='#ffe6ae';c.lineWidth=2.2;c.beginPath();c.arc(x-4,0,7,-1.05,1.05);c.stroke();
   }else if(e.kind===5){
    for(let i=1;i<=e.targets.length;i++){
     const x=i*T-2+3*u;
     line(c,[[x-2,-4-u],[x+1,-2],[x+2,0],[x+1,2],[x-2,4+u]],'#e4c6dc',1.5);
    }
   }else if(!reduced){
    for(const side of [-1,1])line(c,[[range-1,side*2],[range+1+3*u,side*(3+2*u)]],'#f1d4a1',1.4);
   }
  }
 }
 c.restore();
}
export function wallImpact(c,b,t,reduced){
 if(reduced||b.phase!=='stun'||b.wallAt==null)return;
 const u=clamp((t-b.wallAt)/.35);if(u===1)return;
 const x=b.p.x*T+8+b.dx*7,y=b.p.y*T+10+b.dy*7;
 c.save();c.globalAlpha=1-u;
 for(const side of [-1,1])for(let i=1;i<=2;i++){
  const drift=side*(3+i*4*u);
  c.fillStyle=i===1?'#d4b993':'#a49181';
  c.fillRect(x-b.dy*drift-b.dx*u*4,y+b.dx*drift-b.dy*u*4-4*Math.sin(PI*u),2,2);
 }
 c.restore();
}
