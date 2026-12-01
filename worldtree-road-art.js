import {WIDTH,HEIGHT} from './worldtree-world.js?v=props3';
import {TOWN,ROOT,HEART,MAIL,ROADS,SHRINES} from './worldtree-roads.js?v=meadow4';
import {artSurface,fieldGround,palettes as themes,flowers32,cliff32} from './worldtree-pixels.js?v=hearth2';
import {drawLandmark} from './worldtree-sprites.js?v=meadow4';
import {BUILDINGS} from './worldtree-interiors.js?v=meadow4';
const T=16;
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h);}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function noise(x,y,k=1){let n=Math.imul(x+871*k,374761393)+Math.imul(y+317*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function shrineTraces(c,s,t,{landmarks,prop}){
 const {marks,mouth}=s.map.secret,r=s.map.region,x=mouth.x*T+8,y=mouth.y*T+14,open=s.open[r];
 if(r===0){for(const side of [-1,1])for(let i=0;i<2;i++)prop(c,'stone',x+side*(13+i*8),y-7-i*2,15);}
 if(r===1){for(let i=-18;i<=20;i+=5)box(c,x+i,y-7,3,11,'#786b5c');box(c,x-21,y-7,44,2,'#a5a3a0');box(c,x-21,y+1,44,2,'#a5a3a0');}
 if(r===2||r===5){for(let i=0;i<5;i++)prop(c,'stone',x-18+i*9,y-4-Math.round(Math.sin(i*.8)*5),15);}
 if(r===3){box(c,x-20,y-21,40,19,'#93a9a2');for(let i=-20;i<21;i+=10)box(c,x+i,y-22,2,22,'#786f68');box(c,x-20,y-23,42,2,'#7b7166');}
 if(r===4){prop(c,'hull',x,y,39);}
 if(open){
  box(c,x-10,y-12,20,15,'#494c4c');for(let i=0;i<3;i++)box(c,x-9+i,y-2+i*2,18-i*2,1,'#b2a78e');
  if(r===0)drawLandmark(c,landmarks,3,x,y+2,37);
 }else if(r===0){
  box(c,x-10,y-19,20,24,'#81b5b1');for(let i=0;i<7;i++){const offset=Math.floor(t*13+i*3)%8;box(c,x-9+i*3,y-18+offset,1,11,'#c1d9ca');}box(c,x-13,y+4,26,2,'#d1dfc9');
 }else if(r===1){prop(c,'cart',x,y,28);}
 else if(r===2){prop(c,'barrier',x,y,23);}
 else if(r===3){prop(c,'urn',x,y+1,19);}
 else if(r===4){for(let i=0;i<3;i++)box(c,x-24+i*4,y-7+i*4,40,2,'#cee1d0b0');}
 else prop(c,'wheel',x,y,21);
 for(const [i,p] of marks.entries()){
  const a=p.x*T+8,b=p.y*T+13;
  if(r===0){prop(c,'lever',a,b,18);if(!open)prop(c,'thorn',a,b,15);}
  if(r===1)prop(c,'lever',a,b,18);
  if(r===2)prop(c,'anchor',a,b,17);
  if(r===4)prop(c,open||(s.lamps&(1<<i))?'litBrazier':'brazier',a,b,20);
  if(r===5)prop(c,'windmill',a,b,22);
 }
}
function royalCourt(c,gardens){
 // The court follows the east river bank. The limestone outline joins the four footpaths.
 const stones=[[7,6],[13,6],[14,7],[14,9],[13,10],[9,10],[7,9]];
 c.save();
 c.beginPath();stones.forEach(([x,y],i)=>i?c.lineTo(x*T,y*T):c.moveTo(x*T,y*T));c.closePath();
 c.fillStyle='#e4d6b0';c.fill();c.lineWidth=4;c.strokeStyle='#a7a778';c.stroke();c.lineWidth=2;c.strokeStyle='#f5e6bf';c.stroke();c.clip();
 for(let row=0;row<16;row++)for(let col=0;col<16;col++){
  const x=7*T+col*10-(row%2)*5,y=6*T+row*5;
  c.fillStyle=(row+col)%7===0?'#eadbb6':'#e2d3ae';c.fillRect(x+.5,y+.5,9.5,4.5);
  c.fillStyle='#d4c7a4';c.fillRect(x,y,10,.5);c.fillRect(x,y,.5,5);
 }
 // Leaf-and-branch inlay seals the central paving.
 const x=10*T+8,y=8*T;
 c.strokeStyle='#b5a776';c.lineWidth=1;
 c.beginPath();c.ellipse(x,y,16,9,0,0,Math.PI*2);c.stroke();
 c.beginPath();c.ellipse(x,y,14,7.5,0,0,Math.PI*2);c.stroke();
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const xx=x+side*(2+i*3.4),yy=y+3-i*1.3;
  poly(c,[[xx,yy],[xx+side,yy-3.3],[xx+side*4,yy-5],[xx+side*3.4,yy-1]],'#8d9e78');
 }
 box(c,x-1,y-3,2,8,'#ad986b');c.restore();
 // Floral stone planters flank the sanctuary stair.
 for(const center of [7.1*T,12.65*T])drawLandmark(c,gardens,2,center,6*T+2,17);
 drawLandmark(c,gardens,3,7.15*T,7.45*T,24);

}
function pennants(c,x,y,w){
 for(const dx of [0,w]){box(c,x+dx,y-17,1.5,17,'#927954');box(c,x+dx-.5,y-18,2.5,2,'#edd69d');}
 c.beginPath();c.moveTo(x,y-16);c.quadraticCurveTo(x+w/2,y-8,x+w,y-16);c.strokeStyle='#977b58';c.lineWidth=.65;c.stroke();
 for(let i=1;i<7;i++){const u=i/7,xx=x+w*u,yy=y-16+16*u*(1-u);poly(c,[[xx-1.5,yy],[xx+1.5,yy],[xx,yy+3.5]],['#f5dd99','#e4a5a2','#a3c497'][i%3]);}
}

const sceneryArt={crates:'crate',cairn:'stone',ruin:'stone',signal:'lever',sluice:'wheel',hedge:'fence',rope:'coil',weathercock:'windmill',frame:'fence'};
const scenerySize={bench:20,logs:22,cart:19,hoist:25,hull:29,wagon:26,frame:23,hedge:23,baskets:13,ore:14,rope:11,stump:15,reeds:13};
function object(c,p,landmarks,gardens,biome,prop){
 const x=(p.x+p.w/2)*T,y=(p.y+p.h)*T;
 if(p.building){
  const [, ,w,,icon,size]=BUILDINGS[p.building].exterior,entryX=(p.x+Math.floor(w/2)+.5)*T;
  drawLandmark(c,landmarks,icon,entryX,y,size);
  box(c,entryX-5,y,10,2,'#927c60');box(c,entryX-6,y+2,12,1,'#e9d4ae');return;
 }
 const accents={rail:[4,'scales'],mine:[5,'ore'],glass:[6,'baskets','frame'],coast:[7,'baskets'],heights:[8,'tree'],grove:[3,'hedge']};
 const accent=accents[biome];
 if(accent?.includes(p.type)){drawLandmark(c,gardens,accent[0],x,y,p.type==='tree'?34:p.w===1?15:22);return;}
 if(['warehouse','kiln','tree'].includes(p.type)){
  const index=p.type==='tree'?8:biome==='rail'?4:biome==='glass'?6:7;
  drawLandmark(c,gardens,index,x,y,p.type==='tree'?35:26);return;
 }
 prop(c,sceneryArt[p.type]??p.type,x,y,scenerySize[p.type]??16);
}
// Surface details are seeded with the field, so the same trail is recognizable on return.
function trailSurface(c,biome,v,x,y,n,gardens){
 const px=x*T,py=y*T;
 if(v==='grass'){
  if(biome==='glass'&&n>.88)drawLandmark(c,gardens,6,px+8,py+14,7+n*5);
  if(biome==='mine'&&n>.85){
   poly(c,[[px+2,py+10],[px+6,py+7],[px+10,py+8],[px+13,py+5],[px+10,py+9],[px+6,py+8]],'#897960');
   box(c,px+5,py+7,2,1,'#edc783');
  }
  return;
 }
 if(v!=='path')return;
 if(biome==='rail'){
  const metal=n>.52?'#a3b9b5':'#abc1bb';
  poly(c,[[px+2,py+3],[px+12,py+3],[px+14,py+5],[px+14,py+12],[px+3,py+12],[px+2,py+11]],metal);
  box(c,px+3,py+4,8,.5,'#c6d4c6');box(c,px+4,py+12,9,.5,'#7a8d88');
  for(const dx of [3,12])box(c,px+dx,py+10,1,1,'#798e89');
  if((x+y)%6===0)box(c,px+5,py+6,6,1,'#79bbb5');
 }else if(biome==='coast'&&n>.65){
  for(const [dx,dy] of [[5,5],[10,10]]){
   box(c,px+dx,py+dy,2,1,'#b99c79');box(c,px+dx-1,py+dy-1,1,1,'#baa27d');box(c,px+dx+1,py+dy-2,1,1,'#baa27d');
  }
 }else if(biome==='heights'&&n>.56){
  for(const [dx,dy] of [[4,8],[9,6],[12,9]]){box(c,px+dx,py+dy,2,1,'#b3bcca');box(c,px+dx,py+dy-1,1,1,'#e4e2ca');}
 }
}

function roadSurface(s,{landmarks,gardens,prop}){
 const map=s.map,p=themes[map.site.biome],cv=artSurface(WIDTH,HEIGHT);
 const c=cv.getContext('2d'),terrain=map.terrain,seed=map.seed;
 fieldGround(c,terrain,p,seed);
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const px=x*T,py=y*T,v=terrain[y][x],n=noise(x,y,seed);
  trailSurface(c,map.site.biome,v,x,y,n,gardens);
  if(v==='water'||v==='bridge'){
   if(v==='bridge'){
    const across=terrain[y]?.[x-1]==='bridge'||terrain[y]?.[x+1]==='bridge';
    const material=['stonebridge','viaduct'].includes(map.site.id)?'stone':'wood';
    prop(c,material+(across?'Across':'Along'),px+8,py+16,16);
   }
  }else if(v==='cliff'||v==='drop'&&terrain[y-1]?.[x]!=='drop'){
   cliff32(c,px,py,terrain[y-1]?.[x]!==v,terrain[y+1]?.[x]!==v,v==='drop');
  }
  else{
   if(v==='steps')for(let j=1;j<16;j+=4){box(c,px,py+j,16,1,'#ae9e81');c.fillStyle='#e3d3ac';c.fillRect(px,py+j+1,16,.5);}
   if(v==='beds'){box(c,px,py+4,16,9,'#a5896b');for(let j=0;j<3;j++){box(c,px+2+j*5,py+6,4,3,p[4]);box(c,px+3+j*5,py+5,2,2,p[6]);}}
   if(v==='rails'||v==='railpath'){for(let j=1;j<16;j+=6)box(c,px+j,py+1,3,12,'#977f65');box(c,px,py+3,16,2,'#7f8080');box(c,px,py+10,16,2,'#7f8080');}
  }
 }
 // Draw the exposed facing after the water, so a joined deck sits above the tide.
 for(let y=0;y<HEIGHT-1;y++)for(let x=0;x<WIDTH;x++){
  if(terrain[y][x]!=='bridge'||terrain[y+1][x]!=='water')continue;
  const px=x*T,edge=(y+1)*T,stone=['stonebridge','viaduct'].includes(map.site.id);
  box(c,px,edge,16,2,stone?'#878979':'#987347');
  box(c,px,edge+2,16,1,stone?'#6e7972':'#775943');
  if(!stone&&(x%2===0||terrain[y][x-1]!=='bridge')){
   box(c,px+2,edge,2,5,'#80644a');box(c,px+2,edge,1,4,'#b18b5f');
   box(c,px+1,edge+5,4,1,'#8fc0b0');
  }
 }
 // The canopies form clusters at actual thickets, with open sky along each walkable exit.
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=terrain[y][x],n=noise(x,y,seed);
  if(v==='wood'&&map.tiles[y][x]==='#'){
   const footX=x*T+8,footY=y*T+14;
   // Alternate young and mature trees within the same impassable belt.
   if(map.site.biome==='mine'&&n>.4)prop(c,'stone',footX,footY,17+n*7);
   else if(map.site.biome==='mine')drawLandmark(c,gardens,5,footX,footY,22+n*4);
   else if(map.site.biome==='glass'&&n>.55)drawLandmark(c,gardens,6,footX,footY,22+n*4);
   else {
    const besidePath=[map.tiles[y]?.[x-1],map.tiles[y]?.[x+1],map.tiles[y-1]?.[x]].some(v=>v&&v!=='#');
    drawLandmark(c,gardens,map.site.biome==='heights'?8:map.site.landform==='orchard'?1:0,footX,footY,besidePath?18+n*2:(x+y)%2?23+n*2:30+n*4);
   }
  }else if(v==='grass'&&n>.945){
   flowers32(c,x*T+7,y*T+10,map.site.biome==='grove'||map.site.biome==='glass');
  }
 }
 if(map.site.id===TOWN)royalCourt(c,gardens);
 const post=map.sign;
 prop(c,'sign',post.x*T+8,post.y*T+15,18);
 for(const o of [...map.props].sort((a,b)=>a.y+a.h-b.y-b.h))object(c,o,landmarks,gardens,map.site.biome,prop);
 if(map.site.id===TOWN){
  prop(c,'mailbox',MAIL.x*T+8,MAIL.y*T+15,18);
  pennants(c,12*T+9,6*T+1,21);pennants(c,14*T+5,10*T+7,23);
 }
 if(map.site.id===ROOT){
  const x=HEART.x*T+8,y=HEART.y*T+12;drawLandmark(c,gardens,0,x,y,58);
  box(c,x-6,y-13,13,15,'#474f4b');for(let i=0;i<6;i++)box(c,x-11+i*4,y-15,3,2,s.broken[i]?'#7d897c':'#ebbd83');
 }
 return cv;
}
export {roadSurface};
export function roadDetail(c,s,art){
 const {prop,meadow}=art;
 for(const tuft of s.map.grass.values()){
  const state=s.harvest.get(tuft.id),x=tuft.x*T,y=tuft.y*T;
  const cell=state?3:tuft.variant;
  c.drawImage(meadow,cell*32,0,32,24,x,y+5,16,12);
  if(state==='drop'){
   const hit=s.strike,age=hit?.kind==='grass'&&hit.at.x===tuft.x&&hit.at.y===tuft.y?s.clock-hit.t:1;
   const rise=age<.36?5*Math.sin(Math.PI*age/.36):0;
   c.drawImage(meadow,128,0,32,24,x,y-Math.round(rise),16,12);
  }
 }
 if(s.map.camp){const {x,y}=s.map.camp;prop(c,'bench',x*T+8,y*T+14,19);}
 if(s.map.secret)shrineTraces(c,s,s.clock,art);
 for(const exit of s.map.exits)if(exit.need>0&&(exit.need===7?!s.broken.every(Boolean):s.gear<exit.need)){
  const x=exit.x*T+8,y=exit.y*T+12;
  if(exit.need===7)drawLandmark(c,art.gardens,0,x,y,35);else if(exit.need===2||exit.need===5)prop(c,'stone',x,y,17);else prop(c,'fence',x,y,18);
 }
}
export function journalMap(cv,s){
 const c=cv.getContext('2d'),cell=17,ox=108,oy=100,xy=v=>[ox+v.x*cell,oy+v.y*cell];
 c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#ebe0c1';c.fillRect(0,0,cv.width,cv.height);
 for(const id of s.seen){
  const a=ROADS.get(id),[x,y]=xy(a);
  for(const edge of Object.values(a.edges)){
   const b=ROADS.get(edge.to),seen=s.seen.has(b.id),[tx,ty]=xy(b);c.strokeStyle=seen?'#9b8b6a':'#c7b897';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(seen?tx:(tx+x)/2,seen?ty:(ty+y)/2);c.stroke();
  }
 }
 for(const id of s.seen){
  const a=ROADS.get(id),[x,y]=xy(a);box(c,x-3,y-3,7,7,id===TOWN?'#a66b55':'#819079');
  const r=SHRINES.indexOf(id);if(r>=0&&s.open[r])box(c,x-2,y-2,5,5,s.broken[r]?'#62596a':'#d4a25b');
 }
 const [x,y]=xy(ROADS.get(s.site));box(c,x-2,y-5,5,9,'#614e47');box(c,x-4,y-3,9,5,'#614e47');box(c,x-2,y-2,5,4,'#f7cf7c');
}
