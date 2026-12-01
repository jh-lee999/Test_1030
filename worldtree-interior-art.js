import {WIDTH,HEIGHT} from './worldtree-world.js?v=props3';
import {artSurface} from './worldtree-pixels.js?v=hearth2';

const TILE=16;
export const ROOM_MATTE='#332d32';
// Floor, alternate floor, seam, plaster, timber, timber highlight, rug.
const themes=[
 ['#cfab83','#d9b992','#ac8568','#ebe0b6','#76634e','#b39466','#77956a'],
 ['#cb9769','#ddb287','#a67758','#e6c5a1','#785547','#b7825e','#a95449'],
 ['#edceb0','#f8e6c2','#cfac93','#f3d4be','#a36f58','#d99f79','#bb746c'],
 ['#9faeab','#aebbb7','#7b908e','#b6c8bf','#53676a','#8b9992','#467672'],
 ['#b097a7','#c3acb6','#8d7888','#d6bec0','#78616c','#b38e84','#8c687e'],
 ['#c8a582','#d9bc96','#a58672','#d9d0ad','#7a655b','#a99275','#8b8197'],
 ['#cca882','#dfbe92','#b18b66','#d8c2a0','#7e624d','#ba936d','#6b9592']
];
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function floor(c,x,y,col,row,theme,id){
 const [base,light,seam]=theme;
 if(id===2&&col<=6){
  rect(c,x,y,TILE,TILE,seam);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   rect(c,x+i*8+.5,y+j*8+.5,7.5,7.5,(i+j)%2?'#f6ddba':'#e4b397');
   rect(c,x+i*8+1,y+j*8+1,6,.5,'#fff1cf70');
  }
 }else if(id===3||id===4){
  rect(c,x,y,TILE,TILE,seam);
  const shade=(col*5+row*7)%5===1?light:base;
  rect(c,x+.5,y+.5,15.5,15.5,shade);
  rect(c,x+1,y+1,14,.5,'#fff8df62');rect(c,x+1,y+1,.5,13,'#fff8df54');
  if(id===3){rect(c,x+2,y+2,1,1,seam);rect(c,x+13,y+13,1,1,seam);}
  else if((row+col)%4===1){rect(c,x+8,y+10,3,.5,'#ead5d044');rect(c,x+10,y+9.5,2,.5,'#ead5d044');}
 }else{
  for(let i=0;i<2;i++){
   const yy=y+i*8,n=(row*7+i*3+Math.floor((col+(row+i)%2)/2))%7;
   rect(c,x,yy,TILE,8,n===1||n===4?light:base);
   rect(c,x,yy,TILE,.5,seam);rect(c,x,yy+.5,TILE,.5,'#ffefd040');
   if((col+row+i)%2===0){rect(c,x+1,yy+1,.5,7,seam);rect(c,x+2,yy+2,1,.5,seam);}
   const grain=(col*7+row*3+i)%9;rect(c,x+grain+2,yy+5,4,.5,'#8e634323');
  }
 }
}
function runner(c,map,theme){
 const [col,row,cols,rows]=map.building.rug,x=(map.bounds.x+col)*TILE+1,y=(map.bounds.y+row)*TILE+2,w=cols*TILE-2,h=rows*TILE-4;
 const gold='#e8cea0';
 rect(c,x,y+1,w,h,'#725d5359');rect(c,x,y,w,h,theme[6]);
 c.strokeStyle=gold;c.lineWidth=1;c.strokeRect(x+2.5,y+2.5,w-5,h-5);
 c.strokeStyle='#ffeece60';c.lineWidth=.5;c.strokeRect(x+4.25,y+4.25,w-8.5,h-8.5);
 for(let i=3;i<w-2;i+=2){rect(c,x+i,y-1,.75,1,gold);rect(c,x+i,y+h,.75,1,gold);}
 const mid=x+w/2;
 for(let j=8;j<=h-7;j+=11){
  rect(c,mid-.5,y+j-2,1,4,gold);rect(c,mid-2,y+j-.5,4,1,gold);
  rect(c,mid-4,y+j-1,1,1,gold);rect(c,mid+3,y+j,1,1,gold);
 }
}
function wall(c,x,y,w,theme,materials,id,feature){
 const [, , ,plaster,beam,trim]=theme,h=24;
 rect(c,x-2,y-h-2,w+4,h+2,'#534548');
 rect(c,x,y-h,w,h,plaster);
 for(let a=4;a<w-2;a+=6){
  rect(c,x+a,y-h+4,.5,12,'#9676592a');
  rect(c,x+a+1,y-h+8,1,.75,'#fff6e070');
 }
 rect(c,x,y-7,w,7,trim);
 for(let a=3;a<w;a+=6){rect(c,x+a,y-6,.5,5,beam);rect(c,x+a+.5,y-5,.5,4,'#f5dbab6b');}
 rect(c,x,y-8,w,1.5,beam);rect(c,x,y-8,w,.5,'#fff0bb');
 rect(c,x-1,y-h-1,w+2,3,beam);rect(c,x,y-h,w,1,trim);
 for(const edge of [x,x+w-2]){rect(c,edge,y-h+2,2,h-2,beam);rect(c,edge+.5,y-h+2,.5,h-2,trim);}
 if(feature&&w>=42){
  const side=feature==='side',sw=side?128:256;
  const sourceWidth=Math.min(sw,Math.round((w-3)*64/22));
  c.drawImage(materials,(side?256:0)+(sw-sourceWidth)/2,id*64,sourceWidth,64,x+1.5,y-h+2,w-3,h-4);
  rect(c,x,y-2,w,1.5,beam);rect(c,x+.5,y-2,w-1,.5,trim);
 }

 rect(c,x,y-.75,w,.75,beam);rect(c,x,y,w,1,'#53454832');
}
export function interiorSurface(map,materials){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d'),{plan,art:id}=map.building,theme=themes[id];
 const ox=map.bounds.x*TILE,oy=map.bounds.y*TILE;
 const inside=(col,row)=>!!plan[row]?.[col]?.trim();
 c.fillStyle=ROOM_MATTE;c.fillRect(0,0,WIDTH*TILE,HEIGHT*TILE);
 // The bottom lip has thickness so open air reads differently from walkable floor.
 for(const [row,line] of plan.entries())for(let col=0;col<line.length;col++)if(inside(col,row)){
  const x=ox+col*TILE,y=oy+row*TILE;
  if(!inside(col,row+1)){rect(c,x-2,y+TILE-1,TILE+4,5,'#29252b');rect(c,x-1,y+TILE,TILE+2,2.5,theme[4]);}
  floor(c,x,y,col,row,theme,id);
  if(id!==2||col>6){
   c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.55;
   c.translate(x+(col%2?TILE:0),y+(row%2?TILE:0));c.scale(col%2?-1:1,row%2?-1:1);
   c.drawImage(materials,384,id*64,64,64,0,0,TILE,TILE);c.restore();
  }
 }
 runner(c,map,theme);
 c.save();c.beginPath();
 for(const [row,line] of plan.entries())for(let col=0;col<line.length;col++)
  if(inside(col,row))c.rect(ox+col*TILE,oy+row*TILE,TILE,TILE);
 c.clip();
 const daylight=c.createRadialGradient(ox+5*TILE,oy+2*TILE,1,ox+5*TILE,oy+2*TILE,TILE*8);
 daylight.addColorStop(0,'#ffedb83b');daylight.addColorStop(.5,'#ffedba09');daylight.addColorStop(1,'#67475625');
 c.fillStyle=daylight;c.fillRect(ox,oy,plan[0].length*TILE,plan.length*TILE);c.restore();
 for(const [row,line] of plan.entries()){
  for(let col=0;col<line.length;col++){
   if(!inside(col,row))continue;
   const x=ox+col*TILE,y=oy+row*TILE;
   if(!inside(col-1,row)){rect(c,x-2,y,2,TILE,theme[4]);rect(c,x,y,1,TILE,theme[5]);}
   if(!inside(col+1,row)){rect(c,x+TILE-1,y,2,TILE,theme[4]);rect(c,x+TILE-1,y,.5,TILE,theme[5]);}
   if(!inside(col,row+1)&&line[col]!=='D'){rect(c,x,y+TILE-2,TILE,2,theme[4]);rect(c,x,y+TILE-2.5,TILE,.75,theme[5]);}
  }
  for(let col=0;col<line.length;col++){
   if(!inside(col,row)||inside(col,row-1)||line[col]==='D')continue;
   const start=col;while(inside(col+1,row)&&!inside(col+1,row-1))col++;
   wall(c,ox+start*TILE,oy+row*TILE,(col-start+1)*TILE,theme,materials,id,row<=3?(start<8?'main':'side'):null);
  }
 }
 const x=map.door.x*TILE,y=map.door.y*TILE;
 rect(c,x,y,TILE,5,theme[5]);rect(c,x,y+5,TILE,1.5,theme[4]);
 rect(c,x-1,y+7,TILE+2,4,theme[5]);rect(c,x-1,y+11,TILE+2,1.5,theme[4]);
 rect(c,x-2,y+13,TILE+4,4,theme[5]);rect(c,x-2,y+13,TILE+4,1,'#edd4a4');
 return cv;
}

