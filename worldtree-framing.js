import {secretComposition} from './worldtree-secret-art.js?v=landing249b';
import {LOOM,lastEye} from './worldtree-shroud.js?v=hop244';
import {foePosition} from './worldtree-journey-combat.js?v=landing249b';
import {LAKE_CHANNEL,SCENES} from './worldtree-journey-world.js?v=landing249b';
import {reflectionComposition,crownLightComposition,fitReflection,fitLandmarks} from './worldtree-reflection-view.js?v=reflect247';
import {duelComposition,fitDuel} from './worldtree-duel-view.js?v=landing249b';
import {slabComposition} from './worldtree-slab-view.js?v=voices189';
import {sumpComposition} from './worldtree-sump-view.js?v=ember246';
import {freightComposition} from './worldtree-freight-status.js?v=landing249b';
import {spanComposition,fitSpan} from './worldtree-span-view.js?v=landing249b';
import {sentryComposition,fieldDroneComposition,ordinaryEncounterComposition,fitSentry} from './worldtree-sentry-view.js?v=landing249b';
import {bankComposition,fitBank} from './worldtree-bank-view.js?v=landing249b';
import {cragRollComposition,cragPackComposition} from './worldtree-crag-view.js?v=landing249b';
import {pageComposition,fitPages} from './worldtree-page-view.js?v=landing249b';
import {butterBounds} from './worldtree-actor-density.js?v=focus187';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const heroBox=butterBounds;
function include(box,p,x=.75,y=.8){
 box.left=Math.min(box.left,p.x-x);box.right=Math.max(box.right,p.x+x);
 box.top=Math.min(box.top,p.y-y);box.bottom=Math.max(box.bottom,p.y+y);
}
// These are objects already in this room, not a route arrow or a revealed map.
export function roomComposition(s,p,interaction=null){
 const crown=crownLightComposition(s,p);if(crown)return crown;
 const secret=secretComposition(s,p);if(secret)return secret;
 const pages=pageComposition(s,p);if(pages)return pages;
 const sentry=sentryComposition(s,p);if(sentry)return sentry;
 const bank=bankComposition(s,p);if(bank)return bank;
 const rolling=cragRollComposition(s,p);if(rolling)return rolling;
 const drone=fieldDroneComposition(s,p);if(drone)return drone;
 const duel=duelComposition(s,p);if(duel)return duel;
 const reflection=reflectionComposition(s,p);if(reflection)return reflection;
 const slab=slabComposition(s,p);if(slab)return slab;
 const sump=sumpComposition(s,p);if(sump)return sump;
 const freight=freightComposition(s,p);if(freight)return freight;
 const span=spanComposition(s,p);if(span)return span;
 const crag=cragPackComposition(s,p);if(crag)return crag;
 const ordinary=ordinaryEncounterComposition(s,p);
 // The selected E target must remain visible below Butter too. Reserve the
 // same chest's closed body, raised lid and shadow before it opens, keeping
 // the existing combat figures and their live follow when a foe is nearby.
 const cache=interaction?.kind==='coinChest'?interaction:null;
 if(cache&&Math.abs(p.x-cache.x)+Math.abs(p.y-cache.y)<=1.25){
  const chest={id:'cache:'+cache.id,left:cache.x-1/32,right:cache.x+1+1/32,top:cache.y-12/32,bottom:cache.y+1};
  return ordinary?{...ordinary,landmarks:[...ordinary.landmarks,chest],liveLandmarks:[...ordinary.liveLandmarks,chest]}:
   {id:'cache-inspect',landmarks:[heroBox(p),chest]};
 }
 const box=heroBox(p);
 if(s.scene==='lake'){
  const struck=s.foes?.find(e=>e.guardian&&e.hp>0&&e.shove?.cause==='weight');
  if(struck){
   const at=foePosition(struck,s.clock);include(box,{x:at.x+.5,y:at.y+.3},1,1.3);
   return {id:'sluice-impact',box,hero:p,weight:1};
  }
 }
 if(s.scene==='lake'&&s.owned.includes('sword')&&p.x>7&&p.x<11&&p.y>8.5&&p.y<13.5){
  box.left=Math.min(box.left,LAKE_CHANNEL.west);box.right=Math.max(box.right,LAKE_CHANNEL.east+1);
  box.top=Math.min(box.top,LAKE_CHANNEL.top);box.bottom=Math.max(box.bottom,LAKE_CHANNEL.bottom+1);
  return {id:'lake-ford',box,hero:p,weight:clamp(p.x-7)*clamp(11-p.x),ford:LAKE_CHANNEL};
 }
 if(s.scene==='dyeYard'&&!s.purse.caches.has('dye-ledge')&&p.x>11.5&&p.x<17&&p.y<6.5){
  include(box,{x:13.5,y:5.8},.9,1.2); // the sheltered place to stop
  include(box,{x:17.5,y:4.65},.75,1.1); // the actual optional cache, still unopened
  return {id:'dye-upper-bank',box,hero:p,weight:clamp((p.x-11.5)/1.2)*clamp(17-p.x)*clamp(6.5-p.y)};
 }
 if(s.scene==='watchmere'&&!s.veil.latch&&p.x<11){
  if(!s.owned.includes('shroud')){
   if(ordinary)return ordinary;
   // The first trip goes to the southern workshop. Keep its existing road
   // and sign close; the distant eye belongs to the later shroud crossing.
   const map=SCENES.watchmere,landmarks=[heroBox(p)];
   if(p.x<8&&p.y>=7){
    const door=map.exits.find(e=>e.to==='dyeYard');
    const sign=map.props.find(o=>o.kind==='roadSign'&&o.arms.some(a=>a.door===door));
    landmarks.push({id:'workshop-sign',left:sign.x-.3,right:sign.x+1.35,top:sign.y-.85,bottom:sign.y+1.05},
     {id:'workshop-road',left:door.x-.15,right:door.x+1.15,top:door.y-.5,bottom:door.y+1});
   }
   if(p.x>5.5&&p.y<11.5){
    const cloth=map.props.find(o=>o.kind==='dyeScreen');
    landmarks.push({id:'cloth',left:cloth.x-1.5,right:cloth.x+1.2,top:cloth.y-1.2,bottom:cloth.y+1.3});
   }
   return {id:'watch-approach',landmarks};
  }
  include(box,{x:10.5,y:8.8},.9,2.2); // cloth-shaped barrier
  // Show the fork before its farther sentinel. Framing both from the western
  // arrival at once would make Butter needlessly small on a portrait screen.
  const reveal=clamp((p.x-4.5)/2);
  box.right=Math.max(box.right,11.4+2.75*reveal);box.top=Math.min(box.top,6.6-1.55*reveal);
  include(box,{x:5.5+2*reveal,y:13.4-1.2*reveal},1.05,1);
  return {id:'watch-entry',box,hero:p,weight:clamp((11-p.x)/2)};
 }
 if(s.scene!=='loomhouse'||s.owned.includes('shroud'))return ordinary;
 const count=s.veil.stitches,anchor=lastEye(count),next=LOOM.eyes[count];
 include(box,{x:anchor.x+.5,y:anchor.y+.5});
 if(s.veil.hemmed){
  include(box,{x:19.5,y:8.85},.9,1.6); // VerOO holds the repaired shroud
 }else{
  if(!s.thread)include(box,{x:8.5,y:9.85},.85,1.65); // Maison and the shuttle
  for(const eye of LOOM.eyes.slice(count,count+(s.thread?2:1)))
   include(box,{x:eye.x+1,y:eye.y+.5},.6,.9);
  if(!next||count===2)include(box,{x:LOOM.finish.x+.5,y:LOOM.finish.y+.5});
  if(count===3)include(box,{x:19.5,y:8.85},.9,1.6);
 }
 return {id:'loom-work',box,hero:p,weight:1};
}
function fitted(base,space,box){
 const tile=Math.min(base.tile,(space.right-space.left)/(box.right-box.left),(space.bottom-space.top)/(box.bottom-box.top));
 const left=(box.left+box.right)/2-(space.left+space.right)/2/tile;
 const top=(box.top+box.bottom)/2-(space.top+space.bottom)/2/tile;
 return {tile,left,top};
}
export function fitComposition(base,space,composition){
 if(!composition)return base;
 if(composition.id==='cache-inspect')return fitLandmarks(base,space,composition,{margin:12,gap:8,minRatio:1,centerPortrait:false});
 if(composition.id==='watch-approach')return fitLandmarks(base,space,composition,{margin:10,gap:8,centerPortrait:false});
 if(composition.id==='bow-trial'||composition.id==='sword-trial')return fitLandmarks(base,space,composition,{margin:12,gap:8,minRatio:.7,centerPortrait:false});
 if(composition.id==='book-pages')return fitPages(base,space,composition);
 if(composition.id==='sentry-fight')return fitSentry(base,space,composition);
 if(composition.id==='bow-bank')return fitBank(base,space,composition);
 if(composition.id==='duel')return fitDuel(base,space,composition);
 if(composition.id==='reflection')return fitReflection(base,space,composition);
 if(composition.id==='slab-run')return fitLandmarks(base,space,composition,{margin:10,gap:8,centerPortrait:false});
 if(composition.id==='freight-cart')return fitLandmarks(base,space,composition,{margin:10,gap:8,minRatio:.75,centerPortrait:false});
 if(composition.id==='root-span')return fitSpan(base,space,composition);
 if(composition.id==='sump-flow'){
  const {width,height}=space.viewport,pad=space.controls.pad;
  // Leave the original arrival message a readable band above portrait touch
  // controls. Centering the tall branch alone would use that last free space.
  const water=pad&&width<height?{...space,controls:{...space.controls,waterNotice:{left:12,right:width-12,top:pad.top-80,bottom:pad.top-12,width:width-24}}}:space;
  return fitLandmarks(base,water,composition,{margin:12,gap:8});
 }
 const {box,weight,hero}=composition;
 if(composition.id==='lake-ford'){
  // A low touch display has usable space above the right-hand buttons. Put
  // the ford beside the header/pad and Butter above those buttons; fitting
  // everything into the narrow central column would shrink both needlessly.
  let left=base.left;
  const {viewport,controls}=space;
  if(controls?.pad&&viewport.width>viewport.height*1.25){
   const edge=Math.max(controls.hud?.right??0,controls.pad.right)+12;
   left=Math.min(left,composition.ford.west-edge/base.tile);
   left=Math.max(left,box.right-(viewport.width-12)/base.tile);
  }
  return {...base,left:base.left+(left-base.left)*weight};
 }
 let target=fitted(base,space,box);
 // In landscape the HUD extends farther right than the movement pad. Use
 // unused framing space before reducing scale just to keep Butter below it.
 const h=space.header,{tile}=target;
 if(h&&hero&&(hero.x+1.3-target.left)*tile>h.left&&(hero.x-.3-target.left)*tile<h.right&&(hero.y-.55-target.top)*tile<h.bottom+8){
  const down=h.bottom+8-(hero.y-.55-target.top)*tile;
  const right=h.right+8-(hero.x-.3-target.left)*tile;
  if(down<=space.bottom-(box.bottom-target.top)*tile)target.top-=down/tile;
  else if(right<=space.right-(box.right-target.left)*tile)target.left-=right/tile;
  else{
   const lower=fitted(base,{...space,top:Math.max(space.top,h.bottom+8)},box);
   const side=fitted(base,{...space,left:Math.max(space.left,h.right+8)},box);
   target=lower.tile>side.tile?lower:side;
  }
 }
 if(composition.id==='dye-upper-bank'&&box.top*target.tile>=Math.max(space.top,space.header?.bottom??0)+8)target.top=Math.max(0,target.top);
 return {tile:base.tile+(target.tile-base.tile)*weight,left:base.left+(target.left-base.left)*weight,top:base.top+(target.top-base.top)*weight};
}
// Ease only the framing offset: normal movement still follows the real walking
// interpolation. Reduced motion uses the same composition without a zoom pan.
export function framingOffset(old,base,target,dt,quiet=false){
 const next={ratio:target.tile/base.tile,x:target.left-base.left,y:target.top-base.top};
 if(!old||quiet)return next;
 const u=1-Math.exp(-Math.max(0,Math.min(.1,dt))*10);
 return {ratio:old.ratio+(next.ratio-old.ratio)*u,x:old.x+(next.x-old.x)*u,y:old.y+(next.y-old.y)*u};
}

