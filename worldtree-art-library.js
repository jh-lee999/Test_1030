import {inTransit,delivered,flaskStatus} from './worldtree-relief.js?v=secrets194b';
import {NATIVE_BUTTER,NATIVE_SWORD,NATIVE_NPC} from './worldtree-actor-density.js?v=focus187';
import {SCENES} from './worldtree-journey-world.js?v=utility204';
import {remainingPatrol} from './worldtree-journey-combat.js?v=utility204';
import {SEAMSTRESSES,seamstressHome} from './worldtree-shroud.js?v=marsh199';

const elias='worldtree-elias/';
const paths={
 swordBody:'worldtree-plush/native187/sword.png',combatFx:'worldtree-plush/overhead186/effects.png',
 npcs:'worldtree-plush/native187/npcs.webp',
 cloudpass:elias+'journey-cloudpass.webp?v=waystone45',companions:'worldtree-plush/cast203/journey-mountain-foes.webp',
 apothecary:elias+'journey-apothecary.webp?v=amberglass44',
 treasures:elias+'treasures.png?v=reliquary35',scenery:elias+'journey-scenery.png?v=canopies31',
 craft:elias+'journey-fieldcraft.png?v=satchel49',cast:elias+'journey-cast.webp?v=briar46',
 opening:elias+'journey-story-plates.webp?v=storybook34',spirits:elias+'journey-spirits.webp?v=springwater40',
 small:'worldtree-plush/cast203/small-foes.webp',patrols:'worldtree-plush/cast203/journey-patrols.webp',witches:elias+'journey-witches.webp?v=amberglass44',
 town:elias+'journey-witch-town.png?v=knots27',ghosts:elias+'journey-ghosts.webp?v=mistweave43',
 court:elias+'journey-court.png?v=roseglass47',queenHome:elias+'journey-erpin-home.webp?v=roseglass47',
 roots:elias+'journey-roots.png?v=roots30',village:elias+'journey-village.webp?v=canopies31',
 trail:elias+'journey-trails.webp?v=roadways32',foundry:elias+'journey-foundry.webp?v=foundry36',
 loomwork:elias+'journey-loomwork.webp?v=mistweave43',mire:elias+'journey-marshbanks.webp?v=mistweave43',yard:elias+'journey-switchyard.webp?v=switchyard42',lakeside:elias+'journey-spiritbanks.webp?v=springwater40',cavern:elias+'journey-cavern.webp?v=slate38',uros:elias+'journey-uros.webp?v=briar46',studies:elias+'treasure-studies.webp?v=reliquary35'
};
const regionSheets={belitien:['town'],witchpalace:['town'],palace:['court'],chapel:['court'],cellar:['roots'],root:['roots'],dig:['foundry']};
const characterSheets={mistletoe:'npcs',erpin:'queenHome',royalErpin:'queenHome',eshur:'npcs',gabia:'npcs',naia:'npcs',ifrit:'npcs',posher:'npcs',wardPosher:'npcs',belita:'npcs',maison:'npcs',sari:'npcs',veroo:'npcs'};
const siteSheets={secretBow:['foundry'],highpass:['cloudpass'],dispensary:['apothecary'],refuge:['apothecary'],ashmarket:['apothecary'],stackroom:['apothecary'],belfry:['apothecary'],loomhouse:['loomwork','mire','ghosts'],reedgate:['mire','town'],watchmere:['mire'],dyeYard:['mire'],hedgepath:['mire'],lake:['lakeside'],falls:['lakeside'],foot:['lakeside','cloudpass'],hub:['village','trail'],works:['trail','yard'],switchyard:['yard'],freightCut:['foundry'],hearth:['cavern'],basaltRun:['cavern','cloudpass'],gabiaHall:['cavern']};
const basics=['butter','treasures','scenery','craft'];
const optional=new Set(['uros','studies']);
export const treasureBounds=[[11,4,33,57],[3,11,58,42],[5,3,51,57],[3,6,60,44],[3,6,59,53],[2,15,60,25]];

