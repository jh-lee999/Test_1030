import {WIDTH,HEIGHT,REGIONS,DIRECTIONS,shift} from './worldtree-world.js?v=trails1';
import {roadSurface,roadDetail} from './worldtree-road-art.js?v=butter32b';
import {ward} from './worldtree-engine.js?v=dot32';
import {artSurface,fieldGround,palettes,tree32,house32,DENSITY,pavement32,cliff32,stone32} from './worldtree-pixels.js?v=dot32';
import {drawButter,drawResident,setButterIcon} from './worldtree-sprites.js?v=butter32b';
import {object32,doorway32,uros32} from './worldtree-sanctuary-art.js?v=dot32';
const T=16,W=WIDTH*T,H=HEIGHT*T;
export const prepare=setButterIcon;
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function path(c,points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
const rand=(x,y)=>((Math.imul(x+55,2654435761)^Math.imul(y+31,1597334677))>>>0)/4294967296;
function surface(s){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d');
 const theme=REGIONS[s.r],outdoor=s.place==='dungeon'&&!s.l,tiles=s.map.tiles;
 const colors=palettes[['grove','rail','mine','glass','coast','heights'][s.r]];
 if(outdoor){
  const terrain=tiles.map((row,y)=>row.map((v,x)=>{
   const soil=s.map.terrain[y][x];
   if(v==='#'&&soil==='water')return 'water';if(v==='#'&&soil==='chasm')return 'drop';
   return v===':'?'path':'grass';
  }));
  fieldGround(c,terrain,colors,s.r+19);
 }
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=tiles[y][x],px=x*T,py=y*T,n=rand(x,y);
  if(outdoor){
   if(v===':'&&s.r===1){rect(c,px,py+3,16,2,'#786c62');rect(c,px,py+12,16,2,'#786c62');rect(c,px+6,py+2,3,13,'#a37a55');}
  }else{
   if(v==='#'){
    const edge=tiles[y+1]?.[x]==='.';
    rect(c,px,py,16,16,edge?theme.stone:'#363745');
    if(edge){
     cliff32(c,px,py,true,true,true);rect(c,px,py+1,16,1,theme.color);rect(c,px,py+7,16,1,'#41404d');rect(c,px+(y%2?4:9),py+2,1,5,'#494652');rect(c,px+2,py+9,1,6,'#494652');rect(c,px,py+14,16,2,'#47444d');
    }else if(n>.65){rect(c,px+4,py+10,7,1,'#47454f');rect(c,px+8,py+7,2,3,'#41434e');}
   }else pavement32(c,px,py,n,theme,s.place==='arena');
  }
 }
 if(outdoor){
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const soil=s.map.terrain[y][x],px=x*T,py=y*T,n=rand(x,y);
   if(tiles[y][x]!=='#')continue;
   if(soil==='woods'||soil==='hedge'){
    if(s.r===2||s.r===5){stone32(c,px+8,py+14,22+n*4);}
    else if(soil==='hedge'){tree32(c,px+8,py+15,23,colors,x+y);}
    else if((x+y)%2===0){tree32(c,px+8,py+15,34,colors,x+y);}
   }
  }
  for(const [x,y,type] of s.map.props){
   const px=x*T,py=y*T;
   if(type==='shed')house32(c,px+8,py+15,42);
   if(type==='beds'){for(let j=0;j<2;j++){rect(c,px-7,py+j*7,31,6,'#936b4f');for(let k=0;k<4;k++)object32(c,'leaf',px-3+k*8,py+j*7+4,false,9);}}
   if(type==='yards'||type==='crate')object32(c,'crate',px+8,py+15);
   if(type==='barrel')object32(c,'urn',px+8,py+15);
   if(type==='mine')doorway32(c,{x,y},theme);
   if(type==='ore'||type==='spire')object32(c,type==='ore'?'ore':'bell',px+8,py+15);
   if(type==='tree')tree32(c,px+8,py+15,29,colors,x+y);
  }
 }else if(s.place==='arena'){
  // Six unlit recesses surround the arena after the relics have been destroyed.
  for(let i=0;i<6;i++){
   const x=(4+i*3.2)*T;for(const y of [27,14*T+9]){
    stone32(c,x,y,23);object32(c,relicIcons[i],x,y-3,false,10);
   }
  }
  c.save();c.strokeStyle='#8f838c66';c.lineWidth=.5;
  for(const radius of [28,30]){c.beginPath();c.ellipse(W/2,H/2,radius,radius*.72,0,0,Math.PI*2);c.stroke();}
  c.restore();
 }else{
  const motif=['leaf','crate','ore','urn','coil','bell'][s.r];
  for(const n of s.map.rooms){
   const x=(4+n%3*8)*T,y=(2+Math.floor(n/3)*6)*T;
   object32(c,motif,x-25,y-17,false,13);
   if(n%2===0)object32(c,s.r===2?'ore':'urn',x+26,y-15,false,12);
   if(s.r===1){for(let i=-22;i<=22;i+=8)rect(c,x+i,y-9,2,18,'#a88a6670');for(const dy of [-8,8])rect(c,x-24,y+dy,48,1,'#8e7c68');}
   if(s.r===0||s.r===3){for(let j=0;j<3;j++){rect(c,x-26+j*7,y+18,6,4,'#9d8566');object32(c,'leaf',x-23+j*7,y+20,false,9);}}
   if(s.r===4){for(let j=0;j<5;j++)rect(c,x-27,y+9+j*4,54,1,'#998b7959');object32(c,'coil',x-22,y+23);}
   if(s.r===5){rect(c,x+19,y-22,1,13,'#a69b7b');object32(c,'bell',x+20,y-5,false,9);}
  }
 }
 return cv;
}
const relicIcons=['crown','bow','swordRelic','cloak','rope','staff'];
function gateArt(c,g,theme,t){
 const x=g.p.x*T,y=g.p.y*T,mx=x+8,my=y+14;
 if([1,2,5,6].includes(g.kind)){
  rect(c,x,y,16,16,theme.water);rect(c,x+1,y+6,8,1,'#b8dfda');rect(c,x+8,y+12,6,1,'#a5c7ca');
 }
 if(g.kind===0){if(!g.open)object32(c,'thorn',mx,my);else rect(c,x+4,y+10,7,2,'#718052');}
 if(g.kind===1){object32(c,'flower',g.target.x*T+8,g.target.y*T+14,g.open);if(g.open)object32(c,'leaf',mx,my);}
 if(g.kind===2){for(const side of [-1,1]){const p=shift(g.p,g.dx,g.dy,side);object32(c,'anchor',p.x*T+8,p.y*T+15);}}
 if(g.kind===3){
  const px=g.plate.x*T,py=g.plate.y*T;rect(c,px+2,py+4,12,9,'#686773');rect(c,px+4,py+5,8,6,'#c7ac75');rect(c,px+6,py+6,4,4,'#78634f');
  const bx=g.block.x*T,by=g.block.y*T;
  rect(c,bx+1,by+3,14,12,'#5d5660');rect(c,bx+2,by+1,12,11,'#887e82');rect(c,bx+3,by+1,10,2,'#c6baad');rect(c,bx+1,by+4,2,7,'#a9a19b');
  rect(c,bx+5,by+5,6,5,'#bba781');rect(c,bx+7,by+6,2,3,'#7a6965');
 }
 if(g.kind===4)g.fires.forEach((p,i)=>object32(c,'fire',p.x*T+8,p.y*T+15,g.lit[i]));
 if((g.kind===3||g.kind===4)&&!g.open){
  rect(c,x,y+1,16,14,'#615456');for(let i=1;i<16;i+=5)rect(c,x+i,y+1,2,14,'#af9d85');rect(c,x,y+6,16,3,'#d1b48b');
 }
 if(g.kind===5)object32(c,'leaf',mx,my);
 if(g.kind===6)object32(c,'crystal',mx,my,g.turns>0);
}
function slash(c,x,y,face,remaining){
 const [dx,dy]=DIRECTIONS[face],progress=1-remaining/.23,theta=Math.atan2(dy,dx)-.9+progress*1.85;
 // Round individual blade pixels, keeping the moving blade as crisp as the body.
 const hx=x+dx*4,hy=y-5+dy*2,cs=Math.cos(theta),sn=Math.sin(theta);
 const dot=(along,across,color)=>{
  c.fillStyle=color;c.fillRect(Math.round((hx+cs*along-sn*across)*2)/2,Math.round((hy+sn*along+cs*across)*2)/2,.5,.5);
 };
 for(let n=0;n<26;n++){
  const radius=n<4?1:n===4||n===5?4:n<18?2:n<23?1:0;
  for(let j=-radius;j<=radius;j++)dot(n/2,j/2,n<6?'#bd884b':j===radius?'#7d694b':j<0?'#fff2b3':'#d3b072');
 }
}
export function renderer(cv){
 const low=artSurface(WIDTH,HEIGHT);const c=low.getContext('2d'),out=cv.getContext('2d');
 let mapRef=null,bg,pan;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 return s=>{
  if(mapRef!==s.map){
   pan=null;
   const neighbor=mapRef?.site&&s.map.site&&Object.entries(mapRef.site.edges).find(([,e])=>e.to===s.site);
   if(neighbor&&!reduce.matches){
    const last=document.createElement('canvas');last.width=cv.width;last.height=cv.height;last.getContext('2d').drawImage(cv,0,0);
    pan={last,dir:DIRECTIONS[neighbor[0]],start:s.clock};
   }
   bg=s.place==='village'?roadSurface(s):surface(s);mapRef=s.map;
  }
  c.imageSmoothingEnabled=false;c.drawImage(bg,0,0,W,H);
  const t=s.clock,hub=s.place==='village',theme=REGIONS[s.r];
  if(hub){
   roadDetail(c,s);for(const g of s.map.gates)gateArt(c,g,REGIONS[g.kind],t);
  }else if(s.place==='dungeon'){
   for(const g of s.map.gates)gateArt(c,g,theme,t);
   const {start,end,chest}=s.map;
   for(const [p,back] of [[start,true],[end,false]]){
    if(!back&&s.l===2)continue;
    if(!back&&s.l===0){doorway32(c,p,theme);continue;}
    const x=p.x*T,y=p.y*T;rect(c,x,y,16,16,'#5d5352');for(let i=0;i<4;i++)rect(c,x+1,y+i*4,14,2,back?'#bba88c':'#edd29e');
    rect(c,x+5,y+(back?11:1),6,2,back?'#79acaa':'#fff4b6');
   }
   if(chest)object32(c,s.gear>s.r?'openChest':'chest',chest.x*T+8,chest.y*T+16);
   if(s.l===2){
    const aura=ward(s);
    if(aura)for(const p of aura.cells){
     const x=p.x*T,y=p.y*T;rect(c,x+1,y+10,14,3,aura.active?'#ae5369':'#bd8590');rect(c,x+4,y+(aura.active?2:7),2,aura.active?10:4,aura.active?'#ffc1a4':'#eed1aa');
    }
    const x=end.x*T+8,y=end.y*T+12;rect(c,x-10,y-3,20,6,'#665664');rect(c,x-9,y-5,18,4,'#d4b685');
    if(!s.broken[s.r])object32(c,relicIcons[s.r],x,y-5+Math.round(Math.sin(t*3)),false,18);
    else rect(c,x-3,y-5,6,2,'#574850');
   }
   if(s.enemy)drawResident(c,'guard',s.enemy.p.x*T+8,s.enemy.p.y*T+14,s.clock);
  }else{
   const b=s.boss;if(b.phase==='warn'){
    for(let p=shift(b.p,b.dx,b.dy);s.map.tiles[p.y]?.[p.x]==='.';p=shift(p,b.dx,b.dy)){rect(c,p.x*T,p.y*T+5,16,6,'#ce596d99');}
    b.spikes.forEach(p=>rect(c,p.x*T+1,p.y*T+1,14,14,'#c6607a'));
   }
   uros32(c,b,t);
  }
  const blend=Math.max(0,Math.min(1,(t-s.moved)/.1)),px=(s.from.x+(s.p.x-s.from.x)*blend)*T+8,py=(s.from.y+(s.p.y-s.from.y)*blend)*T+14;
  c.fillStyle='#53574538';c.fillRect(px-4,py-2,8,2.5);c.fillRect(px-5.5,py-1.5,11,1.5);
  c.fillStyle='#54534442';c.fillRect(px-3.5,py-1,7,1.5);
  if(s.fx&&t-s.fx.t<.26)path(c,[[s.fx.from.x*T+8,s.fx.from.y*T+7],[s.fx.to.x*T+8,s.fx.to.y*T+7]],s.fx.kind===2?'#674b45':'#fff0aa',2);
  const reach=s.fx?Math.max(0,.18-(t-s.fx.t)):0;
  drawButter(c,px,py,s.face,t,{size:16,moving:t-s.moved<.15,attack:s.swing||reach,hurt:s.hurt>0});
  if(s.swing>0)slash(c,px,py,s.face,s.swing);
  // Keep a device-pixel-snapped view around Butter. The arena retains the full
  // warning lanes so its telegraphs are visible at either end on a phone.
  const width=Math.max(1,Math.min(1920,Math.round(cv.clientWidth*(devicePixelRatio||1)))),height=Math.round(width*H/W);
  if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height;}
  const viewW=s.boss?low.width:cv.clientWidth<510?400:512,viewH=Math.round(viewW*H/W);
  const cx=Math.round(Math.max(0,Math.min(low.width-viewW,px*DENSITY-viewW*.50)));
  const cy=Math.round(Math.max(0,Math.min(low.height-viewH,(py-7)*DENSITY-viewH*.62)));
  out.imageSmoothingEnabled=false;
  out.drawImage(low,cx,cy,viewW,viewH,0,0,width,height);
  if(pan){
   const t=Math.min(1,(s.clock-pan.start)/.18),u=t*t*(3-2*t),[dx,dy]=pan.dir;
   if(t<1){
    const x=Math.round((1-u)*dx*width),y=Math.round((1-u)*dy*height);
    out.drawImage(cv,x,y);out.drawImage(pan.last,x-dx*width,y-dy*height,width,height);
   }else pan=null;
  }
 };
}
