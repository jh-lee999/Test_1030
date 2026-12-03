import {onSlab} from './worldtree-cave.js?v=stonepath60';
import {returnLineTaut} from './worldtree-mine.js?v=stonepath60';
import {THROAT} from './worldtree-roots.js?v=openways51';
import {rect,stroke,polygon} from './worldtree-fieldcraft-art.js?v=openways51';
import {SCENES,WINCH,SPAN,SLUICES,FORD} from './worldtree-journey-world.js?v=stonepath60';
import {BELL_TREAD,REED_BELL,movingDecks,cleat,ringPoint} from './worldtree-witch.js?v=firstleaf54';

const xy=(x,y)=>[(x+.5)*32,(y+.5)*32];
const warm='#f4d39b',bronze='#a48a67',dark='#585b55';
function lens(c,x,y,lit){
 polygon(c,[[x-8,y],[x-4,y-4],[x+3,y-4],[x+8,y],[x+3,y+4],[x-4,y+4]],lit?'#dbc38d':'#b4ac8e',dark);
 rect(c,x-2,y-3,4,6,lit?'#796792':'#657d79');rect(c,x-1,y-2,2,2,'#f5ecd2');
}
function ferrule(c,x,y){
 rect(c,x-3,y-2,7,5,dark);rect(c,x-2,y-2,5,2,'#b7a17e');rect(c,x-1,y,2,2,'#e2bd8a');
}
function controlLine(c,s,quiet){
 const plate=SCENES.entry.gate.plate;
 const start=xy(plate.x,plate.y),spool=xy(WINCH.drum.x,WINCH.drum.y);
 const points=[[start[0]+7,start[1]+7],[start[0]+17,start[1]+17],[start[0]+17,spool[1]+21],[spool[0]-14,spool[1]+21],[spool[0]-8,spool[1]+14],[spool[0]-8,spool[1]+3]];
 const spent=s.rig.open;
 stroke(c,points.map(([x,y])=>[x,y+2]),'#6a6b61',4);stroke(c,points,spent&&!returnLineTaut(s)?'#969583':'#c6ac83',2);
 for(const [x,y] of points.slice(1,-1))ferrule(c,x,y);
 if(spent){
  // A flush receiver beside the pressure plate catches the chute's iron weight.
  const x=start[0]+24,y=start[1]+18;
  polygon(c,[[x-7,y-1],[x-3,y-5],[x+6,y-5],[x+9,y-1],[x+5,y+3],[x-4,y+3]],'#666959','#929485');
  if(s.trails.oreChute){
   polygon(c,[[x-5,y],[x-4,y-4],[x+1,y-7],[x+5,y-4],[x+6,y],[x+3,y+2],[x-2,y+2]],'#888d82',dark);
   stroke(c,[[x-3,y-3],[x+1,y-5],[x+4,y-2]],warm,2);
  }
  return;
 }
 if(!s.rig.exposed){
  const pull=s.events.findLast(e=>e.type==='rigTug');
  const u=pull?(s.clock-pull.t)/1.85:(s.clock%5.8)/2.35;
  if(u<=1&&!quiet){
   const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));let d=u*lengths.reduce((a,b)=>a+b);
   for(let i=0;i<lengths.length;i++){
    if(d>lengths[i]){d-=lengths[i];continue;}
    const [x,y]=points[i],[xx,yy]=points[i+1],k=d/lengths[i];rect(c,x+(xx-x)*k-3,y+(yy-y)*k-1,6,3,warm);break;
   }
  }
  return;
 }
 // Pebbles and a fork scratched into the floor directly in the pin's firing lane.
 const [x,y]=xy(WINCH.pin.x,WINCH.grate.y+1);
 stroke(c,[[x-6,y+4],[x-2,y+9],[x,y+16],[x+3,y+9],[x+7,y+4]],dark,3);
 stroke(c,[[x-6,y+3],[x-2,y+7],[x+3,y+7],[x+7,y+3]],warm,1);
 for(let i=0;i<4;i++)rect(c,x-1,y-3-i*9,3,2,i===(quiet?2:Math.floor(s.clock*5)%4)?warm:bronze);
}
export function drumStamp(c,s,x,y){lens(c,x-4,y+5,s.rig.exposed||s.events.some(e=>e.type==='rigTug'));}
function footprints(c,points,spacing,ink){
 let offset=0,foot=0;
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[xx,yy]=points[i],len=Math.hypot(xx-x,yy-y),dx=(xx-x)/len,dy=(yy-y)/len;
  for(;offset<len;offset+=spacing){
   const side=foot++%2?2.8:-2.8;
   c.save();c.translate(Math.round(x+dx*offset-dy*side),Math.round(y+dy*offset+dx*side));c.rotate(Math.atan2(dy,dx));
   rect(c,-3,-1,2,3,ink);rect(c,0,-1,4,3,ink);rect(c,2,-2,2,1,ink);c.restore();
  }
  offset-=len;
 }
}
const refugees=[[12,11.8],[12.15,9.2],[13.5,8.2],[16.95,7.7],[17.25,5.4],[17.94,5.2]].map(([x,y])=>xy(x,y));
const woodsmoke=[[2.4,10.25],[4.6,10.3],[5.9,8.9],[6.1,6],[6.05,4.4]].map(([x,y])=>xy(x,y));
function cartRuts(c,used){
 // A loaded cart once cut south across the main fork. The grooves fade into
 // the dirt at each end; the mosaic occupies the space between its wheels.
 const pts=[[6.8,8.13],[9,8.13],[10.6,8.2],[11.45,8.55],[12,9.15],[12,10.5],[12,13.6]].map(([x,y])=>xy(x,y));
 c.save();c.globalAlpha=used ? .38 : .63;
 for(const side of [-4,5]){
  const groove=pts.map(([x,y],i)=>[x+(i>2?side:0),y-(i<5?side:0)]);
  stroke(c,groove,'#a99370',2);stroke(c,groove.map(([x,y])=>[x+1,y+1]),'#d8c597',1);
 }c.restore();
}
function bowCut(c,x,y,dir){
 const [a,b]=xy(x,y);
 for(const k of [0,5])stroke(c,[[a-dir*(3+k),b-3],[a+dir*(2-k),b],[a-dir*(3+k),b+3]],'#c5aa78',2);
}
function wedge(c,x,y){
 const [a,b]=xy(x,y);polygon(c,[[a-8,b+6],[a+1,b+1],[a+7,b+1],[a+3,b+5],[a-7,b+9]],'#70695f','#847a66');
 stroke(c,[[a-7,b+9],[a+2,b+5],[a+6,b+2]],'#d8c199',2);
}
function watersEye(c,x,y){
 const [a,b]=xy(x,y);
 stroke(c,[[a-13,b],[a-9,b-4],[a-1,b-6],[a+8,b-4],[a+13,b],[a+9,b+5],[a-1,b+6],[a-9,b+4],[a-13,b]],'#739b95',2);
 lens(c,a,b,false);rect(c,a-8,b-4,3,1,'#e7e7c6');
}
function catchWear(c,s){
 for(const deck of movingDecks(s.scene)){
  if(s.witch.ties.has(deck.id))continue;
  for(const end of ['low','high']){
   const q=cleat(deck,end),r=ringPoint(s,deck,end),[x,y]=xy(q.x,q.y),[xx,yy]=xy(r.x,r.y);
   // The loop skims the same arc repeatedly. A small loose length on shore
   // visually pairs the cleat and moving ring, without laying a fake walkway.
   const d=end==='low'?1:-1,side=deck.axis==='x'?1:0;
   for(let j=0;j<3;j++)rect(c,x+(side?d*(8+j*3):j-1),y+(side?j:d*(8+j*3)),2,1,'#e1bd86');
   if(s.tether?.id===deck.id)continue;
   stroke(c,[[xx-3,yy+3],[xx,yy+6],[xx+3,yy+4]],'#d0ad84',1.6);
  }
 }
}
export function localBearings(c,s,quiet){
 if(s.scene==='reedgate'){
  const [a,b]=xy(REED_BELL.x,REED_BELL.y),[x,y]=xy(BELL_TREAD.x,BELL_TREAD.y);
  const ring=s.events.find(e=>e.type==='chime'),sway=ring&&!quiet?Math.sin((s.clock-ring.t)*18)*2:0;
  stroke(c,[[a,b-12],[a+11,b-8+sway],[x-8,y+4],[x+9,y+4]],dark,2);
  stroke(c,[[a,b-13],[a+11,b-9+sway],[x-8,y+3],[x+9,y+3]],s.witch.ring?'#aaad91':'#dcc28b',1);
  for(const d of [-7,0,7]){rect(c,x+d,y+1,2,6,'#aa7972');rect(c,x+d,y+2,1,3,'#f0d7a6');}
 }
 if(s.scene==='hub')cartRuts(c,s.returned);
 if(s.scene==='entry')controlLine(c,s,quiet);
 if(s.scene==='refuge')footprints(c,refugees,16,'#817969');
 if(s.scene==='ashmarket'&&!s.owned.includes('rope'))footprints(c,woodsmoke,19,'#a39682');
 if(s.scene==='gallery'&&!s.latches.has('practice')){bowCut(c,SPAN.left,SPAN.lane,1);bowCut(c,SPAN.right,SPAN.lane,-1);}
 if(s.scene==='lake'&&!s.water.spring){watersEye(c,7,4.12);watersEye(c,18.85,9.62);}
 if(s.scene==='witch'&&!s.water.rubble)wedge(c,11,3.62);
 if(SLUICES[s.scene]){const rail=SLUICES[s.scene],at=rail.groove[s.water[s.scene]];if(s.water[s.scene]<rail.groove.length-1)wedge(c,at.x-.26,at.y+.3);}
 if(s.scene==='rootCellar'&&!s.root.cooled){if(!s.root.shown)watersEye(c,5,8.65);wedge(c,12,8.5);}
 if(s.scene==='throneHall'&&s.owned.includes('shroud')&&!s.owned.includes('crown')){
  const [x,y]=xy(12.5,5.7);polygon(c,[[x-5,y-2],[x+4,y-3],[x+6,y],[x+3,y+7],[x,y+5],[x-4,y+8],[x-3,y+2]],'#dad7c7','#9b9589');
  stroke(c,[[x-3,y],[x+4,y-1]],'#a28b94',2);
 }
 catchWear(c,s);
}

