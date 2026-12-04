// Private diagnostic pages only. Append read-only observations to the exact
// served combat module; never write actors, progress, RNG or game clocks.
export async function observeCombat(page){
 await page.route('**/worldtree-journey-combat.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  for(const name of ['walkBodyInWay','advanceField']){
   const needle='export function '+name+'(';if(!source.includes(needle))throw new Error('Missing observer target '+name);
   source=source.replace(needle,'function observed_'+name+'(');
  }
  source+=`
export function walkBodyInWay(s,from,to,duration){
 const result=observed_walkBodyInWay(s,from,to,duration);
 window.__evadeCalls??=[];window.__evadeCalls.push({result,clock:s.clock,from:{...from},to:{...to},duration,foes:JSON.parse(JSON.stringify(s.foes))});if(window.__evadeCalls.length>150)window.__evadeCalls.shift();return result;
}
export function advanceField(...args){
 const result=observed_advanceField(...args),s=args[0];
 window.__evadeLive={clock:s.clock,p:{...s.p},face:s.face,motion:s.motion&&{...s.motion},hp:s.hp,foes:s.foes.map(e=>({id:e.id,kind:e.kind,hp:e.hp,p:{...e.p},at:foePosition(e,s.clock),phase:e.phase,since:e.since,until:e.until,tip:e.tip,targets:e.targets}))};return result;
}
`;
  await route.fulfill({response,body:source});
 });
}
