import {DIRECTIONS} from './worldtree-world.js?v=relic23';

// Damage protection belongs to the struck actor, not to the weapon. A quick
// follow-up, a pellet or another body cannot deal a second hit during this beat.
export const FOE_HURT_SECONDS=.42;
export const SENTRY_HURT_SECONDS=.60;
export const foeInvulnerable=(e,time)=>e.hp>0&&time+1e-8<(e.hurtUntil??-Infinity);
export function markFoeHurt(e,time){
 e.hurtAt=time;e.hurtUntil=time+(e.sentry?SENTRY_HURT_SECONDS:FOE_HURT_SECONDS);
}
export function foeHitAlpha(e,time,quiet=false){
 if(!foeInvulnerable(e,time))return 1;
 const age=time-e.hurtAt;
 // Keep the first flinch legible. Reduced motion uses steady translucency
 // instead of blinking, for the same protection period and simulation clocks.
 return age<.06?1:quiet?.65:Math.floor((age-.06)/.06)%2?1:.45;
}
export function foeHitRecoil(e,time,quiet=false){
 // Flying drones keep their body aligned with the real barrel and aim line.
 const age=time-(e.hurtAt??-Infinity),amount=quiet||e.kind==='drone'||age<0?0:6*Math.max(0,1-age/.18);
 const [dx,dy]=DIRECTIONS[e.hitFace??'down'];
 return {x:dx*amount,y:dy*amount};
}
