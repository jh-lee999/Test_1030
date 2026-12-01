// Existing maps and collisions use 16 design units per cell. Paint two native
// pixels per unit, including half-unit details, for a 32-pixel terrain tile.
export const DENSITY=2, TILE=32;
export function artSurface(columns,rows){
 const surface=document.createElement('canvas');surface.width=columns*TILE;surface.height=rows*TILE;
 const ctx=surface.getContext('2d');ctx.scale(DENSITY,DENSITY);ctx.imageSmoothingEnabled=false;return surface;
}
function rect(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
}
// Scan-convert the silhouettes so roof diagonals and leaf tips stay on the native grid.
function shape(c,points,color){
 const ys=points.map(p=>p[1]),bottom=Math.max(...ys);c.fillStyle=color;
 for(let y=Math.min(...ys);y<bottom;y++){
  const hits=[];
  for(let i=0;i<points.length;i++){
   const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length],mid=y+.5;
   if((y1<=mid&&mid<y2)||(y2<=mid&&mid<y1))hits.push(x1+(mid-y1)*(x2-x1)/(y2-y1));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i+1<hits.length;i+=2){const left=Math.ceil(hits[i]-.5);c.fillRect(left,y,Math.ceil(hits[i+1]-.5)-left,1);}
 }
}
function oval(c,x,y,rx,ry,color){
 c.fillStyle=color;
 for(let i=-ry;i<=ry;i++){
  const n=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));c.fillRect(x-n,y+i,2*n+1,1);
 }
}
function hash(x,y,k=1){let h=Math.imul(x+k*137,6329)^Math.imul(y+791,11939);h=Math.imul(h^(h>>>11),0x45d9f3b);return (h^(h>>>16))>>>0;}
export const palettes={
 meadow:['#9dc777','#83b573','#bad889','#365e54','#548761','#76a962','#a9cf73','#e3c78e'],
 grove:['#92bc71','#78a86a','#bbd887','#305a50','#48825a','#71a05c','#a5c967','#dec388'],
 rail:['#a4bca4','#85aa9c','#bdd0b2','#546657','#7f925c','#a9b56a','#cbd07d','#bdc8b4'],
 mine:['#aca294','#958780','#c0ac93','#495b64','#64796f','#859782','#abb69b','#c7b99f'],
 glass:['#9eacac','#8997a5','#b8c2ae','#46695e','#689477','#93af83','#bdd199','#c7b5b9'],
 coast:['#a0c3a1','#89b198','#c1d5aa','#37645e','#538d78','#84b59a','#bbd4a4','#e0cda3'],
 heights:['#a4c8bd','#8db6b1','#c4d9c2','#4b6972','#678f83','#91ad91','#bbcba3','#d2d1b8'],
 root:['#869d86','#738d7f','#a7b593','#354e50','#4f6f60','#78907b','#a1b38e','#bcae91']
};
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function mix(a,b,t){return a.map((n,i)=>Math.round(n+(b[i]-n)*t));}
function textureColors(p){
 const g=rgb(p[0]),sand=rgb(p[7]);
 return [g,mix(g,rgb(p[1]),.26),mix(g,rgb(p[2]),.22),sand,mix(sand,[158,124,85],.45),
  mix(sand,[244,229,182],.46),[92,158,161],[116,177,174],[159,200,185],[202,219,182],
  [91,119,94],[121,150,105],[82,83,99],[96,95,105]];
}
const maskOf=t=>t==='water'||t==='bridge'?1:t==='path'||t==='steps'||t==='railpath'?2:t==='drop'?4:0;
// Interpolate the four surrounding cell centres. Two narrow contour bands draw
// the soil and foam at the shore, including convex and concave bends.
export function fieldGround(c,terrain,p,seed){
 const rows=terrain.length,cols=terrain[0].length,width=cols*TILE,height=rows*TILE;
 const colors=textureColors(p),img=c.createImageData(width,height),data=new Uint32Array(img.data.buffer);
 const packed=colors.map(([r,g,b])=>(0xff000000|(b<<16)|(g<<8)|r)>>>0);
 const masks=terrain.map(row=>row.map(maskOf)),clamp=(n,max)=>Math.min(max,Math.max(0,n));
 const soft=Array.from({length:width+height},(_,i)=>Math.sin(i*.032+seed)*.52+Math.sin(i*.081)*.23);
 const wave=Array.from({length:width+height},(_,i)=>Math.sin(i*.23+seed)*.021+Math.sin(i*.075)*.031);
 for(let y=0;y<height;y++){
  const by=Math.floor((y-16)/32),ty=(y-16)/32-by;
  const top=masks[clamp(by,rows-1)],bot=masks[clamp(by+1,rows-1)];
  for(let x=0;x<width;x++){
   const bx=Math.floor((x-16)/32),tx=(x-16)/32-bx,i=clamp(bx,cols-1),j=clamp(bx+1,cols-1);
   const a=top[i],b=top[j],d=bot[i],e=bot[j],nw=(1-tx)*(1-ty),ne=tx*(1-ty),sw=(1-tx)*ty,se=tx*ty;
   const water=(a===1?nw:0)+(b===1?ne:0)+(d===1?sw:0)+(e===1?se:0);
   const path=(a===2?nw:0)+(b===2?ne:0)+(d===2?sw:0)+(e===2?se:0);
   const drop=(a===4?nw:0)+(b===4?ne:0)+(d===4?sw:0)+(e===4?se:0);
   const wobble=wave[x+y],turf=soft[x]+soft[y+width/2]+soft[(x+y)>>1];
   let k=turf<-.92?1:turf>1.08?2:0;
   if(drop>.49+wobble)k=drop>.63?12:13;
   else if(water>.43+wobble){
    if(water<.49+wobble)k=11;
    else if(water<.55+wobble)k=10;
    else if(water<.59+wobble)k=9;
    else if(water<.67+wobble)k=8;
    else k=water<.79+wobble?7:6;
   }else if(path>.39+wobble)k=path<.44+wobble?4:path<.48+wobble?5:3;
   data[y*width+x]=packed[k];
  }
 }
 // putImageData writes native device pixels, independently of the design-unit transform.
 c.putImageData(img,0,0);
 c.save();c.scale(.5,.5);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const v=terrain[y][x],h=hash(x,y,seed),px=x*TILE,py=y*TILE;
  if(v==='grass'||v==='wood'||v==='tree'||v==='house'||v==='beds'){
   for(let n=0;n<3;n++){
    const a=px+4+hash(x,n+y,seed+n)%24,b=py+5+hash(n+x,y,seed+4)%22;
    if((h+n)%3===0){
     rect(c,a,b,4,1,p[1]);rect(c,a+1,b-2,1,2,p[1]);rect(c,a+3,b-3,1,3,p[2]);rect(c,a+4,b-4,1,2,p[2]);
    }else if((h+n)%4===0){rect(c,a,b,2,1,p[2]);rect(c,a+3,b+1,1,1,p[1]);}
   }
  }else if(v==='water'){
   const a=px+4+h%17,b=py+9+(h>>>4)%14;
   rect(c,a,b,5,1,'#80b2b5');rect(c,a+5,b-1,3,1,'#96c9c3');
   if(h%3===0){
    rect(c,a-4,b-1,4,1,'#83b6b6');rect(c,a-6,b-2,2,1,'#80b2b5');rect(c,a+1,b+3,5,1,'#579699');
    rect(c,a-2,b+2,3,1,'#63a1a5');
   }
  }else if(v==='path'||v==='railpath'){
   if(h%3!==0){const a=px+9+(h%12),b=py+10+((h>>>5)%11);rect(c,a,b,4,1,'#b6a078');rect(c,a+1,b-1,2,1,'#f2dab0');rect(c,a-4,b+3,1,1,'#c6ad82');}
  }
 }
 c.restore();
}
const canopies=new Map();
function canopy(colors,variant){
 const key=colors[3]+variant;
 if(canopies.has(key))return canopies.get(key);
 const cv=document.createElement('canvas');cv.width=76;cv.height=83;
 const c=cv.getContext('2d'),[, ,sun,deep,shade,leaf,light]=colors;
 oval(c,38,74,27,5,'#405a493c');
 shape(c,[[36,44],[44,43],[42,60],[46,69],[54,74],[47,74],[43,72],[44,77],[37,75],[30,77],[32,72],[24,74],[31,67]],'#65594b');
 shape(c,[[36,50],[40,48],[38,64],[40,70],[37,75],[34,72]],'#a08358');
 shape(c,[[40,58],[54,44],[57,45],[48,57],[41,64]],'#78664e');
 const clusters=[[22,40,17],[49,41,18],[36,48,16],[14,33,12],[60,31,12],[36,28,20],[20,22,13],[52,21,14],[35,14,13]];
 for(let i=0;i<clusters.length;i++){
  const [xx,yy,r]=clusters[i],x=xx+(variant===1?((i%3)-1)*2:0),y=yy+(variant===2?((i%3)-1)*2:0);
  const points=[[0,-.88],[.44,-.80],[.54,-.6],[.80,-.53],[.86,-.29],[1,-.16],[.92,.15],[1,.25],[.78,.47],[.65,.48],[.52,.70],[.28,.65],[.12,.83],[-.13,.76],[-.31,.84],[-.53,.63],[-.72,.61],[-.71,.42],[-.95,.29],[-.90,.06],[-1,-.1],[-.82,-.30],[-.82,-.5],[-.53,-.55],[-.39,-.75]];
  const spray=(dx,dy,s,color)=>shape(c,points.map(([a,b])=>[Math.round(x+dx+a*r*s),Math.round(y+dy+b*r*s)]),color);
  spray(0,2,1,deep);spray(0,0,.97,shade);spray(-2,-2,.81,leaf);
  // Light catches separate pointed leaf fans on the northwest side.
  for(let n=0;n<6;n++){
   const lx=x-6+(hash(i,n,variant+6)%12),ly=y-8+(hash(n,i,variant+9)%10);
   shape(c,[[lx-3,ly+2],[lx-2,ly],[lx+3,ly-2],[lx+2,ly+1],[lx,ly+2]],n%4?light:sun);
  }
  for(let n=0;n<3;n++){const lx=x-5+n*4,ly=y+3+n%2;rect(c,lx,ly,3,1,shade);rect(c,lx+2,ly-1,2,1,shade);}
 }
 canopies.set(key,cv);return cv;
}
export function tree32(c,x,y,size,p,k){
 const im=canopy(p,Math.abs(k)%3),w=Math.round(size*im.width/im.height*2)/2;
 c.drawImage(im,Math.round((x-w/2)*2)/2,Math.round((y-size+2)*2)/2,w,size);
}
const houses=new Map();
function cottage(blue){
 if(houses.has(blue))return houses.get(blue);
 const cv=document.createElement('canvas');cv.width=124;cv.height=93;const c=cv.getContext('2d');
 const edge=blue?'#455b69':'#775052',tile=blue?'#668592':'#be6d58',ridge=blue?'#9eb8ae':'#edaa77',shadow=blue?'#536d80':'#a75f54';
 oval(c,64,86,56,5,'#475a493a');
 rect(c,11,46,102,38,'#7d6456');rect(c,14,48,96,31,'#ead2a0');rect(c,15,51,94,5,'#c7aa80');
 for(const x of [14,40,80,106]){rect(c,x,50,3,29,'#967454');rect(c,x,52,1,24,'#c29968');}
 rect(c,13,78,99,6,'#a2977e');
 for(let i=0;i<11;i++){rect(c,15+i*9,79+i%2,7,2,'#c6bca0');rect(c,17+i*9,82,5,1,'#857f70');}
 rect(c,51,60,21,23,'#967459');shape(c,[[51,61],[54,56],[59,53],[66,54],[71,59],[72,63]],'#896952');
 rect(c,54,60,15,22,'#75594a');rect(c,56,61,10,20,'#977553');rect(c,59,61,1,19,'#ae8b63');rect(c,66,69,2,2,'#f6d998');
 for(const x of [22,86]){
  rect(c,x-3,58,19,17,'#a78061');rect(c,x,58,12,12,'#506e75');rect(c,x+1,59,4,7,'#a4c7bf');rect(c,x+7,60,3,4,'#c6d7c4');rect(c,x+5,58,2,13,'#e4c998');rect(c,x,63,12,1,'#e4c998');
  rect(c,x-3,71,18,3,'#907256');rect(c,x-2,71,15,1,'#ccb183');
  for(let j=0;j<4;j++){rect(c,x+j*3,69-j%2,3,2,'#688760');rect(c,x+j*3+1,68-j%2,2,1,j%2?'#f4d287':'#d79483');}
 }
 shape(c,[[3,49],[12,20],[22,10],[105,11],[113,23],[121,48],[118,53],[9,54]],edge);
 shape(c,[[6,48],[15,22],[24,13],[103,13],[111,24],[117,48]],tile);
 for(let row=0;row<6;row++){
  const y=14+row*6,margin=21-row*3;
  for(let x=margin-8;x<124-margin;x+=10){
   const a=Math.max(margin,x+(row%2)*5),b=Math.min(124-margin,x+(row%2)*5+9);
   if(b-a<2)continue;
   rect(c,a,y,b-a,1,ridge);rect(c,a,y+1,1,3,ridge);rect(c,b-1,y+2,1,3,shadow);
   rect(c,a+1,y+5,b-a-2,1,shadow);rect(c,a+3,y+4,Math.max(1,b-a-5),1,tile);
  }
 }
 rect(c,9,49,107,3,edge);rect(c,10,48,106,1,ridge);
 for(let i=0;i<13;i++){rect(c,13+i*8,52,3,3,'#866850');rect(c,13+i*8,52,2,1,'#b48b62');}
 // Roof peak, attic window and stone chimney with independently lit facets.
 shape(c,[[45,38],[61,20],[78,37],[75,40],[47,41]],edge);shape(c,[[50,36],[61,24],[72,36]],'#e1c399');
 rect(c,58,31,7,8,'#586d71');rect(c,60,32,2,4,'#c9d4ba');rect(c,54,38,16,2,'#a48767');
 rect(c,89,6,12,13,'#a38771');rect(c,90,6,6,10,'#c4a890');rect(c,88,4,14,4,'#dfc6a2');rect(c,90,4,10,2,'#786f67');rect(c,95,11,5,1,'#857363');
 for(let j=0;j<3;j++){rect(c,49-j*2,82+j*2,25+j*4,2,j%2?'#b5a48a':'#d1c1a3');}
 houses.set(blue,cv);return cv;
}
export function house32(c,x,y,w,blue=false){
 const im=cottage(blue),h=Math.round(w*im.height/im.width*2)/2;
 c.drawImage(im,x-w/2,y-h+3,w,h);
}

