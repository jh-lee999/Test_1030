import {drawWorldObject,OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {drawActorFrame} from './worldtree-actor-ink.js?v=ground205';
import {banks,bankRim,localDetails,shaft} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';
import {roadRuns,inRoadMouth} from './worldtree-passages.js?v=secrets194b';
// Native pixel units. A prop's pivot is its feet, on the tile used by the simulation.
const T=32, CELL=96, ORIGIN=85;
const names='palace chapel rubble sign foot marsh falls hoist orchard oak fir hedge ashfir snag heath basalt limestone witchspire tank pipes sling drum cart leverbase weight plate oakLean orchardLow youngOak firLean ashLean splitSnag alder hedgeBloom basaltLow limeLow'.split(' ');
const cells=new Map(names.map((name,i)=>[name,[i%8*CELL,Math.floor(i/8)*CELL]]));
export function scenery(c,art,name,x,feet,scale=1){
 const [sx,sy]=cells.get(name),size=Math.round(CELL*scale);
 drawWorldObject(c,art.scenery,sx,sy,CELL,CELL,Math.round(x-size/2),Math.round(feet-ORIGIN*scale),size,size);
}
const crowns=new Set('oak oakLean youngOak orchard orchardLow fir firLean ashfir ashLean snag splitSnag alder'.split(' '));
export function rootedScenery(c,art,name,x,feet,scale){
 scenery(c,art,name,x,feet,scale);
 if(crowns.has(name))(c.canvas.treeOverhangs??=[]).push({name,x,feet,scale});
}
export function overhangingLeaves(c,art,ground,p){
 const x=(p.x+.5)*T,feet=(p.y+.88)*T;
 for(const tree of ground.treeOverhangs??[]){
  const depth=tree.feet-feet;
  if(depth<=0||depth>ORIGIN*tree.scale||Math.abs(x-tree.x)>38*tree.scale+16)continue;
  // The rest of the tree already belongs to the cached ground. Only the piece
  // crossing Butter's silhouette needs another pass, and her face stays legible.
  c.save();c.beginPath();c.rect(x-23,feet-48,46,52);c.clip();c.globalAlpha=.28;
  scenery(c,art,tree.name,tree.x,tree.feet,tree.scale);c.restore();
 }
}
// Use different native silhouettes for neighbouring specimens. Buildings, equipment and
// route signs retain their identity wherever the same drawing appears in the journal.
const variations={
 oak:['oak','oakLean','youngOak','oakLean'],orchard:['orchard','orchardLow'],fir:['fir','firLean','fir'],
 hedge:['hedgeBloom','hedge','hedge'],ashfir:['ashfir','ashLean'],snag:['snag','splitSnag'],heath:['heath'],
 limestone:['limestone','limeLow'],basalt:['basaltLow','basalt']
};
export function sceneryVariant(name,x,y){
 const choices=variations[name];return choices?choices[sample(x,y,15)%choices.length]:name;
}
export function slingshot(c,art,x,feet,size,side=1){
 const [sx,sy]=cells.get('sling');
 c.save();c.translate(Math.round(x),Math.round(feet));c.scale(side,1);
 const w=Math.round(size*38/54);
 drawWorldObject(c,art.scenery,sx+30,sy+32,38,54,-Math.round(w/2),-size,w,size);c.restore();
}
export function mistletoe(c,art,x,feet,size,face,clock){
 const phase=clock%4.7;
 const pose=phase>4.48?1:phase>2.7&&phase<3.65?2:0;
 npcFrame(c,art,'mistletoe',x,feet,face,pose,size);
}

const bx=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function line(c,pts,color,w=1){
 c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
 c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function shape(c,pts,fill,edge){
 c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.stroke();}
}
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=color;c.fill();}
const tileXY=([x,y])=>[(x+.5)*T,(y+.5)*T];
function road(c,points,width,ink){
 const path=points.map(tileXY);
 c.beginPath();c.moveTo(...path[0]);
 for(let i=1;i<path.length-1;i++){
  const [x,y]=path[i],[nx,ny]=path[i+1];c.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
 }
 c.lineTo(...path.at(-1));c.lineJoin='round';c.lineCap='round';c.strokeStyle=ink;c.lineWidth=width;c.stroke();
 c.lineCap='butt';
}
function sample(x,y,seed=0){
 let v=Math.imul(x+97,374761393)+Math.imul(y+21,668265263)+seed*19349663;
 v=Math.imul(v^(v>>>13),1274126177);return (v^(v>>>16))>>>0;
}
const themes={
 witch:{land:'#baaaa0',wild:'#796a78',verge:'#93828a',edge:'#675c69',light:'#b3a194',face:'#83717b',turf:'#a79694',turfLight:'#c1b0a1',bank:'#aa9690',path:'#cbb39e',wear:'#d2bba6',grit:'#a7958c'},
 hub:{land:'#a9c182',wild:'#66866c',verge:'#819d77',edge:'#64745e',light:'#d8c9a2',face:'#99a087',turf:'#91a477',turfLight:'#c0cb96',bank:'#b4ac83',path:'#dbcaa3',wear:'#e4d5af',grit:'#b8aa88'},
 works:{land:'#c9b68d',wild:'#788a82',verge:'#8e9b8b',edge:'#566c69',light:'#d0c0a0',face:'#8c9180',turf:'#b19f80',turfLight:'#dfcda2',bank:'#b9a383',path:'#d8be96',wear:'#e2caa1',grit:'#b4997a'}
};
export const tracks={
 witch:[
  [53,[[11,3],[11.1,4.7],[10.4,6.5],[10.4,8.3],[13.6,9.3],[17.4,9.1],[20,9.4],[25,9]]],
  [23,[[11,8.6],[10.7,10],[12.1,12.3],[12,13.8]]]
 ],
 hub:[
  [44,[[-1,8],[4.5,8],[6.6,8.7],[8.2,9.05],[10,8.85],[12,8],[15,7.8],[17.7,7],[18,5.65],[18.12,5.15],[19.2,5.03],[20.4,4.4],[21,4],[22,4]]],
  [53,[[12,16.6],[12,13],[12.3,10.6],[12,8.1],[12,5.7],[12,1.8]]],
  [31,[[12.3,6.6],[14.7,6.5],[16.4,6.1],[17,5.6],[17,4]]],
  [25,[[6.2,8],[5.8,6.6],[5,5],[1,5],[-1,5]]],
  [23,[[20.1,4.7],[19.4,4.4],[19,4],[19,3]]],
  [32,[[11.2,8.2],[9.8,8.1],[8.45,7.4],[8.05,6.3],[8,5.2]]]
 ],
 works:[
  [49,[[12,-1],[12.1,3.7],[11.8,6.1],[14.3,7.6],[17.6,8.3],[18.3,10.1],[19,12.4]]],
  [26,[[-1,8],[2.5,8],[4.3,8],[6.2,7],[8.3,6.7]]],
  [39,[[1,5.4],[5,5.8],[8.8,6.8],[12.8,7.1],[16.6,7.9]]],
  [31,[[7.1,6.4],[6.3,8.4],[5.4,10.3],[5,12.2]]]
 ]
};
// Rooted objects are set on the inaccessible side of their own region's banks.
const stands={
 witch:[
  ['ashfir',[[2,3],[4,4],[7,1],[14,1],[18,2],[22,4],[1,11],[3,12],[5,16],[18,16],[22,13],[24,6]]],
  ['snag',[[5,6],[17,5],[8,14],[20,7]]],
  ['heath',[[3,6],[5,3],[7,2],[8,15],[9,14],[15,13],[18,13],[21,6],[22,12],[24,11]]],
  ['basalt',[[5,5],[8,2],[10,2],[13,2],[16,2],[17,4],[3,8],[5,13],[7,13],[15,14],[18,14],[20,11]]],
  ['witchspire',[[3,2],[20,3]]]
 ],
 hub:[
  ['oak',[[3,2],[7,2],[9,1],[2,6],[0,10],[3,13],[7,14],[16,13],[19,12],[23,7],[24,11]]],
  ['orchard',[[1,4],[6,2],[8,3],[3,6],[1,12],[5,12],[9,13],[15,14],[19,11],[22,10]]],
  ['fir',[[1,2],[6,0],[9,0],[16,1],[23,2],[24,4],[3,15],[8,16],[22,13]]],
  ['hedge',[[2,6],[8,4],[9,4],[15,3],[16,3],[6,10],[7,11],[9,12],[10,13],[14,12],[15,13],[17,10],[19,10],[22,8]]],
  ['limestone',[[3,4],[8,2],[23,8],[16,11],[2,10]]]
 ],
 works:[
  ['tank',[[4,3],[15,3],[22,11],[13,14]]],
  ['pipes',[[6,4],[9,4],[20,4],[10,11],[15,13]]],
  ['limestone',[[1,7],[3,11],[8,14],[11,13],[15,12],[20,14],[23,8]]],
  ['hedge',[[2,2],[8,1],[15,1],[21,1],[1,9],[9,15],[23,14]]]
 ]
};

