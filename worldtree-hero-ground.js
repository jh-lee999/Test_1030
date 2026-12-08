import {BUTTER_WORLD_SIZE,BUTTER_SCALE} from './worldtree-actor-density.js?v=focus187';

// Existing soles end at197..199 in the source; the shared cell marker is200.
// Move the WHOLE actor and held equipment by the same small display offset.
export const HERO_PLANT=2*BUTTER_WORLD_SIZE/128;
export function leapHeight(s,p){
 if(!s.leap)return 0;
 const u=Math.max(0,Math.min(1,Math.hypot(p.x-s.leap.x,p.y-s.leap.y)/4));return Math.sin(Math.PI*u)*13;
}
export function heroGroundShadow(c,x,y,lift=0){
 const scale=BUTTER_SCALE,weight=1-Math.min(.5,Math.max(0,lift)/40);
 c.save();c.globalAlpha*=weight;
 for(const [rx,ry,alpha]of [[12.5,3.4,'#67534628'],[8.7,2.35,'#51464a35'],[4.8,1.15,'#493f4138']]){
  c.fillStyle=alpha;c.beginPath();c.ellipse(x,y+1,rx*scale,ry*scale,0,0,Math.PI*2);c.fill();
 }c.restore();
}
