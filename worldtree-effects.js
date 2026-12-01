import {DIRECTIONS,shift} from './worldtree-world.js?v=props3';
import {WINDUP} from './worldtree-encounters.js?v=elias16';

const T=16;
const rows={slash:0,hit:1,parry:2,grass:3,thorn:4,relic:5,dust:6,flame:7,wind:8,bell:9,
 coin:10,heal:11,hurt:12,fall:13,ruby:14,wall:15,spike:16,water:17,seeds:18};
const angles={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2};
const mid=n=>n*T+8;
const limit=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,u)=>a+(b-a)*u;

function frame(c,sheet,row,u,x,y,width,height){
 const col=Math.floor(u*8);
 c.drawImage(sheet,col*64,row*64,64,64,x,y,width,height);
}
function stamp(c,sheet,row,u,x,y,size,angle=0){
 if(!sheet||u<0||u>=1)return;
 c.save();c.translate(Math.round(x*2)/2,Math.round(y*2)/2);
 if(angle)c.rotate(angle);
 frame(c,sheet,row,u,-size/2,-size/2,size,size);c.restore();
}
function cel(c,sheet,name,u,x,y,size,angle=0){
 stamp(c,sheet,rows[name],u,x,y,size,angle);
}
function stroke(c,points,ink,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 c.lineWidth=width;c.strokeStyle=ink;c.stroke();
}
const brush=(c,x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h);};

export function swordArc(c,sheet,x,y,strike,age){
 if(!strike||age<0||age>=.23)return;
 cel(c,sheet,'slash',age/.23,x,y,39,angles[strike.face]);
}

// The ground mark fills only a committed damage cell. Edge notches close in
// during anticipation. Color and silhouette both change at release.
function dangerCell(c,p,dx,dy,u,boss){
 c.save();c.translate(mid(p.x),mid(p.y));c.rotate(Math.atan2(dy,dx));
 const dark=boss?'#733449':'#8f522e',light=boss?'#ffc0ad':'#ffde95';
 brush(c,-8,-6,16,12,boss?'#b4475d60':'#bd713b48');
 for(const side of [-1,1]){
  brush(c,-7,side*6,14,1,dark);
  brush(c,-6,side*6,3+5*u,.7,light);
 }
 const head=-3+5*u;
 stroke(c,[[head-2,-3],[head+1,0],[head-2,3]],dark,2);
 stroke(c,[[head-2,-3],[head+1,0],[head-2,3]],light,.8);
 c.restore();
}
export function wardMark(c,sheet,p,progress,active){
 const x=mid(p.x),y=mid(p.y),r=6.8-2.4*progress;
 stroke(c,[[x-r,y],[x,y-r*.68],[x+r,y],[x,y+r*.68],[x-r,y]],'#6b3c59',1.8);
 stroke(c,[[x-r,y],[x,y-r*.68],[x+r,y],[x,y+r*.68],[x-r,y]],active?'#ffb6ba':'#f2bad7',.75);
 if(active){
  cel(c,sheet,'spike',Math.min(.98,progress),x,y-5,24);
 }else{
  brush(c,x-.65,y-2,1.3,3,'#783d5b');brush(c,x-.65,y+2,1.3,1,'#fff0ce');
 }
}
export function enemyMarks(c,e){
 if(!e.field){
  if(e.aim)dangerCell(c,shift(e.p,e.aim,0),e.aim,0,limit(1-e.next/.28),false);
 }else if(e.phase==='warn'){
  const [dx,dy]=DIRECTIONS[e.face],u=limit(1-e.next/WINDUP);
  for(const p of e.targets)dangerCell(c,p,dx,dy,u,false);
 }
}

// The atlas has a bank of six wind-ups, six strikes and six material bursts,
// in encounter order. Downward impacts stay upright in every direction.
const WIND_CELS=19,STRIKE_CELS=25,DEBRIS_CELS=31;
const releaseTime=[.28,.24,.38,.41,.31,.36];
const isGroundSlam=kind=>kind===2||kind===3;

// The drone hovers while it braces. Both the sight and the first beam cel
// register to this fixed lens position on the committed lane in all four facings.
export function droneSight(from,to,face){
 const [dx,dy]=DIRECTIONS[face];
 return {x:mid(from.x)+dx*6,y:mid(from.y)-1+dy*5,endX:mid(to.x),endY:mid(to.y)-1};
}