// Keep the widest view established in this touch room. Approaching an enemy,
// finishing a dash or lowering a tool must not pump the scale back and forth.
// The caller resets only on a room/viewport change, never an attack or HUD pose.
// A marked, one-use wide shot may return once to the established ordinary fit.
export function stableMobileFrame(old,target,width,height,dt,{temporary=false,preferredTile=target.tile}={}){
 if(!old)return {...target,minimum:target.tile,...(temporary?{resumeMinimum:null}:{})};
 const resuming=!temporary&&Object.hasOwn(old,'resumeMinimum'),returning=!temporary&&(resuming||old.returning);
 // A one-use wide shot must not become the room's permanent exploration
 // scale. Keep the prior minimum separately until its result has been shown.
 // The unsmoothed ordinary fit can still require a genuinely wider fight.
 const minimum=returning?Math.min((resuming?old.resumeMinimum:old.minimum)??preferredTile,preferredTile):Math.min(old.minimum,target.tile);
 const desired=returning?Math.min(minimum,target.tile):minimum,seconds=Math.max(0,Math.min(.1,dt));
 const tile=returning&&desired>old.tile?Math.min(desired,old.tile*Math.exp(1.6*seconds)):Math.max(desired,old.tile*Math.exp(-2.5*seconds));
 const cx=target.left+width/(2*target.tile),cy=target.top+height/(2*target.tile);
 return {tile,minimum,left:cx-width/(2*tile),top:cy-height/(2*tile),
  ...(temporary?{resumeMinimum:Object.hasOwn(old,'resumeMinimum')?old.resumeMinimum:old.minimum}:returning&&tile<minimum-1e-3?{returning:true}:{})};
}

