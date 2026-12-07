import {fanX} from './worldtree-archive.js?v=secrets194b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {archiveBody} from './worldtree-archive-body.js?v=secrets194b';
import {blocked,DASH_STEP} from './worldtree-journey.js?v=discovery195';
import {SCENES} from './worldtree-journey-world.js?v=secrets194b';
import {DIRECTIONS,shift,same} from './worldtree-world.js?v=relic23';
import {fitLandmarks} from './worldtree-reflection-view.js?v=secrets194b';
import {duelClear} from './worldtree-duel-view.js?v=secrets194b';
export {advanceSentryView as advancePageView} from './worldtree-sentry-view.js?v=discovery195';

const hero=butterBounds;
function pages(s){
 const e=s.compositor,mask=s.archive?.clasps;
 if(s.scene!=='firstLeaf'||!e?.book||![1,2].includes(mask)||!['rise','ruffle','fan'].includes(e.phase))return null;
 return {e,gap:mask===1?9:7,origin:mask===1?5:19,direction:mask===1?1:-1};
}
function arrival(s){
 const m=s.motion;if(!m)return null;
 let to=m.to,seconds=Math.max(0,m.start+m.duration-s.clock);
 if(!m.dash||m.impact||m.exit)return {to,seconds:0};
 const direction=DIRECTIONS[s.dashFace??m.face],map=SCENES[s.scene];
 for(let n=0;n<s.dashLeft;n++){
  if(map.exits.some(door=>same(door,to)))break;
  const next=shift(to,...direction),door=map.exits.find(door=>same(door,next));
  if(blocked(s,next,m.start+m.duration+(n+1)*DASH_STEP,true)||door&&!door.road&&!door.groundEntry&&door.face!==m.face)break;
  to=next;seconds+=DASH_STEP;
 }
 return {to,seconds};
}
const gapArrow=(x,gap)=>({id:'page-gap',left:x+.25,right:x+.57,top:gap+.65,bottom:gap+1.05});
const pageBand=(x,gap,id)=>({id,left:x-.25,right:x+1.25,top:gap-.85,bottom:gap+1.85});
export function pageLane(s){
 const state=pages(s);if(!state||state.e.phase==='rise')return null;
 return {left:5.5,right:19.5,top:state.gap+.5,bottom:state.gap+1.2,direction:state.direction};
}
function nearLane(p,gap,id='page-lane'){
 const x=Math.max(5.5,Math.min(19.5,p.x+.5));
 return {id,left:Math.max(5.5,x-1.15),right:Math.min(19.5,x+1.15),top:gap+.45,bottom:gap+1.25};
}
// Start during the already committed rise. The next page attack is guaranteed
// by the existing book phase; no unseen room, new tell or attack clock is added.
export function pageComposition(s,p){
 const state=pages(s);if(!state)return null;
 const {e,gap,origin,direction}=state,body=archiveBody(s,0),landing=arrival(s);
 const book={id:'book',left:body.center.x+.5-body.rx-.1,right:body.center.x+.5+body.rx+.1,top:body.center.y-body.ry-.1,bottom:body.center.y+body.ry+.1};
 const lane=nearLane(p,gap),live=[hero(p),book],landmarks=[...live,lane];
 if(landing)landmarks.push({...hero(landing.to),id:'arrival'},nearLane(landing.to,gap,'arrival-lane'));
 if(e.phase!=='rise')live.push(lane);
 const front=e.phase==='fan'?fanX(s):origin,near=at=>Math.abs(front-at.x)<=4.5&&(at.x-front)*direction>=-1.25;
 if(near(p)||landing&&near(landing.to)){
   const band=pageBand(front,gap,'page-front');landmarks.push(band);if(e.phase!=='rise')live.push(band);
   // The empty row and the page headed for Butter are the relevant portion
   // of the column. Do not zoom out for remote rows that cannot touch her.
   for(const at of [p,landing?.to].filter(Boolean))if(at.y>=4.6&&at.y<11.5&&Math.abs(at.y-gap)>.67){
    const row=Math.round(at.y),tell={id:'page-threat',left:front-.25,right:front+1.25,top:row+.15,bottom:row+.85};
    landmarks.push(tell);live.push(tell);
   }
 }
 return {id:'book-pages',key:'pages:'+s.archive.clasps,landmarks,liveLandmarks:live,
  dashSeconds:landing?.seconds??0,dashDistance:landing?Math.hypot(landing.to.x-p.x,landing.to.y-p.y):0};
}
export function fitPages(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition))return previous;
 const start=previous?{...previous,tile:Math.min(base.tile,previous.tile)}:base;
 return fitLandmarks(start,space,composition,{margin:12,gap:8,minRatio:.5,centerPortrait:false});
}
// Keep the actual page column and the lit empty row free of conversation or
// result cards. These rectangles only reserve UI space.
export function pageNoticeZones(s){
 const state=pages(s);if(!state||state.e.phase==='rise')return [];
 const {e,gap,origin}=state,x=e.phase==='fan'?fanX(s):origin,arrow=gapArrow(origin,gap);
 return [{x:x-.25,y:5.15,w:1.5,h:6.7,gap:6},{x:5.5,y:gap+.5,w:14,h:.7,gap:6},
  {x:arrow.left,y:arrow.top,w:arrow.right-arrow.left,h:arrow.bottom-arrow.top,gap:6}];
}