export function monsterWindup(c,sheet,e,pose){
 if(e.kind>=6||!(e.field?e.phase==='warn':e.aim))return;
 const face=e.field?e.face:e.aim<0?'left':'right';
 const [dx,dy]=DIRECTIONS[face],u=limit(1-e.next/(e.field?WINDUP:.28));
 if(e.kind===1){
  const to=e.field?e.targets.at(-1):shift(e.p,dx,dy);
  const sight=droneSight(e.p,to,face);
  stamp(c,sheet,WIND_CELS+1,Math.min(.999,u),sight.x,sight.y,22,angles[face]);return;
 }
 const ground=isGroundSlam(e.kind);
 const mark=ground?(e.field?e.targets[0]:shift(e.p,dx,dy)):pose;
 const reach=ground?0:e.kind===4?-4:7;
 const x=mid(mark.x)+dx*reach,y=mid(mark.y)+dy*reach-(ground?0:6+pose.lift);
 stamp(c,sheet,WIND_CELS+e.kind,Math.min(.999,u),x,y,ground?27:22,ground?0:angles[face]);
}
const smallImpact=['slash','dust','wall','grass','dust','water'];
const smallDebris=['parry','dust','wall','grass','dust','water'];
function monsterStrike(c,sheet,e,age){
 if(e.kind>=6){
  cel(c,sheet,smallImpact[e.kind-6],age/.23,mid(e.to.x),mid(e.to.y)-1,18,angles[e.face]);return;
 }
 const u=age/releaseTime[e.kind];if(u<0||u>=1)return;
 if(e.kind===1&&(e.from.x!==e.to.x||e.from.y!==e.to.y)){
  const {x,y,endX,endY}=droneSight(e.from,e.to,e.face);
  if(!sheet){stroke(c,[[x,y],[endX,endY]],'#c2f4e9',1);return;}
  const stretch=Math.hypot(endX-x,endY-y)/44;
  c.save();c.translate(x,y);c.rotate(angles[e.face]);
  frame(c,sheet,STRIKE_CELS+1,u,-8*stretch,-14,64*stretch,28);c.restore();return;
 }
 const x=mid(e.from.x),y=mid(e.from.y),endX=mid(e.to.x),endY=mid(e.to.y);
 const distance=Math.abs(endX-x)+Math.abs(endY-y);
 const ground=isGroundSlam(e.kind);
 if(!sheet){
  c.save();c.globalAlpha=1-u;
  if(distance&&!ground)stroke(c,[[x,y-2],[endX,endY-2]],'#ffe6ad',1.5);
  brush(c,endX-2,endY-5,4,5,'#ffda93');c.restore();return;
 }
 if(!distance||ground){
  stamp(c,sheet,STRIKE_CELS+e.kind,u,endX,endY-(ground?3:4),ground?32:17,ground?0:angles[e.face]);
 }else{
  // Art anchors at source pixel 8 and impact pixel 52. Fit those anchors
  // to the resolved cells, including a two-tile shot shortened by a wall.
  const stretch=distance/44,height=e.kind===4?34:28;
  c.save();c.translate(x,y-3);c.rotate(angles[e.face]);
  frame(c,sheet,STRIKE_CELS+e.kind,u,-8*stretch,-height/2,64*stretch,height);c.restore();
 }
}
export function bossGround(c,s,sheet,puppet,reduced){
 const b=s.boss;
 if(b.phase==='warn'){
  const u=limit(1-b.time/.85);
  for(let p=shift(b.p,b.dx,b.dy);s.map.tiles[p.y]?.[p.x]==='.';p=shift(p,b.dx,b.dy))dangerCell(c,p,b.dx,b.dy,u,true);
  for(const p of b.spikes)wardMark(c,sheet,p,u,false);
  if(!reduced&&u>.12)cel(c,sheet,'ruby',Math.min(.99,(1-u)/.88),
      mid(b.p.x)+b.dx*10,mid(b.p.y)-7+b.dy*8,21,angles[puppet.face]);
 }else if(b.phase==='charge'&&!reduced&&b.chargeFrom){
  const dist=Math.abs(puppet.x-b.chargeFrom.x)+Math.abs(puppet.y-b.chargeFrom.y);
  for(let i=1;i<=3&&i*.5<=dist;i++){
   const x=mid(puppet.x-i*.5*b.dx),y=mid(puppet.y-i*.5*b.dy);
   c.save();c.globalAlpha=(4-i)*.21;
   cel(c,sheet,'ruby',.3+i*.14,x,y-7,24-i*2,angles[puppet.face]);c.restore();
  }
 }else if(b.phase==='stun'&&b.wallAt!=null){
  const age=s.clock-b.wallAt;
  cel(c,sheet,'wall',age/.49,mid(b.p.x)+b.dx*7,mid(b.p.y)+b.dy*7,35,
      Math.atan2(b.dy,b.dx)-Math.PI*.5);
 }
 for(const event of s.cues)if(event.type==='spikes'){
  for(const p of event.cells)cel(c,sheet,'spike',(s.clock-event.t)/.32,mid(p.x),mid(p.y)-4,29);
 }
}

