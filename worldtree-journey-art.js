import {secretFloor,secretDoor,secretProp,secretUnder,secretActors,secretOver,secretBackdrop} from './worldtree-secret-art.js?v=release291';
import {stallGoods,shelterWeather} from './worldtree-return-art.js?v=secrets194b';
import {ropeLootPosition} from './worldtree-rope-loot.js?v=release291';
import {archiveRooms,pressPosition} from './worldtree-archive.js?v=belitien198';
import {archiveFloor,archiveDoor,archiveProp,archiveUnder,archiveActor,archiveEffects} from './worldtree-archive-art.js?v=release291';
import {roadMarks,leadingRoad,roadPhase} from './worldtree-waymarks.js?v=release291';
import {drawSignpost,destinationMemory} from './worldtree-waymark-art.js?v=release291';
import {localBearings,nearbyToolMark,toolRubbing,lampFootsteps} from './worldtree-landmark-art.js?v=release291';
import {lanternLighting,lanternFixtures} from './worldtree-lantern-art.js?v=volley252';
import {staffCounterCue,SLING_POSE_DURATION} from './worldtree-strikes.js?v=release291';
import {foeImpact} from './worldtree-impact-art.js?v=volley252';
import {roomComposition,fitComposition,framingOffset,unobstructedFrame,stableMobileFrame,fitExploration} from './worldtree-framing.js?v=release291';
import {warmWrap} from './worldtree-pantry-art.js?v=crag76';
import {tiedBarrier,crossingFloor,wrappedCandy,catchMark,tumblePose,splinters} from './worldtree-rebound-art.js?v=combat201';
import {WINDOWS,windowLive} from './worldtree-crown.js?v=reflect247';
import {passFloor,passDoor,passProp,passUnder,packEffects,cragActor} from './worldtree-highpass-art.js?v=release291';
import {pharmacyDoor,pharmacyFloor,pharmacyProp,reliefCart,pharmacyEffects} from './worldtree-apothecary-art.js?v=ground205';
import {aidPosition,delivered} from './worldtree-relief.js?v=secrets194b';
import {movingFrame,mireBackdrop} from './worldtree-mire-art.js?v=rotation229';
import {yardScene,INSPECTOR} from './worldtree-yard.js?v=circuit142';
import {yardFloor,yardDoor,yardUnder,yardProp,yardPiece} from './worldtree-yard-art.js?v=secrets194b';
import {groundPixel} from './worldtree-patrol.js?v=volley252';
import {patrolEffects} from './worldtree-patrol-art.js?v=release291';
import {createArtLibrary,treasureBounds as bounds} from './worldtree-art-library.js?v=release291';
export {createArtLibrary};
import {CAVES} from './worldtree-cave.js?v=slab289';
import {slabClear} from './worldtree-slab-view.js?v=slab289';
import {cavernFloor,cavernDoor,cavernUnder,cavernProp} from './worldtree-cave-art.js?v=slab289';
import {knownRegion} from './worldtree-atlas.js?v=release291';
import {foundryDoor,pressureGate} from './worldtree-foundry-art.js?v=release291';
import {acquiredTreasure} from './worldtree-relic-art.js?v=release291';
import {slingRecoil,firingSling,slingFlight,slingImpact,openingGlint,incomingHit} from './worldtree-sling-art.js?v=focus187';
import {trailFloor,trailBeyond,trailDoor,trailProp,trailUnder} from './worldtree-trail-art.js?v=orchard263';
import {TRAILS} from './worldtree-journey-trails.js?v=orchard263';
import {bakeryFloor,villageDoor,bakeryProp,streetFront} from './worldtree-village-art.js?v=ground205';
import {rootScene,rootFloor,rootDoor,rootUnder,rootProp,drawUros,forkActor,rootOver} from './worldtree-roots-art.js?v=release291';
import {urosPosition} from './worldtree-uros.js?v=release291';
import {fitDuel,advanceDuelView} from './worldtree-duel-view.js?v=release291';
import {fieldDroneRoom,ordinaryEncounterRoom,fitSentry,advanceSentryView} from './worldtree-sentry-view.js?v=release291';
import {fitPages,advancePageView} from './worldtree-page-view.js?v=release291';
import {bowBankRoom,fitBank} from './worldtree-bank-view.js?v=release291';
import {witchScene,witchFloor,witchDoor,witchUnder,witchPerson,lineInHand} from './worldtree-witch-art.js?v=release291';
import {shroudScene,shroudFloor,shroudDoor,shroudUnder,shroudProp,wearMantle,shroudOver,yarnSpool} from './worldtree-shroud-art.js?v=hop244';
import {courtScene,courtFloor,courtDoor,courtUnder,courtProp,prismActor,courtLight,browCrown,facetLight} from './worldtree-court-art.js?v=crown256';
import {fieldProp,craft} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {WIDTH,HEIGHT,DIRECTIONS,same} from './worldtree-world.js?v=relic23';
import {drawButter} from './worldtree-sprites.js?v=ground205';
import {BUTTER_WORLD_SIZE,BUTTER_SCALE} from './worldtree-actor-density.js?v=focus187';
import {drawHeldStaff,carriesStaff} from './worldtree-held-staff.js?v=grip282';
import {bladeTrail,staffExtension} from './worldtree-combat-fx.js?v=secrets194b';
import {towards} from './worldtree-facing.js?v=turn11';
import {position,gait,gateOpen,exitLocked,has,activeProp,nearby,DOOR_SECONDS} from './worldtree-journey.js?v=release291';
import {SCENES,ATLAS,CONNECTIONS,TREASURES,SLUICES,YARD,roadKey} from './worldtree-journey-world.js?v=release291';
import {excavationMouth} from './worldtree-neti.js?v=home100';
import {riverScene,riverFloor,lakeBeyond,riverDoor,riverUnder,groove,riverProp,stonePosition,stoneArt,fieldFoe,warnTiles} from './worldtree-river-art.js?v=release291';
import {restMarker,restEffect} from './worldtree-rest-art.js?v=release291';
import {foePosition,prizeFor,slingOpening} from './worldtree-journey-combat.js?v=release291';

