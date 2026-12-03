import {banks,bankRim,rect,stroke,polygon,sample} from './worldtree-fieldcraft-art.js?v=openways51';
import {CAVES,inScree,slideCells,slabPosition,onSlab} from './worldtree-cave.js?v=stonepath60';
import {DIRECTIONS,same} from './worldtree-world.js?v=relic23';
import {facingColumn} from './worldtree-facing.js?v=turn11';

const T=32,TAU=Math.PI*2;
const palette={
 gabiaHall:{void:'#423b46',layer:'#574b4e',band:'#705b55',vein:'#846c5c',edge:'#79685e',rock:'#94806d',lip:'#c5ab89',dry:'#b6a080',wash:'#c4aa88',dark:'#77665c',soft:'#a28b71',rill:'#b9a584'},
 basaltRun:{void:'#433b46',layer:'#58474c',band:'#775a55',vein:'#97725e',edge:'#685858',rock:'#92786c',lip:'#c4a184',dry:'#b19780',wash:'#c4a78a',dark:'#705a57',soft:'#aa957f',rill:'#c6af93'},
 hearth:{void:'#43343f',layer:'#573b45',band:'#795052',vein:'#9b6558',edge:'#554850',rock:'#806465',lip:'#af8a79',dry:'#ac8a78',wash:'#bf9c82',dark:'#5d4e52',soft:'#b19175',rill:'#c9a788'}
};
export function cavePiece(c,art,i,x,feet,scale=1){
 const size=Math.round(scale*96);
 c.drawImage(art.cavern,(i%3)*96,Math.floor(i/3)*96,96,96,Math.round(x-scale*48),Math.round(feet-scale*85),size,size);
}
const xy=p=>[(p.x+.5)*T,(p.y+.5)*T];
const floor=(map,x,y)=>map.tiles[y]?.[x]==='.';
function path(c,pts,color,width){
 c.save();c.lineCap='round';c.lineJoin='round';stroke(c,pts.map(([x,y])=>[(x+.5)*T,(y+.5)*T]),color,width);c.restore();
}
function layers(c,id,pal){
 rect(c,0,0,800,544,pal.void);
 // Interlocking sweeps of stone share an edge; the darker seams open into the depth of the wall.
 const basalt=id==='hearth';
 for(let row=-1;row<9;row++){
  const y=row*78,lip=[];
  for(let x=-96;x<=904;x+=24){
   const grain=sample(x+row*29,row+13),height=Math.round(12*Math.sin(x/84+row*1.2))+((grain>>>4)%15);
   lip.push([x,y+height]);
  }
  polygon(c,[...lip,...lip.slice().reverse().map(([x,y])=>[x,y+43+sample(x,row)%12])],pal.layer);
  for(let i=1;i<lip.length-2;i+=2+sample(i,row)%3){
   const [x,y]=lip[i],n=sample(i+7,row+9),wide=27+n%37,drop=15+(n>>>5)%31,tip=x+7+(n>>>13)%19;
   polygon(c,[[x-3,y+4],[x+11,y-3],[x+wide*.6,y-5],[x+wide,y+2],[x+wide-3,y+10],[tip+4,y+drop-4],[tip,y+drop],[x+7,y+drop-9],[x+4,y+13]],pal.band);
   polygon(c,[[tip,y+drop],[tip+5,y+8],[x+wide*.65,y-2],[x+wide,y+2],[x+wide-3,y+9],[tip+5,y+drop-4]],pal.layer);
   if(n%3===0)stroke(c,[[x+4,y+6],[x+11,y+1],[x+wide*.6,y-2],[x+wide*.75,y]],pal.vein,2);
   if(basalt&&n%5===0)stroke(c,[[x+11,y+4],[x+15,y+10],[x+13,y+16],[x+18,y+23]],'#955f55',2);
  }
 }
 if(basalt){
  // Broad pockets of molten rock run along the outside of Ifrit's dry walkways.
  const pools=[
   [[9.1,1.9],[11.4,1.5],[12.7,2.1],[14.4,1.7],[16.6,2.2],[18.8,1.9],[19.8,2.5],[18.1,3],[16.5,2.95],[15.2,3.45],[12.8,3.1],[10.4,3.35],[9.3,2.8]],
   [[2.1,6.2],[3.9,5.6],[4.8,5.9],[6,5.3],[7,5.6],[6.3,6.5],[4.6,7.3],[3.3,7.15],[2.6,7.7],[1.7,7.2]],
   [[11.6,8.1],[13.3,7.7],[15.1,8.3],[14.7,9.5],[13.2,9.9],[12.3,10.8],[11.3,10.3],[10.6,9.1]],
   [[18.8,11],[20.4,10.7],[21.7,11.4],[23.1,11.2],[24.4,11.9],[23.2,12.8],[21.1,12.55],[19.3,13.1],[18.4,12.45]]
  ];
  for(const [i,points] of pools.entries()){
   const edge=points.map(([x,y])=>[(x+.5)*T,(y+.5)*T]),cx=edge.reduce((n,p)=>n+p[0],0)/edge.length,cy=edge.reduce((n,p)=>n+p[1],0)/edge.length;
   polygon(c,edge,'#9c5550','#794749');
   polygon(c,edge.map(([x,y])=>[cx+(x-cx)*.96,cy+(y-cy)*.84]),'#d57447');
   polygon(c,edge.map(([x,y],j)=>[cx+(x-cx)*(.6+(j%3)*.08),cy+(y-cy)*.46]),'#ed9d50');
   for(let j=0;j<4;j++){
    const ox=cx+Math.cos(i+j*1.8)*23,oy=cy+Math.sin(j*2.4)*6;
    stroke(c,[[ox-11,oy+1],[ox-5,oy],[ox,oy+1],[ox+7,oy],[ox+12,oy]],'#f6c16c',2);
   }
   const rx=cx-18+(i%3)*11,ry=cy+5;
   polygon(c,[[rx-15,ry],[rx-9,ry-5],[rx+2,ry-7],[rx+12,ry-4],[rx+15,ry],[rx+3,ry+3],[rx-8,ry+2]],'#79504d','#7a4843');
   stroke(c,[[rx-12,ry],[rx-5,ry+2],[rx+2,ry+2],[rx+10,ry+1]],'#efaa59');
  }
 }
 if(id==='hearth'||id==='basaltRun'){
  const lava=id==='hearth';
  const channels=lava?[[[-1,9],[2,9],[4,7],[5,8],[8,6],[12,8],[13,11],[16,12],[19,10],[23,12],[26,10]],[[12,-1],[10,2],[12,3],[11,4],[13,7],[12,8]]]:
   [[[19,-2],[18,1],[18.5,2.2],[17.6,3.5],[18.2,4.2],[18.5,5]],[[22,8.9],[22.5,9.8],[23.7,9.5],[24.7,10.7],[26,11.2]]];
  for(const flow of channels){
   path(c,flow,lava?'#854f52':'#8a5f56',lava?25:10);path(c,flow,lava?'#c57459':'#c48765',lava?11:3.4);
   path(c,flow,lava?'#edaa69':'#daa674',lava?4:1.2);
   if(lava){
    for(let i=2;i<flow.length;i+=2){
     const [x,y]=flow[i];path(c,[[x,y],[x+.8,y-.7],[x+1.1,y-.5],[x+1.5,y-1.2]],'#b86e57',3);
    }
   }
  }
 }
}
function sand(c,map,pal){
 const id=map.id,plan=CAVES[id],clip=new Path2D();
 for(let row=0;row<plan.rows.length;row++)for(let col=0;col<plan.rows[row].length;col++){
  if(plan.rows[row][col]==='.')clip.rect((plan.origin[0]+col)*T,(plan.origin[1]+row)*T,T,T);
 }
 c.save();c.clip(clip);rect(c,0,0,800,544,pal.soft);
 for(let j=4;j<550;j+=9)for(let i=0;i<813;i+=30){
  const n=sample(i+2,j),x=i+n%17,y=j+(n>>>9)%6;
  if(n%4===0)continue;
  const pts=[[x-6,y+1],[x-1,y],[x+4,y-2],[x+9,y-2]];
  stroke(c,pts,n%3===1?pal.rill:'#a18b75');
  if(n%7===1)rect(c,x+10,y,2,1,'#e0c594');
 }
 c.restore();
 for(let y=plan.origin[1];y<plan.origin[1]+plan.rows.length;y++)for(let x=plan.origin[0];x<plan.origin[0]+plan.rows[0].length;x++){
  if(!inScree(id,{x,y}))continue;
  const px=x*T,py=y*T;
  if(!floor(map,x,y-1)){rect(c,px,py,T,5,pal.edge);rect(c,px,py+1,T,2,pal.rock);stroke(c,[[px+3,py+6],[px+10,py+7],[px+18,py+5]],pal.rill);}
  if(!floor(map,x-1,y)){rect(c,px,py,3,T,pal.rock);rect(c,px,py,1,T,pal.lip);}
  if(!floor(map,x+1,y)){rect(c,px+29,py,3,T,pal.edge);rect(c,px+30,py,1,T,pal.lip);}
  if(!floor(map,x,y+1)){rect(c,px,py+29,T,3,pal.rock);rect(c,px+2,py+30,T-4,1,pal.lip);}
 }
}
const routes={
 gabiaHall:[[[5,14],[5,12],[6,10],[7,9]],[[14,9],[17,9],[19,8],[20,4]]],
 basaltRun:[[[4,14],[4,12],[5,11],[7,11]],[[18,6],[20,6],[21,4],[21,2]],[[8,4],[8,3],[10,3]]],
 hearth:[[[7,15],[7,11],[8,8],[8,6],[12,6],[16,5]],[[16,5],[17,7],[17,10],[17,13]]]
};
const faces={
 gabiaHall:[[0,4.5,6.5,.81],[1,7.9,5.85,.64],[0,16.2,5.45,.76],[1,21.3,3.5,.77],[0,2.25,11.7,.67],[1,13.7,12.1,.79]],
 basaltRun:[[0,6.85,1.9,.65],[1,9.85,4.5,.64],[1,4.8,5.1,.88],[0,13.1,5.35,.86],[1,16.7,11.2,.76],[0,21.9,1.3,.68]],
 hearth:[[8,6.2,5.2,.9],[8,11.4,3.4,.95],[3,15.7,3.1,1.07],[8,19.1,4.8,1],[3,13,9.2,.82],[8,18.7,12.5,.89]]
};
function lintels(c,map,pal){
 for(let y=1;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(!floor(map,x,y)||floor(map,x,y-1))continue;
  const a=x*T,b=y*T,n=sample(x,y),h=13+n%13,crest=b-h;
  polygon(c,[[a-2,b+1],[a-2,crest+8],[a+4,crest],[a+10,crest-4],[a+21,crest-4],[a+30,crest-1],[a+T+2,crest+4],[a+T+2,b+1]],pal.rock);
  polygon(c,[[a+1,b-1],[a+6,crest+6],[a+12,crest+2],[a+22,crest+1],[a+27,crest+4],[a+18,crest+7],[a+14,b-3]],pal.edge);
  stroke(c,[[a,crest+7],[a+6,crest+1],[a+11,crest-2],[a+20,crest-3],[a+27,crest]],pal.lip,2);
  if(n%3!==0)stroke(c,[[a+24,crest+1],[a+24,crest+6],[a+20,crest+12],[a+21,crest+16]],pal.edge);
  const chip=3+n%8;
  polygon(c,[[a+1,b+1],[a+4,b-4],[a+chip,b-6],[a+chip+6,b-4],[a+chip+8,b],[a+chip+2,b+3],[a+3,b+2]],pal.rock,pal.edge);
  stroke(c,[[a+4,b-3],[a+chip,b-5],[a+chip+4,b-4]],pal.lip);
 }
}
export function cavernFloor(c,map,art){
 const id=map.id,pal=palette[id];layers(c,id,pal);
 if(CAVES[id])sand(c,map,pal);
 const dry=(x,y)=>floor(map,x,y)&&!inScree(id,{x,y});
 const shape=banks(c,map,dry,{dark:pal.dark,rock:pal.rock,lip:pal.lip},id==='hearth'?15:9);
 c.save();c.clip(shape.clip);rect(c,0,0,800,544,pal.dry);
 for(const route of routes[id]){path(c,route,pal.wash,51);path(c,route,id==='hearth'?'#c2a287':id==='gabiaHall'?'#cab28e':'#ccb094',30);}
 for(let y=4;y<548;y+=17)for(let x=2;x<813;x+=23){
  const n=sample(x+17,y),a=x+n%13,b=y+(n>>>7)%14;
  if(n%3)continue;
  stroke(c,[[a-6,b+3],[a-1,b+1],[a+3,b+1],[a+7,b-1]],n%2?pal.rill:pal.wash);
  if(n%3===0){polygon(c,[[a-2,b],[a,b-2],[a+4,b-1],[a+5,b+1],[a+2,b+2]],pal.rock);rect(c,a,b-1,3,1,pal.lip);}
 }
 c.restore();bankRim(c,shape,pal.lip);lintels(c,map,pal);
 for(const [i,x,y,k] of faces[id]){
  if(!floor(map,Math.floor(x+.5),Math.floor(y+.8)))cavePiece(c,art,i,(x+.5)*T,(y+.8)*T,k);
 }
 // Little talus fans sit outside the walking surface. Two or three adjacent ledges share one outcrop.
 for(let y=1;y<map.tiles.length-1;y++)for(let x=1;x<map.tiles[y].length-1;x++){
  if(floor(map,x,y))continue;
  const north=floor(map,x,y+1),side=floor(map,x-1,y)||floor(map,x+1,y),n=sample(x+3,y+17);
  if(!north&&!side||n%4!==0)continue;
  const px=(x+.48)*T,py=(y+(north?.79:.73))*T;
  if(id==='hearth'&&n%3===0){cavePiece(c,art,8,px,py,.43+n%7*.025);continue;}
  const w=6+n%8,h=4+(n>>>9)%7;
  polygon(c,[[px-w,py],[px-w+3,py-h],[px-3,py-h-3],[px+4,py-h-2],[px+w,py-3],[px+w-2,py+2],[px+1,py+4]],pal.rock,pal.edge);
  stroke(c,[[px-w+3,py-h+1],[px-2,py-h-2],[px+3,py-h-1]],pal.lip);
 }
 if(CAVES[id]){
  const marks=id==='gabiaHall'?[[7,9,1],[14,9,-1]]:[[7,11,1],[18,6,-1],[8,4,0]];
  for(const [cx,cy,side] of marks){
   const x=(cx+.5)*T+side*12,y=(cy+.5)*T+(side?0:12);
   for(const d of [-9,9]){
    const a=x+(side?0:d),b=y+(side?d:0);
    polygon(c,[[a-4,b+2],[a-2,b-3],[a+3,b-4],[a+5,b],[a+3,b+3]],'#d7c09a','#9a8572');
    stroke(c,[[a-2,b-1],[a,b-3],[a+2,b-3]],'#ead3aa');
   }
  }
 }
}
function tread(c,p,seed,hot){
 const [x,y]=xy(p),r=seed%5-2;
 polygon(c,[[x-15,y+4],[x-13,y-5],[x-4,y-10],[x+7,y-9+r],[x+14,y-4],[x+16,y+3],[x+8,y+8],[x-5,y+10],[x-12,y+8]],hot?'#b5a18a':'#c1af90','#958574');
 stroke(c,[[x-13,y],[x-9,y-5],[x-2,y-7],[x+6,y-7+r]],hot?'#d2b79b':'#dcc7a2',2);
 stroke(c,[[x+2,y+4],[x+6,y+2],[x+9,y+2]],'#a4937f');
}
function sandTrace(c,cells,face,clock,quiet,lit){
 const [dx,dy]=DIRECTIONS[face],light=lit?'#ffe1a4':'#d9c19d',shadow=lit?'#b89a70':'#a48b73';
 const ripple=quiet?0:(clock*1.15)%1;
 for(const [i,p] of cells.entries()){
  const last=i===cells.length-1,[x,y]=xy(p);
  const along=last?9:quiet?0:(ripple-.5)*10,px=x+dx*along,py=y+dy*along;
  for(const side of [-1,1]){
   const width=last?7:3,xx=px+dy*side*width,yy=py-dx*side*width;
   stroke(c,[[xx-dx*3,yy-dy*3],[xx+dy*side*2,yy-dx*side*2],[xx+dx*2,yy+dy*2]],shadow,2);
   rect(c,xx,yy-1,last?3:2,1,light);
  }
  if(last)stroke(c,[[px+dy*5,py-dx*5],[px+dx*2,py+dy*2],[px-dy*5,py+dx*5]],light,2);
 }
}
export function cavernUnder(c,s,art,quiet,guide){
 const plan=CAVES[s.scene];if(!plan)return;
 const state=s.earth[s.scene],pos=slabPosition(s),trip=s.glide;
 for(const k of state.trail)tread(c,{x:k%25,y:Math.floor(k/25)},k,s.scene==='basaltRun');
 if(trip){
  const distance=Math.abs(pos.x-trip.from.x)+Math.abs(pos.y-trip.from.y);
  for(let i=0;i<Math.floor(distance);i++){const p=trip.cells[i];tread(c,p,p.y*25+p.x,s.scene==='basaltRun');}
  const [dx,dy]=[Math.sign(trip.to.x-trip.from.x),Math.sign(trip.to.y-trip.from.y)];
  for(let i=0;i<(quiet?3:8);i++){
   const t=(s.clock*2.4+i/8)%1,w=(i%2?1:-1)*(3+t*5),x=(pos.x+.5)*T-dx*(9+t*13)+dy*w,y=(pos.y+.65)*T-dy*(10+t*15)+dx*w;
   rect(c,x,y-t*(quiet?2:6),Math.max(1,3-t*2),2,i%2?'#e0c39e':'#aa927c');
  }
 }
 const [x,y]=xy(pos),rest=s.events.findLast(e=>e.type==='stoneRest'),age=rest?s.clock-rest.t:1;
 const bump=age<.28?Math.sin(age/.28*Math.PI*2)*(1-age/.28)*2:0;
 cavePiece(c,art,5,x,y+9+bump,.49);
 if(onSlab(s)&&!trip){
  const lit=guide&&same(guide.from,pos),face=lit?guide.face:s.face,cells=lit?guide.cells:slideCells(s.scene,pos,face);
  if(cells.length){
   sandTrace(c,cells,face,s.clock,quiet,lit);
   const [dx,dy]=DIRECTIONS[face];lineArrow(c,x+dx*15,y+dy*8+4,dx,dy);
  }
 }
}
function lineArrow(c,x,y,dx,dy){
 stroke(c,[[x-dx*3-dy*3,y-dy*3+dx*3],[x,y],[x-dx*3+dy*3,y-dy*3-dx*3]],'#9c755b',2);
 stroke(c,[[x-dx*2-dy*2,y-dy*2+dx*2-1],[x,y-1],[x-dx*2+dy*2,y-dy*2-dx*2-1]],'#eed49c');
}
export function cavernDoor(c,s,art,door,locked){
 if(!CAVES[s.scene]&&s.scene!=='hearth')return false;
 const [x,y]=xy(door),hot=door.to==='hearth'||s.scene==='hearth'&&door.to==='basaltRun';
 if(door.face==='down'){
  const p=palette[s.scene];
  polygon(c,[[x-21,y-13],[x+19,y-13],[x+23,y+5],[x+16,y+16],[x-18,y+16],[x-23,y+9]],p.dark,p.edge);
  polygon(c,[[x-16,y-10],[x+15,y-10],[x+17,y+5],[x+12,y+14],[x-13,y+14],[x-17,y+7]],p.void);
  for(let i=0;i<4;i++){
   const w=16-i,yy=y-11+i*5;
   rect(c,x-w,yy,w*2,4,i<2?p.rock:p.dark);rect(c,x-w,yy,w*2,1,i<2?p.lip:p.rock);
  }
  for(const d of [-1,1])stroke(c,[[x+d*19,y-13],[x+d*21,y+4],[x+d*16,y+13]],p.lip,2);
  if(locked){
   for(const d of [-8,0,8])rect(c,x+d,y-11,3,23,p.edge);
   stroke(c,[[x-17,y-2],[x+16,y-2]],p.lip,3);rect(c,x-2,y-4,5,6,'#d9af74');
  }else if(hot)stroke(c,[[x-7,y+11],[x-3,y+12],[x+3,y+11],[x+8,y+12]],'#d69169',2);
  return true;
 }
 cavePiece(c,art,hot?7:6,x,y+13,hot?.73:.68);
 if(locked){stroke(c,[[x-11,y-5],[x-5,y-6],[x+1,y-4],[x+10,y-6]],'#a99d89',5);stroke(c,[[x-9,y-6],[x-5,y-7],[x,y-6]],'#d4bd9c');}
 return true;
}
export function cavernProp(c,s,art,o,x,y,face){
 if(o.kind==='gabia'){
  const clock=s.clock%4.9,pose=clock>4.69?1:clock>2.07&&clock<2.85?2:0,size=47;
  c.drawImage(art.spirits,facingColumn[face]*64,(6+pose)*64,64,64,Math.round(x-size/2),Math.round(y-size*58/64),size,size);return true;
 }
 if(o.kind==='earthSpring'){
  cavePiece(c,art,4,x,y,.68);const t=(s.clock*.98)%1;
  c.save();c.globalAlpha=.78*(1-t);c.strokeStyle='#cfdbc0';c.lineWidth=1;c.beginPath();c.ellipse(x+3,y-7,t*7+1,t*2+.5,0,0,TAU);c.stroke();c.restore();return true;
 }
 return false;
}
