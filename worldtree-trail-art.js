import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {barriers,orchardBoards} from './worldtree-rebound.js?v=combat201';
import {banks,bankRim,craft,rect,polygon,stroke,sample} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {rootedScenery,sceneryVariant,twinkle,outsideRoom,roadExtensions} from './worldtree-journey-scenery.js?v=weapon241';
import {roadRuns,inRoadMouth} from './worldtree-passages.js?v=secrets194b';
import {waterways,streamWidth,streamDistance,freightGap,lostWalk,millDeck,orchardBridge,yardCrossing} from './worldtree-journey-trails.js?v=orchard263';

const T=32,TAU=2*Math.PI;
const indices={tower:0,cooling:2,pylon:3,freightBrake:4,reedBoat:6,mill:7,thorn:8,wicket:10,millCup:11};
function piece(c,art,id,x,feet,size=1){
 const i=indices[id],w=Math.round(96*size);
 drawWorldObject(c,art.trail,i%4*96,Math.floor(i/4)*96,96,96,Math.round(x-w/2),Math.round(feet-85*size),w,w);
}
const xy=([x,y])=>[(x+.5)*T,(y+.5)*T];
function oval(c,x,y,rx,ry,color){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();
}
const palettes={
 southwall:{far:'#95ac7f',shadow:'#809875',meadow:'#a8bd83',grass:'#91a775',spark:'#c5cf99',rim:'#b5bd91',bank:'#87987a',side:'#6f856e',soil:'#b8aa83',path:'#d8c49a',dust:'#e3d2a9',deep:'#69958c',water:'#81aa9b',ripple:'#aec7ad'},
 freightCut:{far:'#abb19c',shadow:'#98a38e',meadow:'#c5b491',grass:'#b29e80',spark:'#d9c69e',rim:'#c0b99c',bank:'#8c9b8e',side:'#6c807b',soil:'#b19e80',path:'#d4bb94',dust:'#e0caa3',deep:'#648e90',water:'#80a3a0',ripple:'#b3c4ad'},
 millRace:{far:'#8ba18a',shadow:'#788f7c',meadow:'#a9b78d',grass:'#8fa382',spark:'#c4cda5',rim:'#bfbea0',bank:'#819388',side:'#657d75',soil:'#afa583',path:'#cec4a1',dust:'#e4d5af',deep:'#598f8c',water:'#7da99f',ripple:'#b9d2b8'},
 fenroad:{far:'#788683',shadow:'#667778',meadow:'#a7aa8c',grass:'#909b80',spark:'#c2c5a4',rim:'#b5b49a',bank:'#829286',side:'#637975',soil:'#a69c83',path:'#c2b396',dust:'#d5c7a5',deep:'#688687',water:'#809c98',ripple:'#a5b5a8'}
};
export const routes={
 southwall:[
  [37,[[12,-1],[12,4],[10.3,4.7],[9.05,5.7],[8.1,6.4],[7.9,7.9],[10,8],[14,8],[15,9.7],[18.4,10.6],[19,12],[24,12]]],
  [25,[[10.6,4.8],[12.4,4.5],[14.6,4.5],[18.5,4.6],[20.1,5.05],[20.1,6.75],[18.9,8.3],[18,10.6]]],
  [24,[[7.95,8],[6,10.1],[6,14.1]]],
  [17,[[6.1,10.05],[7.5,10.05],[9.47,10]]],
  [17,[[13,10],[14.1,10],[15.5,9.9]]]
 ],
 freightCut:[
  [39,[[-1,9],[4.7,9],[6.5,9.6],[7.2,11.5],[10.8,11.5],[15,11.5],[18.5,12],[13.5,12],[12,14.6],[12,17]]],
  [24,[[5.5,9.2],[6.05,7.8],[6.05,6.5],[7.25,5.65],[8.8,5.1],[10.2,5]]],
  [20,[[13.6,5],[15.1,5],[16,4.9]]],
  [23,[[4.8,9.1],[4,11],[4,14],[4,17]]],
  [22,[[17.3,11.5],[19,12],[21,12],[21,14]]]
 ],
 millRace:[
  [34,[[24,10],[20.3,10],[18.3,9.9],[17.8,8.55],[17,8],[15.5,7.6],[13.4,7],[9.1,7],[6.8,6.2],[4.5,6],[0,6]]],
  [23,[[18,9.5],[16.4,11.4],[14,12.6],[10.3,12.5],[7.5,11.6],[5.05,9.6],[5.05,7.65],[4.8,6.2]]]
 ],
 fenroad:[
  [27,[[-1,11],[4.1,11],[6.7,9.3],[7,7.85],[7.6,7.1],[10.2,6.5],[13.1,6.4],[15.5,6],[18,5],[19,4.1],[21,4],[24,4]]],
  [25,[[5.4,10.75],[6.6,11.3],[7.5,12.3],[11.3,12.5],[14.3,12.3],[15.8,11.2],[15.85,10.1],[16.02,9.25],[17.25,9.08],[18.25,7],[19,5.1],[19.2,4.1]]],
  [17,[[7.8,9.3],[9,9],[15,9],[16.7,8.7],[18,7.7]]]
 ]
};
const forest={
 southwall:[
 ['oak',[[3,4],[6,3],[9,1],[19,1],[22,5],[3,9],[9,14],[15,13],[20,15]]],
 ['orchard',[[15,2],[17,2],[19,3],[21,4],[16,6],[20,5],[21,7],[22,10],[7,14],[5,14]]],
 ['hedge',[[3,7],[8,3],[14,3],[21,9],[20,14]]]],
 freightCut:[['hedge',[[2,5],[4,6],[6,2],[19,3],[22,7],[17,15]]],['limestone',[[7,3],[10,2],[17,6],[18,7],[21,15],[5,13]]]],
 millRace:[['fir',[[2,2],[4,3],[6,3],[8,1],[14,2],[17,3],[20,5],[23,6],[23,12],[19,14],[3,13]]],
 ['alder',[[7,2],[2,8],[5,12],[8,14],[12,14],[16,14],[21,12],[14,5]]],['limestone',[[1,5],[3,8],[8,9],[13,4],[15,4],[20,6],[10,14]]]],
 fenroad:[['thorn',[[3,6],[1,8],[8,4],[11,3],[14,3],[17,2],[18,2],[23,5],[21,8],[20,12],[17,14],[12,15],[6,14],[2,13]]],
 ['alder',[[2,5],[6,5],[10,4],[17,3],[23,7],[19,13],[8,14]]],['heath',[[4,8],[7,5],[14,4],[21,7],[19,12],[4,14]]]]
};
function path(c,coords,width,brush){
 const pts=coords.map(xy);c.beginPath();c.moveTo(...pts[0]);
 for(let i=1;i<pts.length-1;i++){
  const [x,y]=pts[i],[a,b]=pts[i+1];c.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
 }
 c.lineTo(...pts.at(-1));c.lineCap='round';c.lineJoin='round';c.lineWidth=width;c.strokeStyle=brush;c.stroke();c.lineCap='butt';
}
const trailInks=new WeakMap();
function trailInk(c,id,pal,kind){
 let inks=trailInks.get(c);if(!inks){inks=new Map();trailInks.set(c,inks);}
 const key=id+'/'+kind;if(inks.has(key))return inks.get(key);
 const wet=kind==='water',layer=document.createElement('canvas');
 layer.width=wet?107:84;layer.height=wet?83:78;
 const ctx=layer.getContext('2d');rect(ctx,0,0,layer.width,layer.height,wet?pal.water:pal.path);
 if(wet){
  for(let i=0;i<22;i++){
   const n=sample(i,209),u=n%99,v=(n>>>12)%79;
   stroke(ctx,[[u-4,v+1],[u-1,v],[u+4+i%5,v],[u+6+i%5,v-1]],i%4===0?pal.ripple:pal.deep);
  }
 }else{
  for(let i=0;i<21;i++){
   const n=sample(i,62),x=n%83,y=(n>>>8)%77;
   if(i%3===1){stroke(ctx,[[x-4,y+1],[x,y-1],[x+5,y-1]],pal.dust);}
   else if(i%3===0){rect(ctx,x,y,3,1,pal.soil);rect(ctx,x+4,y+1,2,1,pal.soil);}
  }
 }
 const ink=c.createPattern(layer,'repeat');inks.set(key,ink);return ink;
}
function water(c,id,pal,beyond){
 const view=beyond??{x:0,y:0,w:800,h:544};
 rect(c,view.x,view.y,view.w,view.h,pal.far);
 for(let y=Math.floor(view.y/20)*20+3;y<view.y+view.h;y+=20)for(let x=Math.floor((view.x+15)/32)*32-15;x<view.x+view.w;x+=32){
  const n=sample(x,y),a=x+n%17,b=y+(n>>>5)%13;
  if(n%4!==2)continue;
  polygon(c,[[a-10,b+3],[a-5,b-2],[a+1,b-3],[a+9,b-2],[a+14,b],[a+11,b+2],[a,b+3]],pal.shadow);
 }
 const waterInk=trailInk(c,id,pal,'water');
 if(id==='fenroad'){rect(c,view.x,view.y,view.w,view.h,waterInk);}
 else{
  const span=streamWidth[id],course=waterways[id],courses=[course];
  if(beyond){
   const extra=Math.ceil(Math.max(view.w,view.h)/T)+4;
   for(const [a,b] of [[course[0],course[1]],[course.at(-1),course.at(-2)]]){
    if(a[0]>=0&&a[0]<25&&a[1]>=0&&a[1]<17)continue;
    const dx=a[0]-b[0],dy=a[1]-b[1],length=Math.hypot(dx,dy);
    courses.push([a,[a[0]+dx*extra/length,a[1]+dy*extra/length]]);
   }
  }
  for(const line of courses)path(c,line,span+12,pal.shadow);
  for(const line of courses)path(c,line,span+4,pal.rim);
  for(const line of courses)path(c,line,span,waterInk);
 }
}
function paintFootpaths(c,id,pal,trails){
 const ink=trailInk(c,id,pal,'path');
 for(const [width,pts] of trails)path(c,pts,width+3,pal.soil);
 for(const [width,pts] of trails)path(c,pts,width,ink);
}
function patternedFootpath(c,map,pal){
 rect(c,0,0,800,544,pal.meadow);
 const id=map.id;
 for(let y=3;y<544;y+=16)for(let x=2;x<800;x+=19){
  const n=sample(x,y),u=x+n%11,v=y+(n>>>8)%9;
  if(n%6===1){
   stroke(c,[[u-4,v+1],[u-2,v-2],[u,v],[u+3,v-3]],pal.grass);
   if(n%11===1)rect(c,u+4,v-2,2,1,pal.spark);
  }else if(n%6===2)stroke(c,[[u,v],[u+4,v-1],[u+7,v-1]],pal.spark);
 }
 const trails=[...routes[id],...roadRuns(map).map(line=>[24,line])];
 paintFootpaths(c,id,pal,trails);
}
function wall(c,left,right,y){
 polygon(c,[[left,y-31],[right,y-31],[right,y],[right-4,y+4],[left,y+4]],'#c7b99e','#92917b');
 for(let y0=y-26;y0<y;y0+=8){
  rect(c,left+1,y0,right-left-1,1,'#afa58d');
  for(let x=left+6+(y0%3)*4;x<right-2;x+=20)rect(c,x,y0+1,1,7,'#ada48b');
 }
 rect(c,left,y-33,right-left,4,'#b2aa8e');rect(c,left,y-34,right-left,2,'#e3d4af');
 for(let x=left+5;x<right-11;x+=22){
  polygon(c,[[x,y-34],[x,y-40],[x+7,y-41],[x+9,y-38],[x+9,y-34]],'#d2c3a4','#9b9981');
 }
}
function railViaduct(c,art){
 const a=-19,b=265,y=73;
 // The line disappears into the transfer shed. Both floor and roof reach past
 // the rail end so elevated tracks never stop in midair.
 polygon(c,[[198,90],[209,61],[302,59],[321,77],[321,96],[211,98]],'#969a86','#7e897b');
 rect(c,204,54,114,37,'#a99e85');rect(c,207,60,108,20,'#b6ad94');
 polygon(c,[[197,56],[211,46],[281,42],[304,45],[322,52],[319,58],[206,61]],'#7a938b','#657d77');
 stroke(c,[[201,56],[214,49],[282,45],[300,46]],'#a5b29d',2);
 for(let xx=216;xx<=295;xx+=17){rect(c,xx,64,12,10,'#6e8580');rect(c,xx+2,65,8,5,'#abc1a9');rect(c,xx+6,65,1,8,'#82968a');}
 for(const [x,bottom,k] of [[299,82,.9],[553,82,1.08],[628,103,1.29],[701,89,.88]])piece(c,art,'cooling',x,bottom,k);
 for(const x of [36,127,212])piece(c,art,'pylon',x,y+47,.87);
 polygon(c,[[a,y-8],[b-17,y-15],[b,y-10],[b,y+1],[a,y+8]],'#93a7a7','#6c8285');
 stroke(c,[[a,y-9],[b-20,y-16],[b,y-12]],'#bdc8b1',3);
 stroke(c,[[a,y+4],[b,y-4]],'#768b8d',3);
 for(let x=37;x<b-15;x+=23){
  const yy=y-Math.floor((x-a)/38);rect(c,x,yy-8,2,10,'#758a89');rect(c,x+1,yy-6,1,2,'#d9ceb1');
 }
}
function grassEdge(c,map,shore,pal){
 for(const {pts,side,k} of shore.edges){
  const [x,y]=pts[2];if(k%3===0)continue;
  if(map.id==='fenroad'){
   if(k%5===0)craftReeds(c,x,y,k);
   continue;
  }
  if(streamDistance(map.id,x/T-.5,y/T-.5)<2)continue;
  // Dry boundaries merge into the neighbouring meadow. Individual hummocks
  // break up the collision grid where there is no vertical bank or waterline.
  const nx=[0,1,0,-1][side],ny=[-1,0,1,0][side],a=x+nx*5,b=y+ny*6;
  polygon(c,[[a-13,b+2],[a-9,b-2],[a-4,b-2],[a,b-5],[a+7,b-3],[a+13,b],[a+9,b+3],[a-3,b+4]],pal.far);
  stroke(c,[[a-6,b+2],[a-7,b-1],[a-3,b],[a-2,b-3]],pal.shadow);
  if(k%3===1)stroke(c,[[a+3,b+2],[a+7,b+1],[a+9,b-1]],pal.grass);
 }
}
function craftReeds(c,x,y,k){
 for(let i=0;i<4;i++){
  const a=x-6+i*4,b=y+1+(i%2)*2,h=7+(k>>>i)%7;
  stroke(c,[[a,b],[a-1,b-3],[a+i-2,b-h]],i%2?'#879b81':'#758a79',2);
  if(i===1||i===3)stroke(c,[[a+i-2,b-h],[a+i-2,b-h-3]],'#a89978',2);
 }
}
function freightRails(c){
 const line=[[5,9],[7.5,10.7],[9,11.48],[15.5,11.48],[18.4,12],[19.6,13.9],[20,16.6]].map(xy);
 for(let i=1;i<line.length;i++){
  const [ax,ay]=line[i-1],[bx,by]=line[i],dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
  const nx=-dy/length,ny=dx/length;
  for(let n=3;n<length;n+=13){
   const x=ax+n*dx/length,y=ay+n*dy/length;
   stroke(c,[[x-nx*10,y-ny*10],[x+nx*10,y+ny*10]],'#ae9674',3);
  }
  for(const d of [-6,6]){
   stroke(c,[[ax+d*nx,ay+d*ny],[bx+d*nx,by+d*ny]],'#888879',2);
   stroke(c,[[ax+d*nx,ay+d*ny-1],[bx+d*nx,by+d*ny-1]],'#c2b99a');
  }
 }
}
function sceneryBehind(c,map,art){
 const id=map.id;
 if(id==='southwall'){
  wall(c,40,10*T+10,66);wall(c,14*T+22,757,66);
  for(const x of [105,309,463,700])piece(c,art,'tower',x,70,x===309||x===463?.77:.63);
 }else if(id==='freightCut')railViaduct(c,art);
 else if(id==='fenroad'){
  for(const [x,y,sz] of [[134,91,.62],[171,98,.49],[601,59,.79],[676,93,.59]])piece(c,art,'thorn',x,y,sz);
 }
}
function bridge(c,id,x0,x1,top,h){
 const bottom=top+h;
 polygon(c,[[x0-5,top+2],[x0+2,top-3],[x1-3,top-3],[x1+5,top+1],[x1+6,bottom+6],[x0-3,bottom+7]],'#667f74');
 if(id==='southwall'){
  rect(c,x0,top,x1-x0,h,'#ccbf9b');rect(c,x0,bottom-3,x1-x0,12,'#adab90');
  for(let x=x0+10;x<x1-15;x+=43){
   polygon(c,[[x,bottom+10],[x+2,bottom+3],[x+8,bottom-1],[x+16,bottom-2],[x+23,bottom+1],[x+27,bottom+8],[x+27,bottom+11]],'#719489','#939b81');
   stroke(c,[[x-1,bottom+7],[x+2,bottom+1],[x+8,bottom-4],[x+17,bottom-5],[x+25,bottom-1],[x+29,bottom+6]],'#dccaa5',2);
  }
  for(let row=0;row<4;row++)for(let x=x0+(row%2)*7;x<x1-5;x+=18){
   const y=top+row*7;stroke(c,[[x,y+1],[x+2,y+5],[Math.min(x1-2,x+15),y+5]],'#b2aa8d');
  }
  for(const y of [top-3,bottom-3]){
   rect(c,x0,y,x1-x0,4,'#9fa38b');rect(c,x0,y-1,x1-x0,2,'#dfd3ad');
   for(const x of [x0+2,x1-4]){rect(c,x-3,y-5,7,8,'#a7ac92');rect(c,x-4,y-6,9,3,'#e5d6b1');}
  }
 }else{
  const steel=id==='freightCut';rect(c,x0,top,x1-x0,h,steel?'#829493':'#9d896a');
  const spacing=steel?16:9;
  for(let x=x0+1,i=0;x<x1;x+=spacing,i++){
   const w=Math.min(spacing-1,x1-x);
   rect(c,x,top+1,w,h-2,steel?(i%3?'#9ba8a0':'#acb1a2'):(i%3?'#baa27d':'#c5ae83'));
   rect(c,x+1,top+2,1,h-4,steel?'#c5c9ac':'#d6be8b');
   if(!steel&&i%3===1)stroke(c,[[x+3,top+6],[x+4,top+12],[x+3,top+18]],'#a08769');
   for(const y of [top+3,bottom-5])rect(c,x+3,y,2,2,steel?'#607879':'#83755f');
  }
  if(steel){
   for(let x=x0+3;x<x1-12;x+=25){
    stroke(c,[[x,bottom+8],[x+11,bottom-1],[x+22,bottom+8]],'#98716b',3);
    stroke(c,[[x+2,bottom+7],[x+11,bottom]],'#cf8e79');
   }
   for(const y of [top+9,bottom-12]){rect(c,x0,y,x1-x0,4,'#747c73');rect(c,x0,y,x1-x0,1,'#d5c5a1');}
  }else{
   for(const y of [top-2,bottom-1])for(let x=x0+2;x<x1;x+=28){
    rect(c,x,y-4,4,9,'#867561');rect(c,x,y-5,3,2,'#d1be93');
    if(x+30<x1)stroke(c,[[x+2,y-3],[x+13,y+1],[x+21,y+1],[x+29,y-3]],'#b4a27c',2);
   }
  }
 }
}
function mooringNotch(c,x,y,face){
 const side=face==='right'?1:-1;
 for(const dy of [-11,11]){
  rect(c,x-10,y+dy-2,20,4,'#9e8968');rect(c,x-8,y+dy-2,17,1,'#ebcb8b');
  rect(c,x+side*7-1,y+dy-3,3,6,'#c29e62');rect(c,x+side*7,y+dy-3,2,2,'#f8d997');
 }
}
const isDeck={southwall:p=>orchardBridge(p)||orchardBoards(p)&&p.x>barriers.southwall.x,freightCut:p=>freightGap(p)||yardCrossing(p),millRace:millDeck,fenroad:lostWalk};
export function trailFloor(c,map,art){
 const id=map.id,pal=palettes[id],land=(x,y)=>map.tiles[y]?.[x]==='.'&&!isDeck[id]({x,y});
 water(c,id,pal);sceneryBehind(c,map,art);
 const shore=banks(c,map,land,{rock:pal.bank,dark:pal.side,lip:pal.rim,foam:pal.ripple},id==='fenroad'?4:6,map.exits.filter(e=>e.road));
 c.save();c.clip(shore.clip);patternedFootpath(c,map,pal);if(id==='freightCut')freightRails(c);c.restore();bankRim(c,shore,pal.spark);grassEdge(c,map,shore,pal);
 if(id==='southwall')bridge(c,id,9*T+5,14*T-5,8*T+1,T-1);
 else if(id==='freightCut'){
  bridge(c,id,10*T-2,15*T+3,11*T+1,2*T-2);
  mooringNotch(c,10*T+18,5.5*T,'right');mooringNotch(c,14*T+14,5.5*T,'left');
  // The line from the actual brake winds back along the masonry on the upper bank.
  stroke(c,[[16.5*T,4.8*T],[16.8*T,3.5*T],[18.1*T,2.8*T],[22.5*T,2.8*T],[25*T,3.3*T]],'#697d77',2);
 }else if(id==='millRace'){
  bridge(c,id,9*T,15*T-3,7*T+2,T-4);
  piece(c,art,'mill',11*T+14,10*T+16,1.12);
  stroke(c,[[11*T-5,9*T+30],[9*T+8,9*T+22],[7*T+10,8*T+25],[6.5*T,8*T+21]],'#7a806a',6);
  stroke(c,[[11*T-5,9*T+28],[9*T+8,9*T+20],[7*T+10,8*T+23],[6.5*T,8*T+19]],'#b4b297',3);
 }
 const trees=[];
 for(const [kind,points] of forest[id])for(const [x,y] of points){
  if(map.tiles[y]?.[x]!=='.')trees.push({kind,x,y});
 }
 for(const [x,y] of {southwall:[[12,6],[16,8],[8,9],[15,12],[20,10]],freightCut:[[9,8],[18,6],[21,11]],millRace:[[8,8],[13,9],[16,6],[18,12]],fenroad:[]}[id]){
  if(map.tiles[y]?.[x]==='#')trees.push({kind:id==='southwall'?'hedge':'limestone',x,y});
 }
 trees.sort((a,b)=>a.y-b.y||a.x-b.x);
 for(const {kind,x,y} of trees){
  if(inRoadMouth(map,x,y))continue;
  const n=sample(x,y),size=.71+n%5*.075,xx=(x+.5)*T+n%7-3,feet=(y+.85)*T;
  if(id!=='fenroad'&&streamDistance(id,x,y)<(id==='millRace'?1.9:1.45))continue;
  if(id==='fenroad'){
   oval(c,xx,feet+1,17*size,5*size,'#788b7f');oval(c,xx-1,feet-1,14*size,4*size,'#969d81');
   stroke(c,[[xx-10,feet+4],[xx-4,feet+5],[xx+3,feet+5]],'#afba9f');
  }
  if(kind==='thorn')piece(c,art,'thorn',xx,feet,size);
  else rootedScenery(c,art,sceneryVariant(kind,x,y),xx,feet,size);
 }
 const small={southwall:[['daisy',5,7],['daisy',18,7],['daisy',13,4],['daisy',17,12]],
  freightCut:[['gearbox',5,4],['oreCrate',21,6],['gearbox',17,6]],
  millRace:[['bulrush',10,8],['lilies',12,10],['bulrush',13,9],['daisy',7,10]],
  fenroad:[['bulrush',7,10],['bulrush',12,8],['bulrush',15,9],['bulrush',20,7],['lilies',11,10],['lilies',4,9]]};
 for(const [key,x,y] of small[id])craft(c,art,key,(x+.5)*T,(y+.86)*T,.65);
}
export function trailBeyond(c,map,left,top,width,height){
 const pal=palettes[map.id];if(!pal)return;
 outsideRoom(c,map,left,top,width,height,view=>{
  water(c,map.id,pal,view);
  const exits=roadExtensions(map,Math.ceil(Math.max(width,height))+2).map(([,line])=>[24,line]);
  paintFootpaths(c,map.id,pal,[...routes[map.id],...exits]);
 });
}
function waterWheel(c,clock){
 const x=11*T+14,y=10*T-13,phase=clock*.74;
 oval(c,x+1,y+2,23,27,'#796e5a');oval(c,x,y,22,26,'#baa078');oval(c,x,y,19,22,'#697c70');
 for(let i=0;i<8;i++){
  const a=phase+i*TAU/8,xx=Math.round(x+Math.cos(a)*20),yy=Math.round(y+Math.sin(a)*24);
  stroke(c,[[x,y],[xx,yy]],'#b39368',3);stroke(c,[[x,y-1],[xx,yy-1]],'#cbb088');
  const dx=Math.round(Math.sin(a)*5),dy=Math.round(Math.cos(a)*4);
  stroke(c,[[xx-dx,yy+dy],[xx+dx,yy-dy]],'#796e59',5);
  stroke(c,[[xx-dx,yy+dy-1],[xx+dx,yy-dy-1]],'#c7b287',2);
  if(yy>y+8){
   const drop=(clock*1.8+i*.31)%1;
   rect(c,xx+2,yy+2+drop*8,2,2,'#d1d9b7');
  }
 }
 oval(c,x+1,y,5,5,'#776f60');oval(c,x,y-1,3,3,'#cfb585');
 for(let i=0;i<5;i++){
  const u=(clock*.6+i*.19)%1,xx=x+6+u*29,yy=y+26+u*8+i%2*2;
  stroke(c,[[xx-3,yy-1],[xx,yy],[xx+3,yy]],i%2?'#c6d8b8':'#a4c4b1');
 }
}
function ferryStones(c,s){
 const e=s.events.findLast(evt=>evt.type==='ferryLight'),age=e?s.clock-e.t:5;
 for(let i=0;i<5;i++){
  const x=(10.5+i)*T,y=9.55*T+(i%2?2:-2),t=s.trails.lantern?Math.max(0,Math.min(1,(age-i*.115)/.3)):0;
  if(!t){
   const drift=(s.clock*.30+i*.21)%1;
   if(drift<.47)stroke(c,[[x-6,y+3],[x-3,y+4],[x+4,y+4],[x+7,y+2]],'#9bada2');
   continue;
  }
  c.save();c.globalAlpha=t;
  oval(c,x+1,y+3,11,5,'#6e8a81');
  polygon(c,[[x-12,y+1],[x-9,y-4],[x-3,y-7],[x+6,y-6],[x+11,y-3],[x+12,y],[x+8,y+4],[x-2,y+5],[x-9,y+4]],'#b3b79e','#829784');
  stroke(c,[[x-9,y-3],[x-4,y-5],[x+4,y-5],[x+8,y-3]],'#d5d5ad');
  rect(c,x-3,y-1,3,1,'#849b85');rect(c,x+1,y-2,3,1,'#849b85');
  if(t<1)twinkle(c,x+5,y-9,3,'#dce8c2');c.restore();
 }
}
const currents={
 southwall:[[11.2,6.7],[11.8,9.8],[12.1,12.4],[14.3,15.1]],
 freightCut:[[11.6,3.6],[12.2,5.6],[12.1,7.4],[11.6,10.2],[12.8,13.4]],
 millRace:[[2,4],[8.5,8.4],[9.9,10],[12.1,10.6],[13.5,10],[19.1,7.3]],
 fenroad:[[3,9],[5.4,6.5],[9.4,10.4],[12,8],[13.7,11.2],[18.7,3]]
};
export function trailUnder(c,s){
 if(!currents[s.scene])return;
 for(const [i,spot] of currents[s.scene].entries()){
  const [a,b]=xy(spot),t=(s.clock*.48+i*.24)%1,u=Math.sin(t*Math.PI);
  const x=a+t*8,y=b+t*3;
  c.save();c.globalAlpha=u*.7;stroke(c,[[x-7,y],[x-3,y+1],[x+4,y+1],[x+8,y-1]],palettes[s.scene].ripple,1.5);c.restore();
 }
 if(s.scene==='millRace')waterWheel(c,s.clock);
 if(s.scene==='fenroad')ferryStones(c,s);
 if(s.scene==='freightCut'){
  for(const [x,y] of [[299,16],[553,10],[628,24],[701,29]])for(let i=0;i<3;i++){
   const t=(s.clock*.16+i/3)%1;c.save();c.globalAlpha=.30*(1-t);
   oval(c,x+t*13,y-t*35,5+t*8,3+t*5,'#dbe0c5');c.restore();
  }
 }
}
export function trailDoor(c,s,art,door,locked){
 const [x,y]=xy([door.x,door.y]);
 if(door.trail==='wicket'){
  const sideDoor=door.face==='left'||door.face==='right';
  if(sideDoor){
   const a=x-6;
   for(const side of [-1,1]){
    const b=y+side*15;rect(c,a-3,b-13,7,17,'#858e7b');rect(c,a-2,b-14,7,4,'#c9bf9c');
    rect(c,a-2,b-9,2,11,'#adad91');
   }
   // A visible shutter closes the same gap as the collision cell. Once the
   // distant brake is released it stays folded above the clear passage.
   const top=locked?y-18:y-32,bottom=locked?y+10:y-20;
   polygon(c,[[a-5,top],[a+5,top+3],[a+5,bottom],[a-5,bottom-3]],'#6c7c72','#4e605b');
   stroke(c,[[a-4,top+1],[a+4,top+4],[a+4,bottom-1]],'#b3b89c',1);
   for(let b=top+6;b<bottom-2;b+=locked?6:4){
    stroke(c,[[a-3,b],[a+3,b+2]],'#b0af91',2);
    rect(c,a-2,b+2,4,2,'#4e605b');
   }
   if(locked){
    stroke(c,[[a+5,y-6],[a+7,y-5],[a+7,y-1]],'#5d665a',2);
    rect(c,a+4,y-3,6,7,'#8c775b');rect(c,a+5,y-3,4,5,'#d6b77d');rect(c,a+6,y-1,1,2,'#78654e');
   }else{
    stroke(c,[[a+5,top+5],[a+9,top+5],[a+9,top+10]],'#8c775b',2);
    rect(c,a+8,top+8,4,4,'#d6b77d');
   }
  }else{
   piece(c,art,'wicket',x,y+12,.81);
   if(locked){
    for(let i=-15;i<=16;i+=6){rect(c,x+i,y-8,3,15,'#6c7770');rect(c,x+i,y-8,1,14,'#a7a68b');}
    rect(c,x-16,y-5,34,3,'#88795f');rect(c,x-2,y-6,5,6,'#d3af71');
   }
  }
  return true;
 }
 if(!currents[s.scene])return false;
 // Paths continue past the boundary. A differently worn pair of edge marks is
 // enough to frame them without putting a freestanding shrine on every exit.
 const across=door.face==='left'||door.face==='right';
 for(const d of [-1,1]){
  const a=across?x+1:x+d*13,b=across?y+d*13:y+3;
  if(s.scene==='freightCut'){
   rect(c,a-3,b-7,6,9,'#718682');rect(c,a-3,b-7,6,2,'#b9b997');rect(c,a-1,b-5,2,2,'#d6bf8d');
  }else if(s.scene==='fenroad'){
   stroke(c,[[a-1,b+3],[a,b-7],[a+2,b-12]],'#7c7464',3);stroke(c,[[a,b-1],[a+2,b-4],[a+4,b-4]],'#a9a482',2);
  }else{
   polygon(c,[[a-4,b+2],[a-2,b-3],[a+1,b-4],[a+5,b],[a+4,b+3]],'#a1a38a','#7f8d76');
   stroke(c,[[a-2,b-2],[a+1,b-3],[a+3,b-1]],'#d3cfaa');
  }
 }
 return true;
}
export function trailProp(c,s,art,o,x,y){
 switch(o.kind){
 case 'ferryLamp':case 'marsh':{
  const lit=o.kind==='marsh'||s.trails.lantern;
  craft(c,art,lit?'ferryGlow':'ferryShade',x,y);
  if(lit&&Math.sin(s.clock*4)>.64)twinkle(c,x+8,y-29,2,'#edf3c9');
  return true;
 }
 case 'freightBrake':{
  piece(c,art,o.kind,x,y,.91);
  const e=s.events.findLast(a=>a.type==='wicket'),u=s.trails.wicket?(e?Math.min(1,(s.clock-e.t)/.5):1):0;
  const a=-1.9+2.5*u,ax=x+12,ay=y-21,bx=Math.round(ax+Math.cos(a)*10),by=Math.round(ay+Math.sin(a)*10);
  stroke(c,[[ax,ay],[bx,by]],'#8b7759',3);rect(c,bx-2,by-2,5,4,u?'#86ab83':'#d3a56c');
  return true;
 }
 case 'millCup':
  piece(c,art,'millCup',x,y,.91);rect(c,x+2,y-17+(s.clock*13)%6,2,2,'#d9e6c6');return true;
 case 'reedBoat':piece(c,art,o.kind,x-10,y+3,1);stroke(c,[[x+20,y-26],[x+23,y-19],[x+23,y-12]],'#bdab85',2);return true;
 default:return false;
 }
}