function outside(c,map,pal,w,h,view={x:0,y:0,w,h}){
 bx(c,view.x,view.y,view.w,view.h,pal.wild);
 for(let y=Math.floor(view.y/23)*23;y<view.y+view.h;y+=23)for(let x=Math.floor(view.x/31)*31;x<view.x+view.w;x+=31){
  const n=sample(x,y,2),px=x+n%19,py=y+(n>>>8)%11;
  if(n%3===0)shape(c,[[px-15,py+3],[px-8,py-2],[px+3,py-4],[px+13,py-2],[px+17,py+2],[px+9,py+4]],pal.verge);
  if(n%4===0){line(c,[[px-5,py+6],[px,py+4],[px+4,py+4]],pal.edge);}
 }
 if(map.id==='hub'){
  // The blocked northeast is the first glimpse of the ghost marsh.
  shape(c,[[605,0],[800,0],[800,127],[757,130],[731,113],[701,100],[674,73],[644,62]],'#739491');
  for(let i=0;i<32;i++){const x=650+sample(i,1)%155,y=sample(2,i)%80;line(c,[[x,y],[x+6,y],[x+9,y-1]],'#9fb2a1');}
 }else if(map.id==='works'){
  shape(c,[[0,57],[40,61],[65,85],[64,110],[54,128],[42,137],[44,164],[33,176],[0,167]],'#719998');
  for(let i=0;i<13;i++){const x=sample(i,0)%29,y=70+i*7;line(c,[[x,y],[x+5,y],[x+8,y-2]],'#adbdad');}
 }else{
  for(let i=0;i<12;i++){
   const x=35+i*69,y=20+sample(i,3)%39;
   line(c,[[x-22,y],[x-9,y-7],[x+3,y-6],[x+14,y-12]],'#867684',2);
  }
 }
}
// These facades are painted behind the collision contour, on the far side of the walkable ground.
function fairyWall(c,left,right,y,chapel=false){
 const edge=chapel?'#818e87':'#a4987d',front=chapel?'#c4c9b3':'#d6c6a3';
 bx(c,left,y-25,right-left,25,front);
 for(let row=0;row<3;row++){
  const yy=y-23+row*8;bx(c,left,yy,right-left,1,chapel?'#b3baa7':'#c5b79b');
  for(let x=left+row%2*12;x<right;x+=25)bx(c,x,yy,1,7,edge);
 }
 bx(c,left,y-28,right-left,4,edge);bx(c,left,y-28,right-left,2,'#e6d7b5');
 for(let x=left+5;x<right-7;x+=18){
  shape(c,[[x,y-29],[x,y-34],[x+7,y-34],[x+8,y-31],[x+8,y-28]],front,edge);
 }
 for(let x=left+13;x<right-6;x+=44){
  shape(c,[[x-4,y-1],[x-3,y-17],[x,y-21],[x+3,y-18],[x+4,y-1]],'#93a395',edge);
  line(c,[[x,y-18],[x,y-2]],'#d7d0a9');bx(c,x-5,y-2,11,2,'#b6b39a');
 }
 bx(c,left,y-3,right-left,3,edge);
}
function plantHall(c,x,y,w){
 const top=y-43;
 shape(c,[[x,top+6],[x+w*.33,top-7],[x+w*.52,top-5],[x+w*.68,top-12],[x+w-1,top-4],[x+w,y-1],[x,y]],'#839993','#697e7a');
 shape(c,[[x+1,top+5],[x+w*.33,top-8],[x+w*.47,top-5],[x+w*.32,top+2],[x+w*.68,top-12],[x+w-1,top-5],[x+w-1,top+3],[x,top+12]],'#718b8b','#5c7576');
 line(c,[[x+2,top+7],[x+w*.33,top-5],[x+w*.46,top-3]],'#a5b7aa',2);
 for(let a=x+5;a<x+w-7;a+=14){
  bx(c,a,top+14,11,12,'#597878');bx(c,a+1,top+15,9,7,'#91b0a9');bx(c,a+5,top+15,1,11,'#768f88');bx(c,a-1,top+26,13,2,'#b3b69c');
 }
 bx(c,x,y-9,w,9,'#8b8e79');bx(c,x,y-11,w,2,'#c3b698');
}
function backgroundLandmarks(c,map){
 if(map.id==='hub'){
  fairyWall(c,9*T,15*T,2*T);fairyWall(c,15*T,19*T,4*T,true);
  // The spires are parts of the palace precinct beyond the approach.
  for(const [x,y] of [[9*T+13,41],[15*T+20,48]]){
   bx(c,x-8,y-21,16,22,'#d4c8ab');
   shape(c,[[x-12,y-21],[x,y-41],[x+12,y-21],[x+8,y-18],[x-8,y-18]],'#649182','#557265');
   line(c,[[x-10,y-21],[x,y-39]],'#99b391');bx(c,x-3,y-13,6,8,'#9daea2');
  }
 }else if(map.id==='works'){
  plantHall(c,15*T+12,4*T+4,112);plantHall(c,4*T+8,3*T+6,86);
  // A raised service pipe links the pair of otherwise isolated tank pads.
  line(c,[[31,111],[93,111],[104,102],[165,102],[181,112],[271,112]],'#697875',7);
  line(c,[[31,109],[93,109],[104,100],[165,100],[181,110],[271,110]],'#a9b09d',4);
 }else{
  const x=11.5*T,y=3*T-2;
  for(const side of [-1,1]){
   const pts=[[x+side*20,y-21],[x+side*41,y-23],[x+side*46,y-13],[x+side*68,y-15],[x+side*75,y-11],[x+side*72,y-1],[x+side*17,y+1]];
   shape(c,pts,'#8e7c88','#71616f');
   line(c,pts.slice(0,5),'#b59c95',2);
   for(let i=0;i<3;i++)line(c,[[x+side*(28+i*16),y-11],[x+side*(33+i*16),y-8],[x+side*(31+i*16),y-3]],'#766572',2);
  }
 }
}
function yardDetails(c){
 // The excavation has two working aprons. Embedded tracks terminate at real shafts.
 for(const cx of [5,19]){
  const x=(cx+.5)*T,base=12.5*T;
  shape(c,[[x-37,base-42],[x+33,base-43],[x+41,base-31],[x+38,base+23],[x-34,base+26],[x-41,base+18]],'#9eaa98');
  const apron=[[x-37,base-38],[x+35,base-39],[x+36,base+20],[x-35,base+22]];
  shape(c,apron,'#acb19b','#8b988a');
  for(let i=-28;i<24;i+=12){line(c,[[x-34,base+i],[x+36,base+i-1]],'#8e9b8b');bx(c,x-30,base+i+2,2,1,'#d9cfac');}
  for(const dx of [-8,8]){line(c,[[x+dx,base-60],[x+dx,base+8]],'#867b6c',3);line(c,[[x+dx-1,base-59],[x+dx-1,base+7]],'#b4ad90');}
 }
}
function plaza(c){
 const [cx,cy]=tileXY([12,8]);
 oval(c,cx,cy,61,32,'#b9ad8c');oval(c,cx,cy-1,58,29,'#e1d2af');
 c.beginPath();c.ellipse(cx,cy-1,47,22,0,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#cabb98';c.stroke();
 const col='#c4b595';
 shape(c,[[cx,cy+12],[cx-1,cy+1],[cx-9,cy-7],[cx-15,cy-8],[cx-12,cy-2],[cx-3,cy+2]],col);
 shape(c,[[cx-1,cy+3],[cx+3,cy-6],[cx+14,cy-11],[cx+13,cy-5],[cx+6,cy],[cx+2,cy+7]],col);
 for(const dx of [-31,31])shape(c,[[cx+dx-3,cy],[cx+dx,cy-2],[cx+dx+3,cy],[cx+dx,cy+2]],'#baac8c');
}
function villagePaving(c){
 // Plinths, side curbs and the bakery footpath all meet the actual streets. Wider
 // masonry to the side of each door rests under the wall, clear of the front step.
 for(const [x,y,w,h] of [[400,87,70,23],[560,150,48,20],[272,183,44,18]]){
  const pts=[[x-w,y-7],[x-w+6,y-11],[x+w-4,y-10],[x+w,y-5],[x+w-2,y+h-4],[x+w-10,y+h],[x-w+9,y+h],[x-w,y+h-4]];
  shape(c,pts,'#d4caae','#9d9d86');
  for(let row=0;row<4;row++){
   const yy=y-8+row*7;
   if(yy>=y+h-3)continue;
   for(let xx=x-w+5+(row%2)*7;xx<x+w-6;xx+=16){
    const k=sample(xx,yy,7),right=Math.min(x+w-4,xx+14);
    shape(c,[[xx,yy+2],[xx+2,yy],[right-1,yy],[right,yy+2],[right-2,yy+5],[xx+1,yy+5]],k%3===0?'#c6bfa4':'#dbd1b3');
    if(k%4===1)line(c,[[xx+2,yy+1],[right-3,yy+1]],'#ebe0c1');
   }
  }
  line(c,[[x-w+5,y+h-3],[x-w+9,y+h-2],[x+w-10,y+h-2],[x+w-5,y+h-5]],'#e9ddbd');
 }
 // Loose small pavers mark the cut across the lawn between the two public entrances.
 for(const [x,y,wx] of [[451,148,9],[469,150,7],[488,149,9],[510,151,7],[330,246,7],[312,248,9],[298,250,6]]){
  shape(c,[[x-wx,y],[x-wx+2,y-3],[x+wx-1,y-3],[x+wx+1,y],[x+wx-2,y+3],[x-3,y+4]],'#c8c39a','#a9ae87');
  line(c,[[x-wx+3,y-2],[x+wx-2,y-2]],'#ded4ac');
 }
}
function witchPaving(c){
 // Surviving flagstones are half buried in ash. They lead back to the collapsed arch.
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){
  const n=sample(col,row,11);if(row>2&&n%4===0)continue;
  const x=329+col*17+(row%2)*7,y=110+row*13;
  shape(c,[[x+2,y],[x+15,y-1],[x+16,y+6],[x+10,y+9],[x,y+8]],n%3?'#b5a199':'#c0aa9c','#a1918a');
 }
}
const borders={
 witch:[[6.3,4.4],[7.2,5.5],[8,7.5],[7.1,10.2],[9.1,11.9],[13.7,4.5],[14.4,6.6],[15.3,8.1],[18.2,7.4],[17.5,10.8],[14.2,11.5]],
 hub:[[3.2,7.2],[7.2,6.9],[8.9,5.5],[10.3,3.5],[13.7,3.3],[10.1,6.4],[14.3,8.8],[9.6,10.2],[13.6,10.8],[20.5,6.3],[18.5,5.4]],
 works:[[10.3,3.3],[13.7,4.1],[4.2,7.7],[7.6,8.8],[11,8.8],[15.4,5.8],[20.7,8.8],[6.7,11.4],[17,10],[20.8,12.5]]
};
function vergePatches(c,id){
 const coords=borders[id];
 for(const [i,coord] of coords.entries()){
  const [x,y]=tileXY(coord),t=themes[id],direction=i%2?1:-1;
  const shade=id==='hub'?'#9caf7c':id==='witch'?'#af9c97':'#c1ad85';
  shape(c,[[x-12,y],[x-6,y-3],[x-2,y-3],[x+4,y-5],[x+12,y-3],[x+15,y],[x+6,y+3],[x-3,y+2]],shade);
  for(let j=0;j<5;j++){
   const n=sample(i,j,21),xx=x+(n%26)-13,yy=y+((n>>>5)%11)-5;
   if(id==='hub'){
    line(c,[[xx-2,yy],[xx-3,yy-3],[xx,yy-1],[xx+2,yy-4]],'#809968');
    if((i+j)%4===1){bx(c,xx,yy-5,2,2,'#f2dba7');bx(c,xx+1,yy-4,2,1,'#d2b57b');}
   }else if(id==='witch'){
    line(c,[[xx,yy],[xx+direction*3,yy-2],[xx+direction*5,yy-2]],t.turf);
    if(j===1||j===3){line(c,[[xx,yy],[xx-1,yy-4],[xx+2,yy-6]],'#95818a');bx(c,xx+2,yy-7,2,2,'#aa8f9d');}
   }else{
    bx(c,xx,yy,3,2,t.grit);bx(c,xx,yy,2,1,'#e0c69e');
   }
  }
 }
}
const roadBrushes=new WeakMap();
function roadBrush(c,map,pal){
 let brushes=roadBrushes.get(c);if(!brushes){brushes=new Map();roadBrushes.set(c,brushes);}
 if(brushes.has(map.id))return brushes.get(map.id);
 const swatch=document.createElement('canvas');swatch.width=144;swatch.height=105;
 const brush=swatch.getContext('2d');bx(brush,0,0,swatch.width,swatch.height,pal.path);
 if(map.id==='hub'){
  // Broken joints and slightly different block widths keep the plaza paving hand-set.
  for(let row=-1;row<12;row++){
   const y=row*10,phase=(row+2)%2*9;
   for(let col=-1;col<10;col++){
    const x=col*19+phase,n=sample(col,row,31);if(n%7===0)continue;
    const l=2+n%3,b=7+n%3;
    shape(brush,[[x+l,y+2],[x+15,y+1],[x+18,y+3],[x+17,y+b],[x+4,y+b+1],[x+1,y+b-1]],n%4===0?'#dfceaa':'#d7c6a3');
    if(n%3!==0)line(brush,[[x+2,y+b-2],[x+4,y+b],[x+15,y+b]],'#c5b694');
    if(n%4===1)line(brush,[[x+l,y+2],[x+11,y+1]],'#ebddb8');
   }
  }
 }else{
  for(let y=4;y<100;y+=13)for(let x=2;x<131;x+=19){
   const n=sample(x,y,3),px=x+n%7,py=y+(n>>>6)%6;
   if(n%4===0)shape(brush,[[px,py],[px+3,py-2],[px+10,py-2],[px+13,py],[px+8,py+1]],pal.wear);
   else if(n%3===0){bx(brush,px,py,3,1,pal.grit);bx(brush,px+4,py+1,1,1,pal.grit);}
  }
 }
 const pathInk=c.createPattern(swatch,'repeat');brushes.set(map.id,pathInk);return pathInk;
}
export function roadExtensions(map,extra=0){
 return roadRuns(map).map(([from,to])=>[25,[from,[to[0]+Math.sign(to[0]-from[0])*extra,to[1]+Math.sign(to[1]-from[1])*extra]]]);
}
function paintRoads(c,map,pal,routes){
 const pathInk=roadBrush(c,map,pal);
 for(const [width,pts] of routes)road(c,pts,width+4,pal.bank);
 for(const [width,pts] of routes)road(c,pts,width,pathInk);
}
function ground(c,map,pal,w,h){
 bx(c,0,0,w,h,pal.land);
 for(let y=0;y<h;y+=15)for(let x=0;x<w;x+=20){
  const n=sample(x,y,6),px=x+n%11,py=y+(n>>>7)%10;
  if(n%6<2){
   line(c,[[px-3,py+1],[px-1,py-2],[px+1,py+1],[px+4,py-3]],pal.turf);
   if(n%11===0)bx(c,px+5,py-2,3,1,pal.turfLight);
  }else if(n%5===0){line(c,[[px,py],[px+4,py-1],[px+7,py-1]],pal.turfLight);}
 }
 paintRoads(c,map,pal,[...tracks[map.id],...roadExtensions(map)]);
 vergePatches(c,map.id);
 if(map.id==='hub'){villagePaving(c);plaza(c);}else if(map.id==='works')yardDetails(c);else witchPaving(c);
}
function bank(c,map,pal,x,y){
 const left=x*T,top=y*T,open=(a,b)=>map.tiles[b]?.[a]==='.';
 const passage=map.exits.find(e=>e.x===x&&e.y===y),leave=passage?.face;
 if(!open(x,y-1)&&leave!=='up'){
  const h=map.id==='witch'?13:map.id==='hub'?9:12;
  bx(c,left,top-h,T,h,pal.face);bx(c,left,top-h-2,T,3,pal.light);
  const seam=left+5+sample(x,y,3)%18;
  line(c,[[seam,top-h+2],[seam-2,top-3],[seam+1,top-2]],pal.edge);
  bx(c,left,top-2,T,2,pal.edge);bx(c,left,top,T,2,pal.turf);
  if(map.id==='works'&&x%2===0){bx(c,left+4,top-h-3,4,h+4,'#73847e');bx(c,left+5,top-h+1,2,2,'#d9c29a');}
 }
 if(!open(x-1,y)&&leave!=='left'){bx(c,left-4,top,4,T,pal.face);bx(c,left-1,top,2,T,pal.light);}
 if(!open(x+1,y)&&leave!=='right'){bx(c,left+T-1,top,2,T,pal.light);bx(c,left+T+1,top,3,T,pal.edge);}
 if(!open(x,y+1)&&leave!=='down'){
  bx(c,left,top+T,T,8,pal.face);bx(c,left,top+T-1,T,3,pal.light);bx(c,left,top+T+7,T,2,pal.edge);
  bx(c,left+7+sample(x,y,2)%14,top+T+3,2,4,pal.edge);
 }
}
export function surfaceFloor(c,map,art){
 const w=c.canvas.width,h=c.canvas.height,pal=themes[map.id];
 outside(c,map,pal,w,h);backgroundLandmarks(c,map);
 const floor=(x,y)=>map.tiles[y]?.[x]==='.';
 if(map.id==='works'){
  const path=new Path2D();map.tiles.forEach((row,y)=>row.forEach((tile,x)=>{if(tile==='.')path.rect(x*T,y*T,T,T);}));
  path.rect(0,8*T,3*T,T);path.rect(0,6*T,T,T);path.rect(12*T,0,T,T);
  c.save();c.clip(path);ground(c,map,pal,w,h);c.restore();
  map.tiles.forEach((row,y)=>row.forEach((tile,x)=>{if(tile==='.')bank(c,map,pal,x,y);}));
 }else{
  const passages=map.exits.filter(e=>e.road);
  const shore=banks(c,map,floor,{rock:pal.face,dark:pal.edge,lip:pal.light},map.id==='witch'?9:7,passages);
  c.save();c.clip(shore.clip);ground(c,map,pal,w,h);c.restore();bankRim(c,shore,pal.turfLight);
 }
 const decoration=[];
 for(const [name,positions] of stands[map.id])for(const [x,y] of positions){
  if(map.tiles[y]?.[x]==='#'&&!inRoadMouth(map,x,y))decoration.push({name,x,y});
 }
 decoration.sort((a,b)=>a.y-b.y||a.x-b.x);
 for(const {name,x,y} of decoration){
  const n=sample(x,y,7),scale=.83+(n%5)*.065;
  rootedScenery(c,art,sceneryVariant(name,x,y),(x+.5)*T+(n%7-3),(y+.79)*T,scale);
 }
 localDetails(c,map,art);
}