function toolArt(c,sheet,e,age,reduced){
 if(age<0||age>.74)return;
 const ax=mid(e.from.x),ay=mid(e.from.y)-2,bx=mid(e.to.x),by=mid(e.to.y)-2;
 const angle=Math.atan2(by-ay,bx-ax),near=e.connected;
 const travel=limit(age/.16);
 if(e.kind===1){
  if(age<.16){
   const x=mix(ax,bx,travel),y=mix(ay,by,travel)-4*Math.sin(travel*Math.PI);
   c.save();c.translate(x,y);c.rotate(angle);
   brush(c,-7,-.5,5,1,'#d9eaa1');brush(c,-1.5,-1.5,3.5,3,'#63523c');brush(c,-1,-1,2,1.5,'#e3b569');c.restore();
  }
  if(near)cel(c,sheet,'grass',(age-.13)/.28,bx,by,21);
 }else if(e.kind===2){
  if(age>=.41)return;
  const reach=near?limit(age/.12):Math.min(travel,limit((.4-age)/.22));
  const reel=near?limit((age-.15)/.23):0;
  const x=mix(ax,bx,reach),y=mix(ay,by,reach),sx=mix(ax,bx,reel),sy=mix(ay,by,reel);
  const sag=(reduced?1:3)*(1-reel),mx=(sx+x)/2,my=(sy+y)/2+sag;
  stroke(c,[[sx,sy],[mx,my],[x,y]],'#48553a',2.4);
  stroke(c,[[sx,sy-.5],[mx,my-.5],[x,y-.5]],'#afbd6e',1);
  const span=Math.hypot(x-sx,y-sy);
  for(let i=7;i<span-4;i+=7){
   const q=i/span,leafX=mix(sx,x,q),leafY=mix(sy,y,q)+sag*(1-Math.abs(q*2-1));
   c.save();c.translate(leafX,leafY);c.rotate(angle);
   const side=Math.floor(i/7)%2?1:-1;
   stroke(c,[[0,0],[2,side*2],[3,side*2]],'#53663e',2);
   stroke(c,[[.5,0],[2,side*1.5]],'#c0ce78',1);c.restore();
  }
  c.save();c.translate(x,y);c.rotate(angle);
  stroke(c,[[-3,-2],[.5,-2.5],[2,0],[1,2],[-1,2]],'#694b40',2.4);
  stroke(c,[[-3,-2],[.5,-2.5],[2,0],[1,2]],'#efca77',1.2);c.restore();
  if(near)cel(c,sheet,'coin',(age-.1)/.28,bx,by,19);
 }else if(e.kind===3){
  cel(c,sheet,'dust',age/.43,near?bx:ax,near?by+4:ay+3,near?33:14);
 }else if(e.kind===4){
  if(near)cel(c,sheet,'flame',(age-.06)/.51,bx,by-3,36);
  cel(c,sheet,'coin',age/.38,mix(ax,bx,travel),mix(ay,by,travel),near?22:16);
 }else if(e.kind===5){
  cel(c,sheet,'wind',age/.48,mix(ax,bx,limit(age/.38)),mix(ay,by,limit(age/.38)),near?40:25,angles[e.face]);
 }else if(e.kind===6){
  cel(c,sheet,'bell',age/.59,ax,ay,near?46:27);
  if(near)cel(c,sheet,'bell',(age-.13)/.57,bx,by,34);
 }
}

