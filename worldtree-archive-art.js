import {rect,stroke,polygon,sample,craft} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {town} from './worldtree-witch-art.js?v=belitien198';
import {archiveRooms,archiveOpen,ARCHIVE_STAIR,STAIR_UNROLL_SECONDS,FERRY,ferryRow,CLASPS,PRESS_DIE,PRESS_IMPACT_RADIUS,pressPosition,fanX} from './worldtree-archive.js?v=belitien198';
import {archiveBody} from './worldtree-archive-body.js?v=belitien198';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {pageLane} from './worldtree-page-view.js?v=belitien198';

const T=32,ink='#554652',wood='#997262',oak='#bd9675',cream='#ead8ac',copper='#b18865',brass='#ddbc86',blue='#78a6aa',red='#a65a61';
const px=(x,y)=>[(x+.5)*T,(y+.5)*T],pnt=p=>[(p.x+.5)*T,(p.y+.85)*T];
// The cloth branch and floor runner share the real doorway. Its move to the
// north stair must not leave either visual clue pointing at the old east wall.
export function archiveHallLinks(map){
 const east=map.exits.find(e=>e.to==='letterpress'),[dx,dy]=DIRECTIONS[east.face];
 const end=[east.x-dx*.35,east.y-dy*.35];
 return {
  runner:[[4,8],[8,8],[10,9.5],[12,9.5],[14,9.5],[16,8],[end[0],8],end],
  linen:[end,[end[0],8.28],[17.8,8.28],[16.1,7.3],[16.1,6.35],[14.1,6.35],[12.5,4.5]]
 };
}
function oval(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function oct(c,x,y,w,h,fill,edge){
 const a=w/2,b=h/2,k=Math.min(5,b/2);
 polygon(c,[[x-a+k,y-b],[x+a-k,y-b],[x+a,y-b+k],[x+a,y+b-k],[x+a-k,y+b],[x-a+k,y+b],[x-a,y+b-k],[x-a,y-b+k]],fill,edge);
}
function brassWheel(c,x,y,r,angle){
 oval(c,x,y+2,r+1,r+1,ink);oval(c,x,y,r,r,copper);oval(c,x,y,r-2,r-2,'#69636a');
 for(let i=0;i<4;i++){const a=angle+i*Math.PI/2;stroke(c,[[x,y],[x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2)]],brass,1.5);}
 rect(c,x-1,y-1,3,3,cream);
}
function copperLine(c,pts,wet=false){
 stroke(c,pts.map(([x,y])=>[x+1,y+2]),'#65575b',5);stroke(c,pts,wet?blue:copper,3);
 stroke(c,pts.map(([x,y])=>[x,y-1]),wet?'#c5d7c0':'#d1ae87');
 for(const [x,y] of pts.slice(1,-1)){rect(c,x-3,y-2,6,5,ink);rect(c,x-2,y-2,4,2,brass);}
}
function rosette(c,x,y,size,col){
 for(let i=0;i<4;i++){
  c.save();c.translate(x,y);c.rotate(i*Math.PI/2);
  polygon(c,[[0,0],[-size*.36,-size*.33],[-size*.31,-size*.66],[0,-size],[size*.31,-size*.66],[size*.36,-size*.33]],col);
  c.restore();
 }
 rect(c,x-1,y-1,3,3,brass);
}
function lamp(c,x,y,t,lit=true){
 stroke(c,[[x-6,y-9],[x-6,y-3],[x,y-1]],ink,2);
 polygon(c,[[x-6,y],[x-4,y-5],[x+3,y-5],[x+6,y],[x+4,y+6],[x-3,y+6]],lit?'#c08b6e':'#827375',ink);
 rect(c,x-3,y-3,6,6,lit?cream:'#aaa395');if(lit)rect(c,x-1,y-2+Math.floor(t)%2,2,4,'#fff0ba');rect(c,x-5,y+5,10,2,copper);
}
const tiles={
 archiveHall:['#a18a82','#957e7c','#c4a69a'],rainStacks:['#a6a295','#8b938c','#c6bf9f'],
 letterpress:['#b19980','#9c826f','#c8ac89'],firstLeaf:['#97838c','#836f7b','#b9a0a4']
};
function pondFloor(map,x,y){return map.id==='rainStacks'&&x>=FERRY.left&&x<=FERRY.right&&y>=FERRY.high&&y<=FERRY.low;}
function mural(c,x,y){
 oct(c,x,y,72,47,'#514857','#695461');oct(c,x,y,63,39,'#706275','#ac917d');
 polygon(c,[[x-22,y+4],[x-9,y+1],[x,y+6],[x+9,y+1],[x+22,y+4],[x+20,y+12],[x+7,y+10],[x,y+13],[x-8,y+10],[x-20,y+12]],'#b09c8a');
 for(const side of [-1,1]){
  stroke(c,[[x,y+5],[x+side*7,y-1],[x+side*15,y-4],[x+side*20,y-11]],'#cfb28b',2);
  polygon(c,[[x+side*11,y-3],[x+side*11,y-10],[x+side*15,y-13],[x+side*17,y-10],[x+side*15,y-6]],'#8da7a1');
 }
 rosette(c,x,y-9,5,'#ceb18a');
}
export function archiveFloor(c,map,art){
 const [floor,joint,light]=tiles[map.id],indoor=map.id!=='rainStacks';
 rect(c,0,0,800,544,indoor?'#4a414f':'#516975');
 for(let y=0;y<17;y++)for(let x=0;x<25;x++){
  const ax=x*T,ay=y*T,r=sample(x+22,y+6);
  if(map.tiles[y][x]!=='.'||pondFloor(map,x,y)){
   if(!indoor){for(let k=0;k<2;k++){const bx=ax+(r>>>(k*8))%24,by=ay+(r>>>(k*7+3))%26;stroke(c,[[bx,by],[bx+4,by+1],[bx+9,by]],k?'#647f85':'#58727c');}}
   else if(r%6===0)stroke(c,[[ax+3,ay+19],[ax+10,ay+17],[ax+18,ay+19]],'#514653');
   continue;
  }
  rect(c,ax,ay,T,T,floor);
  for(let k=0;k<2;k++){
   const py=ay+k*16,l=map.id==='letterpress'?9:4,bx=ax+(y+k)%2*14;
   rect(c,ax,py,T,1,joint);rect(c,ax,py+1,T,1,light);rect(c,bx,py+2,1,14,joint);
   if((r+k)%4===0)stroke(c,[[ax+9,py+10],[ax+9+l,py+9],[ax+12+l,py+10]],light);
  }
  if(x===0||map.tiles[y][x-1]!=='.')rect(c,ax,ay,2,32,'#826f70');
  if(y===16||map.tiles[y+1]?.[x]!=='.'||pondFloor(map,x,y+1)){rect(c,ax,ay+27,T,5,'#78686a');rect(c,ax,ay+26,T,2,light);}
 }
 // Shelves sit against the back of the actual walkable tiles. Their feet do
 // not cover a crossing, and the stair arches have their own clear bays.
 for(let y=1;y<16;y++)for(let x=1;x<24;x++){
  if(map.tiles[y][x]!=='.'||map.tiles[y-1][x]==='.'||pondFloor(map,x,y))continue;
  const ax=x*T,ay=y*T;
  rect(c,ax,ay-26,T,26,'#77646b');rect(c,ax,ay-25,T,4,'#aa8d83');rect(c,ax,ay-5,T,5,'#68565e');rect(c,ax,ay-6,T,2,oak);
  if(map.exits.some(e=>Math.abs(e.x-x)<=1&&Math.abs(e.y-y)<=1))continue;
  if((x+y)%3===1&&map.id!=='rainStacks')craft(c,art,'bookbay',ax+14,ay+1,.69);
  else if(x%3===0)lamp(c,ax+14,ay-12,0);
 }
 const carpet=(points,w,col)=>{
  const p=points.map(([x,y])=>px(x,y));
  c.save();c.lineJoin='round';stroke(c,p,'#705963',w+4);stroke(c,p,brass,w+2);stroke(c,p,col,w);c.restore();
 };
 if(map.id==='archiveHall'){
  carpet([[12,13.5],[12,9.5],[12,4.4]],34,'#927078');
  carpet(archiveHallLinks(map).runner,13,'#947983');
  for(const [x,y] of [[6,6],[17.8,6],[9,10.4],[15,10.4]]){const [a,b]=px(x,y);rosette(c,a,b,7,'#c1a18a');}
  for(const x of [7,17]){const [a,b]=px(x,5);craft(c,art,'witchBanner',a,b-10,.85);}
 }else if(map.id==='rainStacks'){
  for(const x of [9.65,12.35]){const [a,b]=px(x,5.2),[,end]=px(x,10.6);
   rect(c,a-2,b,4,end-b,'#555b63');rect(c,a,b,1,end-b,'#a8aea0');
   for(let y=b+8;y<end;y+=17)rect(c,a-2,y,5,2,'#9a9989');
  }
  // Volumes still stand in the submerged racks. Keep the line between both landings free.
  for(const [x,y] of [[4,6.8],[14.6,9.1],[17.4,9],[19.8,9.5]]){
   const [a,b]=px(x,y);c.save();c.globalAlpha=.53;
   polygon(c,[[a-19,b],[a+13,b-3],[a+19,b+1],[a-11,b+5]],'#737c77','#526b72');
   for(let j=0;j<5;j++){const yy=b-(j%2)*2;rect(c,a-12+j*5,yy-5,3,6,['#979785','#939c90','#ab9b84'][j%3]);}
   stroke(c,[[a-19,b+4],[a-12,b+5],[a+4,b+3],[a+17,b+3]],'#b5c5af',1);c.restore();
  }
  for(const [x,y] of [[6,12],[9,10],[9,6],[13,6]]){const [a,b]=px(x,y);stroke(c,[[a-8,b+3],[a-5,b],[a+6,b],[a+9,b+3]],brass,2);}
 }else if(map.id==='letterpress'){
  const [x,y]=px(12,6);
  rect(c,x-155,y-32,322,5,'#79666a');rect(c,x-155,y-32,322,2,'#c6aa87');
  for(const dx of [-144,-70,0,94,154]){rect(c,x+dx-2,y-34,4,10,ink);rect(c,x+dx-1,y-34,2,3,brass);}
  carpet([[12,13.5],[12,10.8]],24,'#887e82');
 }else{
  carpet([[12,13.55],[12,10],[12,5]],42,'#825e6e');
  for(const x of [8,16]){const [a,b]=px(x,4);mural(c,a,b-25);}
  for(const [x,y] of [[6,5.4],[18,5.4],[7.5,11.3],[16.5,11.3]]){const [a,b]=px(x,y);town(c,art,'candles',a,b,.53);}
 }
}
function star(c,x,y,r,col){rect(c,x-r,y,r*2+1,1,col);rect(c,x,y-r,1,r*2+1,col);rect(c,x-1,y-1,3,3,col);}
function flame(c,x,y,t,h=14){
 const v=Math.round(Math.sin(t*4+x)*2);
 polygon(c,[[x-6,y+1],[x-7,y-5],[x-4,y-h*.8],[x-2,y-5],[x+v,y-h-2],[x+4,y-h*.58],[x+6,y-7],[x+5,y],[x+1,y+3]],'#ac6669',ink);
 polygon(c,[[x-4,y],[x-1,y-5],[x+v,y-h*.63],[x+3,y-4],[x+2,y+1]],'#e2a477');rect(c,x-1,y-3,2,4,'#f6d696');
}
function grate(c,x,y,vertical=false){
 c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI/2);
 oct(c,0,0,32,24,'#554b56','#b19c86');for(const dx of [-10,-4,3,10]){rect(c,dx,-9,3,18,'#9a8580');rect(c,dx,-9,1,18,'#c6ac91');}c.restore();
}
export function archiveDoor(c,s,e,locked,quiet){
 if(!archiveRooms.has(s.scene)&&!archiveRooms.has(e.to)&&!e.archive)return false;
 const [x,y]=px(e.x,e.y);const horizontal=e.face==='left'||e.face==='right';
 if(e.archive==='stair'){
  oct(c,x,y,33,24,locked?'#78655f':'#514858',ink);
  const unroll=!locked&&s.events.findLast(a=>a.type==='shelfUnroll'&&a.at.x===e.x&&a.at.y===e.y);
  const opening=unroll?Math.min(1,Math.max(0,(s.clock-unroll.t)/STAIR_UNROLL_SECONDS)):1;
  for(let j=0;j<4;j++){
   const u=locked?1:Math.min(1,Math.max(0,opening*5-j)),row=e.face==='up'?3-j:j;
   if(!u)continue;
   const w=locked?17:3+24*u;rect(c,x-w/2,y-8+row*5,w,3,locked?wood:oak);
  }
  if(locked)stroke(c,[[x-11,y-9],[x+9,y+9]],brass,3);
  // The lower doorway carries its own ring; upstairs the winch is beside
  // the landing, so do not advertise a second unusable ring on that door.
  if(s.scene==='refuge'){oval(c,x+8,y-8,4,4,copper);oval(c,x+8,y-8,2,2,ink);}return true;
 }
 if(!locked){
  // Recessed arch, separated jambs and a continuous runner leave a visible gap to walk through.
  const side=e.face==='left'?-1:e.face==='right'?1:0,up=e.face==='up'?-1:1;
  c.save();c.translate(x,y);if(side)c.rotate(side===1?-Math.PI/2:Math.PI/2);else if(up<0)c.rotate(Math.PI);
  polygon(c,[[-14,-10],[14,-10],[14,10],[10,17],[-10,17],[-14,10]],'#534c58');
  for(const d of [-1,1]){
   rect(c,d*15-2,-12,4,25,ink);rect(c,d*15-1,-11,2,21,'#c5ac8e');
   rect(c,d*15-3,-13,6,4,brass);rect(c,d*15-2,9,5,4,wood);
  }
  polygon(c,[[-9,-15],[9,-15],[7,11],[-7,11]],'#95817f');
  for(const v of [0,6,11]){rect(c,-7,v,14,2,'#c4af94');rect(c,-7,v+2,14,1,'#786b6a');}
  c.restore();
 }else oct(c,x,y+1,horizontal?30:38,horizontal?34:27,'#695c66',ink);
 if(locked){
  if(e.archive==='ready'||e.archive==='sealed'){
   grate(c,x,y,horizontal);const t=quiet?0:s.clock;
   if(e.archive==='ready'&&s.archive.water){rect(c,x-15,y-7,4,14,blue);}
   for(const d of [-9,5])flame(c,x+d,y+5,t+d,10+Math.abs(d));
  }else grate(c,x,y,horizontal);
 }
 if(s.scene==='archiveHall'&&e.to==='firstLeaf'&&archiveOpen(s,'ready')){
  for(let i=0;i<5;i++)rect(c,x-15+i*7,y-18,5,5+i%2*3,i%2?'#b2bea9':'#d2d0b5');
 }
 return true;
}
function die(c,x,y,on,book=false){
 oct(c,x,y,29,21,on?'#9fb5a4':'#b39474','#67575c');
 oct(c,x,y,23,16,on?'#748d88':'#8e7169',on?'#c3c7aa':brass);
 if(book){
  stroke(c,[[x-6,y-2],[x-6,y+3],[x-3,y+5],[x+4,y+5],[x+6,y+3],[x+6,y-2]],on?'#cdd1ae':'#eed397',3);
  for(const d of [-6,5])rect(c,x+d,y-4,3,3,on?blue:cream);
 }else{
  for(const [a,b,w,h] of [[-6,-5,12,2],[-3,-3,2,8],[3,-3,2,8],[-7,2,13,2]])rect(c,x+a,y+b,w,h,on?'#d0cfac':cream);
 }
}
function floatingShelf(c,s,quiet){
 const row=ferryRow(s),[x,y]=px(11,row),t=quiet?0:s.clock;
 oval(c,x,y+7,48,10,'#4a6876');stroke(c,[[x-52,y+9],[x-41,y+12],[x-29,y+11]],'#aac3b8',1.5);
 oct(c,x,y+2,95,27,'#6e5d63',ink);oct(c,x,y-2,94,24,'#ba977b','#705e60');
 for(let d=-38;d<43;d+=10){rect(c,x+d,y-12,1,21,'#987a69');rect(c,x+d+1,y-11,1,20,'#cfac8c');}
 for(const dx of [-39,39]){rect(c,x+dx-2,y-11,4,20,'#7d8680');rect(c,x+dx-2,y+7,4,2,brass);}
 // A few lashed book spines below the step identify the stranded shelf from either shore.
 rect(c,x-32,y+7,61,5,'#725e64');
 for(let i=0;i<12;i++){const a=x-31+i*5;rect(c,a,y+7,4,4,['#b99083','#9ba68b','#c19a75','#8d9aa0'][i%4]);rect(c,a,y+8,3,1,'#cfb997');}
 for(const dx of [-32,28]){rect(c,x+dx,y+6,3,7,'#725d59');rect(c,x+dx,y+7,1,5,cream);}
 for(const dx of [-44,45])brassWheel(c,x+dx,y+5,4,row*.6);
 const sx=x+31;stroke(c,[[sx-5,y-5],[sx,y],[sx+5,y-5]],ink,2);rect(c,sx-1,y,2,6,ink);
 if(!s.archive.water){for(let i=0;i<3;i++)rect(c,sx-1,y-10-i*6,2,2,i===Math.floor(t*3)%3?cream:'#bc9e7c');}
}
function sight(c,q,locked,u,quiet){
 const [x,y]=pnt(q),r=locked?17:19+Math.round((1-u)*8);
 if(locked){
  // Mark the actual foot-position danger radius, including the adjacent step.
  // The inner brackets still identify where the plate/book will land.
  c.save();c.beginPath();c.arc(x,y,PRESS_IMPACT_RADIUS*T,0,Math.PI*2);
  c.fillStyle='#a65a6126';c.fill();c.strokeStyle=ink;c.lineWidth=2.5;c.stroke();
  c.strokeStyle='#d99186';c.lineWidth=1.25;c.stroke();c.restore();
 }
 const col=locked?'#965c63':'#a78474';
 oval(c,x,y+4,locked?17:12,5,'#8c767b');
 for(const dx of [-1,1])for(const dy of [-1,1]){
  const sx=x+dx*r,sy=y+dy*(r*.66);
  stroke(c,[[sx-dx*7,sy],[sx,sy],[sx,sy-dy*5]],ink,3);
  stroke(c,[[sx-dx*7,sy-1],[sx,sy-1],[sx,sy-dy*5-1]],locked?cream:col,1.5);
 }
 if(locked){stroke(c,[[x-4,y],[x+4,y]],'#f5d5a2',2);if(!quiet&&u>.78)rect(c,x-1,y-4,2,9,'#f6dfae');}
}
function sheet(c,x,y,tilt,shade){
 polygon(c,[[x-7,y+tilt],[x-1,y-3+tilt],[x+7,y-2],[x+5,y+3],[x-4,y+5],[x-8,y+3]],shade,ink);
 stroke(c,[[x-4,y+1],[x+2,y-1]],'#ab8981');
}
const clampEcho=age=>Math.max(0,Math.min(.9,age*5,(2.2-age)*2));
export function archiveUnder(c,s,quiet,map){
 const t=quiet?0:s.clock;
 const lane=pageLane(s);
 if(lane){
  // Paper dust reveals the existing empty row before the sweep. The narrow
  // light sits inside the real safe width, at Butter's rendered foot height.
  c.save();c.setLineDash([5,9]);c.lineDashOffset=quiet?0:-lane.direction*s.clock*10;
  for(const y of [lane.top,lane.bottom]){
   const line=[[lane.left*T,y*T],[lane.right*T,y*T]];
   stroke(c,line,'#647b7c',2.5);stroke(c,line,'#d1d8bd',1.25);
  }
  c.restore();
 }
 for(const e of s.events)if(e.type==='inkEcho'){
  const age=s.clock-e.t,from=pnt(e.at),to=pnt(e.to);
  c.save();c.globalAlpha=clampEcho(age);
  for(let i=1;i<=5;i++){const f=i/6;if(!quiet&&age<.08*i)continue;
   const x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f-Math.sin(f*Math.PI)*6;
   oval(c,x,y,3+i%2,1.7,'#815f6f');
  }
  const [x,y]=to;for(const d of [-1,1])stroke(c,[[x+d*17,y-5],[x+d*17,y+5],[x+d*11,y+8]],'#efd7a6',2);
  c.restore();
 }
 if(s.scene==='archiveHall'){
  copperLine(c,[[3.7,8.35],[6.7,8.35],[7.9,7.2],[7.9,6.4],[10,6.4],[11.5,4.5]].map(a=>px(...a)),s.archive.water);
  const pt=archiveHallLinks(map).linen.map(a=>px(...a));
  stroke(c,pt,s.archive.print?'#bfa7a3':'#a58280',5);stroke(c,pt,'#dfc7a6',1);
  const [x,y]=px(12,4.6);
  for(const side of [-1,1]){
   const a=x+side*12;oct(c,a,y,22,15,'#806c71',brass);
   if(side<0)polygon(c,[[a,y-5],[a+4,y],[a+3,y+3],[a,y+4],[a-4,y+2],[a-4,y]],s.archive.water?'#c6e7d0':'#8ba8a6',ink);
   else{rect(c,a-5,y-4,11,2,brass);rect(c,a-4,y-2,9,5,s.archive.print?'#e6d3ac':'#bd9490');}
  }
  for(const side of [-1,1]){
   const [a,b]=px(12+side*2.25,8.5),on=side<0?s.archive.water:s.archive.print;
   oct(c,a,b,24,17,'#806b70',brass);
   if(side<0){
    polygon(c,[[a,b-6],[a+4,b-1],[a+4,b+3],[a+1,b+5],[a-3,b+4],[a-4,b+1]],on?'#d1e8ca':'#96c4c0',ink);
   }else{
    rect(c,a-6,b-5,12,2,brass);rect(c,a-5,b-3,10,6,on?'#e0ccb2':'#cf9892');for(const d of [-4,0,4])rect(c,a+d,b+3,1,2,cream);
   }
  }
 }
 if(s.scene==='rainStacks'){
  copperLine(c,[[18,5],[19,5.4],[19,6.6],[16.7,6.6]].map(a=>px(...a)),s.archive.water);
  floatingShelf(c,s,quiet);
  for(let i=0;i<4;i++){const [a,b]=px(9.55+(i%2)*3.1,6.9+i*.73);stroke(c,[[a,b],[a+4,b+1],[a+10,b+(quiet?0:Math.sin(t*2+i))]],'#a4bfaf');}
 }
 if(s.scene==='letterpress'){
  const [x,y]=pnt(PRESS_DIE);die(c,x,y,s.archive.print);
  // Two old test impressions make the heavy plate's footprint readable before the first strike.
  if(!s.archive.print)for(const [dx,dy] of [[-1.65,1.2],[-2.7,.55]]){
   const [a,b]=px(PRESS_DIE.x+dx,PRESS_DIE.y+dy);c.save();c.globalAlpha=.5;
   for(const k of [-1,1]){stroke(c,[[a+k*7,b-4],[a+k*7,b+3],[a+k*3,b+3]],'#796769',2);}
   rect(c,a-2,b-2,4,2,'#796769');c.restore();
  }
  stroke(c,[[x+15,y],[x+33,y],[x+46,y-8],[18.5*T,y-8]],s.archive.print?brass:'#927771',2);
  if(s.archive.print){for(let i=0;i<4;i++)rect(c,x-9+i*5,y+4,3,2,'#676273');}
 }
 if(s.scene==='firstLeaf'){
  const {ring,door}=ARCHIVE_STAIR.firstLeaf;
  const cord=[[ring.x,ring.y],[ring.x,ring.y+.8],[door.x+.4,door.y-.65]].map(a=>px(...a));
  stroke(c,cord,ink,4);stroke(c,cord,s.archive.stair?'#cba58b':'#9b7d73',1.5);
  for(const [i,q] of CLASPS.entries()){const [x,y]=pnt(q);die(c,x,y,!!(s.archive.clasps&(1<<i)),true);}
  if(s.archive.clasps===3){const [x,y]=px(12,6);for(let i=0;i<5;i++)sheet(c,x-25+i*12,y+(i%2?5:-2),i%3,'#d7c8ab');}
 }
 const e=s.compositor;
 if(e){
  const loc=pressPosition(s),[x,y]=pnt(loc);oval(c,x,y+3,e.book?20:16,7,'#796672');
  const u=Math.min(1,(s.clock-e.since)/(e.until-e.since));
  if(['track','poise'].includes(e.phase))sight(c,e.aim,e.phase==='poise',u,quiet);
  if(['ruffle','fan'].includes(e.phase)){
   const left=s.archive.clasps===1,front=fanX(s),[a]=px(left?5:19,0);
   for(let row=5;row<=11;row++){
    if(row===e.gap){const b=(row+.85)*T;stroke(c,[[a-6,b-4],[a,b],[a-6,b+4]],'#c7c6a4',2);continue;}
    const [x,y]=px(e.phase==='fan'?front:left?5:19,row);
    if(e.phase==='ruffle'){stroke(c,[[a+(left?-7:7),y+3],[a,y],[a+(left?12:-12)*u,y]],'#c99c81',2);}
    sheet(c,x,y-1,Math.round(Math.sin(s.clock*6+row)*2),'#e6cfa5');if(e.phase==='fan')stroke(c,[[x+(left?-11:11),y],[x+(left?-20:20),y+2]],'#cfb59a');
   }
  }
 }
}
function codex(c,x,y,open,flap,mask,tap=false,spread=16+open*11,arch=4+flap*6){
 for(const d of [-1,1]){
  const pts=[[x,y+5],[x+d*8,y+1],[x+d*(spread-4),y-4-arch],[x+d*(spread+2),y+arch*.35],[x+d*(spread-5),y+9],[x+d*8,y+13],[x,y+11]];
  polygon(c,pts,'#8f5b61',ink);stroke(c,[[x+d*(spread-5),y-4-arch],[x+d*spread,y+arch*.35],[x+d*(spread-5),y+7]],brass,2);
  polygon(c,[[x,y+3],[x+d*7,y-2],[x+d*(spread-5),y-7-arch],[x+d*(spread-2),y+1],[x+d*9,y+6],[x,y+9]],'#c0a68c',ink);
  polygon(c,[[x,y+2],[x+d*7,y-4],[x+d*(spread-6),y-9-arch],[x+d*(spread-3),y-2],[x+d*8,y+4],[x,y+7]],'#eddbaf','#b39782');
  for(let j=0;j<3;j++)stroke(c,[[x+d*6,y-1+j*2],[x+d*11,y-4+j*2],[x+d*(spread-9),y-7+j*2-arch*.6]],j===1?'#ad8880':'#c9ae91');
  if(!(mask&(d<0?1:2))){
   const k=8+flap*3;stroke(c,[[x+d*4,y+4],[x+d*8,y+10],[x+d*(9+k),y+12],[x+d*(12+k),y+17]],ink,4);
   stroke(c,[[x+d*4,y+3],[x+d*8,y+9],[x+d*(9+k),y+11],[x+d*(12+k),y+16]],tap?'#f3b49a':'#d47c76',2);
  }
 }
 if(open>.85){stroke(c,[[x-2,y+4],[x,y-3],[x+1,y-9]],'#ad555f',3);rect(c,x-1,y-7,2,5,'#f2b39b');}
}
function pressBlock(c,x,y,angle){
 const pts=[[x-17,y+1],[x+7,y-5],[x+20,y],[x-4,y+9]];
 polygon(c,pts,'#b99c78',ink);polygon(c,[[x-17,y+1],[x-4,y+9],[x-4,y+19],[x-17,y+10]],'#8a7070',ink);
 polygon(c,[[x-4,y+9],[x+20,y],[x+20,y+10],[x-4,y+19]],'#9c8274',ink);
 for(const [dx,dy] of [[-11,8],[-5,12],[5,10],[13,7]])rect(c,x+dx,y+dy,3,3,brass);
 brassWheel(c,x,y-5,7,angle);rect(c,x-1,y-17,3,10,copper);
}
export function archiveActor(s,hero=null,quiet=false){
 const body=archiveBody(s);if(!body)return null;
 const {actor:e,p,lift,flap,open,spread,arch}=body,[x,y]=pnt(p);
 const hit=s.events.findLast(h=>h.type==='archiveHit'&&h.book===e.book&&s.clock-h.t<.18);
 let depth=p.y+.25;
 if(hero&&depth>hero.y){
  const [hx,hy]=pnt(hero);
  // Keep the original body visible under overlapping pages or the metal plate.
  // Only actor order changes; the impact still uses its model ground position.
  const [left,right,top,bottom]=e.book?[-30,30,-28,18]:[-17,20,-27,9];
  if(x+right>hx-26&&x+left<hx+26&&y-lift+bottom>hy-58&&y-lift+top<hy+5)depth=hero.y-.001;
 }
 return {y:depth,paint(c){
  c.save();
  if(hit&&!quiet){const [dx,dy]=DIRECTIONS[hit.face],kick=2*(1-(s.clock-hit.t)/.18);c.translate(dx*kick,dy*kick);}
  if(e.book){
   if(e.phase==='poise'||e.phase==='track')for(let i=0;i<3;i++)sheet(c,x-19+i*17,y-lift-14+(i%2?4:0),i, i%2?'#c4b197':'#d8c7ab');
   codex(c,x,y-lift,open,flap,s.archive.clasps,!!hit,spread,arch);
   if(e.phase==='open')star(c,x+1,y-7,2+Math.floor(flap*2),'#f3d79d');
  }else{
   stroke(c,[[x-3,y-lift-50],[x-3,y-lift-12]],'#786969',2);stroke(c,[[x+2,y-lift-50],[x+2,y-lift-12]],brass);
   pressBlock(c,x,y-lift-10,s.clock*.7);
  }
  c.restore();
 }};
}
export function archiveProp(c,s,art,o,x,y,quiet){
 const t=quiet?0:s.clock;
 switch(o.kind){
  case 'rainBasin':case 'rainCork':{
   const full=o.kind==='rainCork'?!s.archive.water:s.archive.water;
   oct(c,x,y-2,30,19,wood,ink);oct(c,x,y-6,31,15,'#9b897a',ink);oct(c,x,y-7,24,10,full?blue:'#786b70','#c3ac92');
   if(full)stroke(c,[[x-8,y-7],[x-4,y-8],[x+1,y-8]],'#d3dfc3',1.5);
   if(o.kind==='rainCork'){rect(c,x+7,y-1,10,4,s.archive.water?blue:ink);if(!s.archive.water){
     polygon(c,[[x+6,y+3],[x+9,y-2],[x+15,y-7],[x+17,y-5],[x+14,y+1]],'#bc865e',ink);
     stroke(c,[[x+9,y],[x+15,y-5]],'#f2d093',2);
    }else{stroke(c,[[x+9,y+2],[x+13,y+4],[x+15,y+8]],'#a2ccc0',2); }}return true;
  }
  case 'linenRoll':{
   for(const d of [-12,12]){rect(c,x+d-2,y-23,4,23,ink);rect(c,x+d-1,y-22,2,19,brass);}
   rect(c,x-13,y-24,27,6,wood);const len=s.archive.print?19:6;
   for(let i=0;i<5;i++)rect(c,x-11+i*5,y-20,5,len+i%2*2,i%2?'#b3a397':'#d5c5a5');
   stroke(c,[[x-10,y-18+len],[x+10,y-18+len]],'#af8580');return true;
  }
  case 'archiveTable':
   oct(c,x,y-2,34,19,wood,ink);oct(c,x,y-6,36,17,'#c0a18b',ink);
   // A small working model repeats both wings' shapes and the central fire.
   for(const side of [-1,1])stroke(c,[[x+side*13,y-7],[x+side*8,y-7],[x,y-12]],side<0?blue:red,2);
   oct(c,x,y-14,10,11,'#756370',brass);if(!archiveOpen(s,'ready'))flame(c,x,y-13,t,7);
   oval(c,x-12,y-7,6,3,'#625e68');oval(c,x-12,y-8,5,2,s.archive.water?'#a1d0c2':blue);
   polygon(c,[[x-14,y-14],[x-12,y-18],[x-10,y-14],[x-10,y-12],[x-13,y-12]],'#b8d7c7');
   rect(c,x+8,y-13,9,8,s.archive.print?'#e8d2b0':'#c88585');for(const d of [8,12,16])rect(c,x+d,y-7,1,4,brass);
   return true;
  case 'typeCase':
   craft(c,art,'bookbay',x,y,.65);
   for(let i=0;i<3;i++)rect(c,x-10+i*7,y-5,5,3,'#a89984');return true;
  case 'lowPull':case 'highPull':
   rect(c,x-3,y-26,5,24,wood);rect(c,x-4,y-27,13,3,brass);stroke(c,[[x+6,y-25],[x+7,y-8]],ink,2);
   oval(c,x+7,y-7,4,3,brass);oval(c,x+7,y-7,2,1,ink);return true;
  case 'floatBell':
   rect(c,x-11,y-30,4,30,wood);rect(c,x-12,y-31,23,4,copper);stroke(c,[[x+2,y-28],[x+2,y-17]],ink,2);
   c.save();c.translate(x+2,y-14);if(s.ferryTrip)c.rotate(Math.sin((s.clock-s.ferryTrip.since)*19)*.21);
   polygon(c,[[-7,3],[-5,0],[-4,-6],[0,-9],[4,-6],[5,0],[7,3]],brass,ink);rect(c,-7,2,14,3,wood);rect(c,-1,5,3,3,cream);c.restore();return true;
  case 'bookCradle':
   oct(c,x,y-2,38,18,wood,ink);oct(c,x,y-6,41,17,'#b48c73',ink);
   if(s.archive.clasps===3){c.save();c.translate(x,y-12);c.scale(.68,.68);codex(c,0,0,.05,0,3);c.restore();}
   else{for(const d of [-1,1]){rect(c,x+d*11-2,y-11,4,5,'#846e69');}}return true;
  case 'stairRing':
   rect(c,x-8,y-7,17,8,wood);oval(c,x,y-7,8,7,brass);oval(c,x,y-7,5,4,ink);
   if(s.archive.stair)stroke(c,[[x-4,y-5],[x-10,y+1],[x-18,y+2]],'#ba7f76',3);return true;
  default:return false;
 }
}
export function archiveEffects(c,s,quiet){
 for(const e of s.events){
  if(e.type==='archiveHit'){
   const age=s.clock-e.t;if(age<0||age>=.3)continue;
   const x=(e.at.x+.5)*T,y=(e.at.y+e.height)*T,[dx,dy]=DIRECTIONS[e.face];
   c.save();c.globalAlpha=Math.min(1,(.3-age)*8);
   for(const side of [-1,1]){
    const r=quiet?5:3+age*22,xx=x-dx*r+dy*side*r,yy=y-dy*r-dx*side*r;
    if(e.book)polygon(c,[[xx-2,yy],[xx+2,yy-1],[xx+3,yy+2],[xx-1,yy+3]],cream,ink);
    else stroke(c,[[xx,yy],[xx+dx*3-dy*side*2,yy+dy*3+dx*side*2]],'#fff0b3',2);
   }
   stroke(c,[[x-3,y],[x+3,y]],e.book?'#f3b49a':'#fff0b3',2);c.restore();continue;
  }
  if(!['pressFall','cutBinding','bookShut','unspool','runoff','shelfUnroll'].includes(e.type))continue;
  const time=s.clock-e.t,[x,y]=pnt(e.at);
  if(e.type==='runoff'||e.type==='shelfUnroll'||e.type==='unspool'){
   if(time<1.4)for(let i=0;i<5;i++){const f=(time+i*.16)%1;rect(c,x+i*2-4,y+f*14,2,3,e.type==='runoff'?'#b7d5c4':cream);}continue;
  }
  if(e.type==='bookShut'){
   if(time<1.4){const dy=quiet?0:Math.sin(Math.min(1,time/.7)*Math.PI)*12;codex(c,x,y-dy,Math.max(0,1-time*2),0,3);}
   for(let i=0;i<6;i++){if(time>2.4)break;const a=i*2.4;const r=10+time*16;sheet(c,x+Math.cos(a)*r,y-10-Math.sin(a)*r*.4-time*7,i%3,'#e9d8b1');}continue;
  }
  if(time>.69)continue;
  for(let i=0;i<7;i++){
   const a=i*.897,r=5+time*(e.type==='pressFall'?31:22),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.6-Math.sin(time*5)*4;
   rect(c,xx,yy,3,2,i%2?cream:e.type==='cutBinding'?'#c77c78':'#967f78');
  }
 }
}
