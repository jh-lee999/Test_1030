import {groundPixel} from './worldtree-patrol.js?v=utility204';
import {MONSTER_SCALE} from './worldtree-monster-style.js?v=actors183';

export const PATROL_FOOT=57/64;
export const PATROL_SIZE=Object.freeze({drone:Math.round(51*MONSTER_SCALE),guard:Math.round(48*MONSTER_SCALE)});
export function droneLift(time,quiet=false,defeatAge=null){
 return defeatAge===null?5+(quiet?0:Math.sin(time*4.9)*1.45):Math.max(0,5-defeatAge*20);
}
export function droneFrame(p,time,quiet=false,defeatAge=null){
 const size=PATROL_SIZE.drone,lift=droneLift(time,quiet,defeatAge);
 return {x:Math.round(p.x-size/2),y:Math.round(p.y-lift-size*PATROL_FOOT),size,lift};
}
export function droneImpactPoint(at,time,quiet=false,defeated=false){
 const frame=droneFrame(groundPixel(at),time,quiet,defeated?0:null);
 // The unchanged 64px source cells put the drone's hull at (32,32).
 return {x:frame.x+frame.size/2,y:frame.y+frame.size/2};
}
