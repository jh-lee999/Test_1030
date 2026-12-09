import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {banks,polygon,stroke,rect,sample,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {freightLift} from './worldtree-mine.js?v=landing249b';
import {hopperFrame} from './worldtree-freight-geometry.js?v=landing249b';
import {BOW_TRIAL} from './worldtree-secret-fields.js?v=utility204';

const T=32,ink='#4b5154',iron='#778782',brass='#c4a274';
const plates=['lift','gate','hopper','ore','bucket','brake','gauge','lamp','brace','desk','plate'];
export function foundryPiece(c,art,key,x,foot,scale){
 const i=plates.indexOf(key),size=Math.round(96*scale);
 drawWorldObject(c,art.foundry,(i%4)*96,(i>>2)*96,96,96,Math.round(x-48*scale),Math.round(foot-85*scale),size,size);
}
const local=(map,x,y)=>map.tiles[y]?.[x]==='.';
const path=(points)=>points.map(([u,v])=>[(u+.5)*T,(v+.5)*T]);
const paths={
 serviceHall:[[[3,12],[6,12],[7,10],[12,10],[17,10],[18,8],[20,7],[21,6]],[[12,10],[12,7]]],
 entry:[[[12,15],[12,12],[12,10],[12,6],[12,2]],[[12,12],[16,12],[19.5,12],[21,11],[21,8]],[[4,9],[8,9],[11,9]]],
 cache:[[[3,12],[7,12],[10,11],[15,11],[19,11],[20,9],[21,7]],[[5,11],[5,10]]],
 gallery:[[[3,8],[5,8],[9,8]],[[13,8],[15,8],[18,8],[20,6],[20,4]]]
};
const equipment={
 serviceHall:[['lamp',6,10,.6],['brace',6,5,.66],['brace',18,5,.66],['lamp',18,9,.6]],
 entry:[['desk',9.0,11.0,.80],['brace',8.2,7.4,.80],['lamp',9.7,6.6,.82],['lamp',15.6,10.25,.78],['brace',13.8,9.9,.79],['gauge',13.12,6.55,.79],['lamp',19.3,7.6,.69]],
 cache:[['lamp',5.75,9.5,.68],['brace',6.7,3.7,.95],['lamp',8.2,3.7,.9],['brace',11.8,2.55,.96],['desk',20.3,4.8,.8],['lamp',19.2,5.5,.84]],
 gallery:[['desk',5.4,5.6,.76],['lamp',7.7,5.6,.83],['brace',13.2,5.4,.8],['lamp',18.45,3.4,.91]]
};
export function rockBed(c,id){
 const cache=id==='cache',deep=id==='gallery',base=deep?'#44565c':cache?'#48575a':'#4e5859';
 rect(c,0,0,800,544,base);
 for(let j=-1;j<13;j++)for(let i=-1;i<15;i++){
  const n=sample(i+3,j+10),x=i*63+(j%2)*27+n%18,y=j*46+(n>>>7)%17,w=27+(n>>>15)%38,h=9+(n>>>20)%16;
  const edge=[[x-w,y+5],[x-w+9,y-h+4],[x-7,y-h-3],[x+8,y-h+1],[x+w-4,y-1],[x+w,y+6],[x+13,y+13],[x-7,y+10],[x-21,y+13]];
  polygon(c,edge,n%4===0?'#596461':deep?'#425157':'#495557');
  stroke(c,[[x-w+5,y+1],[x-w+13,y-h+5],[x-9,y-h],[x+5,y-h+2]],n%4===0?'#6c7269':'#586461',2);
  if(n%9===0){
   stroke(c,[[x-13,y+5],[x-4,y+1],[x+1,y+2],[x+10,y-2]],'#7b7868',2);
   rect(c,x+5,y-1,4,2,'#a28a71');rect(c,x-12,y+3,3,2,'#878c79');
  }
 }
}
function wear(c,points,width,tone){
 c.save();c.lineJoin='round';c.lineCap='round';stroke(c,path(points),tone,width);c.restore();
}
function gangway(c,left,top,width,height){
 rect(c,left,top,width,height,'#87958a');rect(c,left,top,width,3,'#677c76');rect(c,left,top+3,width,2,'#b6b9a0');
 rect(c,left,top+height-4,width,4,'#687a72');rect(c,left,top+height-4,width,1,'#bfc0a2');
 // Plates are long in the direction that ore is hauled. Repairs interrupt their regular seams.
 for(let y=top+8,j=0;y<top+height-5;y+=16,j++){
  const offset=(j%2)*31;
  stroke(c,[[left,y],[left+width,y]],'#879187');
  for(let x=left+14+offset;x<left+width-5;x+=72){
   rect(c,x,y-4,1,13,'#73837b');rect(c,x+3,y-2,2,2,'#697e75');rect(c,x+3,y-2,1,1,'#c2c3a3');
   if((x+j)%3===0)stroke(c,[[x+11,y+2],[x+16,y],[x+23,y]],'#a6ae98');
  }
 }
}
function retaining(c,map){
 for(let y=1;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(!local(map,x,y)||local(map,x,y-1))continue;
  const px=x*T,py=y*T;
  // Cut stone behind the path, with brick and braced repairs on alternate shelves.
  polygon(c,[[px,py+1],[px,py-14],[px+5,py-19],[px+20,py-21],[px+31,py-17],[px+32,py+1]],'#69716d');
  stroke(c,[[px,py-14],[px+5,py-18],[px+17,py-19],[px+27,py-16],[px+31,py-16]],'#939384',2);
  const k=sample(x,y);
  stroke(c,[[px+1,py-6],[px+8,py-8],[px+16,py-7],[px+24,py-11],[px+31,py-11]],'#7f8175',2);
  stroke(c,[[px+9,py-16],[px+13,py-12],[px+11,py-8]],'#586663');
  if(k%3===0){
   rect(c,px+4,py-20,6,21,'#715f5d');rect(c,px+5,py-19,2,18,'#af7c6c');rect(c,px+3,py-20,8,3,'#bd9276');rect(c,px+6,py-7,2,2,'#ccaa83');
  }
 }
}
function lanternPools(c,map,land){
 c.save();c.clip(land.clip);
 for(const [key,col,row] of equipment[map.id]??[]){
  if(key!=='lamp')continue;const x=(col+.5)*T+7,y=(row+.8)*T+15;
  for(const [r,h,col] of [[51,30,'#efd39518'],[35,19,'#f3cc8521'],[19,10,'#ffe2a322']]){
   polygon(c,[[x-r,y+1],[x-r+7,y-h/2],[x-r/2,y-h],[x+4,y-h-1],[x+r*.7,y-h*.63],[x+r,y-1],[x+r*.84,y+h*.55],[x+r*.24,y+h],[x-r*.56,y+h*.72]],col);
  }
 }
 c.restore();
}
export function foundryGround(c,map,art){
 const id=map.id;rockBed(c,id);
 const land=banks(c,map,(x,y)=>local(map,x,y),{dark:'#404d51',rock:'#697269',lip:'#a6a18a'},11);
 c.save();c.clip(land.clip);
 rect(c,0,0,800,544,id==='cache'?'#a09e87':id==='gallery'?'#ab9f86':'#b3a58b');
 for(const pts of paths[id]??[]){
  wear(c,pts,76,id==='cache'?'#9e9e88':'#b5a78c');
  wear(c,pts,50,id==='gallery'?'#b8ab90':'#bcad91');
  wear(c,pts,29,id==='gallery'?'#bbaf94':'#c1b295');
 }
 // A compacted earthen floor bleeds between the repairs. Break up the large areas in clusters.
 for(let y=5;y<545;y+=15)for(let x=5;x<800;x+=23){
  const k=sample(x,y);if(k%4>1)continue;
  const a=x+k%17,b=y+(k>>>7)%11;
  stroke(c,[[a-4,b+1],[a-2,b],[a+1,b],[a+4,b-1]],k%5===0?'#9d947f':'#b4a68b');
  if(k%7===0){rect(c,a+7,b+2,3,1,'#d3c09e');rect(c,a-7,b+1,2,1,'#a69a83');}
 }
 if(id==='cache'){gangway(c,88,324,541,50);gangway(c,600,187,37,170);}
 if(id==='gallery'){gangway(c,104,254,238,41);gangway(c,403,254,172,41);}
 if(id==='entry'){
  gangway(c,382,110,36,212);
  for(let y=164;y<306;y+=24)for(const x of [385,412])rect(c,x,y,3,7,'#c4ae80');
 }
 // Worn paving survives in patches around the old machinery. The path winds through it.
 const remnants={entry:[[357,392],[424,371],[520,404],[659,359],[185,294],[397,94]],
  cache:[[254,398],[439,385],[621,304],[582,400]],gallery:[[179,315],[210,224],[496,312],[582,284],[630,219]],serviceHall:[[226,342],[347,315],[455,199]]};
 for(const [cx,cy] of remnants[id]??[]){
  for(const [ox,oy,w] of [[-18,-1,20],[6,-3,18],[-5,9,18],[-19,15,13]]){
   const x=cx+ox,y=cy+oy;
   polygon(c,[[x-2,y+1],[x+2,y-4],[x+w-3,y-5],[x+w+2,y-1],[x+w-1,y+4],[x+3,y+6]],'#aaa28b');
   stroke(c,[[x,y],[x+3,y-3],[x+w-5,y-4]],'#d2c2a2');
   stroke(c,[[x+4,y+5],[x+w-3,y+3],[x+w,y+1]],'#9a9682');
  }
 }
 c.restore();retaining(c,map);lanternPools(c,map,land);
 for(const [key,x,y,scale] of equipment[id]??[]){
  const col=Math.floor(x+.5),row=Math.floor(y+.8);
  if(!local(map,col,row))foundryPiece(c,art,key,(x+.5)*T,(y+.8)*T,scale);
 }
}
export function shaftWater(c,map,pit){
 const cache=map.id==='cache',clip=new Path2D();
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(local(map,x,y)&&pit(map.id,{x,y}))clip.rect(x*T,y*T,T,T);
 }
 c.save();c.clip(clip);rect(c,0,0,800,544,cache?'#485459':'#4c686e');
 if(cache){
  // The ore lines are a storey below the working catwalk.
  for(let x=211;x<655;x+=78){
   polygon(c,[[x,240],[x+5,238],[x+40,151],[x+34,145]],'#5d6462');
   rect(c,x,96,5,210,'#525b5e');rect(c,x+1,98,2,194,'#686963');
  }
  for(let y=102;y<312;y+=53){
   stroke(c,[[211,y+6],[276,y+6],[285,y],[621,y]],'#3f4e52',5);
   stroke(c,[[211,y+4],[276,y+4],[285,y-2],[621,y-2]],'#777768',2);
  }
 }else{
  for(let y=155;y<371;y+=11)for(let x=283;x<473;x+=31){
   const k=sample(x,y);if(k%3)continue;const u=x+k%21,v=y+(k>>>9)%9;
   stroke(c,[[u-5,v+1],[u,v],[u+7,v],[u+10,v-1]],k%4===0?'#83a09a':'#617f80');
  }
  stroke(c,[[356,181],[353,212],[365,241],[365,299],[378,318],[382,358]],'#40595e',7);
  stroke(c,[[355,181],[352,212],[364,241],[364,299],[377,318],[381,358]],'#738682',3);
 }
 c.restore();
 for(let y=1;y<map.tiles.length;y++)for(let x=1;x<map.tiles[y].length;x++){
  if(!local(map,x,y)||!pit(map.id,{x,y}))continue;const a=x*T,b=y*T;
  if(!local(map,x,y-1)||!pit(map.id,{x,y:y-1})){
   rect(c,a,b,T,8,'#626d68');rect(c,a,b,T,2,'#a39e86');rect(c,a,b+6,T,2,'#485959');
  }
  if(!local(map,x-1,y)||!pit(map.id,{x:x-1,y})){rect(c,a,b,4,T,'#63756f');rect(c,a,b,1,T,'#b2ad8e');}
  if(!local(map,x+1,y)||!pit(map.id,{x:x+1,y})){rect(c,a+29,b,3,T,'#8a9483');rect(c,a+30,b,1,T,'#c1b497');}
  if(!local(map,x,y+1)||!pit(map.id,{x,y:y+1})){rect(c,a,b+29,T,3,'#c4b491');rect(c,a,b+31,T,1,'#768478');}
 }
}
const underground=new Set(['entry','gallery','cache']);
export function foundryDoor(c,s,art,door,locked){
 if(!door.freight&&!underground.has(s.scene))return false;
 const x=(door.x+.5)*T,y=(door.y+.5)*T;
 if(!door.freight){
  const daylight=door.to==='works';
  if(door.face==='left'||door.face==='right'){
   sideDoor(c,x,y,door.face,locked,{floor:'#8e998a',stone:'#9b7771',edge:'#555d5e',light:'#c5b895',shade:'#404e51'});
   return true;
  }
  c.save();c.translate(x,y);
  for(const d of [-1,1]){
   const xx=d*16,yy=0;
   rect(c,xx-3,yy-16,7,27,'#765e5d');rect(c,xx-2,yy-16,2,24,'#bc8576');
   rect(c,xx-4,yy+8,9,4,'#8e998a');rect(c,xx-3,yy+8,7,1,'#c3bb9b');
  }
  const center=daylight&&!locked?'#b2ab85':'#52625f';
  rect(c,-13,-15,26,25,center);
  if(door.trace){
   // The winch underlay owns the moving shutter. A second set of fixed
   // bars here remained visible after its green lamp and physical opening.
   rect(c,-12,6,24,4,'#8e998a');rect(c,-12,6,24,1,'#c5b895');
  }else{
   for(let i=0;i<5;i++){
    const yy=-11+i*4;
    rect(c,-13,yy,26,2,daylight&&!locked?['#d6c49a','#c5b693','#baa98b','#ad9e81','#9b9481'][i]:'#8a9789');
    rect(c,-12,yy+2,24,1,'#747f74');
   }
  }
  rect(c,-20,-21,40,6,'#866761');rect(c,-19,-21,38,2,'#c79780');
  for(const dx of [-15,-7,5,13])stroke(c,[[dx,-18],[dx+3,-15]],'#b68570',2);
  if(locked&&!door.trace){
   stroke(c,[[-13,-3],[0,0],[13,-3]],'#685d58',3);
   rect(c,-2,-3,5,5,'#c4a270');
  }
  c.restore();return true;
 }
 foundryPiece(c,art,'lift',x,y+11,.76);
 const lift=freightLift(s);
 if(lift<1){
  c.save();c.beginPath();c.rect(x-22,y-19,44,24);c.clip();
  foundryPiece(c,art,'gate',x,y+11-Math.round(26*lift),.76);c.restore();
 }
 const tone=locked?'#ad8472':'#a3c4a8';
 rect(c,x-25,y-18,4,4,tone);rect(c,x-24,y-18,2,1,locked?'#d2ab87':'#e2edbb');
 return true;
}
export function hopperLoad(c,s,art){
 const frame=hopperFrame(),x=frame.cx,y=frame.cy,t=s.cart?.phase==='loading'?Math.min(1,(s.clock-s.cart.since)/.76):0;
 foundryPiece(c,art,'hopper',frame.x,frame.foot,frame.scale);
 if(t){
  for(let i=0;i<5;i++){
   const f=Math.max(0,(t-i*.11)/.46);if(f<=0||f>1)continue;
   const xx=x+((i%3)-1)*3,yy=y-19+f*f*20;
   polygon(c,[[xx-2,yy],[xx,yy-3],[xx+3,yy-1],[xx+2,yy+2]],'#d7b78a','#887a66');
  }
 }
}
export function pressureGate(c,s,art,gate,fraction,latched,open){
 const x=(gate.p.x+.5)*T,y=(gate.p.y+.5)*T,px=(gate.plate.x+.5)*T,py=(gate.plate.y+.5)*T;
 const exposed=s.flashUntil>s.clock;
 const trial=gate.id==='secretBow',cornerY=(BOW_TRIAL.corner.y+.5)*T;
 const pipe=trial?[[px+11,py+3],[px+19,py+3],[px+19,cornerY+12],[x+19,cornerY+12],[x+19,y-4]]:[[px+11,py+3],[px+17,py+3],[px+19,py+1],[px+19,y+9],[x+23,y+5],[x+23,y-4]];
 stroke(c,pipe,'#66756d',4);stroke(c,pipe,trial?latched?'#bed3a3':fraction>0?'#efd49b':'#93866e':exposed?'#ebc995':'#c2ab84',2);
 if(!trial)for(let v=py-15;v>y+12;v-=26){rect(c,px+16,v,6,3,'#837d68');rect(c,px+17,v,3,1,'#e0be8e');}
 if(trial)for(const p of [BOW_TRIAL.launch,BOW_TRIAL.corner,BOW_TRIAL.bank]){
  const lx=(p.x+.5)*T+18,ly=(p.y+.5)*T+4;
  rect(c,lx-4,ly-10,8,21,ink);rect(c,lx-3,ly-9,6,19,'#b19c7e');
  for(let i=0;i<3;i++)rect(c,lx-2,ly-7+i*6,4,3,fraction>(i+.25)/3?latched?'#b6d4ad':'#ffe0a1':'#776e66');
 }
 const down=(!s.motion&&s.p.x===gate.plate.x&&s.p.y===gate.plate.y)||latched;
 foundryPiece(c,art,'plate',px,py+11+(down?2:0),.53);
 for(const dx of [-17,16]){
  rect(c,x+dx-2,y-13,5,26,'#655c5d');rect(c,x+dx-1,y-12,2,24,'#b3796d');
  rect(c,x+dx-3,y+7,7,5,'#8a9181');rect(c,x+dx-3,y+7,7,1,'#d0b992');
 }
 // Twin shutters retract into the jambs; their teeth meet at Butter's actual blocked cell.
 for(const side of [-1,1]){
  const reach=open?1+Math.round((1-fraction)*2):15,origin=x+side*15,tip=origin-side*reach;
  polygon(c,[[origin,y-11],[tip,y-11],[tip-side*2,y-7],[tip,y-4],[tip-side*2,y],[tip,y+5],[origin,y+5]],'#778b85',ink);
  stroke(c,[[origin,y-10],[tip,y-10]],'#bfc3a8',2);
  if(reach>6)stroke(c,[[origin-side*3,y-2],[tip+side*2,y-5]],'#97a499',2);
 }
 // Three indicator glasses are on the housing, with an analogue gauge on the next shelf.
 rect(c,x-14,y-18,28,5,ink);rect(c,x-13,y-18,26,1,'#c49c7d');
 for(let i=0;i<3;i++)rect(c,x-10+i*8,y-16,4,2,fraction>(i+.25)/3?latched?'#b6d4ad':'#ffe0a1':'#84766b');
 if(!trial){
  const gx=13.62*T,gy=7.35*T,ax=gx+.5,ay=gy-35,angle=-2.72+2.37*fraction;
  stroke(c,[[ax,ay],[ax+Math.cos(angle)*8,ay+Math.sin(angle)*8]],'#a65f57',2);rect(c,ax-1,ay-1,3,3,brass);
 }
}
