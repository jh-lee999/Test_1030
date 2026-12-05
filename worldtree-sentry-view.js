import {SENTRY} from './worldtree-sentry.js?v=foundry68';
import {fitLandmarks} from './worldtree-reflection-view.js?v=court99';
import {duelClear} from './worldtree-duel-view.js?v=span127';

const hero=p=>({id:'hero',left:p.x-.55,right:p.x+1.55,top:p.y-.9,bottom:p.y+1.2});
// The unchanged 51px drone cell, floating rotor, armour wings and hit recoil.
// Include the whole figure, rather than its ground point behind the equipment.
const drone=p=>({id:'sentry',left:p.x-.4,right:p.x+1.4,top:p.y-.85,bottom:p.y+1.08});
const mark=p=>({id:'aim',left:p.x-.2,right:p.x+1.2,top:p.y+.4,bottom:p.y+1.3});
export function sentryComposition(s,p){
 if(s.scene!=='serviceHall')return null;
 const e=s.foes.find(e=>e.id===SENTRY&&(e.hp>0||s.clock-e.hitAt<.8));
 if(!e)return null;
 const shots=(s.pulses??[]).filter(shot=>shot.owner===SENTRY);
 if(Math.hypot(e.p.x-p.x,e.p.y-p.y)>7.5&&!['wind','strike'].includes(e.phase)&&!shots.length)return null;
 const live=[hero(p),drone(e.p)];
 if(['wind','strike'].includes(e.phase))live.push(...e.targets.map(mark));
 live.push(...shots.map(shot=>mark(shot.to)));
 const landmarks=[...live];
 // Prepare for the player's committed walk/dash without putting the current
 // actor under a button while the camera follows that destination.
 if(s.motion?.to)landmarks.push({...hero(s.motion.to),id:'arrival'});
 return {id:'sentry-fight',landmarks,liveLandmarks:live};
}
export function fitSentry(base,space,composition,previous=null){
 if(!composition)return base;
 if(previous&&duelClear(previous,space,composition))return previous;
 const start=previous?{...previous,tile:Math.min(base.tile,previous.tile)}:base;
 return fitLandmarks(start,space,composition,{margin:12,gap:8,minRatio:.4,centerPortrait:false});
}
