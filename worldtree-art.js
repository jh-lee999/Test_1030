import {WIDTH,HEIGHT,REGIONS,DIRECTIONS,shift,same} from './worldtree-world.js?v=trails1';
import {roadSurface,roadDetail} from './worldtree-road-art.js?v=trails1';
import {ward} from './worldtree-engine.js?v=trails1';
import {BUTTER_ORIGINAL} from './assets/butter-original36/atlas.js';
const T=16,W=WIDTH*T,H=HEIGHT*T;
const art={},frames={};
function load(key,url,target=art){const im=new Image();im.src=url;return im.decode().then(()=>{target[key]=im;});}
export async function prepare(){
 await Promise.all([load('sheet','assets/berry-post/harbor.png'),load('poster','assets/butter-original36/poster.png'),load('erpin','assets/trickcal-elites71/erpin-poster.png'),load('guard','assets/trickcal-enemies43/guard-poster.png')]);
 for(const k of ['idle','walk'])load(k,BUTTER_ORIGINAL.clips[k].image,frames).catch(()=>{});
}
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function path(c,points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function stamp(c,sx,sy,sw,sh,x,y,w=sw*T,h=sh*T){c.drawImage(art.sheet,sx*T,sy*T,sw*T,sh*T,Math.round(x),Math.round(y),w,h);}
const rand=(x,y)=>((Math.imul(x+55,2654435761)^Math.imul(y+31,1597334677))>>>0)/4294967296;
function stone(c,x,y,n,theme){
 rect(c,x,y,16,16,theme.ground);
 if(n>.25){rect(c,x+1,y+14,14,1,'#483a4125');rect(c,x+1,y+1,13,1,'#fff3dc44');}
 rect(c,x+(n*10|0),y+7,2,1,'#544f5526');
}
function surface(s){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const theme=REGIONS[s.r], outdoor=s.place==='dungeon'&&!s.l,tiles=s.map.tiles;
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=tiles[y][x],px=x*T,py=y*T,n=rand(x,y);
  if(outdoor){
   const soil=s.map.terrain?.[y][x];
   if(v==='#'&&['water','chasm'].includes(soil)){
    rect(c,px,py,16,16,theme.water);if(n>.4){rect(c,px+3,py+4,6,1,'#ffffff42');rect(c,px+8,py+6,4,1,'#ffffff33');}
   }else if(v===':'){
    rect(c,px,py,16,16,'#d8bb89');rect(c,px+3+n*6,py+8,3,1,'#ad916977');rect(c,px+9,py+4+n*3,2,1,'#ffdfaa');
    if(s.r===1){rect(c,px,py+3,16,2,'#786c62');rect(c,px,py+12,16,2,'#786c62');rect(c,px+6,py+2,3,13,'#a37a55');}
   }else{
    rect(c,px,py,16,16,'#799158');stamp(c,22,11,1,1,px,py);
    if(s.r>0){rect(c,px,py,16,16,['','#d8ac6080','#9f8583b0','#aa9981a0','#98b7a470','#97a9ca88'][s.r]);}
    if(n>.93&&v!=='#')stamp(c,1,8,1,1,px+2,py+2,9,9);
   }
  }else{
   if(v==='#'){
    const edge=tiles[y+1]?.[x]==='.';
    rect(c,px,py,16,16,edge?theme.stone:'#363745');
    if(edge){
     rect(c,px,py+1,16,2,theme.color);rect(c,px,py+7,16,1,'#41404d');rect(c,px+(y%2?4:9),py+2,1,5,'#494652');rect(c,px+2,py+9,1,6,'#494652');rect(c,px,py+14,16,2,'#47444d');
    }else if(n>.65){rect(c,px+4,py+10,7,1,'#47454f');rect(c,px+8,py+7,2,3,'#41434e');}
   }else stone(c,px,py,n,theme);
  }
 }
 if(outdoor){
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const soil=s.map.terrain[y][x],px=x*T,py=y*T,n=rand(x,y);
   if(tiles[y][x]!=='#')continue;
   if(soil==='woods'||soil==='hedge'){
    if(s.r===2||s.r===5){stamp(c,12+(n>.6?2:0),10,2,2,px-5,py-11,24,28);}
    else if(soil==='hedge'){stamp(c,0,10,2,2,px-2,py-5,21,23);}
    else if((x+y)%2===0){stamp(c,s.r===3?4:n>.4?6:0,s.r===3?16:10,2,2,px-7,py-12,30,30);}
   }
  }
  for(const [x,y,type] of s.map.props){
   const px=x*T,py=y*T;
   if(type==='shed')stamp(c,0,0,4,3,px-14,py-17,40,32);
   if(type==='beds'){for(let j=0;j<2;j++){rect(c,px-7,py+j*7,31,6,'#936b4f');for(let k=0;k<4;k++)stamp(c,13,8,1,1,px-7+k*8,py-4+j*7,9,9);}}
   if(type==='yards'){stamp(c,16,3,3,3,px-9,py-9,29,26);stamp(c,24,10,2,1,px+10,py+1,20,10);}
   if(type==='crate'||type==='barrel')stamp(c,type==='crate'?2:17,type==='crate'?6:8,1,1,px,py);
   if(type==='mine')stamp(c,16,0,3,2,px-8,py-8,34,23);
   if(type==='ore')stamp(c,8,12,1,1,px,py);
   if(type==='spire')stamp(c,26,0,2,2,px-6,py-14,27,30);
   if(type==='tree')stamp(c,6,10,2,2,px-6,py-9,26,27);
  }
 }else if(s.place==='arena'){
  for(let x=4;x<=20;x+=4){stamp(c,26,0,2,2,x*T,13);stamp(c,26,0,2,2,x*T,14*T);}
 }else{
  const decor=[[13,8],[2,6],[7,8],[0,6],[14,8],[17,8]][s.r];
  for(const n of s.map.rooms){
   const x=(4+n%3*8)*T,y=(2+Math.floor(n/3)*6)*T;
   if(outdoor){
    stamp(c,...decor,1,1,x-32,y-30,13,13);
    if(n%2===0)stamp(c,6,10,2,2,x+24,y-36,24,23);
   }else{
    stamp(c,...decor,1,1,x-32,y-30,13,13);
    if(n%2===0)stamp(c,17,8,1,1,x+23,y-28,12,13);
    if(s.r===1){rect(c,x-24,y-10,48,2,'#94745c');rect(c,x-24,y+9,48,2,'#94745c');for(let i=-21;i<=20;i+=9)rect(c,x+i,y-9,2,18,'#a88a663a');}
    if(s.r===0){for(let j=0;j<3;j++){rect(c,x-26+j*7,y+18,6,5,'#8f7659');stamp(c,13,8,1,1,x-27+j*7,y+15,8,7);}stamp(c,0,6,1,1,x+17,y-23,11,12);}
    if(s.r===3){rect(c,x-29,y-15,56,2,'#878b74');for(let j=0;j<4;j++)stamp(c,13,8,1,1,x-23+j*12,y-19,11,10);}
    if(s.r===4){for(let j=0;j<5;j++){rect(c,x-27,y+9+j*4,54,1,'#998b7959');}stamp(c,4,7,1,1,x-28,y+12,12,12);}
    if(s.r===5){stamp(c,26,0,2,2,x-30,y-31,17,18);rect(c,x+19,y-21,1,13,'#a69b7b');icon(c,'bell',x+20,y-6,{},1);}
    if(s.r===2||s.r===5)stamp(c,6+(n%2),12,1,1,x+22,y+16,11,12);
   }
  }
 }
 return cv;
}
const pictures={
 sword:['..i','..i','.ii','.i.','gi.','gg.','d..'],
 bow:['.ggg','g..ig','.g..i','..g.i','...gi','..g.i','.g..i','g..ig','.ggg'],
 crown:['i...i...i','gi.igi.ig','ggggpgggg','.giiPiig.','.ggggggg.'],
 cloak:['...ppp...','..ppipp..','..pdddp..','.ppddppp.','.ppdpppp.','ppp..pppp','pi....pip'],
 rope:['..gggg.','.g...ig','.g...ig','..gggg.','...gg..','..gg...','..g....','.gg....'],
 staff:['...igi','..gpgp','...igg','..ig..','..g...','.ig...','.g....','ig....'],
 swordRelic:['.....ii','....ipi','...ipi.','..ipi..','.gig...','ggggg..','.g..g..','g......'],
 thorn:['.g....g..','..gg.g..g','g..gg..g.','.gggggg..','..gdgdgg.','ggdgddggg'],
 flower:['..pp.pp..','.pppippp.','..piippp.','.pppippp.','..ppgpp..','....g....','..gggg...'],
 anchor:['...iii...','..iggdi..','..ig.di..','...iii...','....g....','...ddd...','..ddddd..'],
 crystal:['...ii...','..ippi..','.ippppi.','ippppppi','.ippppi.','..ippi..','...ii...'],
 fire:['....p....','...pp....','..pgpp...','.pgigpp..','..gggg...','.ddggdd..','..dddd...','...dd....'],
 leaf:['.....gggg','...ggiigg','.ggiiggg.','ggiiggg..','ggggg....'],
 bell:['...g...','..gig..','.giiig.','.giigg.','ggggggg','...g...'],
};
function icon(c,name,x,y,palette={},size=2){
 const pat=pictures[name],w=pat[0].length;const colors={g:'#e4ac52',i:'#fff0bb',p:'#d56879',d:'#775549',...palette};
 for(let j=0;j<pat.length;j++)for(let i=0;i<pat[j].length;i++){const a=colors[pat[j][i]];if(a)rect(c,x-w*size/2+i*size,y-pat.length*size+j*size,size,size,a);}
}
const relicIcons=['crown','bow','swordRelic','cloak','rope','staff'];
function portal(c,p,theme,n,lit){
 const x=p.x*T,y=p.y*T;
 const facade=Number(n)||0;
 if(facade===1||facade===3||!facade)stamp(c,16,0,3,2,x-11,y-11,37,26);
 else if(facade===2||facade===5)stamp(c,0,3,3,2,x-8,y-12,33,29);
 else if(facade===4)stamp(c,4,0,4,3,x-12,y-17,40,32);
 else stamp(c,12,0,4,3,x-11,y-16,38,32);
 rect(c,x-3,y+15,22,2,'#8e7961');

}
function gateArt(c,g,theme,t){
 const x=g.p.x*T,y=g.p.y*T,mx=x+8,my=y+14;
 if([1,2,5,6].includes(g.kind)){
  rect(c,x,y,16,16,theme.water);rect(c,x+1,y+6,8,1,'#b8dfda');rect(c,x+8,y+12,6,1,'#a5c7ca');
 }
 if(g.kind===0){if(!g.open)icon(c,'thorn',mx,my,{g:'#456746',d:'#9a6156'});else rect(c,x+4,y+10,7,2,'#718052');}
 if(g.kind===1){icon(c,'flower',g.target.x*T+8,g.target.y*T+14,{g:'#65924d',i:'#ffdf93',p:g.open?'#fff7af':'#df6378'});if(g.open)icon(c,'leaf',mx,my,{g:'#6c9f50',i:'#c5d874'});}
 if(g.kind===2){for(const side of [-1,1]){const p=shift(g.p,g.dx,g.dy,side);icon(c,'anchor',p.x*T+8,p.y*T+15);}}
 if(g.kind===3){
  const px=g.plate.x*T,py=g.plate.y*T;rect(c,px+2,py+4,12,9,'#686773');rect(c,px+4,py+5,8,6,'#c7ac75');rect(c,px+6,py+6,4,4,'#78634f');
  const bx=g.block.x*T,by=g.block.y*T;
  rect(c,bx+1,by+3,14,12,'#5d5660');rect(c,bx+2,by+1,12,11,'#887e82');rect(c,bx+3,by+1,10,2,'#c6baad');rect(c,bx+1,by+4,2,7,'#a9a19b');
  rect(c,bx+5,by+5,6,5,'#bba781');rect(c,bx+7,by+6,2,3,'#7a6965');
 }
 if(g.kind===4)g.fires.forEach((p,i)=>icon(c,'fire',p.x*T+8,p.y*T+15,g.lit[i]?{}:{p:'#7b7372',g:'#928476',i:'#ad9b88'}));
 if((g.kind===3||g.kind===4)&&!g.open){
  rect(c,x,y+1,16,14,'#615456');for(let i=1;i<16;i+=5)rect(c,x+i,y+1,2,14,'#af9d85');rect(c,x,y+6,16,3,'#d1b48b');
 }
 if(g.kind===5)icon(c,'leaf',mx,my,{g:'#68945e',i:'#c4d79b'});
 if(g.kind===6)icon(c,'crystal',mx,my,{p:g.turns?'#c6faff':'#6682a0',i:g.turns?'#fff2bf':'#9db3ce'});
}
function snake(c,b,t){
 const x=b.p.x*T+8,y=b.p.y*T+8,low=b.phase==='stun'?4:0;
 for(let i=9;i>=0;i--){const w=8-i*.54,px=x+Math.sin(i*.68+t*3)*i*1.5,py=y+i*1.3;
  rect(c,px-w,py-2,w*2,5,'#625667');rect(c,px-w+1,py-2,w*2-2,3,'#dfd6cc');}
 rect(c,x-10,y-9+low,20,13,'#786372');rect(c,x-8,y-10+low,16,11,'#eee2cd');rect(c,x-6,y-12+low,12,12,'#f8efdc');
 for(const d of [-1,1]){rect(c,x+d*7-2,y-8+low,4,3,b.phase==='stun'?'#ffb95b':'#92465e');rect(c,x+d*5-1,y-14+low,3,5,'#b29996');}
 rect(c,x-2,y-7+low,4,4,b.phase==='stun'?'#f79a54':'#ba6e83');
}
function butter(c,s,x,y,factor){
 const k=s.clock-s.moved<.16?'walk':'idle',f=BUTTER_ORIGINAL.clips[k],im=frames[k];
 c.save();c.scale(factor,factor);c.translate(x,y);c.scale(s.flip?-1:1,1);
 c.imageSmoothingEnabled=true;if(s.hurt>0&&Math.floor(s.hurt*10)%2)c.globalAlpha=.55;
 if(im){const i=Math.floor(s.clock/f.duration*f.frames)%f.frames,scale=.297;c.drawImage(im,i%f.columns*f.width,Math.floor(i/f.columns)*f.height,f.width,f.height,-f.origin[0]*scale,-f.origin[1]*scale,f.width*scale,f.height*scale);}
 else c.drawImage(art.poster,-22,-42,43,48);c.restore();
}
export function renderer(cv){
 const low=document.createElement('canvas');low.width=W;low.height=H;const c=low.getContext('2d'),out=cv.getContext('2d');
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
  c.imageSmoothingEnabled=false;c.drawImage(bg,0,0);
  const t=s.clock,hub=s.place==='village',theme=REGIONS[s.r];
  if(hub){
   roadDetail(c,s,art);for(const g of s.map.gates)gateArt(c,g,REGIONS[g.kind],t);
  }else if(s.place==='dungeon'){
   for(const g of s.map.gates)gateArt(c,g,theme,t);
   const {start,end,chest}=s.map;
   for(const [p,back] of [[start,true],[end,false]]){
    if(!back&&s.l===2)continue;
    if(!back&&s.l===0){portal(c,p,theme.color,s.r+1,true);continue;}
    const x=p.x*T,y=p.y*T;rect(c,x,y,16,16,'#5d5352');for(let i=0;i<4;i++)rect(c,x+1,y+i*4,14,2,back?'#bba88c':'#edd29e');
    rect(c,x+5,y+(back?11:1),6,2,back?'#79acaa':'#fff4b6');
   }
   if(chest){stamp(c,2,7,1,1,chest.x*T,chest.y*T);rect(c,chest.x*T+2,chest.y*T+5,12,3,s.gear>s.r?'#77615a':'#ffe590');}
   if(s.l===2){
    const aura=ward(s);
    if(aura)for(const p of aura.cells){
     const x=p.x*T,y=p.y*T;rect(c,x+1,y+10,14,3,aura.active?'#ae5369':'#bd8590');rect(c,x+4,y+(aura.active?2:7),2,aura.active?10:4,aura.active?'#ffc1a4':'#eed1aa');
    }
    const x=end.x*T+8,y=end.y*T+12;rect(c,x-10,y-3,20,6,'#665664');rect(c,x-9,y-5,18,4,'#d4b685');
    if(!s.broken[s.r])icon(c,relicIcons[s.r],x,y-6+Math.round(Math.sin(t*3)),s.r===4?{g:'#ae515c',i:'#d38b85'}:{});
    else rect(c,x-3,y-5,6,2,'#574850');
   }
   if(s.enemy)c.drawImage(art.guard,s.enemy.p.x*T-4,s.enemy.p.y*T-11,25,27);
  }else{
   const b=s.boss;if(b.phase==='warn'){
    for(let p=shift(b.p,b.dx,b.dy);s.map.tiles[p.y]?.[p.x]==='.';p=shift(p,b.dx,b.dy)){rect(c,p.x*T,p.y*T+5,16,6,'#ce596d99');}
    b.spikes.forEach(p=>rect(c,p.x*T+1,p.y*T+1,14,14,'#c6607a'));
   }
   snake(c,b,t);
  }
  const blend=Math.max(0,Math.min(1,(t-s.moved)/.1)),px=(s.from.x+(s.p.x-s.from.x)*blend)*T+8,py=(s.from.y+(s.p.y-s.from.y)*blend)*T+14;
  rect(c,px-7,py-2,15,3,'#4d514664');
  if(s.fx&&t-s.fx.t<.26)path(c,[[s.fx.from.x*T+8,s.fx.from.y*T+7],[s.fx.to.x*T+8,s.fx.to.y*T+7]],s.fx.kind===2?'#674b45':'#fff0aa',2);
  const width=Math.max(W,Math.min(1440,Math.round(cv.clientWidth*(devicePixelRatio||1)))),height=Math.round(width*H/W);
  if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height;}
  out.imageSmoothingEnabled=false;out.drawImage(low,0,0,width,height);
  const f=width/W;butter(out,s,px,py,f);
  if(s.swing>0){
   const [dx,dy]=DIRECTIONS[s.face];out.save();out.scale(f,f);const a=Math.atan2(dy,dx)+(1-s.swing/.23)*1.65-.8;
   out.translate(px,py-8);out.rotate(a);rect(out,3,-1,4,3,'#7c5a4d');rect(out,7,-3,2,7,'#ebbb6a');rect(out,9,-1,14,3,'#fff1c6');rect(out,13,2,9,1,'#87a1a5');out.restore();
  }
  if(pan){
   const t=Math.min(1,(s.clock-pan.start)/.18),u=t*t*(3-2*t),[dx,dy]=pan.dir;
   if(t<1){
    const x=Math.round((1-u)*dx*width),y=Math.round((1-u)*dy*height);
    out.drawImage(cv,x,y);out.drawImage(pan.last,x-dx*width,y-dy*height,width,height);
   }else pan=null;
  }
 };
}
