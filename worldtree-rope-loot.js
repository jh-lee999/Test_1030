import {refined,ropeRange} from './worldtree-treasure-growth.js?v=volley252';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=volley252';
import {ropeTarget} from './worldtree-witch.js?v=volley252';
import {pickGold} from './worldtree-journey-forage.js?v=release291';
import {prizeFor} from './worldtree-journey-combat.js?v=release291';

export function ropeLootTarget(s,solid){
 if(!refined(s,'rope')||!s.owned.includes('rope')||s.tether||ropeTarget(s))return null;
 const [dx,dy]=DIRECTIONS[s.face],range=ropeRange(s)+.25;let best=null;
 for(const [id,at]of s.purse.drops){
  if(prizeFor(id)?.scene!==s.scene)continue;
  const x=at.x-s.p.x,y=at.y-s.p.y,d=Math.hypot(x,y),forward=x*dx+y*dy,side=Math.abs(x*dy-y*dx);
  if(forward<.5||side>.65||d>range||firstCover(s.p,at,solid))continue;
  if(!best||d<best.distance)best={id,at:{...at},distance:d};
 }
 return best;
}
export function ropeLootPrompt(s,solid){
 if(s.motion||s.lootRope)return null;
 const target=ropeLootTarget(s,solid);
 return target?{...target.at,id:target.id,kind:'ropeLoot',useTool:'rope',label:'밧줄로 전리품 끌어오기'}:null;
}
export function cancelRopeLoot(s){if(s.lootRope)s.lootRope.cancelled=true;}
export function useRopeLoot(s,solid,notify){
 // Real mechanisms always keep the rope, even if a coin is in their lane.
 if(s.tether||ropeTarget(s)){cancelRopeLoot(s);return false;}
 if(s.lootRope){cancelRopeLoot(s);notify(s,'전리품에 건 올가미를 거뒀다.',1.4);return true;}
 const target=ropeLootTarget(s,solid);if(!target)return false;
 s.lootRope={id:target.id,scene:s.scene,from:{...s.p},at:target.at,start:s.clock,duration:.22+target.distance*.055};
 s.events.push({type:'throwRope',at:{...s.p},to:target.at,t:s.clock,hit:true,loot:target.id});return true;
}
export function ropeLootPosition(s,id,at,hero=s.p){
 const pull=s.lootRope;if(!pull||pull.id!==id||pull.scene!==s.scene)return at;
 const u=Math.max(0,Math.min(1,(s.clock-pull.start-.1)/(pull.duration-.1)));
 return {x:at.x+(hero.x-at.x)*u,y:at.y+(hero.y-at.y)*u};
}
export function advanceRopeLoot(s,map,solid,notify,hero=s.p){
 const pull=s.lootRope;if(!pull)return;
 const at=s.purse.drops.get(pull.id);
 if(pull.scene!==s.scene||!at){s.lootRope=null;return;}
 if(pull.cancelled||!refined(s,'rope')||Math.hypot(at.x-hero.x,at.y-hero.y)>ropeRange(s)+.7||firstCover(hero,at,solid)){
  // Drop at the last reachable drawing position, not back at the corpse.
  // Integer ground coordinates keep the existing save/ledger format exact.
  const drawn=ropeLootPosition(s,pull.id,at,hero),end=firstCover(at,drawn,solid)??drawn;
  const ground={x:Math.round(end.x),y:Math.round(end.y)};
  if(!solid(ground)){s.purse.drops.set(pull.id,ground);s.revision++;}
  s.lootRope=null;return;
 }
 if(s.clock<pull.start+pull.duration)return;
 s.lootRope=null;pickGold(s,map,notify,pull.id);
}
