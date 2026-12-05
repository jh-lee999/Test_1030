import {SCENES} from './worldtree-journey-world.js?v=underfoot139';

// Existing recovery sources only. This table never grants health,
// reveals an unvisited room or changes the main chapter's destination.
const places={
 naia:['나이아의 호숫물','나이아와 대화'],
 hutBed:['옛집의 침상','침상 곁에서 쉬기'],
 cot:['피난처의 담요','담요에서 쉬기'],bakeOven:['에슈르의 화덕','화덕 곁에서 쉬기'],
 millCup:['물레의 물받이','물받이에서 물 마시기'],earthSpring:['바위틈의 샘','샘물 마시기'],
 medicine:['포셔의 약장','약병 챙기고 쉬기'],sickCot:['약방의 침상','침상 곁에서 쉬기'],
 fountain:['안뜰의 샘','샘물 마시기'],kneeler:['예배당의 방석','방석에서 쉬기'],
 cellarCup:['벽감의 잔','벽감의 물 마시기'],coolCup:['뿌리길의 샘','차가운 샘물 마시기'],
 rootRest:['뿌리 곁의 샘','샘물 곁에서 쉬기']
};
export function restSite(s,object){
 const info=places[object?.kind];if(!info)return null;
 const ready=object.kind!=='cellarCup'||s.root.cup;
 const action=object.kind==='medicine'&&s.witch.medicine?'약장에서 쉬기':info[1];
 const recovery=object.kind==='naia'?'회복':'체력 회복';
 return {name:info[0],ready,label:ready?action+' · '+recovery:'마른 벽감의 잔 살피기'};
}
export function restPlaces(s,id=s.scene){
 if(!s.seen.has(id))return [];
 return SCENES[id].props.flatMap(object=>{
  const info=restSite(s,object);return info?[{...object,...info,key:object.kind+'/'+object.x+','+object.y}]:[];
 });
}
export function recordRest(s,object,before){
 if(s.hp<=before||!restSite(s,object)?.ready)return;
 s.events.push({type:'restHeal',at:{x:object.x,y:object.y},gain:s.hp-before,t:s.clock,life:1.05});
}
