// Authored corrections for the connected rooms. Door returns are derived from
// the opposite doorway rather than unrelated spawn coordinates.
import {ARCHIVE_STAIR} from './worldtree-archive.js?v=belitien198';
const vectors={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const opposite={up:'down',down:'up',left:'right',right:'left'};
export const insideDoor=e=>({x:e.x-vectors[e.face][0],y:e.y-vectors[e.face][1]});
export function alignJourneyMaps(scenes){
 const changed=new Set();
 const port=(id,x,y)=>{const e=scenes[id].exits.find(e=>e.x===x&&e.y===y);if(!e)throw Error('Missing authored door '+id+':'+x+','+y);return e;};
 const move=(id,x,y,toX,toY,face)=>{const e=port(id,x,y);Object.assign(e,{x:toX,y:toY,face});delete e.arriveFace;changed.add(e);return e;};
 const line=(id,x,y,toX,toY)=>{const map=scenes[id];map.tiles[y][x]='.';while(x!==toX||y!==toY){if(x!==toX)x+=Math.sign(toX-x);else y+=Math.sign(toY-y);map.tiles[y][x]='.';}};
 move('hub',5,4,1,5,'left');line('hub',1,5,5,5);
 move('foot',2,7,22,5,'right');line('foot',17,5,22,5);
 // Keep the authored bend between the two east-facing mouths. A straight
 // cut here bypassed both the painted trail and its willow encounter.
 // Old saves on that removed cut use the existing nearest-paving recovery.
 scenes.foot.solidCells=[...(scenes.foot.solidCells??[]),[21,6],[21,7],[21,8]];
 move('hedgepath',2,7,3,14,'down');line('hedgepath',3,7,3,14);
 move('works',3,8,4,3,'up');line('works',4,3,4,5);
 move('works',19,12,19,12,'up');
 move('freightCut',4,7,4,14,'down');line('freightCut',4,11,4,14);line('freightCut',4,11,5,11);
 line('freightCut',4,9,4,11);
 const yardPost=scenes.freightCut.props.find(p=>p.kind==='roadSign'&&p.x===4&&p.y===10);
 if(yardPost){yardPost.x=5;yardPost.y=13;line('freightCut',5,13,5,12);}
 move('freightCut',20,14,12,14,'down');line('freightCut',12,12,12,14);
 // Put the mine post on a solid verge beside the first cart-road bend. This
 // was a wall cell already; the post keeps its collision while making the
 // destination visible before the optional northern crossing.
 line('freightCut',10,9,10,9);
 line('freightCut',13,12,13,14);line('freightCut',14,12,14,13);
 move('freightCut',21,7,21,14,'down');line('freightCut',21,12,21,14);
 move('cache',3,12,4,14,'down');line('cache',4,12,4,14);
 move('gallery',8,12,3,11,'left');line('gallery',3,11,8,11);
 move('basaltRun',22,8,3,8,'left');line('basaltRun',3,8,6,8);
 move('reedgate',21,5,22,5,'right');line('reedgate',21,5,22,5);
 move('palaceGarden',6,4,6,14,'down');line('palaceGarden',6,11,6,14);
 move('rootLift',3,10,4,14,'down');line('rootLift',4,10,4,14);
 move('emberway',3,10,4,14,'down');line('emberway',4,10,4,14);
 // The optional chapel stair stays on the far bank, without recrossing the gap.
 move('emberway',21,4,14,5,'left');
 move('emberway',22,10,21,4,'up');
 line('emberway',14,5,15,5);
 move('archiveHall',21,8,21,4,'up');line('archiveHall',21,4,21,7);
 move('ashmarket',6,4,7,5,'right');line('ashmarket',6,5,7,5);
 move('witchCourt',3,10,4,14,'down');line('witchCourt',4,10,4,14);
 move('firstLeaf',20,6,20,14,'down');line('firstLeaf',20,9,20,14);
 const stair=ARCHIVE_STAIR.firstLeaf;
 move('firstLeaf',4,8,stair.door.x,stair.door.y,stair.face);line('firstLeaf',4,8,stair.door.x,stair.door.y);
 // A solid winch stands on a small landing beside the real stair approach.
 line('firstLeaf',stair.door.x,stair.ring.y,stair.ring.x,stair.ring.y);
 move('dispensary',7,5,22,5,'right');line('dispensary',17,5,22,5);
 move('ashmarket',21,5,21,7,'down');line('ashmarket',21,6,21,7);
 move('belfry',12,14,7,13,'left');line('belfry',7,13,8,13);
 // Reversible stairs replace two formerly one-way ordinary connections.
 scenes.entry.exits.push({x:5,y:10,face:'down',to:'gallery',arrive:{x:20,y:5},needs:'bow',label:'정비교 귀환 계단',road:false});
 scenes.lake.exits.push({x:16,y:3,face:'up',to:'hearth',arrive:{x:17,y:12},needs:'sword',label:'이프리트의 귀환 계단',road:false});
 line('entry',5,9,5,10);line('lake',16,3,16,6);line('lake',16,6,20,6);
 // Mark the two deliberate one-way transfers; they still arrive on the
 // opposite side, rather than reversing Butter's travel direction.
 const chute=scenes.gallery.exits.find(e=>e.to==='entry'&&e.trail==='oreChute');
 Object.assign(chute,{arrive:{x:5,y:8},arriveFace:'right',transfer:'chute'});line('entry',5,8,5,9);
 const ending=scenes.heartwell.exits.find(e=>e.to==='nave');
 Object.assign(ending,{arrive:{x:12,y:13},arriveFace:'up',transfer:'lightReturn'});
 const done=new Set();
 for(const [id,map]of Object.entries(scenes))for(const e of map.exits){
  if(done.has(e)||e.transfer)continue;
  const candidates=scenes[e.to].exits.filter(b=>b.to===id&&!b.transfer&&b.face===opposite[e.face]&&!done.has(b));
  candidates.sort((a,b)=>{const pa=insideDoor(a),pb=insideDoor(b);return Math.abs(pa.x-e.arrive.x)+Math.abs(pa.y-e.arrive.y)-Math.abs(pb.x-e.arrive.x)-Math.abs(pb.y-e.arrive.y);});
  const back=candidates[0];if(!back)throw Error('Unpaired travel direction '+id+' → '+e.to+' '+e.face);
  e.arrive=insideDoor(back);e.arriveFace=e.face;back.arrive=insideDoor(e);back.arriveFace=back.face;
  done.add(e);done.add(back);
 }
 // Signs point along the new approach. Existing door references remain live.
 for(const map of Object.values(scenes))for(const post of map.props.filter(p=>p.kind==='roadSign'))for(const arm of post.arms){
  if(!changed.has(arm.door))continue;
  const p=insideDoor(arm.door),dx=p.x-post.x,dy=p.y-post.y;
  arm.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
 }
 // The lake mouth faces east, but its road first goes north around the willow
 // bend. Mark that local branch at the junction, not the remote doorway vector.
 const foothill=scenes.foot.props.find(p=>p.kind==='roadSign'&&p.x===17&&p.y===8);
 foothill.arms.find(arm=>arm.door.to==='lake').face='up';
}
