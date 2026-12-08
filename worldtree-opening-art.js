// Story scenes are painted at native resolution. The library desk, the refuge
// door and the fallen arch each keep one fixed contact point for their actors.
import {frontierFrame as frontierPose} from './worldtree-frontier-art.js?v=ground205';
import {drawButter} from './worldtree-sprites.js?v=ground205';
import {mistletoe,scenery,twinkle} from './worldtree-journey-scenery.js?v=suspension231';
import {rect,polygon,stroke,craft} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {npcFrame} from './worldtree-npc-art.js?v=ground205';

const W=352,H=146,TAU=Math.PI*2;
const unit=v=>Math.min(1,Math.max(0,v));
function groundShadow(c,x,y,width){
 c.fillStyle='#53455243';c.beginPath();c.ellipse(x,y,width,3,0,0,TAU);c.fill();
}
function book(c,t){
 const x=202,y=105;
 polygon(c,[[x-23,y-2],[x-9,y-6],[x,y-3],[x+10,y-7],[x+22,y-3],[x+20,y+2],[x,y+5],[x-20,y+3]],'#926763','#694f51');
 polygon(c,[[x-22,y-4],[x-11,y-9],[x-4,y-8],[x,y-4],[x+7,y-9],[x+17,y-9],[x+21,y-5],[x+9,y-3],[x,y+2],[x-9,y-1]],'#e8d6a4','#a58c70');
 stroke(c,[[x-17,y-4],[x-10,y-6],[x-6,y-5]],'#b7a080');
 stroke(c,[[x+4,y-4],[x+13,y-7],[x+16,y-6]],'#bd9b7b');
 const u=unit(t/1.35),lift=Math.sin(Math.PI*u)*10;
 if(lift>1){
  const edge=x+14-25*u;
  polygon(c,[[x,y-4],[edge,y-10-lift],[edge+8,y-8-lift],[x+4,y-3],[x,y]],'#f2dfb2','#ba9d7b');
 }
}
function library(c,art,t){
 const arrival=unit((t-.40)/1.48),float=Math.round(Math.sin(t*1.65)*1.5);
 if(arrival>0){
  c.save();c.globalAlpha=.24+.76*arrival;
  frontierPose(c,art,203,100-arrival*18+float,65,'left',arrival<.76?2:Math.floor(t*2)%2,{clock:t,quiet:false});
  c.restore();
 }
 groundShadow(c,138,126,14);
 mistletoe(c,art,138,126,56,'right',t);
 book(c,t);
 for(let i=0;i<6;i++){
  const u=(t*.24+i*.171)%1;
  const xx=202+Math.sin(i*1.6+u*3.5)*(4+u*13),yy=100-u*29;
  if(u>.12&&u<.85)twinkle(c,xx,yy,i%3===0?2:1,'#f5d797');
 }
}
// A handful of low-contrast frames give each roof fire a separate rhythm.
function fire(c,x,y,h,t){
 const sway=Math.round(Math.sin(t*3.1+x)*2),tip=Math.round(Math.sin(t*4.2+x)*2);
 polygon(c,[[x-6,y],[x-8,y-5],[x-6,y-12],[x-3,y-8],[x+sway,y-h+tip],[x+3,y-h+5],
  [x+2,y-8],[x+6,y-12],[x+8,y-5],[x+5,y],[x,y+2]],'#c08075');
 polygon(c,[[x-4,y],[x-4,y-6],[x-1,y-5],[x+1+sway,y-h*.69],[x+3,y-4],[x+5,y-5],[x+4,y]],'#e3a474');
 rect(c,x-2,y-3,4,3,'#f3c988');
}
function refugee(c,art,x,y,id,t,progress){
 if(progress>=1)return;
 const walking=progress>0,pose=walking?Math.floor(t*5)%2:0,size=id===0?31:28;
 const bob=walking&&pose?1:0;
 groundShadow(c,x,y,7);
 npcFrame(c,art,id===0?'belita':'posher',x,y-bob,'right',walking?2:0,size);
}
function street(c,art,t){
 for(const [x,y,h] of [[38,49,17],[56,54,14],[99,61,13],[238,54,16],[282,46,19],[337,42,15]])fire(c,x,y,h,t);
 const draw=unit((t-.22)/1.15),pose=draw<.6?5:draw<1?6:9;
 groundShadow(c,145,82,12);
 frontierPose(c,art,145,83+Math.round(Math.sin(t*2)*1.4),79,'right',pose,{clock:t,quiet:false});
 const fall=unit((t-1.35)/.63);
 if(fall>0&&fall<1){
  const x=161+fall*65,y=50+fall*32;
  stroke(c,[[x-12,y-6],[x,y]],'#f5d294',2);rect(c,x-1,y-1,3,3,'#ffe5ad');
 }
 for(const [i,from,speed] of [[0,245,3],[1,267,2.4]]){
  const u=unit((t-(i?.25:.6))/speed);
  refugee(c,art,from+(323-from)*u,96-8*u,i,t,u);
 }
 groundShadow(c,223,126,13);mistletoe(c,art,223,126,52,'left',t);
 for(let i=0;i<5;i++){
  const step=(t*.34+i*.2)%1,xx=229+step*49,yy=108-Math.sin(step*Math.PI)*23;
  if(step>.06&&step<.92)twinkle(c,xx,yy,i%2?1:2,'#dfd8a3');
 }
 for(let i=0;i<9;i++){
  const u=(t*.19+i*.113)%1,x=33+i*34+Math.sin(u*4+i)*3,y=60-(i%3)*8-u*27;
  if(u<.8)rect(c,x,y,i%4===0?2:1,2,i%3?'#c99789':'#e2b38d');
 }
}
function hillside(c,art,t){
 for(const [name,x,y,k] of [['oakLean',170,64,.35],['youngOak',184,64,.28],['orchard',268,56,.37],['oakLean',334,47,.48]])scenery(c,art,name,x,y,k);
 craft(c,art,'witchGate',72,110,1.26);
 craft(c,art,'fallenLintel',72,110,1.22);
 const arrival=unit((t-.1)/1.60),walking=arrival>0&&arrival<1,x=238-29*arrival,y=132-5*arrival;
 groundShadow(c,143,125,13);mistletoe(c,art,143,125,55,'right',t);
 // Her grip stays on the shaft and the mallet head remains clear of her cheek.
 c.drawImage(art.staff,150,86,22,40);
 groundShadow(c,x,y,13);drawButter(c,art.butter,x,y,'left',t,{size:55,sourceLayout:art.butterLayout,quiet:art.actorQuiet,moving:walking,walkPhase:arrival*6});
 for(let i=0;i<4;i++){
  const u=(t*.10+i*.24)%1;
  if(u<.1||u>.82)continue;
  const px=198+i*28-u*16,py=74+(i%2)*16+u*22+Math.sin(u*6+i)*2;
  stroke(c,[[px,py],[px+2,py-1],[px+3,py-1]],i%2?'#a2ae7f':'#c4c99a');
 }
}
const scenes=[library,street,hillside],poster=[2.16,1.78,2.05];
export function prologueArt(canvas,art,part,elapsed=0,quiet=false){
 const c=canvas.getContext('2d'),age=quiet?poster[part]:elapsed;
 art.actorClock=age;art.actorQuiet=quiet;
 c.imageSmoothingEnabled=false;
 c.drawImage(art.opening,0,part*H,W,H,0,0,W,H);
 scenes[part](c,art,age);
}
