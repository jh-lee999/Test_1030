import {DIRECTIONS} from './worldtree-world.js?v=relic23';
// Royal windows and the optional gem room share one swept contact rule.
// Callers own their sockets, blockers, effects and persistent rewards.
export function advanceLightRay(ray,hero,face,focused,dt,speed=4.9){
 ray.life+=dt;
 const [dx,dy]=DIRECTIONS[ray.face],distance=speed*dt;
 const along=(hero.x-ray.x)*dx+(hero.y-ray.y)*dy,across=Math.abs((hero.x-ray.x)*dy-(hero.y-ray.y)*dx);
 if(!ray.turned&&focused&&across<=.46&&along>=-.23&&along<=distance+.25){
  ray.face=face;ray.x=hero.x;ray.y=hero.y;ray.turned=true;return {reflected:true};
 }
 const previousX=ray.x;ray.x+=dx*distance;ray.y+=dy*distance;
 return {reflected:false,previousX,cell:{x:Math.round(ray.x),y:Math.round(ray.y)}};
}
