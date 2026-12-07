import {archiveBody} from './worldtree-archive-body.js?v=secrets194b';
import {archiveSolid} from './worldtree-archive.js?v=secrets194b';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {boxEntry,intercept} from './worldtree-occlusion.js?v=amberglass44';
import {firstCover} from './worldtree-patrol.js?v=foundry68';
import {staffReach} from './worldtree-strikes.js?v=secrets194b';
import {slingOrigin} from './worldtree-sling-origin.js?v=bindery105';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function contact(s,body,at,face,cause,height){
 // Cosmetic resistance only: never change the trap's phase, its clocks, HP,
 // bindings or progress. The original sword window still cuts the binding.
 s.events.push({type:'archiveHit',t:s.clock,at:{...at},face,cause,height,book:body.book,life:.3});
}
export function strikeArchive(s,origin,face,solid,cause='staff'){
 const body=archiveBody(s);if(!body)return false;
 const {center:at,rx,ry}=body;
 const [dx,dy]=DIRECTIONS[face];
 // Put the response near the swung head, rather than at the bottom ribbon
 // nearest Butter's feet (which her hair can cover).
 const reach=cause==='staff'?.95:0;
 const point={x:clamp(origin.x+dx*reach,at.x-rx,at.x+rx),y:clamp(origin.y+dy*reach,at.y-ry,at.y+ry)};
 // A grounded actor's own cell is a body, not intervening scenery. Its landing
 // was validated as bare paving; all other floor/prop occlusion stays in force.
 const cover=p=>solid(p)&&!archiveSolid(s,p);
 if(cause==='staff'){
  if(!staffReach(origin,point,face,cover))return false;
 }else{
  const end={x:origin.x+dx,y:origin.y+dy};
  const t=boxEntry({x:origin.x-at.x,y:origin.y-at.y},{x:end.x-at.x,y:end.y-at.y},rx,ry);
  if(!Number.isFinite(t))return false;
  point.x=origin.x+dx*t;point.y=origin.y+dy*t;
  if(firstCover(origin,point,cover))return false;
 }
 contact(s,body,point,face,cause,.49);return true;
}
export function interceptArchive(s,shot,before,from){
 if(!shot||!from)return false;
 const to=archiveBody(s,.57);if(!to||to.actor!==from.actor)return false;
 // The close shot can start inside a wide page. Sweep from its actual fork,
 // not Butter's foot, so the response cannot jump backwards under her hair.
 const probe={...shot,from:slingOrigin(shot)};
 intercept(s,probe,before,from.center,to.center,Math.max(from.rx,to.rx),Math.max(from.ry,to.ry),to.book?'wood':'metal');
 if(probe.to===shot.to)return false;
 shot.to=probe.to;shot.flight=probe.flight;shot.surface=probe.surface;
 if(s.pellet===shot)s.pellet=null;
 if(s.pending?.shot===shot)s.pending=null;
 contact(s,to,shot.to,shot.face,'sling',.57);return true;
}