export function sceneSheets(s,scene=s.scene,opening=false){
 const map=SCENES[scene],need=new Set([...basics,...(regionSheets[map.region]??[]),...(siteSheets[scene]??[])]);
 if(s.owned.includes('staff'))need.add('combatFx');
 if(s.owned.includes('sword')||map.props.some(p=>p.kind==='ifrit'))need.add('swordBody');
 if(map.trail)need.add('trail');
 for(const p of map.props){
  if(SEAMSTRESSES.includes(p.kind)&&scene!==seamstressHome(s))continue;
  if(characterSheets[p.kind]&&(p.kind!=='wardPosher'||delivered(s)))need.add(characterSheets[p.kind]);
 }
 for(const sheet of ['small','patrols','companions'])if(remainingPatrol(scene,s.cleared,sheet,s))need.add(sheet);
 if(scene==='bakery')need.add('village');
 if((scene==='ashmarket'||scene==='dispensary')&&inTransit(s))need.add('npcs');
 if(flaskStatus(s))need.add('apothecary');
 if(s.owned.includes('shroud'))need.add('ghosts');
 if(scene==='heartwell'&&!s.root.defeated)need.add('uros');
 if(opening)for(const key of ['opening','cast','npcs','uros'])need.add(key);
 return [...need];
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function imageAt(path,attempt,priority){
 const url=new URL(path,import.meta.url);
 if(attempt)url.searchParams.set('retry',String(attempt));
 const img=new Image();img.fetchPriority=priority;img.decoding='async';img.src=url.href;
 let timer;
 const connection=globalThis.navigator?.connection?.effectiveType;
 const patience=connection==='slow-2g'?45000:connection==='2g'?30000:12000;
 const timeout=new Promise((_,reject)=>{
  timer=setTimeout(()=>{img.removeAttribute('src');reject(Error('Game image timed out'));},patience);
 });
 try{
  await Promise.race([img.decode(),timeout]);
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Incomplete game image');
  return img;
 }finally{clearTimeout(timer);}
}
export function createArtLibrary(){
 const pending=new Map(),attempts=new Map(),warmFailures=new Set();
 const art={uros:null,studies:null,butterLayout:NATIVE_BUTTER,swordLayout:NATIVE_SWORD,npcLayout:NATIVE_NPC,staffGripX:20,prepare,prepareAll,warm,ensureStudies:()=>optionalImage('studies'),ensureUros:()=>optionalImage('uros')};
 async function fetchSheet(key,priority){
  for(let repeat=0;;repeat++){
   const attempt=attempts.get(key)??0;attempts.set(key,attempt+1);
   try{
    const read=path=>imageAt(path,attempt,priority);
    const sheet=key==='butter'?await read('./assets/worldtree-plush/native187/butter.png'):await read('./assets/'+paths[key]);
    if(key==='butter'&&(sheet.naturalWidth!==1512||sheet.naturalHeight!==1024))throw Error('Invalid common Butter atlas');
    if(key==='swordBody'&&(sheet.naturalWidth!==768||sheet.naturalHeight!==1024))throw Error('Invalid overhead sword atlas');
    if(key==='npcs'&&(sheet.naturalWidth!==512||sheet.naturalHeight!==3840))throw Error('Invalid native NPC atlas');
    if(key==='combatFx'&&(sheet.naturalWidth!==384||sheet.naturalHeight!==256))throw Error('Invalid combat effects atlas');
    const foeRows={small:6,patrols:2,companions:2}[key];
    if(foeRows&&(sheet.naturalWidth!==896||sheet.naturalHeight!==foeRows*128))throw Error('Invalid monster atlas');
    if(key==='treasures'){
     const staff=document.createElement('canvas');staff.width=30;staff.height=54;
     const c=staff.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(sheet,...treasureBounds[0],0,0,30,54);art.staff=staff;
    }
    art[key]=sheet;return;
   }catch(error){
    if(repeat>=2||priority==='low')throw error;
    await pause(repeat===0?180:520);
   }
  }
 }
 function request(key,priority='auto'){
  if(art[key])return Promise.resolve();
  const current=pending.get(key);
  if(current){
   // A speculative attempt is expendable. A real doorway still gets its full retry budget.
   if(priority!=='low'&&current.priority==='low')return current.promise.catch(()=>request(key,priority));
   return current.promise;
  }
  const promise=fetchSheet(key,priority).finally(()=>pending.delete(key));
  pending.set(key,{priority,promise});return promise;
 }
 function batch(keys){
  const missing=keys.filter(key=>!art[key]);
  return missing.length?Promise.all(missing.map(key=>request(key))):null;
 }
 function prepare(s,opening=false){return batch(sceneSheets(s,s.scene,opening));}
 function prepareAll(){return batch(['butter',...Object.keys(paths).filter(key=>!optional.has(key))]);}
 function warm(s,scene){
  for(const key of sceneSheets(s,scene)){
   if(art[key]||pending.has(key)||warmFailures.has(key))continue;
   request(key,'low').catch(()=>warmFailures.add(key));
  }
 }
 function optionalImage(key){return request(key).then(()=>true,()=>false);}
 return art;
}
