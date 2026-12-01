import {drawCharacterFrame} from './worldtree-sprites.js?v=corners19';
import {towards,facingColumn} from './worldtree-facing.js?v=turn11';
import {WINDUP,RECOVERY} from './worldtree-encounters.js?v=elias16';
import {actorPosition} from './worldtree-engine.js?v=elias16';

const T=16,PI=Math.PI,rest=0,listen=1,left=2,passing=3,right=4,brace=5,wind=6,release=7,strike=8,settle=9,flinch=10,stagger=11;
export const FALL_TIME=.30;
const profiles=[
 // Travel, suspension, step height, grounded attack reach, attack lift.
 {travel:.32,float:0,step:2.4,lunge:7,lift:.6},
 {travel:.47,float:3.1,step:1,lunge:-2.2,lift:1.3},
 {travel:.43,float:0,step:1.3,lunge:2,lift:.7},
 {travel:.51,float:1.6,step:2.4,lunge:5.8,lift:5.1},
 {travel:.35,float:0,step:2.1,lunge:7.4,lift:1.3},
 {travel:.39,float:0,step:2.8,lunge:2.7,lift:3.6},
 {travel:.33,float:0,step:1.5,lunge:4.0,lift:1.8}, // 불효자손
 {travel:.42,float:0,step:1.7,lunge:3.8,lift:.9},  // 라쿤아치
 {travel:.40,float:0,step:.6,lunge:3.0,lift:0},    // 동석
 {travel:.33,float:1.1,step:1.8,lunge:4.0,lift:2}, // 호바깅
 {travel:.45,float:0,step:1.0,lunge:3.1,lift:.7},  // 머곰
 {travel:.40,float:2.2,step:1.1,lunge:3.6,lift:2}  // 루파루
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
 }else if(!e.field&&t-(e.struckAt??-10)<.28){
  m.frame=t-e.struckAt<.13?strike:settle;
 }else if(!e.field&&e.aim){
  const u=clamp(1-e.next/.28);
  m.face=e.aim<0?'left':'right';m.frame=u<.33?brace:u<.84?wind:release;
  along(m,e.aim,0,-1.5*Math.sin(u*PI));m.sy-=.06*Math.sin(u*PI);
 }else if(!e.field&&e.next<.15){
  m.frame=brace;
 }
 const hurt=t-e.hitAt;
 if(hurt>=0&&hurt<(e.fellAt!=null?FALL_TIME:.23)&&e.knock){
  const u=clamp(hurt/(e.fellAt!=null?FALL_TIME:.23));
  // The first knock is visible immediately, including during Butter's hit stop.
  const force=(1-u)*(.56+.44*Math.sin(clamp(u/.37)*PI/2));
  m.frame=flinch;along(m,...e.knock,3.7*force);
  m.lift+=2.4*Math.sin(u*PI);m.sx=1+.06*force;m.sy=1-.06*force;
  if(e.fellAt!=null){m.alpha=1-smooth(clamp((u-.32)/.68));m.sy-=.20*u;}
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
  along(m,b.dx,b.dy,-3*pull);m.lift=2+pull;m.sy-=.04*pull;
 }else if(b.phase==='charge'){
  m.frame=strike;along(m,b.dx,b.dy,1.8);m.lift=3;
 }else if(b.phase==='stun'){
  m.frame=stagger;
  const u=b.wallAt==null?1:clamp((t-b.wallAt)/.32);
  const rebound=Math.sin(u*PI)*(1-u);
  along(m,b.dx,b.dy,-5*rebound);m.sx+=.15*(1-u);m.sy-=.13*(1-u);
  if(b.knock){
   const kick=1-clamp((t-b.hitAt)/.21);
   along(m,...b.knock,2.6*kick);m.sy-=.06*kick;
  }
 }else{
  const wave=Math.sin(t*3.8);
  m.frame=wave>.1?listen:rest;m.lift=2+(reduced?0:wave*.8);
 }
 if(s.finaleAt!=null){
  const fade=clamp((t-s.finaleAt-.14)/.44);
  m.alpha=1-smooth(fade);m.lift+=3*fade;
 }
 return m;
}
export function drawFoe(c,art,m,row,x,feet,size,small=false){
 const side=size*80/64,col=facingColumn[m.face];
 c.save();c.translate(Math.round(x),Math.round(feet));c.scale(m.sx,m.sy);
 c.globalAlpha*=m.alpha;
 const atlas=small?art.small:art.foes;
 if(atlas){
  // Foot anchors and attack margins are expressed in the original 64px units.
  drawCharacterFrame(c,atlas,12,m.frame,row*4+col,-side/2,-side*67/80,side,side);
 }else if(small&&art.smallRest){
  drawCharacterFrame(c,art.smallRest,4,col,row,-size/2,-size*59/64,size,size);
 }else if(small){
  c.fillStyle='#806d59';c.fillRect(-size*.18,-size*.35,size*.36,size*.35);
  c.fillStyle='#fff1b9';c.fillRect(-size*.03,-size*.30,size*.06,size*.14);
 }else{
  const base=row===6&&m.frame===stagger?15:8+row;
  drawCharacterFrame(c,art.cast,4,col,base,-size/2,-size*59/64,size,size);
 }
 c.restore();
}
export function foeShadow(c,m,boss){
 const x=m.x*T+8,y=m.y*T+13;
 const radius=(boss?11:5.6)-Math.min(2,m.lift*.22);
 c.save();c.globalAlpha=.22*m.alpha;c.fillStyle='#3d3841';c.beginPath();
 c.ellipse(x,y,radius,boss?3:1.8,0,0,PI*2);c.fill();c.restore();
}
