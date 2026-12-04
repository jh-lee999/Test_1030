import {restSite} from './worldtree-rest.js?v=quickstaff101';
import {maxHealth} from './worldtree-health.js?v=foundry68';

export function restEmblem(c,x,y,size=1,ready=true){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size);
 c.fillStyle=ready?'#f9e9c5':'#e0d6bb';c.strokeStyle=ready?'#8c8b66':'#aaa087';c.lineWidth=1;
 c.beginPath();c.roundRect(-7,-6,14,13,3);c.fill();c.stroke();
 c.fillStyle=ready?'#c87970':'#a39e88';c.beginPath();
 c.moveTo(0,4);c.lineTo(-4,0);c.bezierCurveTo(-7,-4,-1,-6,0,-2);c.bezierCurveTo(1,-6,7,-4,4,0);c.closePath();c.fill();c.restore();
}
export function restMarker(c,s,object){
 if(!restSite(s,object)?.ready||s.hp>=maxHealth(s)||Math.hypot(object.x-s.p.x,object.y-s.p.y)>4.5)return;
 const x=(object.x+.5)*32+20,y=(object.y+.85)*32-14;
 // A small cloth tag hangs on the existing furnishing, never on the hero.
 c.save();c.strokeStyle='#8c8065';c.lineWidth=1;c.beginPath();c.moveTo(x-6,y+4);c.lineTo(x-10,y+8);c.stroke();c.restore();
 restEmblem(c,x,y,.7);
}
export function restEffect(c,s,event,quiet){
 const age=s.clock-event.t;if(age<0||age>1.05)return;
 const u=age/1.05,x=(event.at.x+.5)*32,y=(event.at.y+.8)*32;
 c.save();c.globalAlpha=Math.min(1,(1-u)*2);c.strokeStyle='#c9d5a5';c.lineWidth=1.4;
 c.beginPath();c.ellipse(x,y+3,quiet?18:12+u*13,quiet?5:3+u*3,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<Math.min(3,event.gain);i++)restEmblem(c,x+(i-1)*13,y-24-(quiet?0:u*17+i*3),.48);
 c.restore();
}
