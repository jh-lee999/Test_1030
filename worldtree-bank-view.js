import {nearby,DASH_TILES} from './worldtree-journey.js?v=finisher167';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {fitLandmarks} from './worldtree-reflection-view.js?v=court99';
import {duelClear} from './worldtree-duel-view.js?v=finisher167';

const rooms=new Set(['gallery','freightCut','falls']);
const hero=(p,id='hero')=>({id,left:p.x-.55,right:p.x+1.55,top:p.y-.9,bottom:p.y+1.2});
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
  if(nearby(at)?.kind!=='jumpBank')return null;
  from=at.p;face=at.face;
 }
 const [dx,dy]=DIRECTIONS[face],to={x:from.x+dx*DASH_TILES,y:from.y+dy*DASH_TILES};
 return {id:'bow-bank',key:[s.scene,from.y,Math.min(from.x,to.x),Math.max(from.x,to.x)].join(':'),
  landmarks:[hero(p),hero(from,'departure'),hero(to,'landing')],liveLandmarks:[hero(p)]};
}

export function fitBank(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition,12-1e-5,8-1e-5))return previous;
 // Keep the close view and pan into spare space before reducing its scale.
 return fitLandmarks(base,space,composition,{margin:12,gap:8,centerPortrait:false});
}
