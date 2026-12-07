import {pressPosition} from './worldtree-archive.js?v=secrets194b';

// The painted pages/plate, including their height above the floor. Weapon
// coordinates use their own drawing height; they do not use the floor shadow.
export function archiveBody(s,height=.49){
 const e=s.compositor;if(!e)return null;
 const p=pressPosition(s),u=Math.max(0,Math.min(1,(s.clock-e.since)/(e.until-e.since)));
 let lift=22;
 if(e.phase==='poise')lift=u<.72?26+u*5:30*(1-(u-.72)/.28);
 if(e.phase==='ground'||e.phase==='open')lift=0;
 if(e.phase==='rise')lift=u*22;
 const flap=(Math.sin(s.clock*(e.phase==='open'?2:5))+1)/2;
 const open=e.phase==='open'?1:.25+flap*.34,spread=16+open*11,arch=4+flap*6;
 const left=e.book?-spread-2:-17,right=e.book?spread+2:20;
 const top=e.book?-9-arch:-27,bottom=e.book?17:9;
 return {actor:e,book:e.book,p,lift,flap,open,spread,arch,
  center:{x:p.x+(left+right)/64,y:p.y+.85-height+(top+bottom)/64-lift/32},
  rx:(right-left)/64,ry:(bottom-top)/64};
}
