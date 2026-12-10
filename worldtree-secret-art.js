import {craft,polygon,stroke,rect} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {foundryGround,rockBed} from './worldtree-foundry-art.js?v=release291';
import {STAFF_BRIDGES,BOW_TRIAL,SWORD_SOCKETS,SHROUD_ALCOVES,SECRET_EYES,CROWN_TRIAL,CROWN_PRISM,secretId} from './worldtree-secret-fields.js?v=utility204';
import {bowTrialStep} from './worldtree-bow-trial.js?v=utility204';
import {weightSocket,trialWeightPosition,swordTrialStep} from './worldtree-sword-trial.js?v=ground205';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';
import {secretSolid,secretSolved,eyeFacing,secretLead,secretPrismX,EYE_SIGHT} from './worldtree-secrets.js?v=volley252';
import {glassCartActor,courtRayInAir} from './worldtree-court-art.js?v=crown256';
import {SCENES} from './worldtree-journey-world.js?v=release291';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {firstCover} from './worldtree-patrol.js?v=volley252';
import {movingDecks,cleat} from './worldtree-witch.js?v=volley252';
const T=32,ink='#514653',gold='#ead39a',mint='#c0dbc2';
const at=p=>[(p.x+.5)*T,(p.y+.7)*T];
// Announce the next fixed quarter-turn without advancing the eye or its sight.
// The active filled fan keeps the current facing; only the dashed edge previews.
export const EYE_TURN_LEAD=.4;
export function upcomingEyeFace(s,eye){
 if(s.upgrades.has('shroud'))return null;
 const next=eyeFacing({clock:s.clock+EYE_TURN_LEAD},eye);
 return next===eyeFacing(s,eye)?null:next;
}
const sightCache=new WeakMap();
const sightWall=(map,eye)=>p=>map.tiles[p.y]?.[p.x]!=='.'&&(p.x!==eye.x||p.y!==eye.y);
function sightPaths(map,eye,face){
 let cache=sightCache.get(map);
 if(!cache){
  const floor=new Path2D();for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++)if(map.tiles[y][x]==='.')floor.rect(x*T,y*T,T,T);
  cache={floor,eyes:new Map()};sightCache.set(map,cache);
 }
 const key=eye.x+','+eye.y+','+face;if(cache.eyes.has(key))return {floor:cache.floor,fan:cache.eyes.get(key)};
 const [dx,dy]=DIRECTIONS[face],{reach,spread,halfWidth}=EYE_SIGHT,w=halfWidth+spread*reach;
 const vertices=[[0,-halfWidth],[reach,-w],[reach,w],[0,halfWidth]],fan=new Path2D(),solid=sightWall(map,eye);
 // Trace the same sight envelope up to the first blocking wall. Cache only
 // this room's twelve static direction shapes; rotation reads its real clock.
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length],steps=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.18));
  for(let j=0;j<steps;j++){
   const u=j/steps,f=a[0]+(b[0]-a[0])*u,side=a[1]+(b[1]-a[1])*u,target={x:eye.x+dx*f-dy*side,y:eye.y+dy*f+dx*side};
   const end=firstCover(eye,target,solid)??target,x=(end.x+.5)*T,y=(end.y+.5)*T;
   if(i===0&&j===0)fan.moveTo(x,y);else fan.lineTo(x,y);
  }
 }
 fan.closePath();cache.eyes.set(key,fan);return {floor:cache.floor,fan};
}
function eyeLight(c,s,map){
 if(s.upgrades.has('shroud'))return;
 for(const eye of SECRET_EYES){
  const {floor,fan}=sightPaths(map,eye,eyeFacing(s,eye));c.save();c.clip(floor);
  c.fillStyle='rgba(194,119,111,.21)';c.fill(fan);c.strokeStyle='rgba(139,87,103,.48)';c.lineWidth=1;c.stroke(fan);
  const next=upcomingEyeFace(s,eye);
  if(next){
   c.setLineDash([4,4]);c.strokeStyle='#ead39acc';c.lineWidth=1.5;
   c.stroke(sightPaths(map,eye,next).fan);
  }c.restore();
 }
}
function diamond(c,x,y,r,color){polygon(c,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color,ink);}
function ring(c,x,y,r,color){c.beginPath();c.ellipse(x,y,r,r*.38,0,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=color;c.lineWidth=2;c.stroke();}
export function secretBackdrop(){
 let pattern=null;
 return (c,left,top,width,height)=>{
  if(!pattern){const tile=document.createElement('canvas');tile.width=800;tile.height=544;rockBed(tile.getContext('2d'),'secret');pattern=c.createPattern(tile,'repeat');}
  c.fillStyle=pattern;c.fillRect(left,top,width,height);
 };
}
export function secretFloor(c,map,art){
 if(!map.secret)return false;
 foundryGround(c,map,art);
 // A modest, shared material palette; the existing object atlas stays intact.
 const id=map.secret;
 if(id==='bow')for(const p of [BOW_TRIAL.launch,BOW_TRIAL.corner,BOW_TRIAL.bank]){
  const x=(p.x+.5)*T,y=(p.y+.5)*T;
  // Matching flush bronze brackets identify genuine takeoff/landing stones.
  for(const d of [-1,1])stroke(c,[[x+d*12,y-9],[x+d*12,y+8],[x+d*7,y+8]],'#c3ab7b',2);
 }
 if(id==='crown'){
  const xy=p=>[(p.x+.5)*T,(p.y+.5)*T];
  stroke(c,[xy(CROWN_TRIAL.source),xy(CROWN_TRIAL.inlay)],'#b5a17a',3);
  for(const i of [0,2])stroke(c,[xy(CROWN_TRIAL.inlay),xy(CROWN_TRIAL.sockets[i])],'#b5a17a',3);
  const {left,right,y,leaf}=CROWN_PRISM;
  stroke(c,[xy({x:leaf.x,y}),xy(leaf)],'#b5a17a',3);
  const [railLeft,railY]=xy({x:left-.35,y}),[railRight]=xy({x:right+.35,y});
  for(const dy of [-5,5])stroke(c,[[railLeft,railY+dy],[railRight,railY+dy]],'#81756e',2);
  for(let x=left;x<=right;x++){const [a,b]=xy({x,y});rect(c,a-2,b-8,4,16,'#c9bc98');}
  ring(c,...xy(CROWN_TRIAL.inlay),11,gold);
 }
 if(id==='sword')for(const p of SWORD_SOCKETS){const [x,y]=at(p);ring(c,x,y,13,'#c49171');diamond(c,x,y-2,5,'#c49171');}
 if(id==='shroud')for(const p of SHROUD_ALCOVES){const [x,y]=at(p);polygon(c,[[x-12,y-5],[x-10,y-12],[x+11,y-10],[x+12,y+3],[x,y],[x-11,y+3]],'#927b8f',ink);stroke(c,[[x-7,y-7],[x+7,y-6]],'#d6bcbb',2);}
 if(id==='rope')for(const d of movingDecks(map.id))for(const end of ['low','high']){
  const [x,y]=at(cleat(d,end));polygon(c,[[x-9,y-3],[x,y-7],[x+9,y-3],[x+9,y+3],[x,y+7],[x-9,y+3]],'#a38c73',ink);ring(c,x,y-1,5,gold);
 }
 return true;
}
function secretMouth(c,s,art,o,x,y,treasure,opened){
 const pale=s.scene==='sunPorch',ash=s.scene==='belfry',green=['southwall','hedgepath'].includes(s.scene);
 const stone=pale?'#b3b7a2':ash?'#a38c88':green?'#a3a98c':'#9b9d8d',edge=pale?'#e1d8b6':ash?'#d5b89c':'#cec6a4',shade=ash?'#715e6a':'#727b6b';
 // The jambs stay in place after the seal opens. The approach, opening and
 // stone's foot all meet the existing one-tile collision, rather than leaving
 // a field-road marker where the rock stood.
 polygon(c,[[x-19,y+3],[x-21,y-19],[x-17,y-32],[x-8,y-41],[x+7,y-42],[x+18,y-32],[x+21,y-16],[x+18,y+4]],stone,ink);
 polygon(c,[[x-13,y+3],[x-13,y-21],[x-7,y-32],[x+6,y-33],[x+13,y-22],[x+13,y+3]],'#393b43',ink);
 stroke(c,[[x-19,y-20],[x-15,y-32],[x-7,y-40],[x+7,y-40],[x+16,y-31]],edge,2);
 stroke(c,[[x+17,y-25],[x+19,y-13],[x+17,y+3]],shade,3);
 for(const side of [-1,1]){rect(c,x+side*16-3,y-10,6,3,edge);rect(c,x+side*16-3,y,6,4,stone);}
 for(let i=0;i<3;i++){rect(c,x-10-i,y-5+i*4,20+i*2,3,shade);rect(c,x-9-i,y-5+i*4,18+i*2,1,edge);}
 const event=s.events.findLast(e=>e.type==='secretOpen'&&e.id===o.secret),age=event?s.clock-event.t:Infinity;
 const opening=opened?Math.min(1,age/.38):0;
 if(opening>=1)return;
 c.save();c.globalAlpha*=1-opening;
 const slab=side=>{
  c.save();c.translate(side*opening*18,0);
  c.beginPath();c.rect(side<0?x-14:x-1,y-36,side<0?14:15,38);c.clip();
  polygon(c,[[x-12,y+1],[x-13,y-20],[x-7,y-31],[x+6,y-32],[x+12,y-21],[x+12,y+1]],stone,ink);
  stroke(c,[[x-10,y-19],[x-5,y-29],[x+5,y-30]],edge,2);
  c.save();c.globalAlpha*=.72;treasure(c,art,o.secret,x,y-6,18);c.restore();
  stroke(c,[[x+1,y-31],[x-2,y-22],[x+2,y-17],[x-1,y-9],[x+2,y]],shade,2);c.restore();
 };
 slab(-1);slab(1);c.restore();
 if(green)for(const side of [-1,1])stroke(c,[[x+side*17,y-29],[x+side*19,y-24],[x+side*17,y-19]],'#7b936e',2);
}
export function secretDoor(c,s,e,locked,art,treasure){
 if(e.secret){
  if(s.secrets.found.has(e.secret))secretMouth(c,s,art,e,(e.x+.5)*T,e.y*T+27,treasure,true);
  return true;
 }
 if(!secretId(s.scene))return false;
 const [x,y]=at(e);
 polygon(c,[[x-20,y+5],[x-20,y-17],[x-13,y-27],[x+12,y-27],[x+20,y-17],[x+20,y+5]],'#a69988',ink);
 polygon(c,[[x-13,y+5],[x-13,y-14],[x-8,y-21],[x+8,y-21],[x+13,y-14],[x+13,y+5]],'#474650');
 for(let i=0;i<3;i++){rect(c,x-11-i,y-7+i*5,22+i*2,3,'#b6a58d');rect(c,x-10-i,y-7+i*5,20+i*2,1,'#decaa6');}
 return true;
}
export function secretProp(c,s,art,o,x,y,treasure){
 if(!o.kind.startsWith('secret'))return false;
 const id=secretId(s.scene),on=id==='staff'?!!(s.secrets.lamps&(1<<o.index)):id==='crown'?!!(s.secrets.gems&(1<<o.index)):false;
 if(o.kind==='secretSeal'){
  secretMouth(c,s,art,o,x,y,treasure,false);return true;
 }
 if(o.kind==='secretReward'){
  craft(c,art,'sluiceWeight',x,y,.65);ring(c,x,y-14,11,secretSolved(s)?gold:'#938a81');
  c.save();c.globalAlpha=secretSolved(s)?1:.45;treasure(c,art,id,x,y-15,20);c.restore();
  if(s.upgrades.has(id)){rect(c,x+11,y-27,3,9,gold);rect(c,x+8,y-24,9,3,gold);}return true;
 }
 if(o.kind==='secretLamp'){
  craft(c,art,'sconce',x,y,.55);
  diamond(c,x,y-18,4,on?'#ffe5a1':'#847b82');return true;
 }
 if(o.kind==='secretReset'){craft(c,art,'winchSpool',x,y,.58);return true;}
 if(o.kind==='secretBollard'){craft(c,art,'ridgeCairn',x,y,.67);return true;}
 if(o.kind==='secretLightFont'){craft(c,art,'sluiceWeight',x,y,.6);diamond(c,x,y-16,6,gold);return true;}
 if(o.kind==='secretSocket'){craft(c,art,'ridgeCairn',x,y,.62);diamond(c,x,y-16,7,on?mint:'#8c8192');return true;}
 return true;
}
export function secretUnder(c,s,map){
 const id=secretId(s.scene);if(!id)return;
 if(id==='sword')for(const [i,p]of SWORD_SOCKETS.entries()){
  const filled=s.secrets.blocks.some(b=>b.x===p.x&&b.y===p.y),side=i===0?-1:1;
  const route=[p,{x:12+side*.65,y:6},{x:12+side*.65,y:5.1},{x:12+side*.3,y:5.1}].map(q=>at(q));
  stroke(c,route,ink,4);stroke(c,route,filled?mint:'#9c8a70',2);
  const [x,y]=at(p);ring(c,x,y,13,filled?mint:'#b99573');
  for(const d of [-1,1]){rect(c,x+d*15-2,y-4,4,8,ink);rect(c,x+d*15-1,y-3,2,6,filled?gold:'#978e79');}
  const [gx,gy]=at({x:12,y:5});rect(c,gx+side*10-3,gy,6,7,ink);rect(c,gx+side*10-2,gy+1,4,5,filled?mint:'#7e736d');
 }
 if(id==='shroud')eyeLight(c,s,map);
 if(id==='staff'||id==='bow'){
  const cells=id==='staff'?[...STAFF_BRIDGES.flat(),...Array.from({length:6},(_,i)=>[12,i+5])]:[[12,8],[12,9],[12,10],[13,7],[14,7],[15,7]];
  const seen=new Set();
  for(const [x,y]of cells){const key=x+','+y;if(seen.has(key))continue;seen.add(key);const blocked=secretSolid(s,{x,y});
   rect(c,x*T+1,y*T+1,T-2,T-2,blocked?'#393844':id==='staff'?'#839184':'#a9ad8b');
   if(!blocked){stroke(c,[[x*T+4,y*T+4],[x*T+27,y*T+4]],'#c8c6a5',2);rect(c,x*T+6,y*T+23,20,2,'#647b74');}
   else{rect(c,x*T+4,y*T+6,5,2,'#55515d');rect(c,x*T+19,y*T+24,6,2,'#55515d');}
  }
 }
 if(id==='shroud')for(const [i,p]of SHROUD_ALCOVES.entries())if(s.secrets.quiet&(1<<i)){const [x,y]=at(p);ring(c,x,y,11,mint);}
 for(const [kind,p]of id==='sword'?[['gate',{x:12,y:5}]]:id==='shroud'?[['gate',{x:10,y:3}]]:id==='crown'?[['glass',{x:12,y:5}],['glass',{x:15,y:5}],['gate',{x:14,y:5}]]:[]){
  if(kind==='gate'&&secretSolved(s))continue;const [x,y]=at(p);
  for(const offset of [-10,0,10])stroke(c,[[x+offset,y-29],[x+offset,y+3]],kind==='glass'?'#a9c8bf':'#6c6266',4);
  stroke(c,[[x-14,y-23],[x+14,y-23]],gold,3);
 }
}
export function secretActors(c,s,art,quiet=false){
 if(s.scene==='secretCrown'&&s.secrets.prism!==undefined)return [glassCartActor(c,art,{x:secretPrismX(s),row:CROWN_PRISM.y,clock:s.clock,move:s.secretPrismMove,locked:secretSolved(s)},quiet)];
 const id=secretId(s.scene);if(id==='sword')return s.secrets.blocks.map((p,i)=>{
  const m=s.secretMove,at=trialWeightPosition(s,i);
  return {y:at.y,paint:()=>{const [x,y]=[(at.x+.5)*T,(at.y+.84)*T];craft(c,art,'sluiceWeight',x,y,.66);
   if(weightSocket(p)>=0&&(m?.index!==i||s.clock>=m.t+.2))for(const d of [-1,1])stroke(c,[[x+d*11,y-1],[x+d*15,y-1],[x+d*15,y-7]],gold,2);
  }};
 });
 if(id==='shroud')return SECRET_EYES.map(eye=>({y:eye.y,paint:()=>{
  const [x,y]=at(eye),[dx,dy]=DIRECTIONS[eyeFacing(s,eye)];craft(c,art,'ridgeCairn',x,y,.72);
  polygon(c,[[x-10,y-18],[x-5,y-23],[x+6,y-23],[x+11,y-18],[x+5,y-13],[x-5,y-13]],'#d2b9a2',ink);
  diamond(c,x+dx*4,y-18+dy*3,3,s.upgrades.has(id)?'#8b9a8c':'#9b6169');
  const next=upcomingEyeFace(s,eye);
  if(next){
   const [nx,ny]=DIRECTIONS[next],cx=x+nx*12,cy=y-18+ny*10;
   const arrow=[[cx-nx*3+ny*3,cy-ny*3-nx*3],[cx,cy],[cx-nx*3-ny*3,cy-ny*3+nx*3]];
   stroke(c,arrow,ink,4);stroke(c,arrow,gold,2);
  }
 }}));
 return [];
}
export function secretOver(c,s,quiet,art,treasure){
 courtRayInAir(c,s.secretRay);courtRayInAir(c,s.secretLeafRay);
 const id=secretId(s.scene);
 if(id==='shroud'&&s.secretCharge>0&&s.secretCharge<.7){const [x,y]=at(s.p);ring(c,x,y+2,9+s.secretCharge*4,mint);}
 for(const e of s.events){
  const age=s.clock-e.t;
  if(e.type==='secretCaught'&&age>=0&&age<.65){
   const u=age/.65,r=14+(quiet?0:u*9);c.save();c.globalAlpha=(1-u)*.7;
   if(e.from&&Math.hypot(e.from.x-e.at.x,e.from.y-e.at.y)>.25){const [x,y]=at(e.from);ring(c,x,y+5,r,'#c8a2a2');}
   const [x,y]=at(e.at);ring(c,x,y+5,r,mint);c.restore();continue;
  }
  if(!['secretOpen','secretQuiet','treasureUpgrade'].includes(e.type)||age>e.life)continue;
  const [x,y]=at(e.at);c.save();c.globalAlpha=Math.min(1,(e.life-age)*3);
  for(const side of [-1,1])diamond(c,x+side*(10+(quiet?0:age*15)),y-18-(quiet?0:age*13),3,side<0?mint:gold);
  if(e.type==='treasureUpgrade')treasure(c,art,e.id,x,y-25-Math.min(1,age)*12,29);
  c.restore();
 }
}
// Nearby targets only: discovering a room does not force a whole-room zoom.
export function secretComposition(s,p){
 if(!secretId(s.scene))return null;
 if(s.scene==='secretSword'){
  const step=swordTrialStep(s),landmarks=[butterBounds(p)];
  for(const q of step.points)if(Math.hypot(q.x-p.x,q.y-p.y)<=6.2)landmarks.push({id:step.id+':'+q.x+','+q.y,left:q.x-.25,right:q.x+1.25,top:q.y-.8,bottom:q.y+1.15});
  return {id:'sword-trial',key:step.id,landmarks};
 }
 if(s.scene==='secretBow'&&!s.upgrades.has('bow')){
  const step=bowTrialStep(s),landmarks=[butterBounds(p)];
  for(const q of step.points)landmarks.push({id:step.id+':'+q.x+','+q.y,left:q.x-.35,right:q.x+1.35,top:q.y-(q.x===BOW_TRIAL.gate.x&&q.y===BOW_TRIAL.gate.y?1:.3),bottom:q.y+1.1});
  return {id:'bow-trial',key:step.id,landmarks};
 }
 const lead=secretLead(s),targets=[{x:lead[3],y:lead[4]}];
 if(s.scene==='secretCrown')targets.push(CROWN_TRIAL.inlay);
 const box={left:p.x-.5,right:p.x+1.5,top:p.y-1.5,bottom:p.y+1.5};
 for(const q of targets){if(Math.hypot(q.x-p.x,q.y-p.y)>5)continue;box.left=Math.min(box.left,q.x-.8);box.right=Math.max(box.right,q.x+1.8);box.top=Math.min(box.top,q.y-1.3);box.bottom=Math.max(box.bottom,q.y+1.3);}
 if(s.scene==='secretShroud'&&!s.upgrades.has('shroud'))for(const eye of SECRET_EYES){
  const x=Math.abs(p.x-eye.x),y=Math.abs(p.y-eye.y),forward=Math.max(x,y),side=Math.min(x,y);
  if(forward>EYE_SIGHT.reach||side>forward*EYE_SIGHT.spread+EYE_SIGHT.halfWidth||firstCover(eye,p,sightWall(SCENES[s.scene],eye)))continue;
  // Keep the body and its turn chevron on screen when this eye can watch the
  // current floor. Walls and range exclude unrelated eyes farther in the room.
  box.left=Math.min(box.left,eye.x-.3);box.right=Math.max(box.right,eye.x+1.3);
  box.top=Math.min(box.top,eye.y-1);box.bottom=Math.max(box.bottom,eye.y+1.1);
 }
 return {id:'secret-room',box,hero:p,weight:1};
}
