import {refinements,refined,dashRecovery,staffScale,cloakPace,shroudAmbushTargets} from './worldtree-treasure-growth.js?v=volley252';
import {beginMeleeSequence,requestMeleeFollow,takeMeleeFollow,cancelMeleeFollow,meleeBeat} from './worldtree-melee-links.js?v=release291';
import {queueContext,contextMatches,forgetContext,deferContext} from './worldtree-context-action.js?v=context238';
import {bendDash} from './worldtree-bow-steer.js?v=volley252';
import {ropeLootPrompt,useRopeLoot,advanceRopeLoot,cancelRopeLoot} from './worldtree-rope-loot.js?v=release291';
import {secretId,secretRoom} from './worldtree-secret-fields.js?v=utility204';
import {secretState,packSecrets,secretEntry,secretSolid,secretJump,secretSealUse,discoverSecret,lightSecretLamp,pushSecretBlock,pushSecretPrism,secretPrismSolid,secretPrompt,secretInspect,secretTime,secretLead} from './worldtree-secrets.js?v=volley252';
import {netiLead,excavationMouth,compassDoor,compassOpening} from './worldtree-neti.js?v=home100';
import {signText} from './worldtree-signposts.js?v=sign288';
import {towards} from './worldtree-facing.js?v=turn11';
import {winterReply} from './worldtree-return.js?v=voices189';
import {archiveRooms,archiveState,archiveOpen,archiveSolid,archiveTime,archiveLead,archiveInspect,resetArchive,cutArchive,archiveStairRing,lowerArchiveStair,FERRY,ferryRow,ridingShelf,shelfShot} from './worldtree-archive.js?v=belitien198';
import {archiveBody} from './worldtree-archive-body.js?v=belitien198';
import {strikeArchive,interceptArchive} from './worldtree-archive-contact.js?v=release291';
import {isDark,lanternPrompt,setLantern,restoreLamps,lightNearbyLamps} from './worldtree-lantern.js?v=volley252';
import {barriers,orchardBoards,breakBarrier} from './worldtree-rebound.js?v=combat201';
import {prismPrompt,prismSolid,pushPrism} from './worldtree-glass.js?v=reflect247';
import {forkSolid,forkPrompt,forkUse,forkGuide,hookable} from './worldtree-thorn.js?v=volley252';
import {SCREE,openScree,passLead,packSupport,restoreSupport} from './worldtree-highpass.js?v=volley252';
import {cragPrompt,rollCrag,cragSolid} from './worldtree-crag.js?v=crag76';
import {intercept} from './worldtree-occlusion.js?v=amberglass44';
import {AID_ROUTE,reliefState,aidPosition,delivered,clinicStairOpen,aidSolid,aidPrompt,advanceRelief,aidInteract,aidLead,saveWithFlask,posherPresent} from './worldtree-relief.js?v=secrets194b';
import {dryingLine,rollLine,screenSolid,screenAlong,catchPellet} from './worldtree-drying.js?v=amberglass44';
import {yardSolid,yardPrompt,conductPulses,inspectYard,yardLead,batteryInReach} from './worldtree-yard.js?v=circuit142';
import {CAVES,geology,packGeology,inScree,looseGround,onSlab,glideStone,slabPosition,settleStone,rockConversation,caveLead} from './worldtree-cave.js?v=slab289';
import {trailState,packTrails,travelTrail,trailSolid,trailJump,trailInteract,trailLead,freightGap,lostWalk,streamWidth,streamDistance} from './worldtree-journey-trails.js?v=orchard263';
import {WALK_SECONDS,DIRECTIONS,dist,same,shift} from './worldtree-world.js?v=relic23';
import {alongPassage,roadVergeAt} from './worldtree-passages.js?v=secrets194b';
import {SCENES,START,PROLOGUE,TREASURES,TRANSMISSIONS,SLUICES,FORD,WINCH,YARD,CONNECTIONS,gapAt,roadKey} from './worldtree-journey-world.js?v=release291';
import {waterworks,freeWater,sluiceLift,fordGap,fordJump,waterSolid,pushStone,weightPrompt,weightHint,weightLead,visitSpirit,mistPrompt,inspectMist} from './worldtree-river.js?v=release291';
import {clearedFoes,patrolDefeats,renewPatrol,foePosition,walkBodyInWay,enterField,advanceField,settleDashLanding,swordStrike,swordCleave,staffStrike} from './worldtree-journey-combat.js?v=release291';
import {returnLanding,finishLanding} from './worldtree-touchdown.js?v=return262';
import {WARDEN_HP,wardenPending,retainOldPassage} from './worldtree-mist-warden.js?v=hop244';
import {STAFF,SLING_RECOVERY,SLING_POSE_DURATION,staffReach,staffObstacle} from './worldtree-strikes.js?v=release291';
import {finisherPosition,finisherBeat,finisherDuration,interruptFinisher} from './worldtree-finisher.js?v=contact264';
import {crownGuardPrompt} from './worldtree-crown-guard.js?v=release291';

import {rigState,openWinchCover,updateMine,switchTrack,lowerBridge,mineBlocked,target,canLeap,dispatchFreight,excavationDrive,freightLift,returnLineTaut,FREIGHT_PAY} from './worldtree-mine.js?v=release291';

import {provisions,packProvisions,cutGrass,brushGrass,pickGold,eatBread,openCache,purchaseSupply} from './worldtree-journey-forage.js?v=release291';

import {onReedBellCord,ringReedBell,rigging,packRigging,witchSolid,tipShelf,shelfBlockedText,settleShelf,ropeUse,ropePrompt,checkTether,tiePrompt,witchInteract,witchLead} from './worldtree-witch.js?v=volley252';
import {SEAMSTRESSES,seamstressHome,tailoring,finishedSeams,restoreThread,yarnPrompt,layYarn,warpSnag,trailYarn,prepareWatch,wardAt,flipShroud,breakShroud,observe,escapedGaze,shroudInteract,shroudLead} from './worldtree-shroud.js?v=hop244';
import {audience,resetCourt,steadyCrown,turnFacet,palaceTime,courtInteract,crownLead} from './worldtree-crown.js?v=reflect247';
import {roots,rootEntry,rootGap,rootJump,rootsSolid,rootStep,leverRoot,rootsTime,rootsInteract,rootsLead,retreatOpening,pullRootStair,RETURN_RING} from './worldtree-roots.js?v=lanes250';
import {enterUros,strikeUros,urosTime,urosPosition} from './worldtree-uros.js?v=release291';
import {maxHealth} from './worldtree-health.js?v=foundry68';
import {restSite,recordRest} from './worldtree-rest.js?v=release291';
import {SLUICE_STONE,SLUICE_HP} from './worldtree-sluice.js?v=sluice82';
import {SENTRY,sentryGateOpen} from './worldtree-sentry.js?v=foundry68';

export const SAVE='butter.elias-treasures.v1';
// Allow aiming with a walking step before the first bow dash. Two walking
// strides plus a dash can beat the clock; four ordinary strides still cannot.
export const DOOR_SECONDS=.46, DASH_STEP=.047, DASH_TILES=4;
const floor=(map,p)=>map.tiles[p.y]?.[p.x]==='.';
const propAt=(map,p)=>map.props.find(o=>same(o,p));
const doorAt=(map,p)=>map.exits.find(e=>same(e,p));
const validFace=f=>Object.hasOwn(DIRECTIONS,f);
const known=(values,keys)=>new Set(Array.isArray(values)?values.filter(id=>keys.includes(id)):[]);
const cue=(s,text,span=3.8)=>{s.message=text;s.messageUntil=s.clock+span;s.notice++;};
function event(s,type,extra={}){s.events.push({type,t:s.clock,...extra});}
export const has=(s,id)=>s.owned.includes(id);
export function activeProp(s,o){
 if(o.kind==='secretSeal')return !s.secrets.found.has(o.secret);
 if(o.ground)return false;
 if(SEAMSTRESSES.includes(o.kind))return s.scene===seamstressHome(s);
 if(o.kind==='shoveBarrier')return !s.trails[barriers[s.scene].key];
 if(o.kind==='passStone')return !s.trails.breach;
 if(o.kind==='passRoller')return !s.trails.roller;
 if(o.kind==='posher')return posherPresent(s);
 if(o.kind==='wardPosher')return delivered(s);
 if(o.kind==='altar')return !s.root.altar;
 if(o.kind==='rootGrip')return !s.root.cooled;
 if(o.kind==='erpin')return !s.court.inside;
 if(o.kind==='hinge')return s.witch.shelf==='standing';
 if(o.kind==='grass')return !s.purse.cut.has(o.id);
 return o.kind!=='rubble'||!s.water.rubble;
}
export const snack=s=>eatBread(s,cue);
export const buySupply=(s,item)=>s.intro>=PROLOGUE.length&&s.clock>=s.recoveryUntil&&purchaseSupply(s,item,cue);
const defaultSpawn={witch:START.p,hub:{x:2,y:8},bakery:{x:12,y:12},works:{x:12,y:2},entry:{x:12,y:11},cache:{x:4,y:12},gallery:{x:5,y:8},falls:{x:21,y:10},lake:{x:21,y:10},hearth:{x:7,y:14},foot:{x:21,y:9},refuge:{x:12,y:12},ashmarket:{x:3,y:10},stackroom:{x:4,y:11},witchCourt:{x:4,y:10},belfry:{x:12,y:13},reedgate:{x:3,y:10},watchmere:{x:3,y:9},dyeYard:{x:6,y:3},loomhouse:{x:5,y:12},hedgepath:{x:20,y:10},palaceGarden:{x:12,y:13},throneHall:{x:12,y:13},sunPorch:{x:4,y:11},nave:{x:12,y:13},rootCellar:{x:12,y:13},rootLift:{x:4,y:10},emberway:{x:4,y:10},heartwell:{x:12,y:13}};

