import {drawWorldObject,OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {banks,bankRim,polygon,rect,sample,stroke,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {movingSpan} from './worldtree-witch-art.js?v=landing249b';
import {DECKS} from './worldtree-witch.js?v=bell243';
import {SUMP,THROAT,VENTS,ventStage,rootGap,RETURN_RING,retreatOpening,emberContact} from './worldtree-roots.js?v=ember246';
import {SCENES} from './worldtree-journey-world.js?v=landing249b';
import {urosPosition,urosOpening,coverBetween} from './worldtree-uros.js?v=landing249b';
import {openingGlint} from './worldtree-sling-art.js?v=focus187';
import {twinkle} from './worldtree-journey-scenery.js?v=weapon241';
import {frontierFrame,airborneFork,forkUnder,forkBursts,eclipse} from './worldtree-frontier-art.js?v=ground205';
import {groundPixel} from './worldtree-patrol.js?v=utility204';
import {forkPosition} from './worldtree-thorn.js?v=utility204';
import {foeHitAlpha} from './worldtree-foe-hurt.js?v=combat201';

const rooms=new Set(['rootCellar','rootLift','emberway','heartwell']),tau=Math.PI*2,T=32;
export const rootScene=id=>rooms.has(id);
const pieces=['spring','valve','cup','grip','winch','vent','stump','liveStump','bud','liveBud','arch'];
const tile=p=>[(p.x+.5)*T,(p.y+.5)*T];
const feet=p=>{const q=groundPixel(p);return [q.x,q.y];};
function piece(c,art,key,x,y,scale=1){
 const i=pieces.indexOf(key),size=Math.round(96*scale);
 drawWorldObject(c,art.roots,i%4*96,Math.floor(i/4)*96,96,96,Math.round(x-size/2),Math.round(y-81*scale),size,size);
}
function oval(c,x,y,rx,ry,fill,edge){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();
 if(edge){c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.strokeStyle=edge;c.stroke();}
}
function leaf(c,x,y,dx,dy,fill){
 polygon(c,[[x,y],[x+dx*.35-dy*.22,y+dy*.35+dx*.22],[x+dx,y+dy],[x+dx*.54+dy*.15,y+dy*.54-dx*.15]],fill);
}
// The outline and continuous taper distinguish a branching root from a straight beam.
function tendril(c,points,thick,bark,glint){
 const a=[],b=[],n=points.length;
 for(let i=0;i<n;i++){
  const prev=points[Math.max(0,i-1)],next=points[Math.min(n-1,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],d=Math.hypot(dx,dy)||1;
  const r=thick*(1-i/(n-.5)),[x,y]=points[i];
  a.push([x-dy/d*r,y+dx/d*r]);b.push([x+dy/d*r,y-dx/d*r]);
 }
 polygon(c,[...a,...b.reverse()],bark,'#514850');stroke(c,a.slice(0,-1),glint,1.5);
}
function grotto(c,map,alive){
 const dark=alive?'#535b59':'#4f4754',stone=alive?'#777a70':'#76666e',light=alive?'#a09a85':'#988679';
 rect(c,0,0,800,544,dark);
 // Large overlapping courses of rock carry into the dark gaps beneath the walkways.
 for(let y=-27;y<560;y+=32)for(let x=-55+(y%2)*19;x<820;x+=61){
  const k=sample(x,y),dy=k%12,w=48+k%22;
  polygon(c,[[x,y+12+dy],[x+7,y+5+dy],[x+18,y+dy],[x+w-14,y+dy+1],[x+w-3,y+7+dy],[x+w,y+18+dy],[x+w-7,y+22+dy],[x+22,y+25+dy],[x+5,y+21+dy]],alive?['#59605d','#555d5a','#5c635e'][k%3]:['#574e59','#534b57','#594e59'][k%3]);
  if(k%4===0)stroke(c,[[x+9,y+9+dy],[x+20,y+3+dy],[x+29,y+2+dy]],alive?'#666b64':'#655862');
 }
 const cellar=map.id==='rootCellar',arena=map.id==='heartwell';
 for(let i=0;i<9;i++){
  const x=-40+i*109,y=i%2===0?-14:7,k=sample(i,4),flow=i%2?-1:1;
  const pts=[[x,y],[x+flow*11,y+35],[x+flow*5,y+62],[x+flow*24,y+90],[x+flow*20,y+115],[x+flow*(37+k%13),y+138+k%39]];
  tendril(c,pts,9+k%7,stone,light);
  tendril(c,[pts[2],[x-flow*5,y+82],[x-flow*17,y+91],[x-flow*26,y+117]],4,stone,light);
 }
 const land=(x,y)=>map.tiles[y]?.[x]==='.'&&!(map.id==='rootLift'&&y===8&&x>10&&x<15)&&!(map.id==='emberway'&&rootGap({x,y}));
 // Cellar courses terminate on the real edge of the floor, with each archivolt seated on its sill.
 for(let y=1;y<17;y++)for(let x=0;x<25;x++){
  if(!land(x,y)||land(x,y-1))continue;
  let end=x+1;while(land(end,y)&&!land(end,y-1))end++;
  const X=x*T,Y=y*T,w=(end-x)*T,h=cellar?42:arena?29:18;
  polygon(c,[[X-3,Y+3],[X-3,Y-h+6],[X+5,Y-h],[X+w-7,Y-h+2],[X+w+3,Y-h+8],[X+w+3,Y+3]],cellar?'#716c7b':stone,'#574e5c');
  for(let j=0;j<3;j++){
   const yy=Y-h+6+j*(h-4)/3;
   for(let xx=X+3;xx<X+w-4;xx+=24){
    const wd=Math.min(22,X+w-xx-2),k=sample(xx,j);
    polygon(c,[[xx,yy+2],[xx+3,yy],[xx+wd,yy+1],[xx+wd-1,yy+h/3-2],[xx+2,yy+h/3-1]],cellar?['#7c7580','#827b83','#77727d'][k%3]:stone);
    if(k%3===0)stroke(c,[[xx+4,yy+1],[xx+wd-3,yy+1]],light);
   }
  }
  if(cellar&&w>=80)for(let a=X+31;a<X+w-18;a+=55){
   polygon(c,[[a-12,Y-4],[a-12,Y-23],[a-8,Y-30],[a,Y-34],[a+8,Y-30],[a+12,Y-22],[a+12,Y-4]],'#565662','#635e6c');
   stroke(c,[[a-15,Y-5],[a-15,Y-23],[a-9,Y-33],[a,Y-37],[a+10,Y-32],[a+15,Y-23]],'#969092',2);
   rect(c,a-15,Y-6,31,3,'#928b8c');
  }
  x=end-1;
 }
 return land;
}
function floorSkin(c,map,clip,alive){
 const cellar=map.id==='rootCellar',arena=map.id==='heartwell',colors=cellar?['#a59c9d','#ada29e','#aaa29f','#a2999c']:alive?['#b1ae97','#b6b29b','#b5ad97','#aca991']:arena?['#b39f94','#b6a196','#af9c93','#aa9892']:['#a39089','#a79489','#9e8c87','#a89288'];
 c.save();c.clip(clip);rect(c,0,0,800,544,colors[0]);
 for(let row=0;row<29;row++){
  const y=row*20-3,offset=(row%3)*15;
  for(let x=-48+offset;x<804;x+=49){
   const k=sample(x,y),j=k%4;
   polygon(c,[[x+1,y+4],[x+6,y+1],[x+33,y],[x+47,y+2],[x+49,y+11],[x+43,y+17+j],[x+11,y+19],[x+1,y+15]],colors[k%4]);
   if(k%(cellar?3:8)===0)stroke(c,[[x+1,y+4],[x+7,y+1],[x+20,y+1]],cellar?'#b8aca7':alive?'#c3baa0':'#bba799');
   if(k%11===0)stroke(c,[[x+30,y+13],[x+32,y+15],[x+39,y+15],[x+42,y+18]],cellar?'#918a92':'#96847f');
  }
 }
 if(arena){
  growth(c,alive);
  // The lighter growth rings follow the original cave's concave floor. Their
  // low contrast leaves the actual attack silhouettes legible above them.
  for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(392+i*2,253+i,118+i*23,55+i*13,-.078,.7+i*.32,4.54+i*.23);c.strokeStyle=i%2?(alive?'#bcb79d':'#c0a99a'):(alive?'#a3a38a':'#a38f8c');c.lineWidth=i%2?2:3;c.stroke();
  }
 }
 c.restore();
}
// Long strands anchor the landings in the parent tree. Their smaller forks
// grow unevenly along the same strand and never stand in a walkable cell.
function rootMass(c,points,width,alive){
 const bark=alive?'#847d6a':'#76616a',lip=alive?'#a3977b':'#a08478',deep=alive?'#66695c':'#65535e';
 tendril(c,points,width,bark,lip);
 const ribs=[-.54,.18,.57];
 for(const [i,f] of ribs.entries()){
  const strand=points.map(([x,y],n)=>{
   const prev=points[Math.max(0,n-1)],next=points[Math.min(n+1,points.length-1)],dx=next[0]-prev[0],dy=next[1]-prev[1],d=Math.hypot(dx,dy)||1,r=f*width*(1-n/points.length);
   return [x-dy*r/d,y+dx*r/d];
  });
  stroke(c,strand.slice(i===1?0:1,-1),i===1?lip:deep,i===1?1.5:2);
 }
 const n=points.length-3,[x,y]=points[n],[xx,yy]=points[n+1],dx=xx-x,dy=yy-y,dir=x<400?-1:1;
 tendril(c,[[x,y],[x+dx*.4+dir*5,y+dy*.6-5],[xx+dir*8,yy-8],[xx+dir*16,yy-14]],width*.32,bark,lip);
 if(alive)leaf(c,xx+dir*8,yy-8,dir*8,-10,'#9faa86');
}
function growth(c,alive){
 const shade=alive?'#aba88f':'#a89089',light=alive?'#c4bd9d':'#c1a594';
 const contours=[
  [[164,258],[185,270],[196,287],[229,308],[261,312],[275,328],[312,335],[339,335]],
  [[612,247],[605,271],[580,292],[551,302],[532,322],[505,328],[493,336],[463,338]],
  [[246,178],[266,174],[287,160],[318,149],[355,148],[375,142]],
  [[562,193],[546,176],[519,167],[498,150],[465,147],[451,137]],
  [[331,384],[348,376],[372,374],[395,363],[416,361],[437,349]]
 ];
 for(const [i,pts] of contours.entries()){
  stroke(c,pts,shade,3);stroke(c,pts.map(([x,y])=>[x,y+2]),light,1);
  const [x,y]=pts[2];stroke(c,[[x,y],[x+(i%2?8:-7),y+2],[x+(i%2?12:-14),y+9]],shade,2);
 }
 for(let i=0;i<13;i++){
  const k=sample(i,107),x=229+k%346,y=146+(k>>>8)%233;
  if(k%3===0)continue;
  stroke(c,[[x-7,y+1],[x-2,y-1],[x+2,y],[x+6,y-3]],shade);
 }
}
function stumpBed(c,x,y,dir,alive){
 oval(c,x+3,y+3,30,9,alive?'#99998465':'#95807969');
 const strands=[
  [[x,y],[x-7*dir,y+4],[x-19*dir,y+6],[x-24*dir,y+12],[x-36*dir,y+15],[x-42*dir,y+21]],
  [[x+4*dir,y],[x+11*dir,y+6],[x+25*dir,y+9],[x+36*dir,y+15],[x+54*dir,y+17]],
  [[x+2*dir,y-1],[x+13*dir,y-4],[x+24*dir,y-5],[x+34*dir,y-13],[x+47*dir,y-14]]
 ];
 for(const [i,pts] of strands.entries())rootMass(c,pts,i===1?5:3,alive);
}
function wallsAndLandings(c,map,alive){
 if(map.id==='heartwell'){
  eclipse(c,alive);
  const curls=[
   [[132,56],[183,73],[214,107],[250,117],[258,139],[283,147],[303,145]],
   [[490,32],[485,57],[456,76],[455,91],[437,108],[416,116],[402,124]],
   [[275,40],[306,62],[327,74],[343,102],[359,114],[377,119],[388,131]],
   [[699,68],[647,83],[608,117],[586,128],[564,132],[552,147],[536,153]],
   [[76,400],[109,381],[150,366],[165,346],[191,340],[207,326],[217,322]],
   [[744,395],[696,371],[665,366],[629,341],[606,341],[588,334],[579,323]],
   [[185,491],[220,466],[259,455],[275,430],[301,413],[313,395],[333,386]],
   [[649,489],[615,449],[572,440],[547,414],[510,407],[487,393],[475,387]]
  ];
  for(const [i,pts] of curls.entries())rootMass(c,pts,i===1||i===2?17:23,alive);
  stumpBed(c,272,315,1,alive);stumpBed(c,528,315,-1,alive);
 }else if(map.id==='rootLift'){
  rootMass(c,[[38,81],[88,112],[102,142],[150,151],[188,173],[218,178],[231,191]],16,alive);
  rootMass(c,[[511,21],[535,54],[533,99],[552,123],[552,154],[568,167],[581,171]],19,alive);
  rootMass(c,[[730,414],[690,411],[656,386],[637,385],[614,373],[606,373]],16,alive);
  const low='#706777',glint='#aaa197';
  for(let i=0;i<13;i++){
   const u=i/12,xx=270+u*98,yy=202+u*54+Math.sin(u*Math.PI)*14;
   c.beginPath();c.ellipse(xx,yy,i%2?3.1:2.4,i%2?1.9:3.2,.61,0,tau);c.strokeStyle=low;c.lineWidth=1.6;c.stroke();
   rect(c,xx-2,yy-1,1,1,glint);
  }
 }else if(map.id==='emberway'){
  for(const pts of [[[54,481],[99,417],[134,402],[153,374],[173,361],[183,340]],[[612,72],[589,122],[545,137],[537,162],[514,166],[508,177]],[[613,471],[606,435],[629,395],[627,372],[639,355]]])rootMass(c,pts,17,alive);
 }else{
  // The burned roots emerge from the masonry on both sides of the stopped arch.
  for(const pts of [[[260,46],[305,57],[327,76],[353,85],[363,104],[379,121],[377,139]],[[515,43],[487,66],[462,76],[454,96],[434,108],[427,128],[419,136]]])rootMass(c,pts,12,alive);
 }
}
function channel(c,points){
 const p=points.map(tile);
 stroke(c,p,'#807c84',10);stroke(c,p,'#bcb0a1',8);stroke(c,p,'#746f79',5);stroke(c,p,'#969393',2);
 for(let i=1;i<p.length;i++){
  const [ax,ay]=p[i-1],[bx,by]=p[i],len=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/len,dy=(by-ay)/len;
  for(let n=12;n<len-5;n+=19){const x=ax+n*dx,y=ay+n*dy;
   for(const side of [-1,1]){const px=x-dy*side*4,py=y+dx*side*4;stroke(c,[[px-dy*1.5,py+dx*1.5],[px+dy*1.5,py-dx*1.5]],'#8f8585');}
  }
 }
}
export function rootFloor(c,map,art,alive){
 const land=grotto(c,map,alive),frame=banks(c,map,land,{dark:'#524a55',rock:'#77656d',lip:'#aa998c'},map.id==='rootCellar'?4:11);
 floorSkin(c,map,frame.clip,alive);bankRim(c,frame,alive?'#c2b99d':'#bdab9a');
 wallsAndLandings(c,map,alive);
 if(map.id==='rootCellar'){
  for(const [x,y,sx,sy] of [[172,274,23,7],[211,178,19,6],[401,136,27,6]]){
   oval(c,x,y+3,sx,sy,'#8e8f8b');oval(c,x-4,y+2,sx-5,sy-2,'#9a9f94');
   for(let j=0;j<4;j++){const xx=x-sx+j*9;stroke(c,[[xx,y+3],[xx+3,y+2],[xx+5,y+2]],'#a4ae9a');}
  }
  channel(c,[SUMP.source,SUMP.pivot,{x:12,y:6},SUMP.arch]);
  channel(c,[{x:12,y:6},{x:6,y:6},SUMP.cup]);
 }else if(map.id==='emberway'){
  for(const x of [THROAT.west,THROAT.east]){
   const sign=x===THROAT.west?1:-1,xx=(x+.5)*T,y=(THROAT.row+.5)*T;
   polygon(c,[[xx-10*sign,y+7],[xx-9*sign,y-4],[xx+3*sign,y-9],[xx+14*sign,y-6],[xx+13*sign,y+7],[xx+3*sign,y+10]],'#cdb89f','#91847e');
   stroke(c,[[xx-5*sign,y-3],[xx+2*sign,y-6],[xx+10*sign,y-4]],'#e4cfa7',2);
  }
 }
 if(map.id==='heartwell'){
  for(const [x,y,dir] of [[186,226,-1],[600,229,1],[232,140,-1],[557,139,1],[268,380,-1],[515,381,1]]){
   tendril(c,[[x+dir*42,y+22],[x+dir*26,y+11],[x+dir*14,y+10],[x+dir*7,y+1],[x,y-2]],6,alive?'#837866':'#82676b','#a58b77');
   if(alive)leaf(c,x+dir*9,y+3,-dir*10,-11,'#a8b48a');
  }
 }
}
function steps(c,x,y,face){
 c.save();c.translate(x,y);c.rotate(({right:-1,left:1,down:2,up:0}[face])*Math.PI/2);
 for(let i=0;i<4;i++){const w=12+i*2;rect(c,-w,i*3-4,w*2,3,i%2?'#aaa096':'#89838a');rect(c,-w,i*3-4,w*2,1,'#c9ba9f');}
 c.restore();
}
export function rootDoor(c,s,art,e,locked){
 if(e.root==='retreat'){
  const [x,y]=tile(e),lift=retreatOpening(s);
  if(e.face==='left'){
   c.save();c.translate(x*2,0);c.scale(-1,1);rootDoor(c,s,art,{...e,face:'right'},locked);c.restore();return true;
  }
  if(e.face==='right'){
   sideDoor(c,x,y,e.face,false,{floor:'#c7bca1',stone:'#b8aa8d',edge:'#807a6d',light:'#e1cfaa',shade:'#696959'});
   c.save();c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+2,y-18);c.lineTo(x+17,y-27);c.lineTo(x+17,y+1);c.closePath();c.clip();
   for(const offset of [3,8,13])stroke(c,[[x+offset,y-19-lift*31],[x+offset,y+8-offset/2-lift*31]],'#78776c',3);
   stroke(c,[[x,y-lift*31],[x+18,y-8-lift*31]],'#a4997e',3);c.restore();
   if(locked){stroke(c,[[x+7,y-5-lift*31],[x+13,y-8-lift*31]],'#d6ba80',3);}
  }else{
   polygon(c,[[x-17,y+8],[x-17,y-17],[x-10,y-29],[x+1,y-34],[x+13,y-25],[x+18,y-15],[x+18,y+8]],'#8c817b','#655e68');
   polygon(c,[[x-12,y+6],[x-12,y-15],[x-6,y-24],[x+1,y-28],[x+10,y-19],[x+12,y+6]],'#494d50');
   stroke(c,[[x-16,y-16],[x-9,y-28],[x+1,y-33],[x+12,y-25]],'#c3b69e',2);
   steps(c,x,y+2,'up');
   c.save();c.beginPath();c.rect(x-12,y-24,25,31);c.clip();
   for(const offset of [-8,-1,6])stroke(c,[[x+offset,y-23-lift*35],[x+offset,y+8-lift*35]],'#8f8d82',3);
   stroke(c,[[x-13,y-3-lift*35],[x+13,y-3-lift*35]],'#baa788',4);c.restore();
   // A small chapel lamp and the continuous chain distinguish this return
   // stair from the route to Uros. Neither adds a new collectible or lock type.
   rect(c,x+21,y-16,8,13,'#726e69');rect(c,x+23,y-14,4,8,'#e0c38a');rect(c,x+20,y-18,10,2,'#a39985');
  }
  return true;
 }
 if(s.scene==='nave'&&e.to==='rootCellar'){
  if(!locked){const [x,y]=tile(e);oval(c,x,y+2,17,8,'#65636a');steps(c,x,y-1,'down');}
  return true;
 }
 if(!rootScene(s.scene))return false;
 const [x,y]=tile(e);
 if(e.to==='nave'&&s.scene==='heartwell'){
  if(!locked){
   polygon(c,[[x-16,y+8],[x-15,y-17],[x-8,y-29],[x+3,y-33],[x+12,y-25],[x+16,y-14],[x+15,y+8]],'#7f8879','#687166');
   polygon(c,[[x-12,y+5],[x-11,y-14],[x-5,y-24],[x+2,y-27],[x+9,y-19],[x+11,y+4]],'#dfddad');
   stroke(c,[[x-12,y-13],[x-7,y-23],[x+1,y-28],[x+7,y-24]],'#fff0c4',2);
   steps(c,x,y+3,e.face);twinkle(c,x-5,y-15,3,'#f7e9b2');
  }
  return true;
 }
 if(e.face==='left'||e.face==='right'){
  sideDoor(c,x,y,e.face,locked,{floor:'#a0998c',stone:'#918780',edge:'#665e68',light:'#c5b79d',shade:'#504e59'});
  return true;
 }
 if(e.face==='up'){
  polygon(c,[[x-13,y+4],[x-13,y-18],[x-8,y-24],[x,y-28],[x+10,y-22],[x+14,y-16],[x+14,y+4]],'#514f5a');
  piece(c,art,'arch',x,y+5,1);
 }else{oval(c,x,y+2,17,8,'#77717a');}
 if(!locked)steps(c,x,y+2,e.face);
 else if(e.face==='up'){
  stroke(c,[[x-13,y-9],[x-5,y-4],[x+3,y-5],[x+13,y+2]],'#716066',5);
  stroke(c,[[x-12,y+2],[x-4,y-2],[x+4,y-4],[x+11,y-12]],'#927d6e',4);
 }else{
  stroke(c,[[x-13,y],[x+13,y]],'#8a7266',5);
 }
 return true;
}
function vents(c,s){
 for(const vent of VENTS){
  const stage=ventStage(vent,s.clock),hot=stage==='fire'&&!s.root.defeated,warn=stage==='warn'&&!s.root.defeated;
  for(const [x,y] of vent.tiles){
   const [a,b]=tile({x,y}),k=sample(x,y),ox=k%8-3,oy=(k>>>6)%7-3;
   const path=[[a-9+ox,b+4+oy],[a-4+ox,b+oy],[a+1+ox,b+2+oy],[a+7+ox,b-4+oy]];
   stroke(c,path,hot?'#b76d6a':warn?'#9b6c70':'#85767a',hot?4:2);
   if(hot||warn){
    for(let i=0;i<(hot?4:2);i++){
     const pulse=(s.clock*(hot?2.3:1.45)+i*.25+k%9*.16)%1,xx=a+ox-6+i*3+pulse*3,base=b+oy+(i%2)*2;
     if(hot)leaf(c,xx,base,2+(i%2)*2,-4-10*pulse,i%2?'#f3c18e':'#db9982');
     rect(c,xx,base-3-pulse*(hot?15:6),2,hot?3:2,hot?'#ffe1a2':'#d5a184');
    }
   }
   if(s.root.defeated&&k%2===0)leaf(c,a+4,b+2,5,-6,'#92a47f');
  }
 }
}
function sumpFlow(c,s){
 if(!s.root.shown)return;
 const [sx,sy]=tile(SUMP.source);
 stroke(c,[[sx,sy-10],[sx,sy-1],[sx+4,sy]],'#a2c2bc',2);
 if(!s.waterFront)return;
 const f=s.waterFront;
 const route=f.branch?[SUMP.source,...f.path.slice(0,f.leg),f.p]:[SUMP.source,f.p];
 const wet=route.map(tile);stroke(c,wet,'#809d9f',3);stroke(c,wet,'#a4c0b8',1.5);
 const [x,y]=tile(f.p),q=f.path[f.leg],dx=Math.sign(q.x-f.p.x),dy=Math.sign(q.y-f.p.y);
 for(let i=4;i>=0;i--)oval(c,x-i*dx*2.5,y-i*dy*2.5,3.6-i*.43,2.6-i*.28,i>1?'#9bbabb':'#c7ded0');
}
function aiming(c,s){
 const b=s.uros;if(!b)return;
 if(b.phase==='aim'){
  const [x,y]=feet(b.p),[a,h]=feet(b.aim),locked=s.clock-b.since>=.35,ratio=Math.min(1,(s.clock-b.since)/(b.until-b.since));
  c.save();c.setLineDash([5,5]);stroke(c,[[x-9,y-31],[a,h]],locked?'#d5ae80':'#b6a18c',1.3);c.restore();
  const r=11-5*ratio;
  c.beginPath();c.ellipse(a,h,r,r*.52,0,0,tau);c.strokeStyle=locked?'#f1d69f':'#c8afa1';c.lineWidth=1.5;c.stroke();
 }
 for(const m of b.marks){
  const [x,y]=feet(m),left=m.fire-s.clock;
  if(m.fell){if(-left<.25)oval(c,x,y,7+(-left)*19,3+(-left)*9,'#90667277');continue;}
  const u=Math.min(1,Math.max(0,1-left/1.12)),r=11-u*5;
  oval(c,x,y,13,7,'#9b627344','#af7481');
  for(let i=0;i<5;i++){const a=i*tau/5;leaf(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.6,Math.cos(a)*(6-u*2),Math.sin(a)*(5-u*2),'#b6707b');}
  if(left<.5){const yy=y-7-left*70;polygon(c,[[x,yy+7],[x-3,yy],[x+1,yy-5],[x+3,yy]],'#bd6476','#88556b');}
 }
 if(b.wave){
  const [x,y]=feet(b.wave.origin),wind=b.phase==='rootWind',r=wind?8+(s.clock-b.since)*8:Math.max(4,b.wave.radius*T);
  const map=SCENES[s.scene];
  for(let i=0;i<64;i++){
   const a=i*tau/64,next=(i+1)*tau/64,ux=Math.cos(a),uy=Math.sin(a);
   if(!wind&&coverBetween(map,b.wave.origin,{x:b.wave.origin.x+ux*r/T,y:b.wave.origin.y+uy*r/T}))continue;
   stroke(c,[[x+ux*r,y+uy*r],[x+Math.cos(next)*r,y+Math.sin(next)*r]],wind?'#af747a':'#e4b095',wind?2:3);
   if(!wind&&i%3===0)leaf(c,x+ux*r,y+uy*r,-ux*3+2,-uy*3-6,'#bd7e82');
  }
 }
}
export function rootUnder(c,s,quiet=false){
 if(s.scene==='rootCellar')sumpFlow(c,s);
 else if(s.scene==='rootLift')movingSpan(c,s,DECKS.rootspan);
 else if(s.scene==='emberway'){
  vents(c,s);
  const lift=retreatOpening(s),x=(RETURN_RING.x+.5)*T,y=RETURN_RING.y*T+27,sway=!quiet&&lift>0&&lift<1?Math.sin(lift*Math.PI*6)*(1-lift)*2:0;
  const gate=SCENES.emberway.exits.find(e=>e.root==='retreat'),gx=(gate.x+.5)*T,gy=gate.y*T+14;
  const points=[[x,y-15],[x-18,y-15+sway],[x-18,gy],[gx+12,gy]];
  for(let n=1;n<points.length;n++){
   const [ax,ay]=points[n-1],[bx,by]=points[n],len=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/len,dy=(by-ay)/len;
   for(let i=2;i<len;i+=6){
    const xx=ax+dx*i,yy=ay+dy*i;c.beginPath();c.ellipse(xx,yy,dy?2:3,dy?3:2,0,0,tau);c.strokeStyle='#716c70';c.lineWidth=1.5;c.stroke();rect(c,xx-1,yy-2,2,1,'#b9a78b');
   }
  }
 }
 else if(s.scene==='heartwell'){aiming(c,s);forkUnder(c,s,SCENES.heartwell,quiet);}
}
export function rootProp(c,s,art,o,x,y){
 if(o.kind==='retreatRing'){
  const lift=retreatOpening(s),pull=lift>0&&lift<1?Math.sin(lift*Math.PI)*5:0;
  oval(c,x,y+2,12,4,'#71697055');
  polygon(c,[[x-9,y+3],[x-8,y-9],[x-3,y-14],[x+6,y-12],[x+10,y+3]],'#908278','#625d65');
  rect(c,x-5,y-8,3,9,'#b3a18b');
  oval(c,x,y-16-pull,6,7,'#777477','#d3b989');oval(c,x,y-16-pull,3.5,4.5,'#706d70');
  if(s.root.retreat){
   stroke(c,[[x-2,y-12-pull],[x-6,y-9],[x+4,y-7],[x-4,y-4],[x+4,y-1]],'#cfb08c',3);
   stroke(c,[[x-4,y-6],[x-7,y-2],[x-6,y+2]],'#dfc197',2);
  }else stroke(c,[[x-3,y-10],[x-6,y-6],[x-5,y-2]],'#c1a184',2);
  return true;
 }
 const key={rootStump:s.root.defeated?'liveStump':'stump',rootValve:'valve',rootSpring:'spring',rootGrip:'grip',rootWinch:'winch',cellarCup:'cup',coolCup:'cup',rootRest:'cup',emberVent:'vent',heartBud:s.root.defeated?'liveBud':'bud'}[o.kind];
 if(!key)return false;
 const scale=key==='grip'?1.22:1;
 if(o.kind==='rootStump'&&o.x>12){c.save();c.translate(x,y);c.scale(-.89,.94);piece(c,art,key,0,0,scale);c.restore();}
 else piece(c,art,key,x,y,scale);
 if(key==='valve'){
  const event=s.events.findLast(e=>e.type==='turnSump'),dir={shut:.43,side:-1.57,north:0};
  const u=event?Math.min(1,(s.clock-event.t)/.36):1,a=event?dir[event.old]+(dir[event.next]-dir[event.old])*(u*u*(3-2*u)):dir[s.root.valve];
  const xx=x+Math.sin(a)*12,yy=y-17-Math.cos(a)*7;
  stroke(c,[[x,y-14],[xx,yy]],'#5e5760',7);stroke(c,[[x,y-16],[xx,yy-2]],'#b9a283',4);
  oval(c,x,y-17,3,2,'#d3bd94','#8c766b');
 }
 if(key==='spring'&&s.root.shown){
  stroke(c,[[x,y-20],[x+1,y-17],[x,y-12],[x+1,y-10]],'#b7cdc5',2);
  const u=(s.clock*1.6)%1;oval(c,x,y-8,3+u*6,1.5,'#99b6b4');rect(c,x-3,y-9,3,1,'#c6d8ce');
 }
 if(key==='spring'&&!s.root.shown){
  polygon(c,[[x-11,y-7],[x-8,y-14],[x-3,y-15],[x+1,y-19],[x+6,y-15],[x+11,y-13],[x+12,y-7]],'#767373','#57565b');
  stroke(c,[[x-8,y-13],[x-3,y-12],[x+1,y-15],[x+6,y-12]],'#a19a91',2);
  oval(c,x-8,y-5,5,1.5,'#98b4b0');rect(c,x-10,y-6,3,1,'#ced8c8');
 }
 if(key==='cup'&&(o.kind!=='cellarCup'||s.root.cup)){
  oval(c,x,y-21,11,2,'#97b3ae');rect(c,x-5,y-22,6,1,'#cfddcc');
 }
 if(key==='liveBud')twinkle(c,x+5,y-39,2+Math.sin(s.clock*2), '#f2e2a9');
 return true;
}
export function drawUros(c,s,art,quiet=false){
 const b=s.uros;if(!b)return;
 const [x,y]=feet(urosPosition(s)),age=s.clock-b.since,fall=b.phase==='fall',hurt=s.clock-b.hitAt<.21;
 const prepare=['aim','rootWind','forkWind'].includes(b.phase),hauling=b.phase==='forkPull'||b.phase==='forkGround'&&b.pin?.hooked;
 const pose=fall||b.phase==='stun'?11:hurt?10:hauling?6:prepare?age>.44?6:5:b.phase==='loose'||b.phase==='forkAir'?age<.26?8:9:b.phase==='rain'||b.phase==='rootWave'?7:b.phase==='open'?9:b.phase==='float'?2:Math.floor(s.clock*2.5)%2;
 const rise=b.phase==='rise'?Math.min(1,age/.65):1,alpha=fall?Math.max(0,1-age/1.38):.4+.6*rise;
 const bob=fall?age*10:(quiet?0:Math.sin(s.clock*2.4)*1.5)-(b.phase==='float'?Math.sin(Math.min(1,age/.79)*Math.PI)*5:0),size=83;
 c.save();c.globalAlpha=alpha*foeHitAlpha(b,s.clock,quiet);oval(c,x,y+1,14,3.7,'#65546778');
 const armed=!['forkAir','forkGround','forkBack','forkPull'].includes(b.phase)&&!fall;
 frontierFrame(c,art,x,y+bob-6,size,b.face,pose,{armed,clock:s.clock,quiet,tension:b.phase==='aim'?Math.min(1,age/.84):0,throwing:b.phase==='forkWind'});
 if(b.phase==='stun')for(let i=0;i<3;i++){
  const a=(quiet?0:s.clock*2.3)+i*tau/3;twinkle(c,x+Math.cos(a)*12,y-46+Math.sin(a)*3+bob,1.8,'#f5d8a1');
 }
 if(urosOpening(s))openingGlint(c,{x,y:y+bob-13},b.face,age/(b.until-b.since),quiet);
 c.restore();
}
export function forkActor(c,s,art,hero,quiet){
 const p=forkPosition(s);return p&&s.uros.phase!=='forkWind'?{y:p.y+.015,paint:()=>airborneFork(c,s,art,hero,quiet)}:null;
}
const cap01=value=>Math.max(0,Math.min(1,value));
function circularShadow(c,x,y){oval(c,x,y,3,1.25,'#705e652f');}
function shelteredEmbers(c,s,quiet){
 if(!s.worn||s.motion||s.leap)return;
 const contact=emberContact(s,s.p);if(!contact?.hot||!contact.sheltered)return;
 const [x,y]=feet(s.p);
 // The closed hem parts the embers at the same grounded foot as Butter.
 // Keep the original body and cloth untouched; this is local heat feedback.
 c.save();oval(c,x,y+1,18,3,'#d9d6c22b');
 for(const side of [-1,1]){
  const rim=[[x+side*10,y-1],[x+side*17,y-3],[x+side*20,y-8]];
  stroke(c,rim,'#796e77',3.2);stroke(c,rim,'#e6dcc5',1.6);
  for(let i=0;i<(quiet?1:2);i++){
   const u=(s.clock*2.3+i*.5+(side<0?.17:0))%1,xx=x+side*(20+7*u),yy=y-6-9*Math.sin(u*Math.PI);
   c.globalAlpha=1-u*.65;
   stroke(c,[[xx-side*3,yy+1.5],[xx,yy]],'#c6b9a7',1);
   leaf(c,xx,yy,side*2,-3,i?'#e1b18b':'#f3cc94');
  }
  c.globalAlpha=1;
 }
 c.restore();
}
export function rootOver(c,s,quiet=false){
 shelteredEmbers(c,s,quiet);
 const b=s.uros;
 if(b)for(const shot of b.shots){
  const [x,y]=feet(shot),a=Math.atan2(shot.vy,shot.vx),gold=shot.turned?'#dce6b7':'#f7d593';
  const d=Math.hypot(shot.x-shot.origin.x,shot.y-shot.origin.y),lift=shot.turned?30+cap01(d/(shot.span||1))*3:33-cap01(d/(shot.span||1))*(s.focus?3:23);
  circularShadow(c,x,y);
  c.save();c.translate(Math.round(x),Math.round(y-lift));c.rotate(a);
  stroke(c,[[-12,0],[-1,0]],shot.turned?'#aac3ab':'#bd8e89',3.3);stroke(c,[[-8,-.4],[-1,-.4]],gold,1.4);
  polygon(c,[[5,0],[1,-3.5],[-4,-2],[-5,1],[0,3.1]],gold,shot.turned?'#718775':'#9b6970');rect(c,-1,-1,2,1,'#fff0b6');c.restore();
 }
 forkBursts(c,s,quiet);
 const bursts={urosHit:['#ffe4a6',19],urosStagger:['#cdddab',22],urosShield:['#b6a6af',11],urosCrack:['#e5a297',25],urosDown:['#f2cc9b',36],urosThorn:['#d89691',14],arrowBark:['#d6aa87',10],coolArch:['#c8dccc',21],epilogue:['#dce6ab',28],rootSip:['#bfdad0',12]};
 for(const e of s.events){
  const info=bursts[e.type],age=s.clock-e.t;if(!info||age>.65)continue;
  const [x,y]=tile(e.at),u=age/.65,cy=y-(e.type.startsWith('uros')&&e.type!=='urosThorn'?19:3);
  c.save();c.globalAlpha=1-u;
  for(let i=0;i<7;i++){const a=i*tau/7,r=2+u*info[1],xx=x+Math.cos(a)*r,yy=cy+Math.sin(a)*r*.66-u*5;twinkle(c,xx,yy,i%2?1.4:2.7,info[0]);}
  c.restore();
 }
}
