import {staffScale} from './worldtree-treasure-growth.js?v=utility204';
import {STAFF_LAMPS} from './worldtree-secret-fields.js?v=utility204';
// The first dark stretch follows the excavation into the buried house. Later,
// Gabia's cave uses the same light while the bow moves its stone platforms.
// Lamp positions use world tiles, including the centre offset.
export const DARK_ROOMS={
 secretStaff:{occlude:false,lamps:STAFF_LAMPS.map((p,i)=>({x:p.x+.5,y:p.y+.4,r:2.5,secretIndex:i,id:'secret-'+i})).concat([{id:'secret-entry',x:12.5,y:13.3,r:2.5,lit:true,fixture:false}])},
 netiCave:{occlude:false,lamps:[{id:'buried-entry',x:3.2,y:10.5,r:1.9,lit:true},{id:'buried-pillar',x:8.5,y:7.7,r:2.3},{id:'buried-house',x:13.5,y:7.4,r:1.45,lit:true},{id:'buried-cache',x:19.5,y:6.7,r:2.1}]},
 netiHut:{lamps:[{id:'home-entry',x:10.7,y:12.8,r:1.65,lit:true},{id:'home-store',x:16.5,y:5.7,r:2.2}]},
 netiStore:{lamps:[{id:'store-entry',x:9.7,y:11.8,r:1.65,lit:true},{id:'store-exit',x:18.5,y:9.5,r:2}]},
 gabiaHall:{occlude:false,lamps:[{id:'gabia-entry',x:4.7,y:13.5,r:1.8,lit:true},{id:'gabia-rest',x:4.8,y:10,r:1.8,lit:true},{id:'gabia-exit',x:20.5,y:4.8,r:2.2}]}
};
export const LANTERN_RADIUS=4.25;
export const lanternRadius=s=>LANTERN_RADIUS*staffScale(s);
const lampIds=new Set(Object.values(DARK_ROOMS).flatMap(room=>room.lamps.filter(lamp=>!lamp.lit).map(lamp=>lamp.id)));
export const restoreLamps=raw=>new Set(Array.isArray(raw)?raw.filter(id=>lampIds.has(id)):[]);
export const lampLit=(s,lamp)=>lamp.lit||(Number.isInteger(lamp.secretIndex)?!!(s.secrets?.lamps&(1<<lamp.secretIndex)):s.litLamps.has(lamp.id));
export const isDark=id=>Object.hasOwn(DARK_ROOMS,id);
export const lanternLit=s=>s.owned.includes('staff')&&s.lanternOn;
export function setLantern(s,on){
 if(!s.owned.includes('staff'))return false;
 if(s.lanternOn!==on){s.lanternOn=on;s.revision++;s.events.push({type:'lantern',on,t:s.clock,life:.45});}
 return true;
}
export function lanternPrompt(s){
 return isDark(s.scene)&&s.owned.includes('staff')&&!s.lanternOn&&!s.motion
  ?{...s.p,kind:'lantern',label:'지팡이 등불 켜기'}:null;
}

// Passing a dark wall lamp with the staff lit leaves a permanent point of
// reference. This never opens a gate or requires collecting every lamp.
export function lightNearbyLamps(s,map,p){
 const room=DARK_ROOMS[s.scene];if(!room||!lanternLit(s))return;
 const at={x:p.x+.5,y:p.y+.45},furniture=furnitureCells(map);
 for(const lamp of room.lamps){
  if(lampLit(s,lamp)||Number.isInteger(lamp.secretIndex))continue;
  const dx=lamp.x-at.x,dy=lamp.y-at.y,distance=Math.hypot(dx,dy);
  if(distance>3||room.occlude!==false&&distance>.01&&rayDistance(map,at,dx/distance,dy/distance,distance,furniture)<distance)continue;
  s.litLamps.add(lamp.id);s.revision++;
  s.events.push({type:'lampLit',id:lamp.id,t:s.clock,life:.9});
 }
}
const furnitureCells=map=>new Set((map.solidCells??[]).map(([x,y])=>y*32+x));
function rayDistance(map,at,dx,dy,radius,furniture){
 for(let d=.12;d<radius;d+=.12){
  const x=Math.floor(at.x+dx*d),y=Math.floor(at.y+dy*d);
  if(map.tiles[y]?.[x]!=='.'&&!furniture.has(y*32+x))return d;
 }
 return radius;
}

// Ray endpoints include a little of the first wall's face, never the room
// behind it. The renderer uses this same polygon for all large light pools.
export function lightPolygon(map,at,radius){
 const points=[],samples=128,furniture=furnitureCells(map);
 for(let i=0;i<samples;i++){
  const a=i*Math.PI*2/samples,dx=Math.cos(a),dy=Math.sin(a);
  const reach=Math.min(radius,rayDistance(map,at,dx,dy,radius,furniture)+.3);
  points.push({x:at.x+dx*reach,y:at.y+dy*reach});
 }
 return points;
}