// Portrait control clearance can reveal scenery beyond the cached room.
// Continue its existing forest and outbound roads there; the authored floor,
// collision cells and travel thresholds remain the same.
export function outsideRoom(c,map,left,top,width,height,paint){
 const w=map.tiles[0].length*T,h=map.tiles.length*T;
 const view={x:Math.floor(left*T)-2,y:Math.floor(top*T)-2,w:Math.ceil(width*T)+4,h:Math.ceil(height*T)+4};
 if(view.x>=0&&view.y>=0&&view.x+view.w<=w&&view.y+view.h<=h)return;
 c.save();c.beginPath();c.rect(view.x,view.y,view.w,view.h);c.rect(0,0,w,h);c.clip('evenodd');
 paint(view,w,h);
 c.restore();
}
export function surfaceBeyond(c,map,left,top,width,height){
 const pal=themes[map.id];if(!pal)return;
 outsideRoom(c,map,left,top,width,height,(view,w,h)=>{
  outside(c,map,pal,w,h,view);
  paintRoads(c,map,pal,roadExtensions(map,Math.ceil(Math.max(width,height))+2));
 });
}

export function erpin(c,art,x,feet,size,face,clock,role='worn',calm=0){
 size*=art.npcLayout?.scale??1;
 const dir={down:0,left:1,right:2,up:3}[face],phase=clock%5.1;
 const idle=phase>4.89?1:phase>2.3&&phase<3?2:0;
 const row=role==='home'?idle:role==='offer'?6+(calm>.88?2:calm>.60?1:0):3+idle;
 drawActorFrame(c,art.queenHome,dir*64,row*64,64,64,Math.round(x-size/2),Math.round(feet-size*59/64),size,size,{clock,quiet:art.actorQuiet??true});
}
export function threshold(c,map,door,locked){
 const [x,y]=tileXY([door.x,door.y]);
 const surface=map.region!=='dig'&&door.to!=='entry';
 c.save();c.translate(x,y);
 // Horizontal roads and vertical roads share the same pair of boundary stones.
 if(surface){
  if(door.face==='left'||door.face==='right')c.rotate(Math.PI/2);
  const pat=themes[map.id],col=map.id==='hub'?'#ab9a74':pat.face;
  for(const side of [-1,1]){
   const k=side*12;
   shape(c,[[k-3,4],[k-3,-2],[k-1,-5],[k+3,-4],[k+3,3],[k+1,5]],col,pat.edge);
   line(c,[[k-2,-2],[k,-4],[k+2,-3]],pat.light);
  }
  if(locked){
   line(c,[[-12,-1],[-4,2],[4,2],[12,-1]],'#76594f',2);
   bx(c,-2,0,4,4,'#d8ad77');
  }else{
   for(const i of [-7,4])line(c,[[i,8],[i+2,4],[i+3,2]],pat.grit,2);
  }
 }else{
  c.restore();shaft(c,map,door,locked);return;
 }
 c.restore();
}
export function twinkle(c,x,y,r,ink){
 bx(c,x-1,y-r,2,r*2+1,ink);bx(c,x-r,y-1,r*2+1,2,ink);
 if(r>3)bx(c,x-2,y-2,4,4,ink);
}
export function revealMark(c,p,clock){
 const [x,y]=tileXY([p.x,p.y]),lift=Math.round(Math.sin(clock*5)*1.5);
 // Light catches on the two lips of the passage instead of covering its treads.
 for(const side of [-1,1]){
  line(c,[[x+side*15,y+4],[x+side*16,y-3],[x+side*12,y-6]],'#e4bca2',2);
  twinkle(c,x+side*12,y-7+side*lift,2,'#ffe2bc');
 }
}
