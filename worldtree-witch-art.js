import {drawWorldObject,OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';
import {burntBank} from './worldtree-apothecary-art.js?v=ground205';
import {mireWater} from './worldtree-mire-art.js?v=rotation229';
import {banks,bankRim,craft,rect,polygon,stroke,sample,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {twinkle} from './worldtree-journey-scenery.js?v=suspension231';
import {movingDecks,DECKS,HINGE,SHELF_FALL,deckPoint,deckOffset,cleat,ringPoint,ropeTarget,shelfCells} from './worldtree-witch.js?v=utility204';
import {SCENES} from './worldtree-journey-world.js?v=support240';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {roadVergeAt} from './worldtree-passages.js?v=secrets194b';
import {ropeLootPosition} from './worldtree-rope-loot.js?v=support240';

const T=32,TAU=2*Math.PI;
const pos=p=>[(p.x+.5)*T,(p.y+.5)*T];
const ink='#554753',wood='#a78873',pale='#e3c391',pink='#d98176',darkRed='#834c55';
const structures=['house','charred','window','bell','portal','seat','medicine','ghostBell','crooktree','eyeTree','phials','candles'];
export function town(c,art,key,x,feet,scale=1){
 const i=structures.indexOf(key),size=Math.round(96*scale);
 drawWorldObject(c,art.town,i%4*96,Math.floor(i/4)*96,96,96,Math.round(x-size/2),Math.round(feet-83*scale),size,size);
}
function oval(c,x,y,rx,ry,fill,edge){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.stroke();}
}
const palettes={
 ashmarket:{ground:'#514457',dark:'#634f61',rock:'#907381',lip:'#c19c97',floor:'#ad8e90',joint:'#977a81',light:'#cba599'},
 stackroom:{ground:'#4d4250',dark:'#574853',rock:'#8c726b',lip:'#c4a184',floor:'#b2957b',joint:'#9c806e',light:'#cbae8f'},
 witchCourt:{ground:'#514751',dark:'#62505d',rock:'#9b8190',lip:'#c4a49a',floor:'#bb9f9e',joint:'#a88d92',light:'#d0b7a7'},
 belfry:{ground:'#554b59',dark:'#60505a',rock:'#957b75',lip:'#c5a58c',floor:'#bda58c',joint:'#a18a7b',light:'#d4bc98'},
 reedgate:{ground:'#728b87',dark:'#5b6c69',rock:'#88917d',lip:'#b6b597',floor:'#acb08d',joint:'#929d83',light:'#c3c5a0',foam:'#b0c4b3'}
};
export const witchScene=id=>Object.hasOwn(palettes,id);
const native=(m,x,y)=>m.tiles[y]?.[x]==='.';
const isDeckCell=(d,x,y)=>d.axis==='x'?y===d.lane&&x>d.a&&x<d.b:x===d.lane&&y>d.a&&y<d.b;
function groundMist(c,id){
 const p=palettes[id];rect(c,0,0,800,544,p.ground);
 for(let y=3;y<544;y+=17)for(let x=0;x<800;x+=28){
  const k=sample(x,y);if(k%4>1)continue;const a=x+k%15,b=y+(k>>>4)%11;
  if(id==='reedgate')stroke(c,[[a,b],[a+4,b-1],[a+9+k%7,b-1]],k%2?'#7e9e95':'#527f80');
  else if(k%3===0)stroke(c,[[a-4,b+1],[a,b-1],[a+9,b-2]],id==='ashmarket'?'#695560':'#655763');
 }
 if(id==='ashmarket'||id==='belfry'){
  const bands=id==='ashmarket'?[[254,50,457,214],[500,345,799,372],[154,441,485,507]]:[[0,191,228,244],[502,209,798,258],[94,359,283,397]];
  for(const [x,y,xx,yy] of bands){
   polygon(c,[[x,y+8],[x+31,y],[x+71,y+5],[xx-36,yy-13],[xx,yy],[xx-24,yy+6],[x+38,y+15]],'#725d6a');
   stroke(c,[[x+11,y+8],[x+41,y+5],[x+75,y+12],[xx-24,yy-1]],'#8a6971',2);
  }
 }
}
function flagstone(c,p,w,h){
 for(let row=0;row<h/12;row++){
  const y=row*12,offset=(row%2)*10;
  for(let col=-1;col<w/20;col++){
   const x=col*20+offset,k=sample(col,row);
   if(k%8===0)continue;const bx=k%3,by=(k>>>3)%2;
   polygon(c,[[x+1,y+4+by],[x+5+bx,y+1],[x+15,y+1],[x+19,y+3],[x+18,y+8],[x+13,y+10],[x+4,y+10],[x,y+7]],k%4?p.floor:p===palettes.witchCourt?'#c1a5a1':'#b39a94');
   if(k%5!==0)stroke(c,[[x+1,y+7],[x+4,y+10],[x+13,y+10]],p.joint);
  }
 }
}
function woodFloor(c,p){
 for(let row=0;row<50;row++){
  const y=row*11;rect(c,0,y,800,1,p.joint);rect(c,0,y+1,800,1,p.light);
  for(let x=(row%3)*15-45;x<800;x+=45){
   const k=sample(x,row);rect(c,x,y+1,1,10,p.joint);
   if(k%3===1)stroke(c,[[x+8,y+6],[x+13,y+5],[x+18,y+5],[x+21,y+6]],p.light);
  }
 }
}
function carpet(c,points,width,fill,border){
 c.save();c.lineCap='butt';c.lineJoin='round';
 stroke(c,points,'#80636e',width+4);stroke(c,points,border,width+2);stroke(c,points,fill,width-2);
 c.restore();
}
function lobby(c,x,y,w,h){
 polygon(c,[[x,y+6],[x+5,y],[x+w-6,y],[x+w,y+6],[x+w,y+h-5],[x+w-6,y+h],[x+5,y+h],[x,y+h-4]],'#8f6c7c','#735b6a');
 rect(c,x+4,y+3,w-8,2,'#d9b78e');rect(c,x+4,y+h-5,w-8,2,'#c39986');
 for(let u=x+10;u<x+w-4;u+=15){polygon(c,[[u,y+6],[u+3,y+9],[u,y+12],[u-3,y+9]],'#c7a292');}
}
function wetRoad(c,pts,width){
 const points=pts.map(([x,y])=>pos({x,y}));c.save();c.lineJoin='round';c.lineCap='round';
 stroke(c,points,'#a3a88e',width+3);stroke(c,points,'#c2b99a',width);c.restore();
}
function surface(c,map,art){
 const id=map.id,p=palettes[id],decks=movingDecks(id);
 const gaps=id==='stackroom'?[...shelfCells('up'),...shelfCells('right')]:[];
 const land=(x,y)=>native(map,x,y)&&!decks.some(d=>isDeckCell(d,x,y))&&!gaps.some(q=>q.x===x&&q.y===y);
 const openings=map.exits.filter(e=>e.road);
 const shore=banks(c,map,land,p,id==='reedgate'?6:11,openings);c.save();c.clip(shore.clip);rect(c,0,0,800,544,p.floor);
 if(id==='stackroom'||id==='belfry')woodFloor(c,p);
 else if(id!=='reedgate')flagstone(c,p,800,544);
 if(id==='witchCourt'){
  carpet(c,[[110,337],[247,337],[247,259],[485,259],[485,189]],36,'#9c7382','#d5b398');
  carpet(c,[[488,260],[693,260]],24,'#ac8990','#ccab94');
  lobby(c,420,147,124,72);
 }
 if(id==='ashmarket'){
  for(const [x,y,s] of [[104,322,1],[173,218,.72],[142,362,.9],[636,250,1],[420,359,.8]]){
   c.save();c.translate(x,y);c.scale(s,s);
   polygon(c,[[-27,3],[-13,-4],[4,-6],[13,-3],[22,-3],[28,1],[15,5],[1,6],[-14,7]],'#968087');
   for(let i=0;i<4;i++)stroke(c,[[-15+i*6,2-i%2],[-10+i*6,-i%2],[-7+i*6,-i%2]],'#826d78');c.restore();
  }
 }
 if(id==='reedgate'){
  wetRoad(c,[[-1,10],[5,10],[7,9],[9,8]],34);wetRoad(c,[[15,8],[17,8],[19,7],[21,7],[21,0]],30);
  for(let y=0;y<544;y+=15)for(let x=0;x<800;x+=21){
   const k=sample(x,y);if(k%4>1)continue;const a=x+k%10,b=y+(k>>>5)%8;
   stroke(c,[[a-3,b],[a-2,b-3],[a,b-1],[a+2,b-5]],'#899c82');if(k%7===0)rect(c,a+2,b-5,2,2,'#d5cba7');
  }
 }
 c.restore();bankRim(c,shore,p.light);
 if(id==='stackroom'||id==='witchCourt'){
  for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
   if(!land(x,y)||land(x,y-1)||gaps.some(q=>q.x===x&&Math.abs(q.y-y)<=1))continue;
   const a=x*T,b=y*T;rect(c,a,b-25,T,25,id==='stackroom'?'#816770':'#a48a94');rect(c,a,b-27,T,3,'#695765');
   rect(c,a,b-24,T,2,id==='stackroom'?'#bc9783':'#cdaba0');rect(c,a,b-5,T,5,id==='stackroom'?'#785f5c':'#9b7d80');rect(c,a,b-5,T,1,'#d9b494');
   if(x%2===0){rect(c,a+3,b-23,4,20,'#82686d');rect(c,a+4,b-23,2,19,'#bc9c88');}
  }
 }
 if(id==='stackroom')for(const [x,y] of [[166,188],[217,187],[260,188],[450,188],[498,188],[555,154],[657,124],[292,91],[337,91],[379,91]]){
  craft(c,art,'bookbay',x,y,.9);
 }
 if(id==='witchCourt'){
  town(c,art,'phials',358,139,.75);town(c,art,'phials',596,139,.74);
  town(c,art,'candles',491,103,.93);
  for(const x of [423,484,548])town(c,art,'window',x,125,.85);
  for(const [x,y] of [[363,188],[574,213],[247,188],[619,215]])craft(c,art,'witchBanner',x,y,1);
  town(c,art,'seat',475,130,.86);
  for(const x of [428,537])craft(c,art,'sconce',x,149,.92);
 }
}
function terrace(c,x,y,w){
 polygon(c,[[x-w,y-4],[x-w+8,y-10],[x-w*.45,y-14],[x+w*.55,y-12],[x+w-1,y-7],[x+w,y+7],[x+w*.56,y+14],[x-w*.42,y+13],[x-w+2,y+7]],'#75616d','#584c5b');
 polygon(c,[[x-w,y-5],[x-w+7,y-11],[x-w*.45,y-15],[x+w*.55,y-13],[x+w,y-7],[x+w*.75,y],[x+w*.2,y+3],[x-w*.48,y+2]],'#96808a','#745f6f');
 stroke(c,[[x-w+4,y-9],[x-w*.45,y-14],[x+w*.48,y-13]],'#af9397',2);
 for(let k=-w+9;k<w-5;k+=15)stroke(c,[[x+k,y+4],[x+k-2,y+8],[x+k,y+10]],'#625560');
}
function canal(c,near,far){
 const a=near,b=far;
 const banks=[[a-28,-7],[b+20,-7],[b+9,73],[b+13,136],[b-3,210],[b,294],[b+6,357],[b+3,411],[b+31,550],
  [a-21,550],[a+5,433],[a-4,367],[a+5,291],[a-2,208],[a+7,149],[a-8,78]];
 polygon(c,banks,'#494155','#645569');
 c.save();const path=new Path2D();path.moveTo(...banks[0]);for(const q of banks.slice(1))path.lineTo(...q);path.closePath();c.clip(path);
 for(let y=7;y<544;y+=13)for(let x=a-23;x<b+27;x+=29){
  const k=sample(x,y);if(k%3===0)continue;const xx=x+k%8,yy=y+(k>>>3)%7;
  stroke(c,[[xx,yy+1],[xx+4,yy],[xx+10+(k>>>6)%5,yy]],k%2?'#61546b':'#6b576b');
 }
 for(const y of [120,259,362,432]){stroke(c,[[a+4,y+2],[a+16,y],[a+26,y+2]],'#897080',2);stroke(c,[[b-24,y+30],[b-14,y+29],[b-8,y+30]],'#806b79');}
 // Broken strokes carry the last warm windows onto the dark canal.
 for(const [xx,y] of [[a+18,170],[b-23,340],[a+9,400]]){
  for(let i=0;i<6;i++){
   const k=sample(xx,i),w=4+(k%12)*(1-i/8),off=(k%8)-4;
   stroke(c,[[xx+off-w,y+i*4],[xx+off-2,y+i*4-1],[xx+off+w,y+i*4]],i<2?'#a37e82':'#7d6379',i%3===0?2:1);
  }
 }
 c.restore();
}
function cityPavement(c){
 rect(c,0,0,800,544,'#786774');
 for(let y=0;y<544;y+=19)for(let x=0;x<800;x+=29){
  const k=sample(x,y),xx=x+(k>>>5)%8,yy=y+k%4;if(k%4===0)continue;
  polygon(c,[[xx,yy+7],[xx+4,yy+2],[xx+14,yy],[xx+22,yy+2],[xx+25,yy+6],[xx+19,yy+10],[xx+7,yy+11]],k%3?'#806d7b':'#85717c');
 }
 canal(c,257,383);canal(c,480,603);
 for(const [x,y,w] of [[126,165,63],[385,127,52],[541,198,56],[77,415,66],[684,414,74]]){
  stroke(c,[[x-w,y],[x-w*.5,y-6],[x+3,y-5],[x+w*.48,y-11],[x+w,y-8]],'#675a69',6);
  stroke(c,[[x-w,y-2],[x-w*.5,y-8],[x+3,y-7],[x+w*.48,y-13],[x+w,y-10]],'#9d8590',2);
 }
}
function paneledWall(c,x,y,w,h,warm=false){
 const edge=warm?'#67535c':'#625462',beam=warm?'#927369':'#8f7581',high=warm?'#b5937c':'#b59394';
 polygon(c,[[x,y],[x+w,y],[x+w,y+h-2],[x+w-5,y+h+2],[x+6,y+h+2],[x,y+h-3]],warm?'#796369':'#7f6b79',edge);
 for(let u=x+6;u<x+w-14;u+=30){
  rect(c,u,y+4,24,h-10,edge);rect(c,u+2,y+6,20,h-14,warm?'#886d6a':'#917987');
  stroke(c,[[u+4,y+h-10],[u+4,y+15],[u+11,y+9],[u+18,y+15],[u+18,y+h-10]],warm?'#796364':'#816c7c');
 }
 rect(c,x-2,y-3,w+4,6,beam);rect(c,x-1,y-3,w+2,2,high);
 rect(c,x,y+h-6,w,7,beam);rect(c,x,y+h-6,w,2,high);
 for(let u=x+2;u<x+w;u+=58){rect(c,u,y,5,h,edge);rect(c,u+1,y,2,h,beam);}
}
function backHall(c,art,id){
 if(id==='stackroom'){
  // The shelves wrap a damaged upper storey. Charred joists still span the shaft below.
  for(const [x,y,w,h] of [[100,141,208,49],[247,50,172,47],[422,134,146,56],[547,69,152,55]])paneledWall(c,x,y,w,h,true);
  for(const [x,y] of [[115,179],[148,180],[586,115],[630,114],[285,90],[337,89]])craft(c,art,'bookbay',x,y,.75);
  for(const [x,y] of [[319,320],[332,232],[356,192],[400,317]]){
   stroke(c,[[x-14,y+12],[x-8,y+8],[x+12,y-10]],'#453e4c',5);stroke(c,[[x-14,y+10],[x-8,y+6],[x+12,y-12]],'#89716b',3);
  }
 }else{
  paneledWall(c,326,54,296,75);paneledWall(c,94,200,170,54);paneledWall(c,624,138,103,78);
  const arch=[[315,67],[341,58],[364,58],[391,48],[429,48],[471,28],[485,23],[502,32],[534,46],[572,51],[601,63],[628,68]];
  stroke(c,arch,'#584b5a',10);stroke(c,arch.map(([x,y])=>[x,y-2]),'#a78b92',5);stroke(c,arch.map(([x,y])=>[x,y-4]),'#c5a395',2);
  for(const x of [338,388,569,605]){
   polygon(c,[[x,61],[x+16,62],[x+15,91],[x+10,111],[x+5,115],[x+1,104]],'#8e6378','#70556a');
   stroke(c,[[x+4,62],[x+5,87],[x+7,102]],'#bb8895',2);
   stroke(c,[[x+2,90],[x+13,94]],'#c4a081',2);
  }
 }
}
function townBackdrop(c,map,art){
 if(map.id==='ashmarket'){
  cityPavement(c);
  burntBank(c,art,map.id);
 }else if(map.id==='belfry'){
  for(const [x,y,w] of [[65,159,109],[196,126,88],[604,147,119],[729,174,97],[153,388,156],[655,369,145]])terrace(c,x,y,w);
  burntBank(c,art,map.id);
 }else if(map.id==='witchCourt'||map.id==='stackroom'){
  backHall(c,art,map.id);
 }else if(map.id==='reedgate'){
  for(const [x,y,span] of [[66,186,37],[119,221,38],[180,165,55],[338,123,42],[498,133,42],[609,114,61],[728,135,53],[757,333,39],[627,443,50],[400,413,36],[215,439,46],[130,460,48]]){
   const k=sample(x,y);oval(c,x+1,y+5,span+3,8,'#8fa89c');
   polygon(c,[[x-span,y],[x-span+9,y-7],[x-6,y-11],[x+span-9,y-7],[x+span,y+1],[x+span-6,y+6],[x+2,y+9],[x-span+11,y+5]],'#929d82','#667971');
   stroke(c,[[x-span+5,y],[x-span+12,y-4],[x-7,y-8]],'#b7b99a',2);
   town(c,art,k%4===1?'eyeTree':'crooktree',x,y+2,.8+k%3*.1);
  }
  for(const [x,y,w] of [[39,238,77],[269,174,105],[491,209,71],[604,360,104],[133,421,92]]){
   polygon(c,[[x,y],[x+w*.31,y-3],[x+w*.55,y-3],[x+w*.77,y-6],[x+w,y-5],[x+w*.81,y-2],[x+w*.42,y+1]],'#a2b6a9');
  }
  for(const [x,y] of [[156,258],[271,139],[342,232],[456,303],[583,306],[705,368],[144,426],[535,135]]){
   craft(c,art,'bulrush',x,y,.93);craft(c,art,'lilies',x+8,y+11,.86);
  }
 }
}
function rails(c,x,y,vertical){
 c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI/2);
 for(const k of [-10,10]){
  rect(c,-5,k-2,10,4,'#716461');rect(c,-5,k-2,10,1,'#c7a17b');rect(c,1,k-1,2,2,'#efcf91');
 }c.restore();
}
export function witchFloor(c,map,art){
 if(map.id==='reedgate')mireWater(c,map,art);else{groundMist(c,map.id);townBackdrop(c,map,art);}
 surface(c,map,art);
 if(map.id==='belfry'){
  c.save();c.translate(0,-65);
  for(const x of [336,457]){
   rect(c,x,101,10,100,'#715e66');rect(c,x+2,102,3,97,'#a88778');rect(c,x-2,195,15,7,'#8d726b');rect(c,x,195,11,2,'#cead8b');
  }
  polygon(c,[[326,104],[342,93],[392,74],[411,75],[461,93],[476,102],[472,110],[462,107],[395,91],[336,112]],'#93758b','#624f62');
  stroke(c,[[330,104],[350,94],[394,78],[411,80],[467,101]],'#ccb09b',3);
  c.restore();
 }
 if(map.id==='stackroom'){
  for(const [direction,cells] of [['right',shelfCells('right')],['up',shelfCells('up')]]){
   const end=cells.at(-1),[x,y]=pos(end),dx=direction==='right'?1:0,dy=direction==='up'?-1:0;
   rails(c,x+dx*20,y+dy*20,!!dy);
  }
  const [x,y]=pos(HINGE);oval(c,x,y+3,17,8,'#806b64','#65545b');oval(c,x,y+1,12,5,'#b79878','#79645f');
 }
 for(const deck of movingDecks(map.id))for(const end of ['low','high']){
  const post=cleat(deck,end),[x,y]=pos(post);
  rails(c,x,y,deck.axis==='y');
  c.save();c.translate(x,y);if(deck.axis==='y')c.rotate(Math.PI/2);
  rect(c,-7,-3,14,7,'#957c68');rect(c,-5,-3,10,2,'#e0ba83');stroke(c,[[-4,0],[-4,3],[0,5],[4,3],[4,0]],'#e2b879',2);c.restore();
 }
}
export function witchDoor(c,s,art,door,locked){
 if(!witchScene(s.scene)&&!(s.scene==='refuge'&&door.to==='ashmarket'))return false;
 const [x,y]=pos(door),marsh=s.scene==='reedgate';
 if(!marsh&&(door.face==='left'||door.face==='right')){
  sideDoor(c,x,y,door.face,locked,{floor:'#ae9380',stone:'#a48a80',edge:'#725d65',light:'#d2af8e',shade:'#594e59'});
  return true;
 }
 if(door.face==='up'&&(door.to==='stackroom'||door.to==='witchCourt'||s.scene==='belfry')){
  polygon(c,[[x-17,y+9],[x-16,y-8],[x-12,y-18],[x-3,y-25],[x+5,y-24],[x+15,y-14],[x+17,y+9]],'#554652');
  town(c,art,'portal',x,y+13,.72);
 }else if(marsh){
  const map=SCENES[s.scene],[dx,dy]=DIRECTIONS[door.face],across=[-dy,dx];
  for(const side of [-1,1]){
   const verge={x:door.x+across[0]*side,y:door.y+across[1]*side};
   const half=(roadVergeAt(map,verge)===door?1.5:.5)*T+12;
   // Frame the actual exit and its allowed verge, beyond the threshold cell.
   // This upright artwork rises 22px above its foot at the existing scale;
   // keep the lower post's whole silhouette clear of the walking lane too.
   const rise=across[1]*side>0?22:0;
   craft(c,art,'mooring',x+dx*(T/2+4)+across[0]*side*half,y+dy*(T/2+4)+across[1]*side*half+rise,.53);
  }
  stroke(c,[[x-14,y+3],[x-5,y+1],[x+4,y+1]],'#b6a687',2);return true;
 }else{
  for(const side of [-1,1]){rect(c,x+side*15-2,y-8,5,20,'#79646a');rect(c,x+side*15-1,y-8,2,17,'#b69b89');}
 }
 for(let i=0;i<3;i++){rect(c,x-10-i,y-2+i*4,20+2*i,3,['#816d70','#a28a7d','#c1a98d'][i]);}
 if(locked){stroke(c,[[x-14,y],[x-5,y+3],[x+5,y+3],[x+14,y]],'#88695d',2);rect(c,x-1,y+2,4,4,'#d5aa74');}
 return true;
}
function plank(c,deck,offset,wet){
 const len=(deck.b-deck.a-.82)*T,mid=(deck.b+deck.a)/2;
 const [x,y]=pos(deckPoint(deck,mid,deck.lane+offset));c.save();c.translate(x,y);if(deck.axis==='y')c.rotate(Math.PI/2);
 rect(c,-len/2,-9,len,22,wet?'#5c756d':'#695965');
 for(let i=0;i<len;i+=9){
  const left=Math.round(-len/2+i),w=Math.min(8,Math.round(len-i)),v=sample(i,6);
  rect(c,left,-10,w,21,wet?(v%3?'#a59779':'#b1a484'):(v%3?'#af8b77':'#bc9e82'));
  rect(c,left,-10,w-1,2,wet?'#ccbea0':'#d2ae8b');rect(c,left+1,8,w-1,2,wet?'#827d68':'#8e7166');
  if(v%3===0)stroke(c,[[left+3,-5],[left+4,-1],[left+3,4]],wet?'#8b896f':'#9a7b6c');
 }
 for(const sign of [-1,1]){
  const yy=sign*10;stroke(c,[[-len/2+2,yy],[0,yy+2],[len/2-2,yy]],'#6e5d59',2);
  for(let i=5;i<len;i+=36)rect(c,-len/2+i,yy-2,3,5,'#d1ad86');
 }
 c.restore();
}
export function movingSpan(c,s,deck){
 const tied=s.witch.ties.has(deck.id),offset=deckOffset(s,deck),wet=deck.scene==='reedgate',target=s.owned.includes('rope')?ropeTarget(s):null;
 if(!tied){
  for(const u of [deck.a+.75,deck.b-.75]){
   const [x,y]=pos(deckPoint(deck,u,deck.lane-deck.travel-.22)),[xx,yy]=pos(deckPoint(deck,u,deck.lane+deck.travel+.22));
   stroke(c,[[x,y],[xx,yy]],wet?'#6b8a81':'#71636d',2);if(deck.axis==='y'){rect(c,x-2,y-3,3,6,'#9d8173');rect(c,xx,yy-3,3,6,'#9d8173');}
   else{rect(c,x-3,y-2,6,3,'#9d8173');rect(c,xx-3,yy,6,3,'#9d8173');}
  }
 }
 const knot=tied?s.events.findLast(e=>e.type==='knot'&&e.id===deck.id):null,age=knot?s.clock-knot.t:1;
 c.save();if(age<.38)c.translate(0,Math.round(Math.sin(age/.38*Math.PI*2)*2.4*(1-age/.38)));
 plank(c,deck,offset,wet);c.restore();
 for(const end of ['low','high']){
  const [x,y]=pos(ringPoint(s,deck,end)),[px,py]=pos(cleat(deck,end));
  if(s.tether?.id===deck.id&&s.tether.end===end){
   oval(c,px,py+2,9,5,'#e8c68d33','#f3d69b');
   stroke(c,[[px-5,py-4],[px,py-7],[px+5,py-4]],'#ffe8a8',1.5);
  }
  if(tied){
   stroke(c,[[x,y+2],[(x+px)/2,(y+py)/2+3],[px,py+1]],darkRed,4);
   stroke(c,[[x,y],[(x+px)/2,(y+py)/2+1],[px,py]],pink,2);
   stroke(c,[[px-4,py-1],[px+4,py+2],[px-2,py+4]],'#edaa89',2);
   if(age<.34){
    const r=2+age*27;twinkle(c,px,py-2,Math.max(1,5-Math.floor(age*13)),'#ffe1a0');
    for(const side of [-1,1])rect(c,x+side*r,y-2-4*Math.sin(age/.34*Math.PI),2,2,'#e2be92');
   }
  }
  const glow=target?.deck===deck&&target.end===end&&target.aligned&&!s.tether;
  if(glow){
   // Keep the existing catch window and physical ring centre. A contrasting
   // rim stays readable on the planks and at the smaller touch-screen scale.
   c.save();c.beginPath();c.ellipse(x,y-1,7.5,5.5,0,0,TAU);
   c.strokeStyle=ink;c.lineWidth=3;c.stroke();
   c.strokeStyle='#fff5d5';c.lineWidth=1.5;c.stroke();c.restore();
  }
  oval(c,x,y,5,4,ink);oval(c,x,y-1,4,3,glow?'#ffe8a8':'#caa87b');oval(c,x,y-1,2,1.5,'#766665');
  if(glow)twinkle(c,x-6,y-7,3,'#fff5d5');
 }
}
function foldingShelf(c,s){
 const [x,y]=pos(HINGE),angle={standing:[0,-52],up:[0,-80],right:[80,-2]},event=s.events.findLast(e=>e.type==='tip');
 let [dx,dy]=angle[s.witch.shelf],u=s.witch.shelf==='standing'?0:1;
 if(event){
  const t=Math.min(1,(s.clock-event.t)/SHELF_FALL),v=t*t*(3-2*t),[ax,ay]=angle[event.from];
  dx=ax+(dx-ax)*v;dy=ay+(dy-ay)*v-Math.sin(t*Math.PI)*8;
  u=(event.from==='standing'?0:1)*(1-v)+u*v;
 }
 const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
 const at=(w,h)=>[x+w*nx+h*dx,y+w*ny+h*dy];
 const quad=(l,b,r,t,col,border)=>polygon(c,[at(l,b),at(l,t),at(r,t),at(r,b)],col,border);
 quad(-14,-.05,14,1.02,'#78615c',ink);quad(-11,0,11,.96,'#6b5559','#795f5d');
 for(let row=0;row<4;row++){
  const from=.06+row*.23,to=from+.16;
  for(let i=0;i<5;i++){
   const left=-10+i*4.2,top=to-(sample(i,row)%3)*.017;
   quad(left,from,left+3.3,top,['#a28c78','#b29284','#899a88','#a28292'][(row+i)%4]);
  }
  quad(-12,to,12,to+.045,u>.5?'#c1a183':'#ba9576');
 }
 for(const side of [-1,1]){
  quad(side*12-.8,0,side*12+1.4,1,'#caa681');
  oval(c,x+side*11,y+2,3,3,'#927763','#5c5056');
 }
 const landed=s.events.findLast(e=>e.type==='shelfLand'),age=landed?s.clock-landed.t:1;
 if(age>=0&&age<.4){
  const [px,py]=pos(landed.at),spread=4+age*20;
  for(const side of [-1,1]){
   const dx=landed.face==='right'?0:side*spread,dy=landed.face==='right'?side*spread:0;
   rect(c,px+dx-1,py+dy-1-Math.sin(age/.4*Math.PI)*3,3,2,age<.2?'#e3c391':'#b79878');
  }
 }
}
export function witchUnder(c,s,art){
 if(!witchScene(s.scene)&&s.scene!=='secretRope')return;
 for(const deck of movingDecks(s.scene))movingSpan(c,s,deck);
 if(s.scene==='stackroom')foldingShelf(c,s);
 if(s.scene==='belfry'){
  const note=s.events.findLast(e=>e.type==='knot'),age=note?s.clock-note.t:8;
  c.save();c.translate(399,21);
  c.rotate(age<1.5?Math.sin(age*14)*.16*(1-age/1.5):Math.sin(s.clock*1.35)*.018);
  stroke(c,[[0,0],[0,23]],'#75635f',3);town(c,art,'bell',0,62,1.05);c.restore();
 }
 const ash=s.scene==='ashmarket',wet=s.scene==='reedgate';
 if(ash||wet)for(let i=0;i<13;i++){
  const u=(s.clock*(wet?.11:.17)+i*.137)%1,base=sample(i,7),x=50+base%720+Math.sin(i+u*4)*6,y=45+(base>>>9)%415-u*14;
  if(u>.13&&u<.8)rect(c,x,y,2,wet&&i%3===0?2:1,wet?'#c7d1a1':'#c29e94');
 }
}
export function witchPerson(c,s,art,o,x,y,face,treasure){
 if(o.kind==='hinge')return true;
 if(o.kind==='medicine'){town(c,art,'medicine',x,y,.84);return true;}
 if(o.kind==='bellNotice'){craft(c,art,'nightdesk',x,y,.85);return true;}
 if(o.kind==='ghostBell'){
  const e=s.events.findLast(e=>e.type==='chime'),t=e?s.clock-e.t:2;
  c.save();c.translate(x,y);if(t<.65)c.rotate(Math.sin(t*21)*.035*(1-t/.65));town(c,art,'ghostBell',0,0,1);c.restore();return true;
 }
 if(o.kind!=='belita'&&o.kind!=='posher')return false;
 const phase=s.clock%4.7,pose=phase>4.45?1:phase>2.4&&phase<3.25?2:0;
 const carries=o.kind==='belita'&&!s.owned.includes('rope'),dx=face==='left'?-9:9;
 if(carries&&face==='up')treasure(c,art,'rope',x+dx,y-9,20);
 npcFrame(c,art,o.kind,x,y,face,pose);
 if(carries&&face!=='up')treasure(c,art,'rope',x+dx,y-8+(pose===2?-2:0),20);
 return true;
}
export function lineInHand(c,s,p){
 const cast=s.events.findLast(e=>e.type==='throwRope'||e.type==='shelfUnroll'&&e.to),age=cast?s.clock-cast.t:2;
 const pull=s.lootRope?.scene===s.scene&&!s.lootRope.cancelled?s.lootRope:null;
 if(!s.tether&&!pull&&(age>.28||cast?.loot))return;
 const [x,y]=pos(p),sx=x+(s.face==='right'||s.face==='up'?11:-11),sy=y+1;
 let to,extension=1,slack=4;
 if(pull){
  to=ropeLootPosition(s,pull.id,pull.at,p);extension=Math.min(1,(s.clock-pull.start)/.1);slack=3;
 }else if(s.tether){
  const {id,end}=s.tether;to=ringPoint(s,DECKS[id],end);extension=Math.min(1,(s.clock-s.tether.t)/.13);
 }else{
  to=cast.to;extension=Math.max(0,Math.sin(Math.min(1,age/.28)*Math.PI));slack=7;
 }
 const stairCast=!s.tether&&cast?.type==='shelfUnroll',lower=stairCast&&s.scene==='refuge';
 const [targetX,foot]=pos(to),tx=targetX+(lower?8:0),ty=foot+(stairCast?lower?-8:4:0);
 const xx=sx+(tx-sx)*extension,yy=sy+(ty-sy)*extension;
 const dots=[[sx,sy],[(sx+xx)/2,(sy+yy)/2+slack],[xx,yy]];
 stroke(c,dots,darkRed,3);stroke(c,dots,pink,1.5);
 if(extension>.12){oval(c,xx,yy,5,3.5, '#d88e7840',darkRed);stroke(c,[[xx-4,yy-1],[xx-1,yy-3],[xx+2,yy-2]],'#edab87');}
}
