import {WIDTH,HEIGHT} from './worldtree-world.js?v=trails1';
import {TOWN,ROOT,HEART,ERPIN,MAIL,ROADS,SHRINES} from './worldtree-roads.js?v=trails1';
const T=16,W=WIDTH*T,H=HEIGHT*T;
const themes={
 meadow:['#a9b980','#91a678','#cad198','#526b60','#608356','#839f65','#afba78','#ded0a4'],
 grove:['#9bac78','#879e70','#bdc68b','#405f53','#527c58','#749764','#a2b977','#d8c59a'],
 rail:['#bbb178','#a2996e','#d0c38e','#5f6552','#717f54','#94a167','#bab779','#d8b989'],
 mine:['#aaa59d','#939498','#c1b8a6','#535963','#657267','#83917b','#a5a89a','#c6b598'],
 glass:['#b2ab8a','#959881','#c8b99c','#58695d','#708b6d','#8ea786','#b8bc90','#d7c49e'],
 coast:['#a6b6a0','#8ca79b','#c7ccb0','#416961','#588578','#7fa594','#b3bea3','#d7c99f'],
 heights:['#abb2a2','#949f99','#c4c7ae','#536773','#688778','#8d9e8c','#b1b6a3','#ccbea4'],
 root:['#899584','#74877e','#a0aa93','#414f59','#546a63','#6f8074','#8e9c85','#b6ad95']
};
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h);}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function ellipse(c,x,y,rx,ry,color){for(let j=-ry;j<=ry;j++){const a=Math.round(rx*Math.sqrt(Math.max(0,1-(j*j)/(ry*ry))));box(c,x-a,y+j,2*a+1,1,color);}}
function noise(x,y,k=1){let n=Math.imul(x+871*k,374761393)+Math.imul(y+317*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function trunk(c,x,y,w,h){
 box(c,x-2,y-h,5,h,'#675d4d');box(c,x+1,y-h,2,h-1,'#a08460');box(c,x-4,y-1,w,2,'#77664e');
}
function tree(c,x,y,size,p,k){
 const h=size,w=Math.round(h*.48),cy=y-Math.floor(h*.51);
 ellipse(c,x+2,y,w-2,4,'#62755755');trunk(c,x,y,9,h*.46);
 const lobes=[[-.41,.04,.55],[.39,.12,.57],[0,-.3,.72],[-.03,.17,.78]];
 for(const [dx,dy,r] of lobes){const a=x+Math.round(w*dx),b=cy+Math.round(w*dy);
  ellipse(c,a,b,Math.round(w*r),Math.round(w*r*.87),p[3]);}
 for(const [dx,dy,r] of lobes){const a=x+Math.round(w*dx),b=cy+Math.round(w*dy);
  ellipse(c,a-1,b-2,Math.max(3,Math.round(w*r)-2),Math.max(3,Math.round(w*r*.80)-1),p[4]);}
 for(let i=0;i<16;i++){
  const a=x+Math.round((noise(k,i)-.5)*w*1.32),b=cy+Math.round((noise(i,k)-.65)*w*1.15),r=2+Math.round(noise(k,i,2)*3);
  ellipse(c,a,b,r+2,r,i%4?p[5]:p[6]);box(c,a-r,b+r,3,1,p[4]);
 }
}
function boulder(c,x,y,w=16){
 const h=Math.round(w*.65),b=y-h;
 poly(c,[[x-w/2,y-2],[x-w/2+2,b+3],[x-2,b],[x+w/2-3,b+1],[x+w/2,y-3],[x+w/2-2,y],[x-w/2+3,y]],'#65656b');
 poly(c,[[x-w/2+2,y-4],[x-w/2+3,b+4],[x-1,b+1],[x+w/2-3,b+2],[x+2,y-4]],'#a6a59c');
 box(c,x-4,b+2,5,1,'#cbc4ab');
}
function fence(c,x,y,len){
 box(c,x,y-6,len,2,'#907451');box(c,x,y-1,len,2,'#ae8e61');
 for(let i=0;i<=len;i+=10){box(c,x+i,y-9,3,11,'#81694f');box(c,x+i,y-10,3,2,'#b99d70');}
}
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
function house(c,x,y,w,blue=false){
 const left=x-w/2,wall=17,rh=Math.round(w*.35),top=y-wall-rh;
 ellipse(c,x+3,y+1,Math.round(w*.53),4,'#5b645a44');
 box(c,left,y-wall,w,wall,'#796652');box(c,left+2,y-wall,w-4,wall-3,'#e1c89c');
 box(c,left+2,y-wall,w-4,3,'#b29978');
 for(const dx of [3,w-7])box(c,left+dx,y-wall,3,wall-2,'#947756');
 box(c,x-4,y-14,9,14,'#8e7258');box(c,x-2,y-13,6,12,'#625a51');box(c,x+2,y-6,1,1,'#f1d69b');
 for(const dx of [w*.23,w*.77]){
  const a=left+Math.round(dx)-3;box(c,a-2,y-12,10,9,'#bd9d77');box(c,a,y-11,6,6,'#667b7a');box(c,a+1,y-10,2,3,'#b1c2b3');box(c,a+3,y-11,1,7,'#d6bc90');box(c,a-1,y-5,8,2,'#846a53');
 }
 roof(c,left-1,top,w+2,rh,blue);
 box(c,left+w-14,top-4,7,9,'#877b6e');box(c,left+w-15,top-5,9,2,'#c6b59a');box(c,left+w-13,top-5,5,1,'#68685f');
 box(c,x-7,y-1,15,2,'#b8aa8d');box(c,x-8,y+1,17,2,'#d6c9aa');
}
function wheel(c,x,y,r,t){
 ellipse(c,x,y,r,r,'#68574d');ellipse(c,x,y,r-2,r-2,'#aa8560');ellipse(c,x,y,r-4,r-4,'#606d60');
 for(let i=0;i<8;i++){const a=i*Math.PI/4+t;for(let j=2;j<=r;j++)box(c,x+Math.cos(a)*j,y+Math.sin(a)*j,2,2,'#b39369');}
 box(c,x-2,y-2,5,5,'#685949');box(c,x-1,y-1,2,2,'#dbbf88');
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
function object(c,p,colors){
 const x=(p.x+p.w/2)*T,y=(p.y+p.h)*T;
 switch(p.type){
 case 'millhouse':house(c,x,y,60);wheel(c,x-26,y-6,11,0);break;
 case 'post':house(c,x,y,52,true);fence(c,x+15,y+2,13);break;
 case 'cottage':house(c,x,y,40);break;
 case 'appletree':
  tree(c,x,y,36,colors,p.x+p.y);for(const [dx,dy] of [[-8,-18],[4,-26],[8,-13],[-2,-16]]){box(c,x+dx,y+dy,3,3,'#ba6a58');box(c,x+dx,y+dy,1,1,'#efba80');}break;
 case 'warehouse':house(c,x,y,44,true);cart(c,x+14,y+3,17);break;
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
 case 'tree':tree(c,x,y,40,colors,p.x+p.y);break;
 case 'wheel':wheel(c,x,y-7,11,0);break;
 case 'crates':case 'cart':cart(c,x,y,26);break;
 case 'kiln':house(c,x,y,31);box(c,x+5,y-26,7,15,'#887b70');break;
 case 'hull':poly(c,[[x-17,y-11],[x+17,y-13],[x+11,y],[x-8,y]],'#8b7057');box(c,x-11,y-8,23,2,'#c4a478');break;
 case 'hoist':box(c,x-9,y-26,4,26,'#856b57');box(c,x-10,y-26,23,3,'#ac916a');box(c,x+7,y-24,1,15,'#807158');wheel(c,x+7,y-8,4,0);break;
 case 'frame':fence(c,x-14,y-6,28);fence(c,x-14,y+1,28);break;
 case 'reeds':case 'hay':for(let i=0;i<4;i++){ellipse(c,x-8+i*5,y-4,5,4,'#bca566');box(c,x-7+i*5,y-9,2,7,'#d4c18a');}break;
 default:boulder(c,x-5,y-1,21);boulder(c,x+8,y+1,13);
 }
}
function roadSurface(s){
 const map=s.map,p=themes[map.site.biome],cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const c=cv.getContext('2d'),terrain=map.terrain,seed=map.seed;c.imageSmoothingEnabled=false;
 const water='#79aaa9',shore='#c2cab0';
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const px=x*T,py=y*T,v=terrain[y][x],n=noise(x,y,seed);
  if(v==='water'||v==='bridge'){
   box(c,px,py,16,16,water);
   for(let j=0;j<3;j++)box(c,px+Math.floor(noise(x,y,j+1)*12),py+j*6+1,2+(j%2)*2,1,j===2?'#9fc4b8':'#87b4b0');
   if(!['water','bridge'].includes(terrain[y-1]?.[x])){box(c,px,py,16,3,'#7c917b');box(c,px,py+3,16,2,shore);}
   if(!['water','bridge'].includes(terrain[y]?.[x-1]))box(c,px,py,2,16,shore);
   if(v==='bridge'){
    const across=terrain[y]?.[x-1]==='bridge'||terrain[y]?.[x+1]==='bridge';
    box(c,px,py+1,16,14,'#987c5d');
    for(let i=1;i<16;i+=4)if(across)box(c,px+i,py+2,2,12,'#c4a67b');else box(c,px+1,py+i,14,2,'#c4a67b');
    if(across&&['stonebridge','viaduct'].includes(map.site.id)){
     box(c,px,py,16,16,'#b3ac96');box(c,px,py+12,16,3,'#928e81');box(c,px,py,16,2,'#d5cbb3');
     for(let j=0;j<2;j++){box(c,px+4+j*8,py+3,1,4,'#9e9b8c');box(c,px+j*8,py+8,1,4,'#a29e8f');}
    }else if(across){box(c,px,py,16,2,'#776950');box(c,px,py+14,16,2,'#897557');}
   }
  }else if(v==='drop'||v==='cliff'){box(c,px,py,16,16,v==='drop'?'#696b77':'#a29b83');box(c,px,py,16,3,'#b5b197');box(c,px+3+n*8,py+5,1,7,'#8d897c');}
  else{
   box(c,px,py,16,16,p[0]);
   if(v==='path'||v==='steps'||v==='railpath'){
    box(c,px,py,16,16,p[7]);
    // Irregular paper-thin margins marry the path to the turf at native pixels.
    const pathlike=t=>['path','bridge','steps','railpath'].includes(t);
    for(let j=0;j<4;j++){
     const bite=j%2===0?2:1;
     if(!pathlike(terrain[y-1]?.[x]))box(c,px+j*4,py,4,bite,p[0]);
     if(!pathlike(terrain[y+1]?.[x]))box(c,px+j*4,py+16-bite,4,bite,p[0]);
     if(!pathlike(terrain[y]?.[x-1]))box(c,px,py+j*4,bite,4,p[0]);
     if(!pathlike(terrain[y]?.[x+1]))box(c,px+16-bite,py+j*4,bite,4,p[0]);
    }
    if(n>.48){box(c,px+2+n*8,py+9,3,1,'#bcac88');box(c,px+2+n*8,py+8,2,1,'#e5d9b5');}
    if(v==='steps')for(let j=1;j<16;j+=4)box(c,px,py+j,16,1,'#a39682');
   }else if(n>.43){box(c,px+5,py+11,2,2,p[1]);box(c,px+7,py+12,2,1,p[1]);box(c,px+11,py+4,2,1,p[2]);}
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
   else tree(c,px,py,Math.round(29+n*12),p,x+y*31);
  }else if(v==='grass'&&n>.945){
   const px=x*T+7,py=y*T+10;for(let j=0;j<3;j++){box(c,px-4+j*3,py-j%2*3,1,3,p[4]);box(c,px-5+j*3,py-1-j%2*3,3,2,map.site.biome==='grove'?'#dec0a1':'#e4d8a8');}
  }
 }
 const post=map.site.junction;
 box(c,post.x*T+13,post.y*T+2,2,8,'#8f785c');box(c,post.x*T+8,post.y*T-2,10,4,'#9b815e');box(c,post.x*T+9,post.y*T-2,8,1,'#ceaf7c');
 for(const o of [...map.props].sort((a,b)=>a.y+a.h-b.y-b.h))object(c,o,p);
 if(map.site.id===TOWN){
  box(c,MAIL.x*T+6,MAIL.y*T+3,3,12,'#856f52');box(c,MAIL.x*T+2,MAIL.y*T,12,8,'#9d6457');box(c,MAIL.x*T+3,MAIL.y*T+2,9,2,'#e2be88');
  fence(c,17*T,11*T+8,32);fence(c,7*T,6*T+5,19);
 }
 if(map.site.id===ROOT){
  const x=HEART.x*T+8,y=HEART.y*T+12;tree(c,x,y,58,p,53);
  box(c,x-6,y-13,13,15,'#474f4b');for(let i=0;i<6;i++)box(c,x-11+i*4,y-15,3,2,s.broken[i]?'#7d897c':'#ebbd83');
 }
 return cv;
}
export {roadSurface};
export function roadDetail(c,s,art){
 const {site}=s.map;
 if(site.id===TOWN){
  const e=ERPIN;c.drawImage(art.erpin,30,16,102,126,e.x*T-4,e.y*T-13,22,27);
  const mill=s.map.props.find(o=>o.type==='millhouse');
  if(mill)wheel(c,(mill.x+2)*T-26,(mill.y+mill.h)*T-6,11,s.clock*.42);
 }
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
