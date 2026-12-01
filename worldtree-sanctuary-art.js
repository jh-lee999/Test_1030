import {rect,shape,oval} from './worldtree-pixels.js?v=elias1';

// Each object has its own 32-pixel silhouette. Cache it after the first draw.
const cache=new Map();
const ink='#554953', gold='#cb9553',lit='#f6d892';
function stroke(c,points,color,width=1){
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[tx,ty]=points[i],steps=Math.max(Math.abs(tx-x),Math.abs(ty-y),1);
  for(let j=0;j<=steps;j++)rect(c,x+(tx-x)*j/steps,y+(ty-y)*j/steps,width,width,color);
 }
}
function gem(c,x,y,s,color='#91bccc'){
 shape(c,[[x,y-s],[x+s,y-1],[x+s-1,y+2],[x,y+s],[x-s,y+1],[x-s,y-1]],ink);
 shape(c,[[x,y-s+1],[x+s-1,y],[x,y+s-1],[x-s+1,y]],color);
 rect(c,x-1,y-s+2,2,2,'#faf1d8');
}
function raster(name,state){
 const k=name+state;
 if(cache.has(k))return cache.get(k);
 const cv=document.createElement('canvas');cv.width=32;cv.height=32;
 const c=cv.getContext('2d');
 switch(name){
 case 'crown':
  shape(c,[[2,10],[8,16],[12,6],[16,13],[21,5],[24,15],[30,8],[27,23],[22,26],[9,26],[5,23]],ink);
  shape(c,[[4,12],[9,18],[12,9],[16,16],[21,8],[24,18],[28,12],[25,22],[21,24],[10,24],[6,22]],gold);
  stroke(c,[[5,13],[9,19],[12,11],[16,17],[21,10],[24,19],[27,15]],lit);
  stroke(c,[[6,21],[11,23],[21,23],[26,21]],lit);gem(c,16,19,5);break;
 case 'bow':
  stroke(c,[[5,25],[16,25],[22,21],[25,15],[25,6],[23,3]],ink,3);
  stroke(c,[[6,25],[15,25],[21,21],[25,14],[25,5]],gold,2);
  stroke(c,[[8,25],[16,24],[20,21]],lit);stroke(c,[[6,25],[24,5]],'#e7d7b7');
  stroke(c,[[4,27],[23,8]],'#856b55');shape(c,[[20,8],[26,5],[24,11]],'#abc6c2');rect(c,17,23,4,2,'#9a6559');break;
 case 'swordRelic':
  shape(c,[[9,23],[10,17],[23,4],[29,2],[26,11],[14,22]],ink);
  shape(c,[[11,20],[13,16],[26,5],[23,11],[14,20]],'#e89369');stroke(c,[[12,20],[24,8],[27,4]],'#fff0a4',2);
  stroke(c,[[4,27],[10,21]],ink,4);stroke(c,[[5,27],[11,20]],gold,2);stroke(c,[[5,17],[8,16],[17,25],[16,27]],ink,2);stroke(c,[[6,17],[9,18],[15,24]],lit,2);break;
 case 'cloak':
  shape(c,[[12,4],[19,3],[23,7],[25,15],[30,26],[24,28],[17,25],[11,29],[3,27],[7,18],[8,10]],ink);
  shape(c,[[12,8],[20,6],[23,12],[23,17],[27,25],[21,25],[17,21],[10,26],[6,25],[10,13]],'#866d99');
  shape(c,[[12,9],[17,7],[12,23],[8,25]],'#ae94ab');shape(c,[[18,10],[19,19],[24,24],[19,22]],'#625771');gem(c,16,10,3,lit);break;
 case 'rope':{
  const loop=[[8,24],[7,21],[10,18],[18,15],[23,11],[23,7],[20,4],[15,4],[11,7],[10,11],[12,15],[16,18],[19,21],[19,25],[15,28],[12,28]];
  stroke(c,loop,'#6e4349',4);stroke(c,loop,'#b75d57',3);for(let i=1;i<loop.length;i++)rect(c,loop[i][0],loop[i][1],2,1,'#f1a57a');break;}
 case 'staff':
  stroke(c,[[7,28],[14,19],[18,11],[19,6]],ink,4);stroke(c,[[8,28],[15,19],[18,12],[20,6]],gold,2);
  shape(c,[[11,9],[14,4],[20,2],[27,5],[26,11],[20,15],[15,14]],ink);
  shape(c,[[13,9],[16,6],[20,4],[25,5],[24,10],[20,13],[16,12]],'#a99b8a');stroke(c,[[14,8],[17,10],[20,10],[24,7]],'#574e62');rect(c,18,5,3,1,lit);break;
 case 'thorn':
  for(const [dx,dy] of [[0,1],[0,9],[-2,-5]]){
   const vine=[[2,20+dy],[7,16+dy],[13,16+dy],[19,11+dy],[24,12+dy],[28,8+dy]].map(([x,y])=>[x+dx,y]);
   stroke(c,vine,'#435f50',3);stroke(c,vine,'#72885b',1);
   for(const i of [1,3,4]){const [x,y]=vine[i];shape(c,[[x-1,y+1],[x-3,y-5],[x+2,y]],'#946f58');}
  }break;
 case 'flower':{
  const color=state?'#f3d28b':'#dd7881';
  stroke(c,[[15,30],[17,24],[15,16]],'#477751',2);
  shape(c,[[16,25],[21,20],[26,19],[24,24],[18,26]],'#7a9e55');
  for(const [x,y] of [[10,14],[13,8],[19,8],[23,14],[18,18],[12,18]]){
   oval(c,x,y,5,4,'#986668');oval(c,x-1,y-1,4,3,color);rect(c,x-2,y-2,2,1,'#ffe2bd');
  }oval(c,16,13,3,3,'#dfa760');rect(c,15,12,2,2,'#fff2aa');break;}
 case 'anchor':
  shape(c,[[10,29],[11,24],[13,22],[12,14],[18,13],[20,22],[23,26],[23,29]],ink);
  rect(c,14,15,3,11,'#a58b68');oval(c,16,11,8,8,'#716454');oval(c,16,10,7,7,gold);
  c.clearRect(13,7,6,6);stroke(c,[[11,9],[12,6],[15,5],[18,5]],lit,1);break;
 case 'leaf':
  shape(c,[[2,22],[5,15],[13,8],[24,6],[30,4],[29,14],[22,22],[12,26],[5,25]],'#416956');
  shape(c,[[4,21],[7,15],[15,9],[27,7],[23,15],[14,22],[6,24]],'#84aa62');
  stroke(c,[[3,25],[12,20],[20,14],[26,8]],'#d0d58a');stroke(c,[[12,20],[12,14]],'#adc575');stroke(c,[[19,15],[23,15]],'#527e58');break;
 case 'crystal':
  gem(c,15,16,12,state?'#9be3df':'#7b9bb3');stroke(c,[[15,7],[21,16],[15,24]],'#b6e2dc');rect(c,12,14,2,4,'#d6ece4');break;
 case 'fire':
  shape(c,[[5,20],[26,20],[24,24],[19,26],[20,29],[10,29],[12,25],[7,24]],ink);
  rect(c,7,21,17,2,'#b39770');rect(c,11,27,9,2,'#a38b70');
  if(state){shape(c,[[9,19],[8,15],[12,10],[13,4],[17,10],[18,6],[23,13],[22,19],[18,22],[13,22]],'#ce7656');shape(c,[[12,19],[13,14],[16,12],[18,15],[19,18],[17,21],[14,21]],'#f4c16f');rect(c,15,17,2,3,'#fff1b4');}
  else{stroke(c,[[9,18],[19,16],[22,18]],'#776459',3);rect(c,13,17,4,1,'#a99481');}break;
 case 'bell':
  shape(c,[[13,6],[17,5],[20,9],[23,12],[23,19],[27,23],[27,25],[5,25],[5,23],[9,19],[9,13],[12,9]],ink);
  shape(c,[[14,9],[17,8],[21,13],[21,20],[24,23],[8,23],[12,20],[12,13]],gold);rect(c,11,22,12,1,lit);rect(c,14,12,2,6,lit);oval(c,16,26,2,2,'#9a7958');break;
 case 'chest':case 'openChest':
  rect(c,4,12,24,15,'#675448');rect(c,6,14,20,11,'#ab7a52');
  shape(c,[[4,14],[5,8],[9,5],[23,5],[27,9],[28,14]],'#765a48');
  shape(c,[[6,12],[8,8],[10,7],[22,7],[25,10],[26,12]],name==='chest'?'#c99059':'#947351');
  rect(c,5,14,22,3,name==='chest'?'#dda95f':'#514b43');for(const x of [8,22])rect(c,x,7,2,17,'#d3ab71');
  if(name==='chest'){rect(c,13,14,6,6,'#826449');rect(c,14,14,4,4,lit);rect(c,15,16,1,2,'#826449');}break;
 case 'urn':
  shape(c,[[11,7],[22,7],[21,13],[25,18],[24,25],[20,28],[11,28],[7,24],[7,18],[12,12]],'#826b60');oval(c,16,20,7,6,'#b89372');rect(c,10,8,12,2,'#d4b488');rect(c,12,18,2,4,'#d4b488');break;
 case 'ore':
  for(const [x,y,r] of [[9,21,6],[16,14,9],[23,21,6]])gem(c,x,y,r,'#a6a0c7');break;
 case 'crate':
  rect(c,4,5,23,23,'#79604b');rect(c,6,7,19,18,'#bd9264');for(const y of [8,15,22])rect(c,7,y,16,1,'#a68058');
  stroke(c,[[6,24],[22,8]],'#e0b380',3);rect(c,5,5,21,2,'#d6aa77');break;
 case 'coil':
  oval(c,15,20,11,6,'#9d7b54');oval(c,15,19,8,4,'#d2ac77');oval(c,14,18,4,2,'#927853');stroke(c,[[21,22],[24,24],[27,22]],lit,2);break;
 }
 cache.set(k,cv);return cv;
}
export function object32(c,name,x,base,state=false,size=16){
 const im=raster(name,Number(state));c.drawImage(im,x-size/2,base-size,size,size);
}
export function doorway32(c,p,theme){
 const x=p.x*16+8,y=p.y*16+15;c.save();c.translate(x,y);c.scale(.5,.5);
 oval(c,0,1,20,3,'#56534955');shape(c,[[-20,0],[-20,-20],[-15,-29],[-6,-34],[6,-34],[16,-29],[20,-21],[20,0]],'#5a5455');
 shape(c,[[-16,0],[-16,-18],[-12,-25],[-5,-29],[5,-29],[12,-25],[16,-18],[16,0]],theme.stone);
 shape(c,[[-10,0],[-10,-16],[-7,-22],[-2,-24],[5,-23],[10,-16],[10,0]],'#3e4346');
 for(const d of [-1,1])for(let i=0;i<3;i++){
  rect(c,d<0?-19:11,-7-i*7,8,6,theme.ground);rect(c,d<0?-18:12,-7-i*7,6,1,theme.color);
 }
 gem(c,0,-29,4,theme.color);rect(c,-13,-2,26,3,'#c3b299');rect(c,-16,1,32,2,'#a59884');c.restore();
}
export function uros32(c,b,t,pos=b.p){
 const x=pos.x*16+8,y=pos.y*16+8,stun=b.phase==='stun',coil=stun?2:0;
 c.save();c.translate(x,y);c.scale(b.dx<0?-.65:.65,.65);
 oval(c,0,12,25,5,'#50485044');
 // One tapered body curls behind the head. Draw each cross-section tail first.
 const spine=[[25,-2],[27,4],[25,10],[18,14],[6,16],[-7,16],[-17,12],[-19,7],[-13,3],[-1,4],[9,6],[15,3],[13,-1],[6,-3],[0,-7]];
 for(let i=1;i<spine.length;i++){
  const [ax,ay]=spine[i-1],[bx,by]=spine[i],steps=Math.max(Math.abs(ax-bx),Math.abs(ay-by));
  for(let j=0;j<steps;j++){
   const u=j/steps,r=Math.min(6,1+Math.floor((i+u)*.67));
   const cx=Math.round(ax+(bx-ax)*u+Math.sin(t*3+i*.5)*.8),cy=Math.round(ay+(by-ay)*u);
   oval(c,cx,cy,r,r,'#8c7c86');oval(c,cx,cy-1,Math.max(1,r-1),Math.max(1,r-1),'#dfd4bc');
   if(j%5===0&&r>3)rect(c,cx-2,cy-3,2,1,'#f8ebcf');
  }
 }
 c.translate(0,coil);shape(c,[[-15,-15],[-13,-23],[-10,-22],[-7,-19],[-2,-21],[4,-20],[10,-24],[13,-23],[12,-15],[16,-11],[15,-5],[8,0],[1,2],[-8,0],[-14,-4],[-16,-9]],'#665967');
 shape(c,[[-13,-14],[-11,-20],[-7,-17],[0,-19],[6,-17],[11,-20],[10,-14],[14,-9],[12,-5],[5,-1],[-3,0],[-11,-3],[-14,-8]],'#cfbfb6');
 shape(c,[[-11,-12],[-6,-16],[1,-17],[7,-15],[11,-10],[7,-4],[1,-2],[-6,-4]],'#f5e8d0');
 for(const d of [-1,1]){const eyeX=d<0?-10:6;rect(c,eyeX,-10,5,3,stun?'#f1bb67':'#914959');rect(c,eyeX+2,-10,1,3,'#574752');}
 gem(c,0,-13,stun?4:3,stun?'#ffd779':'#c88b8a');rect(c,-2,-3,1,1,'#957b7b');rect(c,3,-4,1,1,'#957b7b');
 c.restore();
}
