import {SCENES} from './worldtree-journey-world.js?v=firstleaf54';
import {exitLocked} from './worldtree-journey.js?v=firstleaf54';
import {pencilTo} from './worldtree-atlas.js?v=firstleaf54';
import {journalEntry,milestone} from './worldtree-itinerary.js?v=firstleaf54';

// Only forks and the ends of a road carry enamel. Two paths that meet again
// share the mark after they rejoin, so neither approach is marked as wrong.
// Rows give the actual door, its enamel, and an optional earlier sightline.
const roads={
 witch:[['hub','cart',13,9,'right'],['refuge','arch']],
 hub:[['witch','arch',10.65,8,'left'],['southwall','cart',12,9.35,'down'],['foot','falls'],['fenroad','lantern',14.3,8,'right'],['palaceGarden','crown',12,6.8,'up'],['nave','root',16,5.75,'up']],
 southwall:[['hub','crown'],['freightCut','cart',18.5,11.6,'right']],
 freightCut:[['works','cart',16,11.6,'right'],['southwall','crown']],
 works:[['19,12','cart',13.5,7,'right'],['millRace','falls',10.45,6.6,'left'],['freightCut','crown']],
 millRace:[['falls','falls',6,6.6,'left'],['works','cart']],
 falls:[['lake','falls'],['millRace','cart']],
 lake:[['gabiaHall','falls'],['foot','arch']],
 foot:[['lake','falls'],['hub','arch',15.25,7.15,'down']],
 refuge:[['ashmarket','arch',13.7,7,'right'],['witch','lantern']],
 ashmarket:[['stackroom','arch',6,7.3,'up'],['refuge','lantern']],
 stackroom:[['archiveHall','arch'],['witchCourt','arch'],['ashmarket','lantern']],
 witchCourt:[['belfry','lantern'],['stackroom','arch']],
 fenroad:[['reedgate','lantern',14,6,'right'],['hub','crown']],
 watchmere:[['dyeYard','spool',5,11.7,'down'],['hedgepath','crown']],
 dyeYard:[['loomhouse','spool'],['watchmere','lantern']],
 hedgepath:[['hub','crown'],['watchmere','lantern']],
 palaceGarden:[['throneHall','crown',12,5,'up'],['nave','root'],['hub','cart']],
 throneHall:[['sunPorch','glass',15,7,'right'],['palaceGarden','crown']],
 sunPorch:[['palaceGarden','glass']],
 nave:[['rootCellar','root',12,6,'up'],['palaceGarden','glass'],['hub','arch']]
};
export const enamelNames={cart:'광차',falls:'두 줄기 폭포',arch:'무너진 마녀 아치',lantern:'유령 늪의 등불',spool:'재봉소의 실북',crown:'요정 왕관',glass:'쌍잎 색유리',root:'세계수 뿌리'};
export function journeyEmblem(s){
 const chapter=milestone(s);
 if(chapter.image==='shroud')return ['dyeYard','loomhouse'].includes(s.scene)&&!s.owned.includes('shroud')?'spool':'lantern';
 if(chapter.image==='crown'&&s.owned.includes('crown'))return 'glass';
 return {staff:'arch',bow:'cart',sword:'falls',rope:'arch',crown:'crown',uros:'root',bud:'arch'}[chapter.image];
}
const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export const roadMarks=Object.fromEntries(Object.entries(roads).map(([scene,rows])=>[scene,rows.map(([to,stamp,x,y,face])=>{
 const door=SCENES[scene].exits.find(e=>e.to===to||e.x+','+e.y===to),[dx,dy]=delta[door.face];
 return {door,stamp,foot:{x:door.x-dx,y:door.y-dy,face:door.face},fork:face?{x,y,face}:null};
})]));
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
  s.scene,s.owned.length,s.returned,s.rig.open,s.rig.docked,s.rig.freight,s.latches.size,
  s.water.spring,s.water.lake,s.water.rubble,s.archive.water,s.archive.print,s.archive.clasps,s.archive.stair,s.witch.shelf,s.witch.ties.size,s.witch.ring,
  s.veil.stitches,s.veil.hemmed,s.veil.reached,s.veil.latch,s.court.glass,s.court.procession,
  s.root.altar,s.root.cooled,s.root.crossed,s.root.defeated,s.root.ending,s.root.home,
  s.trails.wicket,s.trails.lantern,s.trails.contacts,s.trails.breach,
  s.scene==='ashmarket'&&Math.floor(s.p.x/6),s.scene==='falls'&&s.p.x>=15
 ].join('/');
}

// Returning through the same side twice is different from trying several new roads.
// Keep this memory only during active play; loading a save starts a fresh exploration.
const junctions=new WeakMap();
export function rememberJunction(s,from){
 if(!roadMarks[s.scene]?.some(sign=>sign.fork)||!s.owned.length)return;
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
 const path=pencilTo(s,s.scene,task);
 return {target:{x:task.x,y:task.y},steps:path?.slice(0,4)??[]};
}
