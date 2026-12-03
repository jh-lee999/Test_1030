// The first dark stretch follows the excavation into the buried house. Later,
// Gabia's cave uses the same light while the bow moves its stone platforms.
// Lamp positions use world tiles, including the centre offset.
export const DARK_ROOMS={
 netiCave:{occlude:false,lamps:[{x:3.2,y:10.5,r:1.9},{x:8.5,y:7.7,r:1.65},{x:13.5,y:7.4,r:1.45}]},
 netiHut:{lamps:[{x:10.7,y:12.8,r:1.65},{x:16.5,y:5.7,r:1.05}]},
 netiStore:{lamps:[{x:9.7,y:11.8,r:1.65},{x:18.5,y:9.5,r:1.2}]},
 gabiaHall:{occlude:false,lamps:[{x:4.7,y:13.5,r:1.8},{x:4.8,y:10,r:1.8},{x:20.5,y:4.8,r:1.7}]}
};
export const LANTERN_RADIUS=4.25;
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

// Ray endpoints include a little of the first wall's face, never the room
// behind it. The renderer uses this same polygon for all large light pools.
export function lightPolygon(map,at,radius){
 const points=[],samples=128,step=.12;
 const furniture=new Set((map.solidCells??[]).map(([x,y])=>y*32+x));
 for(let i=0;i<samples;i++){
  const a=i*Math.PI*2/samples,dx=Math.cos(a),dy=Math.sin(a);let reach=radius;
  for(let d=.12;d<radius;d+=step){
   const x=Math.floor(at.x+dx*d),y=Math.floor(at.y+dy*d);
   if(map.tiles[y]?.[x]!=='.'&&!furniture.has(y*32+x)){
    reach=Math.min(radius,d+.3);break;
   }
  }
  points.push({x:at.x+dx*reach,y:at.y+dy*reach});
 }
 return points;
}
