import {urosPosition} from './worldtree-uros.js?v=secrets194b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {forkPosition} from './worldtree-thorn.js?v=secrets194b';
import {fitLandmarks} from './worldtree-reflection-view.js?v=secrets194b';

// Whole 83px Uros cells, his rotating fork, gems and floating bob all fit
// inside this envelope. During a committed relocation, include both ends so
// the camera does not change zoom with every floating animation frame.
const bossBox=at=>({left:at.x-1.35,right:at.x+2.35,top:at.y-2.5,bottom:at.y+1.35});
const union=boxes=>({left:Math.min(...boxes.map(b=>b.left)),right:Math.max(...boxes.map(b=>b.right)),top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom))});
export function duelComposition(s,p){
 const b=s.uros;if(s.scene!=='heartwell'||!b)return null;
 const at=urosPosition(s),positions=[at,...(b.phase==='float'?[b.from,b.to]:[])].filter(Boolean);
 const landmarks=[butterBounds(p),
  // The rain marks cover a neighbour of the rounded player tile. Reserve
  // that nearby floor before they appear, rather than jerking the view when
  // the first warning is drawn beside the player's feet.
  {id:'nearby-ground',left:p.x-1.8,right:p.x+2.8,top:p.y-1.4,bottom:p.y+2.85},
  {id:'uros',...union(positions.map(bossBox))}];
 // Anticipate the step already committed by the player. Empty nearby floor
 // is a planning margin; actual figures and appeared warnings stay mandatory
 // while the view eases toward that plan.
 const arrival=s.motion?.to;
 if(arrival)landmarks.push(
  {id:'arrival-hero',left:arrival.x-.55,right:arrival.x+1.55,top:arrival.y-.9,bottom:arrival.y+1.2},
  {id:'arrival-ground',left:arrival.x-1.8,right:arrival.x+2.8,top:arrival.y-1.4,bottom:arrival.y+2.85});
 const pin=forkPosition(s);
 if(pin)landmarks.push({id:'fork',...bossBox(pin)});
 for(const mark of b.marks)if(!mark.fell||s.clock-mark.fire<.3)landmarks.push({id:'seed',left:mark.x-.25,right:mark.x+1.25,top:mark.y+.1,bottom:mark.y+1.35});
 return {id:'duel',landmarks,liveLandmarks:landmarks.filter(b=>b.id!=='nearby-ground'&&!b.id.startsWith('arrival-')).map(b=>b.id==='uros'?{id:'uros',...bossBox(at)}:b)};
}
export function duelClear(frame,space,composition,margin=12,gap=8){
 if(!composition)return true;
 const epsilon=1e-6;
 const {width,height}=space.viewport,controls=Object.values(space.controls).filter(c=>c?.width>0&&c.bottom>c.top);
 return composition.landmarks.every(b=>{
  const r={left:(b.left-frame.left)*frame.tile,right:(b.right-frame.left)*frame.tile,top:(b.top-frame.top)*frame.tile,bottom:(b.bottom-frame.top)*frame.tile};
  return r.left>=margin-epsilon&&r.right<=width-margin+epsilon&&r.top>=margin-epsilon&&r.bottom<=height-margin+epsilon&&!controls.some(c=>r.left<c.right+gap-epsilon&&r.right>c.left-gap+epsilon&&r.top<c.bottom+gap-epsilon&&r.bottom>c.top-gap+epsilon);
 });
}
export function fitDuel(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition))return previous;
 // Hold the established combat scale as the player closes in. The camera
 // may widen for a farther corner or a thrown fork, never pump with poses.
 const start=previous?{...previous,tile:Math.min(base.tile,previous.tile)}:base;
 return fitLandmarks(start,space,composition,{margin:16,gap:12,minRatio:.24,centerPortrait:false});
}
export function advanceDuelView(previous,target,dt,space,composition){
 if(!previous)return target;
 const {width,height}=space.viewport,u=1-Math.exp(-Math.max(0,Math.min(.1,dt))*7.5),mix=(a,b)=>a+(b-a)*u;
 const tile=mix(previous.tile,target.tile),cx=mix(previous.left+width/previous.tile/2,target.left+width/target.tile/2),cy=mix(previous.top+height/previous.tile/2,target.top+height/target.tile/2);
 const next={tile,left:cx-width/tile/2,top:cy-height/tile/2},live={...composition,landmarks:composition.liveLandmarks};
 // Ease toward the committed destination while keeping the figures that are
 // actually here clear. A nearby control boundary needs only a minimal pan.
 return duelClear(next,space,live,8,4)?next:fitLandmarks(next,space,live,{margin:10,gap:8,minRatio:.5,centerPortrait:false});
}