import {netiFloor,netiDoor,netiProp} from './worldtree-neti-art.js?v=release291';
import {mineFloor,mineUnderlay,machineProp} from './worldtree-mine-art.js?v=release291';
import {surfaceFloor,surfaceBeyond,scenery,slingshot,mistletoe,erpin,threshold,twinkle,overhangingLeaves} from './worldtree-journey-scenery.js?v=weapon241';
import {cartPosition,freightPhase} from './worldtree-mine.js?v=release291';
import {sentryUnder,sentryDoor,sentryPlaque} from './worldtree-sentry-art.js?v=secrets194b';
import {sentryOf} from './worldtree-sentry.js?v=foundry68';
import {wardenOf} from './worldtree-mist-warden.js?v=hop244';
import {drawStaffMelee} from './worldtree-staff-melee-art.js?v=release291';
import {drawFinisher,finisherMark,finisherPose} from './worldtree-finisher-art.js?v=release291';
import {butterWalk} from './worldtree-walk-motion.js?v=sidewalk234';
import {HERO_PLANT,leapHeight,heroGroundShadow} from './worldtree-hero-ground.js?v=ground205';
import {awarenessMark,stunMark} from './worldtree-foe-awareness-art.js?v=field206';
const T=32,TAU=2*Math.PI,clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const emptyPoses=[3,4,2];
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
export function drawTreasure(c,art,id,x,base,extent){
 const i=TREASURES.findIndex(item=>item.id===id);if(i<0)return;
 const [l,t,w,h]=bounds[i],scale=extent/Math.max(w,h),width=Math.round(w*scale),height=Math.round(h*scale);
 c.drawImage(art.treasures,64*i+l,t,w,h,Math.round(x-width/2),Math.round(base),width,height);
}
// Standalone renderers can request the complete atlas set in one call.
export async function assets(){
 const art=createArtLibrary();await art.prepareAll();return art;
}
function treasureAt(c,art,id,x,feet,extent){
 const i=TREASURES.findIndex(v=>v.id===id);if(i<0)return;
 const [, ,w,h]=bounds[i];drawTreasure(c,art,id,x,feet-Math.round(extent*h/Math.max(w,h)),extent);
}
export function icon(canvas,art,id){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
 if(id==='warmWrap'){warmWrap(c,w/2,h/2,Math.min(w,h)*.9);return;}
 if(id==='thread'){yarnSpool(c,w/2,h/2,Math.min(w,h)*.9);return;}
 if(id==='flask'){
  // Fixed, padded bounds around the existing whole phial; no source edit or pose fit.
  const k=Math.min(w/25,h/37);
  if(art.apothecary)c.drawImage(art.apothecary,324,234,25,37,(w-25*k)/2,(h-37*k)/2,25*k,37*k);return;
 }
 if(id==='coin'){craft(c,art,'coinFace',w/2,h*.9,Math.min(w,h)/64*.9);return;}
 if(id==='sling'){slingshot(c,art,w/2,h-2,h-4);return;}
 if(id==='bun'){
  const sw=w-4,sh=Math.round(sw*13/25);
  c.drawImage(art.craft,340,171,25,13,2,Math.round((h-sh)/2),sw,sh);return;
 }
 const i=TREASURES.findIndex(v=>v.id===id);if(i<0)return;
 const [, ,sw,sh]=bounds[i],size=Math.min(w,h)-4;
 drawTreasure(c,art,id,w/2,(h-size*sh/Math.max(sw,sh))/2,size);
}
export function illustrateTreasure(canvas,art,id){
 const c=canvas.getContext('2d'),side=canvas.width,i=TREASURES.findIndex(t=>t.id===id);
 const [left,top,w,h]=bounds[i],size=side-18,k=size/Math.max(w,h);
 const width=Math.round(w*k),height=Math.round(h*k),x=Math.round((side-width)/2),y=Math.round((side-height)/2)-2;
 c.clearRect(0,0,side,side);c.imageSmoothingEnabled=false;
 c.fillStyle='#866c5025';c.beginPath();c.ellipse(side/2,side-7,Math.max(10,width*.28),3,0,0,TAU);c.fill();
 const source=art.studies||art.treasures,res=art.studies?2:1;
 c.drawImage(source,(64*i+left)*res,top*res,w*res,h*res,x,y,width,height);
}
function backdrop(map,art,alive){
 const cv=document.createElement('canvas');cv.width=WIDTH*T;cv.height=HEIGHT*T;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 if(secretFloor(c,map,art)||netiFloor(c,map))return cv;
 if(archiveRooms.has(map.id))archiveFloor(c,map,art);
 else if(map.id==='highpass')passFloor(c,map,art);
 else if(map.id==='dispensary')pharmacyFloor(c,map,art,alive);
 else if(CAVES[map.id]||map.id==='hearth'){cavernFloor(c,map,art);if(map.id==='hearth')groove(c,SLUICES.hearth);}
 else if(yardScene(map.id))yardFloor(c,map,art);else if(map.trail)trailFloor(c,map,art);else if(map.id==='bakery')bakeryFloor(c,map);else if(rootScene(map.id))rootFloor(c,map,art,alive);else if(courtScene(map.id))courtFloor(c,map,art);else if(shroudScene(map.id))shroudFloor(c,map,art);else if(witchScene(map.id))witchFloor(c,map,art);else if(map.region==='dig')mineFloor(c,map,art);else if(riverScene(map.id))riverFloor(c,map,art);else{surfaceFloor(c,map,art);cv.surface=true;}
 return cv;
}
function mechanism(c,s,map,art){
 const g=map.gate;if(!g)return;
 const latched=s.latches.has(g.id),onPlate=!s.motion&&same(s.p,g.plate),open=gateOpen(s);
 const fraction=latched||open&&onPlate?1:open?clamp((s.doorUntil-s.clock)/(g.seconds??DOOR_SECONDS),0,1):0;
 pressureGate(c,s,art,g,fraction,latched,open);
}
function object(c,s,art,o,quiet,lead,p){
 const x=o.x*T+16,y=o.y*T+27;
 if(secretProp(c,s,art,o,x,y,treasureAt))return;
 if(o.kind==='roadSign'){drawSignpost(c,o,lead,x,y);return;}
 if(sentryPlaque(c,s,o,x,y))return;
 if(archiveProp(c,s,art,o,x,y,quiet))return;
 if(o.kind==='shoveBarrier'){tiedBarrier(c,s,o,x,y,quiet);return;}
 if(o.kind==='grass'){
  let pressure=0,direction=0;
  const foot=(at,face)=>{
   const amount=clamp(1-Math.hypot(at.x-o.x,at.y-o.y)/.9,0,1);
   if(amount>pressure){pressure=amount;direction=DIRECTIONS[face]?.[0]??0;}
  };
  if(!s.leap)foot(p,s.motion?.face??s.face);
  for(const e of s.foes){
   if(!e.hp||e.shove||['drone','drop'].includes(e.kind)||['fork','pumpkin'].includes(e.kind)&&(e.phase==='strike'||e.phase==='resting'&&!e.warden))continue;
   foot(foePosition(e,s.clock),e.face);
  }
  const contact=s.events.findLast(e=>e.type==='grassBrush'&&e.id===o.id),phase=contact?(s.clock-contact.t)/contact.life:1;
  const brush=phase>=0&&phase<1?Math.sin(phase*Math.PI)*.9:0;
  const footShift=Math.round(direction*pressure*(quiet?0:2));
  pressure=Math.max(pressure,brush);
  // Keep the whole source patch rooted. A real blunt contact briefly bends
  // it without creating stubble, drops, or a saved harvest state.
  c.save();c.translate(x+footShift,y);c.scale(1,1-.24*pressure);
  if(brush)c.transform(1,0,-DIRECTIONS[contact.face][0]*brush*.26,1,0,0);
  craft(c,art,'grass'+o.variant,0,0,.85);c.restore();return;
 }
 if(o.kind==='rubble'){craft(c,art,'fallenLintel',x,y,1.15);return;}
 if(fieldProp(c,s,art,o.kind,x,y)){if(o.kind==='breadCart')stallGoods(c,s,art,x,y,quiet);return;}
 if(machineProp(c,s,o,art))return;
 const face=towards(s.p.x-o.x,s.p.y-o.y,'down');
 if(netiProp(c,s,art,o,x,y,quiet,treasureAt,p)||passProp(c,art,o,x,y)||pharmacyProp(c,s,art,o,x,y,quiet)||yardProp(c,s,art,o,x,y,p)||cavernProp(c,s,art,o,x,y,face)||trailProp(c,s,art,o,x,y)||bakeryProp(c,s,art,o,x,y,face)||rootProp(c,s,art,o,x,y)||courtProp(c,s,art,o,x,y,face,p)||shroudProp(c,s,art,o,x,y,face)||witchPerson(c,s,art,o,x,y,face,treasureAt)||riverProp(c,s,art,o,x,y,face,treasureAt))return;
 if(o.kind==='erpin'){erpin(c,art,x,y,44,face,s.clock);return;}
 if(o.kind==='mistletoe'){
  if(!has(s,'staff')&&face==='up')treasureAt(c,art,'staff',x+10,y-2,34);
  mistletoe(c,art,x,y,47,face,s.clock);
  if(!has(s,'staff')&&face!=='up')treasureAt(c,art,'staff',x+(face==='left'?-10:10),y-1,33);
  return;
 }
 scenery(c,art,o.kind,x,y);
}

