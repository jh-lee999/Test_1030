import {WIDTH,HEIGHT} from './worldtree-world.js?v=elias1';
import {TOWN,ROOT,HEART,MAIL,ROADS,SHRINES} from './worldtree-roads.js?v=elias1';
import {artSurface,fieldGround,palettes as themes,tree32 as tree,stone32 as boulder,flowers32,cliff32,sign32,wheel32 as wheel,fence32 as fence,mailbox32,bridge32} from './worldtree-pixels.js?v=elias1';
import {drawLandmark} from './worldtree-sprites.js?v=elias1';
const T=16;
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h);}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function ellipse(c,x,y,rx,ry,color){for(let j=-ry;j<=ry;j++){const a=Math.round(rx*Math.sqrt(Math.max(0,1-(j*j)/(ry*ry))));box(c,x-a,y+j,2*a+1,1,color);}}
function noise(x,y,k=1){let n=Math.imul(x+871*k,374761393)+Math.imul(y+317*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function roof(c,x,y,w,h,blue){
 const dark=blue?'#485966':'#79524d',mid=blue?'#647c85':'#aa6960',light=blue?'#8fa6a1':'#cd8a71';
 poly(c,[[x-3,y+h],[x+3,y+2],[x+w-4,y],[x+w+3,y+h],[x+w,y+h+3],[x-2,y+h+3]],dark);
 poly(c,[[x-2,y+h-1],[x+4,y+2],[x+w-5,y+1],[x+w,y+h-1]],mid);
 for(let j=4;j<h;j+=4){
  const margin=Math.ceil((h-j)*.24);
  box(c,x+margin,y+j,w-margin*2,1,light);
  for(let i=margin+((j%8)?3:0);i<w-margin;i+=8)box(c,x+i,y+j+1,1,2,dark);
 }
 box(c,x+5,y+1,w-10,2,light);box(c,x-3,y+h,w+6,2,dark);
}
function shrineTraces(c,s,t){
 const {marks,mouth}=s.map.secret,r=s.map.region,x=mouth.x*T+8,y=mouth.y*T+14,open=s.open[r];
 if(r===0){for(let i=-2;i<=2;i++)boulder(c,x+i*9,y-8,15);}
 if(r===1){for(let i=-18;i<=20;i+=5)box(c,x+i,y-7,3,11,'#786b5c');box(c,x-21,y-7,44,2,'#a5a3a0');box(c,x-21,y+1,44,2,'#a5a3a0');}
 if(r===2||r===5){for(let i=0;i<5;i++)boulder(c,x-18+i*9,y-4-Math.round(Math.sin(i*.8)*5),15);}
 if(r===3){box(c,x-20,y-21,40,19,'#93a9a2');for(let i=-20;i<21;i+=10)box(c,x+i,y-22,2,22,'#786f68');box(c,x-20,y-23,42,2,'#7b7166');}
 if(r===4){poly(c,[[x-30,y-15],[x+26,y-11],[x+16,y+1],[x-16,y+2]],'#826950');box(c,x-21,y-10,41,2,'#b39568');}
 if(open){
  box(c,x-10,y-12,20,15,'#494c4c');for(let i=0;i<3;i++)box(c,x-9+i,y-2+i*2,18-i*2,1,'#b2a78e');
 }else if(r===0){
  box(c,x-10,y-19,20,24,'#81b5b1');for(let i=0;i<7;i++){const offset=Math.floor(t*13+i*3)%8;box(c,x-9+i*3,y-18+offset,1,11,'#c1d9ca');}box(c,x-13,y+4,26,2,'#d1dfc9');
 }else if(r===1){cart(c,x,y,28);}
 else if(r===2){for(let i=-8;i<=8;i+=4)box(c,x+i,y-12,2,15,'#676966');}
 else if(r===3){box(c,x-7,y-6,14,8,'#a27e64');box(c,x-9,y-8,18,3,'#b09473');}
 else if(r===4){for(let i=0;i<3;i++)box(c,x-24+i*4,y-7+i*4,40,2,'#cee1d0b0');}
 else wheel(c,x,y-2,8,0);
 for(const [i,p] of marks.entries()){
  const a=p.x*T+8,b=p.y*T+13;
  if(r===0){box(c,a-2,b-11,4,14,'#82684f');box(c,a-6,b-11,12,3,'#b28d62');if(!open)for(let j=0;j<3;j++){box(c,a-5+j*2,b-7+j*3,8,2,'#557a54');box(c,a+2,b-8+j*3,2,2,'#b1b66f');}}
  if(r===1){box(c,a-2,b-9,4,12,'#705e52');box(c,a-5,b-10,10,5,open?'#9caa76':'#c26d60');}
  if(r===2){box(c,a-4,b-8,9,9,'#c6a56d');box(c,a-2,b-6,5,5,'#66696a');}
  if(r===4){box(c,a-3,b-8,6,11,'#816f5a');box(c,a-5,b-10,10,4,'#9f8462');if(open||(s.lamps&(1<<i))){box(c,a-2,b-14,4,5,'#edab6a');box(c,a,b-16,2,6,'#ffe3a2');}}
  if(r===5){box(c,a-1,b-11,3,16,'#8d775f');wheel(c,a,b-11,7,open?t:0);}
 }
}
function cart(c,x,y,w){
 box(c,x-w/2,y-13,w,10,'#756151');box(c,x-w/2+1,y-12,w-2,5,'#ae8962');box(c,x-w/2-1,y-14,w+2,2,'#d1ae79');
 for(const dx of [-w/3,w/3]){ellipse(c,x+dx,y-1,3,3,'#55585a');box(c,x+dx,y-2,2,2,'#aba89b');}
}
const emblems={grove:3,rail:4,mine:5,glass:6,coast:7,heights:8,root:0};
const fixtures={
 grove:['ruin','millhouse'],rail:['warehouse','signal'],mine:['hoist'],glass:['kiln','warehouse'],
 coast:['rope'],heights:['bell','weathercock'],root:['ruin']
};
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

function object(c,p,landmarks,gardens,biome,primary){
 const x=(p.x+p.w/2)*T,y=(p.y+p.h)*T;
 const townIcon={temple:[0,62],post:[1,47],sugar:[2,35]}[p.type];
 if(townIcon){drawLandmark(c,landmarks,townIcon[0],x,y,townIcon[1]);return;}
 if(p.type==='appletree'){drawLandmark(c,gardens,1,x,y,36);return;}
 const accents={rail:[4,'scales'],mine:[5,'ore'],glass:[6,'baskets','frame'],coast:[7,'baskets'],heights:[8,'tree'],grove:[3,'hedge']};
 const accent=accents[biome];
 if(accent?.includes(p.type)){drawLandmark(c,gardens,accent[0],x,y,p.type==='tree'?34:22);return;}
 if(p===primary){
  drawLandmark(c,landmarks,emblems[biome],x,y,p.type==='district'?35:30);return;
 }
 switch(p.type){
 case 'warehouse':drawLandmark(c,gardens,biome==='rail'?4:biome==='glass'?6:7,x,y,27);break;
 case 'wagon':cart(c,x,y,32);roof(c,x-18,y-22,33,8,true);break;
 case 'stump':ellipse(c,x,y-3,10,5,'#796c52');ellipse(c,x,y-6,10,4,'#bfa27a');ellipse(c,x,y-6,5,2,'#a38b65');break;
 case 'signal':box(c,x-1,y-24,3,24,'#807762');box(c,x-4,y-23,17,4,'#b97762');box(c,x+6,y-23,3,4,'#dfc79d');break;
 case 'sluice':fence(c,x-14,y-2,28);wheel(c,x,y-11,8,0);break;
 case 'scales':box(c,x-1,y-18,3,17,'#87735a');box(c,x-13,y-18,26,2,'#a18760');for(const dx of [-10,10]){box(c,x+dx,y-16,1,9,'#a79575');ellipse(c,x+dx,y-7,5,2,'#ad9a6d');}break;
 case 'bench':fence(c,x-12,y,24);box(c,x-13,y-3,26,3,'#b59b73');break;
 case 'hedge':case 'logs':for(let i=0;i<3;i++){box(c,x-13,y-8+i*3,25,3,'#8f7759');box(c,x+10,y-8+i*3,3,2,'#c7aa78');}break;
 case 'baskets':for(let i=-1;i<2;i++){ellipse(c,x+i*8,y-3,5,4,'#ae8a60');box(c,x+i*8-3,y-5,6,2,'#d29f72');}break;
 case 'rope':fence(c,x-15,y-2,30);for(let j=0;j<2;j++)for(let i=-12;i<=12;i++)box(c,x+i,y-5-j*3+Math.round(Math.cos(i*.12)*3),2,1,'#d0b689');break;
 case 'weathercock':case 'bell':box(c,x-10,y-23,3,23,'#776f60');box(c,x+10,y-23,3,23,'#776f60');roof(c,x-13,y-29,28,7,true);ellipse(c,x,y-15,5,5,'#a79870');box(c,x-6,y-14,13,2,'#d3b983');break;
 case 'tree':drawLandmark(c,gardens,biome==='heights'?8:0,x,y,39);break;
 case 'wheel':wheel(c,x,y-7,11,0);break;
 case 'crates':
  for(const [dx,dy] of [[-9,0],[2,-1]]){box(c,x+dx,y+dy-8,11,8,'#566f70');box(c,x+dx+1,y+dy-8,9,6,'#91a9a2');box(c,x+dx+2,y+dy-6,4,1,'#e3c988');}break;
 case 'cart':cart(c,x,y,26);break;
 case 'kiln':drawLandmark(c,gardens,6,x,y,24);break;

 case 'hull':poly(c,[[x-17,y-11],[x+17,y-13],[x+11,y],[x-8,y]],'#8b7057');box(c,x-11,y-8,23,2,'#c4a478');break;
 case 'hoist':box(c,x-9,y-26,4,26,'#856b57');box(c,x-10,y-26,23,3,'#ac916a');box(c,x+7,y-24,1,15,'#807158');wheel(c,x+7,y-8,4,0);break;
 case 'frame':fence(c,x-14,y-6,28);fence(c,x-14,y+1,28);break;
 case 'reeds':case 'hay':for(let i=0;i<4;i++){ellipse(c,x-8+i*5,y-4,5,4,'#bca566');box(c,x-7+i*5,y-9,2,7,'#d4c18a');}break;
 default:boulder(c,x-5,y-1,21);boulder(c,x+8,y+1,13);
 }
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

function roadSurface(s,{landmarks,gardens}){
 const map=s.map,p=themes[map.site.biome],cv=artSurface(WIDTH,HEIGHT);
 const c=cv.getContext('2d'),terrain=map.terrain,seed=map.seed;
 fieldGround(c,terrain,p,seed);
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const px=x*T,py=y*T,v=terrain[y][x],n=noise(x,y,seed);
  trailSurface(c,map.site.biome,v,x,y,n,gardens);
  if(v==='water'||v==='bridge'){
   if(v==='bridge'){
    const across=terrain[y]?.[x-1]==='bridge'||terrain[y]?.[x+1]==='bridge';
    bridge32(c,px,py,across,['stonebridge','viaduct'].includes(map.site.id));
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
 // The canopies form clusters at actual thickets, with open sky along each walkable exit.
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=terrain[y][x],n=noise(x,y,seed);
  if(v==='tree'||v==='wood'&&((x+2*y)%3===0)){
   const px=x*T+8,py=y*T+13;
   if(map.site.biome==='mine'&&n>.4)boulder(c,px,py,17+n*9);
   else if(map.site.biome==='mine')drawLandmark(c,gardens,5,px,py,26+n*7);
   else if(map.site.biome==='glass'&&n>.55)drawLandmark(c,gardens,6,px,py,26+n*7);
   else drawLandmark(c,gardens,map.site.biome==='heights'?8:map.site.landform==='orchard'?1:0,px,py,29+n*11);
  }else if(v==='grass'&&n>.945){
   flowers32(c,x*T+7,y*T+10,map.site.biome==='grove'||map.site.biome==='glass');
  }
 }
 if(map.site.id===TOWN)royalCourt(c,gardens);
 const post=map.site.junction;
 sign32(c,post.x*T+13,post.y*T+10);
 const primary=map.props.find(o=>o.type==='district')??map.props.find(o=>fixtures[map.site.biome]?.includes(o.type));
 for(const o of [...map.props].sort((a,b)=>a.y+a.h-b.y-b.h))object(c,o,landmarks,gardens,map.site.biome,primary);
 if(map.site.id===TOWN){
  mailbox32(c,MAIL.x*T+8,MAIL.y*T+15);
  pennants(c,12*T+9,6*T+1,21);pennants(c,14*T+5,10*T+7,23);
 }
 if(map.site.id===ROOT){
  const x=HEART.x*T+8,y=HEART.y*T+12;tree(c,x,y,58,p,53);
  box(c,x-6,y-13,13,15,'#474f4b');for(let i=0;i<6;i++)box(c,x-11+i*4,y-15,3,2,s.broken[i]?'#7d897c':'#ebbd83');
 }
 return cv;
}
export {roadSurface};
export function roadDetail(c,s){
 if(s.map.camp){const {x,y}=s.map.camp;box(c,x*T+2,y*T+7,14,4,'#ae8a62');box(c,x*T+4,y*T+11,2,3,'#826e58');box(c,x*T+12,y*T+11,2,3,'#826e58');}
 if(s.map.secret)shrineTraces(c,s,s.clock);
 for(const exit of s.map.exits)if(exit.need>0&&(exit.need===7?!s.broken.every(Boolean):s.gear<exit.need)){
  const x=exit.x*T+8,y=exit.y*T+12;
  if(exit.need===7)tree(c,x,y,35,themes.root,14);else if(exit.need===2||exit.need===5)boulder(c,x,y,17);else fence(c,x-8,y,17);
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
