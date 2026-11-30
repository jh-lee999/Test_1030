import {areas,T,W,H,tile} from './dewtrail-world.js';
const r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(c,points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function oval(c,x,y,w,h,col){for(let i=-h;i<=h;i++){const a=Math.round(w*Math.sqrt(1-i*i/(h*h)));r(c,x-a,y+i,2*a+1,1,col);}}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function flower(c,x,y,color){r(c,x,y,1,4,'#446638');r(c,x-2,y-1,5,2,color);r(c,x-1,y-2,2,4,color);r(c,x,y-1,1,1,'#e8ba6a');}
function crown(c,x,y,size,p){
  oval(c,x,y,size,Math.ceil(size*.7),p[0]);oval(c,x-1,y-2,size-1,Math.ceil(size*.65),p[1]);
  oval(c,x-2,y-4,size-3,Math.ceil(size*.47),p[2]);r(c,x-5,y-6,4,2,p[3]);r(c,x+1,y-7,3,2,p[3]);
}
function tree(c,x,y,rng,spring){
  const p=spring?['#295759','#366e66','#508574','#83a087']:['#304f42','#477248','#699453','#a6b768'];
  oval(c,x+3,y+4,12,4,'#486d46');r(c,x-4,y-7,8,12,'#694e3b');r(c,x-2,y-3,2,7,'#ae8355');
  crown(c,x-6,y-10,10,p);crown(c,x+6,y-11,10,p);crown(c,x,y-18,12,p);
  if(rng()>.5)r(c,x+4,y-17,3,2,'#d2bc69');
}
function root(c,x,y,rng){
  poly(c,[[x-13,y+6],[x-13,y-10],[x-7,y-19],[x+7,y-21],[x+13,y-14],[x+13,y+5]],'#443d43');
  poly(c,[[x-13,y-9],[x-5,y-20],[x+7,y-21],[x+13,y-14],[x+6,y-9],[x-5,y-6]],'#836851');
  for(let i=0;i<4;i++){const dx=Math.floor(rng()*18)-9;r(c,x+dx,y-8+i,2,5,'#624e46');}
  r(c,x-5,y-16,7,2,'#af8a63');r(c,x-8,y-14,3,2,'#af8a63');
}
function stump(c,x,y){
  poly(c,[[x-13,y+2],[x-10,y-2],[x-9,y-13],[x+9,y-13],[x+10,y-2],[x+14,y+3],[x+5,y+4],[x+1,y+2],[x-4,y+5]],'#684e36');
  r(c,x-7,y-10,3,11,'#a97845');r(c,x+4,y-10,3,12,'#8d633d');
  oval(c,x,y-12,10,4,'#c39a60');oval(c,x,y-12,7,2,'#876543');r(c,x-3,y-13,7,2,'#e3bf7f');
  flower(c,x-7,y-16,'#f2d58c');
}
function bell(c,x,y,done){
  for(const dx of [-10,8]){r(c,x+dx,y-19,4,24,'#5d473a');r(c,x+dx,y-18,1,21,'#bc915e');}
  r(c,x-13,y-22,27,5,'#68513c');r(c,x-13,y-23,27,2,'#c9a56a');r(c,x,y-19,1,4,'#654d38');
  poly(c,[[x-2,y-16],[x+3,y-16],[x+4,y-10],[x+6,y-7],[x-5,y-7],[x-3,y-10]],'#ebb95d');
  r(c,x-5,y-7,12,2,'#956841');r(c,x-2,y-14,2,3,'#fff0ad');if(done)r(c,x,y-5,3,3,'#8ce4e4');
}
function marker(c,x,y){oval(c,x,y,6,3,'#403e37');r(c,x-3,y-4,3,2,'#cfab73');r(c,x+2,y-3,3,2,'#af9663');}
function bloom(c,x,y){
  r(c,x-1,y-18,3,23,'#4d7856');oval(c,x-6,y-5,5,2,'#77a275');oval(c,x+6,y-11,5,3,'#9db078');
  for(const [dx,dy] of [[-5,0],[5,0],[0,-4],[0,4]])oval(c,x+dx,y-18+dy,4,3,'#e4c3c0');
  oval(c,x,y-18,3,2,'#ffe598');
}
export function paintLand(area,bridge,done){
  const surface=document.createElement('canvas');surface.width=W;surface.height=H;
  const c=surface.getContext('2d'),underground=area==='hollow',spring=area==='spring';
  const rng=random(underground?703:spring?105:63);
  for(let y=0;y<10;y++)for(let x=0;x<15;x++){
    const t=tile(area,x,y),a=x*T,b=y*T,water='~BF'.includes(t);
    r(c,a,b,T,T,water?(underground?'#397474':'#538f93'):underground?'#a28c68':spring?'#98b784':'#acc77d');
    if(water){
      for(let j=0;j<7;j++)r(c,a+Math.floor(rng()*19),b+Math.floor(rng()*23),3+Math.floor(rng()*4),1,'#77afb0');
      if(!'~BF'.includes(tile(area,x-1,y))){r(c,a,b,3,T,'#586d53');r(c,a+3,b,2,T,'#9cb589');}
    }else{
      for(let j=0;j<9;j++){const dx=a+Math.floor(rng()*22),dy=b+Math.floor(rng()*22);r(c,dx,dy,2,1,underground?'#8e795f':spring?'#83a678':'#98b772');if(j%3===0)r(c,dx+2,dy-1,1,1,underground?'#c1a982':'#cad38a');}
      if(!underground&&t==='.'&&rng()>.82){flower(c,a+7,b+9,spring?'#e4c6d0':'#fff0c5');flower(c,a+13,b+6,'#f2d98b');}
    }
  }
  if(area==='glade'){
    // A worn trail joins the bell, stump and burrow. Draw small overlapping patches to soften tile edges.
    const trail=[[86,99],[91,107],[105,119],[133,124],[159,118],[180,115],[202,124],[221,138],[241,139],[261,133],[278,118],[298,109]];
    for(let i=1;i<trail.length;i++){
      const [ax,ay]=trail[i-1],[bx,by]=trail[i],dist=Math.ceil(Math.hypot(bx-ax,by-ay));
      for(let j=0;j<=dist;j+=2){const k=j/dist,px=ax+(bx-ax)*k,py=ay+(by-ay)*k;
        oval(c,px,py,6+Math.floor(rng()*3),4+Math.floor(rng()*2),'#c0bc7d');
        if(rng()<.4)r(c,px-2,py+1,2,1,'#d0c88a');
      }
    }
  }
  if(spring){
    // Broad leaf blades establish the much smaller scale on this side of the burrow.
    for(const [x,y] of [[47,73],[104,173],[175,58],[204,184],[278,175],[65,137]]){
      poly(c,[[x,y],[x-13,y-22],[x-21,y-26],[x-17,y-14],[x-8,y-4]],'#638e69');
      poly(c,[[x,y],[x+2,y-29],[x+9,y-38],[x+9,y-19],[x+5,y-6]],'#719978');
      poly(c,[[x,y],[x+7,y-29],[x+4,y-8]],'#bad096');
      r(c,x-3,y,6,2,'#7c9c71');
    }
  }
  // Raised banks are layered in row order to leave a clearly readable walking surface.
  for(let y=0;y<10;y++)for(let x=0;x<15;x++){
    const t=tile(area,x,y),cx=x*T+12,cy=y*T+14;
    if(t==='#'){if(underground)root(c,cx,cy,rng);else tree(c,cx,cy,rng,spring);}
    if(t==='G')bell(c,cx,cy,done);
    if(t==='S')stump(c,cx,cy);
    if(t==='D'||t==='O'){
      oval(c,cx,cy-3,10,6,underground?'#726047':'#688353');
      oval(c,cx,cy-2,7,4,'#374a3f');marker(c,cx,cy);
      r(c,cx-9,cy-8,6,2,'#b5a274');r(c,cx+2,cy-9,5,2,'#a59768');
    }
    if(t==='P'){oval(c,cx,cy,9,4,bridge?'#718657':'#6a604c');oval(c,cx,cy-1,6,2,bridge?'#bac67c':'#c0a478');}
    if(t==='B'&&bridge){for(let i=0;i<3;i++){oval(c,cx-9+i*8,cy,6,5,'#49745f');oval(c,cx-9+i*8,cy-2,6,4,'#8db473');r(c,cx-12+i*8,cy-3,6,1,'#bbca80');}}
    if(t==='F')bloom(c,cx,cy);
  }
  return surface;
}
export function paintSeed(c,x,y){oval(c,x,y+3,7,2,'#75664f');oval(c,x,y-2,6,7,'#84543d');oval(c,x-1,y-3,4,5,'#b9814e');r(c,x-3,y-6,2,3,'#e8b372');r(c,x,y-10,2,3,'#526346');r(c,x+2,y-12,4,2,'#799356');}
export function paintDrop(c,x,y){poly(c,[[x,y-10],[x+5,y-3],[x+5,y+1],[x+2,y+4],[x-3,y+4],[x-5,y+1],[x-4,y-4]],'#447b86');poly(c,[[x,y-8],[x+3,y-2],[x+2,y+2],[x-2,y+2],[x-3,y-1]],'#87e1db');r(c,x-2,y-3,2,3,'#f2ffdc');}
