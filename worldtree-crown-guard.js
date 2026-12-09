import {PROLOGUE} from './worldtree-journey-world.js?v=landing249b';

// A shortcut to the ordinary equip + X stance, offered only for an actual
// golden attack. It neither aims, reflects nor creates an attack window.
export function crownGuardPrompt(s){
 const b=s.uros,m=s.motion;
 if(s.scene!=='heartwell'||!b?.hp||s.root.defeated||!s.owned.includes('crown')||s.intro<PROLOGUE.length||s.focus||
  s.finisher||s.glide||s.leap||s.thread||m?.dash||m?.impact||m?.exit||b.pin?.hooked||
  s.clock<s.recoveryUntil||s.clock<s.castAt+.3)return null;
 if(b.phase!=='aim'&&!b.shots.some(shot=>!shot.gone&&!shot.turned))return null;
 return {...s.p,kind:'crownGuard',useTool:'crown',label:'왕관으로 금빛 탄환 받기'};
}