export function drawRoomProp(c,sheet,prop,t,roomArt){
 const {cell,left,y,width,drawW,drawH}=prop,cx=(left+width/2)*TILE,feet=(y+1)*TILE-1;
 if(prop.partition){
  const theme=themes[roomArt],x=cx-4,top=feet-20;
  rect(c,x+2,feet-2,10,3,'#684e4b32');
  rect(c,x,top,8,21,theme[4]);rect(c,x+1,top+2,5.5,17,theme[3]);
  rect(c,x+1,top+3,1,15,theme[5]);rect(c,x+5.5,top+2,1,17,theme[5]);
  rect(c,x-1,top,10,3,theme[5]);rect(c,x-1,top,10,.75,'#f6dfae');
  if(!prop.joinsNorth){rect(c,x-1,top-3,10,3,theme[4]);rect(c,x,top-3,8,1,theme[5]);}
  if(!prop.joinsSouth){rect(c,x-1,feet-2,10,3,theme[4]);rect(c,x,feet-2,8,1,theme[5]);}
  return;
 }
 c.fillStyle='#62493637';c.beginPath();c.ellipse(cx,feet-1,drawW*.38,2.4,0,0,Math.PI*2);c.fill();
 c.drawImage(sheet,(cell%4)*96,Math.floor(cell/4)*96,96,96,Math.round(cx-drawW/2),feet-drawH,drawW,drawH);
 if((cell!==5&&cell!==9)||t===null)return;
 for(let i=0;i<2;i++){
  const u=(t*.53+i*.5)%1,px=cx+(cell===5?drawW*.24:-drawW*.1)+Math.sin(u*5+i)*1.4,py=feet-drawH+3-u*6;
  c.fillStyle='rgba(255,248,224,'+(.52*Math.sin(u*Math.PI))+')';
  c.fillRect(px,py,1.5,1.5);c.fillRect(px+.7,py-1,1,1);
 }
}