export function stone32(c,x,y,w){
 c.save();c.translate(x,y);c.scale(w/40,w/40);
 oval(c,2,0,19,4,'#51695148');
 shape(c,[[-19,-3],[-16,-15],[-9,-22],[3,-25],[14,-21],[18,-14],[20,-4],[15,0],[-13,0]],'#5e6668');
 shape(c,[[-17,-5],[-14,-16],[-7,-21],[4,-23],[12,-19],[16,-13],[15,-5],[9,-2],[-11,-2]],'#92978c');
 shape(c,[[-14,-15],[-8,-20],[3,-23],[11,-19],[7,-13],[-3,-10]],'#bac0a6');
 shape(c,[[-10,-7],[-3,-10],[7,-13],[3,-7],[-4,-3],[-12,-3]],'#a7ad98');
 rect(c,-9,-18,5,1,'#d1d1b3');rect(c,-5,-19,4,1,'#d1d1b3');
 rect(c,7,-14,4,1,'#7c857d');rect(c,6,-13,2,2,'#7c857d');rect(c,-12,-4,5,1,'#8d967f');c.restore();
}
export function flowers32(c,x,y,warm){
 c.save();c.translate(x,y);c.scale(.5,.5);
 for(const [a,b] of [[-5,2],[2,-3],[7,4]]){
  rect(c,a,b,1,5,'#548b61');rect(c,a-3,b+1,2,1,'#6d9c64');rect(c,a-2,b+2,2,1,'#6d9c64');
  rect(c,a-2,b-2,2,2,warm?'#e5a496':'#e4dca9');rect(c,a+1,b-2,2,2,'#fff0bd');
  rect(c,a,b-3,1,2,'#fff5cf');rect(c,a,b-1,1,2,'#dcaa68');
 }
 c.restore();
}
export function sign32(c,x,y){
 c.save();c.translate(x,y);c.scale(.5,.5);
 oval(c,1,0,7,2,'#54644944');rect(c,-2,-11,4,11,'#8b6f52');rect(c,-1,-9,1,8,'#b49267');
 shape(c,[[-10,-17],[6,-17],[11,-13],[6,-9],[-10,-9]],'#7c604d');
 shape(c,[[-9,-16],[5,-16],[9,-13],[5,-11],[-9,-11]],'#ccaa77');
 rect(c,-7,-15,9,1,'#e5c796');rect(c,-6,-13,4,1,'#a88760');rect(c,3,-14,2,1,'#a88760');c.restore();
}
export function cliff32(c,x,y,top,bottom,deep){
 c.save();c.translate(x,y);c.scale(.5,.5);
 const dark=deep?'#575a68':'#7f7e74',mid=deep?'#777987':'#a7a18c',high=deep?'#a5a39c':'#ccc4a5';
 rect(c,0,0,32,32,mid);
 if(top){shape(c,[[0,0],[32,0],[32,8],[24,7],[20,9],[9,7],[4,8],[0,7]],high);
  rect(c,3,5,6,1,'#d8d1b1');rect(c,16,7,4,1,mid);}
 shape(c,[[0,16],[7,15],[14,17],[25,14],[32,14],[32,18],[23,17],[13,20],[6,18],[0,19]],dark);
 shape(c,[[7,17],[10,18],[10,23],[8,26],[9,22]],dark);rect(c,23,11,2,3,high);rect(c,19,12,4,1,high);
 if(bottom){rect(c,0,28,32,4,dark);rect(c,3,27,7,1,dark);rect(c,20,26,5,2,dark);}
 c.restore();
}
export function pavement32(c,x,y,n,theme,arena){
 const colors=theme.stone;
 c.save();c.translate(x,y);c.scale(.5,.5);rect(c,0,0,32,32,theme.ground);
 const offset=(Math.round(y/16)%2)*16;
 for(let i=-1;i<2;i++){
  const left=i*32+offset,edge=Math.max(0,left),end=Math.min(32,left+32);if(end<=edge)continue;
  rect(c,edge,30,end-edge,1,'#4c41422e');rect(c,edge,31,end-edge,1,'#554c453a');
  rect(c,edge+1,1,end-edge-2,1,'#fff3d547');
  if(left>=0)rect(c,left,2,1,28,'#54495338');
 }
 if(n>.58){
  rect(c,5,16,4,1,'#54495636');rect(c,9,15,2,1,'#54495636');rect(c,11,13,1,2,'#54495636');rect(c,6,17,3,1,'#fff3dc48');
 }
 if(n>.78){rect(c,23,25,3,1,colors);rect(c,24,24,2,1,'#fff3d87a');}
 if(arena&&n<.12){shape(c,[[15,9],[20,15],[15,21],[10,15]],'#91838b');shape(c,[[15,11],[18,15],[15,19],[12,15]],theme.ground);}
 c.restore();
}