// A tiny rubbing on the mechanism appears at arm's reach. Its silhouette is
// the very same one in the player's equipment slot. Facing and timing are
// still the player's decisions.
export function nearbyToolMark(s){
 const p=s.p,near=(x,y,r=1.7)=>Math.abs(p.x-x)+Math.abs(p.y-y)<=r;
 const mark=(id,x,y)=>id==='sling'||s.owned.includes(id)?{id,x,y}:null;
 switch(s.scene){
  case 'entry':
   if(!s.rig.open&&!s.rig.exposed&&near(WINCH.drum.x,WINCH.drum.y,2))return mark('staff',WINCH.drum.x,WINCH.drum.y);
   if(s.rig.exposed&&!s.rig.open&&near(WINCH.grate.x,WINCH.grate.y,2.1))return mark('sling',WINCH.pin.x,WINCH.pin.y);
   if(returnLineTaut(s)&&!s.latches.has('main')&&near(12,10))return mark('bow',12,10);
   break;
  case 'gabiaHall':case 'basaltRun':
   if(onSlab(s)&&!s.glide&&(s.equipped!=='bow'||s.earth[s.scene].trail.size===1))return mark('bow',p.x,p.y);
   break;
  case 'falls':
   if(FORD.rows.includes(p.y)&&[FORD.west,FORD.east].includes(p.x))return mark('bow',p.x,p.y);
   break;
  case 'emberway':
   if(!s.root.crossed&&p.y===THROAT.row&&[THROAT.west,THROAT.east].includes(p.x))return mark('bow',p.x,p.y);
   break;
  case 'watchmere':
   if(!s.worn&&!s.veil.latch&&near(9,8,2))return mark('shroud',9,8);
   break;
  case 'lake':
   if(!s.water.spring&&near(7,4))return mark('staff',7,3);
   break;
  case 'witch':
   if(!s.water.rubble&&near(11,3,2)&&s.owned.length)return mark('sword',11,3)??{id:'sword',x:11,y:3,later:true};
   break;
  case 'stackroom':
   if(s.witch.shelf!=='right'&&near(10,8))return mark('sword',10,8);
   break;
  case 'rainStacks':
   if(!s.archive.water&&near(18,5,2))return mark('sword',18,5);
   if(!s.ferryTrip&&s.p.x>=10&&s.p.x<=12&&p.y===(s.archive.high?6:10))return mark('sling',12,p.y-.48);
   break;
  case 'firstLeaf':{
   const e=s.compositor;
   if(e?.phase==='open'&&near(e.at.x,e.at.y,2.5))return mark('sword',e.at.x,e.at.y);
   if(s.archive.clasps===3&&!s.archive.stair&&near(6,7,2))return mark('rope',6,7);
   break;
  }
  case 'throneHall':
   if(!s.owned.includes('crown')&&!s.worn&&near(12,5,2))return mark('shroud',12,5);
   break;
  case 'rootCellar':
   if(!s.root.shown&&near(5,8,2))return mark('staff',5,8);
   if(s.root.shown&&!s.root.cooled&&near(12,8))return mark('sword',12,8);
   break;
 }
 return null;
}
export function toolRubbing(c,art,mark,relic,sling){
 if(!mark)return;
 const [x,y]=xy(mark.x,mark.y),sx=x+16,sy=y-21;
 if(mark.later){
  polygon(c,[[sx-11,sy-8],[sx+8,sy-8],[sx+11,sy-5],[sx+11,sy+7],[sx+8,sy+10],[sx-10,sy+10],[sx-13,sy+7],[sx-13,sy-5]],'#b8b1a2','#756e66');
  // An unlit engraving and a closed padlock contrast with a ready tool's cream field.
  stroke(c,[[sx-6,sy+5],[sx+4,sy-5],[sx+7,sy-6],[sx+6,sy-3],[sx-3,sy+6]],'#756f71',2);
  stroke(c,[[sx-7,sy+1],[sx-2,sy+6]],'#dbccb0',2);stroke(c,[[sx+5,sy+5],[sx+5,sy+2],[sx+8,sy+1],[sx+10,sy+3],[sx+10,sy+5]],'#5b5c5b',2);
  rect(c,sx+3,sy+5,9,6,'#6c645b');rect(c,sx+4,sy+5,7,4,'#dab97b');rect(c,sx+7,sy+6,1,2,'#665b53');return;
 }
 polygon(c,[[sx-9,sy-10],[sx+6,sy-10],[sx+10,sy-7],[sx+10,sy+6],[sx+6,sy+10],[sx-3,sy+10],[sx-9,sy+14],[sx-8,sy+8],[sx-11,sy+5],[sx-11,sy-6]],'#f1e6c8','#928975');
 if(mark.id==='sling')sling(c,art,sx,sy+7,16);
 else relic(c,art,mark.id,sx,sy+8,17);
}

export function lampFootsteps(c,steps,age,quiet){
 if(steps.length<2||age>=2.25)return;
 const from=i=>xy(steps[i].x,steps[i].y+.17);
 for(let i=1;i<steps.length;i++){
  const t=age-(quiet?0:i*.11);if(t<0)continue;
  const a=from(i-1),b=from(i),lo=a.map((v,j)=>v+(b[j]-v)*.36),hi=a.map((v,j)=>v+(b[j]-v)*.94);
  c.save();c.globalAlpha=Math.min(1,t*7,(2.25-age)*2);
  footprints(c,[lo,hi],10,'#94765c');
  footprints(c,[[lo[0],lo[1]-1],[hi[0],hi[1]-1]],10,'#f6dea0');c.restore();
 }
}
