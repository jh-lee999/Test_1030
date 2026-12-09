import {nearby,bowCrossing,DASH_TILES} from './worldtree-journey.js?v=landing249b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {fitLandmarks} from './worldtree-reflection-view.js?v=reflect247';
import {duelClear} from './worldtree-duel-view.js?v=landing249b';
import {THROAT} from './worldtree-roots.js?v=ember246';

const rooms=new Set(['gallery','freightCut','falls','emberway']);
const hero=butterBounds;
export const bowBankRoom=scene=>rooms.has(scene);

// Ask the same interaction query as E. Owning the bow is sufficient even
// while the staff is selected; neither this view nor E invents a new jump.
export function bankComposition(s,p){
 if(!bowBankRoom(s.scene)||!s.owned.includes('bow'))return null;
 let from,face;
 if(s.leap&&s.motion?.dash){from=s.leap;face=s.dashFace;}
 else{
  if(s.motion?.dash||s.motion?.impact||s.motion?.exit)return null;
  // A normal step already commits to this bank. Look ahead without ticking,
  // turning or writing to the live state, so the view starts before arrival.
  const at=s.motion?{...s,p:s.motion.to,face:s.motion.face,motion:null}:s;
  if(nearby(at)?.kind==='jumpBank'){from=at.p;face=at.face;}
  else{
   if(s.scene!=='emberway')return null;
   // The final gap is approached from below. Show its existing white lips
   // before a player must turn sideways over the void to discover the landing.
   const west=at.p.x<=THROAT.west;
   from={x:west?THROAT.west:THROAT.east,y:THROAT.row};face=west?'right':'left';
   const dx=from.x-at.p.x,dy=from.y-at.p.y,distance=Math.abs(dx)+Math.abs(dy),[fx,fy]=DIRECTIONS[at.face];
   if(distance>1||distance===1&&dx*fx+dy*fy<.5||distance===0&&at.face===(west?'left':'right')||!bowCrossing(at,from,face))return null;
  }
 }
 const [dx,dy]=DIRECTIONS[face],to={x:from.x+dx*DASH_TILES,y:from.y+dy*DASH_TILES};
 return {id:'bow-bank',key:[s.scene,from.y,Math.min(from.x,to.x),Math.max(from.x,to.x)].join(':'),
  landmarks:[hero(p),hero(from,'departure'),hero(to,'landing')],liveLandmarks:[hero(p)]};
}

export function bankNoticeZones(s,p){
 return (bankComposition(s,p)?.landmarks.slice(1)??[]).map(b=>({x:b.left,y:b.top,w:b.right-b.left,h:b.bottom-b.top,gap:5}));
}

export function fitBank(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition,12-1e-5,8-1e-5))return previous;
 // Keep the close view and pan into spare space before reducing its scale.
 return fitLandmarks(base,space,composition,{margin:12,gap:8,centerPortrait:false});
}
