import {SCENES} from './worldtree-journey-world.js?v=landing249b';
import {exitLocked} from './worldtree-journey.js?v=landing249b';
import {pencilTo} from './worldtree-atlas.js?v=landing249b';
import {journalEntry,milestone} from './worldtree-itinerary.js?v=landing249b';
import {slabLineTo} from './worldtree-cave.js?v=voices189';
import {sluiceLift} from './worldtree-river.js?v=landing249b';

export const enamelNames={cart:'광차',thatched:'초가지붕 옛집',falls:'두 줄기 폭포',ridge:'무너진 돌길',arch:'마녀 왕국 입구',lantern:'유령 늪의 등불',spool:'재봉소의 실북',palace:'요정 왕궁',glass:'쌍잎 색유리',root:'세계수 뿌리',plaza:'에르피엔 광장',book:'마녀 도서관',spire:'마녀 왕궁',bell:'왕궁 종각'};
export function journeyEmblem(s){
 const chapter=milestone(s);
 if(chapter.image==='bow'&&!s.owned.includes('bow')&&s.rig.docked&&['cache','netiCave','netiHut','netiStore'].includes(s.scene))return 'thatched';
 if(chapter.image==='shroud')return ['dyeYard','loomhouse'].includes(s.scene)&&!s.owned.includes('shroud')?'spool':'lantern';
 if(chapter.image==='crown'&&s.owned.includes('crown'))return 'glass';
 return {staff:'arch',bow:'cart',sword:'falls',rope:'arch',crown:'palace',uros:'root',bud:'arch'}[chapter.image];
}
export const roadMarks=Object.fromEntries(Object.values(SCENES).map(map=>[map.id,map.props.flatMap(post=>post.arms??[])]).filter(([,arms])=>arms.length));
// Recall stays at the established junctions even when their arms share a post.
const crossroads=new Set(['witch','hub','southwall','freightCut','works','millRace','foot','refuge','ashmarket','fenroad','watchmere','palaceGarden','throneHall','nave']);
// The notebook and the field agree on which entrance is currently useful.
// The hints belong to the junction, not the single tile Butter stands on.
export function leadingRoad(s){
 const signs=roadMarks[s.scene];if(!signs||!s.owned.length)return null;
 const {leg,task}=journalEntry(s);
 if(!leg.goal)return null;
 const sign=signs.find(({door})=>door.x===task.x&&door.y===task.y&&!exitLocked(s,door));
 return sign&&pencilTo(s,s.scene,sign.door)?sign:null;
}
// Walking increments revision. Re-evaluate at real changes to the local
// objective or on crossing banks, not on every rendered step.
export function roadPhase(s){
 return [
  s.scene,s.owned.length,s.returned,s.rig.open,s.rig.docked,s.rig.compass,s.rig.freight,s.latches.size,
  s.water.spring,s.water.lake,s.water.rubble,s.archive.water,s.archive.print,s.archive.clasps,s.archive.stair,s.witch.shelf,s.witch.ties.size,s.witch.ring,
  s.veil.stitches,s.veil.hemmed,s.veil.reached,s.veil.latch,s.court.glass,s.court.procession,
  s.root.altar,s.root.cooled,s.root.crossed,s.root.defeated,s.root.ending,s.root.home,
  s.trails.wicket,s.trails.lantern,s.trails.contacts,s.trails.breach,s.scene==='lake'&&sluiceLift(s)===1,
  s.scene==='ashmarket'&&Math.floor(s.p.x/6),s.scene==='falls'&&s.p.x>=15
 ].join('/');
}

// Returning through the same side twice is different from trying several new roads.
// Keep this memory only during active play; loading a save starts a fresh exploration.
const junctions=new WeakMap();
export function rememberJunction(s,from){
 if(!crossroads.has(s.scene)||!s.owned.length)return;
 const leg=milestone(s),stage=[leg.image,leg.goal,s.water.rubble,s.archive.water,s.archive.print,s.archive.clasps,s.witch.ring,s.court.glass,s.court.procession,s.root.cooled,s.root.crossed].join('/');
 let chapter=junctions.get(s);
 if(chapter?.stage!==stage){chapter={stage,places:new Map()};junctions.set(s,chapter);}
 let place=chapter.places.get(s.scene);
 if(!place){place={since:s.clock,visits:0,approaches:new Set(),recalled:false};chapter.places.set(s.scene,place);}
 const revisiting=place.approaches.has(from);place.visits++;place.approaches.add(from);
 if(place.recalled||!revisiting||place.visits<3||s.clock-place.since<24)return;
 const lead=leadingRoad(s);if(!lead)return;
 const path=pencilTo(s,s.scene,lead.door);if(!path||path.length<2)return;
 place.recalled=true;s.events.push({type:'roadMemory',t:s.clock,delay:.45,life:3.8,steps:path.slice(0,4)});
}
export function staffBearing(s,trial=null){
 const {leg,task}=journalEntry(s,trial);
 if(!leg.goal&&!trial)return null;
 const slide=slabLineTo(s,task);
 if(slide)return {target:slide.cells.at(-1),steps:[],slide};
 const path=pencilTo(s,s.scene,task);
 return {target:{x:task.x,y:task.y},steps:path?.slice(0,4)??[]};
}
