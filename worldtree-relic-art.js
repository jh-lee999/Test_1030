// The new treasure stays readable while the previous one answers its curse.
// Butter can keep walking through the whole exchange.
import {rect,polygon,stroke} from './worldtree-fieldcraft-art.js?v=openways51';
import {twinkle} from './worldtree-journey-scenery.js?v=companions61';
import {relic} from './worldtree-journey-world.js?v=quickstaff101';

const clamp=v=>Math.max(0,Math.min(1,v));
function cookie(c,x,y){
 polygon(c,[[x-4,y],[x-3,y-3],[x,y-4],[x+3,y-2],[x+4,y+1],[x+1,y+3],[x-2,y+3]],'#d6aa70','#9c735a');
 rect(c,x-1,y-2,1,1,'#9a6755');rect(c,x+1,y,1,2,'#a57359');
}
function curse(c,id,x,y,feet,age,quiet){
 const u=clamp(age/.73),spread=quiet?5:3+u*6;
 c.save();c.globalAlpha=Math.min(1,(1-u)*3);
 if(id==='bow'){
  for(const side of [-1,1])stroke(c,[[x+side*(12+spread),y-22],[x+side*(7+spread),y-18],[x+side*(12+spread),y-15],[x+side*11,y-12]],'#bd776b',1.5);
 }else if(id==='sword'){
  for(const side of [-1,1]){
   const xx=x+side*(8+spread),yy=feet-1;
   polygon(c,[[xx-4,yy],[xx-2,yy-4],[xx+2,yy-5],[xx+5,yy-2],[xx+3,yy+1]],'#a69887','#7e756b');
  }
 }else if(id==='rope'){
  for(const side of [-1,1]){
   const xx=x+side*11,yy=feet-14;
   stroke(c,[[xx-4,yy-4],[xx+1,yy-2],[xx+3,yy],[xx+1,yy+2],[xx-3,yy+3],[xx-5,yy+1]],'#a35250',2);
   stroke(c,[[xx-4,yy-4],[xx-1,yy-3]],'#d28f74');
  }
 }else if(id==='shroud'){
  for(const side of [-1,1]){
   const xx=x+side*(15+spread);
   stroke(c,[[xx,y-13],[xx+side*3,y-12],[xx+side*5,y-15],[xx+side*7,y-15]],'#c5bfb6',2);
  }
 }else if(id==='crown'){
  cookie(c,x-16-spread,y-12-Math.round(u*3));cookie(c,x+14+spread,y-20+Math.round(u*2));
 }else{
  for(const side of [-1,1])rect(c,x+side*(11+spread),feet-9+Math.round(u*7),2,2,'#aa9397');
 }
 c.restore();
}
let lightSource,lightAtlas;
function litRelic(c,art,id,x,y,size,paint){
 if(lightSource!==art.treasures){
  lightSource=art.treasures;
  const mask=document.createElement('canvas');mask.width=lightSource.width;mask.height=lightSource.height;
  const ink=mask.getContext('2d');ink.drawImage(lightSource,0,0);ink.globalCompositeOperation='source-in';
  ink.fillStyle='#ffedb8';ink.fillRect(0,0,mask.width,mask.height);lightAtlas={treasures:mask};
 }
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])paint(c,lightAtlas,id,x+dx,y+dy,size);
 paint(c,art,id,x,y,size);
}
const handSize={staff:34,bow:23,sword:29,rope:20,shroud:17,crown:17};
function sourcePose(id,x,y,face,clock){
 const left=face==='left',back=face==='up';
 switch(id){
 case 'bow':return {x:x+1,y:y-23,size:27,depth:.52};
 case 'staff':return {x:x+(left?-10:10),y:y-(back?2:1),size:back?34:33};
 case 'sword':return {x:x+(left?-10:back?-12:12),y:y-8,size:28,angle:left?-.36:back?-.22:.12};
 case 'rope':return {x:x+(left?-9:9),y:y-(back?9:clock%4.7>2.4&&clock%4.7<3.25?10:8),size:20};
 case 'shroud':return {x:x-11,y:y-2,size:19};
 case 'crown':return {x:x+(left?-8:8),y:y-16,size:19};
 }
}
function paintPose(c,art,id,pose,paint){
 c.save();c.translate(pose.x,pose.y);
 if(pose.angle)c.rotate(pose.angle);
 if(pose.depth)c.scale(1,pose.depth);
 paint(c,art,id,0,0,pose.size);c.restore();
}
export function restingBow(c,art,x,y,paint){paintPose(c,art,'bow',sourcePose('bow',x,y),paint);}
export function acquiredTreasure(c,art,event,hero,face,age,quiet,paint){
 if(age>=2)return;
 const {id}=event,hand=(hero.x+.5)*32,feet=(hero.y+.88)*32,rise=quiet?1:clamp(age/.3);
 // The giver often stands one tile north: lifting the treasure straight up
 // would cover their face. Keep the exchange on the open side of Butter.
 const view=c.getTransform(),left=-view.e/view.a,right=(c.canvas.width-view.e)/view.a;
 let side=event.side??1;
 if(hand+side*76<left||hand+side*76>right)side=-side;
 const x=Math.max(left+30,Math.min(right-30,hand+side*41));
 const top=feet-36-Math.round(Math.sin(rise*Math.PI/2)*7);
 const handSide=face==='right'||face==='up'?1:-1,gripX=hand+handSide*(id==='crown'?0:11),gripY=feet-(id==='crown'?33:5);
 const {from}=event;
 if(from&&age<.38){
  const start=sourcePose(id,(from.x+.5)*32,from.y*32+27,from.face,event.t),t=clamp(age/.38);
  const u=t*t*(3-2*t);
  paintPose(c,art,id,{x:start.x+(gripX-start.x)*u,y:start.y+(gripY-start.y)*u-(quiet?0:5*Math.sin(u*Math.PI)),
   size:start.size+(handSize[id]-start.size)*u,angle:(start.angle||0)*(1-u),depth:(start.depth??1)+(1-(start.depth??1))*u},paint);
  return;
 }
 const lift=clamp((age-.38)/.25),lower=clamp((2-age)/.24),height=Math.min(lift,lower);
 c.save();
 if(age<.96)curse(c,id,id==='rope'||id==='sword'||id==='staff'?hand:x,top,feet,Math.max(0,age-.28),quiet);
 const answer=id!=='staff'&&age>.70;
 const closing=id==='crown'&&age>1.30;
 const time=age-(closing?1.30:.70),u=quiet?1:clamp(time/.26);
 const mainX=x+side*(answer?Math.round(u*11):0);
 if(answer){
  const mate=closing?'staff':relic(id).remedy,from=x-side*9,up=quiet?1:Math.sin(u*Math.PI/2);
  const yy=top+Math.round((1-up)*20)+2,xx=from-side*Math.round(up*4);
  c.save();c.globalAlpha=Math.min(1,time/.12,lower);
  litRelic(c,art,mate,xx,yy,19,paint);c.restore();
  const seal=clamp((time-.17)/.32);
  if(time>.17&&time<.78){
   const a=xx+side*4,b=mainX-side*6,h=top-6;
   stroke(c,[[a,h+3],[a+(b-a)*.4,h+2],[a+(b-a)*seal,h-1]],closing?'#dfc789':'#d3bc85',1);
   twinkle(c,Math.round(a+(b-a)*seal),h-1,quiet?2:2+Math.round(Math.sin(seal*Math.PI)*1.5),'#ffe5a6');
  }
 }
 const movingX=gripX+(mainX-gripX)*height,movingY=gripY+(top-gripY)*height;
 litRelic(c,art,id,movingX,movingY,handSize[id]+(32-handSize[id])*height,paint);
 if(id==='staff'&&age<1.18)twinkle(c,mainX-6,top-27,age>.24&&age<.65?3:1,'#f2bdc2');
 c.restore();
}