export function wheel32(c,x,y,r,time){
 c.save();c.translate(x,y);c.scale(.5,.5);
 const radius=Math.round(r*2);
 // Draw the rim as two rings. The wall/river behind remains visible between spokes.
 for(let py=-radius;py<=radius;py++)for(let px=-radius;px<=radius;px++){
  const d=px*px+py*py;
  if(d<=radius*radius&&d>=(radius-3)*(radius-3))
   rect(c,px,py,1,1,d>=(radius-1)*(radius-1)?'#695343':py<0?'#c09b69':'#9f7955');
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+time,dx=Math.cos(a),dy=Math.sin(a);
  for(let j=3;j<radius-1;j++){
   rect(c,dx*j,dy*j,2,2,'#8a674c');
   if(j%3!==2)rect(c,dx*j,dy*j-1,1,1,'#bf996b');
  }
  const hx=dx*(radius-1),hy=dy*(radius-1);
  for(let j=-2;j<3;j++)rect(c,hx-dy*j,hy+dx*j,2,2,'#ae895e');
 }
 oval(c,0,0,4,4,'#755b46');oval(c,-1,-1,2,2,'#cdad79');c.restore();
}
export function fence32(c,x,y,len){
 c.save();c.translate(x,y);c.scale(.5,.5);const w=len*2;
 rect(c,0,-14,w,4,'#8c7053');rect(c,1,-14,w-2,1,'#c4a174');rect(c,0,-3,w,4,'#977855');rect(c,0,-3,w,1,'#d4af79');
 for(let i=0;i<=w;i+=20){
  shape(c,[[i,-17],[i+2,-20],[i+5,-19],[i+6,-16],[i+6,3],[i,3]],'#86684e');
  rect(c,i+1,-16,3,18,'#bb9568');rect(c,i+1,-17,2,2,'#ddbd86');rect(c,i+2,-12,1,1,'#775f4b');rect(c,i+2,-1,1,1,'#775f4b');
 }
 c.restore();
}
export function mailbox32(c,x,y){
 c.save();c.translate(x,y);c.scale(.5,.5);
 oval(c,2,0,8,2,'#5e695044');rect(c,-2,-21,5,21,'#896f54');rect(c,-1,-10,2,10,'#b19065');
 shape(c,[[-11,-14],[-11,-25],[-8,-29],[5,-29],[10,-25],[10,-13]],'#87544d');
 shape(c,[[-9,-16],[-9,-24],[-6,-27],[4,-27],[7,-24],[7,-16]],'#c57d60');
 rect(c,-7,-24,12,1,'#e4a780');rect(c,-5,-21,8,2,'#79564b');rect(c,-4,-19,6,1,'#daa284');
 rect(c,8,-32,2,14,'#8a6950');rect(c,9,-33,5,4,'#edb476');c.restore();
}
export function bridge32(c,px,py,across,stone){
 c.save();c.translate(px,py);c.scale(.5,.5);
 if(!across){c.translate(32,0);c.rotate(Math.PI/2);}
 if(stone){
  rect(c,0,0,32,32,'#a6a18c');rect(c,0,28,32,4,'#85867a');
  for(let row=0;row<3;row++)for(let col=-1;col<3;col++){
   const x=col*15+row%2*7,y=4+row*8,a=Math.max(0,x),b=Math.min(32,x+14);if(b<=a)continue;
   rect(c,a,y,b-a,7,row%2?'#bdb6a0':'#c7c0a7');rect(c,a+1,y,b-a-1,1,'#d8cfb4');
   if(x>=0)rect(c,a,y+1,1,4,'#d4ccb2');
  }
  rect(c,0,0,32,3,'#cfc6ad');rect(c,0,3,32,1,'#868c7c');rect(c,0,27,32,2,'#b3ae98');
 }else{
  rect(c,0,2,32,29,'#78634d');
  for(let j=0;j<4;j++){
   const x=j*8;rect(c,x+1,2,7,25,j%2?'#bd9d70':'#c8a878');rect(c,x+1,3,1,21,'#d9bd8a');
   rect(c,x+4,14+j%2*3,1,5,'#ab895e');rect(c,x+3,5,1,2,'#806a52');rect(c,x+3,23,1,2,'#897056');
  }
  rect(c,0,0,32,3,'#a68a62');rect(c,0,0,32,1,'#d9b986');rect(c,0,27,32,2,'#a4875e');
 }
 c.restore();
}

export {rect,shape,oval};
