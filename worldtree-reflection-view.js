import {WINDOWS,windowLive} from './worldtree-crown.js?v=court200';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {GLASS_RAIL,carriageX} from './worldtree-glass.js?v=court200';

// Opaque bounds (alpha >=64) of the unchanged 128px journey-court.png cells.
// Placement/rounding follows courtPiece and keeps the original whole cells.
const opaque={font:[40,59,89,113],socket:[46,51,83,110],cart:[30,37,99,116],leaf:[36,41,95,111],seed:[36,41,95,111]};
function piece(id,at,scale,dx=0,dy=0){
 const side=Math.round(128*scale),x=Math.round((at.x+.5)*32+dx-side/2),y=Math.round(at.y*32+27+dy-110*scale),b=opaque[id];
 return {id,left:(x+b[0]/128*side)/32,top:(y+b[1]/128*side)/32,right:(x+b[2]/128*side)/32,bottom:(y+b[3]/128*side)/32};
}
const corridor=(a,b)=>({id:'light',left:Math.min(a.x,b.x)+.28,right:Math.max(a.x,b.x)+.72,top:Math.min(a.y,b.y)-.33,bottom:Math.max(a.y,b.y)+.22});
export function reflectionLandmarks(s,p){
 const w=WINDOWS[s.scene];if(!w)return null;
 const boxes=[butterBounds(p),piece('font',w.source,.83),corridor(w.source,w.inlay),corridor(w.inlay,w.socket)];
 if(s.scene==='sunPorch')boxes.push(piece('socket',w.socket,.83));
 else{
  boxes.push(piece('seed',w.socket,.64,6,9),piece('leaf',GLASS_RAIL.leaf,.86));
  const cart={x:carriageX(s),y:GLASS_RAIL.y};
  boxes.push(piece('cart',cart,.77,0,1.16),corridor(cart,{x:cart.x,y:GLASS_RAIL.leaf.y}));
 }
 return boxes;
}
export function reflectionComposition(s,p){
 const w=WINDOWS[s.scene];
 if(!windowLive(s,w)||!s.focus||Math.abs(p.x-w.inlay.x)+Math.abs(p.y-w.inlay.y)>=1.1)return null;
 return {id:'reflection',landmarks:reflectionLandmarks(s,p)};
}
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const overlapX=(a,b,dx)=>a.left+dx<b.right&&a.right+dx>b.left;
// Camera translation has two variables. Candidate X boundaries change which
// control intervals forbid Y; their edges and the preferred pan cover every
// free placement. Preserve scale first, then choose the smallest translation.
function pan(boxes,controls,w,h,margin,preferY=0){
 const loX=margin-Math.min(...boxes.map(b=>b.left)),hiX=w-margin-Math.max(...boxes.map(b=>b.right));
 const loY=margin-Math.min(...boxes.map(b=>b.top)),hiY=h-margin-Math.max(...boxes.map(b=>b.bottom));
 if(loX>hiX||loY>hiY)return null;
 const xs=[clamp(0,loX,hiX),loX,hiX];
 for(const b of boxes)for(const c of controls)xs.push(clamp(c.left-b.right,loX,hiX),clamp(c.right-b.left,loX,hiX));
 const unique=(list,prefer=0)=>[...new Set(list.map(n=>Math.round(n*1e6)/1e6))].sort((a,b)=>(a-prefer)**2-(b-prefer)**2);
 let best=null;
 for(const dx of unique(xs)){
  if(best&&dx*dx>best.score)break;
  const forbidden=[];
  for(const b of boxes)for(const c of controls)if(overlapX(b,c,dx))forbidden.push([c.top-b.bottom,c.bottom-b.top]);
  const ys=unique([clamp(preferY,loY,hiY),loY,hiY,...forbidden.flatMap(([a,b])=>[clamp(a,loY,hiY),clamp(b,loY,hiY)])],preferY);
  for(const dy of ys){
   const score=dx*dx+(dy-preferY)**2;if(best&&score>=best.score)break;
   if(forbidden.some(([a,b])=>dy>a+1e-5&&dy<b-1e-5))continue;
   best={dx,dy,score};break;
  }
 }
 return best;
}
export function fitLandmarks(base,space,composition,{margin=12,gap=10,minRatio=.5,centerPortrait=true}={}){
 if(!composition)return base;
 const {width,height}=space.viewport;
 const controls=Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top).map(c=>({left:c.left-gap,right:c.right+gap,top:c.top-gap,bottom:c.bottom+gap}));
 for(let k=0;k<=Math.round((1-minRatio)/.02);k++){
  const tile=base.tile*(1-k*.02),boxes=composition.landmarks.map(b=>({left:(b.left-base.left)*tile,right:(b.right-base.left)*tile,top:(b.top-base.top)*tile,bottom:(b.bottom-base.top)*tile}));
  const clear=boxes.every(b=>b.left>=margin&&b.right<=width-margin&&b.top>=margin&&b.bottom<=height-margin&&!controls.some(c=>overlapX(b,c,0)&&b.top<c.bottom&&b.bottom>c.top));
  if(k===0&&clear)return base;
  // A tall screen has spare space below the formerly clamped room view.
  // Center the active puzzle there instead of leaving it against the top edge.
  const top=Math.max(space.controls.hud?.bottom??0,space.controls.start?.bottom??0)+margin,bottom=(space.controls.pad?.top??height-margin)-margin;
  const preferY=centerPortrait&&width<height?(top+bottom-Math.min(...boxes.map(b=>b.top))-Math.max(...boxes.map(b=>b.bottom)))/2:0;
  const at=pan(boxes,controls,width,height,margin,preferY);
  if(at)return {tile,left:base.left-at.dx/tile,top:base.top-at.dy/tile};
 }
 return base;
}
export function fitReflection(base,space,composition){return fitLandmarks(base,space,composition);}

export function reflectionNoticeZones(s,p){
 if(!WINDOWS[s.scene]||!s.focus&&!s.ray&&!s.leafRay)return [];
 const boxes=reflectionLandmarks(s,p).filter(b=>b.id!=='hero');
 for(const r of [s.ray,s.leafRay])if(r)boxes.push({left:r.x+.18,right:r.x+.82,top:r.y-.4,bottom:r.y+.24});
 return boxes.map(b=>({x:b.left,y:b.top,w:b.right-b.left,h:b.bottom-b.top,gap:5}));
}
