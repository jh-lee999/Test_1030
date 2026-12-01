import {banks,bankRim,craft,rect,polygon,stroke,sample} from './worldtree-fieldcraft-art.js?v=springwater40';
import {town} from './worldtree-witch-art.js?v=springwater40';
import {facingColumn} from './worldtree-facing.js?v=turn11';
import {LOOM,lastEye} from './worldtree-shroud.js?v=loom28';

const TAU=Math.PI*2, T=32, amber='#e7c48a', bark='#66595f', oak='#998471', sky='#78938f';
const chapters=new Set(['watchmere','dyeYard','loomhouse','hedgepath']);
export const shroudScene=id=>chapters.has(id);
const px=p=>[(p.x+.5)*T,(p.y+.5)*T];
const patch=(c,x,y,rx,ry,color,edge)=>{
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke();}
};
function planks(c,x,y,w,h){
 rect(c,x,y,w,h,'#b19b87');
 for(let yy=y;yy<y+h;yy+=11){
  const n=Math.floor((yy-y)/11),k=sample(n,7);
  rect(c,x,yy,w,1,'#998875');
  for(let a=x+(n%3)*17;a<x+w;a+=53){
   if(a+3<x+w){rect(c,a,yy+1,1,9,'#a18a79');rect(c,a+2,yy+3,2,1,'#8c7b6f');}
   if(a+25<x+w&&(k+a)%3===1)stroke(c,[[a+8,yy+7],[a+13,yy+6],[a+23,yy+6]],'#c2a994');
  }
 }
}
function reeds(c,art,x,y,k=1){craft(c,art,'bulrush',x,y,k);}
function brickFoot(c,x,y,w){
 polygon(c,[[x-w/2,y-4],[x+w/2,y-4],[x+w/2+5,y+4],[x+w/2-7,y+10],[x-w/2+4,y+9],[x-w/2-6,y+4]],'#8a857b',bark);
 for(let a=-w/2+3;a<w/2-3;a+=11)stroke(c,[[x+a,y+1],[x+a+5,y],[x+a+7,y+4]],'#b5a795');
}
function mill(c,x,y){
 brickFoot(c,x,y+3,94);
 polygon(c,[[x-42,y],[x-39,y-46],[x-27,y-62],[x-24,y-104],[x-8,y-121],
  [x+11,y-114],[x+15,y-65],[x+34,y-56],[x+43,y-45],[x+44,y+1],[x+30,y+6],[x-30,y+6]],'#c0b29d',bark);
 polygon(c,[[x-22,y-108],[x-10,y-116],[x+8,y-108],[x+12,y-59],[x+5,y-53],[x-18,y-65]],'#a4a392',null);
 polygon(c,[[x-31,y-100],[x-28,y-113],[x-17,y-128],[x-12,y-139],[x-6,y-135],[x-2,y-124],[x+7,y-118],[x+15,y-113],[x+19,y-105],[x+9,y-107],[x-2,y-105],[x-14,y-108]],'#727078',bark);
 polygon(c,[[x-52,y-44],[x-40,y-55],[x-32,y-65],[x-25,y-68],[x-10,y-58],[x+3,y-63],[x+16,y-72],[x+24,y-68],[x+35,y-55],[x+50,y-45],[x+38,y-40],[x+19,y-42],[x+4,y-38],[x-17,y-42],[x-33,y-39]],'#797681',bark);
 for(const [dx,dy] of [[-34,-53],[-18,-49],[16,-58],[29,-50],[-15,-118]])stroke(c,[[x+dx,y+dy],[x+dx+6,y+dy-1],[x+dx+11,y+dy]],'#a0999a',2);
 for(const dx of [-38,-22,19,38])stroke(c,[[x+dx,y-39],[x+dx-1,y]],'#8b7971',3);
 for(const dx of [-28,28]){
  rect(c,x+dx-6,y-31,12,17,bark);rect(c,x+dx-4,y-29,8,12,'#e2c78d');
  rect(c,x+dx,y-30,2,14,'#9b8970');rect(c,x+dx-5,y-24,10,2,'#a18b72');
 }
 polygon(c,[[x-14,y+4],[x-14,y-18],[x-11,y-27],[x-5,y-32],[x+2,y-34],[x+9,y-30],[x+14,y-23],[x+15,y+4]],'#806e69',bark);
 polygon(c,[[x-10,y+4],[x-10,y-18],[x-6,y-25],[x,y-28],[x+6,y-25],[x+10,y-19],[x+11,y+4]],'#58545b');
 for(let j=0;j<3;j++)rect(c,x-15-j*2,y+4+j*3,32+j*4,3,j===1?'#9c8f81':'#c0ae91');
}
function sails(c,x,y,t){
 c.save();c.translate(x,y);c.rotate(-.47+t*.28);
 for(let i=0;i<4;i++){
  polygon(c,[[1,-3],[41,-4],[43,-1],[40,0],[39,8],[27,9],[24,7],[24,2],[1,2]],'#bda98c',bark);
  for(let a=26;a<=38;a+=4)stroke(c,[[a,0],[a,7]],'#887b70');
  stroke(c,[[5,-2],[40,-3]],'#e1cd9f');c.rotate(Math.PI/2);
 }
 patch(c,0,0,6,5,'#82716a',bark);patch(c,-1,-1,3,2,amber);c.restore();
}
function branchForest(c,map,art){
 rect(c,0,0,800,544,sky);
 for(let y=14;y<544;y+=49)for(let x=-10;x<820;x+=74){
  const k=sample(x,y);if(k%4===0)continue;const a=x+k%23,b=y+(k>>>6)%15;
  polygon(c,[[a-21,b-4],[a-12,b-7],[a+9,b-6],[a+22,b-8],[a+34,b-5],[a+26,b-2],[a+21,b-2],[a+21,b],[a-4,b+2],[a-13,b]],k%2?'#7e9991':'#728b88');
 }
 for(let y=7;y<544;y+=16)for(let x=4;x<805;x+=29){
  const k=sample(x+map.id.length,y),a=x+k%15,b=y+(k>>>6)%8;
  if(k%4===0)stroke(c,[[a-4,b+1],[a,b],[a+7+k%12,b],[a+13+k%12,b-1]],k%3?'#97aaa0':'#718f8e');
 }
 const wild=map.id==='hedgepath';
 for(let y=19;y<540;y+=60)for(let x=4;x<810;x+=73){
  const k=sample(x,y),a=x+k%30,b=y+(k>>>4)%26;
  if(map.tiles[Math.floor(b/32)]?.[Math.floor(a/32)]==='.'||k%5<2)continue;
  const scale=.45+(k%29)*.013;
  c.save();c.globalAlpha=.15;c.translate(a,b);c.scale(1,-.48);town(c,art,'crooktree',0,0,scale);c.restore();
  patch(c,a,b+2,18+k%10,5,'#70877e');town(c,art,'crooktree',a,b,scale);
  if(k%3===1)reeds(c,art,a+17,b+4,.69);
 }
 if(wild){
  // The distant palace turrets rise just beyond the wetland's willow bank.
  const x=108,y=113;
  for(const [dx,dy,h] of [[-31,2,26],[0,-12,37],[27,3,25]]){
   rect(c,x+dx-5,y+dy-h,10,h,'#b1b6a2');
   polygon(c,[[x+dx-11,y+dy-h],[x+dx-5,y+dy-h-6],[x+dx,y+dy-h-20],[x+dx+6,y+dy-h-6],[x+dx+11,y+dy-h]],'#819c95');
   rect(c,x+dx-1,y+dy-h-21,2,5,'#d9c492');
  }
 }
}
const lanes={
 watchmere:[[[70,297],[198,296],[254,294],[326,284],[404,284],[467,291],[551,297],[621,279],[654,217],[656,113]],[[171,433],[170,378],[185,317],[205,286]]],
 dyeYard:[[[208,85],[209,149],[248,192],[300,255],[370,292],[434,265],[506,237],[581,236],[658,222]],[[149,379],[223,351],[292,309],[341,285]]],
 hedgepath:[[[70,241],[169,241],[232,229],[297,203],[355,209],[420,252],[501,283],[575,299],[651,323],[656,380]]]
};
function outdoor(c,map,art){
 branchForest(c,map,art);
 const field=(x,y)=>map.tiles[y]?.[x]==='.';
 const frame=banks(c,map,field,{dark:'#626b65',rock:'#8b897b',lip:'#b0ac91',foam:'#b2c1ac'},6,map.exits.filter(e=>e.to!=='loomhouse'));
 c.save();c.clip(frame.clip);rect(c,0,0,800,544,map.id==='hedgepath'?'#a8b191':'#a3a38b');
 for(let y=8;y<544;y+=35)for(let x=-6;x<810;x+=43){
  const k=sample(x+9,y),a=x+k%19,b=y+(k>>>5)%17;
  if(k%4===0)continue;
  polygon(c,[[a-13,b],[a-9,b-4],[a-2,b-5],[a+4,b-8],[a+13,b-7],[a+15,b-3],[a+21,b-2],[a+22,b+1],[a+14,b+2],[a+9,b+6],[a,b+5],[a-6,b+7],[a-12,b+3]],k%3?'#99a084':'#ada98c');
  if(k%4===1)stroke(c,[[a-7,b+3],[a-3,b+2],[a,b+2]],'#b7b296',2);
 }
 for(const pts of lanes[map.id]){
  // Broken grassy margins and irregular muddy passes keep the route continuous at forks.
  c.lineJoin=c.lineCap='round';stroke(c,pts,'#a9a58c',24);stroke(c,pts,'#b4aa8f',17);
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[ex,ey]=pts[i],len=Math.hypot(ex-x,ey-y),dx=(ex-x)/len,dy=(ey-y)/len;
   for(let d=0;d<len;d+=6){
    const k=sample(Math.round(x+d),Math.round(y+d)),a=x+dx*d,b=y+dy*d,offset=(k%2?1:-1)*(5+k%8),xx=a-dy*offset,yy=b+dx*offset;
    polygon(c,[[xx-6,yy+1],[xx-4,yy-2],[xx,yy-3],[xx+5,yy-2],[xx+7,yy+1],[xx+2,yy+2],[xx-2,yy+3]],k%3?'#aba78a':'#a0a084');
    if(k%5===0){stroke(c,[[a-3,b],[a,b-1],[a+3,b-1]],'#9d9782');rect(c,a,b-2,2,1,'#c3b69a');}
   }
  }
 }
 for(let y=7;y<544;y+=13)for(let x=0;x<800;x+=19){
  const k=sample(x,y);if(k%4>1)continue;const a=x+k%10,b=y+(k>>>6)%8;
  stroke(c,[[a,b],[a+4,b-1],[a+10,b-1]],k%3===0?'#92977e':'#b4b29a');
  if(k%6===0)stroke(c,[[a+1,b-1],[a,b-4],[a+3,b-2],[a+5,b-5]],'#899472');
 }
 c.restore();bankRim(c,frame,'#c2bea1');
 const tufts=map.id==='watchmere'?[[84,348],[238,408],[305,343],[434,419],[552,413],[705,281],[574,172],[284,169]]:
  map.id==='dyeYard'?[[126,320],[335,364],[495,340],[659,303],[312,151],[565,125],[123,173]]:
  [[165,323],[316,149],[426,324],[574,399],[627,246],[730,391]];
 for(const [a,b] of tufts)reeds(c,art,a,b,.8);
 if(map.id==='dyeYard'){
  const [x,y]=px({x:21,y:6});mill(c,x,y-1);
  // Dye strips on the dry bank point from cover to the mill district.
  for(const [l,r,h] of [[454,536,167],[354,416,113]]){
   for(const a of [l,r]){stroke(c,[[a,h+15],[a-1,h-18]],bark,4);rect(c,a-3,h-19,5,3,oak);}
   stroke(c,[[l,h-15],[(l+r)/2,h-11],[r,h-16]],'#776b67',2);
   const cols=['#9d7884','#a8b2a3','#c6aca6'];for(let i=0;i<3;i++){
    const xx=l+6+i*18;polygon(c,[[xx,h-14],[xx+13,h-12],[xx+11,h+7-i],[xx+7,h+5],[xx+1,h+6]],cols[i],null);
   }
  }
 }
}
function threadMill(c,map,art){
 rect(c,0,0,800,544,'#514b54');
 // Continuous house shell, with the door aligned with the exterior stair.
 polygon(c,[[109,418],[109,204],[173,190],[180,139],[292,117],[565,117],[652,138],[684,186],[703,217],[703,348],[667,379],[667,422],[216,422],[210,452],[135,452],[135,425]],'#77676a','#5f535a');
 for(let y=123;y<420;y+=16)for(let x=120;x<698;x+=29){
  const k=sample(x,y);if(k%5!==0)continue;
  stroke(c,[[x,y],[x+8,y+1],[x+16,y]],'#867474');
 }
 // A single arc of glazed mullions makes the mill loft visible through its working floor.
 for(let x=227;x<612;x+=61){
  polygon(c,[[x,159],[x,128],[x+7,117],[x+16,112],[x+24,115],[x+31,126],[x+31,160]],'#a1978f','#645b60');
  polygon(c,[[x+4,156],[x+4,130],[x+10,121],[x+16,118],[x+23,121],[x+27,129],[x+27,156]],'#b8c4b5');
  stroke(c,[[x+15,118],[x+17,155]],'#7f8680',3);stroke(c,[[x+4,138],[x+27,136]],'#8f9588',2);
  stroke(c,[[x-3,159],[x+33,159]],'#ceb79a',3);
 }
 const frame=banks(c,map,(x,y)=>map.tiles[y]?.[x]==='.',{dark:'#61575d',rock:'#897871',lip:'#bba18a'},5);
 c.save();c.clip(frame.clip);planks(c,0,0,800,544);c.restore();bankRim(c,frame,'#cfb498');
 for(const [x,y] of [[194,296],[586,167],[642,335],[242,171]]){
  spool(c,x,y,1,'#a3858d');spool(c,x+14,y+1,.74,'#a3afa1');
 }
 const x=(LOOM.left+.5)*32-13,y=(LOOM.top+.5)*32-14,w=(LOOM.right-LOOM.left)*32+26,h=(LOOM.bottom-LOOM.top)*32+28;
 rect(c,x-4,y+6,w+8,h+4,'#796761');
 for(const dx of [-3,w-3]){rect(c,x+dx,y-5,7,h+15,'#887368');rect(c,x+dx+1,y-5,2,h+11,'#ccb499');}
 rect(c,x,y,w,h,'#a99287');
 for(let i=1;i<h;i+=4)stroke(c,[[x+2,y+i],[x+w-2,y+i]],i%3?'#b59f93':'#baa59c');
 for(const dy of [0,h]){rect(c,x-7,y+dy-3,w+14,6,'#7d6762');rect(c,x-7,y+dy-3,w+14,2,'#c4a485');}
 for(const [a,b] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]])patch(c,a,b,3,3,'#dabb8d',bark);
 millFrame(c);
 for(const [dx,dy,col] of [[0,0,'#ceb79d'],[12,3,'#9a8390'],[22,-1,'#99a798']])spool(c,162+dx,344+dy,.67,col);
}
function spool(c,x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k);patch(c,0,0,9,3,'#997c71',bark);rect(c,-6,-12,12,11,col);
 for(let i=0;i<4;i++)rect(c,-6,-10+i*2,10,1,'#c7b5a5');
 patch(c,0,-12,9,3,'#ad9277',bark);patch(c,0,-13,2,1,bark);c.restore();
}
function furPanel(c,x,y,w,h,seed){
 // Three torn lengths of the spotted mantle lie on the mill's actual warp.
 const loop=[[x+5,y+15],[x+12,y+8],[x+22,y+5],[x+w*.61,y+9],[x+w-15,y+4],[x+w-5,y+7],[x+w-3,y+16]];
 for(let dy=20;dy<h-7;dy+=11){
  const k=sample(seed,dy);loop.push([x+w-4+(k%7)-3,y+dy],[x+w-5,y+dy+5]);
 }
 loop.push([x+w-4,y+h-10],[x+w-13,y+h-5],[x+w-18,y+h-7],[x+w-24,y+h-2],[x+w-28,y+h-6]);
 for(let dx=w-32;dx>5;dx-=11)loop.push([x+dx,y+h-8],[x+dx-4,y+h-4],[x+dx-5,y+h-9]);
 loop.push([x+3,y+h-12]);
 for(let dy=h-18;dy>18;dy-=12)loop.push([x+5+(sample(dy,seed)%6),y+dy],[x+3,y+dy-4]);
 polygon(c,loop,['#d8c8b3','#d1bcaa','#d9c9b6'][seed],'#9f8b84');
 c.save();c.clip();
 for(let dy=9;dy<h;dy+=15)for(let dx=1;dx<w;dx+=16){
  const k=sample(dx+seed*65,dy),a=x+dx+k%7,b=y+dy+(k>>>3)%8;
  if(k%4===1)stroke(c,[[a-3,b],[a,b+1],[a+4,b],[a+6,b-2]],'#c6b39f');
  else if(k%4===2)stroke(c,[[a-2,b+2],[a+1,b+1],[a+3,b-1]],'#e9d6bb',1);
 }
 const marks=[[.22,.2,9],[.63,.25,6],[.38,.48,8],[.77,.67,6],[.2,.77,5],[.62,.88,7]];
 for(let i=0;i<marks.length;i++){
  const [u,v,r]=marks[(i+seed)%marks.length],a=x+u*w+(seed-1)*2,b=y+v*h+seed*1.5;
  polygon(c,[[a-r,b-1],[a-r+3,b-4],[a-2,b-5],[a+2,b-4],[a+r,b-1],[a+r-1,b+2],[a+3,b+3],[a,b+2],[a-3,b+4],[a-r+1,b+2]],'#a59488');
  stroke(c,[[a-r+3,b-1],[a-2,b-3],[a+2,b-2]],'#baa89a',2);
 }
 for(let dx=7;dx<w-2;dx+=12)stroke(c,[[x+dx,y+h-12],[x+dx+1,y+h-8],[x+dx+3,y+h-10]],'#b29b8c');
 c.restore();
}
function millFrame(c){
 const x=320,y=194,w=254,h=187;
 // Rollers carry the warp at both ends. A toothed handwheel drives the lower beam.
 for(const a of [x-10,x+w+6]){
  polygon(c,[[a-5,y-5],[a+4,y-5],[a+4,y+h+8],[a+10,y+h+14],[a+8,y+h+17],[a-9,y+h+17],[a-9,y+h+12],[a-4,y+h+7]],'#8c7164',bark);
  stroke(c,[[a-2,y],[a-2,y+h+6]],'#c09c7d',2);
 }
 for(const dy of [y-5,y+h+2]){
  rect(c,x-14,dy-2,w+28,9,'#785f58');rect(c,x-12,dy-2,w+24,6,'#ac8e73');rect(c,x-9,dy-2,w+18,2,'#d2b494');
  for(let bx=x+3;bx<x+w;bx+=8){rect(c,bx,dy-2,3,6,'#c7ac94');rect(c,bx,dy+3,3,1,'#8f7d71');}
 }
 const bx=x+w+8,by=y+h+5;patch(c,bx,by,12,11,'#816b61',bark);patch(c,bx,by,8,7,'#b29a7f','#705f59');
 for(let i=0;i<6;i++){const a=i*TAU/6;stroke(c,[[bx+Math.cos(a)*3,by+Math.sin(a)*3],[bx+Math.cos(a)*8,by+Math.sin(a)*7]],'#766962',2);}
 patch(c,bx,by,3,3,'#e2bb87');stroke(c,[[bx,by],[bx+11,by-6]],'#715e58',3);patch(c,bx+13,by-7,3,2,'#d7ac81',bark);
}
export function shroudFloor(c,map,art){if(map.id==='loomhouse')threadMill(c,map,art);else outdoor(c,map,art);}
function doorBoards(c,x,y,locked){
 for(const d of [-1,1]){
  stroke(c,[[x+d*16,y+6],[x+d*16,y-19]],bark,5);
  stroke(c,[[x+d*17,y-18],[x+d*17,y+4]],'#ad9b81',2);
  patch(c,x+d*16,y-19,4,2,amber,bark);
 }
 if(locked){
  for(let dy=-12;dy<=-4;dy+=7)stroke(c,[[x-15,y+dy],[x-3,y+dy+1],[x+14,y+dy-1]],'#877668',5);
  stroke(c,[[x-13,y+1],[x+11,y-12]],'#ad9681',3);
 }else for(let i=0;i<3;i++)stroke(c,[[x-11,y+5+i*3],[x+11,y+5+i*3]],i%2?'#948a77':'#c5b798',2);
}
export function shroudDoor(c,s,art,e,locked){
 if(!shroudScene(s.scene)&&!(e.to==='watchmere'||e.to==='hedgepath'))return false;
 const [x,y]=px(e);
 if(e.to==='loomhouse')return true;
 if(s.scene==='watchmere'&&e.to==='hedgepath'||s.scene==='hub'&&e.to==='hedgepath'||s.scene==='reedgate'&&e.to==='watchmere'){doorBoards(c,x,y,locked);return true;}
 for(let i=0;i<4;i++){
  const side=e.face==='left'||e.face==='right',step=i*5,dx=e.face==='right'?step:e.face==='left'?-step:0,dy=e.face==='down'?step:e.face==='up'?-step:0;
  if(side)stroke(c,[[x+dx,y-8],[x+dx+1,y+8]],i%2?'#9f8d74':'#c7b89b',3);
  else stroke(c,[[x-10,y+dy],[x+10,y+dy]],i%2?'#9f8d74':'#c7b89b',3);
 }
 return true;
}
let clothImage;
function warp(c,s){
 const y=(LOOM.top+.5)*32,top=y-14,bottom=(LOOM.bottom+.5)*32+14;
 if(!s.veil.hemmed){
  if(!clothImage){
   clothImage=document.createElement('canvas');clothImage.width=251;clothImage.height=180;
   const cloth=clothImage.getContext('2d');
   furPanel(cloth,0,4,63,166,0);furPanel(cloth,62,0,64,175,1);furPanel(cloth,126,3,124,169,2);
  }
  c.drawImage(clothImage,323,198);
 }
 for(const [i,eye] of LOOM.eyes.entries()){
  const xx=(eye.x+1)*32,yy=(eye.y+.5)*32,done=s.veil.stitches>i;
  const fiber=done?'#b19c88':'#998371';
  stroke(c,[[xx-1,top],[xx-2,yy-19],[xx,yy-10]],fiber,2);
  stroke(c,[[xx,yy+8],[xx+1,yy+18],[xx-1,bottom]],fiber,2);
  rect(c,xx-2,top-3,5,6,'#947761');rect(c,xx-2,bottom-3,5,6,'#a58b74');
  // A curved steel eye with an open mouth makes the usable crossing recognisable.
  c.save();c.lineCap='round';c.beginPath();c.ellipse(xx,yy,5,9,-.15,.24,TAU-.36);c.strokeStyle=bark;c.lineWidth=4;c.stroke();
  c.strokeStyle=done?'#a3b29c':i===s.veil.stitches?'#f1cc8b':'#c2aa89';c.lineWidth=2;c.stroke();
  if(!done&&i===s.veil.stitches)rect(c,xx-2,yy-8,3,2,'#fff2be');c.restore();
 }
 for(const path of s.veil.hemmed?[]:s.seams){
  const pts=path.map(px);
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[ex,ey]=pts[i],dx=(ex-x)/32,dy=(ey-y)/32;
   for(let d=3;d<32;d+=6){
    const a=x+dx*d,b=y+dy*d;
    stroke(c,[[a-dy,b+dx],[a+4*dx+dy,b+4*dy-dx]],'#a4817d',2);
    stroke(c,[[a-dy,b+dx-1],[a+4*dx+dy,b+4*dy-dx-1]],'#f3dfbd',1);
   }
  }
 }
 const peg=lastEye(s.veil.stitches),[sx,sy]=px(peg);
 if(!s.veil.hemmed){spool(c,sx,sy+4,.85,'#e5d6be');if(!s.thread){patch(c,sx-3,sy-7,2+Math.sin(s.clock*3),1,'#fff0ce');}}
 const [fx,fy]=px(LOOM.finish);patch(c,fx,fy+4,9,4,'#907e70',bark);patch(c,fx,fy+2,5,2,s.veil.hemmed?amber:'#695f62');
 if(s.thread?.length){
  const points=s.thread.map(px);
  if(s.motion&&s.motion.to.x>=LOOM.left&&s.motion.to.x<=LOOM.right){
   const u=Math.min(1,(s.clock-s.motion.start)/s.motion.duration),a=px(s.motion.from),b=px(s.motion.to);
   points.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-3]);
  }
  if(points.length>1){stroke(c,points,'#92757b',4);stroke(c,points,'#ffebc4',2);}
 }
 for(const e of s.events){
  const age=s.clock-e.t;if(e.type!=='stitch'&&e.type!=='hem'||age>.65)continue;
  const [xx,yy]=px(e.at),r=4+age*20;
  for(let i=0;i<5;i++){const a=i*TAU/5;rect(c,xx+Math.cos(a)*r,yy+Math.sin(a)*r,2,2,'#ffedb5');}
 }
}
function gaze(c,s){
 for(const {eye,edge,angle} of s.watches){
  const [x,y]=px(eye),outer=edge.map(px),source=[x+1,y-12],end=[x+Math.cos(angle)*eye.range*T,y+Math.sin(angle)*eye.range*T];
  const glow=c.createLinearGradient(...source,...end);
  glow.addColorStop(0,'#f9d17b78');glow.addColorStop(.5,'#f9e4a550');glow.addColorStop(1,'#ffedbc08');
  polygon(c,[source,...outer],glow);
  const core=outer.slice(5,16);polygon(c,[source,...core],'#fae3a62b');
  for(const i of [5,10,15]){
   const [ex,ey]=outer[i],u=.55+.14*Math.sin(s.clock*1.4+i);
   const bx=source[0]+(ex-source[0])*u,by=source[1]+(ey-source[1])*u;
   rect(c,bx,by,2,1,'#ece0ac');
  }
 }
 if(s.scene==='watchmere'&&!s.veil.latch){
  const x=10*32+15,top=7*32,bottom=11*32-2;
  for(const yy of [top,bottom]){
   stroke(c,[[x-3,yy+6],[x-1,yy-9],[x+2,yy-14]],bark,4);stroke(c,[[x,yy-10],[x+3,yy-14]],oak,2);
  }
  c.save();c.globalAlpha=s.worn?.53:1;stroke(c,[[x+2,top-9],[x-2,top+34],[x+3,bottom-38],[x+1,bottom-10]],'#998978',2);
  for(let i=0;i<7;i++){
   const yy=top+i*17,xx=x+(i%3)-1,side=s.worn?1:i%2?1:-1,wind=Math.sin(s.clock*1.7+i)*2,dx=side*(s.worn?5:8);
   polygon(c,[[xx,yy-3],[xx+2,yy+4],[xx+dx+wind,yy+7],[xx+dx*1.45+wind,yy+15],[xx+dx*.62,yy+12],[xx+dx*.4,yy+14],[xx,yy+8]],i%2?'#b9b8a2':'#c5bba6','#8f897b');
   if(i===2||i===5){patch(c,xx,yy-1,4,3,bark);patch(c,xx,yy-1,s.worn?1:2,1.5,amber);}
  }
  c.restore();
 }
}
export function shroudUnder(c,s,art){
 if(!shroudScene(s.scene))return;
 if(s.scene==='loomhouse'){warp(c,s);return;}
 if(s.scene==='dyeYard'){const [x,y]=px({x:21,y:6});sails(c,x-6,y-91,s.clock);}
 gaze(c,s);
 const parts=s.scene==='dyeYard'?3:5;
 for(let i=0;i<parts;i++){
  const x=(i*171+s.clock*(2+i*.32))%1000-75,y=s.scene==='hedgepath'?450+i%2*19:64+i%3*26;
  patch(c,x,y,42+i*7,3,'#d3d9c921');
 }
}
function screen(c,x,y,variant){
 const purple=variant%2?'#9c808c':'#81958f',light=variant%2?'#bb9c9f':'#a4b5a4';
 patch(c,x,y,17,3,'#5a60594a');
 for(const side of [-1,1]){
  stroke(c,[[x+side*14,y],[x+side*14-1,y-33]],bark,3);
  rect(c,x+side*14-3,y-33,5,3,oak);
 }
 stroke(c,[[x-15,y-29],[x,y-26],[x+15,y-30]],'#766a66',2);
 polygon(c,[[x-11,y-29],[x-3,y-27],[x+11,y-28],[x+10,y-8],[x+7,y-9],[x+3,y-6],[x-2,y-8],[x-10,y-7]],purple,bark);
 stroke(c,[[x-7,y-27],[x-6,y-18],[x-7,y-11]],light,2);stroke(c,[[x+5,y-26],[x+4,y-18],[x+4,y-11]],light);
 stroke(c,[[x-9,y-10],[x-3,y-11],[x+3,y-9],[x+9,y-11]],'#d0bba6');
}
export function shroudProp(c,s,art,o,x,y,face){
 if(['maison','sari','veroo'].includes(o.kind)){
  const i=['maison','sari','veroo'].indexOf(o.kind),working=s.thread||s.veil.hemmed&&s.owned.includes('shroud');
  const near=Math.abs(s.p.x-o.x)+Math.abs(s.p.y-o.y)<4;
  const turn=near?face:working?(i===2?'left':i===0?'right':'down'):'down',beat=(s.clock+i*.7)%3.4;
  const pose=working&&beat>.55&&beat<1.3?2:beat>2.8&&beat<3.1?1:0,sz=47;
  c.drawImage(art.ghosts,facingColumn[turn]*64,(i*3+pose)*64,64,64,Math.round(x-sz/2),Math.round(y-sz*57/64),sz,sz);
  if(i===2&&s.veil.hemmed&&!s.owned.includes('shroud'))c.drawImage(art.treasures,4*64,0,64,64,x-23,y-22,24,24);
  return true;
 }
 if(o.kind==='watchOak'){
  town(c,art,'eyeTree',x,y+2,.88);
  const lens=s.watches.find(v=>v.eye.x===o.x&&v.eye.y===o.y);
  const direction=lens?.angle??0,xx=x+1,yy=y-26,open=!!lens&&(s.clock%3.7<3.48);
  patch(c,xx,yy,6,open?3.6:1,bark);
  if(open){patch(c,xx+Math.cos(direction)*1.7,yy+Math.sin(direction),3,2.3,s.exposedBy===lens.eye&&s.exposure>.4?'#ffd496':'#daba87');patch(c,xx+Math.cos(direction)*2,yy+Math.sin(direction),1,2,bark);}
  return true;
 }
 if(o.kind==='dyeScreen'){screen(c,x,y,o.x);return true;}
 if(o.kind==='fullReeds'){reeds(c,art,x-5,y,1.04);reeds(c,art,x+4,y-2,.89);return true;}
 if(o.kind==='dyeVat'){
  patch(c,x,y,14,3,'#68726a60');polygon(c,[[x-13,y-18],[x+13,y-18],[x+11,y-4],[x+6,y],[x-7,y],[x-11,y-3]],'#9d8173',bark);
  for(let a=-9;a<=10;a+=6)stroke(c,[[x+a,y-16],[x+a*.79,y-2]],'#796d69');
  patch(c,x,y-18,14,5,'#c2a38a',bark);patch(c,x,y-18,10,3,o.x<13?'#986f80':'#758a99');
  stroke(c,[[x-12,y-7],[x-3,y-5],[x+5,y-5],[x+11,y-7]],'#6f7170',2);return true;
 }
 if(o.kind==='sluiceBolt'){
  const a=s.veil.latch?5:-3;rect(c,x-5,y-17,10,17,'#8b7969');rect(c,x-7,y-18,14,3,'#b19b7e');
  rect(c,x-9,y-12,18,5,bark);rect(c,x-7+a,y-11,12,3,amber);rect(c,x+a,y-14,3,5,'#d4b887');return true;
 }
 return false;
}
export function wearMantle(c,s,art,x,y){
 const side=facingColumn[s.face],row=9+(s.motion?Math.floor(s.clock*7)%2:0),size=46;
 c.drawImage(art.ghosts,side*64,row*64,64,64,Math.round(x-size/2),Math.round(y-size*59/64),size,size);
}
export function shroudOver(c,s,p){
 if(s.exposure>.05){
  const [x,y]=px(p),danger=s.exposure,cy=y-32,r=3+danger*3;
  patch(c,x,cy,r+3,2.8,'#7a6667d9');patch(c,x,cy,r,1.7,danger>.68?'#f2ab88':'#efd4a0');
 }
 const event=s.events.findLast(e=>e.type==='veil'||e.type==='spotted');
 if(!event)return;const age=s.clock-event.t;if(age>.48)return;
 const [x,y]=px(event.at),r=5+age*22;c.save();c.globalAlpha=1-age/.48;
 for(let i=0;i<5;i++){const a=i*TAU/5+.4;stroke(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r*.45],[x+Math.cos(a+.16)*(r+2),y+Math.sin(a+.16)*r*.45-2]],event.type==='veil'?'#f4e2c5':'#f0bf8b',2);}
 c.restore();
}
