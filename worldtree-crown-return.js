import {refined} from './worldtree-treasure-growth.js?v=utility204';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';

export const CROWN_RETURN_WINDOW=.28;
export function crownReturnReady(s,time=s.clock){
 if(!refined(s,'crown')||s.equipped!=='crown'||!s.focus)return null;
 const facet=s.events.findLast(e=>e.type==='facet');
 return facet&&time>=facet.t&&time-facet.t<=CROWN_RETURN_WINDOW&&s.crownPulseFacet!==facet.t?facet:null;
}
// One fresh raise/turn can return one ordinary aimed pulse. Boss gold keeps
// its existing reflection rules. The return targets the old launch position,
// not the owner's later location, and cannot reflect a second time.
export function reflectFieldPulse(s,hero,shot,time){
 if(shot.returned||!shot.base)return null;
 const facet=crownReturnReady(s,time);if(!facet)return null;
 const [dx,dy]=DIRECTIONS[s.face],x=shot.base.x-hero.x,y=shot.base.y-hero.y,front=x*dx+y*dy,side=Math.abs(x*dy-y*dx);
 if(front<.08||side>front+.35)return null;
 s.crownPulseFacet=facet.t;
 s.events.push({type:'returnLight',at:{...hero},face:s.face,t:time,normalPulse:true,life:.65});
 return {owner:shot.owner,barrel:0,base:{...hero},face:s.face,from:{...hero},to:{...shot.base},start:time,duration:.23+Math.hypot(x,y)*.061,fired:true,returned:true};
}