const impacts={
 body:['hit',33,.32],armor:['parry',33,.32],boss:['ruby',46,.43],
 grass:['grass',35,.46],thorn:['thorn',39,.48],relic:['relic',54,.76]
};
const signals={chest:['coin',42,.80,-8],coin:['coin',27,.48,-3],heal:['heal',33,.68,-7],
 hurt:['hurt',29,.29,-3],shield:['parry',36,.39,-3]};

export function actionEffects(c,s,sheet,reduced){
 for(const e of s.cues){
  const age=s.clock-e.t;
  if(e.type==='tool'){toolArt(c,sheet,e,age,reduced);continue;}
  if(e.type==='foeStrike'){monsterStrike(c,sheet,e,age);continue;}
  if(e.type==='sword'){
   const hit=impacts[e.kind];if(!hit)continue;
   const [name,size,time]=hit;
   const angle=e.kind==='armor'||e.kind==='body'?angles[e.face]:0;
   cel(c,sheet,name,(age-.085)/time,mid(e.at.x),mid(e.at.y)-(e.kind==='relic'?7:2),size,angle);
  }else if(e.type in signals){
   const [name,size,time,height]=signals[e.type];
   cel(c,sheet,name,age/time,mid(e.at.x),mid(e.at.y)+height,size);
  }
 }
 if(s.finaleAt!=null){
  const age=s.clock-s.finaleAt,x=mid(s.boss.p.x),y=mid(s.boss.p.y)-11;
  cel(c,sheet,'relic',(age-.29)/.59,x,y,62);
 }
 for(const e of s.fallen){
  stamp(c,sheet,e.kind<6?DEBRIS_CELS+e.kind:rows[smallDebris[e.kind-6]],(s.clock-e.fellAt-.045)/.48,mid(e.p.x),mid(e.p.y)-3,e.kind>=6?22:35);
 }
 for(const e of s.enemies){
  const age=s.clock-e.hitAt;
  if(e.knock&&age>=0&&age<.18){
   const [dx,dy]=e.knock;
   stamp(c,sheet,e.kind<6?DEBRIS_CELS+e.kind:rows[smallDebris[e.kind-6]],.24+age*3.9,mid(e.p.x)+dx*3,mid(e.p.y)-3+dy*3,e.kind>=6?14:19);
  }
 }
}
export function footsteps(c,s,sheet,reduced){
 if(reduced||!sheet)return;
 for(const e of s.cues)if(e.type==='step'){
  const age=s.clock-e.t;
  if(age<0||age>=.24)continue;
  c.save();c.globalAlpha=.67;
  cel(c,sheet,e.surface==='grass'?'grass':'dust',age/.24,mid(e.at.x),mid(e.at.y)+5,12);c.restore();
 }
}


// Choose actual water and meadow cells once per map. Stagger their quiet
// intervals so the whole river or meadow never animates in unison.
export function ambientSites(map){
 const sites=[];
 if(!map.terrain)return sites;
 const seed=map.seed??map.region??0;
 for(let y=1;y<map.terrain.length-1;y++)for(let x=1;x<map.terrain[y].length-1;x++){
  const ground=map.terrain[y][x],water=ground==='water';
  if(!water&&(ground!=='grass'||map.tiles[y][x]==='#'))continue;
  const hash=((x*31+y*47+x*y*13+seed*17)>>>0);
  if(hash%(water?6:19)!==0)continue;
  sites.push({x:mid(x),y:mid(y),water,offset:(hash%239)*.053});
 }
 return sites;
}
export function ambientArt(c,sheet,sites,t){
 if(!sheet)return;
 for(const site of sites){
  const cycle=(t+site.offset)%(site.water?3.5:6.7);
  const u=cycle/(site.water?1.22:1.65);
  if(u>=1)continue;
  c.save();c.globalAlpha=Math.min(1,u*7,(1-u)*6)*(site.water ? .85 : .78);
  cel(c,sheet,site.water?'water':'seeds',u,site.x+(site.water?0:u*4),site.y,site.water?17:19);
  c.restore();
 }
}
