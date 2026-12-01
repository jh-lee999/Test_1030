// Motion belongs to the object that was used. Returning to a map shows the saved
// mechanism at rest, and operating a second device does not cancel the first.
export function react(s,object,from=null){
 s.reactions.set(object,{t:s.clock,from});
}
export function phase(s,object,seconds){
 const cue=s.reactions.get(object);
 return cue?Math.min(1,Math.max(0,(s.clock-cue.t)/seconds)):1;
}
