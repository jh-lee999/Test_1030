import {WIDTH,HEIGHT} from './worldtree-world.js?v=props3';
import {artSurface} from './worldtree-pixels.js?v=matte7';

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
  rect(c,x,y,TILE,TILE,'#f1dabb');
  rect(c,x,y,8,8,'#dfbfa5');rect(c,x+8,y+8,8,8,'#dfbfa5');
 }else if(id===3||id===4){
  rect(c,x,y,TILE,TILE,(col+row*2)%7===0?light:base);
  rect(c,x,y,TILE,.5,seam);rect(c,x,y,.5,TILE,seam);
 }else{
  for(let half=0;half<2;half++){
   const yy=y+half*8,board=Math.floor((col+(row+half)%2)/2);
   rect(c,x,yy,TILE,8,(row*3+half+board)%6===1?light:base);
   rect(c,x,yy,TILE,.5,'#805f492c');
   if((col+row+half)%2===0)rect(c,x,yy,.5,8,'#805f4933');
  }
 }
}
function runner(c,map,theme){
 const [col,row,cols,rows]=map.building.rug;
 const x=(map.bounds.x+col)*TILE+1,y=(map.bounds.y+row)*TILE+2,w=cols*TILE-2,h=rows*TILE-4;
 rect(c,x,y+1,w,h,'#71574d47');rect(c,x,y,w,h,theme[6]);
 const hem='#eed8b3';
 for(const edge of [y+2,y+h-3])rect(c,x+2,edge,w-4,1,hem);
 const mid=x+Math.floor(w/2),cy=y+Math.floor(h/2);
 rect(c,mid-1,cy-2,2,5,hem);rect(c,mid-3,cy,6,1,hem);
}
// One window or workshop fitting per wall. A few broad shapes read at walking scale.
const windows=[
 ['#b5cda0','#e4e9b9'],['#abc6bd','#d4dfc7'],['#b5d5cd','#dfebd5'],
 ['#90b9b5','#c5d6c6'],['#d6ad8d','#ead7a7'],['#a6c1aa','#dbe4bd'],['#91bec5','#cee1d1']
];
function wallFeature(c,x,y,w,id,theme,side){
 const beam=theme[4],trim=theme[5],[glass,sky]=windows[id];
 const cx=Math.round(x+w/2),ww=id===3||id===6?20:24,left=cx-ww/2,top=y-21;
 rect(c,left-1,top+2,ww+2,14,beam);rect(c,left+1,top,ww-2,2,beam);
 rect(c,left+1,top+3,ww-2,12,glass);rect(c,left+2,top+2,ww-4,5,sky);
 if(id===0||id===4){
  rect(c,cx-1,top+2,2,13,trim);
  for(let i=0;i<5;i++){rect(c,cx-2-i,top+9-i,2,2,trim);rect(c,cx+i,top+9-i,2,2,trim);}
 }else{
  rect(c,cx-1,top+2,1.5,13,beam);rect(c,left+1,top+8,ww-2,1,beam);
 }
 rect(c,left-2,top+16,ww+4,1.5,trim);
 if(id===2){
  for(const dx of [left-2,left+ww-3]){
   rect(c,dx,top,5,4,'#c98e80');rect(c,dx+1,top+4,3,8,'#dca493');rect(c,dx,top+8,4,1,'#ad7b68');
  }
 }else if(!side&&w>=68){
  const ax=Math.round(x+w*.78),ay=top+3;
  if(id===3||id===6){
   rect(c,ax-3,ay,6,7,beam);rect(c,ax-4,ay+1,8,5,beam);
   rect(c,ax-2,ay+1,4,5,'#e7d8b2');rect(c,ax,ay+2,1,2,beam);rect(c,ax+1,ay+3,1,1,beam);
  }else if(id===1){
   rect(c,ax-4,ay+1,8,7,trim);rect(c,ax-3,ay,6,7,'#f1ddaf');rect(c,ax-1,ay,2,1,'#a76e61');rect(c,ax-2,ay+3,4,.5,beam);
  }else if(id===5){
   rect(c,ax,ay,1,5,beam);rect(c,ax-2,ay+3,2,3,'#78906b');rect(c,ax+1,ay+4,2,3,'#87826f');
  }
 }
}
function wall(c,x,y,w,theme,id,feature){
 const [, , ,plaster,beam,trim]=theme,h=24;
 rect(c,x-2,y-h-2,w+4,h+2,'#564a48');
 rect(c,x,y-h,w,h,plaster);
 rect(c,x,y-5,w,5,trim);rect(c,x,y-5,w,.75,beam);
 rect(c,x-1,y-h-1,w+2,2.5,beam);rect(c,x,y-h,w,1,trim);
 for(const edge of [x,x+w-2])rect(c,edge,y-h+1,2,h-1,beam);
 if(feature&&w>=42)wallFeature(c,x,y,w,id,theme,feature==='side');
 rect(c,x,y-.75,w,.75,beam);rect(c,x,y,w,1,'#53454825');
}
export function interiorSurface(map){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d'),{plan,art:id}=map.building,theme=themes[id];
 const ox=map.bounds.x*TILE,oy=map.bounds.y*TILE;
 const inside=(col,row)=>!!plan[row]?.[col]?.trim();
 c.fillStyle=ROOM_MATTE;c.fillRect(0,0,WIDTH*TILE,HEIGHT*TILE);
 // The bottom lip has thickness so open air reads differently from walkable floor.
 for(const [row,line] of plan.entries())for(let col=0;col<line.length;col++)if(inside(col,row)){
  const x=ox+col*TILE,y=oy+row*TILE;
  if(!inside(col,row+1)){rect(c,x-2,y+TILE-1,TILE+4,5,'#29252b');rect(c,x-1,y+TILE,TILE+2,2.5,theme[4]);}
  floor(c,x,y,col,row,theme,id);
 }
 runner(c,map,theme);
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
   wall(c,ox+start*TILE,oy+row*TILE,(col-start+1)*TILE,theme,id,row<=3?(start<8?'main':'side'):null);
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
 const side=sheet.naturalWidth/4;
 c.drawImage(sheet,(cell%4)*side,Math.floor(cell/4)*side,side,side,Math.round(cx-drawW/2),feet-drawH,drawW,drawH);
 if((cell!==5&&cell!==9)||t===null)return;
 for(let i=0;i<2;i++){
  const u=(t*.53+i*.5)%1,px=cx+(cell===5?drawW*.24:-drawW*.1)+Math.sin(u*5+i)*1.4,py=feet-drawH+3-u*6;
  c.fillStyle='rgba(255,248,224,'+(.52*Math.sin(u*Math.PI))+')';
  c.fillRect(px,py,1.5,1.5);c.fillRect(px+.7,py-1,1,1);
 }
}