// Ordinary exploration has no puzzle composition to reserve the player. Shift
// only as far as needed when a map edge puts the whole body under touch UI.
export function fitExploration(base,space,p){
 if(!space.controls.pad?.width)return base;
 const box=heroBox(p),ceiling=Math.max(space.top,(space.header?.bottom??space.top-8)+8),{tile}=base;
 const loX=box.right-space.right/tile,hiX=box.left-space.left/tile;
 const loY=box.bottom-space.bottom/tile,hiY=box.top-ceiling/tile;
 if(loX>hiX||loY>hiY)return base;
 const left=clamp(base.left,loX,hiX),top=clamp(base.top,loY,hiY);
 return left===base.left&&top===base.top?base:{...base,left,top};
}

// Rectangles are measured only after resize. Long, low touch screens leave a
// central corridor between the controls; portrait screens leave it above them.
export function unobstructedFrame(w,h,{hud,start,pad,thumb,boss,inspect}={}){
 const touch=!!pad&&pad.width>0;
 const measured={viewport:{width:w,height:h},controls:{hud,start,pad,thumb,...(boss?{boss}:{}),...(inspect?{inspect}:{})}};
 if(touch&&w>h*1.25){
  return {...measured,left:pad.right+12,right:Math.min(start?.left??w,thumb?.left??w)-12,top:24,bottom:h-14,header:hud};
 }
 return {...measured,left:12,right:w-12,top:Math.max(hud?.bottom??0,start?.bottom??0)+12,bottom:touch?pad.top-12:h-30};
}
