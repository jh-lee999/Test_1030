import {WIDTH,HEIGHT} from './worldtree-world.js?v=props3';
import {artSurface} from './worldtree-pixels.js?v=hearth2';

const TILE=16,CELL_W=480,CELL_H=320;
export const ROOM_MATTE='#30262b';

function drawRoom(c,map,sheet){
 const n=map.building.art,{x,y,cols,rows}=map.bounds;
 c.drawImage(sheet,(n%2)*CELL_W,Math.floor(n/2)*CELL_H,CELL_W,CELL_H,x*TILE,y*TILE,cols*TILE,rows*TILE);
}
export function interiorSurface(map,sheet){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d');
 c.fillStyle=ROOM_MATTE;c.fillRect(0,0,WIDTH*TILE,HEIGHT*TILE);
 drawRoom(c,map,sheet);
 return cv;
}

// Silhouettes traced in the native room painting. The figure can disappear
// behind a near-side plant, a chair or the propped hull as it follows the aisle.
const fronts=[
 [[6,232,15,229,8,212,21,216,25,204,32,218,41,210,40,228,51,229,46,241,38,246,39,269,31,282,13,282,7,271]],
 [[431,226,439,211,441,204,437,195,445,199,451,193,456,201,464,198,460,210,468,222,467,245,460,251,436,244]],
 [[8,224,17,217,17,210,31,210,37,215,44,207,52,217,62,215,59,227,66,235,64,252,75,251,85,260,84,281,55,285,44,294,11,293],
  [321,142,323,122,335,115,344,121,348,143,369,137,385,132,407,134,431,148,443,160,455,144,465,149,466,195,461,218,452,219,451,202,432,216,421,214,419,195,402,199,395,211,381,213,367,203,365,192,343,180,337,198,329,197,330,174,322,167]],
 [[8,221,19,210,54,210,54,241,74,244,80,256,78,291,9,300]],
 [[9,223,20,212,32,215,43,205,52,215,60,214,57,230,71,234,63,249,57,260,54,281,32,292,12,284]],
 [[8,225,14,213,23,218,34,207,40,220,54,216,54,232,62,235,57,248,67,257,66,291,9,292]],
 [[8,213,11,195,23,189,40,192,48,203,58,208,73,210,79,224,82,245,69,250,68,280,56,291,10,294],
  [327,98,345,90,357,103,389,104,400,96,427,104,452,111,472,116,472,162,465,172,456,197,445,199,437,175,420,164,389,156,377,176,368,177,361,163,352,173,343,170,351,148,338,137]]
];
export function interiorForeground(c,map,sheet,px,feet){
 const {x,y,cols,rows}=map.bounds,w=cols*TILE,h=rows*TILE;
 const fx=(px-x*TILE)/w*CELL_W,fy=(feet-y*TILE)/h*CELL_H;
 c.save();c.beginPath();c.rect(px-16,feet-28,32,31);c.clip();
 for(const pts of fronts[map.building.art]){
  let bottom=0,right=0,left=CELL_W;
  for(let i=0;i<pts.length;i+=2){
   left=Math.min(left,pts[i]);right=Math.max(right,pts[i]);bottom=Math.max(bottom,pts[i+1]);
  }
  if(fy>=bottom||fx<left-28||fx>right+28)continue;
  c.save();c.beginPath();
  for(let i=0;i<pts.length;i+=2){
   const xx=x*TILE+pts[i]*w/CELL_W,yy=y*TILE+pts[i+1]*h/CELL_H;
   if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);
  }
  c.closePath();c.clip();drawRoom(c,map,sheet);c.restore();
 }
 c.restore();
}

const steam={2:[106,89],5:[52,143]};
export function indoorSteam(c,map,t){
 const spot=steam[map.building.art];if(!spot)return;
 const {x,y,cols,rows}=map.bounds;
 const px=x*TILE+spot[0]*cols*TILE/CELL_W,py=y*TILE+spot[1]*rows*TILE/CELL_H;
 c.save();c.lineWidth=.6;
 for(let i=0;i<2;i++){
  const u=(t*.55+i*.5)%1,dx=Math.sin(u*6+i)*1.5;
  c.strokeStyle='rgba(255,247,214,'+(.42*Math.sin(u*Math.PI))+')';
  c.beginPath();c.moveTo(px+dx,py-u*8);c.quadraticCurveTo(px+dx+2,py-u*8-1.5,px+dx+.7,py-u*8-3);c.stroke();
 }
 c.restore();
}
