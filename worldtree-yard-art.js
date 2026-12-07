import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {CONTACTS,bridgeGap,bridgeTravel} from './worldtree-yard.js?v=circuit142';
import {roadRuns} from './worldtree-passages.js?v=secrets194b';
import {banks,bankRim,rect,polygon,stroke,sample} from './worldtree-fieldcraft-art.js?v=secrets194b';

const T=32,ink='#566765',iron='#768b87',brass='#cdad77';
const xy=(x,y)=>[(x+.5)*T,(y+.68)*T];
const route=pts=>pts.map(([x,y])=>xy(x,y));
const parts=['tower','tanks','cabinet','insulators','reel','lift','switchgear','battery'];
export function yardPiece(c,art,key,x,feet,scale=1){
 const n=parts.indexOf(key),size=Math.round(96*scale);
 drawWorldObject(c,art.yard,(n%4)*96,(n>>2)*96,96,96,Math.round(x-size/2),Math.round(feet-82*scale),size,size);
}
const HOIST_SCALE=.98;
// Original lift cell: opaque bounds (10,17)..(89,88) in its 96px cell.
// Protect the head/torso only while this foreground prop is drawn over Butter.
// The overlap follows the interpolated walk, with no extra simulation clock.
export function hoistOpacity(p,x,feet){
 if(!p||p.y>=(feet-27)/T)return 1;
 const size=Math.round(96*HOIST_SCALE),left=Math.round(x-size/2),top=Math.round(feet-82*HOIST_SCALE);
 const hx=(p.x+.5)*T,hy=(p.y+.88)*T;
 const w=Math.max(0,Math.min(hx+23,left+89/96*size)-Math.max(hx-23,left+10/96*size));
 const h=Math.max(0,Math.min(hy-10,top+88/96*size)-Math.max(hy-44,top+17/96*size));
 return 1-.6*Math.min(1,w*h/(46*34*.6));
}
function conduit(c,points,width){
 stroke(c,points,'#657a74',width+3);stroke(c,points,'#8d9b8b',width);
 stroke(c,points.map(([x,y])=>[x,y-2]),'#b4b69a',Math.max(1,width/4));
 for(const [x,y] of points.slice(1,-1)){rect(c,x-4,y-4,8,8,'#7c8779');rect(c,x-3,y-4,7,2,'#b7b49a');}
}
function viaduct(c,x,y,w){
 for(let p=x+15;p<x+w;p+=71){
  polygon(c,[[p,y],[p+13,y],[p+10,y+28],[p+12,y+35],[p+4,y+38],[p-2,y+34],[p+1,y+26]],'#92a49b',ink);
  rect(c,p+3,y+5,4,24,'#bac2ac');stroke(c,[[p-1,y+32],[p+7,y+34],[p+13,y+32]],'#6f857d',2);
 }
 rect(c,x,y-7,w,13,'#788c86');rect(c,x,y-8,w,4,'#b7bdaa');rect(c,x,y+3,w,3,'#576c68');
 for(let p=x+8;p<x+w-2;p+=16)stroke(c,[[p,y-2],[p+5,y],[p+10,y-3]],'#8fa095');
}
function hardstand(c,area){
 rect(c,0,0,800,544,'#9da597');
 for(let j=-1;j<11;j++)for(let i=-1;i<12;i++){
  const n=sample(i,j),x=i*81+(j%2)*38,y=j*56;
  rect(c,x+1,y+1,79,54,['#acb09e','#b2b4a0','#a9af9c','#a3ab99'][n%4]);
  stroke(c,[[x+2,y+52],[x+51,y+52],[x+68,y+54]],'#9ea792');
  if(n%7===0)stroke(c,[[x+68,y+1],[x+66,y+7],[x+60,y+9],[x+58,y+16]],'#919c8d');
 }
 if(area){
  for(const pts of [[[0,122],[92,122],[110,111],[200,111]],[[443,99],[483,99],[505,86],[623,86]],[[0,475],[138,475],[158,482],[290,482]],[[632,455],[691,455],[717,440],[800,440]]])conduit(c,pts,8);
  viaduct(c,-12,41,278);viaduct(c,478,36,329);
 }else{
  for(const pts of [[[0,451],[99,451],[151,433],[300,433]],[[302,66],[410,66],[438,75],[505,75]],[[600,351],[658,351],[681,338],[800,338]]])conduit(c,pts,7);
  viaduct(c,285,29,515);
 }
}
function culvert(c){
 const west=16*T,east=19*T;
 rect(c,west-3,0,east-west+6,544,'#6b7f77');rect(c,west+2,0,east-west-4,544,'#95b0a6');
 rect(c,west+5,0,9,544,'#839f96');rect(c,east-7,0,5,544,'#b4beb0');
 for(let i=0;i<28;i++){
  const n=sample(i,17),x=west+14+n%62,y=i*19;
  stroke(c,[[x-5,y],[x,y+1],[x+6,y],[x+9,y]],i%3===0?'#bfccba':'#9fb7aa');
 }
 for(const x of [west-4,east-1])for(let y=0;y<544;y+=31){
  rect(c,x,y,6,30,'#84958a');rect(c,x,y,5,2,'#b9b99c');
 }
}
export const roads={
 works:[[[12,-1],[12,4],[12,7],[17,7],[18.1,8.2],[18,10.2],[18.3,11],[19,11],[19,12]],[[1,6],[4,6],[7,7],[13,7]],[[4,2],[4,4],[4,6],[6,7]],[[5,8],[6,10],[6,13]],[[6,10],[5,11],[5,12]]],
 switchyard:[[[4,1],[4,6],[6,8],[8,9],[12,9],[14,8],[15,6]],[[7,9],[7,11],[10,11]],[[19,6],[21,5],[21,1]]]
};
const silhouettes={
 works:[['tanks',2,4,1],['tower',6,4.5,1.83],['switchgear',17.4,4.2,1.25],['tanks',20.5,4.3,1.08],['reel',8.1,3.8,.66],['tanks',10.2,12.6,1.11],['switchgear',13.5,12.7,1.22],['reel',15.2,13,.7]],
 switchyard:[['switchgear',9.2,4.7,1.15],['tanks',11.6,4.6,1],['tower',14.1,4.45,1.55],['reel',2.5,10,.9],['tanks',21.2,11.3,1.15],['switchgear',12.1,15.4,1.03]]
};
// Stepped service curbs follow the actual unwalkable edges. Their posts never occupy the lane.
function barrier(c,points){
 const high=points.map(([x,y])=>[x,y-10]),low=points.map(([x,y])=>[x,y-5]);
 stroke(c,low,'#7f8d78',2);stroke(c,high,'#758677',2);stroke(c,high.map(([x,y])=>[x,y-1]),'#bdbe9c');
 for(let i=0;i<points.length-1;i++){
  const [a,b]=points[i],[x,y]=points[i+1],length=Math.hypot(x-a,y-b),n=Math.ceil(length/27);
  for(let j=0;j<=n;j++){
   const xx=a+(x-a)*j/n,yy=b+(y-b)*j/n;rect(c,xx-1,yy-12,3,14,'#788578');rect(c,xx-1,yy-12,3,2,'#cfb995');rect(c,xx-2,yy,5,2,'#8c9983');
  }
 }
}
function verge(c,x,y,w){
 const pts=[[x-w,y],[x-w+6,y-4],[x-5,y-7],[x+w-10,y-5],[x+w,y-1],[x+w-7,y+4],[x+3,y+5],[x-w+10,y+4]];
 polygon(c,pts,'#9daa87');
 for(let i=0;i<4;i++){
  const a=x-w+8+i*(w*2-12)/4,b=y+(i%2)*2,n=sample(a|0,b);
  stroke(c,[[a-3,b-3],[a,b],[a-1,b-5],[a+2,b-1],[a+4,b-4]],n%3===0?'#91a17f':'#aeb48e',1.7);
 }
}
function shopSurface(c,map,land){
 c.save();c.clip(land.clip);
 rect(c,0,0,800,544,'#b4aa89');
 const paving=[...roads[map.id],...roadRuns(map)].map(route);
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [ink,size] of [['#c4b38e',76],['#d0ba92',51],['#d6c099',29]]){
  for(const road of paving)stroke(c,road,ink,size);
 }
 c.restore();
 for(let y=3;y<544;y+=12)for(let x=4;x<800;x+=18){
  const n=sample(x,y);if(n%5>1)continue;
  const a=x+n%11,b=y+(n>>>8)%8;
  stroke(c,[[a,b+1],[a+2,b],[a+5,b]],n%2?'#c1af8b':'#dcca9f');
  if(n%17===0){polygon(c,[[a,b],[a+2,b-2],[a+6,b-2],[a+8,b],[a+5,b+1]],'#a79d81');rect(c,a+2,b-2,3,1,'#d4c39c');}
 }
 for(const [n,pts] of roads[map.id].entries()){
  if(n!==0)continue;
  for(let i=1;i<pts.length;i++){
   const [ax,ay]=xy(...pts[i-1]),[bx,by]=xy(...pts[i]),dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);
   for(let t=15;t<d-4;t+=23)for(const side of [-1,1]){
    const x=ax+dx*t/d-dy/d*side*8,y=ay+dy*t/d+dx/d*side*8;
    stroke(c,[[x,y],[x+dx/d*6,y+dy/d*6]],'#c4ad85',2);
   }
  }
 }
 c.restore();bankRim(c,land,'#c6b99b');
}
export function yardFloor(c,map,art){
 const works=map.id==='works';hardstand(c,works);if(!works)culvert(c);
 const walk=(x,y)=>map.tiles[y]?.[x]==='.'&&(works||!bridgeGap({x,y}));
 const extend=map.exits.filter(e=>e.road);
 const land=banks(c,map,walk,{dark:'#747f71',rock:'#949d86',lip:'#b7b59a'},7,extend);
 shopSurface(c,map,land);
 const outside=works?[[[0,154],[38,154],[50,144],[83,144]],[[258,123],[278,123],[287,113],[311,113]],[[459,137],[517,137],[535,126],[622,126]]]:[[[276,153],[381,153],[396,143],[460,143]]];
 for(const pts of outside)conduit(c,pts,5);
 const plantings=works?[[134,149,26],[286,146,18],[486,152,26],[696,155,20],[295,350,12],[422,393,20],[222,473,32],[669,468,20]]:[[259,170,21],[329,171,11],[443,166,18],[72,301,19],[384,454,24],[644,345,20],[720,341,18]];
 for(const [x,y,w] of plantings)verge(c,x,y,w);
 const fences=works?[[[299,149],[311,149],[311,80]],[[484,149],[529,149],[564,145]],[[287,338],[326,338],[349,346]],[[454,343],[492,343]]]:[[[246,175],[287,175],[313,170]],[[393,169],[437,169]],[[634,320],[681,320],[707,313]],[[329,442],[365,442],[385,446]]];
 for(const pts of fences)barrier(c,pts);
 for(const [name,x,y,size] of silhouettes[map.id]){
  const [px,py]=xy(x,y);yardPiece(c,art,name,px,py,size);
 }
 if(works){
  // The hoist's paired rails end in the working mine mouth.
  for(const x of [19*T+7,19*T+24]){
   stroke(c,[[x,10*T+27],[x,12*T+20]],'#817a67',3);
   stroke(c,[[x-1,10*T+27],[x-1,12*T+19]],'#b3aa8d');
  }
 }
}
const leads=[
 [[12,7.18],[12,6.32],[13,5.94],[14.7,5.94],[15.22,5.94]],
 [[10,11.18],[11,11.18],[11.65,10.62],[14.4,10.62],[15.12,9.9],[15.12,7.17],[15.50,6.82]]
];
function lamps(c,x,y,bits){
 for(let i=0;i<2;i++){
  const a=x-4+i*8;rect(c,a-2,y-2,5,5,'#445c58');rect(c,a-1,y-1,3,3,bits&(1<<i)?(i?'#c1e4cf':'#ffe39f'):'#867c66');
 }
}
// An enamel circuit plate on the existing cabinet, visible before inspection.
// The local drone/battery, matching pad marks and east bridge share its wiring.
// Only the real saved contacts light it; drawing never advances a mechanism.
function cabinetCircuit(c,x,y,bits){
 c.save();c.translate(x-16,y-38);
 const dark='#626c60',paper='#e5d7b0',wire='#93947e',live='#c49e58';
 polygon(c,[[1,0],[43,0],[45,2],[45,31],[1,31],[0,29],[0,2]],paper,'#7c7b66');
 for(const a of [2,41]){rect(c,a,2,2,2,'#b09b70');rect(c,a,27,2,2,'#b09b70');}
 // Printed drone: two pods, a low body and the paired barrel marks.
 rect(c,4,7,14,3,'#7b9185');rect(c,3,6,4,5,dark);rect(c,15,6,4,5,dark);
 polygon(c,[[8,4],[13,4],[15,7],[14,11],[8,11],[6,8]],'#a6b4a0',dark);
 rect(c,8,4,2,2,paper);rect(c,12,4,2,2,paper);
 // The same lightning-marked cell that the defeated inspector drops.
 rect(c,28,2,3,2,dark);rect(c,26,4,8,10,dark);rect(c,27,5,6,8,'#9dab93');
 polygon(c,[[30,5],[28,9],[30,9],[29,12],[32,8],[30,8]],paper);
 stroke(c,[[11,12],[11,15],[20,15],[20,18]],wire);
 stroke(c,[[30,15],[30,14]],wire);stroke(c,[[20,15],[30,15]],wire);
 stroke(c,[[18,16],[20,18],[22,16]],dark);
 function plate(a,bit){
  const lit=!!(bits&bit),color=lit?live:wire;
  stroke(c,[[20,18],[a,18],[a,20]],color);
  polygon(c,[[a-4,21],[a-3,19],[a+3,19],[a+5,22],[a+3,25],[a-3,25],[a-5,23]],lit?'#f0dfaa':'#c1bea2',dark);
  if(bit===1)stroke(c,[[a-2,23],[a,20],[a+2,23],[a-2,23]],dark);
  else for(const d of [-1,2])stroke(c,[[a+d-1,20],[a+d,23]],dark);
  stroke(c,[[a,26],[a,28],[31,28]],color);
 }
 plate(11,1);plate(23,2);
 stroke(c,[[31,28],[31,23],[33,23]],bits===3?live:wire);
 stroke(c,[[31,21],[33,23],[31,25]],dark);
 // A genuine gap remains in the little bridge until both circuits are live.
 rect(c,34,19,2,8,dark);rect(c,41,19,2,8,dark);
 rect(c,35,21,bits===3?7:2,4,bits===3?'#b4c5a4':'#a19d7e');
 if(bits!==3)rect(c,40,21,2,4,'#a19d7e');
 c.restore();
}
function contactPlate(c,at,lit,pulse,quiet){
 const x=(at.x+.5)*T,y=(at.y+.83)*T;
 const rim=[[x-12,y-6],[x-7,y-10],[x+8,y-10],[x+13,y-5],[x+13,y+2],[x+8,y+6],[x-7,y+6],[x-13,y+2]];
 polygon(c,rim,lit?'#75887b':'#918471','#5e675e');
 polygon(c,[[x-10,y-5],[x-6,y-8],[x+6,y-8],[x+10,y-4],[x+10,y+1],[x+6,y+4],[x-6,y+4],[x-10,y+1]],lit?'#9ca997':'#b6ad90');
 const mark=lit?(at.bit===1?'#ffe3a1':'#d4efda'):(at.bit===1?'#986f4f':'#647e7d');
 if(at.bit===1){stroke(c,[[x-5,y+1],[x,y-5],[x+5,y+1],[x-5,y+1]],mark,2);}
 else for(const d of [-3,3])stroke(c,[[x+d-1,y-5],[x+d+1,y+1]],mark,2);
 for(const d of [-1,1])rect(c,x+d*9-1,y-3,2,2,lit?'#e0d8b1':'#807a68');
 if(pulse>=0&&pulse<.5&&!quiet){
  c.save();c.globalAlpha=1-pulse*2;
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,r=13+15*pulse;
   stroke(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r*.58],[x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+5)*.58-1]],mark,2);
  }c.restore();
 }
}
function bridge(c,s){
 const x=16*T,end=19*T,y=6*T+5,u=bridgeTravel(s),width=10+u*(end-x-20)/2;
 for(const d of [-1,1]){
  const shoulder=d===1?x:end;
  c.save();c.translate(shoulder,y);c.scale(d,1);
  rect(c,-5,0,14,30,'#5e716c');rect(c,-6,1,13,4,'#b2b29a');
  polygon(c,[[0,5],[width+1,5],[width+1,24],[width-3,28],[0,28]],'#526d69');
  rect(c,0,4,width,19,'#a8aa90');rect(c,0,5,width,2,'#c4bda1');rect(c,0,23,width,3,'#907269');
  for(let n=4;n<width-1;n+=8){rect(c,n,8,1,12,'#788c80');rect(c,n+2,8,1,2,'#e0cb9d');}
  for(const a of [0,20]){rect(c,3,a,4,7,'#677f74');rect(c,3,a,4,2,'#cdbd92');}
  c.restore();
 }
 lamps(c,x-4,y+1,s.trails.contacts);lamps(c,end+5,y+1,s.trails.contacts);
}
function steam(c,s,quiet){
 if(quiet)return;
 const [col,row,size]=s.scene==='works'?[6,4.5,1.83]:[14.1,4.45,1.55];
 const [x,foot]=xy(col,row),top=foot-76*size;
 for(let i=0;i<3;i++){
  const t=(s.clock*.19+i/3)%1,a=x+Math.sin(t*2.7)*9*size-2,b=top-t*22*size,w=(3+t*5)*size;
  c.save();c.globalAlpha=.32*(1-t);
  polygon(c,[[a-w,b],[a-w+1,b-3],[a-2,b-4],[a+1,b-3],[a+4,b-5],[a+w,b-3],[a+w+2,b],[a+w-2,b+2],[a-1,b+3]],'#e9e8d3');c.restore();
 }
}
function travellingCharge(c,pts,u,color){
 const lengths=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]));
 let rem=u*lengths.reduce((a,b)=>a+b,0);
 for(let i=0;i<lengths.length;i++){
  if(rem>lengths[i]){rem-=lengths[i];continue;}
  const a=pts[i],b=pts[i+1],t=rem/lengths[i],x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
  rect(c,x-2,y-1,5,2,color);rect(c,x,y-2,2,4,'#efe0b2');return;
 }
}
export function yardUnder(c,s,quiet){
 if(s.scene!=='switchyard'&&s.scene!=='works')return;
 steam(c,s,quiet);if(s.scene==='works')return;
 for(let i=0;i<CONTACTS.length;i++){
  const pad=CONTACTS[i],lit=s.trails.contacts&pad.bit,pts=route(leads[i]),edge=i?'#708887':'#a78363';
  stroke(c,pts,'#857f71',3);stroke(c,pts,lit?(i?'#b3d3bc':'#e8c788'):edge);
  const e=s.events.findLast(e=>e.type==='relayContact'&&e.bit===pad.bit),age=e?s.clock-e.t:-1;
  if(age>=0&&age<.52&&!quiet)travellingCharge(c,pts,age/.52,i?'#c3e8d0':'#ffe6a1');
  contactPlate(c,pad,lit,age,quiet);
 }
 bridge(c,s);
}
export function yardDoor(c,s,e,locked){
 if(e.to!=='switchyard'&&s.scene!=='switchyard'&&!(s.scene==='works'&&e.to==='entry'))return false;
 const x=(e.x+.5)*T,y=(e.y+.56)*T;
 if(s.scene==='works'&&e.to==='entry'){
  polygon(c,[[x-19,y-3],[x-15,y-10],[x+13,y-10],[x+18,y-5],[x+18,y+9],[x+12,y+15],[x-17,y+15]],'#68766d',ink);
  if(locked){
   for(let i=0;i<5;i++)rect(c,x-14,y-7+i*4,28,3,i%2?'#859188':'#9b9e88');
   stroke(c,[[x-12,y],[x,y+4],[x+11,y-2]],'#6e695b',2);rect(c,x-2,y+1,4,5,brass);
  }else for(let i=0;i<5;i++){rect(c,x-14,y-6+i*4,28,3,['#626a61','#7c7f6c','#95927b','#aaa082','#c5b18d'][i]);}
  for(const sign of [-1,1]){
   const rail=x+sign*18;
   for(const yy of [-7,11])rect(c,rail-1,y+yy-6,3,8,iron);
   stroke(c,[[rail,y-13],[rail,y+5]],'#c0aa83',2);
  }
  return true;
 }
 const down=e.face==='down';
 for(const d of [-1,1]){
  const a=x+d*13;rect(c,a-3,y-8,6,16,iron);rect(c,a-3,y-9,6,3,brass);rect(c,a-2,y-6,2,9,'#b5b49a');
 }
 for(let dy=0;dy<2;dy++){const b=y+dy*5;stroke(c,[[x-4,b+(down?-1:1)*2],[x,b],[x+4,b+(down?-1:1)*2]],'#e0c99b',2);}
 if(e.yard){
  const hinge=x-14,level=y-5;
  c.save();c.translate(hinge,level);if(!locked)c.rotate(-Math.PI*.46);
  rect(c,-2,-3,31,6,ink);rect(c,-1,-3,29,4,'#a38a68');
  for(const a of [2,12,22])rect(c,a,-3,4,4,'#e3c697');
  rect(c,-2,-2,4,4,brass);c.restore();
 }else if(locked){stroke(c,[[x-13,y-5],[x-2,y-2],[x+12,y-6]],ink,2);rect(c,x-2,y-3,5,5,brass);}
 return true;
}
export function yardProp(c,s,art,o,x,y,p=s.p){
 if(o.kind==='yardCabinet'){
  yardPiece(c,art,'cabinet',x,y,.76);cabinetCircuit(c,x,y,s.trails.contacts);
  lamps(c,x+1,y-2,s.trails.contacts);return true;
 }
 if(o.kind==='insulator'||o.kind==='cableSpool'){yardPiece(c,art,o.kind==='insulator'?'insulators':'reel',x,y,.62);return true;}
 if(s.scene==='works'&&o.kind==='hoist'){
  c.save();c.globalAlpha*=hoistOpacity(p,x,y);yardPiece(c,art,'lift',x,y,HOIST_SCALE);c.restore();return true;
 }
 return false;
}
