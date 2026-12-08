import {STAFF} from './worldtree-strikes.js?v=utility204';

const melee=weapon=>weapon==='staff'||weapon==='sword';
const ordinary=e=>e.hp>0&&!e.sentry&&!e.guardian&&!e.warden&&!e.shove&&!e.finishAt;

// Transient action data. One real ordinary melee hit or grounded bow impact
// opens ONE opposite melee follow, with its own windup and full recovery.
export function beginMeleeSequence(s,weapon,linked=false){
 return s.lastMelee={scene:s.scene,weapon,start:s.clock,linked,contacts:new Set(),follow:null};
}
function eligible(s,weapon){
 const m=s.lastMelee;
 if(!m)return null;
 const until=m.weapon==='bow'?m.until:Math.min(s.attackReady,m.start+STAFF.recovery);
 return melee(weapon)&&m.scene===s.scene&&m.weapon!==weapon&&!m.linked&&
  s.clock+1e-8<until&&s.clock>=s.recoveryUntil&&
  !s.finisher&&!s.glide&&!s.motion?.dash?m:null;
}
const targets=(s,m)=>new Set(s.foes.filter(e=>ordinary(e)&&m.contacts.has(e.id)).map(e=>e.id));
export function requestMeleeFollow(s,weapon,face){
 const m=eligible(s,weapon);if(!m)return null;
 const hits=targets(s,m);
 if(hits.size){m.follow=null;return {weapon,face,targets:hits};}
 // Remember a fast tap. Without a real hit it waits for full recovery,
 // rather than silently dropping the input or granting a whiff cancel.
 m.follow={weapon,face};return {queued:true};
}
export function takeMeleeFollow(s){
 const m=s.lastMelee,follow=m?.follow;if(!follow)return null;
 if(m.scene!==s.scene||s.clock<s.recoveryUntil||s.finisher||s.glide||s.motion?.dash||s.buffer?.dash||follow.weapon==='sword'&&s.equipped!=='sword'){
  m.follow=null;return null;
 }
 if(s.clock>=s.attackReady){
  m.follow=null;
  return s.clock<=m.start+STAFF.recovery+.12?{...follow,targets:null}:null;
 }
 if(!eligible(s,follow.weapon)){m.follow=null;return null;}
 const hits=targets(s,m);
 if(hits.size){m.follow=null;return {...follow,targets:hits};}
 return null;
}
export function cancelMeleeFollow(s){if(s.lastMelee)s.lastMelee.follow=null;}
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
  m.until=Math.max(m.until??-Infinity,e.hurtUntil);m.contacts.add(e.id);return;
 }
 const m=s.lastMelee;
 if(m&&melee(weapon)&&m===s.melee?.sequence&&m.weapon===weapon)m.contacts.add(e.id);
}
