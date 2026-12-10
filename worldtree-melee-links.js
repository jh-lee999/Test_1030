import {STAFF} from './worldtree-strikes.js?v=release291';

const melee=weapon=>weapon==='staff'||weapon==='sword';
const ordinary=e=>e.hp>0&&!e.sentry&&!e.guardian&&!e.warden&&!e.shove&&!e.finishAt;

// Transient action data. Preserve a next tap and a bounded later tail. One
// real ordinary contact still opens only ONE accelerated opposite-weapon hit;
// repeated/third/whiffed swings wait for the original full recovery.
export function beginMeleeSequence(s,weapon,linked=false){
 return s.lastMelee={scene:s.scene,weapon,start:s.clock,linked,contacts:new Set(),contactAt:null,follow:null,after:null};
}
function eligible(s,weapon){
 const m=s.lastMelee;
 if(!m)return null;
 const until=m.weapon==='bow'?m.until:Math.min(s.attackReady,m.start+STAFF.recovery);
 return melee(weapon)&&m.scene===s.scene&&
  s.clock+1e-8<until&&s.clock>=s.recoveryUntil&&
  !s.finisher&&!s.glide&&!s.motion?.dash?m:null;
}
const targets=(s,m)=>new Set(s.foes.filter(e=>ordinary(e)&&m.contacts.has(e.id)).map(e=>e.id));
const accelerated=(m,weapon)=>m.weapon!==weapon&&!m.linked;
const linkAt=m=>melee(m.weapon)?(m.contactAt??Infinity)+STAFF.contactHold:-Infinity;
function consume(m,hits=null){
 const next={...m.follow,targets:hits,next:m.after};m.follow=null;m.after=null;return next;
}
export function requestMeleeFollow(s,weapon,face){
 const m=eligible(s,weapon);if(!m)return null;
 if(m.follow){m.after={weapon,face};return {queued:true};}
 const hits=accelerated(m,weapon)?targets(s,m):new Set();
 if(hits.size&&s.clock+1e-8>=linkAt(m))return {weapon,face,targets:hits};
 // The first contact pose must be seen before a follow raises the body again.
 m.follow={weapon,face};return {queued:true};
}
export function takeMeleeFollow(s){
 const m=s.lastMelee,follow=m?.follow;if(!follow)return null;
 if(m.scene!==s.scene||s.clock<s.recoveryUntil||s.finisher||s.glide||s.motion?.dash||s.buffer?.dash||follow.weapon==='sword'&&s.equipped!=='sword'){
  cancelMeleeFollow(s);return null;
 }
 if(s.clock>=s.attackReady){
  if(s.clock<=m.start+STAFF.recovery+.12)return consume(m);
  cancelMeleeFollow(s);return null;
 }
 if(!eligible(s,follow.weapon)){cancelMeleeFollow(s);return null;}
 const hits=accelerated(m,follow.weapon)?targets(s,m):new Set();
 if(hits.size&&s.clock+1e-8>=linkAt(m))return consume(m,hits);
 return null;
}
export function meleeBeat(s){
 let next=Infinity;
 if(s.melee)for(const offset of [STAFF.wind,STAFF.active,STAFF.recovery]){
  const at=s.melee.start+offset;if(at>s.clock+1e-8)next=Math.min(next,at);
 }
 const m=s.lastMelee,follow=m?.follow;
 if(follow){
  if(s.attackReady>s.clock+1e-8)next=Math.min(next,s.attackReady);
  if(accelerated(m,follow.weapon)&&targets(s,m).size){const at=linkAt(m);if(at>s.clock+1e-8)next=Math.min(next,at);}
 }
 return next-s.clock;
}
export function cancelMeleeFollow(s){if(s.lastMelee){s.lastMelee.follow=null;s.lastMelee.after=null;}}
export function allowsMeleeFollow(s,e,weapon){
 return ordinary(e)&&s.melee?.weapon===weapon&&s.melee.linkTargets?.has(e.id)===true;
}
export function recordMeleeContact(s,e,weapon){
 if(!ordinary(e))return;
 if(weapon==='bow'){
  // Only a real grounded dash impact opens this link. Blocks, misses,
  // launches, projectiles and the finisher never reach this damage record.
  const dash=s.motion;
  if(!dash?.dash||dash.impact||dash.exit||s.leap||s.finisher)return;
  let m=s.lastMelee;
  if(m?.weapon!=='bow'||m.scene!==s.scene||m.start!==s.clock)m=beginMeleeSequence(s,'bow');
  m.until=Math.max(m.until??-Infinity,e.hurtUntil);m.contacts.add(e.id);m.contactAt??=s.clock;return;
 }
 const m=s.lastMelee;
 if(m&&melee(weapon)&&m===s.melee?.sequence&&m.weapon===weapon){m.contacts.add(e.id);m.contactAt??=s.clock;}
}
