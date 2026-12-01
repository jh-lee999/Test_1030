// The new treasure stays readable while the previous one answers its curse.
// Butter can keep walking through the whole exchange.
import {rect,polygon,stroke} from './worldtree-fieldcraft-art.js?v=springwater40';
import {twinkle} from './worldtree-journey-scenery.js?v=springwater40';
import {relic} from './worldtree-journey-world.js?v=switchyard42';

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
export function acquiredTreasure(c,art,event,hero,age,quiet,paint){
 if(age>=2)return;
 const {id}=event,hand=(hero.x+.5)*32,feet=(hero.y+.88)*32,rise=quiet?1:clamp(age/.3);
 // The giver often stands one tile north: lifting the treasure straight up
 // would cover their face. Keep the exchange on the open side of Butter.
 const view=c.getTransform(),left=-view.e/view.a,right=(c.canvas.width-view.e)/view.a;
 let side=event.side??1;
 if(hand+side*76<left||hand+side*76>right)side=-side;
 const x=Math.max(left+30,Math.min(right-30,hand+side*41));
 const top=feet-36-Math.round(Math.sin(rise*Math.PI/2)*7);
 c.save();c.globalAlpha=Math.min(1,(2-age)/.20);
 if(age<.73)curse(c,id,id==='rope'||id==='sword'||id==='staff'?hand:x,top,feet,age,quiet);
 if(age<.65){
  const t=quiet?.65:clamp(age/.36),from=hand+side*11,h=feet-15;
  stroke(c,[[from,h],[from+(x-from)*.44,h-1],[from+(x-from)*t,h-(h-top+3)*t*t]],'#e7c889',1);
 }
 const answer=id!=='staff'&&age>.5;
 const closing=id==='crown'&&age>1.23;
 const time=age-(closing?1.23:.5),u=quiet?1:clamp(time/.30);
 const mainX=x+side*(answer?Math.round(u*11):0);
 if(answer){
  const mate=closing?'staff':relic(id).remedy,from=x-side*9,up=quiet?1:Math.sin(u*Math.PI/2);
  const yy=top+Math.round((1-up)*20)+2,xx=from-side*Math.round(up*4);
  c.save();c.globalAlpha=Math.min(1,time/.12);
  litRelic(c,art,mate,xx,yy,19,paint);c.restore();
  const seal=clamp((time-.17)/.32);
  if(time>.17&&time<.78){
   const a=xx+side*4,b=mainX-side*6,h=top-6;
   stroke(c,[[a,h+3],[a+(b-a)*.4,h+2],[a+(b-a)*seal,h-1]],closing?'#dfc789':'#d3bc85',1);
   twinkle(c,Math.round(a+(b-a)*seal),h-1,quiet?2:2+Math.round(Math.sin(seal*Math.PI)*1.5),'#ffe5a6');
  }
 }
 litRelic(c,art,id,mainX,top,32,paint);
 if(id==='staff'&&age<1.18)twinkle(c,mainX-6,top-27,age>.24&&age<.65?3:1,'#f2bdc2');
 c.restore();
}