function butter(c,s,art,p,quiet,offered){
 const age=s.clock-s.shotAt,shooting=age<SLING_POSE_DURATION,casting=s.clock-s.castAt<.23;
 const face=s.finisher?.face??s.melee?.face??(shooting?s.slingFace:s.face);
 const [aimX,aimY]=DIRECTIONS[face],kick=shooting?slingRecoil(age)*(quiet?.25:1):0;
 const ground=groundPixel(p),air=leapHeight(s,p),x=ground.x-aimX*kick,y=ground.y+HERO_PLANT-aimY*kick-air;
 const dh=s.motion?.dash,side=face==='right'||face==='up'?1:-1;
 if(dh){
  const [dx,dy]=DIRECTIONS[s.face];
  for(let i=1;i<=3;i++){
   const side=i%2?1:-1,xx=x-dx*i*7+dy*side*5,yy=y-6-dy*i*7-dx*side*5;
   rect(c,xx,yy,dx?8-i:2,dy?8-i:2,i===1?'#f0ddaa':'#bec7a5');
  }
 }
 heroGroundShadow(c,ground.x,ground.y,s.finisher?finisherPose(s.finisher,s.clock).lift+air:air);
 const stride=gait(s);
 const step=butterWalk(s,stride);
 if(step){c.save();c.translate(x+step.x,y+step.y);c.rotate(step.angle);c.translate(-x,-y);}
 try{
 const options={size:BUTTER_WORLD_SIZE,sourceLayout:art.butterLayout,quiet,moving:stride.moving,walkPhase:step?.phase??stride.phase,hurt:s.clock<s.immuneUntil,attack:shooting?SLING_POSE_DURATION-age:casting?.23-(s.clock-s.castAt):0,attackFrames:emptyPoses};
 const adorn=paint=>{c.save();c.translate(x,y);c.scale(BUTTER_SCALE,BUTTER_SCALE);paint();c.restore();};
 const mantle=()=>adorn(()=>wearMantle(c,s,art,0,0)),crown=()=>adorn(()=>browCrown(c,s,0,0));
 if(!offered&&s.finisher){drawFinisher(c,s,art,p,x,y,{...options,quiet});return;}
 if(!offered&&s.melee){drawStaffMelee(c,art,x,y,face,s.clock,{...options,quiet},s.melee);return;}
 if(carriesStaff(s,{offered,shooting,casting})){
  drawHeldStaff(c,art,x,y,s.face,s.clock,options);
  if(s.worn)mantle();
  if(s.equipped==='crown')crown();
  return;
 }
 const handheld=()=>{
  if(offered)return;
  if(shooting){firingSling(c,x,y,face,age,BUTTER_SCALE);return;}
  const hx=x+side*11*BUTTER_SCALE,hy=y-6*BUTTER_SCALE+(stride.moving?Math.round(Math.sin(stride.phase*Math.PI/2)):0);
  const held=s.lootRope&&!s.lootRope.cancelled?'rope':s.equipped;
  if(s.thread){
   c.save();c.translate(hx,hy);c.rotate(side*.38);rect(c,-7,-4,13,4,'#79635e');rect(c,-5,-5,9,4,'#c69871');rect(c,-3,-5,5,3,'#f2deba');c.restore();
  }else if(dh||s.leap||s.glide||held==='bow'){
   c.save();c.translate(hx,hy+2);if(s.face==='right')c.scale(-1,1);treasureAt(c,art,'bow',0,0,23);c.restore();
  }else if(held==='sword'){
   treasureAt(c,art,'sword',hx,hy,29);
  }else if(held==='rope'){
   treasureAt(c,art,'rope',hx,hy+2,s.tether?15:20);
  }else if(held==='shroud'){
   if(!s.worn)treasureAt(c,art,'shroud',hx,hy+2,17);
  }else if(held!=='crown')slingshot(c,art,hx,hy+2,19,side);
 };
 if(face==='up')handheld();
 drawButter(c,art.butter,x,y,face,s.clock,options);
 if(s.worn)mantle();
 if(!offered&&s.equipped==='crown')crown();
 if(face!=='up')handheld();
 }finally{if(step)c.restore();}
}
export function renderer(canvas,art){
 const secretBackground=secretBackdrop();
 const c=canvas.getContext('2d'),cache=new Map(),motionPreference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),lighting=lanternLighting();
 let currentMap,currentScene,ground,viewClock=0,routeState,routeRevision=-1,phase,lead,frameOffset=null,frameSize='',frameViewport='',frameSpace,reflectionKey='',reflectionFit,duelFit=null,duelView=null,sentryFit=null,sentryView=null,sentryAnchor=null,sentryContext='',slabFrame=null,bankKey='',bankFit=null,bankView=null,pageKey='',pageFit=null,pageView=null,mobileView=null,mobileRoom='',mobileSize='';
 return (s,trial=null)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const m=SCENES[s.scene];
  const renewed=s.root.defeated&&rootScene(m.id)||m.id==='dispensary'&&delivered(s),mapKey=renewed?m.id+'-spring':m.id;
  if(mapKey!==currentMap){
   frameOffset=null;slabFrame=null;bankKey='';bankFit=null;bankView=null;pageKey='';pageFit=null;pageView=null;if(currentScene!==m.id){duelFit=null;duelView=null;sentryFit=null;sentryView=null;sentryAnchor=null;}viewClock=s.clock;ground=cache.get(mapKey)??backdrop(m,art,renewed);cache.delete(mapKey);cache.set(mapKey,ground);currentMap=mapKey;currentScene=m.id;
   if(s.scene==='heartwell'&&!s.root.defeated)art.ensureUros();
   if(cache.size>4){const [old,surface]=cache.entries().next().value;cache.delete(old);surface.width=surface.height=0;}
  }
  const quiet=!!motionPreference?.matches,p=position(s),usualTile=Math.max(w/WIDTH,h/HEIGHT,Math.min(w/7.7,h/7.9,Math.max(w/15,h/10.3)));
  art.actorClock=s.clock;art.actorQuiet=quiet;
  let tile=usualTile,cx=p.x+.5,cy=p.y+.45-(s.scene==='entry'&&p.y>=8?1.5:.8);
  if(s.scene==='witch')cy-=1.45*clamp(1-Math.abs(p.x-11)/7,0,1)*clamp(1-Math.abs(p.y-8)/6,0,1);
  if(s.scene==='lake'&&s.owned.includes('sword')){
   // At the bend, keep the sluice in sight over Butter's shoulder on a narrow screen.
   const rail=SLUICES.lake,socket=rail.groove.at(-1);
   const near=clamp((6-Math.abs(p.x-socket.x)-Math.abs(p.y-socket.y))/4,0,1);
   const offscreen=cx-(rail.gate.x-1.5)+.7-w/(2*tile);
   cx-=near*clamp(offscreen,0,2.8);
  }
  if(s.scene==='netiCave'){
   const house=m.exits.find(e=>e.to==='netiHut');
   cx+=(house.x+.5-cx)*.29;cy+=(house.y-.6-cy)*.38;
  }
  if(s.scene==='cache'&&(s.cart||s.cartRest&&s.clock-s.cartRest.time<.55)){
   const cart=s.cart?cartPosition(s):s.cartRest.p;
   const weight=s.cart?Math.min(1,(s.clock-s.cart.start)*2):1-(s.clock-s.cartRest.time)/.55;
   // Frame the hopper above the truck and Butter's lever hand together, even on a short screen.
   const above=Math.min(p.y-.9,cart.y-.8-.8*clamp((6.6-cart.y)*.75,0,1)),below=Math.max(p.y+1.5,cart.y+1);
   const fit=Math.max(w/WIDTH,h/HEIGHT,Math.min(usualTile,h/(below-above+1.1),w/(Math.abs(cart.x-p.x)+3.2)));
   tile+=(fit-usualTile)*weight;
   cx+=(cart.x-p.x)*.46*weight;cy+=((above+below)/2-cy)*weight;
  }
  if(s.scene==='cache'&&!quiet){
   const dock=s.events.findLast(e=>e.type==='dock');
   const arriving=s.cart?.branch==='receiving'?cartPosition(s):null;
   const show=dock?clamp((2.1-(s.clock-dock.t))/.9,0,1):arriving?clamp(1-Math.hypot(arriving.x-YARD.dock.x,arriving.y-YARD.dock.y)/4,0,1):0;
   if(show>0){
    const x0=Math.min(p.x-1.25,YARD.dock.x-.7),x1=Math.max(p.x+1.7,excavationMouth.x+1.6);
    const y0=Math.min(p.y-1.8,YARD.dock.y-2),y1=Math.max(p.y+2,excavationMouth.y+1.4);
    const fit=clamp(Math.min(w/(x1-x0),h/(y1-y0)),Math.max(w/WIDTH,h/HEIGHT),usualTile);
    tile+=(fit-tile)*show;cx+=((x0+x1)/2-cx)*show;cy+=((y0+y1)/2-cy)*show;
   }
  }
  const window=WINDOWS[s.scene],frameDt=clamp(s.clock-viewClock,0,.1);viewClock=s.clock;
  // Reflection landmarks below own the fit and easing. A second zoom here
  // would turn its fading scale into the next ordinary view's permanent cap.
  // At the entrance, show where the two wings meet. Return to close framing as Butter explores either wing.
  if(s.scene==='archiveHall'){
   const view=clamp(1-Math.abs(p.x-12)/6,0,1);
   const fit=clamp(Math.min(w/14,h/13.3),Math.max(w/WIDTH,h/HEIGHT),tile);
   tile+=(fit-tile)*view;cy+=(8.4-cy)*view;
  }
  if(s.scene==='rainStacks'){
   const view=clamp(1-Math.abs(p.x-11.5)/5.5,0,1)*clamp(1-Math.abs(p.y-8)/5.5,0,1);
   cy+=(7.8-cy)*view;
  }
  if(s.compositor){
   // Follow the visible book/press. Its aim jumps to Butter when tracking
   // starts and keeps the previous landing during the return flight.
   const at=pressPosition(s),dx=at.x-p.x,dy=at.y-p.y;
   const fit=clamp(Math.min(w/(Math.abs(dx)+4.4),h/(Math.abs(dy)+5.2)),Math.max(w/WIDTH,h/HEIGHT),tile);
   tile=fit;cx+=dx*.37;cy+=dy*.28;
  }
  const sentry=sentryOf(s)??s.foes.find(e=>e.sentry&&s.clock-e.hitAt<.8);
  if(sentry){
   const weight=clamp((10.5-Math.hypot(sentry.p.x-p.x,sentry.p.y-p.y))/4,0,1)*(sentry.hp?1:1-clamp((s.clock-sentry.hitAt)/.8,0,1));
   const fit=Math.max(w/WIDTH,h/HEIGHT,Math.min(tile,w/(Math.abs(sentry.p.x-p.x)+5.2),h/(Math.abs(sentry.p.y-p.y)+5.7)));
   tile+=(fit-tile)*weight;cx+=(sentry.p.x-p.x)*.38*weight;cy+=((p.y+sentry.p.y)/2+.3-cy)*weight;
  }
  let viewW=w/tile,viewH=h/tile;
  if(s.uros){const target=urosPosition(s);cy+=clamp((target.y-p.y)*.32,-viewH*.22,viewH*.16);cx+=clamp((target.x-p.x)*.25,-viewW*.15,viewW*.15);}
  let left=clamp(cx-viewW/2,0,Math.max(0,WIDTH-viewW)),top=clamp(cy-viewH/2,0,Math.max(0,HEIGHT-viewH));
  const touch=matchMedia('(any-pointer:coarse)').matches;
  const duel=s.scene==='heartwell'&&!!s.uros,fieldRoom=fieldDroneRoom(s)||ordinaryEncounterRoom(s),foundry=s.scene==='serviceHall'||!!wardenOf(s)||fieldRoom,bankRoom=bowBankRoom(s.scene),pageRoom=s.scene==='firstLeaf';
  let exploration=false,temporaryFrame=false,preferredTile;
  if(touch||m.secret||pageRoom||bankRoom||CAVES[s.scene]||foundry||s.scene==='cache'||s.scene==='rootCellar'||s.scene==='rootLift'||s.scene==='watchmere'||s.scene==='loomhouse'||s.scene==='highpass'||s.scene==='dyeYard'||s.scene==='lake'||window||s.scene==='heartwell'){
   const interaction=m.props.some(o=>o.kind==='coinChest'&&Math.abs(p.x-o.x)+Math.abs(p.y-o.y)<=1.25)?nearby(s):null;
   const composition=roomComposition(s,p,interaction),cacheInspect=composition?.id==='cache-inspect';
   const slab=!!CAVES[s.scene],sump=s.scene==='rootCellar',freight=s.scene==='cache',action=duel||foundry||slab||sump||freight||bankRoom||pageRoom||cacheInspect?document.getElementById('inspect'):null,notice=slab?document.getElementById('fieldNotice'):null,pageBoss=pageRoom?document.getElementById('bossStatus'):null;
   const viewport=w+','+h+','+touch+','+s.owned.length+','+!!s.purse.bun+','+!!s.relief.flask;
   const size=viewport+','+duel+','+foundry+','+slab+','+bankRoom+','+pageRoom+','+(pageBoss?.offsetWidth??0)+','+(pageBoss?.offsetHeight??0)+','+(action?.offsetWidth??0)+','+(action?.offsetHeight??0)+','+(notice?.offsetWidth??0)+','+(notice?.offsetHeight??0);
   if(size!==frameSize){
    sentryAnchor=null;
    if(viewport!==frameViewport){frameOffset=null;duelFit=null;duelView=null;sentryFit=null;sentryView=null;sentryAnchor=null;slabFrame=null;bankKey='';bankFit=null;bankView=null;pageKey='';pageFit=null;pageView=null;}frameViewport=viewport;
    const origin=canvas.getBoundingClientRect(),rect=selector=>{
     const r=document.querySelector(selector)?.getBoundingClientRect();
     return r&&r.width&&r.height?{left:r.left-origin.left,right:r.right-origin.left,top:r.top-origin.top,bottom:r.bottom-origin.top,width:r.width}:null;
    };
    frameSpace=unobstructedFrame(w,h,{hud:rect('.hud'),start:rect('.start'),pad:rect('.pad'),thumb:rect('.thumb'),boss:duel||foundry||pageRoom?rect('#bossStatus'):null,inspect:duel||foundry||slab||sump||freight||bankRoom||pageRoom||cacheInspect?rect('#inspect'):null});
    if(slab)frameSpace.controls.notice=rect('#fieldNotice');frameSize=size;
   }
   const base={tile,left,top};
   exploration=touch&&!composition;
   const key=['reflection','slab-run','sump-flow'].includes(composition?.id)?JSON.stringify([base,frameSpace,composition.landmarks]):'';
   const riding=slab&&!!s.glide&&composition?.id==='slab-run';
   const sentryFight=composition?.id==='sentry-fight';
   const context=sentryFight?(composition.context??'ordinary'):'';
   // A last ordinary foe disappearing need not move a stationary Butter.
   // Keep the actual combat frame until she walks or another composition
   // needs the view. One-use wide-shot returns retain their existing easing.
   const holdFight=fieldRoom&&!composition&&sentryView&&sentryAnchor&&!s.motion&&!s.glide&&!s.finisher&&
    Math.hypot(p.x-sentryAnchor.x,p.y-sentryAnchor.y)<1e-6&&
    (!mobileView||!mobileView.returning&&!Object.hasOwn(mobileView,'resumeMinimum'));
   // The slab's impact view is temporary. Keep its visual handoff, but fit
   // the next ordinary fight anew instead of retaining the distant rock.
   if(context!==sentryContext){sentryFit=null;sentryContext=context;}
   // One-use views keep their widest scale through tool/armour changes.
   // The real Sentry and the later freight job include their existing result
   // tails, then return to exploration without retaining the one-use scale.
   temporaryFrame=context==='crag-roll'||windowLive(s,window)||s.scene==='secretCrown'&&composition?.id==='reflection'||s.scene==='serviceHall'&&!!sentry||!!freightPhase(s)&&composition?.id==='freight-cart';
   const bank=composition?.id==='bow-bank';
   const pages=composition?.id==='book-pages';
   // The last dash step also changes the ordinary follow origin. Rebase
   // before releasing the bank view, even if the patrol notices a frame later.
   if(fieldRoom&&!bank&&bankView)frameOffset={ratio:bankView.tile/base.tile,x:bankView.left-base.left,y:bankView.top-base.top};
   if(!pages&&pageView)frameOffset={ratio:pageView.tile/base.tile,x:pageView.left-base.left,y:pageView.top-base.top};
   let target;
   if(riding)target=slabFrame&&slabClear(slabFrame,frameSpace,composition)?slabFrame:fitComposition(slabFrame??base,frameSpace,composition);
   else if(bank){
    if(bankKey!==composition.key){bankKey=composition.key;bankFit=null;bankView=null;}
    bankFit=fitBank(base,frameSpace,composition,bankFit);
    const previous=bankView??(frameOffset?{tile:base.tile*frameOffset.ratio,left:base.left+frameOffset.x,top:base.top+frameOffset.y}:null);
    bankView=advanceDuelView(previous,bankFit,frameDt,frameSpace,composition);target=bankView;
   }
   else if(pages){
    if(pageKey!==composition.key){pageKey=composition.key;pageFit=null;pageView=null;}
    // Use the close exploration scale as the preference. A stale landing
    // point must not keep shrinking the view during the different page attack.
    const close={tile:usualTile,left:base.left+w/(2*base.tile)-w/(2*usualTile),top:base.top+h/(2*base.tile)-h/(2*usualTile)};
    pageFit=fitPages(close,frameSpace,composition,pageFit);
    const previous=pageView??(frameOffset?{tile:base.tile*frameOffset.ratio,left:base.left+frameOffset.x,top:base.top+frameOffset.y}:base);
    pageView=advancePageView(previous,pageFit,frameDt,frameSpace,composition);target=pageView;
   }
   else if(duel){duelFit=fitDuel(base,frameSpace,composition,duelFit);duelView=advanceDuelView(duelView,duelFit,frameDt,frameSpace,composition);target=duelView;}
   else if(sentryFight){
    sentryAnchor=fieldRoom&&context==='ordinary'&&!sentry&&!wardenOf(s)?{x:p.x,y:p.y}:null;
    sentryFit=fitSentry(base,frameSpace,composition,sentryFit);
    // A field encounter can begin on the last frame of a bank crossing.
    // Start from that actual view, before its offset is retired below.
    const previous=sentryView??(fieldRoom?(bankView??(frameOffset?{tile:base.tile*frameOffset.ratio,left:base.left+frameOffset.x,top:base.top+frameOffset.y}:null)):null);
    sentryView=advanceSentryView(previous,sentryFit,frameDt,frameSpace,composition);target=sentryView;
   }
   else if(holdFight){target=mobileView??sentryView;exploration=false;}
   else if(key&&key===reflectionKey)target=reflectionFit;
   else{target=exploration?fitExploration(base,frameSpace,p):fitComposition(base,frameSpace,composition);reflectionKey=key;reflectionFit=target;}
   preferredTile=(sentryFight?sentryFit:target).tile;
   if(foundry&&!sentryFight&&!holdFight){sentryFit=null;sentryView=null;sentryAnchor=null;}
   if(!bank){bankKey='';bankFit=null;bankView=null;}
   if(!pages){pageKey='';pageFit=null;pageView=null;}
   // Combat already follows its real moving figures above. Ease back after
   // victory too; the essential follow must not become a reduced-motion cut.
   // A launched slab keeps the view established while aiming. Rebase its
   // offset each frame so ordinary following eases back after landing.
   frameOffset=riding||bank||pages||holdFight?{ratio:target.tile/base.tile,x:target.left-base.left,y:target.top-base.top}:framingOffset(frameOffset,base,target,frameDt,pageRoom?false:s.scene==='heartwell'?duel:foundry?sentryFight:bankRoom?false:quiet);
   tile*=frameOffset.ratio;left+=frameOffset.x;top+=frameOffset.y;viewW=w/tile;viewH=h/tile;
   if(slab)slabFrame={tile,left,top};
  }
  if(touch){
   const size=w+','+h;
   if(mobileRoom!==m.id||mobileSize!==size)mobileView=null;
   mobileRoom=m.id;mobileSize=size;
   mobileView=stableMobileFrame(mobileView,{tile,left,top},w,h,frameDt,{temporary:temporaryFrame,preferredTile:preferredTile??tile});
   ({tile,left,top}=mobileView);viewW=w/tile;viewH=h/tile;
   if(exploration){({left,top}=fitExploration({tile,left,top},frameSpace,p));mobileView={...mobileView,left,top};}
  }else mobileView=null;
  // A contextual view may extend beyond the 25×17 room on a tall screen.
  // Clear every pixel first; the marsh wash and the mill's wall continue there.
  c.setTransform(1,0,0,1,0,0);c.fillStyle=s.scene==='loomhouse'?'#514b54':s.scene==='highpass'?'#9dc5c2':s.scene==='lake'?'#7bb8b2':window?s.scene==='palaceGarden'?'#9cac87':'#9ba4a8':'#353745';c.fillRect(0,0,canvas.width,canvas.height);
  const scale=tile*dpr/T;c.setTransform(scale,0,0,scale,-Math.round(left*tile*dpr),-Math.round(top*tile*dpr));c.imageSmoothingEnabled=false;
  mireBackdrop(c,m,left*T-2,top*T-2,viewW*T+4,viewH*T+4);
  if(ground.surface)surfaceBeyond(c,m,left,top,viewW,viewH);
  if(m.trail)trailBeyond(c,m,left,top,viewW,viewH);
  if(s.scene==='lake')lakeBeyond(c,left,top,viewW,viewH);
  if(m.secret)secretBackground(c,left*T-2,top*T-2,viewW*T+4,viewH*T+4);
  c.drawImage(ground,0,0);
  if(m.returnMark)craft(c,art,'trackInlay',(m.returnMark.x+.5)*T,(m.returnMark.y+.73)*T,.92);
  for(const e of m.exits){if(e.trail==='oreChute')continue;const locked=exitLocked(s,e);if(!secretDoor(c,s,e,locked,art,treasureAt)&&!sentryDoor(c,s,e,locked)&&!netiDoor(c,s,e,locked,quiet)&&!archiveDoor(c,s,e,locked,quiet)&&!passDoor(c,s,art,e,locked)&&!pharmacyDoor(c,s,art,e,locked)&&!yardDoor(c,s,e,locked)&&!cavernDoor(c,s,art,e,locked)&&!foundryDoor(c,s,art,e,locked)&&!trailDoor(c,s,art,e,locked)&&!villageDoor(c,s,art,e)&&!rootDoor(c,s,art,e,locked)&&!courtDoor(c,s,art,e,locked)&&!shroudDoor(c,s,art,e,locked)&&!witchDoor(c,s,art,e,locked)&&!riverDoor(c,s,art,e,locked,quiet))threshold(c,m,e,locked);}
  passUnder(c,s,art,quiet);yardUnder(c,s,quiet);cavernUnder(c,s,art,quiet);trailUnder(c,s);witchUnder(c,s,art);riverUnder(c,s,art,quiet);shroudUnder(c,s,art);courtUnder(c,s);rootUnder(c,s,quiet);
  if(archiveRooms.has(s.scene))archiveUnder(c,s,quiet,m);
  mineUnderlay(c,s,art);sentryUnder(c,s);
  crossingFloor(c,s);secretUnder(c,s,m);mechanism(c,s,m,art);localBearings(c,s,quiet);
  const liftingGate=s.scene==='lake'&&s.events.some(e=>e.type==='push'&&e.seated);
  if(roadMarks[s.scene]&&(routeState!==s||routeRevision!==s.revision||liftingGate)){
   const current=roadPhase(s);
   if(routeState!==s||phase!==current){lead=leadingRoad(s);phase=current;}
   routeState=s;routeRevision=s.revision;
  }
  const memory=s.events.findLast(e=>e.type==='roadMemory'&&e.steps);
  if(memory&&s.clock>=memory.t+memory.delay)lampFootsteps(c,memory.steps,s.clock-memory.t-memory.delay,quiet);
  const stack=m.props.filter(o=>activeProp(s,o)).map(o=>({y:o.y,paint:()=>{object(c,s,art,o,quiet,lead,p);restMarker(c,s,o);}}));
  stack.push(...secretActors(c,s,art,quiet));
  const rolling=cragActor(c,s,art,quiet);if(rolling)stack.push(rolling);
  stack.push(...lanternFixtures(c,s,quiet));
  const press=archiveActor(s,p,quiet);if(press)stack.push({y:press.y,paint:()=>press.paint(c)});
  const prism=prismActor(c,s,art,quiet);if(prism)stack.push(prism);
  const aid=aidPosition(s);if(aid)stack.push({y:aid.y+.02,paint:()=>reliefCart(c,s,art,quiet)});
  if(s.scene==='dyeYard')stack.push({y:7,paint:()=>movingFrame(c,s,art,quiet)});
  for(const o of m.props){
   if(o.kind!=='grass'||!s.purse.cut.has(o.id))continue;
   const x=(o.x+.5)*T,y=(o.y+.85)*T;craft(c,art,'stubble',x,y,.82);
   if(s.purse.gathered.has(o.id))continue;
   const cut=s.events.findLast(e=>e.type==='snip'&&same(e.at,o)),age=cut?s.clock-cut.t:1;
   const hop=age<.4?Math.sin(age/.4*Math.PI)*15:0,spin=Math.floor(s.clock*4)%4;
   stack.push({y:o.y,paint:()=>craft(c,art,spin===1?'coinSide':'coinFace',x,y-2-hop-Math.sin(s.clock*3),.8)});
  }
  for(const [id,at] of s.purse.drops){
   const prize=prizeFor(id);if(prize.scene!==s.scene)continue;
   const drawn=ropeLootPosition(s,id,at,p);
   const fallen=s.events.findLast(event=>event.type==='foeDown'&&event.id===id),age=fallen?s.clock-fallen.t:1;
   const hop=age<.44?15*Math.sin(Math.PI*age/.44):0,x=(drawn.x+.5)*T,y=(drawn.y+.8)*T;
   stack.push({y:drawn.y+.04,paint:()=>{
    if(id===INSPECTOR){yardPiece(c,art,'battery',x+3,y-hop,.73);craft(c,art,'coinFace',x-6,y+2,.6);return;}
    if(prize.gold>1)craft(c,art,'coinFace',x+4,y-1,.7);
    craft(c,art,Math.floor(s.clock*4)%4===1?'coinSide':'coinFace',x-(prize.gold>1?3:0),y-hop,.8);
    if(s.purse.treats.has(id))wrappedCandy(c,x+5,y-hop-7);
   }});
  }
  const stone=stonePosition(s);if(stone)stack.push({y:stone.y,paint:()=>stoneArt(c,s,art,stone)});
  const foeMarks=[];
  for(const e of s.foes){
   const where=foePosition(e,s.clock);warnTiles(c,s,e,quiet);
   stack.push({y:where.y,paint:()=>{
    let top;
    if(e.phase==='tumble'){c.save();tumblePose(c,e,where,s.clock,quiet);fieldFoe(c,s,art,e,quiet);c.restore();}
    else top=fieldFoe(c,s,art,e,quiet);
    if(e.hp===1||e.phase==='stun')foeMarks.push({e,where,top});
    awarenessMark(c,s,e,where);
    if(staffCounterCue(e,s.clock))catchMark(c,where,e.face);
    if(slingOpening(e))openingGlint(c,groundPixel(where),e.face,(s.clock-e.since)/(e.until-e.since),quiet);
   }});
  }
  if(s.uros){
   stack.push({y:urosPosition(s).y,paint:()=>drawUros(c,s,art,quiet)});
   const thrown=forkActor(c,s,art,p,quiet);if(thrown)stack.push(thrown);
  }
  const offered=s.clock-s.pickupAt<2&&s.events.findLast(e=>e.type==='acquire'&&!e.stowed&&e.id===s.equipped);
  stack.push({y:p.y,paint:()=>butter(c,s,art,p,quiet,offered)});stack.sort((a,b)=>a.y-b.y);for(const actor of stack)actor.paint();
  // Keep the actionable dash-finish cue above bodies, without an HP display.
  for(const {e,where,top} of foeMarks){
   stunMark(c,s,e,where,top,quiet,p);
   if(e.hp===1)finisherMark(c,s,e,where,top);
  }
  shelterWeather(c,s,quiet);
  if(archiveRooms.has(s.scene)||s.scene==='refuge'&&s.events.some(e=>e.type==='shelfUnroll'))archiveEffects(c,s,quiet);
  secretOver(c,s,quiet,art,treasureAt);courtLight(c,s);pharmacyEffects(c,s,art);
  overhangingLeaves(c,art,ground,p);
  packEffects(c,s,quiet);patrolEffects(c,s,quiet);lineInHand(c,s,p);shroudOver(c,s,p);facetLight(c,s,p);if(rootScene(s.scene))rootOver(c,s,quiet);
  for(const e of s.events){
   const age=s.clock-e.t;
   if(e.type==='restHeal')restEffect(c,s,e,quiet);
   if(e.type==='breakBarrier'||e.type==='bodyImpact'||e.type==='rebound')splinters(c,e,age,quiet);
   if(e.type==='candyHeal'&&age<.55)wrappedCandy(c,(p.x+.5)*T,(p.y-.25)*T-(quiet?0:age*15));
   if(e.type==='eatBread'&&age<.8){
    const x=(p.x+.5)*T,y=(p.y+.7)*T,u=age/.8;
    c.save();c.globalAlpha=1-u;c.strokeStyle='#d9e8b7';c.lineWidth=1.5;
    c.beginPath();c.ellipse(x,y,9+(quiet?0:u*9),3+(quiet?0:u*3),0,0,TAU);c.stroke();
    for(const side of [-1,1])twinkle(c,x+side*10,y-15-(quiet?0:u*20),2,'#eff2ca');c.restore();
   }
   if(e.type==='bread'&&age<.82){
    const x=(p.x+.5)*T,y=(p.y-.42)*T-8*Math.min(1,age/.2);
    craft(c,art,'bun',x,y,.85);if(age<.36)twinkle(c,x+13,y-8,2,'#ffe4a8');
   }
   if(e.type==='vigor'&&age<1.1){
    const x=(p.x+.5)*T,y=(p.y-.2)*T-(quiet?0:age*16);
    c.save();c.globalAlpha=Math.min(1,(1.1-age)*4);
    for(const d of [-1,1]){rect(c,x+d*4-3,y-4,6,5,'#e79c86');rect(c,x+d*3-2,y,5,4,'#e79c86');}
    rect(c,x-2,y+3,4,3,'#e79c86');rect(c,x-1,y+6,2,1,'#e79c86');rect(c,x-5,y-3,3,1,'#ffe2b7');
    c.restore();
   }
   if(e.type==='grassBrush'&&age<.28){
    const u=age/.28,[dx,dy]=DIRECTIONS[e.face],x=(e.at.x+.5)*T,y=(e.at.y+.7)*T;
    c.save();c.globalAlpha=1-u;
    for(const side of [-1,1]){
     const spread=side*(quiet?8:8+u*6),travel=quiet?0:u*9,xx=x+dx*travel-dy*spread,yy=y-12+dy*travel+dx*spread;
     rect(c,xx,yy,3,2,'#91a06c');rect(c,xx+1,yy-1,2,1,'#d4cb87');
    }
    c.restore();
   }
   if(e.type==='snip'&&age<.38){
    const u=age/.38,[dx,dy]=DIRECTIONS[e.face],x=(e.at.x+.5)*T,y=(e.at.y+.7)*T;
    for(let i=0;i<6;i++){
     const side=(i-2.5)*4,xx=x+u*(dx*(6+i*2)-dy*side),yy=y+u*(dy*(6+i*2)+dx*side)-Math.sin(u*Math.PI)*(7+i%3*2);
     rect(c,xx,yy,3,2,i%2?'#a7b774':'#6c8c57');rect(c,xx+1,yy-1,2,1,'#d4cb87');
    }
   }
   if(e.type==='coin'&&age<.35){
    const x=(e.at.x+.5)*T,y=(e.at.y+.4)*T-age*33;
    twinkle(c,x,y,Math.max(1,5-Math.floor(age*13)),'#ffe39d');
   }
   if(e.type==='shot')slingFlight(c,e,age);
   if(e.type==='slingImpact')slingImpact(c,e,age,quiet);
   if(e.type==='staffSurface')slingImpact(c,e,age,quiet);
   if(e.type==='hurt')incomingHit(c,e,age,quiet);
   if(e.type==='reveal'&&age<.72){
    const x=(e.at.x+.5)*T,y=(e.at.y+.5)*T,r=8+age*37;
    c.save();c.globalAlpha=.8*(1-age/.72);c.strokeStyle='#e6aeb7';c.lineWidth=1.5;
    for(let i=0;i<4;i++){const a=i*Math.PI/2+age*.55;c.beginPath();c.ellipse(x,y,r,r*.55,0,a,a+.85);c.stroke();twinkle(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.55,2,'#ffe0c1');}c.restore();
   }
   if(e.type==='swing')bladeTrail(c,art.combatFx,e,age,quiet);
   if(e.type==='staffSwing')staffExtension(c,e,age,quiet);
   if((e.type==='weightHit'||e.type==='sluiceSeal')&&age<.4){
    const x=(e.at.x+.5)*T,y=(e.at.y+.5)*T,r=quiet?7:4+age*24;
    for(const d of [-1,1]){rect(c,x+d*r,y-4-(quiet?0:age*13),3,3,'#c3c4a2');rect(c,x+d*(r+4),y+2,2,2,'#7e998a');}
   }
   foeImpact(c,e,age,quiet,s.foes,art.combatFx);
   if(['push','clear','land','release','dock'].includes(e.type)&&e.cause!=='sling'&&age<.27){
    const x=(e.at.x+.5)*T,y=(e.at.y+.6)*T,r=3+age*26;
    for(const d of [-1,1]){rect(c,x+d*r,y-2-age*12,3,2,'#e4c498');rect(c,x+d*(r+3),y+2,2,1,'#b49b7b');}
   }
   if(e===offered)acquiredTreasure(c,art,e,p,s.face,age,quiet,treasureAt);
  }
  if(!s.motion&&!s.events.some(e=>e.type==='acquire'))toolRubbing(c,art,nearbyToolMark(s),treasureAt,slingshot);
  destinationMemory(c,s,p,quiet);lighting(c,s,m,p,quiet);c.setTransform(1,0,0,1,0,0);
  if(s.clock<s.recoveryUntil){
   c.save();c.globalAlpha=.48*Math.min(1,(s.recoveryUntil-s.clock)/.65);
   c.fillStyle='#51434e';c.fillRect(0,0,canvas.width,canvas.height);c.restore();
  }
  // DOM speech uses this same rounded camera transform, in CSS pixels.
  return {tile,offsetX:-Math.round(left*tile*dpr)/dpr,offsetY:-Math.round(top*tile*dpr)/dpr};
 };
}
const chartIcons={hub:'orchard',works:'tank',palace:'palace',chapel:'chapel',belitien:'witchspire',witchpalace:'witchspire',root:'oak'};
const trailMarks={witch:'witchGate',dig:'winchSpool',cellar:'gearbox',falls:'fordGauge',foot:'ridgeCairn',marsh:'ferryGlow'};
function chartLandmark(c,art,id,x,y){
 if(trailMarks[id]){craft(c,art,trailMarks[id],x,y+.5,.39);return;}
 if(id==='palace'||id==='chapel'){streetFront(c,art,id==='palace'?0:1,x,y,.18,.205);return;}

 if(id==='lake'){
  c.beginPath();c.ellipse(x,y-3,11,5,-.18,0,TAU);c.fillStyle='#8ab3a6';c.fill();
  rect(c,x-6,y-4,7,1,'#e0e4bf');rect(c,x+1,y-2,5,1,'#c3d6be');return;
 }
 if(id==='witchpalace')for(const dx of [-5,5])scenery(c,art,'witchspire',x+dx,y,.2);
 const building=['palace','chapel','witchpalace'].includes(id);
 scenery(c,art,chartIcons[id],x,y,building?.25:id==='dig'||id==='cellar'?.4:.29);
}
function cartography(c,w,h){
 c.fillStyle='#f4e7c5';c.fillRect(0,0,w,h);
 // The river drains to the southwest; the pale lower contour follows the subterranean route.
 c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ded3af';c.lineWidth=1;
 for(const k of [0,6,13]){
  c.beginPath();c.moveTo(0,28+k);c.bezierCurveTo(32,17+k,50,21+k,68,10+k);c.quadraticCurveTo(83,k,111,2+k);c.stroke();
  c.beginPath();c.moveTo(w-6,85+k);c.bezierCurveTo(w-40,109+k,w-23,126+k,w-51,143+k);c.stroke();
  c.beginPath();c.moveTo(6,187+k);c.bezierCurveTo(59,153+k,87,155+k,116,166+k);c.bezierCurveTo(149,178+k,150,189+k,175,192+k);c.stroke();
 }
 c.strokeStyle='#bfd0bc';c.lineWidth=3;c.beginPath();c.moveTo(43,97);c.bezierCurveTo(20,114,22,120,34,132);c.bezierCurveTo(47,145,27,150,12,152);c.stroke();
 c.fillStyle='#c5d5c1';c.beginPath();c.ellipse(43,95,16,8,-.2,0,TAU);c.fill();
 c.strokeStyle='#d6cba7';c.lineWidth=1;
 for(const [x,y] of [[29,48],[36,44],[22,54],[78,31],[252,109],[281,119]]){
  c.beginPath();c.moveTo(x-4,y+2);c.lineTo(x,y-3);c.lineTo(x+5,y+2);c.stroke();
 }
 c.restore();c.strokeStyle='#d6c49e';c.lineWidth=1;c.strokeRect(3.5,3.5,w-7,h-7);
}
export function atlas(canvas,s,art){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const nodes=new Map(ATLAS.map(([id,name,x,y])=>[id,{name,x:Math.round(x*1.14+22),y:y+17}]));
 c.imageSmoothingEnabled=false;cartography(c,w,h);
 const visited=new Set([...s.seen].map(id=>SCENES[id].region)),here=SCENES[s.scene].region;
 for(const [a,b,below] of CONNECTIONS){
  const u=nodes.get(a),v=nodes.get(b),past=s.roads.has(roadKey(a,b));
  if(!knownRegion(a,visited)||!knownRegion(b,visited)||below==='return'&&!s.root.ending)continue;
  c.strokeStyle=past?'#618a70':'#b38751';c.lineWidth=2.6;c.setLineDash(below?[3,4]:[]);
  c.beginPath();c.moveTo(u.x,u.y);c.quadraticCurveTo((u.x+v.x)/2+3,(u.y+v.y)/2-4,v.x,v.y);c.stroke();
 }
 // The cartographer's small stops show where the player really walked between
 // neighbouring regions. Visiting both ends alone cannot fill in a missing leg.
 c.setLineDash([]);
 for(const path of TRAILS){
  const u=nodes.get(path.ends[0]),v=nodes.get(path.ends[1]),count=path.stops.length-1;
  const point=i=>{const t=i/count,bend=2*t*(1-t);return [u.x+(v.x-u.x)*t+3*bend,u.y+(v.y-u.y)*t-4*bend];};
  for(let i=0;i<count;i++){
   if(!s.trails.steps.has(roadKey(path.stops[i],path.stops[i+1])))continue;
   c.beginPath();c.moveTo(...point(i));c.lineTo(...point(i+1));c.lineWidth=2.8;c.strokeStyle='#618a70';c.stroke();
  }
  for(let i=1;i<count;i++){
   const [x,y]=point(i),id=path.stops[i],active=id===s.scene;
   c.beginPath();c.arc(x,y,active?4.5:2.7,0,TAU);c.fillStyle=active?'#ebbe83':s.seen.has(id)?'#8da78a':'#efe2bb';c.fill();
   c.strokeStyle=active?'#946643':'#9a8968';c.lineWidth=1;c.stroke();
  }
 }
 c.setLineDash([]);c.textAlign='center';c.font='11px pop, system-ui, sans-serif';
 for(const [id,n] of nodes){
  if(!knownRegion(id,visited))continue;
  const active=id===here&&!SCENES[s.scene].trail,known=visited.has(id);
  if(active){
   c.beginPath();c.ellipse(n.x,n.y,12,5,0,0,TAU);c.fillStyle='#e5bd83';c.fill();c.strokeStyle='#b77d51';c.lineWidth=1;c.stroke();
  }
  c.save();c.globalAlpha=known?1:.66;
  chartLandmark(c,art,id,n.x,n.y+1);c.restore();
  const labelWidth=Math.ceil(c.measureText(n.name).width);
  rect(c,n.x-labelWidth/2-2,n.y+3,labelWidth+4,13,'#f4e7c5');c.fillStyle=active?'#865539':known?'#426a52':'#756a54';c.fillText(n.name,n.x,n.y+13);
 }
}
export {prologueArt} from './worldtree-opening-art.js?v=volley252';
