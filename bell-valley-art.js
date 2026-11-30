import {rooms,tile,T,find,flooded} from './bell-valley-world.js';
export {paintSeed,paintDrop} from './dewtrail-art.js';
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function oval(c,x,y,w,h,col){for(let i=-h;i<=h;i++){const a=Math.round(w*Math.sqrt(1-i*i/(h*h)));rect(c,x-a,y+i,a*2+1,1,col);}}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function beam(c,x,y,points,col){poly(c,points.map(([a,b])=>[x+a,y+b]),col);}
function building(c,x,y,mill){
 const wall=mill?'#d7ba86':'#edc78c',roof=mill?'#668c78':'#b56646';
 oval(c,x+2,y+3,29,7,'#69835b');rect(c,x-22,y-28,44,32,'#594b3d');rect(c,x-20,y-26,40,27,wall);
 for(const dx of [-19,-6,18])rect(c,x+dx,y-26,3,28,'#846348');
 rect(c,x-18,y-4,37,4,'#a4825d');rect(c,x+3,y-14,9,17,'#544b41');rect(c,x-16,y-17,7,8,'#526861');rect(c,x-15,y-15,3,3,'#b9d5ac');
 beam(c,x,y,[[-28,-25],[-18,-48],[15,-48],[28,-25],[26,-21],[-27,-21]],'#4d5143');
 beam(c,x,y,[[-26,-26],[-16,-46],[14,-46],[25,-26]],roof);
 for(let row=0;row<4;row++){const left=-17-row*2;for(let i=left;i<16+row*2;i+=6){rect(c,x+i,y-44+row*5,5,2,mill?'#92ab88':'#d69161');rect(c,x+i+2,y-42+row*5,4,1,mill?'#587965':'#9a5a43');}}
 rect(c,x-19,y-48,35,3,mill?'#b0b894':'#e0a671');
 if(mill){rect(c,x+13,y-46,6,12,'#80745f');rect(c,x+12,y-48,8,3,'#a99a7b');}
}
function canopy(c,x,y,rand){
 const sets=[['#345744','#427049','#609050','#84ab5f','#b1c87a'],['#355d4c','#4b7953','#6a9655','#91af60','#c1c878'],['#315447','#426e55','#588957','#77a360','#a5bc76']];
 const p=sets[Math.floor(rand()*sets.length)],jx=Math.floor(rand()*5)-2;
 oval(c,x+3,y+4,14,5,'#5e8055');rect(c,x-4,y-7,8,13,'#73563f');rect(c,x-3,y,2,5,'#aa8a5e');
 for(const [dx,dy,w,h] of [[-7,-8,10,8],[6,-9,11,9],[-1,-16,13,11],[jx,-23,9,7]]){
   oval(c,x+dx,y+dy,w,h,p[0]);oval(c,x+dx-1,y+dy-2,w-1,h-1,p[1]);oval(c,x+dx-2,y+dy-3,w-2,h-3,p[2]);
   for(let j=0;j<7;j++){const a=x+dx-w/2+rand()*w,b=y+dy-h/2+rand()*h/2;rect(c,a,b,3,2,p[3]);rect(c,a+2,b-1,2,1,p[j%3===0?4:3]);}
 }
}
function stone(c,x,y,vault,rand){
 const p=vault?['#343d53','#525973','#738096','#9fa8aa']:['#4b4142','#735a4c','#92755a','#b59973'];
 beam(c,x,y,[[-13,11],[-13,-7],[-6,-15],[7,-16],[12,-8],[12,9],[7,12]],p[0]);
 beam(c,x,y,[[-12,-7],[-6,-14],[7,-15],[12,-8],[5,-3],[-8,-2]],p[2]);rect(c,x-7,y-12,8,2,p[3]);
 if(vault){rect(c,x-11,y,22,2,p[1]);rect(c,x+2,y+2,2,8,p[1]);}
 else {for(let i=0;i<3;i++){const a=x-8+rand()*15;rect(c,a,y-3,2,8,p[1]);}if(rand()<.25){oval(c,x-5,y,4,2,'#cf9675');rect(c,x-5,y+2,2,3,'#b5a07b');}}
}
function stump(c,x,y){
 oval(c,x+1,y+2,13,5,'#6d8156');beam(c,x,y,[[-12,4],[-9,-2],[-8,-12],[9,-12],[10,-1],[14,4],[6,4],[0,2],[-5,6]],'#78573a');
 rect(c,x-6,y-9,3,11,'#ba8951');oval(c,x,y-12,10,4,'#d3aa6b');oval(c,x,y-12,6,2,'#a9824e');rect(c,x-3,y-13,6,1,'#efd096');
 for(const dx of [-8,5]){rect(c,x+dx,y-19,2,7,'#5c7e4b');oval(c,x+dx,y-20,3,2,'#f7d988');rect(c,x+dx,y-21,2,2,'#dc9a65');}
}
function stones(c,x,y){oval(c,x,y+3,9,4,'#456b67');oval(c,x-1,y,9,4,'#97a998');rect(c,x-5,y-2,8,1,'#c6c7a5');}
function bell(c,x,y,done){
 for(let i=0;i<3;i++)rect(c,x-17+i*2,y+4-i*3,35-i*4,3,['#777965','#a6a288','#c6bb95'][i]);
 for(const dx of [-12,10]){rect(c,x+dx,y-20,4,24,'#665246');rect(c,x+dx+1,y-18,1,18,'#b69366');}
 beam(c,x,y,[[-19,-19],[-12,-27],[2,-34],[19,-22],[19,-19]],'#485b54');beam(c,x,y,[[-16,-22],[2,-32],[15,-23],[9,-23],[1,-27],[-8,-22]],'#80a18b');
 rect(c,x-15,y-20,31,3,'#ac8759');rect(c,x,y-18,2,5,'#735941');
 beam(c,x,y,[[-3,-14],[3,-14],[4,-8],[7,-5],[7,-3],[-7,-3],[-7,-5],[-4,-8]],'#d9a851');
 rect(c,x-2,y-12,2,6,'#ffe3a0');if(done)oval(c,x,y,2,2,'#8ce3d4');
}
function target(c,x,y,t,s){
 const r=(a,b,w,h,col)=>rect(c,x+a,y+b,w,h,col);
 if(t==='S'||t==='T')stump(c,x,y);
 if(t==='G')bell(c,x,y,s.done);
 if(t==='D'||t==='E'||t==='C'){
   const shut=(s.area==='valley'&&t==='C'||s.area==='pump'&&t==='E')&&!s.drained;
   oval(c,x,y,11,6,'#68755b');oval(c,x,y-1,8,5,'#474d48');oval(c,x,y,6,3,'#293e3e');
   for(let i=-1;i<=1;i++)r(i*5-2,-7+Math.abs(i)*2,4,3,'#bbac80');
   if(shut){r(-8,-1,17,3,'#82aeb1');r(-6,3,13,1,'#b2d3c8');}
 }
 if(t==='P'){oval(c,x,y,9,5,'#706653');oval(c,x,y-2,7,3,s.leaves?'#b4bf76':'#c8ac7b');oval(c,x,y-2,4,2,'#76684f');}
 if(t==='B'&&s.leaves){for(let i=-1;i<=1;i++){oval(c,x+i*8,y+1,6,5,'#456f58');oval(c,x+i*8,y-1,6,4,'#8aac72');r(i*8-3,-2,7,1,'#c3cd85');}}
 if(t==='W'){r(-4,-18,8,22,'#665143');oval(c,x,y-8,10,8,'#725841');oval(c,x,y-9,7,5,'#ae8860');r(-12,-10,24,3,'#d2ac77');r(-2,-19,4,20,'#c8a26c');oval(c,x,y-9,3,2,s.drained?'#90bd94':'#cb7161');}
 if(t==='L'){r(-5,0,11,4,'#766650');r(-1,-11,3,13,'#685645');r(s.shortcut?0:-5,-13,6,4,'#d4a665');}
 if(t==='A'||t==='M'){oval(c,x,y+1,8,4,'#746459');const clockwise=t==='M'&&!s.mirror;
   for(let j=0;j<12;j++){const a=clockwise?j-6:6-j;r(a,-13+j,4,3,'#62878c');r(a,-14+j,3,2,'#c3e4da');}
 }
 if(t==='F'){r(-2,-4,4,10,'#648477');for(const [a,b] of [[-5,-8],[4,-8],[0,-13],[0,-4]])oval(c,x+a,y+b,4,3,'#d2afbd');oval(c,x,y-8,3,2,'#edd49d');}
 if(t==='Q'&&!s.pearl){oval(c,x,y,6,4,'#aa9274');oval(c,x,y-2,5,3,'#f4dab8');r(-2,-4,2,3,'#fff3dc');}
}
export function paintGround(s){
 const a=s.area,room=rooms[a],out=a==='valley',v=a==='vault',rand=rng(6421);
 const surface=document.createElement('canvas');surface.width=room.width*T;surface.height=room.height*T;
 const c=surface.getContext('2d');
 const water=t=>'~JVBF'.includes(t)||(t==='z'&&!s.drained);
 for(let y=0;y<room.height;y++)for(let x=0;x<room.width;x++){
   const t=flooded(s,x,y)?'~':tile(a,x,y),px=x*T,py=y*T;
   const base=water(t)?(v?'#476179':out?'#60999c':'#487d7a'):out?'#a7be79':v?'#7c8091':'#aa9272';
   rect(c,px,py,T,T,base);
   if(water(t)){
     for(let i=0;i<7;i++){const dx=rand()*18,dy=rand()*22;rect(c,px+dx,py+dy,3+Math.floor(rand()*4),1,v?'#74859a':'#81b1aa');}
     for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])if(!flooded(s,x+dx,y+dy)&&!water(tile(a,x+dx,y+dy))){
       const bx=px+(dx===1?21:0),by=py+(dy===1?20:0);
       rect(c,bx,by,dx?3:T,dy?4:T,'#526c59');rect(c,bx+(dx<0?3:0),by+(dy<0?4:0),dx?1:T,dy?1:T,'#bad0ac');
     }
   }else{
     for(let i=0;i<10;i++){const bx=px+rand()*22,by=py+rand()*22;rect(c,bx,by,2,1,out?'#91ac69':v?'#717584':'#988367');}
     if(t===':'||t==='L'||t==='G'){
       const path=out?'#d2bc89':v?'#a39d98':'#c2a780';
       oval(c,px+12,py+12,12,9,path);
       if(':LG'.includes(tile(a,x+1,y)))rect(c,px+12,py+4,19,17,path);
       if(':LG'.includes(tile(a,x-1,y)))rect(c,px,py+4,12,17,path);
       if(':LG'.includes(tile(a,x,y+1)))rect(c,px+3,py+12,18,12,path);
       if(':LG'.includes(tile(a,x,y-1)))rect(c,px+3,py,18,12,path);
       for(let i=0;i<4;i++)rect(c,px+4+rand()*14,py+8+rand()*8,2,1,out?'#b9a579':'#a49481');
     }else if(out&&t==='.'&&rand()<.56){
       for(let i=0;i<4;i++){const bx=px+3+rand()*16,by=py+4+rand()*15;rect(c,bx,by,1,3,'#77945b');rect(c,bx-2,by-1,4,2,rand()<.5?'#eadfb0':'#b8ce7d');}
     }else if(v){rect(c,px,py+23,T,1,'#696e7d');rect(c,px+(y%2?4:18),py,1,23,'#707480');}
   }
   if(t==='J'&&s.shortcut){rect(c,px,py+4,T,17,'#624f46');for(let i=0;i<4;i++){rect(c,px+i*6,py+5,5,14,'#bd9861');rect(c,px+i*6,py+5,4,2,'#d6ba81');}rect(c,px,py+2,T,2,'#8e7457');}
   if(t==='J'&&!s.shortcut&&(x===14||x===16)){const bx=px+(x===14?0:18);rect(c,bx,py+4,6,16,'#a3845c');rect(c,bx,py+3,6,3,'#d1af74');}
   if(t==='V'&&s.fallen||t==='z'&&s.drained)stones(c,px+12,py+13);
 }
 // Dress the tile geometry with landmarks and contiguous ground textures.
 if(out)meadowDetails(c,room,rand,s);
 if(!out)dungeonDetails(c,s,rand);
 for(let y=0;y<room.height;y++)for(let x=0;x<room.width;x++){
   const t=tile(a,x,y),px=x*T+12,py=y*T+13;
   if(t==='#'){if(out)canopy(c,px,py,rand);else stone(c,px,py,v,rand);}
   if(out&&'^Iv'.includes(t))terrace(c,px,py,t,rand);
   if(out&&x===11&&y===4)building(c,px+7,py+4,true);
   if(out&&x===3&&y===9)building(c,px,py+3,false);
   target(c,px,py,t,s);
   if(out&&t==='C')arch(c,px,py,s.drained);
   if(out&&t==='L')winch(c,px,py,s.shortcut);
   if(out&&t==='G'){for(const dx of [-21,19])lantern(c,px+dx,py-1);}
   if(a==='pump'&&t==='W'){for(const dx of [-13,13])rect(c,px+dx,py-24,3,30,'#756048');rect(c,px-15,py-25,32,3,'#c3a174');}

 }
 return surface;
}
export function wheel(c,t,drained){
 const x=12*T+10,y=4*T+8,phase=t*(drained?1.9:.3);
 c.save();c.translate(x,y);c.scale(.78,1);
 for(let j=0;j<8;j++){
   const angle=phase+j*Math.PI/4,dx=Math.cos(angle),dy=Math.sin(angle);
   c.strokeStyle='#735b46';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(dx*14,dy*14);c.stroke();
   rect(c,dx*13-3,dy*13-2,7,4,'#bf9760');
 }
 oval(c,0,0,3,3,'#d8bb85');c.restore();
}
function terrace(c,x,y,type,rand){
 const a=x-12,b=y-13;
 if(type==='I'){
   for(let j=0;j<6;j++){rect(c,a+2,b+j*4,20,3,'#bba888');rect(c,a+2,b+j*4+2,20,2,'#847d68');rect(c,a+3,b+j*4,18,1,'#d0c7a3');}
   return;
 }
 rect(c,a,b+4,24,17,'#827258');rect(c,a,b+7,24,9,'#ad986d');
 for(let i=0;i<5;i++){const k=Math.floor(rand()*20);rect(c,a+k,b+8,2,3+i,'#958161');}
 rect(c,a,b+2,24,5,'#71835b');rect(c,a,b,24,4,'#a0b67a');rect(c,a,b+19,24,2,'#756e59');
 if(type==='v'){rect(c,x-7,b,15,5,'#d4bd8e');for(let j=0;j<3;j++)rect(c,x-3+j,b+5+j,6-j*2,1,'#e8d2a0');}
}
function lantern(c,x,y){rect(c,x,y-11,2,13,'#725c47');rect(c,x-2,y-14,6,6,'#786b51');rect(c,x-1,y-13,4,3,'#f0ce7b');rect(c,x-3,y-15,8,2,'#68765f');}
function arch(c,x,y,open){
 for(let j=0;j<4;j++)for(const dx of [-11,7]){rect(c,x+dx,y-3-j*4,5,4,'#6d7d77');rect(c,x+dx,y-4-j*4,4,2,'#afb69a');}
 beam(c,x,y,[[-10,-15],[-6,-23],[4,-24],[10,-18],[10,-14],[5,-17],[2,-19],[-3,-19],[-7,-14]],'#94a38d');
 rect(c,x-3,y-23,5,6,'#c6c6a1');rect(c,x-5,y-14,11,12,'#304d4a');
 if(!open){rect(c,x-11,y-7,23,9,'#65999a');rect(c,x-8,y-7,17,2,'#b6cec0');}
}
function winch(c,x,y,lowered){
 rect(c,x-9,y+1,16,4,'#826e51');rect(c,x-6,y-9,3,11,'#72604d');rect(c,x+3,y-9,3,11,'#72604d');
 rect(c,x-6,y-8,13,5,'#ad8a59');for(let i=0;i<4;i++)rect(c,x-4+i*2,y-8,1,4,'#dac48a');
 rect(c,x+6,y-9,3,4,'#776958');rect(c,x+7,y-(lowered?8:14),2,7,'#816a52');
}
function meadowDetails(c,room,rand,s){
 // Each clearing has a distinct texture: reedy riverbanks, meadow clumps and beds by the cottage.
 for(let y=1;y<room.height-1;y++)for(let x=1;x<room.width-1;x++){
   const t=tile('valley',x,y);if(t!=='.'||flooded(s,x,y))continue;
   const a=x*T,b=y*T;
   if(tile('valley',x+1,y)==='~'||tile('valley',x-1,y)==='~'){
     const riverRight=tile('valley',x+1,y)==='~',edge=a+(riverRight?20:3);
     for(let j=0;j<6;j++){const dx=edge+rand()*5-2,dy=b+rand()*22;rect(c,dx,dy-4,1,5,'#638763');rect(c,dx+1,dy-6,1,4,'#c3bd77');}
   }
   if(rand()<.42){const ox=a+5+rand()*10,oy=b+7+rand()*10;
     oval(c,ox,oy,8,3,'#99b574');
     for(let j=0;j<11;j++){const fx=ox-7+rand()*14,fy=oy-3+rand()*6;rect(c,fx,fy-3,1,4,'#7c9c61');rect(c,fx+1,fy-1,2,2,'#a9c57d');}
   }
 }
 // Orchard fence and two rows of little bean plants beside the cottage.
 for(let i=0;i<5;i++){
   const x=28+i*9;rect(c,x,253,9,2,'#a58b62');rect(c,x,249,2,8,'#927250');rect(c,x,248,3,2,'#cfb885');
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=30+i*8,y=262+j*5;oval(c,x,y,3,1,'#9b8861');rect(c,x,y-3,1,3,'#648953');rect(c,x-2,y-4,3,2,'#779b60');
 }
 // The mill race runs out over the river. Its sluice ties the underground axle to a visible structure.
 const x=13*T,y=4*T+12;
 rect(c,x-6,y-5,29,10,'#6d6954');rect(c,x-6,y-3,29,5,'#83ae9e');
 for(const dx of [-6,19]){rect(c,x+dx,y-9,4,17,'#897357');rect(c,x+dx,y-10,4,3,'#c8ad78');}
 // Mooring piles and stone bridge abutments make the two halves of the crossing readable from spawn.
 for(const bx of [14*T-4,17*T-2])for(const dy of [1,19]){
   rect(c,bx,10*T+dy,7,5,'#7a7968');rect(c,bx,10*T+dy-1,6,3,'#b2a78a');rect(c,bx+2,10*T+dy-4,3,5,'#87694c');
 }
}
function dungeonDetails(c,s,rand){
 const {width,height}=rooms[s.area];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const t=tile(s.area,x,y);if(!'.:'.includes(t))continue;
   const a=x*T+12,b=y*T+12;
   if(s.area==='pump'&&tile('pump',x,y-1)==='#'){
     for(let k=0;k<3;k++){const dx=a-10+rand()*16,h=4+rand()*10;rect(c,dx,b-12,2,h,'#87725b');rect(c,dx+2,b-12+h,1,2,'#a78d6b');}
     if(rand()<.42){rect(c,a-3,b-3,2,5,'#cabb90');oval(c,a-2,b-4,4,2,'#c68b71');rect(c,a-4,b-5,1,1,'#efc89e');}
   }
 }
 if(s.area==='vault'){
   // Bronze channel inlays mark the firing axis even before the first ricochet.
   for(const [x,y,vertical] of [[3,7,true],[3,6,true],[3,5,true],[4,4,false],[5,4,false],[6,4,false],[7,4,false],[8,4,false],[9,3,true],[9,2,true]]){
     for(const offset of [-4,4])rect(c,x*T+12+(vertical?offset:-12),y*T+12+(vertical?-12:offset),vertical?1:24,vertical?24:1,'#ac9e77');
   }
   for(const [x,y] of [[2,8],[8,6],[14,6]])lantern(c,x*T+4,y*T+5);
 }else{
   const p=find('pump','P');
   for(let j=0;j<5;j++){rect(c,(p.x+j)*T+10,p.y*T+17,23,1,'#a58e65');}
 }
}
export function waterMotion(c,s,time,cx,cy){
 const x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T));
 const room=rooms[s.area];
 for(let y=y0;y<Math.min(room.height,y0+13);y++)for(let x=x0;x<Math.min(room.width,x0+20);x++){
   const t=tile(s.area,x,y);if(t!=='~'&&!flooded(s,x,y))continue;
   const phase=(time*.6+x*.37+y*.71)%1;
   if(phase<.58){const a=x*T+4+(x*y%8),b=y*T+4+Math.floor(phase*12);rect(c,a,b,2+Math.floor(Math.sin(phase*5)*5),1,s.area==='vault'?'#8496a3':'#a9c9b7');}
 }
 if(s.area==='valley'){
   const x=13*T+17,y=4*T+16;
   for(let i=0;i<4;i++){const dy=(time*(s.drained?24:10)+i*4)%15;rect(c,x+i*2,y+dy,2,5,'#c5dbbf');}
 }
}
