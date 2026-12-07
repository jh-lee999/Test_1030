import {SUMP} from './worldtree-roots.js?v=feedback160';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';

// Alpha >=64 bounds of the unchanged 96px journey-roots.png source cells.
// Placement follows rootProp/rootDoor, including their different foot offsets.
const opaque={valve:[26,52,71,85],cup:[31,54,66,85],grip:[14,32,83,85],arch:[21,32,76,85]};
function piece(id,at,scale=1,dy=0){
 const size=Math.round(96*scale),x=Math.round((at.x+.5)*32-size/2),y=Math.round(at.y*32+27+dy-81*scale),b=opaque[id];
 return {id,left:(x+b[0]/96*size)/32,top:(y+b[1]/96*size)/32,right:(x+b[2]/96*size)/32,bottom:(y+b[3]/96*size)/32};
}
const channel=(a,b)=>({id:'water',left:Math.min(a.x,b.x)+.28,right:Math.max(a.x,b.x)+.72,top:Math.min(a.y,b.y)+.28,bottom:Math.max(a.y,b.y)+.72});
export function sumpComposition(s,p){
 if(s.scene!=='rootCellar'||!s.root?.shown||s.root.defeated||!['north','side'].includes(s.root.valve)||Math.abs(p.x-SUMP.pivot.x)>1.75||Math.abs(p.y-SUMP.pivot.y)>1.75)return null;
 const landmarks=[butterBounds(p),piece('valve',SUMP.pivot)];
 if(s.root.valve==='north'){
  // Keep the same view as the root withdraws. The source spring was already
  // found; frame this branch's visible destination rather than the whole room.
  landmarks.push(piece('arch',{x:12,y:3},1,-6),piece('grip',SUMP.arch,1.22),channel(SUMP.pivot,SUMP.arch));
 }else{
  const turn={x:12,y:6},bend={x:6,y:6};
  landmarks.push(piece('cup',SUMP.cup),channel(SUMP.pivot,turn),channel(turn,bend),channel(bend,SUMP.cup));
 }
 return {id:'sump-flow',landmarks};
}
export function sumpNoticeZones(s,p){
 const view=sumpComposition(s,p);if(!view)return [];
 const boxes=view.landmarks.filter(b=>b.id!=='hero'),front=s.waterFront;
 // A packet takes the branch that was selected when it reached the valve.
 // Turning the valve does not recall water already travelling to the old cup.
 if(front?.branch&&front.branch!==s.root.valve){
  const path=[...front.path.slice(0,front.leg),front.p];
  for(let i=1;i<path.length;i++)boxes.push(channel(path[i-1],path[i]));
 }
 return boxes.map(b=>({x:b.left,y:b.top,w:b.right-b.left,h:b.bottom-b.top,gap:6}));
}
export function sumpActionLabel(s,o){
 if(o.kind==='rootSpring'&&s.root.shown)return '되살아난 벽샘 살피기';
 if(o.kind!=='rootValve'||o.useTool!=='sword')return o.label;
 const branch=s.face==='up'?'north':'side',name=branch==='north'?'북쪽':'벽감';
 return '검으로 '+name+' 물길 '+(s.root.valve===branch?'확인하기':'돌리기');
}
