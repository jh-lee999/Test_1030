// Animate the existing complete body and its held equipment together. The
// ground anchor, collisions, action clocks and source artwork stay unchanged.
const cap=u=>Math.max(0,Math.min(1,u));
export function butterWalk(s,stride){
 if(!stride.moving||s.melee||s.finisher||s.glide||s.leap||s.motion?.dash||s.motion?.impact||s.motion?.exit)return null;
 // gait already covers all four whole-body cells across two footfalls. A
 // second half-speed conversion drops the other leg and repeats cells2/3.
 const phase=stride.phase,wave=Math.sin(phase*Math.PI/2),lift=Math.abs(wave);
 const stop=s.motion?1:1-cap((s.clock-s.walkEnded)/.065),weight=stop*stop*(3-2*stop);
 const dx=s.face==='right'?1:s.face==='left'?-1:0;
 return {phase,x:(dx ? .45*dx*lift : .55*wave)*weight,y:-.45*lift*weight,angle:(.04*wave+.015*dx*lift)*weight};
}
