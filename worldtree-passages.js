import {DIRECTIONS,shift} from './worldtree-world.js?v=relic23';

// Roads have a walkable verge on either side of the threshold. A doorway has jambs.
const routes=[
 ['witch','hub','southwall','freightCut','works','millRace','falls','lake','foot','hub'],
 ['hub','fenroad','reedgate','watchmere','hedgepath','hub'],
 ['watchmere','dyeYard'],['foot','highpass'],['southwall','works','switchyard','freightCut']
];
const link=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const roads=new Set(routes.flatMap(path=>path.slice(1).map((to,i)=>link(path[i],to))));
export const isFieldRoad=(from,to)=>roads.has(link(from,to));

const plainRoadKeys=new Set(['x','y','to','arrive','arriveFace','face','label','road','needs']);
// The painted road has a clear verge. Let an existing floor cell beside an
// ordinary threshold leave outward too, without carving ground or widening
// authored gates, bridges, stairs or water returns. The first staff gate still
// uses its normal ownership check in the journey's transition.
export function roadVergeAt(map,p){
 if(map.tiles[p.y]?.[p.x]!=='.')return null;
 return map.exits.find(door=>{
  if(!door.road||door.needs&&door.needs!=='staff'||Object.keys(door).some(key=>!plainRoadKeys.has(key)))return false;
  const [dx,dy]=DIRECTIONS[door.face],x=p.x-door.x,y=p.y-door.y;
  return x*dx+y*dy===0&&Math.abs(x*dy-y*dx)===1;
 })??null;
}

export function alongPassage(door,steps){
 const [dx,dy]=DIRECTIONS[door.face];
 return shift(door,dx,dy,steps);
}
export function distanceToEdge(map,door){
 const w=map.tiles[0].length,h=map.tiles.length;
 return {up:door.y+1,down:h-door.y,left:door.x+1,right:w-door.x}[door.face];
}
export function roadRuns(map){
 return map.exits.filter(e=>e.road).map(e=>[-1,distanceToEdge(map,e)].map(n=>{
  const p=alongPassage(e,n);return [p.x,p.y];
 }));
}
// Keep the foot of a tree or boulder and the bulk of its crown off the visible road.
export function inRoadMouth(map,x,y,margin=1.08){
 return map.exits.some(door=>{
  if(!door.road)return false;
  const [dx,dy]=DIRECTIONS[door.face],a=x-door.x,b=y-door.y;
  const forward=a*dx+b*dy,across=Math.abs(a*dy-b*dx);
  return forward>=-1.15&&forward<=distanceToEdge(map,door)&&across<=margin;
 });
}