export function progress(s){
 // A confirmed pin hit survives a reload during the falling animation. Save
 // its settled latch; live geometry still waits for the original PIN_FALL.
 const pinReleased=Number.isFinite(s.pinAt),revealed=[...s.revealed];
 if(pinReleased&&!s.revealed.has('entry'))revealed.push('entry');
 return {v:1,scene:s.scene,checkpoint:{...s.checkpoint},p:{...(s.leap||s.p)},face:s.face,owned:[...s.owned],equipped:s.equipped,previous:s.previous,intro:s.intro,lanternOn:s.lanternOn,litLamps:[...s.litLamps],
  upgrades:[...s.upgrades],secrets:packSecrets(s.secrets),patrolDown:[...s.patrolDown],...(s.latches.has('main')&&!s.latches.has('practice')?{bridgeFolded:true}:{}),
  ...(s.scene==='watchmere'&&s.foes.some(e=>e.warden&&e.hp>0)?{wardenHp:s.foes.find(e=>e.warden&&e.hp>0).hp}:{}),
  latches:[...s.latches],heard:[...s.heard],seen:[...s.seen],roads:[...s.roads],revealed,trails:packTrails(s.trails),returned:s.returned,archive:{...s.archive},rig:{...s.rig,open:s.rig.open||pinReleased},water:{...s.water},earth:packGeology(s.earth),drying:{...s.drying},witch:packRigging(s.witch),veil:{...s.veil},seams:s.seams.map(path=>path.map(p=>({...p}))),thread:s.thread?.map(p=>({...p}))??null,worn:s.worn,court:{...s.court},root:{...s.root},relief:{...s.relief},battleHp:s.uros?.hp||null,guardianHp:s.scene==='lake'?s.foes.find(e=>e.id===SLUICE_STONE&&e.hp>0)?.hp??null:null,purse:packProvisions(s.purse),hp:s.hp,cleared:[...s.cleared],...packSupport(s)};
}
export function game(raw){
 const data=raw?.v===1?raw:{};
 const owned=[];
 for(const {id} of TREASURES){if(!Array.isArray(data.owned)||!data.owned.includes(id))break;owned.push(id);}
 const upgrades=refinements(data.upgrades,owned),secrets=secretState(data.secrets,owned,upgrades);
 const earth=geology(data.earth,owned.includes('sword')||data.scene==='hearth'||Array.isArray(data.seen)&&data.seen.includes('hearth'));
 const water=waterworks(data.water,owned),witch=rigging(data.witch,owned);
 if(owned.includes('rope'))water.rubble=true;
 if(owned.includes('shroud')){witch.ties.add('reeds');witch.ring=true;}
 const veil=tailoring(data.veil,owned,witch.ring);
 if(owned.includes('crown'))veil.reached=veil.latch=true;
 retainOldPassage(data,owned,veil,p=>floor(SCENES.watchmere,p)&&!propAt(SCENES.watchmere,p)&&(p.x!==10||data.worn===true&&data.equipped==='shroud'));
 const court=audience(data.court,owned),root=roots(data.root,owned,court,witch);
 const latches=known(data.latches,owned.includes('bow')?['practice','main',...(secrets.found.has('bow')?['secretBow']:[])]:[]);
 // Older saves could omit the winch latch even though reaching the gate required it.
 const tookChute=data.bridgeFolded===true&&data.trails?.oreChute===true;
 if(latches.has('main')&&!tookChute)latches.add('practice');
 const oldPalace=owned.includes('rope')||data.scene==='witchCourt'||Array.isArray(data.seen)&&data.seen.includes('witchCourt');
 const archive=archiveState(data.archive,oldPalace,owned);
 const rig=rigState(data,owned.includes('bow'));
 if(!latches.has('main'))rig.freight=false;
 let scene=owned.length&&Object.hasOwn(SCENES,data.scene)?data.scene:START.scene;
 if(scene==='netiStore'&&!rig.compass)scene='netiHut';
 if((scene==='netiCave'||scene==='netiHut')&&!rig.docked)scene='cache';
 if(['gallery','serviceHall'].includes(scene)&&!owned.includes('bow'))scene='cache';
 if((scene==='lake'||scene==='hearth'||CAVES[scene])&&!owned.includes('bow'))scene='falls';
 if((scene==='hearth'||CAVES[scene])&&!water.spring)scene='lake';
 if(['refuge','ashmarket','stackroom','witchCourt','belfry','dispensary'].includes(scene)&&!water.rubble)scene='witch';
 if(archiveRooms.has(scene)&&!water.rubble)scene='witch';
 if(scene==='firstLeaf'&&(!archive.water||!archive.print))scene='archiveHall';
 if(scene==='witchCourt'&&archive.clasps!==3)scene='stackroom';
 if(scene==='belfry'&&!owned.includes('rope'))scene='witchCourt';
 if(['watchmere','dyeYard','loomhouse'].includes(scene)&&!witch.ring)scene='reedgate';
 if(scene==='hedgepath'&&!veil.latch)scene='hub';
 if(scene==='sunPorch'&&!owned.includes('crown'))scene='throneHall';
 if(scene==='heartwell'&&!root.crossed)scene='emberway';
 if(scene==='emberway'&&!witch.ties.has('rootspan'))scene='rootLift';
 if(scene==='rootLift'&&!root.cooled)scene='rootCellar';
 if(scene==='rootCellar'&&!root.altar)scene='nave';
 if(scene==='palaceGarden'||scene==='throneHall')court.inside=true;
 if(secretId(scene)&&!owned.includes(secretId(scene)))scene=START.scene;
 const map=SCENES[scene],spawn=map.spawn??defaultSpawn[scene];
 const savedPoint=scene===data.scene&&Number.isInteger(data.p?.x)&&Number.isInteger(data.p?.y)?data.p:null;
 const p=savedPoint&&floor(map,savedPoint)?{...savedPoint}:null;
 const cleared=clearedFoes(data.cleared),patrolDown=patrolDefeats(data.patrolDown,cleared),vitality=maxHealth({cleared});
 const trails=trailState(data.trails,latches.has('main')&&data.returned===true);
 const validDrop=(id,at)=>{
  const prop=propAt(SCENES[id],at);
  // A destroyed post is the same floor used by walking after resume. Keep an
  // earned pickup there; standing posts and other occupied cells still reject it.
  const ground=!prop||prop.kind==='grass'||prop.kind==='shoveBarrier'&&!activeProp({scene:id,trails},prop);
  return floor(SCENES[id],at)&&ground&&(id!=='switchyard'||batteryInReach(at,trails));
 };
 const s={scene,p:p??{...spawn},upgrades,secrets,patrolDown,face:validFace(data.face)?data.face:START.face,owned,equipped:owned.includes(data.equipped)?data.equipped:owned[0]??null,
  intro:owned.length?PROLOGUE.length:Math.max(0,Math.min(PROLOGUE.length,Number.isInteger(data.intro)?data.intro:0)),
  lanternOn:owned.includes('staff')&&data.lanternOn!==false,litLamps:restoreLamps(data.litLamps),
  latches,heard:known(data.heard,Object.keys(TRANSMISSIONS)),seen:known(data.seen,Object.keys(SCENES)),revealed:known(data.revealed,Object.keys(SCENES)),
  archive,returned:latches.has('main')&&data.returned===true,clock:0,revision:0,notice:0,message:'',messageUntil:0,doorUntil:-1,
  motion:null,turn:null,strides:0,walkEnded:-1,dashLeft:0,dashFace:null,buffer:null,dashReady:0,shotReady:0,attackReady:0,melee:null,finisher:null,recoveryUntil:0,flashUntil:0,castAt:-5,shotAt:-5,pickupAt:-8,events:[],
  water,earth,relief:reliefState(data.relief,witch,owned.includes('sword')),drying:dryingLine(data.drying),railMove:null,glide:null,slabTurnUntil:0,witch,tether:null,veil,court,root,rig,trails,thread:null,worn:owned.includes('shroud')&&data.equipped==='shroud'&&data.worn===true,purse:provisions(data.purse,cleared,validDrop,rig.freight?FREIGHT_PAY:0,archive.stair),hp:Number.isInteger(data.hp)&&data.hp>0?Math.min(data.hp,vitality):vitality,cleared,immuneUntil:0,checkpoint:{...spawn}};
 // Older saves retain their equipped tool. Put the last other acquired treasure in the return slot.
 secretEntry(s,scene===data.scene?data.checkpoint:undefined);
 s.previous=owned.includes(data.previous)&&data.previous!==s.equipped?data.previous:owned.findLast(id=>id!==s.equipped)??null;
 s.pending=null;s.pinAt=null;s.bridgeAt=null;s.cart=null;s.cartRest=null;s.leap=null;s.inFlight=null;s.slingFace=s.face;
 s.guardianHp=scene==='lake'&&Number.isInteger(data.guardianHp)&&data.guardianHp>0&&data.guardianHp<=SLUICE_HP?data.guardianHp:null;
 s.wardenHp=scene==='watchmere'&&Number.isInteger(data.wardenHp)&&data.wardenHp>0&&data.wardenHp<=WARDEN_HP?data.wardenHp:null;
 s.roads=known(data.roads,CONNECTIONS.map(([a,b])=>roadKey(a,b)));
 if(!Array.isArray(data.roads)){
  // These were the only inter-region entrances on the original linear route.
  for(const [seen,a,b] of [['hub','witch','hub'],['works','hub','works'],['entry','works','dig']])if(s.seen.has(seen))s.roads.add(roadKey(a,b));
 }
 if(savedPoint&&!p&&map.solidCells?.some(([x,y])=>same(savedPoint,{x,y}))){
  // Only search through the changed footprint. Keep a resumed player on the
  // nearest legal paving without crossing a lock or moving to another region.
  const queue=[savedPoint],seen=new Set();
  for(let i=0;i<queue.length;i++){
   const cell=queue[i];
   if(!blocked(s,cell)&&!doorAt(map,cell)){s.p={...cell};break;}
   if(!map.solidCells.some(([x,y])=>same(cell,{x,y})))continue;
   for(const d of [[0,1],[-1,0],[1,0],[0,-1]]){
    const q=shift(cell,...d),key=q.x+','+q.y;
    if(!seen.has(key)){seen.add(key);queue.push(q);}
   }
  }
 }
 if(p&&blocked(s,s.p)&&([...SEAMSTRESSES,'roadSign','grass','shoveBarrier','passStone','passRoller','insulator','breadCart','breadWrap','coinChest','clothDrum','dyeScreen','dyeVat','selvageClamp','shearsBench','loomPedal','leafSocket'].includes(propAt(map,p)?.kind)||scene==='rootLift'&&propAt(map,p)?.kind==='rootStump'||scene==='secretCrown'&&propAt(map,p)?.kind==='secretSocket'||screenSolid(s,p)||aidSolid(s,p)||prismSolid(s,p))){
  const clear=Object.values(DIRECTIONS).map(dir=>shift(p,...dir)).find(q=>!blocked(s,q)&&!doorAt(map,q));
  if(clear)s.p=clear;
 }
 if(blocked(s,s.p)||s.scene==='entry'&&s.p.y<6&&!s.latches.has('main'))s.p={...spawn};
 const cp=data.checkpoint;
 if(scene===data.scene&&Number.isInteger(cp?.x)&&Number.isInteger(cp?.y)&&!blocked(s,cp)&&!doorAt(map,cp))s.checkpoint={x:cp.x,y:cp.y};
 else if(scene==='falls'&&s.p.x<=11)s.checkpoint={x:2,y:6};
 else if(scene==='ashmarket'&&s.p.x>=19)s.checkpoint={x:21,y:6};
 else if(scene==='belfry'&&s.p.y<=6)s.checkpoint={x:12,y:4};
 s.seams=finishedSeams(data.seams,veil.stitches);s.thread=restoreThread(data.thread,s);resetArchive(s);resetCourt(s);prepareWatch(s);rootEntry(s);enterUros(s,data.battleHp);populateField(s);if(scene===data.scene)restoreSupport(s,data.supportSpent);s.seen.add(scene);return s;
}
export function nextIntro(s,skip=false){
 if(s.intro>=PROLOGUE.length)return;
 s.intro=skip?PROLOGUE.length:s.intro+1;s.revision++;
 if(s.intro===PROLOGUE.length)cue(s,'겨우살이　“버터… 여기야. 무너진 입구 옆으로 와 줄래?”',5);
}
function finishHandoff(s){
 if(s.clock-s.pickupAt>=2)return;
 const gift=s.events.findLast(e=>e.type==='acquire');
 if(gift)gift.stowed=true;
}
function releaseTool(s){
 cancelRopeLoot(s);
 cancelMeleeFollow(s);
 finishHandoff(s);
 s.tether=null;s.buffer=null;s.turn=null;s.focus=false;if(s.melee?.weapon==='sword')s.melee=null;breakShroud(s);
}
export function equip(s,id){
 if(!has(s,id))return false;
 if(s.equipped===id)return true;
 releaseTool(s);
 s.previous=s.equipped;
 s.equipped=id;s.revision++;return true;
}
export function previousTreasure(s){return s.previous?equip(s,s.previous):false;}
export function cycle(s){if(s.owned.length)equip(s,s.owned[(s.owned.indexOf(s.equipped)+1)%s.owned.length]);}
function receive(s,id){
 if(has(s,id))return;
 const source=nearby(s);
 const from=source?{x:source.x,y:source.y,face:towards(s.p.x-source.x,s.p.y-source.y)}:null;
 s.owned.push(id);equip(s,id);s.pickupAt=s.clock;
 event(s,'roadMemory',{delay:1.65,life:4.45});event(s,'acquire',{id,from,side:source&&source.x>s.p.x?-1:1});cue(s,{staff:'겨우살이　“이건 마카샤의 지팡이야. 그… 우로스는 내가 꺼내 버렸어. 나머지 다섯 보물도 모아야 해. 버터, 도와줄래?”',bow:'버터가 나무 고무줄총을 집어 들었다. 초대 인간이 엘드르에게 장난치려고 만든 낯선 자의 활이다.',sword:'이프리트　“하핫! 이 몸의 검을 빌려주지! 우로스한테… 한 방 제대로 보여 주라고!”',rope:'벨리타　“무사했구나, 버터여. 이 밧줄은 그대에게 맡기마. 돌아오는 길에도 놓지 말거라.”',shroud:'베루　“하하! 이제야 한 벌 됐네! 버터, 이건 빌려주는 거야. 꼭 돌려줘야 한다?”',crown:s.court.met?'에르핀　“어? 버터였어?! 아까 케이크 배달 왔냐고 한 게 너였구나! 자, 내 왕관! 잘 부탁해!”':'에르핀　“버터! 이제 얼굴이 제대로 보이잖아! 이 왕관, 네가 좀 맡아 줘. 꼭 잘 써야 해!”'}[id],id==='staff'||id==='crown'||id==='bow'?6.6:4.4);
}
function pushStoreroomDoor(s){
 if(s.rig.compass)return;
 s.rig.compass=true;s.revision++;event(s,'storeDoorPush',{life:.65});
 cue(s,'잠금쇠는 이미 풀려 있다. 버터가 어깨로 밀자 나무문이 스르륵 열린다.');
}
export function gateOpen(s,at=s.clock){
 const gate=SCENES[s.scene].gate;
 if(!gate)return false;
 if(s.latches.has(gate.id))return true;
 if(!SCENES[s.scene].secret&&s.rig.open&&!returnLineTaut(s))return false;
 return (!s.motion&&same(s.p,gate.plate))||at<=s.doorUntil;
}
export function exitLocked(s,door){
 if(door.secret&&!s.secrets.found.has(door.secret))return true;
 if(door.sentry&&!sentryGateOpen(s))return true;
 if(door.archive&&!archiveOpen(s,door.archive))return true;
 if(door.aid&&!clinicStairOpen(s))return true;
 if(door.yard&&s.trails.contacts!==3)return true;
 if(door.freight&&freightLift(s)<1||door.rig&&!s.rig[door.rig])return true;
 if(door.rig==='docked'&&excavationDrive(s).lift<1)return true;
 if(door.rig==='compass'&&compassOpening(s)<1)return true;
 if(door.trace&&!s.rig.open)return true;
 if(door.root==='retreat'&&retreatOpening(s)<1)return true;
 return !!((door.needs&&!has(s,door.needs))||(door.latch&&!s.latches.has(door.latch))||(door.water&&sluiceLift(s,door.water)<1)||(door.witch&&!s.witch[door.witch])||(door.veil&&!s.veil[door.veil])||(door.court&&!s.court[door.court])||(door.root&&!s.root[door.root])||(door.trail&&!s.trails[door.trail])||(door.bridge&&!s.witch.ties.has(door.bridge)));
}
function worldBlocked(s,p,arrival,jumping,airborne){
 const map=SCENES[s.scene],prop=propAt(map,p);if(!floor(map,p)||prop&&prop.kind!=='grass'&&activeProp(s,prop)||cragSolid(s,p)||archiveSolid(s,p)||looseGround(s,p)||screenSolid(s,p)||aidSolid(s,p)||yardSolid(s,p)||trailSolid(s,p,jumping,airborne)||mineBlocked(s,p,jumping,airborne)||waterSolid(s,p,jumping,airborne)||witchSolid(s,p)||wardAt(s,p)||rootsSolid(s,p,jumping,airborne)||forkSolid(s,p)||prismSolid(s,p)||secretSolid(s,p,jumping))return true;
 if(map.gate&&same(map.gate.p,p)&&!gateOpen(s,arrival))return true;
 const door=doorAt(map,p);return !!door&&exitLocked(s,door);
}
export function blocked(s,p,arrival=s.clock,jumping=false){return worldBlocked(s,p,arrival,jumping,s.leap);}
// Use the same walls, props and locks. Only the authored gaps that already
// admit an airborne crossing stop being cover; this never changes walking
// support or invents a leap/position in the live state.
export function projectileBlocked(s,p){return worldBlocked(s,p,s.clock,true,true);}
function populateField(s){
 const map=SCENES[s.scene];enterField(s,p=>{
  // Keep the authored arrivals visibly clear of uncut plants. Walking and
  // pursuit may subsequently part them without moving an old saved patrol.
  const prop=propAt(map,p);return blocked(s,p)||!!doorAt(map,p)||prop?.kind==='grass'&&activeProp(s,prop);
 });
}
function enter(s,door){
 interruptFinisher(s);
 const first=!s.seen.has(door.to);
 const origin=SCENES[s.scene].region,destination=SCENES[door.to].region;
 const back=SCENES[door.to].exits.find(e=>e.to===s.scene&&same(alongPassage(e,-1),door.arrive));
 if(!travelTrail(s,s.scene,door.to)&&origin!==destination)s.roads.add(roadKey(origin,destination));
 s.scene=door.to;s.p={...door.arrive};s.seen.add(s.scene);s.revision++;
 if(validFace(door.arriveFace))s.face=door.arriveFace;
 else if(back)s.face=({up:'down',right:'left',down:'up',left:'right'})[back.face];
 s.doorUntil=first&&door.to==='entry'?s.clock+DOOR_SECONDS:-1;s.flashUntil=0;s.events=[];s.dashLeft=0;s.buffer=null;
 s.sceneChanged=true;s.glide=null;s.turn=null;s.walkEnded=-1;s.tether=null;s.cart=null;s.cartRest=null;s.pending=null;s.leap=null;s.pinAt=null;s.bridgeAt=null;s.inFlight=null;s.shotAt=-5;s.melee=null;s.lastMelee=null;
 s.thread=null;resetArchive(s);resetCourt(s);prepareWatch(s);rootEntry(s);enterUros(s);secretEntry(s);
 if(aidSolid(s,s.p)){
  const arrivalMap=SCENES[s.scene],clear=Object.values(DIRECTIONS).map(dir=>shift(s.p,...dir)).find(p=>!blocked(s,p)&&!doorAt(arrivalMap,p));
  if(clear)s.p=clear;
 }
 s.checkpoint={...s.p};renewPatrol(s,s.scene);populateField(s);
 if(s.scene==='palaceGarden')s.court.inside=true;
 if(door.finish&&!s.returned){
  s.returned=true;event(s,'roadMemory',{life:3});cue(s,'서쪽 작업구로 나왔다. 수레바퀴 자국 너머로 대폭포가 보인다. 흰 턱을 향해 돌진하면 건널 수 있다.',5);return;
 }
 if(first&&secretId(s.scene)){cue(s,secretLead(s)[1],4.2);return;}
 const region=SCENES[s.scene].region;
 if(first&&isDark(s.scene)&&!s.lanternOn){cue(s,'등불 너머는 어둡다. 지팡이의 불을 켜면 주변을 밝힐 수 있다.',4);return;}
 if(first&&s.scene==='netiHut'){cue(s,'엘드르와 초대 인간이 함께 지내던 집이다. 버터가 까치발을 들어야 식탁 위가 보인다.',5.5);return;}
 if(first&&s.scene==='archiveHall'){cue(s,'겨우살이　“저 안에… 내가 펼친 책이 있어. 아직도 타고 있네.”',4.4);return;}
 if(first&&s.scene==='firstLeaf'){cue(s,'겨우살이　“저 책이야. 그… 손을 뗐는데도 혼자 책장을 넘겼어.”',4);return;}
 if(first&&s.scene==='southwall'){cue(s,'라쿤아치가 뒷발로 흙을 긁는다. 돌다리 옆 널다리 말뚝에 금이 가 있다.',4.2);return;}
 if(TRANSMISSIONS[region]&&!s.heard.has(region)&&!SCENES[s.scene].trail){
  s.heard.add(region);cue(s,'겨우살이　“'+TRANSMISSIONS[region]+'”',5.6);
 }else{cue(s,SCENES[s.scene].name,1.7);}
}
function lockedText(s,p){
 const seal=propAt(SCENES[s.scene],p);if(seal?.kind==='secretSeal'&&!s.secrets.found.has(seal.secret))return '벽의 갈라진 틈에 보물의 문양이 새겨져 있다. 같은 모양의 도구를 대 보자.';
 if(secretSolid(s,p))return secretLead(s)?.[1];
 const door=doorAt(SCENES[s.scene],p);
 if(propAt(SCENES[s.scene],p)?.kind==='passRoller'&&!s.trails.roller)return '비탈 돌판 밑에 칼을 받칠 홈이 있다. 남쪽 좁은 길로 돌아갈 수도 있다.';
 if(door?.archive==='sealed')return '문에 붉은 종이끈이 걸렸다. 문틈 너머에서 두꺼운 책장이 넘어간다.';
 if(door?.archive==='ready')return s.archive.water?'수반에 물이 찼다. 동쪽 벽의 마른 천이 아직 감겨 있다.':s.archive.print?'방화포가 펼쳐졌다. 서쪽 관에는 아직 물소리가 없다.':'문 위에서 파란 관과 감긴 천이 만난다. 각각 옆 회랑으로 이어진다.';
 if(door?.archive==='stair')return '계단이 천장 쪽에 접혀 있다. 위층에 놋쇠 고리가 보인다.';
 if(door?.archive==='water')return '나무쐐기에 눌린 관문이다. 건너쪽 빗물통과 한 줄로 이어져 있다.';
 if(looseGround(s,p))return onSlab(s)?'돌판이 모래 위에 떠 있다. 바라본 쪽으로 활의 힘을 실어 보자.':'모래가 깊다. 납작한 돌이나 눌린 발자국은 발을 받쳐 준다.';
 if(door?.trail==='oreChute')return '광석을 쏟던 통로다. 금이 간 널빤지가 가로막고 있다.';
 if(s.scene==='southwall'&&orchardBoards(p))return s.trails.orchardSpan?null:'개울 서쪽 둑에 금 간 말뚝이 널다리를 붙잡고 있다. 위쪽 돌다리로도 건널 수 있다.';
 if(door?.trail==='breach'&&!has(s,'sword'))return '굴 문턱에 이프리트의 검이 들어맞을 만한 홈이 파여 있다.';
 if(door?.trail==='breach'&&!s.trails.breach)return '고개 쪽에서 느슨한 돌이 굴을 막고 있다. 정령산 기슭에서 밀면 움직일 것 같다.';
 if(s.scene==='gallery'&&door?.latch==='practice')return '계단 앞 발판이 접혀 있다. 매달린 쇠줄이 정비교 손잡이까지 이어진다.';
 if(door?.aid)return s.scene==='dispensary'?'이쪽에서 계단 빗장을 들어 올릴 수 있다.':'계단 빗장이 약방 안쪽에 걸려 있다. 작은 약병 그림이 등잔에 매달렸다.';
 if(door?.yard||yardSolid(s,p))return '철교 아래로 물이 흐른다. 검수반에서 이쪽으로 전선 두 가닥이 뻗어 있다.';
 if(door?.rig==='docked')return '갱도 빗장에서 나온 쇠줄이 하역장 저울에 걸려 있다.';
 if(door?.sentry)return '정비반의 경보등이 붉다. 셔터 옆 전선이 드론의 충전대까지 이어진다.';
 if(door?.freight)return s.rig.freight?'저울의 추가 내려가며 승강기의 철창을 끌어올리고 있다.':'승강기 옆 저울이 비어 있다. 지하 분기장에서 광석을 실어 오면 추가 내려간다.';
 if(s.scene==='emberway'&&rootGap(p))return '뜨거운 틈 가장자리만 하얗게 말랐다. 맞은편 흰 턱까지는 활로 닿을 거리다.';
 if(door?.trail==='wicket')return '샛문 위를 가로지른 쇠줄이 화물 수로의 북쪽 둑으로 이어져 있다.';
 if(trailSolid(s,p))return s.scene==='fenroad'?'안개 속에서 등이 푸르게 반짝인다. 물살 아래 디딜 것이 있는 모양이다.':'수로의 철판 석 장이 빠졌다. 맞은편에 황동 턱이 남았다.';
 if(door?.root==='altar')return '제단의 여섯 문양 아래에 계단이 비친다.';
 if(door?.root==='retreat')return s.scene==='nave'?'빗장이 안쪽에서 걸려 있다. 사슬은 지하의 뿌리길까지 이어진다.':s.root.retreat?'사슬이 당겨지며 빗장이 올라가는 중이다.':'사슬이 북쪽 계단의 빗장을 붙들고 있다. 아래쪽 고리에 잘린 줄이 남았다.';
 if(door?.root==='ending')return '붉은 실 너머에 햇빛 한 줄기가 남아 있다.';
 if(door?.court==='glass'||door?.court==='procession')return '문 옆 유리잎이 어둡다. 바닥의 가는 황동 줄이 들어온 쪽으로 이어진다.';
 if(door?.needs==='crown')return '채광 회랑의 문손잡이에 작은 금관 무늬가 있다. 왕좌 쪽에서 유리가 흔들린다.';
 if(door?.witch==='ring')return '나무문에서 가는 실이 늘어져 옆에 매달린 작은 종에 닿는다.';
 if(door?.veil==='latch')return s.scene==='hub'?'젖은 나무문 너머로 갈대 냄새가 난다. 빗장은 방죽 쪽에 걸렸다.':'물문은 오른쪽 빗장에 걸렸다.';
 if(wardAt(s,p))return wardenPending(s)?'호바깅의 매듭이 천막을 붙들고 있다. 서쪽 둔덕에서 도약할 곳이 빛난다.':'눈동자들이 일제히 버터를 본다. 바닥에 흰 천 자락만 한 그림자가 남았다.';
 if(door?.water==='spring')return '안개 속으로 낮은 바위턱이 이어진다. 가까이서 길을 살펴볼 수 있다. 건너편 선착장에는 나이아가 있다.';
 if(SLUICES[s.scene]&&same(p,SLUICES[s.scene].groove[s.water[s.scene]]))return weightHint(s);
 if(door?.water==='lake'||s.scene==='lake'&&same(p,SLUICES.lake.gate))return '수문 아래 물살이 거세다. 쇠줄이 호숫가 돌추까지 이어져 있다.';
 if(door?.water==='hearth'||s.scene==='hearth'&&same(p,SLUICES.hearth.gate))return '물막이가 내려와 있다. 위쪽 돌추 곁에 받침이 보인다.';
 if(s.scene==='falls'&&fordGap(p))return has(s,'bow')?'맞은편 흰 돌을 바라보고 활로 질주하자.':'물살이 세다. 건너편 흰 돌까지 한달음에 가야 한다.';
 if(door?.trace)return '셔터가 케이블에 매달려 있다. 쇠줄은 서쪽 권양기에 감겨 있다.';
 if(door?.needs==='staff')return '겨우살이가 입구에서 지팡이를 건네려 한다.';
 if(door?.needs==='rope')return '종각 아래 판자가 흔들린다. 벨리타가 붉은 줄을 감고 있다.';
 if(witchSolid(s,p)){
  if(s.scene==='stackroom')return shelfBlockedText(s,p);
  return has(s,'rope')?'발판이 둑에서 떨어져 흔들린다. 움직이는 끝 고리에 밧줄을 걸어 보자.':'판자가 흔들려 가로지를 수 없다. 끝에 밧줄을 걸 고리가 달렸다.';
 }
 if(door?.needs==='bow')return '틈 너머에 황동못이 박힌 발판이 있다. 오두막 창고의 활이라면 닿을 듯하다.';
 if(door?.latch==='main')return '안쪽에서 빗장을 걸었다. 오른편 발굴구로 들어가 보자.';
 if(SCENES[s.scene].gate&&same(SCENES[s.scene].gate.p,p))return s.rig.open&&!returnLineTaut(s)?'쇠줄이 느슨하다. 정비교 손잡이와 배출구의 돌추가 같은 줄에 걸려 있다.':'철문이 닫혔다. 발판에 다시 올라서면 열린다.';
}
const yieldsToImpact=o=>o?.kind==='shoveBarrier'||o?.kind==='passStone'||o?.kind==='secretSeal'&&o.secret==='bow';
// The same loose objects give way to a shoulder, dash or a real staff contact.
// Heavy rubble, weights and the sword's other mechanisms stay separate.
function strikeLooseObstacle(s,object,cause,face){
 if(object?.kind==='secretSeal')return cause==='dash'&&discoverSecret(s,object.secret,object,cue);
 if(object?.kind==='passStone'){
  if(!openScree(s,cause))return false;
  cue(s,cause==='staff'?'지팡이가 흰 금을 때리자 갈라진 돌이 양쪽으로 굴러갔다.':'버터가 어깨를 대자 갈라진 돌이 양쪽으로 굴러갔다.');return true;
 }
 if(object?.kind==='shoveBarrier'&&breakBarrier(s,object,cause,face)){
  cue(s,barriers[s.scene].opened);return true;
 }
 return false;
}
function startStep(s,face,dash=false,dismount=false){
 if(s.finisher||s.intro<PROLOGUE.length||s.clock<s.recoveryUntil||s.motion||!validFace(face))return false;
 if(s.melee?.weapon==='sword'&&!s.melee.hit)return false;
 if(ridingShelf(s))return false;
 if(s.glide){if(s.face!==face){s.face=face;s.revision++;}return false;}
 if(!dismount&&!dash&&onSlab(s)){
  if(face!==s.face){s.face=face;s.slabTurnUntil=s.clock+.23;s.revision++;return false;}
  if(s.clock<s.slabTurnUntil)return false;
 }
 if(turnFacet(s,face))return false;
 const map=SCENES[s.scene],next=shift(s.p,...DIRECTIONS[face]),duration=dash?DASH_STEP:WALK_SECONDS*cloakPace(s);
 if(s.face!==face){s.face=face;s.revision++;}
 // On open ground a player can cross a road mouth sideways, then turn out.
 // Take the last half-step to the edge without entering the scenery beyond it.
 const standing=doorAt(map,s.p)??roadVergeAt(map,s.p);
 if(standing&&standing.face===face&&!exitLocked(s,standing)){
  s.motion={from:{...s.p},to:shift(s.p,...DIRECTIONS[face],.5),face,dash,start:s.clock,duration:duration/2,exit:standing};return true;
 }
 if(warpSnag(s,s.p,next)){
  const msg='실이 팽팽해졌다. 같은 줄을 따라 걸어 금빛 바늘귀를 찾아보자.';
  if(s.message!==msg||s.clock>s.messageUntil){cue(s,msg,2);event(s,'snag',{at:{...s.p}});}
  s.dashLeft=0;return false;
 }
 if(s.scene==='reedgate'&&!s.witch.ring&&onReedBellCord(s,map)&&(face==='up'||doorAt(map,next)?.witch==='ring'))ringReedBell(s,cue);
 if(map.gate&&same(s.p,map.gate.plate))s.doorUntil=s.clock+(map.gate.seconds??DOOR_SECONDS);
 if(blocked(s,next,s.clock+duration,dash)){
  const obstacle=propAt(map,next);
  if(yieldsToImpact(obstacle)&&activeProp(s,obstacle)){
   // Lean into the near face. The saved position stays on the last legal tile.
   const reach=dash ? .48 : .35;
   const approach=dash ? .078 : (obstacle.kind==='passStone' ? .28 : .18);
   s.motion={from:{...s.p},to:shift(s.p,...DIRECTIONS[face],reach),face,dash,start:s.clock,duration:approach,impact:obstacle};
   s.dashLeft=0;return true;
  }
  if(!dash&&doorAt(map,next)?.rig==='compass'){pushStoreroomDoor(s);return false;}
  const msg=lockedText(s,next);
  if(msg&&(s.message!==msg||s.clock>s.messageUntil+.65)){
   cue(s,msg);
   if(!dash&&facesCrossing(s))event(s,'bankBlocked',{at:{...s.p},notice:s.notice,life:s.messageUntil-s.clock});
   if(map.gate&&same(next,map.gate.p)&&s.scene==='entry'&&!s.rig.open)event(s,'rigTug',{life:2.3});
  }
  s.dashLeft=0;return false;
 }
 const door=doorAt(map,next);
 if(door&&!door.road&&!door.groundEntry&&door.face!==face){s.dashLeft=0;return false;}
 if(!dash&&walkBodyInWay(s,s.p,next,duration))return false;
 s.motion={from:{...s.p},to:next,face,dash,start:s.clock,duration};return true;
}
export function walk(s,face){return startStep(s,face);}
export function pressDirection(s,face,source){
 if(!validFace(face)||s.intro<PROLOGUE.length)return false;
 if(s.buffer?.inspect&&face!==s.buffer.face)forgetContext(s);
 if(s.melee?.weapon==='sword'&&!s.melee.hit){s.turn={face,source};return true;}
 if(onSlab(s)&&!s.glide&&s.face===face)s.slabTurnUntil=0;
 if(!s.motion&&!s.finisher)return walk(s,face);
 // A deliberate tap can end before the current 150 ms step lands. Keep one
 // turn, always the latest, through a walk or finisher recovery without
 // turning an OS key repeat into more steps. The attack keeps its own facing.
 s.turn={face,source};return true;
}
export function gait(s){
 const m=s.motion;
 if(m?.impact)return {moving:false,phase:2*s.strides};
 const part=m?Math.max(0,Math.min(1,(s.clock-m.start)/m.duration)):0;
 return {moving:!!m||s.clock-s.walkEnded<.065,phase:2*(s.strides+part)};
}
export function position(s){
 const finishing=finisherPosition(s);if(finishing)return finishing;
 if(ridingShelf(s))return {x:s.p.x,y:ferryRow(s)};
 if(s.glide)return slabPosition(s);
 const m=s.motion;if(!m)return s.p;
 const u=Math.min(1,(s.clock-m.start)/m.duration),t=m.impact?(m.recoil?u*(2-u):u*u):u;
 return {x:m.from.x+(m.to.x-m.from.x)*t,y:m.from.y+(m.to.y-m.from.y)*t};
}
function finishStep(s){
 const m=s.motion,map=SCENES[s.scene];s.motion=null;
 if(m.impact){
  if(m.recoil){if(m.landingReturn)finishLanding(s,s.p);return;}
  const cause=m.dash?'dash':'shoulder';
  strikeLooseObstacle(s,m.impact,cause,m.face);
  s.motion={...m,from:m.to,to:m.from,dash:false,recoil:true,start:s.clock,duration:m.dash ? .11 : .14};
  return;
 }
 if(m.exit){enter(s,m.exit);return;}
 s.p=m.to;s.revision++;
 bendDash(s,m,(p,jumping)=>blocked(s,p,s.clock,jumping));
 if(s.scene==='reedgate'&&!s.witch.ring&&onReedBellCord(s,map))ringReedBell(s,cue);
 if(!m.dash){s.strides=(s.strides+1)%2;s.walkEnded=s.clock;}
 if(onSlab(s)&&s.earth[s.scene].trail.size===1)cue(s,'돌판 위에 섰다. 방향을 고르고 활로 질주하면 판이 함께 밀린다.',3.3);
 if(s.leap&&!blocked(s,s.p)){
  s.motion=m;
  if(settleDashLanding(s,s.p,p=>blocked(s,p)||!!doorAt(map,p)))return;
  s.motion=null;finishLanding(s,s.p);
 }
 pickGold(s,map,cue);checkTether(s,cue);trailYarn(s,cue);escapedGaze(s,cue);rootStep(s,cue);
 const gate=map.gate;
 if(gate&&same(s.p,gate.p)&&!s.latches.has(gate.id)){
  s.latches.add(gate.id);event(s,'latch',{at:gate.p});cue(s,gate.id==='main'?'문 안쪽 빗장이 풀렸다. 계단이 지상으로 이어진다.':gate.id==='secretBow'?'시간문이 안쪽 빗장에 걸렸다. 북쪽 받침대의 고무줄 문양이 빛난다.':'건넜다! 건너편 통로가 처음 본 철문 앞으로 이어진다.');
 }
 const door=doorAt(map,s.p);
 if(door&&(door.groundEntry||door.face===m.face)){enter(s,door);return;}
 const verge=roadVergeAt(map,s.p);
 if(verge&&verge.face===m.face&&!exitLocked(s,verge)){enter(s,verge);return;}
 if(!m.dash&&gate&&same(s.p,gate.plate)&&!s.latches.has(gate.id))event(s,'plate',{at:s.p});
}
function facesCrossing(s){
 const dir=DIRECTIONS[s.face];
 return secretJump(s,dir,DASH_TILES)||trailJump(s,dir,DASH_TILES)||canLeap(s,dir,DASH_TILES)||fordJump(s,dir,DASH_TILES)||rootJump(s,dir,DASH_TILES);
}
// Describe the same authored crossing used by X. Map planning uses a copy;
// cooldowns and moving actors do not turn a known route on and off.
export function bowCrossing(s,from,face){
 if(!has(s,'bow')||!DIRECTIONS[face])return null;
 const test={...s,p:{...from},face,leap:{...from},motion:null,glide:null};
 if(!facesCrossing(test)||blocked(s,from))return null;
 const [dx,dy]=DIRECTIONS[face];
 for(let i=1;i<=DASH_TILES;i++){
  const p=shift(from,dx,dy,i);
  if(blocked(test,p,s.clock,true)||doorAt(SCENES[s.scene],p))return null;
 }
 const to=shift(from,dx,dy,DASH_TILES);
 if(blocked(s,to))return null;
 return {from:{...from},to,face,tool:'bow'};
}
function dash(s){
 if(s.clock<s.dashReady)return false;
 if(facesCrossing(s))s.leap={...s.p};
 const ok=startStep(s,s.face,true);
 if(ok){
  s.dashBendUsed=false;
  s.dashAirborne=!!s.leap;
  s.dashReady=s.clock+dashRecovery(s);s.dashFace=s.face;s.dashLeft=s.motion.impact ? 0 : DASH_TILES-1;
  event(s,'dash',{at:{...s.p},face:s.face});
 }else{
  s.leap=null;s.dashLeft=0;
  if(s.scene==='gallery'&&gapAt(shift(s.p,...DIRECTIONS[s.face])))cue(s,'맞은편에 발 디딜 턱이 있는지 살펴보자.');
 }
 return ok;
}
function launchBow(s){
 const used=onSlab(s)?glideStone(s,cue):dash(s);
 if(used)cancelRopeLoot(s);
 return used;
}
export const DASH_INPUT_BUFFER=.12;
export function quickBowState(s){
 if(!has(s,'bow'))return {kind:'locked',label:'낯선 자의 활을 먼저 찾아야 한다.',remaining:0};
 if(s.intro<PROLOGUE.length)return {kind:'locked',label:'이야기가 끝나면 돌진할 수 있다.',remaining:0};
 if(s.thread)return {kind:'locked',label:'수선을 잠시 멈춘 뒤 돌진할 수 있다.',remaining:0};
 if(s.glide)return {kind:'active',label:'돌판이 움직이는 중',remaining:0};
 if(ridingShelf(s))return {kind:'locked',label:'움직이는 책장에서 내린 뒤 돌진할 수 있다.',remaining:0};
 if(s.motion?.exit)return {kind:'active',label:'다음 길로 이동 중',remaining:0};
 if(s.motion?.dash)return {kind:'active',label:'돌진 중',remaining:0};
 let readyAt=Math.max(s.dashReady,s.recoveryUntil);
 const staffWind=s.melee&&!s.melee.hit?s.melee.start+STAFF.wind:0;
 readyAt=Math.max(readyAt,staffWind);
 if(s.finisher){
  const end=s.finisher.start+finisherDuration(s.finisher);
  if(!Number.isFinite(end))return {kind:'active',label:'내려찍기 중',remaining:0};
  readyAt=Math.max(readyAt,end);
 }
 const remaining=Math.max(0,readyAt-s.clock);
 if(s.buffer?.dash)return {kind:'queued',label:'돌진 예약',remaining};
 if(remaining>1e-8)return {kind:'waiting',label:s.finisher?'내려찍기 회수 중':s.clock<s.recoveryUntil?'피격에서 회복 중':s.clock<staffWind?(s.melee?.weapon==='sword'?'검 내려찍기 준비':'지팡이 내려찍기 준비'):'돌진 준비 중',remaining,readyAt,queueable:remaining<=DASH_INPUT_BUFFER+1e-8};
 return {kind:s.motion?'step':'ready',label:onSlab(s)?'돌판 밀기':'총 돌진',remaining:0};
}
export function canQuickBow(s){return ['ready','step'].includes(quickBowState(s).kind);}
export function quickBow(s,{feedback=false}={}){
 forgetContext(s);
 const state=quickBowState(s),face=s.turn?.face??s.face;
 if(state.kind==='step'||state.kind==='waiting'&&state.queueable){
  s.buffer={dash:true,face,readyAt:state.readyAt??s.clock,expiresAt:(state.readyAt??s.clock)+WALK_SECONDS+.14};s.turn=null;return false;
 }
 if(state.kind!=='ready'){
  if(feedback&&state.kind!=='queued')cue(s,state.label,.8);
  return false;
 }
 finishHandoff(s);s.melee=null;s.tether=null;s.focus=false;breakShroud(s);s.buffer=null;
 if(s.face!==face){s.face=face;s.revision++;}s.turn=null;
 // A dedicated ability never changes the selected X treasure or its C history.
 const notice=s.notice,used=launchBow(s);
 if(!used&&feedback&&s.notice===notice)cue(s,'앞이 막혀 돌진할 수 없다.',.9);
 return used;
}
function equipAndUse(s,id){
 // Keep the requested direction when combining two ordinary actions. A later
 // turn remains walking input; use() already captures the action at landing.
 const turn=s.turn;equip(s,id);s.turn=turn;
 return use(s);
}
export function use(s){
 if(s.finisher)return false;
 if(s.intro<PROLOGUE.length||s.clock<s.recoveryUntil||!s.equipped)return false;
 finishHandoff(s);
 if(s.equipped==='staff'&&queueContext(s,nearby,'staff'))return false;
 forgetContext(s);
 if(s.equipped==='staff'){
  if(s.clock<s.castAt+.3)return false;
  s.castAt=s.clock;s.flashUntil=0;
  if(secretSealUse(s,'staff',SCENES[s.scene],cue)||lightSecretLamp(s,cue))return true;
  setLantern(s,!s.lanternOn);
  cue(s,s.lanternOn?'지팡이 등불 켜짐':'지팡이 등불 꺼짐',1.5);return true;
 }
 if(s.glide||ridingShelf(s))return false;
 if(layYarn(s,cue))return true;
 if(s.motion&&s.equipped!=='staff'){
  if(!s.motion.dash){
   // The turn before X aims this action. A later turn is still a walking input.
   s.buffer={item:s.equipped,face:s.turn?.face??s.face};s.turn=null;
  }
  return false;
 }
 if(s.equipped==='bow'){
  s.melee=null;
  // A gap's context action already waits for recovery. Keep the same single,
  // position-and-facing-checked request when the player uses X directly.
  if(!onSlab(s)&&s.clock<s.dashReady&&facesCrossing(s)){
   s.buffer={item:'bow',face:s.face,at:{...s.p},readyAt:s.dashReady};return false;
  }
  return launchBow(s);
 }
 if(s.equipped==='sword'&&s.clock<s.attackReady){
  const follow=requestMeleeFollow(s,'sword',s.face);
  if(follow){s.buffer=null;if(follow.targets)beginFollow(s,follow);}
  return !!follow;
 }
 if(s.clock<s.castAt+.3)return false;
 s.melee=null;
 if(s.equipped==='crown'){s.castAt=s.clock;return secretSealUse(s,'crown',SCENES[s.scene],cue)||steadyCrown(s,cue);}
 if(s.equipped==='shroud'){s.castAt=s.clock;return secretSealUse(s,'shroud',SCENES[s.scene],cue)||flipShroud(s,cue);}
 if(s.equipped==='rope'){
  s.castAt=s.clock;
  if(secretSealUse(s,'rope',SCENES[s.scene],cue)||pullRootStair(s,cue)||lowerArchiveStair(s,cue)||forkUse(s,SCENES[s.scene],cue)){cancelRopeLoot(s);return true;}
  return useRopeLoot(s,p=>blocked(s,p),cue)||ropeUse(s,cue);
 }
 if(s.equipped==='sword'){
  s.castAt=s.clock;startMelee(s,'sword',s.face);return true;
 }
 return false;
}
const woodenTargets=new Set(['phialCrate','sickCot','herbPress','clothDrum','roadSign','orchardPost','fruitCrate','hutTable','hutBed','bowShelf','coinChest','relicCrate','relicRack','fordSign','falls','breadCart','breadDisplay','pastryTable','bakeryTill','bakeryRack','teaChair','teaStand','cot','lampNote','hinge','reedBoat','dyeScreen','dyeVat','rootStump','choirBench','ferryLamp']);
const metalTargets=new Set(['still','wardBasin','yardCabinet','cableSpool','insulator','hoist','lever','drum','bridgeWinch','freightBrake','railCrate','workTicket','millCup','sluiceBolt','rootWinch','ferryRing','retreatRing']);
const stoneTargets=new Set(['rubble','passStone','passRoller','trailCairn','foot','passCrag','passSpur','passVein','bakeOven','altar','rootGrip']);
function staffSurface(s,contact,face,obj){
 if(!contact)return false;
 if(!obj||!activeProp(s,obj))return false;
 if(!woodenTargets.has(obj.kind)&&!metalTargets.has(obj.kind)&&!stoneTargets.has(obj.kind))return false;
 const surface=strikeSurface(s,contact.cell,obj,true);
 // The prop's painted body is above its floor footprint. Keep the brief
 // response on that body as Butter keeps walking into the near face.
 event(s,'staffSurface',{at:{x:contact.at.x,y:contact.cell.y},cell:contact.cell,face,surface,height:.38,life:.23});return true;
}
function strikeSurface(s,p,o,barrier){
 if(o?.kind==='dyeScreen')return 'cloth';
 if(woodenTargets.has(o?.kind))return 'wood';
 if(metalTargets.has(o?.kind)||secretPrismSolid(s,p)||barrier&&SCENES[s.scene].region==='dig')return 'metal';
 const wetGap=s.scene==='falls'&&fordGap(p)||s.scene==='freightCut'&&freightGap(p)||s.scene==='fenroad'&&lostWalk(p)&&!s.trails.lantern;
 if(wetGap)return 'water';
 if(!barrier)return 'earth';
 if(!o&&!floor(SCENES[s.scene],p)){
  if(['falls','lake','fenroad','reedgate','watchmere','dyeYard'].includes(s.scene))return 'water';
  const width=streamWidth[s.scene];
  if(width&&streamDistance(s.scene,p.x,p.y)<=width/64)return 'water';
 }
 return 'stone';
}
export function shoot(s){
 forgetContext(s);
 if(s.intro<PROLOGUE.length||s.clock<s.recoveryUntil||s.clock<s.shotReady||s.clock<s.attackReady)return false;
 cancelRopeLoot(s);
 finishHandoff(s);
 s.shotReady=s.clock+SLING_RECOVERY;s.attackReady=s.shotReady;s.melee=null;s.shotAt=s.clock;s.focus=false;breakShroud(s);layYarn(s,cue);
 const face=s.turn?.face??s.face;s.slingFace=face;
 const from={...position(s)},map=SCENES[s.scene],[dx,dy]=DIRECTIONS[face];
 const cell={x:Math.round(from.x),y:Math.round(from.y)};let to=shift(from,dx,dy,5),hit=null;
 let surface=strikeSurface(s,shift(cell,dx,dy,5),null,false);
 for(let n=1;n<=5;n++){
  const p=shift(cell,dx,dy,n);
  const obj=propAt(map,p);
  if(s.scene==='rainStacks'&&same(FERRY.bell,p)){hit='shelfBell';to=p;surface='metal';break;}
  if(prismSolid(s,p)||secretPrismSolid(s,p)||forkSolid(s,p)){
   to=shift(from,dx,dy,Math.max(0,(p.x-from.x)*dx+(p.y-from.y)*dy-.38));surface='metal';break;
  }
  if(!floor(map,p)||obj&&activeProp(s,obj)&&obj.kind!=='grass'||doorAt(map,p)||s.scene!=='falls'&&waterSolid(s,p)||map.gate&&same(map.gate.p,p)&&!gateOpen(s)){
   const length=Math.min(5,(p.x-from.x)*dx+(p.y-from.y)*dy-.45);to=shift(from,dx,dy,length);surface=strikeSurface(s,p,obj,true);break;
  }
  hit=target(s,p);if(hit){to=p;surface='metal';break;}
 }
 const flight=Math.max(.045,Math.hypot(to.x-from.x,to.y-from.y)*.038);
 const shot={type:'shot',t:s.clock,from,to,face,flight,surface};s.inFlight=shot;s.events.push(shot);
 if(hit==='shelfBell')shot.shelfBell=true;
 else if(hit)s.pending={at:s.clock+flight,key:hit,shot};
 if(s.foes.length)s.pellet=shot;if(s.uros?.hp)s.bossPellet=shot;return true;
}
export function attack(s){
 forgetContext(s);
 if(!has(s,'staff')||s.intro<PROLOGUE.length||s.clock<s.recoveryUntil||s.glide||s.motion?.dash)return false;
 if(s.clock<s.attackReady){
  const follow=requestMeleeFollow(s,'staff',s.turn?.face??s.face);
  if(follow){s.buffer=null;if(follow.targets)beginFollow(s,follow);}
  return !!follow;
 }
 const ambush=shroudAmbushTargets(s);
 finishHandoff(s);s.buffer=null;s.focus=false;breakShroud(s);layYarn(s,cue);
 const face=s.turn?.face??s.face;
 startMelee(s,'staff',face);
 if(ambush)s.melee.ambush=ambush;
 return true;
}
function startMelee(s,weapon,face,linkTargets=null){
 // A new two-hand swing releases an optional loot pull at its real position.
 cancelRopeLoot(s);
 // A grounded bow hit can precede Z/X without a weapon swap or a shorter
 // enemy hurt clock. Only its actually struck ordinary targets qualify.
 if(!linkTargets&&s.lastMelee?.weapon==='bow')linkTargets=requestMeleeFollow(s,weapon,face)?.targets??null;
 const sequence=beginMeleeSequence(s,weapon,!!linkTargets);
 s.attackReady=s.clock+STAFF.recovery;s.melee={weapon,face,start:s.clock,hit:false,contacts:new Set(),bossContact:false,sequence,...(linkTargets?{linkTargets}:{})};
 event(s,weapon==='sword'?'swordWind':'staffWind',{at:{...position(s)},face,life:STAFF.duration});
}
function beginFollow(s,follow){
 const continued=s.lastMelee?.weapon==='staff'||s.lastMelee?.weapon==='sword';
 finishHandoff(s);s.buffer=null;s.focus=false;breakShroud(s);layYarn(s,cue);
 if(follow.weapon==='sword')s.castAt=s.clock;
 startMelee(s,follow.weapon,follow.face,follow.targets);
 s.melee.continued=continued;
 if(follow.next)s.lastMelee.follow=follow.next;
}
function swordContact(s,face){
 const at=shift(s.p,...DIRECTIONS[face]);event(s,'swing',{at,face,wide:refined(s,'sword'),life:STAFF.duration});
 if(secretSealUse(s,'sword',SCENES[s.scene],cue)||pushSecretBlock(s,face,SCENES[s.scene],cue)||pushSecretPrism(s,face,cue))return;
 if(refined(s,'sword')){
  swordCleave(s,position(s),face,p=>blocked(s,p)||!!doorAt(SCENES[s.scene],p));
  const [dx,dy]=DIRECTIONS[face];for(const side of [-1,1]){
   const target=shift(at,dy*side,-dx*side);
   if(staffReach(position(s),target,face,p=>blocked(s,p),1.18))cutGrass(s,SCENES[s.scene],cue,target);
  }
 }
 if(rollCrag(s,cue))return;
 if(breakBarrier(s,at,'sword',face)){cue(s,barriers[s.scene].opened);return;}
 if(s.scene==='highpass'&&same(at,SCREE)&&openScree(s,'sword')){cue(s,'검으로 돌허리를 밀었다. 흰 금을 따라 바위가 갈라지며 옛 발자국이 드러난다.');return;}
 if(!cutArchive(s,at,cue)&&!strikeArchive(s,position(s),face,p=>blocked(s,p),'sword')&&!pushPrism(s,cue)&&!pushStone(s,cue)&&!tipShelf(s,cue)&&!leverRoot(s,cue)&&!cutGrass(s,SCENES[s.scene],cue)&&!strikeUros(s,2,at,cue)&&!refined(s,'sword'))swordStrike(s,at);
}
function advanceStaff(s){
 const swing=s.melee;if(!swing)return;
 if(s.motion?.dash){s.melee=null;return;}
 if(swing.weapon==='sword'){
  if(!swing.hit&&s.clock+1e-8>=swing.start+STAFF.wind){swing.hit=true;swordContact(s,swing.face);}
  if(s.clock+1e-8>=swing.start+STAFF.recovery)s.melee=null;
  return;
 }
 if(s.clock+1e-8>=swing.start+STAFF.wind&&s.clock<=swing.start+STAFF.active+1e-8){
  const origin=position(s),map=SCENES[s.scene],solid=p=>blocked(s,p)||!!doorAt(map,p);
  const hit=staffStrike(s,origin,swing.face,solid,swing.contacts);
  brushGrass(s,map,origin,swing.face,solid,swing.brushContacts??=new Set(),staffScale(s));
  const archiveHit=!swing.archiveContact&&strikeArchive(s,origin,swing.face,solid);
  if(archiveHit)swing.archiveContact=true;
  const boss=!swing.bossContact&&s.uros?.hp&&urosPosition(s),bossHit=boss&&staffReach(origin,boss,swing.face,solid,staffScale(s))&&strikeUros(s,2,boss,cue);
  if(bossHit)swing.bossContact=true;
  const surface=!swing.surfaceContact&&staffObstacle(origin,swing.face,solid),object=surface&&propAt(map,surface.cell);
  const obstacleHit=yieldsToImpact(object)&&strikeLooseObstacle(s,object,'staff',swing.face);
  if(obstacleHit)swing.surfaceContact=true;
  if(!swing.surfaceContact&&!swing.archiveContact&&!swing.bossContact&&!swing.contacts.size&&staffSurface(s,surface,swing.face,object))swing.surfaceContact=true;
  if(!swing.hit){swing.hit=true;event(s,'staffSwing',{at:{...origin},face:swing.face,scale:staffScale(s),hit:hit||!!bossHit||archiveHit||obstacleHit,life:.28});}
  else if(hit||bossHit||archiveHit||obstacleHit){const contact=s.events.findLast(e=>e.type==='staffSwing');if(contact)contact.hit=true;}
 }
 if(s.clock+1e-8>=swing.start+STAFF.recovery)s.melee=null;
}
function recover(s){
 interruptFinisher(s);
 const from={...position(s)};
 s.hp=maxHealth(s);s.p={...s.checkpoint};s.glide=null;s.thread=null;s.tether=null;s.motion=null;s.leap=null;s.buffer=null;s.turn=null;s.walkEnded=-1;s.dashLeft=0;s.immuneUntil=s.clock+2;
 s.recoveryUntil=s.clock+.65;
 s.inFlight=null;s.pending=null;s.shotAt=-5;s.melee=null;s.lastMelee=null;resetArchive(s);resetCourt(s);prepareWatch(s);rootEntry(s);enterUros(s);populateField(s);event(s,'recover',{at:{...s.p},from,life:.85});
 cue(s,'버터가 숨을 고르고 길목에 다시 섰다. 보물과 열어 둔 길은 간직하고 있다.');
}
function harm(s,hero,reason,kind,from){
 if(s.clock<s.immuneUntil)return false;
 interruptFinisher(s,'hurt');
 s.hp--;s.revision++;s.immuneUntil=s.clock+1.35;event(s,'hurt',{at:{...hero},kind,from:from&&{...from}});
 if(!s.hp)resolveLethal(s,hero);else cue(s,reason,2.5);return true;
}
function resolveLethal(s,at=position(s)){
 if(!saveWithFlask(s,at,cue))recover(s);
}
function advanceClock(s,dt){
 const before=s.clock,fromHero=position(s);
 const aid=s.inFlight&&aidPosition(s);
 const column=s.scene==='dyeYard'&&s.inFlight?screenAlong(s):null;
 const archive=s.inFlight&&archiveBody(s,.57);
 s.clock+=dt;
 settleShelf(s,before,cue);
 if(s.glide)settleStone(s,cue);
 lightNearbyLamps(s,SCENES[s.scene],position(s));
 advanceRelief(s,dt,cue);rollLine(s,before);
 secretTime(s,SCENES[s.scene],position(s),dt,cue);
 const shot=s.inFlight;catchPellet(s,shot,before,column);
 if(aid)intercept(s,shot,before,aid,aidPosition(s)??AID_ROUTE.at(-1),.46,.39,'wood');
 observe(s,SCENES[s.scene],position(s),dt,cue);
 palaceTime(s,SCENES[s.scene],position(s),dt,cue);
 rootsTime(s,position(s),dt,cue,harm);urosTime(s,SCENES[s.scene],position(s),before,dt,cue,harm);
 if(archiveRooms.has(s.scene))archiveTime(s,SCENES[s.scene],position(s),cue,harm);
 interceptArchive(s,shot,before,archive);
 advanceStaff(s);
 {
  const cursor=s.events.length,projectile=p=>projectileBlocked(s,p);
  advanceField(s,before,position(s),p=>blocked(s,p),()=>resolveLethal(s),fromHero,p=>blocked(s,p)||!!doorAt(SCENES[s.scene],p),{projectile,droneSight:p=>projectile(p)||!!doorAt(SCENES[s.scene],p)});
  if(!s.motion&&s.purse.drops.size)pickGold(s,SCENES[s.scene],cue);
  for(let i=cursor;i<s.events.length;i++){
   const e=s.events[i];
   if(e.type==='breakBarrier')cue(s,barriers[s.scene].opened,3.4);
   else if(e.type==='splitScree')cue(s,e.cause==='roller'?'굴러간 돌판이 고갯돌을 깨뜨렸다. 동굴로 이어지는 길이 열렸다.':'도끼가 박힌 흰 금이 벌어졌다. 떨어져 나간 돌 사이로 고갯길이 이어진다.',3.3);
   else if(e.type==='stealBead')cue(s,e.healed?'버터가 먼저 구슬을 받았다. 체력 한 칸이 찼다.':'버터가 앞에서 구슬을 가로챘다.',2.6);
  }
 }
 if(s.scene==='switchyard')conductPulses(s,before,cue);
 const waking=s.scene==='gallery'&&s.bridgeAt!==null;
 updateMine(s,cue);
 if(waking&&s.latches.has('practice')){
  populateField(s);cue(s,s.foes.length?'철판이 걸렸다. 동쪽 광석 더미에서 발소리가 들린다.':'철판이 걸렸다. 다리와 북쪽 계단을 건널 수 있다.',4);
 }
 if(shot&&s.clock+1e-8>=shot.t+shot.flight){
  if(shot.shelfBell)shelfShot(s,cue);
  event(s,'slingImpact',{at:{...shot.to},face:shot.face,surface:shot.surface,boss:!!shot.boss,counter:!!shot.counter});s.inFlight=null;
 }
 const follow=takeMeleeFollow(s);if(follow)beginFollow(s,follow);
 advanceRopeLoot(s,SCENES[s.scene],p=>blocked(s,p),cue,position(s));
}
export function tick(s,elapsed,held=null){
 if(s.intro<PROLOGUE.length)return;
 let left=Math.max(0,Math.min(.12,elapsed));
 while(left>1e-8){
  if(s.finisher){const dt=Math.min(left,Math.max(1e-8,finisherBeat(s)));advanceClock(s,dt);left-=dt;continue;}
  if(!s.motion){
   if(s.leap&&!s.dashLeft){returnLanding(s,position(s),s.leap,s.dashFace);continue;}
   if(s.buffer&&(s.buffer.readyAt??0)<=s.clock){
    const queued=s.buffer;s.buffer=null;
    const atTarget=!queued.at||same(s.p,queued.at)&&s.face===queued.face&&nearby(s)?.useTool===queued.item;
    if(queued.inspect){
     if(contextMatches(s,queued,nearby)){
      if(s.face!==queued.face){s.face=queued.face;s.revision++;}
      s.turn=null;interact(s);
     }
    }else if(queued.dash){
     if(s.clock<=queued.expiresAt){if(s.face!==queued.face){s.face=queued.face;s.revision++;}quickBow(s);}
    }else if(queued.shot){
     if(same(s.p,queued.at)&&s.face===queued.face&&rangedPrompt(s))shoot(s);
    }else if(queued.item===s.equipped&&atTarget){
     if(s.face!==queued.face){s.face=queued.face;s.revision++;}
     use(s);
    }
   }
   if(!s.motion&&s.dashLeft){s.dashLeft--;startStep(s,s.dashFace,true);}
   if(!s.motion&&!(s.melee?.weapon==='sword'&&!s.melee.hit)){
    const direction=s.turn?.face??held;s.turn=null;
    if(direction)startStep(s,direction);
   }
   if(!s.motion){
    const until=meleeBeat(s);
    const step=Math.min(left,until>1e-8?until:left);advanceClock(s,step);left-=step;continue;
   }
  }
  const m=s.motion,remaining=Math.max(0,m.start+m.duration-s.clock),until=meleeBeat(s);
  const dt=Math.min(remaining,left,until>1e-8?until:left);
  advanceClock(s,dt);left-=dt;
  if(s.motion!==m)break;
  if(remaining-dt<1e-8){finishStep(s);if(s.sceneChanged){s.sceneChanged=false;break;}}
 }
 s.events=s.events.filter(e=>s.clock-e.t<(e.life??(e.type==='acquire'?2:.85)));
}
function rangedPrompt(s){
 if(s.motion||s.face!=='up')return null;
 let point,label;
 if(s.scene==='entry'&&s.rig.exposed&&!s.rig.open&&s.pinAt===null&&s.p.x===WINCH.pin.x&&s.p.y>WINCH.grate.y&&s.p.y<=WINCH.pin.y+5){point=WINCH.pin;label='새총으로 제동핀 맞히기';}
 if(s.scene==='cache'&&!s.rig.docked&&!s.cart&&s.p.x===YARD.brake.x&&s.p.y>=9&&s.p.y<=11){point=YARD.brake;label='새총으로 광차 브레이크 풀기';}
 if(s.scene==='rainStacks'&&!s.ferryTrip&&s.p.x===FERRY.bell.x&&[FERRY.low,FERRY.high].includes(s.p.y)){point=FERRY.bell;label='새총으로 승강종 맞히기';}
 return point?{...point,kind:'rangedTarget',useAttack:'sling',label}:null;
}
export function nearby(s){
 if(s.finisher)return null;
 if(s.clock<s.recoveryUntil)return null;
 const secret=secretPrompt(s,SCENES[s.scene]);if(secret)return secret;
 const prism=prismPrompt(s),device=forkPrompt(s)||prism||mistPrompt(s);
 if(device){
  if(device===prism&&has(s,'sword')&&!s.court.procession&&['left','right'].includes(s.face))return {...device,useTool:'sword',label:'검으로 겹유리 수레 밀기'};
  return device;
 }
 if(has(s,'rope')&&hookable(s,SCENES[s.scene]))return {...s.uros.pin.at,kind:'thornHook',useTool:'rope',label:'박힌 갈래에 밧줄 걸기'};
 if(s.glide)return null;
 if(!s.motion&&onSlab(s)){
  const step=shift(s.p,...DIRECTIONS[s.face]);
  // E keeps using the same impulse on a track already pressed flat. Walking
  // off is still a direction input; a hard bank retains its context exit.
  if(has(s,'bow')&&inScree(s.scene,step))return {...step,kind:'slabLaunch',useTool:'bow',label:'활로 돌판 밀기'};
  if(!blocked(s,step))return {...step,kind:'slabEdge',label:'돌판에서 내리기'};
 }
 const tool=cragPrompt(s)||aidPrompt(s)||yardPrompt(s)||tiePrompt(s)||yarnPrompt(s);if(tool)return tool;
 const map=SCENES[s.scene],front=shift(s.p,...DIRECTIONS[s.face]);
 if(s.scene==='netiHut'&&s.p.y===compassDoor.y+1&&(s.p.x===compassDoor.x||s.p.x===compassDoor.x-1)){
  return {...compassDoor,kind:'storeroomDoor',label:s.rig.compass?'여섯 나침반 살펴보기':'창고 문 밀기'};
 }
 if(s.scene==='dyeYard'&&!s.motion&&front.y===7&&Math.abs(front.x-screenAlong(s))<.55)return {...front,kind:'wetCloth',label:'젖은 천 살피기'};
 if(has(s,'sword')&&!s.motion){
  const book=s.compositor;
  if(s.scene==='firstLeaf'&&book?.book&&book.phase==='open'&&book.rest!==null&&same(front,book.at)){
   return {...book.at,kind:'bookBinding',useTool:'sword',label:'검으로 붉은 책끈 끊기'};
  }
  const object=map.props.find(o=>same(o,front));
  const action=object?.kind==='rubble'&&!s.water.rubble?'검으로 잔해 치우기':
   object?.kind==='hinge'&&['up','right'].includes(s.face)&&s.witch.shelf!==s.face?'검으로 책장 받치기':
   object?.kind==='rootValve'&&['up','left','right'].includes(s.face)?s.face==='up'?'검으로 북쪽 물길 열기':'검으로 벽감 물길 열기':
   object?.kind==='rainCork'&&!s.archive.water?'검으로 나무쐐기 빼기':
   object?.kind==='grass'&&!s.purse.cut.has(object.id)?'검으로 풀 베기':null;
  if(action)return {...object,useTool:'sword',label:action};
 }
 const stairRing=!s.archive.stair&&archiveStairRing(s);
 if(stairRing){
  return {...stairRing,kind:'stairRing',useTool:'rope',label:'밧줄로 접이계단 내리기'};
 }
 if(has(s,'rope')&&!s.motion&&s.scene==='emberway'&&s.root.crossed&&!s.root.retreat&&same(front,RETURN_RING)){
  return {...front,kind:'retreatRing',useTool:'rope',label:'밧줄로 귀환 계단 열기'};
 }
 const list=map.props.filter(o=>o.label&&activeProp(s,o)&&dist(s.p,o)<=1&&(o.kind!=='grass'||!s.purse.cut.size&&same(front,o)))
  .map(o=>{
   const label=restSite(s,o)?.label??(o.kind==='coinChest'&&o.requires&&!s.cleared.has(o.requires)?'돌 문양의 동전함 살피기':o.kind==='coinChest'&&s.purse.caches.has(o.id)?'빈 동전함 살피기':
    o.kind==='drum'&&!s.rig.exposed?'권양기 덮개 열기':
    o.kind==='freightBrake'?(s.trails.wicket?'열린 화물 샛문 살피기':'화물 샛문 열기'):
    o.kind==='ferryLamp'&&!s.trails.lantern?'등불의 유리 닦기':
    o.kind==='rootSpring'&&!s.root.shown?'벽샘을 막은 재 걷어내기':
    o.kind==='sluiceBolt'&&s.veil.latch?'열린 물문 살피기':
    o.kind==='shearsBench'&&seamstressHome(s)==='palaceGarden'?'재단대의 쪽지 읽기':o.label);
   return label===o.label?o:{...o,label};
  });
 const ahead=list.find(p=>same(p,front));
 const ranged=rangedPrompt(s);if(ranged&&ahead?.kind==='floatBell')return ranged;
 if(ahead||s.motion)return ahead??list[0]??crownGuardPrompt(s);
 if(ranged)return ranged;
 if(has(s,'bow')&&facesCrossing(s))return {...front,kind:'jumpBank',useTool:'bow',label:'활로 맞은편 건너기'};
 const release=s.thread?{...s.p,kind:'yarnRelease',label:'수선 잠시 멈추기'}:null;
 const grass=has(s,'sword')&&map.props.find(o=>o.kind==='grass'&&same(o,s.p)&&!s.purse.cut.has(o.id));
 return weightPrompt(s)??list[0]??release??lanternPrompt(s)??ropePrompt(s)??ropeLootPrompt(s,p=>blocked(s,p))??(grass?{...grass,useTool:'sword',label:'검으로 발밑 풀 베기'}:null)??crownGuardPrompt(s);
}
export function interact(s){
 if(queueContext(s,nearby))return;
 const object=nearby(s),before=s.hp,result=inspectObject(s,object);
 recordRest(s,object,before);return result;
}
function inspectObject(s,obj){
 if(s.intro<PROLOGUE.length){nextIntro(s);return;}
 if(s.clock<s.recoveryUntil)return;
 if(obj)finishHandoff(s);
 if(obj&&secretInspect(s,obj,cue))return;
 if(obj?.kind==='yarnRelease')return layYarn(s,cue);
 if(obj?.kind==='lantern'){setLantern(s,true);cue(s,'지팡이 등불 켜짐',1.5);return;}
 if(obj?.kind==='caveMist'){inspectMist(s,cue);return;}
 if(obj?.kind==='crownGuard'){equipAndUse(s,'crown');return;}
 if(obj?.useAttack==='sling'){
  const readyAt=Math.max(s.shotReady,s.attackReady);
  if(readyAt>s.clock)s.buffer={shot:true,at:{...s.p},face:s.face,readyAt};else shoot(s);
  return;
 }
 if(obj?.useTool==='bow'&&(obj.kind==='jumpBank'||obj.kind==='slabLaunch')){
  const state=quickBowState(s);
  if(state.kind==='waiting')deferContext(s,obj,{readyAt:state.readyAt});
  else quickBow(s,{feedback:true});
  return;
 }
 if(obj?.kind==='ropeLoot'){
  if(s.motion||ridingShelf(s))return;
  // Borrow the rope for this interaction; E is not a change to either slot.
  releaseTool(s);
  const readyAt=Math.max(s.castAt+.3,s.shotAt+SLING_POSE_DURATION);
  if(readyAt>s.clock){deferContext(s,obj,{readyAt});return;}
  s.melee=null;s.castAt=s.clock;
  return useRopeLoot(s,p=>blocked(s,p),cue);
 }
 if(obj?.useTool){
  equip(s,obj.useTool);
  const readyAt=obj.useTool==='bow'?s.dashReady:Math.max(s.castAt+.3,obj.useTool==='sword'?s.attackReady:s.clock);
  if(readyAt>s.clock)s.buffer={item:s.equipped,face:s.face,at:{...s.p},readyAt};
  else use(s);
  return;
 }
 if(obj?.kind==='weightNotch'){cue(s,weightHint(s));return;}
 if(obj?.kind==='passRoller'){cue(s,'돌판의 서쪽 밑면에 검을 받칠 만한 홈이 있다. 아래로 난 좁은 길로 돌아갈 수도 있다.');return;}
 if(yieldsToImpact(obj)){s.focus=false;startStep(s,towards(obj.x-s.p.x,obj.y-s.p.y));return;}
 if(obj?.kind==='thornPost'){forkUse(s,SCENES[s.scene],cue);return;}
 if(!obj||archiveInspect(s,obj,cue)||aidInteract(s,obj,cue)||inspectYard(s,obj,cue)||rockConversation(s,obj,cue)||trailInteract(s,obj,cue)||rootsInteract(s,obj,cue)||courtInteract(s,obj,receive,cue)||shroudInteract(s,obj,receive,cue)||witchInteract(s,obj,receive,cue))return;
 switch(obj.kind){
 case 'sentryNotice':cue(s,s.cleared.has(SENTRY)?'정비실 전원이 멎었다. 동쪽 옆문으로 시간문 앞까지 돌아갈 수 있다.':'「폭주한 드론 주의」 정비실 충전대에 생명력이 맺혀 있다. 드론을 멈추면 최대 체력이 한 칸 늘고, 시간문 앞 옆문이 열린다.',5);break;
 case 'coinChest':openCache(s,obj,cue);break;
 case 'slabEdge':startStep(s,s.face,false,true);break;
 case 'grass':cue(s,has(s,'sword')?'긴 풀잎에 이슬이 맺혀 있다. 검으로 한 번 베어 보자.':'버터의 발목까지 풀이 자랐다. 잎 사이에서 동전 빛이 난다.');break;
 case 'breadCart':case 'breadDisplay':cue(s,'우유빵 한 개는 2골드다. 가격표에서 살 물건을 고르자.');break;
 case 'bakeryTill':case 'breadWrap':cue(s,'우유빵은 2골드, 보온 보자기는 8골드다. 보자기에 감싼 빵은 체력 3칸을 회복한다.');break;
 case 'eshur':cue(s,s.root.ending?'에슈르　“어서 와요, 버터! 오늘은 얼굴 모양 과자를 구웠어요. 버터 건 볼을 제일 빵빵하게 만들었죠. 헤헤.”':s.purse.bun?'에슈르　“빵은 식기 전에 먹어요. 바삭한 데가 눅눅해지면 곤란하잖아요! 마법으로 다 해결되는 건 아니라구요.”':'에슈르　“우유빵은 하나에 2골드예요. 학교 운영비도 있어야 하거든요… 아, 창가에서 먹어도 돼요!”');break;
 case 'pastryTable':cue(s,'딸기 케이크 위에 은박지가 꽂혀 있다. 「에르핀 몫. 딸기만 빼먹지 말 것!」');break;
 case 'teaStand':cue(s,'작은 찻잔 두 개가 놓여 있다. 한쪽 접시에는 딸기 꼭지만 세 개 남았다.');break;
 case 'bakeOven':s.hp=maxHealth(s);s.revision++;event(s,'ovenWarm',{at:obj});cue(s,'버터가 장갑을 벗고 화덕 가까이 손을 뻗었다. 발끝까지 기운이 돌아왔다.');break;
 case 'mistletoe':if(!has(s,'staff'))receive(s,'staff');else cue(s,winterReply(s));break;
 case 'drum':openWinchCover(s,cue);break;
 case 'lever':switchTrack(s,cue);break;
 case 'dock':if(!s.rig.docked)cue(s,'하역대가 비어 있다. 선로는 돌을 실은 광차까지 이어진다.');else if(!has(s,'bow'))cue(s,'동쪽 갱도가 열렸다. 돌기둥 사이로 집 지붕이 보인다.');else dispatchFreight(s,cue);break;
 case 'surveyPillar':cue(s,'네티 일행의 발굴 기록. 유난히 높은 식탁과 문짝, 안방의 여섯 나침반이 그려져 있다. 마지막 장에는 창고에서 발견한 고무줄총의 스케치가 있다.',6);break;
 case 'hutTable':cue(s,'높다란 식탁 위에 찻잔 두 개가 놓여 있다. 손잡이는 오래 쥐던 자리만 반들반들하다.',5);break;
 case 'hutBed':s.hp=maxHealth(s);s.revision++;cue(s,'큰 침상 가장자리에서 쉬었다. 체력이 찼다.');break;
 case 'hutStove':cue(s,'아궁이 안은 차갑다. 굴뚝으로 스민 흙이 다 타버린 장작 위에 소복이 쌓였다.');break;
 case 'storeroomDoor':
  if(!s.rig.compass)pushStoreroomDoor(s);
  else if(compassOpening(s)===1)cue(s,'나침반 여섯 개 사이에 둥근 자국이 패였다. 네티가 자철석 꼬리를 댔던 자리다.');
  break;
 case 'bowShelf':if(!has(s,'bow'))receive(s,'bow');else cue(s,'손잡이 모양으로 먼지가 걷혀 있다. 인간이 떠난 뒤 엘드르는 그 고무줄총을 집과 함께 흙으로 덮어 두었다.',5.5);break;
 case 'bridgeWinch':lowerBridge(s,cue);break;
 case 'rubble':cue(s,has(s,'sword')?'잔해 아래 칼을 받칠 틈이 있다. 검을 들고 잔해를 바라보자.':'불탄 도서관에서 빠져나온 입구다. 버터가 밀어도 잔해는 꿈쩍하지 않는다.');break;
 case 'ifrit':case 'naia':visitSpirit(s,obj.kind,receive,cue);break;
 case 'falls':case 'fordSign':cue(s,'물에 씻겨 하얘진 바위가 양쪽에 마주 서 있다. 가느다란 돌길은 두 줄이다.');break;
 case 'marsh':cue(s,'파란 등불 너머 좁은 동쪽 둑길이 유령 늪으로 이어진다.');break;
 case 'foot':cue(s,'돌무더기 오른쪽 고갯길은 정령호수로 이어진다.');break;
 case 'cot':s.hp=maxHealth(s);s.revision++;cue(s,'따뜻한 담요 옆에서 숨을 돌렸다. 체력이 가득 찼다.');break;
 case 'lampNote':
  if(!s.water.letter){s.water.letter=true;s.revision++;event(s,'unseal');}
  cue(s,'마녀들의 쪽지　“우리는 왕궁으로 내려가요. 돌아오는 길을 알 수 있게 등불은 켜 둘게요.”');break;
 case 'roadSign':cue(s,signText(obj,door=>exitLocked(s,door)),5);break;
 case 'hoist':cue(s,'오른쪽은 발굴 유적으로 내려가는 길. 왼쪽 작업구는 안쪽에서 열게 되어 있다.');break;
 default:cue(s,obj.label+' · 다음 여정에서 이어지는 길이다.');
 }
}
// The first transmission points at something visible; the second describes the input.
function lead(s){
 const secret=secretLead(s);if(secret)return secret;
 if(s.scene==='serviceHall')return s.cleared.has(SENTRY)?
  ['열린 옆문으로 시간문 앞에 돌아가기','경보등이 꺼지고 동쪽 셔터가 올라갔어.','동쪽 옆문이 처음 본 시간문 앞으로 이어져. 서쪽으로 돌아가 정비교를 건너도 돼.',21,6]:
  ['정비실의 폭주한 드론과 맞서기','쏘고 난 뒤 옆 장갑이 열려. 방열하는 동안 렌즈 빛이 달라져.','조준이 멎으면 질주로 피해. 사격이 끝나 장갑이 열리면 가까이에서 지팡이로 반격해. 서쪽으로 물러나도 돼.',12,7];
 if(s.scene==='bakery')return ['에슈르 베이커리 · 쉬었다 광장으로','에슈르가 오븐에 우유빵을 넣었네. 난 따뜻한 냄새가 좋아.','나가려면 들어온 남쪽 문으로 가. 화덕 옆에서 쉬거나 진열대에서 빵을 살 수 있어.',12,13];
 const next=netiLead(s,has(s,'bow'))||archiveLead(s)||forkGuide(s)||passLead(s)||aidLead(s)||yardLead(s)||caveLead(s)||trailLead(s)||rootsLead(s)||crownLead(s)||shroudLead(s)||witchLead(s);if(next)return next;
 const bow=has(s,'bow'),sword=has(s,'sword');
 if(!has(s,'staff'))return ['겨우살이에게 지팡이 받기','무너진 입구 앞에 초록 머리가 보이지?','겨우살이 옆에 서서 조사해 줘.',11,7];
 if(s.scene==='witch'){
  if(s.water.rubble)return ['열린 계단으로 내려가 피난처 확인하기','처음 만났던 무너진 입구를 기억해?','북쪽 아치의 계단으로 걸어 들어가.',11,3];
  if(sword)return ['이프리트의 검으로 마녀 왕국 입구 열기','잔해 밑을 봐. 호숫가 돌추처럼 칼끝이 들어갈 틈이 있어.','잔해 한 칸 옆에서 마주 보고 검을 사용해.',11,3];
  return ['동쪽 들길로 에르피엔 외곽에 가기','불탄 길이 끝나는 쪽으로 나무색이 달라져.','겨우살이 오른쪽의 넓은 흙길을 끝까지 따라가.',23,9];
 }
 if(s.scene==='hub')return sword?['서쪽의 마녀 왕국 입구로 돌아가기','처음 만났던 입구도 이 검이라면 열 수 있어.','광장에서 서쪽 들길로 가서 무너진 아치를 찾아.',1,8]:['남쪽 길로 모나티엄 발굴장에 가기','광장의 나뭇잎 문양 아래로 수레 자국이 나 있어.','왕궁을 등지고 광장에서 남쪽 흙길로 내려가.',12,15];
 if(s.scene==='works')return s.returned||sword?['서쪽 물길을 따라 정령산 대폭포로 가기','작업구 왼쪽의 작은 폭포에 수레 길이 닿아.','서쪽 물가 이정표 바로 아래로 나가.',1,6]:['프로스트 노바 신사옥 공사장 아래로 내려가기','양쪽 작업구 중 쇠줄이 감긴 탑이 있는 쪽이야.','공사장 오른쪽 권양기 아래 계단으로 내려가.',19,12];
 if(s.scene==='entry'){
  if(s.latches.has('main'))return ['시간문 너머 계단으로 지상 작업구에 귀환하기','열어 둔 문 위로 바람이 들어와.','북쪽 계단으로 올라가면 서쪽 작업구야.',12,2];
  if(returnLineTaut(s))return ['황동 발판에서 활로 북쪽 시간문 통과하기','발판에서 발을 떼면 불 세 개가 차례로 꺼져.','발판 위에서 북쪽을 바라보고 활로 질주해.',12,10];
  if(Number.isFinite(s.pinAt))return ['동쪽 셔터가 올라가면 광차 분기장으로 가기','제동추가 내려가고 있어. 쇠줄 끝의 셔터를 봐.','추가 멎으면 권양기 오른쪽 위 셔터로 들어가.',21,8];
  if(s.rig.open)return ['동쪽 셔터를 거쳐 '+(bow?'정비교의 손잡이로 가기':'광차 분기장으로 가기'),'추가 내려간 자리에서 쇠줄을 따라가 봐.','권양기 오른쪽 위에 열린 셔터로 들어가.',21,8];
  if(s.rig.exposed)return ['창살 안쪽의 제동핀 풀기','창살 너머에 분홍빛 금이 보이지? 쇠창살 사이로 작은 건 통과해.','핀 바로 남쪽 창살 앞에서 북쪽을 향해 새총을 쏴.',18,9];
  return ['동쪽 권양기가 셔터를 붙든 이유 찾기','쇠줄을 따라가면 큰 북과 닮은 권양기가 있어.','권양기 옆에서 덮개를 열어. 금 간 제동핀이 창살 안쪽에 있어.',17,11];
 }
 if(s.scene==='cache'){
  if(bow)return ['동쪽 정비 통로로 가기','활을 쥐니 하역대 동쪽의 좁은 문을 열 수 있겠어.','하역대를 지나 오른쪽 위 통로로 가.',22,7];
  if(s.rig.docked)return ['열린 갱도를 따라 묻힌 옛집으로 가기','하역대에서 팽팽해진 쇠줄 끝에 밝은 틈이 보여.','하역장 오른쪽 아래에 열린 갱도로 들어가.',excavationMouth.x,excavationMouth.y];
  if(s.rig.track==='receiving')return ['브레이크를 풀어 광차 보내기','레일은 하역장으로 이어졌는데 바퀴가 아직 안 돌아.','광차 남쪽 창살 앞에서 북쪽으로 새총을 쏴.',8,7];
  return ['돌을 실은 광차로 발굴 통로 열기','갱도의 빗장과 하역장 저울이 같은 쇠줄에 묶였어.','아래 작업로의 전환기를 하역대 쪽에 붙인 뒤 광차 브레이크를 쏴.',12,10];
 }
 if(s.scene==='gallery'&&s.trails.oreChute&&(!s.latches.has('practice')||dist(s.p,{x:22,y:8})<=dist(s.p,{x:20,y:4})))return ['광석 배출구로 내려가 시간문 앞으로','아래쪽으로 굴러간 돌추가 문 톱니를 당겼어.','동쪽 벽의 열린 레일을 따라 내려가. 정비반 옆 통로에서 오른쪽으로 가면 황동 발판이 있어.',22,8];
 if(s.scene==='gallery'&&!s.trails.oreChute&&s.p.x>=17&&dist(s.p,barriers.gallery)<=4)return ['금 간 판자를 열고 시간문 앞으로','널빤지 뒤에 쇠줄이 달린 돌추가 걸려 있어.','금 간 널빤지를 지팡이로 치거나 몸으로 밀어 봐. 판자가 떨어지면 레일을 따라 내려가.',21,8];
 if(s.scene==='gallery')return s.latches.has('practice')?['북쪽 통로를 통해 처음 본 시간문으로 돌아가기','철판이 걸리자 북쪽 통로에서도 소리가 났어.','정비교 동쪽 손잡이에서 북쪽 계단으로 가.',20,4]:['끊어진 정비교를 건너 손잡이 돌리기','양쪽의 황동못이 마주 보는 한 줄만 턱이 온전해.','서쪽 끝 황동못에서 오른쪽을 보고 활로 질주한 다음 손잡이를 조사해.',s.p.x<13?9:15,s.p.x<13?8:9];
 if(s.scene==='falls'){
  if(!bow)return ['흰 여울을 기억하고 모나티엄에서 활 찾기','멀리 뛰어야겠어. 모나티엄에서 느낀 보물의 기척부터 찾아보자.','동쪽으로 돌아가 권양기 아래 발굴구에 들어가.',23,10];
  const row=FORD.rows.reduce((a,b)=>Math.abs(s.p.y-a)<Math.abs(s.p.y-b)?a:b);
  return s.p.x>=FORD.east?['폭포의 흰 여울을 활로 건너기','물보라 사이로 마주 보는 흰 돌이 보여. 위아래 두 줄 모두 맞은편까지 닿아.','가까운 흰 턱에서 서쪽을 바라보고 활로 질주해.',FORD.east,row]:['폭포 서쪽 길에서 정령호수로 들어가기','흰 바위 너머 낮은 숲길에서 물안개가 흘러 와.','서쪽 바위 사이 통로로 나가.',1,6];
 }
 if(s.scene==='lake'){
  if(!s.water.spring)return ['정령호수의 바위굴 입구 찾기','선착장에 나이아가 보여. 물고기들은 저쪽 바위굴로 가네.','나이아에게 길을 묻거나, 북서쪽 바위굴 앞에서 안개 너머 길을 조사해.',19,9];
  if(!sword)return ['북서쪽 가비아의 동굴로 들어가기','물안개가 걷히자 바위틈에 작은 돌얼굴들이 보여.','호숫가 북서쪽 길 끝에서 동굴로 들어가 가비아를 만나.',7,3];
  if(freeWater(s,'lake'))return ['열린 서쪽 수문으로 정령산 기슭에 가기','물이 빠지고 서쪽에 자갈길이 드러났어.','돌추에서 서쪽 수문을 지나 고개로 가.',1,11];
  return weightLead(s);
 }
 if(s.scene==='hearth'){
  if(!sword)return ['불빛을 따라 이프리트에게 검 받기','따뜻한 빛은 동쪽 용암 선반에서 나.','북쪽 걸음길을 따라가 이프리트 곁에서 말을 걸어.',16,5];
  if(freeWater(s,'hearth'))return ['들어 올린 물막이 아래로 호수에 돌아가기','남쪽 물길에 햇빛이 들어와.','돌추 바로 남쪽 출구로 나가.',17,13];
  return weightLead(s);
 }
 return freeWater(s,'lake')?['버드나무 고개로 에르피엔에 돌아가기','고개 동쪽 내리막 끝에 청록색 지붕이 보여.','동쪽 돌계단을 내려가 광장에서 서쪽 마녀 왕국 입구로 가.',22,9]:['수문을 기억하고 에르피엔을 거쳐 모나티엄으로 가기','이쪽 물살은 호수에서 조절할 수 있대.','동쪽으로 돌아나가 에르피엔 광장에서 남쪽 길을 찾아.',22,9];
}
export function localTask(s){const [title,observe,detail,x,y]=lead(s);return {title,observe,detail,x,y};}
export const objective=s=>lead(s)[0];
export const hint=(s,detail=false)=>lead(s)[detail?2:1];
export function clue(s){const l=lead(s);return {x:l[3],y:l[4]};}
