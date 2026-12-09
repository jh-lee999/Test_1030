// One deliberate tool interaction may arrive during the last walking/recoil
// beat. Project that already committed landing; never move/turn/aim for E.
// NPC speech, resting, buying and rewards are deliberately not deferred here.
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const identity=o=>o?.id??o?.key??[o?.kind,Math.round(o?.x),Math.round(o?.y)].join(':');
const actionable=o=>o?.useTool||o?.useAttack==='sling';
export function forgetContext(s){if(s.buffer?.inspect)s.buffer=null;}
// Walking and ability recovery share the same physical target check. The
// request remembers an interaction, never a replacement for the X treasure.
export function deferContext(s,target,{at=s.p,face=s.face,readyAt=s.clock}={}){
 s.buffer={inspect:true,scene:s.scene,at:{...at},face,kind:target.kind,target:identity(target),tool:target.useTool,shot:target.useAttack==='sling',readyAt,expiresAt:readyAt+.5};
}
export function queueContext(s,query,item=null){
 const m=s.motion;
 if(!m||m.dash||m.exit||s.dashLeft||s.finisher||s.glide||s.clock<s.recoveryUntil)return false;
 const at=m.impact?s.p:m.to,face=s.turn?.face??m.face;
 if(!Number.isInteger(at.x)||!Number.isInteger(at.y))return false;
 const target=query({...s,p:at,face,motion:null,turn:null});
 // The boss Crown shortcut already equips immediately and queues one stance
 // at the walking landing. Preserve that existing combat handoff exactly.
 if(target?.kind==='crownGuard')return false;
 if(!actionable(target)||item&&target.useTool!==item)return false;
 deferContext(s,target,{at,face});
 return true;
}
export function contextMatches(s,queued,query){
 if(s.scene!==queued.scene||s.clock>queued.expiresAt||!same(s.p,queued.at)||(s.turn?.face??s.face)!==queued.face)return false;
 const target=query({...s,face:queued.face,turn:null});
 return actionable(target)&&target.kind===queued.kind&&identity(target)===queued.target&&target.useTool===queued.tool&&(target.useAttack==='sling')===queued.shot;
}
