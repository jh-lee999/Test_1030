import {WINCH,YARD,SPAN} from './worldtree-journey-world.js?v=relic23';
import {pit,grate,cartPosition,BRIDGE_TIME,PIN_FALL} from './worldtree-mine.js?v=relic23';

const T=32,TAU=2*Math.PI;
const ink='#34343e',iron='#51545d',edge='#a9a198',copper='#bc8258',gold='#f1c880',mint='#a9d6b4';
const xy=p=>[(p.x+.5)*T,(p.y+.5)*T];
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function stroke(c,pts,color,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function disk(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function wheel(c,x,y,r,angle){
 disk(c,x,y+2,r+1,ink);disk(c,x,y,r,copper);disk(c,x,y,r-2,iron);
 for(let i=0;i<4;i++){const t=angle+i*Math.PI/2;stroke(c,[[x,y],[x+(r-2)*Math.cos(t),y+(r-2)*Math.sin(t)]],edge,2);}
 disk(c,x,y,2,gold);
}
function lamp(c,x,y,lit){
 box(c,x-4,y-4,8,8,ink);box(c,x-2,y-3,4,5,lit?mint:copper);box(c,x-1,y-2,2,2,lit?'#eef9ce':gold);
}
function trestle(c,x,y,room){
 const deep=room==='gallery';
 box(c,x,y,T,T,deep?'#294047':'#383e40');
 box(c,x,y,T,3,deep?'#23383e':'#293237');
 if(deep){
  if((x/T+y/T)%3===0){box(c,x+7,y+18,11,1,'#3e5b5c');box(c,x+11,y+20,8,1,'#334e53');}
 }else{
  for(let i=0;i<3;i++)box(c,x+(i*11+Math.floor(y/T)*5)%29,y+12+i*7,3,1,'#515253');
 }
}
function masonry(c,map){
 const isFloor=(x,y)=>map.tiles[y]?.[x]==='.';
 const earth='#343e40',dark='#2e3539';
 c.fillStyle=earth;c.fillRect(0,0,map.tiles[0].length*T,map.tiles.length*T);
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  const px=x*T,py=y*T,k=(x*7+y*13)%11;
  if(!isFloor(x,y)){
   // Cut rock courses sit above the retaining wall and recede into the dark.
   if(k===2||k===5){const l=px+5+k;stroke(c,[[l,py+17],[l+5,py+15],[l+12,py+15]],'#3b4545');}
   continue;
  }
  const steel=map.id==='cache'&&y>=10||map.id==='gallery'&&y===SPAN.lane;
  const stone=['#aaa28a','#aea68e','#a9a28c','#a69f88'];
  const metal=['#8a968a','#8c988b','#8a958a','#909b8e'];
  box(c,px,py,T,T,(steel?metal:stone)[(x+2*y+(x>>1))%4]);
  if(steel){
   box(c,px,py+30,T,2,'#6d7870');box(c,px,py,T,1,'#a3aea0');
   if((x+y)%2===0){box(c,px+1,py,1,31,'#707b71');box(c,px+3,py+3,2,2,'#70796f');box(c,px+4,py+3,1,1,'#c3be9d');}
  }else{
   box(c,px,py+31,T,1,'#928c78');const seam=px+(y%2)*16;box(c,seam,py,1,32,'#9a937e');
   if(k<3){stroke(c,[[px+4+k,py+18],[px+9,py+17],[px+12,py+17]],'#b9b097');}
  }
  if(!isFloor(x,y-1)){
   box(c,px,py-16,T,16,'#605a54');box(c,px,py-16,T,4,'#938371');
   box(c,px,py-11,T,2,'#766b5d');box(c,px,py-8,T,1,'#464748');box(c,px+((x%2)*11)+4,py-6,2,6,'#524f49');
   box(c,px,py,T,4,'#65675b');box(c,px,py+4,T,2,'#8c907b');
   if(x%4===1){box(c,px+8,py-18,6,20,'#584e48');box(c,px+9,py-16,3,16,'#ac8968');box(c,px+10,py-14,1,2,gold);}
  }
  if(!isFloor(x-1,y)){box(c,px-4,py,4,T,'#655e54');box(c,px,py,2,T,'#c1b296');}
  if(!isFloor(x+1,y)){box(c,px+30,py,2,T,'#726a5c');box(c,px+32,py,3,T,dark);}
  if(!isFloor(x,y+1)){box(c,px,py+29,T,3,'#c6b69a');box(c,px,py+32,T,5,'#6b6256');box(c,px,py+37,T,3,'#414749');}
 }
}
function rail(c,path){
 const pts=path.map(([x,y])=>[(x+.5)*T,(y+.5)*T]);
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],d=Math.hypot(xx-x,yy-y),dx=(xx-x)/d,dy=(yy-y)/d;
  for(let n=0;n<d;n+=9){
   const a=x+dx*n,b=y+dy*n;stroke(c,[[a-dy*8,b+dx*8],[a+dy*8,b-dx*8]],'#604f50',4);
   stroke(c,[[a-dy*7,b+dx*7-1],[a+dy*7,b-dx*7-1]],'#967459',1);
  }
  for(const side of [-1,1]){
   const ax=-dy*5*side,ay=dx*5*side;
   stroke(c,[[x+ax,y+ay],[xx+ax,yy+ay]],ink,4);
   stroke(c,[[x+ax,y+ay-1],[xx+ax,yy+ay-1]],edge,2);
  }
 }
}
function grid(c,p){
 const [x,y]=xy(p);box(c,x-15,y-16,30,32,iron);
 box(c,x-13,y-13,26,26,'#30343d');
 for(let i=-11;i<=11;i+=5){box(c,x+i,y-12,2,25,'#a5a19b');box(c,x+i+2,y-12,1,25,'#575760');}
 box(c,x-15,y-12,30,3,'#837a75');box(c,x-15,y+9,30,3,edge);
}
export function mineFloor(c,map){
 if(map.region!=='dig')return;
 masonry(c,map);
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(map.tiles[y][x]!=='.')continue;
  if(pit(map.id,{x,y})){
   trestle(c,x*T,y*T,map.id);
   if(!pit(map.id,{x,y:y-1})){box(c,x*T,y*T,T,5,'#494c49');box(c,x*T,y*T+5,T,3,'#596059');}
   if(!pit(map.id,{x:x-1,y})){box(c,x*T,y*T,3,T,'#535d54');box(c,x*T+3,y*T,2,T,'#313f40');}
  }
  if(grate(map.id,{x,y}))grid(c,{x,y});
 }
 if(map.id==='cache'){
  rail(c,YARD.siding);rail(c,YARD.receiving);rail(c,YARD.stem);
  const [x,y]=YARD.siding.at(-1).map(n=>(n+.5)*T);
  box(c,x+4,y-11,6,23,ink);box(c,x+3,y-10,4,21,copper);
  for(let i=-8;i<10;i+=6)box(c,x+3,y+i,4,2,gold);
  stroke(c,[[x+10,y-16],[x+17,y-9]],'#cea07a',2);stroke(c,[[x+17,y-16],[x+10,y-9]],'#cea07a',2);
  const [dx,dy]=xy(YARD.dock);stroke(c,[[dx+21,dy-12],[dx+21,dy-6],[dx+30,dy-6],[dx+30,dy-12]],'#e3c48f',2);
 }else if(map.id==='gallery'){
  for(const [col,dir] of [[SPAN.left,1],[SPAN.right,-1]]){
   const x=(col+.5)*T+dir*11,y=(SPAN.lane+.5)*T;
   box(c,x-3,y-14,6,28,iron);for(const d of [-9,8]){box(c,x-4,y+d-2,8,4,copper);box(c,x-2,y+d-2,4,2,gold);}
   for(const n of [8,15])stroke(c,[[x-dir*(n+3),y-4],[x-dir*n,y],[x-dir*(n+3),y+4]],'#e5c48b',2);
  }
 }
}
function winch(c,s){
 const [px,py]=xy(WINCH.pin),[gx,gy]=xy(WINCH.drum),t=s.pinAt===null?(s.rig.open?1:0):Math.min(1,(s.clock-s.pinAt)/PIN_FALL);
 const cable=s.rig.exposed?'#e9b786':'#a58b77';
 stroke(c,[[gx,gy-5],[gx,py-13],[px,py-13],[(21+.5)*T,py-13],[(21+.5)*T,8.55*T]],ink,4);
 stroke(c,[[gx,gy-5],[gx,py-13],[px,py-13],[(21+.5)*T,py-13],[(21+.5)*T,8.55*T]],cable,2);
 for(const [x,y] of [[gx,py-13],[(21+.5)*T,py-13]])wheel(c,x,y,5,t*2);
 const lift=t*t*19;
 box(c,px-10,py-13,20,28,'#3f434c');box(c,px-8,py-12,3,26,'#807c79');
 box(c,px-6,py-12+lift,13,9,ink);box(c,px-5,py-12+lift,11,6,'#928c88');box(c,px-4,py-11+lift,8,1,'#c5b7a0');
 if(!s.rig.open&&s.pinAt===null){
  box(c,px-10,py+1,20,3,s.rig.exposed?gold:iron);
  disk(c,px,py+2,5,s.rig.exposed?'#bd6961':'#665b5e');disk(c,px,py+2,2,s.rig.exposed?'#ffe4a4':'#8c7870');
 }
 const [sx,sy]=[(21+.5)*T,(8+.5)*T];
 for(const side of [-15,13])box(c,sx+side,sy-16,3,32,ink);
 for(let i=0;i<5;i++){const y=sy-12+i*5-Math.round(t*24);if(y<sy-13)continue;box(c,sx-12,y,24,4,'#667079');box(c,sx-12,y,23,1,edge);}
 lamp(c,sx+18,sy-12,!!s.rig.open);
}
function rack(c,s,drawRelic){
 const [fx,fy]=YARD.stem.at(-1).map(n=>(n+.5)*T),sign=s.rig.track==='receiving'?1:-1;
 stroke(c,[[fx-12,fy],[fx,fy],[fx+15,fy+sign*15]],'#51413d',5);
 stroke(c,[[fx-12,fy],[fx,fy],[fx+15,fy+sign*15]],gold,3);
 const [lx,ly]=xy(YARD.lever);
 stroke(c,[[lx,ly-10],[lx-8,ly-18],[lx-8,fy+10],[fx,fy]],'#775e55',2);
 const [bx,by]=xy(YARD.brake);
 box(c,bx-12,by+8,24,5,ink);box(c,bx-5,by+8,10,4,'#bf695e');box(c,bx-3,by+8,6,1,gold);
 const p=cartPosition(s),x=(p.x+.5)*T,y=(p.y+.5)*T+(s.cart?Math.round(Math.sin(s.clock*30)*.8):0);
 for(const dx of [-8,8])wheel(c,x+dx,y+5,4,s.cart?s.clock*10:0);
 c.fillStyle=ink;c.beginPath();c.moveTo(x-16,y-11);c.lineTo(x+15,y-11);c.lineTo(x+11,y+5);c.lineTo(x-10,y+5);c.closePath();c.fill();
 box(c,x-14,y-10,27,9,'#a67d5e');box(c,x-12,y-9,23,6,'#554a48');
 box(c,x-11,y,22,4,'#a18b6d');for(const d of [-8,6])box(c,x+d,y,3,4,'#665e56');
 if(!s.owned.includes('bow'))drawRelic(c,'bow',x,y-4,26);
 box(c,x-14,y-3,28,5,iron);box(c,x-12,y-3,24,1,edge);
 for(const dx of [-10,9])box(c,x+dx,y-1,2,2,gold);
}
function bridge(c,s){
 const deployed=s.latches.has('practice'),f=deployed?1:s.bridgeAt===null?0:Math.min(1,(s.clock-s.bridgeAt)/BRIDGE_TIME);
 const right=SPAN.right*T,y=SPAN.lane*T;
 for(let i=0;i<12*f;i++){
  const x=right-(i+1)*8;box(c,x,y+3,8,26,ink);box(c,x+1,y+4,7,23,'#ae9180');box(c,x+1,y+5,6,2,'#cfb89b');
  for(const dy of [7,23])box(c,x+3,y+dy,2,2,iron);
 }
 const [x,yy]=xy(SPAN.winch);
 stroke(c,[[right+1,y+25],[right+8,y+27],[x-10,yy+4]],iron,3);
}
export function mineUnderlay(c,s,drawRelic){
 if(s.scene==='entry')winch(c,s);
 if(s.scene==='cache')rack(c,s,drawRelic);
 if(s.scene==='gallery')bridge(c,s);
}
export function machineProp(c,s,o){
 const [x,y]=xy(o);
 if(o.kind==='drum'||o.kind==='bridgeWinch'){
  box(c,x-13,y+3,26,9,ink);box(c,x-11,y+3,22,6,'#7d746e');const a=o.kind==='drum'?s.pinAt:s.bridgeAt;
  wheel(c,x-2,y,9,a===null?.4:(s.clock-a)*9);stroke(c,[[x,y],[x+9,y-8]],gold,3);disk(c,x+10,y-9,3,'#a56450');return true;
 }
 if(o.kind==='lever'){
  const side=s.rig.track==='receiving'?1:-1;box(c,x-12,y+3,24,9,ink);box(c,x-10,y+4,20,5,'#b19172');
  stroke(c,[[x,y+5],[x+side*7,y-9]],ink,5);stroke(c,[[x,y+3],[x+side*7,y-9]],edge,2);disk(c,x+side*7,y-10,4,'#bd705c');return true;
 }
 if(o.kind==='dock'){
  // Paint the rim only; the moving cart comes to rest inside it.
  for(const dx of [-15,12]){box(c,x+dx,y-11,3,21,copper);box(c,x+dx,y-12,3,3,gold);}
  lamp(c,x+16,y+9,s.rig.docked);return true;
 }
 return false;
}
